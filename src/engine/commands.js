/**
 * Command Pattern — All 9 command classes.
 *
 * Each command is a pure transformation object:
 *   execute(board) → newBoard
 *   undo(board)    → previousBoard
 *   toRecord()     → CommandRecord (for history sidebar)
 *   toDescriptor() → CommandDescriptor (for persistence & reconstruction)
 *
 * Command objects are NEVER stored in Zustand or localStorage.
 * Only their serializable records and descriptors are persisted.
 */

import { createCommandId } from '../utils/id';

// ── Pure Board Transform Helpers ──────────────────────────────────────────────

function cloneBoard(board) {
  return structuredClone(board);
}

// ── AddCardCommand ────────────────────────────────────────────────────────────

export class AddCardCommand {
  constructor(columnId, cardData, cardId) {
    this.id = createCommandId();
    this.type = 'ADD_CARD';
    this.columnId = columnId;
    this.cardData = cardData;
    this.cardId = cardId;
    this.timestamp = Date.now();
    this.label = `Add card '${cardData.title}'`;
    this.icon = 'plus-circle';
  }

  execute(board) {
    const b = cloneBoard(board);
    const now = Date.now();
    b.cards[this.cardId] = {
      id: this.cardId,
      columnId: this.columnId,
      title: this.cardData.title,
      description: this.cardData.description || '',
      tagIds: this.cardData.tagIds || [],
      priority: this.cardData.priority || 'medium',
      projectId: this.cardData.projectId,
      assigneeId: this.cardData.assigneeId,
      dueDate: this.cardData.dueDate,
      estimatedHours: this.cardData.estimatedHours,
      createdAt: now,
      updatedAt: now,
    };
    b.columns[this.columnId].cardIds.push(this.cardId);
    b.updatedAt = now;
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    delete b.cards[this.cardId];
    const col = b.columns[this.columnId];
    if (col) col.cardIds = col.cardIds.filter((id) => id !== this.cardId);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      columnId: this.columnId,
      cardId: this.cardId,
      cardData: this.cardData,
    };
  }
}

// ── DeleteCardCommand ─────────────────────────────────────────────────────────

export class DeleteCardCommand {
  constructor(snapshot) {
    this.id = createCommandId();
    this.type = 'DELETE_CARD';
    this.snapshot = snapshot; // { card, sourceColumnId, sourceIndex }
    this.timestamp = Date.now();
    this.label = `Delete '${snapshot.card.title}'`;
    this.icon = 'trash-2';
  }

  execute(board) {
    const b = cloneBoard(board);
    const cardId = this.snapshot.card.id;
    delete b.cards[cardId];
    const col = b.columns[this.snapshot.sourceColumnId];
    if (col) col.cardIds = col.cardIds.filter((id) => id !== cardId);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const { card, sourceColumnId, sourceIndex } = this.snapshot;
    b.cards[card.id] = { ...card };
    const col = b.columns[sourceColumnId];
    if (col) col.cardIds.splice(sourceIndex, 0, card.id);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      card: this.snapshot.card,
      sourceColumnId: this.snapshot.sourceColumnId,
      sourceIndex: this.snapshot.sourceIndex,
    };
  }
}

// ── EditCardCommand ───────────────────────────────────────────────────────────

export class EditCardCommand {
  constructor(cardId, before, after, title) {
    this.id = createCommandId();
    this.type = 'EDIT_CARD';
    this.cardId = cardId;
    this.before = before;
    this.after = after;
    this.timestamp = Date.now();
    this.label = title || `Edit '${cardId}'`;
    this.icon = 'edit-2';
  }

  execute(board) {
    const b = cloneBoard(board);
    const card = b.cards[this.cardId];
    if (!card) return b;
    Object.assign(card, this.after, { updatedAt: Date.now() });
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const card = b.cards[this.cardId];
    if (!card) return b;
    Object.assign(card, this.before, { updatedAt: Date.now() });
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      cardId: this.cardId,
      before: this.before,
      after: this.after,
    };
  }
}

// ── MoveCardCommand ───────────────────────────────────────────────────────────

