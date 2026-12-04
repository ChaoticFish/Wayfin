/*! Wayfin editor button 1.4.3 | Chaotic Fish Design | GPL-2.0-or-later */
// Sets Wayfin's data attributes (label, ignore, heed, level, separator) without typing them,
// previews the page menu, checks headings and can give headings permanent IDs.
// Style: the shared CFD editor popup (claude/cfd-editor-popup-style.md), prefix wfp-.
import { JoomlaEditorButton } from 'editor-api';

const P = 'wfp';
const KEY = 'PLG_EDITORS_XTD_WAYFIN_JS_';
const EN = {
  TITLE: 'Wayfin',
  CLOSE: 'Close',
  INTRO: "Choose how this page appears in Wayfin's menu.",
  VIEW_ELEMENT: 'This element',
  VIEW_PAGE: 'Whole page',
  SEC_PLACE: 'In the menu',
  SEC_GROUP: 'Group',
  SEC_MENU: 'Page menu',
  SEC_CHECK: 'Heading check',
  ELEMENT: 'Element',
  MODE: 'Show in menu',
  MODE_AUTO: 'As Wayfin decides',
  MODE_SKIP: 'Skip it, and everything inside',
  MODE_HEED: 'Add it as a menu item',
  MODE_HEEDSKIP: 'Add it as a menu item, skip everything inside',
  HINT_HEADING: 'Headings are in the menu unless you skip them.',
  HINT_BLOCK: "Blocks aren't menu items unless you add them, but the headings inside them are.",
  MENU_TEXT: 'Menu text',
  MENU_TEXT_HINT: 'Leave empty to use what Wayfin would show (the grey text).',
  HEED_NEEDS_TEXT: 'Add menu text: this element has no heading text or ID for Wayfin to use, so it would be left out.',
  LEVEL: 'Menu level',
  LEVEL_N: 'Level %s',
  GROUP_LABEL: 'Group label',
  GROUP_HINT: 'Puts the headings inside this element under one label in the menu.',
  CODE_TARGET: 'Changes the first tag in your selection.',
  CODE_WRAP: 'Your selection has no opening tag, so it will be wrapped in a new <div>.',
  CODE_NONE: "Select an element's code first (at least its opening tag), then open Wayfin again. Or use Whole page.",
  PREVIEW: 'Opening tag',
  RESET: 'Clear Wayfin settings',
  CANCEL: 'Cancel',
  APPLY: 'Apply',
  PAGE_HINT: 'The menu Wayfin builds from this article with its default settings. Rename or skip items here.',
  PAGE_EMPTY: 'No headings yet.',
  SKIP: 'Skip',
  SKIP_ITEM: 'Skip %s “%s”',
  RENAME_ITEM: 'Menu text for %s “%s”',
  BADGE_GROUP: 'Group',
  BADGE_ADDED: 'Added',
  KEY_GROUP: 'A group label. The items under it fold up in the menu.',
  KEY_ADDED: "A block added to the menu that isn't a heading.",
  KEY_LEVEL: 'H1 to H3: the heading level.',
  KIND_HEADING: 'H%s heading',
  KIND_SEP: 'H%s heading, used as a group label,',
  KIND_ADDED: 'added item, level %s,',
  INHERITED: 'Inside a skipped block',
  GROUP_ROW: 'Group label for “%s”',
  GROUP_ROW_IN: 'Group label for “%s”, inside “%s”',
  NO_ISSUES: 'No problems found.',
  ISSUE_EMPTY: 'An empty %s heading.',
  ISSUE_DUPE: 'The ID “%s” is used %s times. Links to it only reach the first one.',
  ISSUE_JUMP: 'Jumps from %s “%s” to %s “%s”, skipping a level.',
  ISSUE_H1: '%s H1 headings in the article. Most templates already show the article title as an H1.',
  FIX_IDS: 'Give every heading a permanent ID',
  FIX_IDS_HINT: '%s without an ID, %s with a duplicate. Links to them keep working when the heading text changes.',
  FIX_IDS_NONE: 'Every heading already has its own ID.',
  CODE_MISMATCH: "Couldn't safely match this page's code, so nothing was changed. Use This element instead.",
};
const t = (k, ...args) => {
  const J = window.Joomla && window.Joomla.Text;
  let s = (J && J._(KEY + k, EN[k])) || EN[k] || k;
  args.forEach((a) => { s = s.replace('%s', a); });
  return s;
};

/*=== Wayfin's own rules (kept in step with mod_wayfin's script) ===*/
const HEADING = /^H[1-6]$/;
const MENU_LEVELS = 'h1,h2,h3';
const MAX_GROUP_DEPTH = 3;
const IGNORE = '.wayfin-ignore, [data-wayfin-ignore]';
const HEED = '.wayfin-heed, [data-wayfin-heed]';
const WF_ATTRS = ['data-wayfin-label', 'data-wayfin-ignore', 'data-wayfin-heed', 'data-wayfin-level', 'data-wayfin-separator'];
const titleCase = (s) => s.replace(/\s+/g, ' ').trim().split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const labelFromId = (id) => titleCase(id.replace(/[_-]+/g, ' '));
const trimEnd = (s) => s.replace(/[\s.:;,…]+$/, '') || s;
const textOf = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
const slugify = (text) => {
  let s = text.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  if (!s) s = 'section';
  if (/^\d/.test(s)) s = `s_${s}`;
  return s;
};
const isTextSlug = (id, text) => {
  const base = slugify(text);
  return id === base || (id.startsWith(`${base}_`) && /^\d+$/.test(id.slice(base.length + 1)));
};
const rankOf = (el) => (HEADING.test(el.tagName) ? +el.tagName.charAt(1) : 0);
const isHeed = (el) => el.matches(HEED);
const selfIgnored = (el) => el.matches(IGNORE);
const parentIgnored = (el) => !!(el.parentElement && el.parentElement.closest(IGNORE));

