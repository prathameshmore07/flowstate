import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../../store/userStore';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import {
  Plus,
  Trash2,
  ExternalLink,
  Crown,
  Lock,
  Layers,
  Sparkles,
} from 'lucide-react';
import { showToast } from '../../components/ui/Toast';

export function DashboardPage() {
  const currentUser = useUserStore((state) => state.currentUser);
  const boardsList = useUserStore((state) => state.boardsList);
  const createBoard = useUserStore((state) => state.createBoard);
  const deleteBoard = useUserStore((state) => state.deleteBoard);
  const switchBoard = useUserStore((state) => state.switchBoard);

  const navigate = useNavigate();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLimitOpen, setIsLimitOpen] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');
  const [newBoardName, setNewBoardName] = useState('');

  if (!currentUser) return null;

  // Filter boards for active user
  const userBoards = boardsList.filter((b) => b.ownerId === currentUser.id);

  // Helper to count tasks from localStorage data
  const getTaskCountForBoard = (boardId) => {
    try {
      const raw = localStorage.getItem(`flowstate_board_data_${boardId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.cards) {
          return Object.keys(parsed.cards).length;
        }
      }
    } catch {
      // ignore
    }
    return 0;
  };

  const handleOpenCreate = () => {
    // Check limits before opening modal
    const count = userBoards.length;
    if (currentUser.plan === 'FREE' && count >= 1) {
      setLimitMessage('Free accounts are limited to 1 active workspace board. Upgrade to Premium to unlock up to 5 boards.');
      setIsLimitOpen(true);
      return;
    }
    if (currentUser.plan === 'PREMIUM' && count >= 5) {
      setLimitMessage('Premium accounts are limited to 5 active workspace boards. Upgrade to Pro for unlimited boards.');
      setIsLimitOpen(true);
      return;
    }
    setIsCreateOpen(true);
  };

  const handleCreateConfirm = (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;

    try {
      createBoard(newBoardName.trim());
      showToast(`Board "${newBoardName}" created!`, 'success');
      setIsCreateOpen(false);
      setNewBoardName('');
      navigate('/app/board');
    } catch (err) {
      showToast(err.message || 'Failed to create board', 'error');
    }
  };

  const handleOpenBoard = (boardId) => {
    switchBoard(boardId);
    navigate('/app/board');
  };

  const handleDeleteBoard = (boardId, name, e) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete board "${name}"? All tasks and timeline history will be permanently deleted.`)) {
      deleteBoard(boardId);
      showToast(`Board "${name}" deleted`, 'info');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto w-full h-full bg-fs-canvas">
      <div className="p-8 max-w-5xl mx-auto space-y-8 text-fs-text-1 select-none pb-[100px]">
        
        {/* Workspace Overview Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-fs-iris-400/10 via-transparent to-transparent p-6 rounded-xl border border-fs-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-fs-iris-400 uppercase tracking-widest font-bold">Workspace Dashboard</span>
              <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-bold font-mono border ${
                currentUser.plan === 'PRO' ? 'text-purple-400 bg-purple-950/20 border-purple-900/30' :
                currentUser.plan === 'PREMIUM' ? 'text-fs-iris-400 bg-fs-iris-400/10 border-fs-iris-400/20' :
                'text-fs-text-2 bg-fs-elevated border-fs-border-mid'
              }`}>
                <Crown size={10} className="shrink-0" />
                {currentUser.plan} Plan
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-fs-text-1 mt-1">
              Welcome back, {currentUser.name}
            </h1>
            <p className="text-fs-text-2 text-sm">
              Manage your project boards, switch tasks list, and monitor workspace statistics.
            </p>
          </div>
          <Button
            onClick={handleOpenCreate}
            className="bg-fs-iris-400 hover:bg-fs-iris-600 text-white font-semibold text-xs h-9 cursor-pointer"
          >
            <Plus size={14} className="mr-1.5" />
            New Board
          </Button>
        </div>

        {/* Boards List Section */}
        <div className="space-y-4">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-fs-text-3">My Boards</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {userBoards.map((item) => {
              const taskCount = getTaskCountForBoard(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => handleOpenBoard(item.id)}
                  className="bg-fs-surface border border-fs-border hover:border-fs-iris-400/40 transition-all rounded-xl p-5 cursor-pointer h-40 flex flex-col justify-between hover:shadow-lg hover:shadow-fs-iris-400/5 relative group"
                >
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-fs-text-1 group-hover:text-fs-iris-400 transition-colors truncate pr-6">
                      {item.name}
                    </h3>
                    <p className="text-[10px] text-fs-text-3 font-mono">
                      Created {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 text-fs-text-2 text-xs font-mono">
                    <Layers size={13} className="text-fs-iris-400" />
                    <span>{taskCount} task{taskCount !== 1 ? 's' : ''}</span>
                  </div>

                  <div className="border-t border-fs-border pt-3 mt-4 flex items-center justify-between">
                    <span className="text-[9px] font-mono text-fs-text-3 uppercase">Local Database Board</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteBoard(item.id, item.name, e)}
                        className="p-1 text-fs-text-3 hover:text-red-400 hover:bg-fs-elevated rounded transition-colors"
                        title="Delete board"
                      >
                        <Trash2 size={12} />
                      </button>
                      <button
                        type="button"
                        className="p-1 text-fs-text-2 hover:text-fs-iris-400 rounded"
                        title="Open workspace"
                      >
                        <ExternalLink size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Create Board Card Button */}
            <div
              onClick={handleOpenCreate}
              className="border border-dashed border-fs-border hover:border-fs-iris-400/30 bg-fs-canvas hover:bg-fs-surface transition-all rounded-xl p-5 cursor-pointer h-40 flex flex-col justify-center items-center text-fs-text-3 hover:text-fs-text-1 group"
            >
              <div className="h-9 w-9 rounded-full bg-fs-surface border border-fs-border flex items-center justify-center mb-2 group-hover:scale-105 group-hover:border-fs-iris-400/20 transition-transform">
                <Plus size={16} className="text-fs-iris-400" />
              </div>
              <span className="text-xs font-semibold">New Board</span>
              <span className="text-[10px] text-fs-text-3 mt-1 font-mono">
                {currentUser.plan === 'FREE' ? `${userBoards.length} / 1 used` :
                 currentUser.plan === 'PREMIUM' ? `${userBoards.length} / 5 used` :
                 'Unlimited'}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* ── CREATE BOARD MODAL ──────────────────────────────────────────────── */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <Card className="bg-fs-surface border-fs-border w-full max-w-sm">
            <form onSubmit={handleCreateConfirm}>
              <CardHeader>
                <CardTitle className="text-sm font-mono uppercase tracking-wider text-fs-text-1">Create New Board</CardTitle>
                <CardDescription className="text-fs-text-2 text-xs">Enter a name for your workspace board.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="new-board-name" className="text-xs font-mono text-fs-text-2 uppercase">Board Name</label>
                  <Input
                    id="new-board-name"
                    type="text"
                    placeholder="e.g. Personal Project"
                    value={newBoardName}
                    onChange={(e) => setNewBoardName(e.target.value)}
                    required
                    autoFocus
                    className="bg-fs-canvas border-fs-border text-fs-text-1 focus-visible:ring-1 focus-visible:ring-fs-iris-400"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  className="bg-transparent border-fs-border hover:bg-fs-elevated text-fs-text-2"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setNewBoardName('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-fs-iris-400 hover:bg-fs-iris-600 text-white font-semibold"
                >
                  Create
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}

      {/* ── LIMIT WARNING MODAL ─────────────────────────────────────────────── */}
      {isLimitOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <Card className="bg-fs-surface border-fs-border w-full max-w-md p-2">
            <CardHeader className="text-center">
              <div className="h-10 w-10 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mx-auto mb-3">
                <Lock size={18} className="text-yellow-400" />
              </div>
              <CardTitle className="text-sm font-mono uppercase tracking-wider text-fs-text-1">Upgrade Workspace Plan</CardTitle>
              <CardDescription className="text-fs-text-2 text-xs mt-2 leading-relaxed">
                {limitMessage}
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex flex-col sm:flex-row gap-2.5 pt-3">
              <Button
                type="button"
                variant="outline"
                className="w-full bg-transparent border-fs-border hover:bg-fs-elevated text-fs-text-2 font-semibold"
                onClick={() => setIsLimitOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="w-full bg-fs-iris-400 hover:bg-fs-iris-600 text-white font-semibold flex items-center justify-center gap-1.5"
                onClick={() => {
                  setIsLimitOpen(false);
                  navigate('/app/billing');
                }}
              >
                <Sparkles size={13} />
                Upgrade Now
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

    </div>
  );
}
