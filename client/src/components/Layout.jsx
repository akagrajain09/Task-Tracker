import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/projects', label: 'Projects' },
  { to: '/tasks', label: 'All tasks', end: true },
  { to: '/my-tasks', label: 'My tasks' },
  { to: '/alerts', label: 'Alerts', badge: true },
];



const ALERT_POLL_MS = 60_000;

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [alertCount, setAlertCount] = useState(0);

  const refreshAlertCount = useCallback(() => {
    api('/alerts/count')
      .then((r) => setAlertCount(r.count))
      .catch(() => {}); 
  }, []);

  useEffect(refreshAlertCount, [location.pathname, refreshAlertCount]);
  useEffect(() => {
    const timer = setInterval(refreshAlertCount, ALERT_POLL_MS);
    return () => clearInterval(timer);
  }, [refreshAlertCount]);

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${
      isActive ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-200'
    }`;

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2">
          <span className="mr-4 font-semibold">Task Tracker</span>
          <nav className="flex flex-wrap gap-1">
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                {link.label}
                {link.badge && alertCount > 0 && (
                  <span
                    className="rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white"
                    aria-label={`${alertCount} overdue alerts`}
                  >
                    {alertCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-gray-600">
              {user.name} <span className="text-gray-400">· {user.role}</span>
            </span>
            <button className="btn" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet context={{ refreshAlertCount }} />
      </main>
    </div>
  );
}
