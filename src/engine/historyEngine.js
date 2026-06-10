/**
 * HistoryEngine — singleton orchestrator for the Command Pattern.
 *
 * Responsibilities:
 *   - Execute commands and record them in history
 *   - Undo / Redo via command objects
 *   - Seek to any point via replay from baseBoard
 *   - Macro recording (beginMacro / endMacro)
 *   - In-memory snapshot cache (never persisted)
 *   - Descriptor-based reconstruction after session restore
 */

import { useBoardStore } from '../store/boardStore';
import { useHistoryStore } from '../store/historyStore';
import { persist } from './persistenceManager';
import { reconstructCommand, MacroCommand } from './commands';
import { showToast } from '../components/ui/Toast';

const CHECKPOINT_INTERVAL = 20;

class HistoryEngine {
  constructor() {
    /** @type {Map<string, import('./commands').Command>} */
    this.commandRegistry = new Map();
    /** @type {Map<number, object>} In-memory snapshots by flat-array index */
    this.snapshotsByIndex = new Map();
    /** @type {import('./commands').Command[] | null} */
    this.macroBuffer = null;
    this.macroLabel = '';
    this.macroIcon = '';
  }

  /**
   * Execute a command object.
   * @param {object} command — must implement execute(board), undo(board), toRecord(), toDescriptor()
   */
  execute(command) {
    // If macro recording active, buffer instead of committing
    if (this.macroBuffer !== null) {
      this.macroBuffer.push(command);
      // Still apply to board for visual feedback
      const current = useBoardStore.getState().board;
      useBoardStore.getState().setBoard(command.execute(current));
      return;
    }

    const current = useBoardStore.getState().board;
    const next = command.execute(current);
    useBoardStore.getState().setBoard(next);

    const history = useHistoryStore.getState();

    // Register runtime command
    this.commandRegistry.set(command.id, command);

    // Store pre-execute snapshot for this index (for fast undo)
    const newIndex = history.records.length;
    this.snapshotsByIndex.set(newIndex, structuredClone(current));

    // Periodic checkpoint
    if (newIndex % CHECKPOINT_INTERVAL === 0) {
      this.snapshotsByIndex.set(newIndex, structuredClone(current));
    }

    // Append record + descriptor to history store
    history.append(command.toRecord(), command.toDescriptor());

    persist();
  }

  /**
   * Undo the current command.
   */
  undo() {
    const history = useHistoryStore.getState();
    if (history.cursor < 0) return;

    const currentRecord = history.records[history.cursor];
    if (!currentRecord) return;

    const cmd = this.commandRegistry.get(currentRecord.id);
    const currentBoard = useBoardStore.getState().board;

    let restoredBoard;
    if (cmd) {
      restoredBoard = cmd.undo(currentBoard);
    } else {
      // Fallback: seek to cursor - 1
      this._seekTo(history.cursor - 1);
      showToast(`Undone: ${currentRecord.label}`, 'info');
      persist();
      return;
    }

    useBoardStore.getState().setBoard(restoredBoard);
    history.setCursor(history.cursor - 1);
    showToast(`Undone: ${currentRecord.label}`, 'info');
    persist();
  }

  /**
   * Redo the next command.
   */
  redo() {
    const history = useHistoryStore.getState();
    if (history.cursor >= history.records.length - 1) return;

    const nextIndex = history.cursor + 1;
    const nextRecord = history.records[nextIndex];
    if (!nextRecord) return;

    const cmd = this.commandRegistry.get(nextRecord.id);
    const currentBoard = useBoardStore.getState().board;

    let nextBoard;
    if (cmd) {
      nextBoard = cmd.execute(currentBoard);
    } else {
      // Fallback: seek to cursor + 1
      this._seekTo(nextIndex);
      showToast(`Redone: ${nextRecord.label}`, 'info');
      persist();
      return;
    }

    useBoardStore.getState().setBoard(nextBoard);
    history.setCursor(nextIndex);
    showToast(`Redone: ${nextRecord.label}`, 'info');
    persist();
  }

  /**
   * Begin macro recording.
   */
  beginMacro(label, icon) {
    this.macroBuffer = [];
    this.macroLabel = label;
    this.macroIcon = icon || 'zap';
  }

