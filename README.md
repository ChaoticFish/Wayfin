# Wayfin (pkg_wayfin)

A sticky "on this page" menu for Joomla, by **Chaotic Fish Design**.

Wayfin reads the page's headings, builds a menu from them, highlights where the visitor is, and sends a small orange fish swimming along the rail to keep them company. An editor button sets what goes in the menu without typing attributes.

- **Version:** 1.4.3
- **Requires:** Joomla 5 and 6, PHP 8.2+
- **Package:** `pkg_wayfin`, holding the site module `mod_wayfin` and the editor button `plg_editors-xtd_wayfin`
- **Updates:** through Joomla's own updater, from the Chaotic Fish Design update server
- **Dependencies:** none. On the site: one CSS file, one JS file (minified, about 15 KB gzipped together), no jQuery.
- **Prefix:** `wf-` on the site (wrapper class `wayfin`), `wfp-` in the editor popup
- **License:** GPL-2.0-or-later

---

## Install

1. Install `pkg_wayfin-1.4.3.zip` from **System → Install → Extensions**. It installs the module and the editor button, and switches the button on. Sites with the 1.3.x module just install the package over it: settings and module positions stay. The installer first checks the zip is complete and unchanged; if a file is missing or altered it installs nothing and names the file.
2. **Content → Site Modules → New → Wayfin**.
3. Pick a module position beside your content (e.g. a right sidebar) and assign it to the pages you want.
4. Check the **Advanced** tab (see *Making sticky actually stick* below).

The `demo/` folder is not installed. It's a live demo with a **Tune the tank** drawer for trying every look setting (presets, swimmer, theme, menu style, side, accent, extras), a live event log, and a *Forget me* button that clears the demo's saved memory.

To host it, upload the source's `mod_wayfin/demo/` and `mod_wayfin/media/` folders side by side, for example `/files/demos/wayfin/demo/wayfin-demo.html` and `/files/demos/wayfin/media/`. Settings travel in the address bar (`?species=goat&theme=ink`), so a configured demo can be linked to directly.

---

## How the menu is built

1. **Where it looks.** *Scan Within* is a comma-separated list of selectors, tried in order. The first one that exists is scanned. Default: `.com-content-article__body, main, body`, so article pages scan the article body.
2. **Which headings.** `h1`, `h2` and `h3` by default; also `h1`+`h2`, `h2`+`h3`, or `h2` only. Indenting follows the levels actually found, so on a page with no `h1` the `h2`s sit at the top level. Joomla usually prints the article title outside `.com-content-article__body`; set *Scan Within* to `.com-content-article` to include it. Skipped: anything matching *Ignore* (default `.wayfin-ignore, [data-wayfin-ignore]`), hidden headings, empty headings, and headings inside any Wayfin module.
3. **IDs.** A heading without an `id` gets one, built from its text: lowercase, accents stripped, apostrophes dropped, everything else becomes `_`. Duplicates get `_2`, `_3`. IDs starting with a digit get an `s_` prefix.
4. **Menu text** (*Menu Text* setting):
   - **Auto** (default): headings that **already had an ID** use the ID, with underscores turned into spaces and each word capitalized. `ids_with_underscores` → **Ids With Underscores**. Headings that **got an ID from Wayfin**, or whose ID is just their own text in ID form (`<h2 id="under_the_hood">Under the hood</h2>`, what the editor button's *permanent ID* option writes), use their own text as written.
   - **Always from ID**: every heading uses its ID, including generated ones.
   - **Always heading text**: ignores IDs for labels.
   - *Hyphens Become Spaces* (default on) treats `ship-it` like `ship_it`.
   - *Trim End Punctuation* (default: periods, colons, commas) drops trailing punctuation, so `Under the hood.` → **Under the hood**. *All* also drops `?` and `!`; *Off* leaves text alone.
   - `data-wayfin-label="FAQ & Odd Bits"` on a heading overrides everything and is never trimmed. Use it for acronyms in hand-typed IDs: `<h2 id="faq">Questions</h2>` would show **Faq**. (`<h2 id="faq">FAQ</h2>` already shows **FAQ**, because its ID is just its own text.)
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
   - **Groups nest, up to three levels.** A `data-wayfin-separator` inside another becomes a sub-group at its own place in the parent, with its label indented:
     ```
     TEST BENCH
     T3 Wayfin
       Default listing
       Second default
       GROUP TEST            ← sub-group label, indented
       Group inside one
       Group inside two
       Tab item one          ← back in Test bench, after a divider
     ```
     A separator nested deeper than three joins the third level. Only `data-wayfin-separator` nests; a plain `<section>` inside a labelled wrapper doesn't make a group of its own (that's what lets the wrapper label module output). Items in a sub-group are indented at least as far as its label.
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
   - **Fold Groups** (default on): only the group you're reading in shows its items; the rest fold up to their separator. With nested groups, the group you're in and every group around it stay open. Folded items are hidden from keyboard and screen readers until their group opens, and their swimmer stop is the label of the folded group, so the swimmer and the progress line never run below the visible menu.

