// HearthLedger router & lean Overview controller (lazy-loads Ledger, Goals, and Calculators via dynamic import()).
import { renderSpendingDonut } from './charts.js';
import { CATEGORY_META, computeMonthlySummary, createInitialState, fmtUsd, loadState, saveState } from './data.js';

let state = loadState();
const root = document.getElementById('app-root');
const monthSel = document.getElementById('month-select');
const resetBtn = document.getElementById('btn-reset-demo');

monthSel.value = state.activeMonth;

function currentRoute() {
  const hash = (window.location.hash || '#/').replace(/^#\/?/, '');
  const seg = hash.split('/')[0] || 'overview';
  return ['overview', 'ledger', 'goals', 'calculators'].includes(seg) ? seg : 'overview';
}

function syncNav(route) {
  document.querySelectorAll('[data-route]').forEach((el) => {
    el.classList.toggle('active', el.dataset.route === route);
  });
}

function renderOverview() {
  const s = computeMonthlySummary(state);
  const unpaidBills = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaidBills.reduce((a, b) => a + b.amount, 0);

  const envelopesHtml = Object.entries(state.envelopes).map(([cat, cap]) => {
    const used = s.byCategory[cat] || 0;
    const pct = cap > 0 ? Math.min(100, Math.round((used / cap) * 100)) : 0;
    const cls = used > cap ? 'over' : (pct >= 85 ? 'warn' : '');
    const rem = cap - used;
    return `
      <div class="env-row">
        <div>
          <span class="env-name">${cat}</span>
          <span class="env-meta">${fmtUsd(used)} spent · ${rem >= 0 ? `${fmtUsd(rem)} left` : `${fmtUsd(-rem)} over`}</span>
        </div>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
        <div class="env-cap">
          <span>$</span>
          <input class="cap-input" type="number" min="0" step="20" data-cap-cat="${cat}" value="${cap}" aria-label="${cat} monthly cap" />
        </div>
      </div>
    `;
  }).join('');

  const billsHtml = state.bills.map((b) => `
    <div class="bill-item ${b.paid ? 'paid' : ''}">
      <div>
        <strong>${b.name}</strong>
        <div class="bill-due">${b.due} · ${b.category}</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <strong>${fmtUsd(b.amount)}</strong>
        <button class="btn-ghost" data-toggle-bill="${b.id}">${b.paid ? 'Paid ✓' : 'Mark Paid'}</button>
      </div>
    </div>
  `).join('');

  root.innerHTML = `
    <section class="kpi-grid">
      <article class="card">
        <div class="kpi-label">Net Household Income</div>
        <div class="kpi-value">${fmtUsd(s.income)}</div>
        <div class="kpi-sub"><span class="pill-pos">Dual Payroll</span> · ${state.activeMonth}</div>
      </article>
      <article class="card">
        <div class="kpi-label">Actual Spend vs Plan</div>
        <div class="kpi-value">${fmtUsd(s.spent)}</div>
        <div class="kpi-sub">Budgeted ${fmtUsd(s.planned)} · <span class="${s.safeLeft >= 0 ? 'pill-pos' : 'pill-neg'}">${s.safeLeft >= 0 ? `${fmtUsd(s.safeLeft)} under` : `${fmtUsd(-s.safeLeft)} over`}</span></div>
      </article>
      <article class="card">
        <div class="kpi-label">Monthly Net Savings</div>
        <div class="kpi-value" style="color:var(--sage)">${fmtUsd(s.netSaved)}</div>
        <div class="kpi-sub"><span class="pill-pos">${s.savingsRate.toFixed(1)}% rate</span> · Target ≥ 25%</div>
      </article>
      <article class="card">
        <div class="kpi-label">Remaining Bills Due</div>
        <div class="kpi-value">${fmtUsd(unpaidTotal)}</div>
        <div class="kpi-sub">${unpaidBills.length} unpaid bill(s) left this cycle</div>
      </article>
    </section>

    <section class="two-col">
      <article class="card">
        <div class="section-head">
          <h2>Monthly Budget Envelopes</h2>
          <span>Edit any monthly cap to recalculate instantly</span>
        </div>
        <div class="envelope-list">${envelopesHtml}</div>
      </article>

      <div style="display:flex;flex-direction:column;gap:16px">
        <article class="card">
          <div class="section-head">
            <h2>Category Breakdown</h2>
            <span>${Object.keys(CATEGORY_META).length} categories tracked</span>
          </div>
          ${renderSpendingDonut(s.byCategory, s.spent)}
        </article>

        <article class="card">
          <div class="section-head">
            <h2>Recurring Bills Checklist</h2>
            <a href="#/ledger" style="font-size:12.5px;color:var(--sage);font-weight:700;text-decoration:none">Full Ledger →</a>
          </div>
          <div class="bills-list">${billsHtml}</div>
        </article>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-cap-cat]').forEach((inp) => {
    inp.addEventListener('change', (e) => {
      const cat = e.target.dataset.capCat;
      const val = Math.max(0, Number(e.target.value) || 0);
      state.envelopes[cat] = val;
      saveState(state);
      renderOverview();
    });
  });

  root.querySelectorAll('[data-toggle-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === btn.dataset.toggleBill);
      if (bill) {
        bill.paid = !bill.paid;
        saveState(state);
        renderOverview();
      }
    });
  });
}

async function renderRoute() {
  const route = currentRoute();
  syncNav(route);
  const helpers = { state, save: () => saveState(state), rerender: () => renderRoute() };

  if (route === 'overview') {
    renderOverview();
  } else if (route === 'ledger') {
    const mod = await import('./views/ledger.js');
    mod.renderLedgerView(root, helpers);
  } else if (route === 'goals') {
    const mod = await import('./views/goals.js');
    mod.renderGoalsView(root, helpers);
  } else if (route === 'calculators') {
    const mod = await import('./views/calculators.js');
    mod.renderCalculatorsView(root, helpers);
  }
}

monthSel.addEventListener('change', () => {
  state.activeMonth = monthSel.value;
  saveState(state);
  renderRoute();
});

resetBtn.addEventListener('click', () => {
  state = createInitialState();
  monthSel.value = state.activeMonth;
  saveState(state);
  renderRoute();
});

window.addEventListener('hashchange', renderRoute);
renderRoute();
