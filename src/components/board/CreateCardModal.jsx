import { useCallback, useEffect, useRef, useState } from 'react';
import { X, Lock } from 'lucide-react';
import { useBoardStore } from '../../store/boardStore';
import { useUIStore } from '../../store/uiStore';
import { useBoardActions } from '../../hooks/useBoardActions';
import { useUserStore } from '../../store/userStore';
import { getStringColor } from '../../utils/colors';

export function CreateCardModal({ options }) {
  const board = useBoardStore((state) => state.board);
  const setCreatingCardOptions = useUIStore((state) => state.setCreatingCardOptions);
  const setUpgradeModalOpen = useUIStore((state) => state.setUpgradeModalOpen);
  const setUpgradeTargetTier = useUIStore((state) => state.setUpgradeTargetTier);
  const { addCard } = useBoardActions();
  const currentUser = useUserStore((state) => state.currentUser);
  const isFreePlan = currentUser?.plan === 'FREE';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(options?.priority || 'medium');
  const [assigneeId, setAssigneeId] = useState(options?.assigneeId || '');
  const [projectId, setProjectId] = useState(options?.projectId || board.projectOrder?.[0] || '');
  const [selectedTagIds, setSelectedTagIds] = useState(options?.tagIds || []);
  const [tagInputText, setTagInputText] = useState('');
  const [columnId, setColumnId] = useState(options?.columnId || board.columnOrder?.[0] || '');
  const [dueDate, setDueDate] = useState(options?.dueDate || '');
  const [estimatedHours, setEstimatedHours] = useState(options?.estimatedHours || '');
  const [isDirty, setIsDirty] = useState(false);
  const panelRef = useRef(null);

  const existingTags = Array.from(
    new Set(
      Object.values(board.cards || {}).flatMap(card => card.tagIds || [])
    )
  ).sort();
  const availableTags = existingTags.filter(tag => !selectedTagIds.includes(tag));

  const handleClose = useCallback(() => setCreatingCardOptions(null), [setCreatingCardOptions]);

  const handleSave = useCallback(() => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    addCard(columnId, trimmedTitle, {
      description,
      priority,
      assigneeId: assigneeId || undefined,
      projectId: projectId || undefined,
      tagIds: selectedTagIds,
      dueDate: dueDate || undefined,
      estimatedHours: estimatedHours ? Number(estimatedHours) : undefined,
    });
    
    setIsDirty(false);
  }, [addCard, title, description, priority, assigneeId, projectId, selectedTagIds, columnId, dueDate, estimatedHours]);

  const handleSaveAndClose = useCallback(() => {
    if (isDirty) handleSave();
    handleClose();
  }, [isDirty, handleSave, handleClose]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') handleClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [handleClose]);

  // Focus trap
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    function trapFocus(event) {
      if (event.key !== 'Tab') return;
      const focusable = panel.querySelectorAll(
        'button, input, textarea, select, [tabindex]:not([tabindex="-1"])',
      );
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
    panel.addEventListener('keydown', trapFocus);
    return () => panel.removeEventListener('keydown', trapFocus);
  }, []);

  const removeTag = useCallback((tagToRemove) => {
    setSelectedTagIds((prev) => {
      setIsDirty(true);
      return prev.filter((tag) => tag !== tagToRemove);
    });
  }, []);

  const handleTagKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const newTag = tagInputText.trim();
      if (newTag && !selectedTagIds.includes(newTag)) {
        setSelectedTagIds(prev => [...prev, newTag]);
        setTagInputText('');
        setIsDirty(true);
      }
    }
  }, [tagInputText, selectedTagIds]);

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        className="fixed top-1/2 left-1/2 z-50 h-[560px] max-h-[90vh] w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-xl border border-fs-border-mid bg-fs-elevated shadow-overlay flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-card-title-label"
      >
        {/* Header */}
        <div className="flex h-12 items-center justify-between border-b border-fs-border px-4">
          <span
            id="create-card-title-label"
            className="text-label uppercase tracking-wider text-fs-text-3"
          >
            Create Task
          </span>
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded-btn text-fs-text-2 hover:bg-fs-surface hover:text-fs-text-1"
            aria-label="Close card detail"
            onClick={handleClose}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          {/* Title */}
          <div>
            <label htmlFor="create-card-title" className="mb-1 block text-label text-fs-text-2">
              Title
            </label>
            <input
              id="create-card-title"
              type="text"
              autoFocus
              className="h-9 w-full rounded-btn border border-fs-border bg-fs-surface px-3 text-body text-fs-text-1 placeholder:text-fs-text-3 focus:border-fs-iris-400 focus:outline-none"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setIsDirty(true);
              }}
              placeholder="Card title"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="create-card-description"
              className="mb-1 block text-label text-fs-text-2"
            >
              Description
            </label>
            <textarea
              id="create-card-description"
              className="min-h-[80px] w-full resize-y rounded-btn border border-fs-border bg-fs-surface px-3 py-2 text-body text-fs-text-1 placeholder:text-fs-text-3 focus:border-fs-iris-400 focus:outline-none"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setIsDirty(true);
              }}
              placeholder="Add a description…"
            />
          </div>

          {/* Priority */}
          <div>
            <span className="mb-1 block text-label text-fs-text-2">Severity</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Severity selection">
              {board.severityOrder?.length === 0 && (
                <span className="text-[12px] text-fs-text-3 italic">No severities configured</span>
              )}
              {board.severityOrder?.map((sevId) => {
                const s = board.severities[sevId];
                if (!s) return null;
                const selected = priority === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className="h-7 rounded-btn px-3 text-label transition-colors border"
                    style={
                      selected
                        ? { backgroundColor: `${s.color}20`, color: s.color, borderColor: s.color }
                        : { backgroundColor: 'transparent', color: 'var(--fs-text-2)', borderColor: 'var(--fs-border)' }
                    }
                    aria-pressed={selected}
                    onClick={() => {
                      setPriority(s.id);
                      setIsDirty(true);
                    }}
                  >
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Assignee */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="create-card-assignee" className="block text-label text-fs-text-2">
                Assignee
              </label>
              {isFreePlan && <Lock size={12} className="text-fs-text-3" aria-hidden="true" />}
            </div>
            {isFreePlan ? (
              <button
                type="button"
                className="flex items-center justify-between h-9 w-full rounded-btn border border-fs-border bg-fs-surface px-3 text-[13px] text-fs-text-3 opacity-60 cursor-not-allowed text-left focus:outline-none"
                onClick={() => {
                  setUpgradeTargetTier('PREMIUM');
                  setUpgradeModalOpen(true);
                }}
              >
                <span>Unassigned</span>
              </button>
            ) : (
              <select
                id="create-card-assignee"
                className="h-9 w-full rounded-btn border border-fs-border bg-fs-surface px-3 text-[13px] text-fs-text-1 focus:border-fs-iris-400 focus:outline-none"
                value={assigneeId}
                onChange={(e) => {
                  setAssigneeId(e.target.value);
                  setIsDirty(true);
                }}
              >
                <option value="" className="bg-[#0D0D0D] text-white">Unassigned</option>
                {(() => {
                  let activeMembers = board.memberOrder?.map(id => board.members[id]).filter(Boolean) || [];
                  if (currentUser && !activeMembers.some(m => m.id === currentUser.id)) {
                    activeMembers = [
                      { id: currentUser.id, name: currentUser.name },
                      ...activeMembers
                    ];
                  }
                  return activeMembers.map((m) => (
                    <option key={m.id} value={m.id} className="bg-[#0D0D0D] text-white">
                      {m.name}
                    </option>
                  ));
                })()}
              </select>
            )}
          </div>

          {/* Project */}
          <div>
            <label htmlFor="create-card-project" className="mb-1 block text-label text-fs-text-2">
              Project
            </label>
            <select
              id="create-card-project"
              className="h-9 w-full rounded-btn border border-fs-border bg-fs-surface px-3 text-[13px] text-fs-text-1 focus:border-fs-iris-400 focus:outline-none"
              value={projectId}
              onChange={(e) => {
                setProjectId(e.target.value);
                setIsDirty(true);
              }}
            >
              {board.projectOrder?.map((pid) => {
                const p = board.projects[pid];
                if (!p) return null;
                return (
                  <option key={p.id} value={p.id} className="bg-[#0D0D0D] text-white">
                    {p.name}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Create in Column */}
          <div>
            <label htmlFor="create-card-column" className="mb-1 block text-label text-fs-text-2">
              Status Column
            </label>
            <select
              id="create-card-column"
              className="h-9 w-full rounded-btn border border-fs-border bg-fs-surface px-3 text-[13px] text-fs-text-1 focus:border-fs-iris-400 focus:outline-none"
              value={columnId}
              onChange={(e) => {
                setColumnId(e.target.value);
                setIsDirty(true);
              }}
            >
              {board.columnOrder.map((colId) => {
                const col = board.columns[colId];
                return (
                  <option key={colId} value={colId} className="bg-[#0D0D0D] text-white">
                    {col?.title ?? colId}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Due Date & Estimated Hours */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label htmlFor="create-card-due-date" className="mb-1 block text-label text-fs-text-2">
                Due Date
              </label>
              <input
                id="create-card-due-date"
                type="date"
                className="h-9 w-full rounded-btn border border-fs-border bg-fs-surface px-3 text-[13px] text-fs-text-1 focus:border-fs-iris-400 focus:outline-none"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  setIsDirty(true);
                }}
              />
            </div>
            <div className="flex-1">
              <label htmlFor="create-card-estimated-hours" className="mb-1 block text-label text-fs-text-2">
                Estimated Hours
              </label>
              <input
                id="create-card-estimated-hours"
                type="number"
                min="0"
                step="0.5"
                placeholder="e.g. 2.5"
                className="h-9 w-full rounded-btn border border-fs-border bg-fs-surface px-3 text-[13px] text-fs-text-1 focus:border-fs-iris-400 focus:outline-none placeholder:text-fs-text-3"
                value={estimatedHours}
                onChange={(e) => {
                  setEstimatedHours(e.target.value);
                  setIsDirty(true);
                }}
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <span className="mb-1 block text-label text-fs-text-2">Tags</span>
            <div className="flex flex-col gap-2">
              {selectedTagIds.length > 0 && (
                <div className="flex flex-wrap gap-2" role="list" aria-label="Selected tags">
                  {selectedTagIds.map((tagString) => {
                    const { color, bg, border } = getStringColor(tagString);
                    return (
                      <span
                        key={tagString}
                        className="rounded-tag border px-2 py-0.5 text-[11px] font-medium flex items-center gap-1"
                        style={{
                          color: color,
                          backgroundColor: bg,
                          borderColor: border,
                        }}
                      >
                        {tagString}
                        <button
                          type="button"
                          onClick={() => removeTag(tagString)}
                          className="hover:text-white transition-colors cursor-pointer p-0.5 -mr-1"
                          aria-label={`Remove tag ${tagString}`}
                        >
                          <X size={10} />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
              <input
                type="text"
                placeholder="Type a tag and press Enter"
                className="h-9 w-full rounded-btn border border-fs-border bg-fs-surface px-3 text-[13px] text-fs-text-1 focus:border-fs-iris-400 focus:outline-none placeholder:text-fs-text-3"
                value={tagInputText}
                onChange={(e) => setTagInputText(e.target.value)}
                onKeyDown={handleTagKeyDown}
              />
              {availableTags.length > 0 && (
                <div className="mt-1.5">
                  <span className="mb-2 block text-[10px] text-fs-text-3 font-mono uppercase tracking-wider">Existing Workspace Tags</span>
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map((tagString) => {
                      const { color, bg, border } = getStringColor(tagString);
                      return (
                        <button
                          key={tagString}
                          type="button"
                          onClick={() => {
                            setSelectedTagIds(prev => [...prev, tagString]);
                            setIsDirty(true);
                          }}
                          className="rounded-tag border px-2 py-0.5 text-[11px] font-medium transition-transform hover:scale-105 cursor-pointer"
                          style={{
                            color: color,
                            backgroundColor: bg,
                            borderColor: border,
                          }}
                        >
                          {tagString}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex h-14 items-center justify-end gap-3 border-t border-fs-border px-4">
          <button
            type="button"
            className="h-8 rounded-btn border border-fs-border px-4 text-caption text-fs-text-2 hover:border-fs-border-mid hover:text-fs-text-1"
            onClick={handleClose}
          >
            Discard
          </button>
          <button
            type="button"
            className="h-8 rounded-btn bg-fs-iris-400 px-4 text-caption text-white hover:bg-fs-iris-600 disabled:opacity-40"
            disabled={!title.trim()}
            onClick={handleSaveAndClose}
          >
            Create Task
          </button>
        </div>
      </div>
    </>
  );
}
