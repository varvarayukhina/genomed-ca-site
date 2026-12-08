// Общее для всех страниц: язык, страна для цен, поиск в шапке, шапка.
import { LANGS, UI, DIRS } from './content.js';
import { TESTS } from './catalog-data.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LANG_IDS = LANGS.map((l) => l.id);
const dirById = new Map(DIRS.map((d) => [d.id, d]));
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mqMobile = matchMedia('(max-width: 760px)');
const mqShortPh = matchMedia('(max-width: 520px)');
// страна по умолчанию для цен: прайсы есть только у KZ и UZ
const COUNTRY_BY_LANG = { kk: 'kz', ky: 'kz', uz: 'uz', ru: 'uz' };

export const state = { lang: initialLang(), country: null };
state.country = initialCountry();
export const t = (k) => UI[state.lang][k];
export const scrollBehavior = () => (reduced.matches ? 'auto' : 'smooth');

function initialLang() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (LANG_IDS.includes(fromUrl)) return fromUrl;
  const saved = localStorage.getItem('gm-lang');
  return LANG_IDS.includes(saved) ? saved : 'ru';
}
function initialCountry() {
  const saved = localStorage.getItem('gm-country');
  return ['kz', 'uz'].includes(saved) ? saved : COUNTRY_BY_LANG[state.lang];
}

export function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  n.append(...kids);
  return n;
}
export function icon(id) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'ico');
  s.setAttribute('aria-hidden', 'true');
  const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  u.setAttribute('href', `#i-${id}`);
  s.append(u);
  return s;
}

/* ── ссылки между страницами с сохранением языка ── */
export function pageUrl(path, params = {}, hash = '') {
  const u = new URL(path, location.href);
  u.searchParams.set('lang', state.lang);
  for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v);
  u.hash = hash;
  return u.pathname.split('/').pop() + u.search + u.hash;
}
export const catalogUrl = (params = {}, hash = '') => pageUrl('catalog.html', params, hash);

/* ── цены и сроки ── */
const nf = new Intl.NumberFormat('ru-RU');
const prRu = new Intl.PluralRules('ru-RU');
const DAYS = {
  ru: (n) => `${n} ${{ one: 'рабочий день', few: 'рабочих дня', many: 'рабочих дней', other: 'рабочего дня' }[prRu.select(n)]}`,
  kk: (n) => `${n} жұмыс күні`,
  ky: (n) => `${n} иш күнү`,
  uz: (n) => `${n} ish kuni`,
};
/** [цена, срок] для выбранной страны или null */
export const offer = (test) => test[state.country];
export const fmtPrice = (p) => (state.country === 'kz' ? `${nf.format(p)} ₸` : `${nf.format(p)} ${t('curUz')}`);
export const fmtDays = (n) => DAYS[state.lang](n);

export function renderCountry(box) {
  box.replaceChildren(...[['kz', t('countryKz')], ['uz', t('countryUz')]].map(([id, label]) => el('button', {
    type: 'button', 'aria-pressed': String(state.country === id),
    onclick: () => { state.country = id; localStorage.setItem('gm-country', id); renderAll(); },
  }, label)));
  box.setAttribute('aria-label', t('countryLabel'));
}

/* ── рендер ── */
const renderers = [];
export const onRender = (fn) => renderers.push(fn);

