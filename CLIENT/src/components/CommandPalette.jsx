import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'motion/react';
import {
  Search,
  LayoutGrid,
  Shirt,
  Layers,
  Calendar,
  Users,
  User,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import { UNSLOP_EASE } from '../hooks/useScrollAnimations.js';

export default function CommandPalette({
  open,
  onClose,
  isDark,
  onToggleTheme,
  onLogout,
}) {
  const navigate = useNavigate();
  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef(null);
  const previousFocusRef = React.useRef(null);

  const commands = React.useMemo(
    () => [
      { id: 'studio', label: 'Go to Studio', hint: 'Dashboard', icon: LayoutGrid, run: () => navigate('/home') },
      { id: 'outfits', label: 'Go to Outfits', hint: 'Wardrobe', icon: Shirt, run: () => navigate('/outfits') },
      { id: 'collections', label: 'Go to Collections', hint: 'Ensembles', icon: Layers, run: () => navigate('/dresses') },
      { id: 'schedule', label: 'Go to Schedule', hint: 'Calendar', icon: Calendar, run: () => navigate('/future_plans') },
      { id: 'people', label: 'Go to People', hint: 'Connections', icon: Users, run: () => navigate('/connections') },
      { id: 'profile', label: 'Go to Profile', hint: 'Account', icon: User, run: () => navigate('/myProfile') },
      {
        id: 'theme',
        label: isDark ? 'Switch to light mode' : 'Switch to dark mode',
        hint: 'Appearance',
        icon: isDark ? Sun : Moon,
        run: (e) => onToggleTheme?.(e),
      },
      {
        id: 'logout',
        label: 'Sign out',
        hint: 'Session',
        icon: LogOut,
        run: () => onLogout?.(),
      },
    ],
    [isDark, navigate, onLogout, onToggleTheme]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) || cmd.hint.toLowerCase().includes(q)
    );
  }, [commands, query]);

  React.useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement;
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    } else if (previousFocusRef.current instanceof HTMLElement) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [open]);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run(e);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[270] flex items-start justify-center pt-[14vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1f1b16]/45 dark:bg-black/65 backdrop-blur-sm"
          />

          <Motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18, ease: UNSLOP_EASE }}
            onKeyDown={handleKeyDown}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] shadow-[0_16px_40px_rgba(31,27,22,0.16)] dark:shadow-none overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 h-12 border-b border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08]">
              <Search className="w-4 h-4 stroke-[1.5] text-[#686056] dark:text-[#9d968b] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or page"
                aria-label="Command search"
                className="flex-1 bg-transparent text-sm text-[#1f1b16] dark:text-[#efe9de] placeholder:text-[#686056] dark:placeholder:text-[#9d968b] outline-none"
              />
              <kbd className="font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-[#efe9df] dark:bg-[#262421] text-[#686056] dark:text-[#9d968b]">
                Esc
              </kbd>
            </div>

            <div className="max-h-72 overflow-y-auto p-2 flex flex-col gap-0.5">
              {filtered.length > 0 ? (
                filtered.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={(e) => {
                        cmd.run(e);
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between h-10 px-3 rounded-lg text-sm transition-colors duration-100 cursor-pointer ${
                        isActive
                          ? 'bg-[#efe9df] dark:bg-[#262421] text-[#1f1b16] dark:text-[#efe9de]'
                          : 'text-[#5e554a] dark:text-[#aaa398]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon
                          className={`w-4 h-4 stroke-[1.5] ${
                            isActive
                              ? 'text-[#b54720] dark:text-[#d97745]'
                              : 'text-[#686056] dark:text-[#9d968b]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-medium">{cmd.label}</span>
                      </span>
                      <span className="text-xs text-[#686056] dark:text-[#9d968b]">
                        {cmd.hint}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="py-8 text-center text-sm text-[#686056] dark:text-[#9d968b]">
                  No matching commands
                </div>
              )}
            </div>
          </Motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
