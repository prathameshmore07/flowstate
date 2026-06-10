import { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../../store/userStore';
import { useUIStore } from '../../store/uiStore';
import { showToast } from '../../components/ui/Toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Separator } from '../../components/ui/separator';
import {
  CreditCard,
  Check,
  Zap,
  HardDrive,
  History,
  Layers,
  Sparkles,
  Lock,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export function BillingPage() {
  const { currentUser, boardsList } = useUserStore();
  const { setUpgradeModalOpen, setUpgradeTargetTier, setAuthRequiredModalOpen } = useUIStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      showToast('Please sign in first.', 'warning');
      navigate('/auth/signin', { replace: true });
    }
  }, [currentUser, navigate]);

  const userBoards = useMemo(() => {
    if (!currentUser) return [];
    return boardsList.filter((b) => b.ownerId === currentUser.id);
  }, [boardsList, currentUser]);

  const stats = useMemo(() => {
    const boardsCount = userBoards.length;
    
    // Calculate storage footprint of this user's board data keys in local storage
    let totalBytes = 0;
    let totalHistoryNodes = 0;

    userBoards.forEach((b) => {
      const boardKey = `flowstate_board_data_${b.id}`;
      const historyKey = `flowstate_history_data_${b.id}`;
      const boardData = localStorage.getItem(boardKey) || '';
      const historyData = localStorage.getItem(historyKey) || '';
      
      totalBytes += boardData.length;
      totalBytes += historyData.length;

      if (historyData) {
        try {
          const parsed = JSON.parse(historyData);
          if (parsed && parsed.nodes) {
            totalHistoryNodes += Object.keys(parsed.nodes).length;
          }
        } catch (e) {
          // ignore
        }
      }
    });

    const storageKB = (totalBytes / 1024).toFixed(2);

    // Get board limit based on plan
    let boardsLimit = 1;
    if (currentUser?.plan === 'PREMIUM') boardsLimit = 5;
    else if (currentUser?.plan === 'PRO') boardsLimit = Infinity;

    return {
      boardsCount,
      boardsLimit,
      storageKB,
      totalHistoryNodes,
    };
  }, [userBoards, currentUser]);

  const handleUpgrade = (tier) => {
    if (!currentUser) {
      setAuthRequiredModalOpen(true);
      return;
    }
    if (currentUser?.plan === tier) return;
    
    const PLAN_RANK = { FREE: 1, PREMIUM: 2, PRO: 3 };
    const currentRank = PLAN_RANK[currentUser?.plan] || 1;
    const targetRank = PLAN_RANK[tier];

    if (targetRank <= currentRank) {
      showToast('Downgrades are not supported.', 'error');
      return;
    }

    setUpgradeTargetTier(tier);
    setUpgradeModalOpen(true);
  };

  if (!currentUser) {
    return null;
  }

  const boardLimitText = stats.boardsLimit === Infinity ? 'Unlimited' : stats.boardsLimit;
  const boardUsagePct = stats.boardsLimit === Infinity 
    ? 0 
    : Math.min(100, (stats.boardsCount / stats.boardsLimit) * 100);

  const pricingPlans = [
    {
      id: 'FREE',
      name: 'Free',
      price: '₹0',
      period: 'forever',
      description: 'Perfect for single project tracking and personal use.',
      features: [
        '1 Workspace Board',
        'Standard Kanban view',
        'Dynamic Undo/Redo (Ctrl+Z / Ctrl+Y)',
        'Local browser storage persistence',
      ],
      locked: [
        'Locked themes (Classic Light only)',
        'Locked advanced history settings',
        'Locked priority filters',
        'Locked JSON Export / Import',
      ],
    },
    {
      id: 'PREMIUM',
      name: 'Premium',
      price: '₹99',
      period: 'month',
      description: 'For power users needing multiple boards and custom styling.',
      features: [
        'Up to 5 Workspace Boards',
        'Priority filter selectors unlocked',
        'Classic Light & Dark themes unlocked',
        'JSON Export / Import (Individual boards)',
        'Treats bulk actions as single undo',
      ],
      locked: [
        'Full workspace backups locked',
        'Advanced automated branch recovery',
      ],
      recommended: true,
    },
    {
      id: 'PRO',
      name: 'Pro',
      price: '₹299',
      period: 'month',
      description: 'For professionals requiring unlimited scale and backup robustness.',
      features: [
        'Unlimited Workspace Boards',
        'Everything in Premium',
        'Full Workspace backups (export/import all)',
        'Advanced automated recovery & history optimization',
        'Priority customer support simulation',
      ],
      locked: [],
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto w-full h-full bg-fs-canvas text-fs-text-1">
      <div className="p-8 max-w-5xl mx-auto space-y-8 select-none pb-[120px]">
        {/* Header / Active Plan Banner */}
        <div className="relative rounded-xl overflow-hidden border border-fs-border bg-fs-surface p-6 sm:p-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-fs-iris-400 opacity-[0.03] rounded-full blur-[80px]" />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold font-sans tracking-tight">Subscription Plan</h1>
                <Badge className="bg-fs-iris-400/10 text-fs-iris-400 border border-fs-iris-400/20 font-mono text-xs px-2.5 py-0.5 rounded">
                  {currentUser.plan} Plan
                </Badge>
              </div>
              <p className="text-sm text-fs-text-2 max-w-lg">
                Manage your billing plan, view usage limits, and unlock premium developer productivity utilities.
              </p>
            </div>
            <div className="flex items-center gap-3 self-start sm:self-center">
              <div className="p-3 rounded-lg bg-fs-elevated border border-fs-border-mid">
                <CreditCard className="h-5 w-5 text-fs-iris-400" />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-fs-text-3 font-bold tracking-wider">
                  Payment Status
                </div>
                <div className="text-sm font-semibold text-fs-text-1">
                  {currentUser.plan === 'FREE' ? 'No Card on File' : 'Active Subscription'}
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-6 border-fs-border" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            <div>
              <div className="text-xs font-mono uppercase text-fs-text-2 tracking-wider mb-1">
                Account Email
              </div>
              <div className="text-sm font-semibold text-fs-text-1">{currentUser.email}</div>
            </div>
            <div>
              <div className="text-xs font-mono uppercase text-fs-text-2 tracking-wider mb-1">
                Current Cost
              </div>
              <div className="text-sm font-semibold text-fs-text-1">
                {currentUser.plan === 'FREE' ? '₹0' : currentUser.plan === 'PREMIUM' ? '₹99/mo' : '₹299/mo'}
              </div>
            </div>
            <div>
              <div className="text-xs font-mono uppercase text-fs-text-2 tracking-wider mb-1">
                Next Renewal
              </div>
              <div className="text-sm font-semibold text-fs-text-1">
                {currentUser.plan === 'FREE' ? 'N/A' : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Usage Metrics */}
        <div>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-fs-iris-400" />
            Usage Metrics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-fs-surface border-fs-border text-fs-text-1">
              <CardHeader className="pb-2">
                <CardDescription className="text-fs-text-2 text-xs font-mono uppercase">
                  Workspace Boards
                </CardDescription>
                <CardTitle className="text-3xl font-bold flex items-baseline gap-2 font-mono mt-1">
                  {stats.boardsCount}
                  <span className="text-sm font-normal text-fs-text-3 font-sans">
                    / {boardLimitText} limit
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="w-full h-1.5 bg-fs-elevated rounded-full overflow-hidden mt-3">
                  <div
                    className="h-full bg-gradient-to-r from-fs-iris-400 to-fs-iris-600 transition-all duration-300"
                    style={{ width: `${boardUsagePct}%` }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-fs-surface border-fs-border text-fs-text-1">
              <CardHeader className="pb-2">
                <CardDescription className="text-fs-text-2 text-xs font-mono uppercase">
                  Local Storage Footprint
                </CardDescription>
                <CardTitle className="text-3xl font-bold flex items-baseline gap-2 font-mono mt-1">
                  {stats.storageKB}
                  <span className="text-sm font-normal text-fs-text-3 font-sans">
                    KB
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-fs-text-2 flex items-center gap-1.5 mt-3 font-mono">
                  <HardDrive className="h-3 w-3" />
                  Isolated board entries in localStorage
                </p>
              </CardContent>
            </Card>

            <Card className="bg-fs-surface border-fs-border text-fs-text-1">
              <CardHeader className="pb-2">
                <CardDescription className="text-fs-text-2 text-xs font-mono uppercase">
                  Total History Stack Depth
                </CardDescription>
                <CardTitle className="text-3xl font-bold flex items-baseline gap-2 font-mono mt-1">
                  {stats.totalHistoryNodes}
                  <span className="text-sm font-normal text-fs-text-3 font-sans">
                    states
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-fs-text-2 flex items-center gap-1.5 mt-3 font-mono">
                  <History className="h-3 w-3" />
                  Stored undo/redo command states
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Pricing/Tier Cards */}
        <div>
          <div className="mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-fs-iris-400" />
              Choose Your Tier
            </h2>
            {currentUser.plan === 'PRO' && (
              <p className="text-sm text-fs-text-2 mt-1">You are currently on the highest available plan.</p>
            )}
            {currentUser.plan === 'PREMIUM' && (
              <p className="text-sm text-fs-text-2 mt-1">Upgrade Available: Pro</p>
            )}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {pricingPlans.map((plan) => {
              const isActive = currentUser.plan === plan.id;
              
              return (
                <div
                  key={plan.id}
                  className={`relative rounded-xl border flex flex-col justify-between overflow-hidden bg-fs-surface transition-all duration-200 ${
                    isActive
                      ? 'border-fs-iris-400 shadow-[0_0_15px_rgba(20,184,166,0.15)]'
                      : 'border-fs-border hover:border-fs-border-mid'
                  }`}
                >
                  {plan.recommended && (
                    <div className="absolute top-0 right-0 bg-gradient-to-l from-fs-iris-400 to-fs-iris-600 text-white font-mono font-bold text-[9px] uppercase tracking-widest px-3 py-1 rounded-bl-lg">
                      Recommended
                    </div>
                  )}

                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-lg font-bold">{plan.name}</h3>
                      <p className="text-xs text-fs-text-2 mt-1.5 h-10 leading-normal">
                        {plan.description}
                      </p>
                    </div>

                    <div className="flex items-baseline gap-1 py-2 font-mono">
                      <span className="text-3xl font-bold">{plan.price}</span>
                      <span className="text-xs text-fs-text-3">/{plan.period}</span>
                    </div>

                    <Separator className="border-fs-border" />

                    <ul className="space-y-2 text-xs">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-fs-text-1">
                          <Check className="h-4 w-4 text-fs-iris-400 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}

                      {plan.locked.map((lock, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-fs-text-2">
                          <Lock className="h-3.5 w-3.5 text-fs-text-3 shrink-0 mt-0.5" />
                          <span className="italic">{lock}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-6 pt-0 mt-auto">
                    {(() => {
                      const PLAN_RANK = { FREE: 1, PREMIUM: 2, PRO: 3 };
                      const currentRank = PLAN_RANK[currentUser?.plan] || 1;
                      const targetRank = PLAN_RANK[plan.id];
                      const isDowngrade = targetRank < currentRank;
                      const isCurrent = targetRank === currentRank;
                      
                      if (isDowngrade) {
                        return (
                          <Button
                            disabled
                            className="w-full font-semibold rounded-lg h-9 transition-colors flex items-center justify-center gap-1.5 bg-fs-elevated text-fs-text-3 border border-fs-border-mid cursor-not-allowed opacity-50"
                          >
                            Lower Tier
                          </Button>
                        );
                      }
                      
                      return (
                        <Button
                          onClick={() => handleUpgrade(plan.id)}
                          disabled={isCurrent}
                          className={`w-full font-semibold rounded-lg h-9 transition-colors flex items-center justify-center gap-1.5 ${
                            isCurrent
                              ? 'bg-fs-elevated text-fs-text-3 cursor-not-allowed border border-fs-border-mid'
                              : 'bg-fs-iris-400 text-white hover:bg-fs-iris-600'
                          }`}
                        >
                          {isCurrent ? 'Current Plan ✓' : `Upgrade to ${plan.name}`}
                          {!isCurrent && <ArrowRight className="h-3.5 w-3.5" />}
                        </Button>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
