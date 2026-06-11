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
  Check,
  Sparkles,
  Lock,
  ArrowRight,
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
    let boardsLimit = 1;
    if (currentUser?.plan === 'PREMIUM') boardsLimit = 5;
    else if (currentUser?.plan === 'PRO') boardsLimit = Infinity;
    
    let teamLimit = '1 Member';
    if (currentUser?.plan === 'PREMIUM') teamLimit = '5 Members';
    else if (currentUser?.plan === 'PRO') teamLimit = 'Unlimited';

    return {
      boardsLimit,
      teamLimit,
    };
  }, [currentUser]);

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

  const boardLimitText = stats.boardsLimit === Infinity ? 'Unlimited' : `${stats.boardsLimit} Boards`;

  const pricingPlans = [
    {
      id: 'FREE',
      name: 'Free',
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
          <div className="relative z-10 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold font-sans tracking-tight">Plan Management</h1>
                <Badge className="bg-fs-iris-400/10 text-fs-iris-400 border border-fs-iris-400/20 font-mono text-xs px-2.5 py-0.5 rounded">
                  {currentUser.plan} Plan
                </Badge>
              </div>
              <p className="text-sm text-fs-text-2 max-w-lg">
                Manage your plan, view limits, and unlock premium utilities.
              </p>
            </div>

            <Separator className="border-fs-border" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <div className="text-xs font-mono uppercase text-fs-text-2 tracking-wider mb-1">
                  Current Plan
                </div>
                <div className="text-sm font-semibold text-fs-text-1">{currentUser.plan}</div>
              </div>
              <div>
                <div className="text-xs font-mono uppercase text-fs-text-2 tracking-wider mb-1">
                  Workspace Limit
                </div>
                <div className="text-sm font-semibold text-fs-text-1">
                  {boardLimitText}
                </div>
              </div>
              <div>
                <div className="text-xs font-mono uppercase text-fs-text-2 tracking-wider mb-1">
                  Team Limit
                </div>
                <div className="text-sm font-semibold text-fs-text-1">
                  {stats.teamLimit}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing/Tier Cards */}
        <div>
          <div className="mb-6 space-y-2">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-fs-iris-400" />
              Available Plans
            </h2>
            {currentUser.plan === 'PRO' && (
              <p className="text-sm text-fs-text-2">You are on the highest available plan.</p>
            )}
            {currentUser.plan === 'PREMIUM' && (
              <p className="text-sm text-fs-text-2">Upgrade Available: Pro</p>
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

                    <Separator className="border-fs-border" />

                    <ul className="space-y-2 text-xs pt-2">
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
