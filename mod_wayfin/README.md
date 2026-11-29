# Wayfin (mod_wayfin)

A sticky "on this page" menu for Joomla, by **Chaotic Fish Design**.

Wayfin reads the page's `h2` and `h3` headings, builds a menu from them, highlights where the visitor is, and sends a small orange fish swimming along the rail to keep them company.

- **Version:** 1.3.2
- **Requires:** Joomla 5.4.x or Joomla 6.x, PHP 8.1+
- **Dependencies:** none. One CSS file, one JS file (minified, about 15 KB gzipped together), no jQuery.
- **Prefix:** `wf-` (wrapper class `wayfin`)
- **License:** GPL-2.0-or-later

---

## Install

1. Zip the `mod_wayfin` folder (or use the supplied zip) and install it from **System → Install → Extensions**.
2. **Content → Site Modules → New → Wayfin**.
3. Pick a module position beside your content (e.g. a right sidebar) and assign it to the pages you want.
4. Check the **Advanced** tab (see *Making sticky actually stick* below).

The `demo/` folder is not installed. It's a live demo with a **Tune the tank** drawer for trying every look setting (presets, swimmer, theme, menu style, side, accent, extras), a live event log, and a *Forget me* button that clears the demo's saved memory.

To host it, upload the package's `demo/` and `media/` folders side by side, for example `/files/demos/wayfin/demo/wayfin-demo.html` and `/files/demos/wayfin/media/`. Settings travel in the address bar (`?species=goat&theme=ink`), so a configured demo can be linked to directly.

---

## How the menu is built

1. **Where it looks.** *Scan Within* is a comma-separated list of selectors, tried in order. The first one that exists is scanned. Default: `.com-content-article__body, main, body`, so article pages scan the article body.
2. **Which headings.** `h1`, `h2` and `h3` by default; also `h1`+`h2`, `h2`+`h3`, or `h2` only. Indenting follows the levels actually found, so on a page with no `h1` the `h2`s sit at the top level. Joomla usually prints the article title outside `.com-content-article__body`; set *Scan Within* to `.com-content-article` to include it. Skipped: anything matching *Ignore* (default `.wayfin-ignore, [data-wayfin-ignore]`), hidden headings, empty headings, and headings inside any Wayfin module.
3. **IDs.** A heading without an `id` gets one, built from its text: lowercase, accents stripped, apostrophes dropped, everything else becomes `_`. Duplicates get `_2`, `_3`. IDs starting with a digit get an `s_` prefix.
4. **Menu text** (*Menu Text* setting):
   - **Auto** (default): headings that **already had an ID** use the ID, with underscores turned into spaces and each word capitalized. `ids_with_underscores` → **Ids With Underscores**. Headings that **got an ID from Wayfin** use their own text as written.
   - **Always from ID**: every heading uses its ID, including generated ones.
   - **Always heading text**: ignores IDs for labels.
   - *Hyphens Become Spaces* (default on) treats `ship-it` like `ship_it`.
   - *Trim End Punctuation* (default: periods, colons, commas) drops trailing punctuation, so `Under the hood.` → **Under the hood**. *All* also drops `?` and `!`; *Off* leaves text alone.
   - `data-wayfin-label="FAQ & Odd Bits"` on a heading overrides everything and is never trimmed. Use it for acronyms, since `faq` would otherwise become **Faq**.
5. **Separators.** A `<section>` containing at least *Separator Threshold* headings (default **3**, i.e. more than 2) gets a separator:
   - If the section has an `id`, the ID becomes the label (same conversion as above).
   - If not, the section's highest-level heading (first `h1`, else first `h2`, …) becomes the separator instead of a link.
   - Only the nearest `<section>` counts. A `<section>` that is the scan root itself is ignored.
   - **`data-wayfin-separator="Label"` works on any element** (a `div`, a `section`, anything) and always makes a separator, whatever the threshold. It takes priority over sections nested inside it, so it can label module output you can't edit. For example, Unfolder renders its own `<section class="unf" id="unf122">`, which would otherwise show up as "UNF122":
     ```html
     <div id="unfolder-demo" class="cf-demo" data-wayfin-separator="Meet Unfolder">
       {loadmoduleid 122}
     </div>
     ```
   - To keep a module's headings out of the menu entirely, use `data-wayfin-ignore` on its wrapper instead.
