import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Target, Home, Plane, Heart, Plus, Pencil, Trash2, X } from 'lucide-react';
import clsx from 'clsx';
import { useFinance } from '../context/FinanceContext';
import { getElectronAPI } from '../utils/electron';

const ICONS = { Home, Plane, Heart, Target };

const ICON_OPTIONS = ['Target', 'Home', 'Plane', 'Heart'];
const COLOR_OPTIONS = [
  { label: 'Blue',  value: 'var(--primary)' },
  { label: 'Green', value: 'var(--tertiary)' },
  { label: 'Red',   value: 'var(--error)' },
  { label: 'White', value: 'var(--text-main)' },
];

const EMPTY_FORM = { name: '', target: '', deadline: '', icon: 'Target', color: 'var(--primary)', current: '' };

export default function Goals() {
  const { goals, settings, refreshData, formatCurrency } = useFinance();
  const api = getElectronAPI();
  const [showModal, setShowModal]   = useState(false);
  const [editGoal,  setEditGoal]    = useState(null);
  const [form,      setForm]        = useState(EMPTY_FORM);
  const [saving,    setSaving]      = useState(false);
  const [deletingId,setDeletingId]  = useState(null);

  const openAdd = () => {
    setEditGoal(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (goal) => {
    setEditGoal(goal);
    setForm({
      name: goal.name, target: goal.target, current: goal.current,
      deadline: goal.deadline || '', icon: goal.icon || 'Target', color: goal.color || 'var(--primary)'
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.target) return;
    setSaving(true);
    if (editGoal) {
      await api.updateGoal({ ...form, id: editGoal.id, target: parseFloat(form.target), current: parseFloat(form.current || 0) });
    } else {
      await api.addGoal({ ...form, target: parseFloat(form.target) });
    }
    await refreshData();
    setSaving(false);
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    setDeletingId(id);
    await api.deleteGoal(id);
    await refreshData();
    setDeletingId(null);
  };

  return (
    <div className="space-y-10 pb-16 animate-fade-in max-w-6xl mx-auto">

      {/* Modal */}
      {showModal && ReactDOM.createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[var(--surface-container-highest)] rounded-3xl w-full max-w-md p-8 border border-[var(--outline-variant)]/30 shadow-2xl mx-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]">
                {editGoal ? 'Edit Goal' : 'New Savings Goal'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-main)]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Goal Name</label>
                <input required type="text" placeholder="e.g. Emergency Fund" value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Target Amount</label>
                  <input required type="number" min="1" step="0.01" placeholder="0.00" value={form.target}
                    onChange={e => setForm({...form, target: e.target.value})}
                    className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border" />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Saved So Far</label>
                  <input type="number" min="0" step="0.01" placeholder="0.00" value={form.current}
                    onChange={e => setForm({...form, current: e.target.value})}
                    className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Deadline (optional)</label>
                <input type="date" value={form.deadline}
                  onChange={e => setForm({...form, deadline: e.target.value})}
                  className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Icon</label>
                  <select value={form.icon} onChange={e => setForm({...form, icon: e.target.value})}
                    className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none">
                    {ICON_OPTIONS.map(i => <option key={i}>{i}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Color</label>
                  <select value={form.color} onChange={e => setForm({...form, color: e.target.value})}
                    className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none">
                    {COLOR_OPTIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" disabled={saving}
                className="w-full py-3.5 rounded-xl font-bold bg-[var(--primary)] text-white hover:opacity-90 transition-opacity mt-2">
                {saving ? 'Saving…' : editGoal ? 'Update Goal' : 'Create Goal'}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase font-extrabold tracking-[0.2em] text-[var(--primary)] mb-2">Future Planning</p>
          <h1 className="text-4xl lg:text-5xl font-extrabold font-[var(--font-display)] text-[var(--text-main)] tracking-tight">Strategic Goals</h1>
        </div>
        <button onClick={openAdd} className="px-6 py-3 rounded-xl font-bold text-sm bg-[var(--primary)] text-white hover:opacity-90 transition-opacity flex items-center gap-2">
          <Plus className="w-5 h-5" /> New Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <button onClick={openAdd} className="w-full bg-transparent border-2 border-dashed border-[var(--outline-variant)] hover:border-[var(--primary)] rounded-3xl p-16 flex flex-col items-center justify-center gap-4 text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors cursor-pointer">
          <div className="w-16 h-16 rounded-full bg-[var(--surface-container-low)] flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <div className="text-center">
            <p className="font-bold text-lg mb-1">No goals yet</p>
            <p className="text-sm opacity-70">Click to create your first savings goal</p>
          </div>
        </button>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {goals.map(goal => {
            const IconComp = ICONS[goal.icon] || Target;
            const percent = goal.target > 0 ? Math.min((goal.current / goal.target) * 100, 100) : 0;
            const isComplete = goal.current >= goal.target;
            const data = [
              { name: 'Done',      value: goal.current > 0 ? goal.current : 0.001 },
              { name: 'Remaining', value: goal.target > goal.current ? goal.target - goal.current : 0 },
            ];
            return (
              <div key={goal.id} className={clsx(
                'bg-[var(--surface-container-highest)] p-8 rounded-3xl border border-[var(--outline-variant)]/30 flex flex-col justify-between hover:-translate-y-1 transition-transform group',
                deletingId === goal.id && 'opacity-40'
              )}>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold font-[var(--font-display)] text-[var(--text-main)]">{goal.name}</h3>
                    {goal.deadline && (
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mt-1 inline-block">
                        Target: {goal.deadline}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(goal)} className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(goal.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--error)] hover:bg-[var(--error)]/10 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="relative w-44 h-44 mx-auto my-4 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data} cx="50%" cy="50%" innerRadius={52} outerRadius={70} startAngle={90} endAngle={-270} dataKey="value" stroke="none">
                        <Cell fill={goal.color || 'var(--primary)'} />
                        <Cell fill="var(--surface-container)" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold font-[var(--font-display)] text-[var(--text-main)]">{percent.toFixed(0)}%</span>
                    <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] tracking-widest mt-1">Achieved</span>
                  </div>
                </div>

                <div className="mt-4 pt-6 border-t border-[var(--outline-variant)]/30">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[9px] uppercase font-extrabold text-[var(--text-muted)] tracking-widest mb-1">Saved</p>
                      <p className="text-lg font-bold font-[var(--font-display)] text-[var(--tertiary)]">{formatCurrency(goal.current)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] uppercase font-extrabold text-[var(--text-muted)] tracking-widest mb-1">Target</p>
                      <p className="text-lg font-bold font-[var(--font-display)] text-[var(--text-main)]">{formatCurrency(goal.target)}</p>
                    </div>
                  </div>
                  {isComplete && (
                    <div className="mt-4 w-full bg-[var(--tertiary)] text-white text-center py-2 rounded-xl text-xs font-bold uppercase tracking-wider">
                      🎉 Goal Completed!
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Add new card */}
          <button onClick={openAdd} className="bg-transparent border-2 border-dashed border-[var(--outline-variant)] hover:border-[var(--primary)] rounded-3xl p-8 flex flex-col items-center justify-center gap-4 text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors cursor-pointer min-h-[360px]">
            <div className="w-14 h-14 rounded-full bg-[var(--surface-container-low)] flex items-center justify-center">
              <Plus className="w-6 h-6" />
            </div>
            <div className="text-center">
              <span className="block font-bold text-base mb-1">New Goal</span>
              <span className="block text-xs opacity-70">Set a financial milestone</span>
            </div>
          </button>
        </div>
      )}

    </div>
  );
}