---

## Editor button

**Button - Wayfin** adds a **Wayfin** button to the article editor (in TinyMCE it's in the **CMS Content** menu; in CodeMirror and Editor - None it's under the editor). It writes the same `data-wayfin-*` attributes described above, so nothing changes on the site side. The popup has two views:

**This element**
- In TinyMCE, put the cursor in a heading or block first. The *Element* list offers it and the blocks around it (heading, `div`, `section`, …).
- In a code editor, select the element's code (at least its opening tag). The first opening tag in the selection is changed. A selection with no tag is wrapped in a new `<div>`.
- **Show in menu:** *As Wayfin decides*, *Skip it, and everything inside* (`data-wayfin-ignore`), *Add it as a menu item* (`data-wayfin-heed`), or *Add it, skip everything inside* (both, the module-wrapper case).
- **Menu text** (`data-wayfin-label`, or the heed text), **Menu level** for added items (`data-wayfin-level`) and **Group label** (`data-wayfin-separator`).
- The opening tag is previewed live. *Clear Wayfin settings* takes every `data-wayfin-*` attribute (and the `wayfin-ignore`/`wayfin-heed` classes) off the element.

**Whole page**
- **Page menu:** the menu Wayfin would build from this article with its default settings (h1–h3). Each row can be renamed or skipped. A key above the list explains the badges:
  - **Group:** a group label; the items under it fold up in the menu. On its own row it's the section's `data-wayfin-separator`. Beside a heading badge (**Group H2**) the heading itself is the label, so renaming it renames the group.
  - **Added:** a block added to the menu with Add (heed), not a heading.
  - **H1–H3:** the heading level.
  - Badges are only visual. Each field's screen-reader name says the same in words ("Menu text for H2 heading, used as a group label, “Use cases”"). Items inside a skipped block show as skipped and can't be switched on one by one.
- **Heading check:** empty headings, IDs used more than once, skipped heading levels (h2 straight to h4) and more than one h1.
- **Give every heading a permanent ID:** adds an `id` to headings without one (and replaces duplicate IDs on later copies), built the same way Wayfin builds them, so `#links` keep working when the heading text changes. Labels don't change: an ID that is just the heading's text in ID form labels from the text (see *Menu text* above).
- *Apply* changes only the view that's showing.

Changes in TinyMCE are one undo step. In code editors the whole-page view matches elements to their tags in the source; if it can't match them safely it changes nothing and says so.

The preview uses Wayfin's defaults, not a particular module's settings (*Headings*, *Ignore*, *Heed*, *Separator Threshold*), so a module set to `h2` only will show fewer items on the site.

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
| Minutes Left | Yes | Line under the menu: "~3 min left", "Under a minute left", then "You've reached the shallows." at the end (all three can be reworded on the **Wording** tab). Counted from the words below the reader's position at *Reading Speed* (230 wpm default). Skips scripts, ignored areas and closed `<details>`, and recounts when a `<details>` opens or closes. |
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

### Wording

Every piece of text Wayfin shows or reads out, on its own tab.

- **Wording Style:** *Playful* (default) keeps the fishy jokes; *Plain* swaps them for straightforward wording. Only words change; switch off the swimmer, bubbles and the rest under **Extras**.
- Below it, one box per line. Empty means "use the style's text"; anything typed wins. Each box's help shows both styles' text.
- A `%s` marks where Wayfin puts a key, a number or a section name. A line that drops a `%s` it needs is ignored and the style's text is used, so a typo can't break the menu.
- *Menu Name*, *Copied Message*, *Back to Top Button* and *Finished Message* moved here from the Labels & Separators and Extras tabs. Their values carry over.

