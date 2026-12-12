#!/usr/bin/env node
/* Behaviour tests for js/nocturne.js in a simulated browser (jsdom, a devDependency only).
   Each scenario loads a FRESH copy of the module into its own page, because the module wires
   itself up on import. Run with `npm test`. */
import { JSDOM } from 'jsdom';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { readFile, readdir } from 'node:fs/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const moduleUrl = new URL('../js/nocturne.js', import.meta.url).href;
const GLOBALS = ['window', 'document', 'localStorage', 'CustomEvent', 'Event', 'MouseEvent', 'KeyboardEvent',
  'Node', 'HTMLElement', 'getComputedStyle', 'addEventListener', 'removeEventListener', 'requestAnimationFrame',
  'innerWidth', 'innerHeight', 'FocusEvent'];

let failures = 0;
let run = 0;
const check = (ok, msg) => { if (ok) console.log('  ok   ' + msg); else { failures++; console.error('  FAIL ' + msg); } };

/** Build a page, expose its globals, then import a fresh copy of nocturne.js. */
async function page(body, { html = '', storage = {} } = {}) {
  const dom = new JSDOM(`<!doctype html><html ${html}><head></head><body>${body}</body></html>`, { url: 'http://localhost/' });
  const { window } = dom;
  for (const [k, v] of Object.entries(storage)) window.localStorage.setItem(k, v);
  for (const name of GLOBALS) {
    const value = window[name];
    globalThis[name] = typeof value === 'function' && !/^[A-Z]/.test(name) ? value.bind(window) : value;
  }
  window.requestAnimationFrame ??= (fn) => setTimeout(fn, 0);
  globalThis.requestAnimationFrame = window.requestAnimationFrame;
  const mod = await import(`${moduleUrl}?case=${++run}`);
  return { window, document: window.document, mod };
}

const EVIL = '<img src=x onerror="window.pwned=1">';
const click = (el, detail = 0) => el.dispatchEvent(new globalThis.MouseEvent('click', { bubbles: true, detail }));

console.log('Combo labels are text, never HTML (R5)');
{
  const opt = (value, label, selected) =>
    `<li class="ntn-combo__option" role="option" data-value='${value}' aria-selected="${selected}">` +
    `<span class="ntn-combo__option-title">${label.replace(/</g, '&lt;')}</span></li>`;
  const { document, window } = await page(
    `<div class="ntn-combo" data-ntn-combo data-ntn-multi data-ntn-max="3">
       <button class="ntn-combo__trigger"><span class="ntn-combo__value" data-ntn-combo-value></span></button>
       <ul class="ntn-combo__list">${opt('a', EVIL, true)}${opt('b" onmouseover="x', 'Quote "b"', true)}${opt('c', 'Plain', false)}</ul>
     </div>
     <div class="ntn-combo" id="single" data-ntn-combo>
       <button class="ntn-combo__trigger"><span class="ntn-combo__value" data-ntn-combo-value></span></button>
       <ul class="ntn-combo__list">${opt('s', EVIL, true)}</ul>
     </div>`);
  const out = document.querySelector('[data-ntn-combo-value]');
  check(!out.querySelector('img') && !document.querySelector('#single img'), 'no <img> element is created from a label');
  check(window.pwned === undefined, 'no injected handler ran');
  const chips = [...out.querySelectorAll('.ntn-combo__chip > span')].map((s) => s.textContent);
  check(chips[0] === EVIL && chips[1] === 'Quote "b"', 'chip text is the literal label');
  const x = out.querySelectorAll('.ntn-combo__chip-x');
  check(x[0].getAttribute('aria-label') === 'Remove ' + EVIL, 'remove button aria-label carries the literal label');
  check(x[1].getAttribute('data-ntn-combo-clear') === 'b" onmouseover="x' && !x[1].hasAttribute('onmouseover'),
    'a value containing a quote stays inside its attribute');
  check(document.querySelector('#single [data-ntn-combo-value]').textContent === EVIL, 'single-select value is the literal label');
  click(x[1].querySelector('i'));
  check(document.querySelector('[data-value^="b"]').getAttribute('aria-selected') === 'false', 'removing a chip still deselects its option');
}

console.log('Theme opt-out (R4)');
{
  const { document, window, mod } = await page(
    '<button data-ntn-theme-toggle aria-pressed="x"><i data-ntn-theme-icon class="keep"></i></button>',
    { html: 'data-ntn-theme-control="manual" data-theme="light"', storage: { 'ntn-theme': 'dark' } });
  const htmlEl = document.documentElement;
  check(htmlEl.getAttribute('data-theme') === 'light', 'start() leaves the server-rendered data-theme alone');
  const before = htmlEl.getAttribute('data-theme');
  click(document.querySelector('[data-ntn-theme-toggle]'));
  check(htmlEl.getAttribute('data-theme') === before, 'a data-ntn-theme-toggle click does nothing');
  check(window.localStorage.getItem('ntn-theme') === 'dark', 'the ntn-theme storage key is never written');
  mod.refresh();
  const btn = document.querySelector('[data-ntn-theme-toggle]');
  check(btn.getAttribute('aria-pressed') === 'x' && btn.querySelector('i').className === 'keep', 'refresh() leaves theme controls untouched');
  check(mod.setTheme('dark') === 'dark' && htmlEl.getAttribute('data-theme') === 'dark', 'setTheme() still works when called directly');
}
{
  const { document } = await page('', { html: 'data-theme="dark"', storage: { 'ntn-theme': 'light' } });
  check(document.documentElement.getAttribute('data-theme') === 'light', 'without the opt-out, the stored preference is applied (unchanged behaviour)');
}

console.log('Icons come from a pluggable renderer (M6)');
{
  const { document, mod } = await page(
    `<button data-ntn-theme-toggle><i data-ntn-theme-icon></i></button>
     <div class="ntn-combo" data-ntn-combo data-ntn-multi>
       <button class="ntn-combo__trigger"><span class="ntn-combo__value" data-ntn-combo-value></span></button>
       <ul><li class="ntn-combo__option" data-value="a" aria-selected="true">Alpha</li></ul>
     </div>`, { html: 'data-theme="dark"' });
  check(document.querySelector('.ntn-combo__chip-x i.fa-light.fa-xmark'), 'default renderer draws Font Awesome Light');
  mod.configure({ icon: (key) => { const i = document.createElement('i'); i.className = 'app-icon'; i.dataset.icon = key; return i; } });
  mod.refresh();
  check(document.querySelector('.ntn-combo__chip-x i.app-icon[data-icon="close"]') && !document.querySelector('.ntn-combo__chip-x .fa-xmark'),
    'after configure({ icon }) + refresh(), chip remove uses the app renderer');
  const themeIcon = document.querySelector('[data-ntn-theme-icon]');
  check(themeIcon && themeIcon.dataset.icon === 'theme-light', 'theme toggle icon uses the app renderer (a sun while dark)');
}

console.log('Tabs announce real changes only, and refresh() is quiet (R13)');
{
  const { document, mod } = await page(
    `<form><div class="ntn-tabs" role="tablist" id="t">
       <button class="ntn-tabs__tab" data-value="a" data-ntn-panel="#pa" aria-selected="true">A</button>
       <button class="ntn-tabs__tab" data-value="b" data-ntn-panel="#pb">B</button>
     </div></form>
     <section id="pa">A</section><section id="pb" hidden>B</section>`);
  const events = [];
  document.addEventListener('ntn:tabchange', (e) => events.push(`${e.detail.value}${e.detail.initial ? ':initial' : ''}`));
  // start() already ran on import (before the listener), so re-run the set-up path explicitly.
  mod.refresh();
  mod.refresh(document.getElementById('t'));
  check(events.length === 0, `refresh() after start does not re-announce (events: ${events.join(',') || 'none'})`);
  const tabs = document.querySelectorAll('.ntn-tabs__tab');
  check([...tabs].every((t) => t.getAttribute('type') === 'button'), 'tab buttons get type="button", so a tab never submits its form');
  click(tabs[1]);
  check(events.join(',') === 'b', `clicking another tab announces it once (events: ${events.join(',')})`);
  check(document.getElementById('pb').hidden === false && document.getElementById('pa').hidden === true, 'the chosen panel shows');
  click(tabs[1]);
  check(events.join(',') === 'b', 'clicking the already-selected tab announces nothing');
}
{
  // A list first seen by refresh() (rendered after start) is announced once, marked initial.
  const { document, mod } = await page('<div id="host"></div>');
  const events = [];
  document.addEventListener('ntn:tabchange', (e) => events.push(`${e.detail.value}${e.detail.initial ? ':initial' : ''}`));
  document.getElementById('host').innerHTML =
    `<div class="ntn-tabs" role="tablist"><button class="ntn-tabs__tab" data-value="x" data-ntn-panel="#px" aria-selected="true">X</button></div><section id="px">X</section>`;
  mod.refresh(document.getElementById('host'));
  mod.refresh(document.getElementById('host'));
  check(events.join(',') === 'x:initial', `a newly rendered list is announced once with initial (events: ${events.join(',')})`);
}

console.log('Sub-navigation is left alone: links, not tabs (NTN-64)');
{
  const markup = '<nav class="ntn-subnav" aria-label="Users"><a class="ntn-subnav__link" href="/users" aria-current="page">Users</a><a class="ntn-subnav__link" href="/types">User types</a></nav>';
  const { document, mod } = await page(markup);
  mod.refresh();
  check(document.querySelector('.ntn-subnav').outerHTML === markup,
    'start() and refresh() add no role, tabindex, aria-selected or ink to a subnav, so Tab reaches every link');
}

