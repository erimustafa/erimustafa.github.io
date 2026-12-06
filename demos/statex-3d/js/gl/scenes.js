// 3D scenes: the home-page hero, the interactive building and the floor-plan viewer.
// Every scene starts only when its canvas scrolls into view and pauses when it leaves.
import { Engine, hex, supported } from './engine.js';
import { DEMO_PLANS } from './demos.js';

const lang = document.body.dataset.lang || 'sq';
const L = (o) => (typeof o === 'string' ? o : o[lang] || o.sq);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => matchMedia('(max-width: 720px)').matches;
const C = {
  concrete: hex('#d9d7d1'), white: hex('#f2f0ea'), dark: hex('#2b2c30'), glass: hex('#27343c'), glassLit: hex('#f2b877'),
  copper: hex('#bc825b'), ground: hex('#2a2b2e'), plinth: hex('#3a3b3f'), wood: hex('#b08a62'), green: hex('#5d7355'),
};
function whenVisible(el, fn) {
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: '200px' });
  io.observe(el);
}
// deterministic pseudo-random so the models look the same on every visit
function rng(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

// ------------------------------------------------------------------ hero
function tower(E, { x, z, w, d, floors, fh = 3.1, seed = 1, fins = false, ry = 0 }) {
  const r = rng(seed), cs = Math.cos(ry), sn = Math.sin(ry);
  const at = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  const box = (lx, y, lz, s, c, e = 0) => { const [px, pz] = at(lx, lz); E.add({ p: [px, y, pz], s, c, e, ry }); };
  box(0, 2.2, 0, [w + 1.2, 4.4, d + 1.2], C.dark);                           // lobby
  box(0, 4.55, 0, [w + 2.4, 0.3, d + 2.4], C.white);
  for (let f = 0; f < floors; f++) {
    const y = 4.7 + f * fh;
    box(0, y + fh - 0.16, 0, [w + 0.5, 0.32, d + 0.5], C.white);             // slab edge
    box(0, y + (fh - 0.32) / 2, 0, [w - 0.5, fh - 0.32, d - 0.5], C.glass);  // glazing core
    const n = Math.round(w / 3.2);
    for (let i = 0; i < n; i++) {                                            // window bays, some lit
      const lx = -w / 2 + (i + 0.5) * (w / n);
      for (const side of [1, -1]) if (r() > 0.78) box(lx, y + 1.3, side * (d / 2 - 0.24), [w / n - 0.3, fh - 0.5, 0.06], C.glassLit, 0.25 + r() * 0.35);
      box(lx + w / n / 2, y + (fh - 0.32) / 2, d / 2 - 0.2, [0.22, fh - 0.32, 0.22], C.concrete);
      box(lx + w / n / 2, y + (fh - 0.32) / 2, -d / 2 + 0.2, [0.22, fh - 0.32, 0.22], C.concrete);
    }
    if (f % 2 === (seed % 2)) { box(-w / 4, y + 0.55, d / 2 + 0.75, [w / 2 - 0.4, 1.1, 0.08], C.white); box(-w / 4, y + 0.06, d / 2 + 0.45, [w / 2 - 0.2, 0.14, 1.2], C.white); }
    else { box(w / 4, y + 0.55, d / 2 + 0.75, [w / 2 - 0.4, 1.1, 0.08], C.white); box(w / 4, y + 0.06, d / 2 + 0.45, [w / 2 - 0.2, 0.14, 1.2], C.white); }
  }
  const top = 4.7 + floors * fh;
  box(0, top + 0.5, 0, [w * 0.5, 1.6, d * 0.5], C.dark);
  if (fins) for (let i = 0; i < 5; i++) box(-w / 2 - 0.35, 4.7 + (floors * fh) / 2, -d / 2 + 0.6 + i * ((d - 1.2) / 4), [0.12, floors * fh, 0.5], C.copper, 0.06);
}

function hero(canvas) {
  const E = new Engine(canvas, { bg: '#1a2029', sky: '#7f97b0', ground: '#4a4440', sun: [-0.55, 0.5, 0.6], sunCol: '#ffe2c2', sunPower: 1.9, skyPower: 0.62,
    fog: [120, 330], fov: 30, zoom: false, lockPolar: true, scrollThrough: true, autoRotate: reduce ? 0 : 0.035, shadowRange: 70, shadowSize: 2048, exposure: 1.05 });
  E.add({ p: [0, -0.5, 0], s: [600, 1, 600], c: C.ground });
  E.add({ p: [0, 0.2, 0], s: [64, 0.4, 46], c: C.plinth });
  tower(E, { x: 0, z: 0, w: 16, d: 12, floors: 19, seed: 7, fins: true });
  tower(E, { x: -21, z: 7, w: 12, d: 10, floors: 9, seed: 12 });
  tower(E, { x: 19, z: -9, w: 11, d: 13, floors: 12, seed: 5, ry: 0.5 });
  E.add({ p: [-6, 0.8, 17], s: [26, 0.8, 5], c: C.green });
  const r = rng(3);
  for (let i = 0; i < 26; i++) { // low neighbouring blocks fading into the fog
    const a = r() * Math.PI * 2, dd = 70 + r() * 130, h = 5 + r() * 22, w = 10 + r() * 14;
    E.add({ p: [Math.cos(a) * dd, h / 2, Math.sin(a) * dd], s: [w, h, 10 + r() * 12], c: C.plinth, ry: r() });
  }
  const frame = () => {
    const m = mobile();
    E.cam.shiftX = m ? 0 : -0.46; E.cam.shiftY = m ? -0.5 : 0.02;
    return { dist: m ? 250 : 178, target: [0, 31, 0] };
  };
  const base = frame();
  E.opt.shadowCenter = [0, 20, 0];
  E.cam.minPol = E.cam.maxPol = 1.36;
  E.setView({ az: 0.62, pol: 1.36, dist: base.dist * 1.25, target: base.target }, true);
  E.setView({ dist: base.dist });
  // scrolling lifts and pulls the camera back a little, like a crane shot
  const onScroll = () => { const k = Math.min(1, scrollY / (innerHeight || 1)); const b = frame(); E.goal.target[1] = 31 + k * 16; E.goal.dist = b.dist * (1 + k * 0.18); E.start(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { E.goal.dist = frame().dist; E.needs = true; E.start(); });
  E.start();
  return E;
}

// ------------------------------------------------------------------ interactive building
function building(stage) {
  const canvas = stage.querySelector('canvas'), label = stage.querySelector('[data-gl-label]');
  const root = stage.closest('.xp-grid') || document, list = root.querySelector('[data-floors]'), resetBtn = root.querySelector('[data-gl-reset]');
  const E = new Engine(canvas, { bg: '#202226', sky: '#93a6b6', ground: '#5a544c', sun: [0.5, 0.75, 0.42], sunPower: 2.3, skyPower: 0.62, fov: 34, shadowRange: 34, fog: [90, 260] });
  const FLOORS = 8, FH = 3.2, W = 22, D = 13;
  const floors = [];
  E.add({ p: [0, -0.5, 0], s: [400, 1, 400], c: hex('#33353a') });
  E.add({ p: [0, 0.1, 0], s: [34, 0.2, 24], c: hex('#45474c') });
  const r = rng(11);
  for (let f = 0; f < FLOORS; f++) {
    const y = 0.2 + f * FH, parts = [];
    const add = (p, s, c, o = {}) => { const b = E.add({ p: [p[0], y + p[1], p[2]], s, c, ...o }); parts.push(b); return b; };
    add([0, 0.12, 0], [W, 0.24, D], C.white, { pick: true, data: f });
    const glass = f === 0 ? C.dark : C.glass;
    // facade panels on four sides (they hide when the floor above is lifted? no: they stay, the roof of the floor is open)
    for (const sz of [1, -1]) for (let i = 0; i < 8; i++) {
      const x = -W / 2 + (i + 0.5) * (W / 8), lit = f > 0 && r() > 0.7;
      add([x, 1.62, sz * (D / 2 - 0.1)], [W / 8 - 0.3, 2.76, 0.14], lit ? C.glassLit : glass, { e: lit ? 0.5 : 0, pick: true, data: f });
      add([x + W / 16, 1.62, sz * (D / 2 - 0.08)], [0.3, 2.76, 0.2], C.concrete);
    }
    for (const sx of [1, -1]) add([sx * (W / 2 - 0.1), 1.62, 0], [0.14, 2.76, D - 0.4], C.concrete, { pick: true, data: f });
    // interior: corridor + party walls for four units, core
    add([0, 1.3, 0], [3.2, 2.1, 3.4], C.dark);
    for (const x of [-5.5, 5.5]) add([x, 1.3, 0], [0.16, 2.1, D - 0.6], C.concrete);
    for (const sz of [1, -1]) { add([-8.2, 1.3, sz * 1.3], [5.2, 2.1, 0.16], C.concrete); add([8.2, 1.3, sz * 1.3], [5.2, 2.1, 0.16], C.concrete); add([0, 1.3, sz * 3.6], [0.16, 2.1, 5.2], C.concrete); }
    if (f > 0) for (const sx of [-1, 1]) { add([sx * 6.5, 0.07, D / 2 + 0.7], [5, 0.14, 1.4], C.white); add([sx * 6.5, 0.6, D / 2 + 1.36], [5, 1, 0.07], C.copper, { e: 0.03 }); }
    floors.push({ y, parts });
  }
  const roof = [E.add({ p: [0, 0.2 + FLOORS * FH + 0.15, 0], s: [W + 0.6, 0.3, D + 0.6], c: C.white }), E.add({ p: [0, 0.2 + FLOORS * FH + 1, 0], s: [5, 1.4, 4], c: C.dark })];
  floors.push({ y: 0.2 + FLOORS * FH, parts: roof });
  const home = { az: 0.75, pol: 1.12, dist: 72 * Math.max(1, 1.2 / (canvas.clientWidth / Math.max(1, canvas.clientHeight))), target: [0, 12.5, 0] };
  E.cam.maxPol = 1.5; E.cam.minDist = 14; E.cam.maxDist = 190;
  E.setView({ ...home, dist: 80 }, true); E.setView(home);
  let sel = -1;
  const T = { all: list.dataset.all, ground: list.dataset.ground, floor: list.dataset.floor };
  const name = (f) => (f === 0 ? T.ground : `${T.floor} ${f}`);
  function select(f) {
    sel = f;
    floors.forEach((fl, i) => { const lift = f >= 0 && i > f ? 9 + (i - f - 1) * 0.9 : 0; fl.parts.forEach((b) => E.tween(b, 'dy', lift, 900)); });
    if (f >= 0) E.setView({ target: [0, floors[f].y + 3, 0], dist: home.dist * 0.86, pol: 0.86 }); else E.setView({ target: home.target, dist: home.dist, pol: home.pol });
    list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.f) === f)));
    label.hidden = true;
  }
  const btn = (f, text, small) => `<button type="button" data-f="${f}" aria-pressed="${f === -1}"><span>${text}</span>${small ? `<small>${small}</small>` : ''}</button>`;
  list.innerHTML = btn(-1, T.all) + [...Array(FLOORS).keys()].reverse().map((f) => btn(f, name(f), f === 0 ? (lang === 'en' ? 'lobby' : 'hyrja') : (lang === 'en' ? '4 units' : '4 njësi'))).join('');
  list.addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) select(Number(b.dataset.f)); });
  E.onPick = (o) => { if (o && Number.isInteger(o.data)) select(o.data === sel ? -1 : o.data); };
  E.onHover = (o, e) => {
    if (!o || !Number.isInteger(o.data)) { label.hidden = true; canvas.style.cursor = ''; return; }
    const r2 = stage.getBoundingClientRect(); label.hidden = false; canvas.style.cursor = 'pointer';
    label.innerHTML = ''; const s = document.createElement('strong'); s.textContent = name(o.data); label.appendChild(s);
    label.style.transform = `translate(calc(${e.clientX - r2.left}px - 50%), calc(${e.clientY - r2.top}px - 150%))`;
  };
  canvas.addEventListener('pointerleave', () => { label.hidden = true; });
  if (resetBtn) resetBtn.addEventListener('click', () => { select(-1); E.setView(home); });
  E.start();
  return E;
}

