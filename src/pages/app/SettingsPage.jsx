import { useState, useRef } from 'react';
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
import { Palette, Clock, Laptop, AlertTriangle, Download, Upload, Lock, ChevronDown, ChevronUp } from 'lucide-react';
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
    cardDensity,
    setCardDensity,
    maxHistoryDepth,
    setMaxHistoryDepth,
    timelineVisible,
    setTimelineVisible,
    historySidebarOpen,
    setHistorySidebarOpen,
  } = useUIStore();

  const { records, cursor, nodes, reset: resetHistory } = useHistoryStore();

  const [timelinePrefs, setTimelinePrefs] = useState({
    lazyReconstruction: true,
    atomicMacros: true,
    checkpointInterval: 20
  });

  const [persistentSession, setPersistentSession] = useState(
    localStorage.getItem('flowstate_persistence_enabled') !== 'false'
  );

  const [boardNameInput, setBoardNameInput] = useState(board?.name || '');
  const [isConfirmResetOpen, setIsConfirmResetOpen] = useState(false);
  const [showAdvancedHistory, setShowAdvancedHistory] = useState(false);

  const fileInputRef = useRef(null);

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

  const handleExport = () => {
    try {
      const data = JSON.stringify(board, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${board.name.replace(/\s+/g, '_')}_workspace.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Workspace exported successfully.', 'success');
    } catch (e) {
      showToast('Failed to export workspace.', 'error');
    }
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedBoard = JSON.parse(event.target.result);
        if (importedBoard && importedBoard.id && importedBoard.columns) {
          useBoardStore.setState({ board: importedBoard });
          showToast('Workspace imported successfully.', 'success');
        } else {
          showToast('Invalid workspace file format.', 'error');
        }
      } catch (err) {
        showToast('Failed to parse workspace file.', 'error');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const activeEvents = records.length;
  const undoCount = cursor + 1;
  const redoCount = Math.max(0, records.length - 1 - cursor);
  const totalNodes = Object.keys(nodes).length;
  
  const tasksCount = Object.keys(board?.cards || {}).length;
  const columnsCount = board?.columnOrder?.length || 0;
  const projectsCount = board?.projectOrder?.length || 0;
  const membersCount = board?.memberOrder?.length || 1;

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
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">History Overview</CardTitle>
              <CardDescription className="text-fs-text-2 text-[11px]">View current history states and manage timeline data.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-fs-canvas border border-fs-border rounded-xl">
                  <div className="text-xs text-fs-text-2 font-mono uppercase tracking-wider mb-1">Total Events</div>
                  <div className="text-2xl font-bold">{activeEvents}</div>
                </div>
                <div className="p-4 bg-fs-canvas border border-fs-border rounded-xl">
                  <div className="text-xs text-fs-text-2 font-mono uppercase tracking-wider mb-1">Undo Count</div>
                  <div className="text-2xl font-bold">{undoCount}</div>
                </div>
                <div className="p-4 bg-fs-canvas border border-fs-border rounded-xl">
                  <div className="text-xs text-fs-text-2 font-mono uppercase tracking-wider mb-1">Redo Count</div>
                  <div className="text-2xl font-bold">{redoCount}</div>
                </div>
                <div className="p-4 bg-fs-canvas border border-fs-border rounded-xl">
                  <div className="text-xs text-fs-text-2 font-mono uppercase tracking-wider mb-1">Timeline Nodes</div>
                  <div className="text-2xl font-bold">{totalNodes}</div>
                </div>
              </div>

              <div className="pt-2">
                <Button 
                  variant="outline" 
                  onClick={() => resetHistory()}
                  className="w-full sm:w-auto bg-fs-canvas border-fs-border-hi text-fs-text-1 hover:bg-fs-surface-hover"
                >
                  <AlertTriangle className="w-4 h-4 mr-2 text-fs-danger" />
                  Clear History
                </Button>
              </div>

              <div className="pt-4 border-t border-fs-border">
                <button
                  type="button"
                  onClick={() => setShowAdvancedHistory(!showAdvancedHistory)}
                  className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-fs-text-2 hover:text-fs-text-1 transition-colors"
                >
                  {showAdvancedHistory ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  Advanced Developer Settings
                </button>
                
                {showAdvancedHistory && (
                  <div className="mt-4 space-y-5 animate-in fade-in slide-in-from-top-2">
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
                        <span className="text-xs text-fs-text-2 font-mono">Sets how often the app saves checkpoints.</span>
                      </div>
                    </div>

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

                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. WORKSPACE */}
        <TabsContent value="workspace" className="space-y-4 focus:outline-none">
          <Card className="bg-fs-surface border-fs-border">
            <CardHeader>
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Workspace Details</CardTitle>
              <CardDescription className="text-fs-text-2 text-[11px]">Manage board properties and configuration.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-1.5">
                <label htmlFor="settings-board-name" className="text-xs font-mono text-fs-text-2 uppercase tracking-wider">Workspace Name</label>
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

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-2">
                <div>
                  <div className="text-[10px] font-mono text-fs-text-3 uppercase tracking-wider mb-1">Owner</div>
                  <div className="text-sm font-semibold truncate" title={currentUser?.name || currentUser?.email}>{currentUser?.name || currentUser?.email}</div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-fs-text-3 uppercase tracking-wider mb-1">Team Members</div>
                  <div className="text-sm font-semibold">{membersCount}</div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-fs-text-3 uppercase tracking-wider mb-1">Projects</div>
                  <div className="text-sm font-semibold">{projectsCount}</div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-fs-text-3 uppercase tracking-wider mb-1">Columns</div>
                  <div className="text-sm font-semibold">{columnsCount}</div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-fs-text-3 uppercase tracking-wider mb-1">Total Tasks</div>
                  <div className="text-sm font-semibold">{tasksCount}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-fs-surface border-fs-border mt-4">
            <CardHeader>
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Workspace Maintenance</CardTitle>
              <CardDescription className="text-fs-text-2 text-[11px]">Export, import, or clear your workspace data.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={handleExport}
                  className="flex-1 bg-fs-canvas border border-fs-border-hi text-fs-text-1 hover:bg-fs-surface-hover"
                >
                  <Download className="w-4 h-4 mr-2 text-fs-text-2" />
                  Export Workspace
                </Button>
                
                <input 
                  type="file" 
                  accept=".json" 
                  ref={fileInputRef} 
                  onChange={handleImport} 
                  className="hidden" 
                />
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 bg-fs-canvas border border-fs-border-hi text-fs-text-1 hover:bg-fs-surface-hover"
                >
                  <Upload className="w-4 h-4 mr-2 text-fs-text-2" />
                  Import Workspace
                </Button>
              </div>

              <div className="p-4 mt-2 border border-fs-danger/20 bg-fs-danger/10 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="text-xs text-left">
                  <h5 className="font-bold text-fs-text-1">Clear Workspace Data</h5>
                  <p className="text-fs-text-2 mt-0.5">Permanently deletes all tasks, columns, settings, and history from browser LocalStorage.</p>
                </div>
                <button
                  onClick={handleReset}
                  className="bg-fs-danger/10 hover:bg-fs-danger/25 text-fs-danger border border-fs-danger/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  Clear Workspace
                </button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
      
      <ConfirmModal
        isOpen={isConfirmResetOpen}
        title="Clear Workspace Data"
        message="This will completely clear your browser's LocalStorage, removing all task boards, layout custom settings, and undo/redo histories. This page will be reloaded. Are you sure?"
        confirmLabel="Clear Everything"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsConfirmResetOpen(false)}
      />

      </div>
    </div>
  );
}