export class MoveCardCommand {
  constructor(cardId, fromColumnId, fromIndex, toColumnId, toIndex, label) {
    this.id = createCommandId();
    this.type = 'MOVE_CARD';
    this.cardId = cardId;
    this.fromColumnId = fromColumnId;
    this.fromIndex = fromIndex;
    this.toColumnId = toColumnId;
    this.toIndex = toIndex;
    this.timestamp = Date.now();
    this.label = label || `Move card`;
    this.icon = 'move';
  }

  execute(board) {
    const b = cloneBoard(board);
    const fromCol = b.columns[this.fromColumnId];
    const toCol = b.columns[this.toColumnId];
    if (!fromCol || !toCol) return b;

    fromCol.cardIds.splice(this.fromIndex, 1);

    const insertArr = this.fromColumnId === this.toColumnId ? fromCol.cardIds : toCol.cardIds;
    insertArr.splice(this.toIndex, 0, this.cardId);

    if (this.fromColumnId !== this.toColumnId) {
      const card = b.cards[this.cardId];
      if (card) card.columnId = this.toColumnId;
    }
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const fromCol = b.columns[this.fromColumnId];
    const toCol = b.columns[this.toColumnId];
    if (!fromCol || !toCol) return b;

    // Remove from destination
    const destArr = this.fromColumnId === this.toColumnId ? fromCol.cardIds : toCol.cardIds;
    const idx = destArr.indexOf(this.cardId);
    if (idx !== -1) destArr.splice(idx, 1);

    // Restore at source
    fromCol.cardIds.splice(this.fromIndex, 0, this.cardId);

    if (this.fromColumnId !== this.toColumnId) {
      const card = b.cards[this.cardId];
      if (card) card.columnId = this.fromColumnId;
    }
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      cardId: this.cardId,
      fromColumnId: this.fromColumnId,
      fromIndex: this.fromIndex,
      toColumnId: this.toColumnId,
      toIndex: this.toIndex,
    };
  }
}

// ── AddColumnCommand ──────────────────────────────────────────────────────────

export class AddColumnCommand {
  constructor(columnData, columnId) {
    this.id = createCommandId();
    this.type = 'ADD_COLUMN';
    this.columnId = columnId;
    this.columnData = columnData;
    this.timestamp = Date.now();
    this.label = `Add column '${columnData.title}'`;
    this.icon = 'layout-template';
  }

  execute(board) {
    const b = cloneBoard(board);
    b.columns[this.columnId] = {
      id: this.columnId,
      title: this.columnData.title,
      color: this.columnData.color,
      cardIds: [],
    };
    b.columnOrder.push(this.columnId);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    delete b.columns[this.columnId];
    b.columnOrder = b.columnOrder.filter((id) => id !== this.columnId);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      columnId: this.columnId,
      columnData: this.columnData,
    };
  }
}

// ── DeleteColumnCommand ───────────────────────────────────────────────────────

export class DeleteColumnCommand {
  constructor(snapshot) {
    this.id = createCommandId();
    this.type = 'DELETE_COLUMN';
    this.snapshot = snapshot; // { column, cards: Card[], sourceIndex }
    this.timestamp = Date.now();
    this.label = `Delete column '${snapshot.column.title}'`;
    this.icon = 'x-square';
  }

  execute(board) {
    const b = cloneBoard(board);
    const col = b.columns[this.snapshot.column.id];
    if (col) {
      col.cardIds.forEach((cardId) => delete b.cards[cardId]);
    }
    delete b.columns[this.snapshot.column.id];
    b.columnOrder = b.columnOrder.filter((id) => id !== this.snapshot.column.id);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    // Restore column
    b.columns[this.snapshot.column.id] = { ...this.snapshot.column };
    // Restore cards
    for (const card of this.snapshot.cards) {
      b.cards[card.id] = { ...card };
    }
    // Restore column order position
    b.columnOrder.splice(this.snapshot.sourceIndex, 0, this.snapshot.column.id);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      column: this.snapshot.column,
      cards: this.snapshot.cards,
      sourceIndex: this.snapshot.sourceIndex,
    };
  }
}

// ── EditColumnCommand ─────────────────────────────────────────────────────────

export class EditColumnCommand {
  constructor(columnId, before, after) {
    this.id = createCommandId();
    this.type = 'EDIT_COLUMN';
    this.columnId = columnId;
    this.before = before;
    this.after = after;
    this.timestamp = Date.now();
    this.label = `Rename column '${before.title || columnId}'`;
    this.icon = 'type';
  }

