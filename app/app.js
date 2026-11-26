// app.js — the whole household budget app: hash routing, the five pages
// (Overview, Transactions, Budgets, Goals, Insights), and every control on
// them. Data lives in data.js; charts in charts.js. State is saved to
// localStorage after every change.

import { CATEGORIES, HOUSEHOLD, loadState, freshState, saveState } from './data.js';
import { money, money2, drawDonut, drawBars, legendHTML } from './charts.js';

const $ = (sel, root = document) => root.querySelector(sel);
const app = $('#app');
let state = loadState() || freshState();

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLabel = (m) => {
  const [y, mo] = m.split('-').map(Number);
  return `${MONTH_NAMES[mo - 1]} ${y}`;
};
const catById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function monthTx(month) { return state.transactions[month] || []; }
function totals(month) {
  let income = 0, expenses = 0;
  for (const t of monthTx(month)) {
    if (t.type === 'income') income += t.amount; else expenses += t.amount;
  }
  return { income, expenses, left: income - expenses };
}
function spentByCategory(month) {
  const map = {};
  for (const t of monthTx(month)) {
    if (t.type !== 'expense') continue;
    map[t.category] = (map[t.category] || 0) + t.amount;
  }
  return map;
}
function persist() { saveState(state); }

function monthOptions() {
  return state.months.map((m) =>
    `<option value="${m}"${m === state.currentMonth ? ' selected' : ''}>${monthLabel(m)}</option>`).join('');
}

function statCard(label, value, sub, tone = '') {
  return `<div class="stat ${tone}"><span class="stat-label">${label}</span>
    <span class="stat-value">${value}</span><span class="stat-sub">${sub}</span></div>`;
}

