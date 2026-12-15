// The educator welcome's words (2026-12-15). Imported ONLY by
// src/educator-welcome/entry.jsx (public/educator-welcome.js, lazy): a
// handful of teachers ever see this screen, so its copy stays out of app.js.
// The decisions are in src/utils/educator-invite.js.
//
// No price, no discount, no card, no cancel or refund line (founder rule
// 2026-12-12: never offer cancel or refund unprompted).
//
// Pure: no React, no storage, no clock.

import { EDUCATOR_FOCUS } from './educator-invite.js';

/** The link a teacher gives their students. */
export function studentLink(src, origin = 'https://sqlquest.app') {
  if (!src || !/^edu_[a-z0-9_]{2,40}$/.test(src)) return null;
  return `${origin.replace(/\/$/, '')}/app/?src=${src}`;
}

/** Whole months in a term, for the words ("six months"). */
function termWords(termDays, lang) {
  const months = Math.round((termDays || 182) / 30.4);
  if (lang === 'tr') return `${months} ay`;
  const words = { 1: 'one month', 2: 'two months', 3: 'three months', 6: 'six months', 12: 'twelve months' };
  return words[months] || `${months} months`;
}

const ASK = {
  en: {
    general: { line: 'Where I would most like your eye: anything that looks wrong or weak to you. Blunt is fine.', cta: 'Open the Coach' },
    company_sets: { line: 'Where I would most like your eye: the Capital One and Stripe sets. Which questions look like the work, and which only look like other interview questions?', cta: 'Open the Capital One set' },
    beginners: { line: 'Where I would most like your eye: the first questions a beginner meets. Where is it too hard, or too thin?', cta: 'Open the first question' },
    interview_habit: { line: 'Where I would most like your eye: a timed mock round. Does it train the habit an interview needs, or the one that falls apart in the room?', cta: 'Start a timed mock' },
  },
  tr: {
    general: { line: 'En çok bakmanı istediğim yer: sana yanlış ya da zayıf görünen her şey. Açık sözlü olabilirsin.', cta: "Coach'u aç" },
    company_sets: { line: 'En çok bakmanı istediğim yer: Capital One ve Stripe setleri. Hangi sorular gerçek işe benziyor, hangileri sadece başka mülakat sorularına?', cta: 'Capital One setini aç' },
    beginners: { line: 'En çok bakmanı istediğim yer: yeni başlayan birinin karşılaştığı ilk sorular. Nerede fazla zor ya da fazla yüzeysel?', cta: 'İlk soruyu aç' },
    interview_habit: { line: 'En çok bakmanı istediğim yer: süreli bir mock tur. Mülakatın istediği alışkanlığı mı kazandırıyor?', cta: 'Süreli mock başlat' },
  },
};

/** The screen's words. */
export function educatorWelcomeCopy({ name, src, focus, termDays, lang = 'en', origin } = {}) {
  const L = lang === 'tr' ? 'tr' : 'en';
  const f = ASK[L][focus] ? focus : EDUCATOR_FOCUS.GENERAL;
  const who = name && String(name).trim() ? String(name).trim() : null;
  const link = studentLink(src, origin);
  if (L === 'tr') {
    return {
      headline: who ? `Hoş geldin, ${who}. Pro hesabın açık.` : 'Hoş geldin. Pro hesabın açık.',
      have: `${termWords(termDays, 'tr')}, benden. Kart yok, kurulacak bir şey yok.`,
      ask: ASK.tr[f].line,
      cta: ASK.tr[f].cta,
      linkLabel: 'Öğrencilerin için link',
      linkNote: 'Senin üzerinden kaç kişinin geldiğini bu linkle görüyorum.',
      link,
      copy: 'Kopyala',
      copied: 'Kopyalandı',
      setAsk: 'Dersinin sırasına göre bir set ister misin? Sırayı yaz, ben kurayım.',
      setCta: 'Sırayı yaz',
      close: 'Sonra',
      sign: 'Göktuğ, Founder, SQL Quest',
    };
  }
  return {
    headline: who ? `Welcome, ${who}. Your Pro is on.` : 'Welcome. Your Pro is on.',
    have: `${termWords(termDays, 'en').replace(/^./, c => c.toUpperCase())}, on me. No card, nothing to set up.`,
    ask: ASK.en[f].line,
    cta: ASK.en[f].cta,
    linkLabel: 'The link for your students',
    linkNote: 'It shows me how many of them come through you.',
    link,
    copy: 'Copy',
    copied: 'Copied',
    setAsk: 'Want a set in the order you teach? Write the order and I will build it.',
    setCta: 'Write the order',
    close: 'Later',
    sign: 'Göktuğ, Founder, SQL Quest',
  };
}

