import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Toolbar } from '../components/toolbar/Toolbar';
import { useUserStore } from '../store/userStore';
import { showToast } from '../components/ui/Toast';
import { RestoreBannerOverlay } from '../components/ui/RestoreBannerOverlay';

export function AppLayout() {
  const currentUser = useUserStore((state) => state.currentUser);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      if (sessionStorage.getItem('flowstate_logout')) {
        sessionStorage.removeItem('flowstate_logout');
        navigate('/', { replace: true });
      } else {
        showToast('Please sign in first.', 'warning');
        navigate('/auth/signin', { replace: true });
      }
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-fs-canvas text-fs-text-1 font-sans">
      <Toolbar />
      <main className="flex-1 min-h-0 overflow-hidden relative flex flex-col bg-fs-canvas">
        <Outlet />
      </main>
      <RestoreBannerOverlay />
    </div>
  );
}
