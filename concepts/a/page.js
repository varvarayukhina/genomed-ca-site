// Переключатель страны для цен, бургер-меню, появление линий при прокрутке.
(() => {
  // цены: группы разрядов через неразрывный пробел (в CSS сужен word-spacing)
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const setCountry = c => {
    document.querySelectorAll('[data-country]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.country === c)));
    document.querySelectorAll('.price[data-kzt]').forEach(p => {
      p.querySelector('.num').textContent = fmt(c === 'kz' ? p.dataset.kzt : p.dataset.uzs);
      p.querySelector('.cur').textContent = c === 'kz' ? ' ₸' : ' сум';
    });
    document.querySelectorAll('.vat').forEach(v => { v.hidden = c !== 'uz'; });
  };
  document.querySelectorAll('[data-country]').forEach(b => b.addEventListener('click', () => setCountry(b.dataset.country)));

  // бургер
  const burger = document.querySelector('.burger');
  const panel = document.getElementById('mnav');
  const toggle = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    panel.hidden = !open;
  };
  burger.addEventListener('click', () => toggle(panel.hidden));
  panel.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { toggle(false); burger.focus(); } });
  matchMedia('(min-width: 1400px)').addEventListener('change', e => { if (e.matches) toggle(false); });

  // линии-связи дорисовываются при появлении секции
  const items = document.querySelectorAll('[data-reveal]');
  if (!document.documentElement.classList.contains('motion') || !('IntersectionObserver' in window)) {
    items.forEach(i => i.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  items.forEach(i => io.observe(i));
})();
