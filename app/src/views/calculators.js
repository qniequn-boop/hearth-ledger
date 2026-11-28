// Lazy-loaded Household Financial Calculators: 50/30/20 Split, Emergency Runway, Debt Avalanche vs Snowball, Compound Savings.
import { renderProjectionSparkline } from '../charts.js';
import { computeMonthlySummary, fmtUsd } from '../data.js';

function simulateDebtPayoff(debts, extraMonthly, strategy) {
  const list = debts.map((d) => ({ ...d }));
  const totalBudget = list.reduce((s, d) => s + d.min, 0) + extraMonthly;
  let months = 0;
  let totalInterest = 0;
  while (months < 360 && list.some((d) => d.bal > 0.01)) {
    months++;
    for (const d of list) {
      if (d.bal <= 0.01) continue;
      const interest = d.bal * (d.apr / 100 / 12);
      totalInterest += interest;
      d.bal += interest;
    }
    let pool = totalBudget;
    for (const d of list) {
      if (d.bal <= 0.01) continue;
      const pay = Math.min(d.bal, d.min, pool);
      d.bal -= pay;
      pool -= pay;
    }
    const active = list.filter((d) => d.bal > 0.01);
    active.sort((a, b) => (strategy === 'avalanche' ? b.apr - a.apr : a.bal - b.bal));
    for (const d of active) {
      if (pool <= 0.01) break;
      const pay = Math.min(d.bal, pool);
      d.bal -= pay;
      pool -= pay;
    }
  }
  return { months, totalInterest };
}

