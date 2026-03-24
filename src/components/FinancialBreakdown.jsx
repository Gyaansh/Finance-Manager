import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useFinance } from '../context/FinanceContext';

export default function FinancialBreakdown() {
  const { transactions, formatCurrency, totalIncome, totalExpenses, netBalance } = useFinance();

  const totalSavings = netBalance > 0 ? netBalance : 0;

  const pieData = [];
  if (totalExpenses > 0) pieData.push({ name: 'Expenses',  value: totalExpenses, color: 'var(--error)' });
  if (totalSavings > 0) pieData.push({ name: 'Savings',   value: totalSavings,  color: 'var(--tertiary)' });
  if (totalIncome  > 0 && totalSavings === 0 && totalExpenses === 0)
    pieData.push({ name: 'Income', value: totalIncome, color: 'var(--primary)' });

  if (pieData.length === 0)
    pieData.push({ name: 'No Data', value: 1, color: 'var(--surface-container-high)' });

  const hasRealData = !(pieData.length === 1 && pieData[0].name === 'No Data');

  return (
    <div className="flex-1 bg-[var(--surface-container-highest)] rounded-3xl p-8 flex flex-col lg:flex-row items-center gap-12 border border-[var(--outline-variant)]/30">
      
      {/* Pie */}
      <div className="relative w-60 h-60 shrink-0 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={72} outerRadius={108}
              stroke="var(--surface-container-highest)" strokeWidth={4} paddingAngle={2} dataKey="value">
              {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: 'none', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold' }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] tracking-widest mb-1">Net Balance</span>
          <span className={netBalance < 0 ? 'text-[var(--error)] text-3xl font-extrabold font-[var(--font-display)]' : 'text-3xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]'}>
            {formatCurrency(netBalance)}
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex-1 w-full">
        <h2 className="text-xl font-extrabold font-[var(--font-display)] text-[var(--text-main)] mb-6">Financial Breakdown</h2>

        {!hasRealData ? (
          <div className="text-sm text-[var(--text-muted)] italic">
            No data yet — add transactions to see your breakdown.
          </div>
        ) : (
          <div className="space-y-4">
            {[
              { label: 'Total Income',   value: totalIncome,   color: 'var(--tertiary)' },
              { label: 'Total Expenses', value: totalExpenses, color: 'var(--error)' },
              { label: 'Net Savings',    value: Math.max(netBalance, 0), color: 'var(--primary)' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between p-4 rounded-2xl bg-[var(--surface-container)]/50 hover:bg-[var(--surface-container)] transition-colors border border-[var(--outline-variant)]/20">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm font-semibold text-[var(--text-main)]">{item.label}</span>
                </div>
                <span className="text-lg font-bold font-[var(--font-display)] text-[var(--text-main)]">
                  {formatCurrency(item.value)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Top categories */}
        {transactions.filter(t => t.type === 'expense').length > 0 && (
          <div className="mt-6">
            <p className="text-[9px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-3">Top Expense Categories</p>
            <div className="space-y-2">
              {Object.entries(
                transactions.filter(t => t.type === 'expense').reduce((acc, t) => {
                  acc[t.category] = (acc[t.category] || 0) + Math.abs(t.amount);
                  return acc;
                }, {})
              ).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, val]) => (
                <div key={name} className="flex items-center justify-between text-xs font-bold text-[var(--text-main)]">
                  <span>{name}</span>
                  <span className="text-[var(--text-muted)]">{formatCurrency(val)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
