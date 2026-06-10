import { useCallback, useEffect, useRef } from 'react';
import { Clock3, X } from 'lucide-react';
import { useHistoryStore } from '../../store/historyStore';
import { useUIStore } from '../../store/uiStore';
import { historyEngine } from '../../engine/historyEngine';
import { HistoryNode } from './HistoryNode';

export function HistorySidebar() {
  const records = useHistoryStore((state) => state.records);
  const cursor = useHistoryStore((state) => state.cursor);
  const historySidebarOpen = useUIStore((state) => state.historySidebarOpen);
  const setHistorySidebarOpen = useUIStore((state) => state.setHistorySidebarOpen);

  const listRef = useRef(null);
  const currentNodeRef = useRef(null);

  // Scroll current node into view when cursor changes
  useEffect(() => {
    currentNodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [cursor]);

  const handleNodeClick = useCallback((index) => {
    historyEngine.goToSnapshot(index);
  }, []);

  if (!historySidebarOpen) return null;

  const getStatus = (index) => {
    if (index < cursor) return 'past';
    if (index === cursor) return 'current';
    return 'future';
  };

  return (
    <aside
      className="flex w-70 shrink-0 flex-col border-l border-fs-border bg-fs-elevated"
      aria-label="History"
    >
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-fs-border px-4">
        <h2 className="text-subhead text-fs-text-1">
          History
          {records.length > 0 && (
            <span className="ml-2 text-label text-fs-text-3">{records.length}</span>
          )}
        </h2>
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded-btn text-fs-text-2 hover:bg-fs-surface hover:text-fs-text-1"
          aria-label="Close history sidebar"
          onClick={() => setHistorySidebarOpen(false)}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </header>

      {/* Content */}
      {records.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-6 text-center">
          <div>
            <Clock3 className="mx-auto mb-4 text-fs-text-3" size={32} aria-hidden="true" />
            <p className="text-subhead text-fs-text-1">No history yet</p>
            <p className="mt-2 text-body text-fs-text-2">
              Start editing your board and every action will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto py-2"
          aria-live="polite"
          aria-label="History entries"
        >
          {records.map((record, index) => {
            const status = getStatus(index);
            return (
              <HistoryNode
                key={record.id}
                record={record}
                index={index}
                status={status}
                onClick={() => handleNodeClick(index)}
              />
            );
          })}
        </div>
      )}
    </aside>
  );
}