  /**
   * End macro recording and commit as single history entry.
   */
  endMacro() {
    if (this.macroBuffer === null || this.macroBuffer.length === 0) {
      this.macroBuffer = null;
      return;
    }
    const macro = new MacroCommand(this.macroLabel, this.macroIcon, [...this.macroBuffer]);
    this.macroBuffer = null;

    const history = useHistoryStore.getState();
    this.commandRegistry.set(macro.id, macro);
    // Also register children
    for (const child of macro.children) {
      this.commandRegistry.set(child.id, child);
    }

    const newIndex = history.records.length;
    this.snapshotsByIndex.set(newIndex, structuredClone(useBoardStore.getState().board));

    history.append(macro.toRecord(), macro.toDescriptor());
    persist();
  }

  /**
   * Seek to an absolute index in the flat records array.
   * -1 means base board.
   */
  seekTo(absoluteIndex) {
    this._seekTo(absoluteIndex);
    persist();
  }

  /**
   * Internal seek without persist (used during scrubbing).
   */
  _seekTo(absoluteIndex) {
    const { records, baseBoard } = useHistoryStore.getState();
    if (absoluteIndex < -1 || absoluteIndex >= records.length) return;

    if (absoluteIndex === -1) {
      useBoardStore.getState().setBoard(structuredClone(baseBoard));
      useHistoryStore.getState().setCursor(-1);
      return;
    }

    // Find nearest checkpoint at or before target
    let startIndex = -1;
    let state = structuredClone(baseBoard);

    // Check in-memory snapshots for nearest checkpoint
    for (let i = absoluteIndex; i >= 0; i--) {
      if (this.snapshotsByIndex.has(i)) {
        // Snapshot at i is the board BEFORE command[i] was executed
        // So we need to replay from i onwards
        state = structuredClone(this.snapshotsByIndex.get(i));
        startIndex = i - 1;
        break;
      }
    }

    // Replay commands from startIndex+1 through absoluteIndex
    for (let i = startIndex + 1; i <= absoluteIndex; i++) {
      const record = records[i];
      if (!record) continue;
      const cmd = this.commandRegistry.get(record.id);
      if (cmd) {
        state = cmd.execute(state);
      }
    }

    useBoardStore.getState().setBoard(state);
    useHistoryStore.getState().setCursor(absoluteIndex);
  }

  /**
   * Navigate to a specific node by ID (for tree-based sidebar).
   */
  goToSnapshotNode(nodeId) {
    const historyState = useHistoryStore.getState();

    if (!nodeId) {
      useBoardStore.getState().setBoard(structuredClone(historyState.baseBoard));
      historyState.goToSnapshotNode(null);
      persist();
      return;
    }

    // Navigate to the node, recalculate flat arrays
    historyState.goToSnapshotNode(nodeId);

    // Now rebuild state from base board through the new active branch
    const updatedHistory = useHistoryStore.getState();
    this._seekTo(updatedHistory.cursor);
    persist();
  }

  /**
   * Reconstruct command registry from persisted descriptors.
   * Called after session restore.
   */
  reconstructFromDescriptors(nodes) {
    this.commandRegistry.clear();
    this.snapshotsByIndex.clear();

    if (!nodes) return;

    for (const [, node] of Object.entries(nodes)) {
      if (node.metadata) {
        try {
          const cmd = reconstructCommand(node.metadata);
          if (cmd) {
            this.commandRegistry.set(cmd.id, cmd);
            // If macro, also register children
            if (cmd.children) {
              for (const child of cmd.children) {
                this.commandRegistry.set(child.id, child);
              }
            }
          }
        } catch {
          // Skip malformed descriptors
        }
      }
    }
  }

  canUndo() {
    return useHistoryStore.getState().cursor >= 0;
  }

  canRedo() {
    const h = useHistoryStore.getState();
    return h.cursor < h.records.length - 1;
  }

  undoLabel() {
    const h = useHistoryStore.getState();
    if (h.cursor < 0) return null;
    return h.records[h.cursor]?.label ?? null;
  }

  redoLabel() {
    const h = useHistoryStore.getState();
    const next = h.cursor + 1;
    if (next >= h.records.length) return null;
    return h.records[next]?.label ?? null;
  }

  reset() {
    this.commandRegistry.clear();
    this.snapshotsByIndex.clear();
    this.macroBuffer = null;
  }
}

export const historyEngine = new HistoryEngine();