  execute(board) {
    const b = cloneBoard(board);
    const col = b.columns[this.columnId];
    if (!col) return b;
    Object.assign(col, this.after);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const col = b.columns[this.columnId];
    if (!col) return b;
    Object.assign(col, this.before);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      columnId: this.columnId,
      before: this.before,
      after: this.after,
    };
  }
}

// ── MoveColumnCommand ─────────────────────────────────────────────────────────

export class MoveColumnCommand {
  constructor(columnId, fromIndex, toIndex, label) {
    this.id = createCommandId();
    this.type = 'MOVE_COLUMN';
    this.columnId = columnId;
    this.fromIndex = fromIndex;
    this.toIndex = toIndex;
    this.timestamp = Date.now();
    this.label = label || `Move column`;
    this.icon = 'columns';
  }

  execute(board) {
    const b = cloneBoard(board);
    const [col] = b.columnOrder.splice(this.fromIndex, 1);
    if (col !== undefined) b.columnOrder.splice(this.toIndex, 0, col);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const [col] = b.columnOrder.splice(this.toIndex, 1);
    if (col !== undefined) b.columnOrder.splice(this.fromIndex, 0, col);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      columnId: this.columnId,
      fromIndex: this.fromIndex,
      toIndex: this.toIndex,
    };
  }
}

// ── EditBoardMembersCommand (DEPRECATED - left for backwards compatibility of history)
export class EditBoardMembersCommand {
  constructor(before, after, label) {
    this.id = createCommandId();
    this.type = 'EDIT_BOARD_MEMBERS';
    this.before = before; 
    this.after = after; 
    this.timestamp = Date.now();
    this.label = label || `Edit board members`;
    this.icon = 'users';
  }

  execute(board) {
    const b = cloneBoard(board);
    b.members = this.after;
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    b.members = this.before;
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      before: this.before,
      after: this.after,
    };
  }
}

// ── Assignee Commands ────────────────────────────────────────────────────────

export class AddAssigneeCommand {
  constructor(assigneeData, assigneeId) {
    this.id = createCommandId();
    this.type = 'ADD_ASSIGNEE';
    this.assigneeId = assigneeId;
    this.assigneeData = assigneeData;
    this.timestamp = Date.now();
    this.label = `Add assignee '${assigneeData.name}'`;
    this.icon = 'user-plus';
  }

  execute(board) {
    const b = cloneBoard(board);
    if (!b.members) b.members = {};
    if (!b.memberOrder) b.memberOrder = [];
    b.members[this.assigneeId] = {
      id: this.assigneeId,
      name: this.assigneeData.name,
      color: this.assigneeData.color,
      avatar: this.assigneeData.avatar,
      email: this.assigneeData.email,
      role: this.assigneeData.role || 'Member'
    };
    b.memberOrder.push(this.assigneeId);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    delete b.members[this.assigneeId];
    b.memberOrder = b.memberOrder.filter((id) => id !== this.assigneeId);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() { return { id: this.id, type: this.type, label: this.label, icon: this.icon, timestamp: this.timestamp, isMacro: false }; }
  toDescriptor() { return { id: this.id, type: this.type, assigneeId: this.assigneeId, assigneeData: this.assigneeData }; }
}

export class EditAssigneeCommand {
  constructor(assigneeId, before, after) {
    this.id = createCommandId();
    this.type = 'EDIT_ASSIGNEE';
    this.assigneeId = assigneeId;
    this.before = before;
    this.after = after;
    this.timestamp = Date.now();
    this.label = `Rename assignee '${before.name || assigneeId}'`;
    this.icon = 'user-check';
  }

  execute(board) {
    const b = cloneBoard(board);
    const m = b.members[this.assigneeId];
    if (!m) return b;
    Object.assign(m, this.after);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const m = b.members[this.assigneeId];
    if (!m) return b;
    Object.assign(m, this.before);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() { return { id: this.id, type: this.type, label: this.label, icon: this.icon, timestamp: this.timestamp, isMacro: false }; }
  toDescriptor() { return { id: this.id, type: this.type, assigneeId: this.assigneeId, before: this.before, after: this.after }; }
}

export class DeleteAssigneeCommand {
  constructor(snapshot) {
    this.id = createCommandId();
    this.type = 'DELETE_ASSIGNEE';
    this.snapshot = snapshot; // { assignee, fallbackAssigneeId, sourceIndex, affectedCards: { cardId: oldAssigneeId } }
    this.timestamp = Date.now();
    this.label = `Delete assignee '${snapshot.assignee.name}'`;
    this.icon = 'user-minus';
  }

