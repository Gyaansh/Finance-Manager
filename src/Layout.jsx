import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Search, Moon, Sun } from 'lucide-react';
import Sidebar from './components/Sidebar';
import { useFinance } from './context/FinanceContext';
import { applyTheme } from './utils/themes';

export default function Layout() {
  const [isDark, setIsDark] = useState(() => {
    try { return localStorage.getItem('theme') === 'dark'; } catch { return false; }
  });
  const { settings } = useFinance();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    applyTheme(settings?.theme || 'default', isDark);
    try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch {}
  }, [isDark, settings?.theme]);

  const avatarSrc = settings?.avatar || '';

  return (
    <div className="flex h-screen w-full bg-[var(--surface)] text-[var(--text-main)] transition-colors duration-300">
      
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full bg-[var(--surface-low)] rounded-l-[32px] overflow-hidden shadow-[-10px_0_40px_rgba(0,0,0,0.05)] relative z-20">
        
        {/* Top Header */}
        <header className="h-[72px] px-8 flex items-center justify-between border-b border-[var(--outline-variant)]/10 shrink-0">
          
          <div className="relative w-80 group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] group-focus-within:text-[var(--primary)] transition-colors" />
            <input
              type="text"
              placeholder="Search transactions, categories…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && search.trim()) {
                  navigate(`/transactions?search=${encodeURIComponent(search.trim())}`);
                  setSearch('');
                }
              }}
              className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-2.5 pl-10 pr-4 outline-none focus:ring-2 ring-[var(--primary)]/30 transition-all font-medium text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 ghost-border"
            />
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsDark(!isDark)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--surface)] transition-colors"
            >
              {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            <div className="h-6 w-px bg-[var(--outline-variant)]/20" />

            <Link to="/settings" className="flex items-center gap-2.5 cursor-pointer group">
              <div className="text-right">
                <p className="text-sm font-bold font-[var(--font-display)] group-hover:text-[var(--primary)] transition-colors">
                  {settings?.userName || 'Setup Profile →'}
                </p>
                {settings?.userRole && (
                  <p className="text-[9px] text-[var(--text-muted)] uppercase tracking-wide">{settings.userRole}</p>
                )}
              </div>
              <div className="w-9 h-9 rounded-full bg-[var(--surface-container)] border-2 border-[var(--outline-variant)]/30 overflow-hidden flex items-center justify-center">
                {avatarSrc ? (
                  <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm font-extrabold text-[var(--text-main)]">
                    {settings?.userName ? settings.userName.charAt(0).toUpperCase() : '?'}
                  </span>
                )}
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-8 relative">
          <Outlet />
        </div>

      </main>

    </div>
  );
}
