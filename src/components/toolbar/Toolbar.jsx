import { useCallback, useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Undo2,
  Redo2,
  Settings,
  LayoutDashboard,
  SlidersHorizontal,
  Eye,
  Clock,
  HelpCircle,
  MoreVertical,
  Zap,
  Trash2,
  Download,
  Upload,
  AlertTriangle,
  Lock,
  LogOut,
  User,
  Database,
  DatabaseBackup,
  ChevronDown,
  Sun,
  Moon,
  Plus,
  Users
} from 'lucide-react';
import { BoardNameInput } from './BoardNameInput';
import { useHistoryStore } from '../../store/historyStore';
import { useUIStore } from '../../store/uiStore';
import { useBoardStore } from '../../store/boardStore';
import { useBoardActions } from '../../hooks/useBoardActions';
import { historyEngine } from '../../engine/historyEngine';
import { ConfirmModal } from '../modals/ConfirmModal';
import { FilterBar } from '../board/FilterBar';
import { persist } from '../../engine/persistenceManager';
import { useUserStore } from '../../store/userStore';
import { showToast } from '../ui/Toast';
import logoImage from '../../assets/logo.png';

function getTooltipLabel(rawLabel) {
  if (!rawLabel) return '';
  let label = rawLabel;
  
  const moveMatch = label.match(/^Move '(.+)' →/);
  if (moveMatch) {
    return `Move Card "${moveMatch[1]}"`;
  }
  
  const reorderMatch = label.match(/^Reorder '(.+)' in/);
  if (reorderMatch) {
    return `Move Card "${reorderMatch[1]}"`;
  }
  
  const deleteMatch = label.match(/^Delete '(.+)'/);
  if (deleteMatch) {
    return `Delete Card "${deleteMatch[1]}"`;
  }
  
  const renameCardMatch = label.match(/^Rename '(.+)'/);
  if (renameCardMatch) {
    return `Edit Card "${renameCardMatch[1]}"`;
  }
  
  const editCardMatch = label.match(/^Edit '(.+)'/);
  if (editCardMatch) {
    return `Edit Card "${editCardMatch[1]}"`;
  }

  const duplicateMatch = label.match(/^Duplicate card '(.+)'/);
  if (duplicateMatch) {
    return `Duplicate Card "${duplicateMatch[1]}"`;
  }
  
  if (label.includes('Archive Completed') || label.includes('Archive Done')) {
    return 'Archive Done Tasks';
  }
  
  if (label.includes('Clear Board')) {
    return 'Clear Board';
  }
  
  return label;
}

