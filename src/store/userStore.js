import { create } from 'zustand';
import { useBoardStore } from './boardStore';
import { useHistoryStore } from './historyStore';
import { historyEngine } from '../engine/historyEngine';
import { createInitialBoard } from '../utils/boardFactory';

// Helpers to get initial state from localStorage
const getStoredUsers = () => {
  const users = localStorage.getItem('flowstate_users_v4');
  if (users) {
    const parsed = JSON.parse(users);
    if (!parsed['usr_vikram']) {
      parsed['usr_vikram'] = {
        id: 'usr_vikram',
        name: 'Vikram',
        email: 'vikram@example.com',
        password: 'password123',
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Vikram',
        plan: 'PRO',
        createdAt: Date.now()
      };
      localStorage.setItem('flowstate_users_v4', JSON.stringify(parsed));
    }
    return parsed;
  }
  
  // Seed initial users
  const seedUsers = {
    'usr_prathamesh': {
      id: 'usr_prathamesh',
      name: 'Prathamesh',
      email: 'prathamesh@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Prathamesh',
      plan: 'FREE',
      createdAt: Date.now()
    },
    'usr_rahul': {
      id: 'usr_rahul',
      name: 'Rahul',
      email: 'rahul@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul',
      plan: 'PREMIUM',
      createdAt: Date.now()
    },
    'usr_vikram': {
      id: 'usr_vikram',
      name: 'Vikram',
      email: 'vikram@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Vikram',
      plan: 'PRO',
      createdAt: Date.now()
    }
  };
  localStorage.setItem('flowstate_users_v4', JSON.stringify(seedUsers));
  return seedUsers;
};

const getStoredBoardsList = () => {
  const list = localStorage.getItem('flowstate_boards_list_v4');
  if (list) {
    let parsed = JSON.parse(list);
    let dirty = false;

    // Migration 1: Prune second board for FREE users
    const hasPersonal = parsed.some(b => b.id === 'board_prathamesh_personal');
    const hasSprint = parsed.some(b => b.id === 'board_prathamesh_sprint');
    if (hasPersonal && hasSprint) {
      parsed = parsed.filter(b => b.id !== 'board_prathamesh_personal');
      localStorage.removeItem('flowstate_board_data_board_prathamesh_personal');
      localStorage.removeItem('flowstate_history_data_board_prathamesh_personal');
      dirty = true;
    }

    // Migration 2: Ensure Vikram (PRO) has his initial boards seeded
    const hasVikram = parsed.some(b => b.ownerId === 'usr_vikram');
    if (!hasVikram) {
      const vikramBoards = [
        { id: 'board_vikram_project', ownerId: 'usr_vikram', name: "Vikram's Project", createdAt: Date.now(), updatedAt: Date.now() },
        { id: 'board_vikram_tasks', ownerId: 'usr_vikram', name: "Vikram's Tasks", createdAt: Date.now() - 3600000, updatedAt: Date.now() - 3600000 }
      ];
      parsed = [...parsed, ...vikramBoards];
      const users = getStoredUsers();
      const vikram = users['usr_vikram'];
      vikramBoards.forEach(item => {
        const board = { id: '', name: '', cards: {}, columns: {}, projects: {}, members: {}, memberOrder: [], tags: {}, severities: {} };
        board.id = item.id;
        board.name = item.name;
        localStorage.setItem(`flowstate_board_data_${item.id}`, JSON.stringify(board));
        localStorage.setItem(`flowstate_history_data_${item.id}`, JSON.stringify({ nodes: {}, currentNodeId: null }));
      });
    }

    if (dirty) {
      localStorage.setItem('flowstate_boards_list_v4', JSON.stringify(parsed));
    }
    return parsed;
  }

  // Seed initial boards list
  const seedList = [
    { id: 'board_prathamesh_sprint', ownerId: 'usr_prathamesh', name: 'Sprint Board', createdAt: Date.now(), updatedAt: Date.now() },
    { id: 'board_rahul_college', ownerId: 'usr_rahul', name: 'College Project', createdAt: Date.now(), updatedAt: Date.now() },
    { id: 'board_rahul_startup', ownerId: 'usr_rahul', name: 'Startup Tasks', createdAt: Date.now() - 3600000, updatedAt: Date.now() - 3600000 },
    { id: 'board_vikram_project', ownerId: 'usr_vikram', name: "Vikram's Project", createdAt: Date.now(), updatedAt: Date.now() },
    { id: 'board_vikram_tasks', ownerId: 'usr_vikram', name: "Vikram's Tasks", createdAt: Date.now() - 3600000, updatedAt: Date.now() - 3600000 }
  ];
  localStorage.setItem('flowstate_boards_list_v4', JSON.stringify(seedList));

  // Seed board details
  const users = getStoredUsers();
  seedList.forEach(item => {
    const owner = users[item.ownerId];
    const board = createInitialBoard(false, owner);
    board.id = item.id;
    board.name = item.name;
    localStorage.setItem(`flowstate_board_data_${item.id}`, JSON.stringify(board));
    localStorage.setItem(`flowstate_history_data_${item.id}`, JSON.stringify({ nodes: {}, currentNodeId: null }));
  });

  return seedList;
};

