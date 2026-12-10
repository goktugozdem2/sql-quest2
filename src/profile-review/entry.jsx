// LinkedIn profile fit review — the lazy half (flag `profileFitReview`, dark,
// 2026-12-10). Built into public/profile-review.js
// (vite.profile-review.config.js), NOT app.js: the app injects it only on the
// Interview tab, flag on, for a signed-in account (src/utils/profile-review-gate.js).
// Pure half: src/utils/profile-review.js; server: supabase/functions/profile-review.
//
// window.SQLQuestProfileReview:
//   EVENTS
//   card(h, { lang, isPro, used, onOpen, onLocked }) → the Interview tab card
//   view(h, { state, setState, ctx }) → the open panel (form, then result)
//   initial(ctx) → the state the panel opens with (last saved result, if any)
//   ctx: { lang, username, token, prepTarget, intakeRole, skillLevels,
//          solvedCount, endpoint, anonKey, fetchImpl, storage, track }
// The panel's state lives in ONE useState in app.jsx; every change goes back
// through setState, so this file holds no hooks.
//
// Colours: DESIGN.md tokens inline (styles.css does not grow). The accent
// (#FFE34D) only on the one primary button and the score values.
import {
  PROFILE_REVIEW_EVENTS, PROFILE_MIN_CHARS, PROFILE_MAX_CHARS, JD_MAX_CHARS, MONTHLY_LIMIT, AREAS,
  precheck, requestReview, readReviews, saveReview, targetFrom, targetLabel, provenLine,
  submittedPayload, completedPayload, failedPayload, PDFJS_SRC, PDFJS_SRI, PDFJS_WORKER, PDF_MAX_BYTES, pdfTextFrom,
  resolveTarget,
} from '../utils/profile-review.js';

const C = {
  surface: '#16181F', surface2: '#1F222B', border: '#2A2E38', text: '#F2F0EA', muted: '#8A8E99',
  accent: '#FFE34D', ink: '#0E0F13', success: '#4ADE80', error: '#FF6B6B',
};
const NUM = "'Geist Mono', ui-monospace, monospace";

