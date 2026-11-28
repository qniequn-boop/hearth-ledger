// Realistic household budget dataset & localStorage state store for HearthLedger.

const STORE_KEY = 'hearth_ledger_state_v1';

export const CATEGORY_META = {
  Housing:       { color: '#25644a', bucket: 'Needs' },
  Groceries:     { color: '#4d9078', bucket: 'Needs' },
  Utilities:     { color: '#355070', bucket: 'Needs' },
  Childcare:     { color: '#6d597a', bucket: 'Needs' },
  Transport:     { color: '#b56576', bucket: 'Needs' },
  Dining:        { color: '#d48c2c', bucket: 'Wants' },
  Subscriptions: { color: '#e07a5f', bucket: 'Wants' },
  Health:        { color: '#52796f', bucket: 'Needs' },
};

export function createInitialState() {
  return {
    activeMonth: '2026-11',
    envelopes: {
      Housing: 2150,
      Groceries: 860,
      Utilities: 340,
      Childcare: 780,
      Transport: 420,
      Dining: 380,
      Subscriptions: 150,
      Health: 340,
    },
    bills: [
      { id: 'b1', name: 'Mortgage — Maple St Home', due: 'Nov 01', amount: 2150, category: 'Housing', paid: true },
      { id: 'b2', name: 'Oakridge Preschool Tuition', due: 'Nov 05', amount: 780, category: 'Childcare', paid: true },
      { id: 'b3', name: 'City Electric & Gas', due: 'Nov 18', amount: 186, category: 'Utilities', paid: true },
      { id: 'b4', name: 'Fiber Internet 1Gbps', due: 'Nov 24', amount: 74, category: 'Utilities', paid: true },
      { id: 'b5', name: 'Family Auto Insurance', due: 'Nov 30', amount: 168, category: 'Transport', paid: false },
    ],
    goals: [
      { id: 'g1', name: '6-Month Emergency Fund', target: 24000, saved: 18400, monthly: 650, due: 'Aug 2027' },
      { id: 'g2', name: 'Roof & HVAC Sinking Fund', target: 6000, saved: 4200, monthly: 225, due: 'Jul 2027' },
      { id: 'g3', name: 'Summer National Parks Trip', target: 3600, saved: 2150, monthly: 240, due: 'Jun 2027' },
      { id: 'g4', name: 'Maya 529 Education Fund', target: 15000, saved: 9800, monthly: 300, due: 'Sep 2028' },
      { id: 'g5', name: 'Holiday & Family Gifts', target: 900, saved: 740, monthly: 160, due: 'Dec 2026' },
      { id: 'g6', name: 'Annual Property Tax Buffer', target: 3200, saved: 2680, monthly: 260, due: 'Jan 2027' },
    ],
    transactions: [
      { id: 't01', month: '2026-11', date: '2026-11-01', merchant: 'Rivera Biweekly Payroll (Elena)', category: 'Income', type: 'income', amount: 2450 },
      { id: 't02', month: '2026-11', date: '2026-11-01', merchant: 'First Heritage Mortgage', category: 'Housing', type: 'expense', amount: 2150 },
      { id: 't03', month: '2026-11', date: '2026-11-03', merchant: 'Trader Joe’s Weekly Produce', category: 'Groceries', type: 'expense', amount: 194 },
      { id: 't04', month: '2026-11', date: '2026-11-05', merchant: 'Oakridge Preschool', category: 'Childcare', type: 'expense', amount: 780 },
      { id: 't05', month: '2026-11', date: '2026-11-06', merchant: 'Rivera Biweekly Payroll (Marco)', category: 'Income', type: 'income', amount: 1475 },
      { id: 't06', month: '2026-11', date: '2026-11-08', merchant: 'Costco Bulk Pantry & Diapers', category: 'Groceries', type: 'expense', amount: 268 },
      { id: 't07', month: '2026-11', date: '2026-11-09', merchant: 'Shell Station — Hybrid Fill', category: 'Transport', type: 'expense', amount: 54 },
      { id: 't08', month: '2026-11', date: '2026-11-11', merchant: 'Neighborhood Thai Kitchen', category: 'Dining', type: 'expense', amount: 82 },
      { id: 't09', month: '2026-11', date: '2026-11-13', merchant: 'Pediatric Dental Checkup Copay', category: 'Health', type: 'expense', amount: 115 },
      { id: 't10', month: '2026-11', date: '2026-11-15', merchant: 'Rivera Biweekly Payroll (Elena)', category: 'Income', type: 'income', amount: 2450 },
      { id: 't11', month: '2026-11', date: '2026-11-16', merchant: 'Farmers Market & Bakery', category: 'Groceries', type: 'expense', amount: 146 },
      { id: 't12', month: '2026-11', date: '2026-11-18', merchant: 'City Electric & Gas Utility', category: 'Utilities', type: 'expense', amount: 186 },
      { id: 't13', month: '2026-11', date: '2026-11-19', merchant: 'Family Cloud & Streaming Bundle', category: 'Subscriptions', type: 'expense', amount: 64 },
      { id: 't14', month: '2026-11', date: '2026-11-20', merchant: 'Rivera Biweekly Payroll (Marco)', category: 'Income', type: 'income', amount: 1475 },
      { id: 't15', month: '2026-11', date: '2026-11-21', merchant: 'Metro Rail Monthly Pass', category: 'Transport', type: 'expense', amount: 118 },
      { id: 't16', month: '2026-11', date: '2026-11-22', merchant: 'Saturday Brunch & Coffee', category: 'Dining', type: 'expense', amount: 96 },
      { id: 't17', month: '2026-11', date: '2026-11-24', merchant: 'Fiber Internet 1Gbps', category: 'Utilities', type: 'expense', amount: 74 },
      { id: 't18', month: '2026-11', date: '2026-11-25', merchant: 'Thanksgiving Groceries & Turkey', category: 'Groceries', type: 'expense', amount: 238 },
      { id: 't19', month: '2026-11', date: '2026-11-26', merchant: 'Pharmacy & Winter Vitamins', category: 'Health', type: 'expense', amount: 78 },
      { id: 't20', month: '2026-11', date: '2026-11-27', merchant: 'Family Pizza Night', category: 'Dining', type: 'expense', amount: 148 },
      { id: 't21', month: '2026-11', date: '2026-11-27', merchant: 'Music & News Digital Plan', category: 'Subscriptions', type: 'expense', amount: 68 },
      { id: 't22', month: '2026-11', date: '2026-11-28', merchant: 'Tire Rotation & Wipers', category: 'Transport', type: 'expense', amount: 96 },
      // October comparison rows
      { id: 'o01', month: '2026-10', date: '2026-10-01', merchant: 'Rivera Combined October Payroll', category: 'Income', type: 'income', amount: 7850 },
      { id: 'o02', month: '2026-10', date: '2026-10-01', merchant: 'First Heritage Mortgage', category: 'Housing', type: 'expense', amount: 2150 },
      { id: 'o03', month: '2026-10', date: '2026-10-06', merchant: 'Oakridge Preschool', category: 'Childcare', type: 'expense', amount: 780 },
      { id: 'o04', month: '2026-10', date: '2026-10-14', merchant: 'October Groceries Total', category: 'Groceries', type: 'expense', amount: 792 },
      { id: 'o05', month: '2026-10', date: '2026-10-19', merchant: 'Utilities & Fiber', category: 'Utilities', type: 'expense', amount: 274 },
      { id: 'o06', month: '2026-10', date: '2026-10-22', merchant: 'Transport & Insurance', category: 'Transport', type: 'expense', amount: 398 },
      { id: 'o07', month: '2026-10', date: '2026-10-25', merchant: 'Dining Out & Cafes', category: 'Dining', type: 'expense', amount: 412 },
      { id: 'o08', month: '2026-10', date: '2026-10-27', merchant: 'Subscriptions & Health', category: 'Health', type: 'expense', amount: 295 },
      // December plan baseline
      { id: 'd01', month: '2026-12', date: '2026-12-01', merchant: 'Projected December Payroll', category: 'Income', type: 'income', amount: 7850 },
      { id: 'd02', month: '2026-12', date: '2026-12-01', merchant: 'First Heritage Mortgage', category: 'Housing', type: 'expense', amount: 2150 },
      { id: 'd03', month: '2026-12', date: '2026-12-05', merchant: 'Oakridge Preschool', category: 'Childcare', type: 'expense', amount: 780 },
      { id: 'd04', month: '2026-12', date: '2026-12-10', merchant: 'Planned Holiday Groceries', category: 'Groceries', type: 'expense', amount: 900 },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return createInitialState();
}

export function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {}
}

export function computeMonthlySummary(state) {
  const rows = state.transactions.filter((t) => t.month === state.activeMonth);
  let income = 0;
  let spent = 0;
  const byCategory = {};
  for (const cat of Object.keys(state.envelopes)) byCategory[cat] = 0;

  for (const t of rows) {
    if (t.type === 'income') income += t.amount;
    else {
      spent += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    }
  }
  const planned = Object.values(state.envelopes).reduce((a, b) => a + b, 0);
  const netSaved = income - spent;
  const savingsRate = income > 0 ? (netSaved / income) * 100 : 0;
  const safeLeft = planned - spent;

  return { rows, income, spent, planned, netSaved, savingsRate, safeLeft, byCategory };
}

export const fmtUsd = (n) => {
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
};
