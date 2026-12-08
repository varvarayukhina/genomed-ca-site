// Главная: направления, популярные анализы, шаги, врачам, офисы.
import { DIRS, SPECS, OFFICES } from './content.js';
import { TESTS, POPULAR, SITUATIONS } from './catalog-data.js';
import {
  $, $$, el, icon, state, t, onRender, renderAll, initSearch, catalogUrl,
  offer, fmtPrice, fmtDays, renderCountry,
} from './common.js';

const dirById = new Map(DIRS.map((d) => [d.id, d]));
// направление на главной → первая ситуация каталога с этим направлением
const sitForDir = (dir) => SITUATIONS.find((s) => s.dir === dir).id;
const toTest = (code) => { location.href = catalogUrl({}, `#t-${code}`); };

initSearch({
  pick: toTest,
  showAll: (q) => { location.href = catalogUrl({ q, view: 'list' }); },
});

/* ── направления ── */
function setActiveDir(id) {
  $$('.dir').forEach((b) => b.classList.toggle('is-active', b.dataset.dir === id));
  $$('#dirs-media img').forEach((im) => im.classList.toggle('is-active', im.dataset.dir === id));
}
onRender(() => {
  $('#dirs-list').replaceChildren(...DIRS.map((d) => el('li', {},
    el('a', {
      class: 'dir', href: catalogUrl({ sit: sitForDir(d.id) }), 'data-dir': d.id,
      onpointerenter: () => setActiveDir(d.id),
      onfocus: () => setActiveDir(d.id),
    },
    el('img', { class: 'dir__img', src: d.img, alt: '', loading: 'lazy', decoding: 'async' }),
    el('span', { class: 'dir__name' }, d.name[state.lang]),
    el('span', { class: 'dir__desc' }, d.desc[state.lang]),
    el('span', { class: 'dir__go' }, icon('arrow'))))));
  if (!$('#dirs-media').children.length) {
    $('#dirs-media').append(...DIRS.map((d) => el('img', { src: d.img, alt: '', 'data-dir': d.id, decoding: 'async' })));
  }
  setActiveDir($('#dirs-media img.is-active')?.dataset.dir ?? DIRS[0].id);
});

/* ── популярные анализы ── */
onRender(() => {
  renderCountry($('#country-home'));
  $('#pop-list').replaceChildren(...POPULAR.map((code) => {
    const x = TESTS[code];
    const o = offer(x);
    return el('li', {}, el('a', { class: 'pcard', href: catalogUrl({}, `#t-${code}`) },
      el('span', { class: 'pcard__dir' }, dirById.get(x.dir).name[state.lang]),
      el('span', { class: 'pcard__name' }, x.name[state.lang]),
      el('span', { class: 'pcard__foot' },
        el('span', { class: 'pcard__price' }, o ? fmtPrice(o[0]) : t('naKz')),
        el('span', { class: 'pcard__meta' }, o ? `${fmtDays(o[1])} · ${code}` : code))));
  }));
  $('#pop-note').textContent = [t('pricesDate'), state.country === 'uz' ? t('vatUz') : ''].join(' ').trim();
  document.dispatchEvent(new CustomEvent('gm:catalog'));
});

/* ── шаги ── */
onRender(() => {
  $('#steps-list').replaceChildren(...t('steps').map(([title, desc], i) => el('li', { class: 'step' },
    el('span', { class: 'step__n', 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')),
    el('h3', { class: 'step__t' }, title),
    el('p', { class: 'step__d' }, desc))));
});

/* ── врачам: вкладки специальностей ── */
let docActive = SPECS[0].id;
function renderDoctors() {
  const spec = SPECS.find((s) => s.id === docActive);
  const focusTab = (id) => { docActive = id; renderDoctors(); $(`#dt-${id}`).focus(); };
  const tabs = el('div', { class: 'doc__tabs', role: 'tablist', 'aria-orientation': 'vertical', 'aria-label': t('docTitle') },
    ...SPECS.map((s, i) => el('button', {
      type: 'button', role: 'tab', id: `dt-${s.id}`, 'aria-selected': String(s.id === docActive),
      'aria-controls': 'doc-panel', tabindex: s.id === docActive ? '0' : '-1',
      onclick: () => focusTab(s.id),
      onkeydown: (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        focusTab(SPECS[(i + d + SPECS.length) % SPECS.length].id);
      },
    }, el('span', {}, s.name[state.lang]), el('span', { class: 'doc__tab-n' }, String(s.codes.length)))));
  const panel = el('div', { class: 'doc__panel', id: 'doc-panel', role: 'tabpanel', 'aria-labelledby': `dt-${docActive}` },
    el('h3', { class: 'doc__panel-title' }, spec.name[state.lang]),
    el('ul', { class: 'doc__tests' }, ...spec.codes.map((code) => el('li', {}, el('a', { href: catalogUrl({}, `#t-${code}`) },
      el('span', { class: 'doc__test-name' }, TESTS[code].name[state.lang]),
      el('span', { class: 'doc__test-code' }, el('span', { class: 'sr' }, `${t('catCode')} `), code),
      icon('arrow'))))));
  $('#doc-grid').replaceChildren(tabs, panel);
}
onRender(renderDoctors);

/* ── офисы и карта ── */
let officeActive = OFFICES[0].id;
function setOffice(id) {
  officeActive = id;
  $$('.pin').forEach((p) => p.classList.toggle('is-active', p.dataset.office === id));
  $$('.office').forEach((o) => o.classList.toggle('is-active', o.dataset.office === id));
}
onRender(() => {
  const map = $('#map');
  $$('.pin', map).forEach((p) => p.remove());
  map.append(...OFFICES.map((o) => el('span', {
    class: `pin pin--${o.label}`, 'data-office': o.id, style: `left:${o.pin[0]}%;top:${o.pin[1]}%`,
    onclick: () => setOffice(o.id),
  }, el('span', { class: 'pin__name' }, o.city[state.lang]))));
  $('#offices-list').replaceChildren(...OFFICES.map((o) => {
    const rows = [];
    if (o.hours) rows.push([t('hoursLabel'), o.hours[state.lang]]);
    rows.push([t('phoneLabel'), el('a', { href: `tel:${o.tel}` }, o.phone)]);
    if (o.email) rows.push([t('emailLabel'), el('a', { href: `mailto:${o.email}` }, o.email)]);
    if (o.telegram) rows.push(['Telegram', el('a', { href: o.telegram, target: '_blank', rel: 'noopener' }, o.telegram.replace('https://t.me/', '@'))]);
    return el('li', {
      class: 'office', 'data-office': o.id,
      onpointerenter: () => setOffice(o.id),
      onfocusin: () => setOffice(o.id),
    },
    el('h3', {}, el('span', { class: 'office__city' }, o.city[state.lang]), el('span', { class: 'office__country' }, o.country[state.lang])),
    el('p', { class: 'office__addr' }, o.address[state.lang]),
    el('dl', {}, ...rows.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])),
    el('div', { class: 'office__maps' },
      el('a', { href: o.yandex, target: '_blank', rel: 'noopener' }, t('mapYandex'), icon('arrow')),
      el('a', { href: o.gis, target: '_blank', rel: 'noopener' }, t('map2gis'), icon('arrow'))));
  }));
  setOffice(officeActive);
});

renderAll();
