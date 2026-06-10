import { LayoutGrid, Users, Columns, AlertCircle } from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import { useUserStore } from '../../store/userStore';

export function OrganizeBar() {
  const organizeBy = useUIStore((state) => state.organizeBy);
  const setOrganizeBy = useUIStore((state) => state.setOrganizeBy);
  const setLockedFeatureModalOpen = useUIStore((state) => state.setLockedFeatureModalOpen);
  const { currentUser } = useUserStore();

  const handleOrganizeClick = (optId) => {
    if (currentUser?.plan === 'FREE' && (optId === 'assignee' || optId === 'severity')) {
      setLockedFeatureModalOpen(true);
      return;
    }
    setOrganizeBy(optId);
  };

  const options = [
    { id: 'project', label: 'Project', icon: LayoutGrid },
    { id: 'assignee', label: 'Assignee', icon: Users },
    { id: 'status', label: 'Status', icon: Columns },
    { id: 'severity', label: 'Severity', icon: AlertCircle },
  ];

  return (
    <div className="flex items-center gap-4 px-6 py-2 border-b border-fs-border bg-fs-canvas shrink-0 h-[48px]">
      <span className="text-[11px] font-mono font-semibold text-fs-text-3 uppercase tracking-wider select-none">
        Organize Board By
      </span>
      <div className="flex items-center gap-2 p-1 rounded-lg bg-fs-surface border border-fs-border shadow-sm">
        {options.map((opt) => {
          const isActive = organizeBy === opt.id;
          const Icon = opt.icon;
          return (
            <button
              key={opt.id}
              onClick={() => handleOrganizeClick(opt.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-medium transition-all duration-200 cursor-pointer select-none ${
                isActive
                  ? 'bg-fs-iris-400 text-white shadow-sm ring-1 ring-fs-iris-400/50'
                  : 'text-fs-text-2 hover:text-fs-text-1 hover:bg-fs-elevated'
              }`}
            >
              <Icon size={12} className={isActive ? 'text-white' : 'text-fs-text-3'} />
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
