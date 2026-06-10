import { memo, useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useBoardActions } from '../../hooks/useBoardActions';
import { ColumnHeader } from './ColumnHeader';
import { TaskCard } from './TaskCard';
import { AddCardForm } from './AddCardForm';
import { ConfirmModal } from '../modals/ConfirmModal';
import { DeleteEntityModal } from '../modals/DeleteEntityModal';

export const ColumnWrapper = memo(function ColumnWrapper({ column, cards, tags, isGroupMode, columnType }) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [deletingCardId, setDeletingCardId] = useState(null);
  const [isDeletingColumn, setIsDeletingColumn] = useState(false);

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

  const cardBeingDeleted = deletingCardId ? cards.find((c) => c.id === deletingCardId) : null;
  const realColumnId = column.id.includes('___') ? column.id.split('___')[0] : column.id;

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
            onAddTask={() => setIsAddingCard(true)}
            onArchiveAll={() => archiveColumnTasks(realColumnId)}
            isGroupMode={isGroupMode}
            columnType={columnType}
          />
        </div>

        <SortableContext items={column.cardIds || cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          <div
            className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-2"
            role="list"
            aria-label={`${column.title} cards`}
          >
            {cards.length === 0 && !isAddingCard && (
              <div className="flex-1 flex items-center justify-center min-h-[120px] border-2 border-dashed border-fs-border/50 rounded-lg m-1 group cursor-pointer hover:border-fs-border-mid transition-colors" onClick={() => setIsAddingCard(true)}>
                <div className="flex flex-col items-center gap-1.5 text-fs-text-3 group-hover:text-fs-text-2 transition-colors">
                  <Plus size={16} />
                  <span className="text-[12px] font-medium">Create Task</span>
                </div>
              </div>
            )}

            {cards.map((card) => (
              <TaskCard
                key={card.id}
                card={card}
                columnId={column.id}
                tags={card.tagIds ? card.tagIds.map((tagId) => tags[tagId]).filter(Boolean) : []}
                onDeleteRequest={() => {
                  if (!card.description) {
                    deleteCard(card.id);
                  } else {
                    setDeletingCardId(card.id);
                  }
                }}
              />
            ))}

            {isAddingCard && (() => {
              let addCardOptions = {};
              if (isGroupMode && columnType) {
                const groupId = realColumnId; // realColumnId already has group___ stripped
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
