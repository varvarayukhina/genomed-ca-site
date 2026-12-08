// Каталог: как прайс — типы анализов слева, карточки с ценами справа.
import { TYPE_NAMES } from './content.js';
import { TESTS, TYPES } from './catalog-data.js';
import {
  $, $$, el, state, t, onRender, renderAll, initSearch, search,
  offer, fmtPrice, fmtDays, renderCountry, flash, scrollBehavior,
} from './common.js';

const page = { q: new URLSearchParams(location.search).get('q') ?? '' };
const priceOf = (c) => offer(TESTS[c])?.[0] ?? Infinity;
const byPrice = (a, b) => priceOf(a) - priceOf(b);
const typeCodes = (tid) => Object.keys(TESTS).filter((c) => TESTS[c].type === tid);

function card(code, showType) {
  const x = TESTS[code];
  const o = offer(x);
  return el('li', { class: 'vcard', id: `t-${code}`, tabindex: '-1' },
    showType ? el('span', { class: 'vcard__type' }, TYPE_NAMES[x.type].name[state.lang]) : '',
    el('span', { class: 'vcard__name' }, x.name[state.lang]),
    el('span', { class: 'vcard__foot' },
      o ? el('span', { class: 'vcard__price' }, fmtPrice(o[0])) : el('span', { class: 'vcard__na' }, t('naKz')),
      el('span', { class: 'vcard__meta' }, o ? `${fmtDays(o[1])} · ${code}` : code)));
}
const grid = (codes, showType) => el('ul', { class: 'vgrid' }, ...codes.map((c) => card(c, showType)));

function searchBlock() {
  const codes = search(page.q);
  return el('div', { class: 'vgroup', id: 'search-block' },
    el('div', { class: 'results__head' },
      el('h2', { class: 'results__title' }, `${t('searchResults')}: «${page.q}»`),
      el('button', { type: 'button', class: 'qchip', onclick: () => { page.q = ''; render(); } }, t('clear'))),
    codes.length ? grid(codes, true) : el('p', { class: 'cat__empty' }, t('empty')));
}

let spy;
function render() {
  renderCountry($('#country'));
  $('#type-nav').replaceChildren(...TYPES.map((tid) => el('a', { href: `#ty-${tid}`, 'data-ty': tid },
    el('span', {}, TYPE_NAMES[tid].name[state.lang]),
    el('span', { class: 'type-nav__n' }, String(typeCodes(tid).length)))));
  $('#results').replaceChildren(
    ...(page.q ? [searchBlock()] : []),
    ...TYPES.map((tid) => el('section', { class: 'vgroup', id: `ty-${tid}` },
      el('h2', { class: 'vgroup__title' }, TYPE_NAMES[tid].name[state.lang]),
      el('p', { class: 'vgroup__desc' }, TYPE_NAMES[tid].desc[state.lang]),
      grid(typeCodes(tid).sort(byPrice), false))),
  );
  spy?.disconnect();
  spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting || !e.target.id.startsWith('ty-')) continue;
      $$('#type-nav a').forEach((a) => a.classList.toggle('is-current', a.dataset.ty === e.target.id.slice(3)));
    }
  }, { rootMargin: '-30% 0px -60% 0px' });
  $$('.vgroup').forEach((g) => spy.observe(g));
  $('#cp-note').textContent = [t('pricesDate'), state.country === 'uz' ? t('vatUz') : ''].join(' ').trim();
  const u = new URL(location.href);
  if (page.q) u.searchParams.set('q', page.q); else u.searchParams.delete('q');
  history.replaceState(null, '', u);
}

function openTest(code) {
  if (!TESTS[code]) return;
  if (page.q) { page.q = ''; render(); }
  flash(document.getElementById(`t-${code}`));
}
initSearch({
  pick: (code) => { history.replaceState(null, '', `#t-${code}`); openTest(code); },
  showAll: (q) => { page.q = q; render(); $('#results').scrollIntoView({ behavior: scrollBehavior() }); },
});

onRender(render);
renderAll();
// якоря приходят до отрисовки: переходим после render()
const hash = location.hash;
if (/^#t-\d{4}$/.test(hash)) openTest(hash.slice(3));
else if (/^#ty-[a-z]+$/.test(hash)) document.getElementById(hash.slice(1))?.scrollIntoView();
