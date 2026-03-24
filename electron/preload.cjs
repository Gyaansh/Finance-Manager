const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Transactions
  getTransactions:    (filters)   => ipcRenderer.invoke('transaction:getAll', filters),
  addTransaction:     (tx)        => ipcRenderer.invoke('transaction:create', tx),
  updateTransaction:  (tx)        => ipcRenderer.invoke('transaction:update', tx),
  deleteTransaction:  (id)        => ipcRenderer.invoke('transaction:delete', id),

  // Categories
  getCategories:      (type)      => ipcRenderer.invoke('category:getAll', type),
  addCategory:        (cat)       => ipcRenderer.invoke('category:create', cat),
  deleteCategory:     (id)        => ipcRenderer.invoke('category:delete', id),

  // Payment Methods
  getPaymentMethods:  ()          => ipcRenderer.invoke('paymentMethod:getAll'),

  // Budgets
  getBudgets:         (month)     => ipcRenderer.invoke('budget:getAll', month),
  upsertBudget:       (budget)    => ipcRenderer.invoke('budget:upsert', budget),
  deleteBudget:       (id)        => ipcRenderer.invoke('budget:delete', id),

  // Savings Goals
  getGoals:           ()          => ipcRenderer.invoke('goal:getAll'),
  addGoal:            (goal)      => ipcRenderer.invoke('goal:create', goal),
  updateGoal:         (goal)      => ipcRenderer.invoke('goal:update', goal),
  deleteGoal:         (id)        => ipcRenderer.invoke('goal:delete', id),

  // Settings
  getSettings:        ()          => ipcRenderer.invoke('settings:getAll'),
  updateSettings:     (settings)  => ipcRenderer.invoke('settings:update', settings),

  // Dashboard
  getDashboardSummary: (month)    => ipcRenderer.invoke('dashboard:getSummary', month),

  // Export
  exportExcel:        (filters)   => ipcRenderer.invoke('export:excel', filters),
});
