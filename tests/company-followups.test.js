// The Stripe page's payments-practice block (C5, 2026-11-29, FB-2026-11-29-1/-2):
// the bank's merchant, dispute and adoption challenges, and a four-step
// follow-up ladder on the merchant payments ledger the Stripe set was written
// on (moved off the card ledger 2026-12-23, C5). Every ladder query runs here and must
// return exactly the columns and rows the page prints; no step may reproduce
// a bank challenge's reference result (the page never shows an existing
// challenge's answer); every number in an answer is in its rows; titles and
// levels come from the live bank; every app link carries the door.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { FOLLOWUPS, followupsBlock, withFollowups, levelLabel, setLabel } from '../scripts/company-followups.mjs';
import { loadBank, facts } from '../scripts/build-company-pages.mjs';
import { FIRST_SCREENS } from '../scripts/company-first-screen.mjs';

const read = (rel) => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/\s+/g, ' ');
const cfg = FOLLOWUPS.stripe;
// The Stripe waiver in tests/company-pages.test.js, read as text: importing a
// test file would run its suite inside this one.
const stripeOffSet = () => {
  const src = fs.readFileSync(new URL('./company-pages.test.js', import.meta.url), 'latin1');
  const m = src.match(/'stripe-sql-interview': \[([\d,\s]+)\]/);
  return m ? m[1].split(',').map(Number) : [];
};

let db, bank, inSet;
beforeAll(() => {
  const sb = { window: { publicDatasetsData: {} }, console: { log() {} } };
  vm.createContext(sb);
  // The dataset the ladder names, from the file that holds it.
  const DATA_FILES = { finans_fraud: 'src/data/finans-fraud-data.js', finans_payments: 'src/data/payments-data.js' };
  vm.runInContext(read(DATA_FILES[cfg.dataset]), sb);
  const ds = sb.window.publicDatasetsData[cfg.dataset];
  db = new Database(':memory:');
  // The app's loadDataset typing: the column type from the first row's value.
  for (const [name, t] of Object.entries(ds.tables)) {
    const types = t.columns.map((_, i) => { const v = t.data[0]?.[i]; return typeof v === 'number' ? (Number.isInteger(v) ? 'INTEGER' : 'REAL') : 'TEXT'; });
    db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
    db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
  }
  bank = loadBank();
  inSet = new Set(facts(bank, cfg.name).ordered.map(c => c.id));
});

const run = (sql) => {
  const st = db.prepare(sql.replace(/;\s*$/, ''));
  return { cols: st.columns().map(c => c.name), rows: st.raw(true).all() };
};
// Numbers an answer may say that are words, not results: the bucket's edge
// (100), and the dispute lag and the ledger's last day ("2 to 20 days",
// "30 November"). Nothing else.
const ANSWER_WORDS = { 'Follow-up 2': ['100'], 'Follow-up 3': ['2', '20', '30'] };
const key = rows => JSON.stringify([...rows.map(r => JSON.stringify(r))].sort());

