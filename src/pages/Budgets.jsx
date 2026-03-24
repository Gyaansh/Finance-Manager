import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { AlertCircle, Plus, X, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { useFinance } from '../context/FinanceContext';
import { getElectronAPI } from '../utils/electron';

export default function Budgets() {
  const { transactions, budgets, categories, refreshData, formatCurrency } = useFinance();
  const api = getElectronAPI();
  const [showModal, setShowModal]   = useState(false);
  
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;

  const [form,      setForm]        = useState({ category: '', amount: '', month: currentMonthStr });
  const [saving,    setSaving]      = useState(false);
  const [error,     setError]       = useState('');

  // Compute actual spending per category this month
  const monthStr = currentMonthStr;
  const categorySpending = {};
  transactions.filter(t => {
    if (t.type !== 'expense') return false;
    if (!t.date) return false;
    const [y, m] = t.date.split('-');
    return `${y}-${m}` === monthStr;
  }).forEach(tx => {
    const cat = tx.category || 'General';
    categorySpending[cat] = (categorySpending[cat] || 0) + Math.abs(tx.amount);
  });

  const budgetRows = budgets.map(b => ({
    id:      b.id,
    name:    b.category,
    spent:   categorySpending[b.category] || 0,
    limit:   parseFloat(b.amount),
  }));

  const totalSpent = budgetRows.reduce((a, r) => a + r.spent, 0);
  const totalLimit = budgetRows.reduce((a, r) => a + r.limit, 0);
  const overallPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

  const expenseCategories = categories.filter(c => c.type === 'expense' || c.type === 'both');

  const handleAddBudget = async (e) => {
    e.preventDefault();
    if (!form.category || !form.amount || parseFloat(form.amount) <= 0) {
      setError('Category and a valid amount are required'); return;
    }
    setSaving(true); setError('');
    try {
      const res = await api.upsertBudget({ 
        category: form.category, 
        amount: parseFloat(form.amount), 
        month: form.month 
      });
      if (!res.success) { setError(res.error || 'Failed to save budget'); setSaving(false); return; }
      await refreshData();
      setSaving(false);
      setShowModal(false);
      setForm({ category: '', amount: '', month: currentMonthStr });
    } catch (err) {
      setError(err.message || 'Unexpected error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this budget?')) return;
    const res = await api.deleteBudget(id);
    if (!res?.success) alert(res?.error || 'Failed to delete');
    await refreshData();
  };

  return (
    <div className="space-y-10 pb-16 animate-fade-in max-w-6xl mx-auto">

      {/* Modal */}
      {showModal && ReactDOM.createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[var(--surface-container-highest)] rounded-3xl w-full max-w-md p-8 border border-[var(--outline-variant)]/30 shadow-2xl mx-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]">Set Budget</h2>
              <button onClick={() => setShowModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-main)]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[var(--text-muted)] mb-6 font-medium">Budget for <strong>{now.toLocaleString('default', { month: 'long', year: 'numeric' })}</strong>. If a budget for this category already exists, it will be updated.</p>
            <form onSubmit={handleAddBudget} className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Category</label>
                <select required value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none">
                  <option value="">Select category…</option>
                  {expenseCategories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Monthly Limit</label>
                <input required type="number" min="1" step="0.01" placeholder="0.00" value={form.amount}
                  onChange={e => setForm({...form, amount: e.target.value})}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border" />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Month</label>
                <input required type="month" value={form.month}
                  onChange={e => setForm({...form, month: e.target.value})}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border" />
              </div>
              {error && <p className="text-xs text-[var(--error)] font-bold">{error}</p>}
              <button type="submit" disabled={saving}
                className="w-full py-3.5 rounded-xl font-bold bg-[var(--primary)] text-white hover:opacity-90 transition-opacity">
                {saving ? 'Saving…' : 'Save Budget'}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase font-extrabold tracking-[0.2em] text-[var(--primary)] mb-2">Allocation Engine</p>
          <h1 className="text-4xl lg:text-5xl font-extrabold font-[var(--font-display)] text-[var(--text-main)] tracking-tight">Active Budgets</h1>
          <p className="text-sm text-[var(--text-muted)] mt-2">{now.toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
        </div>
        <button onClick={() => setShowModal(true)} className="px-6 py-3 rounded-xl font-bold text-sm bg-[var(--primary)] text-white hover:opacity-90 transition-opacity flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add Budget
        </button>
      </div>

      {budgetRows.length === 0 ? (
        <button onClick={() => setShowModal(true)} className="w-full bg-transparent border-2 border-dashed border-[var(--outline-variant)] hover:border-[var(--primary)] rounded-3xl p-16 flex flex-col items-center justify-center gap-4 text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors cursor-pointer">
          <div className="text-4xl mb-2">💰</div>
          <div className="text-center">
            <p className="font-bold text-lg mb-1">No budgets set</p>
            <p className="text-sm opacity-70">Click to set your first monthly budget</p>
          </div>
        </button>
      ) : (
        <>
          {/* Overview */}
          <div className="bg-[var(--surface-lowest)] p-10 shadow-[0_4px_40px_rgba(0,0,0,0.02)] border border-[var(--outline-variant)]/30 rounded-3xl flex flex-col md:flex-row items-center gap-12">
            <div className="w-full md:w-1/3 space-y-3">
              <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)]">Total This Month</h3>
              <div className="text-5xl font-extrabold font-[var(--font-display)] text-[var(--text-main)] tracking-tight">
                {formatCurrency(totalSpent)}
              </div>
              <p className="text-sm font-bold text-[var(--text-muted)]">of {formatCurrency(totalLimit)} budgeted</p>
              <div className="mt-6 pt-6 border-t border-[var(--outline-variant)]/30">
                <div className="flex justify-between text-xs font-bold text-[var(--text-main)] mb-2">
                  <span>Overall Usage</span>
                  <span className={overallPct > 100 ? 'text-[var(--error)]' : 'text-[var(--text-main)]'}>{overallPct.toFixed(1)}%</span>
                </div>
                <div className="w-full h-3 bg-[var(--surface-container-low)] rounded-full overflow-hidden">
                  <div className={clsx('h-full rounded-full transition-all duration-1000', overallPct > 100 ? 'bg-[var(--error)]' : 'bg-[var(--primary)]')}
                    style={{ width: `${Math.min(overallPct, 100)}%` }} />
                </div>
              </div>
            </div>
            <div className="w-full md:w-2/3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetRows} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--text-muted)', letterSpacing: 1 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--text-muted)' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--outline-variant)', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }} cursor={{ fill: 'var(--surface-container-low)', opacity: 0.5 }} />
                  <Bar dataKey="limit" fill="var(--surface-container)" radius={[4,4,0,0]} barSize={28} name="Budget" />
                  <Bar dataKey="spent" radius={[4,4,0,0]} barSize={28} name="Spent">
                    {budgetRows.map((r, i) => <Cell key={i} fill={r.spent > r.limit ? 'var(--error)' : 'var(--primary)'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detail cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {budgetRows.map((row) => {
              const pct     = row.limit > 0 ? (row.spent / row.limit) * 100 : 0;
              const isOver  = pct > 100;
              return (
                <div key={row.id} className="bg-[var(--surface-container-highest)] p-6 rounded-3xl border border-[var(--outline-variant)]/30 flex flex-col gap-4 group hover:bg-[var(--surface-lowest)] transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-lg text-[var(--text-main)]">{row.name}</span>
                    <div className="flex items-center gap-2">
                      {isOver && (
                        <span className="bg-[var(--error)]/10 text-[var(--error)] text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Over limit
                        </span>
                      )}
                      <button onClick={() => handleDelete(row.id)}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--error)] hover:bg-[var(--error)]/10 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-2xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]">{formatCurrency(row.spent)}</span>
                      <span className="text-xs font-bold text-[var(--text-muted)]">of {formatCurrency(row.limit)}</span>
                    </div>
                    <div className="w-full h-2 bg-[var(--surface-container)] rounded-full overflow-hidden">
                      <div className={clsx('h-full rounded-full transition-all duration-700', isOver ? 'bg-[var(--error)]' : 'bg-[var(--primary)]')}
                        style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                    <p className="text-[10px] text-[var(--text-muted)] mt-1.5 font-bold">
                      {isOver
                        ? `${formatCurrency(row.spent - row.limit)} over budget`
                        : `${formatCurrency(row.limit - row.spent)} remaining`}
                    </p>
                  </div>
                </div>
              );
            })}

            <button onClick={() => setShowModal(true)} className="bg-transparent border-2 border-dashed border-[var(--outline-variant)] hover:border-[var(--primary)] rounded-3xl p-6 flex flex-col items-center justify-center gap-3 text-[var(--text-muted)] hover:text-[var(--primary)] transition-all min-h-[140px]">
              <Plus className="w-8 h-8" />
              <span className="font-bold text-sm uppercase tracking-wider">Add Budget</span>
            </button>
          </div>
        </>
      )}

    </div>
  );
}
