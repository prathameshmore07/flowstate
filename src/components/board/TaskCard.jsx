import { memo, useCallback, useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Pencil, Trash2, MoreHorizontal, Tag, Copy, User, Lock, Calendar, Clock } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useUIStore } from '../../store/uiStore';
import { useBoardStore } from '../../store/boardStore';
import { useBoardActions } from '../../hooks/useBoardActions';
import { useUserStore } from '../../store/userStore';
import { getStringColor } from '../../utils/colors';

export const TaskCard = memo(function TaskCard({ card, columnId, tags: propTags, onDeleteRequest, isOverlay = false }) {
  const [isHovered, setIsHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tagMenuOpen, setTagMenuOpen] = useState(false);
  const [assignMenuOpen, setAssignMenuOpen] = useState(false);
  const [menuCoords, setMenuCoords] = useState(null);

  const setActiveCardId = useUIStore((state) => state.setActiveCardId);
  const setUpgradeModalOpen = useUIStore((state) => state.setUpgradeModalOpen);
  const setUpgradeTargetTier = useUIStore((state) => state.setUpgradeTargetTier);
  const cardDensity = useUIStore((state) => state.cardDensity || 'compact');
  const board = useBoardStore((state) => state.board);
  const allTags = board.tags || {};
  const { editCard, duplicateCard } = useBoardActions();
  
  const currentUser = useUserStore((state) => state.currentUser);
  const isFreePlan = currentUser?.plan === 'FREE';

  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
        setTagMenuOpen(false);
        setAssignMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', columnId },
    disabled: isOverlay,
  });

  const style = isOverlay
    ? {}
    : {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.0 : 1, 
      };

  if (isDragging && !isOverlay) {
    style.opacity = 0.3;
  }

  const handleEditClick = useCallback(
    (event) => {
      event.stopPropagation();
      setActiveCardId(card.id);
    },
    [card.id, setActiveCardId],
  );

  const handleDeleteClick = useCallback(
    (event) => {
      event.stopPropagation();
      onDeleteRequest();
    },
    [onDeleteRequest],
  );

  const handleCardClick = useCallback(() => {
    if (!isDragging) setActiveCardId(card.id);
  }, [card.id, isDragging, setActiveCardId]);

  const DENSITY_CLASSES = {
    compact: 'p-3 gap-2',
    comfortable: 'p-4 gap-3',
    spacious: 'p-5 gap-4',
  };

  const statusName = board.columns[card.columnId]?.title || 'Unknown Status';
  const assignee = board.members?.[card.assigneeId];
  const project = board.projects?.[card.projectId];
  const severity = board.severities?.[card.priority];
  const tags = card.tagIds || [];

  return (
    <article
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`group relative rounded-[10px] bg-[#1A1A1A] shadow-[0_1px_3px_rgba(0,0,0,0.35)] transition-all duration-150 ease-out hover:-translate-y-[1px] cursor-grab active:cursor-grabbing hover:border-fs-border-hi flex flex-col justify-start ${DENSITY_CLASSES[cardDensity] || DENSITY_CLASSES.compact}`}
      style={{
        ...style,
        border: `1px solid ${severity?.color ? `${severity.color}80` : '#2A2A2A'}`,
        borderLeft: severity?.color ? `3px solid ${severity.color}` : undefined
      }}
      role="listitem"
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        if (!menuOpen) {
          setTagMenuOpen(false);
          setAssignMenuOpen(false);
        }
      }}
      aria-label={`Card: ${card.title}`}
    >
      {/* Priority & Quick Actions */}
      <div className="flex items-center justify-between">
        {severity && (
          <span
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
            style={{ color: severity.color, backgroundColor: `${severity.color}15` }}
            aria-label={`Severity: ${severity.name}`}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: severity.color }} aria-hidden="true" />
            {severity.name}
          </span>
        )}

        <div
          ref={menuRef}
          className="flex items-center gap-0.5 transition-opacity duration-150 relative"
          style={{ opacity: (isHovered || menuOpen) && !isDragging ? 1 : 0 }}
          aria-hidden={!isHovered && !menuOpen}
        >
          <button
            type="button"
            className="flex h-5 w-5 items-center justify-center rounded text-fs-text-3 hover:bg-fs-surface hover:text-fs-text-1 transition-colors cursor-pointer"
            aria-label={`Edit card: ${card.title}`}
            tabIndex={isHovered ? 0 : -1}
            onClick={handleEditClick}
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <Pencil size={11} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="flex h-5 w-5 items-center justify-center rounded text-fs-text-3 hover:bg-fs-surface hover:text-fs-text-1 transition-colors cursor-pointer"
            aria-label="Card actions menu"
            aria-expanded={menuOpen}
            tabIndex={isHovered ? 0 : -1}
            onClick={(e) => {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              const top = rect.bottom + 4;
              const openUpwards = top + 250 > window.innerHeight;

              setMenuCoords({
                right: window.innerWidth - rect.right,
                top: rect.bottom + 4,
                bottom: window.innerHeight - rect.top + 4,
                openUpwards
              });

              setMenuOpen(!menuOpen);
              setTagMenuOpen(false);
              setAssignMenuOpen(false);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <MoreHorizontal size={12} />
          </button>

          {menuOpen && menuCoords && createPortal(
            <div
              ref={menuRef}
              className="fixed z-[9999] min-w-[165px] rounded-xl border border-fs-border-hi bg-fs-elevated shadow-2xl p-1 overflow-hidden"
              style={{
                right: menuCoords.right,
                ...(menuCoords.openUpwards ? { bottom: menuCoords.bottom } : { top: menuCoords.top })
              }}
              role="menu"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] text-fs-text-1 hover:bg-fs-surface-hover transition-colors cursor-pointer"
                role="menuitem"
                onClick={(e) => {
                  handleEditClick(e);
                  setMenuOpen(false);
                }}
              >
                <Pencil size={12} className="text-fs-text-3" aria-hidden="true" />
                Edit Card
              </button>

              <button
                type="button"
                className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[12px] mt-0.5 ${
                  isFreePlan 
                    ? 'text-fs-text-3 cursor-not-allowed opacity-60' 
                    : 'text-fs-text-1 hover:bg-fs-surface-hover cursor-pointer'
                }`}
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  if (isFreePlan) {
                    setUpgradeTargetTier('PREMIUM');
                    setUpgradeModalOpen(true);
                    setMenuOpen(false);
                    return;
                  }
                  setAssignMenuOpen(!assignMenuOpen);
                  setTagMenuOpen(false);
                }}
              >
                <div className="flex items-center gap-2">
                  <User size={12} className="text-fs-text-3" aria-hidden="true" />
                  Assign To
                </div>
                {isFreePlan ? (
                  <Lock size={10} className="text-fs-text-3" aria-hidden="true" />
                ) : (
                  <span className="text-[9px] text-fs-text-3">{assignMenuOpen ? '▼' : '▶'}</span>
                )}
              </button>

              {assignMenuOpen && (
                <div className="border-t border-fs-border my-1 pt-1 max-h-40 overflow-y-auto px-1 space-y-0.5 scrollbar-none">
                  <button
                    type="button"
                    className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11px] transition-colors hover:bg-fs-surface-hover cursor-pointer ${
                      !card.assigneeId ? 'text-fs-iris-400 font-semibold' : 'text-fs-text-2'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      editCard(card.id, { assigneeId: undefined });
                    }}
                  >
                    <span>Unassigned</span>
                    {!card.assigneeId && <span className="text-[9px]">✓</span>}
                  </button>
                  {(() => {
                    let activeMembers = board.memberOrder?.map(id => board.members[id]).filter(Boolean) || [];
                    if (currentUser && !activeMembers.some(m => m.id === currentUser.id)) {
                      activeMembers = [
                        {
                          id: currentUser.id,
                          name: currentUser.name,
                          color: '#14B8A6'
                        },
                        ...activeMembers
                      ];
                    }
                    return activeMembers.map((m) => {
                    const isAssigned = card.assigneeId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11px] transition-colors hover:bg-fs-surface-hover cursor-pointer ${
                          isAssigned ? 'text-fs-iris-400 font-semibold' : 'text-fs-text-2'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          editCard(card.id, { assigneeId: m.id });
                        }}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.color || '#fff' }} />
                          <span>{m.name}</span>
                        </div>
                        {isAssigned && <span className="text-[9px]">✓</span>}
                      </button>
                    );
                  });
                })()}
              </div>
              )}

              <div className="my-1 border-t border-fs-border" aria-hidden="true" />

              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] text-fs-text-1 hover:bg-fs-surface-hover transition-colors cursor-pointer"
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  duplicateCard(card.id);
                  setMenuOpen(false);
                }}
              >
                <Copy size={12} className="text-fs-text-3" aria-hidden="true" />
                Duplicate Card
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] text-fs-danger hover:bg-fs-danger-bg transition-colors cursor-pointer mt-0.5"
                role="menuitem"
                onClick={(e) => {
                  handleDeleteClick(e);
                  setMenuOpen(false);
                }}
              >
                <Trash2 size={12} className="text-fs-danger" aria-hidden="true" />
                Delete Card
              </button>
            </div>
          , document.body)}
        </div>
      </div>

      {/* Title */}
      <h3 className="text-[13px] font-semibold leading-snug text-fs-text-1 group-hover:text-fs-iris-400 transition-colors">
        {card.title}
      </h3>

      {/* Tags */}
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Tags">
          {tags.map((tagString) => {
            const { color, bg, border } = getStringColor(tagString);
            return (
              <span
                key={tagString}
                className="rounded border px-1.5 py-0.5 text-[9px] font-medium transition-colors"
                style={{
                  color: color,
                  backgroundColor: bg,
                  borderColor: border,
                }}
              >
                {tagString}
              </span>
            );
          })}
        </div>
      )}

      {/* Meta Row: Project, Status & Assignee */}
      <div className="flex items-center gap-1.5 mt-0.5">
        {project && (
          <>
            <span className="text-[11px] font-medium text-fs-text-1">
              {project.name}
            </span>
            <span className="text-fs-text-3 text-[10px]">•</span>
          </>
        )}
        <span className="text-[11px] font-medium text-fs-text-3 flex items-center gap-1">
          {statusName}
        </span>
        {assignee && (
          <>
            <span className="text-fs-text-3 text-[10px]">•</span>
            <div className="flex items-center gap-1">
              <div 
                className="w-3.5 h-3.5 rounded-full flex items-center justify-center border border-fs-border-hi"
                style={{ backgroundColor: assignee.color || '#333' }}
              >
                {assignee.avatar ? (
                  <img src={assignee.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-[7px] font-bold text-white uppercase">{assignee.name.substring(0, 1)}</span>
                )}
              </div>
              <span className="text-[11px] font-medium text-fs-text-2">{assignee.name}</span>
            </div>
          </>
        )}
      </div>

      {/* Due Date & Hours */}
      {(card.dueDate || card.estimatedHours) && (
        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-fs-text-3 font-medium">
          {card.dueDate && (
            <div className="flex items-center gap-1 bg-fs-surface px-1.5 py-0.5 rounded border border-fs-border">
              <Calendar size={10} className="text-fs-text-2" />
              <span>{new Date(card.dueDate).toLocaleDateString()}</span>
            </div>
          )}
          {card.estimatedHours && (
            <div className="flex items-center gap-1 bg-fs-surface px-1.5 py-0.5 rounded border border-fs-border">
              <Clock size={10} className="text-fs-text-2" />
              <span>{card.estimatedHours}h</span>
            </div>
          )}
        </div>
      )}

      {/* Updated Date */}
      <p className="text-[9px] font-mono text-fs-text-3 mt-1">
        Updated {formatDateRelative(card.updatedAt)}
      </p>
    </article>
  );
});

function formatDateRelative(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
