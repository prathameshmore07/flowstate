import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

const initialFilters = {
  tagIds: [],
  priorities: [],
  searchQuery: '',
  assigneeId: 'all',
};

export const useUIStore = create()(
  devtools(
    immer((set) => ({
      timelineVisible: localStorage.getItem('flowstate_timeline_visible') !== 'false',
      historySidebarOpen: localStorage.getItem('flowstate_history_sidebar_open') !== 'false',
      settingsPanelOpen: false,
      commandPaletteOpen: false,
      activeCardId: null,
      activeColumnId: null,
      creatingCardOptions: null,
      filters: initialFilters,
      isUndoAnimating: false,
      isRedoAnimating: false,
      restoreBannerDismissed: false,
      shortcutHelpOpen: false,
      filterBarOpen: false,
      teamManagementOpen: false,
      upgradeModalOpen: false,
      checkoutModalOpen: false,
      successModalOpen: false,
      lockedFeatureModalOpen: false,
      authRequiredModalOpen: false,
      upgradeTargetTier: 'PREMIUM',
      organizeBy: localStorage.getItem('flowstate_organize_by') || 'project',

      // Default new card settings
      defaultPriority: localStorage.getItem('flowstate_default_priority') || '',
      defaultColumnId: localStorage.getItem('flowstate_default_column_id') || '',

      // Visual display settings
      cardDensity: localStorage.getItem('flowstate_card_density') || 'comfortable',
      maxHistoryDepth: localStorage.getItem('flowstate_max_history_depth') || 'unlimited',

      setTimelineVisible: (visible) =>
        set((state) => {
          state.timelineVisible = visible;
          localStorage.setItem('flowstate_timeline_visible', String(visible));
        }),

      setHistorySidebarOpen: (open) =>
        set((state) => {
          state.historySidebarOpen = open;
          localStorage.setItem('flowstate_history_sidebar_open', String(open));
        }),

      setFilters: (filters) =>
        set((state) => {
          state.filters = filters;
        }),

      dismissRestoreBanner: () =>
        set((state) => {
          state.restoreBannerDismissed = true;
        }),

      setActiveCardId: (cardId) =>
        set((state) => {
          state.activeCardId = cardId;
        }),

      setActiveColumnId: (columnId) =>
        set((state) => {
          state.activeColumnId = columnId;
        }),

      setCreatingCardOptions: (options) =>
        set((state) => {
          state.creatingCardOptions = options;
        }),

      setCommandPaletteOpen: (open) =>
        set((state) => {
          state.commandPaletteOpen = open;
        }),

      setSettingsPanelOpen: (open) =>
        set((state) => {
          state.settingsPanelOpen = open;
        }),

      setShortcutHelpOpen: (open) =>
        set((state) => {
          state.shortcutHelpOpen = open;
        }),

      setFilterBarOpen: (open) =>
        set((state) => {
          state.filterBarOpen = open;
        }),

      setTeamManagementOpen: (open) =>
        set((state) => {
          state.teamManagementOpen = open;
        }),

      setUpgradeModalOpen: (open) =>
        set((state) => {
          state.upgradeModalOpen = open;
        }),

      setCheckoutModalOpen: (open) =>
        set((state) => {
          state.checkoutModalOpen = open;
        }),

      setSuccessModalOpen: (open) =>
        set((state) => {
          state.successModalOpen = open;
        }),

      setLockedFeatureModalOpen: (open) =>
        set((state) => {
          state.lockedFeatureModalOpen = open;
        }),

      setAuthRequiredModalOpen: (open) =>
        set((state) => {
          state.authRequiredModalOpen = open;
        }),

      setUpgradeTargetTier: (tier) =>
        set((state) => {
          state.upgradeTargetTier = tier;
        }),

      setOrganizeBy: (mode) =>
        set((state) => {
          state.organizeBy = mode;
          localStorage.setItem('flowstate_organize_by', mode);
        }),

      setDefaultPriority: (priority) =>
        set((state) => {
          state.defaultPriority = priority;
          localStorage.setItem('flowstate_default_priority', priority);
        }),

      setDefaultColumnId: (columnId) =>
        set((state) => {
          state.defaultColumnId = columnId;
          localStorage.setItem('flowstate_default_column_id', columnId);
        }),

      setCardDensity: (density) =>
        set((state) => {
          state.cardDensity = density;
          localStorage.setItem('flowstate_card_density', density);
        }),

      setMaxHistoryDepth: (depth) =>
        set((state) => {
          state.maxHistoryDepth = depth;
          localStorage.setItem('flowstate_max_history_depth', depth);
        }),
    })),
    { name: 'FlowState/UI', enabled: import.meta.env.DEV },
  ),
);

export default useUIStore;
