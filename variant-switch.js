// Тумблер вариантов дизайна для показа: А — текущий сайт, Б–Г — концепты.
(() => {
  const root = new URL('.', document.currentScript.src);
  const VARIANTS = [
    ['А', 'index.html', 'Текущий'],
    ['Б', 'concepts/a/index.html', 'Жеті ата'],
    ['В', 'concepts/b/index.html', 'Икат'],
    ['Г', 'concepts/c/index.html', 'Секвенс'],
  ];
  const norm = (p) => p.replace(/index\.html$/, '');
  const here = norm(location.pathname);
  const isCatalog = /\/catalog\.html$/.test(location.pathname);

  const css = document.createElement('style');
  css.textContent = `
.vswitch{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:4px;
  padding:5px;border-radius:999px;background:#0C1A33;box-shadow:0 8px 28px rgba(12,26,51,.35);font:500 16px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif}
.vswitch__label{padding:0 8px 0 12px;color:#C9D6F2}
.vswitch a{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;color:#fff;text-decoration:none;white-space:nowrap}
.vswitch a:hover{background:#1F3358}
.vswitch a[aria-current="page"]{background:#fff;color:#0C1A33}
.vswitch a:focus-visible{outline:3px solid #8CE6DF;outline-offset:2px}
.vswitch__name{font-weight:400}
@media (max-width:760px){.vswitch__name{display:none}.vswitch a{padding:0 12px}.vswitch{bottom:10px}}
@media print{.vswitch{display:none}}`;
  document.head.append(css);

  const nav = document.createElement('nav');
  nav.className = 'vswitch';
  nav.setAttribute('aria-label', 'Варианты дизайна');
  const label = document.createElement('span');
  label.className = 'vswitch__label';
  label.textContent = 'Вариант';
  nav.append(label);
  for (const [letter, path, name] of VARIANTS) {
    const url = new URL(path, root);
    const a = document.createElement('a');
    a.href = url.href;
    a.title = `${letter} — ${name}`;
    const current = norm(url.pathname) === here || (isCatalog && letter === 'А');
    if (current) a.setAttribute('aria-current', 'page');
    const b = document.createElement('b');
    b.textContent = letter;
    const s = document.createElement('span');
    s.className = 'vswitch__name';
    s.textContent = name;
    a.append(b, s);
    nav.append(a);
  }
  document.body.append(nav);
})();