function applyStatic() {
  const L = LANGS.find((l) => l.id === state.lang);
  document.documentElement.lang = L.html;
  const titleKey = document.body.dataset.titleKey;
  document.title = titleKey ? `${t(titleKey)} — ${t('brand')}` : t('title');
  $('meta[name="description"]').content = t('description');
  $$('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
  $$('[data-i18n-aria]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.i18nAria)));
  $$('a[data-page]').forEach((a) => { a.href = pageUrl(a.dataset.page, {}, a.dataset.hash ? `#${a.dataset.hash}` : ''); });
  setPlaceholder();
}
function setPlaceholder() {
  $('#q').placeholder = t(mqShortPh.matches ? 'searchPhShort' : 'searchPh');
}
function renderLangs() {
  $('#langs').replaceChildren(...LANGS.map((l) => el('button', {
    type: 'button', lang: l.html, 'aria-pressed': String(l.id === state.lang), 'aria-label': l.name, title: l.name,
    onclick: () => setLang(l.id),
  }, l.short)));
}
function renderPopularQueries() {
  $('#pop').replaceChildren(...t('popularList').map((w) => el('button', {
    type: 'button',
    onclick: () => { input.value = w; openResults(); input.focus(); },
  }, w)));
}

export function renderAll() {
  applyStatic();
  renderLangs();
  renderPopularQueries();
  renderers.forEach((fn) => fn());
  if (input.value.trim() && !panel.hidden) openResults();
  document.dispatchEvent(new CustomEvent('gm:render', { detail: { lang: state.lang } }));
}

function setLang(id) {
  state.lang = id;
  localStorage.setItem('gm-lang', id);
  if (!localStorage.getItem('gm-country')) state.country = COUNTRY_BY_LANG[id];
  const url = new URL(location.href);
  url.searchParams.set('lang', id);
  history.replaceState(null, '', url);
  renderAll();
}

/* ── поиск: нормализация и индекс по четырём языкам ── */
const FOLD = { ё: 'е', ә: 'а', ғ: 'г', қ: 'к', ң: 'н', ө: 'о', ұ: 'у', ү: 'у', һ: 'х', і: 'и' };
const norm = (s) => s.toLowerCase()
  .replace(/[ёәғқңөұүһі]/g, (c) => FOLD[c])
  .replace(/[‘’ʻʼ'`]/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim();
const ENTRIES = Object.entries(TESTS).map(([code, x]) => {
  const d = dirById.get(x.dir);
  return {
    code, x,
    hay: norm([code, x.keys, d.keys, ...LANG_IDS.map((l) => x.name[l]), ...LANG_IDS.map((l) => d.name[l])].join(' ')),
  };
});

export function search(q) {
  const nq = norm(q);
  if (!nq) return [];
  const toks = nq.split(' ');
  return ENTRIES
    .map((e, i) => ({ ...e, i }))
    .filter((e) => toks.every((k) => e.hay.includes(k)))
    .map((e) => {
      const name = norm(e.x.name[state.lang]);
      const score = (e.code.startsWith(nq) ? 100 : 0) + (name.startsWith(nq) ? 30 : 0) + (name.includes(nq) ? 10 : 0);
      return { ...e, score };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((e) => e.code);
}

const search$ = $('.search');
const input = $('#q');
const panel = $('#q-panel');
const list = $('#q-list');
const MAX = 7;
let results = [];
let active = -1;
let handlers = { pick: () => {}, showAll: () => {} };

/** pick(code) — выбор результата; showAll(query) — «все результаты» */
export function initSearch(h) { handlers = h; }

function openResults() {
  const q = input.value;
  search$.classList.toggle('has-q', q.length > 0);
  $('.search__clear').hidden = q.length === 0;
  if (!q.trim()) { closeResults(); return; }
  results = search(q);
  active = -1;
  input.removeAttribute('aria-activedescendant');
  list.replaceChildren(...results.slice(0, MAX).map((code, i) => {
    const x = TESTS[code];
    const o = offer(x);
    return el('li', {
      role: 'option', id: `opt-${i}`, 'aria-selected': 'false',
      onpointerdown: (e) => e.preventDefault(),
      onclick: () => pick(code),
    },
    el('span', { class: 'opt__name' }, x.name[state.lang]),
    el('span', { class: 'opt__meta' }, o ? `${code} · ${fmtPrice(o[0])}` : code));
  }));
  $('#q-status').textContent = results.length ? t('found').replace('{n}', results.length) : t('empty');
  $('#q-all').hidden = results.length < 2;
  panel.hidden = false;
  input.setAttribute('aria-expanded', 'true');
}
function closeResults() {
  panel.hidden = true;
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
  active = -1;
}
function move(d) {
  const n = list.children.length;
  if (!n) return;
  active = (active + d + n) % n;
  [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
  input.setAttribute('aria-activedescendant', `opt-${active}`);
  list.children[active].scrollIntoView({ block: 'nearest' });
}
function pick(code) {
  closeResults();
  input.blur();
  handlers.pick(code);
}

input.addEventListener('input', openResults);
input.addEventListener('focus', () => { if (input.value.trim()) openResults(); });
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); if (panel.hidden) openResults(); else move(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
  else if (e.key === 'Enter') {
    e.preventDefault();
    const code = results[Math.max(active, 0)];
    if (code && !panel.hidden) pick(code);
  } else if (e.key === 'Escape') {
    if (!panel.hidden) closeResults();
    else { input.value = ''; openResults(); }
  }
});
search$.addEventListener('focusout', (e) => { if (!search$.contains(e.relatedTarget)) closeResults(); });
panel.addEventListener('pointerdown', (e) => { if (e.target.closest('li')) e.preventDefault(); });
$('.search__clear').addEventListener('click', () => { input.value = ''; openResults(); input.focus(); });
$('#q-all').addEventListener('click', () => { const q = input.value.trim(); closeResults(); handlers.showAll(q); });
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest('input, textarea, [contenteditable="true"]')) return;
  e.preventDefault();
  input.focus();
});
mqShortPh.addEventListener('change', setPlaceholder);

/* ── шапка: высота, бургер, прятать на мобиле при скролле вниз ── */
const top = $('#top');
const nav = $('#nav');
const burger = $('.burger');
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--top-h', `${top.offsetHeight}px`);
}).observe(top);

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); } });

let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  const tuck = mqMobile.matches && y > lastY && y > 160 && !nav.classList.contains('is-open') && document.activeElement !== input;
  if (y !== lastY) top.classList.toggle('is-tucked', tuck);
  lastY = y;
}, { passive: true });

/** вспышка строки/карточки после перехода */
export function flash(node) {
  node.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
  node.classList.remove('is-flash');
  void node.offsetWidth;
  node.classList.add('is-flash');
  node.focus({ preventScroll: true });
}