console.log('Tab ink follows a tab that resizes on its own (NTN-32)');
{
  // jsdom has no layout and no ResizeObserver: stub both, then resize a tab without a window resize.
  const observed = new Set();
  let notify;
  globalThis.ResizeObserver = class { constructor(cb) { notify = cb; } observe(el) { observed.add(el); } };
  const { document } = await page(
    `<div class="ntn-tabs" role="tablist" id="t">
       <button class="ntn-tabs__tab" aria-selected="true">A</button>
       <button class="ntn-tabs__tab">B</button>
     </div>`);
  delete globalThis.ResizeObserver;
  const list = document.getElementById('t');
  const [a, b] = list.querySelectorAll('.ntn-tabs__tab');
  check(observed.has(list) && observed.has(a) && observed.has(b), 'the tab list and each of its tabs are observed');
  const box = { offsetLeft: 12, offsetWidth: 64, offsetHeight: 24, offsetTop: 0 };
  for (const [k, v] of Object.entries(box)) Object.defineProperty(a, k, { configurable: true, get: () => v });
  notify([{ target: a }]);
  check(list.style.getPropertyValue('--ntn-tab-w') === '64px' && list.style.getPropertyValue('--ntn-tab-x') === '12px',
    `a resize re-measures the ink (x ${list.style.getPropertyValue('--ntn-tab-x') || 'unset'}, w ${list.style.getPropertyValue('--ntn-tab-w') || 'unset'})`);
}

console.log('Dropdown and popover (R1, R2)');
{
  const { document, window, mod } = await page(
    `<form id="f">
       <div class="ntn-dropdown" data-ntn-dropdown id="dd">
         <button class="ntn-btn" aria-haspopup="dialog">Filters</button>
         <div class="ntn-popover" role="dialog" data-ntn-owner=".picker">
           <input name="q"><button type="button" data-ntn-close>Apply</button>
         </div>
       </div>
     </form>
     <div class="picker"><button type="button" id="day">5</button></div>
     <button type="button" id="outside">Elsewhere</button>`);
  const dd = document.getElementById('dd');
  const trigger = dd.querySelector('[aria-haspopup]');
  const panel = dd.querySelector('.ntn-popover');
  const events = [];
  dd.addEventListener('ntn:dropdownshow', () => events.push('show'));
  dd.addEventListener('ntn:dropdownhide', () => events.push('hide'));
  const isOpen = () => dd.hasAttribute('data-ntn-open');
  const pointer = (el) => el.dispatchEvent(new window.Event('pointerdown', { bubbles: true }));

  check(trigger.getAttribute('aria-controls') === panel.id && trigger.type === 'button', 'set-up wires aria-controls and type="button" on the trigger');
  click(trigger);
  check(isOpen() && trigger.getAttribute('aria-expanded') === 'true', 'clicking the trigger opens it');
  check(document.activeElement === panel.querySelector('input'), 'the first field receives focus');
  pointer(document.getElementById('day'));
  check(isOpen(), 'a pointerdown inside the data-ntn-owner element keeps it open');
  pointer(panel.querySelector('input'));
  check(isOpen(), 'a pointerdown inside the panel keeps it open');
  pointer(document.getElementById('outside'));
  check(!isOpen() && trigger.getAttribute('aria-expanded') === 'false', 'a pointerdown elsewhere closes it');

  mod.open(dd);
  click(panel.querySelector('[data-ntn-close]'));
  check(!isOpen() && document.activeElement === trigger, 'data-ntn-close closes it and focus returns to the trigger');
  check(panel.closest('form') === document.getElementById('f'), 'the panel stays inside its form');

  mod.open(trigger);
  panel.querySelector('input').dispatchEvent(new window.FocusEvent('focusout', { bubbles: true, relatedTarget: document.getElementById('outside') }));
  check(!isOpen(), 'focus leaving the dropdown closes it');
  mod.toggle(dd); mod.toggle(dd);
  check(!isOpen(), 'toggle() opens and closes');
  check(events.join(',') === 'show,hide,show,hide,show,hide,show,hide', `show/hide events fire in pairs (${events.join(',')})`);
}

console.log('Combo form association (R7)');
{
  const opt = (v, label, sel = false) => `<li class="ntn-combo__option" role="option" data-value="${v}" aria-selected="${sel}">${label}</li>`;
  const combo = (attrs, opts) => `<div class="ntn-combo" data-ntn-combo ${attrs}>
       <button type="button" class="ntn-combo__trigger"><span class="ntn-combo__value" data-ntn-combo-value></span></button>
       <div class="ntn-combo__panel" hidden><ul class="ntn-combo__list">${opts}</ul></div></div>`;
  const { document, window, mod } = await page(
    `<form id="f">
       ${combo('id="tags" data-ntn-multi data-ntn-name="tags" data-ntn-max="5"', opt('a', 'Alpha', true) + opt('b', 'Beta') + opt('c', 'Gamma'))}
       ${combo('id="status" data-ntn-name="status"', opt('open', 'Open') + opt('closed', 'Closed'))}
       ${combo('id="loose"', opt('x', 'X', true))}
     </form>`);
  const form = document.getElementById('f');
  const data = () => new window.FormData(form);
  const pick = (id, v) => click(document.querySelector(`#${id} [data-value="${v}"]`));
  const changes = [];
  form.addEventListener('change', (e) => changes.push(e.target.id));

  check(JSON.stringify(data().getAll('tags')) === '["a"]', 'a multi combo posts its initial selection');
  check(data().has('status') && data().get('status') === '', 'a single combo with nothing chosen posts an empty value, like a <select>');
  check(!document.querySelector('#loose input'), 'a combo without data-ntn-name adds no inputs');
  pick('tags', 'c');
  check(JSON.stringify(data().getAll('tags')) === '["a","c"]', `picking adds a value (${JSON.stringify(data().getAll('tags'))})`);
  pick('status', 'closed');
  check(data().get('status') === 'closed' && data().getAll('status').length === 1, 'a single combo posts exactly one value');
  check(changes.join(',') === 'tags,status', `each pick fires a bubbling change the form hears (${changes.join(',')})`);
  click(document.querySelector('#tags [data-ntn-combo-clear="a"]'));
  check(JSON.stringify(data().getAll('tags')) === '["c"]', 'removing a chip drops its value');

  document.querySelector('#tags [data-value="b"]').setAttribute('aria-selected', 'true');
  mod.refresh(document.getElementById('tags'));
  check(JSON.stringify(data().getAll('tags')) === '["b","c"]', 'an app that changes aria-selected and calls refresh() gets matching inputs');

  form.reset();
  check(JSON.stringify(data().getAll('tags')) === '["a"]' && data().get('status') === '', 'form.reset() restores the first-rendered selection');
  check(document.querySelector('#tags [data-ntn-combo-value]').textContent.includes('Alpha'), '...and redraws the chips');
}

const picker = (attrs, foot = '') => `<div class="ntn-daterange" data-ntn-daterange ${attrs}>
     <button type="button" class="ntn-daterange__trigger" aria-expanded="false"><span class="ntn-daterange__value" data-ntn-daterange-label></span></button>
     <div class="ntn-daterange__panel" hidden>
       <div class="ntn-daterange__cals"><div class="ntn-daterange__cal" data-ntn-cal="0"></div></div>
       <footer class="ntn-daterange__foot">${foot}
         <button type="button" data-ntn-daterange-clear>Clear</button>
         <button type="button" data-ntn-daterange-cancel>Cancel</button>
         <button type="button" data-ntn-daterange-apply>Apply</button>
       </footer>
     </div>
   </div>`;

