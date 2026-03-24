import React from 'react';
import { Download } from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar, Tooltip
} from 'recharts';
import { useFinance } from '../context/FinanceContext';

export default function Reports() {
  const { transactions, formatCurrency, totalIncome, totalExpenses, netBalance } = useFinance();

  // ── Monthly aggregation ──────────────────────────────────────────────────────
  const monthlyMap = {};
  transactions.forEach(tx => {
    const d = new Date(tx.date);
    if (isNaN(d)) return;
    const key   = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const label = d.toLocaleString('default', { month: 'short' }).toUpperCase();
    if (!monthlyMap[key]) monthlyMap[key] = { month: label, income: 0, expenses: 0 };
    if (tx.type === 'income')  monthlyMap[key].income   += Math.abs(tx.amount);
    if (tx.type === 'expense') monthlyMap[key].expenses += Math.abs(tx.amount);
  });
  const monthlyData = Object.keys(monthlyMap).sort().map(k => monthlyMap[k]);

  // ── Running net worth ────────────────────────────────────────────────────────
  let running = 0;
  const netWorthData = monthlyData.map(m => {
    running += m.income - m.expenses;
    return { month: m.month, value: running };
  });

  // ── Category breakdown ───────────────────────────────────────────────────────
  const catMap = {};
  transactions.filter(t => t.type === 'expense').forEach(tx => {
    catMap[tx.category] = (catMap[tx.category] || 0) + Math.abs(tx.amount);
  });
  const categories   = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
  const totalExpCat  = categories.reduce((acc, [, v]) => acc + v, 0) || 1;

  // ── Metrics ──────────────────────────────────────────────────────────────────
  const savingsRate     = totalIncome > 0 ? ((netBalance / totalIncome) * 100).toFixed(1) : '0.0';
  const avgTransaction  = transactions.length > 0
    ? transactions.reduce((a, t) => a + Math.abs(t.amount), 0) / transactions.length
    : 0;
  const operatingRatio  = totalIncome > 0 ? (totalExpenses / totalIncome).toFixed(2) : '0.00';

  const handleExport = async () => {
    if (window.electronAPI) await window.electronAPI.exportExcel();
  };

  const hasData = transactions.length > 0;

  return (
    <div className="space-y-10 pb-16 animate-fade-in max-w-7xl mx-auto">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-[10px] uppercase font-extrabold tracking-[0.2em] text-[var(--tertiary)] mb-2">Analytical Ledger</p>
          <h1 className="text-4xl lg:text-5xl font-extrabold font-[var(--font-display)] text-[var(--text-main)] tracking-tight">Financial Reports</h1>
        </div>
        <button onClick={handleExport} className="h-12 px-6 rounded-xl font-bold text-sm bg-[var(--surface-lowest)] text-[var(--text-main)] hover:bg-[var(--surface-high)] border border-[var(--outline-variant)]/30 transition-all flex items-center gap-2 self-start">
          <Download className="w-5 h-5" /> Export Excel
        </button>
      </div>

      {!hasData ? (
        <div className="bg-[var(--surface-container-highest)] rounded-3xl p-16 border border-dashed border-[var(--outline-variant)]/40 text-center">
          <div className="text-4xl mb-4">📊</div>
          <p className="text-[var(--text-muted)] text-sm font-bold">No transaction data yet.</p>
          <p className="text-[var(--text-muted)] text-xs mt-1">Add transactions to generate your financial reports.</p>
        </div>
      ) : (
        <>

          {/* Metric cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Net Balance',    value: formatCurrency(netBalance),    highlight: netBalance >= 0 },
              { label: 'Savings Rate',   value: `${savingsRate}%` },
              { label: 'Avg Transaction',value: formatCurrency(avgTransaction) },
              { label: 'Expense Ratio',  value: operatingRatio },
            ].map(m => (
              <div key={m.label} className="bg-[var(--surface-container-highest)] p-6 rounded-3xl border border-[var(--outline-variant)]/30">
                <p className="text-[9px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-3">{m.label}</p>
                <p className={`text-2xl font-extrabold font-[var(--font-display)] ${m.highlight === false ? 'text-[var(--error)]' : 'text-[var(--text-main)]'}`}>
                  {m.value}
                </p>
              </div>
            ))}
          </div>

          {/* Net Worth + Category Split */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Net Worth Line Chart */}
            <div className="lg:col-span-2 bg-[var(--surface-lowest)] p-10 border border-[var(--outline-variant)]/30 h-96 flex flex-col rounded-3xl">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-2">Net Worth Progression</h2>
                  <div className="text-4xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]">{formatCurrency(netBalance)}</div>
                </div>
                <div className={`text-[10px] font-bold px-3 py-1.5 flex items-center gap-1.5 uppercase tracking-wider rounded-lg ${netBalance >= 0 ? 'bg-[var(--tertiary)]/15 text-[var(--tertiary)]' : 'bg-[var(--error)]/15 text-[var(--error)]'}`}>
                  {netBalance >= 0 ? '▲ Positive' : '▼ Negative'}
                </div>
              </div>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={netWorthData.length > 0 ? netWorthData : [{month:'–', value:0}]}>
                    <CartesianGrid strokeDasharray="3 6" stroke="var(--outline-variant)" opacity={0.3} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--text-muted)' }} />
                    <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
                    <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--outline-variant)', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold' }} formatter={(v) => [formatCurrency(v), 'Net Worth']} />
                    <Line type="monotone" dataKey="value" stroke="var(--text-main)" strokeWidth={3} dot={false}
                      activeDot={{ r: 5, fill: 'var(--surface)', stroke: 'var(--text-main)', strokeWidth: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category allocation */}
            <div className="bg-[var(--surface-lowest)] p-8 border border-[var(--outline-variant)]/30 h-96 flex flex-col rounded-3xl">
              <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-6">Expense Allocation</h2>
              <div className="flex-1 space-y-3 overflow-auto">
                {categories.slice(0, 7).map(([name, val]) => (
                  <div key={name}>
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--text-main)] mb-1.5">
                      <span>{name}</span>
                      <span className="text-[var(--text-muted)]">{Math.round((val / totalExpCat) * 100)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[var(--surface-container)] rounded-full overflow-hidden">
                      <div className="h-full bg-[var(--primary)] rounded-full" style={{ width: `${(val / totalExpCat) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-[var(--outline-variant)]/30 text-center">
                <div className="text-2xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]">{formatCurrency(totalExpenses)}</div>
                <div className="text-[9px] uppercase tracking-widest font-bold text-[var(--text-muted)] mt-1">Total Expenses</div>
              </div>
            </div>

          </div>

          {/* Income vs Expenses bar chart */}
          <div className="bg-[var(--surface-lowest)] p-10 border border-[var(--outline-variant)]/30 rounded-3xl">
            <div className="flex justify-between items-start mb-10">
              <div>
                <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-2">Monthly Variance</h2>
                <div className="text-2xl font-bold font-[var(--font-display)] text-[var(--text-main)]">Income vs. Spending</div>
              </div>
              <div className="flex gap-6 text-[10px] font-extrabold tracking-widest uppercase">
                <span className="flex items-center gap-2 text-[var(--tertiary)]"><span className="w-2.5 h-2.5 bg-[var(--tertiary)] rounded-[2px] block" /> Income</span>
                <span className="flex items-center gap-2 text-[var(--error)]"><span className="w-2.5 h-2.5 bg-[var(--error)] rounded-[2px] block" /> Expenses</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--text-muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--outline-variant)', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}
                  cursor={{ fill: 'var(--surface-container)', opacity: 0.4 }}
                  formatter={(v) => [formatCurrency(v)]} />
                <Bar dataKey="income"   fill="var(--tertiary)" radius={[4,4,0,0]} barSize={22} name="Income" />
                <Bar dataKey="expenses" fill="var(--error)"    radius={[4,4,0,0]} barSize={22} name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </>
      )}

    </div>
  );
}
