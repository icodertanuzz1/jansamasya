import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, Globe, LogOut, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { t } from '../utils/i18n';
import NotificationPanel from './NotificationPanel';

export default function Navbar() {
  const { user, lang, toggleLanguage, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath = (() => {
    if (!user) return '/login';
    if (user.role === 'SUPER_ADMIN') return '/dashboard/super-admin';
    if (user.role === 'LOCAL_ADMIN') return '/dashboard/local-admin';
    if (user.role === 'DEPARTMENT_OFFICER') return '/dashboard/officer';
    return '/dashboard/citizen';
  })();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive ? 'bg-navy-700 text-white' : 'text-slate-200 hover:text-white hover:bg-navy-700/60'
    }`;

  return (
    <header className="bg-navy-800 text-white sticky top-0 z-40 shadow-md border-b border-navy-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-civic-teal flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight block leading-none">
                {t('brandName', lang)}
              </span>
              <span className="text-[11px] text-teal-200 hidden sm:block">
                {t('tagline', lang)}
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={linkClass}>
              {t('navHome', lang)}
            </NavLink>
            <NavLink to="/explore" className={linkClass}>
              {t('navExplore', lang)}
            </NavLink>
            <NavLink to="/map" className={linkClass}>
              {t('navMap', lang)}
            </NavLink>
            <NavLink to="/report" className={linkClass}>
              {t('navReport', lang)}
            </NavLink>
            {user && (
              <NavLink to={dashboardPath} className={linkClass}>
                {t('navDashboard', lang)}
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleLanguage()}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-navy-700 hover:bg-navy-600 text-xs font-semibold text-teal-200 transition"
              title="Switch English / Hindi"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>

            {user ? (
              <>
                <NotificationPanel />
                <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-navy-700">
                  <Link
                    to="/profile"
                    className="flex items-center gap-1.5 text-xs text-slate-200 hover:text-white"
                  >
                    <UserCircle className="w-4 h-4 text-teal-300" />
                    <span className="max-w-[120px] truncate font-medium">{user.name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-navy-700"
                    title={t('navLogout', lang)}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-navy-700"
                >
                  {t('navLogin', lang)}
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-civic-teal hover:bg-civic-tealDark text-white transition"
                >
                  {t('navRegister', lang)}
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-slate-200 hover:bg-navy-700"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-navy-700 bg-navy-900 px-4 py-3 space-y-1">
          <NavLink to="/" end onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-navy-800">
            {t('navHome', lang)}
          </NavLink>
          <NavLink to="/explore" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-navy-800">
            {t('navExplore', lang)}
          </NavLink>
          <NavLink to="/map" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-navy-800">
            {t('navMap', lang)}
          </NavLink>
          <NavLink to="/report" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-navy-800">
            {t('navReport', lang)}
          </NavLink>
          {user ? (
            <>
              <NavLink to={dashboardPath} onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-navy-800">
                {t('navDashboard', lang)}
              </NavLink>
              <NavLink to="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-navy-800">
                Profile ({user.name})
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-rose-300 hover:bg-navy-800"
              >
                {t('navLogout', lang)}
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 rounded-lg bg-navy-800 text-sm">
                {t('navLogin', lang)}
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 rounded-lg bg-civic-teal text-sm font-semibold">
                {t('navRegister', lang)}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
