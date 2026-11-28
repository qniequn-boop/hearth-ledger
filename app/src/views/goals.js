// Lazy-loaded Savings Goals & Sinking Funds tracker with interactive deposits and ETA calculation.
import { fmtUsd } from '../data.js';

export function renderGoalsView(root, { state, save, rerender }) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const totalMonthly = state.goals.reduce((a, g) => a + g.monthly, 0);

  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / Math.max(1, g.target)) * 100));
    const rem = Math.max(0, g.target - g.saved);
    const monthsLeft = g.monthly > 0 ? Math.ceil(rem / g.monthly) : 0;
    return `
      <article class="card goal-card">
        <div class="goal-top">
          <div>
            <h3 style="font-family:Georgia,serif;font-size:16px">${g.name}</h3>
            <span style="font-size:12px;color:var(--ink-muted)">Target ${g.due} · ${fmtUsd(g.monthly)}/mo auto-transfer</span>
          </div>
          <span class="pill-pos">${pct}%</span>
        </div>
        <div class="bar-track" style="height:12px"><div class="bar-fill" style="width:${pct}%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:13px">
          <strong>${fmtUsd(g.saved)} saved</strong>
          <span style="color:var(--ink-muted)">of ${fmtUsd(g.target)} (${rem === 0 ? 'Funded!' : `${monthsLeft} mo left`})</span>
        </div>
        <div class="goal-actions">
          <button class="btn-primary" data-add-goal="${g.id}" data-amt="100">+$100 Deposit</button>
          <button class="btn-ghost" data-add-goal="${g.id}" data-amt="250">+$250</button>
        </div>
      </article>
    `;
  }).join('');

  root.innerHTML = `
    <section class="kpi-grid" style="grid-template-columns:repeat(3,1fr)">
      <article class="card">
        <div class="kpi-label">Total Sinking Funds Saved</div>
        <div class="kpi-value" style="color:var(--sage)">${fmtUsd(totalSaved)}</div>
        <div class="kpi-sub">Across ${state.goals.length} active household funds</div>
      </article>
      <article class="card">
        <div class="kpi-label">Combined Goal Target</div>
        <div class="kpi-value">${fmtUsd(totalTarget)}</div>
        <div class="kpi-sub">${Math.round((totalSaved / Math.max(1, totalTarget)) * 100)}% overall progress</div>
      </article>
      <article class="card">
        <div class="kpi-label">Scheduled Monthly Contributions</div>
        <div class="kpi-value">${fmtUsd(totalMonthly)}/mo</div>
        <div class="kpi-sub">Fits comfortably inside current savings surplus</div>
      </article>
    </section>

    <section class="goals-grid">${cards}</section>
  `;

  root.querySelectorAll('[data-add-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = state.goals.find((x) => x.id === btn.dataset.addGoal);
      if (g) {
        g.saved = Math.min(g.target, g.saved + Number(btn.dataset.amt));
        save();
        rerender();
      }
    });
  });
}
