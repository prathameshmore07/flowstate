import { useCallback, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useHistoryStore } from '../../store/historyStore';
import { useUIStore } from '../../store/uiStore';
import { historyEngine } from '../../engine/historyEngine';

export function TimelineToolbar() {
  const cursor = useHistoryStore((state) => state.cursor);
  const records = useHistoryStore((state) => state.records);
  const recordsLength = records.length;

  const timelineVisible = useUIStore((state) => state.timelineVisible);

  const canUndo = cursor >= 0;
  const canRedo = cursor < recordsLength - 1;

  const activeActionText = cursor >= 0
    ? records[cursor]?.label
    : "Base Board (Initial State)";
  const actionIndexLabel = cursor >= 0 ? `${cursor + 1} OF ${recordsLength} ACTIONS` : `0 ACTIONS`;

  return (
    <div
      className="bg-fs-canvas border-b border-fs-border select-none text-fs-text-1 z-20 shrink-0 transition-all duration-300 ease-in-out overflow-hidden flex flex-col justify-center"
      style={{
        height: timelineVisible ? '44px' : '0px',
        opacity: timelineVisible ? 1 : 0,
      }}
    >
      <div className="flex items-center justify-between px-6 h-full font-sans gap-4">
        
        {/* Left: Undo/Redo Step buttons */}
        <div className="flex items-center rounded-md border border-fs-border-mid bg-fs-surface overflow-hidden shrink-0 h-7 shadow-sm">
          <button
            type="button"
            disabled={!canUndo}
            onClick={() => historyEngine.undo()}
            className={`flex items-center gap-1.5 px-3.5 h-full text-[11px] font-semibold transition-colors cursor-pointer border-r border-fs-border-mid ${
              !canUndo ? 'text-zinc-600 cursor-not-allowed bg-transparent' : 'text-fs-text-2 hover:text-fs-text-1 hover:bg-fs-surface-hover'
            }`}
            title="Undo"
          >
            <ChevronLeft size={13} />
            <span>Undo</span>
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={() => historyEngine.redo()}
            className={`flex items-center gap-1.5 px-3.5 h-full text-[11px] font-semibold transition-colors cursor-pointer ${
              !canRedo ? 'text-zinc-600 cursor-not-allowed bg-transparent' : 'text-fs-text-2 hover:text-fs-text-1 hover:bg-fs-surface-hover'
            }`}
            title="Redo"
          >
            <span>Redo</span>
            <ChevronRight size={13} />
          </button>
        </div>

        {recordsLength > 0 ? (
          <>
            {/* Center: Current State Status */}
            <div className="flex items-center truncate flex-1 justify-center">
              <span className="text-[13px] font-medium text-fs-text-1 truncate">
                {activeActionText}
              </span>
            </div>

            {/* Right: Actions Info & Slider */}
            <div className="flex items-center gap-4 shrink-0">
              <span className="text-[10px] font-bold text-fs-text-2 uppercase tracking-widest select-none whitespace-nowrap">
                {actionIndexLabel}
              </span>
              <div className="flex items-center w-[120px]">
                <input
                  type="range"
                  min="-1"
                  max={recordsLength - 1}
                  value={cursor}
                  onChange={(e) => historyEngine.seekTo(parseInt(e.target.value, 10))}
                  className="w-full h-1 bg-fs-border-hi rounded-lg appearance-none cursor-pointer accent-[#14B8A6]"
                  title="Timeline scrub"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center truncate flex-1 justify-end">
            <span className="text-[12px] font-medium text-fs-text-2 truncate mr-2">
              No actions recorded
            </span>
          </div>
        )}

      </div>
    </div>
  );
}
