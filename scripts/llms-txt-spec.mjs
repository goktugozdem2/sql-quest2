// llms.txt conformance — the spec's required shape, checked in JS (2026-11-24,
// moved to spec v2.1 on 2026-12-07).
//
// The spec is "The /llms.txt file, v2.1" (https://llmstxt.org, source
// AnswerDotAI/llms-txt ship/index.md and ship/changes.md). Its reference
// parser is `llms-txt` 0.0.8, llms_txt/core.py as of commit 2762d8d8
// (2026-12-01; the v2.1 parser landed in 876fc31c on 2026-11-28, and core.py
// is unchanged through 005066e8 of 2026-12-03). A file is, in this order:
//   1. an optional BOM, then an H1 with the site's name — the only required part;
//   2. optionally, a blockquote: a one-line summary (`> …`);
//   3. optionally, a standalone `Base URL: https://…/` line;
//   4. optionally, any markdown blocks — paragraphs, lists, code blocks, and
//      H3+ subheadings (H1 and H2 are reserved);
//   5. zero or more H2 sections, each an optional brief summary paragraph
//      followed by a "file list": every item is `- [name](url)`, optionally
//      followed by `: notes`.
//
// Why a port and not the package: the reference is Python with fastcore, and
// this repo's tests are vitest. parseLlmsTxt mirrors core.py's regexes one for
// one, so it reads a file the way the reference reads it. The reference is
// lenient: it splits sections only on /^##\s+(.*?$)/m (an H3 stays in the
// top section), and it silently SKIPS any section line that carries no link.
// That skip is why lintLlmsTxt exists: prose inside a file list is not an
// error to the parser, it is text the parser throws away, and an assistant
// that reads the file through a parser never sees it. lintLlmsTxt checks the
// shape the spec states, and is stricter than the parser where the parser
// would lose or misread content:
//   - a section line must START as a list item whose first thing is the link
//     (core.py finds a link anywhere in the line, with re.search);
//   - after an H2, only one short summary paragraph may come before the list,
//     and nothing but list items after it;
//   - H3+ subheadings belong to the top section, not to an H2 section.

// core.py `parse_link`: -\s*\[title\]\(url\)(?::\s*desc)?  (re.search)
const LINK_SEARCH = /-\s*\[(?<title>[^\]]+)\]\((?<url>[^)]+)\)(?::\s*(?<desc>.*))?/;
// Stricter: the line IS a list item that starts with the link.
const LINK_LINE = /^-\s+\[(?<title>[^\]]+)\]\((?<url>[^)\s]+)\)(?<rest>.*)$/;

// A port of core.py `parse_llms_file` (0.0.8, commit 2762d8d8). Where the
// reference raises (no H1 in the top section: `search` returns None and
// `d['base_url']` is a TypeError), this throws.
export function parseLlmsTxt(txt) {
  // _parse_llms: re.split(r'^##\s+(.*?$)', txt, flags=re.MULTILINE)
  const parts = txt.split(/^##\s+(.*?)$/m);
  const start = parts[0].trim();
  const sections = {};
  for (let i = 1; i < parts.length; i += 2) {
    // _parse_links: split on \n+, keep the lines parse_link finds a link in.
    sections[parts[i]] = (parts[i + 1] || '').trim().split(/\n+/)
      .filter(l => l.trim())
      .map(l => l.match(LINK_SEARCH))
      .filter(Boolean)
      .map(m => ({ title: m.groups.title, url: m.groups.url, desc: m.groups.desc ?? null }));
  }
  // parse_llms_file: ^#\s*title(\n+^>\s*summary$)?(\n+^Base URL:\s*base[ \t]*$)?(\n+info)?
  // with MULTILINE | DOTALL — JS flags m + s.
  const head = start.match(/^#\s*(?<title>.+?$)(?:\n+^>\s*(?<summary>.+?$))?(?:\n+^Base URL:\s*(?<base_url>https?:\/\/\S+)[ \t]*$)?(?:\n+(?<info>.*))?/ms);
  if (!head) throw new Error('no H1 title in the top section (the reference parser raises here)');
  const g = head.groups;
  return {
    title: g.title,
    summary: g.summary ?? null,
    base_url: g.base_url ? `${g.base_url.replace(/\/+$/, '')}/` : null,
    info: g.info ?? null,
    sections,
  };
}

// Every way the file departs from the spec's shape: [{ line, message }].
export function lintLlmsTxt(txt) {
  const problems = [];
  const lines = txt.replace(/^﻿/, '').split('\n');
  const at = (i, message) => problems.push({ line: i + 1, message });
  const first = lines.findIndex(l => l.trim());
  if (first === -1) return [{ line: 1, message: 'empty file' }];
  if (!/^# \S/.test(lines[first])) at(first, 'the file must open with an H1 (`# Name`)');
  let section = null;
  // Inside an H2: 'start' (nothing yet), 'summary' (in the summary
  // paragraph), 'gap' (blank after the summary), 'list' (list begun).
  let state = null;
  for (let i = first + 1; i < lines.length; i++) {
    const l = lines[i];
    if (!l.trim()) {
      if (state === 'summary') state = 'gap';
      continue;
    }
    if (/^#\s/.test(l)) { at(i, 'a second H1 — the file has exactly one'); continue; }
    if (/^##\s/.test(l)) {
      section = l.replace(/^##\s+/, '').trim();
      state = 'start';
      if (!section) at(i, 'an H2 with no name');
      continue;
    }
    if (/^#{3,}\s/.test(l)) {
      if (section !== null) at(i, `in "## ${section}": an H${l.match(/^#+/)[0].length} subheading — subheadings belong to the top section, before the first H2`);
      continue;
    }
    if (/^\s*>/.test(l)) {
      // The summary is the blockquote straight under the H1, one line.
      const prev = lines.slice(first + 1, i).filter(x => x.trim());
      if (section !== null || prev.length) at(i, 'a blockquote that is not the one-line summary under the H1');
      else if (/^\s*>/.test(lines[i + 1] || '')) at(i + 1, 'the summary blockquote must be one line');
      continue;
    }
    if (section === null) continue; // free markdown in the top section
    const m = l.match(LINK_LINE);
    if (!m) {
      if (/^\s*[-*+]\s/.test(l) || /^\s*\d+\.\s/.test(l)) {
        at(i, `in "## ${section}": not a \`- [name](url): notes\` list item`);
      } else if (state === 'start' || state === 'summary') {
        state = 'summary'; // the optional brief summary paragraph
      } else if (state === 'gap') {
        at(i, `in "## ${section}": a second paragraph — an H2 takes one brief summary paragraph before its list`);
      } else {
        at(i, `in "## ${section}": prose after the file list — not a \`- [name](url): notes\` list item`);
      }
      continue;
    }
    state = 'list';
    if (m.groups.rest && !/^:\s+\S/.test(m.groups.rest)) at(i, `in "## ${section}": text after the link must be \`: notes\``);
  }
  try { parseLlmsTxt(txt); } catch (e) { problems.push({ line: 0, message: `reference parser: ${e.message}` }); }
  return problems;
}
