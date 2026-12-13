# Nocturne class reference

Every block, its elements, its modifiers, and the markup that produces it. Copy these shapes
exactly. One class per element; state lives in attributes.

Icons are Font Awesome Light written as bare `<i class="fa-light fa-name">` — the parent block
sizes and colours them. Never give an `<i>` a Nocturne class unless it is standing alone, in
which case use `.ntn-icon`.

---

## Layout

| Class | Role |
| --- | --- |
| `ntn-app` | Flex shell: sidebar + main |
| `ntn-app__main` | Column holding navbar and scroll area |
| `ntn-app__scroll` | The content area under the sticky navbar. The page scrolls, not this pane, so `position: sticky` inside it sticks to the viewport (offset top stickies by `--ntn-topbar-h`) |
| `ntn-page` | Centred content column up to `--ntn-page-max` (1440px), 24px gutters, 14px gaps |
| `ntn-page__head` `ntn-page__title` `ntn-page__sub` `ntn-page__actions` | Page header parts |
| `ntn-grid` + `--2` `--3` `--4` `--split` `--split-reverse` | Card grids (14px gap, responsive) |
| `ntn-row` + `--between` `--end` | Horizontal group with 8px gap |
| `ntn-stack` | Vertical group with 12px gap |
| `ntn-eyebrow` | 11px uppercase section label |
| `ntn-num` | Mono, tabular figures — every comparable number |
| `ntn-kbd` | Keyboard hint |
| `ntn-empty` `ntn-empty__title` | Empty state |

```html
<div class="ntn-app">
  <aside class="ntn-sidebar">…</aside>
  <div class="ntn-app__main">
    <header class="ntn-navbar">…</header>
    <div class="ntn-app__scroll">
      <main class="ntn-page">
        <div class="ntn-page__head">
          <div>
            <h1 class="ntn-page__title">Billing</h1>
            <p class="ntn-page__sub">Usage and invoices for this workspace.</p>
          </div>
          <div class="ntn-page__actions">
            <button class="ntn-btn ntn-btn--sm"><i class="fa-light fa-download"></i>Export CSV</button>
          </div>
        </div>
        <div class="ntn-grid ntn-grid--4">…</div>
      </main>
    </div>
  </div>
</div>
```

---

## Button — `ntn-btn`

Two axes, named for **meaning** — combine one of each:

- Emphasis: (default) · `--primary` the main action · `--secondary` a supporting action with more
  weight than default · `--subtle` a low-key action
- Tone: accent unless one of `--success` `--warning` `--danger` `--info`