console.log('Date picker: set from code, clear, form association (NTN-21)');
{
  const { document, window, mod } = await page(
    `<form id="f">
       ${picker('id="range" data-ntn-name="when" data-ntn-start="2026-09-01" data-ntn-end="2026-09-20"')}
       ${picker('id="pub" data-ntn-single data-ntn-name="publish" data-ntn-start="2026-10-02" data-ntn-time="14:05"', '<input type="time" value="14:05" data-ntn-daterange-time>')}
     </form>`);
  const form = document.getElementById('f');
  const range = document.getElementById('range');
  const pub = document.getElementById('pub');
  const data = () => new window.FormData(form);
  const label = (r) => r.querySelector('[data-ntn-daterange-label]').textContent;
  const fullDay = (y, m, d) => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(y, m - 1, d));
  const twoPm = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, 14, 5));
  const events = [];
  const changes = [];
  form.addEventListener('ntn:daterangechange', (e) => events.push(e.detail));
  form.addEventListener('change', (e) => changes.push(e.target.id));

  check(data().get('when') === '2026-09-01' && data().get('when-end') === '2026-09-20', 'a range posts x and x-end as ISO dates');
  check(data().get('publish') === '2026-10-02T14:05' && !data().has('publish-end'), 'a single date with a time posts one ISO date-time');
  check(label(pub) === `${fullDay(2026, 10, 2)} · ${twoPm}`, `the trigger shows the time the locale's way (${label(pub)})`);

  mod.setDateRange(range, { start: '2026-01-05', end: new Date(2026, 0, 9) });
  check(range.dataset.ntnStart === '2026-01-05' && range.dataset.ntnEnd === '2026-01-09', 'setDateRange() takes ISO strings or Dates and writes the attributes');
  check(label(range).includes(fullDay(2026, 1, 9)), `...re-renders the trigger (${label(range)})`);
  check(data().get('when') === '2026-01-05' && data().get('when-end') === '2026-01-09', '...and the form inputs');
  check(events.length === 0, 'setDateRange() fires no event, like setting an input value');
  mod.setDateRange(pub, { time: '08:00' });
  check(pub.dataset.ntnStart === '2026-10-02' && data().get('publish') === '2026-10-02T08:00', 'a part left out is kept');
  check(pub.querySelector('[data-ntn-daterange-time]').value === '08:00', 'the time input follows');

  range.dataset.ntnStart = '2026-03-01';
  range.dataset.ntnEnd = '2026-03-02';
  mod.refresh(range);
  check(data().get('when') === '2026-03-01' && label(range).includes(fullDay(2026, 3, 2)), 'changing the attributes and calling refresh(root) works too');

  click(pub.querySelector('.ntn-daterange__trigger'));
  click(pub.querySelector('[data-ntn-daterange-clear]'));
  const cleared = events.at(-1);
  check(cleared && cleared.start === null && cleared.end === null && cleared.time === null && cleared.startISO === null,
    'Clear fires ntn:daterangechange with null dates and time');
  check(pub.dataset.ntnStart === '' && !('ntnTime' in pub.dataset), 'Clear empties the attributes, the time included');
  check(data().has('publish') && data().get('publish') === '', 'a cleared picker posts an empty value');
  check(label(pub) === 'Select a date' && pub.querySelector('[data-ntn-daterange-label]').hasAttribute('data-empty'), 'the trigger shows its placeholder');
  check(pub.querySelector('.ntn-daterange__panel').hidden && pub.querySelector('.ntn-daterange__trigger').getAttribute('aria-expanded') === 'false', 'the panel closes');
  check(changes.join(',') === 'pub', `a commit fires a bubbling change the form hears (${changes.join(',')})`);

  click(range.querySelector('.ntn-daterange__trigger'));
  click(range.querySelector('[data-ntn-day="2026-03-10"]'));
  click(range.querySelector('[data-ntn-day="2026-03-12"]'));
  check(data().get('when') === '2026-03-01', 'a draft changes no input before Apply');
  click(range.querySelector('[data-ntn-daterange-apply]'));
  check(data().get('when') === '2026-03-10' && data().get('when-end') === '2026-03-12', 'Apply updates the inputs');

  form.reset();
  check(data().get('when') === '2026-09-01' && data().get('when-end') === '2026-09-20' && data().get('publish') === '2026-10-02T14:05',
    'form.reset() restores the first-rendered values');
  check(label(pub) === `${fullDay(2026, 10, 2)} · ${twoPm}`, '...and redraws the trigger');
}

console.log('Date picker opens in the top layer (NTN-21)');
{
  const { document, window, mod } = await page(picker('id="dr" data-ntn-start="2026-09-01" data-ntn-end="2026-09-20"'));
  // jsdom has no popover API, so stub one and re-run set-up.
  const shown = new Set();
  window.HTMLElement.prototype.showPopover = function () { shown.add(this); };
  window.HTMLElement.prototype.hidePopover = function () { shown.delete(this); };
  mod.refresh();
  const dr = document.getElementById('dr');
  const panel = dr.querySelector('.ntn-daterange__panel');
  check(panel.getAttribute('popover') === 'manual' && !panel.hidden, 'refresh() makes the panel a manual popover and drops the no-JS hidden');
  click(dr.querySelector('.ntn-daterange__trigger'));
  check(shown.has(panel), 'opening shows it in the top layer');
  check(/^\d+px$/.test(panel.style.left) && /^\d+px$/.test(panel.style.top), `...placed against the trigger in viewport pixels (${panel.style.left}, ${panel.style.top})`);
  document.body.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  check(!shown.has(panel) && !dr.ntnRange.open, 'Escape hides it again');

  // NTN-51: a double click (or a mouse whose switch chatters) toggles once, not twice.
  const trig = dr.querySelector('.ntn-daterange__trigger');
  click(trig, 1); click(trig, 2);
  check(shown.has(panel) && dr.ntnRange.open, 'the second click of a double click leaves the panel open');
  click(trig, 1); click(trig, 2);
  check(!shown.has(panel) && !dr.ntnRange.open, '...and leaves a just-closed panel closed');
  click(trig, 0);
  check(dr.ntnRange.open, 'keyboard activation (detail 0) still toggles');
  click(trig, 0);
}

console.log('Date picker year (NTN-52)');
{
  const two = `<div class="ntn-daterange" id="two" data-ntn-daterange data-ntn-start="2026-12-05" data-ntn-end="2026-12-09">
     <button type="button" class="ntn-daterange__trigger" aria-expanded="false"><span class="ntn-daterange__value" data-ntn-daterange-label></span></button>
     <div class="ntn-daterange__panel" hidden>
       <div class="ntn-daterange__cals"><div class="ntn-daterange__cal" data-ntn-cal="0"></div><div class="ntn-daterange__cal" data-ntn-cal="1"></div></div>
       <footer class="ntn-daterange__foot"><button type="button" data-ntn-daterange-apply>Apply</button></footer>
     </div>
   </div>`;
  const { document, window } = await page(`<form id="f">${picker('id="one" data-ntn-start="2026-09-01" data-ntn-end="2026-09-20" data-ntn-max="2028-06-30"')}${two}</form>`);
  const form = document.getElementById('f');
  let heard = 0;
  form.addEventListener('input', () => heard++);
  form.addEventListener('change', () => heard++);
  const one = document.getElementById('one');
  const year = (r, i = 0) => r.querySelectorAll('[data-ntn-year]')[i];
  const firstDay = (r, i = 0) => r.querySelectorAll('[data-ntn-cal]')[i].querySelector('[data-ntn-day]:not([data-outside])').dataset.ntnDay;
  const type = (el, v) => { el.value = v; el.dispatchEvent(new window.Event('input', { bubbles: true })); };
  const key = (el, k) => { const e = new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }); el.dispatchEvent(e); return e; };

  click(one.querySelector('.ntn-daterange__trigger'));
  const y = year(one);
  check(y && y.type === 'number' && y.value === '2026' && one.querySelectorAll('[data-ntn-year]').length === 1,
    'the month heading holds its year as a number input');
  check(y.max === '2028', `data-ntn-max caps the year (max ${y.max})`);
  check(y.getAttribute('form') === '', 'the input belongs to no form, so Enter never submits one');

  y.focus();
  type(y, '20');
  check(firstDay(one) === '2026-09-01', 'a partly typed year changes nothing');
  type(y, '2027');
  check(firstDay(one) === '2027-09-01', `a whole year redraws the month in that year (${firstDay(one)})`);
  type(y, '2028');
  check(firstDay(one) === '2028-06-01', `...clamped to the data-ntn-max month (${firstDay(one)})`);

  // jsdom moves no focus on a dispatched click, so the input stays focused through these redraws.
  click(one.querySelector('[data-ntn-day]:not([data-outside])'));
  one.querySelectorAll('[data-ntn-day]')[12].dispatchEvent(new window.MouseEvent('mouseover', { bubbles: true }));
  click(one.querySelector('[data-ntn-month="-1"]'));
  check(year(one) === y && document.activeElement === y, 'a day click, a hover redraw and an arrow keep the same focused input');

  y.blur();
  check(y.value === String(one.ntnRange.view.getFullYear()), 'leaving the field puts the year on show back');
  y.focus();
  const shown = firstDay(one);
  type(y, '2027');
  const esc = key(y, 'Escape');
  check(esc.defaultPrevented && firstDay(one) === shown && one.ntnRange.open && document.activeElement !== y,
    'Escape restores the year, leaves the field and keeps the panel open');
  y.focus();
  const enter = key(y, 'Enter');
  check(enter.defaultPrevented && document.activeElement !== y, 'Enter keeps the year and leaves the field');
  y.dispatchEvent(new window.Event('change', { bubbles: true }));
  check(heard === 0, `the form hears no input or change from a year edit (${heard})`);

  const tw = document.getElementById('two');
  click(tw.querySelector('.ntn-daterange__trigger'));
  const y2 = year(tw, 1);
  check(year(tw, 0).value === '2026' && y2.value === '2027', 'a Dec / Jan panel shows each month its own year');
  y2.focus();
  type(y2, '2030');
  check(firstDay(tw, 1) === '2030-01-01' && firstDay(tw, 0) === '2029-12-01', `editing the second month's year moves both (${firstDay(tw, 0)}, ${firstDay(tw, 1)})`);
  type(y2, '2031');
  type(y2, '2032');
  check(firstDay(tw, 1) === '2032-01-01', `repeated steps set the year, never add up (${firstDay(tw, 1)})`);
}

