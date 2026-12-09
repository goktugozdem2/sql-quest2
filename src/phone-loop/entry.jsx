// The phone practice loop — the lazy half (flag `phoneQuickLoop`, dark,
// 2026-12-10). "5-minute SQL, no typing."
//
// Built into public/phone-loop.js (vite.phone-loop.config.js), NOT into
// app.js: the app injects it only on a phone (viewport under 768 wide) with
// the flag on, on the Coach or the challenge list (src/utils/phone-loop-gate.js).
// With the flag off, or on a laptop, no byte of it reaches the browser
// (app.js sits ~4 kB under its 419.02 kB budget). Pure half, and why it
// exists: src/utils/phone-loop.js.
//
// window.SQLQuestPhoneLoop:
//   EVENTS → the five event names
//   card(h, { lang, surface, onOpen }) → the entry card
//   open(ctx, via) → a started loop state (and `phone_loop_started`), or null
//     ctx: { bank, datasets, order, solved, concepts, mocks, runQueryFor,
//            track, excludeDatasets (every signed archetype's), seed? }
//   view(h, { state, lang, setState, track, onTryHere, onAgain, onClose,
//             origin? }) → the full-screen loop (an item, or the end screen)
// `h` is React.createElement from the app (React stays the app's); the
// loop's state lives in ONE useState in app.jsx and every change goes back
// through setState, so this file holds no hooks.
//
// Not a solve: nothing here touches solved challenges, attempts, XP, the
// streak or the free quota. The only record is the events.
//
// A .jsx file so Tailwind (content: src/**/*.{html,jsx}) sees any class; it
// uses h(...) rather than JSX syntax so it needs no JSX transform, and inline
// styles from DESIGN.md's tokens, so styles.css does not grow.
import {
  buildPhoneLoop, startLoop, answerLoop, nextLoop, loopScore, loopWeakestSkill, loopFollowChallengeId,
  startedPayload, answeredPayload, finishedPayload, ctaPayload, PHONE_LOOP_EVENTS,
} from '../utils/phone-loop.js';

// DESIGN.md tokens. The accent (#FFE34D) only on the end screen's score and
// its one primary CTA; status green / red only on the verdict. No colour
// outside DESIGN.md's palette (the app's Tailwind purple is not in it).
const C = {
  bg: '#0E0F13', surface: '#16181F', surface2: '#1F222B', border: '#2A2E38', text: '#F2F0EA', muted: '#8A8E99',
  accent: '#FFE34D', ink: '#0E0F13', success: '#4ADE80', error: '#FF6B6B',
  kw: '#7CC4FF', str: '#B5E48C', num: '#FFB86C',
};
const MONO = "'JetBrains Mono', ui-monospace, monospace";
const NUM = "'Geist Mono', ui-monospace, monospace";
const TAP = 44; // DESIGN / Apple HIG: every touch target at least 44 px

export const PHONE_LOOP_COPY = {
  en: {
    cardTitle: '5-minute SQL, no typing',
    cardSub: 'Five quick questions you answer with a tap: pick the right query, count the rows, spot the bug.',
    cardCta: 'Start the five',
    progress: '{n} of {total}',
    pickPrompt: 'Which query answers this?',
    countPrompt: 'How many rows does this query return?',
    bugPrompt: 'This query has one mistake. Tap the line.',
    conceptPrompt: 'Interview concept',
    right: 'Right',
    wrong: 'Not quite',
    next: 'Next',
    finish: 'See my score',
    doneTitle: '{score} of {total} right',
    weakest: 'Weakest here: {skill} ({right} of {total} right).',
    allRight: 'No misses. The next step is writing one yourself.',
    laptop: 'Continue on your laptop',
    laptopSub: 'Send yourself the link and pick it up where you can type.',
    copied: 'Link copied. Paste it into a note or a message to yourself.',
    shown: 'Your link:',
    tryHere: 'Try one here',
    again: 'Another five',
    close: 'Close',
    notSolve: 'Tap-only practice: it does not use any of your free challenge solves.',
  },
  tr: {
    cardTitle: '5 dakikada SQL, yazmadan',
    cardSub: 'Dokunarak cevapladığın beş kısa soru: doğru sorguyu seç, satırları say, hatayı bul.',
    cardCta: 'Beş soruya başla',
    progress: '{n} / {total}',
    pickPrompt: 'Hangi sorgu bunu cevaplıyor?',
    countPrompt: 'Bu sorgu kaç satır döndürür?',
    bugPrompt: 'Bu sorguda bir hata var. Satıra dokun.',
    conceptPrompt: 'Mülakat kavramı',
    right: 'Doğru',
    wrong: 'Tam değil',
    next: 'Sonraki',
    finish: 'Skorumu gör',
    doneTitle: '{total} sorudan {score} doğru',
    weakest: 'Burada en zayıf: {skill} ({total} sorudan {right} doğru).',
    allRight: 'Hiç hata yok. Sıradaki adım, birini kendin yazmak.',
    laptop: 'Bilgisayarında devam et',
    laptopSub: 'Bağlantıyı kendine gönder, yazabileceğin bir ekranda devam et.',
    copied: 'Bağlantı kopyalandı. Kendine bir not ya da mesaj olarak yapıştır.',
    shown: 'Bağlantın:',
    tryHere: 'Burada bir tane dene',
    again: 'Beş soru daha',
    close: 'Kapat',
    notSolve: 'Sadece dokunarak pratik: ücretsiz challenge çözümlerinden hiçbirini kullanmaz.',
  },
};

