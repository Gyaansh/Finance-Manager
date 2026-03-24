import { ipcMain, dialog, app } from 'electron';
import path from 'path';
import { getDb } from '../database/setup.js';
import ExcelJS from 'exceljs';

// ─── Helper: wrap db calls in promises ───────────────────────────────────────
const dbAll  = (db, sql, params = []) => new Promise((res, rej) => db.all(sql, params, (e, r) => e ? rej(e) : res(r)));
const dbGet  = (db, sql, params = []) => new Promise((res, rej) => db.get(sql, params, (e, r) => e ? rej(e) : res(r)));
const dbRun  = (db, sql, params = []) => new Promise((res, rej) => db.run(sql, params, function(e) { e ? rej(e) : res({ id: this.lastID, changes: this.changes }); }));

// ─── Response helpers ─────────────────────────────────────────────────────────
const ok  = (data)  => ({ success: true, data });
const err = (msg)   => ({ success: false, error: msg });

export function setupIpcHandlers(mainWindow) {

  // ============================================================
  // TRANSACTIONS
  // ============================================================

  ipcMain.handle('transaction:getAll', async (_, filters = {}) => {
    const db = getDb();
    let sql = 'SELECT * FROM transactions WHERE 1=1';
    const params = [];
    if (filters.type)     { sql += ' AND type = ?';       params.push(filters.type); }
    if (filters.category) { sql += ' AND category = ?';   params.push(filters.category); }
    if (filters.from)     { sql += ' AND date >= ?';      params.push(filters.from); }
    if (filters.to)       { sql += ' AND date <= ?';      params.push(filters.to); }
    if (filters.search)   { sql += ' AND (description LIKE ? OR category LIKE ?)'; params.push(`%${filters.search}%`, `%${filters.search}%`); }
    sql += ' ORDER BY date DESC, id DESC';
    try { return ok(await dbAll(db, sql, params)); }
    catch(e) { return err(e.message); }
  });

  ipcMain.handle('transaction:create', async (_, tx) => {
    const { date, amount, type, category, description, payment_method, notes, status } = tx;
    if (!date || !amount || !type) return err('Missing required fields');
    const db = getDb();
    try {
      const result = await dbRun(db,
        `INSERT INTO transactions (date, amount, type, category, description, payment_method, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [date, type === 'expense' ? -Math.abs(amount) : Math.abs(amount), type,
         category || 'General', description || '', payment_method || 'Cash',
         notes || '', status || 'Completed']
      );
      return ok({ id: result.id, ...tx });
    } catch(e) { return err(e.message); }
  });

  ipcMain.handle('transaction:update', async (_, tx) => {
    const { id, date, amount, type, category, description, payment_method, notes, status } = tx;
    if (!id) return err('Missing transaction ID');
    const db = getDb();
    try {
      const result = await dbRun(db,
        `UPDATE transactions SET date=?, amount=?, type=?, category=?, description=?, payment_method=?, notes=?, status=?
         WHERE id=?`,
        [date, type === 'expense' ? -Math.abs(amount) : Math.abs(amount), type,
         category, description, payment_method || 'Cash', notes || '', status, id]
      );
      return ok({ changes: result.changes });
    } catch(e) { return err(e.message); }
  });

  ipcMain.handle('transaction:delete', async (_, id) => {
    if (!id) return err('Missing ID');
    const db = getDb();
    try {
      await dbRun(db, 'DELETE FROM transactions WHERE id = ?', [id]);
      return ok({ deleted: id });
    } catch(e) { return err(e.message); }
  });

  // ============================================================
  // CATEGORIES
  // ============================================================

  ipcMain.handle('category:getAll', async (_, type) => {
    const db = getDb();
    let sql = 'SELECT * FROM categories';
    const params = [];
    if (type && type !== 'all') {
      sql += " WHERE type = ? OR type = 'both'"; params.push(type);
    }
    sql += ' ORDER BY is_default DESC, name ASC';
    try { return ok(await dbAll(db, sql, params)); }
    catch(e) { return err(e.message); }
  });

  ipcMain.handle('category:create', async (_, { name, type, icon }) => {
    if (!name) return err('Category name required');
    const db = getDb();
    try {
      const result = await dbRun(db,
        `INSERT INTO categories (name, type, icon, is_default) VALUES (?, ?, ?, 0)`,
        [name.trim(), type || 'both', icon || 'Tag']
      );
      return ok({ id: result.id, name, type, icon });
    } catch(e) {
      if (e.message.includes('UNIQUE')) return err('Category already exists');
      return err(e.message);
    }
  });

  ipcMain.handle('category:delete', async (_, id) => {
    const db = getDb();
    try {
      const cat = await dbGet(db, 'SELECT * FROM categories WHERE id = ?', [id]);
      if (!cat) return err('Category not found');
      if (cat.is_default) return err('Cannot delete a default category');
      await dbRun(db, "UPDATE transactions SET category = 'General' WHERE category = ?", [cat.name]);
      await dbRun(db, 'DELETE FROM categories WHERE id = ?', [id]);
      return ok({ deleted: id });
    } catch(e) { return err(e.message); }
  });

  // ============================================================
  // PAYMENT METHODS
  // ============================================================

  ipcMain.handle('paymentMethod:getAll', async () => {
    const db = getDb();
    try { return ok(await dbAll(db, 'SELECT * FROM payment_methods ORDER BY is_default DESC, name ASC')); }
    catch(e) { return err(e.message); }
  });

  // ============================================================
  // BUDGETS
  // ============================================================

  ipcMain.handle('budget:getAll', async (_, month) => {
    const db = getDb();
    const now = new Date();
    const m = month || `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    try { return ok(await dbAll(db, 'SELECT * FROM budgets WHERE month = ?', [m])); }
    catch(e) { return err(e.message); }
  });

  ipcMain.handle('budget:upsert', async (_, { category, amount, month }) => {
    if (!category || !amount) return err('Category and amount required');
    const db = getDb();
    const now = new Date();
    const m = month || `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    try {
      await dbRun(db,
        `INSERT INTO budgets (category, amount, month) VALUES (?, ?, ?)
         ON CONFLICT(category, month) DO UPDATE SET amount = ?`,
        [category, parseFloat(amount), m, parseFloat(amount)]
      );
      return ok({ category, amount, month: m });
    } catch(e) { return err(e.message); }
  });

  ipcMain.handle('budget:delete', async (_, id) => {
    const db = getDb();
    try {
      await dbRun(db, 'DELETE FROM budgets WHERE id = ?', [id]);
      return ok({ deleted: id });
    } catch(e) { return err(e.message); }
  });

  // ============================================================
  // SAVINGS GOALS
  // ============================================================

  ipcMain.handle('goal:getAll', async () => {
    const db = getDb();
    try { return ok(await dbAll(db, 'SELECT * FROM savings_goals ORDER BY created_at DESC')); }
    catch(e) { return err(e.message); }
  });

  ipcMain.handle('goal:create', async (_, { name, target, deadline, icon, color }) => {
    if (!name || !target) return err('Name and target required');
    const db = getDb();
    try {
      const result = await dbRun(db,
        `INSERT INTO savings_goals (name, target, current, deadline, icon, color) VALUES (?, ?, 0, ?, ?, ?)`,
        [name, parseFloat(target), deadline || null, icon || 'Target', color || 'var(--primary)']
      );
      return ok({ id: result.id, name, target, current: 0, deadline, icon, color });
    } catch(e) { return err(e.message); }
  });

  ipcMain.handle('goal:update', async (_, { id, name, target, current, deadline }) => {
    if (!id) return err('Goal ID required');
    const db = getDb();
    try {
      await dbRun(db,
        `UPDATE savings_goals SET name=?, target=?, current=?, deadline=? WHERE id=?`,
        [name, parseFloat(target), parseFloat(current || 0), deadline || null, id]
      );
      return ok({ id });
    } catch(e) { return err(e.message); }
  });

  ipcMain.handle('goal:delete', async (_, id) => {
    const db = getDb();
    try {
      await dbRun(db, 'DELETE FROM savings_goals WHERE id=?', [id]);
      return ok({ deleted: id });
    } catch(e) { return err(e.message); }
  });

  // ============================================================
  // SETTINGS
  // ============================================================

  ipcMain.handle('settings:getAll', async () => {
    const db = getDb();
    try {
      const rows = await dbAll(db, 'SELECT * FROM settings');
      const settings = {};
      rows.forEach(r => settings[r.key] = r.value);
      return ok(settings);
    } catch(e) { return err(e.message); }
  });

  ipcMain.handle('settings:update', async (_, settingsObj) => {
    const db = getDb();
    try {
      await new Promise((res, rej) => {
        db.serialize(() => {
          const stmt = db.prepare(`INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=?`);
          for (const [k, v] of Object.entries(settingsObj)) stmt.run(k, v, v);
          stmt.finalize(e => e ? rej(e) : res());
        });
      });
      return ok({ updated: true });
    } catch(e) { return err(e.message); }
  });

  // ============================================================
  // DASHBOARD SUMMARY
  // ============================================================

  ipcMain.handle('dashboard:getSummary', async (_, month) => {
    const db = getDb();
    const now = new Date();
    const m = month || `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    const startDate = `${m}-01`;
    const endDate   = `${m}-31`;
    try {
      const [income, expense, recent, topCats] = await Promise.all([
        dbGet(db, `SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE type='income' AND date BETWEEN ? AND ?`, [startDate, endDate]),
        dbGet(db, `SELECT COALESCE(SUM(ABS(amount)),0) as total FROM transactions WHERE type='expense' AND date BETWEEN ? AND ?`, [startDate, endDate]),
        dbAll(db, `SELECT * FROM transactions ORDER BY date DESC, id DESC LIMIT 5`),
        dbAll(db, `SELECT category, SUM(ABS(amount)) as total FROM transactions WHERE type='expense' AND date BETWEEN ? AND ? GROUP BY category ORDER BY total DESC LIMIT 5`, [startDate, endDate]),
      ]);
      return ok({
        totalIncome:   income.total,
        totalExpenses: expense.total,
        netBalance:    income.total - expense.total,
        recentTransactions: recent,
        topCategories: topCats,
        month: m,
      });
    } catch(e) { return err(e.message); }
  });

  // ============================================================
  // EXCEL EXPORT
  // ============================================================

  ipcMain.handle('export:excel', async (_, filters = {}) => {
    const { filePath } = await dialog.showSaveDialog(mainWindow, {
      title:       'Export Finance Data',
      defaultPath: path.join(app.getPath('documents'), `finance-export-${new Date().toISOString().split('T')[0]}.xlsx`),
      filters:     [{ name: 'Excel Files', extensions: ['xlsx'] }],
    });
    if (!filePath) return ok({ canceled: true });

    const db = getDb();
    try {
      const transactions = await dbAll(db, 'SELECT * FROM transactions ORDER BY date DESC');
      const budgets = await dbAll(db, 'SELECT * FROM budgets ORDER BY month DESC, category ASC');

      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Finance Manager';
      workbook.created = new Date();

      // ── Sheet 1: Transactions ───────────────────────────────────────────────
      const txSheet = workbook.addWorksheet('Transactions');
      txSheet.columns = [
        { header: 'Date',           key: 'date',           width: 14 },
        { header: 'Type',           key: 'type',           width: 10 },
        { header: 'Amount',         key: 'amount',         width: 16 },
        { header: 'Category',       key: 'category',       width: 18 },
        { header: 'Description',    key: 'description',    width: 30 },
        { header: 'Payment Method', key: 'payment_method', width: 16 },
        { header: 'Status',         key: 'status',         width: 12 },
        { header: 'Notes',          key: 'notes',          width: 30 },
      ];
      // Style header row
      txSheet.getRow(1).eachCell(cell => {
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1e3a5f' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      });
      txSheet.getRow(1).height = 22;

      let totalIncome = 0, totalExpenses = 0;
      transactions.forEach(tx => {
        const absAmount = Math.abs(tx.amount);
        if (tx.type === 'income') totalIncome += absAmount;
        else totalExpenses += absAmount;
        txSheet.addRow({
          ...tx,
          amount: tx.type === 'income' ? absAmount : -absAmount,
        });
      });

      // Totals row
      const lastRow = txSheet.rowCount + 2;
      txSheet.getCell(`A${lastRow}`).value = 'TOTAL INCOME';
      txSheet.getCell(`C${lastRow}`).value = totalIncome;
      txSheet.getCell(`A${lastRow+1}`).value = 'TOTAL EXPENSES';
      txSheet.getCell(`C${lastRow+1}`).value = totalExpenses;
      txSheet.getCell(`A${lastRow+2}`).value = 'NET BALANCE';
      txSheet.getCell(`C${lastRow+2}`).value = totalIncome - totalExpenses;
      [lastRow, lastRow+1, lastRow+2].forEach(r => {
        txSheet.getRow(r).font = { bold: true };
      });

      // ── Sheet 2: Category Summary ───────────────────────────────────────────
      const catSummary = {};
      transactions.filter(t => t.type === 'expense').forEach(t => {
        catSummary[t.category] = (catSummary[t.category] || 0) + Math.abs(t.amount);
      });
      const catSheet = workbook.addWorksheet('Category Summary');
      catSheet.columns = [
        { header: 'Category', key: 'category', width: 22 },
        { header: 'Total Spent', key: 'total', width: 18 },
      ];
      catSheet.getRow(1).eachCell(cell => {
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1e3a5f' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      });
      Object.entries(catSummary).sort((a,b)=>b[1]-a[1]).forEach(([cat, total]) => {
        catSheet.addRow({ category: cat, total });
      });

      // ── Sheet 3: Budgets ────────────────────────────────────────────────────
      const budgetSheet = workbook.addWorksheet('Budgets');
      budgetSheet.columns = [
        { header: 'Month',    key: 'month',    width: 12 },
        { header: 'Category', key: 'category', width: 22 },
        { header: 'Budget',   key: 'amount',   width: 16 },
      ];
      budgetSheet.getRow(1).eachCell(cell => {
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1e3a5f' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      });
      budgets.forEach(b => budgetSheet.addRow(b));

      await workbook.xlsx.writeFile(filePath);
      return ok({ filePath });
    } catch(e) { return err(e.message); }
  });
}