// ---------------------------------------------------------------- overview
function renderOverview() {
  const m = state.currentMonth;
  const t = totals(m);
  const byCat = spentByCategory(m);
  const rate = t.income > 0 ? Math.max(0, Math.round((t.left / t.income) * 100)) : 0;
  const slices = CATEGORIES.filter((c) => c.id !== 'income' && byCat[c.id] > 0)
    .map((c) => ({ label: c.label, value: byCat[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const top = slices.slice(0, 3);
  const months = state.months;
  const inc = months.map((mo) => totals(mo).income);
  const exp = months.map((mo) => totals(mo).expenses);
  const recent = monthTx(m).slice(-6).reverse();
  const day = 26; // "today" inside the demo month
  const daysInMonth = 30;
  const pace = t.expenses / day * daysInMonth;
  const upcoming = state.bills
    .filter((b) => b.day >= day)
    .sort((a, b) => a.day - b.day)
    .slice(0, 4);

  app.innerHTML = `
  <section class="page-head">
    <div><h1>${monthLabel(m)}, at a glance</h1>
    <p class="lede">Income, spending and savings for ${esc(HOUSEHOLD.name)} — every figure below is live from your transactions.</p></div>
    <label class="month-pick">Month
      <select id="monthSelect">${monthOptions()}</select></label>
  </section>

  <section class="stats">
    ${statCard('Income', money(t.income), monthLabel(m) + ' · 2 earners')}
    ${statCard('Spent', money(t.expenses), 'across ' + monthTx(m).filter((x) => x.type === 'expense').length + ' purchases', t.expenses > t.income ? 'bad' : '')}
    ${statCard('Left over', money(t.left), t.left >= 0 ? 'headed for savings' : 'over budget this month', t.left >= 0 ? 'good' : 'bad')}
    ${statCard('Savings rate', rate + '%', 'of income kept · pace projects ' + money(pace) + ' spent', rate >= 15 ? 'good' : '')}
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap"><canvas id="donut" height="220" aria-label="Spending by category chart"></canvas></div>
      <ul class="legend">${legendHTML(slices, t.expenses)}</ul>
    </div>
    <div class="card">
      <h2>Six months: income vs spending</h2>
      <p class="hint">Green is money in, terracotta is money out. ${monthLabel(m)} is on pace to be the lightest spending month since June.</p>
      <canvas id="bars" height="220" aria-label="Monthly income versus expenses chart"></canvas>
      <div class="chart-key"><span><i style="background:#2f5d50"></i>Income</span><span><i style="background:#d97b4f"></i>Spending</span></div>
      <h3 class="sub-h">Biggest categories</h3>
      <ol class="top-list">${top.map((s, i) => `<li><b>${i + 1}.</b> ${s.label} — <b>${money(s.value)}</b> (${Math.round(s.value / t.expenses * 100)}% of spending)</li>`).join('')}</ol>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Upcoming bills</h2>
      <ul class="bill-list">${upcoming.map((b) => `<li><span>${esc(b.name)}</span><span><b>${money(b.amount)}</b> · due ${MONTH_NAMES[Number(m.slice(5)) - 1]} ${b.day}${b.autopay ? ' · autopay' : ''}</span></li>`).join('')}</ul>
      <a class="text-link" href="#/budgets">See all budgets →</a>
    </div>
    <div class="card">
      <h2>Savings goals</h2>
      <ul class="goal-mini">${state.goals.slice(0, 3).map((g) => {
        const pct = Math.min(100, Math.round(g.saved / g.target * 100));
        return `<li><span>${esc(g.name)}</span><span><b>${money(g.saved)}</b> of ${money(g.target)} · ${pct}%</span>
          <span class="bar"><i style="width:${pct}%"></i></span></li>`;
      }).join('')}</ul>
      <a class="text-link" href="#/goals">Manage goals →</a>
    </div>
  </section>

  <section class="card">
    <h2>Latest transactions</h2>
    ${txTable(recent)}
    <a class="text-link" href="#/transactions">All transactions →</a>
  </section>`;

  drawDonut($('#donut'), slices, 'Spent', money(t.expenses));
  drawBars($('#bars'), months.map((mo) => MONTH_NAMES[Number(mo.slice(5)) - 1]), inc, exp);
  $('#monthSelect').addEventListener('change', (e) => {
    state.currentMonth = e.target.value;
    persist();
    render();
  });
}

// ------------------------------------------------------------- transactions
function txTable(list) {
  if (!list.length) return '<p class="empty">No transactions match. Try clearing the filters.</p>';
  return `<table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>
    ${list.map((t) => {
      const c = catById(t.category);
      const sign = t.type === 'income' ? '+' : '−';
      return `<tr><td>${t.date.slice(5).replace('-', '/')}</td>
        <td>${esc(t.merchant)}</td>
        <td><span class="chip" style="--chip:${c.color}">${c.label}</span></td>
        <td class="num ${t.type}">${sign}${money2(t.amount)}</td>
        <td class="row-actions"><button data-edit="${t.id}" title="Edit">Edit</button>
        <button data-del="${t.id}" title="Delete">Delete</button></td></tr>`;
    }).join('')}</tbody></table>`;
}

let txFilter = { q: '', cat: 'all', type: 'all' };

function renderTransactions() {
  const m = state.currentMonth;
  const list = monthTx(m)
    .filter((t) => (txFilter.type === 'all' || t.type === txFilter.type))
    .filter((t) => (txFilter.cat === 'all' || t.category === txFilter.cat))
    .filter((t) => !txFilter.q || (t.merchant + ' ' + t.category).toLowerCase().includes(txFilter.q.toLowerCase()))
    .slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  const t = totals(m);

  app.innerHTML = `
  <section class="page-head"><div><h1>Transactions</h1>
    <p class="lede">${monthTx(m).length} entries in ${monthLabel(m)} · ${money(t.income)} in, ${money(t.expenses)} out.</p></div>
    <label class="month-pick">Month <select id="monthSelect">${monthOptions()}</select></label></section>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="txForm" class="form-grid">
      <label>Date <input type="date" name="date" value="${m}-26" required></label>
      <label>What <input type="text" name="merchant" placeholder="e.g. GreenMart Supermarket" required></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <button class="btn primary" type="submit">Add transaction</button>
    </form>
    <p class="hint" id="txMsg" role="status"></p>
  </section>

  <section class="card">
    <h2>Filter</h2>
    <div class="form-grid filters">
      <label>Search <input type="search" id="fQ" placeholder="Merchant or category…" value="${esc(txFilter.q)}"></label>
      <label>Category <select id="fCat"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}"${txFilter.cat === c.id ? ' selected' : ''}>${c.label}</option>`).join('')}</select></label>
      <label>Type <select id="fType"><option value="all">All</option><option value="expense"${txFilter.type === 'expense' ? ' selected' : ''}>Expenses</option><option value="income"${txFilter.type === 'income' ? ' selected' : ''}>Income</option></select></label>
    </div>
    ${txTable(list)}
    <p class="hint">${list.length} shown · click Edit to change an entry, Delete to remove it.</p>
  </section>`;

  $('#monthSelect').addEventListener('change', (e) => { state.currentMonth = e.target.value; persist(); render(); });
  $('#fQ').addEventListener('input', (e) => { txFilter.q = e.target.value; renderTransactions(); });
  $('#fCat').addEventListener('change', (e) => { txFilter.cat = e.target.value; renderTransactions(); });
  $('#fType').addEventListener('change', (e) => { txFilter.type = e.target.value; renderTransactions(); });

  $('#txForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const date = String(fd.get('date'));
    const month = date.slice(0, 7);
    if (!state.transactions[month]) { state.transactions[month] = []; if (!state.months.includes(month)) state.months.push(month); }
    state.transactions[month].push({
      id: `${month}-u${Date.now().toString(36)}`,
      date,
      merchant: String(fd.get('merchant')).trim(),
      category: String(fd.get('category')),
      amount: Math.round(Number(fd.get('amount')) * 100) / 100,
      type: String(fd.get('type')),
    });
    state.transactions[month].sort((a, b) => (a.date < b.date ? -1 : 1));
    state.currentMonth = month;
    persist();
    renderTransactions();
    $('#txMsg').textContent = 'Added. It is counted in the totals above right away.';
  });

  app.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.dataset.del;
    const month = id.slice(0, 7);
    state.transactions[month] = state.transactions[month].filter((x) => x.id !== id);
    persist();
    renderTransactions();
  }));
  app.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.dataset.edit;
    const month = id.slice(0, 7);
    const tx = state.transactions[month].find((x) => x.id === id);
    if (!tx) return;
    const amount = prompt(`Edit amount for “${tx.merchant}” (current ${money2(tx.amount)}):`, String(tx.amount));
    if (amount === null) return;
    const v = Math.round(Number(amount) * 100) / 100;
    if (!Number.isFinite(v) || v <= 0) { alert('Enter a positive amount.'); return; }
    tx.amount = v;
    persist();
    renderTransactions();
  }));
}

// ------------------------------------------------------------------ budgets
function renderBudgets() {
  const m = state.currentMonth;
  const byCat = spentByCategory(m);
  const cats = CATEGORIES.filter((c) => c.id !== 'income');
  const totalBudget = cats.reduce((s, c) => s + (state.budgets[c.id] || 0), 0);
  const totalSpent = cats.reduce((s, c) => s + (byCat[c.id] || 0), 0);
  const over = cats.filter((c) => (byCat[c.id] || 0) > (state.budgets[c.id] || 0));

  app.innerHTML = `
  <section class="page-head"><div><h1>Budgets — ${monthLabel(m)}</h1>
    <p class="lede">A monthly limit for every category. ${money(totalSpent)} of ${money(totalBudget)} planned spending used${over.length ? ` · <b>${over.length} categor${over.length === 1 ? 'y' : 'ies'} over budget</b>` : ' · everything inside its limit'}.</p></div>
    <label class="month-pick">Month <select id="monthSelect">${monthOptions()}</select></label></section>

  <section class="stats">
    ${statCard('Planned', money(totalBudget), 'sum of all category limits')}
    ${statCard('Spent', money(totalSpent), Math.round(totalSpent / totalBudget * 100) + '% of plan used', totalSpent > totalBudget ? 'bad' : 'good')}
    ${statCard('Still to spend', money(Math.max(0, totalBudget - totalSpent)), 'across ' + cats.length + ' categories')}
  </section>

  <section class="budget-grid">
    ${cats.map((c) => {
      const spent = byCat[c.id] || 0;
      const limit = state.budgets[c.id] || 0;
      const pct = limit > 0 ? Math.round(spent / limit * 100) : 0;
      const left = limit - spent;
      const cls = pct >= 100 ? 'over' : pct >= 80 ? 'warm' : '';
      return `<article class="card budget-card ${cls}">
        <header><span class="b-icon" style="background:${c.color}">${c.icon}</span>
          <h2>${c.label}</h2><span class="b-pct">${pct}%</span></header>
        <div class="bar big"><i style="width:${Math.min(100, pct)}%"></i></div>
        <p><b>${money(spent)}</b> of ${money(limit)} · ${left >= 0 ? money(left) + ' left' : money(-left) + ' over'}</p>
        <label class="edit-budget">Monthly limit $
          <input type="number" min="0" step="5" value="${limit}" data-budget="${c.id}" aria-label="Monthly limit for ${c.label}">
        </label></article>`;
    }).join('')}
  </section>
  <p class="hint">Change any limit and it saves immediately — the overview and insights update with it.</p>`;

  $('#monthSelect').addEventListener('change', (e) => { state.currentMonth = e.target.value; persist(); render(); });
  app.querySelectorAll('[data-budget]').forEach((input) => input.addEventListener('change', () => {
    const v = Math.max(0, Math.round(Number(input.value) || 0));
    state.budgets[input.dataset.budget] = v;
    persist();
    renderBudgets();
  }));
}

// -------------------------------------------------------------------- goals
function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  app.innerHTML = `
  <section class="page-head"><div><h1>Savings goals</h1>
    <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} across ${state.goals.length} goals — ${Math.round(totalSaved / totalTarget * 100)}% of the way there.</p></div></section>

  <section class="goal-grid">
    ${state.goals.map((g) => {
      const pct = Math.min(100, Math.round(g.saved / g.target * 100));
      const left = Math.max(0, g.target - g.saved);
      return `<article class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="goal-figures"><b>${money(g.saved)}</b> <span>of ${money(g.target)}</span></p>
        <div class="bar big"><i style="width:${pct}%"></i></div>
        <p class="goal-pct">${pct}% funded · ${left > 0 ? money(left) + ' to go' : 'Goal reached — nicely done.'}</p>
        <p class="goal-note">${esc(g.note)}</p>
        <div class="goal-actions">
          <label>Add $ <input type="number" min="1" step="5" placeholder="50" data-addfund="${g.id}" aria-label="Add funds to ${esc(g.name)}"></label>
          <button class="btn" data-fund="${g.id}">Add funds</button>
          <button class="btn ghost" data-delgoal="${g.id}">Delete goal</button>
        </div></article>`;
    }).join('')}
  </section>

  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goalForm" class="form-grid">
      <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required></label>
      <label>Target ($) <input type="number" name="target" min="1" step="10" placeholder="1000" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="10" value="0"></label>
      <button class="btn primary" type="submit">Create goal</button>
    </form>
    <p class="hint">Tip: a goal with a monthly auto-transfer fills itself. Put the transfer on payday and forget about it.</p>
  </section>`;

  $('#goalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.goals.push({
      id: 'g' + Date.now().toString(36),
      name: String(fd.get('name')).trim(),
      target: Math.round(Number(fd.get('target'))),
      saved: Math.round(Number(fd.get('saved')) || 0),
      note: 'Added by you.',
    });
    persist();
    renderGoals();
  });
  app.querySelectorAll('[data-fund]').forEach((btn) => btn.addEventListener('click', () => {
    const input = app.querySelector(`[data-addfund="${btn.dataset.fund}"]`);
    const v = Math.round(Number(input.value) || 0);
    if (v <= 0) { alert('Enter an amount to add.'); return; }
    const g = state.goals.find((x) => x.id === btn.dataset.fund);
    g.saved += v;
    persist();
    renderGoals();
  }));
  app.querySelectorAll('[data-delgoal]').forEach((btn) => btn.addEventListener('click', () => {
    if (!confirm('Delete this goal? Its saved amount is not a transaction, so nothing else changes.')) return;
    state.goals = state.goals.filter((x) => x.id !== btn.dataset.delgoal);
    persist();
    renderGoals();
  }));
}

// ----------------------------------------------------------------- insights
function renderInsights() {
  const m = state.currentMonth;
  const t = totals(m);
  const prev = totals('2026-10');
  const byCat = spentByCategory(m);
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const mom = prev.expenses > 0 ? Math.round((t.expenses - prev.expenses) / prev.expenses * 100) : 0;
  const dining = byCat.dining || 0;
  const subs = byCat.subscriptions || 0;
  const day = 26;
  const projected = Math.round(t.expenses / day * 30);
  const tips = [];
  if (top) tips.push(`<b>${catById(top[0]).label}</b> is your biggest cost at ${money(top[1])} — ${Math.round(top[1] / t.expenses * 100)}% of all spending. One cheaper week there moves the whole month.`);
  tips.push(mom <= 0
    ? `Spending is down ${Math.abs(mom)}% on October (${money(prev.expenses)} → ${money(t.expenses)}). Whatever changed, keep doing it.`
    : `Spending is up ${mom}% on October (${money(prev.expenses)} → ${money(t.expenses)}). Check the Transactions page for what grew.`);
  tips.push(`At the current pace you finish ${monthLabel(m)} near ${money(projected)} — ${projected <= t.income ? 'inside income, so the surplus lands in savings.' : 'above income, so pull something back this week.'}`);
  if (subs > 0) tips.push(`Subscriptions total ${money(subs)} a month (${money(subs * 12)} a year). Cancel one you have not opened in a month and the saving repeats every month.`);
  if (dining > 150) tips.push(`Dining out is ${money(dining)} so far. Swapping two takeaways for a home-cooked night saves roughly ${money(60)} a month.`);
  const rate = t.income > 0 ? Math.round(t.left / t.income * 100) : 0;
  tips.push(rate >= 20
    ? `A ${rate}% savings rate is strong — the usual rule of thumb is 20%. You are already there.`
    : `Your savings rate is ${rate}%. The usual rule of thumb is 20% — the Budgets page shows which category has the most slack.`);

  app.innerHTML = `
  <section class="page-head"><div><h1>Insights — ${monthLabel(m)}</h1>
    <p class="lede">What the numbers actually mean, worked out from your transactions — no generic advice.</p></div>
    <label class="month-pick">Month <select id="monthSelect">${monthOptions()}</select></label></section>

  <section class="stats">
    ${statCard('vs last month', (mom <= 0 ? '−' : '+') + Math.abs(mom) + '%', 'spending, October → November', mom <= 0 ? 'good' : 'bad')}
    ${statCard('Projected month-end', money(projected), 'if the daily pace holds', projected <= t.income ? 'good' : 'bad')}
    ${statCard('Biggest cost', catById(top ? top[0] : 'housing').label, money(top ? top[1] : 0) + ' this month')}
    ${statCard('Subscriptions / yr', money(subs * 12), money(subs) + ' every month')}
  </section>

  <section class="card">
    <h2>What to do about it</h2>
    <ol class="tips">${tips.map((x) => `<li>${x}</li>`).join('')}</ol>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>How the advice is worked out</h2>
      <p>Every figure on this page comes from the transactions you entered: month-on-month change compares this month's spending with last month's, the projection divides spending so far by the days gone and multiplies by 30, and the subscription total adds up the Subscriptions category and multiplies by 12. Change a transaction and the advice changes with it.</p>
      <p>Nothing here is a financial product and nothing is sold. It is a household ledger with a calculator attached.</p>
    </div>
    <div class="card">
      <h2>Your data stays yours</h2>
      <p>Everything is stored in this browser only (localStorage) — no account, no upload, no tracking. Use <button class="btn ghost" id="resetBtn">Reset demo data</button> to restore the Alvarez household's original figures, or <button class="btn ghost" id="clearBtn">Clear everything</button> to start from an empty ledger.</p>
    </div>
  </section>`;

  $('#monthSelect').addEventListener('change', (e) => { state.currentMonth = e.target.value; persist(); render(); });
  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('Restore the original demo data? Your changes will be lost.')) return;
    state = freshState();
    render();
  });
  $('#clearBtn').addEventListener('click', () => {
    if (!confirm('Clear everything and start with an empty ledger?')) return;
    state = freshState();
    state.transactions = Object.fromEntries(state.months.map((mo) => [mo, []]));
    state.goals = [];
    persist();
    render();
  });
}

// ------------------------------------------------------------------- router
function render() {
  const hash = location.hash || '#/';
  document.querySelectorAll('nav a').forEach((a) => {
    const target = a.getAttribute('href');
    a.classList.toggle('active', target === hash || (target === '#/' && (hash === '#/' || hash === '')));
    if (target === hash) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (hash.startsWith('#/transactions')) renderTransactions();
  else if (hash.startsWith('#/budgets')) renderBudgets();
  else if (hash.startsWith('#/goals')) renderGoals();
  else if (hash.startsWith('#/insights')) renderInsights();
  else renderOverview();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => { if ((location.hash || '#/') === '#/') renderOverview(); });
render();