const getStoredCurrentUser = () => {
  const user = localStorage.getItem('flowstate_current_user_v4');
  return user ? JSON.parse(user) : null;
};

const getStoredActiveBoardId = () => {
  return localStorage.getItem('flowstate_active_board_id_v4') || '';
};

export const useUserStore = create((set, get) => ({
  currentUser: getStoredCurrentUser(),
  users: getStoredUsers(),
  boardsList: getStoredBoardsList(),
  activeBoardId: getStoredActiveBoardId(),

  login: (email, password) => {
    const { users, boardsList } = get();
    const matchedUser = Object.values(users).find(u => u.email === email && u.password === password);
    if (!matchedUser) {
      throw new Error('Invalid email or password');
    }

    localStorage.setItem('flowstate_current_user_v4', JSON.stringify(matchedUser));
    
    // Find first board owned by user
    const userBoards = boardsList.filter(b => b.ownerId === matchedUser.id);
    const activeBoardId = userBoards.length > 0 ? userBoards[0].id : '';
    localStorage.setItem('flowstate_active_board_id_v4', activeBoardId);

    set({ currentUser: matchedUser, activeBoardId });

    if (activeBoardId) {
      get().loadActiveBoardData(activeBoardId);
    }
    return matchedUser;
  },

  signup: (name, email, password) => {
    const { users, boardsList } = get();
    const existing = Object.values(users).find(u => u.email === email);
    if (existing) {
      throw new Error('Email already registered');
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      name,
      email,
      password,
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`,
      plan: 'FREE',
      createdAt: Date.now()
    };

    // Update users in memory and store
    const nextUsers = { ...users, [newUser.id]: newUser };
    localStorage.setItem('flowstate_users_v4', JSON.stringify(nextUsers));

    // Create default board for new user
    const defaultBoardId = `board_${Date.now()}`;
    const defaultBoardDesc = {
      id: defaultBoardId,
      ownerId: newUser.id,
      name: 'Sprint Board',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    const nextBoardsList = [...boardsList, defaultBoardDesc];
    localStorage.setItem('flowstate_boards_list_v4', JSON.stringify(nextBoardsList));

    // Save actual board data
    const boardData = createInitialBoard(false, newUser);
    boardData.id = defaultBoardId;
    boardData.name = 'Sprint Board';
    localStorage.setItem(`flowstate_board_data_${defaultBoardId}`, JSON.stringify(boardData));
    localStorage.setItem(`flowstate_history_data_${defaultBoardId}`, JSON.stringify({ nodes: {}, currentNodeId: null }));

    localStorage.setItem('flowstate_current_user_v4', JSON.stringify(newUser));
    localStorage.setItem('flowstate_active_board_id_v4', defaultBoardId);

    set({ currentUser: newUser, users: nextUsers, boardsList: nextBoardsList, activeBoardId: defaultBoardId });

    get().loadActiveBoardData(defaultBoardId);
    return newUser;
  },

  logout: () => {
    localStorage.removeItem('flowstate_current_user_v4');
    localStorage.removeItem('flowstate_active_board_id_v4');
    set({ currentUser: null, activeBoardId: '' });
  },

  updatePlan: (plan) => {
    const { currentUser, users } = get();
    if (!currentUser) return;

    const PLAN_RANK = {
      free: 1,
      premium: 2,
      pro: 3
    };

    const targetPlanRank = PLAN_RANK[plan.toLowerCase()];
    const currentPlanRank = PLAN_RANK[(currentUser.plan || 'free').toLowerCase()] || 1;

    if (targetPlanRank <= currentPlanRank) {
      throw new Error('Downgrades are not supported.');
    }

    const updatedUser = { 
      ...currentUser, 
      plan: plan.toUpperCase(),
      planRank: targetPlanRank,
      upgradedAt: Date.now()
    };
    const nextUsers = { ...users, [currentUser.id]: updatedUser };
    localStorage.setItem('flowstate_current_user_v4', JSON.stringify(updatedUser));
    localStorage.setItem('flowstate_users_v4', JSON.stringify(nextUsers));
    
    // Explicitly update user store state without triggering a board reload
    set({ currentUser: updatedUser, users: nextUsers });
  },

  createBoard: (name) => {
    const { currentUser, boardsList } = get();
    if (!currentUser) return;

    // Plan limits enforcement
    const userBoardsCount = boardsList.filter(b => b.ownerId === currentUser.id).length;
    if (currentUser.plan === 'FREE' && userBoardsCount >= 1) {
      throw new Error('Board limit reached. Upgrade to Premium to create additional boards.');
    }
    if (currentUser.plan === 'PREMIUM' && userBoardsCount >= 5) {
      throw new Error('Board limit reached. Upgrade to Pro for unlimited boards.');
    }

    const boardId = `board_${Date.now()}`;
    const newBoardDesc = {
      id: boardId,
      ownerId: currentUser.id,
      name,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const nextBoardsList = [...boardsList, newBoardDesc];
    localStorage.setItem('flowstate_boards_list_v4', JSON.stringify(nextBoardsList));

    const boardData = createInitialBoard(true, currentUser);
    boardData.id = boardId;
    boardData.name = name;
    localStorage.setItem(`flowstate_board_data_${boardId}`, JSON.stringify(boardData));
    localStorage.setItem(`flowstate_history_data_${boardId}`, JSON.stringify({ nodes: {}, currentNodeId: null }));

    // Auto-save current active board before switching
    get().saveActiveBoardData();

    localStorage.setItem('flowstate_active_board_id_v4', boardId);
    set({ boardsList: nextBoardsList, activeBoardId: boardId });

    get().loadActiveBoardData(boardId);
  },

  deleteBoard: (boardId) => {
    const { boardsList, activeBoardId, currentUser } = get();
    if (!currentUser) return;

    const nextBoardsList = boardsList.filter(b => b.id !== boardId);
    localStorage.setItem('flowstate_boards_list_v4', JSON.stringify(nextBoardsList));

    localStorage.removeItem(`flowstate_board_data_${boardId}`);
    localStorage.removeItem(`flowstate_history_data_${boardId}`);

    set({ boardsList: nextBoardsList });

    // If active board was deleted, switch to another
    if (activeBoardId === boardId) {
      const remainingUserBoards = nextBoardsList.filter(b => b.ownerId === currentUser.id);
      const nextActiveId = remainingUserBoards.length > 0 ? remainingUserBoards[0].id : '';
      localStorage.setItem('flowstate_active_board_id_v4', nextActiveId);
      set({ activeBoardId: nextActiveId });
      if (nextActiveId) {
        get().loadActiveBoardData(nextActiveId);
      }
    }
  },

  updateBoardTimestamp: (boardId) => {
    const { boardsList } = get();
    const nextBoardsList = boardsList.map(b => b.id === boardId ? { ...b, updatedAt: Date.now() } : b);
    localStorage.setItem('flowstate_boards_list_v4', JSON.stringify(nextBoardsList));
    set({ boardsList: nextBoardsList });
  },

  saveActiveBoardData: () => {
    const { activeBoardId } = get();
    if (!activeBoardId) return;

    const board = useBoardStore.getState().board;
    const { nodes, currentNodeId, baseBoard } = useHistoryStore.getState();

    // Strip snapshot fields before persistence to prevent localStorage quota issues
    const strippedNodes = {};
    for (const [id, node] of Object.entries(nodes)) {
      strippedNodes[id] = {
        id: node.id,
        parentId: node.parentId,
        children: node.children,
        label: node.label,
        icon: node.icon,
        type: node.type,
        timestamp: node.timestamp,
        isMacro: node.isMacro || false,
        metadata: node.metadata,
      };
    }

    localStorage.setItem(`flowstate_board_data_${activeBoardId}`, JSON.stringify(board));
    localStorage.setItem(
      `flowstate_history_data_${activeBoardId}`,
      JSON.stringify({ nodes: strippedNodes, currentNodeId, baseBoard })
    );
  },

  loadActiveBoardData: (boardId) => {
    try {
      historyEngine.reset();
      
      const boardRaw = localStorage.getItem(`flowstate_board_data_${boardId}`);
      const historyRaw = localStorage.getItem(`flowstate_history_data_${boardId}`);

      if (boardRaw) {
        const board = JSON.parse(boardRaw);
        useBoardStore.getState().setBoard(board);

        if (historyRaw) {
          const { nodes, currentNodeId, baseBoard } = JSON.parse(historyRaw);
          useHistoryStore.getState().restoreTree(nodes || {}, currentNodeId || null);
          historyEngine.reconstructFromDescriptors(nodes || {});
          
          if (baseBoard) {
            useHistoryStore.getState().setBaseBoard(baseBoard);
            if (currentNodeId) {
              // Seek will restore the snapshots cache in engine
              historyEngine.goToSnapshotNode(currentNodeId);
            }
          } else {
            // Fallback for older data without persisted baseBoard to prevent corruption:
            // Treat the current board as the new source of truth and clear history.
            useHistoryStore.getState().reset();
            useHistoryStore.getState().setBaseBoard(board);
            setTimeout(() => useUserStore.getState().saveActiveBoardData(), 0);
          }
        } else {
          useHistoryStore.getState().reset();
          useHistoryStore.getState().setBaseBoard(board);
        }
      }
    } catch (e) {
      console.warn('Failed to load active board data', e);
    }
  },

  switchBoard: (boardId) => {
    const { activeBoardId } = get();
    if (activeBoardId === boardId) return;

    // Save previous board details
    get().saveActiveBoardData();

    localStorage.setItem('flowstate_active_board_id_v4', boardId);
    set({ activeBoardId: boardId });

    // Load target board details
    get().loadActiveBoardData(boardId);
  }
}));
