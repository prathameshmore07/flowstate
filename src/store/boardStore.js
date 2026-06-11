import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createInitialBoard } from '../utils/boardFactory';
import { createCardId, createColumnId } from '../utils/id';

/** Stable refs to return generated IDs from immer setters */
let _lastCardId = '';
let _lastColumnId = '';

export const useBoardStore = create()(
  devtools(
    subscribeWithSelector(
      immer((set) => ({
        board: { id: '', name: '', cards: {}, columns: {}, projects: {}, members: {}, memberOrder: [], tags: {}, severities: {}, columnOrder: [], projectOrder: [] },

        setBoard: (board) =>
          set((state) => {
            // Migration for old boards that lack projectOrder or use array for projects
            if (Array.isArray(board.projects)) {
              const projOrder = [];
              const projMap = {};
              board.projects.forEach(p => {
                projOrder.push(p.id);
                projMap[p.id] = p;
              });
              board.projects = projMap;
              board.projectOrder = projOrder;
              
              // Migrate orphaned cards to the first project
              if (projOrder.length > 0) {
                const defaultProjectId = projOrder[0];
                Object.values(board.cards).forEach(card => {
                  if (!card.projectId || !projMap[card.projectId]) {
                    card.projectId = defaultProjectId;
                  }
                });
              }
            } else if (!board.projectOrder) {
              board.projectOrder = Object.keys(board.projects || {});
            }

            // Migrate old tags (tag_1, tag_2) to their string values
            const oldTags = board.tags || {};
            if (board.cards) {
              Object.values(board.cards).forEach((card) => {
                if (card.tagIds) {
                  card.tagIds = card.tagIds.map((tagId) => {
                    if (oldTags[tagId]) {
                      return oldTags[tagId].label;
                    }
                    return tagId;
                  });
                }
              });
            }

            state.board = board;
          }),

        setBoardName: (name) =>
          set((state) => {
            state.board.name = name;
            state.board.updatedAt = Date.now();
          }),

        // ── Cards ────────────────────────────────────────────────────────────

        addCard: (columnId, draft) => {
          const cardId = createCardId();
          _lastCardId = cardId;
          const now = Date.now();
          set((state) => {
            state.board.cards[cardId] = {
              id: cardId,
              columnId,
              title: draft.title,
              description: draft.description,
              tagIds: draft.tagIds,
              priority: draft.priority,
              projectId: draft.projectId,
              assigneeId: draft.assigneeId,
              dueDate: draft.dueDate,
              estimatedHours: draft.estimatedHours,
              createdAt: now,
              updatedAt: now,
            };
            state.board.columns[columnId].cardIds.push(cardId);
            state.board.updatedAt = now;
          });
          return _lastCardId;
        },

        editCard: (cardId, patch) =>
          set((state) => {
            const card = state.board.cards[cardId];
            if (!card) return;
            if (patch.title !== undefined) card.title = patch.title;
            if (patch.description !== undefined) card.description = patch.description;
            if (patch.tagIds !== undefined) card.tagIds = patch.tagIds;
            if (patch.priority !== undefined) card.priority = patch.priority;
            if (patch.projectId !== undefined) card.projectId = patch.projectId;
            if (patch.assigneeId !== undefined) card.assigneeId = patch.assigneeId;
            if (patch.dueDate !== undefined) card.dueDate = patch.dueDate;
            if (patch.estimatedHours !== undefined) card.estimatedHours = patch.estimatedHours;
            card.updatedAt = Date.now();
            state.board.updatedAt = Date.now();
          }),

        deleteCard: (cardId) =>
          set((state) => {
            const card = state.board.cards[cardId];
            if (!card) return;
            const col = state.board.columns[card.columnId];
            if (col) col.cardIds = col.cardIds.filter((id) => id !== cardId);
            delete state.board.cards[cardId];
            state.board.updatedAt = Date.now();
          }),

        moveCard: (cardId, fromColumnId, fromIndex, toColumnId, toIndex) =>
          set((state) => {
            const fromCol = state.board.columns[fromColumnId];
            const toCol = state.board.columns[toColumnId];
            if (!fromCol || !toCol) return;

            // Remove from source
            fromCol.cardIds.splice(fromIndex, 1);

            // Insert at destination
            toCol.cardIds.splice(toIndex, 0, cardId);

            // Update card's columnId reference
            if (fromColumnId !== toColumnId) {
              const card = state.board.cards[cardId];
              if (card) card.columnId = toColumnId;
            }

            state.board.updatedAt = Date.now();
          }),

        // ── Columns ──────────────────────────────────────────────────────────

        addColumn: (draft) => {
          const columnId = createColumnId();
          _lastColumnId = columnId;
          set((state) => {
            state.board.columns[columnId] = {
              id: columnId,
              title: draft.title,
              color: draft.color,
              cardIds: [],
            };
            state.board.columnOrder.push(columnId);
            state.board.updatedAt = Date.now();
          });
          return _lastColumnId;
        },

        editColumn: (columnId, patch) =>
          set((state) => {
            const col = state.board.columns[columnId];
            if (!col) return;
            if (patch.title !== undefined) col.title = patch.title;
            if (patch.color !== undefined) col.color = patch.color;
            state.board.updatedAt = Date.now();
          }),

        deleteColumn: (columnId) =>
          set((state) => {
            const col = state.board.columns[columnId];
            if (!col) return;
            for (const cardId of col.cardIds) delete state.board.cards[cardId];
            delete state.board.columns[columnId];
            state.board.columnOrder = state.board.columnOrder.filter((id) => id !== columnId);
            state.board.updatedAt = Date.now();
          }),

        moveColumn: (fromIndex, toIndex) =>
          set((state) => {
            const [col] = state.board.columnOrder.splice(fromIndex, 1);
            if (col !== undefined) {
              state.board.columnOrder.splice(toIndex, 0, col);
            }
            state.board.updatedAt = Date.now();
          }),

        // ── Projects ─────────────────────────────────────────────────────────

        addProject: (draft) => {
          const projectId = draft.id;
          set((state) => {
            state.board.projects[projectId] = {
              id: projectId,
              name: draft.name,
              color: draft.color,
            };
            state.board.projectOrder.push(projectId);
            state.board.updatedAt = Date.now();
          });
          return projectId;
        },

        editProject: (projectId, patch) =>
          set((state) => {
            const proj = state.board.projects[projectId];
            if (!proj) return;
            if (patch.name !== undefined) proj.name = patch.name;
            if (patch.color !== undefined) proj.color = patch.color;
            state.board.updatedAt = Date.now();
          }),

        deleteProject: (projectId, fallbackProjectId) =>
          set((state) => {
            const proj = state.board.projects[projectId];
            if (!proj) return;
            // Migrate orphaned cards to fallback project
            Object.values(state.board.cards).forEach((card) => {
              if (card.projectId === projectId) {
                card.projectId = fallbackProjectId;
              }
            });
            delete state.board.projects[projectId];
            state.board.projectOrder = state.board.projectOrder.filter((id) => id !== projectId);
            state.board.updatedAt = Date.now();
          }),

        moveProject: (fromIndex, toIndex) =>
          set((state) => {
            const [proj] = state.board.projectOrder.splice(fromIndex, 1);
            if (proj !== undefined) {
              state.board.projectOrder.splice(toIndex, 0, proj);
            }
            state.board.updatedAt = Date.now();
          }),
      })),
    ),
    { name: 'FlowState/Board', enabled: import.meta.env.DEV },
  ),
);

export default useBoardStore;
