import { useCallback, useEffect, useRef, useState } from 'react';
import { useBoardActions } from '../../hooks/useBoardActions';

export function AddCardForm({ columnId, options = {}, onClose }) {
  const [title, setTitle] = useState('');
  const textareaRef = useRef(null);
  const { addCard } = useBoardActions();

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleChange = useCallback((event) => {
    setTitle(event.target.value);
    const el = event.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 72)}px`;
  }, []);

  const handleSubmit = useCallback(() => {
    const trimmed = title.trim();
    if (trimmed) addCard(columnId, trimmed, options);
    onClose();
  }, [title, addCard, columnId, options, onClose]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleSubmit();
      }
      if (event.key === 'Escape') onClose();
    },
    [handleSubmit, onClose],
  );

  const formRef = useRef(null);
  useEffect(() => {
    function handleClickOutside(event) {
      if (formRef.current && !formRef.current.contains(event.target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div ref={formRef} className="rounded-card border border-fs-border-mid bg-fs-elevated p-2">
      <label className="block">
        <span className="sr-only">New card title</span>
        <textarea
          ref={textareaRef}
          className="w-full resize-none rounded-tag bg-fs-surface px-2 py-1.5 text-body text-fs-text-1 placeholder:text-fs-text-3 focus:outline-none"
          placeholder="Card title… (Enter to add, Esc to cancel)"
          rows={1}
          value={title}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
      </label>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          className="h-7 rounded-btn bg-fs-iris-400 px-3 text-label text-white hover:bg-fs-iris-600"
          onClick={handleSubmit}
        >
          Add task
        </button>
        <button
          type="button"
          className="h-7 rounded-btn px-3 text-label text-fs-text-2 hover:text-fs-text-1"
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
