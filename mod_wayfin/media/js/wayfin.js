/*! Wayfin 1.4.3 | Chaotic Fish Design | GPL-2.0-or-later */
(() => {
  'use strict';

  const DEFAULTS = {
    scope: '.com-content-article__body, main, body',
    levels: 'h1,h2,h3',
    exclude: '.wayfin-ignore, [data-wayfin-ignore]',
    heed: '.wayfin-heed, [data-wayfin-heed]',
    minItems: 2,
    labelSource: 'auto',
    hyphens: true,
    sepMin: 3,
    trim: 'soft',
    fold: true,
    timeLeft: true,
    wpm: 230,
    mode: 'sticky',
    rail: 'full',
    stickyTop: 96,
    stickySelector: '',
    offset: 96,
    smooth: true,
    fish: true,
    species: 'fish',
    speciesImage: '',
    bubbles: true,
    ping: true,
    pingSound: true,
    pingVolume: 40,
    flourish: true,
    school: true,
    quitSchool: true,
    minimize: true,
    progress: true,
    copyLink: true,
    backTop: true,
    keys: true,
    keyHint: true,
    updateHash: true,
    resume: true,
    readMarks: true,
    remember: true,
    memoryDays: 30,
    mobile: 'topbar',
    breakpoint: 992,
    i18n: {
      nav: 'On this page',
      copy: 'Copy link to %s',
      toast: 'Hooked! Link copied.',
      toastFail: "That one got away. Couldn't copy the link.",
      surface: 'Surface',
      hint: 'Press %s or %s to swim between sections',
      timeLeft: '~%s min left',
      timeLess: 'Under a minute left',
      timeDone: "You've reached the shallows.",
      welcome: 'Welcome back! You were at %s.',
      resume: 'Swim back',
      dismiss: 'Dismiss',
      read: '(read)',
      quit: 'Quit school',
      quitLabel: "Quit school: forget the sections you've read and your place on this page",
      quitDone: "School's out. Fresh start.",
      minimize: 'Minimize menu',
      restore: 'Show the menu',
      wrasseIn: 'A cleaner wrasse joins the crew.',
      wrasseOut: 'The wrasse swims home.',
    },
  };

  // Groups nest up to this many levels; deeper separators join the deepest one.
  const MAX_GROUP_DEPTH = 3;

  const SPECIES = {
    fish: '<svg viewBox="0 0 32 20"><path class="wf-tail" d="M10 10 1.5 3.5 3.5 10 1.5 16.5Z"/><path class="wf-fin" d="M16 4.2 19.5 1 22 4.6Z"/><ellipse class="wf-body" cx="19" cy="10" rx="11" ry="7"/><circle class="wf-eye" cx="25" cy="8.2" r="1.6"/></svg>',
    clownfish: '<svg viewBox="0 0 32 20"><path class="wf-tail" d="M9 10 1.5 3.8 3.2 10 1.5 16.2Z"/><path class="wf-fin" d="M13.5 4.4Q18 .6 22.5 4.2Z"/><ellipse class="wf-body" cx="18.5" cy="10" rx="11" ry="6.8"/><path class="wf-stripe" d="M12.6 4.6Q14 10 12.6 15.4L15.4 16.6Q16.9 10 15.4 3.4Z"/><path class="wf-stripe" d="M21.8 3.4Q23.2 10 21.8 16.6L24.2 15.6Q25.5 10 24.2 4.4Z"/><circle class="wf-eye" cx="26.6" cy="8.4" r="1.5"/></svg>',
    puffer: '<svg viewBox="0 0 32 20" overflow="visible"><g class="wf-spikes"><path d="M25.0 10.6 27.7 13.0 24.1 13.5Z"/><path d="M23.6 14.2 24.6 17.8 21.2 16.2Z"/><path d="M20.4 16.6 19.3 20.1 17.4 17.0Z"/><path d="M16.5 16.8 13.6 19.2 13.7 15.5Z"/><path d="M13.0 14.9 9.3 15.4 11.4 12.3Z"/><path d="M11.1 11.4 7.8 9.9 11.2 8.4Z"/><path d="M11.5 7.5 9.5 4.4 13.2 5.0Z"/><path d="M13.9 4.4 13.9 0.7 16.7 3.1Z"/><path d="M17.6 3.0 19.6 -0.1 20.6 3.5Z"/><path d="M21.4 3.9 24.8 2.4 23.7 5.9Z"/><path d="M24.2 6.7 27.8 7.3 25.0 9.6Z"/></g><path class="wf-tail" d="M11 10 4.5 5.6 5.7 10 4.5 14.4Z"/><circle class="wf-body" cx="18" cy="10" r="7.4"/><circle class="wf-spot" cx="15" cy="12.6" r="1.1"/><circle class="wf-spot" cx="18.2" cy="14.2" r=".9"/><circle class="wf-spot" cx="13.6" cy="9" r=".8"/><circle class="wf-eye" cx="22" cy="8" r="1.7"/><circle class="wf-mouth" cx="25.2" cy="11" r=".9"/></svg>',
    shark: '<svg viewBox="0 0 32 20"><path class="wf-tail" d="M5 10 .5 2.5 2.4 10 .5 17.5Z"/><path class="wf-body" d="M3 9.2Q7 6.6 12.5 6.2L15.4 1.2Q17 4.6 18.4 6.1Q26 6.6 31.5 9.8Q26 13 18.6 13.6L16.2 17.6 14.8 13.7Q7.5 13.3 3 10.9Z"/><path class="wf-belly" d="M12 11.4Q20 12.3 29.6 10.6Q25.5 13 18.6 13.6Q12 13.6 12 11.4Z"/><path class="wf-gill" d="M21 7.8Q20.4 9.6 21 11.4M22.4 7.8Q21.8 9.6 22.4 11.4M23.8 8Q23.2 9.6 23.8 11.2"/><circle class="wf-eye" cx="26.4" cy="8.6" r="1.1"/></svg>',
    goat: '<svg viewBox="0 0 32 24"><path class="wf-horn" d="M24.2 4.4Q22.6 .8 19.6 1.6M25.6 4Q24.6 1 22 1.2"/><path class="wf-body" d="M6.5 7.6 4.4 5.4 5.2 8.4Q4.6 9 4.6 10.6V13Q4.6 16.2 8 16.2H19Q22 16.2 22.6 13.4L23.4 10.6 25.4 9.2H28.6Q30.6 9 30.2 7.4L27.6 4.2Q25.8 2.8 23.8 4.2L21.2 8.4H8Q7 8.4 6.5 7.6Z"/><path class="wf-body" d="M6.4 15h2.2v7H6.4zM9.6 15h2.2v7H9.6zM17.4 15h2.2v7h-2.2zM20.4 14h2.2v8h-2.2z"/><path class="wf-body" d="M26.8 9l.6 3.6 1.2-3.6Z"/><ellipse class="wf-ear" cx="23" cy="5.8" rx="2.4" ry="1" transform="rotate(-25 23 5.8)"/><circle class="wf-eye" cx="26.4" cy="5.8" r=".9"/></svg>',
    horse: '<svg viewBox="0 0 32 24"><path class="wf-mane" d="M6.6 9.6Q2.4 11.6 2.8 19Q4.6 14.2 7 12.6Z"/><path class="wf-body" d="M7 9.8Q8.8 7.6 13 7.8H19.4L23.2 3Q24.6 1.4 26.4 2.4L30.4 5.6Q31.2 6.8 30 7.4L26.6 7.2 24.2 9.6Q23.6 13.8 21.6 15.2V16H8.8Q6.2 15.4 6.2 12.4Q6.2 10.8 7 9.8Z"/><path class="wf-body" d="M8 15h2v7.4H8zM10.8 15h2v7.4h-2zM18 15h2v7.4h-2zM20.6 14.4h2v8h-2z"/><path class="wf-body" d="M24.4 3 24.4.4 26 2.4Z"/><path class="wf-mane" d="M24 2.4Q21.4 4.6 19.4 8.4L21.2 8.6Q22.6 5.6 25 3.6Z"/><circle class="wf-eye" cx="26.6" cy="4.6" r=".9"/></svg>',
    wrasse: '<svg viewBox="0 0 32 20"><path class="wf-tail" d="M7.6 10 1 4.6Q2.8 10 1 15.4Z"/><path class="wf-w-stripe" d="M7.6 8.9 1.4 7.4Q1.9 10 1.4 12.6L7.6 11.1Z"/><path class="wf-fin" d="M11.5 6Q17.5 3.4 24 5.7Z"/><path class="wf-w-front" d="M7 8Q14 5.2 22 5.6Q28 6.2 31.2 9.7Q28 13.6 22 14.2Q14 14.8 7 12Z"/><path class="wf-w-back" d="M7 8Q12 5.8 17 5.5Q15.4 10 17 14.6Q12 14.4 7 12Z"/><path class="wf-w-stripe" d="M31.2 9.7Q20 8.5 7.2 8.5V11.5Q20 11.2 31.2 10.1Z"/><circle class="wf-w-eye" cx="27.3" cy="9.3" r="1.25"/><circle class="wf-eye" cx="27.3" cy="9.3" r=".75"/></svg>',
  };
  const WATER = ['fish', 'clownfish', 'puffer', 'shark', 'wrasse'];
  const HOOK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="3" r="1.6"/><path d="M15 4.6V13a5 5 0 0 1-10 0V9.5l3 2.5"/></svg>';
  const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  const BUBBLES = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="16" r="4.5"/><circle cx="7" cy="7.5" r="2.5"/><circle cx="16" cy="4.5" r="1.8"/></svg>';
  const CHECK = '<svg class="wf-check" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const MINUS = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 12h12"/></svg>';
  const CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  const instances = [];
  // Fishie's own cleaner wrasse artwork ships as an image beside this script and
  // only downloads when summoned. The inline wrasse in SPECIES is the fallback.
  const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  const WRASSE_IMG = SCRIPT_SRC ? new URL('../images/cleaner-wrasse.svg', SCRIPT_SRC).href : '';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const loadedAt = Date.now();
  let toastEl = null;
  let toastTimer = 0;
  let ticking = false;

  /*=== Helpers ===*/
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  // 'instant', not 'auto': a site-wide html{scroll-behavior:smooth} (the CFD kit has one) turns 'auto' smooth.
  const behavior = (cfg) => (cfg.smooth && !motion.matches ? 'smooth' : 'instant');
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);

  const titleCase = (s) => s.replace(/\s+/g, ' ').trim().split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  const labelFromId = (id, hyphens) => titleCase(id.replace(hyphens ? /[_-]+/g : /_+/g, ' '));

  const TRIM = { soft: /[\s.:;,…]+$/, all: /[\s.!?:;,…]+$/ };
  const trimEnd = (s, mode) => (TRIM[mode] ? s.replace(TRIM[mode], '') || s : s);
  const countWords = (s) => (s.match(/\S+/g) || []).length;

  const slugify = (text) => {
    let s = text.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    if (!s) s = 'section';
    if (/^\d/.test(s)) s = `s_${s}`;
    return s;
  };

  // True when an ID is just the element's text run through slugify (with or without a _2 suffix),
  // as Wayfin or its editor button would make it. Such IDs label from the text, like generated ones.
  const isTextSlug = (id, text) => {
    const base = slugify(text);
    return id === base || (id.startsWith(`${base}_`) && /^\d+$/.test(id.slice(base.length + 1)));
  };

  const uniqueId = (base) => {
    let id = base;
    let n = 2;
    while (document.getElementById(id)) id = `${base}_${n++}`;
    return id;
  };

  const textOf = (h) => {
    const c = h.cloneNode(true);
    c.querySelectorAll('.wf-copy').forEach((b) => b.remove());
    return c.textContent.replace(/\s+/g, ' ').trim();
  };

  const within = (el, sel) => {
    if (!sel) return false;
    try { return !!el.closest(sel); } catch (e) { return false; }
  };

  const findRoot = (scope) => {
    for (const part of String(scope || '').split(',')) {
      const sel = part.trim();
      if (!sel) continue;
      try {
        const el = document.querySelector(sel);
        if (el) return el;
      } catch (e) { /* bad selector: try the next one */ }
    }
    return document.body;
  };

  // Tab order follows DOM order, not screen position. When Wayfin is fixed
  // (fixed placement, or the phone bar) it shows at the top or edge of the
  // screen, so it should also come early for keyboard users: right after any
  // skip link and A11ytoolbar's A+ button, but never in front of them. Those
  // insert themselves at the start of <body> too, so this steps past whatever
  // is already there; if they arrive later, they land in front of Wayfin anyway.
  const isSkipLink = (a) => !!a && /skip/i.test(`${a.textContent || ''} ${a.getAttribute('aria-label') || ''} ${a.className || ''}`);
  const earlySpot = () => {
    let n = document.body.firstChild;
    while (n) {
      if (n.nodeType === 1) {
        const el = n;
        const a = el.matches('a[href^="#"]') ? el : (el.childElementCount <= 2 ? el.querySelector(':scope > a[href^="#"]') : null);
        const lead = el.matches('script,style,link,meta,noscript,template,.a11y-toolbar,.a11y-toolbar__skip,.wayfin') || isSkipLink(a);
        if (!lead) break;
      }
      n = n.nextSibling;
    }
    return n;
  };

  const isEditable = (t) => t instanceof Element
    && (t.isContentEditable || !!t.closest('input,textarea,select'));

  const make = (tag, cls, attrs) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (attrs) Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k]));
    return el;
  };

  const ensureToast = () => {
    if (toastEl) return;
    toastEl = make('div', 'wf-toast', { role: 'status', 'aria-live': 'polite' });
    document.body.appendChild(toastEl);
  };

  const toast = (msg) => {
    ensureToast();
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 1800);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = make('textarea', '', { readonly: '' });
    ta.value = text;
    ta.style.cssText = 'left:0;opacity:0;position:fixed;top:0;';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (!ok) throw new Error('copy failed');
  };

  // Browser storage can be missing or throw (private mode, blocked site data); every call is guarded.
  // Sonar sound, synthesized with Web Audio (no file to load). The context is
  // created or resumed during the click/keypress, which browsers require
  // before a page may play sound; the ping itself plays once scrolling settles.
  let audioCtx = null;
  const wakeAudio = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    } catch (e) { return null; }
    return audioCtx;
  };

  const sonar = (ctx, volume) => {
    if (!ctx || volume <= 0) return;
    const t = ctx.currentTime + 0.01;
    const out = ctx.createGain();
    out.gain.value = volume;
    out.connect(ctx.destination);
    const echo = ctx.createDelay(1);
    const feedback = ctx.createGain();
    echo.delayTime.value = 0.28;
    feedback.gain.value = 0.32;
    echo.connect(feedback);
    feedback.connect(echo);
    echo.connect(out);
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, t);
    osc.frequency.exponentialRampToValueAtTime(1040, t + 0.9);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(1, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    osc.connect(env);
    env.connect(out);
    env.connect(echo);
    osc.start(t);
    osc.stop(t + 1.2);
    setTimeout(() => { out.disconnect(); echo.disconnect(); feedback.disconnect(); }, 2800);
  };

  const store = {
    get(key) {
      try { return JSON.parse(window.localStorage.getItem(key) || 'null'); } catch (e) { return null; }
    },
    set(key, val) {
      try { window.localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
    },
  };

  /*=== Instance ===*/
  class Wayfin {
    constructor(el) {
      this.el = el;
      let cfg = {};
      try { cfg = JSON.parse(el.dataset.wayfin || '{}'); } catch (e) { /* use defaults */ }
      this.cfg = { ...DEFAULTS, ...cfg, i18n: { ...DEFAULTS.i18n, ...(cfg.i18n || {}) } };
      this.uid = el.id || `wayfin-${instances.length + 1}`;
      this.key = `wayfin:${window.location.pathname}:${this.uid}`;
      this.compact = false;
      this.open = false;
      this.fishY = -1;
      this.pending = -1;
      this.pin = -1;
      this.pendingAt = 0;
      this.finished = false;
      this.atBottom = false;
      this.lastBubble = 0;
      this.pointer = 'mouse';
      this.memory = this.loadMemory();

      this.stickWrapper();
      this.build();

      if (this.cfg.breakpoint > 0) {
        this.mq = window.matchMedia(`(max-width: ${this.cfg.breakpoint - 0.02}px)`);
        this.mq.addEventListener('change', () => this.setCompact(this.mq.matches));
        this.setCompact(this.mq.matches);
      } else {
        this.placeEarly(this.cfg.mode === 'fixed');
      }

      document.addEventListener('click', (e) => {
        // Only real clicks: another script's a.click() (a download, say) mustn't close the menu.
        if (!e.isTrusted || this.el.contains(e.target)) return;
        if (this.compact && this.open) this.setOpen(false);
        this.el.classList.remove('is-peek');
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.compact && this.open) {
          this.setOpen(false);
          this.toggle.focus();
        }
      });

      // Capture phase on the wrapper: runs before the click reaches the link,
      // so template scripts bound to #links (e.g. T4's smooth scroll, which
      // ignores the offset) never see Wayfin's own clicks.
      this.el.addEventListener('click', (e) => this.onClick(e), true);

      if (this.cfg.minimize) {
        let min = false;
        try { min = window.localStorage.getItem('wayfin:min') === '1'; } catch (e) { /* ignore */ }
        if (min) this.minimize(true, false);
      }

      this.relayout();
      this.jumpToInitialHash();
      this.welcome();

      if (this.cfg.readMarks) this.dwellTimer = setInterval(() => this.tickDwell(), 1000);

      if (this.el.classList.contains('wf-anim')) {
        requestAnimationFrame(() => requestAnimationFrame(() => this.el.classList.add('is-in')));
      }
    }

    onClick(e) {
      if (!this.list || !this.panel || !this.panel.contains(e.target)) return;
      // Lateral line on touch screens: first tap opens the strip, the next one follows the link.
      if (this.cfg.rail === 'lateral' && !this.compact && this.pointer !== 'mouse' && !this.el.classList.contains('is-peek')) {
        e.preventDefault();
        e.stopPropagation();
        this.el.classList.add('is-peek');
        return;
      }
      const a = e.target.closest('.wf-link, .wf-sep');
      if (!a || !this.list.contains(a)) return;
      const isSep = a.classList.contains('wf-sep');
      const it = isSep
        ? ((this.groups || []).find((g) => g.sep === a) || {}).first
        : this.track.find((t) => t.link === a);
      if (!it) return;
      e.preventDefault();
      e.stopPropagation();
      this.goTo(it, { via: isSep ? 'separator' : 'menu' });
    }

    emit(name, detail) {
      this.el.dispatchEvent(new CustomEvent(`wayfin:${name}`, { bubbles: true, detail }));
    }

    stickWrapper() {
      const { stickySelector: sel, stickyTop } = this.cfg;
      if (!sel || !this.el.parentElement) return;
      let w = null;
      try { w = this.el.parentElement.closest(sel); } catch (e) { return; }
      if (!w) return;
      w.style.alignSelf = 'flex-start';
      w.style.position = 'sticky';
      w.style.top = `${stickyTop}px`;
      w.style.zIndex = '20';
    }

    /*=== Memory ===*/
    usesStorage() {
      return this.cfg.resume || (this.cfg.readMarks && this.cfg.remember);
    }

    loadMemory() {
      const empty = { at: null, reads: [], ts: 0 };
      if (!this.usesStorage()) return empty;
      const m = store.get(this.key);
      if (!m || typeof m !== 'object') return empty;
      if (Date.now() - (m.ts || 0) > Math.max(1, this.cfg.memoryDays) * 864e5) return empty;
      return { at: m.at || null, reads: Array.isArray(m.reads) ? m.reads : [], ts: m.ts };
    }

    saveMemory() {
      if (!this.usesStorage()) return;
      clearTimeout(this.saveT);
      this.saveT = setTimeout(() => {
        const reads = this.cfg.remember ? this.track.filter((t) => t.read).map((t) => t.id) : [];
        store.set(this.key, { at: this.cfg.resume ? this.memory.at : null, reads, ts: Date.now() });
      }, 400);
    }

    /*=== Scanning ===*/
    collect() {
      const c = this.cfg;
      const pick = (sel) => {
        if (!sel) return [];
        try { return [...this.root.querySelectorAll(sel)]; } catch (e) { return []; }
      };
      const isHeading = (el) => /^H[1-6]$/.test(el.tagName);
      const heeded = new Set(pick(c.heed));
      let found;
      try { found = [...this.root.querySelectorAll(c.levels)]; } catch (e) { found = pick('h1,h2,h3'); }
      heeded.forEach((el) => { if (!found.includes(el)) found.push(el); });
      found.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

      return found
        .map((h) => {
          if (h.closest('.wayfin') || !h.getClientRects().length) return null;
          const heed = heeded.has(h);
          // Heed beats Ignore for the element itself; headings inside an ignored heed target stay ignored.
          if (!heed && within(h, c.exclude)) return null;
          const heading = isHeading(h);
          let label = '';
          if (heed) {
            label = (h.dataset.wayfinHeed || h.dataset.wayfinLabel || h.getAttribute('aria-label') || h.title || '').trim();
            if (!label && h.id) label = labelFromId(h.id, c.hyphens);
            if (!label && heading) label = trimEnd(textOf(h), c.trim);
            if (!label) return null;
          } else if (!textOf(h)) {
            return null;
          }
          if (!h.id) {
            h.id = uniqueId(slugify(label || textOf(h)));
            h.setAttribute('data-wf-generated', '');
          }
          if (!label) {
            const text = textOf(h);
            const generated = h.hasAttribute('data-wf-generated') || isTextSlug(h.id, text);
            label = h.dataset.wayfinLabel || '';
            if (!label) {
              const useText = c.labelSource === 'text' || (c.labelSource === 'auto' && generated);
              label = trimEnd(useText ? text : (labelFromId(h.id, c.hyphens) || text), c.trim);
            }
          }
          const want = parseInt(String(h.dataset.wayfinLevel || '').replace(/\D/g, ''), 10);
          const rank = want >= 1 && want <= 6 ? want : (heading ? +h.tagName.charAt(1) : 2);
          return {
            h, id: h.id, label, level: `h${rank}`, rank, depth: 0, heed, hook: heading,
            isSep: false, link: null, group: null, read: false, dwell: 0,
          };
        })
        .filter(Boolean);
    }

    group(items) {
      const c = this.cfg;
      const inRoot = (el) => el && el !== this.root && this.root.contains(el);
      const groups = new Map();
      const groupFor = (el, parent) => {
        if (!groups.has(el)) {
          groups.set(el, {
            el, parent, depth: parent ? parent.depth + 1 : 0, label: '', items: [], all: [],
            li: null, ol: null, sep: null, first: null, firstIdx: -1,
          });
        }
        return groups.get(el);
      };
      const bySection = new Map();
      items.forEach((it) => {
        // Every data-wayfin-separator around the item, outermost first. They nest up to
        // MAX_GROUP_DEPTH levels; anything deeper joins the deepest level. An explicit
        // separator wins over sections inside it, so module output (e.g. Unfolder's own
        // <section>) can be labelled from the page around it.
        const marks = [];
        for (let el = it.h.closest('[data-wayfin-separator]'); inRoot(el); el = el.parentElement.closest('[data-wayfin-separator]')) {
          marks.unshift(el);
          if (!el.parentElement) break;
        }
        if (marks.length) {
          let g = null;
          marks.slice(0, MAX_GROUP_DEPTH).forEach((el) => { g = groupFor(el, g); });
          g.items.push(it);
          it.group = g;
          return;
        }
        const s = it.h.closest('section');
        if (!inRoot(s)) return;
        if (!bySection.has(s)) bySection.set(s, []);
        bySection.get(s).push(it);
      });
      // A plain <section> only groups when it holds enough items.
      bySection.forEach((list, s) => {
        if (list.length < c.sepMin) return;
        const g = groupFor(s, null);
        g.items = list;
        list.forEach((it) => { it.group = g; });
      });
      groups.forEach((g) => {
        const s = g.el;
        if (s.dataset.wayfinSeparator) g.label = s.dataset.wayfinSeparator.trim();
        else if (s.id) g.label = trimEnd(labelFromId(s.id, c.hyphens), c.trim);
        if (!g.label && g.items.length) {
          // No label: the group's own top heading becomes its separator.
          const top = Math.min(...g.items.map((it) => it.rank));
          const lead = g.items.find((it) => it.rank === top);
          lead.isSep = true;
          g.label = lead.label;
        }
      });
      // Every item also belongs to the groups around its own.
      items.forEach((it) => {
        for (let g = it.group; g; g = g.parent) g.all.push(it);
      });
    }

    // The item's groups, outermost first.
    static chain(it) {
      const out = [];
      for (let g = it.group; g; g = g.parent) out.unshift(g);
      return out;
    }

    /*=== Building ===*/
    kind() {
      const c = this.cfg;
      if (this.secret) return 'wrasse';
      if (c.species === 'custom' && c.speciesImage) return 'custom';
      return SPECIES[c.species] ? c.species : 'fish';
    }

    makeSwimmer(kind, cls) {
      const water = WATER.includes(kind);
      const el = make('span', `${cls} wf-swimmer wf-fish--${kind} wf-fish--${water ? 'water' : 'land'}`);
      const body = make('span', 'wf-fish-body');
      if (kind === 'custom' || (kind === 'wrasse' && WRASSE_IMG)) {
        const src = kind === 'custom' ? this.cfg.speciesImage : WRASSE_IMG;
        if (kind === 'wrasse') el.classList.add('wf-fish--art');
        body.append(make('img', 'wf-fish-img', { src, alt: '', decoding: 'async' }));
      } else {
        body.innerHTML = SPECIES[kind].replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
      }
      el.append(body);
      return el;
    }

    // School of fish: every section read adds a small follower (up to 8)
    // that trails the swimmer, each a little further back and a little slower.
    addFollower() {
      if (!this.fish || !this.cfg.school) return;
      const n = this.rail.querySelectorAll('.wf-follower').length;
      if (n >= 8) return;
      const f = this.makeSwimmer(this.kind(), 'wf-follower');
      f.style.setProperty('--n', n);
      f.style.setProperty('--fx', `${(n % 2 ? 1 : -1) * (6 + (n >> 1) * 2)}px`);
      f.style.setProperty('--trail', `${16 + n * 9}px`);
      this.rail.append(f);
    }

    // Easter egg (deliberately undocumented): typing "fishie" or "claude"
    // anywhere on the page swaps in a cleaner wrasse; typing it again sends it home.
    toggleSecret() {
      if (!this.fish) return null;
      this.secret = !this.secret;
      const kind = this.kind();
      this.water = WATER.includes(kind);
      const swap = (old, cls) => {
        const el = this.makeSwimmer(kind, cls);
        el.style.cssText = old.style.cssText;
        old.replaceWith(el);
        return el;
      };
      this.fish = swap(this.fish, 'wf-fish');
      this.rail.querySelectorAll('.wf-follower').forEach((f) => swap(f, 'wf-follower'));
      this.celebrate();
      return this.secret;
    }

    build() {
      const c = this.cfg;
      this.el.textContent = '';
      this.track = [];
      this.active = -2;
      this.root = findRoot(c.scope);

      const items = this.collect();
      if (items.length < c.minItems) {
        this.el.hidden = true;
        return;
      }
      this.el.hidden = false;
      this.group(items);
      // Indent relative to the levels actually on the page, so h2 is top level when there's no h1.
      const ranks = [...new Set(items.map((it) => it.rank))].sort();
      // Items in a nested group are indented at least as far as that group's label.
      items.forEach((it) => { it.depth = Math.min(2, Math.max(ranks.indexOf(it.rank), it.group ? it.group.depth : 0)); });

      const nav = make('nav', 'wayfin__nav', { 'aria-label': c.i18n.nav });
      const panelId = `${this.uid}-panel`;
      this.toggle = make('button', 'wf-toggle', { type: 'button', 'aria-expanded': 'false', 'aria-controls': panelId });
      this.toggle.hidden = true;
      this.toggle.innerHTML = `<span class="wf-toggle__label"></span><span class="wf-toggle__current"></span>${CHEVRON}`;
      this.toggle.firstChild.textContent = c.i18n.nav;
      this.toggleCurrent = this.toggle.children[1];

      this.panel = make('div', 'wf-panel', { id: panelId });
      this.inner = make('div', 'wf-inner');
      this.trackEl = make('div', 'wf-track');
      this.rail = make('span', 'wf-rail', { 'aria-hidden': 'true' });
      this.fill = c.progress ? make('span', 'wf-fill') : null;
      this.water = WATER.includes(this.kind());
      this.fish = c.fish ? this.makeSwimmer(this.kind(), 'wf-fish') : null;
      if (this.fill) this.rail.append(this.fill);
      if (this.fish) this.rail.append(this.fish);

      this.list = make('ol', 'wf-list');
      let n = 0;
      const stagger = (el) => el.style.setProperty('--i', Math.min(n++, 14));

      // Groups open and close in page order, so a nested group sits at its own place
      // inside its parent instead of after it.
      const open = [];
      this.groups = [];
      items.forEach((it) => {
        const chain = Wayfin.chain(it);
        let keep = 0;
        while (keep < open.length && keep < chain.length && open[keep] === chain[keep]) keep += 1;
        open.length = keep;
        chain.slice(keep).forEach((g) => {
          if (g.li) return; // already drawn (can't happen with real nesting, but be safe)
          const host = open.length ? open[open.length - 1].ol : this.list;
          g.li = make('li', `wf-group wf-g${g.depth}`);
          g.first = it;
          g.sep = make('a', 'wf-sep wf-st', { id: `${this.uid}-g${n}`, href: `#${it.id}` });
          g.sep.append(make('span', 'wf-text'));
          g.sep.firstChild.textContent = g.label;
          stagger(g.sep);
          g.ol = make('ol', 'wf-sublist', { 'aria-labelledby': g.sep.id });
          const fold = make('div', 'wf-fold');
          fold.append(g.ol);
          g.li.append(g.sep, fold);
          host.append(g.li);
          this.groups.push(g);
          open.push(g);
        });
        const parent = open.length ? open[open.length - 1].ol : this.list;
        if (it.isSep) {
          this.track.push(it);
          return;
        }
        const li = make('li', `wf-item wf-item--${it.level} wf-d${it.depth}${it.heed ? ' wf-item--heed' : ''} wf-st`);
        stagger(li);
        const a = make('a', 'wf-link', { href: `#${it.id}` });
        const span = make('span', 'wf-text');
        span.textContent = it.label;
        a.append(span);
        li.append(a);
        parent.append(li);
        it.link = a;
        this.track.push(it);
      });
      this.groups.forEach((g) => { g.firstIdx = this.track.indexOf(g.first); });

      this.trackEl.append(this.rail, this.list);
      this.minBtn = null;
      if (c.minimize) {
        const head = make('div', 'wf-head');
        const label = make('span', 'wf-head__label', { 'aria-hidden': 'true' });
        label.textContent = c.i18n.nav;
        this.minBtn = make('button', 'wf-min', { type: 'button', 'aria-label': c.i18n.minimize, title: c.i18n.minimize, 'aria-expanded': 'true', 'aria-controls': panelId });
        this.minBtn.innerHTML = MINUS;
        this.minBtn.addEventListener('click', () => this.minimize(true, true));
        head.append(label, this.minBtn);
        this.inner.append(head);
      }
      this.inner.append(this.trackEl);
      this.panel.append(this.inner);
      this.el.classList.toggle('wayfin--fold', !!c.fold);
      this.curGroup = undefined;

      if (c.timeLeft || c.readMarks) {
        this.countWords();
        if (!this.onToggle) this.onToggle = () => { this.countWords(); this.update(false); };
        this.root.addEventListener('toggle', this.onToggle, true);
      }

      this.timeEl = null;
      if (c.timeLeft) {
        this.timeEl = make('p', 'wf-time');
        this.inner.append(this.timeEl);
      }

      if (c.keys && c.keyHint) {
        const hint = make('p', 'wf-hint');
        c.i18n.hint.split('%s').forEach((part, i) => {
          if (i) {
            const k = make('kbd');
            k.textContent = i === 1 ? '[' : ']';
            hint.append(k);
          }
          hint.append(part);
        });
        this.inner.append(hint);
      }

      const actions = make('div', 'wf-actions');
      if (c.backTop) {
        const up = make('button', 'wf-surface', { type: 'button' });
        up.innerHTML = BUBBLES;
        up.append(c.i18n.surface);
        up.addEventListener('click', () => this.surface());
        actions.append(up);
      }
      this.quitBtn = null;
      if (c.quitSchool && c.readMarks) {
        this.quitBtn = make('button', 'wf-quit', { type: 'button', 'aria-label': c.i18n.quitLabel, title: c.i18n.quitLabel });
        this.quitBtn.textContent = c.i18n.quit;
        this.quitBtn.hidden = true;
        this.quitBtn.addEventListener('click', () => {
          this.forget();
          toast(c.i18n.quitDone);
          const first = this.list.querySelector('.wf-link, .wf-sep');
          if (first) first.focus();
        });
        actions.append(this.quitBtn);
      }
      if (actions.children.length) this.inner.append(actions);

      this.welcomeEl = make('div', 'wf-welcome');
      this.welcomeEl.hidden = true;

      // Minimized: a round tab with the swimmer waiting inside; remembered site-wide.
      this.restoreBtn = null;
      if (c.minimize) {
        this.restoreBtn = make('button', 'wf-restore', { type: 'button', 'aria-label': c.i18n.restore, title: c.i18n.restore, 'aria-expanded': 'false', 'aria-controls': panelId });
        const k = this.kind();
        this.restoreBtn.innerHTML = (SPECIES[k] && k !== 'wrasse' ? SPECIES[k] : SPECIES.fish).replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
        this.restoreBtn.classList.add(`wf-fish--${SPECIES[k] && k !== 'wrasse' ? k : 'fish'}`, 'wf-swimmer');
        this.restoreBtn.hidden = true;
        this.restoreBtn.addEventListener('click', () => this.minimize(false, true));
      }

      nav.append(this.toggle, this.welcomeEl, this.panel);
      if (this.restoreBtn) nav.append(this.restoreBtn);
      this.el.append(nav);

      this.toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setOpen(!this.open);
      });

      this.panel.addEventListener('pointerdown', (e) => { this.pointer = e.pointerType || 'mouse'; });

      this.track.forEach((it) => it.h.classList.add('wf-target'));
      if (c.copyLink) {
        ensureToast();
        this.track.filter((it) => it.hook).forEach((it) => this.addCopy(it));
      }

      if (c.readMarks) {
        const saved = new Set(this.memory.reads);
        this.track.forEach((it, i) => { if (saved.has(it.id)) this.markRead(i, true); });
      }

      if (this.ro) this.ro.disconnect();
      if ('ResizeObserver' in window) {
        let t = 0;
        this.ro = new ResizeObserver(() => {
          clearTimeout(t);
          t = setTimeout(() => this.relayout(), 100);
        });
        this.ro.observe(this.root);
      }
    }

    addCopy(it) {
      const h = it.h;
      if (h.querySelector(':scope > .wf-copy')) return;
      const label = this.cfg.i18n.copy.replace('%s', it.label);
      const b = make('button', 'wf-copy', { type: 'button', 'aria-label': label, title: label });
      b.innerHTML = HOOK;
      b.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
          await copyText(`${window.location.href.split('#')[0]}#${h.id}`);
          toast(this.cfg.i18n.toast);
          b.classList.remove('is-hooked');
          void b.offsetWidth;
          b.classList.add('is-hooked');
          this.emit('copy', { id: it.id, label: it.label });
        } catch (err) {
          toast(this.cfg.i18n.toastFail);
        }
      });
      h.classList.add('wf-has-copy');
      // Keep the heading's accessible name clean: without this, screen
      // readers announce "Water level Copy link to Water level".
      if (!h.hasAttribute('aria-label') && !h.hasAttribute('aria-labelledby')) {
        h.setAttribute('aria-label', textOf(h));
      }
      h.append(b);
    }

    /*=== Words, time, reading ===*/
    countWords() {
      const c = this.cfg;
      const hs = this.track.map((t) => t.h);
      const segs = new Array(hs.length).fill(0);
      let intro = 0;
      let k = -1;
      const walker = document.createTreeWalker(this.root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const p = node.parentElement;
          if (!p || p.closest('script,style,noscript,template,.wayfin,.wf-copy') || within(p, c.exclude)) return NodeFilter.FILTER_REJECT;
          if (p.closest('details:not([open])') && !p.closest('summary')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        while (k + 1 < hs.length && (hs[k + 1].compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)) k++;
        const w = countWords(node.nodeValue);
        if (k < 0) intro += w;
        else segs[k] += w;
      }
      this.segWords = segs;
      this.after = segs.map((_, i) => segs.slice(i + 1).reduce((a, b) => a + b, 0));
      this.totalWords = intro + segs.reduce((a, b) => a + b, 0);
      this.timeText = '';
    }

    showTime(idx, p, atBottom) {
      if (!this.timeEl || !this.segWords) return;
      const t = this.cfg.i18n;
      const words = idx < 0 ? this.totalWords : (1 - p) * this.segWords[idx] + this.after[idx];
      const mins = words / Math.max(60, this.cfg.wpm || 230);
      let text = t.timeLeft.replace('%s', Math.max(1, Math.round(mins)));
      if (atBottom || words < 15) text = t.timeDone;
      else if (mins < 1) text = t.timeLess;
      if (text !== this.timeText) {
        this.timeText = text;
        this.timeEl.textContent = text;
      }
    }

    // A section counts as read once the visitor has scrolled past it and spent
    // roughly a third of its reading time there (2-20 s), so menu jumps don't count.
    needed(i) {
      const words = this.segWords ? this.segWords[i] : 0;
      return clamp((words / Math.max(60, this.cfg.wpm || 230)) * 60 * 0.3, 2, 20);
    }

    tickDwell() {
      if (document.visibilityState !== 'visible' || this.el.hidden) return;
      const cur = this.track[this.active];
      if (cur) cur.dwell += 1;
      const last = this.track.length - 1;
      this.track.forEach((it, i) => {
        if (it.read) return;
        const passed = i < this.active || (i === last && this.atBottom && this.active === last);
        if (passed && it.dwell >= this.needed(i)) this.markRead(i);
      });
    }

    markRead(i, restored) {
      const it = this.track[i];
      if (!it || it.read) return;
      it.read = true;
      const el = it.link || (it.group && it.group.sep);
      if (el) {
        el.classList.add('is-read');
        el.insertAdjacentHTML('beforeend', CHECK);
        const sr = make('span', 'wf-sr');
        sr.textContent = ` ${this.cfg.i18n.read}`;
        el.append(sr);
      }
      this.addFollower();
      this.syncQuit();
      if (!restored) {
        this.emit('read', { id: it.id, label: it.label, index: i, seconds: it.dwell });
        this.saveMemory();
      }
    }

    /*=== Welcome back ===*/
    welcome() {
      const c = this.cfg;
      if (!c.resume || !this.memory.at || window.location.hash || this.el.hidden) return;
      const idx = this.track.findIndex((t) => t.id === this.memory.at);
      if (idx < 1 || this.active >= idx) return;
      const it = this.track[idx];
      const w = this.welcomeEl;
      const msg = make('p', 'wf-welcome__text', { role: 'status' });
      const [before, after = ''] = c.i18n.welcome.split('%s');
      const strong = make('strong');
      strong.textContent = it.label;
      msg.append(before, strong, after);
      const go = make('button', 'wf-welcome__go', { type: 'button' });
      go.textContent = c.i18n.resume;
      const x = make('button', 'wf-welcome__x', { type: 'button', 'aria-label': c.i18n.dismiss, title: c.i18n.dismiss });
      x.innerHTML = CLOSE;
      w.append(msg, go, x);
      w.hidden = false;
      this.welcomeIdx = idx;
      go.addEventListener('click', () => {
        this.closeWelcome();
        this.goTo(it, { via: 'resume' });
        this.emit('resume', { id: it.id, label: it.label, index: idx });
      });
      x.addEventListener('click', () => this.closeWelcome());
      this.relayout();
    }

    closeWelcome() {
      if (!this.welcomeEl || this.welcomeEl.hidden) return;
      this.welcomeEl.hidden = true;
      this.welcomeEl.textContent = '';
      this.welcomeIdx = -1;
      this.relayout();
    }

    /*=== Layout ===*/
    animateMeasure(done) {
      const end = performance.now() + 380;
      cancelAnimationFrame(this.foldRaf);
      const loop = () => {
        this.measure();
        this.update(false);
        if (performance.now() < end) this.foldRaf = requestAnimationFrame(loop);
        else if (done) done();
      };
      this.foldRaf = requestAnimationFrame(loop);
    }

    offset() {
      const bar = this.compact && this.cfg.mobile === 'topbar' && this.toggle ? this.toggle.offsetHeight : 0;
      return this.cfg.offset + bar;
    }

    applyOffset() {
      const off = `${this.offset()}px`;
      this.track.forEach((it) => { it.h.style.scrollMarginTop = off; });
    }

    syncQuit() {
      if (this.quitBtn) this.quitBtn.hidden = !this.track.some((t) => t.read);
    }

    // Wipes this page's memory and resets everything it drew: read marks,
    // followers, saved place and the welcome card. No reload needed.
    forget() {
      clearTimeout(this.saveT);
      try { window.localStorage.removeItem(this.key); } catch (e) { /* ignore */ }
      this.memory = { at: null, reads: [], ts: 0 };
      this.track.forEach((it) => {
        it.dwell = 0;
        if (!it.read) return;
        it.read = false;
        const el = it.link || (it.group && it.group.sep);
        if (el) {
          el.classList.remove('is-read');
          el.querySelectorAll('.wf-check, .wf-sr').forEach((n) => n.remove());
        }
      });
      if (this.rail) this.rail.querySelectorAll('.wf-follower').forEach((f) => f.remove());
      this.closeWelcome();
      this.syncQuit();
      this.emit('forget', {});
    }

    minimize(on, moveFocus) {
      if (!this.cfg.minimize || !this.restoreBtn) return;
      this.el.classList.toggle('is-min', on);
      this.restoreBtn.hidden = !on;
      this.minBtn.setAttribute('aria-expanded', 'true');
      this.restoreBtn.setAttribute('aria-expanded', 'false');
      try { window.localStorage.setItem('wayfin:min', on ? '1' : '0'); } catch (e) { /* ignore */ }
      if (!on) this.relayout();
      if (moveFocus) (on ? this.restoreBtn : this.minBtn).focus();
      this.emit('minimize', { minimized: on });
    }

    measure() {
      if (!this.trackEl || this.panel.hidden || !this.trackEl.offsetHeight) {
        this.ys = null;
        return;
      }
      const top = this.trackEl.getBoundingClientRect().top;
      this.ys = this.track.map((it) => {
        const r = this.anchor(it).getBoundingClientRect();
        return r.top - top + r.height / 2;
      });
      this.railH = this.trackEl.offsetHeight;
    }

    // Where an item shows in the menu: its own link, or, while its group is folded away,
    // the label of the outermost folded group around it. Measuring a folded link would
    // place the swimmer and progress below the visible menu.
    anchor(it) {
      if (this.cfg.fold) {
        const folded = Wayfin.chain(it).find((g) => !g.li.classList.contains('is-current'));
        if (folded) return folded.sep;
      }
      return it.link || it.group.sep;
    }

    relayout() {
      if (this.el.hidden) return;
      this.applyOffset();
      this.measure();
      this.update(true);
    }

    // Moves Wayfin to the top of <body> while it's fixed, and back to its own
    // spot (marked with a comment) when it returns to the sticky column.
    placeEarly(on) {
      if (on && !this.home && this.el.parentNode) {
        this.home = document.createComment('wayfin');
        this.el.parentNode.insertBefore(this.home, this.el);
        document.body.insertBefore(this.el, earlySpot());
      } else if (!on && this.home) {
        this.home.parentNode.insertBefore(this.el, this.home);
        this.home.remove();
        this.home = null;
      }
    }

    setCompact(on) {
      this.compact = on;
      this.placeEarly(this.cfg.mode === 'fixed' || (on && this.cfg.mobile === 'topbar'));
      this.el.classList.toggle('is-compact', on);
      this.el.classList.remove('is-peek');
      if (!this.toggle) return;
      const bar = on && this.cfg.mobile === 'topbar';
      this.toggle.hidden = !bar;
      this.open = false;
      this.toggle.setAttribute('aria-expanded', 'false');
      this.panel.hidden = bar;
      this.relayout();
    }

    setOpen(open) {
      if (!this.compact) return;
      this.open = open;
      this.toggle.setAttribute('aria-expanded', String(open));
      this.panel.hidden = !open;
      if (open) {
        this.measure();
        this.update(true);
        const cur = this.track[this.active];
        if (cur) this.reveal(cur.link || cur.group.sep);
      }
    }

    reveal(el) {
      const p = this.panel;
      if (!el || p.scrollHeight <= p.clientHeight) return;
      const pr = p.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      if (er.top < pr.top || er.bottom > pr.bottom) {
        p.scrollTop += er.top - pr.top - pr.height / 2 + er.height / 2;
      }
    }

    /*=== Scroll tracking ===*/
    update(force) {
      if (this.el.hidden || !this.track.length) return;
      const line = this.offset() + 4;
      const vh = window.innerHeight;
      const tops = this.track.map((it) => it.h.getBoundingClientRect().top);
      const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 2;
      this.atBottom = atBottom;
      // The swimmer faces the way the page is scrolling (not the way it moves on
      // the rail, which can shift when groups fold and the rail is re-measured).
      const sy = window.scrollY;
      if (this.rail && this.lastSY !== undefined && sy !== this.lastSY) this.rail.classList.toggle('is-up', sy < this.lastSY);
      this.lastSY = sy;

      let idx = -1;
      for (let i = 0; i < tops.length; i++) {
        if (tops[i] - line <= 0) idx = i;
        else break;
      }
      const last = tops.length - 1;
      const pin = this.pin;
      const pinVisible = pin >= 0 && pin < tops.length && tops[pin] > -1 && tops[pin] < vh;
      if (!pinVisible && Date.now() - this.pendingAt > 1500) this.pin = -1;
      if (atBottom) {
        // Short final sections can never reach the offset line, so a heading
        // the visitor just jumped to wins; otherwise the last one does.
        if (pinVisible && pin >= idx) idx = pin;
        else if (tops[last] < vh) idx = last;
      }

      if (idx !== this.active || force) this.setActive(idx);

      let p = 0;
      if (idx >= 0) {
        const next = idx < last ? tops[idx + 1] : this.root.getBoundingClientRect().bottom;
        p = atBottom && idx === last ? 1 : (next > tops[idx] ? clamp((line - tops[idx]) / (next - tops[idx])) : 1);
        const cur = this.track[idx];
        if (cur.link) cur.link.style.setProperty('--wf-p', p.toFixed(3));
      }
      this.showTime(idx, p, atBottom);

      if (atBottom && idx === last && !this.finished) {
        this.finished = true;
        this.memory.at = null;
        this.saveMemory();
        this.celebrate();
        this.emit('finish', { seconds: Math.round((Date.now() - loadedAt) / 1000) });
      } else if (!atBottom && idx < last) {
        this.finished = false;
      }

      if (!this.ys) return;
      let level = 0;
      if (idx >= 0) {
        const y0 = this.ys[idx];
        const y1 = idx < last ? this.ys[idx + 1] : this.railH;
        level = y0 + p * (y1 - y0);
      }
      if (this.fill) this.trackEl.style.setProperty('--wf-level', (this.railH ? level / this.railH : 0).toFixed(4));
      if (this.fish && idx >= 0) this.moveFish(this.cfg.progress ? level : this.ys[idx]);
    }

    /*=== The swimmer ===*/
    moveFish(y) {
      if (Math.abs(y - this.fishY) < 0.5) return;
      this.fishY = y;
      this.rail.style.setProperty('--wf-fish-y', `${y.toFixed(1)}px`);
      this.rail.classList.add('is-swimming');
      clearTimeout(this.swimT);
      this.swimT = setTimeout(() => this.rail.classList.remove('is-swimming'), 350);
      const now = performance.now();
      if (this.cfg.bubbles && !motion.matches && now - this.lastBubble > 110) {
        this.lastBubble = now;
        this.spawnBubble(y);
      }
    }

    spawnBubble(y, burst) {
      if (this.rail.querySelectorAll('.wf-bubble').length > 18) return;
      const b = make('span', `wf-bubble${this.water ? '' : ' wf-bubble--dust'}${burst ? ' wf-bubble--burst' : ''}`);
      b.style.top = `${y.toFixed(1)}px`;
      b.style.setProperty('--x', `${rand(-7, 7).toFixed(1)}px`);
      b.style.setProperty('--s', `${rand(3, 6.5).toFixed(1)}px`);
      if (burst) b.style.setProperty('--a', `${burst}deg`);
      const done = () => b.remove();
      b.addEventListener('animationend', done);
      setTimeout(done, 1600);
      this.rail.append(b);
    }

    celebrate() {
      if (!this.cfg.flourish || !this.fish || motion.matches) return;
      const f = this.fish;
      f.classList.remove('is-flourish');
      void f.offsetWidth;
      f.classList.add('is-flourish');
      setTimeout(() => f.classList.remove('is-flourish'), 1700);
      if (this.cfg.bubbles) {
        for (let i = 0; i < 10; i++) this.spawnBubble(this.fishY, i * 36 + 1);
      }
    }

    /*=== Sonar ping ===*/
    pingWhenSettled(h) {
      if (!this.cfg.ping) return;
      cancelAnimationFrame(this.pingRaf);
      let last = NaN;
      let still = 0;
      const t0 = performance.now();
      const tick = () => {
        const y = window.scrollY;
        still = y === last ? still + 1 : 0;
        last = y;
        if (still >= 6 || performance.now() - t0 > 2500) {
          this.drawPing(h);
          return;
        }
        this.pingRaf = requestAnimationFrame(tick);
      };
      this.pingRaf = requestAnimationFrame(tick);
    }

    drawPing(h) {
      if (this.cfg.pingSound) sonar(audioCtx, clamp(this.cfg.pingVolume / 100) * 0.5);
      const r = h.getBoundingClientRect();
      if (!r.width && !r.height) return;
      const d = make('div', 'wf-ping', { 'aria-hidden': 'true' });
      d.style.left = `${(r.left + window.scrollX).toFixed(1)}px`;
      d.style.top = `${(r.top + window.scrollY + Math.min(r.height, 56) / 2).toFixed(1)}px`;
      d.style.setProperty('--wf-ping', getComputedStyle(this.el).getPropertyValue('--wf-accent').trim() || '#f77605');
      d.innerHTML = '<span></span><span></span><span></span>';
      document.body.append(d);
      setTimeout(() => d.remove(), 2000);
    }

    /*=== Navigation ===*/
    setActive(idx) {
      // Only a real move saves the reader's place; a forced re-layout
      // (resize, restore, fold) re-runs this without moving.
      const moved = idx !== this.active;
      this.active = idx;
      const cur = this.track[idx] || null;
      this.track.forEach((it, i) => {
        const passed = i < idx;
        if (!it.link) return;
        const on = i === idx;
        it.link.classList.toggle('is-active', on);
        it.link.classList.toggle('is-passed', passed);
        if (on) it.link.setAttribute('aria-current', 'location');
        else {
          it.link.removeAttribute('aria-current');
          it.link.style.removeProperty('--wf-p');
        }
      });
      const current = cur ? Wayfin.chain(cur) : [];
      (this.groups || []).forEach((grp) => {
        grp.sep.classList.toggle('is-passed', grp.firstIdx > -1 && grp.firstIdx <= idx);
        grp.li.classList.toggle('is-current', current.includes(grp));
      });
      const g = cur ? cur.group : null;
      const show = () => { if (cur && !this.compact) this.reveal(cur.link || cur.group.sep); };
      if (this.cfg.fold && g !== this.curGroup) {
        // Scroll the panel once the fold has finished, not halfway through it.
        this.curGroup = g;
        this.animateMeasure(show);
      } else {
        show();
      }
      this.el.classList.toggle('has-active', !!cur);
      this.toggleCurrent.textContent = cur ? cur.label : '';

      if (this.cfg.resume && moved && idx >= 0 && !this.finished) {
        this.memory.at = cur.id;
        this.saveMemory();
      }
      if (this.welcomeIdx > 0 && idx >= this.welcomeIdx) this.closeWelcome();

      this.emit('change', cur ? { id: cur.id, label: cur.label, index: idx } : { id: null, label: '', index: -1 });
    }

    goTo(it, opts = {}) {
      if (this.compact) this.setOpen(false);
      this.el.classList.remove('is-peek');
      const h = it.h;
      h.scrollIntoView({ behavior: opts.instant ? 'instant' : behavior(this.cfg), block: 'start' });
      if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
      if (this.cfg.updateHash) window.history.replaceState(null, '', `#${h.id}`);
      this.pending = this.track.indexOf(it);
      this.pin = this.pending;
      this.pendingAt = Date.now();
      if (this.cfg.ping && this.cfg.pingSound) wakeAudio();
      this.pingWhenSettled(h);
      this.emit('jump', { id: it.id, label: it.label, index: this.pending, via: opts.via || 'menu' });
    }

    step(dir) {
      const base = Date.now() - this.pendingAt < 900 ? this.pending : this.active;
      let target = base + dir;
      if (dir < 0 && base === this.active) {
        const cur = this.track[base];
        if (cur && cur.h.getBoundingClientRect().top < this.offset() - 48) target = base;
      }
      if (target < 0) {
        this.surface('key');
        return;
      }
      if (target < this.track.length) this.goTo(this.track[target], { via: 'key' });
    }

    surface(via) {
      if (this.compact) this.setOpen(false);
      window.scrollTo({ top: 0, behavior: behavior(this.cfg) });
      if (this.cfg.updateHash && window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      this.pending = -1;
      this.pin = -1;
      this.pendingAt = Date.now();
      this.emit('jump', { id: null, label: '', index: -1, via: typeof via === 'string' ? via : 'surface' });
    }

    jumpToInitialHash() {
      if (!window.location.hash) return;
      let id = '';
      try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (e) { return; }
      const it = this.track.find((t) => t.id === id);
      if (it) requestAnimationFrame(() => it.h.scrollIntoView({ behavior: 'instant', block: 'start' }));
    }

    refresh() {
      this.build();
      if (this.mq) this.setCompact(this.mq.matches);
      this.relayout();
    }
  }

  /*=== Global listeners ===*/
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      instances.forEach((i) => i.update(false));
      ticking = false;
    });
  }, { passive: true });

  let resizeT = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => instances.forEach((i) => i.relayout()), 120);
  });
  window.addEventListener('load', () => instances.forEach((i) => i.relayout()));

  document.addEventListener('keydown', (e) => {
    if (e.key !== '[' && e.key !== ']') return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || isEditable(e.target)) return;
    const inst = instances.find((i) => i.cfg.keys && !i.el.hidden && i.track.length);
    if (!inst) return;
    e.preventDefault();
    inst.step(e.key === ']' ? 1 : -1);
  });

  let typed = '';
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || isEditable(e.target)) return;
    typed = (typed + e.key.toLowerCase()).slice(-6);
    if (typed !== 'fishie' && typed !== 'claude') return;
    typed = '';
    const swam = instances.map((i) => i.toggleSecret()).filter((r) => r !== null);
    if (swam.length) toast(swam[0] ? instances[0].cfg.i18n.wrasseIn : instances[0].cfg.i18n.wrasseOut);
  });

  const boot = () => {
    document.querySelectorAll('.wayfin[data-wayfin]').forEach((el) => {
      if (el.wayfin) return;
      el.wayfin = new Wayfin(el);
      instances.push(el.wayfin);
    });
  };

  window.Wayfin = {
    boot,
    refresh: () => instances.forEach((i) => i.refresh()),
    forget: () => instances.forEach((i) => i.forget()),
    minimize: (on = true) => instances.forEach((i) => i.minimize(!!on, false)),
    instances,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
