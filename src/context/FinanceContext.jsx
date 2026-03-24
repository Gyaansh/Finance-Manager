import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getElectronAPI } from '../utils/electron';
import { applyTheme } from '../utils/themes';

const FinanceContext = createContext();

const DEFAULT_SETTINGS = {
  userName: '',
  userRole: 'Personal',
  currency: 'INR',
  currencySymbol: '₹',
  avatar: '',
  setupComplete: '0',
};

export function FinanceProvider({ children }) {
  const [transactions,    setTransactions]    = useState([]);
  const [categories,      setCategories]      = useState([]);
  const [paymentMethods,  setPaymentMethods]  = useState([]);
  const [budgets,         setBudgets]         = useState([]);
  const [goals,           setGoals]           = useState([]);
  const [settings,        setSettings]        = useState(() => {
    const saved = localStorage.getItem('finance_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });
  const [loading,         setLoading]         = useState(true);

  const api = getElectronAPI();

  const fetchAll = useCallback(async () => {
    if (!window.electronAPI) { setLoading(false); return; }
    try {
      const [txRes, catRes, pmRes, bdgRes, goalRes, stgRes] = await Promise.all([
        api.getTransactions(),
        api.getCategories(),
        api.getPaymentMethods(),
        api.getBudgets(),
        api.getGoals(),
        api.getSettings(),
      ]);
      setTransactions(txRes?.data   || []);
      setCategories(catRes?.data    || []);
      setPaymentMethods(pmRes?.data || []);
      setBudgets(bdgRes?.data       || []);
      setGoals(goalRes?.data        || []);
      if (stgRes?.success && stgRes?.data && Object.keys(stgRes.data).length > 0) {
        const newSettings = { ...DEFAULT_SETTINGS, ...stgRes.data };
        setSettings(newSettings);
        localStorage.setItem('finance_settings', JSON.stringify(newSettings));
      }
    } catch (e) {
      console.error('[FinanceContext] Failed to fetch data', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { 
    fetchAll();
  }, [fetchAll]);

  // Currency locale map for proper formatting per currency
  const CURRENCY_LOCALE_MAP = {
    INR: { locale: 'en-IN', decimals: 2 },
    USD: { locale: 'en-US', decimals: 2 },
    EUR: { locale: 'de-DE', decimals: 2 },
    GBP: { locale: 'en-GB', decimals: 2 },
    JPY: { locale: 'ja-JP', decimals: 0 },
    AED: { locale: 'ar-AE', decimals: 2 },
  };

  const formatCurrency = (amount) => {
    const sym    = settings?.currencySymbol || '₹';
    const curr   = settings?.currency || 'INR';
    const { locale, decimals } = CURRENCY_LOCALE_MAP[curr] || { locale: 'en-IN', decimals: 2 };
    return `${sym}${parseFloat(amount || 0).toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  };

  const completedTransactions = transactions.filter(t => t.status === 'Completed' || !t.status);
  const totalIncome   = completedTransactions.filter(t => t.type === 'income').reduce((a, t) => a + Math.abs(t.amount), 0);
  const totalExpenses = completedTransactions.filter(t => t.type === 'expense').reduce((a, t) => a + Math.abs(t.amount), 0);
  const netBalance    = totalIncome - totalExpenses;

  const totalPending   = transactions.filter(t => t.status === 'Pending').reduce((a, t) => a + Math.abs(t.amount), 0);
  const totalCancelled = transactions.filter(t => t.status === 'Cancelled').reduce((a, t) => a + Math.abs(t.amount), 0);

  const value = {
    transactions, setTransactions,
    categories,   setCategories,
    paymentMethods,
    budgets,      setBudgets,
    goals,        setGoals,
    settings,     setSettings,
    loading,
    refreshData: fetchAll,
    formatCurrency,
    totalIncome,
    totalExpenses,
    netBalance,
    totalPending,
    totalCancelled,
  };

  return (
    <FinanceContext.Provider value={value}>
      {!loading ? children : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--surface)', color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontSize: '14px', letterSpacing: '0.1em' }}>
          LOADING…
        </div>
      )}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  return useContext(FinanceContext);
}