export const PROFILE_REVIEW_COPY = {
  en: {
    title: 'Your LinkedIn profile, against your target',
    sub: 'Paste your profile or upload LinkedIn\'s "Save to PDF". You get a fit score in five areas, the three biggest gaps and a line to rewrite for each. Pro: {limit} a month.',
    open: 'Review my profile',
    locked: 'Pro: {limit} profile reviews a month.',
    unlock: 'See Pro',
    usedOf: '{used} of {limit} used this month',
    urlLabel: 'Your LinkedIn URL (optional, kept as a label only — we never open it)',
    profileLabel: 'Profile text: About, Experience, Skills',
    pdf: 'Or upload LinkedIn\'s "Save to PDF"',
    readingPdf: 'Reading the PDF…',
    jdLabel: 'Job description or recruiter\'s prep list (optional)',
    roleLabel: 'Which role are you aiming for?',
    target: 'Measured against: {target}',
    privacy: 'Your profile text is sent to our AI provider for this review and is not stored on our servers. The result stays on this device.',
    submit: 'Review it',
    sending: 'Reviewing… about 20 seconds',
    cut: 'We read the first {n} characters.',
    areas: { sql: 'SQL & analytics', tools: 'Tools', domain: 'Domain', impact: 'Impact, in numbers', keywords: 'Job keywords' },
    gaps: 'The three biggest gaps',
    rewrite: 'Try:',
    another: 'Review again',
    close: 'Close',
    deviceOnly: 'Saved on this device only.',
    errors: {
      too_short: 'Paste at least your About and Experience sections ({min}+ characters).',
      no_target: 'Tell us the role you are aiming for, or paste a job description.',
      not_a_profile: 'That does not read like a profile. Paste your LinkedIn About and Experience.',
      limit_reached: 'You have used this month\'s {limit} reviews. They come back on the 1st.',
      busy_today: 'Reviews are paused for today. Try again tomorrow.',
      pro_required: 'Profile reviews are part of Pro.',
      session_required: 'Sign in again to run a review.',
      account_required: 'Sign in to run a review.',
      pdf_unreadable: 'We could not read text from that PDF (a scanned image?). Paste the text instead.',
      unavailable: 'The review did not go through. If it was counted, it is given back. Try again in a minute.',
    },
  },
  tr: {
    title: 'LinkedIn profilin, hedefine göre',
    sub: 'Profilini yapıştır ya da LinkedIn\'in "PDF olarak kaydet" dosyasını yükle. Beş alanda uyum skoru, en büyük üç eksik ve her biri için yeniden yazılacak bir satır alırsın. Pro: ayda {limit}.',
    open: 'Profilimi incele',
    locked: 'Pro: ayda {limit} profil incelemesi.',
    unlock: 'Pro\'ya bak',
    usedOf: 'Bu ay {limit} hakkın {used} tanesi kullanıldı',
    urlLabel: 'LinkedIn adresin (isteğe bağlı, yalnız etiket olarak tutulur — açılmaz)',
    profileLabel: 'Profil metni: Hakkında, Deneyim, Yetenekler',
    pdf: 'Ya da LinkedIn\'in "PDF olarak kaydet" dosyasını yükle',
    readingPdf: 'PDF okunuyor…',
    jdLabel: 'İş ilanı ya da recruiter\'ın hazırlık listesi (isteğe bağlı)',
    roleLabel: 'Hangi rolü hedefliyorsun?',
    target: 'Şuna göre ölçülüyor: {target}',
    privacy: 'Profil metnin bu inceleme için yapay zekâ sağlayıcımıza gönderilir ve sunucularımızda saklanmaz. Sonuç bu cihazda kalır.',
    submit: 'İncele',
    sending: 'İnceleniyor… yaklaşık 20 saniye',
    cut: 'İlk {n} karakteri okuduk.',
    areas: { sql: 'SQL ve analitik', tools: 'Araçlar', domain: 'Sektör', impact: 'Sayılarla etki', keywords: 'İlan anahtar kelimeleri' },
    gaps: 'En büyük üç eksik',
    rewrite: 'Dene:',
    another: 'Yeniden incele',
    close: 'Kapat',
    deviceOnly: 'Yalnız bu cihazda saklandı.',
    errors: {
      too_short: 'En azından Hakkında ve Deneyim bölümlerini yapıştır ({min}+ karakter).',
      no_target: 'Hedeflediğin rolü yaz ya da bir iş ilanı yapıştır.',
      not_a_profile: 'Bu bir profil gibi görünmüyor. LinkedIn Hakkında ve Deneyim bölümlerini yapıştır.',
      limit_reached: 'Bu ayın {limit} incelemesini kullandın. Ayın 1\'inde yenilenir.',
      busy_today: 'İncelemeler bugün için durduruldu. Yarın tekrar dene.',
      pro_required: 'Profil incelemesi Pro\'nun parçası.',
      session_required: 'İnceleme için yeniden giriş yap.',
      account_required: 'İnceleme için giriş yap.',
      pdf_unreadable: 'Bu PDF\'ten metin okuyamadık (taranmış bir görüntü mü?). Metni yapıştır.',
      unavailable: 'İnceleme tamamlanmadı. Sayıldıysa hakkın geri verilir. Bir dakika sonra tekrar dene.',
    },
  },
};

const copyFor = (lang) => PROFILE_REVIEW_COPY[lang === 'tr' ? 'tr' : 'en'];
const fill = (s, vars = {}) => String(s).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));

