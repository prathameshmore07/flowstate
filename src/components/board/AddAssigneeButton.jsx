import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { useBoardActions } from '../../hooks/useBoardActions';

const DEFAULT_COLOR = '#8B5CF6';

export function AddAssigneeButton() {
  const [isAdding, setIsAdding] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftColor, setDraftColor] = useState(DEFAULT_COLOR);
  const inputRef = useRef(null);
  const { addAssignee } = useBoardActions();

  useEffect(() => {
    if (isAdding && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isAdding]);

  const commit = useCallback(() => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      addAssignee({ name: trimmed, color: draftColor, email: '', role: 'Member' });
    }
    setDraftTitle('');
    setDraftColor(DEFAULT_COLOR);
    setIsAdding(false);
  }, [draftTitle, draftColor, addAssignee]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') commit();
      if (e.key === 'Escape') setIsAdding(false);
    },
    [commit],
  );

  if (isAdding) {
    return (
      <div className="flex w-[320px] min-w-[320px] max-w-[320px] shrink-0 flex-col overflow-hidden rounded-xl border border-fs-iris-400 bg-fs-surface shadow-md">
        <header className="flex items-center px-3 py-3 relative bg-fs-surface">
          <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-xl opacity-90" style={{ backgroundColor: draftColor }} />
          <div className="flex w-full items-center gap-2 mt-0.5">
            <input
              ref={inputRef}
              type="text"
              className="h-7 w-full rounded-md border border-fs-iris-400 bg-fs-elevated px-2 text-subhead font-medium text-fs-text-1 focus:outline-none focus:ring-1 focus:ring-fs-iris-400"
              placeholder="Assignee Name"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={(e) => {
                if (e.relatedTarget?.type !== 'color') commit();
              }}
              onKeyDown={handleKeyDown}
            />
            <input 
              type="color" 
              className="w-6 h-6 rounded cursor-pointer border-none p-0 bg-transparent shrink-0" 
              value={draftColor}
              onChange={(e) => setDraftColor(e.target.value)}
            />
          </div>
        </header>
      </div>
    );
  }

  return (
    <button
      type="button"
      className="flex w-[320px] min-w-[320px] max-w-[320px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-fs-border-hi bg-fs-surface/50 h-16 text-fs-text-3 hover:border-fs-iris-400 hover:text-fs-iris-400 hover:bg-fs-surface transition-all cursor-pointer"
      onClick={() => setIsAdding(true)}
    >
      <div className="flex items-center gap-2 font-medium">
        <Plus size={16} />
        <span className="text-[13px]">Add Assignee</span>
      </div>
    </button>
  );
}