console.log('Date picker: instant commit, presets anchored to max (1.24)');
{
  const presets = '<div class="ntn-daterange__presets">' +
    ['7', 'today', 'yesterday', 'month', 'last-month', 'ytd'].map((k) => `<button type="button" class="ntn-daterange__preset" data-ntn-range="${k}">${k}</button>`).join('') + '</div>';
  const mk = (attrs, foot = '') => `<div class="ntn-daterange" data-ntn-daterange ${attrs}>
     <button type="button" class="ntn-daterange__trigger" aria-expanded="false"><span class="ntn-daterange__value" data-ntn-daterange-label></span></button>
     <div class="ntn-daterange__panel" hidden>${presets}
       <div class="ntn-daterange__cals"><div class="ntn-daterange__cal" data-ntn-cal="0"></div></div>
       <footer class="ntn-daterange__foot">${foot}</footer>
     </div>
   </div>`;
  const apply = '<button type="button" data-ntn-daterange-apply>Apply</button>';
  const { document, window } = await page(
    `<form id="f">
       ${mk('id="inst" data-ntn-commit="instant" data-ntn-name="when" data-ntn-start="2026-03-01" data-ntn-end="2026-03-02" data-ntn-max="2026-03-15"')}
       ${mk('id="one" data-ntn-commit="instant" data-ntn-single data-ntn-start="2026-03-01"', apply)}
       ${mk('id="draft" data-ntn-start="2026-03-01" data-ntn-end="2026-03-02" data-ntn-max="2026-03-15"', apply)}
       ${mk('id="nomax" data-ntn-start="2026-03-01" data-ntn-end="2026-03-02"')}
     </form>
     <p id="away">elsewhere</p>`);
  const $ = (sel) => document.querySelector(sel);
  const data = () => new window.FormData($('#f'));
  const events = [];
  const changes = [];
  $('#f').addEventListener('ntn:daterangechange', (e) => events.push(e.target.id + ':' + e.detail.start + '/' + e.detail.end));
  $('#f').addEventListener('change', (e) => changes.push(e.target.id));
  const open = (r) => click(r.querySelector('.ntn-daterange__trigger'));
  const day = (r, iso) => click(r.querySelector(`[data-ntn-day="${iso}"]`));
  const preset = (r, k) => click(r.querySelector(`[data-ntn-range="${k}"]`));
  const committed = (r) => `${r.dataset.ntnStart}/${r.dataset.ntnEnd}`;
  const pressed = (r) => [...r.querySelectorAll('[data-ntn-range][aria-pressed="true"]')].map((p) => p.dataset.ntnRange).join(',');

  const inst = $('#inst');
  open(inst);
  day(inst, '2026-03-05');
  check(inst.ntnRange.open && committed(inst) === '2026-03-01/2026-03-02' && !events.length, 'instant: the first day of a range commits nothing');
  day(inst, '2026-03-09');
  check(!inst.ntnRange.open && committed(inst) === '2026-03-05/2026-03-09' && data().get('when-end') === '2026-03-09',
    `instant: the second day commits and closes, with no Apply button (${committed(inst)})`);
  check(events.join() === 'inst:2026-03-05/2026-03-09' && changes.join() === 'inst', `...firing ntn:daterangechange and change, as Apply does (${events.join()}; ${changes.join()})`);

  open(inst);
  day(inst, '2026-03-11');
  document.body.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  check(!inst.ntnRange.open && committed(inst) === '2026-03-05/2026-03-09' && events.length === 1, 'instant: Escape drops a half-picked range');
  open(inst);
  day(inst, '2026-03-11');
  click($('#away'));
  check(!inst.ntnRange.open && committed(inst) === '2026-03-05/2026-03-09' && events.length === 1, '...and so does an outside click');

  open(inst);
  preset(inst, '7');
  check(!inst.ntnRange.open && committed(inst) === '2026-03-09/2026-03-15' && events.length === 2,
    `instant: a preset commits at once, and counts back from a past data-ntn-max (${committed(inst)})`);

  const one = $('#one');
  open(one);
  day(one, '2026-03-20');
  check(!one.ntnRange.open && committed(one) === '2026-03-20/2026-03-20' && events.at(-1) === 'one:2026-03-20/2026-03-20',
    'instant, single date: the day click commits, Apply button or not');

  const draft = $('#draft');
  const cases = { 7: '2026-03-09/2026-03-15', today: '2026-03-15/2026-03-15', yesterday: '2026-03-14/2026-03-14',
    month: '2026-03-01/2026-03-15', 'last-month': '2026-02-01/2026-02-28', ytd: '2026-01-01/2026-03-15' };
  for (const [k, want] of Object.entries(cases)) {
    const was = committed(draft);
    open(draft);
    preset(draft, k);
    const p = pressed(draft);
    check(draft.ntnRange.open && committed(draft) === was, `draft mode: preset ${k} stays a draft`);
    click(draft.querySelector('[data-ntn-daterange-apply]'));
    check(committed(draft) === want && p.split(',').includes(k), `preset ${k} is anchored to max: ${committed(draft)}, pressed ${p}`);
  }

  const nomax = $('#nomax');
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const now = new Date();
  const today = iso(now);
  const weekAgo = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
  open(nomax);
  preset(nomax, '7');
  check(iso(nomax.ntnRange.draftStart) === weekAgo && iso(nomax.ntnRange.draftEnd) === today && pressed(nomax) === '7',
    'without data-ntn-max, presets count back from today');
  click($('#away'));
  nomax.dataset.ntnMax = '2999-12-31';
  open(nomax);
  preset(nomax, 'today');
  check(iso(nomax.ntnRange.draftEnd) === today, 'a max after today leaves today as the anchor');
  click($('#away'));
}

console.log('Enhanced select (NTN-54)');
{
  const { document, window, mod } = await page(
    `<form id="f">
       <label class="ntn-select" id="s1" data-ntn-select>
         <span class="ntn-select__label">Team</span>
         <span class="ntn-select__control"><select name="team" aria-describedby="s1-hint"><option value="">None</option><option value="eng">Engineering</option><option value="des">Design</option><option value="ops" disabled>Operations</option><option value="evil">x</option></select></span>
         <span class="ntn-select__hint" id="s1-hint">Hint</span>
       </label>
       <label class="ntn-select" id="s2" data-ntn-select data-ntn-search="Search people…" data-ntn-empty="No matching people">
         <span class="ntn-select__label">Owner</span>
         <span class="ntn-select__control"><select name="owner"><optgroup label="People"><option>Ada</option><option>Grace</option></optgroup><optgroup label="Bots" disabled><option>Robo</option></optgroup></select></span>
       </label>
       <label class="ntn-select" id="s3" data-ntn-select data-ntn-placeholder="No channels">
         <span class="ntn-select__label">Channels</span>
         <span class="ntn-select__control"><select name="ch" multiple><option value="email" selected>Email</option><option value="slack">Slack</option><option value="sms">SMS</option></select></span>
       </label>
       <label class="ntn-select" id="s4" data-ntn-select><span class="ntn-select__label">Off</span><span class="ntn-select__control"><select name="off" disabled><option>X</option></select></span></label>
       <button type="submit" id="go">Go</button>
     </form>`);
  const $ = (sel) => document.querySelector(sel);
  const key = (el, k) => el.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const form = $('#f');
  const data = () => new window.FormData(form);
  let submits = 0;
  form.addEventListener('submit', (e) => { e.preventDefault(); submits++; });
  const changes = [];
  form.addEventListener('change', (e) => changes.push(e.target.name));
  $('#s1 option[value="evil"]').text = EVIL;

  const s1 = $('#s1');
  const select = s1.querySelector('select');
  const trigger = s1.querySelector('.ntn-select__trigger');
  const panel = s1.querySelector('.ntn-select__panel');
  const list = s1.querySelector('.ntn-select__list');
  const isOpen = (root) => !root.querySelector('.ntn-select__panel').hidden;
  const active = (root) => root.querySelector('.ntn-select__option[data-ntn-active]');
  mod.refresh();
  check(document.querySelectorAll('#s1 .ntn-select__trigger').length === 1 && select.nextElementSibling === trigger,
    'set-up draws one trigger, after the native select, however often refresh() runs');
  const named = trigger.getAttribute('aria-labelledby').split(' ').map((id) => document.getElementById(id).textContent).join(' ');
  check(named === 'Team None', `the trigger is named by the label and the value ("${named}")`);
  check(trigger.getAttribute('aria-describedby') === 's1-hint' && select.tabIndex === -1, 'it takes aria-describedby from the select, which leaves the tab order');
  check(s1.querySelector('.ntn-select__value').hasAttribute('data-empty'), 'an empty first value shows as a placeholder');

  click(trigger);
  check(isOpen(s1) && trigger.getAttribute('aria-expanded') === 'true' && document.activeElement === list, 'a click opens the list and focuses it');
  check(list.querySelectorAll('.ntn-select__option').length === 5 && active(s1).textContent === 'None', 'the list is built from the select, the chosen option active');
  check(list.getAttribute('aria-activedescendant') === active(s1).id, 'aria-activedescendant names the active option');
  check(!list.querySelector('img') && list.querySelector('[data-ntn-index="4"] .ntn-select__text').textContent === EVIL, 'labels are drawn as text');
  const walk = [];
  for (let i = 0; i < 4; i++) { key(list, 'ArrowDown'); walk.push(active(s1).dataset.ntnIndex); }
  check(walk.join(',') === '1,2,4,0', `↓ skips the disabled option and wraps (${walk.join(',')})`);
  key(list, 'd');
  check(active(s1).textContent === 'Design', 'typing jumps to the first label that starts with it');
  key(list, 'Enter');
  check(select.value === 'des' && changes.join(',') === 'team' && !isOpen(s1) && document.activeElement === trigger,
    `↵ picks, fires one change on the native select, closes and returns focus (${changes.join(',')})`);
  check(s1.querySelector('.ntn-select__value').textContent === 'Design' && data().get('team') === 'des', 'the trigger shows it, and the form posts it');

  check(key(trigger, 'Enter') && !isOpen(s1), '↵ on the trigger is left to its native click');
  click(trigger);
  check(isOpen(s1), '...which opens it, and it stays open');
  key(list, 'Escape');
  check(!isOpen(s1) && document.activeElement === trigger, 'esc closes and returns focus to the trigger');
  key(trigger, 'ArrowDown');
  check(isOpen(s1), '↓ on the trigger opens it');
  click(list.querySelector('[data-ntn-index="3"]'));
  check(isOpen(s1) && select.value === 'des', 'a disabled option cannot be picked');
  click(list.querySelector('[data-ntn-index="1"]'));
  check(select.value === 'eng' && !isOpen(s1), 'a click picks and closes');

  click(s1.querySelector('.ntn-select__label'));
  check(document.activeElement === trigger && !isOpen(s1), 'a click on the label focuses the trigger');

  form.reset();
  await new Promise((r) => setTimeout(r, 5));
  check(s1.querySelector('.ntn-select__value').textContent === 'None', 'form.reset() redraws the trigger');

  const s2 = $('#s2');
  const search = s2.querySelector('.ntn-select__search');
  click(s2.querySelector('.ntn-select__trigger'));
  check(document.activeElement === search && search.getAttribute('aria-activedescendant') === active(s2).id, 'with data-ntn-search the search box takes focus and the active option');
  const heads = [...s2.querySelectorAll('.ntn-select__group')].map((h) => h.textContent);
  check(heads.join(',') === 'People,Bots' && s2.querySelector('[role="group"]').getAttribute('aria-labelledby') === s2.querySelector('.ntn-select__group').id,
    'an optgroup becomes a group named by its heading');
  check(s2.querySelector('[data-ntn-index="2"]').getAttribute('aria-disabled') === 'true', "a disabled optgroup's options are disabled");
  key(search, 'ArrowDown'); key(search, 'ArrowDown');
  check(active(s2).textContent === 'Ada', '↓ skips headings and disabled options');
  search.value = 'gr';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  const shown = [...s2.querySelectorAll('.ntn-select__option:not([hidden])')].map((o) => o.textContent);
  check(shown.join(',') === 'Grace' && s2.querySelectorAll('[role="group"]')[1].hidden && active(s2).textContent === 'Grace', 'typing filters, hides emptied groups and activates the first hit');
  search.value = 'zzz';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  const empty = s2.querySelector('.ntn-select__empty');
  check(!empty.hidden && empty.textContent === 'No matching people' && s2.querySelector('.ntn-select__list').hidden, 'no hits shows the empty state');
  check(!key(search, 'Enter') && submits === 0 && isOpen(s2), '↵ in the search box never submits the form');
  key(search, 'Escape');

  const s3 = $('#s3');
  const multi = s3.querySelector('select');
  click(s3.querySelector('.ntn-select__trigger'));
  check(s3.querySelector('.ntn-select__list').getAttribute('aria-multiselectable') === 'true', 'a multiple select is a multiselectable listbox');
  click(s3.querySelector('[data-ntn-index="1"]'));
  check(isOpen(s3) && JSON.stringify(data().getAll('ch')) === '["email","slack"]', 'a click toggles an option and keeps the list open');
  check(s3.querySelector('.ntn-select__value').textContent === 'Email, Slack', 'the trigger joins the chosen labels');
  key(s3.querySelector('.ntn-select__list'), ' ');
  check(!multi.options[1].selected && s3.querySelector('[data-ntn-index="1"]').getAttribute('aria-selected') === 'false', 'space toggles the active option');
  click(s3.querySelector('[data-ntn-index="0"]'));
  const v3 = s3.querySelector('.ntn-select__value');
  check(v3.textContent === 'No channels' && v3.hasAttribute('data-empty') && data().getAll('ch').length === 0, 'with nothing chosen it shows data-ntn-placeholder');
  key(s3.querySelector('.ntn-select__list'), 'Escape');

  const off = $('#s4 .ntn-select__trigger');
  click(off);
  check(off.disabled && !isOpen($('#s4')), 'a disabled select has a disabled trigger that does not open');
}

