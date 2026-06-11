import { useCallback, useEffect, useRef, useState } from 'react';
import { MoreHorizontal, Pencil, Trash2, Plus, Archive, Copy } from 'lucide-react';
import { useBoardActions } from '../../hooks/useBoardActions';
import { useBoardStore } from '../../store/boardStore';

function getAccentColor(title) {
  const t = title?.toLowerCase() || '';
  if (t.includes('backlog')) return '#3b82f6'; // Blue
  if (t.includes('progress') || t.includes('doing')) return '#6366f1'; // Indigo
  if (t.includes('review')) return '#f59e0b'; // Amber
  if (t.includes('done') || t.includes('complete')) return '#22c55e'; // Green
  return '#14B8A6'; // Default Iris
}

export function ColumnHeader({ column, cardCount, onDeleteColumn, onAddTask, onArchiveAll, onDuplicateColumn, isGroupMode, columnType }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const [draftColor, setDraftColor] = useState(column.color || '#14B8A6');
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const { editColumn, editProject, editAssignee, editSeverity } = useBoardActions();
  const board = useBoardStore((state) => state.board);
  const realId = column.id.replace('group___', '');
  const isOwnerAssignee = columnType === 'assignee' && board?.members?.[realId]?.role === 'Owner';

  useEffect(() => {
    setDraftColor(column.color || '#14B8A6');
  }, [column.color]);

  useEffect(() => {
    if (isEditing) inputRef.current?.select();
  }, [isEditing]);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const commitTitle = useCallback(() => {
    const trimmed = draftTitle.trim();
    const realId = column.id.replace('group___', '');
    if (trimmed) {
      if (trimmed === column.title && draftColor === column.color) {
        setIsEditing(false);
        return;
      }
      
      if (columnType === 'project') {
        editProject(realId, { name: trimmed, color: draftColor });
      } else if (columnType === 'assignee') {
        editAssignee(realId, { name: trimmed, color: draftColor });
      } else if (columnType === 'severity') {
        editSeverity(realId, { name: trimmed, color: draftColor });
      } else {
        editColumn(realId, { title: trimmed, color: draftColor });
      }
    } else {
      setDraftTitle(column.title);
      setDraftColor(column.color || '#14B8A6');
    }
    setIsEditing(false);
  }, [draftTitle, draftColor, column.id, column.title, column.color, editColumn, editProject, editAssignee, editSeverity, columnType]);

  const cancelEdit = useCallback(() => {
    setDraftTitle(column.title);
    setDraftColor(column.color || '#14B8A6');
    setIsEditing(false);
  }, [column.title, column.color]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Enter') commitTitle();
      if (event.key === 'Escape') cancelEdit();
    },
    [commitTitle, cancelEdit],
  );

  const handleMenuDelete = useCallback(() => {
    setMenuOpen(false);
    onDeleteColumn();
  }, [onDeleteColumn]);

  const handleMenuEdit = useCallback(() => {
    setMenuOpen(false);
    setDraftTitle(column.title);
    setDraftColor(column.color || '#14B8A6');
    setIsEditing(true);
  }, [column.title, column.color]);

  const accentColor = column.color || getAccentColor(column.title);
  
  const isEditable = true;

  return (
    <header className="flex items-center px-3 py-3 border-b border-fs-border group/header relative bg-fs-surface">
      {/* Top Border Color Indicator */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] rounded-t-xl opacity-90"
        style={{ backgroundColor: accentColor }}
        aria-hidden="true"
      />

      <div className="flex min-w-0 flex-1 items-center justify-between mt-0.5">
        {isEditing ? (
          <label className="min-w-0 flex-1 flex items-center gap-2">
            <span className="sr-only">Title</span>
            <input
              ref={inputRef}
              type="text"
              className="h-7 w-full rounded-md border border-fs-iris-400 bg-fs-elevated px-2 text-subhead font-medium text-fs-text-1 focus:outline-none focus:ring-1 focus:ring-fs-iris-400"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={(e) => {
                // Ignore blur if we are clicking the color picker
                if (e.relatedTarget?.type !== 'color') {
                   commitTitle();
                }
              }}
              onKeyDown={handleKeyDown}
            />
            <input 
              type="color" 
              className="w-6 h-6 rounded cursor-pointer border-none p-0 bg-transparent shrink-0" 
              value={draftColor}
              onChange={(e) => setDraftColor(e.target.value)}
            />
          </label>
        ) : (
          <div className="flex items-center gap-2 min-w-0 flex-1 pl-1">
            <button
              type="button"
              disabled={!isEditable}
              className={`truncate text-left text-[14px] font-bold text-fs-text-1 tracking-tight ${!isEditable ? 'cursor-default' : 'hover:text-fs-text-2 transition-colors'}`}
              onClick={!isEditable ? undefined : handleMenuEdit}
              aria-label={`Edit title: ${column.title}`}
            >
              {column.title}
            </button>
            <span
              className="flex items-center justify-center rounded bg-fs-border border border-fs-border-mid px-1.5 py-0.5 text-[11px] font-semibold text-fs-text-2 shadow-sm"
              aria-label={`${cardCount} cards`}
            >
              {cardCount}
            </span>
          </div>
        )}

        {isEditable && (
          <div className="flex shrink-0 items-center pl-2">
            <div ref={menuRef} className="relative">
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-md text-fs-text-3 opacity-0 group-hover/header:opacity-100 focus:opacity-100 hover:bg-fs-elevated hover:text-fs-text-1 transition-all cursor-pointer"
                aria-label="Column options"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <MoreHorizontal size={14} aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 top-8 z-30 min-w-[160px] rounded-xl border border-fs-border-hi bg-fs-elevated shadow-2xl p-1 overflow-hidden"
                  role="menu"
                >
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-fs-text-1 hover:bg-fs-surface-hover transition-colors cursor-pointer"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onAddTask();
                    }}
                  >
                    <Plus size={13} className="text-fs-text-3" aria-hidden="true" />
                    Create Task
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-fs-text-1 hover:bg-fs-surface-hover transition-colors cursor-pointer"
                    role="menuitem"
                    onClick={handleMenuEdit}
                  >
                    <Pencil size={13} className="text-fs-text-3" aria-hidden="true" />
                    Rename
                  </button>
                  <label className="relative flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-fs-text-1 hover:bg-fs-surface-hover transition-colors cursor-pointer">
                    <span className="flex-1 flex items-center gap-2">
                      <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: draftColor }} />
                      Change {columnType === 'assignee' ? 'Avatar ' : ''}Color
                    </span>
                    <input 
                      type="color" 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                      value={draftColor}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const newColor = e.target.value;
                        setDraftColor(newColor);
                        if (window.columnColorTimeout) clearTimeout(window.columnColorTimeout);
                        window.columnColorTimeout = setTimeout(() => {
                          if (newColor === column.color) return;
                          const realId = column.id.replace('group___', '');
                          if (columnType === 'project') editProject(realId, { color: newColor });
                          else if (columnType === 'assignee') editAssignee(realId, { color: newColor });
                          else if (columnType === 'severity') editSeverity(realId, { color: newColor });
                          else editColumn(realId, { color: newColor });
                        }, 300);
                      }}
                    />
                  </label>
                  {!isOwnerAssignee && (
                    <>
                      <div className="my-1 border-t border-fs-border" aria-hidden="true" />
                      <button
                        type="button"
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-fs-danger hover:bg-fs-danger-bg transition-colors cursor-pointer"
                        role="menuitem"
                        onClick={handleMenuDelete}
                      >
                        <Trash2 size={13} className="text-fs-danger" aria-hidden="true" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
