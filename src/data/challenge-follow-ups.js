// The interviewer's follow-ups after a correct answer (FB-2026-11-29-2,
// 2026-12-07): the anchor challenges, their steps, and each step's pinned
// reference. Content only — the logic is src/utils/challenge-follow-ups.js,
// the card src/follow-ups/entry.jsx, the wiring src/app.jsx, behind
// `challengeFollowUps` (dark). An ES module bundled into public/follow-ups.js,
// which the app loads only when a follow-up opens — in neither app.js nor
// data.js (the bundle budgets in .size-limit.json).
//
// Every reference runs on the anchor's dataset in
// tests/challenge-follow-ups.test.js and its rows are pinned there: the
// grader compares a person's rows to the reference's, so a drifting result
// would accept wrong answers. A step's `done` line may only state numbers
// that are in its rows (same test). Two steps at most per anchor.
//
// Anchor 362, "Dispute Rate per Merchant, Last 30 Days" (Stripe set, one of
// the Stripe view's free three) — not 280, BACKLOG's first suggestion, which
// sits in the Capital One set on the issuer ledger.
export const FOLLOW_UPS = {
  362: {
    dataset: 'finans_payments',
    steps: [
      {
        // A minimum-VOLUME rule: a condition on SUM(amount), so it joins the
        // count in HAVING. A per-charge `WHERE amount >= 250` keeps one row.
        ask: 'Risk pushes back: a rate on a merchant that processed less than $250 in November is noise. Keep the 5-charge rule, and also drop any merchant whose succeeded November charges total less than $250. Same columns, same order.',
        ask_tr: 'Risk ekibi itiraz ediyor: Kasım\'da 250 dolardan az işlem hacmi olan bir üye işyerinin oranı gürültüdür. 5 işlem kuralını koru ve ayrıca Kasım\'daki başarılı işlemlerinin toplamı 250 dolardan az olan üye işyerlerini çıkar. Aynı kolonlar, aynı sıralama.',
        reference: "SELECT m.name AS merchant, COUNT(*) AS charges, COUNT(d.dispute_id) AS disputes, ROUND(100.0 * COUNT(d.dispute_id) / COUNT(*), 2) AS dispute_rate_pct FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id LEFT JOIN disputes d ON d.charge_id = c.charge_id WHERE c.status = 'succeeded' AND c.created_at >= '2026-11-01' AND c.created_at < '2026-12-01' GROUP BY m.merchant_id, m.name HAVING COUNT(*) >= 5 AND SUM(c.amount) >= 250 ORDER BY dispute_rate_pct DESC, merchant",
        // Read after the card's "Correct." — so no "Right:" of its own, and
        // the new leader is named once, by step 2's question, which must
        // stand alone once a wrong answer replaces this line.
        done: 'A volume rule is a condition on a SUM, so it sits in HAVING beside the count. Mossgrove Games and Pixelvault drop out.',
        done_tr: 'Hacim kuralı bir SUM üzerindeki koşuldur, bu yüzden sayımın yanında HAVING\'de durur. Mossgrove Games ve Pixelvault düşer.',
      },
      {
        // The anomaly: is Copperleaf's 25% new? Every month of the ledger,
        // no minimums — the prompt says so, because step 1's rules carried
        // over would be judged on months: the $250 minimum drops September
        // and October (a fail), the 5-charge rule happens to keep all three.
        // Keeping the November window gives one row.
        ask: 'Copperleaf Books now leads at 25%. Is that new? Show its dispute rate for every month of the whole ledger, with no minimums (drop the November window and both HAVING rules): month (YYYY-MM of created_at), charges, disputes, dispute_rate_pct, succeeded charges only, ordered by month. In which month did the rate jump?',
        ask_tr: 'Copperleaf Books artık %25 ile başta. Bu yeni mi? Tüm defterin her ayı için itiraz oranını göster, minimum yok (Kasım penceresini ve iki HAVING kuralını kaldır): month (created_at\'in YYYY-MM hali), charges, disputes, dispute_rate_pct; yalnızca başarılı işlemler, month\'a göre sıralı. Oran hangi ay sıçradı?',
        reference: "SELECT strftime('%Y-%m', c.created_at) AS month, COUNT(*) AS charges, COUNT(d.dispute_id) AS disputes, ROUND(100.0 * COUNT(d.dispute_id) / COUNT(*), 2) AS dispute_rate_pct FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id LEFT JOIN disputes d ON d.charge_id = c.charge_id WHERE c.status = 'succeeded' AND m.name = 'Copperleaf Books' GROUP BY month ORDER BY month",
        done: 'November. September and October had no disputes on 15 charges; November has 2 on 8. Say it that way: the rate is new this month and rests on two disputes, so read those two before calling the merchant risky.',
        done_tr: 'Kasım. Eylül ve Ekim\'de 15 işlemde hiç itiraz yok; Kasım\'da 8 işlemde 2. Böyle söyle: oran bu ay ortaya çıktı ve iki itiraza dayanıyor; üye işyerine riskli demeden önce o iki itiraza bak.',
      },
    ],
  },
};

// The card's words, both languages (tests: the same keys in each).
export const FOLLOW_UP_COPY = {
  en: {
    eyebrow: 'Follow-up from the interviewer',
    stepOf: (n, total) => `${n} of ${total}`,
    lead: 'Keep your query in the editor and change it for this.',
    submit: 'Submit follow-up',
    skip: 'Skip',
    correct: 'Correct.',
    wrong: 'Not yet.',
    unchanged: 'Change your query for the follow-up: this is the one already graded.',
    noSolve: 'A follow-up is practice: it adds no solve and no XP.',
    finished: 'Both follow-ups done.',
  },
  tr: {
    eyebrow: 'Mülakatçıdan ek soru',
    stepOf: (n, total) => `${n} / ${total}`,
    lead: 'Sorgunu editörde tut ve bunun için değiştir.',
    submit: 'Ek soruyu gönder',
    skip: 'Geç',
    correct: 'Doğru.',
    wrong: 'Henüz değil.',
    unchanged: 'Ek soru için sorgunu değiştir: bu, zaten değerlendirilen sorgu.',
    noSolve: 'Ek soru pratiktir: çözüm ya da XP eklemez.',
    finished: 'İki ek soru da tamam.',
  },
};
