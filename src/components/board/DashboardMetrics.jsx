import { useMemo } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { useHistoryStore } from '../../store/historyStore';

export function DashboardMetrics() {
  const cards = useBoardStore((state) => state.board.cards);
  const columns = useBoardStore((state) => state.board.columns);
  const members = Object.values(useBoardStore((state) => state.board.members || {}));
  
  const records = useHistoryStore((state) => state.records);
  const cursor = useHistoryStore((state) => state.cursor);

  const stats = useMemo(() => {
    const total = Object.keys(cards).length;
    
    // Calculate completed count
    const completed = Object.values(columns).reduce((acc, col) => {
      const title = col.title.toLowerCase();
      const id = col.id.toLowerCase();
      if (title === 'done' || id.includes('done') || title === 'completed') {
        return acc + col.cardIds.length;
      }
      return acc;
    }, 0);

    const historyCount = records.length;
    const positionStr = cursor === -1 ? 'Base State' : `${cursor + 1} / ${historyCount}`;
    const membersCount = members.length;

    return {
      total,
      completed,
      historyCount,
      positionStr,
      membersCount,
    };
  }, [cards, columns, records, cursor, members]);

  return (
    <div className="flex h-10 items-center gap-6 px-6 bg-[#050505] border-b border-[#1A1A1A] text-[11px] font-mono select-none text-[#A1A1AA] shrink-0">
      <div className="flex items-center gap-1.5">
        <span className="text-zinc-500 uppercase tracking-wider">Members:</span>
        <span className="text-white font-bold">{stats.membersCount}</span>
      </div>
      <div className="h-3.5 w-px bg-[#1A1A1A]" />

      <div className="flex items-center gap-1.5">
        <span className="text-zinc-500 uppercase tracking-wider">Tasks:</span>
        <span className="text-white font-bold">{stats.total}</span>
      </div>
      <div className="h-3.5 w-px bg-[#1A1A1A]" />
      
      <div className="flex items-center gap-1.5">
        <span className="text-zinc-500 uppercase tracking-wider">Completed:</span>
        <span className="text-white font-bold">{stats.completed}</span>
      </div>
      <div className="h-3.5 w-px bg-[#1A1A1A]" />
      
      <div className="flex items-center gap-1.5">
        <span className="text-zinc-500 uppercase tracking-wider">History Events:</span>
        <span className="text-white font-bold">{stats.historyCount}</span>
      </div>
      <div className="h-3.5 w-px bg-[#1A1A1A]" />
      
      <div className="flex items-center gap-1.5">
        <span className="text-zinc-500 uppercase tracking-wider">Timeline Position:</span>
        <span className="text-[#14B8A6] font-bold">{stats.positionStr}</span>
      </div>
    </div>
  );
}