  execute(board) {
    const b = cloneBoard(board);
    Object.values(b.cards).forEach((card) => {
      if (card.assigneeId === this.snapshot.assignee.id) {
        card.assigneeId = this.snapshot.fallbackAssigneeId;
      }
    });
    delete b.members[this.snapshot.assignee.id];
    b.memberOrder = b.memberOrder.filter((id) => id !== this.snapshot.assignee.id);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    b.members[this.snapshot.assignee.id] = { ...this.snapshot.assignee };
    if (this.snapshot.affectedCards) {
      Object.keys(this.snapshot.affectedCards).forEach((cardId) => {
        if (b.cards[cardId]) {
          b.cards[cardId].assigneeId = this.snapshot.affectedCards[cardId];
        }
      });
    }
    b.memberOrder.splice(this.snapshot.sourceIndex, 0, this.snapshot.assignee.id);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() { return { id: this.id, type: this.type, label: this.label, icon: this.icon, timestamp: this.timestamp, isMacro: false }; }
  toDescriptor() { return { id: this.id, type: this.type, assignee: this.snapshot.assignee, fallbackAssigneeId: this.snapshot.fallbackAssigneeId, sourceIndex: this.snapshot.sourceIndex, affectedCards: this.snapshot.affectedCards }; }
}

export class MoveAssigneeCommand {
  constructor(assigneeId, fromIndex, toIndex, label) {
    this.id = createCommandId();
    this.type = 'MOVE_ASSIGNEE';
    this.assigneeId = assigneeId;
    this.fromIndex = fromIndex;
    this.toIndex = toIndex;
    this.timestamp = Date.now();
    this.label = label || `Move assignee`;
    this.icon = 'users';
  }

  execute(board) {
    const b = cloneBoard(board);
    const [m] = b.memberOrder.splice(this.fromIndex, 1);
    if (m !== undefined) b.memberOrder.splice(this.toIndex, 0, m);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const [m] = b.memberOrder.splice(this.toIndex, 1);
    if (m !== undefined) b.memberOrder.splice(this.fromIndex, 0, m);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() { return { id: this.id, type: this.type, label: this.label, icon: this.icon, timestamp: this.timestamp, isMacro: false }; }
  toDescriptor() { return { id: this.id, type: this.type, assigneeId: this.assigneeId, fromIndex: this.fromIndex, toIndex: this.toIndex }; }
}

// ── Severity Commands ────────────────────────────────────────────────────────

export class AddSeverityCommand {
  constructor(severityData, severityId) {
    this.id = createCommandId();
    this.type = 'ADD_SEVERITY';
    this.severityId = severityId;
    this.severityData = severityData;
    this.timestamp = Date.now();
    this.label = `Add severity '${severityData.name}'`;
    this.icon = 'alert-triangle';
  }

  execute(board) {
    const b = cloneBoard(board);
    if (!b.severities) b.severities = {};
    if (!b.severityOrder) b.severityOrder = [];
    b.severities[this.severityId] = {
      id: this.severityId,
      name: this.severityData.name,
      color: this.severityData.color,
    };
    b.severityOrder.push(this.severityId);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    delete b.severities[this.severityId];
    b.severityOrder = b.severityOrder.filter((id) => id !== this.severityId);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() { return { id: this.id, type: this.type, label: this.label, icon: this.icon, timestamp: this.timestamp, isMacro: false }; }
  toDescriptor() { return { id: this.id, type: this.type, severityId: this.severityId, severityData: this.severityData }; }
}

export class EditSeverityCommand {
  constructor(severityId, before, after) {
    this.id = createCommandId();
    this.type = 'EDIT_SEVERITY';
    this.severityId = severityId;
    this.before = before;
    this.after = after;
    this.timestamp = Date.now();
    this.label = `Rename severity '${before.name || severityId}'`;
    this.icon = 'edit';
  }

