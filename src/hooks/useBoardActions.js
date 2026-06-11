/**
 * useBoardActions — component-facing hook for all board mutations.
 *
 * Every action creates a Command object and passes it to historyEngine.execute().
 * The engine handles: board state update, history recording, persistence.
 *
 * Components MUST call these instead of boardStore mutations directly.
 */

import { useCallback } from 'react';
import { historyEngine } from '../engine/historyEngine';
import { useBoardStore } from '../store/boardStore';
import { useUIStore } from '../store/uiStore';
import { useUserStore } from '../store/userStore';
import { createCardId, createColumnId } from '../utils/id';
import { showToast } from '../components/ui/Toast';
import {
  AddCardCommand,
  DeleteCardCommand,
  EditCardCommand,
  MoveCardCommand,
  AddColumnCommand,
  DeleteColumnCommand,
  EditColumnCommand,
  MoveColumnCommand,
  EditBoardMembersCommand,
  MacroCommand,
  AddProjectCommand,
  EditProjectCommand,
  DeleteProjectCommand,
  MoveProjectCommand,
  AddAssigneeCommand,
  EditAssigneeCommand,
  DeleteAssigneeCommand,
  MoveAssigneeCommand,
  AddSeverityCommand,
  EditSeverityCommand,
  DeleteSeverityCommand,
  MoveSeverityCommand,
} from '../engine/commands';
import { createProjectId } from '../utils/id';

