// data.js — the household's money: categories, budgets, goals, bills and a
// deterministic generator that seeds six months of realistic transactions.
// Nothing here touches the network. All figures are editable in the app and
// persisted to localStorage; "Reset demo data" rebuilds exactly this seed.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  members: ['Maya', 'Jordan', 'Leo (8)', 'Nina (5)'],
  currency: 'USD',
  month: '2026-11', // current month shown on first load
};

export const CATEGORIES = [
  { id: 'housing',       label: 'Housing',       color: '#2f5d50', icon: '⌂' },
  { id: 'groceries',     label: 'Groceries',     color: '#7a9b57', icon: '◍' },
  { id: 'dining',        label: 'Dining out',    color: '#d97b4f', icon: '◐' },
  { id: 'transport',     label: 'Transport',     color: '#4a7fa5', icon: '➤' },
  { id: 'utilities',     label: 'Utilities',     color: '#8a7ca8', icon: '≋' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#b98a2f', icon: '▣' },
  { id: 'health',        label: 'Health',        color: '#c65b7c', icon: '+' },
  { id: 'entertainment', label: 'Entertainment', color: '#5b8c8a', icon: '♪' },
  { id: 'shopping',      label: 'Shopping',      color: '#a85d3c', icon: '⬡' },
  { id: 'kids',          label: 'Kids',          color: '#e0a458', icon: '✿' },
  { id: 'pets',          label: 'Pets',          color: '#6b7f59', icon: '🐾' },
  { id: 'income',        label: 'Income',        color: '#2f5d50', icon: '$' },
];

export const BUDGETS = {
  housing: 1450, groceries: 620, dining: 240, transport: 310, utilities: 265,
  subscriptions: 68, health: 180, entertainment: 150, shopping: 220,
  kids: 260, pets: 90,
};

export const GOALS_SEED = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4150, note: '3 months of essentials, kept in a high-yield savings account.' },
  { id: 'g2', name: 'Bali family trip', target: 2400, saved: 1050, note: 'Flights + a week by the beach, planned for next summer.' },
  { id: 'g3', name: 'New car down payment', target: 8000, saved: 2300, note: 'Replace the 2013 hatchback before the next inspection.' },
  { id: 'g4', name: "Kids' education fund", target: 5000, saved: 900, note: 'A little each month beats a big lump sum later.' },
];

export const BILLS = [
  { name: 'Rent — Maple Court Apt 4B', amount: 1450, day: 1, category: 'housing', autopay: true },
  { name: 'Electric — City Power', amount: 118, day: 15, category: 'utilities', autopay: true },
  { name: 'Internet — Northline Fiber 500', amount: 59, day: 20, category: 'utilities', autopay: true },
  { name: 'Water & sewer', amount: 46, day: 12, category: 'utilities', autopay: false },
  { name: 'Car insurance — Meridian', amount: 132, day: 8, category: 'transport', autopay: true },
  { name: 'Phone plan — 2 lines', amount: 84, day: 22, category: 'utilities', autopay: true },
  { name: 'Gym — Riverside Fitness', amount: 42, day: 5, category: 'health', autopay: false },
  { name: 'Music + video streaming', amount: 27, day: 17, category: 'subscriptions', autopay: true },
];

