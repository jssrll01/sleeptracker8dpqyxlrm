import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import BottomNav from './BottomNav';
import ErrorBoundary from './ErrorBoundary';
import Onboarding from './Onboarding';
import Celebration from './Celebration';
import { useOnline } from '../hooks/useOnline';
import { useReminder } from '../hooks/useReminder';

export default function Layout() {
  const online = useOnline();
  const { pathname } = useLocation();
  const ref = useRef(null);
  useReminder();
  useEffect(() => { if (ref.current) ref.current.scrollTop = 0; }, [pathname]);
  return (
    <>
      <div className="shell" ref={ref}>
        {!online && (
          <div className="offline" role="status"><WifiOff size={16} />You are offline. Everything still works and stays on this device.</div>
        )}
        <div className="page" key={pathname}>
          <ErrorBoundary key={pathname}><Outlet /></ErrorBoundary>
        </div>
      </div>
      <BottomNav />
      <Onboarding />
      <Celebration />
    </>
  );
}
