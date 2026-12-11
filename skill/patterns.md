# Nocturne page patterns

Three shells cover nearly every screen in a Nocturne product. Start from one; do not invent a
fourth without asking.

**Breakpoints.** Nocturne's layout changes at two viewport widths. Match them in page-level CSS
rather than inventing others:

| Width | What changes |
|---|---|
| 1100px and below | 3- and 4-column grids and the split grids fall back to two columns |
| 720px and below | the phone layout: the sidebar becomes a drawer, every grid is one column, toolbars stack, the date panel narrows |

Write them in range syntax (`@media (width <= 720px)` / `(width > 720px)`), so the two sides
meet with no gap. Steps react to their own width instead of the window: a horizontal row
narrower than 640px drops its descriptions.

## 1. Console (sidebar + sticky top bar)

The default for any signed-in screen. 244px sidebar, 56px top bar, 24px gutters, 14px gaps,
1440px content max (`--ntn-page-max`).

```html
<div class="ntn-app">
  <aside class="ntn-sidebar">…</aside>
  <div class="ntn-app__main">
    <header class="ntn-navbar">…</header>
    <div class="ntn-app__scroll">
      <main class="ntn-page">…</main>
    </div>
  </div>
</div>
```

Rules of the shell:

- The sidebar owns product navigation; the top bar owns search, notifications, and the account.
- Never put primary navigation in both.
- When one sidebar entry covers several sibling pages, a sub-navigation strip (`ntn-subnav`)
  under the page header moves between them. It never repeats sidebar entries, and a strip with
  only one link is not drawn.
- The page header (`ntn-page__head`) carries the H1 and the page's own actions — one primary
  button at most.
- Collapse to the rail with `data-ntn-toggle=".ntn-sidebar"` on a top-bar icon button.
- The page (the document) scrolls; `ntn-app__scroll` is not a scroll container. A sticky save
  bar (`position: sticky; bottom: 0`) or side column (`top: var(--ntn-topbar-h)`) inside the
  content sticks to the viewport. Don't give the content area its own `overflow`, or it captures
  every sticky inside it.

## 2. Dashboard body

A row of stats, then a 1.9 / 1 split, then a 1 / 1.9 split. This rhythm is what makes a Nocturne
dashboard recognisable.

```html
<main class="ntn-page">
  <div class="ntn-page__head">…</div>
  <div class="ntn-grid ntn-grid--4">
    <div class="ntn-stat">…</div>  <!-- ×4 -->
  </div>
  <div class="ntn-grid ntn-grid--split">
    <section class="ntn-card">…chart…</section>
    <section class="ntn-card">…list…</section>
  </div>
  <div class="ntn-grid ntn-grid--split-reverse">
    <section class="ntn-card">…activity…</section>
    <section class="ntn-card ntn-card--flush">…table…</section>
  </div>
</main>
```

The dashboard is the only screen that greets the user, once: "Welcome back, Michael" as the page
title with "Last updated 30 sec ago" as the subtitle.

A complete, working page of this pattern ships with the package: `examples/dashboard.html`
(next to this `skill/` folder; live at <https://homestar9.github.io/nocturne-ui/examples/dashboard.html>).
Stats on neutral washes with the one alert in danger, a date range in the page head, and a
deploys table that `data-ntn-paginate` pages, searches and filters.

## 3. Table page

Filters above, table inside a flush card, pagination in the card footer. Never paginate outside
the card.

```html
<main class="ntn-page">
  <div class="ntn-page__head">…</div>
  <div class="ntn-row ntn-row--between">
    <div class="ntn-row">
      <div class="ntn-search ntn-search--sm">…</div>
      <label class="ntn-select ntn-select--sm">…</label>
    </div>
    <button class="ntn-btn ntn-btn--primary ntn-btn--sm"><i class="fa-light fa-plus"></i>Add member</button>
  </div>
  <section class="ntn-card ntn-card--flush">
    <div class="ntn-table">…</div>
    <footer class="ntn-card__foot"><div class="ntn-pager">…</div></footer>
  </section>
</main>
```

## 4. Settings page

Tabs across the top, then stacked cards — one card per concern, each with a title, a subtitle,
and its own save action in the card footer. Never one giant form with a single save button at
the bottom of the page.

A complete, working page of this pattern ships with the package: `examples/settings.html`
(next to this `skill/` folder; live at <https://homestar9.github.io/nocturne-ui/examples/settings.html>).
Each card is its own `<form>`, a combo with `data-ntn-name` posts with it, and Discard is a
plain `type="reset"`.

When one card holds several related concerns that share its save (password, two-factor login,
account removal), split it into sections (`ntn-section`, see components.md). Don't nest cards.
In a card whose tabs head it, make each `role="tabpanel"` an `ntn-sections` wrapper.

```html
<main class="ntn-page">
  <div class="ntn-page__head">…</div>
  <div class="ntn-tabs" role="tablist">…</div>
  <section class="ntn-card">
    <header class="ntn-card__head">
      <div>
        <h3 class="ntn-card__title">Workspace</h3>
        <p class="ntn-card__sub">Name and region for this workspace.</p>
      </div>
    </header>
    <div class="ntn-card__body ntn-stack">
      <label class="ntn-field">…</label>
      <label class="ntn-select">…</label>
    </div>
    <footer class="ntn-card__foot ntn-row ntn-row--end">
      <button class="ntn-btn ntn-btn--primary ntn-btn--sm">Save changes</button>
    </footer>
  </section>
</main>
```

## Empty, loading, error

- **Empty:** `ntn-empty` with a Light icon, a one-line title, a one-line explanation, and at
  most one action. "No invoices yet." not "Oops, nothing here!"
- **Loading:** skeleton nothing. Show `ntn-loading` with a verb — "Loading invoices" — or an
  indeterminate `ntn-progress` at the top of the card being filled.
- **Error:** `ntn-alert ntn-alert--danger` inside the card that failed, never a page-level
  takeover. Name what failed and what the user can do.

## Tabs or toggle group?

Ask what changes when the user picks an option.
- **Different content** (Members, Billing, Audit log; Overview, Referrers): `ntn-tabs`. Every
  tab has a panel (`data-ntn-panel`). Use `--pill` for views inside a card head and `--fill` for
  two or three top-level views.
- **The same content, filtered, ranged or laid out differently** (Day / Week / Month, List /
  Grid, All / Admins): `ntn-toggle-group`, with `aria-pressed`.
- **A value the form posts**: the segmented radio group (`ntn-radio-group--segmented`).

## Density

Comfortable is the default. Compact (`data-density="compact"` on `<html>`) is an app-wide or
per-user choice: for a tool people work in all day, or a user who asks for it. Never pick it for
one component. A subtree override is for one dense region (a table whose job is scanning more
than 25 rows at a time), set on the `.ntn-table` itself; the rest of the page keeps the app's
density.
