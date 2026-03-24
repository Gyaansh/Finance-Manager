import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, ArrowUpRight, Wallet, Plus } from 'lucide-react';
import clsx from 'clsx';
import { useFinance } from '../context/FinanceContext';
import { getElectronAPI } from '../utils/electron';
import FinancialBreakdown from '../components/FinancialBreakdown';
import AddTransactionModal from '../components/AddTransactionModal';

export default function Overview() {
  const { transactions, budgets, settings, formatCurrency, totalIncome, totalExpenses, netBalance, totalPending, totalCancelled } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const completedTx = transactions.filter(t => t.status === 'Completed' || !t.status);
  const recentTx = completedTx.slice(0, 6);
  const hasData  = completedTx.length > 0;

  // Monthly trend data (last 6 months)
  const now = new Date();
  const monthlyTrend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const label = d.toLocaleString('default', { month: 'short' });
    const income  = completedTx.filter(t => t.type === 'income' && (t.date||'').startsWith(key)).reduce((a,t) => a + Math.abs(t.amount), 0);
    const expense = completedTx.filter(t => t.type === 'expense' && (t.date||'').startsWith(key)).reduce((a,t) => a + Math.abs(t.amount), 0);
    monthlyTrend.push({ month: label, income, expense, net: income - expense });
  }

  // Budget usage for current month
  const monthStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  const categorySpending = {};
  completedTx.filter(t => t.type === 'expense' && (t.date||'').startsWith(monthStr)).forEach(tx => {
    categorySpending[tx.category] = (categorySpending[tx.category] || 0) + Math.abs(tx.amount);
  });
  const budgetAlerts = budgets.filter(b => {
    const spent = categorySpending[b.category] || 0;
    return spent / b.amount > 0.8;
  });

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      <AddTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Welcome bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] uppercase font-extrabold tracking-[0.2em] text-[var(--text-muted)] mb-1">Dashboard</p>
          <h1 className="text-4xl font-extrabold font-[var(--font-display)] text-[var(--text-main)] tracking-tight">
            Good {now.getHours() < 12 ? 'Morning' : now.getHours() < 18 ? 'Afternoon' : 'Evening'}{settings?.userName ? `, ${settings.userName}` : ''}
          </h1>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="px-6 py-3 rounded-xl font-bold text-sm bg-[var(--primary)] text-white hover:opacity-90 transition-opacity flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add Transaction
        </button>
      </div>

      {/* Top summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Net Balance', value: netBalance, icon: Wallet, positive: netBalance >= 0, highlight: true },
          { label: 'Total Income', value: totalIncome, icon: TrendingUp, positive: true },
          { label: 'Total Expenses', value: totalExpenses, icon: TrendingDown, positive: false },
        ].map(card => (
          <div key={card.label} className={clsx(
            'rounded-3xl p-8 flex flex-col gap-2 border transition-all hover:-translate-y-0.5',
            card.highlight
              ? 'bg-[var(--surface-container-highest)] border-[var(--outline-variant)]/30'
              : 'bg-[var(--surface-container-highest)] border-[var(--outline-variant)]/20'
          )}>
            <div className="flex justify-between items-start">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)]">{card.label}</p>
              <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-[var(--surface-container)]">
                <card.icon className={clsx('w-4 h-4', card.positive ? 'text-[var(--tertiary)]' : 'text-[var(--error)]')} />
              </div>
            </div>
            <div className={clsx(
              'text-4xl font-extrabold font-[var(--font-display)] mt-3 tracking-tight',
              card.highlight && !card.positive ? 'text-[var(--error)]' : 'text-[var(--text-main)]'
            )}>
              {card.positive && card.label !== 'Total Expenses' && netBalance >= 0 ? '' : ''}
              {formatCurrency(card.value)}
            </div>
            {!hasData && <p className="text-[10px] text-[var(--text-muted)]">No transactions yet</p>}
          </div>
        ))}
      </div>
      
      {/* Status Highlights */}
      {(totalPending > 0 || totalCancelled > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {totalPending > 0 && (
            <div className="bg-[var(--surface-container-highest)]/50 border border-[var(--outline-variant)]/10 p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1">Total Pending</p>
                <p className="text-xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]">{formatCurrency(totalPending)}</p>
              </div>
              <div className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase tracking-wide border border-amber-500/20">
                Pending
              </div>
            </div>
          )}
          {totalCancelled > 0 && (
            <div className="bg-[var(--surface-container-highest)]/50 border border-[var(--outline-variant)]/10 p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1">Total Cancelled</p>
                <p className="text-xl font-extrabold font-[var(--font-display)] text-[var(--text-main)] line-through opacity-50">{formatCurrency(totalCancelled)}</p>
              </div>
              <div className="px-3 py-1 rounded-full bg-[var(--error)]/10 text-[var(--error)] text-[10px] font-bold uppercase tracking-wide border border-[var(--error)]/20">
                Cancelled
              </div>
            </div>
          )}
        </div>
      )}

      {/* Financial Breakdown + Trend */}
      <div className="flex flex-col xl:flex-row gap-6">
        <FinancialBreakdown />

        {/* Monthly trend chart */}
        <div className="w-full xl:w-96 bg-[var(--surface-container-highest)] rounded-3xl p-8 border border-[var(--outline-variant)]/30">
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-2">6-Month Trend</p>
          <h3 className="text-lg font-bold font-[var(--font-display)] text-[var(--text-main)] mb-6">Income vs Expenses</h3>
          {hasData ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyTrend}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--text-muted)', fontWeight: 700 }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--outline-variant)', borderRadius: '10px', fontSize: '11px' }} />
                <Bar dataKey="income"  fill="var(--tertiary)" radius={[3,3,0,0]} barSize={12} name="Income" />
                <Bar dataKey="expense" fill="var(--error)"    radius={[3,3,0,0]} barSize={12} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-sm text-[var(--text-muted)]">
              Add transactions to see your trend
            </div>
          )}
        </div>
      </div>

      {/* Budget alerts */}
      {budgetAlerts.length > 0 && (
        <div className="space-y-3">
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)]">Budget Alerts</p>
          <div className="flex flex-wrap gap-3">
            {budgetAlerts.map(b => {
              const spent = categorySpending[b.category] || 0;
              const pct = (spent / b.amount * 100).toFixed(0);
              const isOver = spent > b.amount;
              return (
                <div key={b.id} className={clsx(
                  'px-4 py-3 rounded-2xl flex items-center gap-3',
                  isOver ? 'bg-[var(--error)]/10 border border-[var(--error)]/30' : 'bg-amber-500/10 border border-amber-500/30'
                )}>
                  <span className={clsx('font-bold text-sm', isOver ? 'text-[var(--error)]' : 'text-amber-500')}>
                    {b.category}: {pct}% used
                  </span>
                  <span className="text-[10px] font-bold text-[var(--text-muted)]">
                    ({formatCurrency(spent)} / {formatCurrency(b.amount)})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent transactions */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)]">Recent Transactions</p>
          <Link to="/transactions" className="text-xs font-bold text-[var(--primary)] hover:underline">View all →</Link>
        </div>

        {recentTx.length === 0 ? (
          <div className="bg-[var(--surface-container-highest)] rounded-3xl p-10 border border-dashed border-[var(--outline-variant)]/40 text-center">
            <div className="text-3xl mb-3">💸</div>
            <p className="text-sm font-bold text-[var(--text-main)] mb-1">No transactions yet</p>
            <p className="text-xs text-[var(--text-muted)] mb-5">Add your first income or expense to get started</p>
            <button onClick={() => setIsModalOpen(true)} className="px-6 py-3 rounded-xl font-bold text-sm bg-[var(--primary)] text-white hover:opacity-90 transition-opacity flex items-center gap-2 mx-auto">
              <Plus className="w-4 h-4" /> Add First Transaction
            </button>
          </div>
        ) : (
          <div className="bg-[var(--surface-container-highest)] rounded-3xl border border-[var(--outline-variant)]/30 divide-y divide-[var(--outline-variant)]/10 overflow-hidden">
            {recentTx.map(tx => (
              <div key={tx.id} className="flex items-center justify-between px-6 py-4 hover:bg-[var(--surface-lowest)] transition-colors">
                <div className="flex items-center gap-4">
                  <div className={clsx(
                    'w-10 h-10 rounded-full flex items-center justify-center text-base shrink-0',
                    tx.type === 'income' ? 'bg-[var(--tertiary)]/10' : 'bg-[var(--surface-container)]'
                  )}>
                    {tx.type === 'income' ? '↑' : '↓'}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[var(--text-main)] leading-tight">{tx.description}</p>
                    <p className="text-[10px] text-[var(--text-muted)] mt-0.5 font-medium">{tx.category} · {tx.date}</p>
                  </div>
                </div>
                <div className={clsx(
                  'font-extrabold font-[var(--font-display)] text-base',
                  tx.type === 'income' ? 'text-[var(--tertiary)]' : 'text-[var(--text-main)]'
                )}>
                  {tx.type === 'income' ? '+' : '−'}{formatCurrency(Math.abs(tx.amount))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
