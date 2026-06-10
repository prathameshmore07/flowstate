import { memo } from 'react';
import {
  PlusCircle,
  Trash2,
  Edit2,
  Move,
  LayoutTemplate,
  XSquare,
  Type,
  Columns,
  Clock3,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  'plus-circle': PlusCircle,
  'trash-2': Trash2,
  'edit-2': Edit2,
  move: Move,
  'layout-template': LayoutTemplate,
  'x-square': XSquare,
  type: Type,
  columns: Columns,
  zap: Zap,
};

export const HistoryNode = memo(function HistoryNode({ record, status, onClick }) {
  const Icon = ICON_MAP[record.icon] ?? Clock3;

  const isCurrent = status === 'current';
  const isFuture = status === 'future';

  return (
    <button
      type="button"
      className={`flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors ${
        isCurrent
          ? 'border-l-2 border-l-fs-violet-400 bg-[rgba(124,92,252,0.06)]'
          : isFuture
            ? 'opacity-40 hover:opacity-60'
            : 'hover:bg-fs-surface'
      }`}
      onClick={onClick}
      aria-label={`${status === 'current' ? 'Current: ' : ''}${record.label}`}
      aria-current={isCurrent ? 'true' : undefined}
    >
      {/* Icon */}
      <div
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          isCurrent
            ? 'border-fs-violet-400 bg-fs-violet-400 text-white'
            : isFuture
              ? 'border-dashed border-fs-border-hi bg-transparent text-fs-text-3'
              : 'border-fs-border bg-fs-surface text-fs-text-2'
        }`}
        aria-hidden="true"
      >
        <Icon size={11} />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-body ${
            isCurrent
              ? 'font-medium text-fs-text-1'
              : isFuture
                ? 'text-fs-text-3'
                : 'text-fs-text-1'
          }`}
        >
          {record.label} {record.isMacro && <span className="text-xs font-semibold text-primary ml-1">(Macro)</span>}
        </p>
        <p className="font-mono text-mono text-fs-text-3">{formatTime(record.timestamp)}</p>
      </div>
    </button>
  );
});

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}
