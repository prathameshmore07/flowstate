import { memo, useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useBoardActions } from '../../hooks/useBoardActions';
import { useUIStore } from '../../store/uiStore';
import { ColumnHeader } from './ColumnHeader';
import { TaskCard } from './TaskCard';
import { AddCardForm } from './AddCardForm';
import { ConfirmModal } from '../modals/ConfirmModal';
import { DeleteEntityModal } from '../modals/DeleteEntityModal';

export const ColumnWrapper = memo(function ColumnWrapper({ column, cards, tags, isGroupMode, columnType }) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [deletingCardId, setDeletingCardId] = useState(null);
  const [isDeletingColumn, setIsDeletingColumn] = useState(false);
  const setCreatingCardOptions = useUIStore((state) => state.setCreatingCardOptions);

  const { deleteCard, deleteColumn, deleteProject, archiveColumnTasks, duplicateColumn, duplicateProject, deleteAssignee, deleteSeverity } = useBoardActions();

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column.id,
    data: { type: 'column' }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  const handleConfirmDeleteCard = useCallback(() => {
    if (deletingCardId) {
      deleteCard(deletingCardId);
      setDeletingCardId(null);
    }
  }, [deletingCardId, deleteCard]);

  const realColumnId = column.id.includes('___') ? column.id.replace('group___', '') : column.id;

  const handleAddTask = useCallback(() => {
    if (isGroupMode) {
      let options = {};
      if (columnType === 'project') options.projectId = realColumnId;
      if (columnType === 'assignee') options.assigneeId = realColumnId;
      if (columnType === 'severity') options.priority = realColumnId;
      setCreatingCardOptions(options);
    } else {
      setIsAddingCard(true);
    }
  }, [isGroupMode, columnType, realColumnId, setCreatingCardOptions]);

  const cardBeingDeleted = deletingCardId ? cards.find((c) => c.id === deletingCardId) : null;

  return (
    <>
      <article
        ref={setNodeRef}
        style={style}
        className={`flex w-[320px] min-w-[320px] max-w-[320px] shrink-0 flex-col overflow-hidden rounded-xl border border-fs-border bg-fs-surface shadow-md transition-shadow ${
          isDragging ? 'shadow-2xl border-fs-border-hi' : ''
        }`}
      >
        <div
          {...attributes}
          {...listeners}
          className={isGroupMode ? "touch-none cursor-default" : "touch-none cursor-grab active:cursor-grabbing"}
        >
          <ColumnHeader
            column={column}
            cardCount={cards.length}
            onDeleteColumn={() => setIsDeletingColumn(true)}
            onDuplicateColumn={(!isGroupMode || columnType === 'project') ? () => {
              const realColId = column.id.replace('group___', '');
              if (columnType === 'project') duplicateProject(realColId);
              else duplicateColumn(realColId);
            } : undefined}
            onAddTask={handleAddTask}
            onArchiveAll={() => archiveColumnTasks(realColumnId)}
            isGroupMode={isGroupMode}
            columnType={columnType}
          />
        </div>

        <SortableContext id={column.id} items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden p-2">
            {cards.length === 0 && (
              <div className="flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-fs-border rounded-xl m-2 bg-fs-surface-hover/30">
                <div className="w-12 h-12 rounded-full bg-fs-elevated border border-fs-border flex items-center justify-center mb-3 shadow-sm">
                  <Plus size={20} className="text-fs-text-3" />
                </div>
                <p className="text-fs-text-2 text-sm font-medium mb-1">No tasks yet</p>
                <p className="text-fs-text-3 text-xs mb-4">Get started by creating a new task</p>
                <button 
                  className="h-8 px-4 bg-fs-iris-400 hover:bg-fs-iris-600 text-white rounded-btn text-xs font-medium transition-colors shadow-sm"
                  onClick={handleAddTask}
                >
                  Create Task
                </button>
              </div>
            )}

            {cards.map((card) => (
              <TaskCard
                key={card.id}
                card={card}
                columnId={column.id}
                tags={(card.tagIds || []).map((tId) => tags[tId]).filter(Boolean)}
                onDeleteRequest={() => setDeletingCardId(card.id)}
              />
            ))}

            {isAddingCard && (() => {
              let addCardOptions = {};
              if (isGroupMode && columnType) {
                const groupId = realColumnId; 
                if (columnType === 'project') addCardOptions.projectId = groupId;
                if (columnType === 'assignee') addCardOptions.assigneeId = groupId;
                if (columnType === 'severity') addCardOptions.priority = groupId;
              }
              return (
                <AddCardForm 
                  columnId={isGroupMode ? undefined : realColumnId} 
                  options={addCardOptions}
                  onClose={() => setIsAddingCard(false)} 
                />
              );
            })()}
          </div>
        </SortableContext>

        {!isAddingCard && (
          <div className="border-t border-fs-border bg-fs-surface px-2 py-2">
            <button
              type="button"
              className="mt-2 flex w-full items-center gap-2 rounded-btn p-2 text-[13px] font-medium text-fs-text-2 hover:bg-fs-surface-hover hover:text-fs-text-1"
              onClick={handleAddTask}
            >
              <Plus size={16} aria-hidden="true" />
              Add Task
            </button>
          </div>
        )}
      </article>

      <ConfirmModal
        isOpen={!!deletingCardId}
        title="Delete card"
        message={`Delete "${cardBeingDeleted?.title ?? ''}"? This action is recorded in history and can be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDeleteCard}
        onCancel={() => setDeletingCardId(null)}
      />

      {(columnType === 'project' || columnType === 'assignee' || columnType === 'severity') ? (
        <DeleteEntityModal
          isOpen={isDeletingColumn}
          entity={{ id: column.id.replace('group___', ''), name: column.title, color: column.color }}
          entityType={columnType}
          onConfirm={(fallbackId) => {
            const realId = column.id.replace('group___', '');
            if (columnType === 'project') deleteProject(realId, fallbackId);
            else if (columnType === 'assignee') deleteAssignee(realId, fallbackId);
            else if (columnType === 'severity') deleteSeverity(realId, fallbackId);
            setIsDeletingColumn(false);
          }}
          onCancel={() => setIsDeletingColumn(false)}
        />
      ) : (
        <ConfirmModal
          isOpen={isDeletingColumn}
          title="Delete Column"
          message={`Are you sure you want to delete the "${column.title}" column and all of its tasks? This action cannot be undone.`}
          confirmLabel="Delete Column"
          verificationText={column.title}
          onConfirm={() => {
            deleteColumn(column.id);
            setIsDeletingColumn(false);
          }}
          onCancel={() => setIsDeletingColumn(false)}
        />
      )}
    </>
  );
});