// ------------------------------------------------------------------ floor plans
const ROOM_COLORS = ['#e7dccb', '#d8dfe0', '#e3d5c8', '#dcdccf', '#cfd9d2', '#e6e0d4', '#d9d2cc'];
const area = (r) => r.w * r.d;
const fmt = (n) => (Math.round(n * 10) / 10).toFixed(1).replace('.0', '');

// Wall lines: union of all room edges, minus door openings. Windows become glazed segments.
function wallSegments(rooms, doors = [], windows = []) {
  const lines = new Map();
  const put = (o, at, a, b) => { const k = `${o}:${Math.round(at * 100)}`; if (!lines.has(k)) lines.set(k, { o, at, iv: [] }); lines.get(k).iv.push([Math.min(a, b), Math.max(a, b)]); };
  for (const r of rooms) { if (r.open) continue; put('h', r.y, r.x, r.x + r.w); put('h', r.y + r.d, r.x, r.x + r.w); put('v', r.x, r.y, r.y + r.d); put('v', r.x + r.w, r.y, r.y + r.d); }
  const out = [];
  const cut = (iv, holes) => { let res = iv; for (const [a, b] of holes) res = res.flatMap(([s, e]) => (b <= s || a >= e ? [[s, e]] : [[s, Math.max(s, a)], [Math.min(e, b), e]].filter(([p, q]) => q - p > 0.02))); return res; };
  for (const { o, at, iv } of lines.values()) {
    iv.sort((p, q) => p[0] - q[0]); const merged = [];
    for (const v of iv) { const last = merged[merged.length - 1]; if (last && v[0] <= last[1] + 0.01) last[1] = Math.max(last[1], v[1]); else merged.push([...v]); }
    const same = (h) => h.o === o && Math.abs(h.at - at) < 0.02;
    const dh = doors.filter(same).map((h) => [h.a, h.b]), wh = windows.filter(same).map((h) => [h.a, h.b]);
    for (const [a, b] of cut(cut(merged, dh), wh)) out.push({ o, at, a, b, kind: 'wall' });
    for (const [a, b] of wh) out.push({ o, at, a, b, kind: 'window' });
  }
  return out;
}