6. **Heed: extra menu items that aren't headings.** Anything matching *Heed* (default `.wayfin-heed, [data-wayfin-heed]`) joins the menu in page order:
   ```html
   <div id="unfolder-demo" class="cf-demo" data-wayfin-ignore data-wayfin-heed="See it unfold">
     {loadmoduleid 122}
   </div>
   ```
   - **Menu text:** `data-wayfin-heed="…"`, else `data-wayfin-label`, `aria-label`, `title`, then the ID (converted like heading IDs). An element with none of these is skipped. Heed text is never trimmed.
   - **Level:** `data-wayfin-level="1"`, `"2"` or `"3"` gives it that heading's style and indent. Default: `2`, or the tag's own level if the element is a heading.
   - **Heed vs Ignore:** Heed wins for the element itself, but headings *inside* it stay ignored. That's why the example above can carry both attributes.
   - Heed items get no copy-link hook unless they're headings. An ID is generated from the menu text if missing.
   - Heed also works on headings Wayfin wouldn't normally scan, e.g. a single `h4`.
   - Every separator is a link to its group's first heading.
   - **Fold Groups** (default on): only the group you're reading in shows its items; the rest fold up to their separator. Folded items are hidden from keyboard and screen readers until their group opens.

---

## Settings

### Layout

| Setting | Default | Notes |
|---|---|---|
| Placement | Sticky in position | **Sticky** stays in its module position and sticks while scrolling. **Fixed** floats against the window edge, independent of the position. |
| Side | Right | Also puts the rail on the content-facing edge. |
| Stick At (px) | 96 | Where the menu stops. Usually header height + air. Also the top of the mobile bar. |
| Link Offset (px) | 96 | Space left above a heading after jumping, and where a heading counts as "passed" for highlighting. Applied as `scroll-margin-top`, so it also works for plain `#links` and shared URLs. |
| Stick Wrapper | (empty) | See below. |
| Width (fixed mode) | 16rem | Any `rem`, `em`, `px`, `vw`, `ch` or `%` value. |
| Minimize Button | Yes | A small header ("On this page") with a minimize button. Minimized, the menu becomes a round tab with the swimmer inside; click it to bring the menu back. Keyboard `[` `]` keep working while minimized. Remembered **site-wide** in the visitor's browser (`wayfin:min`), since someone who hides it once probably wants it hidden everywhere. Not shown on the mobile bar. |
| Menu Style | Full menu | **Lateral line** shows only a slim rail of dots plus the swimmer until a visitor hovers, tabs into it or taps it; then the full menu slides open over the page. The rail sits on the outer edge in this mode. On touch screens the first tap opens it and the next follows the link. Mobile bar behaviour is unchanged. |
| Theme | Cream card | Cream card, Ink card, or Bare (no background). Bare gets a plain white card when it floats over content (Fixed placement or Lateral line); override with `--wf-bare-bg`. |
| Accent Colour | (empty) | Overrides the orange of rail fill and fish. |

### Motion

| Setting | Default | Notes |
|---|---|---|
| Fade In From | Right | Left, Right, Top, Bottom or none. |
| Duration / Delay | 600 / 150 ms | |
| School In | Yes | Items arrive one after another. |
| Smooth Scrolling | Yes | |

Visitors with **reduced motion** turned on get: no slide (opacity only), instant jumps, no tail wag, no hook wiggle.

### Extras

