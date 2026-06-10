import { useMemo } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { useHistoryStore } from '../../store/historyStore';
import { useUserStore } from '../../store/userStore';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import {
  CalendarDays,
  Laptop,
  Activity,
  Layers,
  RotateCcw,
  History,
  Sparkles,
  Route,
  ArrowRight
} from 'lucide-react';


export function UserProfilePage() {
  const board = useBoardStore((state) => state.board);
  const currentUser = useUserStore((state) => state.currentUser);
  const records = useHistoryStore((state) => state.records);
  const cursor = useHistoryStore((state) => state.cursor);

  // Compute actual database statistics
  const stats = useMemo(() => {
    const cardsManaged = Object.keys(board.cards).length;
    const historyEvents = records.length;
    const undoCount = cursor + 1;
    const redoCount = Math.max(0, historyEvents - undoCount);
    const macroCount = records.filter(r => r.type === 'MACRO' || r.isMacro).length;

    // Get 5 most recent actions from the history stack
    const recentActivities = records
      .slice()
      .reverse()
      .slice(0, 5)
      .map((record) => ({
        id: record.id,
        title: formatLabel(record.label),
        time: formatTimeRelative(record.timestamp),
        type: record.type
      }));

    return {
      cardsManaged,
      historyEvents,
      undoCount,
      redoCount,
      macroCount,
      recentActivities
    };
  }, [board, records, cursor]);

  return (
    <div className="flex-1 overflow-y-auto w-full h-full bg-fs-canvas">
      <div className="p-8 max-w-5xl mx-auto space-y-8 text-fs-text-1 select-none pb-[100px]">
        
        {/* Workspace Profile Banner */}
      <div className="relative rounded-xl overflow-hidden border border-fs-border bg-fs-surface">
        <div className="h-32 bg-gradient-to-r from-fs-iris-400/20 via-transparent to-transparent relative">
          <div className="absolute top-4 right-4 bg-fs-canvas/60 border border-fs-border px-2.5 py-1 rounded text-[10px] font-mono text-fs-iris-400 uppercase tracking-wider font-bold">
            Sandbox Registry Active
          </div>
        </div>

        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <Avatar className="w-24 h-24 border-4 border-fs-surface bg-fs-canvas">
              <AvatarImage src={currentUser?.avatar} />
              <AvatarFallback className="text-2xl font-bold bg-fs-iris-400 text-white">
                {currentUser?.name?.substring(0, 2)?.toUpperCase() || 'FS'}
              </AvatarFallback>
            </Avatar>
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-fs-text-1">Workspace Profile</h1>
            <p className="text-fs-text-2 text-sm mt-1">FlowState local environment user credentials.</p>
          </div>

          <div className="flex flex-wrap gap-5 mt-6 text-xs text-fs-text-2 font-mono">
            <div className="flex items-center gap-1.5">
              <Laptop className="w-3.5 h-3.5 text-fs-iris-400" />
              Localhost Node Active
            </div>
            <div className="flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-fs-iris-400" />
              Vite Dev Session Initialized
            </div>
          </div>
        </div>
      </div>

      {/* Split Statistics / Chronological ledger */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Workspace Statistics Cards */}
        <div className="md:col-span-1 space-y-6">
          <Card className="bg-fs-surface border-fs-border">
            <CardHeader className="pb-3 border-b border-fs-border/60">
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Workspace Statistics</CardTitle>
              <CardDescription className="text-[10px] text-fs-text-2">Sourced in real-time from store context.</CardDescription>
            </CardHeader>
            <CardContent className="pt-5 space-y-4 font-mono text-xs text-fs-text-2">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" /> Cards Managed</span>
                <span className="text-fs-text-1 font-bold text-sm">{stats.cardsManaged}</span>
              </div>
              <div className="h-px bg-fs-border" />
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> History Events</span>
                <span className="text-fs-text-1 font-bold text-sm">{stats.historyEvents}</span>
              </div>
              <div className="h-px bg-fs-border" />
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><Route className="w-3.5 h-3.5" /> Timeline Actions</span>
                <span className="text-fs-text-1 font-bold text-sm">{stats.historyEvents}</span>
              </div>
              <div className="h-px bg-fs-border" />
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> Undo Count</span>
                <span className="text-fs-text-1 font-bold text-sm">{stats.undoCount}</span>
              </div>
              <div className="h-px bg-fs-border" />
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><History className="w-3.5 h-3.5" /> Redo Count</span>
                <span className="text-fs-text-1 font-bold text-sm">{stats.redoCount}</span>
              </div>
              <div className="h-px bg-fs-border" />
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> Macros Executed</span>
                <span className="text-fs-text-1 font-bold text-sm">{stats.macroCount}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Col: Timeline Activity logs */}
        <div className="md:col-span-2 space-y-6">
          <Card className="bg-fs-surface border-fs-border">
            <CardHeader className="pb-3 border-b border-fs-border/60">
              <CardTitle className="text-xs font-mono uppercase tracking-wider text-fs-text-1">Recent Timeline Actions</CardTitle>
              <CardDescription className="text-[10px] text-fs-text-2">Ledger logs reconstructed from the active LocalStorage session descriptors.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {stats.recentActivities.length === 0 ? (
                <div className="text-center py-10 space-y-2.5">
                  <Activity className="w-6 h-6 text-fs-text-3 mx-auto" />
                  <p className="text-xs font-mono text-fs-text-2">No actions performed in the history stack yet.</p>
                </div>
              ) : (
                <div className="space-y-6 relative">
                  {/* Timeline connectors */}
                  <div className="absolute left-[11px] top-2.5 bottom-2.5 w-[1px] bg-fs-border" />
                  
                  {stats.recentActivities.map((act) => (
                    <div key={act.id} className="flex gap-4 relative z-10">
                      <div className="w-5 h-5 rounded-full bg-fs-canvas border border-fs-border flex items-center justify-center shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-fs-iris-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-fs-text-1 leading-relaxed">
                          {act.title}
                        </p>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-[10px] font-mono text-fs-text-3">{act.time}</span>
                          <span className="text-[9px] font-mono text-fs-iris-400 bg-fs-iris-400/5 px-1.5 py-0.2 rounded border border-fs-iris-400/20 uppercase">
                            {act.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
      </div>
    </div>
  );
}

// Format raw descriptor labels
function formatLabel(raw) {
  if (!raw) return '';
  return raw
    .replace(/^Add card/, 'Created task')
    .replace(/^Delete '(.+)'/, "Deleted task '$1'")
    .replace(/^Add column/, 'Created column')
    .replace(/^Delete column/, 'Deleted column')
    .replace(/^Move card/, 'Moved task')
    .replace(/^Edit card/, 'Updated task')
    .replace(/^Rename column/, 'Renamed column')
    .replace(/^Clear board/, 'Cleared board');
}

// Relative time calculator
function formatTimeRelative(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
