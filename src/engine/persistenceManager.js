import { useUserStore } from '../store/userStore';

let _saveTimer = null;

export function persist() {
  if (_saveTimer) clearTimeout(_saveTimer);
  _saveTimer = setTimeout(_doSave, 300);
}

function _doSave() {
  try {
    const isPersistenceEnabled =
      localStorage.getItem('flowstate_persistence_enabled') !== 'false';
    if (!isPersistenceEnabled) return;

    useUserStore.getState().saveActiveBoardData();
    const activeBoardId = useUserStore.getState().activeBoardId;
    if (activeBoardId) {
      useUserStore.getState().updateBoardTimestamp(activeBoardId);
    }
  } catch {
    console.warn('FlowState: localStorage save failed');
  }
}

export function loadPersisted() {
  // Bypassed in favor of userStore active board loader
  return { board: null, history: null };
}

export function clearPersisted() {
  const activeBoardId = useUserStore.getState().activeBoardId;
  if (activeBoardId) {
    localStorage.removeItem(`flowstate_board_data_${activeBoardId}`);
    localStorage.removeItem(`flowstate_history_data_${activeBoardId}`);
  }
}
