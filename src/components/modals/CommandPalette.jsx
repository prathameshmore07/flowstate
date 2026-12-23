import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, Undo2, Redo2, LayoutGrid, Eye, Columns, FileText, X } from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import { useBoardStore } from '../../store/boardStore';
import { useBoardActions } from '../../hooks/useBoardActions';
import { historyEngine } from '../../engine/historyEngine';

// Substring highlighting helper
function HighlightText({ text, highlight }) {
  if (!highlight.trim()) return <span>{text}</span>;
  const regex = new RegExp(`(${highlight.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-[#14B8A6]/20 text-[#14B8A6] px-0.5 rounded">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </span>
  );
}

export function CommandPalette() {
  const isOpen = useUIStore((state) => state.commandPaletteOpen);
  const setOpen = useUIStore((state) => state.setCommandPaletteOpen);
  const setActiveCardId = useUIStore((state) => state.setActiveCardId);
  const timelineVisible = useUIStore((state) => state.timelineVisible);
  const setTimelineVisible = useUIStore((state) => state.setTimelineVisible);
  const historySidebarOpen = useUIStore((state) => state.historySidebarOpen);
  const setHistorySidebarOpen = useUIStore((state) => state.setHistorySidebarOpen);

  const board = useBoardStore((state) => state.board);
  const { clearBoard, addColumn } = useBoardActions();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const handleClose = useCallback(() => {
    setOpen(false);
    setQuery('');
  }, [setOpen]);

  // Sync focus and index on open
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setSelectedIndex(0);
      setQuery('');
    }
  }, [isOpen, setQuery]);

  // Auto-focus and debounced search
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      const handleInput = () => {
        setSelectedIndex(0);
      };
      inputRef.current.addEventListener('input', handleInput);
      return () => inputRef.current.removeEventListener('input', handleInput);
    }
  }, [isOpen]);

  // Construct search results
  const getResults = () => {
    const q = query.toLowerCase().trim();

    // 1. Actions list
    const actions = [
      { id: 'undo', label: 'Undo Last Action', type: 'Action', icon: Undo2, action: () => historyEngine.undo() },
      { id: 'redo', label: 'Redo Next Action', type: 'Action', icon: Redo2, action: () => historyEngine.redo() },
      { id: 'toggle-timeline', label: `${timelineVisible ? 'Hide' : 'Show'} Timeline Scrubber`, type: 'Action', icon: Eye, action: () => setTimelineVisible(!timelineVisible) },
      { id: 'toggle-history', label: `${historySidebarOpen ? 'Hide' : 'Show'} History Sidebar`, type: 'Action', icon: Columns, action: () => setHistorySidebarOpen(!historySidebarOpen) },
      { id: 'clear-board', label: 'Clear Board Workspace', type: 'Action', icon: Trash2Placeholder, action: () => clearBoard() },
      { id: 'add-column', label: 'Add New Column', type: 'Action', icon: LayoutGrid, action: () => addColumn({ title: 'New Column', color: '#14B8A6' }) },
    ];

    // Filter actions
    const filteredActions = q
      ? actions.filter((a) => a.label.toLowerCase().includes(q))
      : actions;

    // 2. Tasks list (cards)
    const cards = Object.values(board.cards || {});
    const filteredCards = q
      ? cards
          .filter((c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))
          .map((c) => ({
            id: `card-${c.id}`,
            label: c.title,
            type: 'Task',
            icon: FileText,
            action: () => {
              setActiveCardId(c.id);
            },
          }))
      : [];

    return [...filteredActions, ...filteredCards];
  };

  const results = getResults();

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = results[selectedIndex];
      if (selected) {
        selected.action();
        handleClose();
      }
    }
  };

  // Grouped results map
  const groupedResults = results.reduce((acc, item) => {
    if (!acc[item.type]) acc[item.type] = [];
    acc[item.type].push(item);
    return acc;
  }, {});

  // Flattened mapping to match selectedIndex back to flattened array item
  let flatIdxCounter = 0;

  if (!isOpen) return null;

  return (
    <>
      {/* Search overlay - smaller, centered backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 inset-y-0 top-32 bottom-0 left-0 right-0 mx-auto w-full max-w-md border-y border-[#1A1A1A] bg-black/40 backdrop-blur-md"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      {/* Palette container */}
      <div
        ref={containerRef}
        onKeyDown={handleKeyDown}
        className="fixed inset-x-0 top-32 z-60 mx-auto w-full max-w-lg rounded-xl border border-fs-border-hi bg-[#0D0D0D] shadow-[0_12px_48px_rgba(0,0,0,0.8)] overflow-hidden"
        role="combobox"
        aria-expanded={isOpen}
      >
        {/* Search input field */}
        <div className="flex items-center gap-3 border-b border-[#1A1A1A] px-4 h-12">
          <Search size={16} className="text-zinc-500 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none"
            placeholder="Type a command or search cards..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
          />
          <kbd className="px-2 py-0.5 bg-[#161618] border border-[#2D2D2D] rounded text-[9px] font-bold text-zinc-500 font-mono shadow-[0_1.5px_0_#000] select-none">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-[300px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-zinc-500 gap-2">
              <Search size={24} className="opacity-40" />
              <span className="text-xs">No results for "{query}"</span>
            </div>
          ) : (
            Object.entries(groupedResults).map(([type, groupItems]) => (
              <div key={type} className="space-y-1">
                {/* Section header */}
                <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-fs-text-3 font-semibold">
                  {type}s
                </div>

                {/* Group items */}
                {groupItems.map((item) => {
                  const currentFlatIdx = flatIdxCounter++;
                  const isSelected = currentFlatIdx === selectedIndex;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        item.action();
                        handleClose();
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs transition-all ${
                        isSelected
                          ? 'bg-[#14B8A6]/10 text-white border-l-2 border-[#14B8A6] pl-2.5'
                          : 'text-zinc-400 hover:bg-[#121214] hover:text-white border-l-2 border-transparent'
                      }`}
                    >
                      <Icon size={14} className="shrink-0 opacity-80" aria-hidden="true" />
                      <HighlightText text={item.label} highlight={query} />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

// Temporary Trash icon fallback
function Trash2Placeholder(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
}
