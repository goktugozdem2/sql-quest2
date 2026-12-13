// Generate the synthetic PAYMENTS LEDGER. Output → src/data/payments-data.js
// (dataset key `finans_payments`).
//
// WHY THIS EXISTS (2026-12-04)
//   The founder signed Stripe as the third interview-prep member (chat,
//   2026-12-04, "Stripe için başlat"). The archetype checklist
//   (src/data/interview-archetypes.js, step 2) asks whether an existing
//   dataset is shaped like the screen. None is: `finans_fraud` is a card
//   issuer's ledger whose 2,165 transactions are all `completed` (no
//   declines, refunds, fees or payouts), and `finans_neobank` is a consumer
//   bank. The dated Stripe reports (docs/reads/companies/stripe.md, re-read
//   2026-12-03) ask merchant-side questions: each day's approval and decline
//   share, merchants ranked by chargeback rate over the last 30 days
//   (payments joined to disputes), a metric chosen and defended, and records
//   reconciled between two sources. "Close enough" is a no, so this is the
//   data, authored.
//
// WHAT IT HOLDS — a payments platform's view of its merchants, all in USD:
//   merchants  — category, country, pricing plan, the day they joined
//   charges    — one row per attempt: succeeded or failed, a decline_code on
//                every failure (NULL otherwise), the customer who paid
//   refunds    — partial or full, after the charge; some charges have two
//   disputes   — on succeeded charges, with a reason and a status
//   fees       — one processing fee per succeeded charge (the merchant's
//                plan rate) and a 15.00 fee per dispute
//   payouts    — one per merchant per month with any balance: the month's
//                succeeded charges, less refunds, fees and disputed amounts
//                dated in that month. Three payouts carry a difference the
//                ledger does not explain — the reconciliation question's
//                answer — and one payout failed.
//
// PATTERNS PLANTED ON PURPOSE (the questions read them):
//   - a card-testing burst: 2026-11-18, 02:00-03:00, one digital-goods
//     merchant, many small failed charges from new customers — the day the
//     platform decline rate jumps;
//   - declined-then-retried: some failed charges are followed by a success
//     from the same customer at the same merchant within hours, some not;
//   - two merchants with no succeeded charge in November, one of them with
//     only failed November attempts (an anti-join that must filter status);
//   - charges with two partial refunds (the fan-out a gross-minus-refunds
//     join falls into).
//
// SCALE — lean on purpose: it is inlined into public/data.js, which has a
// gzip budget (.size-limit.json). A few hundred rows per table at most.
//
// DETERMINISTIC — seeded Mulberry32, seed 20261204. Regeneration reproduces
// the file byte for byte (tests/payments-ledger.test.js pins it).
//
//   node scripts/generate-payments-ledger.js
//
// Synthetic throughout. No real merchant, customer or card. Not affiliated
// with Stripe or any payments company; "payments platform" is a shape.

