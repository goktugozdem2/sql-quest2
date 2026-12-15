// The educator welcome, the lazy half (2026-12-15, flag `educatorInvites`).
// Built into public/educator-welcome.js (vite.educator-welcome.config.js),
// NOT app.js: the app injects it only when a teacher's welcome is about to
// show (src/utils/educator-invite.js decides; the server granted).
//
// window.SQLQuestEducatorWelcome:
//   view(h, { result, lang, copied, onGo, onSetOrder, onCopy, onClose })
//     result: the server's answer ({ name, src, focus, termDays })
//     onGo()        the one next step (the app knows where focus leads)
//     onSetOrder()  the feedback box on the course_set topic
//     onCopy(link)  copy the students' link
//     onClose(choice)  'close' | 'later'
// It holds no state and no hooks: everything lives in app.jsx.
//
// Colours: DESIGN.md tokens inline (styles.css does not grow). The accent
// (#FFE34D) only on the one primary button.
import { educatorWelcomeCopy } from '../utils/educator-welcome-copy.js';

const C = {
  surface: '#16181F', surface2: '#1F222B', border: '#2A2E38', text: '#F2F0EA', muted: '#8A8E99',
  accent: '#FFE34D', ink: '#0E0F13',
};
const MONO = "'Geist Mono', ui-monospace, monospace";

function view(h, { result, lang, copied, onGo, onSetOrder, onCopy, onClose }) {
  const r = result || {};
  const t = educatorWelcomeCopy({ name: r.name, src: r.src, focus: r.focus, termDays: r.termDays, lang });
  const card = { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 16, marginBottom: 12 };
  const ghost = { background: 'transparent', color: C.text, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer' };
  return h('div', { className: 'fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4', 'data-testid': 'educator-welcome' },
    h('div', {
      role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'educator-welcome-title',
      style: { position: 'relative', width: '100%', maxWidth: 448, maxHeight: '100%', overflowY: 'auto', background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 },
    },
      h('button', { type: 'button', 'aria-label': 'Close', 'data-testid': 'educator-welcome-close', onClick: () => onClose('close'), style: { position: 'absolute', top: 12, right: 12, background: 'none', border: 0, color: C.muted, fontSize: 14, cursor: 'pointer' } }, '✕'),
      h('h2', { id: 'educator-welcome-title', style: { color: C.text, fontSize: 24, fontWeight: 700, margin: '0 24px 8px 0', lineHeight: 1.25 } }, t.headline),
      h('p', { style: { color: C.muted, fontSize: 14, margin: '0 0 16px' } }, t.have),
      h('div', { style: card },
        h('p', { 'data-testid': 'educator-welcome-ask', style: { color: C.text, fontSize: 14, margin: '0 0 12px' } }, t.ask),
        h('button', { type: 'button', 'data-testid': 'educator-welcome-next', onClick: onGo, style: { width: '100%', padding: '12px 0', borderRadius: 8, border: 0, background: C.accent, color: C.ink, fontWeight: 700, fontSize: 16, cursor: 'pointer' } }, t.cta)),
      t.link ? h('div', { style: card },
        h('p', { style: { color: C.muted, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 8px' } }, t.linkLabel),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
          h('code', { 'data-testid': 'educator-welcome-link', style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: C.text, fontSize: 14, fontFamily: MONO } }, t.link),
          h('button', { type: 'button', 'data-testid': 'educator-welcome-copy', onClick: () => onCopy(t.link), style: { ...ghost, flexShrink: 0, minHeight: 36, padding: '0 12px' } }, copied ? t.copied : t.copy)),
        h('p', { style: { color: C.muted, fontSize: 12, margin: '8px 0 0' } }, t.linkNote)) : null,
      h('div', { style: { ...card, marginBottom: 16 } },
        h('p', { style: { color: C.text, fontSize: 14, margin: '0 0 12px' } }, t.setAsk),
        h('button', { type: 'button', 'data-testid': 'educator-welcome-set-order', onClick: onSetOrder, style: { ...ghost, width: '100%', padding: '8px 0' } }, t.setCta)),
      h('p', { style: { color: C.muted, fontSize: 12, margin: '0 0 12px' } }, t.sign),
      h('button', { type: 'button', 'data-testid': 'educator-welcome-later', onClick: () => onClose('later'), style: { width: '100%', padding: '8px 0', background: 'none', border: 0, color: C.muted, fontSize: 14, cursor: 'pointer' } }, t.close)));
}

const api = { view };
if (typeof window !== 'undefined') window.SQLQuestEducatorWelcome = api;
