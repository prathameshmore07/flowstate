import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isDanger = true,
  onConfirm,
  onCancel,
  verificationText,
}) {
  const confirmRef = useRef(null);
  const cancelRef = useRef(null);
  const [userInput, setUserInput] = useState('');

  // Focus the cancel button by default (safer for destructive actions)
  useEffect(() => {
    if (isOpen) {
      cancelRef.current?.focus();
      setUserInput('');
    }
  }, [isOpen]);

  // Trap focus inside the modal
  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Escape') {
        onCancel();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = [cancelRef.current, confirmRef.current].filter(Boolean);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey) {
          if (document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          }
        } else {
          if (document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }
      }
    },
    [onCancel],
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onKeyDown={handleKeyDown}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-sm rounded-modal border border-fs-border-mid bg-fs-elevated shadow-overlay">
        <div className="p-6">
          {isDanger && (
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-card bg-fs-danger-bg">
              <AlertTriangle size={20} className="text-fs-danger" aria-hidden="true" />
            </div>
          )}

          <h2 id="confirm-modal-title" className="text-subhead text-fs-text-1">
            {title}
          </h2>

          <p className="mt-2 text-body text-fs-text-2">{message}</p>

          {verificationText !== undefined && (
            <div className="mt-4">
              <label htmlFor="confirm-verification-input" className="block text-[11px] text-fs-text-3 font-mono mb-1.5">
                Type <span className="text-white font-bold">"{verificationText}"</span> to confirm:
              </label>
              <input
                id="confirm-verification-input"
                type="text"
                className="h-8 w-full rounded-md border border-fs-border bg-fs-surface px-2.5 text-xs text-white placeholder:text-zinc-650 focus:border-fs-iris-400 focus:outline-none"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={verificationText}
              />
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              ref={cancelRef}
              type="button"
              className="h-8 rounded-btn border border-fs-border px-4 text-caption text-fs-text-2 hover:border-fs-border-mid hover:text-fs-text-1 focus-visible:outline-2 focus-visible:outline-fs-iris-400"
              onClick={onCancel}
            >
              {cancelLabel}
            </button>
            <button
              ref={confirmRef}
              type="button"
              disabled={verificationText !== undefined && userInput !== verificationText}
              className={`h-8 rounded-btn px-4 text-caption font-medium focus-visible:outline-2 focus-visible:outline-fs-iris-400 disabled:opacity-40 disabled:cursor-not-allowed ${
                isDanger
                  ? 'bg-fs-danger text-white hover:opacity-90'
                  : 'bg-fs-iris-400 text-white hover:bg-fs-iris-600'
              }`}
              onClick={onConfirm}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