import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SEED = 20261204;

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t = (t + 0x6D2B79F5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(SEED);
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const cents = (x) => Math.round(x * 100) / 100;
const pad = (n) => String(n).padStart(2, '0');

// ── calendar ────────────────────────────────────────────────────────────────
const START = Date.UTC(2026, 8, 1); // 2026-09-01
const DAYS = 91;                    // through 2026-11-30
const DAY = 86400000;
const ts = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00`;
};
const dateOf = (s) => s.slice(0, 10);
const atDay = (day, h, m, s) => START + day * DAY + ((h * 60 + m) * 60 + s) * 1000;

// ── merchants ───────────────────────────────────────────────────────────────
// [name, category, country, plan, created_on, monthly charge weights Sep/Oct/Nov, amount range]
const PLANS = { standard: [0.029, 0.30], volume: [0.025, 0.25], custom: [0.022, 0.20] };
const M = [
  ['Lumen Notes',        'saas',          'US', 'standard', '2025-03-14', [9, 9, 10],  [12, 49]],
  ['Copperleaf Books',   'ecommerce',     'GB', 'standard', '2025-06-02', [8, 7, 9],   [9, 60]],
  ['Brightline Fitness', 'saas',          'US', 'volume',   '2024-11-20', [12, 12, 13], [29, 89]],
  ['Harbor Stays',       'travel',        'IE', 'custom',   '2024-05-08', [7, 8, 7],   [180, 640]],
  ['Pixelvault',         'digital_goods', 'NL', 'standard', '2025-09-30', [6, 7, 8],   [4, 25]],
  ['Fernway Market',     'marketplace',   'DE', 'volume',   '2025-01-17', [11, 12, 12], [20, 150]],
  ['Quill & Ink',        'ecommerce',     'FR', 'standard', '2025-08-11', [6, 5, 0],   [15, 80]],
  ['Saltbox Kitchen',    'food_delivery', 'GB', 'volume',   '2025-04-22', [10, 11, 12], [14, 45]],
  ['Orbit Learning',     'saas',          'DE', 'custom',   '2024-09-03', [8, 8, 9],   [40, 120]],
  ['Tidewater Tours',    'travel',        'US', 'standard', '2025-07-19', [5, 5, 4],   [90, 420]],
  ['Mossgrove Games',    'digital_goods', 'US', 'standard', '2026-02-10', [6, 6, 6],   [5, 30]],
  ['Juniper Supply',     'marketplace',   'NL', 'standard', '2026-05-05', [5, 4, 0],   [25, 140]],
];
// Juniper Supply: its November attempts all fail (added below) — no success in November.
// Quill & Ink: no November charge at all.
const merchants = M.map(([name, category, country, plan, created], i) =>
  ({ merchant_id: i + 1, name, category, country, pricing_plan: plan, created_on: created }));

// ── charges ─────────────────────────────────────────────────────────────────
const DECLINES = [['insufficient_funds', 5], ['generic_decline', 4], ['expired_card', 2], ['incorrect_cvc', 2], ['do_not_honor', 1]];
const declineCode = () => {
  const total = DECLINES.reduce((s, [, w]) => s + w, 0);
  let x = rnd() * total;
  for (const [c, w] of DECLINES) { if ((x -= w) < 0) return c; }
  return DECLINES[0][0];
};
let nextCustomer = 1;
const pools = merchants.map(() => []);
const customerFor = (mi) => {
  const pool = pools[mi];
  if (pool.length < 4 || rnd() < 0.55) { const c = nextCustomer++; pool.push(c); return c; }
  return pick(pool);
};
const MONTH_DAYS = [[0, 30], [30, 61], [61, 91]];
const raw = [];
M.forEach((m, mi) => {
  const [lo, hi] = m[6];
  m[5].forEach((n, month) => {
    const [d0, d1] = MONTH_DAYS[month];
    for (let k = 0; k < n; k++) {
      const day = int(d0, d1 - 1);
      const at = atDay(day, int(7, 22), int(0, 59), int(0, 59));
      const failed = rnd() < 0.11;
      raw.push({ mi, at, customer: customerFor(mi), amount: cents(lo + rnd() * (hi - lo)), failed, code: failed ? declineCode() : null });
    }
  });
});
// Juniper Supply's November: three attempts, every one declined.
for (const [day, code] of [[64, 'insufficient_funds'], [72, 'generic_decline'], [83, 'do_not_honor']]) {
  raw.push({ mi: 11, at: atDay(day, int(9, 20), int(0, 59), int(0, 59)), customer: customerFor(11), amount: cents(25 + rnd() * 100), failed: true, code });
}
// Declined, then retried: the same customer at the same merchant, 4 to 20
// hours later, succeeds. Every third failure (by time) is retried this way.
const failures = raw.filter(r => r.failed && r.mi !== 11).sort((a, b) => a.at - b.at);
failures.forEach((f, i) => {
  if (i % 3 !== 0) return;
  const later = f.at + int(4 * 60, 20 * 60) * 60000;
  if (later >= START + DAYS * DAY) return;
  raw.push({ mi: f.mi, at: later, customer: f.customer, amount: f.amount, failed: false, code: null });
});
// The card-testing burst: 2026-11-18 02:00-03:00 at Pixelvault (merchant 5).
const BURST_DAY = 78; // 2026-11-18
for (let k = 0; k < 16; k++) {
  const code = k % 4 === 3 ? 'incorrect_cvc' : 'generic_decline';
  raw.push({ mi: 4, at: atDay(BURST_DAY, 2, int(0, 59), int(0, 59)), customer: nextCustomer++, amount: cents(1 + rnd()), failed: true, code });
}
// One ordinary decline elsewhere the same day, so the burst is most of the day, not all of it.
raw.push({ mi: 7, at: atDay(BURST_DAY, 18, 12, 40), customer: customerFor(7), amount: 31.4, failed: true, code: 'insufficient_funds' });
raw.sort((a, b) => a.at - b.at || a.mi - b.mi);
const charges = raw.map((r, i) => ({
  charge_id: i + 1, merchant_id: r.mi + 1, customer_id: r.customer, created_at: ts(r.at),
  amount: r.amount, status: r.failed ? 'failed' : 'succeeded', decline_code: r.code,
}));
const succeeded = charges.filter(c => c.status === 'succeeded');

// ── refunds ─────────────────────────────────────────────────────────────────
const refunds = [];
const REFUND_REASONS = ['requested_by_customer', 'requested_by_customer', 'duplicate', 'fraudulent'];
succeeded.forEach((c, i) => {
  if (i % 9 !== 4) return;
  const at = Date.parse(c.created_at.replace(' ', 'T') + 'Z') + int(1, 18) * DAY + int(0, 600) * 60000;
  if (at >= START + DAYS * DAY) return;
  const two = refunds.length % 4 === 1;
  if (two) {
    const first = cents(c.amount * 0.4);
    refunds.push({ charge_id: c.charge_id, at, amount: first, reason: 'requested_by_customer' });
    const at2 = at + int(1, 5) * DAY;
    if (at2 < START + DAYS * DAY) refunds.push({ charge_id: c.charge_id, at: at2, amount: cents(c.amount * 0.3), reason: 'requested_by_customer' });
  } else {
    refunds.push({ charge_id: c.charge_id, at, amount: rnd() < 0.6 ? c.amount : cents(c.amount * 0.5), reason: pick(REFUND_REASONS) });
  }
});
refunds.sort((a, b) => a.at - b.at || a.charge_id - b.charge_id);
const refundRows = refunds.map((r, i) => ({ refund_id: i + 1, charge_id: r.charge_id, created_at: ts(r.at), amount: r.amount, reason: r.reason }));

// ── disputes ────────────────────────────────────────────────────────────────
// Concentrated where disputes live: digital goods, travel, one marketplace.
const DISPUTE_RATE = { 5: 0.35, 11: 0.3, 4: 0.2, 10: 0.2, 6: 0.1 };
const DISPUTE_REASONS = ['fraudulent', 'fraudulent', 'product_not_received', 'subscription_canceled', 'duplicate'];
const refunded = new Set(refunds.map(r => r.charge_id));
const disputes = [];
for (const c of succeeded) {
  const rate = DISPUTE_RATE[c.merchant_id] || 0.03;
  if (refunded.has(c.charge_id) || rnd() >= rate) continue;
  const at = Date.parse(c.created_at.replace(' ', 'T') + 'Z') + int(2, 20) * DAY + int(0, 600) * 60000;
  if (at >= START + DAYS * DAY) continue;
  const age = (START + DAYS * DAY - at) / DAY;
  const status = age < 10 ? 'needs_response' : age < 20 ? pick(['under_review', 'won', 'lost']) : pick(['won', 'lost', 'lost']);
  disputes.push({ charge_id: c.charge_id, at, amount: c.amount, reason: pick(DISPUTE_REASONS), status });
}
disputes.sort((a, b) => a.at - b.at || a.charge_id - b.charge_id);
const disputeRows = disputes.map((d, i) => ({ dispute_id: i + 1, charge_id: d.charge_id, created_at: ts(d.at), amount: d.amount, reason: d.reason, status: d.status }));

// ── fees ────────────────────────────────────────────────────────────────────
const planOf = new Map(merchants.map(m => [m.merchant_id, m.pricing_plan]));
const DISPUTE_FEE = 15;
const fees = [
  ...succeeded.map(c => { const [pct, fixed] = PLANS[planOf.get(c.merchant_id)]; return { charge_id: c.charge_id, type: 'processing', amount: cents(c.amount * pct + fixed) }; }),
  ...disputeRows.map(d => ({ charge_id: d.charge_id, type: 'dispute', amount: DISPUTE_FEE })),
];

// ── payouts ─────────────────────────────────────────────────────────────────
// Net per merchant per calendar month, each money movement dated by its own
// created_at: + succeeded charges, - refunds, - processing fees (dated with
// their charge), - disputed amounts and dispute fees (dated with the dispute).
const chargeById = new Map(charges.map(c => [c.charge_id, c]));
const MONTHS = [['2026-09-01', '2026-09-30', '2026-10-02'], ['2026-10-01', '2026-10-31', '2026-11-02'], ['2026-11-01', '2026-11-30', '2026-12-02']];
const monthIx = (s) => MONTHS.findIndex(([a, b]) => dateOf(s) >= a && dateOf(s) <= b);
const net = new Map(); // `${merchant}|${month}` → cents
const add = (merchant, when, x) => { const k = `${merchant}|${monthIx(when)}`; net.set(k, (net.get(k) || 0) + Math.round(x * 100)); };
for (const c of succeeded) add(c.merchant_id, c.created_at, c.amount);
for (const f of fees) {
  if (f.type !== 'processing') continue;
  const c = chargeById.get(f.charge_id);
  add(c.merchant_id, c.created_at, -f.amount);
}
for (const r of refundRows) add(chargeById.get(r.charge_id).merchant_id, r.created_at, -r.amount);
for (const d of disputeRows) add(chargeById.get(d.charge_id).merchant_id, d.created_at, -(d.amount + DISPUTE_FEE));
// The three differences the ledger does not explain, and the failed payout.
const OFF = { '3|1': -25.0, '6|2': 14.5, '8|0': -3.2 };
const FAILED = '10|1';
const payouts = [];
for (const m of merchants) {
  MONTHS.forEach(([a, b, arrival], mi) => {
    const k = `${m.merchant_id}|${mi}`;
    if (!net.has(k) || net.get(k) <= 0) return;
    payouts.push({ merchant_id: m.merchant_id, period_start: a, period_end: b, arrival_date: arrival,
      amount: cents(net.get(k) / 100 + (OFF[k] || 0)), status: k === FAILED ? 'failed' : 'paid' });
  });
}
payouts.sort((x, y) => x.period_start.localeCompare(y.period_start) || x.merchant_id - y.merchant_id);
const payoutRows = payouts.map((p, i) => ({ payout_id: i + 1, ...p }));

// ── write ───────────────────────────────────────────────────────────────────
const rows = (list, cols) => list.map(o => cols.map(c => o[c] ?? null));
const T = {
  merchants: ['merchant_id', 'name', 'category', 'country', 'pricing_plan', 'created_on'],
  charges: ['charge_id', 'merchant_id', 'customer_id', 'created_at', 'amount', 'status', 'decline_code'],
  refunds: ['refund_id', 'charge_id', 'created_at', 'amount', 'reason'],
  disputes: ['dispute_id', 'charge_id', 'created_at', 'amount', 'reason', 'status'],
  fees: ['charge_id', 'type', 'amount'],
  payouts: ['payout_id', 'merchant_id', 'period_start', 'period_end', 'arrival_date', 'amount', 'status'],
};
const src = { merchants, charges, refunds: refundRows, disputes: disputeRows, fees, payouts: payoutRows };
const data = {
  name: 'Payments Ledger',
  icon: 'CreditCard',
  description: `A payments platform's merchant ledger in USD: ${merchants.length} merchants, ${charges.length} charges (succeeded or failed, with a decline code), refunds, disputes, fees and monthly payouts. Approval rates, dispute rates, net volume, take rate, reconciliation.`,
  source: 'Synthetic (generated with deterministic seed)',
  sector: 'finans',
  tables: Object.fromEntries(Object.entries(T).map(([t, cols]) => [t, { columns: cols, data: rows(src[t], cols) }])),
};

const banner = `// SQL Quest — payments ledger synthetic dataset (generated)
//
// DO NOT EDIT BY HAND. Regenerate via:
//   node scripts/generate-payments-ledger.js
//
// Synthetic — seed ${SEED}. A payments platform's view of ${merchants.length} merchants
// (USD): charges with a status and a decline_code, refunds, disputes, fees
// and monthly payouts. Built for approval and decline rates, dispute rates
// over a window, net volume, take rate and payout reconciliation. Not
// affiliated with any payments company; "payments platform" is a shape.
//`;
const out = `${banner}
window.publicDatasetsData = window.publicDatasetsData || {};
window.publicDatasetsData.finans_payments = ${JSON.stringify(data)};
`;
const outPath = path.join(ROOT, 'src/data/payments-data.js');
fs.writeFileSync(outPath, out);
console.log(`[generate-payments-ledger] wrote ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
for (const [t, v] of Object.entries(data.tables)) console.log(`  ${t.padEnd(10)} ${v.data.length}`);
console.log(`  failed charges ${charges.filter(c => c.status === 'failed').length}, payouts off ${Object.keys(OFF).length}, failed payout ${FAILED}`);
