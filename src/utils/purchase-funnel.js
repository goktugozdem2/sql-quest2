// SQL Quest — purchase funnel, counted in people
//
// The monetization numbers in the metrics report count EVENTS, which
// flatters a broken checkout: one frustrated user cycling three plans in
// 37 seconds reads as three conversions off the modal. That actually
// happened (hrishi998, 2026-07-13; yisus, 2026-07-15) and it's why this
// exists — the question "who is close to buying" needs people, not clicks.
//
// Two rules the shape depends on:
//
//  1. Every rung is unioned with the rungs below it, so the funnel can only
//     narrow. A user who paid counts as having reached checkout even if the
//     earlier event failed to log.
//  2. Every rung is then intersected with the engaged population. Without
//     that, "shown the offer" counted 66 against an engaged base of 54,
//     because plenty of people meet the modal before their fifth solve. A
//     step that can exceed the one above it isn't measuring progression.
//
// Buyers below the engagement floor are real revenue but the wrong shape
// for this funnel, so they're reported beside it as purchasesOutsideEngaged.
//
// HORIZON, AND ITS FIX. `challenge_solved` events only start 2026-06-30, so
// event-derived engagement understates anyone active before that — elena has
// 134 solves in the users table and scored 0 here. Callers that can read the
// users table (the metrics report does) pass `options.solvesByUser`, a
// username → lifetime-solve-count map from `data->solvedChallenges`, which
// becomes the authority for both the engagement floor and hot-lead ranking.
// The event-derived count remains the fallback so pure-event callers (tests,
// ad-hoc reads) keep working — just with the horizon caveat back in force.

export const DEFAULT_MIN_SOLVES = 5;

// pro_events.metadata is double-encoded — jsonb holding a JSON string — so a
// single parse still leaves a string. Unwrap until it's an object.
export function parseEventMetadata(row) {
  let v = row?.metadata;
  for (let i = 0; i < 3 && typeof v === 'string'; i += 1) {
    try { v = JSON.parse(v); } catch (_) { return {}; }
  }
  return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
}

// A webhook payment that no account's access came from (2026-12-07,
// stripe-webhook #454): a paid invoice on a subscription no row holds the
// customer id of any more, written with `applied: false`. It is MONEY — the
// person paid — but usually not a new PERSON: the same buyer's own
// subscription already wrote an applied row. docs/agent/metrics.md,
// "applied: false" and "distinct payers".
export function isUnappliedPayment(row) {
  if (!row || (row.event !== 'pro_purchase_completed' && row.event !== 'pro_renewal_completed')) return false;
  return parseEventMetadata(row).applied === false;
}

// Money rows: a purchase or a renewal, applied or not.
export const isPaymentRow = r =>
  !!r && (r.event === 'pro_purchase_completed' || r.event === 'pro_renewal_completed');

const realUsername = u => typeof u === 'string' && u !== '' && u !== 'unknown';

// Distinct payers (2026-12-07, second A0 REVISE on #454) — the ONE rule,
// mirrored by scripts/scorecard-weekly.sql's `payer` CTE and stated in
// metrics.md. Over `rows` restricted to `events`:
//   - an applied row (no `applied` key, or anything but false) is its
//     username's payment;
//   - an applied:false row adds a payer ONLY if no applied row (any of the
//     money events, lifetime of `rows`) carries its username or its
//     stripe_customer_id — then it is keyed by its real username, else
//     'cus:<customer>', else 'sub:<subscription>' (never 'unknown').
// Returns the set of keys; a key without a prefix is a username.
export function distinctPayerKeys(rows = [], events = ['pro_purchase_completed']) {
  const list = Array.isArray(rows) ? rows : [];
  const appliedUsers = new Set();
  const appliedCustomers = new Set();
  for (const r of list) {
    if (!isPaymentRow(r) || isUnappliedPayment(r)) continue;
    if (realUsername(r.username)) appliedUsers.add(r.username);
    const cid = parseEventMetadata(r).stripe_customer_id;
    if (typeof cid === 'string' && cid) appliedCustomers.add(cid);
  }
  const keys = new Set();
  for (const r of list) {
    if (!r || !events.includes(r.event)) continue;
    if (!isUnappliedPayment(r)) {
      if (r.username) keys.add(r.username);
      continue;
    }
    const m = parseEventMetadata(r);
    const cid = typeof m.stripe_customer_id === 'string' && m.stripe_customer_id ? m.stripe_customer_id : null;
    if (realUsername(r.username) && appliedUsers.has(r.username)) continue;
    if (cid && appliedCustomers.has(cid)) continue;
    if (realUsername(r.username)) keys.add(r.username);
    else if (cid) keys.add(`cus:${cid}`);
    else if (m.stripe_subscription_id) keys.add(`sub:${m.stripe_subscription_id}`);
  }
  return keys;
}

const usersWhere = (rows, pred) =>
  new Set(rows.filter(pred).map(r => r.username).filter(Boolean));
const union = (...sets) => new Set(sets.flatMap(s => [...s]));
const pct = (num, den) => (den ? Math.round((num / den) * 1000) / 10 : 0);

