import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion as Motion } from 'motion/react';
import {
  LayoutGrid,
  Shirt,
  Layers,
  Calendar,
  Users,
  User,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { logout } from '../redux/actions/auth_actions';
import { useTheme } from '../context/ThemeContext.jsx';
import { UNSLOP_EASE } from '../hooks/useScrollAnimations.js';
import CommandPalette from './CommandPalette.jsx';

const NAV_ITEMS = [
  { path: '/home', label: 'Studio', icon: LayoutGrid },
  { path: '/outfits', label: 'Outfits', icon: Shirt },
  { path: '/dresses', label: 'Collections', icon: Layers },
  { path: '/future_plans', label: 'Schedule', icon: Calendar },
  { path: '/connections', label: 'People', icon: Users },
  { path: '/myProfile', label: 'Profile', icon: User },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/auth', { replace: true });
  };

  const handleNavClick = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] focus:h-9 focus:px-4 focus:inline-flex focus:items-center focus:rounded-lg focus:bg-[#1f1b16] focus:text-[#fdfbf7] focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
      />
      <header className="sticky top-0 z-50 w-full bg-[#f7f4ee]/85 dark:bg-[#161513]/85 backdrop-blur-xl backdrop-saturate-150 border-b border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] transition-colors duration-150">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand Wordmark + Flat Mark */}
        <button
          type="button"
          onClick={() => handleNavClick('/home')}
          className="flex items-center gap-2.5 cursor-pointer select-none rounded-lg py-1 pr-2 text-[#1f1b16] dark:text-[#efe9de]"
        >
          <span className="w-2 h-2 rounded-full bg-[#b54720] dark:bg-[#d97745]" aria-hidden="true" />
          <span className="text-base font-medium">LookLoom</span>
        </button>

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-0.5 lg:gap-1 p-1 rounded-xl bg-[#efe9df]/60 dark:bg-[#262421]/60 border border-[#1f1b16]/[0.05] dark:border-[#efe9de]/[0.06]">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.path === '/home'
                ? location.pathname === '/home'
                : location.pathname.startsWith(item.path);
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.path)}
                className={`relative inline-flex items-center gap-1.5 lg:gap-2 h-8 px-2 lg:px-3 rounded-lg text-xs lg:text-sm font-medium cursor-pointer transition-colors duration-150 select-none whitespace-nowrap ${
                  isActive
                    ? 'text-[#1f1b16] dark:text-[#efe9de]'
                    : 'text-[#5e554a] dark:text-[#aaa398] hover:text-[#1f1b16] dark:hover:text-[#efe9de]'
                }`}
              >
                {isActive && (
                  <Motion.span
                    layoutId="navbar-active-pill"
                    transition={{ duration: 0.24, ease: UNSLOP_EASE }}
                    className="absolute inset-0 rounded-lg bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.07] dark:border-[#efe9de]/[0.08] shadow-[0_1px_2px_rgba(31,27,22,0.06)] dark:shadow-none"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2">
                  <Icon
                    className={`w-4 h-4 stroke-[1.5] hidden lg:inline-block ${
                      isActive
                        ? 'text-[#b54720] dark:text-[#d97745]'
                        : 'text-[#686056] dark:text-[#9d968b]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open command palette"
            className="hidden lg:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-xs text-[#686056] dark:text-[#9d968b] hover:text-[#1f1b16] dark:hover:text-[#efe9de] bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] transition-colors duration-150 cursor-pointer"
          >
            <kbd className="font-mono-tabular text-[11px]">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#686056] dark:text-[#9d968b] hover:text-[#1f1b16] dark:hover:text-[#efe9de] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors duration-150 cursor-pointer"
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? (
              <Sun className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="hidden sm:inline-flex items-center gap-2 h-9 px-3 rounded-lg text-sm text-[#5e554a] dark:text-[#aaa398] hover:text-[#dc2626] dark:hover:text-[#e5484d] hover:bg-[#efe9df]/60 dark:hover:bg-[#262421]/60 transition-colors duration-150 cursor-pointer select-none"
          >
            <LogOut className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            <span>Sign out</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#1f1b16] dark:text-[#efe9de] bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] transition-colors duration-150 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] bg-[#fdfbf7] dark:bg-[#1c1a18] px-4 pt-3 pb-4 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.path === '/home'
                ? location.pathname === '/home'
                : location.pathname.startsWith(item.path);
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.path)}
                className={`w-full flex items-center gap-2.5 h-10 px-3 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#efe9df] dark:bg-[#262421] text-[#1f1b16] dark:text-[#efe9de]'
                    : 'text-[#5e554a] dark:text-[#aaa398] hover:bg-[#efe9df]/60 dark:hover:bg-[#262421]/60 hover:text-[#1f1b16] dark:hover:text-[#efe9de]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 stroke-[1.5] ${
                    isActive
                      ? 'text-[#b54720] dark:text-[#d97745]'
                      : 'text-[#686056] dark:text-[#9d968b]'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-3 mt-2 border-t border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center gap-2 h-9 px-3 rounded-lg text-xs font-medium bg-[#efe9df] dark:bg-[#262421] text-[#1f1b16] dark:text-[#efe9de] cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 h-9 px-3 rounded-lg text-xs font-medium bg-[#dc2626]/10 dark:bg-[#e5484d]/15 text-[#dc2626] dark:text-[#e5484d] cursor-pointer"
            >
              <LogOut className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </nav>
      )}
    </header>
    </>
  );
}
