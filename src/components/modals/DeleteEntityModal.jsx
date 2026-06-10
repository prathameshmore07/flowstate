import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useBoardStore } from '../../store/boardStore';

export function DeleteEntityModal({
  isOpen,
  entity,
  entityType, // 'project', 'assignee', 'severity'
  onConfirm,
  onCancel,
}) {
  const board = useBoardStore((state) => state.board);
  const [fallbackId, setFallbackId] = useState('');
  const modalRef = useRef(null);

  let affectedCount = 0;
  let allEntities = [];
  
  if (entityType === 'project') {
    affectedCount = Object.values(board.cards).filter((c) => c.projectId === entity?.id).length;
    allEntities = board.projectOrder.filter(id => id !== entity?.id).map(id => board.projects[id]);
  } else if (entityType === 'assignee') {
    affectedCount = Object.values(board.cards).filter((c) => c.assigneeId === entity?.id).length;
    allEntities = board.memberOrder.filter(id => id !== entity?.id).map(id => board.members[id]);
  } else if (entityType === 'severity') {
    affectedCount = Object.values(board.cards).filter((c) => c.priority === entity?.id).length;
    allEntities = board.severityOrder.filter(id => id !== entity?.id).map(id => board.severities[id]);
  }

  // Auto-skip logic if no cards are affected
  useEffect(() => {
    if (isOpen && entity) {
      if (affectedCount === 0) {
        onConfirm(null);
      } else {
        if (allEntities.length > 0) {
          setFallbackId(allEntities[0].id);
        } else {
          setFallbackId('');
        }
      }
    }
  }, [isOpen, entity, affectedCount]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen || !entity || affectedCount === 0) return null;

  const entityLabels = {
    project: 'Project',
    assignee: 'Assignee',
    severity: 'Severity',
  };
  const label = entityLabels[entityType] || 'Entity';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div 
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-md rounded-xl border border-fs-border-hi bg-fs-elevated shadow-2xl overflow-hidden flex flex-col focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-fs-danger/10">
              <AlertTriangle className="h-5 w-5 text-fs-danger" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-fs-text-1">Delete {label}: {entity.name}</h3>
              <p className="text-[13px] text-fs-text-2">
                This {label.toLowerCase()} contains <strong>{affectedCount}</strong> tasks. 
                Please select where you would like to move them before deleting.
              </p>
            </div>
          </div>

          <div className="pl-14 space-y-2">
            <label className="text-[11px] font-bold text-fs-text-2 uppercase tracking-wider">
              Move tasks to
            </label>
            <select
              className="w-full h-9 rounded-md border border-fs-border bg-fs-surface px-3 text-[13px] text-fs-text-1 focus:border-fs-iris-400 focus:outline-none"
              value={fallbackId}
              onChange={(e) => setFallbackId(e.target.value)}
            >
              {allEntities.length === 0 && (
                <option value="">No other {label.toLowerCase()}s available</option>
              )}
              {allEntities.map(e => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-fs-border bg-fs-surface px-6 py-4">
          <button
            type="button"
            className="rounded-md px-4 py-2 text-[13px] font-semibold text-fs-text-2 hover:bg-fs-elevated hover:text-fs-text-1 transition-colors cursor-pointer"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-md bg-fs-danger px-4 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-fs-danger/90 transition-colors cursor-pointer"
            onClick={() => onConfirm(fallbackId || undefined)}
          >
            Delete {label}
          </button>
        </div>
      </div>
    </div>
  );
}