// What Wayfin would show for an element if nobody set its text.
// Headings: the ID if it already has one, else the text. Heed items: data-wayfin-label,
// aria-label, title, the ID, then a heading's own text; with none of these Wayfin leaves them out.
const defaultLabel = (el, heed = isHeed(el)) => {
  const heading = HEADING.test(el.tagName);
  if (heed) {
    return (el.getAttribute('data-wayfin-label') || el.getAttribute('aria-label') || el.title || '').trim()
      || (el.id ? labelFromId(el.id) : '') || (heading ? trimEnd(textOf(el)) : '');
  }
  if (heading) return trimEnd(el.id && !isTextSlug(el.id, textOf(el)) ? labelFromId(el.id) : textOf(el));
  return '';
};
const menuText = (el) => (isHeed(el) ? el.getAttribute('data-wayfin-heed') : el.getAttribute('data-wayfin-label')) || '';

/*=== Small DOM helpers ===*/
const make = (tag, cls, attrs, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]); });
  if (text !== undefined) el.textContent = text;
  return el;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const decode = (s) => { const ta = document.createElement('textarea'); ta.innerHTML = s; return ta.value; };
let uid = 0;
const nextId = () => `${P}-${++uid}`;

/*=== Source editing for code editors: rewrite opening tags in place ===*/
// Finds every start tag, skipping comments and the insides of script/style/textarea/title,
// and remembers where each one sits so it can be rewritten without touching anything else.
const tokenize = (src) => {
  const tags = [];
  const re = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<!(?:[^>"']|"[^"]*"|'[^']*')*>|<\/[a-zA-Z][^>]*>|<([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  let m;
  while ((m = re.exec(src))) {
    if (!m[1]) continue;
    const name = m[1].toLowerCase();
    tags.push({ name, start: m.index, end: m.index + m[0].length, attrs: m[2] });
    if (/^(script|style|textarea|title)$/.test(name)) {
      const close = src.toLowerCase().indexOf(`</${name}`, re.lastIndex);
      if (close > -1) re.lastIndex = close;
    }
  }
  return tags;
};

const parseAttrs = (text) => {
  const out = [];
  const re = /([^\s"'>/=]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;
  let m;
  while ((m = re.exec(text))) {
    let v = m[2];
    if (v !== undefined && /^["']/.test(v)) v = v.slice(1, -1);
    out.push({ name: m[1].toLowerCase(), raw: m[0], value: v === undefined ? null : decode(v) });
  }
  return out;
};

// changes: { attrs: {name: value|null}, removeClasses: [] }
const rewriteTag = (tag, changes) => {
  const selfClose = /\/\s*$/.test(tag.attrs);
  const list = parseAttrs(tag.attrs.replace(/\/\s*$/, ''));
  const set = changes.attrs || {};
  let out = list.filter((a) => !(a.name in set));
  if (changes.removeClasses && changes.removeClasses.length) {
    out = out.map((a) => {
      if (a.name !== 'class') return a;
      const kept = (a.value || '').split(/\s+/).filter((c) => c && !changes.removeClasses.includes(c));
      return kept.length ? { name: 'class', raw: `class="${esc(kept.join(' '))}"` } : null;
    }).filter(Boolean);
  }
  Object.keys(set).forEach((name) => {
    if (set[name] === null) return;
    out.push({ name, raw: set[name] === '' ? `${name}=""` : `${name}="${esc(set[name])}"` });
  });
  return `<${tag.name}${out.map((a) => ` ${a.raw}`).join('')}${selfClose ? ' /' : ''}>`;
};

/*=== Page scan ===*/
// Builds the menu Wayfin would show (default settings) plus the heading check.
const scanPage = (root) => {
  const items = [];
  const found = [...root.querySelectorAll(`${MENU_LEVELS},${HEED}`)];
  found.forEach((el) => {
    const heed = isHeed(el);
    const inherited = !heed && parentIgnored(el);
    const skipped = heed ? false : (selfIgnored(el) || inherited);
    const def = defaultLabel(el);
    const want = parseInt(el.getAttribute('data-wayfin-level') || '', 10);
    const rank = want >= 1 && want <= 6 ? want : (rankOf(el) || 2);
    if (heed ? !(el.getAttribute('data-wayfin-heed') || '').trim() && !def : !textOf(el)) return;
    items.push({ el, heed, skipped, inherited, def, rank });
  });

  // Groups: data-wayfin-separator wrappers, nested up to three levels (deeper ones join the
  // third), win over sections; otherwise a <section> holding 3+ menu items. Same rules as the module.
  const live = items.filter((it) => !it.skipped);
  const inRoot = (el) => el && el !== root && root.contains(el);
  const bySection = new Map();
  const started = new Set();
  const marksOf = (el) => {
    const marks = [];
    for (let m = el.closest('[data-wayfin-separator]'); inRoot(m); m = m.parentElement && m.parentElement.closest('[data-wayfin-separator]')) marks.unshift(m);
    return marks.slice(0, MAX_GROUP_DEPTH);
  };
  const byMark = new Map();
  live.forEach((it) => {
    const marks = marksOf(it.el);
    if (marks.length) {
      it.groupDepth = marks.length;
      it.groupStarts = marks.filter((m) => !started.has(m)).map((m) => {
        started.add(m);
        return { el: m, depth: marks.indexOf(m), parent: marks[marks.indexOf(m) - 1] || null, def: m.id ? trimEnd(labelFromId(m.id)) : '' };
      });
      const inner = marks[marks.length - 1];
      if (!byMark.has(inner)) byMark.set(inner, []);
      byMark.get(inner).push(it);
      return;
    }
    const s = it.el.closest('section');
    if (!inRoot(s)) return;
    if (!bySection.has(s)) bySection.set(s, []);
    bySection.get(s).push(it);
  });
  const leadOf = (list) => {
    const top = Math.min(...list.map((it) => it.rank));
    return list.find((it) => it.rank === top);
  };
  // A labelled group gets its own separator row; otherwise its top heading becomes the separator.
  byMark.forEach((list, m) => {
    if (!m.getAttribute('data-wayfin-separator').trim() && !m.id) leadOf(list).isSep = true;
  });
  bySection.forEach((list, s) => {
    if (list.length < 3) return;
    list.forEach((it) => { it.groupDepth = 1; });
    if (s.id) list[0].groupStarts = [{ el: s, depth: 0, parent: null, def: trimEnd(labelFromId(s.id)) }];
    else leadOf(list).isSep = true;
  });

  // Heading check
  const issues = [];
  const heads = [...root.querySelectorAll('h1,h2,h3,h4,h5,h6')];
  heads.filter((h) => !textOf(h)).forEach((h) => issues.push(t('ISSUE_EMPTY', h.tagName)));
  const ids = new Map();
  root.querySelectorAll('[id]').forEach((el) => ids.set(el.id, (ids.get(el.id) || 0) + 1));
  ids.forEach((n, id) => { if (n > 1) issues.push(t('ISSUE_DUPE', id, n)); });
  let prev = null;
  heads.filter((h) => textOf(h)).forEach((h) => {
    if (prev && rankOf(h) > rankOf(prev) + 1) {
      issues.push(t('ISSUE_JUMP', prev.tagName, trimEnd(textOf(prev)).slice(0, 40), h.tagName, trimEnd(textOf(h)).slice(0, 40)));
    }
    prev = h;
  });
  const h1s = heads.filter((h) => h.tagName === 'H1').length;
  if (h1s > 1) issues.push(t('ISSUE_H1', h1s));

  // Fix my IDs: headings without one, and later copies of a duplicate.
  const seen = new Set();
  const missing = heads.filter((h) => !h.id && textOf(h));
  const dupes = heads.filter((h) => {
    if (!h.id) return false;
    if (seen.has(h.id) || (ids.get(h.id) > 1 && h !== root.querySelector(`[id="${CSS.escape(h.id)}"]`))) return true;
    seen.add(h.id);
    return false;
  });
  return { items, issues, missing, dupes, heads };
};

// New IDs for headings that need one, unique across the page.
const planIds = (root, scan) => {
  const used = new Set([...root.querySelectorAll('[id]')].map((el) => el.id));
  const plan = new Map();
  [...scan.missing, ...scan.dupes].forEach((h) => {
    const base = slugify(textOf(h) || h.tagName.toLowerCase());
    let id = base;
    let n = 2;
    while (used.has(id)) id = `${base}_${n++}`;
    used.add(id);
    plan.set(h, id);
  });
  return plan;
};

/*=== Styles (shared CFD popup style, prefix wfp-) ===*/
const CSS_TEXT = `.wfp{background:var(--bs-body-bg,#fff);border:1px solid var(--bs-border-color,#ccc);border-radius:6px;box-shadow:0 10px 40px rgba(0,0,0,.25);color:var(--bs-body-color,#212529);font-family:inherit;max-height:min(90vh,860px);max-width:640px;padding:0;width:92%}
.wfp[open]{display:flex;flex-direction:column}
.wfp::backdrop{background:rgba(0,0,0,.45)}
.wfp *{box-sizing:border-box}
.wfp-head{align-items:center;display:flex;gap:12px;justify-content:space-between;padding:1.25rem 1.25rem .75rem}
.wfp-head h3{font-size:1.1rem;font-weight:600;margin:0}
.wfp-x{align-items:center;background:none;border:0;border-radius:6px;color:inherit;cursor:pointer;display:flex;flex:none;font-size:1.4rem;height:32px;justify-content:center;line-height:1;opacity:.6;padding:0;width:32px}
.wfp-x:hover{background:var(--bs-tertiary-bg,rgba(0,0,0,.06));opacity:1}
.wfp-body{display:flex;flex:1;flex-direction:column;gap:.75rem;min-height:0;overflow-y:auto;padding:0 1.25rem 1rem}
.wfp-body[hidden],.wfp-view[hidden]{display:none}
.wfp-view{display:flex;flex-direction:column;gap:.75rem}
.wfp-note{background:var(--bs-warning-bg-subtle,#fff3cd);border-radius:6px;color:var(--bs-warning-text-emphasis,#664d03);font-size:.88em;margin:0;padding:.6rem .8rem}
.wfp-note[hidden]{display:none}
.wfp-hint{color:var(--bs-secondary-color,#6c757d);font-size:.85em;margin:0}
.wfp-hint[hidden]{display:none}
.wfp-tabs{display:flex;gap:.5rem}
.wfp-sec{border:1px solid var(--bs-border-color,#dee2e6);border-radius:6px}
.wfp-sec>summary{align-items:center;cursor:pointer;display:flex;font-size:.95em;font-weight:600;gap:.5rem;list-style:none;padding:.65rem .9rem;user-select:none}
.wfp-sec>summary::-webkit-details-marker{display:none}
.wfp-sec>summary::before{content:"▸";display:inline-block;font-size:.8em;opacity:.6;transition:transform .15s}
.wfp-sec[open]>summary::before{transform:rotate(90deg)}
.wfp-sec[open]>summary{border-bottom:1px solid var(--bs-border-color,#dee2e6)}
.wfp-count{background:#05b5c3;border-radius:999px;color:#fff;font-size:.72rem;font-weight:700;line-height:1.5;padding:0 .5rem}
.wfp-count[hidden]{display:none}
.wfp-grid{display:grid;gap:.9rem 1rem;grid-template-columns:repeat(2,minmax(0,1fr));padding:.9rem}
.wfp-field{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.wfp-field[hidden]{display:none}
.wfp-wide{grid-column:1/-1}
.wfp-field>label{font-size:.92em;font-weight:600;margin:0}
.wfp-check{align-items:center;flex-direction:row;gap:.5rem}
.wfp-check>label{font-weight:400}
.wfp-check input{flex:none;height:1.05em;margin:0;width:1.05em}
.wfp-check .wfp-hint{flex-basis:100%}
.wfp-changed>label::after{color:#05b5c3;content:" •";font-weight:700}
.wfp-list{display:flex;flex-direction:column;gap:.35rem;list-style:none;margin:0;padding:.9rem}
.wfp-list:empty{display:none}
.wfp-row{align-items:center;display:flex;gap:.5rem;min-width:0}
.wfp-row>input[type="text"]{flex:1;min-width:0}
.wfp-row.is-skipped>input[type="text"]{opacity:.55}
.wfp-row.wfp-changed .wfp-lvl{box-shadow:0 0 0 2px #05b5c3}
.wfp-row.wfp-changed>label::after{content:none}
.wfp-lvl{background:var(--bs-tertiary-bg,#f1f3f5);border-radius:4px;flex:none;font-size:.75rem;font-weight:700;line-height:1.6;min-width:2.4em;padding:0 .3rem;text-align:center}
.wfp-lvl--grp{background:none;border:1px solid var(--bs-border-color,#dee2e6)}
.wfp-lvl--add{background:none;border:1px dashed var(--bs-border-color,#dee2e6)}
.wfp-badges{display:flex;flex:none;gap:.25rem}
.wfp-key{color:var(--bs-secondary-color,#6c757d);display:flex;flex-direction:column;font-size:.85em;gap:.3rem;list-style:none;margin:0;padding:.6rem .9rem 0}
.wfp-key li{align-items:center;display:flex;gap:.5rem}
.wfp-key .wfp-lvl{color:var(--bs-body-color,#212529)}
.wfp-skip{align-items:center;display:flex;flex:none;font-size:.85em;gap:.3rem;margin:0}
.wfp-skip input{margin:0}
.wfp-issues{color:var(--bs-warning-text-emphasis,#664d03);display:flex;flex-direction:column;font-size:.9em;gap:.35rem;margin:0;padding:.9rem .9rem .9rem 2.2rem}
.wfp-issues:empty{display:none}
.wfp-ok{padding:.9rem}
.wfp-ok[hidden]{display:none}
.wfp-tagbox{border-top:1px solid var(--bs-border-color,#dee2e6);display:flex;flex-direction:column;gap:.35rem;padding:.75rem 1.25rem}
.wfp-tagbox[hidden]{display:none}
.wfp-tag{background:#1b1b2b;border-radius:6px;color:#f5f7ff;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.82rem;margin:0;max-height:7em;overflow:auto;overflow-wrap:anywhere;padding:.6rem .75rem;white-space:pre-wrap}
.wfp-err{color:var(--bs-danger-text-emphasis,#a33);font-size:.85em;margin:0}
.wfp-err[hidden]{display:none}
.wfp-err--foot{padding:0 1.25rem .75rem}
.wfp-pad{padding:.9rem .9rem 0}
.wfp-foot{align-items:center;display:flex;flex-wrap:wrap;gap:8px;padding:0 1.25rem 1.25rem}
.wfp-foot .btn{white-space:nowrap}
.wfp-foot .wfp-reset{margin-right:auto;padding-left:0;padding-right:0}
.wfp-foot .wfp-reset[hidden]{display:none}
@media (max-width: 560px) {
  .wfp-grid {
    grid-template-columns: 1fr;
  }
  .wfp-foot .wfp-reset {
    flex-basis: 100%;
    text-align: left;
  }
  .wfp-foot .btn:not(.wfp-reset) {
    flex: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .wfp-sec > summary::before {
    transition: none;
  }
}`;

const injectStyle = () => {
  if (document.getElementById(`${P}-style`)) return;
  const s = make('style', '', { id: `${P}-style` });
  s.textContent = CSS_TEXT;
  document.head.append(s);
};

/*=== The popup ===*/
class WayfinPopup {
  constructor(editor) {
    this.editor = editor;
    const raw = typeof editor.getRawInstance === 'function' ? editor.getRawInstance() : null;
    // TinyMCE (and JCE, which is built on it) hands back its own editor: work on live elements.
    this.tiny = raw && typeof raw.getBody === 'function' && raw.dom && raw.selection ? raw : null;
    this.view = 'element';
    injectStyle();
    this.build();
    this.load();
  }

  /* ---- markup ---- */
  field(labelText, control, opts = {}) {
    const f = make('div', `${P}-field${opts.wide ? ` ${P}-wide` : ''}`);
    const id = control.id || nextId();
    control.id = id;
    f.append(make('label', '', { for: id }, labelText), control);
    if (opts.hint) f.append(opts.hint);
    return f;
  }

  section(title, open) {
    const d = make('details', `${P}-sec`);
    d.open = open;
    const sum = make('summary', '', null, title);
    const count = make('span', `${P}-count`);
    count.hidden = true;
    sum.append(' ', count);
    d.append(sum);
    d.count = count;
    return d;
  }

  build() {
    const titleId = nextId();
    const dlg = make('dialog', P, { 'aria-labelledby': titleId });
    this.dlg = dlg;

    const head = make('div', `${P}-head`);
    const x = make('button', `${P}-x`, { type: 'button', 'aria-label': t('CLOSE') }, '×');
    x.addEventListener('click', () => this.shut());
    head.append(make('h3', '', { id: titleId }, t('TITLE')), x);

    const body = make('div', `${P}-body`);
    body.append(make('p', `${P}-hint`, null, t('INTRO')));

    // View switch: plain Joomla buttons with aria-pressed.
    const tabs = make('div', `${P}-tabs`, { role: 'group', 'aria-label': t('TITLE') });
    this.tabEl = make('button', 'btn btn-sm btn-outline-secondary', { type: 'button', 'aria-pressed': 'true' }, t('VIEW_ELEMENT'));
    this.tabPage = make('button', 'btn btn-sm btn-outline-secondary', { type: 'button', 'aria-pressed': 'false' }, t('VIEW_PAGE'));
    this.tabEl.addEventListener('click', () => this.setView('element'));
    this.tabPage.addEventListener('click', () => this.setView('page'));
    tabs.append(this.tabEl, this.tabPage);
    body.append(tabs);

    /* This element */
    const ev = make('div', `${P}-view`);
    this.elView = ev;
    this.secPlace = this.section(t('SEC_PLACE'), true);
    const g1 = make('div', `${P}-grid`);
    this.targetSel = make('select', 'form-select form-select-sm');
    this.targetSel.addEventListener('change', () => this.pickTarget(+this.targetSel.value));
    this.targetField = this.field(t('ELEMENT'), this.targetSel, { wide: true });
    this.codeNote = make('p', `${P}-hint`);
    this.codeNote.hidden = true;
    this.targetField.append(this.codeNote);
    this.noneNote = make('p', `${P}-note ${P}-wide`, null, t('CODE_NONE'));
    this.noneNote.hidden = true;

    this.modeSel = make('select', 'form-select form-select-sm');
    [['auto', 'MODE_AUTO'], ['skip', 'MODE_SKIP'], ['heed', 'MODE_HEED'], ['heedskip', 'MODE_HEEDSKIP']]
      .forEach(([v, k]) => this.modeSel.append(make('option', '', { value: v }, t(k))));
    this.modeHint = make('p', `${P}-hint`);
    this.modeField = this.field(t('MODE'), this.modeSel, { wide: true, hint: this.modeHint });

    this.textIn = make('input', 'form-control form-control-sm', { type: 'text', autocomplete: 'off' });
    this.textHint = make('p', `${P}-hint`, null, t('MENU_TEXT_HINT'));
    this.textErr = make('p', `${P}-err`, null, t('HEED_NEEDS_TEXT'));
    this.textErr.hidden = true;
    this.textField = this.field(t('MENU_TEXT'), this.textIn, { hint: this.textHint });
    this.textField.append(this.textErr);

    this.levelSel = make('select', 'form-select form-select-sm');
    [1, 2, 3].forEach((n) => this.levelSel.append(make('option', '', { value: String(n) }, t('LEVEL_N', n))));
    this.levelField = this.field(t('LEVEL'), this.levelSel);

    g1.append(this.targetField, this.noneNote, this.modeField, this.textField, this.levelField);
    this.secPlace.append(g1);

    this.secGroup = this.section(t('SEC_GROUP'), false);
    const g2 = make('div', `${P}-grid`);
    this.sepIn = make('input', 'form-control form-control-sm', { type: 'text', autocomplete: 'off' });
    this.sepField = this.field(t('GROUP_LABEL'), this.sepIn, { wide: true, hint: make('p', `${P}-hint`, null, t('GROUP_HINT')) });
    g2.append(this.sepField);
    this.secGroup.append(g2);
    ev.append(this.secPlace, this.secGroup);

    [this.modeSel, this.levelSel].forEach((el) => el.addEventListener('change', () => this.refresh()));
    [this.textIn, this.sepIn].forEach((el) => el.addEventListener('input', () => this.refresh()));

    /* Whole page */
    const pv = make('div', `${P}-view`);
    pv.hidden = true;
    this.pageView = pv;
    this.secMenu = this.section(t('SEC_MENU'), true);
    this.secMenu.append(make('p', `${P}-hint ${P}-pad`, null, t('PAGE_HINT')));
    // Key to the badges, in words, so nothing depends on a symbol or a hover.
    const key = make('ul', `${P}-key`);
    [['Group', 'grp', 'KEY_GROUP'], ['Added', 'add', 'KEY_ADDED'], ['H2', '', 'KEY_LEVEL']].forEach(([b, mod, k]) => {
      const li = make('li');
      if (mod) li.append(make('span', `${P}-lvl ${P}-lvl--${mod}`, null, t(mod === 'grp' ? 'BADGE_GROUP' : 'BADGE_ADDED')), make('span', '', null, t(k)));
      else li.append(make('span', `${P}-lvl`, { 'aria-hidden': 'true' }, b), make('span', '', null, t(k)));
      key.append(li);
    });
    this.secMenu.append(key);
    this.menuList = make('ul', `${P}-list`);
    this.menuEmpty = make('p', `${P}-hint ${P}-ok`, null, t('PAGE_EMPTY'));
    this.secMenu.append(this.menuList, this.menuEmpty);

    this.secCheck = this.section(t('SEC_CHECK'), true);
    this.issueList = make('ul', `${P}-issues`);
    this.issueOk = make('p', `${P}-hint ${P}-ok`, null, t('NO_ISSUES'));
    const g3 = make('div', `${P}-grid`);
    this.fixIds = make('input', 'form-check-input', { type: 'checkbox' });
    this.fixHint = make('p', `${P}-hint`);
    this.fixField = this.field(t('FIX_IDS'), this.fixIds, { wide: true, hint: this.fixHint });
    this.fixField.classList.add(`${P}-check`);
    this.fixField.prepend(this.fixIds);
    this.fixIds.addEventListener('change', () => this.refresh());
    g3.append(this.fixField);
    this.secCheck.append(this.issueList, this.issueOk, g3);
    pv.append(this.secMenu, this.secCheck);

    body.append(ev, pv);

    /* Tag preview */
    this.tagbox = make('div', `${P}-tagbox`);
    this.tagPre = make('pre', `${P}-tag`);
    this.applyErr = make('p', `${P}-err`);
    this.applyErr.hidden = true;
    this.tagbox.append(make('span', `${P}-hint`, null, t('PREVIEW')), this.tagPre);

    /* Footer */
    const foot = make('div', `${P}-foot`);
    this.resetBtn = make('button', `btn btn-link btn-sm ${P}-reset`, { type: 'button' }, t('RESET'));
    this.resetBtn.addEventListener('click', () => this.reset());
    const cancel = make('button', 'btn btn-outline-secondary', { type: 'button' }, t('CANCEL'));
    cancel.addEventListener('click', () => this.shut());
    this.applyBtn = make('button', 'btn btn-primary', { type: 'button' }, t('APPLY'));
    this.applyBtn.addEventListener('click', () => this.apply());
    foot.append(this.resetBtn, cancel, this.applyBtn);

    this.applyErr.classList.add(`${P}-err--foot`);
    dlg.append(head, body, this.tagbox, this.applyErr, foot);
    dlg.addEventListener('close', () => this.shut());
    document.body.append(dlg);
  }

  // Close and remove at once (the dialog's own close event comes later, and Escape only fires that).
  shut() {
    if (!this.dlg.isConnected) return;
    if (this.dlg.open) this.dlg.close();
    this.dlg.remove();
    try { if (this.editor.focus) this.editor.focus(); } catch (e) { /* the editor may be gone */ }
  }

  /* ---- reading the editor ---- */
  load() {
    if (this.tiny) {
      this.root = this.tiny.getBody();
      const node = this.tiny.selection.getNode();
      const chain = [];
      for (let el = node; el && el !== this.root; el = el.parentElement) {
        if (el.nodeType === 1 && /^(H[1-6]|DIV|SECTION|ARTICLE|ASIDE|FIGURE|P|UL|OL|TABLE|BLOCKQUOTE|NAV|HEADER|FOOTER|MAIN)$/.test(el.tagName)) chain.push(el);
      }
      this.targets = chain.map((el) => ({ el }));
      const firstHeading = chain.findIndex((el) => HEADING.test(el.tagName));
      this.pick = firstHeading > -1 ? firstHeading : 0;
    } else {
      this.source = this.editor.getValue() || '';
      this.root = new DOMParser().parseFromString(`<!doctype html><body>${this.source}`, 'text/html').body;
      this.selection = this.editor.getSelection ? this.editor.getSelection() || '' : '';
      this.targets = [];
      const sel = this.selection;
      const tag = tokenize(sel)[0];
      if (tag) {
        const tpl = document.createElement('template');
        tpl.innerHTML = sel.slice(tag.start);
        const el = tpl.content.firstElementChild;
        if (el) this.targets.push({ el, tag });
      } else if (sel.trim()) {
        this.targets.push({ el: document.createElement('div'), wrap: true });
      }
      this.pick = 0;
    }

    this.targetSel.textContent = '';
    this.targets.forEach((tg, i) => {
      const el = tg.el;
      let name = el.tagName.toLowerCase();
      if (tg.wrap) name = '<div>';
      else if (HEADING.test(el.tagName)) name = `${el.tagName} · ${trimEnd(textOf(el)).slice(0, 50)}`;
      else if (el.classList.length) name += `.${[...el.classList].slice(0, 2).join('.')}`;
      this.targetSel.append(make('option', '', { value: String(i) }, name));
    });
    const none = !this.targets.length;
    this.noneNote.hidden = !none;
    [this.modeField, this.textField, this.levelField, this.targetField].forEach((f) => { f.hidden = none; });
    this.secGroup.hidden = none;
    this.targetSel.disabled = !this.tiny;
    this.codeNote.hidden = !!this.tiny || none;
    if (!this.tiny && !none) this.codeNote.textContent = this.targets[0].wrap ? t('CODE_WRAP') : t('CODE_TARGET');
    if (!none) this.pickTarget(this.pick);

    this.buildPage();
    // Always through setView, so the pressed tab also gets Bootstrap's .active look.
    this.setView(none && !this.tiny ? 'page' : 'element');
    this.refresh();
    this.dlg.showModal();
  }

  pickTarget(i) {
    this.pick = i;
    this.targetSel.value = String(i);
    const el = this.targets[i].el;
    const heed = isHeed(el);
    const skip = selfIgnored(el);
    this.modeSel.value = heed ? (skip ? 'heedskip' : 'heed') : (skip ? 'skip' : 'auto');
    this.textIn.value = menuText(el);
    const lvl = parseInt(el.getAttribute('data-wayfin-level') || '', 10);
    this.levelSel.value = String(lvl >= 1 && lvl <= 3 ? lvl : (Math.min(rankOf(el) || 2, 3)));
    this.sepIn.value = el.getAttribute('data-wayfin-separator') || '';
    this.orig = this.wanted();
    this.refresh();
  }

  /* ---- what the form asks for ---- */
  wanted() {
    return { mode: this.modeSel.value, text: this.textIn.value.trim(), level: this.levelSel.value, sep: this.sepIn.value.trim() };
  }

  // Attribute changes for the chosen element.
  elementChanges() {
    const tg = this.targets[this.pick];
    const el = tg.el;
    const w = this.wanted();
    const heading = HEADING.test(el.tagName);
    const heedMode = w.mode === 'heed' || w.mode === 'heedskip';
    const skipMode = w.mode === 'skip' || w.mode === 'heedskip';
    const attrs = {};
    WF_ATTRS.forEach((a) => { attrs[a] = null; });
    if (heedMode) {
      attrs['data-wayfin-heed'] = w.text;
      const def = Math.min(rankOf(el) || 2, 3);
      if (+w.level !== def) attrs['data-wayfin-level'] = w.level;
    } else if (w.text) {
      attrs['data-wayfin-label'] = w.text;
    }
    if (skipMode) attrs['data-wayfin-ignore'] = '';
    if (w.sep) attrs['data-wayfin-separator'] = w.sep;
    const removeClasses = [];
    if (!skipMode && el.classList.contains('wayfin-ignore')) removeClasses.push('wayfin-ignore');
    if (!heedMode && el.classList.contains('wayfin-heed')) removeClasses.push('wayfin-heed');
    return { attrs, removeClasses, heading, heedMode };
  }

  /* ---- whole page ---- */
  buildPage() {
    this.scan = scanPage(this.root);
    this.menuList.textContent = '';
    this.rows = [];
    const minRank = Math.min(...this.scan.items.map((it) => it.rank), 6);
    this.scan.items.forEach((it) => {
      (it.groupStarts || []).forEach((g) => {
        const li = make('li', `${P}-row ${P}-grp`);
        li.style.paddingLeft = `${g.depth * 1.1}rem`;
        const name = g.el.getAttribute('data-wayfin-separator') || g.def || t('SEC_GROUP');
        const outer = g.parent ? (g.parent.getAttribute('data-wayfin-separator') || t('SEC_GROUP')) : '';
        const input = make('input', 'form-control form-control-sm', { type: 'text', value: g.el.getAttribute('data-wayfin-separator') || '', placeholder: g.def, 'aria-label': outer ? t('GROUP_ROW_IN', name, outer) : t('GROUP_ROW', name) });
        const badges = make('span', `${P}-badges`, { 'aria-hidden': 'true' });
        badges.append(make('span', `${P}-lvl ${P}-lvl--grp`, null, t('BADGE_GROUP')));
        li.append(badges, input);
        this.menuList.append(li);
        this.rows.push({ kind: 'group', el: g.el, input, li, orig: input.value });
        input.addEventListener('input', () => this.refresh());
      });
      const li = make('li', `${P}-row${it.skipped ? ' is-skipped' : ''}`);
      li.style.paddingLeft = `${Math.max(it.rank - minRank, (it.groupDepth || 1) - 1) * 1.1}rem`;
      const current = menuText(it.el);
      let kind = t('KIND_HEADING', it.rank);
      if (it.heed) kind = t('KIND_ADDED', it.rank);
      else if (it.isSep) kind = t('KIND_SEP', it.rank);
      const input = make('input', 'form-control form-control-sm', { type: 'text', value: current, placeholder: it.def, 'aria-label': t('RENAME_ITEM', kind, current || it.def) });
      const skipBox = make('input', 'form-check-input', { type: 'checkbox', 'aria-label': t('SKIP_ITEM', kind, current || it.def) });
      skipBox.checked = it.skipped;
      skipBox.disabled = it.inherited;
      const skipLabel = make('label', `${P}-skip`, { title: it.inherited ? t('INHERITED') : null });
      skipLabel.append(skipBox, make('span', '', { 'aria-hidden': 'true' }, t('SKIP')));
      // The badges are for the eye; the input's label says the same in words.
      const badges = make('span', `${P}-badges`, { 'aria-hidden': 'true' });
      if (it.isSep) badges.append(make('span', `${P}-lvl ${P}-lvl--grp`, null, t('BADGE_GROUP')));
      badges.append(it.heed ? make('span', `${P}-lvl ${P}-lvl--add`, null, t('BADGE_ADDED')) : make('span', `${P}-lvl`, null, `H${it.rank}`));
      li.append(badges, input, skipLabel);
      this.menuList.append(li);
      const row = { kind: 'item', it, input, skipBox, li, orig: current, origSkip: it.skipped };
      this.rows.push(row);
      input.addEventListener('input', () => this.refresh());
      skipBox.addEventListener('change', () => { li.classList.toggle('is-skipped', skipBox.checked); this.refresh(); });
    });
    this.menuEmpty.hidden = this.scan.items.length > 0;

    this.issueList.textContent = '';
    this.scan.issues.forEach((txt) => this.issueList.append(make('li', '', null, txt)));
    this.issueOk.hidden = this.scan.issues.length > 0;
    this.secCheck.count.textContent = String(this.scan.issues.length);
    this.secCheck.count.hidden = !this.scan.issues.length;

    const nMiss = this.scan.missing.length;
    const nDupe = this.scan.dupes.length;
    this.fixIds.disabled = !(nMiss + nDupe);
    this.fixHint.textContent = nMiss + nDupe ? t('FIX_IDS_HINT', nMiss, nDupe) : t('FIX_IDS_NONE');
  }

  // Map of element -> changes for the whole-page view.
  pageChanges() {
    const map = new Map();
    const get = (el) => {
      if (!map.has(el)) map.set(el, { attrs: {}, removeClasses: [] });
      return map.get(el);
    };
    this.rows.forEach((r) => {
      const val = r.input.value.trim();
      if (r.kind === 'group') {
        if (val !== r.orig) get(r.el).attrs['data-wayfin-separator'] = val || null;
        return;
      }
      const el = r.it.el;
      if (val !== r.orig) get(el).attrs[r.it.heed ? 'data-wayfin-heed' : 'data-wayfin-label'] = val || (r.it.heed ? '' : null);
      if (!r.it.inherited && r.skipBox.checked !== r.origSkip) {
        if (r.it.heed) {
          // Skipping a menu item that was added with Heed: take it out of the menu again.
          const c = get(el);
          if (r.skipBox.checked) { c.attrs['data-wayfin-heed'] = null; c.attrs['data-wayfin-level'] = null; if (el.classList.contains('wayfin-heed')) c.removeClasses.push('wayfin-heed'); }
        } else if (r.skipBox.checked) {
          get(el).attrs['data-wayfin-ignore'] = '';
        } else {
          const c = get(el);
          c.attrs['data-wayfin-ignore'] = null;
          if (el.classList.contains('wayfin-ignore')) c.removeClasses.push('wayfin-ignore');
        }
      }
    });
    if (this.fixIds.checked) planIds(this.root, this.scan).forEach((id, h) => { get(h).attrs.id = id; });
    return map;
  }

  /* ---- live state ---- */
  setView(v) {
    this.view = v;
    this.elView.hidden = v !== 'element';
    this.pageView.hidden = v !== 'page';
    this.tabEl.setAttribute('aria-pressed', String(v === 'element'));
    this.tabPage.setAttribute('aria-pressed', String(v === 'page'));
    this.tabEl.classList.toggle('active', v === 'element');
    this.tabPage.classList.toggle('active', v === 'page');
    this.refresh();
  }

  refresh() {
    this.applyErr.hidden = true;
    let canApply = true;
    if (this.view === 'element') {
      const has = this.targets.length > 0;
      this.tagbox.hidden = !has;
      this.resetBtn.hidden = !has;
      if (!has) {
        canApply = false;
      } else {
        const el = this.targets[this.pick].el;
        const w = this.wanted();
        const heading = HEADING.test(el.tagName);
        const heedMode = w.mode === 'heed' || w.mode === 'heedskip';
        this.modeHint.textContent = heading ? t('HINT_HEADING') : t('HINT_BLOCK');
        this.levelField.hidden = !heedMode;
        this.textField.hidden = w.mode === 'skip';
        const def = defaultLabel(el, heedMode);
        this.textIn.placeholder = def;
        const needs = heedMode && !w.text && !def;
        this.textErr.hidden = !needs;
        this.textIn.classList.toggle('is-invalid', needs);
        if (needs) canApply = false;
        const changes = this.elementChanges();
        const o = this.orig || {};
        this.modeField.classList.toggle(`${P}-changed`, w.mode !== o.mode);
        this.textField.classList.toggle(`${P}-changed`, w.text !== o.text);
        this.levelField.classList.toggle(`${P}-changed`, w.level !== o.level);
        this.sepField.classList.toggle(`${P}-changed`, w.sep !== o.sep);
        const n1 = [w.mode !== o.mode, w.text !== o.text, heedMode && w.level !== o.level].filter(Boolean).length;
        this.secPlace.count.textContent = String(n1);
        this.secPlace.count.hidden = !n1;
        this.secGroup.count.textContent = '1';
        this.secGroup.count.hidden = w.sep === o.sep;
        if (w.sep !== o.sep) this.secGroup.open = true;
        this.tagPre.textContent = this.previewTag(changes);
      }
    } else {
      this.tagbox.hidden = true;
      this.resetBtn.hidden = true;
      let n = 0;
      (this.rows || []).forEach((r) => {
        const changed = r.input.value.trim() !== r.orig || (r.kind === 'item' && r.skipBox.checked !== r.origSkip);
        r.li.classList.toggle(`${P}-changed`, changed);
        if (changed) n += 1;
      });
      this.secMenu.count.textContent = String(n);
      this.secMenu.count.hidden = !n;
    }
    this.applyBtn.disabled = !canApply;
  }

  previewTag(changes) {
    const tg = this.targets[this.pick];
    if (tg.tag) return rewriteTag(tg.tag, changes);
    const el = tg.wrap ? document.createElement('div') : tg.el.cloneNode(false);
    Object.keys(changes.attrs).forEach((a) => {
      if (changes.attrs[a] === null) el.removeAttribute(a);
      else el.setAttribute(a, changes.attrs[a]);
    });
    changes.removeClasses.forEach((c) => el.classList.remove(c));
    if (el.getAttribute('class') === '') el.removeAttribute('class');
    const html = el.outerHTML;
    return html.slice(0, html.indexOf('>') + 1);
  }

  reset() {
    this.modeSel.value = 'auto';
    this.textIn.value = '';
    this.sepIn.value = '';
    const el = this.targets[this.pick].el;
    this.levelSel.value = String(Math.min(rankOf(el) || 2, 3));
    this.refresh();
  }

  /* ---- writing back ---- */
  apply() {
    try {
      if (this.view === 'element') this.applyElement();
      else if (!this.applyPage()) return;
      this.shut();
    } catch (e) {
      this.applyErr.textContent = e.message || String(e);
      this.applyErr.hidden = false;
    }
  }

  applyElement() {
    const changes = this.elementChanges();
    const tg = this.targets[this.pick];
    if (this.tiny) {
      this.tinyWrite(new Map([[tg.el, changes]]));
      return;
    }
    const sel = this.selection;
    if (tg.wrap) {
      this.editor.replaceSelection(`${rewriteTag({ name: 'div', attrs: '' }, changes)}${sel}</div>`);
      return;
    }
    const out = sel.slice(0, tg.tag.start) + rewriteTag(tg.tag, changes) + sel.slice(tg.tag.end);
    this.editor.replaceSelection(out);
  }

  applyPage() {
    const map = this.pageChanges();
    if (!map.size) return true;
    if (this.tiny) {
      this.tinyWrite(map);
      return true;
    }
    // Code editors: match each element to its opening tag in the source, by tag name and order.
    const tags = tokenize(this.source);
    const byName = new Map();
    tags.forEach((tg) => {
      if (!byName.has(tg.name)) byName.set(tg.name, []);
      byName.get(tg.name).push(tg);
    });
    const edits = [];
    for (const [el, changes] of map) {
      const name = el.tagName.toLowerCase();
      const all = [...this.root.querySelectorAll(name)];
      const list = byName.get(name) || [];
      const idx = all.indexOf(el);
      if (all.length !== list.length || idx < 0) {
        this.applyErr.textContent = t('CODE_MISMATCH');
        this.applyErr.hidden = false;
        return false;
      }
      edits.push({ tag: list[idx], changes });
    }
    edits.sort((a, b) => b.tag.start - a.tag.start);
    let src = this.source;
    edits.forEach(({ tag, changes }) => {
      src = src.slice(0, tag.start) + rewriteTag(tag, changes) + src.slice(tag.end);
    });
    this.editor.setValue(src);
    return true;
  }

  tinyWrite(map) {
    const ed = this.tiny;
    const run = () => {
      map.forEach((changes, el) => {
        // Native calls: TinyMCE's dom.setAttrib() drops attributes set to "", and data-wayfin-ignore="" is one.
        Object.keys(changes.attrs).forEach((a) => {
          if (changes.attrs[a] === null) el.removeAttribute(a);
          else el.setAttribute(a, changes.attrs[a]);
        });
        (changes.removeClasses || []).forEach((c) => ed.dom.removeClass(el, c));
        if (el.getAttribute('class') === '') el.removeAttribute('class');
      });
    };
    if (ed.undoManager && ed.undoManager.transact) ed.undoManager.transact(run);
    else run();
    if (ed.setDirty) ed.setDirty(true);
    if (ed.nodeChanged) ed.nodeChanged();
  }
}

JoomlaEditorButton.registerAction('wayfin-attributes', (editor) => {
  if (!editor || document.querySelector(`dialog.${P}[open]`)) return;
  // eslint-disable-next-line no-new
  new WayfinPopup(editor);
});

export { tokenize, rewriteTag, scanPage, planIds, WayfinPopup };