| Setting | Default | What it does |
|---|---|---|
| Swimming Fish | Yes | Rides the rail at the reader's position, faces the way they scroll, wags faster while moving. |
| Swimmer | Fish | Fish, Clownfish, Pufferfish, Shark, Hawke the goat, Tancho the horse, or a custom image. Sea creatures turn to swim along the rail. Land animals (and custom images) stay upright, face the way you're going and hop. Colour follows *Accent Colour*, except the shark (slate). Custom images: face right, SVG or transparent PNG. |
| Bubble Trail | Yes | Bubbles rise off the swimmer while it moves; land animals kick up dust. |
| School of Fish | Yes | Every section that earns a read marker adds a small follower behind the swimmer (up to 8), each trailing a little further and a little slower. Goats and horses bring kids and foals. Followers come back with remembered read markers. Needs *Read Markers*. |
| Finish Flourish | Yes | At the end of the page the fish does a flip, the puffer puffs up (spikes and all), land animals do a happy hop, with a ring of bubbles. Re-arms once the visitor leaves the last section. |
| Sonar Ping | Yes | After any jump (menu, separator, keys, Welcome back), rings pulse out from the heading once scrolling settles. |
| Ping Sound | Yes | A soft sonar blip with a short echo, played with the rings. Synthesized with Web Audio (no audio file). Browsers only allow sound after a click or keypress, so it never plays by itself. *Ping Volume* 0–100 (default 40). |
| Reading Progress | Yes | The rail fills like a water level between items; the active item gets an underline showing progress through its own section. With this off, the fish snaps from item to item instead of gliding. |
| Copy-Link Hooks | Yes | A hook button appears on heading hover (always faintly visible on touch screens). Copies `page-url#id` and shows a toast. |
| Copied Message | "Hooked! Link copied." | |
| Minutes Left | Yes | Line under the menu: "~3 min left", "Under a minute left", then "You've reached the shallows." at the end (that last message is editable). Counted from the words below the reader's position at *Reading Speed* (230 wpm default). Skips scripts, ignored areas and closed `<details>`, and recounts when a `<details>` opens or closes. |
| Back to Top | Yes | "Surface" button at the end of the menu. |
| Keyboard Shortcuts | Yes | `]` next heading, `[` previous. `[` mid-section goes to the start of the current section first; `[` before the first heading surfaces to the top. Ignored while typing in a form field or with Ctrl/Alt/Cmd held. |
| Show Shortcut Hint | Yes | Hidden automatically on touch screens and the mobile bar. |
| Update Address Bar | Yes | Uses `replaceState`, so jumping around doesn't fill the Back button history. |

### Memory

Everything here lives only in the visitor's own browser (`localStorage`, one entry per page and module, key `wayfin:/path:module-id`). Nothing is sent to the server. If storage is blocked (private mode, strict settings), these features quietly work for the current visit only.

| Setting | Default | Notes |
|---|---|---|
| Welcome Back | Yes | Returning visitors who left partway down get a card: *"Welcome back! You were at Under the hood."* with **Swim back** and a dismiss button. Not shown on the first item, after they finished the page, or when they arrive with a `#link`. It closes by itself if they scroll there anyway. |
| Read Markers | Yes | A check (and a filled rail dot) beside each section the visitor has read: scrolled past it **and** spent about a third of its reading time there, between 2 and 20 seconds. Menu jumps through sections don't count. Screen readers hear "(read)". |
| Remember Read Markers | Yes | Keep markers between visits; off = this visit only. |
| Quit School Button | Yes | Once a section has been read, a *Quit school* link appears beside *Surface*. It wipes that visitor's read markers, school and saved place for the page, live, with a "School's out. Fresh start." toast. |
| Forget After (days) | 30 | Older saved data is ignored. |

### Mobile

