import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createInitialBoard } from '../utils/boardFactory';
import { reconstructCommand } from '../engine/commands';

const initialBoard = createInitialBoard();

// Helper: Get ancestors of currentNodeId (chronological from root to currentNodeId)
function getAncestors(nodes, currentNodeId) {
  if (!currentNodeId || !nodes[currentNodeId]) return [];
  const path = [];
  let currId = currentNodeId;
  while (currId && nodes[currId]) {
    path.push(currId);
    currId = nodes[currId].parentId;
  }
  return path.reverse();
}

// Helper: Get future path from a node (defaulting to the first child recursively)
function getDescendants(nodes, nodeId) {
  const path = [];
  let currId = nodeId;
  while (currId && nodes[currId] && nodes[currId].children.length > 0) {
    const nextId = nodes[currId].children[0];
    path.push(nextId);
    currId = nextId;
  }
  return path;
}

// Helper: Compute active branch (ancestors + descendants)
function getActiveBranch(nodes, currentNodeId) {
  if (!currentNodeId) {
    const root = Object.values(nodes).find((n) => n.parentId === null);
    if (!root) return [];
    const descendants = getDescendants(nodes, root.id);
    return [root.id, ...descendants];
  }
  const ancestors = getAncestors(nodes, currentNodeId);
  const descendants = getDescendants(nodes, currentNodeId);
  return [...ancestors, ...descendants];
}

// Helper: Centralized synchronizer for flat array state representations
function syncFlatArrays(state) {
  const activeBranch = getActiveBranch(state.nodes, state.currentNodeId);
  state.records = activeBranch.map((id) => state.nodes[id]);
  state.descriptors = activeBranch.map((id) => state.nodes[id].metadata);
  if (state.currentNodeId === null) {
    state.cursor = -1;
  } else {
    state.cursor = activeBranch.indexOf(state.currentNodeId);
  }
}

export const useHistoryStore = create()(
  devtools(
    immer((set) => ({
      records: [],
      descriptors: [],
      cursor: -1,
      baseBoard: initialBoard,
      nodes: {},
      currentNodeId: null,

      append: (record, descriptor) =>
        set((state) => {
          if (state.nodes[record.id]) return;

          const newNode = {
            id: record.id,
            parentId: state.currentNodeId,
            children: [],
            label: record.label,
            icon: record.icon,
            type: record.type || descriptor?.type || 'UNKNOWN',
            timestamp: record.timestamp || Date.now(),
            isMacro: record.isMacro || false,
            snapshot: record.snapshot,
            metadata: { ...descriptor, ...record.metadata },
          };

          state.nodes[newNode.id] = newNode;
          
          if (state.currentNodeId && state.nodes[state.currentNodeId]) {
            // Push new child to the front so it is preferred as the default redo path
            state.nodes[state.currentNodeId].children.unshift(newNode.id);
          }
          state.currentNodeId = newNode.id;

          syncFlatArrays(state);

          // Max depth pruning
          const maxDepthStr = localStorage.getItem('flowstate_max_history_depth') || 'unlimited';
          if (maxDepthStr !== 'unlimited') {
            const limit = parseInt(maxDepthStr, 10);
            const activeBranch = getActiveBranch(state.nodes, state.currentNodeId);
            if (activeBranch.length > limit) {
              const toPruneCount = activeBranch.length - limit;
              for (let i = 0; i < toPruneCount; i++) {
                const nodeId = activeBranch[i];
                const node = state.nodes[nodeId];
                if (node) {
                  if (node.metadata) {
                    const cmd = reconstructCommand(node.metadata);
                    if (cmd) {
                      state.baseBoard = cmd.execute(state.baseBoard);
                    }
                  }
                  delete state.nodes[nodeId];
                }
              }
              // Set parentId of the new root node to null
              const newRootId = activeBranch[toPruneCount];
              if (newRootId && state.nodes[newRootId]) {
                state.nodes[newRootId].parentId = null;
              }
              syncFlatArrays(state);
            }
          }
        }),

      pruneAfterCursor: () => {
        // Do nothing! Old future history is preserved as inactive branch paths
      },

      setCursor: (index) =>
        set((state) => {
          const activeBranch = getActiveBranch(state.nodes, state.currentNodeId);
          if (index < 0) {
            state.currentNodeId = null;
          } else if (index < activeBranch.length) {
            state.currentNodeId = activeBranch[index];
          }
          syncFlatArrays(state);
        }),

      goToSnapshot: (index) =>
        set((state) => {
          const activeBranch = getActiveBranch(state.nodes, state.currentNodeId);
          if (index < 0) {
            state.currentNodeId = null;
          } else if (index < activeBranch.length) {
            state.currentNodeId = activeBranch[index];
          }
          syncFlatArrays(state);
        }),

      goToSnapshotNode: (nodeId) =>
        set((state) => {
          if (!nodeId) {
            state.currentNodeId = null;
          } else if (state.nodes[nodeId]) {
            state.currentNodeId = nodeId;
          }
          syncFlatArrays(state);
        }),

      restoreTree: (nodes, currentNodeId) =>
        set((state) => {
          state.nodes = nodes;
          state.currentNodeId = currentNodeId;
          syncFlatArrays(state);
        }),

      setBaseBoard: (board) =>
        set((state) => {
          state.baseBoard = board;
        }),

      reset: () =>
        set((state) => {
          state.records = [];
          state.descriptors = [];
          state.cursor = -1;
          state.nodes = {};
          state.currentNodeId = null;
          state.baseBoard = createInitialBoard();
        }),
    })),
    { name: 'FlowState/History', enabled: import.meta.env.DEV },
  ),
);

export default useHistoryStore;
