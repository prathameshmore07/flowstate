import { useCallback, useMemo, useState } from 'react';
import { CreateCardModal } from './CreateCardModal';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { useBoardStore } from '../../store/boardStore';
import { useUIStore } from '../../store/uiStore';
import { useBoardActions } from '../../hooks/useBoardActions';
import { useUserStore } from '../../store/userStore';
import { ColumnWrapper } from './ColumnWrapper';
import { AddColumnButton } from './AddColumnButton';
import { AddProjectButton } from './AddProjectButton';
import { CardDetailPanel } from './CardDetailPanel';
import { TaskCard } from './TaskCard';
import { AddAssigneeButton } from './AddAssigneeButton';
import { AddSeverityButton } from './AddSeverityButton';

function matchesSearch(card, query) {
  const q = query.toLowerCase();
  return card.title.toLowerCase().includes(q) || card.description.toLowerCase().includes(q);
}

export function BoardStage() {
  const board = useBoardStore((state) => state.board);
  const activeCardId = useUIStore((state) => state.activeCardId);
  const creatingCardOptions = useUIStore((state) => state.creatingCardOptions);
  const filters = useUIStore((state) => state.filters);
  const organizeBy = useUIStore((state) => state.organizeBy);
  const { moveCard, moveColumn, moveProject, moveAssignee, moveSeverity, editCard } = useBoardActions();
  const currentUser = useUserStore((state) => state.currentUser);

  const [activeItem, setActiveItem] = useState(null);

  const statusColumns = useMemo(
    () => board.columnOrder.map((id) => board.columns[id]).filter(Boolean),
    [board.columnOrder, board.columns]
  );

  const searchQuery = filters.searchQuery.trim();

  // Helper to filter all board cards
  const getFilteredBoardCards = useCallback(() => {
    let cards = Object.values(board.cards);
    if (searchQuery) {
      cards = cards.filter((card) => matchesSearch(card, searchQuery));
    }
    if (filters.tagIds && filters.tagIds.length > 0) {
      cards = cards.filter((card) =>
        card.tagIds && card.tagIds.some((tagId) => filters.tagIds.includes(tagId))
      );
    }
    if (filters.priorities && filters.priorities.length > 0) {
      cards = cards.filter((card) =>
        filters.priorities.includes(card.priority)
      );
    }
    if (filters.assigneeId && filters.assigneeId !== 'all') {
      if (filters.assigneeId === 'unassigned') {
        cards = cards.filter((card) => !card.assigneeId);
      } else {
        cards = cards.filter((card) => card.assigneeId === filters.assigneeId);
      }
    }
    return cards;
  }, [board.cards, searchQuery, filters]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragStart = useCallback((event) => {
    const { active } = event;
    const type = active.data.current?.type;
    if (type) setActiveItem({ type, id: String(active.id) });
  }, []);

  const handleDragEnd = useCallback(
    (event) => {
      setActiveItem(null);
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const activeType = active.data.current?.type;
      
      if (activeType === 'card') {
        const activeCardId = active.id;
        const overId = String(over.id);
        
        const card = board.cards[activeCardId];
        if (!card) return;

        // If in standard Status mode
        if (organizeBy === 'status') {
          // Find standard destination column
          let destColId = null;
          let destIndex = 0;
          
          if (over.data.current?.type === 'column') {
            destColId = overId;
            destIndex = board.columns[destColId]?.cardIds.length || 0;
          } else {
            const overCard = board.cards[overId];
            if (overCard) {
              destColId = overCard.columnId;
              const overCol = board.columns[destColId];
              if (overCol) {
                const overIndex = overCol.cardIds.indexOf(overId);
                destIndex = overIndex >= 0 ? overIndex : 0;
              }
            }
          }

          if (destColId) {
            const fromColId = card.columnId;
            const fromCol = board.columns[fromColId];
            const fromIndex = fromCol ? fromCol.cardIds.indexOf(activeCardId) : 0;
            
            // Adjust toIndex if dropping in the same column after the current position
            if (fromColId === destColId && fromIndex < destIndex) {
              destIndex--;
            }

            moveCard(activeCardId, fromColId, fromIndex, destColId, destIndex);
          }
        } else {
          // Flat Grouping Modes (Assignee, Project, Severity)
          // overId is the group ID. If we dropped on a card, find its group ID.
          let destGroupId = null;
          
          if (over.data.current?.type === 'column') {
            destGroupId = overId.replace('group___', '');
          } else {
            const overCard = board.cards[overId];
            if (overCard) {
              if (organizeBy === 'project') {
                destGroupId = overCard.projectId;
              } else if (organizeBy === 'severity') {
                destGroupId = overCard.priority;
              } else if (organizeBy === 'assignee') {
                destGroupId = overCard.assigneeId;
              }
            }
          }

          if (destGroupId) {
            const sourceGroupId = 
              organizeBy === 'project' ? card.projectId :
              organizeBy === 'assignee' ? card.assigneeId :
              card.priority;
              
            if (sourceGroupId !== destGroupId) {
              let patch = {};
              if (organizeBy === 'project') patch.projectId = destGroupId;
              else if (organizeBy === 'assignee') patch.assigneeId = destGroupId;
              else if (organizeBy === 'severity') patch.priority = destGroupId;
              
              editCard(activeCardId, patch);
            }
          }
        }
      } else if (activeType === 'column') {
        const fromIndex = board.columnOrder.indexOf(active.id);
        const toIndex = board.columnOrder.indexOf(over.id);
        if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
          moveColumn(fromIndex, toIndex);
        } else {
          // Check if it's a dynamic column group
          const activeRealId = active.id.replace('group___', '');
          const overRealId = over.id.replace('group___', '');

          if (organizeBy === 'project') {
            const pFrom = board.projectOrder.indexOf(activeRealId);
            const pTo = board.projectOrder.indexOf(overRealId);
            if (pFrom !== -1 && pTo !== -1 && pFrom !== pTo) moveProject(pFrom, pTo);
          } else if (organizeBy === 'assignee') {
            const aFrom = board.memberOrder.indexOf(activeRealId);
            const aTo = board.memberOrder.indexOf(overRealId);
            if (aFrom !== -1 && aTo !== -1 && aFrom !== aTo) moveAssignee(aFrom, aTo);
          } else if (organizeBy === 'severity') {
            const sFrom = board.severityOrder.indexOf(activeRealId);
            const sTo = board.severityOrder.indexOf(overRealId);
            if (sFrom !== -1 && sTo !== -1 && sFrom !== sTo) moveSeverity(sFrom, sTo);
          }
        }
      }
    },
    [board, moveCard, moveColumn, editCard, organizeBy]
  );

  const handleDragCancel = useCallback(() => {
    setActiveItem(null);
  }, []);

  const draggedCard = activeItem?.type === 'card' ? board.cards[activeItem.id] : null;

  // Render logic
  const renderColumns = () => {
    if (organizeBy === 'status') {
      return (
        <SortableContext items={board.columnOrder} strategy={horizontalListSortingStrategy}>
          <div className="flex h-full items-start gap-4 min-w-max pb-8 w-fit">
            {statusColumns.map((column) => {
              // Filter cards natively using column.cardIds to preserve ordering
              let cardsInCol = column.cardIds.map(id => board.cards[id]).filter(Boolean);
              
              if (searchQuery) cardsInCol = cardsInCol.filter(c => matchesSearch(c, searchQuery));
              if (filters.tagIds?.length) cardsInCol = cardsInCol.filter(c => c.tagIds?.some(t => filters.tagIds.includes(t)));
              if (filters.priorities?.length) cardsInCol = cardsInCol.filter(c => filters.priorities.includes(c.priority));
              if (filters.assigneeId && filters.assigneeId !== 'all') {
                cardsInCol = cardsInCol.filter(c => filters.assigneeId === 'unassigned' ? !c.assigneeId : c.assigneeId === filters.assigneeId);
              }

              return (
                <ColumnWrapper
                  key={column.id}
                  column={column}
                  cards={cardsInCol}
                  tags={board.tags}
                  isGroupMode={false}
                />
              );
            })}
            <AddColumnButton />
          </div>
        </SortableContext>
      );
    }

    // Dynamic grouping modes (Assignee, Project, Severity)
    const allFilteredCards = getFilteredBoardCards();
    let groups = [];
    
    if (organizeBy === 'assignee') {
      const order = board.memberOrder || [];
      const members = board.members || {};
      
      let activeMembers = order.map(id => members[id]).filter(Boolean);
      if (currentUser && !activeMembers.some(m => m.id === currentUser.id)) {
        activeMembers = [
          { id: currentUser.id, name: currentUser.name, color: '#14B8A6' },
          ...activeMembers
        ];
      }
      
      groups = activeMembers.map(m => {
        return { id: m.id, title: m.name, type: 'assignee', color: m.color || '#8B5CF6' };
      });
    } else if (organizeBy === 'severity') {
      const order = board.severityOrder || [];
      const severities = board.severities || {};
      groups = order.map(id => {
        const s = severities[id];
        return { id: s.id, title: s.name, type: 'severity', color: s.color || '#F59E0B' };
      });
    } else if (organizeBy === 'project') {
      const projOrder = board.projectOrder || [];
      const projects = board.projects || {};
      groups = projOrder.map(id => {
        const p = projects[id];
        return { id: p.id, title: p.name, type: 'project', color: p.color };
      });
    }

    // Create virtual columns for groups
    const virtualColumns = groups.map(g => {
      const cardsInGroup = allFilteredCards.filter(c => {
        if (g.type === 'assignee') return c.assigneeId === g.id;
        if (g.type === 'severity') return c.priority === g.id;
        if (g.type === 'project') return c.projectId === g.id;
        return false;
      });
      
      return {
        id: `group___${g.id}`,
        title: g.title,
        color: g.color,
        cardIds: cardsInGroup.map(c => c.id), // Just for length mapping
        _cards: cardsInGroup // Attach directly to bypass cardIds lookup
      };
    });

    const groupIds = virtualColumns.map(vc => vc.id);

    return (
      <SortableContext items={groupIds} strategy={horizontalListSortingStrategy}>
        <div className="flex h-full items-start gap-4 min-w-max pb-8 w-fit">
          {virtualColumns.map((vc) => (
            <ColumnWrapper
              key={vc.id}
              column={vc}
              cards={vc._cards}
              tags={board.tags}
              isGroupMode={true}
              columnType={organizeBy}
            />
          ))}
          {organizeBy === 'project' && <AddProjectButton />}
          {organizeBy === 'assignee' && <AddAssigneeButton />}
          {organizeBy === 'severity' && <AddSeverityButton />}
        </div>
      </SortableContext>
    );
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <section
        className="flex-1 overflow-auto bg-fs-canvas px-6 py-6"
        aria-label="Board"
      >
        {renderColumns()}
      </section>

      <DragOverlay dropAnimation={{ duration: 200, easing: 'ease-out' }}>
        {draggedCard && (
          <div style={{ transform: 'rotate(2deg) scale(1.02)', opacity: 0.95 }}>
            <TaskCard
              card={draggedCard}
              columnId={draggedCard.columnId}
              tags={(draggedCard.tagIds || []).map(t => board.tags[t]).filter(Boolean)}
              onDeleteRequest={() => undefined}
              isOverlay
            />
          </div>
        )}
      </DragOverlay>

      {activeCardId && board.cards[activeCardId] && <CardDetailPanel cardId={activeCardId} />}
      {creatingCardOptions && <CreateCardModal options={creatingCardOptions} />}
    </DndContext>
  );
}