  execute(board) {
    const b = cloneBoard(board);
    const s = b.severities[this.severityId];
    if (!s) return b;
    Object.assign(s, this.after);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const s = b.severities[this.severityId];
    if (!s) return b;
    Object.assign(s, this.before);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() { return { id: this.id, type: this.type, label: this.label, icon: this.icon, timestamp: this.timestamp, isMacro: false }; }
  toDescriptor() { return { id: this.id, type: this.type, severityId: this.severityId, before: this.before, after: this.after }; }
}

export class DeleteSeverityCommand {
  constructor(snapshot) {
    this.id = createCommandId();
    this.type = 'DELETE_SEVERITY';
    this.snapshot = snapshot; // { severity, fallbackSeverityId, sourceIndex, affectedCards: { cardId: oldSeverityId } }
    this.timestamp = Date.now();
    this.label = `Delete severity '${snapshot.severity.name}'`;
    this.icon = 'trash-2';
  }

  execute(board) {
    const b = cloneBoard(board);
    Object.values(b.cards).forEach((card) => {
      if (card.priority === this.snapshot.severity.id) {
        card.priority = this.snapshot.fallbackSeverityId;
      }
    });
    delete b.severities[this.snapshot.severity.id];
    b.severityOrder = b.severityOrder.filter((id) => id !== this.snapshot.severity.id);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    b.severities[this.snapshot.severity.id] = { ...this.snapshot.severity };
    if (this.snapshot.affectedCards) {
      Object.keys(this.snapshot.affectedCards).forEach((cardId) => {
        if (b.cards[cardId]) {
          b.cards[cardId].priority = this.snapshot.affectedCards[cardId];
        }
      });
    }
    b.severityOrder.splice(this.snapshot.sourceIndex, 0, this.snapshot.severity.id);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() { return { id: this.id, type: this.type, label: this.label, icon: this.icon, timestamp: this.timestamp, isMacro: false }; }
  toDescriptor() { return { id: this.id, type: this.type, severity: this.snapshot.severity, fallbackSeverityId: this.snapshot.fallbackSeverityId, sourceIndex: this.snapshot.sourceIndex, affectedCards: this.snapshot.affectedCards }; }
}

export class MoveSeverityCommand {
  constructor(severityId, fromIndex, toIndex, label) {
    this.id = createCommandId();
    this.type = 'MOVE_SEVERITY';
    this.severityId = severityId;
    this.fromIndex = fromIndex;
    this.toIndex = toIndex;
    this.timestamp = Date.now();
    this.label = label || `Move severity`;
    this.icon = 'menu';
  }

  execute(board) {
    const b = cloneBoard(board);
    const [s] = b.severityOrder.splice(this.fromIndex, 1);
    if (s !== undefined) b.severityOrder.splice(this.toIndex, 0, s);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const [s] = b.severityOrder.splice(this.toIndex, 1);
    if (s !== undefined) b.severityOrder.splice(this.fromIndex, 0, s);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() { return { id: this.id, type: this.type, label: this.label, icon: this.icon, timestamp: this.timestamp, isMacro: false }; }
  toDescriptor() { return { id: this.id, type: this.type, severityId: this.severityId, fromIndex: this.fromIndex, toIndex: this.toIndex }; }
}

// ── MacroCommand ──────────────────────────────────────────────────────────────

export class MacroCommand {
  constructor(label, icon, children) {
    this.id = createCommandId();
    this.type = 'MACRO';
    this.children = children; // Command[]
    this.timestamp = Date.now();
    this.label = label;
    this.icon = icon || 'zap';
  }

  execute(board) {
    return this.children.reduce((state, cmd) => cmd.execute(state), board);
  }

  undo(board) {
    return [...this.children].reverse().reduce((state, cmd) => cmd.undo(state), board);
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: true,
      children: this.children.map((c) => c.toRecord()),
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      children: this.children.map((c) => ({
        ...c.toDescriptor(),
        label: c.label,
        icon: c.icon,
        timestamp: c.timestamp,
      })),
    };
  }
}

// ── AddProjectCommand ─────────────────────────────────────────────────────────

export class AddProjectCommand {
  constructor(projectData, projectId) {
    this.id = createCommandId();
    this.type = 'ADD_PROJECT';
    this.projectId = projectId;
    this.projectData = projectData;
    this.timestamp = Date.now();
    this.label = `Add project '${projectData.name}'`;
    this.icon = 'layout-template';
  }

