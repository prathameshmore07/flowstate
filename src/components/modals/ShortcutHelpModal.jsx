import { useCallback, useEffect, useRef } from 'react';
import { X, Keyboard } from 'lucide-react';
import { useUIStore } from '../../store/uiStore';

const SHORTCUTS = [
  { keys: ['Ctrl', 'Z'], desc: 'Undo last action' },
  { keys: ['Ctrl', 'Y'], desc: 'Redo last action' },
  { keys: ['Ctrl', 'Shift', 'Z'], desc: 'Redo last action (Alternative)' },
  { keys: ['Ctrl', 'K'], desc: 'Open Command Palette' },
  { keys: ['H'], desc: 'Toggle History Sidebar' },
  { keys: ['T'], desc: 'Toggle Timeline Scrubber' },
  { keys: ['N'], desc: 'Create new card in first column' },
  { keys: ['E'], desc: 'Edit currently selected card' },
  { keys: ['Del'], desc: 'Delete currently selected card' },
  { keys: ['Esc'], desc: 'Close any active form or modal' },
  { keys: ['?'], desc: 'Open this shortcuts help guide' },
];

export function ShortcutHelpModal() {
  const isOpen = useUIStore((state) => state.shortcutHelpOpen);
  const setOpen = useUIStore((state) => state.setShortcutHelpOpen);
  const closeRef = useRef(null);

  const handleClose = useCallback(() => setOpen(false), [setOpen]);

  useEffect(() => {
    if (isOpen) {
      closeRef.current?.focus();
    }
  }, [isOpen]);

  // Trap focus inside the modal
  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Escape') {
        handleClose();
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault(); // Only one focusable element (close button), keep focus on it
        closeRef.current?.focus();
      }
    },
    [handleClose],
  );

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Dialog Body */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
        onKeyDown={handleKeyDown}
      >
        <div
          className="pointer-events-auto w-full max-w-md rounded-xl border border-fs-border-hi bg-[#0D0D0D] shadow-[0_12px_48px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcut-help-title"
        >
          {/* Header */}
          <div className="flex h-12 items-center justify-between border-b border-[#1A1A1A] px-4 shrink-0">
            <span className="text-xs font-mono uppercase tracking-wider text-fs-text-3 flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5 text-[#14B8A6]" /> Keyboard Shortcuts
            </span>
            <button
              ref={closeRef}
              type="button"
              className="flex h-7 w-7 items-center justify-center rounded-md text-fs-text-3 hover:bg-fs-surface hover:text-fs-text-1 focus-visible:outline-2 focus-visible:outline-fs-iris-400"
              aria-label="Close shortcuts guide"
              onClick={handleClose}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          {/* List Area */}
          <div className="p-4 max-h-[380px] overflow-y-auto space-y-2.5">
            {SHORTCUTS.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-1.5 border-b border-[#1A1A1A]/40 last:border-b-0">
                <span className="text-xs text-[#A1A1AA]">{item.desc}</span>
                <div className="flex items-center gap-1 select-none">
                  {item.keys.map((key, keyIdx) => (
                    <span key={keyIdx} className="flex items-center gap-1">
                      {keyIdx > 0 && <span className="text-[10px] text-zinc-650 font-mono">+</span>}
                      <kbd className="px-2 py-0.5 bg-[#161618] border border-[#2D2D2D] rounded text-[10px] font-bold text-white font-mono shadow-[0_1.5px_0_#000]">
                        {key}
                      </kbd>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
