// Military vs civic spending: duotone cut-out shapes, linked by closest amount.
(async function () {
  const BLUE = '#2e2b2a', YELLOW = '#fff25e';
  const data = await (await fetch('data.json?v=' + Date.now(), { cache: 'no-store' })).json();
  const W = 1200, HALF = W / 2, PAD = 36;

  // ---------- seeded random ----------
  function seed(str) { let h = 1779033703; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19); return h >>> 0; }
  function rng(s) { return function () { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- jagged cut-paper silhouettes (unit size, centred on 0,0) ----------
  const area = pts => Math.abs(d3.polygonArea(pts));
  const J = r => (r() - 0.5) * 0.14;
  function shard(r) { // irregular jagged polygon
    const n = 6 + Math.floor(r() * 4), pts = [];
    for (let i = 0; i < n; i++) { const a = ((i + (r() - 0.5) * 0.6) / n) * 2 * Math.PI; const rad = 0.62 + r() * 0.5; pts.push([Math.cos(a) * rad * 1.05, Math.sin(a) * rad]); }
    return pts;
  }
  function block(r) { // rectangle with a stepped notch and an optional tab, like a cut-out object
    const w = 0.75 + r() * 0.35, h = 0.8 + r() * 0.35, bw = w * (0.25 + r() * 0.3), bh = h * (0.2 + r() * 0.3), tx = (r() - 0.5) * w * 0.8, tw = w * (0.18 + r() * 0.15), th = h * (0.15 + r() * 0.25);
    const tab = r() < 0.6, notchRight = r() < 0.5, p = [];
    p.push([-w + J(r), -h + J(r)]);
    if (tab) p.push([tx - tw, -h + J(r)], [tx - tw + J(r), -h - th], [tx + tw + J(r), -h - th + J(r)], [tx + tw, -h + J(r)]);
    if (notchRight) p.push([w - bw, -h + J(r)], [w - bw + J(r), -h + bh], [w + J(r), -h + bh + J(r)]); else p.push([w + J(r), -h + J(r)]);
    p.push([w + J(r), h + J(r)]);
    p.push([w * (0.2 + r() * 0.4), h + J(r)], [w * (0.1 + r() * 0.2), h * (0.85 + r() * 0.1)], [-w * (0.1 + r() * 0.3), h + J(r)]);
    if (!notchRight) p.push([-w + bw, h + J(r)], [-w + bw + J(r), h - bh], [-w + J(r), h - bh + J(r)]); else p.push([-w + J(r), h + J(r)]);
    return p;
  }
  function figure(r) { // head-and-shoulders silhouette
    const hw = 0.3 + r() * 0.08, bw = 0.8 + r() * 0.2, pts = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.72 + (i / 10) * Math.PI * 1.56; pts.push([Math.cos(a) * hw + J(r) * 0.4, -0.6 + Math.sin(a) * hw * 1.25]); }
    pts.push([hw * 0.75, -0.22], [bw * 0.75, -0.08 + J(r)], [bw + J(r), 0.35], [bw * 0.92, 1], [-bw * 0.95, 1], [-bw + J(r), 0.35], [-bw * 0.75, -0.08 + J(r)], [-hw * 0.75, -0.22]);
    return pts;
  }
  function can(r) { // jerrycan-like silhouette: body, angled spout, handle tab
    const w = 0.75, h = 1, p = [];
    p.push([-w, -h * 0.7 + J(r)], [-w * 0.55, -h + J(r)], [-w * 0.1, -h], [-w * 0.1, -h * 1.15], [w * 0.15, -h * 1.15], [w * 0.15, -h]);
    p.push([w * 0.35, -h + J(r) * 0.5], [w * 0.55, -h * 1.35], [w * 0.8, -h * 1.25], [w * 0.65, -h * 0.9], [w + J(r), -h * 0.75]);
    p.push([w + J(r), h * 0.2], [w * 0.92, h * 0.25 + J(r)], [w + J(r), h * 0.35], [w, h], [-w * 0.2, h + J(r)], [-w * 0.3, h * 0.92], [-w * 0.45, h + J(r)], [-w + J(r), h]);
    return p;
  }
  const makers = [block, shard, block, figure, shard, block];
  // NASA and Medicaid swapped styles at Tandis's request
  const override = { 'Fuel & lubricants': can, 'NASA': block, 'Other Medicare & Medicaid': figure };

  function shapeFor(name, targetArea, idx) {
    const r = rng(seed(name));
    const pick = makers[(idx + Math.floor(r() * 3)) % makers.length], maker = override[name] || pick;
    const rot = (r() - 0.5) * 0.25;
    let pts = maker(r).map(([x, y]) => [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]);
    const k = Math.sqrt(targetArea / area(pts));
    pts = pts.map(([x, y]) => [x * k, y * k]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const cx = (d3.min(xs) + d3.max(xs)) / 2, cy = (d3.min(ys) + d3.max(ys)) / 2;
    pts = pts.map(([x, y]) => [x - cx, y - cy]);
    const w = d3.max(xs) - d3.min(xs), h = d3.max(ys) - d3.min(ys);
    return { fig: maker === figure, d: d3.line().curve(d3.curveLinearClosed)(pts), w, h, top: -h / 2, bottom: h / 2 };
  }

  // ---------- items ----------
  const K = 6.5e-5; // px² per dollar, same scale on both sides
  const fmt = v => '$' + (v / 1e6).toFixed(v < 1e8 ? 1 : 0) + 'M';
  const items = [];
  data.dod.forEach((d, i) => items.push({ side: 'dod', i, ...d }));
  data.civic.forEach((d, i) => items.push({ side: 'civic', i, ...d }));
  items.forEach(it => {
    it.shape = shapeFor(it.name, it.amount * K, it.i * 2 + (it.side === 'civic' ? 1 : 0));
    it.inside = Math.min(it.shape.w, it.shape.h) > 92;
    it.boxW = Math.max(it.shape.w, it.inside ? 0 : 96);
    it.boxH = it.shape.h + (it.inside ? 0 : 52);
    it.id = it.side + it.i;
  });

  // ---------- layout: rows of pairs, DoD packed from the left edge, civic mirrored from the right ----------
  const GAP = 26, GUTTER = 70, PADY = 44;
  const dodL = items.filter(d => d.side === 'dod'), civL = items.filter(d => d.side === 'civic');
  const rows = []; let row = [], used = 0;
  dodL.forEach((d, k) => {
    const c = civL[k], wNeed = Math.max(d.boxW, c.boxW);
    if (row.length && used + GAP + wNeed > HALF - PAD - GUTTER / 2) { rows.push(row); row = []; used = 0; }
    row.push(k); used += (row.length > 1 ? GAP : 0) + wNeed;
  });
  rows.push(row);
  let y = PADY;
  rows.forEach(rw => {
    const rh = d3.max(rw, k => Math.max(dodL[k].boxH, civL[k].boxH));
    let x = PAD;
    rw.forEach(k => {
      const d = dodL[k], c = civL[k], wNeed = Math.max(d.boxW, c.boxW);
      const shapeTop = y + (rh - Math.max(d.boxH, c.boxH)) / 2;
      d.x = x + wNeed / 2; c.x = W - (x + wNeed / 2);
      d.y = shapeTop + d.shape.h / 2; c.y = shapeTop + c.shape.h / 2;
      x += wNeed + GAP;
    });
    y += rh + GAP * 1.6;
  });
  const H = y - GAP * 1.6 + PADY;
  const byId = Object.fromEntries(items.map(d => [d.id, d]));
  const pairOf = d => byId[(d.side === 'dod' ? 'civic' : 'dod') + d.i];

  // ---------- draw ----------
  const svg = d3.select('#stage').append('svg').attr('viewBox', `0 0 ${W} ${H}`);
  // hand-cut wobble: turbulent displacement on the shape edges, re-seeded a few times a second
  const filt = svg.append('defs').append('filter').attr('id', 'wobble').attr('x', '-5%').attr('y', '-5%').attr('width', '110%').attr('height', '110%');
  const turb = filt.append('feTurbulence').attr('type', 'fractalNoise').attr('baseFrequency', 0.035).attr('numOctaves', 2).attr('seed', 1).attr('result', 'n');
  filt.append('feDisplacementMap').attr('in', 'SourceGraphic').attr('in2', 'n').attr('scale', 4).attr('xChannelSelector', 'R').attr('yChannelSelector', 'G');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) { let sd = 1; setInterval(() => { sd = (sd % 6) + 1; turb.attr('seed', sd); }, 140); }
  svg.append('rect').attr('width', HALF).attr('height', H).attr('fill', BLUE);
  svg.append('rect').attr('x', HALF).attr('width', HALF).attr('height', H).attr('fill', YELLOW);
  const defs2 = svg.append('defs');
  defs2.append('clipPath').attr('id', 'clipL').append('rect').attr('width', HALF).attr('height', H);
  defs2.append('clipPath').attr('id', 'clipR').append('rect').attr('x', HALF).attr('width', HALF).attr('height', H);

  const root = svg.append('g');
  const linkLayer = root.append('g');
  const pairs = data.dod.map((_, i) => ({ a: byId['dod' + i], b: byId['civic' + i], i }));
  // each link drawn twice, clipped per half, so it inverts at the centre line
  [['clipL', YELLOW], ['clipR', BLUE]].forEach(([clip, col]) => {
    linkLayer.append('g').attr('clip-path', `url(#${clip})`).selectAll('line').data(pairs).join('line')
      .attr('class', p => 'link p' + p.i)
      .attr('x1', p => p.a.x).attr('y1', p => p.a.y).attr('x2', p => p.b.x).attr('y2', p => p.b.y)
      .attr('stroke', col).attr('stroke-width', 1.25);
  });

  const g = root.append('g').selectAll('g').data(items).join('g')
    .attr('class', d => 'item ' + d.side + ' p' + d.i)
    .attr('tabindex', 0)
    .attr('aria-label', d => `${d.name}, ${fmt(d.amount)}. Closest: ${pairOf(d).name}, ${fmt(pairOf(d).amount)}`)
    .attr('transform', d => `translate(${d.x},${d.y})`);
  g.append('path').attr('class', 'shape').attr('filter', 'url(#wobble)').attr('d', d => d.shape.d);

  function wrap(text, maxChars) { const words = text.split(' '), lines = ['']; for (const w of words) { const cur = lines[lines.length - 1]; if ((cur + ' ' + w).trim().length > maxChars && cur) lines.push(w); else lines[lines.length - 1] = (cur + ' ' + w).trim(); } return lines; }
  g.each(function (d) {
    const el = d3.select(this), cls = d.inside ? 'ink-in' : 'ink-out';
    const lines = wrap(d.name, d.inside ? Math.max(10, Math.floor(d.shape.w * 0.8 / 6.2)) : 16);
    const block = lines.length * 13 + 18;
    const y0 = d.inside ? -block / 2 + 10 + (d.shape.fig ? d.shape.h * 0.22 : 0) : d.shape.bottom + 15;
    const t = el.append('text').attr('class', 'name').attr('text-anchor', 'middle').attr('class', 'name ' + cls);
    lines.forEach((l, k) => t.append('tspan').attr('x', 0).attr('y', y0 + k * 13).text(l));
    el.append('text').attr('class', 'amt ' + cls).attr('text-anchor', 'middle').attr('x', 0).attr('y', y0 + lines.length * 13 + 6).text(fmt(d.amount));
  });

  // ---------- interaction: highlight an item and its closest-amount counterpart ----------
  function show(d) {
    root.classed('dim', !!d);
    root.selectAll('.on').classed('on', false);
    if (d) {
      root.selectAll('.p' + d.i).classed('on', true);
      linkLayer.selectAll('.link.p' + d.i).each(function () { this.parentNode.appendChild(this); });
    }
  }
  g.on('mouseenter focus', (e, d) => show(d))
   .on('mouseleave blur', () => show(null))
   .on('click', (e, d) => { e.stopPropagation(); show(d); }); // tap on touch screens
  svg.on('click', () => show(null));
  // safety net: pointer over empty space or off the chart always clears the highlight
  svg.on('pointermove', e => { if (!e.target.closest('.item')) show(null); });
  svg.on('pointerleave', () => show(null));
})();
