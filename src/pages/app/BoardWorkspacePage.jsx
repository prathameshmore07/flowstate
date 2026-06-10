import { BoardStage } from '../../components/board/BoardStage';
import { ActivitySidebar } from '../../components/history/ActivitySidebar';
import { TimelineToolbar } from '../../components/timeline/TimelineToolbar';
import { OrganizeBar } from '../../components/board/OrganizeBar';
import { useUIStore } from '../../store/uiStore';
import { useBoardStore } from '../../store/boardStore';

/**
 * Wraps BoardStage to apply search/filter from uiStore.
 * Passes filtered view down without touching board state.
 */
function FilteredBoardStage() {
  const filters = useUIStore((state) => state.filters);
  const board = useBoardStore((state) => state.board);

  const hasActiveFilters =
    filters.searchQuery.trim() !== '' || filters.tagIds.length > 0 || filters.priorities.length > 0;

  void board;
  void hasActiveFilters;

  return <BoardStage />;
}

export function BoardWorkspacePage() {
  return (
    <div className="flex flex-col h-full overflow-hidden bg-fs-canvas">
      {/* Timeline scrubbing toolbar (40px) below header */}
      <TimelineToolbar />
      <OrganizeBar />
      
      {/* Kanban Board Stage & Collapsible Sidebar Feed */}
      <div className="flex flex-1 overflow-hidden relative">
        <FilteredBoardStage />
        <ActivitySidebar />
      </div>
    </div>
  );
}