function svgPlan(stage, rooms) {
  const minX = Math.min(...rooms.map((r) => r.x)), minY = Math.min(...rooms.map((r) => r.y)), maxX = Math.max(...rooms.map((r) => r.x + r.w)), maxY = Math.max(...rooms.map((r) => r.y + r.d));
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'plan2d'); svg.setAttribute('viewBox', `${minX - 1} ${minY - 1} ${maxX - minX + 2} ${maxY - minY + 2}`); svg.setAttribute('role', 'img');
  rooms.forEach((r, i) => {
    const rect = document.createElementNS(ns, 'rect'); rect.setAttribute('x', r.x); rect.setAttribute('y', r.y); rect.setAttribute('width', r.w); rect.setAttribute('height', r.d);
    rect.setAttribute('fill', ROOM_COLORS[i % ROOM_COLORS.length]); rect.setAttribute('stroke', '#1b1b1d'); rect.setAttribute('stroke-width', r.open ? 0.04 : 0.12); svg.appendChild(rect);
    const tx = document.createElementNS(ns, 'text'); tx.setAttribute('x', r.x + r.w / 2); tx.setAttribute('y', r.y + r.d / 2); tx.setAttribute('font-size', 0.34); tx.setAttribute('text-anchor', 'middle'); tx.setAttribute('font-family', 'Archivo, sans-serif');
    tx.textContent = `${L(r.name)} ${fmt(area(r))} m²`; svg.appendChild(tx);
  });
  stage.querySelector('canvas').hidden = true; stage.appendChild(svg);
  const fb = stage.querySelector('.gl-fallback'); if (fb) fb.hidden = false;
}

