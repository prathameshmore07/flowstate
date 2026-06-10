import { useCallback, useEffect, useRef, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Clock, Plus, Trash2, Edit2, Move, Columns, Type, CheckCircle, Zap, ChevronLeft, ChevronRight, ChevronDown, Activity } from 'lucide-react';
import { useHistoryStore } from '../../store/historyStore';
import { useUIStore } from '../../store/uiStore';
import { historyEngine } from '../../engine/historyEngine';

export function ActivitySidebar() {
  const cursor = useHistoryStore((state) => state.cursor);
  const nodes = useHistoryStore((state) => state.nodes);
  const currentNodeId = useHistoryStore((state) => state.currentNodeId);
  const historySidebarOpen = useUIStore((state) => state.historySidebarOpen);
  const setHistorySidebarOpen = useUIStore((state) => state.setHistorySidebarOpen);

  const listRef = useRef(null);
  const currentNodeRef = useRef(null);
  
  const [expandedMacros, setExpandedMacros] = useState({});

  useEffect(() => {
    if (historySidebarOpen) {
      currentNodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [cursor, historySidebarOpen]);

  const activeAncestors = useMemo(() => {
    if (!currentNodeId || !nodes[currentNodeId]) return [];
    const path = [];
    let currId = nodes[currentNodeId]?.parentId;
    while (currId && nodes[currId]) {
      path.push(currId);
      currId = nodes[currId].parentId;
    }
    return path;
  }, [nodes, currentNodeId]);

  const activeDescendants = useMemo(() => {
    const path = [];
    let currId = currentNodeId;
    while (currId && nodes[currId] && nodes[currId].children.length > 0) {
      const nextId = nodes[currId].children[0];
      path.push(nextId);
      currId = nextId;
    }
    return path;
  }, [nodes, currentNodeId]);

  const flattened = useMemo(() => {
    const rootNodes = Object.values(nodes).filter((n) => n.parentId === null);
    rootNodes.sort((a, b) => a.timestamp - b.timestamp);
    const result = [];

    function traverse(nodeId, depth = 0) {
      if (!nodeId || !nodes[nodeId]) return;
      const node = nodes[nodeId];
      result.push({ id: node.id, node, depth: Math.min(depth, 2) });

      // Chronological order children
      const children = [...node.children];
      children.sort((a, b) => (nodes[a]?.timestamp || 0) - (nodes[b]?.timestamp || 0));
      for (const childId of children) {
        traverse(childId, depth + 1);
      }
    }

    rootNodes.forEach((root) => traverse(root.id, 0));
    return result;
  }, [nodes]);

  const handleNodeClick = useCallback((nodeId) => {
    historyEngine.goToSnapshotNode(nodeId);
  }, []);

  const toggleSidebar = () => {
    setHistorySidebarOpen(!historySidebarOpen);
  };

  const toggleMacroExpand = useCallback((id) => {
    setExpandedMacros((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const shouldReduceMotion = useReducedMotion();
  const sidebarTransition = shouldReduceMotion ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' };

  return (
    <motion.aside
      animate={{ width: historySidebarOpen ? 360 : 48 }}
      transition={sidebarTransition}
      className="flex shrink-0 flex-col border-l border-fs-border bg-fs-surface h-full overflow-hidden select-none"
      style={{ minWidth: historySidebarOpen ? '360px' : '48px' }}
      aria-label="Activity Feed"
    >
      {!historySidebarOpen ? (
        /* Collapsed Sidebar State (48px Width) */
        <div className="w-12 flex flex-col items-center py-4 space-y-4 h-full">
          <button
            onClick={toggleSidebar}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-fs-border bg-fs-canvas text-fs-text-2 hover:text-fs-text-iris hover:bg-fs-iris-400/10 transition-colors"
            title="Expand activity feed"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="h-px w-6 bg-fs-border" />
          <button
            onClick={toggleSidebar}
            className="text-fs-text-2 hover:text-fs-text-1 transition-colors py-2"
            title="Timeline Stack"
          >
            <Activity size={16} />
          </button>
          {/* Vertical Text label */}
          <div className="flex-1 flex items-center justify-center">
            <span className="text-[10px] font-mono tracking-widest text-zinc-600 uppercase select-none vertical-text rotate-90 whitespace-nowrap">
              Timeline Stack
            </span>
          </div>
        </div>
      ) : (
        /* Expanded Sidebar State (360px Width) */
        <div className="w-[360px] flex flex-col h-full overflow-hidden">
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-fs-border px-5">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#14B8A6]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-fs-text-1">Timeline Stack</h2>
            </div>
            <button
              onClick={toggleSidebar}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-fs-border bg-fs-canvas text-fs-text-2 hover:text-fs-text-1 transition-colors"
              title="Collapse sidebar"
            >
              <ChevronRight size={14} />
            </button>
          </header>

          {flattened.length === 0 ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center">
              <div className="space-y-2.5">
                <Clock className="mx-auto text-zinc-650" size={20} aria-hidden="true" />
                <p className="text-xs text-fs-text-2 font-mono">No actions recorded yet</p>
              </div>
            </div>
          ) : (
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto px-5 py-4 scrollbar-none"
              aria-live="polite"
              aria-label="Activity entries"
            >
              <div className="relative pb-[50vh]">
                {/* Vertical Timeline Line */}
                <div
                  className="absolute left-[13px] top-3 bottom-3 w-[1px] bg-fs-border"
                  aria-hidden="true"
                />

                {flattened.map(({ id, node, depth }) => {
                  const isCurrent = id === currentNodeId;
                  const isPast = activeAncestors.includes(id);
                  const isFuture = activeDescendants.includes(id);
                  const isBranch = !isCurrent && !isPast && !isFuture;

                  return (
                    <ActivityNode
                      key={id}
                      record={node}
                      depth={depth}
                      isCurrent={isCurrent}
                      isFuture={isFuture}
                      isPast={isPast}
                      isBranch={isBranch}
                      expanded={!!expandedMacros[id]}
                      onToggleExpand={() => toggleMacroExpand(id)}
                      onClick={() => handleNodeClick(id)}
                      ref={isCurrent ? currentNodeRef : null}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.aside>
  );
}

// ── Node Component ────────────────────────────────────────────────────────────

const ICON_MAP = {
  'plus-circle': Plus,
  'trash-2': Trash2,
  'edit-2': Edit2,
  move: Move,
  'layout-template': Columns,
  'x-square': Trash2,
  type: Type,
  columns: Columns,
  zap: Zap,
};

import { forwardRef } from 'react';

const ActivityNode = forwardRef(function ActivityNode(
  { record, depth, isCurrent, isFuture, isPast, isBranch, expanded, onToggleExpand, onClick },
  ref,
) {
  const Icon = ICON_MAP[record.icon] ?? CheckCircle;
  const shouldReduceMotion = useReducedMotion();
  const listTransition = shouldReduceMotion ? { duration: 0 } : { duration: 0.15, ease: 'easeOut' };

  return (
    <div className="flex flex-col w-full">
      <button
        ref={ref}
        type="button"
        className={`group relative flex w-full items-start gap-4 py-3 text-left transition-all ${
          isCurrent 
            ? 'bg-fs-iris-400/10 border-l-[3px] border-l-fs-iris-400 opacity-100' 
            : isBranch 
            ? 'border-l-[3px] border-l-transparent opacity-35 hover:opacity-75' 
            : isFuture 
            ? 'border-l-[3px] border-l-transparent opacity-60 hover:opacity-90' 
            : 'border-l-[3px] border-l-transparent opacity-100 hover:bg-fs-surface-hover'
        }`}
        onClick={onClick}
        style={{ paddingLeft: `${depth * 14}px` }}
        aria-label={`${isCurrent ? 'Current: ' : ''}${record.label}`}
        aria-current={isCurrent ? 'true' : undefined}
      >
        {/* Tree curved branch line segment */}
        <div
          className={`absolute top-0 h-[26px] w-[20px] border-l border-b border-dashed transition-colors ${
            isCurrent
              ? 'border-fs-iris-400 opacity-100'
              : isBranch
              ? 'border-fs-border-mid opacity-40 group-hover:border-fs-iris-400/20'
              : 'border-fs-border group-hover:border-fs-iris-400/40'
          }`}
          style={{
            left: `${depth * 14 + 13}px`,
            borderBottomLeftRadius: '6px',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mt-0.5 ml-6 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-fs-surface transition-transform group-hover:scale-105">
          <div
            className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
              isCurrent
                ? 'border-fs-iris-400 bg-fs-iris-400 text-fs-canvas shadow-[0_0_10px_rgba(20,184,166,0.35)]'
                : isBranch
                ? 'border-fs-border-mid bg-fs-canvas text-fs-text-3 group-hover:border-fs-border'
                : 'border-fs-border bg-fs-canvas text-fs-text-2 group-hover:border-fs-iris-400 group-hover:text-fs-iris-400'
            }`}
          >
            <Icon size={10} />
          </div>
        </div>

        <div className="min-w-0 flex-1 pt-[2px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            {record.isMacro && (
              <button
                type="button"
                className="p-0.5 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleExpand();
                }}
                aria-label={expanded ? 'Collapse macro tasks' : 'Expand macro tasks'}
              >
                <ChevronDown
                  size={12}
                  className={`transform transition-transform ${expanded ? 'rotate-0' : '-rotate-90'}`}
                />
              </button>
            )}
            <p
              className={`text-[12.5px] leading-relaxed transition-colors truncate w-full ${
                isCurrent
                  ? 'font-semibold text-fs-text-1'
                  : isBranch
                  ? 'text-fs-text-3 group-hover:text-fs-text-2'
                  : 'text-fs-text-2 group-hover:text-fs-text-1'
              }`}
            >
              {formatLabel(record.label)} {isBranch && <span className="text-[9px] font-mono text-zinc-600 uppercase ml-1 shrink-0">(Branch)</span>}
            </p>
          </div>
          <p className="mt-1 text-[10px] text-zinc-550 font-mono tracking-tight">
            {formatTimeRelative(record.timestamp)}
          </p>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {record.isMacro && expanded && record.metadata?.children && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={listTransition}
            className="pl-12 pr-4 pb-2 space-y-1.5 overflow-hidden flex flex-col items-start"
            style={{ paddingLeft: `${depth * 14 + 48}px` }}
          >
            {record.metadata.children.map((child, childIdx) => {
              const ChildIcon = ICON_MAP[child.icon] || CheckCircle;
              return (
                <div
                  key={child.id || childIdx}
                  className="flex items-center gap-2 py-0.5 text-[11px] text-zinc-500 hover:text-zinc-350 transition-colors"
                >
                  <ChildIcon size={9} className="text-[#14B8A6]/60 shrink-0" />
                  <span className="truncate">{formatLabel(child.label)}</span>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

// Better formatting for labels
function formatLabel(raw) {
  if (!raw) return '';
  return raw
    .replace(/^Add card/, '✨ Created task')
    .replace(/^Delete '(.+)'/, "🗑️ Deleted task '$1'")
    .replace(/^Add column/, '📋 Created column')
    .replace(/^Delete column/, '🗑️ Deleted column')
    .replace(/^Move card/, '↔ Moved task')
    .replace(/^Edit card/, '📝 Updated task')
    .replace(/^Rename column/, '📝 Renamed column')
    .replace(/^Clear board/, '💥 Cleared board')
    .replace(/assignee/i, '👤 Reassigned')
    .replace(/priority/i, '🚨 Priority')
    .replace(/project/i, '📁 Project');
}

// Relative time formatter
function formatTimeRelative(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
