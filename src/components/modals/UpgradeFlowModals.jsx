import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, CreditCard, Smartphone, Building, Sparkles, Lock } from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import { useUserStore } from '../../store/userStore';
import { Button } from '../ui/button';
import { showToast } from '../ui/Toast';

const premiumBenefits = [
  'Team Management',
  'Assignee View',
  'Severity View',
  'Timeline Stack',
  'Export & Import',
  'Advanced Filters',
];

const proBenefits = [
  'Unlimited Members',
  'Unlimited Projects',
  'Workspace Backups',
  'Analytics',
  'Priority Support',
  'Enterprise Timeline',
];

export function UpgradeFlowModals() {
  const {
    upgradeModalOpen,
    checkoutModalOpen,
    successModalOpen,
    lockedFeatureModalOpen,
    authRequiredModalOpen,
    upgradeTargetTier,
    setUpgradeModalOpen,
    setCheckoutModalOpen,
    setSuccessModalOpen,
    setLockedFeatureModalOpen,
    setAuthRequiredModalOpen,
  } = useUIStore();

  const { currentUser, updatePlan } = useUserStore();

  const isProTarget = upgradeTargetTier === 'PRO';
  const targetPlanName = isProTarget ? 'Pro' : 'Premium';
  const price = isProTarget ? '₹999/month' : '₹299/month';
  const benefits = isProTarget ? proBenefits : premiumBenefits;

  // Step 1: Upgrade Modal
  const closeUpgradeModal = () => setUpgradeModalOpen(false);
  const handleContinueToCheckout = () => {
    setUpgradeModalOpen(false);
    setCheckoutModalOpen(true);
  };

  // Step 2: Checkout Modal
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);

  const closeCheckoutModal = () => {
    setCheckoutModalOpen(false);
    setSelectedMethod('card');
    setIsProcessing(false);
  };

  const handleCheckout = () => {
    setIsProcessing(true);
    // Mock processing delay
    setTimeout(() => {
      setIsProcessing(false);
      setCheckoutModalOpen(false);
      setSuccessModalOpen(true);
      // Immediately update plan internally
      try {
        updatePlan(upgradeTargetTier);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }, 1500);
  };

  // Step 3: Success Modal
  const closeSuccessModal = () => {
    setSuccessModalOpen(false);
  };

  const handleGoToWorkspace = () => {
    closeSuccessModal();
    window.location.href = '/app/board';
  };

  const handleManageBilling = () => {
    closeSuccessModal();
    window.location.href = '/app/billing';
  };

  if (!currentUser) return null;

  return (
    <>
      {/* 1. UPGRADE MODAL */}
      <AnimatePresence>
        {upgradeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-fs-surface border border-fs-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-fs-border relative">
                <button
                  onClick={closeUpgradeModal}
                  className="absolute top-4 right-4 text-fs-text-3 hover:text-fs-text-1 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold text-fs-text-1 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-fs-iris-400" />
                  Upgrade FlowState
                </h2>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <div className="text-fs-text-3 font-mono text-xs uppercase mb-1">Current Plan</div>
                    <div className="font-semibold text-fs-text-1">{currentUser.plan || 'FREE'}</div>
                  </div>
                  <div className="text-fs-text-3">→</div>
                  <div className="text-right">
                    <div className="text-fs-text-3 font-mono text-xs uppercase mb-1">Upgrade To</div>
                    <div className="font-semibold text-fs-iris-400">{upgradeTargetTier}</div>
                  </div>
                </div>

                <div className="bg-fs-elevated border border-fs-border rounded-lg p-4 flex justify-between items-center">
                  <div className="text-fs-text-2 text-sm font-semibold">Price</div>
                  <div className="text-lg font-bold font-mono text-fs-text-1">{price}</div>
                </div>

                <div>
                  <div className="text-sm font-semibold text-fs-text-1 mb-3">Benefits unlocked:</div>
                  <ul className="space-y-2">
                    {benefits.map((b, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-fs-text-2">
                        <Check className="w-4 h-4 text-fs-iris-400" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 border-t border-fs-border bg-fs-elevated flex justify-end gap-3">
                <Button variant="ghost" onClick={closeUpgradeModal} className="text-fs-text-2 hover:text-fs-text-1 hover:bg-fs-surface">
                  Cancel
                </Button>
                <Button onClick={handleContinueToCheckout} className="bg-fs-iris-500 hover:bg-fs-iris-600 text-white font-semibold">
                  Continue
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. CHECKOUT MODAL */}
      <AnimatePresence>
        {checkoutModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-fs-surface border border-fs-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-fs-border relative">
                <button
                  onClick={closeCheckoutModal}
                  className="absolute top-4 right-4 text-fs-text-3 hover:text-fs-text-1 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold text-fs-text-1 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-fs-iris-400" />
                  Secure Checkout
                </h2>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex justify-between items-end border-b border-fs-border pb-4">
                  <div>
                    <div className="text-fs-text-3 font-mono text-xs uppercase mb-1">Plan</div>
                    <div className="font-bold text-lg text-fs-text-1">{targetPlanName}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-fs-text-3 font-mono text-xs uppercase mb-1">Amount</div>
                    <div className="font-bold text-lg font-mono text-fs-text-1">{price}</div>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-semibold text-fs-text-1 mb-3">Payment Methods:</div>
                  <div className="space-y-2">
                    {[
                      { id: 'upi', label: 'UPI', icon: Smartphone },
                      { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                      { id: 'netbanking', label: 'Net Banking', icon: Building },
                    ].map((method) => {
                      const Icon = method.icon;
                      const isSelected = selectedMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          onClick={() => setSelectedMethod(method.id)}
                          className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                            isSelected
                              ? 'bg-fs-iris-400/10 border-fs-iris-400 text-fs-text-1'
                              : 'bg-fs-elevated border-fs-border text-fs-text-2 hover:border-fs-border-mid'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-fs-iris-400' : 'border-fs-text-3'}`}>
                            {isSelected && <div className="w-2 h-2 rounded-full bg-fs-iris-400" />}
                          </div>
                          <Icon className={`w-4 h-4 ${isSelected ? 'text-fs-iris-400' : 'text-fs-text-3'}`} />
                          <span className="text-sm font-medium">{method.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-fs-border bg-fs-elevated">
                <Button
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className="w-full bg-fs-iris-500 hover:bg-fs-iris-600 text-white font-semibold h-11 relative"
                >
                  {isProcessing ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    `Pay ${price}`
                  )}
                </Button>
                <div className="text-center mt-3">
                  <button onClick={closeCheckoutModal} className="text-xs text-fs-text-3 hover:text-fs-text-1 transition-colors">
                    Cancel Checkout
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. SUCCESS MODAL */}
      <AnimatePresence>
        {successModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-fs-surface border border-fs-border rounded-xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col text-center"
            >
              <div className="p-8 pb-6 flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12, delay: 0.1 }}
                  className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-6"
                >
                  <Check className="w-8 h-8 text-green-500" />
                </motion.div>
                
                <h2 className="text-2xl font-bold text-fs-text-1 mb-2">Welcome to {targetPlanName}</h2>
                <p className="text-sm text-fs-text-2 mb-6">
                  Your workspace has been upgraded successfully.
                </p>

                <div className="w-full text-left bg-fs-elevated border border-fs-border rounded-lg p-4 mb-2">
                  <div className="text-xs font-semibold text-fs-text-3 uppercase tracking-wider mb-3">Unlocked Features</div>
                  <ul className="space-y-2">
                    {(isProTarget ? ['Unlimited Projects', 'Workspace Backups', 'Enterprise Timeline'] : ['Assignee View', 'Team Management', 'Timeline Features', 'Export System']).map((b, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-fs-text-1">
                        <Check className="w-4 h-4 text-fs-iris-400" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 border-t border-fs-border bg-fs-elevated flex flex-col gap-3">
                <Button onClick={handleGoToWorkspace} className="w-full bg-fs-iris-500 hover:bg-fs-iris-600 text-white font-semibold">
                  Go To Workspace
                </Button>
                <Button onClick={handleManageBilling} variant="ghost" className="w-full text-fs-text-2 hover:text-fs-text-1 hover:bg-fs-surface">
                  Manage Billing
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* 4. LOCKED FEATURE MODAL */}
      <AnimatePresence>
        {lockedFeatureModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-fs-surface border border-fs-border rounded-xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-fs-border relative">
                <button
                  onClick={() => setLockedFeatureModalOpen(false)}
                  className="absolute top-4 right-4 text-fs-text-3 hover:text-fs-text-1 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold text-fs-text-1 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-fs-iris-400" />
                  Premium Feature
                </h2>
              </div>

              <div className="p-6 text-center text-sm text-fs-text-2">
                Unlock with Premium.
              </div>

              <div className="p-4 border-t border-fs-border bg-fs-elevated flex justify-end gap-3">
                <Button variant="ghost" onClick={() => {
                  setLockedFeatureModalOpen(false);
                  window.location.href = '/app/billing';
                }} className="text-fs-text-2 hover:text-fs-text-1 hover:bg-fs-surface">
                  View Pricing
                </Button>
                <Button onClick={() => {
                  setLockedFeatureModalOpen(false);
                  if (!currentUser) {
                    setAuthRequiredModalOpen(true);
                    return;
                  }
                  setUpgradeTargetTier('PREMIUM');
                  setUpgradeModalOpen(true);
                }} className="bg-fs-iris-500 hover:bg-fs-iris-600 text-white font-semibold">
                  Upgrade Now
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* 5. AUTH REQUIRED MODAL */}
      <AnimatePresence>
        {authRequiredModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-fs-surface border border-fs-border rounded-xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-fs-border relative">
                <button
                  onClick={() => setAuthRequiredModalOpen(false)}
                  className="absolute top-4 right-4 text-fs-text-3 hover:text-fs-text-1 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold text-fs-text-1 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-fs-iris-400" />
                  Authentication Required
                </h2>
              </div>

              <div className="p-6 text-center text-sm text-fs-text-2">
                Sign in or create an account before upgrading your workspace.
              </div>

              <div className="p-4 border-t border-fs-border bg-fs-elevated flex flex-col gap-3">
                <Button onClick={() => {
                  setAuthRequiredModalOpen(false);
                  window.location.href = '/auth/signin';
                }} className="w-full bg-fs-iris-500 hover:bg-fs-iris-600 text-white font-semibold">
                  Sign In
                </Button>
                <Button variant="ghost" onClick={() => {
                  setAuthRequiredModalOpen(false);
                  window.location.href = '/auth/signup';
                }} className="w-full text-fs-text-2 hover:text-fs-text-1 hover:bg-fs-surface">
                  Create Account
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
