import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { useBoardActions } from '../../hooks/useBoardActions';

const DEFAULT_COLUMN_COLOR = '#4A4A60';

export function AddColumnButton() {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const inputRef = useRef(null);
  const formRef = useRef(null);
  const { addColumn } = useBoardActions();

  useEffect(() => {
    if (isAdding) inputRef.current?.focus();
  }, [isAdding]);

  useEffect(() => {
    if (!isAdding) return;
    function handleClickOutside(event) {
      if (formRef.current && !formRef.current.contains(event.target)) {
        handleCancel();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isAdding]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = useCallback(() => {
    setTitle('');
    setIsAdding(false);
  }, []);

  const handleSubmit = useCallback(() => {
    const trimmed = title.trim();
    if (trimmed) addColumn({ title: trimmed, color: DEFAULT_COLUMN_COLOR });
    setTitle('');
    setIsAdding(false);
  }, [title, addColumn]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Enter') handleSubmit();
      if (event.key === 'Escape') handleCancel();
    },
    [handleSubmit, handleCancel],
  );

  if (isAdding) {
    return (
      <div
        ref={formRef}
        className="flex w-[320px] min-w-[320px] max-w-[320px] shrink-0 flex-col rounded-xl border border-fs-iris-400 bg-fs-surface p-3 shadow-md"
      >
        <label className="block">
          <span className="sr-only">Column name</span>
          <input
            ref={inputRef}
            type="text"
            className="h-8 w-full rounded-btn border border-fs-border-mid bg-fs-elevated px-3 text-body text-fs-text-1 placeholder:text-fs-text-3 focus:border-fs-iris-400 focus:outline-none"
            placeholder="Column name…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </label>
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            className="h-7 rounded-btn bg-fs-iris-400 px-3 text-label text-white hover:bg-fs-iris-600"
            onClick={handleSubmit}
          >
            Add column
          </button>
          <button
            type="button"
            className="h-7 rounded-btn px-3 text-label text-fs-text-2 hover:text-fs-text-1"
            onClick={handleCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      className="flex w-[320px] min-w-[320px] max-w-[320px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-fs-border-hi bg-fs-surface/50 h-16 text-fs-text-3 hover:border-fs-iris-400 hover:text-fs-iris-400 hover:bg-fs-surface transition-all cursor-pointer"
      onClick={() => setIsAdding(true)}
      aria-label="Add new column"
    >
      <div className="flex items-center gap-2 font-medium">
        <Plus size={16} aria-hidden="true" />
        <span className="text-[13px]">Add Column</span>
      </div>
    </button>
  );
}
