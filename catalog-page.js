// Страница каталога: «ситуация × глубина» и список с ценами.
import { SIT_NAMES } from './content.js';
import { TESTS, SITUATIONS } from './catalog-data.js';
import {
  $, $$, el, icon, state, t, onRender, renderAll, initSearch, search,
  offer, fmtPrice, fmtDays, renderCountry, flash, scrollBehavior,
} from './common.js';

const LEVELS = [['base', 'lvlBase'], ['ext', 'lvlExt'], ['full', 'lvlFull']];
const params = new URLSearchParams(location.search);
const page = {
  view: params.get('view') === 'list' ? 'list' : 'matrix',
  sit: SITUATIONS.some((s) => s.id === params.get('sit')) ? params.get('sit') : SITUATIONS[0].id,
  q: params.get('q') ?? '',
  filter: 'all',
  sort: { key: 'code', dir: 1 },
};

function syncUrl() {
  const u = new URL(location.href);
  u.searchParams.set('view', page.view);
  if (page.view === 'matrix') u.searchParams.set('sit', page.sit); else u.searchParams.delete('sit');
  if (page.q) u.searchParams.set('q', page.q); else u.searchParams.delete('q');
  history.replaceState(null, '', u);
}

function priceCell(x) {
  const o = offer(x);
  return o
    ? [el('span', { class: 'tc__price' }, fmtPrice(o[0])), el('span', { class: 'tc__days' }, fmtDays(o[1]))]
    : [el('span', { class: 'tc__na' }, t('naKz'))];
}

/* ── переход к исследованию по коду ── */
function openTest(code) {
  const x = TESTS[code];
  if (!x) return;
  page.view = 'matrix';
  page.sit = x.sits[0];
  render();
  flash(document.getElementById(`t-${code}`));
}
initSearch({
  pick: (code) => { history.replaceState(null, '', `#t-${code}`); openTest(code); },
  showAll: (q) => { page.view = 'list'; page.q = q; page.filter = 'all'; render(); $('#cp-list').scrollIntoView({ behavior: scrollBehavior() }); },
});

/* ── переключатели ── */
function renderView() {
  $('#view').replaceChildren(...[['matrix', t('viewMatrix')], ['list', t('viewList')]].map(([id, label]) => el('button', {
    type: 'button', 'aria-pressed': String(page.view === id),
    onclick: () => { page.view = id; render(); },
  }, label)));
  $('#cp-matrix').hidden = page.view !== 'matrix';
  $('#cp-list').hidden = page.view !== 'list';
}

/* ── матрица: ситуации × глубина ── */
function renderMatrix() {
  const focusSit = (id) => { page.sit = id; render(); $(`#st-${id}`).focus(); };
  $('#sit-nav').replaceChildren(...SITUATIONS.map((s, i) => el('button', {
    type: 'button', role: 'tab', id: `st-${s.id}`, 'aria-selected': String(s.id === page.sit),
    'aria-controls': 'sit-panel', tabindex: s.id === page.sit ? '0' : '-1',
    onclick: () => focusSit(s.id),
    onkeydown: (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      focusSit(SITUATIONS[(i + d + SITUATIONS.length) % SITUATIONS.length].id);
    },
  }, SIT_NAMES[s.id][state.lang])));
  const sit = SITUATIONS.find((s) => s.id === page.sit);
  $('#sit-panel').setAttribute('aria-labelledby', `st-${sit.id}`);
  $('#sit-panel').replaceChildren(
    el('h2', { class: 'sit-panel__title' }, SIT_NAMES[sit.id][state.lang]),
    el('div', { class: 'lvls' }, ...LEVELS.filter(([lvl]) => sit.cells[lvl].length).map(([lvl, key]) => el('section', { class: `lvl lvl--${lvl}` },
      el('h3', { class: 'lvl__title' }, el('span', { class: 'lvl__bar', 'aria-hidden': 'true' }), t(key)),
      el('ul', { class: 'lvl__list' }, ...sit.cells[lvl].map((code) => {
        const x = TESTS[code];
        return el('li', { class: 'tc', id: `t-${code}`, tabindex: '-1' },
          el('span', { class: 'tc__name' }, x.name[state.lang]),
          el('span', { class: 'tc__code' }, el('span', { class: 'sr' }, `${t('catCode')} `), code),
          el('span', { class: 'tc__offer' }, ...priceCell(x)));
      }))))),
  );
}