| Line | Playful | Plain |
|---|---|---|
| Menu Name | On this page | On this page |
| Copied Message | Hooked! Link copied. | Link copied. |
| Copy Failed Message | That one got away. Couldn't copy the link. | Couldn't copy the link. |
| Back to Top Button | Surface | Back to top |
| Shortcut Hint | Press %s or %s to swim between sections | Press %s or %s to move between sections |
| Minutes Left | ~%s min left | About %s min left |
| Under a Minute | Under a minute left | Less than a minute left |
| Finished Message | You've reached the shallows. | End of page. |
| Welcome Back | Welcome back! You were at %s. | Welcome back. You were reading %s. |
| Welcome Back Button | Swim back | Go there |
| Dismiss Button (spoken) | Dismiss | Dismiss |
| Read Marker (spoken) | (read) | (read) |
| Quit School Button | Quit school | Reset progress |
| Quit School, Spoken | Quit school: forget the sections you've read and your place on this page | Reset progress: forget the sections you've read and your place on this page |
| Quit School Message | School's out. Fresh start. | Progress reset. |
| Minimize Button (spoken) | Minimize menu | Minimize menu |
| Restore Tab (spoken) | Show the menu | Show the menu |
| Copy-Link Hook (spoken) | Copy link to %s | Copy link to %s |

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

**On a T4 site,** **Fixed to window edge** works with no extra settings: put the module in any position and leave the module chrome as the template sets it. That's how Wayfin runs on the Chaotic Fish Design and Chaotic Serendipity sites. Fixed doesn't depend on the column's height, so none of the above applies to it.

If Sticky still won't stick after both fixes, the usual cause is an ancestor with `overflow: hidden`, which stops `position: sticky` working at all. Switch to Fixed in that case.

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

- With Joomla's **Debug System** on, the readable `wayfin.js` and `wayfin.css` load instead of the `.min` files (Joomla does this by itself).

### Files

```
wayfin/                                  source (wayfin-1.4.2-source.zip)
├── pkg_wayfin.xml                       package manifest, with the update server
├── script.php                           checks PHP 8.2+, Joomla 5+ and the zip's files; enables the button on first install
├── LICENSE.txt                          GPL v2; also copied into each child zip
├── .gitignore
├── language/en-GB/pkg_wayfin.sys.ini
├── mod_wayfin/
│   ├── mod_wayfin.xml
│   ├── services/provider.php
│   ├── src/Dispatcher/Dispatcher.php    settings → JSON config + classes
│   ├── tmpl/default.php                 empty wrapper; JS builds the menu
│   ├── language/en-GB/mod_wayfin.ini, mod_wayfin.sys.ini
│   ├── media/                           → /media/mod_wayfin/
│   │   ├── joomla.asset.json            points at the .min files
│   │   ├── css/wayfin.css, wayfin.min.css
│   │   ├── js/wayfin.js, wayfin.min.js
│   │   └── images/                      artwork loaded on demand
│   └── demo/wayfin-demo.html            live demo (not installed)
├── plg_editors-xtd_wayfin/
│   ├── wayfin.xml
│   ├── services/provider.php
│   ├── src/Extension/Wayfin.php         registers the button and its strings
│   ├── language/en-GB/plg_editors-xtd_wayfin.ini, .sys.ini
│   └── media/js/                        → /media/plg_editors-xtd_wayfin/
│       └── wayfin-button.js, wayfin-button.min.js
├── build.py
└── README.md
```

---

## Building

```sh
python3 build.py
```

