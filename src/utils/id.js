import { nanoid } from 'nanoid';

export function createCardId() {
  return `card_${nanoid(10)}`;
}

export function createColumnId() {
  return `col_${nanoid(10)}`;
}

export function createTagId() {
  return `tag_${nanoid(10)}`;
}

export function createProjectId() {
  return `proj_${nanoid(10)}`;
}

export function createCommandId() {
  return `cmd_${nanoid(10)}`;
}

export function toColumnId(value) {
  return value;
}

export function toCardId(value) {
  return value;
}

export function toTagId(value) {
  return value;
}

export function toProjectId(value) {
  return value;
}