const box = { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, color: C.text };
const label = { display: 'block', fontSize: 13, color: C.muted, margin: '14px 0 6px' };
const input = { width: '100%', background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, padding: 10, fontSize: 14 };
const primary = { background: C.accent, color: C.ink, border: 0, borderRadius: 8, padding: '10px 16px', fontWeight: 700, minHeight: 44, cursor: 'pointer' };
const secondary = { background: 'transparent', color: C.text, border: `1px solid ${C.border}`, borderRadius: 8, padding: '10px 16px', minHeight: 44, cursor: 'pointer' };

export function initial(ctx) {
  const saved = readReviews(ctx.storage, ctx.username);
  return { profile: '', jd: '', url: '', askedRole: '', source: 'text', status: saved.length ? 'done' : 'idle', error: null, saved: saved[0] || null, used: null, limit: MONTHLY_LIMIT, cut: null };
}

export function card(h, { lang, isPro, used, onOpen, onLocked }) {
  const t = copyFor(lang);
  return h('div', { 'data-testid': 'profile-review-card', style: { ...box, marginTop: 16 } },
    h('h3', { style: { fontWeight: 700, margin: 0 } }, t.title),
    h('p', { style: { color: C.muted, fontSize: 14, margin: '6px 0 12px' } }, fill(t.sub, { limit: MONTHLY_LIMIT })),
    isPro
      ? h('div', { style: { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' } },
          h('button', { type: 'button', style: primary, onClick: onOpen }, t.open),
          Number.isFinite(used) ? h('span', { style: { color: C.muted, fontSize: 13 } }, fill(t.usedOf, { used, limit: MONTHLY_LIMIT })) : null)
      : h('div', { style: { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' } },
          h('span', { style: { color: C.muted, fontSize: 13 } }, fill(t.locked, { limit: MONTHLY_LIMIT })),
          h('button', { type: 'button', style: secondary, onClick: onLocked }, t.unlock)));
}

function errorLine(t, reason) {
  const s = t.errors[reason] || t.errors.unavailable;
  return fill(s, { min: PROFILE_MIN_CHARS, limit: MONTHLY_LIMIT });
}

// pdf.js from the CDN, once, only when a PDF is chosen (kept here, not in
// app.js). A failed load rejects; the caller shows "paste the text instead".
let pdfjsLoading = null;
function loadPdfjs() {
  if (window.pdfjsLib) return Promise.resolve();
  if (!pdfjsLoading) {
    pdfjsLoading = new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = PDFJS_SRC;
      el.integrity = PDFJS_SRI;
      el.crossOrigin = 'anonymous';
      el.referrerPolicy = 'no-referrer';
      el.async = true;
      el.onload = () => resolve();
      el.onerror = () => { el.remove(); pdfjsLoading = null; reject(new Error('pdfjs_load_failed')); };
      document.head.appendChild(el);
    });
  }
  return pdfjsLoading;
}

async function readPdf(file) {
  if (!file || file.size > PDF_MAX_BYTES) return '';
  await loadPdfjs();
  const pdfjs = window.pdfjsLib;
  if (!pdfjs) return '';
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  const bytes = new Uint8Array(await file.arrayBuffer());
  return pdfTextFrom(pdfjs, bytes);
}

export async function submit({ state, setState, ctx }) {
  const target = targetFrom({ prepTarget: ctx.prepTarget, intakeRole: ctx.intakeRole, askedRole: state.askedRole });
  const pre = precheck({ profile: state.profile, jd: state.jd, target });
  if (!pre.ok) {
    ctx.track(PROFILE_REVIEW_EVENTS.failed, failedPayload(pre.reason));
    setState(s => (s ? { ...s, status: 'error', error: pre.reason } : s));
    return;
  }
  const resolved = resolveTarget({ ...target, jd: state.jd });
  ctx.track(PROFILE_REVIEW_EVENTS.submitted, submittedPayload({ jd: state.jd, source: state.source, targetSource: resolved && resolved.source }));
  setState(s => (s ? { ...s, status: 'sending', error: null } : s));
  const r = await requestReview({
    fetchImpl: ctx.fetchImpl, endpoint: ctx.endpoint, anonKey: ctx.anonKey, username: ctx.username, token: ctx.token,
    profile: state.profile, jd: state.jd, target, lang: ctx.lang,
  });
  if (!r.ok) {
    ctx.track(PROFILE_REVIEW_EVENTS.failed, failedPayload(r.reason));
    setState(s => (s ? { ...s, status: 'error', error: r.reason, used: Number.isFinite(r.used) ? r.used : s.used } : s));
    return;
  }
  const entry = { at: new Date().toISOString(), target: targetLabel(target, ctx.lang), url: state.url ? String(state.url).slice(0, 200) : '', result: r.result };
  saveReview(ctx.storage, ctx.username, entry);
  ctx.track(PROFILE_REVIEW_EVENTS.completed, completedPayload(r.result, r.used));
  // The profile text leaves the state once reviewed: nothing keeps it.
  setState(s => (s ? { ...s, status: 'done', saved: entry, used: r.used, limit: r.limit || MONTHLY_LIMIT, cut: r.profileCut ? PROFILE_MAX_CHARS : (r.jdCut ? JD_MAX_CHARS : null), profile: '', jd: '' } : s));
}

function resultView(h, { entry, t, ctx, cut }) {
  const { result } = entry;
  const proven = provenLine({ skillLevels: ctx.skillLevels, solvedCount: ctx.solvedCount }, ctx.lang);
  return h('div', { 'data-testid': 'profile-review-result' },
    h('p', { style: { color: C.muted, fontSize: 13, margin: '0 0 10px' } }, fill(t.target, { target: entry.target })),
    result.summary ? h('p', { style: { margin: '0 0 14px' } }, result.summary) : null,
    h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 } },
      ...AREAS.map(a => h('div', { key: a, style: { background: C.surface2, borderRadius: 8, padding: 10 } },
        h('div', { style: { fontSize: 12, color: C.muted } }, t.areas[a]),
        h('div', { style: { fontFamily: NUM, fontSize: 22, color: C.accent, fontWeight: 600 } }, String(result.scores[a]))))),
    h('h4', { style: { margin: '18px 0 8px', fontWeight: 700 } }, t.gaps),
    h('ol', { style: { margin: 0, paddingLeft: 20 } },
      ...result.gaps.map((g, i) => h('li', { key: i, style: { marginBottom: 10 } },
        h('div', null, `${t.areas[g.area] || g.area}: ${g.issue}`),
        h('div', { style: { color: C.muted, fontSize: 14, marginTop: 4 } }, `${t.rewrite} ${g.rewrite}`)))),
    proven ? h('p', { 'data-testid': 'profile-review-proven', style: { marginTop: 14, fontSize: 14 } }, proven) : null,
    cut ? h('p', { style: { color: C.muted, fontSize: 12 } }, fill(t.cut, { n: cut })) : null,
    h('p', { style: { color: C.muted, fontSize: 12 } }, t.deviceOnly));
}