Size: `--xs` `--sm` `--lg` ([control sizes](#control-sizes)) · `--block`
Glow: `--glow`, with `--primary` only. Adds a halo in the button's colour.
States: `disabled`, `data-loading` (the leading icon becomes a spinner ring in the button's ink).

```html
<button class="ntn-btn ntn-btn--primary"><i class="fa-light fa-plus"></i>Add item</button>
<button class="ntn-btn ntn-btn--primary ntn-btn--glow"><i class="fa-light fa-plus"></i>Add site</button>
<button class="ntn-btn">Cancel</button>
<button class="ntn-btn ntn-btn--subtle ntn-btn--sm"><i class="fa-light fa-ellipsis"></i></button>
<button class="ntn-btn ntn-btn--primary ntn-btn--danger" disabled>Delete workspace</button>
<button class="ntn-btn ntn-btn--primary" data-loading><i class="fa-light fa-floppy-disk"></i>Saving</button>
```

Default is the everyday button. One `--primary` per view. `--secondary` is for a highlighted
non-destructive action inside a card. A tone says what the action means, not how loud it is:
`--primary --danger` for an irreversible action, `--subtle --danger` for a reversible "Remove",
`--danger` alone for an outlined destructive option.

`--glow` is for the one action on the page you want read first, at most one per view, and it
does nothing without `--primary`. `ntn-edge--glow` is different: it puts a lit outline on any
element, including a default button, and leaves the fill alone.

## Icon button — `ntn-icon-btn`

Modifiers: `--secondary` `--primary` · `--xs` `--sm` `--lg`. Toggle state: `aria-pressed="true"`.
Always give it `aria-label`.

```html
<button class="ntn-icon-btn" aria-label="Notifications"><i class="fa-light fa-bell"></i></button>
<button class="ntn-icon-btn ntn-icon-btn--secondary ntn-icon-btn--sm" aria-label="Filter"><i class="fa-light fa-filter"></i></button>
```

## FAB — `ntn-fab`

Modifier: `--extended` (adds a label). Fixed bottom-right.

```html
<button class="ntn-fab ntn-fab--extended"><i class="fa-light fa-plus"></i>New key</button>
```

---

## Text field — `ntn-field`

Elements, in order: `__label`, then `__control` holding [a leading `<i>` or `__prefix`] the input
[`__suffix` or `__action`], then `__hint` and `__error`. Modifiers: `--xs` `--sm` `--lg` `--textarea`.

- **Error:** `aria-invalid="true"` on the input, `aria-describedby` pointing at `__error`
  (`data-invalid` on the block also works). The control turns red.
- **Required:** the `required` attribute, never a typed asterisk.
- **Placeholder:** every text input carries one (`placeholder=" "` when there is nothing to say),
  so themes can float the label with `:placeholder-shown`.
- **Disabled:** disable the input, not the block.
- **`__action`** is a small icon button inside the control (a clear or title-case button, say),
  with `type="button"` and an `aria-label`.
- **Autofill:** when the browser autofills the input, the whole control takes an accent tint
  (`--ntn-autofill-bg`), and the input itself stays clear, in `--ntn-face-text`. Hover and focus
  still show their own face. The rule uses `:has()`, so keep `:has` in a CSS purge safelist.

```html
<div class="ntn-field">
  <label class="ntn-field__label" for="slug">URL slug</label>
  <span class="ntn-field__control">
    <span class="ntn-field__prefix">/</span>
    <input id="slug" type="text" placeholder=" " required>
  </span>
</div>

<div class="ntn-field">
  <label class="ntn-field__label" for="title">Title</label>
  <span class="ntn-field__control">
    <input id="title" type="text" placeholder=" " aria-invalid="true" aria-describedby="title-error">
    <button type="button" class="ntn-field__action" aria-label="Title case"><i class="fa-light fa-font"></i></button>
  </span>
  <span class="ntn-field__error" id="title-error">Title must be at least 20 characters.</span>
</div>
```

A bare `<label class="ntn-field">` wrapper (below) is fine when the control holds one input and
no button.

```html
<label class="ntn-field">
  <span class="ntn-field__label">Workspace name</span>
  <span class="ntn-field__control">
    <i class="fa-light fa-cube"></i>
    <input type="text" placeholder="Cortex Labs">
  </span>
  <span class="ntn-field__hint">Visible to everyone in this workspace.</span>
</label>

<label class="ntn-field" data-invalid>
  <span class="ntn-field__label">Seats</span>
  <span class="ntn-field__control">
    <input type="number" value="0">
    <span class="ntn-field__suffix">seats</span>
  </span>
  <span class="ntn-field__hint">Enter at least one seat.</span>
</label>
```

## Select — `ntn-select`

Native `<select>`, styled. Elements: `__label` `__control` `__hint` `__error`. Modifiers: `--xs` `--sm` `--lg`
`--inline`. Error: `aria-invalid="true"` on the `<select>` (or `data-invalid` on the block). Smallest footprint, and it gets the platform picker on mobile — use it whenever the
options are plain strings. Reach for `ntn-combo` when they need descriptions, icons or chips.

```html
<label class="ntn-select">
  <span class="ntn-select__label">Region</span>
  <span class="ntn-select__control">
    <select><option>us-east-1</option><option>eu-west-2</option></select>
  </span>
</label>
```

**Enhanced:** add `data-ntn-select` to the block, and `nocturne.js` draws a listbox over the
native select. The `<select>` stays in the form, invisible under the trigger, so it still posts,
fires `input` and `change`, honours `form.reset()` and shows the browser's `required` message.
Options are read from it on every open; after setting its value in code, call `refresh(root)`.
It loses the platform picker on mobile, so opt in per select.
- **Search:** `data-ntn-search="Search teams…"` (the placeholder) adds a filter box;
  `data-ntn-empty="No matching teams"` is shown when nothing matches.
- **Free text:** `data-ntn-free` (single select only; it brings the search box even without
  `data-ntn-search`) lets the user enter a value the list lacks. When the trimmed search matches no
  option's label or value exactly (case ignored), a first row reads `Use “text”`
  (`data-ntn-free="Add"` replaces the word). It is a `role="option"` like the rest, so `↑↓`, the
  pointer and `↵` reach it; after typing, the first *listed* match stays active, and the row is
  active only when nothing is listed. Choosing it fires a cancelable, bubbling `ntn:selectcreate` on
  the block with `detail: { value }` (the trimmed text). A listener may rewrite `e.detail.value` to
  normalise it, or call `preventDefault()` to refuse (the list stays open). Then the option whose
  value equals it is selected, or a new `<option value="v">v</option>` is appended to the native
  select and selected; `input` and `change` fire as for any pick, and the list closes. An appended
  option is an ordinary option from then on, so it is listed on every later open and posts with
  the form.
- **Multiple:** `<select multiple>` toggles options and stays open; the trigger joins the chosen
  labels, or shows `data-ntn-placeholder` (default "Select options").
- **Groups:** each `<optgroup>` becomes a heading; a disabled group's options can't be picked.
- **Keys:** `↑↓` (wrap, skip disabled), `home/end` (no search box), `↵` picks (`space` toggles in a
  multiple select), `esc` closes and refocuses the trigger, `tab` closes, and typing jumps to a
  label (no search box).
- The panel opens in the top layer over the trigger: right edges aligned, its top 4px above the
  trigger's; near the bottom of the viewport it flips, its bottom 4px below the trigger's. The
  control is an `ntn-dropdown`, so it fires `ntn:dropdownshow` / `ntn:dropdownhide`.
- Script-drawn: `__trigger` `__value` `__panel` `__search` `__list` `__option` `__text` `__tick`
  `__group` `__empty`, with `data-ntn-active` on the active option and `data-ntn-create` on the
  free-text row.

```html
<label class="ntn-select" data-ntn-select data-ntn-search="Search teams…" data-ntn-empty="No matching teams">
  <span class="ntn-select__label">Include private teams</span>
  <span class="ntn-select__control">
    <select name="teams"><option value="" selected>None</option><option value="eng">Engineering</option></select>
  </span>
</label>

<label class="ntn-select" data-ntn-select data-ntn-free data-ntn-search="Search or type a source…">
  <span class="ntn-select__label">Campaign source</span>
  <span class="ntn-select__control">
    <select name="source"><option value="">Any</option><option value="google">google</option></select>
  </span>
</label>
```

```js
// Store sources lower-case, and refuse anything with a space.
document.addEventListener('ntn:selectcreate', (e) => {
  if (/\s/.test(e.detail.value)) e.preventDefault();
  else e.detail.value = e.detail.value.toLowerCase();
});
```

## Dropdown · Multi-select — `ntn-combo`

A listbox on the `ntn-menu` surface — the select replacement. Elements: `__label` `__trigger`
`__value` `__caret` `__chip` `__chip-x` `__more` `__panel` `__search` `__list` `__option`
`__text` `__option-title` `__option-desc` `__tick` `__box` `__empty` `__foot` `__hint`.
Modifiers: `--xs` `--sm` `--lg` `--inline`. Invalid: `aria-invalid="true"` on the trigger (or
`data-invalid` on the root).

`nocturne.js` owns open/close, filtering, keyboard (`↑↓` `↵` `esc` `home/end`) and chip
rendering; selection lives on each option's `aria-selected`, so the DOM is the state. Add
`data-ntn-multi` for multi-select (checkbox faces in the list, chips in the trigger,
`data-ntn-max` chips before a `+N`), and a `__search` input with `data-ntn-combo-search` to
filter. Fires `ntn:combochange` with `{ value, values, labels, multiple }`.

**In a form**, give the root `data-ntn-name="field"`. `nocturne.js` then keeps hidden
`<input name="field">` children in step with the selection, so it posts like a `<select>`:
- **multi:** one input per chosen value, in option order, and nothing when none are chosen;
- **single:** exactly one input, `""` when nothing is chosen.

Each user change also fires a bubbling `change` from the combo root. `form.reset()` restores the
selection the combo was first rendered with. If you change `aria-selected` yourself, call
`refresh(root)` to re-sync the inputs. Without the script nothing posts, so server-render the
hidden inputs too if the form must work without it.

```html
<div class="ntn-combo" data-ntn-combo data-ntn-multi data-ntn-max="2" data-ntn-name="channels">
  <span class="ntn-combo__label">Notify channels</span>
  <button type="button" class="ntn-combo__trigger" aria-haspopup="listbox" aria-expanded="false">
    <span class="ntn-combo__value" data-ntn-combo-value data-ntn-placeholder="No channels"></span>
    <i class="fa-light fa-chevron-down ntn-combo__caret"></i>
  </button>
  <div class="ntn-combo__panel ntn-menu" hidden>
    <div class="ntn-combo__list" role="listbox" aria-multiselectable="true">
      <button type="button" class="ntn-combo__option" role="option" data-value="email" aria-selected="true">
        <span class="ntn-combo__box"></span>
        <span class="ntn-combo__text"><span class="ntn-combo__option-title">Email</span></span>
      </button>
      <button type="button" class="ntn-combo__option" role="option" data-value="slack" aria-selected="false">
        <span class="ntn-combo__box"></span>
        <span class="ntn-combo__text">
          <span class="ntn-combo__option-title">Slack</span>
          <span class="ntn-combo__option-desc">#alerts-prod</span>
        </span>
      </button>
    </div>
    <div class="ntn-combo__foot">
      <span class="ntn-combo__hint" data-ntn-combo-count></span>
      <button type="button" class="ntn-btn ntn-btn--subtle ntn-btn--sm" data-ntn-combo-none>Clear</button>
    </div>
  </div>
</div>
```

Single-select drops `data-ntn-multi` and swaps `__box` for a trailing
`<i class="fa-light fa-check ntn-combo__tick">`; picking an option closes the panel.

## Menu — `ntn-menu`

Dropdown surface for action menus and custom pickers. Elements: `__item` `__label` (section
heading) `__shortcut` `__caret` `__sub`. Item modifier: `--danger`. A checkable row is
`role="menuitemcheckbox"` (or `menuitemradio` in a pick-one group) with `aria-checked="true"`;
disabled row: `aria-disabled="true"`. Positioning is the app's job.

Nest a menu by wrapping the parent row and its panel in `__sub`: hover and focus open the
flyout in CSS alone. `nocturne.js` adds `←`/`→` traversal and flips the panel to the left when
the window edge is closer than the panel is wide. Nesting is unbounded, but two levels is the
practical limit for a pointer.

```html
<div class="ntn-menu" role="menu">
  <p class="ntn-menu__label">This file</p>
  <button class="ntn-menu__item" role="menuitem"><span>Rename</span><span class="ntn-menu__shortcut">F2</span></button>
  <div class="ntn-menu__sub">
    <button class="ntn-menu__item" role="menuitem" aria-haspopup="true" aria-expanded="false">
      <span><i class="fa-light fa-share"></i> Share</span>
      <i class="fa-light fa-chevron-right ntn-menu__caret"></i>
    </button>
    <div class="ntn-menu" role="menu">
      <button class="ntn-menu__item" role="menuitem">Copy link</button>
      <button class="ntn-menu__item" role="menuitem">Email a copy</button>
    </div>
  </div>
  <hr class="ntn-divider">
  <button class="ntn-menu__item ntn-menu__item--danger" role="menuitem"><span>Delete</span></button>
</div>
```

## Dropdown — `ntn-dropdown` · Popover — `ntn-popover`

A trigger with `aria-haspopup` plus its panel, inside `<div class="ntn-dropdown" data-ntn-dropdown>`.
The panel is an `ntn-menu` (`role="menu"`, items `ntn-menu__item` with `role="menuitem"`) or, for
content that is not a menu (a filter form), an `ntn-popover` (`role="dialog"`, `aria-label`, optional
`__foot`).

`nocturne.js` opens the panel in the **top layer** (Popover API):
- no ancestor clips it, not even a `--flush` card;
- it stays in place in the DOM, so form fields inside belong to the surrounding form;
- placement comes from `data-ntn-placement` (`bottom-end` default, `bottom-start`, `top-end`,
  `top-start`), flipped and kept on screen.

Behaviour:
- **Keyboard:** `↓`/`↑` on the trigger opens on the first/last item; `↑`/`↓`/`Home`/`End` move
  through items.
- **Closing:** Escape closes it and returns focus to the trigger; inside a modal, only the menu
  closes. A click outside, focus leaving, choosing an item, or a `data-ntn-close` inside the panel
  (e.g. Apply) close it too.
- **Opening** one closes the others.
- **`data-ntn-owner=".selector"`** on the panel ignores clicks inside that element, for a picker
  appended to `<body>`.
- **Events** `ntn:dropdownshow` / `ntn:dropdownhide`; functions `open(el)`, `close(el)`, `toggle(el)`.

```html
<div class="ntn-dropdown" data-ntn-dropdown>
  <button type="button" class="ntn-btn ntn-btn--sm" aria-haspopup="menu" aria-expanded="false">Actions<i class="fa-light fa-chevron-down"></i></button>
  <div class="ntn-menu" role="menu" data-ntn-placement="bottom-end">
    <a class="ntn-menu__item" role="menuitem" href="/items/1/edit"><span><i class="fa-light fa-pen"></i> Edit</span></a>
    <hr class="ntn-divider">
    <button type="button" class="ntn-menu__item ntn-menu__item--danger" role="menuitem"><span><i class="fa-light fa-trash"></i> Delete</span></button>
  </div>
</div>

<div class="ntn-dropdown" data-ntn-dropdown>
  <button type="button" class="ntn-btn ntn-btn--sm" aria-haspopup="dialog" aria-expanded="false"><i class="fa-light fa-filter"></i>Filters</button>
  <div class="ntn-popover" role="dialog" aria-label="Filters" data-ntn-placement="bottom-end">
    …fields…
    <div class="ntn-popover__foot"><button type="button" class="ntn-btn ntn-btn--sm ntn-btn--primary" data-ntn-close>Apply</button></div>
  </div>
</div>
```

---

## Slider — `ntn-slider`

Elements: `__head` `__label` `__value`. The fill and the readout are driven by
`js/nocturne.js`; `data-unit` on `__value` appends a unit.

```html
<label class="ntn-slider">
  <span class="ntn-slider__head">
    <span class="ntn-slider__label">Rate limit</span>
    <span class="ntn-slider__value" data-unit=" rpm">240</span>
  </span>
  <input type="range" min="0" max="600" step="10" value="240">
</label>
```

## Search — `ntn-search`

Elements: `__shortcut`. Modifiers: `--xs` `--sm` `--lg`. Loading: `data-loading` on the block turns the
leading icon into a spinner (put `aria-busy="true"` on the input). An autofilled search tints the
whole face, like a text field (`--ntn-autofill-bg`, through `:has()`).

```html
<div class="ntn-search">
  <i class="fa-light fa-magnifying-glass"></i>
  <input type="search" placeholder="Search here ...">
  <span class="ntn-search__shortcut">⌘K</span>
</div>
```

---

## Checkbox — `ntn-check` · Radio — `ntn-radio` · Switch — `ntn-switch`

Elements: `__label` `__desc`. Group radios in `ntn-radio-group` (`--row` for horizontal,
`--segmented` for a pick-one switch of two to four short options, drawn like a toggle group; it
takes the toggle group's sizes as `ntn-radio-group--xs` `--sm` `--lg`).
State comes from the native input: `checked`, `indeterminate` (set in JS), `disabled`.

Checkbox and radio share one language: 16px control, accent fill when on, white mark.
With a `__desc` the control aligns to the first line of the label, not to the top of the block.

```html
<label class="ntn-check">
  <input type="checkbox" checked>
  <span class="ntn-check__label">Rotate keys automatically
    <span class="ntn-check__desc">Applies to every key in the project.</span>
  </span>
</label>

<div class="ntn-radio-group">
  <label class="ntn-radio"><input type="radio" name="plan" checked><span class="ntn-radio__label">Team</span></label>
  <label class="ntn-radio"><input type="radio" name="plan"><span class="ntn-radio__label">Enterprise</span></label>
</div>

<fieldset class="ntn-radio-group ntn-radio-group--segmented">
  <legend>Content mode</legend>
  <label class="ntn-radio"><input type="radio" name="mode" value="document" checked><span class="ntn-radio__label"><i class="fa-light fa-file-lines"></i>Document</span></label>
  <label class="ntn-radio"><input type="radio" name="mode" value="sections"><span class="ntn-radio__label"><i class="fa-light fa-layer-group"></i>Sections</span></label>
</fieldset>

<label class="ntn-switch">
  <input type="checkbox" role="switch" checked>
  <span class="ntn-switch__label">Usage alerts</span>
</label>
```

---

## Rating — `ntn-rating`

A `<fieldset>` of native radios: one `__star` per value (1…max) plus a `__clear` radio with value 0.
The form therefore ALWAYS posts the field (0 = no rating), and the arrow keys work as in any radio
group. Stars are drawn in CSS and light up to the checked one, with a hover preview. "Clear" shows
once a star is chosen. Render `checked` on the value-0 radio when there is no rating yet. Modifier:
`--sm`. Colour knob: `--ntn-rating-color` (default `--ntn-warning-400`).

```html
<fieldset class="ntn-rating">
  <legend class="ntn-rating__legend">Rating</legend>
  <label class="ntn-rating__star"><input type="radio" name="rating" value="1"><span>1 star</span></label>
  <label class="ntn-rating__star"><input type="radio" name="rating" value="2"><span>2 stars</span></label>
  <label class="ntn-rating__star"><input type="radio" name="rating" value="3" checked><span>3 stars</span></label>
  <label class="ntn-rating__star"><input type="radio" name="rating" value="4"><span>4 stars</span></label>
  <label class="ntn-rating__star"><input type="radio" name="rating" value="5"><span>5 stars</span></label>
  <label class="ntn-rating__clear"><input type="radio" name="rating" value="0"><span>Clear</span></label>
</fieldset>

<!-- Read-only (a show screen): one span per star, data-on on the lit ones. -->
<span class="ntn-rating ntn-rating--readonly" role="img" aria-label="3 of 5 stars">
  <span class="ntn-rating__star" data-on></span><span class="ntn-rating__star" data-on></span><span class="ntn-rating__star" data-on></span><span class="ntn-rating__star"></span><span class="ntn-rating__star"></span>
</span>
```

---

## Card — `ntn-card`

Elements: `__head` `__title` `__sub` `__actions` `__body` `__foot`.
Modifiers: `--flush` (body padding 0, for tables), `--interactive`.

Every `__head` is a band. It paints `--ntn-card-band` (2% ink), is closed by the engraved rule,
and rounds its own top corners. There is no `__head--divided`: every head is divided. A head
that holds only an eyebrow (`<div class="ntn-card__head"><div class="ntn-eyebrow">Tags</div></div>`)
takes a tighter band, so the small label doesn't sit in one sized for a title. Use it where a
subtle label is right, and `__heading > __title` where an eyebrow would get lost.

A tab strip heading a card paints the same band: `.ntn-card > .ntn-tabs:first-child`, or, in a
flush card, `.ntn-card__body > .ntn-tabs:first-child` with its panels as sibling
`role="tabpanel"` sections. The strip's own rule closes the band. Give the strip its padding
yourself. Pill and vertical tabs don't take the band.

Border effects are **not** card modifiers — see **Border effects** below. `ntn-card--glow` and
`ntn-card--processing` remain as shorthands for the two most common cases.

Every card, stat, accordion and modal is lit the same way: a translucent hairline frame
(`--ntn-edge-line-strong`; a card reads `--ntn-card-border`, which is that hairline in dark mode
and `--ntn-border-default` in light, so a card reads as a bordered panel on light surfaces), a dark separation ring, the top-lit sheen (`--ntn-surface-sheen`)
and a lit rim along the top edge. The rim is the host's `::after`, so don't put your own
`::after` on these blocks. Move the light with `--ntn-edge-light-x` / `-y` (default
`50% 0%`, the top centre) and its beam with `--ntn-edge-light-size` (default `200px 200px`,
fixed so every surface lights the same length of edge); set `--ntn-edge-light:
transparent` on one surface to switch it off there. A `--flush` accordion is not a surface, so it
has none of this. A `--flush` card, an accordion and a modal clip their content with
`overflow: clip` (plus a hairline of `overflow-clip-margin`, so the rim still paints), not
`overflow: hidden`.

```html
<section class="ntn-card">
  <header class="ntn-card__head">
    <div>
      <h3 class="ntn-card__title">Requests</h3>
      <p class="ntn-card__sub">Last 30 days</p>
    </div>
    <div class="ntn-card__actions">
      <button class="ntn-icon-btn ntn-icon-btn--sm" aria-label="More"><i class="fa-light fa-ellipsis"></i></button>
    </div>
  </header>
  <div class="ntn-card__body">…</div>
  <footer class="ntn-card__foot">Updated 30 sec ago</footer>
</section>
```

A table always sits in a `ntn-card ntn-card--flush` with its pagination in `__foot`.

## Section — `ntn-section`

Wrapper: `ntn-sections`, with modifier `--split`.
Elements: `__head` `__title` `__meta` `__actions` `__desc` `__body`, plus `__body--bleed`.
Modifiers: `--danger`.

Use sections for several related concerns inside one card, modal or tab panel. Each section is a
heading row, a short description and its content, with no box of its own. Never nest an
`ntn-card` in a tab panel to get this: card, tab and card read as three layers and lose padding.

- **Sections:** related settings that share one surface and one save in the card foot.
- **Separate cards:** independent concerns with their own save or lifecycle, or a page grid.
- **Tabs:** peer views too long to stack. Each panel holds sections, and none repeats the tab's name.

Rhythm: sections are spaced `--ntn-section-gap` (24px, or 16px compact) either side of a
hairline. Inside a card or modal the hairline runs edge to edge, like the head and foot rules.
The first section has no rule above it and the last leaves no gap, so the body's padding is the
only space at either end. Compact density is `data-density="compact"` on the card or any
ancestor; there is no `--compact`.

`ntn-sections` is the wrapper. In a padded card it is the `ntn-card__body` itself. In a flush card
it pads itself with `--ntn-gutter`, so it can be the `role="tabpanel"` element under a tab strip.
Rules and bled tables reach the edge by `--ntn-gutter`, so put the wrapper straight in a card
body, a modal body or a flush card's panel.

Semantics:
- For a section that groups form controls, use `<fieldset class="ntn-section">` with
  `<legend class="ntn-section__head">`, and put `aria-describedby` on the fieldset pointing at
  `__desc`.
- The legend floats so it can take part in the grid. Badges and `__meta` may sit inside it, where
  they join the group's name.
- Buttons never go inside a legend. A fieldset's actions go in `__body`.
- For read-only content such as a table, use `<section class="ntn-section" aria-labelledby>` with
  a real heading as `__title`, one level below the card title. Its `__head` is a `<header>`, so
  `__actions` can hold a "View all" link.

Heading row:
- `__title` is 14px semibold. `__desc` is 13px muted, at most 60ch.
- A badge follows the title, then optional `__meta` text ("8 recovery codes left").
- `__actions` sits at the trailing end. A small button there doesn't make the row taller.
- A section may have no heading row and no `__desc`, for example the only group in a tab panel,
  where a title would repeat the tab's name. Its `__body` is then the first child and starts flush
  with the wrapper's padding. Name the group another way, such as `aria-labelledby` pointing at
  the tab.

`__body--bleed` makes a table bleed to the card's edges. Its band and rules span the card, and
its outer cells line up with the section's text. In the last section it sits on the card's
bottom edge: use a `--flush` card, or a foot, whose rule replaces the last row's. Without the
modifier the table stays inside the content box. Close an inset table with `ntn-table--framed`
(or `--framed-x` / `--framed-top`; see Table).

`--danger` turns the title and the rule above it to the danger tone. Pair it with
`ntn-btn--primary ntn-btn--danger`. There is no red box.

`ntn-sections--split` moves title and description to a left column (`minmax(12rem, 1fr)` against
`2fr`) when the wrapper is wider than 600px. That is a container query on the wrapper, so a split
card in a narrow column stacks too. Every popup opens in the top layer, so the container traps
none of them.

```html
<form class="ntn-card ntn-card--flush">
  <div class="ntn-card__body">
    <div class="ntn-tabs" role="tablist" aria-label="Account" style="padding:var(--ntn-space-3) var(--ntn-gutter) 0">…</div>
    <div class="ntn-tabs__panel ntn-sections" id="security" role="tabpanel" aria-labelledby="security-tab">
      <fieldset class="ntn-section" aria-describedby="pw-desc">
        <legend class="ntn-section__head"><span class="ntn-section__title">Password</span></legend>
        <p class="ntn-section__desc" id="pw-desc">Leave blank to keep the current password.</p>
        <div class="ntn-section__body"><div class="ntn-grid ntn-grid--2">…two ntn-field…</div></div>
      </fieldset>
      <fieldset class="ntn-section" aria-describedby="tfa-desc">
        <legend class="ntn-section__head">
          <span class="ntn-section__title">Two-factor login</span>
          <span class="ntn-badge ntn-badge--success ntn-badge--dot">On</span>
          <span class="ntn-section__meta">8 recovery codes left</span>
        </legend>
        <p class="ntn-section__desc" id="tfa-desc">Sign-ins ask for a code from your authenticator app.</p>
        <div class="ntn-section__body">…</div>
      </fieldset>
      <section class="ntn-section" aria-labelledby="signins">
        <header class="ntn-section__head">
          <h4 class="ntn-section__title" id="signins">Recent sign-ins</h4>
          <div class="ntn-section__actions"><a class="ntn-btn ntn-btn--subtle ntn-btn--sm" href="…">View all</a></div>
        </header>
        <p class="ntn-section__desc">The last three attempts on your account.</p>
        <div class="ntn-section__body ntn-section__body--bleed"><div class="ntn-table">…</div></div>
      </section>
    </div>
  </div>
  <footer class="ntn-card__foot ntn-row ntn-row--end"><button class="ntn-btn ntn-btn--primary ntn-btn--sm">Save changes</button></footer>
</form>
```

## Stat — `ntn-stat`

Elements: `__head` `__label` `__figure` `__value` `__delta` `__caption`.
Delta modifiers: `--down` `--flat` (default is positive/green).

```html
<div class="ntn-stat">
  <div class="ntn-stat__head">
    <span class="ntn-stat__label">Monthly spend</span>
    <span class="ntn-badge ntn-badge--sm">live</span>
  </div>
  <div class="ntn-stat__figure">
    <span class="ntn-stat__value">$24,678.81</span>
    <span class="ntn-stat__delta">+14.06%</span>
  </div>
  <span class="ntn-stat__caption">vs. $21,637.02 last month</span>
</div>
```

## Modal — `ntn-modal`

A native `<dialog>`. Elements: `__head` `__title` `__desc` `__close` `__body` `__foot`.
Modifiers: `--sm` `--lg`. Open with `data-ntn-open="#id"`, close with `data-ntn-close`
(or `dialog.showModal()` / `.close()`).

A dialog taller than the window keeps its head and foot on screen and scrolls its body, so put
the content in `__body`. Head, body and foot may sit straight in the `<dialog>` or inside a
`<form method="dialog">` in it.

```html
<button class="ntn-btn" data-ntn-open="#invite">Send invite</button>

<dialog class="ntn-modal" id="invite">
  <header class="ntn-modal__head">
    <div>
      <h2 class="ntn-modal__title">Invite a teammate</h2>
      <p class="ntn-modal__desc">They will get access to this workspace only.</p>
    </div>
    <button type="button" class="ntn-modal__close" aria-label="Close" data-ntn-close><i class="fa-light fa-xmark"></i></button>
  </header>
  <div class="ntn-modal__body">…</div>
  <footer class="ntn-modal__foot">
    <button class="ntn-btn" data-ntn-close>Cancel</button>
    <button class="ntn-btn ntn-btn--primary">Send invite</button>
  </footer>
</dialog>
```

## Accordion — `ntn-accordion`

Native `<details>`. Elements: `__item` `__panel`. Modifier: `--flush`. The chevron is drawn by CSS.

```html
<div class="ntn-accordion">
  <details class="ntn-accordion__item" open>
    <summary><i class="fa-light fa-key"></i>API keys</summary>
    <div class="ntn-accordion__panel">Keys are scoped to a single project.</div>
  </details>
  <details class="ntn-accordion__item">
    <summary><i class="fa-light fa-shield"></i>Security</summary>
    <div class="ntn-accordion__panel">SSO is available on Enterprise.</div>
  </details>
</div>
```

`ntn-accordion--flush` is the collapsible counterpart of `ntn-sections`: a list with no box of its
own, for a flush card. It has no frame, sheen, ring, lit rim or glass, so the card stays the only
surface. Never put a plain accordion in a tab panel: card, panel and accordion box read as three
layers.
- **Where it goes:** where `ntn-sections` goes. That is the flush card's body, or the
  `role="tabpanel"` element under the card's tab strip. In a padded body it would inset, so don't
  compensate.
- **Rhythm:** summary and panel pad to `--ntn-gutter` inline, so their text lines up with the card
  head, the tab strip and a flush table's outer cells. Item rules are the section rule
  (`--ntn-border-subtle`) and run edge to edge. The first item has no rule (the tab strip or card
  head above closes with its own), and the card's edge or foot closes the last.
- **Content:** the panel stays padded, so close a table inside it with `ntn-table--framed`.

```html
<section class="ntn-card ntn-card--flush">
  <div class="ntn-card__body">
    <div class="ntn-tabs" role="tablist" aria-label="Content health" style="padding:var(--ntn-space-3) var(--ntn-gutter) 0">…</div>
    <div class="ntn-tabs__panel ntn-accordion ntn-accordion--flush" id="by-issue" role="tabpanel" aria-labelledby="by-issue-tab">
      <details class="ntn-accordion__item" open>
        <summary><i class="fa-light fa-image"></i>Images without alt text</summary>
        <div class="ntn-accordion__panel">
          <p>…</p>
          <div class="ntn-table ntn-table--framed">…</div>
        </div>
      </details>
      …
    </div>
  </div>
</section>
```

## Divider — `ntn-divider`

`<hr class="ntn-divider">`, `--vertical` for a stretched rule inside a flex row, or
`<div class="ntn-divider-label">Section</div>` for a labelled rule.

---

## Frame — `ntn-frame`

An app pane set into a shell: a hero screenshot made of real
markup, a product tour, an embedded preview. The shell is sunken (`--ntn-bg-sunken`) with the
raised-surface edge and 8px of padding; `__view` inside it is barely lit (1% ink), framed in the
5% hairline and set in by a dark ring (`--ntn-shadow-well`). Both carry the lit top rim. An
optional `__aside` (a sidebar, a list) sits beside the view on the shell, `--ntn-frame-aside`
wide (220px); below `md` it is hidden. `--fade-bottom` and `--fade-sides` dissolve the frame into
the page (together, the masks intersect). Stand it on `ntn-ambient--floor`, with `ntn-grain` over
the stage.

```html
<div style="position:relative; isolation:isolate; overflow:hidden; padding:24px 24px 96px">
  <div class="ntn-ambient ntn-ambient--floor"></div>
  <div class="ntn-grain" aria-hidden="true"></div>
  <div class="ntn-frame ntn-frame--fade-bottom">
    <nav class="ntn-frame__aside" aria-label="Workspace">…</nav>
    <div class="ntn-frame__view">…</div>
  </div>
</div>
```

## Border effects — `ntn-edge`

A border treatment that composes onto anything — a card, a panel, a toolbar, a button, a bare
div. `ntn-edge` on its own is the default hairline at the standard radius; the modifiers add
the effect. Set your own `border-radius` and the effect follows it.

| Class | Effect |
| --- | --- |
| `ntn-edge` | The raised-surface frame, as on cards: translucent hairline, separation ring, sheen and the lit top rim, at `--ntn-radius-xl`. `--strong` for `--ntn-border-strong` |
| `ntn-edge--glow` | Accent hairline, halo, and a colour bleed from the top edge. The one element on the page you want read first. Replaces the lit rim |
| `ntn-edge--processing` | A light travels the edge and an exterior glow orbits with it. Pair with a `ntn-spinner` or an indeterminate `ntn-progress`; remove the class when the job lands |
| `ntn-edge--shine` | The quiet one: two soft lights drift round the edge half a lap apart, each with a faint halo. Ambient rather than a state, so it can stay on — a prompt bar, a hero panel. Needs one `ntn-edge__shine` child. Replaces the lit rim (its halos are the host's pseudo-elements) |

```html
<div class="ntn-edge ntn-edge--processing" style="padding:20px">…</div>
<button class="ntn-btn ntn-edge--glow">Upgrade</button>
<section class="ntn-card ntn-card--processing">…</section>   <!-- card shorthand -->
<div class="ntn-edge ntn-edge--shine">
  <span class="ntn-edge__shine" aria-hidden="true"></span>   <!-- the ring the lights ride in -->
  …
</div>
```

Processing reads one registered angle (`--ntn-spin`), animated on the host and inherited by
its ring, so the light and the glow never drift apart. Shine's lights follow the border box
(`offset-path`), so they keep an even pace on any shape; tune them with `--ntn-shine-speed`,
`-length`, `-thickness`, `-head`, `-color` and `-glow`. Where `offset-path` is unsupported,
shine falls back to the plain hairline. Under `prefers-reduced-motion` processing settles to a
static halo and the shine lights stop where they are. The same setting makes every block's
entrance (menus, popovers, tooltips, modals, accordion panels) fade without rising; see
`brand.md` "Motion".

## Glass — `ntn-glass` · Ambient — `ntn-ambient`

Opt-in translucent surfaces for a page that sits over artwork or a gradient. Without something
behind them they just look like ordinary cards, so pair them with `ntn-ambient` or your own
backdrop.

| Class | Effect |
| --- | --- |
| `ntn-glass` | On a `ntn-card`, `ntn-stat`, `ntn-accordion` or `ntn-sidebar`: that surface turns translucent and blurred, with a lit top edge. On any other element: every such surface inside it does. A `--flush` accordion is not a surface: it shows its card's glass. Table heads and the sidebar brand inside turn to a faint tint. Nested surfaces keep the tint but drop the second blur and shadow |
| `ntn-glass--flat` | With `ntn-glass`: no lit top edge, for that element and everything inside. Use it over the plain `ntn-ambient` glow; keep the edge over a photo |
| `ntn-glass--clear` | With `ntn-glass`: a thinner fill, for that element and everything inside. Use it over a quiet backdrop where more of the artwork should show |
| `ntn-glass--frosted` | With `ntn-glass`: a denser fill, for that element and everything inside. Use it where text sits over a busy, full-strength photo |
| `ntn-ambient` | The backdrop: a static accent glow behind the top of the app that fades into the canvas. First child of `.ntn-app`, or of a panel with `position: relative; isolation: isolate; overflow: hidden`. Add artwork with a root-relative URL: `--ntn-background-image` at full strength (when everything on it is glass), or `--ntn-ambient-image` dimmed and faded (when text also sits on it) |
| `ntn-ambient--bottom` `--left` `--right` | Move the glow's band to that edge. The default, with no class, is the top |
| `ntn-ambient--top-left` `--top-right` `--bottom-left` `--bottom-right` | The band becomes a square in that corner, fading out radially |
| `ntn-ambient--center` | A round spotlight in the middle, `--ntn-ambient-size` across: behind a hero or a sign-in card |
| `ntn-ambient--success` `--warning` `--danger` `--info` `--neutral` | Tint the glow. The default is the accent. Combine with a placement |
| `ntn-ambient--floor` | A lit stage instead of a glow: the canvas brightens toward the bottom edge (to `--ntn-ambient-floor`), and a vignette anchored at the bottom centre pulls the sides back. Put a hero, a framed pane (`ntn-frame`) or a sign-in card on it, with room below for the light to pool |
| `ntn-grain` | Film noise over its positioned parent: `<div class="ntn-grain" aria-hidden="true"></div>`. Overlay-blended, so it adds texture without a tint; it sits over the parent's content and lets every click through. Strength: `--ntn-grain-opacity`. Gone under reduced transparency and forced colours |

The `--ntn-ambient-image` follows the band, and `--ntn-background-image` anchors to the same side.
Stack several ambients for more than one light. Each later one adds its own band, and only the
first draws `--ntn-background-image`.

```html
<div class="ntn-app ntn-glass">          <!-- the whole app: sidebar and every card -->
  <div class="ntn-ambient"></div>
  <aside class="ntn-sidebar">…</aside>
  …
</div>

<section class="ntn-card ntn-glass">…</section>   <!-- one card over a hero image -->

<div style="position:relative; isolation:isolate; overflow:hidden">   <!-- any positioned, isolated stage -->
  <div class="ntn-ambient ntn-ambient--floor"></div>   <!-- the lit floor -->
  <div class="ntn-grain" aria-hidden="true"></div>     <!-- grain over everything -->
  …
</div>

<div class="ntn-app ntn-glass">          <!-- two lights: accent top left, info bottom right -->
  <div class="ntn-ambient ntn-ambient--top-left"></div>
  <div class="ntn-ambient ntn-ambient--bottom-right ntn-ambient--info"></div>
  …
</div>
```

Inputs, buttons, badges, menus, popovers and modals stay solid. Glass falls back to solid under
`prefers-reduced-transparency`, and the sidebar does too as the phone drawer. Tune it with
`--ntn-glass-bg` (and `--ntn-glass-bg-clear` / `--ntn-glass-bg-frosted`, the modifiers' fills),
`--ntn-surface-sheen` (the faint top-lit glow every raised surface carries in dark mode, `none` in light),
`--ntn-glass-highlight` (the 1px lit top edge), `--ntn-glass-shadow` and
`--ntn-glass-blur`; the backdrop with `--ntn-background-image`, `--ntn-ambient-image`,
`--ntn-ambient-opacity`, `--ntn-ambient-size` (the band's depth from its edge) and
`--ntn-ambient-glow` (any colour, ideally translucent: the accent's is 35%). Keep the backdrop static: blur over a moving one re-renders every frame.

## Gradient — `ntn-gradient`

A wash that composes onto any surface: card, stat, accordion, modal, sidebar or a bare div. A tone
fades from the top edge to transparent, over the surface's own background, so it fades into a
solid card and into glass alike.

| Class | Effect |
| --- | --- |
| `ntn-gradient` | The wash, in the accent's soft tint, fading out over `--ntn-gradient-size` (160px) |
| `ntn-gradient--success` `--warning` `--danger` `--info` `--neutral` | Wash in that tone instead |
| `ntn-gradient--strong` | Start from the tone's deeper colour (30% instead of 14%) |
| `ntn-gradient--full` | Fade over the whole height instead of the fixed depth |
| `ntn-gradient--line` | Draw the border in the tone's hairline colour |

```html
<!-- A dashboard: quiet neutral cards, and the one that needs attention -->
<section class="ntn-card ntn-gradient ntn-gradient--neutral">…</section>
<section class="ntn-card ntn-gradient ntn-gradient--danger ntn-gradient--strong ntn-gradient--line">…</section>
```

The fixed depth keeps a row of cards of different heights matching at the top; use `--full` for
one long fade. Wash in any colour with `--ntn-gradient-color` (and `--ntn-gradient-strong`,
`--ntn-gradient-line` for the modifiers). On an `ntn-edge--glow` card the wash replaces the glow's
colour bleed; the border and halo stay. An interactive card's hover border still wins over `--line`.

## Tones

Every toned block offers the same set: `--primary` (the accent), `--success`, `--warning`,
`--danger`, `--info` and `--neutral`. Each block has one default that needs no modifier:

| Block | Default | Note |
|---|---|---|
| `ntn-badge` | neutral | |
| `ntn-alert` | info | state it anyway with `--info` |
| `ntn-progress` | primary | |
| `ntn-btn` | primary | neutral is the default emphasis with no tone; tones combine with an emphasis |
| `ntn-ambient` | primary | tints the glow |
| `ntn-gradient` | primary | tints the wash |
| `ntn-toast` | neutral | the four statuses add an icon |

Avatar status names a presence, not a tone: `--online` (success), `--busy` (danger), `--away`
(warning), and offline (neutral) by default.

## Badge — `ntn-badge`

Modifiers: `--neutral` (default) `--primary` `--success` `--warning` `--danger` `--info` · `--dot` (leading status dot)
· `--sm` · `--count` (numeric pill) · `--processing` (work in flight:
a light sweeps round the hairline and a sheen crosses the label, then rests). Text is a
lowercase noun. A `--processing` badge wraps its text in `__label`, so the sheen clips to the
letters; set `--ntn-badge-ring-opacity` (0.4) for a stronger ring. Under reduced motion the ring
and the label stand still. Remove the modifier when the work lands.

```html
<span class="ntn-badge ntn-badge--success ntn-badge--dot">active</span>
<span class="ntn-badge ntn-badge--danger">failed</span>
<span class="ntn-badge ntn-badge--count">12</span>
<span class="ntn-badge ntn-badge--processing"><span class="ntn-badge__label">Working…</span></span>
```

## Alert — `ntn-alert`

Elements: `__body` `__title` `__text` `__actions`. Modifiers: `--success` `--warning`
`--danger` `--primary` `--info` `--neutral` · `--banner` (full-bleed, square). Default tone is info; state it with `--info`.
Dismiss with `data-ntn-dismiss`.

```html
<div class="ntn-alert ntn-alert--warning" role="status">
  <i class="fa-light fa-triangle-exclamation"></i>
  <div class="ntn-alert__body">
    <div class="ntn-alert__title">Usage is at 92% of the plan limit</div>
    <div class="ntn-alert__text">Requests are throttled above 100%.</div>
  </div>
  <div class="ntn-alert__actions">
    <button class="ntn-btn ntn-btn--sm">Upgrade now</button>
    <button class="ntn-icon-btn ntn-icon-btn--sm" aria-label="Dismiss" data-ntn-dismiss><i class="fa-light fa-xmark"></i></button>
  </div>
</div>
```

## Toast — `ntn-toast` · `ntn-toaster`

A short notice about something that just happened ("Post published", "Couldn't save"). It
stacks in a corner and leaves on its own. Use an alert for anything that must stay on the page,
and a modal for anything the user must decide.

Call `toast()` from `nocturne.js`. Don't write toasts by hand: the function builds the markup,
the region, the timer and the announcements.

```js
import { toast } from '@homestar9/nocturne-ui/js';

toast('Draft saved');                                      // neutral, top-end, 4s
toast({ title: 'Post published', message: '“Spring launch” is live.', tone: 'success' });
const t = toast({ message: 'Uploading…', duration: 0 });   // stays until dismissed
t.close();
```

**Options**
- `message`, `title`: plain text, set as text, so user data is safe in them.
- `tone`: `neutral` (default), `primary`, `success`, `warning`, `danger` or `info`. The four
  statuses add an icon; turn it off with `icon: false`.
- `duration`: in ms, default `4000`. `0` keeps the toast until it is dismissed.
- `dismissible`: default `true`, which draws the close button.
- `placement`: `top-end` (default), `top-start`, `top-center`, `bottom-end` or `bottom-start`.

**Behaviour**
- **Regions.** Each placement has one region, created on first use. Importing the module creates
  nothing.
- **Order.** The newest toast sits nearest the edge. At most 5 show at once; the oldest is
  dropped.
- **Stacking.** The region opens in the top layer. While a modal is open the toast mounts inside
  it, because everything outside a modal is inert. If the modal closes, its toasts move to the
  page.
- **Timer.** Hover or keyboard focus pauses it. Escape closes the focused toast and leaves the
  modal open. Focus returns to where it was.
- **Announcements.** Each toast is announced once, through a hidden polite live region, or an
  assertive one for `danger`. The toasts themselves are not live regions.
- **Event.** Closing fires `ntn:toastclose` with `detail.reason`: `timeout`, `dismiss`, `api`
  (`close()`), or `overflow` (dropped by the cap).
- **Icons.** They come from `configure({ icon })`, under the keys `close`, `success`, `warning`,
  `danger` and `info`.
- **Reduced motion.** The toast fades in and out, and the timer line is hidden.

The markup `toast()` builds, for reference and for server-rendered flashes. A hand-written toast
does nothing on its own, so put it in an `ntn-toaster` with `aria-live="polite"`:

```html
<section class="ntn-toaster" data-ntn-placement="top-end" aria-live="polite" aria-label="Notifications">
  <div class="ntn-toast ntn-toast--success">
    <i class="fa-light fa-circle-check ntn-toast__icon" aria-hidden="true"></i>
    <div class="ntn-toast__body">
      <div class="ntn-toast__title">Post published</div>
      <div class="ntn-toast__message">“Spring launch” is live on the site.</div>
    </div>
    <button type="button" class="ntn-toast__close" aria-label="Dismiss"><i class="fa-light fa-xmark"></i></button>
    <div class="ntn-toast__timer"></div>
  </div>
</section>
```

Elements: `__icon` `__body` `__title` `__message` `__close` `__timer`. Modifiers: `--neutral`
(default) `--primary` `--success` `--warning` `--danger` `--info`. State: `data-ntn-paused` (the
timer line stops), `data-ntn-leaving` (the exit). `--ntn-toast-duration` sets the timer line's
length.

## Tooltip — `ntn-tooltip`

CSS only — wraps the trigger; opens on hover **and** keyboard focus after a 90 ms delay, so a
pointer crossing a toolbar stays quiet. Elements: `__bubble` `__title` `__text` `__key`.
Bubble modifiers: `--bottom` `--left` `--right` (placement) · `--start` `--end` (align to the
trigger's edge instead of its centre) · `--wrap` (a sentence, max 232px). The arrow is drawn
from the bubble's own surface, so a theme change carries it.

Never put anything interactive in a bubble — it is `pointer-events: none`. Give it
`role="tooltip"`, and keep it out of an `overflow: hidden` ancestor (a `.ntn-card--flush` clips;
a plain card does not).

```html
<span class="ntn-tooltip">
  <button class="ntn-icon-btn ntn-icon-btn--sm" aria-label="Retention policy"><i class="fa-light fa-circle-info"></i></button>
  <span class="ntn-tooltip__bubble ntn-tooltip__bubble--wrap" role="tooltip">
    <span class="ntn-tooltip__title">Retention</span>
    <span class="ntn-tooltip__text">Events older than 30 days are rolled up hourly.</span>
  </span>
</span>
```

## Progress — `ntn-progress`

Elements: `__head` `__label` `__value` `__track` `__fill`. Modifiers: `--sm` `--lg`
`--success` `--warning` `--danger` `--info` `--neutral` `--indeterminate`.
Set the level with `data-value` (and optional `data-max`) on `__fill`; `nocturne.js` applies it.

```html
<div class="ntn-progress">
  <div class="ntn-progress__head">
    <span class="ntn-progress__label">Storage</span>
    <span class="ntn-progress__value">82k / 120k</span>
  </div>
  <div class="ntn-progress__track"><div class="ntn-progress__fill" data-value="68"></div></div>
</div>
```

## Spinner — `ntn-spinner`

`--lg` for 24px. Wrap with `ntn-loading` for a labelled spinner.

```html
<span class="ntn-loading"><span class="ntn-spinner"></span>Loading invoices</span>
```

## Avatar — `ntn-avatar` · `ntn-avatars`

Modifiers: `--xs` `--sm` `--lg` `--xl` `--ring` `--unknown`. Status dot: `__status` with
`--online` `--busy` `--away`. Overlapping group: `ntn-avatars`, overflow via `__more`.

```html
<span class="ntn-avatar">MR<span class="ntn-avatar__status ntn-avatar__status--online"></span></span>
<span class="ntn-avatar ntn-avatar--lg"><img src="/u/12.jpg" alt="Michael Reyes"></span>

<span class="ntn-avatars">
  <span class="ntn-avatar ntn-avatar--sm">MR</span>
  <span class="ntn-avatar ntn-avatar--sm">JT</span>
  <span class="ntn-avatars__more">+4</span>
</span>
```

**A colour per person.** By default every avatar is the accent gradient. To tell people apart,
set `--ntn-avatar-hue` (0–359) inline. The kit keeps the lightness and chroma, tuned per mode,
and draws dark ink on every hue. Mono sets the chroma to 0, so these avatars turn grey there.
Without the property nothing changes.

```html
<span class="ntn-avatar" style="--ntn-avatar-hue: 235">AL</span>        <!-- server-rendered -->
<span class="ntn-avatar" data-ntn-avatar-name="Ada Lovelace">AL</span>   <!-- nocturne.js hashes the name -->
```

`avatarHue(name)` (exported by `nocturne.js`) is the hash, so the same name gets the same colour
everywhere: `h = (h × 31 + c) mod 360` over the name's **UTF-16 code units** `c`, from `h = 0`. A
server-side twin must hash the same units (JavaScript's `charCodeAt`, Java's `charAt`). Check it
against these vectors:

| Name | Hue |
| --- | --- |
| `""` | 0 |
| `A` | 65 |
| `Ada Lovelace` | 235 |
| `Grace Hopper` | 356 |
| `Zoë` | 166 |
| `😀` | 259 |

**No person** (deleted, system, unassigned): `--unknown` is a flat neutral disc. Label it, since
the `?` means nothing to a screen reader:

```html
<span class="ntn-avatar ntn-avatar--unknown" role="img" aria-label="Unknown user">?</span>
```

---

## Table — `ntn-table`

A wrapper block; `table`, `th`, `td` are styled by tag. Cell classes: `__num` (right-aligned
mono; on the column's `th` it right-aligns the header and keeps the header font), `__primary` (emphasised first column), `__actions` (right-aligned button cell),
`__empty` (empty-state cell). A row header (`<th scope="row">` in `<tbody>`, the cell that names
its row) is drawn as a body cell with the `__primary` emphasis, so it needs no class.
Modifiers: `--bevel`, `--striped`; they combine
(`ntn-table ntn-table--bevel ntn-table--striped`). A table set inside padded content (a section
without `__body--bleed`, a padded card or modal body) can take a frame in the card's border
colour (`--ntn-card-border`). `--framed` draws all four sides with rounded corners, and the
last row drops its rule. `--framed-x` draws only the sides, so the head band and the last row's
rule close it. `--framed-top` draws a rule over the head band. Prefer `--framed`. A flush or
bled table needs no frame, because the card is its frame. For a denser table, put
`data-density="compact"` on the `.ntn-table` (see Density).
The header row is a filled band (`--ntn-table-head-fill`, a wash darker than the surface: 10% black
in light mode, 20% in dark) with a stronger rule under it (`--ntn-table-rule`, `#9494949c` in light mode), so it separates
the table from whatever sits above it.
A `<tfoot>` row, or a `ntn-card__foot` placed right after the `.ntn-table`, opens on that same
rule, and the last body row drops its own rule so two lines never stack. In a `--bevel` table
the rule is `--ntn-table-head-rule`.

- `--bevel` raises that band. A two-stop gradient lit from above, like a button face (`--ntn-table-head-bg`, translucent white at the top to translucent black at the foot), lays over the head fill. Each
  head cell gets a lit left edge (`--ntn-table-head-hi`), a shaded right edge
  (`--ntn-table-head-lo`) and a closing rule (`--ntn-table-head-rule`), and the labels are
  semibold. Inside `ntn-glass` the band keeps the glass tint, and only the cell edges draw.
- `--striped` alternates two fills: odd rows (`--ntn-table-stripe-odd`) sit a step darker than
  even ones (`--ntn-table-stripe`). A 1px rule (`--ntn-table-row-rule`, a highlight line in light
  mode) divides every row. Hover takes a stronger fill (`--ntn-table-row-hover`) so it reads over
  both stripes, and `aria-selected` wins over all three. Reach for it on long, number-heavy lists, and leave it off when rows carry
  badges and avatars. It replaces `--zebra`, which is gone.
Sortable headers carry `aria-sort="none|ascending|descending"`. Selection uses
`data-ntn-select-all` on the header checkbox; rows get `aria-selected` from `nocturne.js`.

**The card is the component wrapper.** A table is assembled from five parts, in this order —
all but the table itself optional:

| Part | Class | Holds |
| --- | --- | --- |
| Header | `ntn-card__head` | Title (+ count badge), `__sub`, right-side actions |
| Toolbar | `ntn-toolbar` | `__start` (toggle-group filter) · `__end` (search, Filters button) |
| Filter form | `ntn-filters` | Selects, `__actions`, `__applied` filter tags — starts `hidden` |
| Table | `ntn-table` | The rows |
| Footer | `ntn-card__foot` | `ntn-pager` |

Add `data-ntn-paginate="10"` to the `.ntn-table` and `nocturne.js` runs client-side paging,
text search and tag filtering over the rows already in the DOM (see **JS hooks**). Leave it
off and the markup is static.

```html
<section class="ntn-card ntn-card--flush" data-ntn-table-scope>
  <header class="ntn-card__head">
    <div class="ntn-card__heading">
      <h3 class="ntn-card__title">Team members <span class="ntn-badge ntn-badge--primary ntn-badge--sm">14 users</span></h3>
      <p class="ntn-card__sub">Manage who has access to this workspace.</p>
    </div>
    <div class="ntn-card__actions">
      <button class="ntn-btn ntn-btn--sm"><i class="fa-light fa-download"></i>Export</button>
      <button class="ntn-btn ntn-btn--primary ntn-btn--sm"><i class="fa-light fa-user-plus"></i>Add member</button>
    </div>
  </header>

  <div class="ntn-toolbar ntn-toolbar--divided">
    <div class="ntn-toolbar__start">
      <div class="ntn-toggle-group ntn-toggle-group--sm">
        <button class="ntn-toggle-group__btn" aria-pressed="true" data-ntn-filter-tag="all">All</button>
        <button class="ntn-toggle-group__btn" aria-pressed="false" data-ntn-filter-tag="admin">Admins</button>
      </div>
    </div>
    <div class="ntn-toolbar__end">
      <div class="ntn-search ntn-search--sm ntn-toolbar__search">
        <i class="fa-light fa-magnifying-glass"></i>
        <input type="search" placeholder="Search members" data-ntn-table-search>
      </div>
      <button class="ntn-btn ntn-btn--sm" data-ntn-reveal="#member-filters" aria-expanded="false">
        <i class="fa-light fa-filter"></i>Filters<span class="ntn-badge ntn-badge--count">2</span>
      </button>
    </div>
  </div>

  <div class="ntn-filters" id="member-filters" hidden>
    <label class="ntn-select ntn-select--sm ntn-filters__field">
      <span class="ntn-select__label">Status</span>
      <span class="ntn-select__control"><select><option>Any status</option></select></span>
    </label>
    <div class="ntn-filters__actions">
      <button class="ntn-btn ntn-btn--subtle ntn-btn--sm">Clear all</button>
      <button class="ntn-btn ntn-btn--secondary ntn-btn--sm">Apply filters</button>
    </div>
    <div class="ntn-filters__applied">
      <span class="ntn-filter-tag">Status: Active<button class="ntn-filter-tag__remove" aria-label="Remove"><i class="fa-light fa-xmark"></i></button></span>
    </div>
  </div>

  <div class="ntn-table" data-ntn-paginate="10">
    <table>
      <thead>
        <tr>
          <th><label class="ntn-check"><input type="checkbox" data-ntn-select-all></label></th>
          <th>Member</th>
          <th aria-sort="descending">Last active<i class="fa-light fa-arrow-down"></i></th>
          <th class="ntn-table__num">Spend</th>
          <th class="ntn-table__actions">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr data-tags="owner">
          <td><label class="ntn-check"><input type="checkbox"></label></td>
          <td class="ntn-table__primary">Michael Reyes</td>
          <td>2 hours ago</td>
          <td class="ntn-table__num">$1,204.55</td>
          <td class="ntn-table__actions">
            <button class="ntn-icon-btn ntn-icon-btn--sm" aria-label="More"><i class="fa-light fa-ellipsis"></i></button>
          </td>
        </tr>
        <tr data-ntn-table-empty hidden>
          <td colspan="5" class="ntn-table__empty">No members match those filters.</td>
        </tr>
      </tbody>
    </table>
  </div>
  <footer class="ntn-card__foot">
    <div class="ntn-pager">…</div>
  </footer>
</section>
```

## Toolbar — `ntn-toolbar` · Filter form — `ntn-filters`

Toolbar elements: `__start` `__end` `__search`. Modifier: `--divided` (rule underneath — use it
whenever a table follows). The toolbar is its own band: it carries padding on all four sides.
Filter-form elements: `__field` `__actions` `__applied`, plus `ntn-filter-tag` /
`ntn-filter-tag__remove` for an applied filter. Both live inside the table's card, but work
above any content block. The filter form is revealed by a button carrying
`data-ntn-reveal="#id"`, and drops its own top rule when it follows a `--divided` toolbar.

## Upload — `ntn-dropzone` · `ntn-file`

The look of an upload, with no engine assumed. Nocturne bundles no upload library: drive these
from Dropzone, Uppy or a plain form.

**Drop area.** A `<label class="ntn-dropzone">` with a file input inside it. The kit stretches
the input invisibly over the label, so click-to-browse and dropping files on it work with no JS,
and the label draws the focus ring.

- Elements: `__icon` (a disc holding an `<i>`), `__title`, `__hint` (limits and accepted types).
- Modifier: `--inline`, a single line for a tight form.
- State: `data-ntn-dragover` while files are held over it. `aria-disabled="true"` also needs
  `disabled` on the input.

```html
<label class="ntn-dropzone" data-ntn-dropzone>
  <input type="file" name="files" multiple accept="image/*,application/pdf">
  <span class="ntn-dropzone__icon"><i class="fa-light fa-cloud-arrow-up"></i></span>
  <span class="ntn-dropzone__title">Drop files here or click to browse</span>
  <span class="ntn-dropzone__hint">PNG, JPG or PDF, up to 10 MB each</span>
</label>
```

**`data-ntn-dropzone`** (optional, `nocturne.js`):
- **Drag-over state.** It sets `data-ntn-dragover` while files are dragged over the area. Enters
  and leaves are counted, so moving over a child doesn't flicker it. Only drags that carry files
  count.
- **`ntn:files`.** It fires `ntn:files` with `detail.files` (an array of `File`) on a drop or a
  pick.

An upload library that runs its own drag handling (Dropzone) doesn't need the attribute. Toggle
`data-ntn-dragover` from the library's `dragenter` / `dragleave` / `drop` events instead, and
leave out the input if the library adds its own.

**File rows.** `ntn-file-list` (a `<ul>`) of `ntn-file` rows.

- Elements: `__thumb` (an `<img>`, or a span holding an icon), `__name`, `__meta` (size and
  status), `__actions` (icon buttons), `__progress` (an `ntn-progress--sm`) and `__error`.
- State: `data-ntn-state` on the row.
  - `uploading`: the only state that shows `__progress`.
  - `done`
  - `error`: the only state that shows `__error`, and it tints the row danger.
  - No state means a file already stored.
- An engine's template can therefore always carry both the progress bar and the error.

```html
<ul class="ntn-file-list">
  <li class="ntn-file" data-ntn-state="uploading">
    <img class="ntn-file__thumb" src="…" alt="">
    <span class="ntn-file__name">launch-hero.png</span>
    <span class="ntn-file__meta">2.4 MB</span>
    <div class="ntn-file__actions">
      <button class="ntn-icon-btn ntn-icon-btn--sm" type="button" aria-label="Remove launch-hero.png"><i class="fa-light fa-trash"></i></button>
    </div>
    <div class="ntn-progress ntn-progress--sm ntn-file__progress">
      <div class="ntn-progress__track"><div class="ntn-progress__fill" style="width: 45%"></div></div>
    </div>
    <span class="ntn-file__error" role="alert"></span>
  </li>
</ul>
```

With Dropzone, use this row as `previewTemplate`:
- Put `data-dz-thumbnail` on the `<img>`, `data-dz-name` on `__name`, `data-dz-size` on
  `__meta`, `data-dz-uploadprogress` on `__fill` and `data-dz-errormessage` on `__error`.
- Set `data-ntn-state` from the `sending` / `success` / `error` events.

## Date & range picker — `ntn-daterange`

Elements: `__trigger` `__value` `__caret` `__panel` `__row` `__presets` `__preset` `__cals`
`__cal` `__foot` `__summary` `__actions`. Modifiers: `--xs` `--sm` `--lg` `--block`.
`__row` must wrap `__presets` + `__cals` — the panel is a column, and that row is what
sets its width. Ship the panel `hidden` (the no-JS state). `nocturne.js` makes it a
`popover="manual"`, so it opens in the **top layer**: no `overflow` ancestor clips it, and inside
a modal it sits above the dialog. It is placed under the trigger (`data-ntn-placement` on the
panel, default `bottom-start`), flips above near the bottom of the window, follows the trigger on
scroll, and gets `__panel--narrow` (chip presets, one month) when it cannot fit the window.

The two month grids are rendered by `nocturne.js` — write the shell only. Selection is
draft-first: presets and clicks change nothing outside the panel until **Apply**, which fires
`ntn:daterangechange` with `{ start, end }` as `YYYY-MM-DD` (and `startDate` / `endDate` as
`Date`s). Cancel, Escape, or a click outside reverts.

**Instant commit.** `data-ntn-commit="instant"` on the root drops the draft step: a preset click
commits at once, a range commits on its second day click, and a single date on its day click. A
commit is the one Apply makes (`ntn:daterangechange`, then a bubbling `change`, then the panel
closes), so the footer can leave Apply out; the picker works with it or without. Escape or a click
outside still drops a half-picked range (one day clicked). Keep the default draft mode for a date
with a time input, which would close before the time is set.

Each month heading's year is a number input that reads as plain text (`__year`, drawn by
`nocturne.js`; only the pointer cursor hints at it). Clicking it shows a small field: type a year,
or step it with `↑` `↓` or the spin buttons, and the month jumps there. `Esc` puts the year back,
`↵` keeps it; neither closes the panel. Its `input` and `change` never reach the picker or a form,
since it moves the view rather than the value. It stays within the `data-ntn-min` / `data-ntn-max`
years (a century either side of today otherwise). Locales whose heading isn't a Gregorian year in
Latin digits (Thai, Persian, Arabic, Japanese-era) keep a plain heading.

Set the initial range with `data-ntn-start` / `data-ntn-end`; bound it with `data-ntn-min` /
`data-ntn-max`. Preset keys on `data-ntn-range`: a plain number (last N days, ending today),
`today`, `yesterday`, `month`, `last-month`, `ytd`.

Presets count back from today, or from `data-ntn-max` when that day is before today (data that ends
yesterday, or a report imported last week). The whole window moves rather than being clipped: with
`data-ntn-max="2026-06-30"`, `7` is 24–30 June, `today` is 30 June, `yesterday` 29 June, `month`
1–30 June, `last-month` May and `ytd` 1 January–30 June. A preset button is pressed when the
draft equals its anchored range. A max of today or later leaves today as the anchor.

**Single date.** Add `data-ntn-single` to the root (and `ntn-daterange--single` for the tighter
padding), ship one `__cal`, and drop the preset column. A click sets start and end to the same
day; the event still carries both, so consumers read one shape either way.

**Single date + time.** Keep `data-ntn-single` and add `data-ntn-time="09:30"` plus a time input
in the footer:

```html
<label class="ntn-daterange__time">
  <span>Time</span>
  <input type="time" value="09:30" step="900" data-ntn-daterange-time>
</label>
```

The event detail then carries `time`, `startISO` and `endISO` (`2026-10-02T09:30`) alongside the
plain dates. There is no range + time variant — two times in one popover is a form, not a picker.
The input's value stays 24-hour `HH:MM`; the trigger shows the time the user's locale writes it
(`2:05 PM` in en-US, `14:05` in en-GB).

**Clear.** A `data-ntn-daterange-clear` button in `__actions` commits an empty value at once
(time included) and fires `ntn:daterangechange` with `start`, `end`, `time`, `startISO` and
`endISO` all `null`. Use it for optional dates (publish, expiry):

```html
<button class="ntn-btn ntn-btn--subtle ntn-btn--sm" type="button" data-ntn-daterange-clear>Clear</button>
```

**Forms.** `data-ntn-name="x"` on the root keeps hidden inputs in step with the committed value,
as the combobox does: `x` is the ISO start (`2026-10-02`, or `2026-10-02T09:30` with a time) and,
for a range, `x-end` the ISO end. Both are `""` when empty. Every commit also fires a bubbling
`change`, and a form `reset` restores the first-rendered value.

**Set from code.** The `data-ntn-start` / `data-ntn-end` / `data-ntn-time` attributes always hold
the committed value. Change them and call `refresh(root)`, or:

```js
import { setDateRange } from '@homestar9/nocturne-ui/js';
setDateRange(root, { start: '2026-09-01', end: new Date(2026, 8, 20) }); // ISO strings or Dates
setDateRange(root, { time: '17:45' });   // a part left out is kept
setDateRange(root, { start: null });     // null clears
```

Either way the trigger and the form inputs redraw, and no event fires (like setting an input's
value).

```html
<div class="ntn-daterange" data-ntn-daterange data-ntn-start="2026-09-01" data-ntn-end="2026-09-20">
  <button class="ntn-daterange__trigger" type="button" aria-expanded="false">
    <i class="fa-light fa-calendar-range"></i>
    <span class="ntn-daterange__value" data-ntn-daterange-label data-ntn-placeholder="All time"></span>
    <i class="fa-light fa-chevron-down ntn-daterange__caret"></i>
  </button>
  <div class="ntn-daterange__panel" hidden>
    <div class="ntn-daterange__row">
      <div class="ntn-daterange__presets">
        <button type="button" class="ntn-daterange__preset" data-ntn-range="7">Last 7 days</button>
        <button type="button" class="ntn-daterange__preset" data-ntn-range="30">Last 30 days</button>
        <button type="button" class="ntn-daterange__preset" data-ntn-range="month">This month</button>
      </div>
      <div class="ntn-daterange__cals">
        <div class="ntn-daterange__cal" data-ntn-cal="0"></div>
        <div class="ntn-daterange__cal" data-ntn-cal="1"></div>
      </div>
    </div>
    <footer class="ntn-daterange__foot">
      <span class="ntn-daterange__summary" data-ntn-daterange-summary></span>
      <div class="ntn-daterange__actions">
        <button class="ntn-btn ntn-btn--subtle ntn-btn--sm" type="button" data-ntn-daterange-cancel>Cancel</button>
        <button class="ntn-btn ntn-btn--primary ntn-btn--sm" type="button" data-ntn-daterange-apply>Apply</button>
      </div>
    </footer>
  </div>
</div>
```

## Toggle group — `ntn-toggle-group`

Segmented control for picking a value: the left-hand filter in a table toolbar, a range switch
above a chart, a list/grid view switch. If each option shows different content, use tabs.
Element: `__btn`. Modifiers: `--xs` `--sm` `--lg` `--pill`. State lives on `aria-pressed`; the group is
exclusive unless it carries `data-multi`. `nocturne.js` moves the pressed state and fires
`ntn:toggle`.

`--pill` draws the pressed button as a raised pill on a recessed track, the same look as
`ntn-tabs--pill`, and `nocturne.js` slides one pill between choices (it sets `--ntn-toggle-x/-w`
and flags the group `data-ntn-ink`; without the script the pressed button is the pill). Single
choice only: on a `data-multi` group each pressed button keeps its own pill and nothing slides.
It combines with the sizes and stays that size's control height, down to 32px (a 24px button
inside the track).

```html
<div class="ntn-toggle-group">
  <button class="ntn-toggle-group__btn" aria-pressed="true">12 months</button>
  <button class="ntn-toggle-group__btn" aria-pressed="false">30 days</button>
  <button class="ntn-toggle-group__btn" aria-pressed="false">7 days</button>
</div>
```

---

## Navbar — `ntn-navbar`

Elements: `__brand` `__mark` `__center` `__right`. Sticky, blurred, 56px.

```html
<header class="ntn-navbar">
  <div class="ntn-navbar__brand"><span class="ntn-navbar__mark"><i class="fa-light fa-cube"></i></span>Cortex Labs</div>
  <div class="ntn-navbar__center"><div class="ntn-search">…</div></div>
  <div class="ntn-navbar__right">
    <button class="ntn-icon-btn" aria-label="Notifications"><i class="fa-light fa-bell"></i></button>
    <span class="ntn-avatar ntn-avatar--sm">MR</span>
  </div>
</header>
```

## Sidebar — `ntn-sidebar`

Elements: `__brand` `__mark` `__brand-text` `__name` `__meta` `__nav` `__group` `__section`
`__item` `__label` `__sub` `__foot`. Active item: `aria-current="page"`. Collapse to the 56px rail with
`data-collapsed` on the block — toggle it via `data-ntn-toggle=".ntn-sidebar"`.
Wrap item text in `__label` so the rail can hide it (a bare direct-child `<span>` still works).

At 720px and below the sidebar becomes an off-canvas **drawer**, and the rail is off. The same
`data-ntn-toggle` then sets `data-open` to slide it in. Put an empty `<div class="ntn-sidebar__scrim">`
straight after the `<aside>` to dim the page behind it. `nocturne.js` moves focus to the current
item, sets `aria-expanded` on the toggle, and closes the drawer on Escape or a scrim click,
returning focus to the toggle. Without the script, set `data-open` yourself.

```html
<aside class="ntn-sidebar">
  <div class="ntn-sidebar__brand">
    <span class="ntn-sidebar__mark"><i class="fa-light fa-cube"></i></span>
    <span class="ntn-sidebar__brand-text">
      <span class="ntn-sidebar__name">Cortex Labs</span>
      <span class="ntn-sidebar__meta">Pro workspace</span>
    </span>
  </div>
  <nav class="ntn-sidebar__nav">
    <div class="ntn-sidebar__group">
      <p class="ntn-sidebar__section">Platform</p>
      <a class="ntn-sidebar__item" href="#" aria-current="page"><i class="fa-light fa-gauge-high"></i><span class="ntn-sidebar__label">Overview</span></a>
      <a class="ntn-sidebar__item" href="#"><i class="fa-light fa-users"></i><span class="ntn-sidebar__label">Users</span><span class="ntn-badge ntn-badge--count">8</span></a>
    </div>
  </nav>
</aside>
<div class="ntn-sidebar__scrim"></div>
```

## Tabs — `ntn-tabs`

Every tab switches a panel. To pick a value instead (a date range, list or grid, a filter), use
the toggle group, or the segmented radio group inside a form: a tablist without panels tells a
screen reader "tab, 1 of 3" and promises content that never changes.

Elements: `__tab`, optional `__label` around the tab text. Modifiers: `--pill` (a pill track, for
views inside a card head) `--fill` (equal widths) `--sm`. Vertical: `aria-orientation="vertical"` on the list (the `--vertical` modifier still works).
Selected: `aria-selected="true"`; disable one with `disabled`. Add `data-ntn-panel="#id"` to let
`nocturne.js` show and hide panels — it also wires `aria-controls`/`aria-labelledby` and
`role="tabpanel"`.

`nocturne.js` runs the ARIA tabs pattern: roving tabindex (one tab in the tab order), `←`/`→`
— `↑`/`↓` when vertical — to move with automatic activation, `home`/`end` for the ends. It
measures the selected tab and slides one indicator element (`--ntn-tab-x/-w`, `-y/-h`), marking
the list `data-ntn-ink`; without the script each tab's own underline is the fallback. A row of
tabs wider than its container scrolls, and the selected tab is kept in view. Fires
`ntn:tabchange`.

```html
<div class="ntn-tabs" role="tablist" aria-label="Billing">
  <button class="ntn-tabs__tab" id="t-usage" role="tab" aria-selected="true" data-ntn-panel="#usage">Usage</button>
  <button class="ntn-tabs__tab" id="t-inv" role="tab" aria-selected="false" data-ntn-panel="#invoices">Invoices<span class="ntn-badge ntn-badge--count">3</span></button>
</div>
<section id="usage">…</section>
<section id="invoices" hidden>…</section>
```

Tabs switch views inside one page; to move between sibling pages, use `ntn-subnav`. More than
about six, or labels longer than two words, means a vertical list or a sidebar instead.

## Sub-navigation — `ntn-subnav`

A strip of links to the sibling pages behind one sidebar entry (Users · User types · Login
attempts), drawn like the underline tabs. It is navigation, not a tablist: a `<nav>` with an
`aria-label`, and the current page's link carries `aria-current="page"`. It needs no script:
every link stays in the tab order, arrow keys do nothing, and nothing slides, because each link
loads a page. A strip wider than its container scrolls sideways.

Element: `__link`, which takes a leading `<i>` and an `ntn-badge--count` like a tab. Disable a link
with `role="link" aria-disabled="true"` and no `href`, so it cannot navigate.

```html
<nav class="ntn-subnav" aria-label="Users">
  <a class="ntn-subnav__link" href="/admin/users" aria-current="page"><i class="fa-light fa-users"></i>Users</a>
  <a class="ntn-subnav__link" href="/admin/userTypes">User types</a>
  <a class="ntn-subnav__link" href="/admin/loginAttempts">Login attempts<span class="ntn-badge ntn-badge--count">3</span></a>
</nav>
```

## Breadcrumbs — `ntn-crumbs`

Elements: `__link` `__sep`. The last link carries `aria-current="page"`.

```html
<nav class="ntn-crumbs" aria-label="Breadcrumb">
  <a class="ntn-crumbs__link" href="#"><i class="fa-light fa-house"></i>Home</a>
  <i class="fa-light fa-chevron-right ntn-crumbs__sep"></i>
  <a class="ntn-crumbs__link" href="#" aria-current="page">Billing</a>
</nav>
```

## Pagination — `ntn-pager`

A split row: `__start` carries the page-size select and the `__summary` range, `__end` carries
the stepper. Elements: `__start` `__end` `__sep` `__step` `__pages` `__page` `__gap`
`__summary`. Current page: `aria-current="page"`. Lives in a card footer.

```html
<footer class="ntn-card__foot">
  <div class="ntn-pager">
    <div class="ntn-pager__start">
      <label class="ntn-select ntn-select--sm ntn-select--inline">
        <span class="ntn-select__label">Rows per page</span>
        <span class="ntn-select__control">
          <select data-ntn-page-size><option>5</option><option selected>10</option><option>25</option></select>
        </span>
      </label>
      <span class="ntn-pager__sep"></span>
      <span class="ntn-pager__summary" data-ntn-summary>Showing <b>1–10</b> of <b>248</b></span>
    </div>
    <div class="ntn-pager__end">
      <button class="ntn-pager__step" data-ntn-prev><i class="fa-light fa-arrow-left"></i>Previous</button>
      <div class="ntn-pager__pages" data-ntn-pages>
        <button class="ntn-pager__page" aria-current="page">1</button>
        <button class="ntn-pager__page">2</button>
        <span class="ntn-pager__gap">…</span>
        <button class="ntn-pager__page">25</button>
      </div>
      <button class="ntn-pager__step" data-ntn-next>Next<i class="fa-light fa-arrow-right"></i></button>
    </div>
  </div>
</footer>
```

Drop `__start` for a bare stepper, or drop `__pages` for Previous/Next only. With
`data-ntn-paginate` on the table, the `data-ntn-*` hooks above are filled in by the script.

## Tree view — `ntn-tree`

A hierarchy list in the VS Code / Figma-layers idiom. Elements: `__item` `__row` `__grip`
`__twisty` (`--leaf` keeps the slot without a chevron) `__icon` `__label` `__meta` `__group`
`__actions`. Modifiers: `--sm` `--flush` (edge-to-edge inside a `ntn-card--flush`; rows indent
by depth through 12 levels).

Depth is real DOM nesting: an `__item` holds its `__row` and, when it has children, a
`__group` of further items. The item carries the state — `role="treeitem"`, `aria-expanded`,
`aria-selected`, `data-ntn-id` — and the focus. Set `--ntn-tree-indent` to change the step.

`data-ntn-tree` turns on behaviour: click or `↵` selects (`data-ntn-multi` + ⌘/ctrl for
multi-select), clicking a folder row or `←`/`→` opens and closes it, `↑`/`↓` `home` `end` move
focus. Moves are handle-gated — an item only becomes draggable while the pointer is down on its
`__grip`, so labels stay selectable. Drop intent comes from where in the row the pointer sits:
the outer thirds insert above or below (an insertion line), the middle drops inside (the row
fills). `alt`+`↑`/`↓` reorders among siblings and `alt`+`→`/`←` indents and outdents, the
keyboard equivalent of a drag, and also only for an item whose row has a `__grip`. Leave the
grips out and the tree is read-only navigation. Add `data-ntn-nest` to let leaves accept
children too.

Events: `ntn:treemove` `{ id, position, targetId, parentId, index, item }`,
`ntn:treeselect` `{ id, ids, item }`, `ntn:treetoggle` `{ id, expanded, item }`. The DOM is
moved for you — mirror the event into your own model.

**A tree of links** (navigation): make the `__label` an `<a href>` with `tabindex="-1"`, so the
item stays the tree's single tab stop. `↵` on the item clicks the link, which selects it,
toggles a folder and navigates, the same as a mouse click. ⌘/ctrl+`↵` still multi-selects.
A link label takes the row's colour, like a `<span>` label. Leave out the grips to keep the tree
read-only:

```html
<div class="ntn-tree" role="tree" aria-label="Pages" data-ntn-tree>
  <div class="ntn-tree__item" role="treeitem" data-ntn-id="about">
    <div class="ntn-tree__row">
      <span class="ntn-tree__twisty ntn-tree__twisty--leaf" aria-hidden="true"></span>
      <a class="ntn-tree__label" href="/pages/about" tabindex="-1">About</a>
    </div>
  </div>
</div>
```

```html
<div class="ntn-tree" role="tree" aria-label="Files" data-ntn-tree data-ntn-nest>
  <div class="ntn-tree__item" role="treeitem" aria-expanded="true" data-ntn-id="design">
    <div class="ntn-tree__row">
      <span class="ntn-tree__grip" aria-hidden="true"><i class="fa-light fa-grip-vertical"></i></span>
      <span class="ntn-tree__twisty" aria-hidden="true"><i class="fa-light fa-chevron-right"></i></span>
      <i class="ntn-tree__icon fa-light fa-folder-open"></i>
      <span class="ntn-tree__label">Design system</span>
      <span class="ntn-tree__meta">6</span>
    </div>
    <div class="ntn-tree__group" role="group">
      <div class="ntn-tree__item" role="treeitem" data-ntn-id="tokens">
        <div class="ntn-tree__row">
          <span class="ntn-tree__grip" aria-hidden="true"><i class="fa-light fa-grip-vertical"></i></span>
          <span class="ntn-tree__twisty ntn-tree__twisty--leaf" aria-hidden="true"></span>
          <i class="ntn-tree__icon fa-light fa-file-code"></i>
          <span class="ntn-tree__label">tokens.css</span>
        </div>
      </div>
    </div>
  </div>
</div>
```

## Progress steps — `ntn-steps`

A wizard's spine on an `<ol>`. Elements: `__step` `__hit` (makes a step clickable) `__marker`
`__text` `__title` `__desc` `__count`. Modifiers: `--vertical` `--inline` (marker beside the
text) `--bars` (segments only, for "Step 3 of 4") `--sm`. A horizontal row narrower than 640px
(its own width, via a container query, not the window's) drops the `__desc` lines.

Each step carries `data-state="complete | current | upcoming"` — that one attribute paints the
marker, both label lines and the connector behind it. Complete steps take a check icon,
the rest their number. `data-ntn-steps` on the list makes `__hit` clicks walk the states and
fire `ntn:stepchange` `{ index, id, total }`; without it the states are yours to set.

```html
<ol class="ntn-steps" data-ntn-steps>
  <li class="ntn-steps__step" data-state="complete" data-ntn-id="details">
    <button type="button" class="ntn-steps__hit">
      <span class="ntn-steps__marker"><i class="fa-light fa-check"></i></span>
      <span class="ntn-steps__text">
        <span class="ntn-steps__title">Your details</span>
        <span class="ntn-steps__desc">Name and email</span>
      </span>
    </button>
  </li>
  <li class="ntn-steps__step" data-state="current" data-ntn-id="team">
    <button type="button" class="ntn-steps__hit">
      <span class="ntn-steps__marker">2</span>
      <span class="ntn-steps__text"><span class="ntn-steps__title">Invite your team</span></span>
    </button>
  </li>
</ol>
```

Four or five steps is the ceiling for the horizontal form; past that go `--vertical` or
`--bars` with a `__count` line.

---

## Theme

`data-theme` on `<html>` — `"dark"` (default), `"light"`, or `"auto"`. It also works on any
subtree for a light panel inside a dark app. Never write a theme selector in product code; both
themes are the same class names with different token values.

```html
<button class="ntn-icon-btn" aria-label="Toggle light theme" data-ntn-theme-toggle>
  <i class="fa-light fa-sun" data-ntn-theme-icon></i>
</button>
```

`nocturne.js` flips the icon between sun and moon, keeps `aria-pressed` in sync, and stores the
preference. For an explicit three-way picker, use `data-ntn-theme-set="dark|light|auto"` on each
option; the script marks the active one with `aria-selected`.

API: `setTheme(pref)`, `toggleTheme()`, `getTheme()`, `getThemePreference()`, and a
`ntn:themechange` event on `document`.

Tokens that carry theme meaning, when you need them directly:

| Token | Role |
| --- | --- |
| `--ntn-accent-fg` | Ink sitting ON the accent (labels, knobs, brand marks) |
| `--ntn-switch-knob` | A switch's off-state knob |
| `--ntn-alpha-ink-04/06/10` | Wash over the current surface — white on dark, black on light |
| `--ntn-bg-blur` | Translucent fill behind the sticky top bar |
| `--ntn-table-head-fill` | Every table's head band, a translucent wash darker than the surface it sits on |
| `--ntn-table-head-bg`, `-head-hi`, `-head-lo`, `-head-rule` | `ntn-table--bevel`: the head's gradient (a `background-image`), each cell's lit left and shaded right edge, its closing rule |
| `--ntn-table-rule` | The rule under every table head, and the top border of a `<tfoot>` or a card foot under the table (`--ntn-border-default` in dark, `#9494949c` in light) |
| `--ntn-table-stripe`, `--ntn-table-stripe-odd`, `--ntn-table-row-rule`, `--ntn-table-row-hover` | `ntn-table--striped`: the even- and odd-row fills (odd a step darker), the 1px rule between rows, the hover fill |
| `--ntn-card-border` | A card's frame: `--ntn-edge-line-strong` in dark mode, `--ntn-border-default` in light |
| `--ntn-card-band` | The faint fill behind a card's head, or a tab strip heading a card |
| `--ntn-accent-line`, `--ntn-success-line`, `--ntn-warning-line`, `--ntn-danger-line`, `--ntn-info-line` | Hairlines for tinted surfaces |

## Control sizes

Every control comes in four sizes, and one size is one height on all of them: a small button, a
small field and a small select line up in a row.

| Size | Modifier | Height | Side padding | Type | Icon |
| --- | --- | --- | --- | --- | --- |
| Tiny | `--xs` | 24px | 6px | 12px | 12px |
| Small | `--sm` | 31px | 8px | 12px | 14px |
| Default | none | 38px | 12px | 13px | 16px |
| Large | `--lg` | 48px | 16px | 14px | 18px |

Small, default and large are Bootstrap 5.3's control heights, borders included. Tiny is the
24px target minimum, so it is for dense desktop chrome, not for touch.

Offered by `ntn-btn`, `ntn-icon-btn`, `ntn-field`, `ntn-select`, `ntn-combo`, `ntn-search`,
`ntn-daterange`, `ntn-toggle-group` and the segmented `ntn-radio-group`. Tiny and small controls
take the smaller `--ntn-radius-sm` corner. A tiny toggle group or segmented radio is 26px: each
segment stays a 24px target inside the group's border. Checkboxes, radios, switches and sliders
have one size (`ntn-switch` also has `--sm`).

A custom control follows the scale by reading `--ntn-control-xs/sm/md/lg` for its height.

## Density

`data-density` on `<html>`: `"comfortable"` (the default, same as no attribute) or `"compact"`.
It also works on any subtree, for one dense region in a roomy app, and `"comfortable"` resets a
subtree. CSS only, no script. Never write a density selector in product code; both densities are
the same class names with different token values.

Compact tightens control heights, the vertical padding of rows, items and callouts, the surface
gutter, and the field and layout gaps. Type, radii, borders, icons and widths never change.
Each size moves one step down: a compact default control is 31px, a large one 38px, and small
joins tiny at 24px. On a touch screen
(`pointer: coarse`) controls keep their comfortable heights; rows and surfaces still tighten.

A menu or popover follows the region it opens from (it stays a child of its trigger's block).
A toast mounts on `<body>`, so it follows the page.

The tokens density sets, when a custom block needs to follow it:

| Token | Comfortable | Compact | Role |
| --- | --- | --- | --- |
| `--ntn-control-xs/sm/md/lg` | 24/31/38/48px | 24/24/31/38px | Control heights: tiny, small, default, large |
| `--ntn-control-pad-y` | 5px | 2px | Vertical padding of a trigger that wraps (combobox) |
| `--ntn-row-pad-y` | 12px | 8px | Table cell padding (header cell: 2px less) |
| `--ntn-row-min-h` | 30px | 24px | Tree row height |
| `--ntn-item-pad-y` | 7px | 4px | Menu item, combobox option, sidebar item, tab, date preset, pager step |
| `--ntn-gutter` | 20px | 16px | Card and modal padding; the flush table, toolbar and filters align to it |
| `--ntn-box-pad-y` | 14px | 10px | Alert, toast, accordion summary, modal foot |
| `--ntn-field-gap` | 6px | 4px | Label to control |
| `--ntn-layout-gap` | 14px | 10px | Page and grid gaps |
| `--ntn-section-gap` | 24px | 16px | Either side of the rule between two `ntn-section`s |
| `--ntn-topbar-h` | 56px | 48px | Navbar height |

`--ntn-target-min` (24px) is the floor for any size derived from a control height, in both
densities (WCAG 2.2 SC 2.5.8).

## JS hooks

`js/nocturne.js` is optional and dependency-free. It listens at the document level, so markup
rendered later still works; call `refresh()` after a framework re-render if you use
`data-value` progress bars, sliders, or a paginated table.

Table controls are found inside the nearest `[data-ntn-table-scope]` or `.ntn-card` around the
table, so header, toolbar, filter form and pager can sit anywhere in that wrapper.

| Attribute | Effect |
| --- | --- |
| `data-ntn-open="#id"` | `showModal()` on that dialog |
| `data-ntn-close` | Closes the enclosing dialog |
| `data-ntn-dismiss` | Removes the enclosing `.ntn-alert` |
| `data-ntn-toggle="<selector>"` | Toggles `data-collapsed` (sidebar rail); on a sidebar at 720px and below, toggles `data-open` (drawer) |
| `data-ntn-panel="#id"` on a tab | Tab switching; the tablist also gets keyboard nav and a sliding indicator, and fires `ntn:tabchange` |
| `data-ntn-tree` on `.ntn-tree` | Selection, expand/collapse, keyboard nav and handle-gated moves (drag and `alt`+arrows); fires `ntn:treemove`, `ntn:treeselect`, `ntn:treetoggle` |
| `data-ntn-nest` on `.ntn-tree` | Lets leaf rows accept a child on drop |
| `data-ntn-multi` on `.ntn-tree` | ⌘/ctrl-click selects several rows |
| `data-ntn-select` on `.ntn-select` | Draws a listbox over the native select (which still posts and fires `change`); `data-ntn-search`, `data-ntn-empty`, `data-ntn-placeholder` |
| `data-ntn-free` on a `data-ntn-select` block | Offers `Use “text”` for a search the list lacks; fires cancelable `ntn:selectcreate` (`detail.value`, rewritable), then selects or appends that option |
| `data-ntn-combo` on `.ntn-combo` | Owns the listbox: open/close, filtering, keyboard, chips; fires `ntn:combochange` |
| `data-ntn-multi` / `data-ntn-max="2"` on `.ntn-combo` | Multi-select, and how many chips show before `+N` |
| `data-ntn-combo-value` / `-search` / `-count` / `-none` | Trigger readout, filter input, "n selected", clear-all |
| `data-ntn-name="field"` on `.ntn-combo` | Posts the selection with its form (hidden inputs), fires `change`, honours `form.reset()` |
| `data-ntn-steps` on `.ntn-steps` | Clicking `__hit` walks the step states; fires `ntn:stepchange` |
| `data-ntn-reveal="#id"` | Shows/hides that element (filter forms), keeps `aria-expanded` |
| `data-ntn-select-all` on a checkbox | Select-all inside `.ntn-table` |
| `.ntn-toggle-group__btn` | Moves `aria-pressed` within the group; fires `ntn:toggle` |
| `data-ntn-paginate="10"` on `.ntn-table` | Client-side paging, search and tag filtering; fires `ntn:tablechange` |
| `data-ntn-table-search` on an input | Filters those rows on their text |
| `data-ntn-filter-tag="admin"` on a toggle button | Keeps rows whose `data-tags` lists the value (`all` = no filter) |
| `data-ntn-page-size` on a select | Rows per page |
| `data-ntn-summary` / `data-ntn-pages` | Receive "Showing 1–10 of 24" and the page buttons |
| `data-ntn-prev` / `data-ntn-next` / `data-ntn-goto="3"` | Step and jump |
| `data-ntn-table-empty` on a `<tr>` | Shown only when nothing matches |
| `data-value` / `data-max` on `.ntn-progress__fill` | Sets the fill width |
| `data-ntn-avatar-name="Ada Lovelace"` on `.ntn-avatar` | Sets `--ntn-avatar-hue` from `avatarHue(name)` |
| `data-ntn-dropzone` on `.ntn-dropzone` | Sets `data-ntn-dragover` while files are dragged over it; fires `ntn:files` on a drop or pick |
| `data-ntn-theme-toggle` | Flips dark ⇄ light, persists, swaps the icon |
| `data-ntn-theme-set="dark\|light\|auto"` | Sets a specific theme preference |
| `data-ntn-daterange` on `.ntn-daterange` | Renders the month grids, owns selection, opens the panel in the top layer; fires `ntn:daterangechange` on Apply or Clear |
| `data-ntn-commit="instant"` on the root | A preset, a single date or a range's second day commits at once, as Apply does; Apply may be left out |
| `data-ntn-start` / `-end` / `-min` / `-max` | Range and bounds, `YYYY-MM-DD`; start / end / time always hold the committed value (change them + `refresh(root)`, or call `setDateRange()`) |
| `data-ntn-name="field"` on `.ntn-daterange` | Posts `field` (ISO start) and, for a range, `field-end` with its form; fires `change`, honours `form.reset()` |
| `data-ntn-single` on the root | One date instead of a range |
| `data-ntn-time="09:30"` + `data-ntn-daterange-time` on an input | Adds a time to a single date; event gains `time`, `startISO`, `endISO` |
| `data-ntn-range="7\|today\|yesterday\|month\|last-month\|ytd"` on a preset | Sets the draft range (commits it with `data-ntn-commit="instant"`); counts back from `data-ntn-max` when that is before today |
| `data-ntn-daterange-label` / `-summary` / `-apply` / `-cancel` / `-clear` | The picker's trigger text, footer readout, and buttons |
