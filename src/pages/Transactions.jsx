import React, { useState, useMemo, useEffect } from 'react';
import clsx from 'clsx';
import { Pencil, Trash2, Plus, Download, Search, X, Check, Loader2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { getElectronAPI } from '../utils/electron';
import { useSearchParams } from 'react-router-dom';

const EMPTY_FORM = {
  date: new Date().toISOString().split('T')[0],
  amount: '',
  type: 'expense',
  category: 'General',
  description: '',
  payment_method: 'Cash',
  notes: '',
  status: 'Completed',
};

export default function Transactions() {
  const { transactions, categories, paymentMethods, refreshData, formatCurrency } = useFinance();
  const api = getElectronAPI();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  // ── Form state ────────────────────────────────────────────────
  const [formOpen,   setFormOpen]   = useState(false);
  const [editTx,     setEditTx]     = useState(null);
  const [form,       setForm]       = useState(EMPTY_FORM);
  const [saving,     setSaving]     = useState(false);
  const [formError,  setFormError]  = useState('');
  const [formSaved,  setFormSaved]  = useState(false);

  // ── List state ────────────────────────────────────────────────
  const [filterType, setFilterType] = useState('all');
  const [filterCat,  setFilterCat]  = useState('all');
  const [search,     setSearch]     = useState(initialSearch);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const s = searchParams.get('search');
    if (s !== null) setSearch(s);
  }, [searchParams]);

  const isEditing = !!editTx;

  // Sync form when opening add or edit
  useEffect(() => {
    if (formOpen) {
      if (editTx) {
        setForm({
          date:           editTx.date           || EMPTY_FORM.date,
          amount:         Math.abs(editTx.amount) || '',
          type:           editTx.type           || 'expense',
          category:       editTx.category       || 'General',
          description:    editTx.description    || '',
          payment_method: editTx.payment_method || 'Cash',
          notes:          editTx.notes          || '',
          status:         editTx.status         || 'Completed',
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setFormError('');
      setFormSaved(false);
    }
  }, [formOpen, editTx]);

  const filteredCategories = categories.filter(c =>
    c.type === form.type || c.type === 'both'
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      setFormError('Amount must be greater than 0'); return;
    }
    if (!form.description.trim()) {
      setFormError('Description is required'); return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...form, amount: parseFloat(form.amount) };
      let result;
      if (isEditing) {
        result = await api.updateTransaction({ ...payload, id: editTx.id });
      } else {
        result = await api.addTransaction(payload);
      }
      if (!result.success) { setFormError(result.error || 'Failed to save'); return; }
      await refreshData();
      setFormSaved(true);
      setTimeout(() => {
        setFormSaved(false);
        setFormOpen(false);
        setEditTx(null);
      }, 900);
    } catch (err) {
      setFormError(err.message || 'Unexpected error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (tx) => {
    setEditTx(tx);
    setFormOpen(true);
  };

  const handleClose = () => {
    setFormOpen(false);
    setEditTx(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    setDeletingId(id);
    const res = await api.deleteTransaction(id);
    if (!res?.success) alert(res?.error || 'Failed to delete');
    await refreshData();
    setDeletingId(null);
  };

  const handleExport = async () => {
    await api.exportExcel();
  };

  const filtered = useMemo(() => {
    return transactions.filter(tx => {
      if (filterType !== 'all' && tx.type !== filterType) return false;
      if (filterCat  !== 'all' && tx.category !== filterCat) return false;
      if (search && !tx.description?.toLowerCase().includes(search.toLowerCase())
                 && !tx.category?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [transactions, filterType, filterCat, search]);

  const allCategories = [...new Set(transactions.map(t => t.category))].filter(Boolean);

  return (
    <div className="flex h-full gap-0 animate-fade-in" style={{ height: 'calc(100vh - 72px)', marginTop: '-32px', marginLeft: '-32px', marginRight: '-32px' }}>

      {/* ── Left: Transaction List ────────────────────────────────── */}
      <div className={clsx(
        'flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out overflow-hidden',
        formOpen ? 'opacity-100' : 'opacity-100'
      )}>
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-full space-y-6 pb-8">

            {/* Header */}
            <div className="flex items-end justify-between">
              <div>
                <h1 className="text-4xl font-extrabold font-[var(--font-display)] mb-1 text-[var(--text-main)]">Transactions</h1>
                <p className="text-sm text-[var(--text-muted)]">{filtered.length} of {transactions.length} entries</p>
              </div>
              <div className="flex gap-3">
                <button onClick={handleExport}
                  className="px-4 py-2.5 rounded-xl font-bold text-sm bg-[var(--surface-container)] text-[var(--text-main)] hover:bg-[var(--surface-high)] transition-colors ghost-border flex items-center gap-2">
                  <Download className="w-4 h-4" /> Export
                </button>
                <button
                  onClick={() => { setEditTx(null); setFormOpen(true); }}
                  className={clsx(
                    'px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2',
                    formOpen && !isEditing
                      ? 'bg-[var(--surface-container)] text-[var(--text-muted)] ghost-border'
                      : 'bg-[var(--primary)] text-white hover:opacity-90'
                  )}>
                  <Plus className="w-4 h-4" />
                  {formOpen && !isEditing ? 'Form Open' : 'Add Transaction'}
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder="Search transactions…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-2.5 pl-9 pr-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-medium text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 ghost-border"
                />
              </div>
              <div className="flex rounded-xl overflow-hidden ghost-border bg-[var(--surface-container-lowest)]">
                {['all','income','expense'].map(t => (
                  <button key={t} onClick={() => setFilterType(t)}
                    className={clsx('px-4 py-2.5 text-xs font-bold capitalize transition-colors',
                      filterType===t ? 'bg-[var(--primary)] text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]')}>
                    {t}
                  </button>
                ))}
              </div>
              <select
                value={filterCat}
                onChange={e => setFilterCat(e.target.value)}
                className="bg-[var(--surface-container-lowest)] text-sm rounded-xl py-2.5 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none">
                <option value="all">All Categories</option>
                {allCategories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Table */}
            <div className="bg-[var(--surface-container-highest)] rounded-3xl border border-[var(--outline-variant)]/30 overflow-hidden">
              <div className="grid grid-cols-[1.2fr_2.5fr_1.5fr_1.2fr_1.4fr_1fr_auto] px-6 py-4 text-[9px] font-extrabold uppercase tracking-[0.18em] text-[var(--text-muted)] border-b border-[var(--outline-variant)]/30">
                <div>Date</div><div>Description</div><div>Category</div>
                <div>Method</div><div className="text-right">Amount</div>
                <div className="text-center">Status</div><div className="text-right">Actions</div>
              </div>
              <div className="divide-y divide-[var(--outline-variant)]/10">
                {filtered.length === 0 ? (
                  <div className="text-center text-[var(--text-muted)] text-sm py-16">
                    <div className="text-4xl mb-4">📋</div>
                    {transactions.length === 0
                      ? 'No transactions yet. Use the form to add one!'
                      : 'No transactions match your filters.'}
                  </div>
                ) : (
                  filtered.map(tx => (
                    <div key={tx.id} className={clsx(
                      'grid grid-cols-[1.2fr_2.5fr_1.5fr_1.2fr_1.4fr_1fr_auto] items-center px-6 py-4',
                      'hover:bg-[var(--surface-container-lowest)] transition-colors group',
                      deletingId === tx.id && 'opacity-40',
                      editTx?.id === tx.id && 'bg-[var(--primary)]/5 ring-1 ring-inset ring-[var(--primary)]/20'
                    )}>
                      <div className="text-xs font-bold text-[var(--text-muted)]">{tx.date}</div>
                      <div>
                        <div className="font-bold text-sm text-[var(--text-main)] leading-tight">{tx.description}</div>
                        {tx.notes && <div className="text-[10px] text-[var(--text-muted)] mt-0.5 truncate max-w-[180px]">{tx.notes}</div>}
                      </div>
                      <div>
                        <span className="inline-flex items-center px-2.5 py-1 bg-[var(--surface-container)] border border-[var(--outline-variant)]/30 text-[var(--text-main)] text-[10px] font-bold rounded-full">
                          {tx.category}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-[var(--text-muted)]">{tx.payment_method || '—'}</div>
                      <div className={clsx(
                        'text-right font-extrabold font-[var(--font-display)] text-base',
                        tx.type === 'income' ? 'text-[var(--tertiary)]' : 'text-[var(--text-main)]'
                      )}>
                        {tx.type === 'income' ? '+' : '−'}{formatCurrency(Math.abs(tx.amount))}
                      </div>
                      <div className="text-center">
                        <span className={clsx(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider',
                          tx.status === 'Completed' ? 'bg-[var(--tertiary)]/10 text-[var(--tertiary)]'
                          : tx.status === 'Pending'  ? 'bg-amber-500/10 text-amber-500'
                          : 'bg-[var(--error)]/10 text-[var(--error)]'
                        )}>
                          <span className={clsx('w-1 h-1 rounded-full',
                            tx.status === 'Completed' ? 'bg-[var(--tertiary)]'
                            : tx.status === 'Pending'  ? 'bg-amber-500'
                            : 'bg-[var(--error)]'
                          )} />
                          {tx.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(tx)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(tx.id)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--error)] hover:bg-[var(--error)]/10 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Right: Full-page Form Panel ───────────────────────────── */}
      <div className={clsx(
        'flex-shrink-0 overflow-y-auto border-l border-[var(--outline-variant)]/20',
        'bg-[var(--surface-container-highest)] transition-all duration-300 ease-in-out',
        formOpen ? 'w-[420px] opacity-100' : 'w-0 opacity-0 pointer-events-none'
      )}>
        {formOpen && (
          <div className="p-8 min-h-full flex flex-col">

            {/* Panel header */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <h2 className="text-2xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]">
                  {isEditing ? 'Edit Transaction' : 'New Transaction'}
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-1 font-medium">
                  {isEditing ? 'Update the transaction details below' : 'Fill in the details to record a new entry'}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--surface-container)] transition-all flex-shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Type Toggle */}
            <div className="flex rounded-2xl overflow-hidden bg-[var(--surface-container)] p-1 mb-6 ghost-border">
              {['expense', 'income'].map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm({ ...form, type: t, category: 'General' })}
                  className={clsx(
                    'flex-1 py-2.5 text-sm font-bold rounded-xl transition-all capitalize',
                    form.type === t
                      ? t === 'income'
                        ? 'bg-[var(--tertiary)] text-white shadow'
                        : 'bg-[var(--error)] text-white shadow'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  )}>
                  {t === 'income' ? '+ Income' : '− Expense'}
                </button>
              ))}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 flex-1 flex flex-col">

              {/* Amount */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Amount</label>
                <input
                  type="number" step="0.01" min="0.01" required
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="w-full bg-[var(--surface-container-lowest)] text-xl rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-extrabold font-[var(--font-display)] text-[var(--text-main)] ghost-border"
                  placeholder="0.00"
                />
              </div>

              {/* Date + Status */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Date</label>
                  <input
                    type="date" required
                    value={form.date}
                    onChange={e => setForm({ ...form, date: e.target.value })}
                    className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}
                    className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none">
                    <option>Completed</option>
                    <option>Pending</option>
                    <option>Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none">
                  {filteredCategories.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                  {filteredCategories.length === 0 && <option value="General">General</option>}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Description</label>
                <input
                  type="text" required
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border"
                  placeholder="What was this for?"
                />
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Payment Method</label>
                <select
                  value={form.payment_method}
                  onChange={e => setForm({ ...form, payment_method: e.target.value })}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none">
                  {paymentMethods.map(pm => (
                    <option key={pm.id} value={pm.name}>{pm.name}</option>
                  ))}
                  {paymentMethods.length === 0 && <option value="Cash">Cash</option>}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Notes (optional)</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-medium text-[var(--text-main)] ghost-border resize-none"
                  placeholder="Any additional notes..."
                />
              </div>

              {formError && (
                <div className="rounded-xl bg-[var(--error)]/10 border border-[var(--error)]/30 px-4 py-3 text-xs font-bold text-[var(--error)]">
                  {formError}
                </div>
              )}

              {/* Submit */}
              <div className="mt-auto pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={saving || formSaved}
                  className={clsx(
                    'w-full py-4 rounded-xl font-extrabold text-sm tracking-wider transition-all flex items-center justify-center gap-2',
                    formSaved
                      ? 'bg-[var(--tertiary)] text-white'
                      : form.type === 'income'
                      ? 'bg-[var(--tertiary)] hover:opacity-90 text-white'
                      : 'bg-[var(--primary)] hover:opacity-90 text-white',
                    (saving || formSaved) && 'opacity-80 cursor-not-allowed'
                  )}>
                  {saving
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                    : formSaved
                    ? <><Check className="w-4 h-4" /> Saved!</>
                    : isEditing ? 'Update Transaction' : 'Save Transaction'}
                </button>
                {isEditing && (
                  <button type="button" onClick={handleClose}
                    className="w-full py-3 rounded-xl font-bold text-sm text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--surface-container)] transition-all ghost-border">
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>

    </div>
  );
}