export function view(h, { state, setState, ctx }) {
  const t = copyFor(ctx.lang);
  const close = () => setState(null);
  const set = (k) => (e) => { const v = e.target.value; setState(s => (s ? { ...s, [k]: v, status: s.status === 'error' ? 'idle' : s.status, error: null } : s)); };
  const needsRole = !targetFrom({ prepTarget: ctx.prepTarget, intakeRole: ctx.intakeRole }).company && !ctx.intakeRole;
  const busy = state.status === 'sending' || state.status === 'reading_pdf';

  if (state.status === 'done' && state.saved) {
    return h('div', { 'data-testid': 'profile-review-panel', style: { ...box, marginTop: 16 } },
      h('h3', { style: { fontWeight: 700, marginTop: 0 } }, t.title),
      resultView(h, { entry: state.saved, t, ctx, cut: state.cut }),
      Number.isFinite(state.used) ? h('p', { style: { color: C.muted, fontSize: 13 } }, fill(t.usedOf, { used: state.used, limit: state.limit || MONTHLY_LIMIT })) : null,
      h('div', { style: { display: 'flex', gap: 12, marginTop: 12 } },
        h('button', { type: 'button', style: secondary, onClick: () => setState(s => (s ? { ...s, status: 'idle', saved: null } : s)) }, t.another),
        h('button', { type: 'button', style: secondary, onClick: close }, t.close)));
  }

  const target = targetFrom({ prepTarget: ctx.prepTarget, intakeRole: ctx.intakeRole, askedRole: state.askedRole });
  const onPdf = async (e) => {
    const file = e.target.files && e.target.files[0];
    // Reset the input so choosing the same file again after an error fires.
    try { e.target.value = ''; } catch (_) { /* some browsers refuse */ }
    if (!file) return;
    setState(s => (s ? { ...s, status: 'reading_pdf', error: null } : s));
    let text = '';
    try { text = await readPdf(file); } catch { text = ''; }
    if (!text || text.length < PROFILE_MIN_CHARS) {
      ctx.track(PROFILE_REVIEW_EVENTS.failed, failedPayload('pdf_unreadable'));
      setState(s => (s ? { ...s, status: 'error', error: 'pdf_unreadable' } : s));
      return;
    }
    setState(s => (s ? { ...s, status: 'idle', profile: text, source: 'pdf' } : s));
  };

  return h('div', { 'data-testid': 'profile-review-panel', style: { ...box, marginTop: 16 } },
    h('h3', { style: { fontWeight: 700, marginTop: 0 } }, t.title),
    h('label', { style: label }, t.urlLabel),
    h('input', { type: 'url', style: input, value: state.url, onChange: set('url'), maxLength: 200, placeholder: 'https://www.linkedin.com/in/…' }),
    h('label', { style: label }, t.profileLabel),
    h('textarea', { style: { ...input, minHeight: 160 }, value: state.profile, onChange: (e) => { set('profile')(e); setState(s => (s ? { ...s, source: 'text' } : s)); } }),
    h('label', { style: label }, t.pdf),
    h('input', { type: 'file', accept: 'application/pdf', onChange: onPdf, disabled: busy, style: { color: C.muted, fontSize: 13 } }),
    state.status === 'reading_pdf' ? h('p', { style: { color: C.muted, fontSize: 13 } }, t.readingPdf) : null,
    h('label', { style: label }, t.jdLabel),
    h('textarea', { style: { ...input, minHeight: 90 }, value: state.jd, onChange: set('jd') }),
    needsRole ? h('label', { style: label }, t.roleLabel) : null,
    needsRole ? h('input', { type: 'text', style: input, value: state.askedRole, onChange: set('askedRole'), maxLength: 80, placeholder: 'Data analyst' }) : null,
    h('p', { style: { color: C.muted, fontSize: 13, marginTop: 12 } }, fill(t.target, { target: targetLabel(target, ctx.lang) })),
    h('p', { 'data-testid': 'profile-review-privacy', style: { color: C.muted, fontSize: 12 } }, t.privacy),
    state.status === 'error' ? h('p', { role: 'alert', style: { color: C.error, fontSize: 14 } }, errorLine(t, state.error)) : null,
    h('div', { style: { display: 'flex', gap: 12, marginTop: 12, alignItems: 'center' } },
      h('button', { type: 'button', style: { ...primary, opacity: busy ? 0.6 : 1 }, disabled: busy, onClick: () => submit({ state, setState, ctx }) }, state.status === 'sending' ? t.sending : t.submit),
      h('button', { type: 'button', style: secondary, onClick: close }, t.close)));
}

const api = { EVENTS: PROFILE_REVIEW_EVENTS, card, view, initial, submit, COPY: PROFILE_REVIEW_COPY };
if (typeof window !== 'undefined') window.SQLQuestProfileReview = api;
