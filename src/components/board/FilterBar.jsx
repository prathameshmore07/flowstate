import { useCallback, useMemo } from 'react';
import { useUIStore } from '../../store/uiStore';
import { useBoardStore } from '../../store/boardStore';
import { X, SlidersHorizontal, Lock } from 'lucide-react';
import { useUserStore } from '../../store/userStore';
import { showToast } from '../ui/Toast';
import { getStringColor } from '../../utils/colors';

export function FilterBar() {
  const isOpen = useUIStore((state) => state.filterBarOpen);
  const filters = useUIStore((state) => state.filters);
  const setFilters = useUIStore((state) => state.setFilters);
  const setLockedFeatureModalOpen = useUIStore((state) => state.setLockedFeatureModalOpen);
  const board = useBoardStore((state) => state.board);

  const tagsList = useMemo(() => {
    const allTags = new Set();
    Object.values(board.cards || {}).forEach((card) => {
      (card.tagIds || []).forEach((tag) => allTags.add(tag));
    });
    return Array.from(allTags).sort();
  }, [board.cards]);

  const { currentUser } = useUserStore();
  const isFree = currentUser?.plan === 'FREE';

  const handlePriorityToggle = useCallback(
    (priority) => {
      if (isFree) {
        setLockedFeatureModalOpen(true);
        return;
      }
      const activePriorities = filters.priorities || [];
      const nextPriorities = activePriorities.includes(priority)
        ? activePriorities.filter((p) => p !== priority)
        : [...activePriorities, priority];
      setFilters({ ...filters, priorities: nextPriorities });
    },
    [filters, setFilters, isFree],
  );

  const handleTagToggle = useCallback(
    (tagId) => {
      const activeTags = filters.tagIds || [];
      const nextTags = activeTags.includes(tagId)
        ? activeTags.filter((t) => t !== tagId)
        : [...activeTags, tagId];
      setFilters({ ...filters, tagIds: nextTags });
    },
    [filters, setFilters],
  );

  const handleClearFilters = useCallback(() => {
    setFilters({
      tagIds: [],
      priorities: [],
      searchQuery: '',
      assigneeId: 'all',
    });
  }, [setFilters]);

  if (!isOpen) return null;

  const prioritiesList = ['low', 'medium', 'high', 'urgent'];
  const hasActiveFilters =
    (filters.priorities && filters.priorities.length > 0) ||
    (filters.tagIds && filters.tagIds.length > 0) ||
    (filters.searchQuery && filters.searchQuery.trim() !== '') ||
    (filters.assigneeId && filters.assigneeId !== 'all');

  return (
    <div className="absolute right-0 top-9 z-30 w-72 rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-4 shadow-[0_12px_48px_rgba(0,0,0,0.8)] flex flex-col gap-4 text-white text-left font-sans select-none">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-zinc-400">
          <SlidersHorizontal size={12} className="text-[#14B8A6]" />
          <span className="text-[10px] font-mono uppercase tracking-wider font-semibold">Workspace Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="flex items-center gap-1 text-[9px] font-mono text-zinc-500 hover:text-white transition-colors cursor-pointer"
          >
            <X size={10} />
            Clear all
          </button>
        )}
      </div>

      {/* Search Input */}
      <div className="relative w-full">
        <input
          type="text"
          className="w-full bg-[#050505] border border-[#1A1A1A] rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-650 focus:outline-none focus:border-[#14B8A6]/60 transition-colors"
          placeholder="Filter by keyword..."
          value={filters.searchQuery}
          onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
        />
      </div>

      <div className="h-px bg-[#1A1A1A]" />

      {/* Priority Filters */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1">
          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Priority</span>
          {isFree && <Lock size={8} className="text-[#14B8A6]" />}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {prioritiesList.map((priority) => {
            const isSelected = filters.priorities?.includes(priority);
            return (
              <button
                key={priority}
                type="button"
                onClick={() => handlePriorityToggle(priority)}
                className={`h-7 rounded-lg px-2.5 text-[10px] font-semibold uppercase tracking-wider transition-all text-left flex items-center justify-between cursor-pointer ${
                  isFree ? 'opacity-50 cursor-not-allowed' : ''
                } ${
                  isSelected
                    ? getPriorityActiveStyle(priority)
                    : 'bg-[#050505] border border-[#1A1A1A] text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
              >
                <span>{priority}</span>
                {isFree ? (
                  <Lock size={8} className="text-zinc-500" />
                ) : (
                  isSelected && <span className="text-[10px]">✓</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-[#1A1A1A]" />

      {/* Tag Filters */}
      <div className="space-y-1.5">
        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Tags</span>
        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto scrollbar-none">
          {tagsList.length === 0 ? (
            <span className="text-[10px] text-zinc-600 font-mono">No tags available</span>
          ) : (
            tagsList.map((tagString) => {
              const isSelected = filters.tagIds?.includes(tagString);
              const { color } = getStringColor(tagString);
              return (
                <button
                  key={tagString}
                  type="button"
                  onClick={() => handleTagToggle(tagString)}
                  className={`flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[10px] font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#14B8A6]/15 text-white border border-[#14B8A6]/45'
                      : 'bg-[#050505] border border-[#1A1A1A] text-zinc-400 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span>{tagString}</span>
                  {isSelected && <span className="text-[9px] ml-0.5">✓</span>}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="h-px bg-[#1A1A1A]" />

      {/* Status (Mock Selection) */}
      <div className="space-y-1.5">
        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Status (Future Ready)</span>
        <div className="grid grid-cols-2 gap-1.5 opacity-40 select-none pointer-events-none">
          <div className="h-7 bg-[#050505] border border-[#1A1A1A] text-zinc-500 rounded-lg px-2.5 text-[10px] font-semibold flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-fs-text-3" />
            <span>Todo</span>
          </div>
          <div className="h-7 bg-[#050505] border border-[#1A1A1A] text-zinc-500 rounded-lg px-2.5 text-[10px] font-semibold flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-[#14B8A6]" />
            <span>In Progress</span>
          </div>
        </div>
      </div>

      <div className="h-px bg-[#1A1A1A]" />

      {/* Assignee */}
      <div className="space-y-1.5 relative">
        <div className="flex items-center gap-1">
          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Assignee</span>
          {isFree && <Lock size={8} className="text-[#14B8A6]" />}
        </div>
        {isFree && (
          <div 
            className="absolute inset-0 z-10 top-5 cursor-pointer" 
            onClick={() => setLockedFeatureModalOpen(true)}
          />
        )}
        <select
          value={filters.assigneeId || 'all'}
          onChange={(e) => setFilters({ ...filters, assigneeId: e.target.value })}
          className={`w-full h-8 bg-[#050505] border border-[#1A1A1A] rounded-lg px-2 text-xs transition-colors ${
            isFree 
              ? 'opacity-50 text-zinc-500 select-none' 
              : 'text-white focus:outline-none focus:border-[#14B8A6]/60'
          }`}
          disabled={isFree}
        >
          <option value="all" className="bg-[#0D0D0D]">All Members</option>
          <option value="unassigned" className="bg-[#0D0D0D]">Unassigned</option>
          {board.memberOrder?.map((id) => {
            const m = board.members?.[id];
            if (!m) return null;
            return (
              <option key={m.id} value={m.id} className="bg-[#0D0D0D]">
                {m.name}
              </option>
            );
          })}
        </select>
      </div>
    </div>
  );
}

function getPriorityActiveStyle(priority) {
  switch (priority) {
    case 'urgent':
      return 'bg-red-500/10 text-red-400 border border-red-500/30';
    case 'high':
      return 'bg-amber-500/10 text-amber-400 border border-amber-500/30';
    case 'medium':
      return 'bg-[#7C5CFF]/15 text-[#9D85FF] border border-[#7C5CFF]/35';
    case 'low':
      return 'bg-fs-surface text-fs-text-2 border border-fs-border';
    default:
      return '';
  }
}