// Seeded PRNG so the demo data is identical on every fresh load.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TEMPLATES = [
  // [category, merchant, min, max, dayRange, timesPerMonth]
  ['groceries', 'GreenMart Supermarket', 42, 128, [1, 28], 5],
  ['groceries', 'Corner Bakery', 8, 24, [1, 28], 3],
  ['groceries', "Farmer's Market — Hill St", 18, 46, [2, 27], 2],
  ['dining', 'Taco Libre', 22, 48, [1, 28], 2],
  ['dining', 'Noodle House', 18, 42, [1, 28], 2],
  ['dining', 'Pizza Night — delivery', 26, 38, [5, 26], 2],
  ['dining', 'Coffee — Daily Grind', 4, 9, [1, 28], 6],
  ['transport', 'Shell — fuel', 32, 58, [1, 28], 3],
  ['transport', 'Metro card top-up', 25, 25, [1, 3], 1],
  ['transport', 'Ride share — evening', 11, 19, [1, 28], 2],
  ['utilities', 'City Power — electric', 96, 142, [14, 16], 1],
  ['utilities', 'Northline Fiber — internet', 59, 59, [19, 21], 1],
  ['utilities', 'Water & sewer', 38, 54, [11, 13], 1],
  ['utilities', 'Mobile — 2 lines', 84, 84, [21, 23], 1],
  ['subscriptions', 'StreamFlix', 15, 15, [16, 18], 1],
  ['subscriptions', 'Music — Waveform', 11, 11, [16, 18], 1],
  ['subscriptions', 'Cloud storage 2 TB', 10, 10, [9, 11], 1],
  ['health', 'Riverside Pharmacy', 12, 38, [1, 28], 2],
  ['health', 'Riverside Fitness — gym', 42, 42, [4, 6], 1],
  ['health', 'Dental check — Leo', 65, 90, [1, 28], 1],
  ['entertainment', 'Cinema — family night', 28, 44, [1, 28], 1],
  ['entertainment', 'Board game night snacks', 14, 26, [1, 28], 1],
  ['entertainment', 'eBook — Maya', 6, 14, [1, 28], 2],
  ['shopping', 'Target run — household', 28, 86, [1, 28], 2],
  ['shopping', 'Online order — shoes', 34, 72, [1, 28], 1],
  ['kids', 'School lunch — Leo & Nina', 42, 58, [1, 4], 1],
  ['kids', 'Art supplies — Nina', 12, 26, [1, 28], 1],
  ['kids', 'Soccer club — Leo', 45, 45, [6, 9], 1],
  ['pets', 'Pet food — Milo the cat', 24, 31, [3, 24], 1],
  ['pets', 'Vet check — Milo', 48, 76, [1, 28], 1],
];

const INCOME_TEMPLATES = [
  ['Maya — salary (Northwind Studio)', 3900, 1],
  ['Jordan — freelance invoices', 1180, 10],
  ['Jordan — weekend market stall', 210, 18],
];

const MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

function monthSeed(month) {
  let h = 0;
  for (const ch of month) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

function buildMonth(month) {
  const rnd = mulberry32(monthSeed(month));
  const txs = [];
  let n = 0;
  const push = (category, merchant, amount, day, type) => {
    n += 1;
    txs.push({
      id: `${month}-t${String(n).padStart(3, '0')}`,
      date: `${month}-${String(day).padStart(2, '0')}`,
      category, merchant,
      amount: Math.round(amount * 100) / 100,
      type,
    });
  };
  for (const [cat, merchant, min, max, [d0, d1], times] of TEMPLATES) {
    for (let i = 0; i < times; i++) {
      const day = d0 + Math.floor(rnd() * (d1 - d0 + 1));
      const amount = min + rnd() * (max - min);
      push(cat, merchant, amount, day, 'expense');
    }
  }
  // Rent is fixed on the 1st.
  push('housing', 'Rent — Maple Court Apt 4B', 1450, 1, 'expense');
  // A couple of one-off, month-specific expenses so months differ.
  const oneOffs = {
    '2026-06': [['shopping', 'Summer sandals — kids', 58, 14], ['health', 'Allergy tablets — Jordan', 19, 9]],
    '2026-07': [['entertainment', 'County fair tickets', 52, 19], ['transport', 'Car service — oil + filters', 148, 22]],
    '2026-08': [['kids', 'School supplies — new term', 87, 24], ['shopping', 'Backpack — Leo', 41, 25]],
    '2026-09': [['health', 'Flu shots — family', 76, 12], ['dining', 'Birthday dinner — Maya', 94, 20]],
    '2026-10': [['shopping', 'Winter coats — kids', 132, 16], ['entertainment', 'Pumpkin patch visit', 36, 26]],
    '2026-11': [['shopping', 'Winter coats — kids', 0, 0], ['kids', 'School trip — science museum', 38, 13]],
  };
  for (const [cat, merchant, amount, day] of oneOffs[month] || []) {
    if (amount > 0) push(cat, merchant, amount, day, 'expense');
  }
  for (const [merchant, amount, day] of INCOME_TEMPLATES) {
    const jitter = month === '2026-11' && merchant.includes('freelance') ? 1420 : amount;
    push('income', merchant, jitter, day, 'income');
  }
  txs.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1));
  return txs;
}

export function seedState() {
  const transactions = {};
  for (const m of MONTHS) transactions[m] = buildMonth(m);
  return {
    version: 1,
    household: HOUSEHOLD,
    months: MONTHS,
    currentMonth: HOUSEHOLD.month,
    transactions,
    budgets: { ...BUDGETS },
    goals: GOALS_SEED.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
  };
}

const KEY = 'hearth-ledger-v1';

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || !parsed.transactions) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode / storage full: the app keeps working in memory.
  }
}

export function freshState() {
  const state = seedState();
  saveState(state);
  return state;
}
