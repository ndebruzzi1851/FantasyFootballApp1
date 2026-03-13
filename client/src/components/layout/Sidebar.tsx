import { NavLink } from 'react-router-dom';
import clsx from 'clsx';

const links = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/players', label: 'Players', icon: '🏈' },
  { to: '/nfl-teams', label: 'NFL Teams', icon: '🏟️' },
  { to: '/fantasy/leagues', label: 'Fantasy Leagues', icon: '🏆' },
  { to: '/fantasy/head-to-head', label: 'Head to Head', icon: '⚔️' },
  { to: '/import', label: 'Import Data', icon: '📥' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col min-h-screen">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold text-emerald-400">Fantasy Football</h1>
        <p className="text-sm text-slate-400">Historical Data</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              )
            }
          >
            <span>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
