// charts.js — small canvas charts drawn with plain 2D context. No libraries,
// no network. Donut = spending share by category; bars = income vs expenses
// across the last six months. Both redraw on resize and respect the page font.

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function money2(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(120, Math.round(rect.width));
  const h = Math.max(120, Math.round(rect.height));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

export function drawDonut(canvas, slices, centerLabel, centerValue) {
  const { ctx, w, h } = setupCanvas(canvas);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 8;
  const inner = outer * 0.62;
  const total = slices.reduce((s, x) => s + x.value, 0);
  ctx.clearRect(0, 0, w, h);
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = '#e7e0d2';
    ctx.fill();
  } else {
    let angle = -Math.PI / 2;
    for (const s of slices) {
      const sweep = (s.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, angle, angle + sweep);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      angle += sweep;
    }
    // Separate the slices with thin gaps.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 2;
    angle = -Math.PI / 2;
    for (const s of slices) {
      const sweep = (s.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      ctx.stroke();
      angle += sweep;
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = '#fdfbf6';
    ctx.fill();
  }
  ctx.fillStyle = '#5c5546';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(centerLabel, cx, cy - 4);
  ctx.fillStyle = '#22302a';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(centerValue, cx, cy + 18);
}

export function drawBars(canvas, months, income, expenses) {
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 44;
  const padB = 26;
  const padT = 12;
  const plotW = w - padL - 8;
  const plotH = h - padT - padB;
  const max = Math.max(...income, ...expenses, 1000);
  const nice = Math.ceil(max / 1000) * 1000;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#8a8272';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const v = (nice / 4) * i;
    const y = padT + plotH - (v / nice) * plotH;
    ctx.strokeStyle = i === 0 ? '#cfc7b4' : '#ece6d8';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - 8, y);
    ctx.stroke();
    ctx.fillText('$' + (v / 1000).toFixed(v >= 1000 ? 0 : 1) + 'k', padL - 6, y + 4);
  }
  const n = months.length;
  const groupW = plotW / n;
  const barW = Math.min(26, (groupW - 18) / 2);
  ctx.textAlign = 'center';
  months.forEach((label, i) => {
    const gx = padL + groupW * i + groupW / 2;
    const ih = (income[i] / nice) * plotH;
    const eh = (expenses[i] / nice) * plotH;
    ctx.fillStyle = '#2f5d50';
    ctx.fillRect(gx - barW - 2, padT + plotH - ih, barW, ih);
    ctx.fillStyle = '#d97b4f';
    ctx.fillRect(gx + 2, padT + plotH - eh, barW, eh);
    ctx.fillStyle = '#5c5546';
    ctx.fillText(label, gx, h - 8);
  });
}

export function legendHTML(slices, total) {
  return slices.map((s) => {
    const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
    return `<li><span class="dot" style="background:${s.color}"></span>
      <span class="lg-name">${s.label}</span>
      <span class="lg-val">${money(s.value)}</span>
      <span class="lg-pct">${pct}%</span></li>`;
  }).join('');
}