  execute(board) {
    const b = cloneBoard(board);
    b.projects[this.projectId] = {
      id: this.projectId,
      name: this.projectData.name,
      color: this.projectData.color,
    };
    b.projectOrder.push(this.projectId);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    delete b.projects[this.projectId];
    b.projectOrder = b.projectOrder.filter((id) => id !== this.projectId);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      projectId: this.projectId,
      projectData: this.projectData,
    };
  }
}

// ── EditProjectCommand ────────────────────────────────────────────────────────

export class EditProjectCommand {
  constructor(projectId, before, after) {
    this.id = createCommandId();
    this.type = 'EDIT_PROJECT';
    this.projectId = projectId;
    this.before = before;
    this.after = after;
    this.timestamp = Date.now();
    this.label = `Rename project '${before.name || projectId}'`;
    this.icon = 'type';
  }

  execute(board) {
    const b = cloneBoard(board);
    const proj = b.projects[this.projectId];
    if (!proj) return b;
    Object.assign(proj, this.after);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const proj = b.projects[this.projectId];
    if (!proj) return b;
    Object.assign(proj, this.before);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      projectId: this.projectId,
      before: this.before,
      after: this.after,
    };
  }
}

// ── DeleteProjectCommand ──────────────────────────────────────────────────────

export class DeleteProjectCommand {
  constructor(snapshot) {
    this.id = createCommandId();
    this.type = 'DELETE_PROJECT';
    this.snapshot = snapshot; // { project, fallbackProjectId, sourceIndex, affectedCards: { cardId: oldProjectId } }
    this.timestamp = Date.now();
    this.label = `Delete project '${snapshot.project.name}'`;
    this.icon = 'x-square';
  }

  execute(board) {
    const b = cloneBoard(board);
    // Migrate orphaned cards to fallback project
    Object.values(b.cards).forEach((card) => {
      if (card.projectId === this.snapshot.project.id) {
        card.projectId = this.snapshot.fallbackProjectId;
      }
    });
    delete b.projects[this.snapshot.project.id];
    b.projectOrder = b.projectOrder.filter((id) => id !== this.snapshot.project.id);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    // Restore project
    b.projects[this.snapshot.project.id] = { ...this.snapshot.project };
    // Restore orphaned cards
    if (this.snapshot.affectedCards) {
      Object.keys(this.snapshot.affectedCards).forEach((cardId) => {
        if (b.cards[cardId]) {
          b.cards[cardId].projectId = this.snapshot.affectedCards[cardId];
        }
      });
    }
    // Restore project order position
    b.projectOrder.splice(this.snapshot.sourceIndex, 0, this.snapshot.project.id);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      project: this.snapshot.project,
      fallbackProjectId: this.snapshot.fallbackProjectId,
      sourceIndex: this.snapshot.sourceIndex,
      affectedCards: this.snapshot.affectedCards,
    };
  }
}

// ── MoveProjectCommand ────────────────────────────────────────────────────────

export class MoveProjectCommand {
  constructor(projectId, fromIndex, toIndex, label) {
    this.id = createCommandId();
    this.type = 'MOVE_PROJECT';
    this.projectId = projectId;
    this.fromIndex = fromIndex;
    this.toIndex = toIndex;
    this.timestamp = Date.now();
    this.label = label || `Move project`;
    this.icon = 'columns';
  }

  execute(board) {
    const b = cloneBoard(board);
    const [proj] = b.projectOrder.splice(this.fromIndex, 1);
    if (proj !== undefined) b.projectOrder.splice(this.toIndex, 0, proj);
    b.updatedAt = Date.now();
    return b;
  }

  undo(board) {
    const b = cloneBoard(board);
    const [proj] = b.projectOrder.splice(this.toIndex, 1);
    if (proj !== undefined) b.projectOrder.splice(this.fromIndex, 0, proj);
    b.updatedAt = Date.now();
    return b;
  }

  toRecord() {
    return {
      id: this.id,
      type: this.type,
      label: this.label,
      icon: this.icon,
      timestamp: this.timestamp,
      isMacro: false,
    };
  }

