export const isElectron = () => {
  return typeof window !== 'undefined' && window.electronAPI !== undefined;
};

const dummyAPI = {
  getTransactions:    async () => ({ success: false, error: 'Not in Electron environment' }),
  addTransaction:     async () => ({ success: false, error: 'Not in Electron environment' }),
  updateTransaction:  async () => ({ success: false, error: 'Not in Electron environment' }),
  deleteTransaction:  async () => ({ success: false, error: 'Not in Electron environment' }),
  getCategories:      async () => ({ success: false, error: 'Not in Electron environment' }),
  addCategory:        async () => ({ success: false, error: 'Not in Electron environment' }),
  deleteCategory:     async () => ({ success: false, error: 'Not in Electron environment' }),
  getPaymentMethods:  async () => ({ success: false, error: 'Not in Electron environment' }),
  getBudgets:         async () => ({ success: false, error: 'Not in Electron environment' }),
  upsertBudget:       async () => ({ success: false, error: 'Not in Electron environment' }),
  deleteBudget:       async () => ({ success: false, error: 'Not in Electron environment' }),
  getGoals:           async () => ({ success: false, error: 'Not in Electron environment' }),
  addGoal:            async () => ({ success: false, error: 'Not in Electron environment' }),
  updateGoal:         async () => ({ success: false, error: 'Not in Electron environment' }),
  deleteGoal:         async () => ({ success: false, error: 'Not in Electron environment' }),
  getSettings:        async () => ({ success: false, error: 'Not in Electron environment' }),
  updateSettings:     async () => ({ success: false, error: 'Not in Electron environment' }),
  getDashboardSummary: async () => ({ success: false, error: 'Not in Electron environment' }),
  exportExcel:        async () => ({ success: false, error: 'Not in Electron environment' }),
};

export const getElectronAPI = () => {
  if (isElectron()) return window.electronAPI;
  console.warn('window.electronAPI is undefined. Are you running in a regular browser instead of Electron?');
  return dummyAPI;
};
