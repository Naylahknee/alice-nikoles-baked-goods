(() => {
  const PER_ROW = 9, R = 11, ROW_H = 17.5, LEFT = 112, BOTTOM = 352, SLOTS = 120;
  const COLORS = ['#dba364', '#c98c4e', '#e3b47a', '#b9773f'];
  const visibleCookies = (count, goal) => {
    const c = Math.max(0, Math.min(count, goal));
    return c <= 40 ? c : Math.round(40 + (c - 40) / (goal - 40) * (SLOTS - 40));
  };
  const caption = (count, goal) => count === 0
    ? 'The jar is ready for its first cookie.'
    : count >= goal
      ? `${count.toLocaleString()} Thraunties. The jar is full!`
      : `${count.toLocaleString()} ${count === 1 ? 'cookie' : 'cookies'} in the jar`;
  function scene(count, goal = 1200) {
    const h = window.React.createElement;
    const el = (tag, props, ...kids) => h(tag, props, ...kids.flat());
    const n = visibleCookies(count, goal);
    const cookies = Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / PER_ROW), col = i % PER_ROW;
      const x = LEFT + col * 22 + (row % 2 ? 11 : 0) + ((i * 7) % 5) - 2;
      const y = BOTTOM - row * ROW_H - ((i * 3) % 4);
      const fill = COLORS[i % COLORS.length];
      const chips = [[-4, -3], [4, 1], [-1, 5]].map(([dx, dy], j) => el('circle', { key: j, cx: x + dx, cy: y + dy, r: 1.8, fill: '#3c2419' }));
      return el('g', { key: i, className: i === n - 1 ? 'jar-drop' : '' },
        el('circle', { cx: x, cy: y, r: R, fill, stroke: '#a76e38', strokeWidth: 1.2 }), chips);
    });
    const kids = [
      el('defs', {},
        el('linearGradient', { id: 'jar-glass', x1: 0, x2: 1 },
          el('stop', { stopColor: '#fdf1f7', stopOpacity: .55 }),
          el('stop', { offset: .5, stopColor: '#ffffff', stopOpacity: .15 }),
          el('stop', { offset: 1, stopColor: '#f7c9e0', stopOpacity: .55 })),
        el('clipPath', { id: 'jar-inside' }, el('path', { d: 'M104 96 Q92 110 92 140 L92 350 Q92 372 120 372 L280 372 Q308 372 308 350 L308 140 Q308 110 296 96Z' }))),
      el('ellipse', { cx: 200, cy: 380, rx: 130, ry: 10, fill: '#e5d8d2', opacity: .6 }),
      el('g', { clipPath: 'url(#jar-inside)' }, cookies),
      el('path', { d: 'M104 96 Q92 110 92 140 L92 350 Q92 372 120 372 L280 372 Q308 372 308 350 L308 140 Q308 110 296 96Z', fill: 'url(#jar-glass)', stroke: '#b97696', strokeWidth: 3 }),
      el('path', { d: 'M108 140 L108 330', stroke: '#fff', strokeWidth: 7, strokeLinecap: 'round', opacity: .7 }),
      el('rect', { x: 112, y: 70, width: 176, height: 28, rx: 8, fill: '#E27FB0', stroke: '#b33d7a', strokeWidth: 2 }),
      el('rect', { x: 150, y: 56, width: 100, height: 18, rx: 9, fill: '#F7C9E0', stroke: '#b33d7a', strokeWidth: 2 }),
      el('rect', { x: 140, y: 200, width: 120, height: 46, rx: 10, fill: '#fffdfb', stroke: '#b97696', strokeWidth: 2, opacity: .92 }),
      el('text', { x: 200, y: 222, textAnchor: 'middle', fontFamily: 'Fredoka, sans-serif', fontWeight: 600, fontSize: 18, fill: '#583e2e' }, count.toLocaleString()),
      el('text', { x: 200, y: 239, textAnchor: 'middle', fontFamily: 'Figtree, sans-serif', fontWeight: 600, fontSize: 11, fill: '#583e2e' }, `of ${goal.toLocaleString()} Thraunties`)
    ];
    return el('svg', { viewBox: '0 0 400 400', width: '100%', height: '100%', role: 'img', 'aria-label': caption(count, goal), className: 'cookie-jar' }, kids);
  }
  window.CookieJar = { scene, caption, visibleCookies };
})();