| Setting | Default | Notes |
|---|---|---|
| Mobile Below (px) | 992 | 0 turns mobile handling off. |
| Mobile Bar Top (px) | (empty) | Where the mobile bar sits, normally your mobile header's height, so it's flush under it. Empty = same as *Stick At*. |
| On Mobile | Sticky top bar | **Top bar:** fixed bar under the header showing the current section; tap to open the menu. Closes on link tap, outside tap, or Escape. Link offset automatically adds the bar's height. **Hide:** menu disappears; keyboard shortcuts still work. |

---

## Making sticky actually stick

`position: sticky` only sticks within its parent. If the module chrome wraps Wayfin in a box only as tall as the menu, it has nowhere to slide and won't stick. Two fixes, in order of preference:

1. **Advanced → Module Style → `none`** so Wayfin sits directly in the position's column. Sidebar columns in a flex row stretch to full height, so this usually just works.
2. Fill in **Stick Wrapper** with a selector for the wrapper that should stick (e.g. `.t4-module`). Wayfin finds the nearest matching ancestor and makes that sticky instead.

**My guess, not verified against your T4 markup:** option 1 should be enough in a standard T4 sidebar. If it still doesn't stick, the usual cause is an ancestor with `overflow: hidden`, which kills sticky entirely. Switch to **Fixed** placement in that case.

---

## Styling

All colors come from custom properties on `.wayfin`, falling back to the CFD palette if your site's `--cf-*` tokens aren't loaded:

| Token | Falls back to |
|---|---|
| `--wf-accent` | `--cf-orange` / `#f77605` |
| `--wf-accent-text` | `--cf-orange-text` / `#b04a00` (separators, readable on cream) |
| `--wf-bg` | `--cf-cream` / `#f8f0ea` |
| `--wf-fg` | `--cf-ink` / `#1f1f1c` |
| `--wf-hover` | `--cf-purple` / `#721a82` |
| `--wf-line`, `--wf-muted`, `--wf-tint` | ink at 15%, 72%, orange at 12% |
| `--wf-gutter` | `1rem` (fixed mode edge distance) |

Fonts: `--font-ui` (Atkinson Hyperlegible) for items, `--font-mono` (Space Mono) for separators and keys, `--font-brush` (Caveat) for the toast. Wayfin doesn't load fonts itself.

Override per module with the **Module Class** suffix plus your own rule, e.g. `.my-wayfin{--wf-accent:#721a82;}`.

