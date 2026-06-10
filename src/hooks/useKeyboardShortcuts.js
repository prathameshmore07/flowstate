import { useEffect } from 'react';
import { historyEngine } from '../engine/historyEngine';
import { useUIStore } from '../store/uiStore';

/**
 * Registers global keyboard shortcuts:
 * - Ctrl/Cmd + Z         → Undo
 * - Ctrl/Cmd + Shift + Z → Redo
 * - Ctrl/Cmd + Y         → Redo (Windows convention)
 * - Ctrl/Cmd + K         → Command Palette
 * - H                    → Toggle History Sidebar
 * - T                    → Toggle Timeline
 * - ?                    → Shortcut Help Modal
 * - N                    → New Card (focus first column add)
 * - Escape               → Close modals/panels
 * - Delete/Backspace     → Delete focused card
 */
export function useKeyboardShortcuts() {
  useEffect(() => {
    function handleKeyDown(event) {
      const isMod = event.ctrlKey || event.metaKey;
      const target = event.target;
      const isInputFocused =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      // ── Modifier shortcuts (work even in inputs) ──────────────────────
      if (isMod) {
        if (event.key === 'z' || event.key === 'Z') {
          if (event.shiftKey) {
            event.preventDefault();
            if (historyEngine.canRedo()) historyEngine.redo();
          } else {
            event.preventDefault();
            if (historyEngine.canUndo()) historyEngine.undo();
          }
          return;
        }

        if (event.key === 'y' || event.key === 'Y') {
          event.preventDefault();
          if (historyEngine.canRedo()) historyEngine.redo();
          return;
        }

        if (event.key === 'k' || event.key === 'K') {
          event.preventDefault();
          const ui = useUIStore.getState();
          ui.setCommandPaletteOpen(!ui.commandPaletteOpen);
          return;
        }
      }

      // ── Non-modifier shortcuts (skip when typing in inputs) ───────────
      if (isInputFocused) return;

      if (event.key === 'h' || event.key === 'H') {
        const ui = useUIStore.getState();
        ui.setHistorySidebarOpen(!ui.historySidebarOpen);
        return;
      }

      if (event.key === 't' || event.key === 'T') {
        const ui = useUIStore.getState();
        ui.setTimelineVisible(!ui.timelineVisible);
        return;
      }

      if (event.key === '?') {
        const ui = useUIStore.getState();
        ui.setShortcutHelpOpen(!ui.shortcutHelpOpen);
        return;
      }

      if (event.key === 'n' || event.key === 'N') {
        // Focus first column's add card button if exists
        const btn = document.querySelector('[data-add-card-trigger]');
        if (btn) {
          event.preventDefault();
          btn.click();
        }
        return;
      }

      if (event.key === 'Escape') {
        const ui = useUIStore.getState();
        if (ui.commandPaletteOpen) {
          ui.setCommandPaletteOpen(false);
          return;
        }
        if (ui.shortcutHelpOpen) {
          ui.setShortcutHelpOpen(false);
          return;
        }
        if (ui.activeCardId) {
          ui.setActiveCardId(null);
          return;
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);
}
