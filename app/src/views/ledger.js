// Lazy-loaded Transaction Ledger view: add, search, filter by category/type, delete, and offline CSV export.
import { CATEGORY_META, fmtUsd } from '../data.js';

export function renderLedgerView(root, { state, save, rerender }) {
  const cats = Object.keys(CATEGORY_META);
  const monthRows = state.transactions
    .filter((t) => t.month === state.activeMonth)
    .sort((a, b) => b.date.localeCompare(a.date));

  const filterState = root._ledgerFilter || { q: '', cat: 'ALL', type: 'ALL' };
  root._ledgerFilter = filterState;

  const filtered = monthRows.filter((t) => {
    if (filterState.cat !== 'ALL' && t.category !== filterState.cat) return false;
    if (filterState.type !== 'ALL' && t.type !== filterState.type) return false;
    if (filterState.q && !`${t.merchant} ${t.category}`.toLowerCase().includes(filterState.q.toLowerCase())) return false;
    return true;
  });

  const filteredIn = filtered.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0);
  const filteredOut = filtered.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0);

  const tableRows = filtered.map((t) => `
    <tr>
      <td>${t.date}</td>
      <td><strong>${t.merchant}</strong></td>
      <td><span class="pill-pos" style="background:#f1ede3;color:#3d4d44">${t.category}</span></td>
      <td class="num ${t.type === 'income' ? 'amt-inc' : 'amt-exp'}">${t.type === 'income' ? '+' : '-'}${fmtUsd(t.amount)}</td>
      <td style="text-align:right"><button class="btn-ghost" data-del-tx="${t.id}" style="padding:3px 8px;font-size:11.5px">Remove</button></td>
    </tr>
  `).join('');

  root.innerHTML = `
    <article class="card" style="margin-bottom:16px">
      <div class="section-head">
        <h2>Log New Household Transaction</h2>
        <span>Updates Overview envelopes &amp; savings rate automatically</span>
      </div>
      <form id="tx-form" class="form-inline">
        <input id="tx-merchant" type="text" placeholder="Merchant or paycheck description" required />
        <select id="tx-cat">
          ${cats.map((c) => `<option value="${c}">${c}</option>`).join('')}
          <option value="Income">Income</option>
        </select>
        <select id="tx-type">
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <input id="tx-amount" type="number" min="1" step="1" placeholder="Amount $" required />
        <button type="submit" class="btn-primary">Add Entry</button>
      </form>
    </article>

    <article class="card">
      <div class="section-head">
        <h2>${state.activeMonth} Household Ledger (${filtered.length} entries)</h2>
        <span>In: <strong style="color:var(--sage)">+${fmtUsd(filteredIn)}</strong> · Out: <strong>-${fmtUsd(filteredOut)}</strong> · Net: <strong>${fmtUsd(filteredIn - filteredOut)}</strong></span>
      </div>
      <div class="filter-bar">
        <input id="led-search" type="search" placeholder="Search merchant or note…" value="${filterState.q}" style="min-width:220px" />
        <select id="led-cat">
          <option value="ALL">All Categories</option>
          ${cats.map((c) => `<option value="${c}" ${filterState.cat === c ? 'selected' : ''}>${c}</option>`).join('')}
          <option value="Income" ${filterState.cat === 'Income' ? 'selected' : ''}>Income</option>
        </select>
        <select id="led-type">
          <option value="ALL" ${filterState.type === 'ALL' ? 'selected' : ''}>All Types</option>
          <option value="expense" ${filterState.type === 'expense' ? 'selected' : ''}>Expenses Only</option>
          <option value="income" ${filterState.type === 'income' ? 'selected' : ''}>Income Only</option>
        </select>
        <button id="btn-export-csv" class="btn-ghost" style="margin-left:auto">Export CSV</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th style="text-align:right">Action</th></tr>
          </thead>
          <tbody>${tableRows || '<tr><td colspan="5" style="text-align:center;color:var(--ink-muted)">No matching transactions.</td></tr>'}</tbody>
        </table>
      </div>
    </article>
  `;

  document.getElementById('tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const merchant = document.getElementById('tx-merchant').value.trim();
    const category = document.getElementById('tx-cat').value;
    const type = category === 'Income' ? 'income' : document.getElementById('tx-type').value;
    const amount = Math.max(1, Number(document.getElementById('tx-amount').value) || 0);
    state.transactions.unshift({
      id: `tx_${Date.now()}`,
      month: state.activeMonth,
      date: `${state.activeMonth}-28`,
      merchant,
      category,
      type,
      amount,
    });
    save();
    rerender();
  });

  document.getElementById('led-search').addEventListener('input', (e) => {
    filterState.q = e.target.value;
    rerender();
  });
  document.getElementById('led-cat').addEventListener('change', (e) => {
    filterState.cat = e.target.value;
    rerender();
  });
  document.getElementById('led-type').addEventListener('change', (e) => {
    filterState.type = e.target.value;
    rerender();
  });

  root.querySelectorAll('[data-del-tx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.delTx);
      save();
      rerender();
    });
  });

  document.getElementById('btn-export-csv').addEventListener('click', () => {
    const lines = ['date,merchant,category,type,amount', ...filtered.map((t) => `${t.date},"${t.merchant.replace(/"/g, '""')}",${t.category},${t.type},${t.amount}`)];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `hearth-ledger-${state.activeMonth}.csv`;
    a.click();
  });
}