console.log('Enhanced select: free text with data-ntn-free (1.24)');
{
  const { document, window } = await page(
    `<form id="f">
       <label class="ntn-select" id="fr" data-ntn-select data-ntn-free>
         <span class="ntn-select__label">Source</span>
         <span class="ntn-select__control"><select name="src"><option value="">Any</option><option value="google">Google</option><option value="news">Newsletter</option></select></span>
       </label>
       <label class="ntn-select" id="fr2" data-ntn-select data-ntn-search="Find…" data-ntn-free="Add">
         <span class="ntn-select__label">Medium</span>
         <span class="ntn-select__control"><select name="med"><option>email</option></select></span>
       </label>
     </form>`);
  const $ = (sel) => document.querySelector(sel);
  const key = (el, k) => el.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const type = (input, v) => { input.value = v; input.dispatchEvent(new window.Event('input', { bubbles: true })); };
  const changes = [];
  $('#f').addEventListener('change', (e) => changes.push(e.target.name + '=' + e.target.value));
  const asked = [];
  let rewrite = null;
  let refuse = false;
  $('#f').addEventListener('ntn:selectcreate', (e) => {
    asked.push(e.detail.value);
    if (refuse) e.preventDefault();
    if (rewrite) e.detail.value = rewrite(e.detail.value);
  });

  const fr = $('#fr');
  const select = fr.querySelector('select');
  const trigger = fr.querySelector('.ntn-select__trigger');
  const isOpen = () => !fr.querySelector('.ntn-select__panel').hidden;
  const active = () => fr.querySelector('.ntn-select__option[data-ntn-active]');
  const row = () => fr.querySelector('[data-ntn-create]');

  click(trigger);
  const search = fr.querySelector('.ntn-select__search');
  check(search && document.activeElement === search, 'data-ntn-free brings the search box without data-ntn-search');
  check(row() && row().hidden && row().getAttribute('role') === 'option' && row() === fr.querySelector('.ntn-select__list').firstElementChild,
    'the free-text row is the first option, hidden while the search is empty');
  type(search, 'GOOGLE');
  check(row().hidden, 'an exact label match (any case) offers no free-text row');
  type(search, 'news');
  check(row().hidden, 'nor does an exact value match');
  type(search, 'goo');
  check(!row().hidden && row().textContent === 'Use “goo”' && active().textContent === 'Google',
    `a partial match offers the row, but the listed match stays active (${row().textContent})`);
  key(search, 'ArrowUp');
  check(active() === row() && search.getAttribute('aria-activedescendant') === row().id, '↑ reaches the free-text row, named by aria-activedescendant');
  type(search, EVIL);
  check(!row().querySelector('img') && row().textContent === `Use “${EVIL}”` && window.pwned === undefined, 'typed text is drawn as text');
  check(active() === row() && fr.querySelector('.ntn-select__empty').hidden, 'with no listed match the row is active and the empty state stays hidden');

  type(search, '  Partner Site  ');
  key(search, 'Enter');
  check(asked.at(-1) === 'Partner Site', 'Enter fires ntn:selectcreate with the trimmed text');
  check(select.value === 'Partner Site' && select.options[select.options.length - 1].text === 'Partner Site',
    'a new value is appended to the native select and selected');
  check(changes.join() === 'src=Partner Site' && !isOpen() && document.activeElement === trigger,
    `...firing change once, closing and returning focus (${changes.join()})`);
  check(fr.querySelector('.ntn-select__value').textContent === 'Partner Site' && new window.FormData($('#f')).get('src') === 'Partner Site',
    'the trigger shows it and the form posts it');

  click(trigger);
  check([...fr.querySelectorAll('.ntn-select__option:not([data-ntn-create])')].some((o) => o.textContent === 'Partner Site' && o.getAttribute('aria-selected') === 'true'),
    'the added value survives re-opening, chosen');

  rewrite = (v) => v.toLowerCase();
  type(search, 'Google ');
  check(row().hidden, 'trailing spaces still match exactly');
  type(search, 'GOOGLE!');
  click(row());
  check(select.value === 'google!' && select.options.length === 5, 'a listener may rewrite detail.value, and a click chooses the row');
  click(trigger);
  type(search, 'Googl');
  rewrite = () => 'google';
  key(search, 'ArrowUp');
  key(search, 'Enter');
  check(select.value === 'google' && select.options.length === 5 && !isOpen(), 'a rewritten value that exists selects that option, adding none');

  rewrite = null;
  refuse = true;
  const before = changes.length;
  click(trigger);
  type(search, 'nope');
  click(row());
  check(isOpen() && select.value === 'google' && select.options.length === 5 && changes.length === before, 'preventDefault() refuses: nothing changes and the list stays open');
  key(search, 'Escape');
  refuse = false;

  const fr2 = $('#fr2');
  click(fr2.querySelector('.ntn-select__trigger'));
  const s2 = fr2.querySelector('.ntn-select__search');
  type(s2, 'sms');
  check(s2.placeholder === 'Find…' && fr2.querySelector('[data-ntn-create]').textContent === 'Add “sms”', 'a data-ntn-free value replaces the word "Use"');
  key(s2, 'Escape');
}