export function Toolbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const board = useBoardStore((state) => state.board);
  const { clearBoard, archiveDoneCards, addCard } = useBoardActions();

  const { currentUser, boardsList, activeBoardId, switchBoard, logout } = useUserStore();
  const userBoards = boardsList.filter(b => b.ownerId === currentUser?.id);
  const isFree = currentUser?.plan === 'FREE';
  const isPremium = currentUser?.plan === 'PREMIUM';
  const isPro = currentUser?.plan === 'PRO';

  const commandPaletteOpen = useUIStore((state) => state.commandPaletteOpen);
  const setCommandPaletteOpen = useUIStore((state) => state.setCommandPaletteOpen);
  const filterBarOpen = useUIStore((state) => state.filterBarOpen);
  const setFilterBarOpen = useUIStore((state) => state.setFilterBarOpen);
  const teamManagementOpen = useUIStore((state) => state.teamManagementOpen);
  const setTeamManagementOpen = useUIStore((state) => state.setTeamManagementOpen);
  const timelineVisible = useUIStore((state) => state.timelineVisible);
  const setTimelineVisible = useUIStore((state) => state.setTimelineVisible);
  const historySidebarOpen = useUIStore((state) => state.historySidebarOpen);
  const setHistorySidebarOpen = useUIStore((state) => state.setHistorySidebarOpen);
  const shortcutHelpOpen = useUIStore((state) => state.shortcutHelpOpen);
  const setShortcutHelpOpen = useUIStore((state) => state.setShortcutHelpOpen);

  const [menuOpen, setMenuOpen] = useState(false);
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);
  
  const menuRef = useRef(null);
  const filterRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  useEffect(() => {
    if (!filterBarOpen) return;
    function handleClickOutside(event) {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setFilterBarOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [filterBarOpen, setFilterBarOpen]);

  const handleExportBoardPdf = () => {
    window.print();
  };

  const handleExportBoardPdfGated = () => {
    if (isFree) {
      showToast('Exporting Board to PDF is only available on Premium and Pro plans.', 'warning');
      return;
    }
    handleExportBoardPdf();
  };


  const handleResetWorkspace = () => {
    if (confirm("Reset Workspace? This will permanently clear all task boards, custom settings, and histories from LocalStorage. This action cannot be undone.")) {
      localStorage.clear();
      historyEngine.reset();
      useHistoryStore.getState().reset();
      window.location.href = '/';
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-fs-border bg-fs-canvas px-6 select-none z-50">
      {/* Left: Logo + Branding + Workspace Switcher */}
      <div className="flex min-w-[220px] items-center gap-3 shrink-0">
        <Link to="/" className="flex items-center gap-2 shrink-0 group cursor-pointer">
          <img src={logoImage} alt="FlowState Logo" className="h-10 w-10 transition-transform group-hover:scale-105" />
          <div className="flex flex-col min-w-0">
            <span className="text-[18px] font-bold tracking-tight text-fs-text-1 group-hover:text-fs-iris-400 transition-colors leading-tight">FlowState</span>
            <span className="text-[10px] text-fs-text-2 font-medium tracking-wide">Time-Travel Workspace</span>
          </div>
        </Link>
        
        {currentUser && userBoards.length > 0 && (
          <>
            <div className="h-5 w-px bg-fs-border mx-1" aria-hidden="true" />
            <div className="relative flex items-center">
              <select
                value={activeBoardId}
                onChange={(e) => switchBoard(e.target.value)}
                className="appearance-none h-8 max-w-[160px] rounded-md border border-transparent hover:border-fs-border-mid hover:bg-fs-surface bg-transparent px-3 pr-8 text-[12px] font-medium text-fs-text-1 focus:border-fs-iris-400 focus:outline-none cursor-pointer transition-colors"
                style={{ WebkitAppearance: 'none' }}
              >
                {userBoards.map((b) => (
                  <option key={b.id} value={b.id} className="bg-fs-surface text-fs-text-1 py-1">
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={12} className="absolute right-2.5 text-zinc-500 pointer-events-none" />
            </div>
          </>
        )}
      </div>

      {/* Center: Search Trigger Button */}
      <div className="flex-1 flex justify-start items-center ml-2">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="flex h-8 w-full max-w-[320px] items-center justify-between rounded-md border border-fs-border-mid bg-fs-surface px-3 text-left text-fs-text-2 hover:border-fs-border-hi hover:bg-fs-surface-hover transition-all cursor-pointer group shadow-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Search size={13} className="text-zinc-500 group-hover:text-zinc-300 transition-colors shrink-0" />
            <span className="text-[12px] font-medium text-zinc-500 group-hover:text-zinc-300 transition-colors truncate">Search tasks or actions...</span>
          </div>
          <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded border border-fs-border-mid bg-fs-surface px-1.5 font-mono text-[10px] font-medium text-fs-text-2 group-hover:text-fs-text-1">
            <span>⌘</span>K
          </kbd>
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 flex-1 justify-end">
        {/* Team Button */}
        <button
          type="button"
          onClick={() => setTeamManagementOpen(!teamManagementOpen)}
          className={`flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium transition-all cursor-pointer mr-1 ${
            teamManagementOpen
              ? 'bg-fs-iris-400/10 text-fs-text-iris border border-fs-iris-400/20'
              : 'border border-fs-border-mid bg-fs-surface text-fs-text-2 hover:border-fs-border-hi hover:bg-fs-surface-hover hover:text-fs-text-1'
          }`}
          title="Team Management"
        >
          <Users size={14} />
          <span className="hidden sm:inline">Team ({board?.memberOrder?.length || 1})</span>
        </button>



        {/* Filter */}
        <div ref={filterRef} className="relative">
          <ToolbarButton
            label="Filters"
            icon={<SlidersHorizontal size={14} />}
            active={filterBarOpen}
            onClick={() => setFilterBarOpen(!filterBarOpen)}
          />
          <FilterBar />
        </div>

        {/* History Toggle */}
        <ToolbarButton
          label="History"
          icon={<Clock size={14} />}
          active={historySidebarOpen}
          onClick={() => setHistorySidebarOpen(!historySidebarOpen)}
        />

        <div className="w-px h-5 bg-fs-border mx-1" />

        {/* Profile Avatar Dropdown Menu */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className={`flex h-8 items-center gap-1.5 rounded-md px-1.5 transition-all border border-transparent hover:bg-fs-surface-hover cursor-pointer ${
              menuOpen ? 'bg-fs-surface-hover' : ''
            }`}
            aria-label="Profile Menu"
          >
            <img
              src={currentUser?.avatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=guest'}
              alt="Avatar"
              className="h-6 w-6 rounded-full object-cover bg-fs-elevated"
            />
            <ChevronDown size={12} className="text-zinc-500" />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 mt-1.5 z-[100] min-w-[240px] rounded-xl border border-fs-border-hi bg-fs-surface shadow-2xl p-1.5 overflow-hidden flex flex-col text-left font-sans"
              role="menu"
            >
              {/* User Info Header */}
              <div className="p-2 mb-1 flex items-center gap-3">
                <img
                  src={currentUser?.avatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=guest'}
                  alt=""
                  className="h-9 w-9 rounded-full bg-[#1A1A1A]"
                />
                <div className="min-w-0 text-left flex-1">
                  <div className="text-[13px] font-semibold text-fs-text-1 truncate leading-none mb-1">{currentUser?.name}</div>
                  <div className="text-[10px] text-fs-text-2 font-medium tracking-wide uppercase">
                    {currentUser?.plan} PLAN
                  </div>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="p-1">
                <Link
                  to="/app/profile"
                  className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
                    location.pathname === '/app/profile' ? 'text-white bg-[#1A1A1A]' : 'text-zinc-400 hover:bg-[#1A1A1A] hover:text-white'
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  <User size={15} className={location.pathname === '/app/profile' ? 'text-white' : 'text-zinc-400'} />
                  <span>Profile</span>
                </Link>
                <Link
                  to="/app/dashboard"
                  className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
                    location.pathname === '/app/dashboard' ? 'text-white bg-[#1A1A1A]' : 'text-zinc-400 hover:bg-[#1A1A1A] hover:text-white'
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  <LayoutDashboard size={15} className={location.pathname === '/app/dashboard' ? 'text-white' : 'text-zinc-400'} />
                  <span>Boards</span>
                </Link>
                <Link
                  to="/app/billing"
                  className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
                    location.pathname === '/app/billing' ? 'text-white bg-[#1A1A1A]' : 'text-zinc-400 hover:bg-[#1A1A1A] hover:text-white'
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  <Settings size={15} className={location.pathname === '/app/billing' ? 'text-white' : 'text-zinc-400'} />
                  <span>Billing</span>
                </Link>
                <Link
                  to="/app/settings"
                  className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
                    location.pathname === '/app/settings' ? 'text-white bg-[#1A1A1A]' : 'text-zinc-400 hover:bg-[#1A1A1A] hover:text-white'
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  <Settings size={15} className={location.pathname === '/app/settings' ? 'text-white' : 'text-zinc-400'} />
                  <span>Settings</span>
                </Link>
              </div>

              <div className="h-px bg-fs-border mx-2 my-0.5" />

              {/* Actions Section */}
              <div className="p-1">
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-400 hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer group"
                  onClick={() => {
                    setMenuOpen(false);
                    archiveDoneCards();
                  }}
                >
                  <Zap size={15} className="text-zinc-400 group-hover:text-white" />
                  <span>Archive Completed</span>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-400 hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer group"
                  onClick={() => {
                    setMenuOpen(false);
                    setTimelineVisible(!timelineVisible);
                  }}
                >
                  <Eye size={15} className="text-zinc-400 group-hover:text-white" />
                  <span>{timelineVisible ? 'Hide History Strip' : 'Show History Strip'}</span>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-400 hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer group"
                  onClick={() => {
                    setMenuOpen(false);
                    setShortcutHelpOpen(true);
                  }}
                >
                  <HelpCircle size={15} className="text-zinc-400 group-hover:text-white" />
                  <span>Keyboard Shortcuts</span>
                </button>
              </div>

              <div className="h-px bg-fs-border mx-2 my-0.5" />
              
              <div className="p-1">
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-400 hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer group"
                  onClick={() => {
                    setMenuOpen(false);
                    handleExportBoardPdfGated();
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <Download size={15} className="text-zinc-400 group-hover:text-white" />
                    <span>Export Board PDF</span>
                  </div>
                  {isFree && <Lock size={12} className="text-[#14B8A6]" />}
                </button>

              </div>

              <div className="h-px bg-fs-border mx-2 my-0.5" />

              <div className="p-1">
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-400 hover:bg-red-500/10 hover:text-red-400 transition-colors cursor-pointer group"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsConfirmClearOpen(true);
                  }}
                >
                  <Trash2 size={15} className="text-zinc-400 group-hover:text-red-400" />
                  <span>Clear Board</span>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-400 hover:bg-red-500/10 hover:text-red-400 transition-colors cursor-pointer group"
                  onClick={() => {
                    setMenuOpen(false);
                    handleResetWorkspace();
                  }}
                >
                  <AlertTriangle size={15} className="text-zinc-400 group-hover:text-red-400" />
                  <span>Reset Local DB</span>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-400 hover:bg-red-500/10 hover:text-red-400 transition-colors cursor-pointer group"
                  onClick={() => {
                    setMenuOpen(false);
                    sessionStorage.setItem('flowstate_logout', 'true');
                    logout();
                  }}
                >
                  <LogOut size={15} className="text-zinc-400 group-hover:text-red-400" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <ConfirmModal
          isOpen={isConfirmClearOpen}
          title="Clear Board"
          message="Are you sure you want to clear the entire board? All tasks will be deleted. This action is recorded in history."
          confirmLabel="Clear Board"
          verificationText={board.name}
          onConfirm={() => {
            clearBoard();
            setIsConfirmClearOpen(false);
          }}
          onCancel={() => setIsConfirmClearOpen(false)}
        />
      </div>
    </header>
  );
}

function ToolbarButton({ label, icon, active = false, disabled = false, onClick }) {
  const handleClick = (e) => {
    if (disabled) {
      e.preventDefault();
      return;
    }
    if (onClick) onClick(e);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={`flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium transition-all cursor-pointer ${
        disabled
          ? 'text-zinc-650 opacity-35 cursor-not-allowed'
          : active
            ? 'bg-fs-iris-400/10 text-fs-text-iris border border-fs-iris-400/20'
            : 'border border-fs-border-mid bg-fs-surface text-fs-text-2 hover:border-fs-border-hi hover:bg-fs-surface-hover hover:text-fs-text-1'
      }`}
      aria-label={label}
      title={label}
      aria-pressed={active}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function ToolbarIconButton({ label, icon, active = false, disabled = false, onClick }) {
  const handleClick = (e) => {
    if (disabled) {
      e.preventDefault();
      return;
    }
    if (onClick) onClick(e);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
        disabled
          ? 'text-zinc-650 opacity-35 cursor-not-allowed'
          : active
            ? 'bg-fs-iris-400/10 text-fs-text-iris border border-fs-iris-400/20'
            : 'text-fs-text-2 hover:bg-fs-surface-hover hover:text-fs-text-1'
      }`}
      aria-label={label}
      title={label}
      aria-pressed={active}
    >
      {icon}
    </button>
  );
}