function planViewer(stage) {
  const canvas = stage.querySelector('canvas'), label = stage.querySelector('[data-gl-label]');
  const compact = stage.dataset.compact != null, full = stage.dataset.full != null;
  const root = stage.closest('.xp-grid') || stage.parentElement;
  let plans;
  if (stage.dataset.source === 'page') {
    const d = JSON.parse(document.getElementById('page-data')?.textContent || '{}');
    plans = { page: { name: '', levels: (d.plan || []).map((rooms) => ({ rooms })) } };
  } else plans = DEMO_PLANS;
  let key = stage.dataset.source === 'page' ? 'page' : (stage.dataset.demo || 'one'), level = 0, showFurniture = true, showWalls = true, selected = null;
  const cur = () => plans[key].levels[level];
  if (!supported()) { svgPlan(stage, cur().rooms); return null; }

  const dark = !stage.classList.contains('gl-stage-light') && !stage.classList.contains('gl-stage-plan');
  const E = new Engine(canvas, { bg: dark ? '#1b1b1d' : '#e9e9e5', sky: '#c9d3da', ground: '#8f877c', sun: [0.45, 0.85, 0.3], sunPower: 1.9, skyPower: 0.78, fov: 30,
    shadowRange: 13, shadowSize: 2048, fog: [200, 600], zoom: !compact, autoRotate: compact && !reduce ? 0.06 : 0, exposure: 1.02 });
  E.cam.maxPol = 1.35; E.cam.minDist = 6; E.cam.maxDist = 90;
  let floorBoxes = [], centre = [0, 0, 0], span = 10;

  function build(animate) {
    E.clear(); floorBoxes = []; selected = null; if (label) label.hidden = true;
    const { rooms, doors = [], windows = [], furniture = [] } = cur();
    const minX = Math.min(...rooms.map((r) => r.x)), minY = Math.min(...rooms.map((r) => r.y)), maxX = Math.max(...rooms.map((r) => r.x + r.w)), maxY = Math.max(...rooms.map((r) => r.y + r.d));
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2; span = Math.max(maxX - minX, maxY - minY);
    centre = [0, 0.6, 0]; E.opt.shadowRange = span * 0.95; E.opt.shadowCenter = [0, 0, 0];
    if (!dark) E.add({ p: [0, -0.26, 0], s: [span * 12, 0.5, span * 12], c: hex('#dcdcd7') });
    E.add({ p: [0, -0.02, 0], s: [maxX - minX + 0.5, 0.06, maxY - minY + 0.5], c: hex('#55575c') });
    rooms.forEach((r, i) => {
      const col = hex(r.open ? '#cfd3cc' : ROOM_COLORS[i % ROOM_COLORS.length]);
      const b = E.add({ p: [r.x + r.w / 2 - cx, 0.04, r.y + r.d / 2 - cy], s: [r.w - 0.02, 0.08, r.d - 0.02], c: col, pick: true, data: { room: r, i, base: col } });
      floorBoxes.push(b);
      if (r.open) { // balcony / terrace railing
        const rail = hex('#8c8f93'), t = 0.05, h = 1;
        for (const [px, pz, sx, sz] of [[r.x + r.w / 2, r.y, r.w, t], [r.x + r.w / 2, r.y + r.d, r.w, t], [r.x, r.y + r.d / 2, t, r.d], [r.x + r.w, r.y + r.d / 2, t, r.d]]) {
          const shared = rooms.some((o) => o !== r && !o.open && px > o.x - 0.05 && px < o.x + o.w + 0.05 && pz > o.y - 0.05 && pz < o.y + o.d + 0.05);
          if (!shared) E.add({ p: [px - cx, h / 2 + 0.08, pz - cy], s: [sx, h, sz], c: rail });
        }
      }
    });
    if (showWalls) {
      const H = 1.5, T = 0.14, wc = hex('#f3f1ec');
      for (const s of wallSegments(rooms, doors, windows)) {
        const len = s.b - s.a, mid = (s.a + s.b) / 2;
        const pos = (y) => (s.o === 'h' ? [mid - cx, y, s.at - cy] : [s.at - cx, y, mid - cy]);
        const size = (h, t) => (s.o === 'h' ? [len + (s.kind === 'wall' ? T : 0), h, t] : [t, h, len + (s.kind === 'wall' ? T : 0)]);
        if (s.kind === 'wall') E.add({ p: pos(H / 2 + 0.08), s: size(H, T), c: wc });
        else { E.add({ p: pos(0.45 + 0.08), s: size(0.9, T), c: wc }); E.add({ p: pos(1.2 + 0.08), s: size(0.6, 0.05), c: hex('#7fa2b3'), e: 0.08 }); }
      }
    }
    if (showFurniture) for (const f of furniture) E.add({ p: [f.x + f.w / 2 - cx, (f.z || 0) + f.h / 2 + 0.08, f.y + f.d / 2 - cy], s: [f.w, f.h, f.d], c: hex(f.c || '#b9b2a6') });
    if (animate) for (const b of E.boxes) if (b.p[1] > 0.1) { b.s = [...b.s]; const sy = b.s[1]; b.s[1] = 0.01; E.tween(b.s, 1, sy, 650); const py = b.p[1]; b.p = [...b.p]; b.p[1] = 0.085; E.tween(b.p, 1, py, 650); }
    E.touch(); paintPanel();
  }
  const fit = () => Math.max(1, 1.3 / (canvas.clientWidth / Math.max(1, canvas.clientHeight)));
  const view3d = () => ({ az: 0.7, pol: 0.86, dist: span * (compact ? 2.5 : 2.35) * fit(), target: centre });
  const viewTop = () => ({ az: 0, pol: 0.02, dist: span * 2.6 * fit(), target: centre });
  let mode = '3d';

  function highlight(b) {
    for (const f of floorBoxes) f.c = f.data.base;
    selected = b;
    if (b) b.c = hex('#bc825b');
    E.touch();
    if (!b) { label.hidden = true; }
    paintInfo();
  }
  function placeLabel() {
    if (!selected || !label) return;
    const p = E.project([selected.p[0], 1.6, selected.p[2]]), r = selected.data.room;
    label.hidden = false; label.innerHTML = '';
    const s = document.createElement('strong'); s.textContent = L(r.name);
    const m = document.createElement('span'); m.textContent = `${fmt(r.w)} × ${fmt(r.d)} m, ${fmt(area(r))} m²`;
    label.append(s, m); label.style.transform = `translate(calc(${p.x}px - 50%), calc(${p.y}px - 110%))`;
  }
  E.onRender = () => { if (selected) placeLabel(); };
  E.onPick = (o) => highlight(o && o.data && o.data.room ? (o === selected ? null : o) : null);
  E.onHover = (o) => { canvas.style.cursor = o && o.data && o.data.room ? 'pointer' : ''; };

  // side panel (only on the full 3D page)
  const info = full ? root.querySelector('[data-room-info]') : null, rlist = full ? root.querySelector('[data-room-list]') : null;
  function paintInfo() {
    if (!info) return;
    info.innerHTML = '';
    if (!selected) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = info.dataset.empty; info.appendChild(p); }
    else { const r = selected.data.room; const s = document.createElement('strong'); s.textContent = L(r.name); const a = document.createElement('span'); a.textContent = `${fmt(r.w)} × ${fmt(r.d)} m`; const b = document.createElement('span'); b.textContent = `${fmt(area(r))} m²`; info.append(s, a, b); }
    if (rlist) rlist.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', String(selected && selected.data.i === i)));
  }
  function paintPanel() {
    if (!rlist) return;
    const rooms = cur().rooms; rlist.innerHTML = '';
    rooms.forEach((r, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; const n = document.createElement('span'); n.textContent = L(r.name); const a = document.createElement('span'); a.textContent = `${fmt(area(r))} m²`; b.append(n, a); b.addEventListener('click', () => highlight(floorBoxes[i])); li.appendChild(b); rlist.appendChild(li); });
    const tot = document.createElement('li'), n = document.createElement('span'), a = document.createElement('span'); n.textContent = info.dataset.total; a.textContent = `${fmt(rooms.reduce((s, r) => s + area(r), 0))} m²`; tot.append(n, a); rlist.appendChild(tot);
    paintInfo();
  }
  if (full) {
    const cfg = root.querySelector('[data-configs]'), lv = root.querySelector('[data-levels]'), lvWrap = root.querySelector('[data-levels-wrap]');
    const paintLevels = () => {
      const n = plans[key].levels.length; lvWrap.hidden = n < 2;
      lv.innerHTML = plans[key].levels.map((l, i) => `<button type="button" data-level="${i}" aria-pressed="${i === level}">${L(l.name || { sq: `Niveli ${i + 1}`, en: `Level ${i + 1}` })}</button>`).join('');
    };
    cfg.innerHTML = Object.entries(plans).map(([k, p]) => `<button type="button" data-plan="${k}" aria-pressed="${k === key}"><span>${L(p.name)}</span><small>${fmt(p.levels.reduce((s, l) => s + l.rooms.filter((r) => !r.open).reduce((q, r) => q + area(r), 0), 0))} m²</small></button>`).join('');
    cfg.addEventListener('click', (e) => { const b = e.target.closest('[data-plan]'); if (!b) return; key = b.dataset.plan; level = 0; cfg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paintLevels(); build(true); E.setView(mode === 'top' ? viewTop() : view3d()); });
    lv.addEventListener('click', (e) => { const b = e.target.closest('[data-level]'); if (!b) return; level = Number(b.dataset.level); paintLevels(); build(true); E.setView(mode === 'top' ? viewTop() : view3d()); });
    root.querySelectorAll('[data-toggle]').forEach((t) => t.addEventListener('change', () => { if (t.dataset.toggle === 'furniture') showFurniture = t.checked; else showWalls = t.checked; const keep = selected && selected.data.i; build(false); if (keep != null) highlight(floorBoxes[keep]); }));
    root.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.view; root.querySelectorAll('[data-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); E.setView(mode === 'top' ? viewTop() : view3d()); }));
    paintLevels();
  }
  stage.querySelectorAll('.gl-tabs [data-level]').forEach((b) => b.addEventListener('click', () => { level = Number(b.dataset.level); stage.querySelectorAll('.gl-tabs button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); build(true); E.setView(view3d()); }));

  build(false);
  const v = view3d(); E.setView({ ...v, dist: v.dist * 1.3, az: v.az - 0.5 }, true); E.setView(v);
  E.start();
  return E;
}

// ------------------------------------------------------------------ boot
window.__gl = [];
const start = (el, fn) => whenVisible(el, () => { try { const e = fn(el); if (e) window.__gl.push(e); } catch (err) { console.warn('3D scene not started:', err.message); el.closest('.gl-stage, .hero')?.classList.add('gl-off'); } });
const heroCanvas = document.querySelector('[data-gl="hero"]');
if (heroCanvas && supported()) start(heroCanvas, hero);
document.querySelectorAll('[data-building-viewer]').forEach((el) => { if (supported()) start(el, building); });
document.querySelectorAll('[data-plan-viewer]').forEach((el) => start(el, planViewer));