console.log('Enhanced select: placement and nesting (NTN-54)');
{
  const { document, window, mod } = await page(
    `<label class="ntn-select" id="s" data-ntn-select><span class="ntn-select__label">A</span><span class="ntn-select__control"><select><option>One</option></select></span></label>
     <div class="ntn-dropdown" data-ntn-dropdown id="dd">
       <button type="button" class="ntn-btn" aria-haspopup="dialog">Filters</button>
       <div class="ntn-popover" role="dialog">
         <label class="ntn-select" id="inner" data-ntn-select><span class="ntn-select__label">B</span><span class="ntn-select__control"><select><option>Two</option></select></span></label>
       </div>
     </div>`);
  const shown = new Set();
  window.HTMLElement.prototype.showPopover = function () { shown.add(this); };
  window.HTMLElement.prototype.hidePopover = function () { shown.delete(this); };
  mod.refresh();
  const s = document.getElementById('s');
  const trigger = s.querySelector('.ntn-select__trigger');
  const panel = s.querySelector('.ntn-select__panel');
  check(panel.getAttribute('popover') === 'manual' && !panel.hidden, 'refresh() upgrades the panel to a popover');
  const place = (top, bottom, h) => {
    trigger.getBoundingClientRect = () => ({ top, bottom, left: 50, right: 250, width: 200, height: bottom - top });
    Object.defineProperty(panel, 'offsetHeight', { value: h, configurable: true });
    Object.defineProperty(panel, 'offsetWidth', { value: 204, configurable: true });
    click(trigger);
    const at = [panel.style.left, panel.style.top, panel.getAttribute('data-ntn-side')].join(' ');
    click(trigger);
    return at;
  };
  check(place(100, 134, 200) === '46px 96px bottom', 'the panel covers the trigger: right edges aligned, its top 4px above');
  check(place(700, 734, 200) === '46px 538px top', 'near the bottom it flips: its bottom 4px below the trigger\'s');
  check(place(700, 734, 900).startsWith('46px 8px '), 'too tall either way, it is kept on screen');

  const dd = document.getElementById('dd');
  mod.open(dd);
  const inner = document.getElementById('inner');
  inner.querySelector('.ntn-select__trigger').focus();
  click(inner.querySelector('.ntn-select__trigger'));
  const innerPanel = inner.querySelector('.ntn-select__panel');
  check(shown.has(innerPanel) && dd.hasAttribute('data-ntn-open'), 'a select opens inside an open popover without closing it');
  inner.querySelector('.ntn-select__list').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  check(!shown.has(innerPanel) && dd.hasAttribute('data-ntn-open'), 'esc closes the select only, and leaves the popover open');
}

console.log('Avatar hue (NTN-22)');
{
  const { document, mod } = await page('<span class="ntn-avatar" id="a" data-ntn-avatar-name="Ada Lovelace">AL</span>');
  // The documented vectors (skill/components.md): server-side twins test against these.
  const VECTORS = [['', 0], ['A', 65], ['Ada Lovelace', 235], ['Grace Hopper', 356], ['Zoë', 166], ['😀', 259]];
  const wrong = VECTORS.filter(([n, h]) => mod.avatarHue(n) !== h);
  check(!wrong.length, 'avatarHue() matches the documented vectors' + (wrong.length ? ': ' + wrong.map(([n]) => JSON.stringify(n)).join(' ') : ''));
  check(mod.default.avatarHue === mod.avatarHue, 'avatarHue is on the default export too');
  const a = document.getElementById('a');
  check(a.style.getPropertyValue('--ntn-avatar-hue') === '235', 'data-ntn-avatar-name sets --ntn-avatar-hue from the name');
  a.dataset.ntnAvatarName = 'Grace Hopper';
  mod.refresh(a);
  check(a.style.getPropertyValue('--ntn-avatar-hue') === '356', 'refresh(el) follows a changed name');
}

console.log('Toast (NTN-23)');
{
  const { document, window, mod } = await page('<button id="before">Before</button><dialog id="dlg"><button id="in">In</button></dialog>');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const closes = [];
  document.addEventListener('ntn:toastclose', (e) => closes.push(e.detail.reason));
  const regions = () => document.querySelectorAll('.ntn-toaster');
  const live = (el) => el.isConnected && !el.hasAttribute('data-ntn-leaving');

  check(regions().length === 0, 'importing the module creates no toast region');
  const a = mod.toast({ title: EVIL, message: EVIL, tone: 'success' });
  check(regions().length === 1 && a.element.parentElement === regions()[0], 'the first toast creates its region');
  check(regions()[0].dataset.ntnPlacement === 'top-end' && regions()[0].getAttribute('aria-label') === 'Notifications', 'top-end by default, labelled Notifications');
  check(!a.element.querySelector('img') && window.pwned === undefined, 'title and message are never parsed as HTML');
  check(a.element.querySelector('.ntn-toast__title').textContent === EVIL && a.element.querySelector('.ntn-toast__message').textContent === EVIL, '...they are the literal text');
  check(a.element.classList.contains('ntn-toast--success') && a.element.querySelector('.ntn-toast__icon.fa-circle-check'), 'a tone adds its modifier and icon');
  const close = a.element.querySelector('.ntn-toast__close');
  check(close && close.type === 'button' && close.getAttribute('aria-label') === 'Dismiss' && close.querySelector('.fa-xmark'), 'the close button is a labelled button drawn with the close icon');
  const b = mod.toast('Saved');
  check(regions().length === 1 && b.element.parentElement === regions()[0], 'a second toast reuses the region');
  mod.toast({ message: 'x', placement: 'bottom-start' });
  check(regions().length === 2 && document.querySelector('.ntn-toaster[data-ntn-placement="bottom-start"]'), 'each placement gets its own region');
  await wait(80);
  const polite = document.querySelector('.ntn-toaster__live[aria-live="polite"]');
  check(polite && polite.textContent === 'x', `the polite live region announces the newest (${polite && polite.textContent})`);
  const d = mod.toast({ message: 'Failed', tone: 'danger', duration: 0 });
  await wait(80);
  const assertive = document.querySelector('.ntn-toaster__live[aria-live="assertive"]');
  check(assertive && assertive.textContent === 'Failed' && !d.element.hasAttribute('role'), 'a danger toast is announced assertively, once (the toast itself is not live)');

  click(close);
  check(closes.at(-1) === 'dismiss' && a.element.hasAttribute('data-ntn-leaving'), 'the close button dismisses (reason "dismiss")');
  b.close();
  check(closes.at(-1) === 'api', 'handle.close() closes (reason "api")');
  await wait(220);
  check(!a.element.isConnected && !b.element.isConnected, 'closed toasts leave the DOM after their exit');

  const s = mod.toast({ message: 'slow', duration: 100 });
  s.element.dispatchEvent(new window.MouseEvent('mouseenter'));
  await wait(160);
  check(live(s.element) && s.element.hasAttribute('data-ntn-paused'), 'hovering pauses the timer');
  s.element.dispatchEvent(new window.MouseEvent('mouseleave'));
  await wait(160);
  check(!live(s.element) && closes.at(-1) === 'timeout', 'leaving resumes it, and it times out (reason "timeout")');

  const f = mod.toast({ message: 'focus', duration: 100 });
  const before = document.getElementById('before');
  before.focus();
  f.element.querySelector('.ntn-toast__close').focus();
  await wait(160);
  check(live(f.element), 'keyboard focus inside pauses the timer');
  document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  check(!live(f.element) && closes.at(-1) === 'dismiss', 'Escape closes the focused toast');
  check(document.activeElement === before, 'focus goes back to where it was before the toast');

  check(live(d.element), 'duration: 0 stays until dismissed');
  closes.length = 0;
  const many = Array.from({ length: 7 }, (_, i) => mod.toast({ message: 'n' + i, duration: 0 }));
  const shown = [...regions()[0].querySelectorAll('.ntn-toast')].filter(live);
  check(shown.length === 5 && !live(many[0].element) && !live(many[1].element) && live(many[6].element),
    `the stack caps at 5 and drops the oldest (${shown.length} shown)`);
  check(closes.filter((r) => r === 'overflow').length === 3, `the dropped ones close with reason "overflow" (${closes.join(',')})`);

  // jsdom has no :modal, so stand in for showModal() / close() on this one dialog.
  const dlg = document.getElementById('dlg');
  const matches = window.Element.prototype.matches;
  dlg.matches = (sel) => (sel === ':modal' ? dlg.open : matches.call(dlg, sel));
  dlg.setAttribute('open', '');
  const m = mod.toast({ message: 'in the modal', duration: 0 });
  check(m.element.closest('dialog') === dlg, 'while a modal is open, the toast mounts inside it (outside is inert)');
  check(dlg.querySelector('.ntn-toaster__live[aria-live="polite"]'), '...with its own live region, since the page is hidden from assistive tech');
  dlg.removeAttribute('open');
  dlg.dispatchEvent(new window.Event('close'));
  check(live(m.element) && !m.element.closest('dialog') && m.element.closest('.ntn-toaster').parentElement === document.body,
    'when the modal closes, its toasts move to the page');
}

console.log('Drop area (NTN-24)');
{
  const { document, window } = await page(
    `<label class="ntn-dropzone" data-ntn-dropzone id="dz">
       <input type="file" multiple id="dz-input">
       <span class="ntn-dropzone__icon"><i class="fa-light fa-cloud-arrow-up"></i></span>
       <span class="ntn-dropzone__title" id="dz-title">Drop files</span>
     </label>
     <label class="ntn-dropzone" data-ntn-dropzone aria-disabled="true" id="off"><span id="off-title">Off</span></label>`);
  // jsdom has no DragEvent; a plain event with a dataTransfer stands in.
  const drag = (el, type, types = ['Files'], files = []) => {
    const e = new window.Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(e, 'dataTransfer', { value: { types, files } });
    el.dispatchEvent(e);
    return e;
  };
  const dz = document.getElementById('dz');
  const title = document.getElementById('dz-title');
  const input = document.getElementById('dz-input');
  const on = () => dz.hasAttribute('data-ntn-dragover');
  const got = [];
  document.addEventListener('ntn:files', (e) => got.push(e.detail.files.map((f) => f.name).join(',')));

  drag(dz, 'dragenter');
  check(on(), 'a file drag entering the area sets data-ntn-dragover');
  drag(title, 'dragenter');
  drag(dz, 'dragleave');
  check(on(), 'moving onto a child (enter child, leave parent) keeps it');
  drag(title, 'dragleave');
  check(!on(), 'leaving the last one clears it');

  drag(dz, 'dragenter', ['text/plain']);
  check(!on(), 'a drag without files (a tree row) is ignored');
  check(!drag(dz, 'dragover', ['text/plain']).defaultPrevented, '...and its dragover is left alone');
  check(drag(dz, 'dragover').defaultPrevented, 'a file dragover is accepted, so a near miss never opens the file');

  drag(dz, 'dragenter');
  const dropped = drag(title, 'drop', ['Files'], [{ name: 'a.png' }, { name: 'b.pdf' }]);
  check(!on() && dropped.defaultPrevented && got.at(-1) === 'a.png,b.pdf', `a drop beside the input clears the state and fires ntn:files (${got.at(-1)})`);
  drag(dz, 'dragenter');
  const native = drag(input, 'drop', ['Files'], [{ name: 'c.png' }]);
  check(!on() && !native.defaultPrevented && got.length === 1, 'a drop on the input is left to the browser (its change fires ntn:files)');
  input.dispatchEvent(new window.Event('change', { bubbles: true }));
  check(got.length === 2 && got.at(-1) === '', 'picking files fires ntn:files once, with the input\'s files');

  const off = document.getElementById('off');
  drag(off, 'dragenter');
  check(!off.hasAttribute('data-ntn-dragover'), 'an aria-disabled area ignores drags');
}

