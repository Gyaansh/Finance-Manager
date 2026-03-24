import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ListOrdered, PieChart, Target, BarChart, Settings, Plus } from 'lucide-react';
import clsx from 'clsx';
import { useFinance } from '../context/FinanceContext';
import AddTransactionModal from './AddTransactionModal';

export default function Sidebar() {
  const location = useLocation();
  const { settings, formatCurrency, netBalance } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const navItems = [
    { label: 'Overview',     icon: LayoutDashboard, path: '/' },
    { label: 'Transactions', icon: ListOrdered,      path: '/transactions' },
    { label: 'Budgets',      icon: PieChart,         path: '/budgets' },
    { label: 'Goals',        icon: Target,           path: '/goals' },
    { label: 'Reports',      icon: BarChart,         path: '/reports' },
    { label: 'Settings',     icon: Settings,         path: '/settings' },
  ];

  const avatarSrc = settings?.avatar || '';

  return (
    <>
      <AddTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <aside className="w-[280px] h-full flex flex-col pt-8 pb-6 px-6" style={{ background: 'var(--surface)'}}>

      {/* Brand */}
      <Link to="/" className="flex items-center gap-3 mb-8 pl-2 group">
        <div className="w-9 h-9 rounded-xl bg-[var(--text-main)] flex items-center justify-center group-hover:scale-105 transition-transform">
          <span className="text-[var(--surface)] font-bold text-base font-[var(--font-display)]">₹</span>
        </div>
        <div>
          <h1 className="text-lg font-extrabold font-[var(--font-display)] tracking-tight text-[var(--text-main)]">Finance</h1>
          <p className="text-[9px] uppercase tracking-widest text-[var(--text-muted)]">Manager</p>
        </div>
      </Link>

      {/* Balance pill */}
      {settings?.userName && (
        <div className="mb-6 px-4 py-3 bg-[var(--surface-container-highest)] rounded-2xl border border-[var(--outline-variant)]/20">
          <p className="text-[9px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1">Net Balance</p>
          <p className={clsx('text-xl font-extrabold font-[var(--font-display)]', netBalance < 0 ? 'text-[var(--error)]' : 'text-[var(--text-main)]')}>
            {formatCurrency(netBalance)}
          </p>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <Link
              key={item.label}
              to={item.path}
              className={clsx(
                'flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm',
                isActive
                  ? 'bg-[var(--surface-high)] text-[var(--text-main)] shadow-sm font-bold'
                  : 'text-[var(--text-muted)] hover:bg-[var(--surface-low)] hover:text-[var(--text-main)]'
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.5 : 2} />
              {item.label}
              {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />}
            </Link>
          );
        })}
      </nav>

      {/* Quick add button */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="gradient-btn w-full py-3.5 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm shadow-[0_8px_20px_rgba(0,0,0,0.12)] hover:opacity-90 transition-opacity mt-6"
      >
        <Plus className="w-5 h-5" />
        Add Transaction
      </button>

      {/* User profile at bottom */}
      {settings?.userName && (
        <Link to="/settings" className="flex items-center gap-3 mt-6 px-3 py-3 rounded-2xl hover:bg-[var(--surface-container)] transition-colors">
          <div className="w-9 h-9 rounded-full overflow-hidden bg-[var(--surface-container-high)] border-2 border-[var(--outline-variant)]/30 shrink-0">
            {avatarSrc ? (
              <img src={avatarSrc} alt={settings.userName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-base text-[var(--text-main)]">
                {settings.userName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-[var(--text-main)] truncate">{settings.userName}</p>
            {settings.userRole && <p className="text-[9px] text-[var(--text-muted)] uppercase tracking-wider truncate">{settings.userRole}</p>}
          </div>
        </Link>
      )}

    </aside>
    </>
  );
}
