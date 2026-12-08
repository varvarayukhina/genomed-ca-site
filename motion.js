import { state } from './common.js';

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)');
const nativeScroll = CSS.supports('animation-timeline: view()')
  && CSS.supports('animation-range: exit 0% exit 100%');
const ease = 'cubic-bezier(.16, 1, .3, 1)';
const hero = $('.hero');
const heroMedia = $('.hero__media');
const dirMedia = $('#dirs-media');
const catalog = $('#pop-list');
const doctors = $('#doc-grid');
const map = $('#map');
const panel = $('#q-panel');
const revealed = new Set();
let heroIntroduced = reduced.matches;
let catalogRevealed = false;
let mapRevealed = false;
let stopMotion;

function startMotion() {
  const controller = new AbortController();
  const { signal } = controller;
  const animations = new Set();
  const passive = { passive: true, signal };

  function animate(element, frames, duration, delay = 0, fill = 'backwards') {
    const animation = element.animate(frames, { duration, delay, easing: ease, fill });
    animations.add(animation);
    const forget = () => animations.delete(animation);
    animation.finished.then(forget, forget);
    return animation;
  }

  function rise(element, distance, duration, delay, opacity = 0) {
    return animate(element, [
      { transform: `translateY(${distance}px)`, opacity },
      { transform: 'none', opacity: 1 },
    ], duration, delay);
  }

  function introduceHero() {
    if (heroIntroduced) return;
    heroIntroduced = true;
    const rect = hero.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) return;

    const lineFrames = [
      { clipPath: 'inset(100% -.12em -.18em -.12em)' },
      { clipPath: 'inset(-.18em -.12em -.18em -.12em)' },
    ];
    animate($('.hero__l1'), lineFrames, 690);
    animate($('.hero__l2'), lineFrames, 760, 85);
    animate($('.hero__media img'), [
      { filter: 'blur(5px)', transform: 'scale(1.034)', opacity: .86 },
      { filter: 'none', transform: 'none', opacity: 1 },
    ], 850);
    rise($('.hero__sub'), 11, 610, 170);
    hero.querySelectorAll('.hero__ctas a').forEach((button, index) => {
      rise(button, 9, 550, 240 + index * 35);
    });
    rise($('.hero__countries'), 7, 520, 335);
  }

  let heroInView = false;
  let heroFrame = 0;
  let lastFrame = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  function requestHeroFrame() {
    if (!heroFrame && heroInView && !document.hidden) {
      heroFrame = requestAnimationFrame(updateHero);
    }
  }

  function updateHero(now) {
    heroFrame = 0;
    if (!nativeScroll) {
      const rect = hero.getBoundingClientRect();
      const exitDistance = Math.min(rect.height, innerHeight);
      const depth = Math.max(0, Math.min(1, 1 - rect.bottom / exitDistance));
      hero.style.setProperty('--motion-scroll', depth);
    }

    if (x === targetX && y === targetY) {
      lastFrame = 0;
      return;
    }

    const blend = 1 - Math.exp(-(lastFrame ? now - lastFrame : 16) / 90);
    lastFrame = now;
    x += (targetX - x) * blend;
    y += (targetY - y) * blend;
    if (Math.abs(x - targetX) < .015) x = targetX;
    if (Math.abs(y - targetY) < .015) y = targetY;

    heroMedia.style.setProperty('--motion-x', `${x.toFixed(2)}px`);
    heroMedia.style.setProperty('--motion-y', `${y.toFixed(2)}px`);
    heroMedia.style.setProperty('--motion-pointer-zoom', Math.max(Math.abs(x) / 5, Math.abs(y) / 4) * .011);
    if (x !== targetX || y !== targetY) requestHeroFrame();
    else lastFrame = 0;
  }

  function stopHeroFrame() {
    cancelAnimationFrame(heroFrame);
    heroFrame = lastFrame = 0;
    x = y = targetX = targetY = 0;
    for (const key of ['--motion-x', '--motion-y', '--motion-pointer-zoom']) {
      heroMedia.style.removeProperty(key);
    }
  }

  function updateHeroVisibility() {
    const visible = heroInView && !document.hidden;
    hero.classList.toggle('motion-hero-visible', visible);
    if (visible) requestHeroFrame();
    else stopHeroFrame();
  }

  if (!nativeScroll) {
    addEventListener('scroll', requestHeroFrame, passive);
    addEventListener('resize', requestHeroFrame, passive);
  }

  hero.addEventListener('pointermove', (event) => {
    if (!finePointer.matches || event.pointerType !== 'mouse' || !heroInView) return;
    targetX = (event.clientX / innerWidth * 2 - 1) * 5;
    targetY = (event.clientY / innerHeight * 2 - 1) * 4;
    requestHeroFrame();
  }, passive);

  function recenterHero() {
    targetX = targetY = 0;
    requestHeroFrame();
  }

  hero.addEventListener('pointerleave', recenterHero, passive);
  finePointer.addEventListener('change', recenterHero, { signal });
  document.addEventListener('visibilitychange', updateHeroVisibility, { signal });

  let baseImage;
  let decoding;
  let swap;
  const activeImage = () => dirMedia.querySelector('img.is-active');

  function updateDirection() {
    if (!baseImage) return;
    const next = activeImage();
    if (swap) {
      // A return to the outgoing image can retrace the blend from its current frame.
      const rate = next === baseImage ? -1 : 1;
      if ((next === baseImage || next === swap.image) && swap.animation.playbackRate !== rate) {
        swap.animation.reverse();
      }
      return;
    }
    if (!next || next === baseImage || next === decoding) return;

    decoding = next;
    next.decode().then(() => {
      if (decoding !== next) return;
      decoding = null;
      if (!baseImage || next !== activeImage()) return;

      // Hold the outgoing image opaque underneath until the decoded frame has taken over.
      next.classList.add('motion-dir-incoming');
      const animation = animate(next, [
        { opacity: 0, transform: 'scale(1.024)', filter: 'blur(3px)' },
        { opacity: 1, transform: 'none', filter: 'none' },
      ], 380, 0, 'both');
      swap = { image: next, animation };
      animation.onfinish = () => {
        if (animation.playbackRate > 0) {
          baseImage.classList.remove('motion-dir-base');
          baseImage = next;
          baseImage.classList.add('motion-dir-base');
        }
        next.classList.remove('motion-dir-incoming');
        swap = null;
        animation.cancel();
        updateDirection();
      };
    }, () => {
      if (decoding === next) decoding = null;
    });
  }

  const directionChanges = new MutationObserver(updateDirection);
  function showDirectionMedia() {
    baseImage = activeImage();
    if (!baseImage) return;
    baseImage.classList.add('motion-dir-base');
    dirMedia.classList.add('motion-crossfade');
    directionChanges.observe(dirMedia, {
      attributes: true, subtree: true, attributeFilter: ['class'],
    });
  }

  function hideDirectionMedia() {
    directionChanges.disconnect();
    swap?.animation.cancel();
    swap?.image.classList.remove('motion-dir-incoming');
    baseImage?.classList.remove('motion-dir-base');
    dirMedia.classList.remove('motion-crossfade');
    baseImage = decoding = swap = null;
  }

  const mediaObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (target === hero) {
        heroInView = isIntersecting;
        updateHeroVisibility();
      } else if (intersectionRatio > 0 && !baseImage) {
        showDirectionMedia();
      } else if (!isIntersecting) {
        hideDirectionMedia();
      }
    }
  }, { threshold: [0, .01] });

  let country = state.country;
  let prices = new Map();
  let firstCard;

  function watchCatalog() {
    // The home renderer emits both events for the same set of cards.
    if (catalog.firstElementChild === firstCard) return;
    firstCard = catalog.firstElementChild;
    const nextPrices = new Map();
    for (const card of catalog.querySelectorAll('.pcard')) {
      const price = card.querySelector('.pcard__price');
      const value = price.textContent;
      const previous = prices.get(card.hash);
      nextPrices.set(card.hash, value);
      if (country === state.country || previous === undefined || previous === value) continue;

      const outgoing = document.createElement('span');
      outgoing.className = 'motion-value-out';
      outgoing.setAttribute('aria-hidden', 'true');
      outgoing.textContent = previous;
      const incoming = document.createElement('span');
      incoming.textContent = value;
      price.classList.add('motion-value');
      price.replaceChildren(incoming, outgoing);
      animate(incoming, [{ opacity: 0 }, { opacity: 1 }], 220);
      const fade = animate(outgoing, [{ opacity: .85 }, { opacity: 0 }], 220, 0, 'both');
      const clear = () => {
        price.classList.remove('motion-value');
        price.textContent = value;
      };
      fade.finished.then(clear, clear);
    }
    country = state.country;
    prices = nextPrices;
  }

  function revealCatalog() {
    if (!catalog.children.length) return;
    catalogRevealed = true;
    revealObserver.unobserve(catalog);
    catalog.querySelectorAll('.pcard').forEach((card, index) => {
      if (!card.matches(':focus-within')) rise(card.parentElement, 6, 220, index * 16, .32);
    });
  }

  let activeOffice;
  let pulsingPin;

  function pulseActivePin() {
    const pin = map.querySelector('.pin.is-active');
    if (!pin || pin.dataset.office === activeOffice) return;
    pulsingPin?.classList.remove('motion-pin-pulse');
    activeOffice = pin.dataset.office;
    pulsingPin = pin;
    pin.classList.add('motion-pin-pulse');
  }

  const officeChanges = new MutationObserver(pulseActivePin);

  function revealMap() {
    mapRevealed = true;
    revealObserver.unobserve(map);
    const art = map.querySelector('svg, img');
    if (art) animate(art, [
      { transform: 'scale(1.02)', opacity: .35 },
      { transform: 'none', opacity: 1 },
    ], 460);
    map.querySelectorAll('.pin').forEach((pin, index) => rise(pin, -9, 290, 75 + index * 34, .18));
    officeChanges.observe(map, { subtree: true, attributes: true, attributeFilter: ['class'] });
    pulseActivePin();
  }

  const doctorTab = () => doctors.querySelector('[aria-selected="true"]')?.id;
  let activeDoctor = doctorTab();
  const doctorChanges = new MutationObserver(() => {
    const next = doctorTab();
    if (!next || next === activeDoctor) return;
    activeDoctor = next;
    revealed.add('doctor-0');
    watchReveals();
    doctors.querySelectorAll('#doc-panel li').forEach((row, index) => {
      if (!row.matches(':focus-within')) rise(row, 6, 205, Math.min(index, 7) * 17, .24);
    });
  });

  const revealTargets = new Map();

  const revealObserver = new IntersectionObserver((entries) => {
    const stagger = { direction: 33, step: 46, doctor: 55 };
    const delays = { direction: 0, step: 0, doctor: 0 };
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (target === catalog) {
        revealCatalog();
        continue;
      }
      if (target === map) {
        revealMap();
        continue;
      }
      const item = revealTargets.get(target);
      if (!item) continue;
      revealObserver.unobserve(target);
      revealTargets.delete(target);
      revealed.add(item.key);

      if (item.type === 'heading') {
        animate(target, [
          { clipPath: 'inset(-.2em 94% -.2em -.12em)', opacity: .35 },
          { clipPath: 'inset(-.2em -.12em -.2em -.12em)', opacity: 1 },
        ], 680);
        const lead = target.parentElement.matches('.head') && target.parentElement.querySelector('p');
        if (lead) rise(lead, 7, 500, 110, .15);
        continue;
      }

      const delay = delays[item.type];
      delays[item.type] += stagger[item.type];
      if (item.type === 'step') {
        target.style.setProperty('--motion-step-delay', `${delay}ms`);
        target.classList.add('motion-step-draw');
        const number = target.querySelector('.step__n');
        const animation = rise(number, 13, 520, delay + 75);
        animation.onfinish = () => clearStep(target);
      } else if (!target.matches(':focus-within')) {
        const distance = item.type === 'direction' ? 12 : 10;
        rise(target, distance, 450, delay, .12);
      }
    }
  }, { rootMargin: '0px 0px 24px 0px' });

  function clearStep(step) {
    step.classList.remove('motion-step-draw');
    step.style.removeProperty('--motion-step-delay');
  }

  function watchReveals() {
    for (const target of revealTargets.keys()) {
      if (target.isConnected) continue;
      revealObserver.unobserve(target);
      revealTargets.delete(target);
    }

    for (const [type, selector] of [
      ['heading', '.head h2, #steps-title'],
      ['direction', '#dirs-list > li'],
      ['step', '#steps-list .step'],
      ['doctor', '#doc-panel'],
    ]) {
      document.querySelectorAll(selector).forEach((target, i) => {
        const key = `${type}-${i}`;
        if (revealed.has(key) || revealTargets.has(target)) return;
        revealTargets.set(target, { type, key });
        revealObserver.observe(target);
      });
    }
  }

  let panelOpen = !panel.hidden;
  let panelAnimation;
  const closedPanel = { opacity: 0, transform: 'translateY(-7px) scale(.985)' };
  const openPanel = { opacity: 1, transform: 'none' };

  function clearPanelMotion() {
    panel.classList.remove('motion-panel-closing');
    panel.inert = false;
  }

  const panelChanges = new MutationObserver(() => {
    if (panelOpen === !panel.hidden) return;
    panelOpen = !panel.hidden;
    panel.classList.toggle('motion-panel-closing', !panelOpen);
    panel.inert = !panelOpen;
    let from = panelOpen ? closedPanel : openPanel;
    if (panelAnimation) {
      const style = getComputedStyle(panel);
      from = { opacity: style.opacity, transform: style.transform };
      panelAnimation.cancel();
    }
    const animation = animate(panel, [from, panelOpen ? openPanel : closedPanel], 180, 0, 'both');
    panelAnimation = animation;
    animation.onfinish = () => {
      panelAnimation = null;
      clearPanelMotion();
      animation.cancel();
    };
  });

  root.classList.add('js-motion');
  introduceHero();
  mediaObserver.observe(hero);
  mediaObserver.observe(dirMedia);
  watchReveals();
  watchCatalog();
  if (!catalogRevealed) revealObserver.observe(catalog);
  if (!mapRevealed) revealObserver.observe(map);
  else officeChanges.observe(map, { subtree: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('gm:render', watchReveals, { signal });
  document.addEventListener('gm:render', watchCatalog, { signal });
  document.addEventListener('gm:catalog', watchCatalog, { signal });
  doctorChanges.observe(doctors, { childList: true });
  panelChanges.observe(panel, { attributes: true, attributeFilter: ['hidden'] });

  return () => {
    controller.abort();
    root.classList.remove('js-motion');
    mediaObserver.disconnect();
    revealObserver.disconnect();
    officeChanges.disconnect();
    pulsingPin?.classList.remove('motion-pin-pulse');
    doctorChanges.disconnect();
    panelChanges.disconnect();
    hideDirectionMedia();
    for (const animation of animations) animation.cancel();
    document.querySelectorAll('.motion-step-draw').forEach(clearStep);
    clearPanelMotion();
    hero.classList.remove('motion-hero-visible');
    hero.style.removeProperty('--motion-scroll');
    stopHeroFrame();
  };
}

function syncPreference() {
  if (reduced.matches) {
    stopMotion?.();
    stopMotion = null;
  } else if (!stopMotion && 'animate' in Element.prototype && 'IntersectionObserver' in window) {
    stopMotion = startMotion();
  }
}

reduced.addEventListener('change', syncPreference);
syncPreference();