function text(lang, key, vars = {}) {
  const dict = PHONE_LOOP_COPY[lang] || PHONE_LOOP_COPY.en;
  const s = dict[key] || PHONE_LOOP_COPY.en[key] || key;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

const KIND_PROMPT = { pick_query: 'pickPrompt', row_count: 'countPrompt', spot_bug: 'bugPrompt', concept: 'conceptPrompt' };

// The brand's SQL palette (DESIGN.md): keywords blue, strings green, numbers orange.
const SQL_TOKEN = /('(?:[^']|'')*')|\b(\d+(?:\.\d+)?)\b|\b(SELECT|FROM|WHERE|GROUP|BY|ORDER|HAVING|LIMIT|LEFT|RIGHT|INNER|OUTER|JOIN|ON|AND|OR|NOT|IN|IS|NULL|AS|CASE|WHEN|THEN|ELSE|END|DISTINCT|WITH|ASC|DESC|BETWEEN|LIKE|EXISTS|UNION|ALL|OVER|PARTITION)\b/gi;
function sqlSpans(h, line) {
  const out = [];
  let last = 0;
  let m;
  SQL_TOKEN.lastIndex = 0;
  while ((m = SQL_TOKEN.exec(line)) !== null) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const color = m[1] ? C.str : m[2] ? C.num : C.kw;
    out.push(h('span', { key: m.index, style: { color } }, m[0]));
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}
const codeBlock = (h, sql, extra = {}) => h('pre', {
  style: { margin: 0, fontFamily: MONO, fontSize: 12, lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: C.text, ...extra },
}, String(sql || '').split('\n').map((l, i) => h('div', { key: i }, sqlSpans(h, l))));

// A double tap on one rendered state answers once and logs once.
const answered = new WeakSet();
const finished = new WeakSet();

async function shareLink(url, title) {
  const nav = globalThis.navigator;
  try {
    if (nav && typeof nav.share === 'function') { await nav.share({ title, url }); return 'share'; }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'cancelled';
  }
  try { await nav.clipboard.writeText(url); return 'copy'; } catch (_) { /* fall through */ }
  return 'shown';
}