0. Stops if anything other than PHP, XML, INI, JS, CSS, JSON, SVG or HTML sits in the module or plugin folders (stray screenshots, say).
1. Checks the version is the same in all eight places (the three manifests, the module's `joomla.asset.json`, the JS and CSS headers, the button's asset version) and that this README has a changelog entry for it. Stops if not.
2. Checks CSS properties are in alphabetical order in every minified rule.
3. Minifies `wayfin.js`, `wayfin.css` and `wayfin-button.js` (terser and csso through `npx`, so it needs Node).
4. Builds `dist/pkg_wayfin-<version>.zip` (the demo isn't in it) and `dist/wayfin-<version>-source.zip`. The install zip carries `LICENSE.txt` (also inside both child zips) and this README. Its copy of `script.php` gets the SHA-256 of every other file in the zip written into `$expected` (text files hashed with CRLF turned into LF; the child zips hashed as they are). The source copy keeps the empty `/*EXPECTED*/` placeholder, which skips the check.
5. If the `cfd-updates` folder is found (`$CFD_UPDATES`, else `../cfd-updates`), runs `cfd_update.release('pkg_wayfin', zip)` to write the update-server files. Otherwise it says it skipped that.
6. Prints the zip size and requirements for the Tools page.

`python3 build.py --no-min` skips step 3.

---

## Test checklist (1.4.3)

Nested groups (the Pufferfish page's test bench is a good test)
- [ ] "Group test" shows inside "Test bench", between *Second default* and *Tab item one*, with its label indented.
- [ ] Reading inside Group test: both Test bench and Group test are open; on *Tab item one*, Group test folds and Test bench stays open; past the test bench, both fold.
- [ ] `]` and `[` go through the items in page order; clicking the Group test label jumps to *Group inside one*.
- [ ] Three levels deep (a separator inside a separator inside a separator) nests; a fourth joins the third.

Scrolling
- [ ] On a page with a long group (30+ items) and Fixed placement, scroll past the group: the panel never shows empty space, and the current item stays in view.
- [ ] The swimmer and the progress line never run below the last visible menu item.

Wording
- [ ] **Wording** tab: switch to *Plain*. Back to top, Go there, Reset progress, End of page. appear on the site.
- [ ] Type your own *Back to Top Button* text: it wins over the style.
- [ ] Type a *Welcome Back* without `%s`: the style's text is used instead.
- [ ] An existing module's *Menu Name*, *Copied Message*, *Back to Top* and *Finished Message* values still show after updating.

Editor button
- [ ] Whole page view on the Pufferfish article: Group test's row sits under T3 Wayfin, indented, and a screen reader hears "Group label for “Group test”, inside “Test bench”".

## Test checklist (1.4.2)

- [ ] Install `pkg_wayfin-1.4.2.zip` over 1.4.1: installs, both extensions show 1.4.2.
- [ ] Edit one character in `README.md` inside a copy of the zip, then install it: nothing installs, and the error names `README.md`. Same with `packages/mod_wayfin.zip` deleted: the error says it's missing.
- [ ] The install zip has `LICENSE.txt` and `README.md` at its root, and `LICENSE.txt` inside both child zips.
- [ ] Open the Wayfin button with the cursor in a heading: **This element** shows as pressed.
- [ ] Module → Labels & Separators → *Menu Text*: the help mentions IDs made of the heading's own words.

## Test checklist (1.4.1)

- [ ] Whole page view: the key above the list shows Group, Added and H2 badges with their meaning. Rows read **Group**, **Group H2**, **Added** or **H2**; no § or ◆ left.
- [ ] Screen reader (NVDA or VoiceOver): tab into a group heading's field. It announces "Menu text for H2 heading, used as a group label, …"; its Skip box says the same.
- [ ] Rename a row: its badge gets a teal ring; the text stays readable.
- [ ] Open the button with the cursor in a heading: **This element** shows as pressed.
- [ ] Module → Labels & Separators → *Menu Text*: the help mentions IDs made of the heading's own words.

## Test checklist (1.4.0)

Package
- [ ] Fresh site: install the package. Both extensions listed under the package; **Button - Wayfin** is enabled.
- [ ] Site with 1.3.2: install over it. Existing module keeps its settings and position; **Extensions → Manage** shows it as part of *Wayfin*.
- [ ] **System → Update → Extensions → Check for updates** lists the Chaotic Fish Design update site, with no error.
- [ ] Uninstalling the module on its own is blocked; uninstalling the package removes both.

Site
- [ ] Menu jumps land at the Link Offset on a page with the CFD kit CSS (`html{scroll-behavior:smooth}`): smooth when *Smooth Scrolling* is on, instant with it off, and instant under reduced motion.
- [ ] Mobile bar: open it, then trigger a download or another script's `.click()` elsewhere. The bar stays open; a real tap outside still closes it.
- [ ] Tab order with A11ytoolbar: skip link, A+, Wayfin, page (fixed and phone bar).

Editor button
- [ ] TinyMCE: cursor in a heading → Wayfin → *Skip it* → Apply. The heading gets `data-wayfin-ignore`; Ctrl+Z undoes it in one step.
- [ ] TinyMCE: cursor in a module wrapper `div` → *Add it, skip everything inside* with text → Apply. Site menu shows the item and none of the module's headings.
- [ ] CodeMirror: select a `<div …>` opening tag → set a Group label → Apply. Only that tag changes.
- [ ] CodeMirror: select plain text → the popup offers to wrap it in a `<div>`.
- [ ] Whole page: rename one item, skip another, Apply. Site menu matches.
- [ ] Whole page: an article with an empty heading, a duplicate ID and an h2→h4 jump lists all three. *Give every heading a permanent ID* adds IDs; the site menu labels don't change.
- [ ] Admin dark mode: popup readable; Escape and × close it.

---

## Changelog

### 1.4.3
- **Nested groups:** a `data-wayfin-separator` inside another now shows at its own place in the parent group, indented, up to three levels deep. Before, it was listed after everything else in the parent, and the items after it looked like part of it.
- With nested groups, the group you're reading and every group around it stay open, and `[` `]`, the swimmer and the highlight all follow page order.
- Fix: on long menus, scrolling past a big group could leave the panel showing empty space, with the swimmer below the menu. Folded items no longer take up room, and the panel scrolls to the current item once a group has finished folding.
- **Wording tab:** a *Playful* or *Plain* wording style, and a box for every line Wayfin shows or reads out. Four existing text settings moved there; their values carry over.
- Editor button: the Whole page view shows nested groups the same way.
- Demo: a Wording choice and a **No sparkle** preset in *Tune the tank*.

### 1.4.2
- **Install check:** the installer compares every file in the zip with the list written at build time. A missing or changed file stops the install, and the message names it.
- `LICENSE.txt` (GPL v2) now ships in the install zip and inside the module and plugin zips; `mod_wayfin.xml` already pointed to it.
- `README.md` now ships in the install zip, not only the source zip.
- Fix, meant for 1.4.1 but missing from its published build: the editor button's popup opened on *This element* without showing that view's button as pressed.
- Fix, meant for 1.4.1 but missing from its published build: the module's *Menu Text* help now says that an ID made of the heading's own words uses the text.
- README: T4 note now says what actually happens (Fixed placement needs no extra settings), and the `faq` → **Faq** limit now applies only to hand-typed IDs that differ from the heading text.
- `build.py`: stops if stray files sit in the extension folders, and leaves `.git` and `.gitignore` out of the source zip.

### 1.4.1
- Editor button, Whole page view: the § and ◆ symbols are now worded badges (**Group**, **Added**), with a key above the list explaining them and the heading levels.
- Screen readers hear what each row is ("H2 heading, used as a group label") in the field and Skip box names, instead of only the item's text.
- A changed row's badge gets a teal ring instead of white text on teal, which was too low in contrast.
- Demo: explains that a heading whose ID is just its own words keeps its wording, and a new FAQ entry introduces the editor button.
- Fix: the editor button's popup opened on This element without showing that view's button as pressed (screen readers were told; the highlight was missing).
- The module's *Menu Text* setting help now says that an ID made of the heading's own words uses the text.

### 1.4.0
- **Now a package** (`pkg_wayfin`): the module plus a new editor button. Updates arrive through Joomla's updater from the Chaotic Fish Design update server.
- **Editor button:** sets Skip, Add (heed), menu text, level and group label on the element at the cursor or in the selection, with a live tag preview.
- **Page menu preview** in the button: rename or skip every item from one list.
- **Heading check:** empty headings, duplicate IDs, skipped levels, more than one h1.
- **Give every heading a permanent ID**, so links survive heading edits.
- Fix: on sites with `html{scroll-behavior:smooth}` (the CFD kit has it), jumps with *Smooth Scrolling* off, under reduced motion, and the *Welcome back* restore were smooth instead of instant.
- Change: a heading whose ID is just its own text in ID form now labels from its text (`<h2 id="faq">FAQ</h2>` shows **FAQ**, not **Faq**). Other IDs still label as before.
- Fix: a script clicking a link for you (a download button, say) closed the open mobile menu. Only real clicks outside close it now.
- Requirements now read **Joomla 5 and 6, PHP 8.2+**, and the installer checks them.
- New `build.py` replaces `build.sh`: version check across all files, CSS order check, both zips, update-server files.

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
- Labels from hand-typed IDs capitalize the first letter of each word and leave the rest alone, so `FAQ_list` → **FAQ List** but `<h2 id="faq">Questions</h2>` → **Faq**. Use `data-wayfin-label` (or the editor button's *Menu text*) for those. An ID that is just the heading's own text, like `<h2 id="faq">FAQ</h2>`, labels from the text, so it shows **FAQ**.
