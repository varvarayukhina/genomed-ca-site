// Каталог: плитки типов анализов (фильтр) на тёмной шапке, ниже карточки с ценами.
import { TYPE_NAMES } from './content.js';
import { TESTS, TYPES } from './catalog-data.js';
import {
  $, el, icon, state, t, onRender, renderAll, initSearch, search,
  offer, fmtPrice, fmtDays, renderCountry, flash, scrollBehavior,
} from './common.js';

const params = new URLSearchParams(location.search);
const page = {
  type: TYPES.includes(params.get('type')) ? params.get('type') : 'all',
  q: params.get('q') ?? '',
  sort: 'price',
};

const ALL = Object.keys(TESTS);
const typeCodes = (tid) => ALL.filter((c) => TESTS[c].type === tid);
const priceOf = (c) => offer(TESTS[c])?.[0] ?? Infinity;
const SORTS = {
  price: (a, b) => priceOf(a) - priceOf(b),
  days: (a, b) => (offer(TESTS[a])?.[1] ?? Infinity) - (offer(TESTS[b])?.[1] ?? Infinity) || priceOf(a) - priceOf(b),
  name: (a, b) => TESTS[a].name[state.lang].localeCompare(TESTS[b].name[state.lang], state.lang),
};
const sorted = (codes) => [...codes].sort(SORTS[page.sort]);

const prRu = new Intl.PluralRules('ru-RU');
const COUNT = {
  ru: (n) => `${n} ${{ one: 'исследование', few: 'исследования', many: 'исследований', other: 'исследования' }[prRu.select(n)]}`,
  kk: (n) => `${n} зерттеу`,
  ky: (n) => `${n} изилдөө`,
  uz: (n) => `${n} ta tekshiruv`,
};
const fromPrice = (codes) => {
  const min = Math.min(...codes.map(priceOf));
  return Number.isFinite(min) ? t('priceFrom').replace('{p}', fmtPrice(min)) : '';
};

/* ── карточка ── */
function card(code, showType) {
  const x = TESTS[code];
  const o = offer(x);
  return el('li', { class: 'vcard', id: `t-${code}`, tabindex: '-1' },
    showType ? el('span', { class: 'vcard__type' }, TYPE_NAMES[x.type].name[state.lang]) : '',
    el('span', { class: 'vcard__name' }, x.name[state.lang]),
    el('span', { class: 'vcard__foot' },
      o ? el('span', { class: 'vcard__price' }, fmtPrice(o[0])) : el('span', { class: 'vcard__na' }, t('naKz')),
      el('span', { class: 'vcard__meta' },
        o ? el('span', { class: 'vcard__days' }, icon('clock'), fmtDays(o[1])) : '',
        el('span', { class: 'vcard__code' }, el('span', { class: 'sr' }, `${t('catCode')} `), code))));
}
const grid = (codes, showType) => el('ul', { class: 'vgrid' }, ...codes.map((c) => card(c, showType)));

/* ── шапка: плитки типов ── */
function tile(id, name, codes, img) {
  return el('button', {
    type: 'button', class: `ttile${img ? '' : ' ttile--all'}`, 'aria-pressed': String(!page.q && page.type === id), 'data-ty': id,
    onclick: () => {
      page.type = id; page.q = '';
      render();
      $('.cb').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    },
  },
  img ? el('img', { class: 'ttile__img', src: img, alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => e.target.remove() }) : '',
  el('span', { class: 'ttile__name' }, name),
  el('span', { class: 'ttile__meta' }, `${COUNT[state.lang](codes.length)}`));
}
function renderTiles() {
  $('#type-tiles').replaceChildren(
    tile('all', t('allTypes'), ALL, null),
    ...TYPES.map((tid) => tile(tid, TYPE_NAMES[tid].name[state.lang], typeCodes(tid), TYPE_NAMES[tid].img)),
  );
}

function renderSort() {
  $('#sort').replaceChildren(...[['price', t('sortPrice')], ['days', t('sortDays')], ['name', t('sortName')]].map(([id, label]) => el('button', {
    type: 'button', 'aria-pressed': String(page.sort === id),
    onclick: () => { page.sort = id; render(); },
  }, label)));
}

/* ── результаты ── */
function groupHead(tid, big) {
  const T = TYPE_NAMES[tid];
  const codes = typeCodes(tid);
  return el('div', { class: `ghead${big ? ' ghead--big' : ''}` },
    el('img', { class: 'ghead__img', src: T.img, alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => e.target.parentElement.classList.add('ghead--noimg') || e.target.remove() }),
    el('div', { class: 'ghead__text' },
      el(big ? 'h2' : 'h3', { class: 'vgroup__title' }, T.name[state.lang]),
      el('p', { class: 'vgroup__desc' }, T.desc[state.lang]),
      el('p', { class: 'ghead__meta' }, [COUNT[state.lang](codes.length), fromPrice(codes)].filter(Boolean).join(' · '))));
}

function renderResults() {
  let blocks;
  let shown;
  if (page.q) {
    const codes = search(page.q);
    shown = codes.length;
    blocks = [el('div', { class: 'vgroup', id: 'search-block' },
      el('div', { class: 'results__head' },
        el('h2', { class: 'results__title' }, `${t('searchResults')}: «${page.q}»`),
        el('button', { type: 'button', class: 'qchip', onclick: () => { page.q = ''; render(); } }, t('clear'))),
      codes.length ? grid(codes, true) : el('p', { class: 'cat__empty' }, t('empty')))];
  } else if (page.type === 'all') {
    shown = ALL.length;
    blocks = TYPES.map((tid) => el('section', { class: 'vgroup', id: `ty-${tid}` }, groupHead(tid, false), grid(sorted(typeCodes(tid)), false)));
  } else {
    const codes = typeCodes(page.type);
    shown = codes.length;
    blocks = [el('section', { class: 'vgroup', id: `ty-${page.type}` }, groupHead(page.type, true), grid(sorted(codes), false))];
  }
  $('#results').replaceChildren(...blocks);
  $('#cb-count').textContent = t('found').replace('{n}', shown);
}

function render() {
  renderCountry($('#country'));
  renderTiles();
  renderSort();
  renderResults();
  $('#cp-note').textContent = [t('pricesDate'), state.country === 'uz' ? t('vatUz') : ''].join(' ').trim();
  const u = new URL(location.href);
  if (page.type !== 'all' && !page.q) u.searchParams.set('type', page.type); else u.searchParams.delete('type');
  if (page.q) u.searchParams.set('q', page.q); else u.searchParams.delete('q');
  history.replaceState(null, '', u);
}

function openTest(code) {
  if (!TESTS[code]) return;
  page.q = '';
  page.type = TESTS[code].type;
  render();
  flash(document.getElementById(`t-${code}`));
}
initSearch({
  pick: (code) => { history.replaceState(null, '', `#t-${code}`); openTest(code); },
  showAll: (q) => { page.q = q; render(); $('.cb').scrollIntoView({ behavior: scrollBehavior() }); },
});

onRender(render);
const hash = location.hash;
const fromHash = hash.match(/^#ty-([a-z]+)$/);
if (fromHash && TYPES.includes(fromHash[1])) page.type = fromHash[1];
renderAll();
if (/^#t-\d{4}$/.test(hash)) openTest(hash.slice(3));
else if (fromHash) $('.cb').scrollIntoView();
