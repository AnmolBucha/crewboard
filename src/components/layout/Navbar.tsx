import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, Menu, Palette, Settings, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme, THEMES, type ThemeId } from '../../contexts/ThemeContext';
import { getAvatarColor, getInitials } from '../../lib/utils';

interface NavbarProps {
  onMenuClick: () => void;
  title?: string;
}

export default function Navbar({ onMenuClick, title }: NavbarProps) {
  const { profile, signOut } = useAuth();
  const { theme, setTheme, themeConfig } = useTheme();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const displayName = profile?.full_name || 'User';
  const isDark = theme !== 'aurora-light';

  return (
    <header
      className={`flex h-14 shrink-0 items-center gap-3 border-b px-4 ${
        isDark
          ? 'border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))]'
          : 'border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))]'
      }`}
    >
      <button
        onClick={onMenuClick}
        className="rounded-lg p-1.5 text-[rgb(var(--theme-muted))] transition-colors hover:bg-[rgb(var(--theme-bg))] hover:text-[rgb(var(--theme-text))] lg:hidden"
        aria-label="Open navigation"
      >
        <Menu size={18} />
      </button>

      <div className="flex items-center gap-3">
        {title && (
          <h1 className="text-sm font-bold text-[rgb(var(--theme-text))]">
            {title}
          </h1>
        )}
      </div>

      <div className="flex-1" />

      <div className="relative" ref={themeRef}>
        <button
          onClick={() => setThemeOpen((o) => !o)}
          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
            isDark
              ? 'text-[rgb(var(--theme-muted))] hover:bg-white/5 hover:text-white'
              : 'text-[rgb(var(--theme-muted))] hover:bg-[rgb(var(--theme-bg))] hover:text-[rgb(var(--theme-text))]'
          }`}
          title="Switch theme"
        >
          <Palette
            size={14}
            className="transition-transform duration-300 hover:rotate-45"
          />
          <span className="hidden sm:inline">{themeConfig.name}</span>
        </button>

        <AnimatePresence>
          {themeOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.12 }}
              className={`absolute right-0 top-full z-50 mt-1.5 w-56 rounded-2xl border p-2 shadow-xl ${
                isDark
                  ? 'border-white/10 bg-[rgb(var(--theme-card))]'
                  : 'border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))]'
              }`}
            >
              <p className="mb-2 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[rgb(var(--theme-muted))]">
                Theme
              </p>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTheme(t.id as ThemeId);
                    setThemeOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm transition-all ${
                    theme === t.id
                      ? isDark
                        ? 'bg-white/10 text-white'
                        : 'bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-text))]'
                      : isDark
                        ? 'text-[rgb(var(--theme-muted))] hover:bg-white/5 hover:text-white'
                        : 'text-[rgb(var(--theme-muted))] hover:bg-[rgb(var(--theme-bg))] hover:text-[rgb(var(--theme-text))]'
                  }`}
                >
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-xs"
                    style={{ backgroundColor: t.preview.primary }}
                  >
                    {t.icon}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-medium">{t.name}</p>
                    <p className="text-[11px] text-[rgb(var(--theme-muted))]">
                      {t.description}
                    </p>
                  </div>
                  {theme === t.id && (
                    <div className="ml-auto h-2 w-2 rounded-full bg-[rgb(var(--theme-primary))]" />
                  )}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen((open) => !open)}
          className={`flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors ${
            isDark ? 'hover:bg-white/5' : 'hover:bg-[rgb(var(--theme-bg))]'
          }`}
          aria-expanded={dropdownOpen}
          aria-haspopup="menu"
        >
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white"
            style={{ backgroundColor: getAvatarColor(displayName) }}
          >
            {getInitials(displayName)}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-medium leading-none text-[rgb(var(--theme-text))]">
              {displayName}
            </p>
          </div>
          <ChevronDown
            size={12}
            className={`hidden sm:block text-[rgb(var(--theme-muted))]`}
          />
        </button>

        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.12 }}
              className={`absolute right-0 top-full z-50 mt-1.5 w-52 rounded-2xl border py-1.5 shadow-xl ${
                isDark
                  ? 'border-white/10 bg-[rgb(var(--theme-card))]'
                  : 'border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))]'
              }`}
              role="menu"
            >
              <div
                className={`border-b px-3.5 py-2.5 ${
                  isDark ? 'border-white/10' : 'border-[rgb(var(--theme-border))]'
                }`}
              >
                <p className="text-sm font-medium text-[rgb(var(--theme-text))]">{displayName}</p>
                <p className="mt-0.5 truncate text-xs text-[rgb(var(--theme-muted))]">{profile?.email}</p>
              </div>
              <div className="py-1">
                <button
                  onClick={() => {
                    navigate('/settings');
                    setDropdownOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-[rgb(var(--theme-muted))] transition-colors hover:text-[rgb(var(--theme-text))] ${
                    isDark ? 'hover:bg-white/5' : 'hover:bg-[rgb(var(--theme-bg))]'
                  }`}
                  role="menuitem"
                >
                  <User size={14} />
                  Profile
                </button>
                <button
                  onClick={() => {
                    navigate('/settings');
                    setDropdownOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-[rgb(var(--theme-muted))] transition-colors hover:text-[rgb(var(--theme-text))] ${
                    isDark ? 'hover:bg-white/5' : 'hover:bg-[rgb(var(--theme-bg))]'
                  }`}
                  role="menuitem"
                >
                  <Settings size={14} />
                  Settings
                </button>
              </div>
              <div
                className={`border-t py-1 ${
                  isDark ? 'border-white/10' : 'border-[rgb(var(--theme-border))]'
                }`}
              >
                <button
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-red-400 transition-colors hover:bg-red-500/10"
                  role="menuitem"
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
