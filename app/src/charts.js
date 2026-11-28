// Lightweight inline SVG chart builders (zero dependencies, crisp on desktop & retina phones).
import { CATEGORY_META, fmtUsd } from './data.js';

export function renderSpendingDonut(byCategory, totalSpent) {
  const entries = Object.entries(byCategory)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  const r = 56;
  const cx = 72;
  const cy = 72;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  const arcs = entries.map(([cat, val]) => {
    const frac = totalSpent > 0 ? val / totalSpent : 0;
    const len = frac * circ;
    const color = CATEGORY_META[cat]?.color || '#64748b';
    const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="20" stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" />`;
    offset += len;
    return seg;
  });

  const legend = entries.slice(0, 6).map(([cat, val]) => {
    const pct = totalSpent > 0 ? Math.round((val / totalSpent) * 100) : 0;
    const color = CATEGORY_META[cat]?.color || '#64748b';
    return `<div class="legend-row">
      <span><span class="swatch" style="background:${color}"></span>${cat}</span>
      <strong>${fmtUsd(val)} <span style="color:#5b6a62;font-weight:500">(${pct}%)</span></strong>
    </div>`;
  }).join('');

  return `
    <div class="donut-wrap">
      <svg width="144" height="144" viewBox="0 0 144 144" role="img" aria-label="Monthly spending breakdown">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ede8dc" stroke-width="20" />
        ${arcs.join('')}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="11" fill="#5b6a62" font-weight="700">SPENT</text>
        <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="16" fill="#1e2a24" font-weight="800" font-family="Georgia,serif">${fmtUsd(totalSpent)}</text>
      </svg>
      <div class="legend">${legend}</div>
    </div>
  `;
}

export function renderProjectionSparkline(points) {
  if (!points.length) return '';
  const w = 320;
  const h = 84;
  const pad = 10;
  const maxY = Math.max(...points.map((p) => p.y), 1);
  const coords = points.map((p, i) => {
    const x = pad + (i / Math.max(1, points.length - 1)) * (w - pad * 2);
    const y = h - pad - (p.y / maxY) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const area = `${pad},${h - pad} ${coords.join(' ')} ${w - pad},${h - pad}`;
  return `
    <svg width="100%" height="${h}" viewBox="0 0 ${w} ${h}" style="margin-top:8px;display:block">
      <polygon points="${area}" fill="rgba(37,100,74,0.14)" />
      <polyline points="${coords.join(' ')}" fill="none" stroke="#25644a" stroke-width="2.5" stroke-linejoin="round" />
    </svg>
  `;
}