console.log('Sidebar drawer on a phone (R11)');
{
  const { document, window } = await page(
    `<aside class="ntn-sidebar" id="sb"><nav class="ntn-sidebar__nav">
       <a class="ntn-sidebar__item" href="#a">A</a><a class="ntn-sidebar__item" href="#b" aria-current="page">B</a>
     </nav></aside>
     <div class="ntn-sidebar__scrim"></div>
     <button type="button" data-ntn-toggle=".ntn-sidebar" aria-expanded="false">Menu</button>`);
  const sb = document.getElementById('sb');
  const toggle = document.querySelector('[data-ntn-toggle]');
  const key = (k) => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true }));
  let phone = false;
  globalThis.matchMedia = (q) => ({ matches: phone && q === '(max-width: 720px)', media: q, addEventListener() {}, removeEventListener() {} });

  click(toggle);
  check(sb.hasAttribute('data-collapsed') && !sb.hasAttribute('data-open'), 'wide screen: the toggle collapses to the rail, as before');
  click(toggle);

  phone = true;
  toggle.focus();
  click(toggle);
  check(sb.hasAttribute('data-open') && !sb.hasAttribute('data-collapsed'), 'phone: the same toggle opens the drawer instead');
  check(toggle.getAttribute('aria-expanded') === 'true', 'the toggle reports aria-expanded="true"');
  check(document.activeElement === sb.querySelector('[aria-current="page"]'), 'focus moves to the current item');
  key('Escape');
  check(!sb.hasAttribute('data-open') && document.activeElement === toggle, 'Escape closes it and returns focus to the toggle');
  click(toggle);
  click(document.querySelector('.ntn-sidebar__scrim'));
  check(!sb.hasAttribute('data-open') && toggle.getAttribute('aria-expanded') === 'false', 'a click on the scrim closes it');
  delete globalThis.matchMedia;
}

console.log('Tree keyboard moves are handle-gated (NTN-25)');
{
  const item = (id, grip) => `<div class="ntn-tree__item" role="treeitem" data-ntn-id="${id}"><div class="ntn-tree__row">` +
    (grip ? '<span class="ntn-tree__grip" aria-hidden="true"></span>' : '') + `<span class="ntn-tree__label">${id}</span></div></div>`;
  const { document, window } = await page(
    `<div class="ntn-tree" role="tree" id="ro" data-ntn-tree>${item('a', false)}${item('b', false)}</div>
     <div class="ntn-tree" role="tree" id="rw" data-ntn-tree>${item('c', true)}${item('d', true)}</div>`);
  const moves = [];
  document.addEventListener('ntn:treemove', (e) => moves.push(e.detail));
  const order = (id) => [...document.querySelectorAll(`#${id} > .ntn-tree__item`)].map((i) => i.dataset.ntnId).join('');
  const altDown = (el) => {
    el.focus();
    const e = new window.KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true });
    el.dispatchEvent(e);
    return e;
  };

  const ro = altDown(document.querySelector('[data-ntn-id="a"]'));
  check(order('ro') === 'ab' && moves.length === 0, 'alt+↓ on a grip-less tree leaves the order alone and fires no ntn:treemove');
  check(!ro.defaultPrevented, '...and leaves the key to the browser');
  const c = document.querySelector('[data-ntn-id="c"]');
  const rw = altDown(c);
  check(order('rw') === 'dc' && moves.length === 1 && moves[0].position === 'after' && rw.defaultPrevented,
    `with grips, alt+↓ still moves (${order('rw')}, ${moves.length} event)`);
  check(document.activeElement === c, 'the moved item keeps focus');
}

console.log('Tree Enter follows a label link (NTN-26)');
{
  const { document, window } = await page(
    `<div class="ntn-tree" role="tree" data-ntn-tree>
       <div class="ntn-tree__item" role="treeitem" aria-expanded="false" data-ntn-id="a">
         <div class="ntn-tree__row"><a class="ntn-tree__label" href="#a" tabindex="-1">A</a></div>
         <div class="ntn-tree__group" role="group">
           <div class="ntn-tree__item" role="treeitem" data-ntn-id="a1"><div class="ntn-tree__row"><span class="ntn-tree__label">A1</span></div></div>
         </div>
       </div>
       <div class="ntn-tree__item" role="treeitem" aria-expanded="false" data-ntn-id="b">
         <div class="ntn-tree__row"><span class="ntn-tree__label">B</span></div>
         <div class="ntn-tree__group" role="group">
           <div class="ntn-tree__item" role="treeitem" data-ntn-id="b1"><div class="ntn-tree__row"><span class="ntn-tree__label">B1</span></div></div>
         </div>
       </div>
     </div>`);
  const enter = (el) => {
    el.focus();
    el.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  };
  const a = document.querySelector('[data-ntn-id="a"]');
  const b = document.querySelector('[data-ntn-id="b"]');
  let clicks = 0;
  document.querySelector('a.ntn-tree__label').addEventListener('click', () => clicks++);
  let toggles = 0;
  document.addEventListener('ntn:treetoggle', () => toggles++);

  enter(a);
  check(clicks === 1, `↵ clicks the row's label link once (${clicks})`);
  check(a.getAttribute('aria-selected') === 'true' && a.getAttribute('aria-expanded') === 'true' && toggles === 1,
    `...which selects the item and opens the folder exactly once (${toggles} toggle)`);
  enter(b);
  check(clicks === 1 && b.getAttribute('aria-selected') === 'true' && b.getAttribute('aria-expanded') === 'true',
    'a row without a link still selects and toggles on ↵');
}

console.log('Generated buttons never submit a form');
{
  const rows = Array.from({ length: 12 }, (_, i) => `<tr><td>${i}</td></tr>`).join('');
  const { document } = await page(
    `<form><table class="ntn-table" id="t" data-ntn-paginate="5"><tbody>${rows}</tbody></table>
       <div data-ntn-table-scope="#t"><nav data-ntn-pages></nav></div></form>`);
  const pages = [...document.querySelectorAll('[data-ntn-pages] button')];
  check(pages.length > 0 && pages.every((b) => b.type === 'button'), `pager buttons are type="button" (${pages.length} rendered)`);
}

console.log('Kitchen sink code view (NTN-1)');
{
  const raw = await readFile(resolve(root, 'examples/kitchen-sink.html'), 'utf8');
  check(/<script src="sink-code\.js"><\/script>\s*<\/body>/.test(raw),
    'sink-code.js is a plain classic script at the end of <body>, so it reads the markup before nocturne.js runs');
  // The page's own scripts are stripped: none of them is under test, and nocturne.js never loads here.
  const dom = new JSDOM(raw.replace(/<script\b[\s\S]*?<\/script>/g, ''),
    { runScripts: 'outside-only', url: 'http://localhost/examples/kitchen-sink.html' });
  const { window } = dom;
  const document = window.document;
  let copied = null;
  Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async (t) => { copied = t; } } });
  window.eval(await readFile(resolve(root, 'examples/sink-code.js'), 'utf8'));

  const sections = [...document.querySelectorAll('.sink')];
  const bare = sections.filter((s) => !s.querySelector('[data-sink-example], textarea[data-sink-source], .sink__snippet')).map((s) => s.id);
  check(sections.length > 0 && !bare.length, `every section shows code: an example or a source${bare.length ? ' (missing: ' + bare.join(', ') + ')' : ''}`);
  const inline = document.querySelectorAll('textarea[data-sink-inline]');
  const shown = [...document.querySelectorAll('.sink__snippet')].filter((b) => !b.closest('.sink__codeview'));
  check(!inline.length && shown.length >= 4, `inline sources are shown in place (${shown.length})`);
  // Sections whose code is all inline (JavaScript) need no panel; every other one gets one button.
  const coded = sections.filter((s) => document.getElementById(s.id + '-code'));
  const strays = sections.filter((s) => !coded.includes(s) && s.querySelector('.sink__codetoggle')).map((s) => s.id);
  const toggles = coded.map((s) => s.querySelectorAll('.sink__head .sink__codetoggle'));
  check(coded.length >= sections.length - 2 && toggles.every((t) => t.length === 1) && !strays.length,
    `every section with a Code panel gets exactly one Code button (${coded.length} of ${sections.length})`);
  const pairs = toggles.map((t) => [t[0], document.getElementById(t[0]?.getAttribute('aria-controls'))]);
  check(pairs.every(([b, p]) => p && b.getAttribute('aria-expanded') === 'false' && p.hidden), 'code is off by default: every panel starts hidden');

  const code = [...document.querySelectorAll('.sink__pre')].map((p) => p.textContent);
  const dirty = code.filter((c) => !c.trim() || /sink__|data-sink|=""/.test(c));
  check(code.length >= sections.length && !dirty.length,
    `${code.length} snippets, none empty or carrying page chrome${dirty.length ? ': ' + dirty[0].slice(0, 80) : ''}`);
  check(document.querySelector('.sink__pre .sink__tok-tag') && document.querySelector('.sink__pre .sink__tok-attr'), 'snippets are coloured');

  const [button, panel] = pairs[0];
  button.click();
  check(!panel.hidden && button.getAttribute('aria-expanded') === 'true', 'a Code button opens its own panel');
  check(pairs.slice(1).every(([, p]) => p.hidden), '...and no other');
  button.click();
  const all = document.getElementById('code-toggle');
  all.click();
  check(pairs.every(([b, p]) => !p.hidden && b.getAttribute('aria-expanded') === 'true') && all.getAttribute('aria-pressed') === 'true',
    'the top-bar button opens every panel');
  all.click();
  check(pairs.every(([, p]) => p.hidden) && all.getAttribute('aria-pressed') === 'false', '...and closes them again');

  const pre = panel.querySelector('.sink__pre');
  panel.querySelector('.sink__snippet-head button').click();
  await new Promise((r) => setTimeout(r, 0));
  check(copied === pre.textContent, 'Copy puts the snippet text on the clipboard');
  window.close();
}