/* ── список с ценами ── */
const sortVal = {
  code: (c) => c,
  name: (c) => TESTS[c].name[state.lang],
  days: (c) => offer(TESTS[c])?.[1] ?? Infinity,
  price: (c) => offer(TESTS[c])?.[0] ?? Infinity,
};
function renderList() {
  $('#sit-filter').replaceChildren(...[['all', t('catAll')], ...SITUATIONS.map((s) => [s.id, SIT_NAMES[s.id][state.lang]])].map(([id, label]) => el('button', {
    type: 'button', 'aria-pressed': String(page.filter === id),
    onclick: () => { page.filter = id; render(); },
  }, label)));
  let codes = page.q ? search(page.q) : Object.keys(TESTS);
  if (page.filter !== 'all') codes = codes.filter((c) => TESTS[c].sits.includes(page.filter));
  if (!page.q) {
    const { key, dir } = page.sort;
    codes = [...codes].sort((a, b) => {
      const va = sortVal[key](a); const vb = sortVal[key](b);
      return (typeof va === 'string' ? va.localeCompare(vb, state.lang) : va - vb) * dir;
    });
  }
  $('#qchip').hidden = !page.q;
  $('#qchip-text').textContent = `«${page.q}»`;
  $('#qchip').setAttribute('aria-label', `${t('clear')}: «${page.q}»`);
  $('#cat-count').textContent = t('found').replace('{n}', codes.length);
  $('#cat-empty').hidden = codes.length > 0;

  const th = (key, label) => {
    const on = !page.q && page.sort.key === key;
    return el('th', { scope: 'col', 'aria-sort': on ? (page.sort.dir > 0 ? 'ascending' : 'descending') : 'none' },
      el('button', {
        type: 'button', class: 'sortbtn',
        onclick: () => { page.sort = { key, dir: on ? -page.sort.dir : 1 }; page.q = ''; render(); },
      }, label, on ? el('span', { class: `sortbtn__ar${page.sort.dir < 0 ? ' is-desc' : ''}` }, icon('chev')) : ''));
  };
  $('#cp-table').replaceChildren(
    el('thead', {}, el('tr', {}, th('code', t('catCode')), th('name', t('colName')), th('days', t('colDays')), th('price', t('colPrice')))),
    el('tbody', {}, ...codes.map((c) => {
      const x = TESTS[c];
      const o = offer(x);
      return el('tr', {},
        el('td', { class: 'td-code' }, c),
        el('td', { class: 'td-name' }, el('a', {
          href: `#t-${c}`, onclick: (e) => { e.preventDefault(); history.replaceState(null, '', `#t-${c}`); openTest(c); },
        }, x.name[state.lang])),
        el('td', { class: 'td-days' }, o ? fmtDays(o[1]) : '—'),
        el('td', { class: 'td-price' }, o ? fmtPrice(o[0]) : t('naKz')));
    })),
  );
}

function render() {
  renderView();
  renderCountry($('#country'));
  renderMatrix();
  renderList();
  $('#cp-note').textContent = [t('pricesDate'), state.country === 'uz' ? t('vatUz') : ''].join(' ').trim();
  syncUrl();
}
onRender(render);
$('#qchip').addEventListener('click', () => { page.q = ''; render(); });

renderAll();
const fromHash = location.hash.match(/^#t-(\d{4})$/);
if (fromHash) openTest(fromHash[1]);
addEventListener('hashchange', () => {
  const m = location.hash.match(/^#t-(\d{4})$/);
  if (m) openTest(m[1]);
});
