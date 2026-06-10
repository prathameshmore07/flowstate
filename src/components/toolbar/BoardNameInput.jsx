import { useState } from 'react';
import { useBoardStore } from '../../store/boardStore';

export function BoardNameInput() {
  const boardName = useBoardStore((state) => state.board.name);
  const setBoardName = useBoardStore((state) => state.setBoardName);
  const [draftName, setDraftName] = useState(boardName);
  const [isEditing, setIsEditing] = useState(false);

  function commitName() {
    const trimmedName = draftName.trim();
    if (trimmedName.length > 0) {
      setBoardName(trimmedName);
    } else {
      setDraftName(boardName);
    }
    setIsEditing(false);
  }

  function cancelEdit() {
    setDraftName(boardName);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <label className="min-w-0">
        <span className="sr-only">Board name</span>
        <input
          className="h-8 w-40 rounded-btn border border-fs-border bg-fs-surface px-2 text-body text-fs-text-1"
          value={draftName}
          autoFocus
          onChange={(event) => setDraftName(event.target.value)}
          onBlur={commitName}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commitName();
            if (event.key === 'Escape') cancelEdit();
          }}
        />
      </label>
    );
  }

  return (
    <button
      type="button"
      className="h-8 truncate rounded-btn px-2 text-left text-body text-fs-text-2 hover:bg-fs-surface hover:text-fs-text-1"
      onClick={() => setIsEditing(true)}
    >
      {boardName}
    </button>
  );
}
