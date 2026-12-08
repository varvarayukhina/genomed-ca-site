import { $, $$, reduced, state } from './common.js';

const root = document.documentElement;
const results = $('#results');
const nav = $('#type-nav');
const ease = 'cubic-bezier(.16,1,.3,1)';
const prices = ':scope > :is(.vcard__price, .vcard__na, .vcard__meta)';
const revealed = new Set();
const animations = new Set();
let rendered;

function animate(element, frames, duration, delay = 0, fill = 'backwards') {
  const animation = element.animate(frames, { duration, delay, easing: ease, fill });
  animations.add(animation);
  const forget = () => animations.delete(animation);
  animation.finished.then(forget, forget);
  return animation;
}

function stopAnimations() {
  for (const animation of animations) animation.cancel();
  animations.clear();
}

function rise(element, delay) {
  if (element.matches(':focus-within, :target')) return;
  animate(element, [
    { opacity: .3, transform: 'translateY(6px)' },
    { opacity: 1, transform: 'none' },
  ], 210, delay);
}

const revealObserver = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting || target.parentElement !== results || revealed.has(target.id)) continue;
    revealObserver.unobserve(target);
    revealed.add(target.id);
    if (reduced.matches) continue;

    $$('.vgroup__title, .vgroup__desc, .results__head', target)
      .forEach((heading, index) => rise(heading, index * 16));
    $$('.vcard, .cat__empty', target).slice(0, 10)
      .forEach((card, index) => rise(card, 24 + index * 7));
  }
}, { rootMargin: '0px 0px 24px' });

function crossfadePrices(previousBlocks) {
  const previousById = new Map(previousBlocks.map((block) => [block.id, block]));
  const visible = $$('.vcard__foot', results).filter((foot) => {
    const { top, bottom } = foot.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  });

  // Country changes can reorder cards. Match the test within its group or search block.
  for (const foot of visible) {
    const previousBlock = previousById.get(foot.closest('.vgroup').id);
    const previousCard = previousBlock?.querySelector(`#${CSS.escape(foot.parentElement.id)}`);
    if (!previousCard) continue;
    const oldLines = $$(prices, $('.vcard__foot', previousCard));
    const newLines = $$(prices, foot);
    const changed = newLines.map((line, index) => line.textContent !== oldLines[index].textContent);
    if (!changed.includes(true)) continue;

    const outgoing = document.createElement('span');
    outgoing.className = 'vcard__foot catalog-price-out';
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.append(...oldLines.map((line, index) => {
      const copy = line.cloneNode(true);
      if (!changed[index]) copy.style.opacity = '0';
      return copy;
    }));
    foot.append(outgoing);

    newLines.forEach((line, index) => {
      if (changed[index]) animate(line, [{ opacity: 0 }, { opacity: 1 }], 200);
    });
    const fade = animate(outgoing, [{ opacity: 1 }, { opacity: 0 }], 200, 0, 'both');
    const remove = () => outgoing.remove();
    fade.finished.then(remove, remove);
  }
}

function syncResults() {
  const previous = rendered;
  const blocks = [...results.children];
  const links = nav ? $$('a[data-ty]', nav) : [];
  const titles = $$('.vgroup__title', results).map((title) => title.textContent).join('\n');
  const query = new URLSearchParams(location.search).get('q');
  rendered = { blocks, links, titles, query, country: state.country };

  if (previous?.query !== query) revealed.delete('search-block');
  stopAnimations();
  revealObserver.disconnect();
  for (const block of blocks) {
    if (!revealed.has(block.id)) revealObserver.observe(block);
  }

  if (!previous || reduced.matches) return;
  if (previous.query === query) {
    // Keep the indicator steady while the catalog's scroll spy observes the new groups.
    const current = previous.links.find((link) => link.classList.contains('is-current'));
    if (current) links.find((link) => link.dataset.ty === current.dataset.ty)?.classList.add('is-current');
  }
  if (previous.titles !== titles) {
    animate(results, [{ opacity: .8 }, { opacity: 1 }], 180);
  } else if (previous.country !== state.country) {
    crossfadePrices(previous.blocks);
  }
}

function syncPreference() {
  root.classList.toggle('js-motion', !reduced.matches);
  if (reduced.matches) stopAnimations();
}

syncPreference();
reduced.addEventListener('change', syncPreference);
new MutationObserver(syncResults).observe(results, { childList: true });
syncResults();
