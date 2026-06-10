import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Palette, Clock, Laptop, AlertTriangle, Download, Upload, Lock } from 'lucide-react';
import { clearPersisted, persist } from '../../engine/persistenceManager';
import { useBoardStore } from '../../store/boardStore';
import { useUIStore } from '../../store/uiStore';
import { useBoardActions } from '../../hooks/useBoardActions';
import { ConfirmModal } from '../../components/modals/ConfirmModal';
import { useHistoryStore } from '../../store/historyStore';
import { historyEngine } from '../../engine/historyEngine';
import { useUserStore } from '../../store/userStore';
import { showToast } from '../../components/ui/Toast';

export function SettingsPage() {
  const { currentUser } = useUserStore();
  const isFree = currentUser?.plan === 'FREE';

  const board = useBoardStore((state) => state.board);
  const setBoardName = useBoardStore((state) => state.setBoardName);

  const {
    defaultPriority,
    setDefaultPriority,
    defaultColumnId,
    setDefaultColumnId,
    cardDensity,
    setCardDensity,
    maxHistoryDepth,
    timelineVisible,
    setTimelineVisible,
    historySidebarOpen,
    setHistorySidebarOpen,
  } = useUIStore();

  const { clearBoard } = useBoardActions();

  const [timelinePrefs, setTimelinePrefs] = useState({
    lazyReconstruction: true,
    atomicMacros: true,
    checkpointInterval: 20
  });

  const [persistentSession, setPersistentSession] = useState(
    localStorage.getItem('flowstate_persistence_enabled') !== 'false'
  );

  const [boardNameInput, setBoardNameInput] = useState(board.name);
  const [isConfirmResetOpen, setIsConfirmResetOpen] = useState(false);
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  const handleReset = () => {
    setIsConfirmResetOpen(true);
  };

  const handleConfirmReset = () => {
    localStorage.clear();
    historyEngine.reset();
    useHistoryStore.getState().reset();
    window.location.href = '/';
  };


  const toggleTimelinePref = (key) => {
    setTimelinePrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex-1 overflow-y-auto w-full h-full bg-fs-canvas">
      <div className="p-8 max-w-[900px] mx-auto space-y-8 text-fs-text-1 select-none pb-[100px]">
        
        {/* Title Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-fs-text-1">
            Settings
          </h1>
          <p className="text-fs-text-2 text-sm mt-1">
            Manage visual preferences, board settings, backups, and undo history.
          </p>
        </div>

      <Tabs defaultValue="appearance" className="space-y-6">
        
        {/* Tabs Control Row */}
        <TabsList className="grid grid-cols-3 border border-fs-border bg-fs-surface p-1 rounded-lg gap-1 md:gap-0 h-auto max-w-md">
          <TabsTrigger value="appearance" className="flex items-center justify-center gap-1.5 text-xs py-2"><Palette className="w-3.5 h-3.5" /> Appearance</TabsTrigger>
          <TabsTrigger value="history" className="flex items-center justify-center gap-1.5 text-xs py-2"><Clock className="w-3.5 h-3.5" /> History</TabsTrigger>
          <TabsTrigger value="workspace" className="flex items-center justify-center gap-1.5 text-xs py-2"><Laptop className="w-3.5 h-3.5" /> Workspace</TabsTrigger>
        </TabsList>

        {/* 1. APPEARANCE */}
        <TabsContent value="appearance" className="space-y-4 focus:outline-none">
          <Card className="bg-fs-surface border-fs-border">
            <CardHeader>
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Layout</CardTitle>
              <CardDescription className="text-fs-text-2 text-[11px]">Customize card padding and density.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div className="space-y-1.5">
                <label htmlFor="settings-card-density" className="text-xs font-mono text-fs-text-2 uppercase tracking-wider">Card Spacing Density</label>
                <select
                  id="settings-card-density"
                  className="h-9 w-full max-w-md rounded-md border border-fs-border bg-fs-canvas px-3 text-xs text-fs-text-1 focus:border-fs-iris-400 focus:outline-none"
                  value={cardDensity}
                  onChange={(e) => setCardDensity(e.target.value)}
                >
                  <option value="compact">Compact (Smaller padding)</option>
                  <option value="comfortable">Comfortable (Standard)</option>
                  <option value="spacious">Spacious (Expanded spacing)</option>
                </select>
              </div>

              <div className="p-4 rounded bg-fs-canvas border border-fs-border text-xs font-mono leading-relaxed space-y-1">
                <div className="text-fs-text-1 font-bold flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-fs-iris-400" /> Dark Mode
                </div>
                <p className="text-fs-text-2">
                  This application exclusively uses a premium dark mode interface optimized for low eye strain.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-fs-surface border-fs-border mt-4">
            <CardHeader>
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Navigation Chrome</CardTitle>
              <CardDescription className="text-fs-text-2 text-[11px]">Toggle default visibility for navigation panels.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div
                onClick={() => setTimelineVisible(!timelineVisible)}
                className="flex items-center justify-between p-3 border border-fs-border bg-fs-canvas rounded-xl cursor-pointer hover:border-fs-border-mid transition-colors"
              >
                <div className="space-y-0.5 text-left font-mono">
                  <h4 className="text-[11px] font-bold text-fs-text-1 uppercase">History Strip Visible</h4>
                  <p className="text-[9px] text-fs-text-2">Show the step scrub control bar by default.</p>
                </div>
                <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${timelineVisible ? 'bg-fs-iris-400' : 'bg-fs-border-mid'}`}>
                  <div className={`w-3 h-3 rounded-full bg-fs-canvas transition-transform ${timelineVisible ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </div>

              <div
                onClick={() => setHistorySidebarOpen(!historySidebarOpen)}
                className="flex items-center justify-between p-3 border border-fs-border bg-fs-canvas rounded-xl cursor-pointer hover:border-fs-border-mid transition-colors"
              >
                <div className="space-y-0.5 text-left font-mono">
                  <h4 className="text-[11px] font-bold text-fs-text-1 uppercase">History Sidebar Open</h4>
                  <p className="text-[9px] text-fs-text-2">Open the history branching sidebar on workspace launch.</p>
                </div>
                <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${historySidebarOpen ? 'bg-fs-iris-400' : 'bg-fs-border-mid'}`}>
                  <div className={`w-3 h-3 rounded-full bg-fs-canvas transition-transform ${historySidebarOpen ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 2. HISTORY */}
        <TabsContent value="history" className="space-y-4 focus:outline-none">
          <Card className="bg-fs-surface border-fs-border">
            <CardHeader>
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Undo History & Limits</CardTitle>
              <CardDescription className="text-fs-text-2 text-[11px]">Manage memory and behavior of your undo/redo timeline.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              
              <div className="space-y-1.5 text-left">
                <label htmlFor="settings-max-history-depth" className="text-xs font-mono text-fs-text-2 uppercase tracking-wider">Undo History Limit</label>
                <select
                  id="settings-max-history-depth"
                  className="h-9 w-full max-w-md rounded-md border border-fs-border bg-fs-canvas px-3 text-xs text-fs-text-1 focus:border-fs-iris-400 focus:outline-none"
                  value={maxHistoryDepth}
                  onChange={(e) => setMaxHistoryDepth(e.target.value)}
                >
                  <option value="50">50 operations (Auto-prune older)</option>
                  <option value="100">100 operations</option>
                  <option value="200">200 operations</option>
                  <option value="unlimited">Unlimited history</option>
                </select>
              </div>

              <div className="h-px bg-fs-border" />

              <div
                onClick={() => toggleTimelinePref('atomicMacros')}
                className="flex items-center justify-between p-4 border border-fs-border bg-fs-canvas rounded-xl cursor-pointer hover:border-fs-border-mid transition-colors"
              >
                <div className="space-y-1 pr-4">
                  <h4 className="text-xs font-bold text-fs-text-1 font-mono uppercase">Treat Bulk Actions as Single Undo</h4>
                  <p className="text-[11px] text-fs-text-2">
                    Groups actions like board clears or archives so they can be undone in a single step.
                  </p>
                </div>
                <div className={`w-8 h-4 rounded-full p-0.5 transition-colors shrink-0 ${timelinePrefs.atomicMacros ? 'bg-fs-iris-400' : 'bg-fs-border-mid'}`}>
                  <div className={`w-3 h-3 rounded-full bg-fs-canvas transition-transform ${timelinePrefs.atomicMacros ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </div>

              <div
                onClick={() => {
                  if (isFree) {
                    showToast('Optimize History Performance is only available on Premium and Pro plans.', 'warning');
                    return;
                  }
                  toggleTimelinePref('lazyReconstruction');
                }}
                className={`flex items-center justify-between p-4 border border-fs-border bg-fs-canvas rounded-xl cursor-pointer hover:border-fs-border-mid transition-colors ${
                  isFree ? 'opacity-50' : ''
                }`}
              >
                <div className="space-y-1 pr-4">
                  <h4 className="text-xs font-bold text-fs-text-1 font-mono uppercase flex items-center gap-1.5">
                    Optimize History Performance
                    {isFree && <Lock className="w-3.5 h-3.5 text-fs-iris-400" />}
                  </h4>
                  <p className="text-[11px] text-fs-text-2">
                    Speeds up history navigation by loading changes on demand.
                  </p>
                </div>
                <div className={`w-8 h-4 rounded-full p-0.5 transition-colors shrink-0 ${!isFree && timelinePrefs.lazyReconstruction ? 'bg-fs-iris-400' : 'bg-fs-border-mid'}`}>
                  <div className={`w-3 h-3 rounded-full bg-fs-canvas transition-transform ${!isFree && timelinePrefs.lazyReconstruction ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </div>

              <div className={`space-y-2 ${isFree ? 'opacity-50' : ''}`}>
                <label className="text-xs font-mono text-fs-text-2 uppercase tracking-wider flex items-center gap-1.5">
                  History Checkpoint Frequency
                  {isFree && <Lock className="w-3.5 h-3.5 text-fs-iris-400" />}
                </label>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    disabled={isFree}
                    value={timelinePrefs.checkpointInterval}
                    onChange={(e) => {
                      if (isFree) return;
                      setTimelinePrefs(prev => ({ ...prev, checkpointInterval: Number(e.target.value) }));
                    }}
                    onClick={() => {
                      if (isFree) {
                        showToast('Adjusting Checkpoint Frequency is only available on Premium and Pro plans.', 'warning');
                      }
                    }}
                    className="w-24 bg-fs-canvas border-fs-border text-fs-text-1 focus-visible:ring-1 focus-visible:ring-fs-iris-400"
                  />
                  <span className="text-xs text-fs-text-2 font-mono">Sets how often the app saves checkpoints to optimize memory.</span>
                </div>
              </div>

            </CardContent>
          </Card>

          <Card className="bg-fs-surface border-fs-border mt-4">
            <CardHeader>
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Storage & Auto-Save</CardTitle>
              <CardDescription className="text-fs-text-2 text-[11px]">Control local browser database settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div
                onClick={() => {
                  const nextVal = !persistentSession;
                  setPersistentSession(nextVal);
                  localStorage.setItem('flowstate_persistence_enabled', String(nextVal));
                  if (!nextVal) {
                    clearPersisted();
                  } else {
                    persist();
                  }
                }}
                className="flex items-center justify-between p-4 border border-fs-border bg-fs-canvas rounded-xl cursor-pointer hover:border-fs-border-mid transition-colors"
              >
                <div className="space-y-1 text-left pr-4">
                  <h4 className="text-xs font-bold text-fs-text-1 font-mono uppercase">Auto-save to Browser</h4>
                  <p className="text-[11px] text-fs-text-2">
                    Save board canvas data and history logs automatically to browser LocalStorage.
                  </p>
                </div>
                <div className={`w-8 h-4 rounded-full p-0.5 transition-colors shrink-0 ${persistentSession ? 'bg-fs-iris-400' : 'bg-fs-border-mid'}`}>
                  <div className={`w-3 h-3 rounded-full bg-fs-canvas transition-transform ${persistentSession ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </div>

              {/* Reset Box */}
              <div className="pt-4 border-t border-fs-border space-y-3">
                <label className="text-xs font-mono text-fs-danger uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-fs-danger" /> Database Purge
                </label>
                <div className="p-4 border border-fs-danger/20 bg-fs-danger/10 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="text-xs text-left">
                    <h5 className="font-bold text-fs-text-1">Reset Local Database</h5>
                    <p className="text-fs-text-2 mt-0.5">Permanently deletes all tasks, columns, settings, and history descriptors from browser LocalStorage.</p>
                  </div>
                  <button
                    onClick={handleReset}
                    className="bg-fs-danger/10 hover:bg-fs-danger/25 text-fs-danger border border-fs-danger/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    Reset Workspace
                  </button>
                </div>
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. WORKSPACE */}
        <TabsContent value="workspace" className="space-y-4 focus:outline-none">
          <Card className="bg-fs-surface border-fs-border">
            <CardHeader>
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Board Settings</CardTitle>
              <CardDescription className="text-fs-text-2 text-[11px]">Manage board name and task defaults.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="settings-board-name" className="text-xs font-mono text-fs-text-2 uppercase tracking-wider">Board Name</label>
                <Input
                  id="settings-board-name"
                  type="text"
                  value={boardNameInput}
                  onChange={(e) => {
                    setBoardNameInput(e.target.value);
                    setBoardName(e.target.value);
                  }}
                  className="bg-fs-canvas border-fs-border text-fs-text-1 focus-visible:ring-1 focus-visible:ring-fs-iris-400 max-w-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
                <div className="space-y-1.5">
                  <label htmlFor="settings-default-priority" className="text-xs font-mono text-fs-text-2 uppercase tracking-wider">Default Priority</label>
                  <select
                    id="settings-default-priority"
                    className="h-9 w-full rounded-md border border-fs-border bg-fs-canvas px-3 text-xs text-fs-text-1 focus:border-fs-iris-400 focus:outline-none"
                    value={defaultPriority}
                    onChange={(e) => setDefaultPriority(e.target.value)}
                  >
                    <option value="">None</option>
                    {board.severityOrder?.map((sevId) => {
                      const s = board.severities[sevId];
                      if (!s) return null;
                      return <option key={s.id} value={s.id}>{s.name}</option>;
                    })}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="settings-default-column" className="text-xs font-mono text-fs-text-2 uppercase tracking-wider">Default Column</label>
                  <select
                    id="settings-default-column"
                    className="h-9 w-full rounded-md border border-fs-border bg-fs-canvas px-3 text-xs text-fs-text-1 focus:border-fs-iris-400 focus:outline-none"
                    value={defaultColumnId}
                    onChange={(e) => setDefaultColumnId(e.target.value)}
                  >
                    <option value="">First Column (Default)</option>
                    {board.columnOrder.map((colId) => {
                      const col = board.columns[colId];
                      return (
                        <option key={colId} value={colId}>
                          {col?.title ?? colId}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-fs-surface border-fs-border mt-4">
            <CardHeader>
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Backup & Maintenance</CardTitle>
              <CardDescription className="text-fs-text-2 text-[11px]">Clear your workspace board tasks.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border border-fs-danger/20 bg-fs-danger/10 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="text-xs text-left">
                  <h5 className="font-bold text-fs-text-1">Clear Board Workspace</h5>
                  <p className="text-fs-text-2 mt-0.5">Clears all tasks across columns. Safe action, recorded in undo log.</p>
                </div>
                <button
                  onClick={() => setIsConfirmClearOpen(true)}
                  className="bg-fs-danger/10 hover:bg-fs-danger/25 text-fs-danger border border-fs-danger/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  Clear Board
                </button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
      
      <ConfirmModal
        isOpen={isConfirmResetOpen}
        title="Reset Settings & Cache"
        message="This will completely clear your browser's LocalStorage, removing all task boards, layout custom settings, and undo/redo histories. This page will be reloaded. Are you sure?"
        confirmLabel="Reset Everything"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsConfirmResetOpen(false)}
      />

      <ConfirmModal
        isOpen={isConfirmClearOpen}
        title="Clear Board Workspace"
        message={`Delete all cards from board "${board.name}"? This transaction is recorded in history and can be undone.`}
        confirmLabel="Clear Board"
        verificationText={board.name}
        onConfirm={() => {
          clearBoard();
          setIsConfirmClearOpen(false);
        }}
        onCancel={() => setIsConfirmClearOpen(false)}
      />
      </div>
    </div>
  );
}
