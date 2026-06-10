import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AuthLayout } from './layouts/AuthLayout';
import { AppLayout } from './layouts/AppLayout';
import { MarketingLayout } from './layouts/MarketingLayout';

import { LandingPage } from './pages/marketing/LandingPage';
import { SignInPage } from './pages/auth/SignInPage';
import { SignUpPage } from './pages/auth/SignUpPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { DashboardPage } from './pages/app/DashboardPage';
import { BoardWorkspacePage } from './pages/app/BoardWorkspacePage';
import { SettingsPage } from './pages/app/SettingsPage';
import { UserProfilePage } from './pages/app/UserProfilePage';
import { BillingPage } from './pages/app/BillingPage';
import { useUserStore } from './store/userStore';

import { ToastContainer } from './components/ui/Toast';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useEffect, useRef } from 'react';
import { useBoardStore } from './store/boardStore';
import { useHistoryStore } from './store/historyStore';
import { historyEngine } from './engine/historyEngine';
import { ShortcutHelpModal } from './components/modals/ShortcutHelpModal';
import { CommandPalette } from './components/modals/CommandPalette';
import { TeamManagementModal } from './components/modals/TeamManagementModal';
import { UpgradeFlowModals } from './components/modals/UpgradeFlowModals';
import { useUIStore } from './store/uiStore';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MarketingLayout />,
    children: [{ index: true, element: <LandingPage /> }],
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      { path: 'signin', element: <SignInPage /> },
      { path: 'signup', element: <SignUpPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
    ],
  },
  {
    path: '/app',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/app/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'board', element: <BoardWorkspacePage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'profile', element: <UserProfilePage /> },
      { path: 'billing', element: <BillingPage /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export default function App() {
  useKeyboardShortcuts();
  const didRestore = useRef(false);

  // ── Session restore ────────────────────────────────────────────────────────
  useEffect(() => {
    if (didRestore.current) return;
    didRestore.current = true;

    const activeBoardId = useUserStore.getState().activeBoardId;
    if (activeBoardId) {
      useUserStore.getState().loadActiveBoardData(activeBoardId);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  }, []);

  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer />
      <ShortcutHelpModal />
      <CommandPalette />
      <TeamManagementModal />
      <UpgradeFlowModals />
    </>
  );
}
