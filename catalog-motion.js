import { reduced, state } from './common.js';

const root = document.documentElement;
const matrix = document.querySelector('#cp-matrix');
const list = document.querySelector('#cp-list');
const panel = document.querySelector('#sit-panel');
const table = document.querySelector('#cp-table');
const view = document.querySelector('#view');
const ease = 'cubic-bezier(.16, 1, .3, 1)';
const rowCode = (row) => row.cells[0].textContent;
let stopMotion;

function startMotion() {
  const controller = new AbortController();
  const { signal } = controller;
  const animations = new Set();
  let clearView;
  let viewToggle = false;
  let sortPositions;

  function animate(element, frames, duration, delay = 0, fill = 'backwards') {
    const animation = element.animate(frames, { duration, delay, easing: ease, fill });
    animations.add(animation);
    const forget = () => animations.delete(animation);
    animation.finished.then(forget, forget);
    return animation;
  }

  function rise(element, distance, duration, delay, opacity = .3) {
    animate(element, [
      { transform: `translateY(${distance}px)`, opacity },
      { transform: 'none', opacity: 1 },
    ], duration, delay);
  }

  function revealSituation(title, levels) {
    rise(title, 8, 250, 0);
    [...levels.children].forEach((column, index) => {
      const delay = 32 + index * 22;
      rise(column.querySelector('.lvl__title'), 6, 230, delay);
      animate(column.querySelector('.lvl__bar'), [
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0)' },
      ], 265, delay);
      column.querySelectorAll('.tc').forEach((card, position) => {
        if (card.matches('.is-flash, :focus-within')) return;
        rise(card, 6, 190, delay + 20 + Math.min(position, 5) * 12);
      });
    });
  }

  function crossfadeValues(container, incoming, previous) {
    const outgoing = container.cloneNode(false);
    outgoing.classList.add('motion-value-out');
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.append(...previous.map((value) => value.cloneNode(true)));
    container.classList.add('motion-value');
    container.append(outgoing);
    for (const value of incoming) animate(value, [{ opacity: 0 }, { opacity: 1 }], 220);
    const fade = animate(outgoing, [{ opacity: .85 }, { opacity: 0 }], 220, 0, 'both');
    const clear = () => {
      outgoing.remove();
      container.classList.remove('motion-value');
    };
    return fade.finished.then(clear, clear);
  }

  function fadeMatrixPrices(levels, previousLevels) {
    const previousOffers = new Map([...previousLevels.querySelectorAll('.tc > .tc__offer')]
      .map((offer) => [offer.parentElement.id, offer]));
    for (const offer of levels.querySelectorAll('.tc > .tc__offer')) {
      const oldOffer = previousOffers.get(offer.parentElement.id);
      if (!oldOffer) continue;
      const previous = [...oldOffer.children].filter((value) => !value.classList.contains('motion-value-out'));
      if (offer.textContent !== previous.map((value) => value.textContent).join('')) {
        crossfadeValues(offer, [...offer.children], previous);
      }
    }
  }

  function fadeListPrices(body, previousBody) {
    const visibleRows = [...body.rows].filter((row) => {
      const { top, bottom } = row.getBoundingClientRect();
      return bottom > 0 && top < innerHeight + 24;
    });
    const previousRows = new Map([...previousBody.rows].map((row) => [rowCode(row), row]));

    for (const row of visibleRows) {
      const previousRow = previousRows.get(rowCode(row));
      if (!previousRow) continue;
      for (const selector of ['.td-days', '.td-price']) {
        const cell = row.querySelector(selector);
        const previousCell = previousRow.querySelector(selector);
        const previous = (previousCell.querySelector('.motion-value > span') ?? previousCell).textContent;
        if (cell.textContent === previous) continue;

        const wrapper = document.createElement('span');
        const incoming = document.createElement('span');
        incoming.append(...cell.childNodes);
        wrapper.append(incoming);
        cell.append(wrapper);
        crossfadeValues(wrapper, [incoming], [document.createTextNode(previous)]).then(() => {
          wrapper.replaceWith(...incoming.childNodes);
        });
      }
    }
  }

  function fadeView(outgoing, incoming) {
    // Overlay the old view while the visible view sets the document height.
    outgoing.style.setProperty('--motion-view-top', `${incoming.offsetTop}px`);
    outgoing.style.setProperty('--motion-view-height', `${incoming.offsetHeight}px`);
    outgoing.classList.add('motion-view-out');
    outgoing.inert = true;
    const exit = animate(outgoing, [
      { transform: 'none', opacity: 1 },
      { transform: 'translateY(-8px)', opacity: 0 },
    ], 220, 0, 'both');
    const entry = animate(incoming, [
      { transform: 'translateY(8px)', opacity: .12 },
      { transform: 'none', opacity: 1 },
    ], 240);

    const clear = () => {
      if (clearView !== clear) return;
      clearView = undefined;
      outgoing.classList.remove('motion-view-out');
      outgoing.style.removeProperty('--motion-view-top');
      outgoing.style.removeProperty('--motion-view-height');
      outgoing.inert = false;
      exit.cancel();
    };
    clearView = clear;
    exit.finished.then(clear, clear);
    return entry;
  }

  function revealRows(body, positions) {
    const rows = [...body.rows].slice(0, 12);
    // Keep FLIP local when a sort sends rows across most of the table.
    const offsets = positions && rows.map((row) => positions.get(rowCode(row)) - row.getBoundingClientRect().top);
    rows.forEach((row, index) => {
      const offset = offsets?.[index];
      if (Math.abs(offset) <= 120) {
        if (Math.abs(offset) > .5) {
          animate(row, [{ transform: `translateY(${offset}px)` }, { transform: 'none' }], 240);
        }
      } else {
        rise(row, 5, 190, index * 10, .38);
      }
    });
  }

  function readRender() {
    return {
      view: matrix.hidden ? list : matrix,
      situation: document.querySelector('#sit-nav [aria-selected="true"]')?.id ?? panel.firstElementChild?.textContent,
      title: panel.querySelector('.sit-panel__title'),
      levels: panel.querySelector('.lvls'),
      body: table.tBodies[0],
      country: state.country,
    };
  }

  let previous = readRender();
  let viewAnimation;
  function syncRender() {
    const next = readRender();
    const last = previous;
    previous = next;
    if (next.view === last.view && next.title === last.title && next.body === last.body
        && next.situation === last.situation && next.country === last.country) return;

    if (next.view !== last.view) {
      clearView?.();
      viewAnimation?.cancel();
      if (viewToggle) viewAnimation = fadeView(last.view, next.view);
    }
    if (next.view === matrix && next.title && next.levels) {
      if (next.situation !== last.situation) revealSituation(next.title, next.levels);
      else if (next.country !== last.country && last.levels) fadeMatrixPrices(next.levels, last.levels);
    } else if (next.view === list && next.body && next.body !== last.body) {
      if (next.country !== last.country && last.body) fadeListPrices(next.body, last.body);
      else revealRows(next.body, sortPositions);
    }
    viewToggle = false;
    sortPositions = undefined;
  }

  view.addEventListener('click', (event) => {
    viewToggle = Boolean(event.target.closest('button[aria-pressed="false"]'));
  }, { capture: true, signal });

  table.addEventListener('click', (event) => {
    if (!event.target.closest('.sortbtn')) return;
    sortPositions = new Map([...table.tBodies[0].rows]
      .map((row) => [rowCode(row), row.getBoundingClientRect().top]));
  }, { capture: true, signal });

  const changes = new MutationObserver(syncRender);
  changes.observe(panel, { childList: true, attributes: true, attributeFilter: ['aria-labelledby'] });
  changes.observe(table, { childList: true });
  for (const container of [matrix, list]) {
    changes.observe(container, { attributes: true, attributeFilter: ['hidden'] });
  }
  document.addEventListener('gm:render', syncRender, { signal });

  root.classList.add('js-motion');
  if (previous.view === list && previous.body) revealRows(previous.body);

  return () => {
    controller.abort();
    changes.disconnect();
    clearView?.();
    root.classList.remove('js-motion');
    for (const animation of animations) animation.cancel();
  };
}

function syncPreference() {
  if (reduced.matches) {
    stopMotion?.();
    stopMotion = undefined;
  } else if (!stopMotion && 'animate' in Element.prototype) {
    stopMotion = startMotion();
  }
}

reduced.addEventListener('change', syncPreference);
syncPreference();