Main classes: `.wf-panel`, `.wf-fold` (wraps each group's list), `.wf-time`, `.wf-rail` (+ `.is-up` while scrolling up), `.wf-fill`, `.wf-fish` and `.wf-follower` (both `.wf-swimmer`), `.wf-list`, `.wf-group`, `.wf-sep`, `.wf-item--h1`/`--h2`/`--h3` (by tag), `.wf-d0`/`.wf-d1`/`.wf-d2` (by indent depth), `.wf-link` (+ `.is-active`, `.is-passed`), `.wf-hint`, `.wf-surface`, `.wf-toggle`, `.wf-copy`, `.wf-toast`. State on the wrapper: `.is-in` (animated in), `.has-active`, `.is-compact`, `.wayfin--fold`. The group being read gets `.wf-group.is-current`.

---

## For developers

- **Events** (all bubble from the wrapper, so `document.addEventListener` catches them). Wayfin does no tracking itself; these are hooks for Matomo, GA or your own code:

  | Event | When | `event.detail` |
  |---|---|---|
  | `wayfin:change` | Active heading changes | `{ id, label, index }` (`index` is `-1` above the first heading) |
  | `wayfin:jump` | Any Wayfin-driven jump | `{ id, label, index, via }`, where `via` is `menu`, `separator`, `key`, `resume` or `surface` (`id` is `null` for surface) |
  | `wayfin:read` | A section earns its read marker | `{ id, label, index, seconds }` |
  | `wayfin:finish` | Visitor reaches the end of the page | `{ seconds }` since page load |
  | `wayfin:copy` | A copy-link hook is used | `{ id, label }` |
  | `wayfin:resume` | Visitor clicks *Swim back* | `{ id, label, index }` |
  | `wayfin:forget` | Memory wiped (*Quit school* or `Wayfin.forget()`) | `{}` |
  | `wayfin:minimize` | Menu minimized or restored | `{ minimized }` |

  Matomo example:
  ```js
  document.addEventListener('wayfin:read', (e) => {
    window._paq && _paq.push(['trackEvent', 'Wayfin', 'read', e.detail.label, e.detail.seconds]);
  });
  ```
- **Content that changes after load** (tabs, AJAX): call `window.Wayfin.refresh()` to rebuild every menu. `window.Wayfin.boot()` picks up Wayfin wrappers added later. `window.Wayfin.forget()` wipes every menu's memory on the page (what *Quit school* does), and `window.Wayfin.minimize(true|false)` minimizes or restores them.
- Heading layout changes (lazy images etc.) are handled automatically with a `ResizeObserver` on the scan root.
- Multiple Wayfin modules on one page are supported. Keyboard shortcuts go to the first one with shortcuts enabled. Copy hooks aren't duplicated.
- *Scan Within* is split on commas, so a selector that itself contains commas (like `:is(a, b)`) won't work there.

### Files

```
mod_wayfin/
├── mod_wayfin.xml
├── services/provider.php
├── src/Dispatcher/Dispatcher.php     settings → JSON config + classes
├── tmpl/default.php                   empty wrapper; JS builds the menu
├── language/en-GB/mod_wayfin.ini, mod_wayfin.sys.ini
├── media/                             → /media/mod_wayfin/
│   ├── joomla.asset.json              points at the .min files
│   ├── css/wayfin.css, wayfin.min.css readable source + shipped build
│   ├── js/wayfin.js, wayfin.min.js    readable source + shipped build
│   └── images/                        artwork loaded on demand
├── demo/wayfin-demo.html              live demo with settings drawer (not installed)
├── build.sh                           rebuilds the .min files (not installed)
└── README.md
```

---

## Building

Edit the readable `media/js/wayfin.js` and `media/css/wayfin.css`, then rebuild the minified files Joomla loads:

```sh
sh build.sh
```

Needs Node (it runs terser and csso through `npx`). Bump the version in `mod_wayfin.xml`, `media/joomla.asset.json` and the two source headers together.

## Changelog

### 1.3.2
- Keyboard order: when fixed to the window edge, or showing as the phone bar, Wayfin now sits at the start of `<body>`, right after any skip link and A11ytoolbar's A+ button, so keyboard users reach it where it appears on screen instead of after the whole page. Sticky placement is unchanged.

### 1.3.1
- **Quit school** button for visitors: wipes read markers, school and saved place for the page.
- **Minimize** button and round restore tab, remembered across the site.
- Bare theme gets a white card when it floats over content (fixed or lateral).
- `Wayfin.forget()` and `Wayfin.minimize()` in the JavaScript API, with `wayfin:forget` and `wayfin:minimize` events.
- Fix: memory could be saved again right after being cleared; the reader's place is now only saved when they actually move to another section.
- Demo: *Forget me* works live without a reload; fixed placement shows again; new toggles for Quit school and Minimize.

### 1.3.0
- **School of fish:** each section read adds a follower to the swimmer.
- **Tancho the horse** and **Hawke the goat** in the swimmer list.
- **Mobile Bar Top** setting, so the phone bar can sit flush under the header.
- The swimmer faces the way the page is scrolling (it could flip briefly while groups folded).
- Minified `wayfin.min.js` and `wayfin.min.css` are now what Joomla loads; readable sources and `build.sh` ship alongside.
- New live demo with a settings drawer, presets and an event log.

### 1.2.2
- Fix: template scripts that hijack `#link` clicks (T4's smooth scroll among them) could override Wayfin's jump and ignore the Link Offset. Wayfin now claims its own clicks before they reach the link.

### 1.2.1
- **Ping Sound**: the sonar ping can now be heard, with a volume setting.
- *Swim back* button text turns dark orange (`--wf-accent-text`) on hover, focus and press, keeping 4.5:1 contrast.

### 1.2.0
- **Swimmer** picker: fish, clownfish, pufferfish, shark, goat, horse or a custom image.
- **Bubble trail** (dust for land animals) and **Finish flourish** at the end of the page.
- **Sonar ping** on the heading after every jump.
- **Welcome back** card offering to return to where a visitor left off.
- **Read markers**, with rail dots that fill in, optionally remembered between visits.
- **Lateral line** menu style: a slim rail that opens on hover, focus or tap.
- Rail dots for every item; separators get diamonds.
- **Events**: `wayfin:jump`, `wayfin:read`, `wayfin:finish`, `wayfin:copy`, `wayfin:resume`.
- `:active` styles on links, separators and buttons.
- Fix: the entrance stagger no longer nudges items sideways mid-animation.

### 1.1.1
- Headings with a copy-link hook get an `aria-label` of their own text, so screen readers announce "Water level", not "Water level Copy link to Water level". Headings that already have `aria-label` or `aria-labelledby` are left alone.

### 1.1.0
- **h1 support.** Headings default to h1, h2 and h3. Indenting follows the levels found on the page. h1 items are larger and bold.
- **Heed** selector for adding non-heading items (a module wrapper, a demo, a form) to the menu, with `data-wayfin-level` for style.
- **Fold Groups**: only the group being read shows its items.
- **Trim End Punctuation** for menu text.
- **Minutes Left** reading estimate.
- Separators are links to their group's first heading.
- `data-wayfin-separator` works on any element and beats nested sections, so module output can be labelled.
- Divider after each group, so the items that follow don't look like part of it.
- Fix: a short final section reached by click or `]` now stays highlighted at the bottom of the page.

### 1.0.0
- First release.

## Keyboard order

Tab order follows the order things appear in the page's code, not where they appear on screen.

- **Sticky in a module position:** Wayfin stays exactly where Joomla renders it. Its Tab position is the module position's place in the template; in a T4 right sidebar that's after the article, which matches the layout. Visitors can still jump between sections at any time with `[` and `]`.
- **Fixed to the window edge, and the phone bar:** Wayfin shows at the top or edge of the screen, so it also moves to the **start of `<body>`** (with `insertBefore`), right after any skip link and A11ytoolbar's A+ button, never in front of them. It leaves a marker where it was and moves back when it returns to the sticky column (for example when a phone-width window is widened). Tab order on a page with A11ytoolbar 1.5.3: skip link, A+, Wayfin, then the page.
- Checked with real Tab and Shift+Tab in Chromium, with the toolbar's script running both before and after Wayfin's, with a template skip link, and with none.

## Site scripts that intercept anchor clicks

If your template (or a script like a custom anchor-offset handler) catches every `#link` click in the capture phase and calls `stopImmediatePropagation()`, it will:

- swallow Wayfin's own clicks, so the mobile panel won't close after a tap and *Update Address Bar* is ignored;
- block click-to-read tools such as A11ytoolbar's Read Aloud on every in-page link.

Have that script skip Wayfin and stand aside while Read Aloud is on:

```js
var a = e.target.closest('a[href*="#"]');
if (!a) return;
if (a.closest('.wayfin')) return;
if (document.querySelector('[data-a11y-toggle="readaloud"][aria-pressed="true"]')) return;
```

## Known limits

- Without JavaScript there is no menu (the wrapper is empty). Headings and their anchors still work.
- At the very bottom of a page, short final sections can't scroll up to the offset line. Wayfin highlights the last heading there, unless the visitor just jumped to a different visible one.
- Labels from IDs capitalize the first letter of each word and leave the rest alone, so `FAQ_list` → **FAQ List** but `faq` → **Faq**. Use `data-wayfin-label` for those.
