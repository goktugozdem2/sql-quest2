// The Practice tab's company filter (design review 2026-12-16, B1).
//
// The designer's read of the Challenges list: "the company filter is the
// product's main selling point, and it is buried." It sat under "More
// filters" as twelve hard-coded buttons; Capital One and Revolut, the two
// signed interview sets, were not among them. It is now the first filter,
// one dropdown over every company the bank tags, grouped by sector (the
// designer: past 25–30 companies, pick the sector first), each with its
// count.
//
// Groups are the company pages' own sectors (scripts/build-company-crosslinks.mjs
// COMPANIES[*].sector) so the app and the site sort a company the same way;
// tests/company-filter.test.js binds the two.

export const COMPANY_FILTER_GROUPS = [
  { id: 'fintech', en: 'Fintech & banking', tr: 'Fintek ve bankacılık' },
  { id: 'bigtech', en: 'Big tech', tr: 'Büyük teknoloji' },
  { id: 'consumer', en: 'Consumer & marketplaces', tr: 'Tüketici ve pazar yerleri' },
  { id: 'ailab', en: 'AI labs', tr: 'Yapay zekâ şirketleri' },
  { id: 'datainfra', en: 'Data infrastructure', tr: 'Veri altyapısı' },
  { id: 'industrial', en: 'Industrial', tr: 'Sanayi' },
];

export const COMPANY_GROUP = {
  'Capital One': 'fintech', Revolut: 'fintech', Stripe: 'fintech', Plaid: 'fintech', Ramp: 'fintech',
  Wise: 'fintech', JPMorgan: 'fintech', 'Morgan Stanley': 'fintech', 'Goldman Sachs': 'fintech',
  Bloomberg: 'fintech', PayPal: 'fintech', Coinbase: 'fintech', Monzo: 'fintech', Chime: 'fintech',
  Amazon: 'bigtech', Google: 'bigtech', Meta: 'bigtech', Apple: 'bigtech', Netflix: 'bigtech',
  LinkedIn: 'bigtech', Microsoft: 'bigtech',
  Uber: 'consumer', Airbnb: 'consumer', Shopify: 'consumer', Spotify: 'consumer',
  DoorDash: 'consumer', Walmart: 'consumer', TikTok: 'consumer',
  OpenAI: 'ailab', Anthropic: 'ailab',
  NVIDIA: 'datainfra', Databricks: 'datainfra', Snowflake: 'datainfra',
  Tesla: 'industrial',
};

// Every company the bank tags, with its count, in COMPANY_FILTER_GROUPS
// order; inside a group the bigger set first, then by name. A company with
// no tagged challenge is left out (an empty option is a dead end), and so is
// a tag with no group: it would have no sector to sit under.
export function companyFilterGroups(challenges, lang = 'en') {
  const counts = new Map();
  for (const c of challenges || []) {
    for (const co of new Set(c && Array.isArray(c.companies) ? c.companies : [])) {
      if (COMPANY_GROUP[co]) counts.set(co, (counts.get(co) || 0) + 1);
    }
  }
  return COMPANY_FILTER_GROUPS
    .map(g => ({
      id: g.id,
      label: lang === 'tr' ? g.tr : g.en,
      companies: [...counts.entries()]
        .filter(([co]) => COMPANY_GROUP[co] === g.id)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    }))
    .filter(g => g.companies.length > 0);
}
