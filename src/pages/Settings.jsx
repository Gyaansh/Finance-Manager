import React, { useState, useEffect, useRef } from 'react';
import { User, Globe, Tag, Plus, Trash2, ShieldAlert, Check, Loader2, Upload, Camera } from 'lucide-react';
import clsx from 'clsx';
import { useFinance } from '../context/FinanceContext';
import { getElectronAPI } from '../utils/electron';
import { themes, applyTheme } from '../utils/themes';

const CURRENCIES = [
  { value: 'INR', symbol: '₹', label: 'INR — Indian Rupee (₹)' },
  { value: 'USD', symbol: '$', label: 'USD — United States Dollar ($)' },
  { value: 'EUR', symbol: '€', label: 'EUR — Euro (€)' },
  { value: 'GBP', symbol: '£', label: 'GBP — British Pound (£)' },
  { value: 'JPY', symbol: '¥', label: 'JPY — Japanese Yen (¥)' },
  { value: 'AED', symbol: 'د.إ', label: 'AED — UAE Dirham (د.إ)' },
];

export default function Settings() {
  const { settings, setSettings, categories, refreshData } = useFinance();
  const api = getElectronAPI();

  const [profile,       setProfile]       = useState({ userName: '', userRole: '', avatar: '' });
  const fileInputRef = useRef(null);
  const [currency,      setCurrency]      = useState('INR');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved,  setProfileSaved]  = useState(false);
  const [savingCurr,    setSavingCurr]    = useState(false);
  const [currSaved,     setCurrSaved]     = useState(false);
  const [savingTheme,   setSavingTheme]   = useState(false);
  const [themeSaved,    setThemeSaved]    = useState(false);

  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState('expense');
  const [addingCat,  setAddingCat]  = useState(false);
  const [catError,   setCatError]   = useState('');

  useEffect(() => {
    if (settings) {
      setProfile({
        userName: settings.userName || '',
        userRole: settings.userRole || '',
        avatar:   settings.avatar   || '',
      });
      setCurrency(settings.currency || 'INR');
    }
  }, [settings]);

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPG, PNG, GIF, WebP, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setProfile(prev => ({ ...prev, avatar: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await api.updateSettings({
        userName: profile.userName,
        userRole: profile.userRole,
        avatar:   profile.avatar,
      });
      await refreshData();
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err) {
      console.error('Failed to save profile', err);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveCurrency = async () => {
    const curr = CURRENCIES.find(c => c.value === currency) || CURRENCIES[0];
    setSavingCurr(true);
    setCurrSaved(false);
    try {
      await api.updateSettings({
        currency:       curr.value,
        currencySymbol: curr.symbol,
      });
      // Optimistically update context immediately so all pages reflect change instantly
      setSettings(prev => ({ ...prev, currency: curr.value, currencySymbol: curr.symbol }));
      // Then do a full refresh to sync everything
      await refreshData();
      setCurrSaved(true);
      setTimeout(() => setCurrSaved(false), 2500);
    } catch (err) {
      console.error('Failed to save currency', err);
    } finally {
      setSavingCurr(false);
    }
  };

  const handleSaveTheme = async (themeId) => {
    setSavingTheme(true);
    setThemeSaved(false);
    try {
      await api.updateSettings({ theme: themeId });
      setSettings(prev => ({ ...prev, theme: themeId }));
      applyTheme(themeId);
      await refreshData();
      setThemeSaved(true);
      setTimeout(() => setThemeSaved(false), 2500);
    } catch (err) {
      console.error('Failed to save theme', err);
    } finally {
      setSavingTheme(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) { setCatError('Name required'); return; }
    setAddingCat(true);
    setCatError('');
    const res = await api.addCategory({ name: newCatName.trim(), type: newCatType });
    if (!res.success) { setCatError(res.error || 'Failed to add'); setAddingCat(false); return; }
    await refreshData();
    setNewCatName('');
    setAddingCat(false);
  };

  const handleDeleteCategory = async (id) => {
    const res = await api.deleteCategory(id);
    if (!res.success) { alert(res.error || 'Failed to delete'); return; }
    await refreshData();
  };

  const userCategories    = categories.filter(c => !c.is_default);
  const defaultCategories = categories.filter(c =>  c.is_default);

  // Check if currency selection differs from saved setting
  const currencyChanged = currency !== (settings?.currency || 'INR');

  return (
    <div className="space-y-10 pb-16 animate-fade-in max-w-5xl mx-auto">

      <div>
        <h1 className="text-4xl font-extrabold font-[var(--font-display)] mb-2 text-[var(--text-main)]">Settings</h1>
        <p className="text-sm text-[var(--text-muted)]">Manage your profile, preferences, categories, and more.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8">

        {/* ── Left column ─────────────────────────────────────────────── */}
        <div className="space-y-8">

          {/* Profile */}
          <section className="bg-[var(--surface-container-highest)] rounded-3xl p-8 border border-[var(--outline-variant)]/30">
            <div className="flex items-center gap-3 mb-8">
              <User className="w-5 h-5 text-[var(--primary)]" />
              <h2 className="text-lg font-extrabold font-[var(--font-display)] text-[var(--text-main)]">User Profile</h2>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              {/* Avatar picker */}
              <div className="flex flex-col items-center gap-3 mb-2">
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarFileChange}
                />
                {/* Clickable avatar circle */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative w-24 h-24 rounded-full cursor-pointer group overflow-hidden border-4 border-[var(--outline-variant)]/30 bg-[var(--surface-container-high)] flex items-center justify-center"
                  title="Click to upload a photo from your computer"
                >
                  {profile.avatar ? (
                    <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl font-extrabold text-[var(--text-main)]">
                      {profile.userName ? profile.userName.charAt(0).toUpperCase() : '?'}
                    </span>
                  )}
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-5 h-5 text-white mb-1" />
                    <span className="text-white text-[10px] font-bold">Change</span>
                  </div>
                </div>
                {/* Upload button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)]/30 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-all"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload from computer
                </button>
                {profile.avatar && (
                  <button
                    type="button"
                    onClick={() => setProfile(prev => ({ ...prev, avatar: '' }))}
                    className="text-[10px] text-[var(--error)] font-bold hover:underline"
                  >
                    Remove photo
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Display Name</label>
                  <input type="text"
                    value={profile.userName}
                    onChange={e => setProfile({...profile, userName: e.target.value})}
                    className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Role / Title</label>
                  <input type="text"
                    value={profile.userRole}
                    onChange={e => setProfile({...profile, userRole: e.target.value})}
                    className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border"
                    placeholder="e.g. Student, Engineer"
                  />
                </div>
              </div>

              <button type="submit" disabled={savingProfile}
                className="px-6 py-3 rounded-xl font-bold text-sm bg-[var(--primary)] text-white hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center gap-2">
                {savingProfile
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                  : profileSaved
                  ? <><Check className="w-4 h-4" /> Saved!</>
                  : 'Save Profile'}
              </button>
            </form>
          </section>

          {/* Categories */}
          <section className="bg-[var(--surface-container-highest)] rounded-3xl p-8 border border-[var(--outline-variant)]/30">
            <div className="flex items-center gap-3 mb-6">
              <Tag className="w-5 h-5 text-[var(--primary)]" />
              <h2 className="text-lg font-extrabold font-[var(--font-display)] text-[var(--text-main)]">Categories</h2>
            </div>

            {/* Add new category */}
            <form onSubmit={handleAddCategory} className="flex gap-3 mb-6">
              <input type="text" value={newCatName} onChange={e => setNewCatName(e.target.value)}
                placeholder="New category name"
                className="flex-1 bg-[var(--surface-container-lowest)] text-sm rounded-xl py-2.5 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border" />
              <select value={newCatType} onChange={e => setNewCatType(e.target.value)}
                className="bg-[var(--surface-container-lowest)] text-sm rounded-xl py-2.5 px-3 outline-none font-bold text-[var(--text-main)] ghost-border appearance-none">
                <option value="expense">Expense</option>
                <option value="income">Income</option>
                <option value="both">Both</option>
              </select>
              <button type="submit" disabled={addingCat}
                className="px-4 py-2.5 rounded-xl font-bold text-sm bg-[var(--primary)] text-white hover:opacity-90 flex items-center gap-1">
                <Plus className="w-4 h-4" />
              </button>
            </form>
            {catError && <p className="text-xs text-[var(--error)] mb-4 font-bold">{catError}</p>}

            {/* User categories */}
            {userCategories.length > 0 && (
              <div className="mb-4">
                <p className="text-[9px] uppercase font-extrabold tracking-widest text-[var(--text-muted)] mb-3">Your Categories</p>
                <div className="space-y-2">
                  {userCategories.map(cat => (
                    <div key={cat.id} className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-[var(--surface-container)] transition-colors group">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[var(--text-main)]">{cat.name}</span>
                        <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] bg-[var(--surface-container)] px-2 py-0.5 rounded-full">{cat.type}</span>
                      </div>
                      <button onClick={() => handleDeleteCategory(cat.id)}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--error)] transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Default categories - read only */}
            <div>
              <p className="text-[9px] uppercase font-extrabold tracking-widest text-[var(--text-muted)] mb-3">Default Categories</p>
              <div className="flex flex-wrap gap-2">
                {defaultCategories.map(cat => (
                  <span key={cat.id} className="inline-flex items-center px-3 py-1.5 bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)]/30 text-[var(--text-muted)] text-[10px] font-bold rounded-full">
                    {cat.name}
                  </span>
                ))}
              </div>
            </div>
          </section>

        </div>

        {/* ── Right column ─────────────────────────────────────────────── */}
        <div className="space-y-8">

          {/* Currency */}
          <section className="bg-[var(--surface-container-highest)] rounded-3xl p-8 border border-[var(--outline-variant)]/30">
            <div className="flex items-center gap-3 mb-6">
              <Globe className="w-5 h-5 text-[var(--primary)]" />
              <h2 className="text-lg font-extrabold font-[var(--font-display)] text-[var(--text-main)]">Currency</h2>
            </div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Base Currency</label>
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value)}
              className="w-full bg-[var(--surface-container-lowest)] text-sm rounded-xl py-3 px-4 outline-none focus:ring-2 ring-[var(--primary)]/30 font-bold text-[var(--text-main)] ghost-border appearance-none mb-4"
            >
              {CURRENCIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>

            <button
              onClick={handleSaveCurrency}
              disabled={savingCurr || (!currencyChanged && !currSaved)}
              className="w-full py-3 rounded-xl font-bold text-sm bg-[var(--primary)] text-white hover:opacity-90 transition-all disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {savingCurr
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                : currSaved
                ? <><Check className="w-4 h-4" /> Currency Saved!</>
                : 'Save Currency'}
            </button>
            {currSaved && (
              <p className="text-[10px] text-[var(--tertiary)] font-bold mt-2 text-center">
                ✓ Currency updated across all pages
              </p>
            )}
            {!currSaved && (
              <p className="text-[10px] text-[var(--text-muted)] mt-2">
                Select a currency and click Save to apply it throughout the app.
              </p>
            )}
          </section>

          {/* Theme Palette */}
          <section className="bg-[var(--surface-container-highest)] rounded-3xl p-8 border border-[var(--outline-variant)]/30">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center">
                <Tag className="w-5 h-5 text-[var(--primary)]" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold font-[var(--font-display)] text-[var(--text-main)]">Application Palette</h2>
                <p className="text-[10px] font-bold text-[var(--text-muted)]">Custom color themes</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {themes.map(t => {
                const isActive = settings?.theme === t.id || (!settings?.theme && t.id === 'default');
                return (
                  <button
                    key={t.id}
                    onClick={() => handleSaveTheme(t.id)}
                    disabled={savingTheme}
                    className={clsx(
                      'flex items-center justify-between p-4 rounded-2xl transition-all border-2 text-left group',
                      isActive ? 'border-[var(--primary)] bg-[var(--primary)]/5' : 'border-transparent bg-[var(--surface-container-lowest)] hover:border-[var(--outline-variant)]/40 hover:bg-[var(--surface-container-low)]'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-1.5">
                        <div className="w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: t.colors.primary }} />
                        <div className="w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: t.colors.tertiary }} />
                        <div className="w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: t.colors.surfaceContainer }} />
                      </div>
                      <span className={clsx('font-bold text-sm ml-2', isActive ? 'text-[var(--primary)]' : 'text-[var(--text-main)]')}>{t.name}</span>
                    </div>
                    {isActive ? (
                      <div className="w-5 h-5 rounded-full bg-[var(--primary)] flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-[var(--outline-variant)]/30 group-hover:border-[var(--outline-variant)]" />
                    )}
                  </button>
                );
              })}
            </div>
            
            {themeSaved && (
              <p className="text-[10px] text-[var(--tertiary)] font-bold mt-4 text-center animate-fade-in">
                Applied theme successfully
              </p>
            )}
          </section>

          {/* About */}
          <section className="bg-[var(--surface-container-highest)] rounded-3xl p-8 border border-[var(--outline-variant)]/30">
            <h2 className="text-lg font-extrabold font-[var(--font-display)] text-[var(--text-main)] mb-4">About</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)] font-medium">App</span>
                <span className="font-bold text-[var(--text-main)]">Finance Manager</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)] font-medium">Version</span>
                <span className="font-bold text-[var(--text-main)]">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)] font-medium">Storage</span>
                <span className="font-bold text-[var(--tertiary)]">Local SQLite</span>
              </div>
            </div>
          </section>

          {/* Danger Zone */}
          <section className="bg-[var(--error)]/5 rounded-3xl p-8 border border-[var(--error)]/20">
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert className="w-5 h-5 text-[var(--error)]" />
              <h2 className="text-base font-extrabold font-[var(--font-display)] text-[var(--error)]">Danger Zone</h2>
            </div>
            <p className="text-sm text-[var(--text-muted)] mb-5">Permanently erase all local data. This cannot be undone.</p>
            <button
              onClick={() => {
                if (window.confirm('Are you sure? This will delete ALL your data.')) {
                  alert('Please manually delete the SQLite database file from the app data folder.');
                }
              }}
              className="px-5 py-2.5 rounded-xl font-bold text-sm border border-[var(--error)] text-[var(--error)] hover:bg-[var(--error)] hover:text-white transition-all"
            >
              Clear All Data
            </button>
          </section>

        </div>
      </div>
    </div>
  );
}
