// Генеративная родословная семи поколений для первого экрана.
// Десктоп (≥1100px): текст стоит в «поляне» посреди дерева, ветви обходят его по бокам.
// Узкие экраны: крона над текстом. Оранжевая нить — отцовская линия (жеті ата) от I до VII.
(() => {
  const hero = document.querySelector('.hero');
  const svg = hero && hero.querySelector('.tree');
  const textBox = hero && hero.querySelector('.hero-text');
  if (!svg || !textBox) return;
  const NS = 'http://www.w3.org/2000/svg';
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const seeded = seed => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  function build(animate) {
    const R = seeded(20261213);
    const W = hero.clientWidth, H = hero.clientHeight;
    const hr = hero.getBoundingClientRect(), tr = textBox.getBoundingClientRect();
    const hollow = getComputedStyle(hero).getPropertyValue('--hollow').trim() === '1';
    const s = W >= 1100 ? 20 : W >= 700 ? 16 : 13;
    const pg = s * 1.3, cw = 2 * s + pg, off = (s + pg) / 2, gap = s * 0.85, half = s / 2;
    const padX = s * 1.5, padY = s * 0.8;
    const ex = { x0: tr.left - hr.left - padX, x1: tr.right - hr.left + padX, y0: tr.top - hr.top - padY, y1: tr.bottom - hr.top + padY };
    const labelX = W >= 700 ? 24 : 14;
    const minX = labelX + (W >= 700 ? 46 : 36), maxX = W - (W >= 700 ? 32 : 14);

    let Y, sg;
    if (hollow) {
      sg = s * 1.6;
      const y0 = 40 + half, y1 = ex.y0 - half - 2, y5 = ex.y1 + sg + 6;
      const y6 = Math.max(y5 + s * 3.4, H - 36 - half);
      Y = [y0, y1, ...[1, 2, 3].map(k => y1 + (y5 - y1) * k / 4), y5, y6];
    } else {
      const top = 24 + half, bot = ex.y0 - half - 18, step = (bot - top) / 6;
      sg = Math.min(s * 1.6, step * 0.46);
      Y = Array.from({ length: 7 }, (_, r) => top + r * step);
    }

    const hit = (x0, y0, x1, y1) => x1 > ex.x0 && x0 < ex.x1 && y1 > ex.y0 && y0 < ex.y1;
    const ok = (c, couple, side, r) => {
      const w = couple ? cw : s;
      if (c - w / 2 < minX || c + w / 2 > maxX) return false;
      if (hit(c - w / 2, Y[r] - half, c + w / 2, Y[r] + half)) return false;
      const b = couple ? c + side * off : c;
      if (r > 0 && hit(b - 1, Y[r] - sg, b + 1, Y[r])) return false;
      if (couple && r < 6 && hit(c - 1, Y[r], c + 1, Y[r + 1] - sg)) return false;
      return true;
    };

    // ── раскладка ──
    const rows = [[{ r: 0, c: (minX + maxX) / 2, couple: true, side: -1, sex: 'm', line: true }]];
    const families = [];
    for (let r = 0; r < 6; r++) {
      const parents = rows[r].filter(u => u.couple).sort((a, b) => a.c - b.c);
      const next = [];
      parents.forEach((p, i) => {
        let a = i === 0 ? minX : (parents[i - 1].c + p.c) / 2 + gap / 2;
        let b = i === parents.length - 1 ? maxX : (p.c + parents[i + 1].c) / 2 - gap / 2;
        // линия сибства на уровне текста: дети остаются на стороне родителя
        const ys = Y[r + 1] - sg;
        if (ys > ex.y0 && ys < ex.y1) { if (p.c < ex.x0) b = Math.min(b, ex.x0); else a = Math.max(a, ex.x1); }
        let avail = 0;
        for (let x = a; x <= b; x += 2) if (ok(x, false, 0, r + 1)) avail += 2;
        const cap = Math.floor(avail / (s + gap));
        if (cap < 1) return;
        const last = r + 1 === 6;
        const want = hollow && r === 0 ? 5 : r >= 4 ? 2 + Math.floor(R() * 3) : 1 + Math.floor(R() * 3);
        let kids = Array.from({ length: Math.min(cap, want) }, () => ({
          couple: !last && R() < (r === 4 ? 0.8 : 0.58), sex: last && R() < 0.3 ? 'u' : R() < 0.5 ? 'm' : 'f',
        }));
        if (hollow && r === 0) kids.forEach((k, j) => { k.couple = j === 0 || j === kids.length - 1; });
        if (!last && !kids.some(k => k.couple)) kids[Math.floor(R() * kids.length)].couple = true; // каждая ветвь продолжается
        if (p.line) {
          const k = kids[hollow && r === 0 ? 0 : Math.floor(R() * kids.length)];
          Object.assign(k, { line: true, sex: last ? 'u' : 'm', couple: !last });
        }
        // супружеские пары по краям сибства, одиночные в середине
        const cpl = kids.filter(k => k.couple), sgl = kids.filter(k => !k.couple);
        const h = Math.ceil(cpl.length / 2);
        kids = [...cpl.slice(0, h), ...sgl, ...cpl.slice(h)];
        // ширина не влезает: сначала убираем одиночных, потом разводим пары
        const need = () => kids.reduce((t, k) => t + (k.couple ? cw : s) + gap, -gap);
        while (need() > avail && kids.some(k => !k.couple && !k.line) && kids.length > 1) kids.splice(kids.findIndex(k => !k.couple && !k.line), 1);
        for (const k of kids) if (need() > avail && k.couple && !k.line) k.couple = false;
        while (need() > avail && kids.length > 1) kids.splice(kids.findIndex(k => !k.line), 1);

        const place = list => {
          const out = [];
          let prevRight = a - gap;
          list.forEach((k, j) => {
            const w = k.couple ? cw : s;
            const ideal = a + (b - a) * (j + 0.5) / list.length;
            const side = ideal < p.c ? 1 : -1;
            for (let d = 0; d <= b - a; d += 2) {
              const x = [ideal + d, ideal - d].find(x => x - w / 2 >= prevRight + gap && x + w / 2 <= b && ok(x, k.couple, side, r + 1));
              if (x !== undefined) {
                const u = { ...k, r: r + 1, c: x, side, parent: p };
                u.bx = k.couple ? x + side * off : x;
                out.push(u); prevRight = x + w / 2;
                return;
              }
            }
          });
          return out;
        };
        let placed = place(kids);
        // отцовская линия должна дойти до VII: освобождаем ей место
        while (p.line && !placed.some(u => u.line) && kids.length > 1) {
          kids = kids.filter((k, j) => j !== kids.findIndex(q => !q.line));
          placed = place(kids);
        }
        const span = list => [Math.min(p.c, ...list.map(u => u.bx)), Math.max(p.c, ...list.map(u => u.bx))];
        if (placed.length && hit(span(placed)[0], ys - 1, span(placed)[1], ys + 1)) return;
        if (!placed.length) return;
        families.push({ p, kids: placed, ys, span: span(placed) });
        next.push(...placed);
      });
      rows.push(next);
      if (!next.length) break;
    }

    // ── отрисовка с каскадными задержками ──
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const layers = ['thread', 'halos', 'lines', 'syms', 'labels'].reduce((o, k) => {
      o[k] = svg.appendChild(document.createElementNS(NS, 'g')); return o;
    }, {});
    const K = 0.62; // общий темп
    const el = (layer, tag, attrs, t, dur) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      if (animate) { e.style.animationDelay = `${Math.round(t * K)}ms`; e.style.animationDuration = `${Math.round(dur * K)}ms`; }
      layers[layer].appendChild(e);
      return e;
    };
    const line = (d, t, dur, pl) => el('lines', 'path', { d, pathLength: 1, class: pl ? 'ln pl' : 'ln' }, t, dur);
    const shape = (x, y, sex) => sex === 'm'
      ? `M${x} ${y - half}H${x + half}V${y + half}H${x - half}V${y - half}Z`
      : sex === 'f'
        ? `M${x} ${y - half}A${half} ${half} 0 1 1 ${x} ${y + half}A${half} ${half} 0 1 1 ${x} ${y - half}Z`
        : `M${x} ${y - s * 0.64}L${x + s * 0.64} ${y}L${x} ${y + s * 0.64}L${x - s * 0.64} ${y}Z`;
    const sym = (x, y, sex, t, pl) => el('syms', 'path', { d: shape(x, y, sex), pathLength: 1, class: pl ? 'sym pl' : 'sym' }, t, 520);
    const halo = (x, y, t) => el('halos', 'circle', { cx: x, cy: y, r: s * 0.98, class: 'halo' }, t, 700);
    const thread = (d, t, dur) => el('thread', 'path', { d, pathLength: 1, class: 'thread' }, t, dur);

    const rowStart = Array(7).fill(Infinity);
    const drawUnit = (u, t) => {
      const y = Y[u.r];
      rowStart[u.r] = Math.min(rowStart[u.r], t);
      const spouseSex = u.sex === 'm' ? 'f' : 'm';
      sym(u.bx, y, u.sex, t, u.line);
      if (u.line) halo(u.bx, y, t + 260);
      if (!u.couple) return t + 520;
      const sx = u.c - u.side * off;
      sym(sx, y, spouseSex, t + 180, false);
      const x0 = Math.min(u.bx, sx) + half, x1 = Math.max(u.bx, sx) - half;
      const dFrom = u.bx < sx ? x0 : x1, dTo = u.bx < sx ? x1 : x0;
      line(`M${dFrom} ${y}H${dTo}`, t + 380, 260, u.line);
      return t + 640; // пара готова: от середины можно вести нисходящую линию
    };

    const root = rows[0][0];
    root.bx = root.c - off;
    const ready = new Map([[root, drawUnit(root, 120)]]);
    if (root.line) thread(`M${root.bx} ${Y[0]}H${root.c}`, ready.get(root) - 200, 300);
    families.forEach(f => {
      const { p, kids, ys } = f;
      const t0 = ready.get(p);
      const y = Y[p.r];
      const dDur = 120 + (ys - y) * 1.4;
      const pl = k => p.line && k.line;
      const lineKid = kids.find(k => k.line);
      line(`M${p.c} ${y}V${ys}`, t0, dDur, p.line);
      const tS = t0 + dDur * 0.9;
      const L = p.c - f.span[0], Rt = f.span[1] - p.c;
      const durL = 120 + L * 0.9, durR = 120 + Rt * 0.9;
      const toLine = lineKid ? (lineKid.bx < p.c ? 'L' : 'R') : '';
      if (L > 0.5) line(`M${p.c} ${ys}H${f.span[0]}`, tS, durL, toLine === 'L');
      if (Rt > 0.5) line(`M${p.c} ${ys}H${f.span[1]}`, tS, durR, toLine === 'R');
      kids.forEach(k => {
        const dx = k.bx - p.c;
        const tK = tS + (dx < 0 ? durL * (-dx / (L || 1)) : durR * (dx / (Rt || 1)));
        const stubDur = 90 + (Y[k.r] - half - ys) * 2;
        line(`M${k.bx} ${ys}V${Y[k.r] - half}`, tK, stubDur, pl(k));
        ready.set(k, drawUnit(k, tK + stubDur * 0.85));
        if (pl(k)) {
          const tail = k.couple ? `H${k.c}` : '';
          thread(`M${p.c} ${y}V${ys}H${k.bx}V${Y[k.r]}${tail}`, t0, tK + stubDur - t0 + 200);
        }
      });
    });

    Y.forEach((y, r) => {
      if (!rows[r] || !rows[r].length) return;
      const t = el('labels', 'text', { x: labelX, y, 'dominant-baseline': 'central', class: 'lbl' }, rowStart[r], 600);
      t.textContent = ROMAN[r];
    });
    svg.classList.toggle('anim', animate);
  }

  let lastW = 0;
  const run = animate => { lastW = hero.clientWidth; build(animate); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => run(!reduce.matches));
  let tId;
  addEventListener('resize', () => {
    clearTimeout(tId);
    tId = setTimeout(() => { if (hero.clientWidth !== lastW) run(false); }, 150);
  });
})();