console.log('Pill toggle group slides one pill (NTN-35)');
{
  // jsdom has no layout: give each button a box, then press one and read the ink it publishes.
  const { document } = await page(
    `<div class="ntn-toggle-group ntn-toggle-group--pill" id="g">
       <button class="ntn-toggle-group__btn" aria-pressed="true">Day</button>
       <button class="ntn-toggle-group__btn" aria-pressed="false">Week</button>
     </div>
     <div class="ntn-toggle-group ntn-toggle-group--pill" id="m" data-multi>
       <button class="ntn-toggle-group__btn" aria-pressed="true">A</button>
     </div>`);
  const group = document.getElementById('g');
  const [day, week] = group.querySelectorAll('.ntn-toggle-group__btn');
  [[day, 3, 50], [week, 56, 60]].forEach(([b, left, width]) => {
    Object.defineProperty(b, 'offsetLeft', { configurable: true, get: () => left });
    Object.defineProperty(b, 'offsetWidth', { configurable: true, get: () => width });
  });
  click(week);
  check(week.getAttribute('aria-pressed') === 'true' && group.hasAttribute('data-ntn-ink')
    && group.style.getPropertyValue('--ntn-toggle-x') === '56px' && group.style.getPropertyValue('--ntn-toggle-w') === '60px',
    `pressing a choice moves the pill to it (x ${group.style.getPropertyValue('--ntn-toggle-x') || 'unset'}, w ${group.style.getPropertyValue('--ntn-toggle-w') || 'unset'})`);
  const multi = document.getElementById('m');
  check(!multi.hasAttribute('data-ntn-ink') && !multi.style.getPropertyValue('--ntn-toggle-w'), 'a data-multi pill group publishes no sliding pill');
}

console.log('Kitchen sink tabs switch panels (NTN-34)');
{
  // A tablist with no panels picks a value, which is a toggle group's job. Every enabled tab in the
  // kitchen sink names a panel that exists, so the examples never teach the other use.
  const raw = await readFile(resolve(root, 'examples/kitchen-sink.html'), 'utf8');
  const { document } = new JSDOM(raw.replace(/<script\b[\s\S]*?<\/script>/g, '')).window;
  const tabs = [...document.querySelectorAll('.ntn-tabs__tab')].filter((t) => !t.disabled && t.getAttribute('aria-disabled') !== 'true');
  const orphans = tabs.filter((t) => { const sel = t.getAttribute('data-ntn-panel'); return !sel || !document.querySelector(sel); });
  check(tabs.length > 0 && orphans.length === 0,
    `each of the ${tabs.length} enabled tabs switches a panel that exists` + (orphans.length ? ': ' + orphans.map((t) => t.textContent.trim()).join(', ') : ''));
}

console.log('Kitchen sink covers the library (NTN-46)');
{
  // A block is the leading ntn-* name of a class in dist, before any __element or --modifier.
  const css = (await readFile(resolve(root, 'dist/nocturne.css'), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  const dist = new Set([...css.matchAll(/\.(ntn-[a-zA-Z0-9_-]+)/g)].map((m) => m[1]));
  const blocks = [...new Set([...dist].map((c) => c.split(/__|--/)[0]))];
  const JS_ONLY = ['ntn-toaster']; // created by toast(), never written in markup
  const raw = await readFile(resolve(root, 'examples/kitchen-sink.html'), 'utf8');
  const { document } = new JSDOM(raw.replace(/<script\b[\s\S]*?<\/script>/g, '')).window;
  const used = new Set([...document.querySelectorAll('[class]')].flatMap((e) => [...e.classList]).filter((c) => c.startsWith('ntn-')));
  const missing = blocks.filter((b) => !used.has(b) && !JS_ONLY.includes(b));
  check(!missing.length, `every one of the ${blocks.length} blocks in dist is shown${missing.length ? ' (missing: ' + missing.join(', ') + ')' : ''}`);
  const typos = [...used].filter((c) => !dist.has(c));
  check(!typos.length, `every ntn-* class in the sink exists in dist${typos.length ? ' (unknown: ' + typos.join(', ') + ')' : ''}`);
  const ids = [...document.querySelectorAll('section.sink[id]')].map((s) => s.id);
  const links = [...document.querySelectorAll('#index a[href^="#"]')].map((a) => a.getAttribute('href').slice(1));
  const unlinked = ids.filter((id) => links.filter((l) => l === id).length !== 1);
  const dangling = links.filter((l) => !ids.includes(l));
  check(!unlinked.length && !dangling.length,
    `each of the ${ids.length} sections has one index link, and every link a section` +
    (unlinked.length ? ` (unlinked: ${unlinked.join(', ')})` : '') + (dangling.length ? ` (dangling: ${dangling.join(', ')})` : ''));

  // The example pages (NTN-48): library classes only, and each one linked from the sink's index.
  const pages = (await readdir(resolve(root, 'examples'))).filter((f) => f.endsWith('.html') && f !== 'kitchen-sink.html');
  for (const file of pages) {
    const page = new JSDOM(await readFile(resolve(root, 'examples', file), 'utf8')).window.document;
    const unknown = [...new Set([...page.querySelectorAll('[class]')].flatMap((e) => [...e.classList]))]
      .filter((c) => !c.startsWith('fa-') && !dist.has(c));
    check(!unknown.length, `${file} uses only classes from dist${unknown.length ? ' (unknown: ' + unknown.join(', ') + ')' : ''}`);
    check(document.querySelector(`#index a[href="${file}"]`), `${file} is linked from the sink's index`);
    page.querySelectorAll('[class]').forEach((e) => e.classList.forEach((c) => used.add(c)));
  }
  check(pages.length >= 1, `${pages.length} example page(s) checked`);

  // Every class, not just every block (NTN-50): each modifier and element in dist appears in the
  // sink or an example page. The exceptions are drawn by nocturne.js, so the live demos show them.
  const DRAWN = [
    'ntn-combo__chip', 'ntn-combo__chip-x', 'ntn-combo__more',                     // combo chips
    'ntn-daterange__head', 'ntn-daterange__month', 'ntn-daterange__year', 'ntn-daterange__nav', 'ntn-daterange__grid',
    'ntn-daterange__dow', 'ntn-daterange__day', 'ntn-daterange__panel--narrow',    // calendar
    'ntn-toaster', 'ntn-toaster__live',                                            // toast()
    'ntn-select__trigger', 'ntn-select__value', 'ntn-select__panel', 'ntn-select__search',
    'ntn-select__list', 'ntn-select__option', 'ntn-select__text', 'ntn-select__tick',
    'ntn-select__group', 'ntn-select__empty',                                      // data-ntn-select
  ];
  const stale = DRAWN.filter((c) => !dist.has(c));
  const unshown = [...dist].filter((c) => !used.has(c) && !DRAWN.includes(c));
  check(!unshown.length && !stale.length,
    `every one of the ${dist.size} classes in dist has an example (${DRAWN.length} are drawn by nocturne.js)` +
    (unshown.length ? ` (no example: ${unshown.join(', ')})` : '') + (stale.length ? ` (allowlisted but gone: ${stale.join(', ')})` : ''));
}

console.log('Source guard');
{
  const src = await readFile(resolve(root, 'js/nocturne.js'), 'utf8');
  const writes = src.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => /innerHTML\s*=|insertAdjacentHTML|outerHTML\s*=/.test(l));
  // Allowed: the pager (page numbers only) and the calendar grid (dates and weekday initials only).
  const allowed = writes.filter(([, l]) => /el\.innerHTML = pageList\(|grid\.innerHTML = DOW/.test(l));
  check(writes.length === allowed.length,
    'raw HTML is only written from numbers and dates' + (writes.length > allowed.length ? ': lines ' + writes.filter((w) => !allowed.includes(w)).map((w) => w[0]).join(', ') : ''));
}

console.log(failures ? `\n${failures} failure(s)` : '\nAll DOM checks passed');
process.exitCode = failures ? 1 : 0;