export function useBoardActions() {
  const board = useBoardStore((state) => state.board);

  const addCard = useCallback(
    (columnId, title, options = {}) => {
      const defaultPriority = useUIStore.getState().defaultPriority || undefined;
      const defaultColumnId = useUIStore.getState().defaultColumnId;
      const boardState = useBoardStore.getState().board;
      const targetColumnId = columnId || defaultColumnId || boardState.columnOrder[0];
      const targetPriority = options.priority !== undefined ? options.priority : defaultPriority;
      const targetProjectId = options.projectId !== undefined ? options.projectId : (boardState.projectOrder?.[0] || undefined);
      const targetAssigneeId = options.assigneeId || undefined;

      const cardId = createCardId();
      const cmd = new AddCardCommand(
        targetColumnId,
        { 
          title, 
          description: options.description || '', 
          tagIds: options.tagIds || [], 
          priority: targetPriority, 
          projectId: targetProjectId,
          assigneeId: targetAssigneeId,
          dueDate: options.dueDate || undefined,
          estimatedHours: options.estimatedHours || undefined
        },
        cardId,
      );
      historyEngine.execute(cmd);
      showToast(`Added task "${title}"`, 'success');
      return cardId;
    },
    [],
  );

  const editCard = useCallback(
    (cardId, patch) => {
      const card = board.cards[cardId];
      if (!card) return;
      // Capture before-state for undo
      const before = {};
      const after = {};
      let titleChanged = false;
      let assigneeChanged = false;
      let projectChanged = false;
      let priorityChanged = false;

      for (const key of Object.keys(patch)) {
        if (JSON.stringify(card[key]) !== JSON.stringify(patch[key])) {
          before[key] = card[key];
          after[key] = patch[key];
          if (key === 'title') titleChanged = true;
          if (key === 'assigneeId') assigneeChanged = true;
          if (key === 'projectId') projectChanged = true;
          if (key === 'priority') priorityChanged = true;
        }
      }

      if (Object.keys(after).length === 0) return; // Nothing changed

      let label = `Edit '${card.title}'`;
      if (titleChanged) {
        label = `Rename '${card.title}' → '${patch.title}'`;
      } else if (assigneeChanged) {
        const fromName = card.assigneeId ? board.members?.[card.assigneeId]?.name : 'Unassigned';
        const toName = patch.assigneeId ? board.members?.[patch.assigneeId]?.name : 'Unassigned';
        label = `Assignee changed '${card.title}' ${fromName} → ${toName}`;
      } else if (projectChanged) {
        const fromProj = card.projectId ? board.projects?.[card.projectId]?.name : 'No Project';
        const toProj = patch.projectId ? board.projects?.[patch.projectId]?.name : 'No Project';
        label = `Project changed '${card.title}' ${fromProj} → ${toProj}`;
      } else if (priorityChanged) {
        const fromSev = card.priority ? board.severities?.[card.priority]?.name : card.priority;
        const toSev = patch.priority ? board.severities?.[patch.priority]?.name : patch.priority;
        label = `Priority changed '${card.title}' ${fromSev} → ${toSev}`;
      }

      const cmd = new EditCardCommand(cardId, before, after, label);
      historyEngine.execute(cmd);
    },
    [board.cards],
  );

  const deleteCard = useCallback(
    (cardId) => {
      const card = board.cards[cardId];
      if (!card) return;
      const col = board.columns[card.columnId];
      const sourceIndex = col ? col.cardIds.indexOf(cardId) : 0;
      const cmd = new DeleteCardCommand({
        card: { ...card },
        sourceColumnId: card.columnId,
        sourceIndex: sourceIndex >= 0 ? sourceIndex : 0,
      });
      historyEngine.execute(cmd);
      showToast(`Deleted task "${card.title}"`, 'info');
    },
    [board.cards, board.columns],
  );

  const moveCard = useCallback(
    (cardId, fromColumnId, fromIndex, toColumnId, toIndex) => {
      const card = board.cards[cardId];
      const toCol = board.columns[toColumnId];
      const label =
        fromColumnId === toColumnId
          ? `Reorder '${card?.title ?? cardId}' in ${toCol?.title ?? toColumnId}`
          : `Move '${card?.title ?? cardId}' → ${toCol?.title ?? toColumnId}`;
      const cmd = new MoveCardCommand(cardId, fromColumnId, fromIndex, toColumnId, toIndex, label);
      historyEngine.execute(cmd);
    },
    [board.cards, board.columns],
  );

  const addColumn = useCallback((draft) => {
    const columnId = createColumnId();
    const cmd = new AddColumnCommand(draft, columnId);
    historyEngine.execute(cmd);
    showToast(`Added column "${draft.title}"`, 'success');
    return columnId;
  }, []);

  const editColumn = useCallback(
    (columnId, patch) => {
      const col = board.columns[columnId];
      if (!col) return;
      const before = {};
      const after = {};
      for (const key of Object.keys(patch)) {
        before[key] = col[key];
        after[key] = patch[key];
      }
      const cmd = new EditColumnCommand(columnId, before, after);
      historyEngine.execute(cmd);
    },
    [board.columns],
  );

  const deleteColumn = useCallback(
    (columnId) => {
      const col = board.columns[columnId];
      if (!col) return;
      const sourceIndex = board.columnOrder.indexOf(columnId);
      const cards = col.cardIds.map((cid) => ({ ...board.cards[cid] })).filter(Boolean);
      const cmd = new DeleteColumnCommand({
        column: { ...col },
        cards,
        sourceIndex: sourceIndex >= 0 ? sourceIndex : 0,
      });
      historyEngine.execute(cmd);
      showToast(`Deleted column "${col.title}"`, 'info');
    },
    [board.columns, board.columnOrder, board.cards],
  );

  const duplicateColumn = useCallback((columnId) => {
    const currentBoard = useBoardStore.getState().board;
    const col = currentBoard.columns[columnId];
    if (!col) return;

    const newColumnId = createColumnId();
    const children = [];
    
    // 1. Add the duplicated column
    const addColCmd = new AddColumnCommand({
      title: `${col.title} (Copy)`,
      color: col.color
    }, newColumnId);
    children.push(addColCmd);

    // 2. Duplicate all cards in this column
    col.cardIds.forEach((cid) => {
      const card = currentBoard.cards[cid];
      if (card) {
        const newCardId = createCardId();
        children.push(new AddCardCommand(
          newColumnId,
          {
            title: card.title,
            description: card.description || '',
            tagIds: [...card.tagIds],
            priority: card.priority,
            projectId: card.projectId,
            assigneeId: card.assigneeId
          },
          newCardId
        ));
      }
    });

    const macro = new MacroCommand(`Duplicate column '${col.title}'`, 'copy', children);
    historyEngine.execute(macro);
    showToast(`Duplicated column "${col.title}"`, 'success');
  }, []);

  const moveColumn = useCallback(
    (fromIndex, toIndex) => {
      const colId = board.columnOrder[fromIndex];
      const col = colId ? board.columns[colId] : null;
      const cmd = new MoveColumnCommand(
        colId,
        fromIndex,
        toIndex,
        `Move column '${col?.title ?? 'column'}'`,
      );
      historyEngine.execute(cmd);
    },
    [board.columnOrder, board.columns],
  );

  const duplicateCard = useCallback(
    (cardId) => {
      const card = board.cards[cardId];
      if (!card) return;
      const newCardId = createCardId();
      const title = `${card.title} (Copy)`;
      const cmd = new AddCardCommand(
        card.columnId,
        {
          title,
          description: card.description || '',
          tagIds: [...card.tagIds],
          priority: card.priority,
        },
        newCardId,
      );
      cmd.label = `Duplicate card '${card.title}'`;
      historyEngine.execute(cmd);
      showToast(`Duplicated task "${card.title}"`, 'success');
    },
    [board.cards],
  );

  const archiveDoneCards = useCallback(() => {
    const currentBoard = useBoardStore.getState().board;
    const doneColId = Object.keys(currentBoard.columns).find((id) => {
      const title = currentBoard.columns[id].title.toLowerCase();
      return title.includes('done') || title.includes('completed');
    });
    if (!doneColId) return;
    const doneCol = currentBoard.columns[doneColId];
    if (doneCol.cardIds.length === 0) return;

    const children = doneCol.cardIds.map((cid) => {
      const card = currentBoard.cards[cid];
      const idx = doneCol.cardIds.indexOf(cid);
      const cmd = new DeleteCardCommand({
        card: { ...card },
        sourceColumnId: doneColId,
        sourceIndex: idx >= 0 ? idx : 0,
      });
      cmd.label = `Archived '${card.title}'`;
      return cmd;
    });

    const macro = new MacroCommand('Archive Completed Tasks', 'zap', children);
    historyEngine.execute(macro);
    showToast('Archived completed tasks', 'success');
  }, []);

  const clearBoard = useCallback(() => {
    const currentBoard = useBoardStore.getState().board;
    const children = [];

    for (const colId of currentBoard.columnOrder) {
      const col = currentBoard.columns[colId];
      if (!col) continue;
      for (let i = col.cardIds.length - 1; i >= 0; i--) {
        const cid = col.cardIds[i];
        const card = currentBoard.cards[cid];
        if (!card) continue;
        children.push(
          new DeleteCardCommand({
            card: { ...card },
            sourceColumnId: colId,
            sourceIndex: i,
          }),
        );
      }
    }

    if (children.length === 0) return;
    const macro = new MacroCommand('Clear Board Workspace', 'zap', children);
    historyEngine.execute(macro);
    showToast('Cleared board workspace', 'info');
  }, []);

  const archiveColumnTasks = useCallback((columnId) => {
    const currentBoard = useBoardStore.getState().board;
    const col = currentBoard.columns[columnId];
    if (!col || col.cardIds.length === 0) return;

    const children = col.cardIds.map((cid, idx) => {
      const card = currentBoard.cards[cid];
      const cmd = new DeleteCardCommand({
        card: { ...card },
        sourceColumnId: columnId,
        sourceIndex: idx,
      });
      cmd.label = `Archived '${card.title}'`;
      return cmd;
    });

    const macro = new MacroCommand(`Archive Column Tasks`, 'zap', children);
    historyEngine.execute(macro);
    showToast(`Archived tasks in column`, 'success');
  }, []);

  const addAssignee = useCallback((draft) => {
    const currentUser = useUserStore.getState().currentUser;
    const plan = currentUser?.plan || 'FREE';
    const memberCount = useBoardStore.getState().board.memberOrder.length;
    
    if (plan === 'FREE' && memberCount >= 3) {
      showToast('Free plan supports up to 3 team members. Please upgrade.', 'error');
      return;
    }
    if (plan === 'PREMIUM' && memberCount >= 15) {
      showToast('Premium plan supports up to 15 team members. Please upgrade to Pro.', 'error');
      return;
    }

    const assigneeId = draft.id || `mem_${Date.now()}`;
    const cmd = new AddAssigneeCommand(draft, assigneeId);
    historyEngine.execute(cmd);
    showToast(`Added assignee "${draft.name}"`, 'success');
    return assigneeId;
  }, []);

  const editAssignee = useCallback((assigneeId, patch) => {
    const mem = board.members[assigneeId];
    if (!mem) return;

    if (mem.role === 'Owner' && patch.role && patch.role !== 'Owner') {
      showToast('Owner role cannot be changed.', 'error');
      return;
    }

    const before = {};
    const after = {};
    for (const key of Object.keys(patch)) {
      before[key] = mem[key];
      after[key] = patch[key];
    }
    const cmd = new EditAssigneeCommand(assigneeId, before, after);
    historyEngine.execute(cmd);
  }, [board.members]);

  const deleteAssignee = useCallback((assigneeId, fallbackAssigneeId) => {
    const mem = board.members[assigneeId];
    if (!mem) return;

    if (mem.role === 'Owner') {
      showToast('Owner cannot be deleted.', 'error');
      return;
    }

    const sourceIndex = board.memberOrder.indexOf(assigneeId);
    const affectedCards = {};
    Object.values(board.cards).forEach((card) => {
      if (card.assigneeId === assigneeId) {
        affectedCards[card.id] = assigneeId;
      }
    });
    const cmd = new DeleteAssigneeCommand({
      assignee: { ...mem },
      fallbackAssigneeId,
      sourceIndex: sourceIndex >= 0 ? sourceIndex : 0,
      affectedCards,
    });
    historyEngine.execute(cmd);
    showToast(`Deleted assignee "${mem.name}"`, 'info');
  }, [board.members, board.memberOrder, board.cards]);

  const moveAssignee = useCallback((fromIndex, toIndex) => {
    const assigneeId = board.memberOrder[fromIndex];
    const mem = assigneeId ? board.members[assigneeId] : null;
    const cmd = new MoveAssigneeCommand(assigneeId, fromIndex, toIndex, `Move assignee '${mem?.name ?? 'assignee'}'`);
    historyEngine.execute(cmd);
  }, [board.memberOrder, board.members]);

  const addSeverity = useCallback((draft) => {
    const severityId = draft.id || `sev_${Date.now()}`;
    const cmd = new AddSeverityCommand(draft, severityId);
    historyEngine.execute(cmd);
    showToast(`Added severity "${draft.name}"`, 'success');
    return severityId;
  }, []);

  const editSeverity = useCallback((severityId, patch) => {
    const sev = board.severities[severityId];
    if (!sev) return;
    const before = {};
    const after = {};
    for (const key of Object.keys(patch)) {
      before[key] = sev[key];
      after[key] = patch[key];
    }
    const cmd = new EditSeverityCommand(severityId, before, after);
    historyEngine.execute(cmd);
  }, [board.severities]);

  const deleteSeverity = useCallback((severityId, fallbackSeverityId) => {
    const sev = board.severities[severityId];
    if (!sev) return;
    const sourceIndex = board.severityOrder.indexOf(severityId);
    const affectedCards = {};
    Object.values(board.cards).forEach((card) => {
      if (card.priority === severityId) {
        affectedCards[card.id] = severityId;
      }
    });
    const cmd = new DeleteSeverityCommand({
      severity: { ...sev },
      fallbackSeverityId,
      sourceIndex: sourceIndex >= 0 ? sourceIndex : 0,
      affectedCards,
    });
    historyEngine.execute(cmd);
    showToast(`Deleted severity "${sev.name}"`, 'info');
  }, [board.severities, board.severityOrder, board.cards]);

  const moveSeverity = useCallback((fromIndex, toIndex) => {
    const severityId = board.severityOrder[fromIndex];
    const sev = severityId ? board.severities[severityId] : null;
    const cmd = new MoveSeverityCommand(severityId, fromIndex, toIndex, `Move severity '${sev?.name ?? 'severity'}'`);
    historyEngine.execute(cmd);
  }, [board.severityOrder, board.severities]);

  const addProject = useCallback((draft) => {
    const projectId = createProjectId();
    const cmd = new AddProjectCommand(draft, projectId);
    historyEngine.execute(cmd);
    showToast(`Added project "${draft.name}"`, 'success');
    return projectId;
  }, []);

  const editProject = useCallback(
    (projectId, patch) => {
      const proj = board.projects[projectId];
      if (!proj) return;
      const before = {};
      const after = {};
      for (const key of Object.keys(patch)) {
        before[key] = proj[key];
        after[key] = patch[key];
      }
      const cmd = new EditProjectCommand(projectId, before, after);
      historyEngine.execute(cmd);
    },
    [board.projects],
  );

  const deleteProject = useCallback(
    (projectId, fallbackProjectId) => {
      const proj = board.projects[projectId];
      if (!proj) return;
      const sourceIndex = board.projectOrder.indexOf(projectId);
      
      const affectedCards = {};
      Object.values(board.cards).forEach((card) => {
        if (card.projectId === projectId) {
          affectedCards[card.id] = projectId;
        }
      });

      const cmd = new DeleteProjectCommand({
        project: { ...proj },
        fallbackProjectId,
        sourceIndex: sourceIndex >= 0 ? sourceIndex : 0,
        affectedCards,
      });
      historyEngine.execute(cmd);
      showToast(`Deleted project "${proj.name}"`, 'info');
    },
    [board.projects, board.projectOrder, board.cards],
  );

  const duplicateProject = useCallback((projectId) => {
    const currentBoard = useBoardStore.getState().board;
    const proj = currentBoard.projects[projectId];
    if (!proj) return;

    const newProjectId = createProjectId();
    const children = [];
    
    // 1. Add the duplicated project
    const addProjCmd = new AddProjectCommand({
      name: `${proj.name} (Copy)`,
      color: proj.color
    }, newProjectId);
    children.push(addProjCmd);

    // 2. Duplicate all cards in this project
    // Note: since they are in a project, they also have a status column. We duplicate them into the same status column, but under the new project.
    Object.values(currentBoard.cards).forEach((card) => {
      if (card.projectId === projectId) {
        const newCardId = createCardId();
        children.push(new AddCardCommand(
          card.columnId,
          {
            title: card.title,
            description: card.description || '',
            tagIds: [...card.tagIds],
            priority: card.priority,
            projectId: newProjectId,
            assigneeId: card.assigneeId
          },
          newCardId
        ));
      }
    });

    const macro = new MacroCommand(`Duplicate project '${proj.name}'`, 'copy', children);
    historyEngine.execute(macro);
    showToast(`Duplicated project "${proj.name}"`, 'success');
  }, []);

  const moveProject = useCallback(
    (fromIndex, toIndex) => {
      const projId = board.projectOrder[fromIndex];
      const proj = projId ? board.projects[projId] : null;
      const cmd = new MoveProjectCommand(
        projId,
        fromIndex,
        toIndex,
        `Move project '${proj?.name ?? 'project'}'`,
      );
      historyEngine.execute(cmd);
    },
    [board.projectOrder, board.projects],
  );

  const transferOwnership = useCallback((currentOwnerId, newOwnerId) => {
    const currentOwner = board.members[currentOwnerId];
    const newOwner = board.members[newOwnerId];
    if (!currentOwner || !newOwner) return;

    const demoteCmd = new EditAssigneeCommand(
      currentOwnerId,
      { role: currentOwner.role },
      { role: 'Member' }
    );

    const promoteCmd = new EditAssigneeCommand(
      newOwnerId,
      { role: newOwner.role },
      { role: 'Owner' }
    );

    const macro = new MacroCommand(`Transfer ownership to ${newOwner.name}`, 'shield', [demoteCmd, promoteCmd]);
    historyEngine.execute(macro);
    showToast(`Ownership transferred to ${newOwner.name}`, 'success');
  }, [board.members]);

  return {
    addCard,
    editCard,
    deleteCard,
    moveCard,
    addColumn,
    editColumn,
    deleteColumn,
    moveColumn,
    duplicateColumn,
    duplicateCard,
    archiveDoneCards,
    clearBoard,
    archiveColumnTasks,
    addProject,
    editProject,
    deleteProject,
    moveProject,
    duplicateProject,
    addAssignee,
    editAssignee,
    deleteAssignee,
    moveAssignee,
    transferOwnership,
    addSeverity,
    editSeverity,
    deleteSeverity,
    moveSeverity,
  };
}
