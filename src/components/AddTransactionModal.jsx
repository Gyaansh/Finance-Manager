import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useFinance } from '../context/FinanceContext';
import { getElectronAPI } from '../utils/electron';
import { X } from 'lucide-react';
import clsx from 'clsx';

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

export default function AddTransactionModal({ isOpen, onClose, editTransaction = null }) {
  const { refreshData, categories, paymentMethods } = useFinance();
  const api = getElectronAPI();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!editTransaction;

  useEffect(() => {
    if (isOpen) {
      if (editTransaction) {
        setForm({
          date:           editTransaction.date || EMPTY_FORM.date,
          amount:         Math.abs(editTransaction.amount) || '',
          type:           editTransaction.type || 'expense',
          category:       editTransaction.category || 'General',
          description:    editTransaction.description || '',
          payment_method: editTransaction.payment_method || 'Cash',
          notes:          editTransaction.notes || '',
          status:         editTransaction.status || 'Completed',
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setError('');
    }
  }, [isOpen, editTransaction]);

  const filteredCategories = categories.filter(c =>
    c.type === form.type || c.type === 'both'
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      setError('Amount must be greater than 0'); return;
    }
    if (!form.description.trim()) {
      setError('Description is required'); return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = { ...form, amount: parseFloat(form.amount) };
      let result;
      if (isEditing) {
        result = await api.updateTransaction({ ...payload, id: editTransaction.id });
      } else {
        result = await api.addTransaction(payload);
      }
      if (!result.success) { setError(result.error || 'Failed to save'); return; }
      await refreshData();
      onClose();
    } catch (err) {
      setError(err.message || 'Unexpected error');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-[var(--surface-container-highest)] rounded-3xl w-full max-w-lg p-8 border border-[var(--outline-variant)]/30 shadow-2xl mx-4 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]">
              {isEditing ? 'Edit Transaction' : 'Add Transaction'}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 font-medium">
              {isEditing ? 'Update your transaction details' : 'Record a new income or expense'}
            </p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--surface-container)] transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Type Toggle */}
        <div className="flex rounded-2xl overflow-hidden bg-[var(--surface-container-lowest)] p-1 mb-6 ghost-border">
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
              )}
            >
              {t === 'income' ? '+ Income' : '− Expense'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
                className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none"
              >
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
              className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none"
            >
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
              className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none"
            >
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

          {error && (
            <div className="rounded-xl bg-[var(--error)]/10 border border-[var(--error)]/30 px-4 py-3 text-xs font-bold text-[var(--error)]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className={clsx(
              'w-full mt-2 py-4 rounded-xl font-extrabold text-sm tracking-wider transition-all',
              form.type === 'income'
                ? 'bg-[var(--tertiary)] hover:opacity-90 text-white'
                : 'bg-[var(--primary)] hover:opacity-90 text-white',
              saving && 'opacity-60 cursor-not-allowed'
            )}
          >
            {saving ? 'Saving...' : isEditing ? 'Update Transaction' : 'Save Transaction'}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}