export function computePurchaseFunnel(proEvents = [], options = {}) {
  const minSolves = options.minSolves ?? DEFAULT_MIN_SOLVES;
  const rows = Array.isArray(proEvents) ? proEvents : [];

  // Two sources, both lower bounds, each blind in a different place:
  // events start 2026-06-30 (undercount pre-July registered users — elena,
  // 134 table solves, 0 events), and the users table never persisted guest
  // progress until 2026-07-24 (undercount guests — 91 of them solved 215
  // challenges with permanently empty rows). Per-user MAX of the two is the
  // honest union. This replaces the earlier "map wins outright" rule, which
  // fixed elena by disappearing the guests.
  const eventSolves = rows
    .filter(r => r && r.reason === 'activation_funnel' && r.event === 'challenge_solved' && r.username)
    .reduce((acc, r) => { acc[r.username] = (acc[r.username] || 0) + 1; return acc; }, {});
  const tableSolves = options.solvesByUser && typeof options.solvesByUser === 'object'
    ? options.solvesByUser : null;
  const solvesByUser = tableSolves
    ? Object.fromEntries(
        [...new Set([...Object.keys(tableSolves), ...Object.keys(eventSolves)])]
          .map(u => [u, Math.max(tableSolves[u] || 0, eventSolves[u] || 0)]),
      )
    : eventSolves;
  const engagedUsers = new Set(
    Object.entries(solvesByUser).filter(([, n]) => n >= minSolves).map(([u]) => u),
  );

  // Distinct payers by the one rule (distinctPayerKeys): an applied:false
  // row is a buyer only when no applied row names the same person. Keys
  // without a prefix are usernames — the only ones the funnel can place.
  const purchasedUsers = new Set([...distinctPayerKeys(rows, ['pro_purchase_completed', 'pro_renewal_completed'])]
    .filter(k => !/^(cus|sub):/.test(k)));
  const unappliedPayers = usersWhere(rows, isUnappliedPayment);
  const checkoutUsers = union(usersWhere(rows, r => r.event === 'pro_checkout_clicked'), purchasedUsers);
  const planClickUsers = union(usersWhere(rows, r => /^click_/.test(r.event || '')), checkoutUsers);
  const askedUsers = union(
    usersWhere(rows, r => r.event === 'pro_modal_shown' || r.event === 'modal_shown'),
    planClickUsers,
  );

  const inEngaged = set => [...set].filter(u => engagedUsers.has(u)).length;
  const steps = [
    ['engaged', engagedUsers.size],
    ['shown_the_offer', inEngaged(askedUsers)],
    ['clicked_a_plan', inEngaged(planClickUsers)],
    ['reached_checkout', inEngaged(checkoutUsers)],
    ['purchased', inEngaged(purchasedUsers)],
  ].map(([step, users], i, arr) => ({
    step,
    users,
    fromPrevPct: i === 0 ? null : pct(users, arr[i - 1][1]),
    fromEngagedPct: pct(users, arr[0][1]),
  }));

  // How often an asked user actually gets asked. The offer firing once
  // across weeks of daily use is a different problem from the offer being
  // rejected, and the two look identical if you only count distinct users.
  const askCounts = rows
    .filter(r => r.event === 'pro_modal_shown' && r.username)
    .reduce((acc, r) => { acc[r.username] = (acc[r.username] || 0) + 1; return acc; }, {});
  const askValues = Object.values(askCounts);
  const avgTimesAsked = askValues.length
    ? Math.round((askValues.reduce((a, b) => a + b, 0) / askValues.length) * 10) / 10
    : 0;

  const engagedNeverAsked = [...engagedUsers]
    .filter(u => !askedUsers.has(u) && !purchasedUsers.has(u));

  // Why checkout clicks died. never_navigated and instant_bounce are
  // defects; only left_checkout is a price signal. Before the
  // pro_checkout_returned event (2026-07-23) these were one
  // undifferentiated "clicked but didn't buy".
  const checkoutReturns = rows.filter(r => r.event === 'pro_checkout_returned');
  const checkoutOutcomes = checkoutReturns.reduce((acc, r) => {
    const k = parseEventMetadata(r).outcome || 'unknown';
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
  const defects = (checkoutOutcomes.never_navigated || 0) + (checkoutOutcomes.instant_bounce || 0);

  const rungOf = u => (checkoutUsers.has(u) ? 1 : planClickUsers.has(u) ? 2 : askedUsers.has(u) ? 3 : 4);
  const hotLeads = [...union(engagedUsers, checkoutUsers, planClickUsers)]
    .filter(u => !purchasedUsers.has(u))
    .map(u => ({
      username: u,
      rung: rungOf(u),
      solves: solvesByUser[u] || 0,
      timesAsked: askCounts[u] || 0,
      isGuest: /^guest/i.test(u),
    }))
    .sort((a, b) => a.rung - b.rung || b.solves - a.solves);

  return {
    engagedMinSolves: minSolves,
    // The report states its own data source so a reader can tell whether
    // the horizon caveat applies to the numbers in front of them.
    solvesSource: tableSolves
      ? 'max(users_table, events)' : 'events_since_2026-06-30',
    steps,
    purchasesOutsideEngaged: [...purchasedUsers].filter(u => !engagedUsers.has(u)).length,
    // usernames with a payment that extended nothing (money; a new payer
    // only under distinctPayerKeys' rule) — labelled, never subtracted
    unappliedPayers: unappliedPayers.size,
    engagedNeverAsked,
    avgTimesAsked,
    checkoutOutcomes,
    checkoutReturnCount: checkoutReturns.length,
    checkoutDefectRatePct: pct(defects, checkoutReturns.length),
    hotLeads,
  };
}