export function renderCalculatorsView(root, { state }) {
  const summary = computeMonthlySummary(state);
  const calc = root._calcState || {
    income: Math.round(summary.income || 7850),
    essentials: 4320,
    targetMonths: 6,
    currentEmerg: 18400,
    extraDebt: 350,
    savMonthly: 650,
    savApy: 4.5,
    savYears: 10,
  };
  root._calcState = calc;

  const needs50 = calc.income * 0.5;
  const wants30 = calc.income * 0.3;
  const save20 = calc.income * 0.2;

  const emergTarget = calc.essentials * calc.targetMonths;
  const emergGap = Math.max(0, emergTarget - calc.currentEmerg);
  const emergCoverage = calc.essentials > 0 ? (calc.currentEmerg / calc.essentials) : 0;

  const sampleDebts = [
    { name: 'Rewards Card', bal: 3200, apr: 21.9, min: 95 },
    { name: 'Family SUV Loan', bal: 11400, apr: 6.2, min: 310 },
    { name: 'Student Loan', bal: 8900, apr: 4.8, min: 145 },
  ];
  const avalanche = simulateDebtPayoff(sampleDebts, calc.extraDebt, 'avalanche');
  const snowball = simulateDebtPayoff(sampleDebts, calc.extraDebt, 'snowball');
  const interestSaved = Math.max(0, snowball.totalInterest - avalanche.totalInterest);

  // Compound savings trajectory
  const r = calc.savApy / 100 / 12;
  const points = [];
  let bal = 4000;
  for (let yr = 0; yr <= calc.savYears; yr++) {
    points.push({ x: yr, y: bal });
    for (let m = 0; m < 12; m++) bal = bal * (1 + r) + calc.savMonthly;
  }
  const finalBal = points[points.length - 1].y;
  const totalContrib = 4000 + calc.savMonthly * 12 * calc.savYears;

  root.innerHTML = `
    <section class="calc-grid">
      <article class="card">
        <div class="section-head">
          <h2>1. 50 / 30 / 20 Paycheck Allocator</h2>
          <span>Benchmark your take-home split</span>
        </div>
        <div class="calc-fields">
          <div class="field-group"><label>Monthly Net Income ($)</label><input type="number" data-c="income" value="${calc.income}" step="100" /></div>
          <div class="field-group"><label>Actual Monthly Spend</label><input type="text" value="${fmtUsd(summary.spent)}" disabled /></div>
        </div>
        <div class="calc-result">
          <div>Needs (50%): <strong>${fmtUsd(needs50)}</strong> · Wants (30%): <strong>${fmtUsd(wants30)}</strong> · Savings (20%): <strong>${fmtUsd(save20)}</strong></div>
          <div style="margin-top:6px;color:var(--ink-muted)">Your current household savings rate is <strong>${summary.savingsRate.toFixed(1)}%</strong> (${summary.savingsRate >= 20 ? 'ahead of 20% target' : 'below 20% target'}).</div>
        </div>
      </article>

      <article class="card">
        <div class="section-head">
          <h2>2. Emergency Fund Runway</h2>
          <span>Essential expenses stress test</span>
        </div>
        <div class="calc-fields">
          <div class="field-group"><label>Essential Monthly Spend ($)</label><input type="number" data-c="essentials" value="${calc.essentials}" step="100" /></div>
          <div class="field-group"><label>Target Cushion (Months)</label><input type="number" data-c="targetMonths" value="${calc.targetMonths}" min="1" max="18" /></div>
          <div class="field-group"><label>Current Cash Reserve ($)</label><input type="number" data-c="currentEmerg" value="${calc.currentEmerg}" step="250" /></div>
        </div>
        <div class="calc-result">
          <div>Current Runway: <strong>${emergCoverage.toFixed(1)} months</strong> · Target: <strong>${fmtUsd(emergTarget)}</strong></div>
          <div style="margin-top:6px;color:var(--ink-muted)">${emergGap === 0 ? 'Fully funded!' : `Remaining gap: <strong>${fmtUsd(emergGap)}</strong> (~${Math.ceil(emergGap / 650)} months at $650/mo).`}</div>
        </div>
      </article>

      <article class="card">
        <div class="section-head">
          <h2>3. Debt Avalanche vs Snowball</h2>
          <span>$23,500 across 3 sample loans</span>
        </div>
        <div class="calc-fields">
          <div class="field-group"><label>Extra Monthly Paydown ($)</label><input type="number" data-c="extraDebt" value="${calc.extraDebt}" min="0" step="50" /></div>
          <div class="field-group"><label>Minimums Combined</label><input type="text" value="$550 / mo" disabled /></div>
        </div>
        <div class="calc-result">
          <div><strong>Avalanche (Highest APR):</strong> ${avalanche.months} months · ${fmtUsd(avalanche.totalInterest)} total interest</div>
          <div style="margin-top:4px"><strong>Snowball (Smallest Balance):</strong> ${snowball.months} months · ${fmtUsd(snowball.totalInterest)} total interest</div>
          <div style="margin-top:6px;color:var(--ink-muted)">Avalanche saves <strong>${fmtUsd(interestSaved)}</strong> in interest charges.</div>
        </div>
      </article>

      <article class="card">
        <div class="section-head">
          <h2>4. Compound Family Savings Growth</h2>
          <span>Starting balance $4,000</span>
        </div>
        <div class="calc-fields">
          <div class="field-group"><label>Monthly Contribution ($)</label><input type="number" data-c="savMonthly" value="${calc.savMonthly}" step="50" /></div>
          <div class="field-group"><label>Annual Yield APY (%)</label><input type="number" data-c="savApy" value="${calc.savApy}" step="0.25" /></div>
          <div class="field-group"><label>Horizon (Years)</label><input type="number" data-c="savYears" value="${calc.savYears}" min="1" max="30" /></div>
        </div>
        <div class="calc-result">
          <div>Projected Balance: <strong>${fmtUsd(finalBal)}</strong> · Interest Earned: <strong>${fmtUsd(finalBal - totalContrib)}</strong></div>
          ${renderProjectionSparkline(points)}
        </div>
      </article>
    </section>
  `;

  root.querySelectorAll('[data-c]').forEach((inp) => {
    inp.addEventListener('change', (e) => {
      calc[e.target.dataset.c] = Math.max(0, Number(e.target.value) || 0);
      renderCalculatorsView(root, { state });
    });
  });
}