describe('the follow-up ladder: every shown query runs and prints what it returns', () => {
  for (const s of cfg.ladder) {
    it(`${s.label}: columns and rows are the query's own`, () => {
      const got = run(s.sql);
      expect(got.cols, `${s.label} columns`).toEqual(s.cols);
      expect(got.rows, `${s.label} rows`).toEqual(s.rows);
    });
    it(`${s.label}: every number in the answer is in the rows`, () => {
      const cells = new Set(s.rows.flat().filter(v => v !== null).map(String));
      const nums = s.answer.match(/\d{4}-\d{2}-\d{2}|\d+(?:\.\d+)?/g) || [];
      for (const n of nums) {
        const ok = cells.has(n) || (ANSWER_WORDS[s.label] || []).includes(n);
        expect(ok, `${s.label}: ${n} is not in the rows`).toBe(true);
      }
    });
  }

  it('the ladder runs on the ledger the Stripe set was written on', () => {
    expect(cfg.dataset).toBe('finans_payments');
    expect(cfg.ladderNote).toMatch(/merchant payments ledger the Stripe set was written on/);
    expect(text(followupsBlock('stripe', bank.byId, inSet))).toContain(cfg.ladderNote);
  });

  it('the base step runs on every succeeded charge: the categories add up to the ledger', () => {
    const total = run("SELECT COUNT(*) FROM charges WHERE status = 'succeeded'").rows[0][0];
    expect(cfg.ladder[0].rows.reduce((a, r) => a + r[1], 0)).toBe(total);
    // every dispute sits on a succeeded charge, so the base step counts them all
    expect(cfg.ladder[0].rows.reduce((a, r) => a + r[2], 0)).toBe(run('SELECT COUNT(*) FROM disputes').rows[0][0]);
  });

  it('each follow-up keeps the step before it and adds one idea', () => {
    const [q, f1, f2, f3] = cfg.ladder;
    const rule = "AND d.status IN ('lost', 'needs_response')";
    expect(f1.sql).toContain(rule);
    expect(q.sql).not.toContain('d.status');
    for (const s of [f2, f3]) expect(s.sql, s.label).toContain(rule);
    expect(f2.sql).toMatch(/CASE WHEN c\.amount >= 100/);
    expect(f3.sql).toMatch(/LAG\(/);
    // the rule lives in ON, never in WHERE
    for (const s of [f1, f2, f3]) expect(s.sql, s.label).not.toMatch(/WHERE[\s\S]*d\.status/);
  });

  it('every ladder step ends on a question written for the Stripe set', () => {
    const written = new Set(facts(bank, 'Stripe').ordered.filter(c => c.dataset === 'finans_payments').map(c => c.id));
    for (const s of cfg.ladder) expect(written.has(s.app.id), `${s.label} → ${s.app.id}`).toBe(true);
  });

  it('follow-up 3 says why the newest weeks read low: the ledger ends before their disputes arrive', () => {
    const f3 = cfg.ladder[3];
    const [lo, hi] = run('SELECT CAST(MIN(julianday(d.created_at) - julianday(c.created_at)) AS INTEGER), CAST(MAX(julianday(d.created_at) - julianday(c.created_at)) AS INTEGER) FROM disputes d JOIN charges c ON c.charge_id = d.charge_id').rows[0];
    expect(f3.answer).toContain(`${lo} to ${hi} days after the charge`);
    const last = run("SELECT date(MAX(created_at)) FROM charges").rows[0][0];
    expect(last).toBe('2026-11-30');
    expect(f3.answer).toContain('ends on 30 November');
    // the week after the jump is the one that reads 0
    const i = f3.rows.findIndex(r => r[4] === Math.max(...f3.rows.filter(x => x[4] !== null).map(x => x[4])));
    expect(f3.rows[i + 1][3]).toBe(0);
  });

  it('follow-up 1\'s trap: the same rule in WHERE reads 100% for every category left, and drops the one with none', () => {
    const t = cfg.ladder[1].trap;
    const got = run(t.sql).rows;
    expect(got.length).toBe(cfg.ladder[0].rows.length - 1);
    expect(got.map(r => r[0])).not.toContain(t.dropped);
    expect(cfg.ladder[1].rows.find(r => r[0] === t.dropped)[2]).toBe(0);
    for (const r of got) expect(r[1], r[0]).toBe(t.rate);
    expect(t.text).toContain(`${t.rate}%`);
    expect(fs.existsSync(new URL(`../src/data/sql-patterns.js`, import.meta.url))).toBe(true);
    expect(read('src/data/sql-patterns.js')).toContain(t.slug);
  });

  it('follow-up 3 names the week with the largest jump', () => {
    const f3 = cfg.ladder[3];
    const best = f3.rows.filter(r => r[4] !== null).reduce((a, r) => (r[4] > a[4] ? r : a));
    expect(f3.answer).toContain(best[0]);
    expect(f3.answer).toContain(String(best[4]));
  });
});

describe('no step shows the answer to an existing challenge', () => {
  it('no ladder result (or the trap\'s) equals a reference result on the same dataset', () => {
    const own = bank && [...bank.byId.values()].filter(c => c.dataset === cfg.dataset && c.solution);
    expect(own.length).toBeGreaterThan(10);
    const refs = new Map();
    for (const c of own) {
      try { refs.set(key(run(c.solution).rows), c.id); } catch { /* a solution this harness cannot run is not a match */ }
    }
    expect(refs.size).toBeGreaterThan(10);
    for (const s of cfg.ladder) expect(refs.get(key(s.rows)), `${s.label} reproduces challenge ${refs.get(key(s.rows))}`).toBeUndefined();
    expect(refs.get(key(run(cfg.ladder[1].trap.sql).rows))).toBeUndefined();
  });
});

describe('the challenge lists come from the live bank', () => {
  it('every id exists, sits on a card dataset, and is said at its real level and set', () => {
    const html = followupsBlock('stripe', bank.byId, inSet);
    const ids = [...cfg.groups.flatMap(g => g.ids), ...cfg.ladder.map(s => s.app.id)];
    for (const id of ids) {
      const c = bank.byId.get(id);
      expect(c, `challenge ${id}`).toBeTruthy();
      expect(['finans_fraud', 'finans_neobank', 'finans_payments'], `${id} dataset`).toContain(c.dataset);
      expect(text(html), `${id} title + level`).toContain(`${c.title} ${setLabel(c, inSet, 'Stripe')}`);
      expect(setLabel(c, inSet, 'Stripe').includes('Stripe set'), `${id} marked as the tag says`).toBe(inSet.has(id));
    }
  });

  it('every linked challenge outside the Stripe set is waived by id in OFF_SET_LINKS, and only those', () => {
    const ids = new Set([...cfg.groups.flatMap(g => g.ids), ...cfg.ladder.map(s => s.app.id)]);
    const off = [...ids].filter(id => !inSet.has(id)).sort((a, b) => a - b);
    // The waiver also holds the first screen's Debug item (2026-12-03), which
    // is not this block's: it is FIRST_SCREENS.stripe.debugId.
    expect(stripeOffSet().sort((a, b) => a - b)).toEqual([...off, FIRST_SCREENS.stripe.debugId].sort((a, b) => a - b));
    expect([...ids].filter(id => inSet.has(id)).length).toBeGreaterThanOrEqual(4);
  });

  it('a Hard outside the free previews says Pro', () => {
    expect(levelLabel(bank.byId.get(298))).toBe('(Hard, Pro)');
    expect(levelLabel(bank.byId.get(280))).toBe('(Medium)');
  });

  it('the merchant and dispute groups hold what their names say', () => {
    const group = label => cfg.groups.find(g => g.label === label);
    const [merchants, disputes] = [group('Merchants'), group('Disputes and chargebacks')];
    for (const id of merchants.ids) expect(bank.byId.get(id).tables, `${id}`).toContain('merchants');
    for (const id of disputes.ids) expect(bank.byId.get(id).tables, `${id}`).toContain('chargebacks');
  });

  // 2026-12-09 (C5): the questions written for the Stripe set lead the block.
  // Proven by two breaks: dropping 369 from the group failed "holds every
  // finans_payments question …"; swapping 361 and 363 failed "… in the set
  // view's order, so its first three are the free three".
  describe('the Stripe set\'s own questions lead the block', () => {
    const own = () => cfg.groups[0];
    const written = () => facts(bank, 'Stripe').ordered.filter(c => c.dataset === 'finans_payments').map(c => c.id);

    it('the first group is the Stripe set\'s own, and holds every finans_payments question tagged Stripe', () => {
      expect(own().label).toBe('Written for the Stripe set');
      expect(written().length).toBe(12);
      expect([...own().ids].sort((a, b) => a - b)).toEqual([...written()].sort((a, b) => a - b));
      for (const id of own().ids) expect(inSet.has(id), `${id} in the Stripe set`).toBe(true);
    });

    it('in the set view\'s order, so its first three are the free three', async () => {
      expect(own().ids).toEqual(written());
      const { companySetFreeIds } = await import('../src/utils/free-tier-boundary.js');
      const { COMMITTED_ARCHETYPES } = await import('../scripts/committed-archetypes.mjs');
      const free = [...companySetFreeIds(facts(bank, 'Stripe').ordered, 'Stripe', COMMITTED_ARCHETYPES)];
      if (free.length) {
        expect(own().ids.slice(0, free.length)).toEqual(free);
        expect(own().note).toMatch(/The first three are the ones free to try/);
        expect(free.length).toBe(3);
      }
    });

    it('the committed page links each of the twelve into the app, Hards marked Pro', () => {
      const html = read('src/stripe-sql-interview.html');
      for (const id of own().ids) {
        expect(html, `${id}`).toContain(`/app/?src=company-stripe&amp;challenge=${id}"`);
        const c = bank.byId.get(id);
        if (c.difficulty === 'Hard' && !c.freePreview) expect(setLabel(c, inSet, 'Stripe')).toBe('(Hard, Pro, Stripe set)');
      }
    });

    it('the intro names both ledgers, so no reader thinks every question runs on the card data', () => {
      expect(cfg.dataLabel).toMatch(/merchant payments ledger/);
      expect(cfg.dataLabel).toMatch(/card ledger/);
    });
  });

  it('the page says the bank has no product-adoption question', () => {
    expect(text(followupsBlock('stripe', bank.byId))).toMatch(/We have no product-adoption question yet/);
  });
});

describe('links, placement and copy rules', () => {
  const page = () => read('src/stripe-sql-interview.html');

  it('every app link in the block is /app/?src=company-stripe&challenge=<id>', () => {
    const html = followupsBlock('stripe', bank.byId);
    const hrefs = [...html.matchAll(/href="(\/app\/[^"]*)"/g)].map(m => m[1]);
    expect(hrefs.length).toBe(cfg.groups.flatMap(g => g.ids).length + cfg.ladder.length);
    for (const h of hrefs) expect(h).toMatch(/^\/app\/\?src=company-stripe&amp;challenge=\d+$/);
  });

  it('the committed page carries the block once, right before the FAQ, as the generator writes it', () => {
    const html = page();
    expect(html.split('<!-- company-followups:start -->').length).toBe(2);
    const end = html.indexOf('<!-- company-followups:end -->');
    expect(html.slice(end).replace('<!-- company-followups:end -->', '').trimStart().startsWith('<section id="faq"')).toBe(true);
    expect(withFollowups(html, 'stripe', bank.byId, inSet)).toBe(html);
  });

  it('no config, no block: another page is unchanged', () => {
    const wise = read('src/wise-sql-interview.html');
    expect(wise).not.toContain('company-followups');
    expect(withFollowups(wise, 'wise', bank.byId)).toBe(wise);
  });

  it('no format, frequency or price claim, and it says the questions are ours', () => {
    const t = text(followupsBlock('stripe', bank.byId));
    expect(t).toMatch(/our questions, not Stripe's/);
    expect(t).not.toMatch(/most[- ]asked|by frequency|commonly asked|Stripe asks|Stripe's interview|\$\d/i);
  });
});