  toDescriptor() {
    return {
      id: this.id,
      type: this.type,
      projectId: this.projectId,
      fromIndex: this.fromIndex,
      toIndex: this.toIndex,
    };
  }
}

// ── Descriptor → Command Reconstruction ───────────────────────────────────────

export function reconstructCommand(descriptor) {
  switch (descriptor.type) {
    case 'ADD_CARD': {
      const cmd = new AddCardCommand(descriptor.columnId, descriptor.cardData, descriptor.cardId);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'DELETE_CARD': {
      const cmd = new DeleteCardCommand({
        card: descriptor.card,
        sourceColumnId: descriptor.sourceColumnId,
        sourceIndex: descriptor.sourceIndex,
      });
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'EDIT_CARD': {
      const cmd = new EditCardCommand(descriptor.cardId, descriptor.before, descriptor.after);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'MOVE_CARD': {
      const cmd = new MoveCardCommand(
        descriptor.cardId,
        descriptor.fromColumnId,
        descriptor.fromIndex,
        descriptor.toColumnId,
        descriptor.toIndex,
      );
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'ADD_COLUMN': {
      const cmd = new AddColumnCommand(descriptor.columnData, descriptor.columnId);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'DELETE_COLUMN': {
      const cmd = new DeleteColumnCommand({
        column: descriptor.column,
        cards: descriptor.cards,
        sourceIndex: descriptor.sourceIndex,
      });
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'EDIT_COLUMN': {
      const cmd = new EditColumnCommand(descriptor.columnId, descriptor.before, descriptor.after);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'MOVE_COLUMN': {
      const cmd = new MoveColumnCommand(descriptor.columnId, descriptor.fromIndex, descriptor.toIndex);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'EDIT_BOARD_MEMBERS': {
      const cmd = new EditBoardMembersCommand(descriptor.before, descriptor.after);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'MACRO': {
      const children = (descriptor.children || []).map(reconstructCommand);
      const cmd = new MacroCommand(descriptor.label, descriptor.icon, children);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'ADD_PROJECT': {
      const cmd = new AddProjectCommand(descriptor.projectData, descriptor.projectId);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'EDIT_PROJECT': {
      const cmd = new EditProjectCommand(descriptor.projectId, descriptor.before, descriptor.after);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'DELETE_PROJECT': {
      const cmd = new DeleteProjectCommand({
        project: descriptor.project,
        fallbackProjectId: descriptor.fallbackProjectId,
        sourceIndex: descriptor.sourceIndex,
        affectedCards: descriptor.affectedCards,
      });
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'MOVE_PROJECT': {
      const cmd = new MoveProjectCommand(descriptor.projectId, descriptor.fromIndex, descriptor.toIndex);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'ADD_ASSIGNEE': {
      const cmd = new AddAssigneeCommand(descriptor.assigneeData, descriptor.assigneeId);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'EDIT_ASSIGNEE': {
      const cmd = new EditAssigneeCommand(descriptor.assigneeId, descriptor.before, descriptor.after);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'DELETE_ASSIGNEE': {
      const cmd = new DeleteAssigneeCommand({
        assignee: descriptor.assignee,
        fallbackAssigneeId: descriptor.fallbackAssigneeId,
        sourceIndex: descriptor.sourceIndex,
        affectedCards: descriptor.affectedCards,
      });
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'MOVE_ASSIGNEE': {
      const cmd = new MoveAssigneeCommand(descriptor.assigneeId, descriptor.fromIndex, descriptor.toIndex);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'ADD_SEVERITY': {
      const cmd = new AddSeverityCommand(descriptor.severityData, descriptor.severityId);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'EDIT_SEVERITY': {
      const cmd = new EditSeverityCommand(descriptor.severityId, descriptor.before, descriptor.after);
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'DELETE_SEVERITY': {
      const cmd = new DeleteSeverityCommand({
        severity: descriptor.severity,
        fallbackSeverityId: descriptor.fallbackSeverityId,
        sourceIndex: descriptor.sourceIndex,
        affectedCards: descriptor.affectedCards,
      });
      cmd.id = descriptor.id;
      return cmd;
    }
    case 'MOVE_SEVERITY': {
      const cmd = new MoveSeverityCommand(descriptor.severityId, descriptor.fromIndex, descriptor.toIndex);
      cmd.id = descriptor.id;
      return cmd;
    }
    default:
      return null;
  }
}
