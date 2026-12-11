import { NavLink, useLocation } from 'react-router-dom';
import { Home, History, Plus, BarChart3, Settings } from 'lucide-react';

const items = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/history', label: 'History', icon: History },
  { to: '/log', label: 'Log', icon: Plus },
  { to: '/insights', label: 'Insights', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const idx = items.findIndex((i) => (i.to === '/' ? pathname === '/' : pathname.indexOf(i.to) === 0));
  return (
    <nav className="bnav" aria-label="Main" style={{ '--i': Math.max(idx, 0), '--on': idx < 0 ? 0 : 1 }}>
      <span className="bnav-ind" />
      {items.map((it) => {
        const I = it.icon;
        return (
          <NavLink key={it.to} to={it.to} end={it.to === '/'} className={({ isActive }) => 'bnav-it' + (isActive ? ' act' : '')}>
            <I size={22} /><span>{it.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