export const phoneLoopApi = {
  EVENTS: PHONE_LOOP_EVENTS,
  text,

  card(h, { lang, surface, onOpen } = {}) {
    return h('div', {
      'data-testid': 'phone-loop-card', 'data-surface': surface || '',
      style: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16, marginBottom: 12 },
    },
      h('p', { style: { color: C.text, fontWeight: 600, margin: 0 } }, text(lang, 'cardTitle')),
      h('p', { style: { color: C.muted, fontSize: 14, margin: '4px 0 12px' } }, text(lang, 'cardSub')),
      h('button', {
        type: 'button', onClick: onOpen, 'data-testid': 'phone-loop-open',
        style: { minHeight: TAP, width: '100%', background: C.surface2, color: C.text, border: `1px solid ${C.border}`, borderRadius: 6, fontWeight: 600, fontSize: 15 },
      }, text(lang, 'cardCta')));
  },

  open(ctx = {}, via = 'card') {
    let loop;
    try {
      loop = buildPhoneLoop({
        bank: ctx.bank, datasets: ctx.datasets, order: ctx.order, solved: ctx.solved,
        concepts: ctx.concepts, runQueryFor: ctx.runQueryFor,
        excludeDatasets: ctx.excludeDatasets || [],
        mockSolutions: (ctx.mocks || []).flatMap(m => (m && m.questions) || []).map(q => q && q.solution).filter(Boolean),
        seed: ctx.seed || Date.now(),
      });
    } catch (_) { return null; }
    const state = startLoop(loop);
    if (!state.items.length) return null;
    if (typeof ctx.track === 'function') ctx.track(PHONE_LOOP_EVENTS.started, startedPayload(state, via));
    return state;
  },

  view(h, { state, lang, setState, track, onTryHere, onAgain, onClose, origin } = {}) {
    if (!state) return null;
    const log = (event, payload) => { if (typeof track === 'function') track(event, payload); };
    const close = () => { log(PHONE_LOOP_EVENTS.cta, ctaPayload('close', state, { at: state.done ? 'end' : state.at + 1 })); onClose && onClose(); };
    const shell = (body) => h('div', {
      'data-testid': 'phone-loop', role: 'dialog', 'aria-modal': 'true',
      style: { position: 'fixed', inset: 0, zIndex: 9000, background: C.bg, color: C.text, overflowY: 'auto', WebkitOverflowScrolling: 'touch' },
    }, h('div', { style: { maxWidth: 560, margin: '0 auto', padding: '8px 16px 32px' } },
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
        h('span', { style: { color: C.muted, fontSize: 13, fontFamily: NUM, fontVariantNumeric: 'tabular-nums' } },
          state.done ? '' : text(lang, 'progress', { n: state.at + 1, total: state.items.length })),
        h('button', {
          type: 'button', 'aria-label': text(lang, 'close'), onClick: close, 'data-testid': 'phone-loop-close',
          style: { width: TAP, height: TAP, background: 'transparent', border: 0, color: C.muted, fontSize: 20 },
        }, '✕')),
      body));

    if (state.done) {
      const { score, total } = loopScore(state);
      const weak = loopWeakestSkill(state);
      const followId = loopFollowChallengeId(state);
      const base = origin || (globalThis.location && globalThis.location.origin) || '';
      const link = followId ? `${base}/app/?challenge=${followId}&src=phone_loop` : null;
      const laptop = async () => {
        const how = await shareLink(link, text(lang, 'laptop'));
        log(PHONE_LOOP_EVENTS.cta, ctaPayload('laptop', state, { how, challengeId: followId }));
        if (how !== 'share' && how !== 'cancelled') setState && setState({ ...state, linkHow: how, link });
      };
      return shell(h('div', { 'data-testid': 'phone-loop-end', style: { textAlign: 'center', paddingTop: 24 } },
        h('p', { 'data-testid': 'phone-loop-score', style: { fontFamily: NUM, fontVariantNumeric: 'tabular-nums', fontSize: 40, fontWeight: 600, color: C.accent, margin: 0 } }, `${score}/${total}`),
        h('p', { style: { color: C.text, fontWeight: 600, margin: '4px 0 8px' } }, text(lang, 'doneTitle', { score, total })),
        h('p', { 'data-testid': 'phone-loop-weakest', style: { color: C.muted, fontSize: 14, margin: '0 0 24px' } },
          weak && weak.right < weak.total ? text(lang, 'weakest', weak) : text(lang, 'allRight')),
        link && h('button', {
          type: 'button', onClick: laptop, 'data-testid': 'phone-loop-laptop',
          style: { minHeight: TAP, width: '100%', background: C.accent, color: C.ink, border: 0, borderRadius: 6, fontWeight: 700, fontSize: 16 },
        }, text(lang, 'laptop')),
        link && h('p', { style: { color: C.muted, fontSize: 13, margin: '6px 0 0' } }, text(lang, 'laptopSub')),
        state.linkHow === 'copy' && h('p', { 'data-testid': 'phone-loop-copied', style: { color: C.success, fontSize: 13, margin: '6px 0 0' } }, text(lang, 'copied')),
        state.linkHow === 'shown' && h('p', { style: { color: C.text, fontSize: 13, margin: '6px 0 0', wordBreak: 'break-all', userSelect: 'all' } }, `${text(lang, 'shown')} ${state.link}`),
        h('button', {
          type: 'button', 'data-testid': 'phone-loop-try-here',
          onClick: () => { log(PHONE_LOOP_EVENTS.cta, ctaPayload('try_here', state)); onTryHere && onTryHere(); },
          style: { minHeight: TAP, width: '100%', marginTop: 16, background: 'transparent', color: C.text, border: `1px solid ${C.border}`, borderRadius: 6, fontWeight: 600, fontSize: 15 },
        }, text(lang, 'tryHere')),
        h('button', {
          type: 'button', 'data-testid': 'phone-loop-again',
          onClick: () => { log(PHONE_LOOP_EVENTS.cta, ctaPayload('again', state)); onAgain && onAgain(); },
          style: { minHeight: TAP, width: '100%', marginTop: 8, background: 'transparent', color: C.muted, border: 0, fontSize: 15 },
        }, text(lang, 'again')),
        h('p', { style: { color: C.muted, fontSize: 12, marginTop: 16 } }, text(lang, 'notSolve'))));
    }

    const item = state.items[state.at];
    const a = state.answers[state.at];
    const tap = (idx) => {
      if (a || answered.has(state)) return;
      answered.add(state);
      log(PHONE_LOOP_EVENTS.answered, answeredPayload(state, idx));
      setState && setState(answerLoop(state, idx));
    };
    const next = () => {
      const n = nextLoop(state);
      if (n.done && !finished.has(state)) { finished.add(state); log(PHONE_LOOP_EVENTS.finished, finishedPayload(n)); }
      setState && setState(n);
    };
    const title = lang === 'tr' && item.titleTr ? item.titleTr : item.prompt;
    const body = lang === 'tr' && item.textTr ? item.textTr : item.text;
    const head = item.kind === 'pick_query' ? title : text(lang, KIND_PROMPT[item.kind]);
    const sub = item.kind === 'pick_query' ? body : item.kind === 'spot_bug' ? title : item.kind === 'concept' ? item.prompt : null;
    return shell(h('div', { 'data-testid': 'phone-loop-item', 'data-kind': item.kind },
      item.kind === 'pick_query' && h('p', { style: { color: C.muted, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '8px 0 4px' } }, text(lang, 'pickPrompt')),
      h('p', { style: { fontWeight: 600, fontSize: 17, margin: '8px 0 6px' } }, head),
      sub && h('p', { style: { color: item.kind === 'concept' ? C.text : C.muted, fontSize: 14, margin: '0 0 12px' } }, sub),
      item.code && h('div', { style: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 6, padding: 12, marginBottom: 12 } }, codeBlock(h, item.code)),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: item.kind === 'spot_bug' ? 4 : 8 } },
        item.options.map((o, i) => {
          const isRight = a && i === item.correct;
          const isPicked = a && i === a.idx;
          const border = isRight ? C.success : isPicked ? C.error : C.border;
          return h('button', {
            key: i, type: 'button', onClick: () => tap(i), 'data-testid': 'phone-loop-option', 'data-index': i,
            'aria-pressed': isPicked ? 'true' : 'false', disabled: !!a,
            style: {
              minHeight: TAP, width: '100%', textAlign: 'left', background: isPicked || isRight ? C.surface2 : C.surface,
              border: `1px solid ${border}`, borderRadius: 6, padding: o.code ? '8px 10px' : '10px 12px', color: C.text,
              opacity: a && !isRight && !isPicked ? 0.55 : 1, fontSize: 15,
              fontFamily: item.kind === 'row_count' ? NUM : undefined,
            },
          }, o.code ? codeBlock(h, o.label, { fontSize: item.kind === 'spot_bug' ? 13 : 12 }) : o.label);
        })),
      a && h('div', { 'data-testid': 'phone-loop-verdict', style: { marginTop: 14, padding: 12, borderRadius: 6, background: C.surface, border: `1px solid ${a.correct ? C.success : C.error}` } },
        h('p', { style: { margin: 0, fontWeight: 700, color: a.correct ? C.success : C.error } }, text(lang, a.correct ? 'right' : 'wrong')),
        h('p', { style: { margin: '4px 0 0', fontSize: 14, color: C.text } }, item.explain[a.idx])),
      a && h('button', {
        type: 'button', onClick: next, 'data-testid': 'phone-loop-next',
        style: { minHeight: TAP, width: '100%', marginTop: 12, background: C.surface2, color: C.text, border: `1px solid ${C.border}`, borderRadius: 6, fontWeight: 600, fontSize: 15 },
      }, text(lang, state.at + 1 >= state.items.length ? 'finish' : 'next'))));
  },
};

if (typeof window !== 'undefined') window.SQLQuestPhoneLoop = phoneLoopApi;
