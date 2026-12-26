/** Both original Barbados Parliament wing plans, pierced galleries and the surviving west clocktower. */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { beam, normalFor } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';
import { outward } from './outward-faces.mjs';
import { box, quad } from './structure-mesh.mjs';

const plan = JSON.parse(
    fs.readFileSync(
      new URL(
        '../../../content/worldgen/source/places/dd/ddm/parliament_buildings_barbados/plan-controls.json',
        import.meta.url,
      ),
    ),
  ),
  ref = 'palette:#ffffff';
// The pavement lies 0.18 m under level 0 (portableGroundY); walls, buttress feet and railing posts reach below it.
const footingY = -0.9;
const colors = {
    stone: rgb('e5ddd4'),
    trim: rgb('d9d0c4'),
    roof: rgb('8e918f'),
    lead: rgb('a3a39b'),
    wood: rgb('d6dedb'),
    metal: rgb('2f6e55'),
    dark: rgb('2d3932'),
  },
  gold = rgb('d8b95c'),
  // Weathering has blackened the parapets and the upper courses of the towers.
  parapet = rgb('aea9a3'),
  louvre = rgb('a9b9b4'),
  louvreLow = rgb('8ba39e'),
  louvreShade = rgb('71827c'),
  hood = rgb('88756f'),
  hoodSide = rgb('7c6862'),
  spire = rgb('bcc3c4');
const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.98, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.97, metallic: 0 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.95, metallic: 0 },
  lead: { slot: 'roof', graph: 'membrane', roughness: 0.95, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.93, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88, metallic: 0.18 },
  dark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.94, metallic: 0 },
};
const area = (r) =>
  r.reduce((s, p, i) => s + p[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * p[1], 0) /
  2;
const rect = (x, y, w, h) => [
  [x - w / 2, y],
  [x + w / 2, y],
  [x + w / 2, y + h],
  [x - w / 2, y + h],
];
function tri(o, s, ps, target, col = colors[s]) {
  if (normalFor(...ps).reduce((v, n, i) => v + n * target[i], 0) < 0) ps = [ps[0], ps[2], ps[1]];
  o.addTriangle(
    s,
    ref,
    ps,
    normalFor(...ps),
    ps.map((p) => [p[0], p[2]]),
    col,
  );
}
function Q(o, s, ps, target, col = colors[s]) {
  if (normalFor(...ps).reduce((v, n, i) => v + n * target[i], 0) < 0) ps = [...ps].reverse();
  quad(o, s, ps, normalFor(...ps), col);
}
function frame(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    n = [-u[1], u[0]];
  return {
    len,
    u,
    n,
    p: (x, y, z = 0) => [a[0] + u[0] * x + n[0] * z, y, a[1] + u[1] * x + n[1] * z],
  };
}
function panel(o, r, holes, f, s = 'stone', depth = 0, col = colors[s]) {
  const ps = [r, ...holes].flat(),
    starts = holes.map((_, i) => r.length + holes.slice(0, i).reduce((n, r) => n + r.length, 0)),
    ix = earcut(ps.flat(), starts);
  for (let i = 0; i < ix.length; i += 3)
    tri(
      o,
      s,
      ix.slice(i, i + 3).map((j) => f.p(...ps[j], depth)),
      [f.n[0], 0, f.n[1]],
      col,
    );
}
function cap(o, r, y, s = 'stone', up = true) {
  const ix = earcut(r.flat());
  for (let i = 0; i < ix.length; i += 3)
    tri(
      o,
      s,
      ix.slice(i, i + 3).map((j) => [r[j][0], y, r[j][1]]),
      [0, up ? 1 : -1, 0],
    );
}
function localBox(o, f, s, x, y, z, w, h, depth, col = colors[s]) {
  const b = new Proxy(o, {
    get(t, k) {
      if (k === 'addQuad')
        return (slot, mat, ps, n, uv, c) => {
          const points = ps.map((p) => f.p(...p)),
            normal = [f.u[0] * n[0] + f.n[0] * n[2], n[1], f.u[1] * n[0] + f.n[1] * n[2]];
          t.addQuad(slot, mat, points, normal, uv, c);
        };
      const v = t[k];
      return typeof v === 'function' ? v.bind(t) : v;
    },
  });
  box(b, s, [x - w / 2, y, z - depth / 2], [x + w / 2, y + h, z + depth / 2], col);
}
function arch(x, y, w, spring, n = 6, pointed = false) {
  const r = [
    [x - w / 2, y],
    [x + w / 2, y],
    [x + w / 2, spring],
  ];
  if (pointed) {
    for (let i = 1; i <= n; i++) {
      const a = ((i / n) * Math.PI) / 3;
      r.push([x - w / 2 + Math.cos(a) * w, spring + Math.sin(a) * w]);
    }
    for (let i = 1; i <= n; i++) {
      const a = (Math.PI * 2) / 3 + ((i / n) * Math.PI) / 3;
      r.push([x + w / 2 + Math.cos(a) * w, spring + Math.sin(a) * w]);
    }
  } else
    for (let i = 1; i <= n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI;
      r.push([x + (Math.cos(a) * w) / 2, spring + (Math.sin(a) * w) / 2]);
    }
  // Exact shared jamb/peak coordinates keep vertically aligned holes stable in Float32.
  r[r.length - 1] = [x - w / 2, spring];
  if (pointed) r[2 + n] = [x, spring + (w * Math.sqrt(3)) / 2];
  return r;
}
function surround(o, r, f, width = 0.07) {
  const xs = r.map((p) => p[0]),
    ys = r.map((p) => p[1]),
    cx = (Math.min(...xs) + Math.max(...xs)) / 2,
    cy = (Math.min(...ys) + Math.max(...ys)) / 2,
    w = Math.max(...xs) - Math.min(...xs),
    h = Math.max(...ys) - Math.min(...ys),
    outer = r.map(([x, y]) => [
      cx + (x - cx) * (1 + (2 * width) / w),
      cy + (y - cy) * (1 + (2 * width) / h),
    ]);
  panel(o, outer, [r], f, 'trim', 0.03);
}
function flatRail(o, f, s, x, y, w, h, col = colors[s]) {
  const r = rect(x, y, w, h);
  panel(o, r, [], f, s, 0.07, col);
  panel(o, r, [], { ...f, n: f.n.map((v) => -v) }, s, 0.03, col);
}
function opening(o, r, f, d, back = -0.3, kind = 'dark') {
  panel(o, r, [], f, kind, back);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length],
      ps = [f.p(...a), f.p(...b), f.p(...b, back), f.p(...a, back)];
    quad(o, 'trim', ps, normalFor(...ps), colors.trim);
    if (d === 3)
      beam(
        o,
        'trim',
        f.p(...a, 0.035),
        f.p(...b, 0.035),
        d === 2 ? 0.065 : 0.09,
        0.09,
        colors.trim,
      );
  }
  if (d === 2) surround(o, r, f);
}
function cornice(o, f, d, from = 0, to = f.len) {
  if (d === 0) return;
  const len = to - from,
    mid = (from + to) / 2;
  panel(o, rect(mid, 12.1, len, 0.7), [], f, 'stone', 0.03, parapet);
  for (const y of [5.35, 12.02, 12.68]) {
    const col = y > 12.5 ? parapet : colors.trim;
    if (d < 3) panel(o, rect(mid, y, len, 0.15), [], f, 'trim', 0.05, col);
    else localBox(o, f, 'trim', mid, y, 0.09, len + 0.04, 0.15, 0.24, col);
  }
  if (d < 2) return;
  const n = Math.max(1, Math.floor(len / (d === 2 ? 0.95 : 0.55)));
  for (let i = 0; i < n; i++) {
    const x = from + ((i + 0.5) * len) / n;
    if (d === 2) panel(o, rect(x, 11.62, 0.3, 0.42), [], f, 'trim', 0.055, parapet);
    else {
      localBox(o, f, 'trim', x, 11.8, 0.07, 0.2, 0.24, 0.2, parapet);
      localBox(o, f, 'trim', x, 11.6, 0.03, 0.15, 0.2, 0.14, parapet);
    }
  }
}
// One leaf of slatted shutters: a dark ground with pale slats, or its mean color from afar.
function leaf(o, f, d, x, y, w, h, z, col) {
  panel(o, rect(x, y, w, h), [], f, 'wood', z, d < 3 ? col : louvreShade);
  if (d < 3) return;
  const n = Math.round(h / 0.125);
  for (let i = 0; i < n; i++)
    Q(
      o,
      'wood',
      [
        f.p(x - w / 2, y + (h * (i + 0.05)) / n, z + 0.045),
        f.p(x + w / 2, y + (h * (i + 0.05)) / n, z + 0.045),
        f.p(x + w / 2, y + (h * (i + 0.8)) / n, z + 0.012),
        f.p(x - w / 2, y + (h * (i + 0.8)) / n, z + 0.012),
      ],
      [f.n[0], 0.2, f.n[1]],
      col,
    );
}
// The upper windows of the rounded ends: a shuttered box on two stone brackets under a sloping hood.
function oriel(o, f, d) {
  const x = f.len / 2,
    w = 2.1,
    y0 = 6.35,
    y1 = 8.95,
    front = 0.74;
  localBox(o, f, 'wood', x, y0, 0.04, w - 0.2, y1 - y0, 1.24, louvreShade);
  if (d < 2) leaf(o, f, d, x, y0, w, y1 - y0, front, louvre);
  else {
    const rows = 3,
      rise = (y1 - y0) / rows;
    for (let i = 0; i < rows; i++) {
      for (const s of [-1, 1])
        leaf(
          o,
          f,
          d,
          x + (s * w) / 4,
          y0 + i * rise + 0.06,
          w / 2 - 0.12,
          rise - 0.12,
          0.72,
          louvre,
        );
      for (const s of [-1, 1]) {
        const side = {
          len: front,
          u: f.n.map((v) => -v * s),
          n: f.u.map((v) => v * s),
          p: (a, y, z = 0) => f.p(x + s * (w / 2 - 0.05 + z), y, front * (s > 0 ? 1 : 0) - a * s),
        };
        leaf(o, side, d, front / 2, y0 + i * rise + 0.06, front - 0.1, rise - 0.12, 0.01, louvre);
      }
    }
    for (const xx of [-1, 0, 1])
      localBox(o, f, 'wood', x + xx * (w / 2 - 0.05), y0, front, 0.1, y1 - y0, 0.12);
    for (let i = 0; i <= rows; i++)
      localBox(o, f, 'wood', x, y0 + i * rise - 0.045, front, w, 0.09, 0.1);
    localBox(o, f, 'wood', x, y0 - 0.16, 0.2, w + 0.16, 0.13, 1.3);
    for (const s of [-1, 1])
      beam(
        o,
        'trim',
        f.p(x + s * 0.62, 5.2, -0.1),
        f.p(x + s * 0.62, 6.2, 0.6),
        0.22,
        0.3,
        colors.trim,
      );
  }
  const a = w / 2 + 0.12,
    hoodPoints = [
      f.p(x - a, 10.3, 0.08),
      f.p(x + a, 10.3, 0.08),
      f.p(x + a, y1, 1.02),
      f.p(x - a, y1, 1.02),
    ];
  Q(o, 'dark', hoodPoints, [f.n[0] * 0.55, 0.8, f.n[1] * 0.55], hood);
  if (d === 0) return;
  Q(
    o,
    'dark',
    [f.p(x - a, y1, -0.4), f.p(x + a, y1, -0.4), f.p(x + a, y1, 1.02), f.p(x - a, y1, 1.02)],
    [0, -1, 0],
    hoodSide,
  );
  for (const s of [-1, 1])
    Q(
      o,
      'dark',
      [
        f.p(x + s * a, y1, -0.4),
        f.p(x + s * a, 10.3, -0.4),
        f.p(x + s * a, 10.3, 0.08),
        f.p(x + s * a, y1, 1.02),
      ],
      [f.u[0] * s, 0, f.u[1] * s],
      hoodSide,
    );
}
// The windows below them: two pairs of shutters in a stone frame, nearly flush with the wall.
function shutterWindow(o, f, d) {
  const x = f.len / 2,
    y0 = 1.5,
    h = 3.35;
  localBox(o, f, 'trim', x, y0 - 0.2, -0.2, 2.2, h + 0.45, 0.62);
  for (const s of [-1, 1]) {
    if (d < 2) leaf(o, f, d, x + s * 0.5, y0, 0.84, h, 0.13, louvreLow);
    else {
      localBox(o, f, 'wood', x + s * 0.5, y0, 0.02, 0.88, h, 0.24, louvreLow);
      for (const k of [0, 1])
        leaf(o, f, d, x + s * 0.5, y0 + (k * h) / 2 + 0.05, 0.76, h / 2 - 0.1, 0.15, louvreLow);
    }
  }
}
function balustrade(o, f, x, w, d, y = 5.65) {
  if (d === 0) return;
  if (d < 3) {
    for (const yy of [y, y + 0.87]) flatRail(o, f, 'metal', x, yy, w, 0.1);
    const count = d === 1 ? 3 : 6;
    for (let i = 0; i <= count; i++)
      flatRail(o, f, 'metal', x - w / 2 + (w * i) / count, y, 0.055, 0.95);
    return;
  }
  localBox(o, f, 'metal', x, y, 0.04, w, 0.13, 0.2);
  localBox(o, f, 'metal', x, y + 0.87, 0.06, w, 0.1, 0.16);
  const n = d === 1 ? 3 : d === 2 ? 7 : 12;
  for (let j = 0; j <= n; j++)
    localBox(o, f, 'metal', x - w / 2 + (w * j) / n, y, 0.06, 0.05, 0.95, 0.06);
}
// Bays of the four galleries, in meters along the mapped edge: solid wall at its start and end, arches between.
const galleries = {
  '0/17': { from: 0.35, to: 16.7, bays: 6 },
  '0/13': { from: 0.9, to: 15.45, bays: 5 },
  '1/5': { from: 4.3, to: 21.7, bays: 6 },
  '1/11': { from: 0.7, to: 16.95, bays: 6 },
};
// A buttress that steps back as it rises, between two arches of the lower storey.
function buttress(o, f, d, x) {
  const w = 0.52,
    steps = d > 2 ? 6 : 1,
    r = [
      [0, footingY],
      [1.15, footingY],
      [1.15, 2.3],
    ];
  for (let i = 0; i < steps; i++) {
    const y = 2.3 + (2.75 * (i + 1)) / steps,
      z = 1.05 - (0.95 * (i + 1)) / steps;
    if (steps > 1) r.push([z + 0.1, y - 0.14], [z, y]);
    else r.push([0.1, y]);
  }
  r.push([0, 5.05]);
  for (let i = 1; i < r.length - 1; i++) {
    const [a, b] = [r[i], r[i + 1]],
      ps = [
        f.p(x - w / 2, a[1], a[0]),
        f.p(x + w / 2, a[1], a[0]),
        f.p(x + w / 2, b[1], b[0]),
        f.p(x - w / 2, b[1], b[0]),
      ];
    Q(o, 'trim', ps, [f.n[0], 0.5, f.n[1]]);
  }
  const ix = earcut(r.flat());
  for (const s of [-1, 1])
    for (let i = 0; i < ix.length; i += 3)
      tri(
        o,
        'trim',
        ix.slice(i, i + 3).map((j) => f.p(x + (s * w) / 2, r[j][1], r[j][0])),
        [f.u[0] * s, 0, f.u[1] * s],
      );
}
// The stepped stone foot at a corner of a wing or of the clocktower.
function cornerFoot(o, f, d, x, z, half, y0, y1, steps) {
  localBox(o, f, 'stone', x, footingY, z, half * 2 - 0.1, y0 - footingY, half * 2 - 0.1);
  const n = d > 1 ? steps : 1;
  for (let i = 0; i < n; i++) {
    const s = half - (i * half * 0.6) / steps;
    localBox(o, f, 'trim', x, y0 + (i * (y1 - y0)) / n, z, s * 2, (y1 - y0) / n, s * 2);
  }
}
function gallery(o, f, d, config, flip) {
  const { bays } = config,
    from = flip ? f.len - config.to : config.from,
    to = flip ? f.len - config.from : config.to,
    pitch = (to - from) / bays,
    w = pitch - 0.44,
    n = [1, 1, 2, 8][d],
    holes = [],
    deep = -3.1;
  for (let i = 0; i < bays; i++) {
    const x = from + (i + 0.5) * pitch,
      upper = arch(x, 5.65, w, 8.25, n, true),
      lower = arch(x, 0.1, 1.75, 3.65, n, false);
    if (d === 0) {
      panel(o, upper, [], f, 'dark', 0.015);
      continue;
    }
    holes.push(upper, lower);
    for (const r of [upper, lower])
      for (let k = 0; k < r.length; k++) {
        const aa = r[k],
          bb = r[(k + 1) % r.length],
          ps = [f.p(...aa), f.p(...bb), f.p(...bb, -0.45), f.p(...aa, -0.45)];
        quad(o, 'trim', ps, normalFor(...ps), colors.trim);
        if (d === 3 && k > 0 && r === upper)
          beam(o, 'trim', f.p(...aa, 0.03), f.p(...bb, 0.03), 0.09, 0.11, colors.trim);
      }
    if (d === 2) surround(o, upper, f);
    balustrade(o, f, x, w, d);
    // Behind the arches: white doors and sash windows by turns above, plain doors below.
    if (d > 1) {
      const tall = i % 2 ? 2.7 : 2.0;
      panel(o, rect(x, i % 2 ? 5.66 : 6.5, 1.2, tall), [], f, 'wood', deep + 0.03);
      if (!(i % 2))
        for (const s of [-1, 1])
          panel(o, rect(x + s * 0.28, 6.6, 0.46, 1.8), [], f, 'dark', deep + 0.05);
      panel(o, rect(x, 0.1, 1.05, 2.3), [], f, 'wood', deep + 0.03, louvreShade);
    }
  }
  if (d === 0) return holes;
  const mid = (from + to) / 2,
    len = to - from;
  panel(o, rect(mid, -0.3, len, 12.3), [], f, 'stone', deep);
  // Ends and ceiling close the gallery: without them the sky stood in its last arches.
  for (const [x, s] of [
    [from, 1],
    [to, -1],
  ])
    Q(
      o,
      'stone',
      [f.p(x, -0.3, deep), f.p(x, -0.3, 0), f.p(x, 12, 0), f.p(x, 12, deep)],
      [f.u[0] * s, 0, f.u[1] * s],
    );
  Q(
    o,
    'trim',
    [f.p(from, 11.4, deep), f.p(to, 11.4, deep), f.p(to, 11.4, 0), f.p(from, 11.4, 0)],
    [0, -1, 0],
  );
  localBox(o, f, 'trim', mid, 5.42, -1.6, len, 0.23, 3.1);
  localBox(o, f, 'trim', mid, -0.3, -1.6, len, 0.25, 3.1);
  if (d > 1)
    for (let i = 0; i <= bays; i++) {
      const x = from + i * pitch;
      if (i && i < bays) {
        buttress(o, f, d, x);
        if (d === 3) localBox(o, f, 'trim', x, 8.12, -0.2, 0.56, 0.16, 0.62);
      }
    }
  return holes;
}
function smallWindow(o, f, d, x, y, w, spring, holes) {
  const r = arch(x, y, w, spring, [1, 1, 2, 5][d], true);
  if (d === 1) panel(o, r, [], f, 'dark', 0.02);
  if (d < 2) return;
  holes.push(r);
  opening(o, r, f, d, -0.25);
  if (d === 2) {
    panel(o, rect(x, y, 0.06, spring + w * 0.8 - y), [], f, 'wood', -0.2);
    for (const yy of [y, (y + spring) / 2, spring])
      panel(o, rect(x, yy, w, 0.05), [], f, 'wood', -0.195);
    return;
  }
  beam(o, 'wood', f.p(x, y, -0.2), f.p(x, spring + w * 0.8, -0.2), 0.06, 0.06, colors.wood);
  for (const yy of [y + 0.03, (y + spring) / 2, spring])
    beam(o, 'wood', f.p(x - w / 2, yy, -0.2), f.p(x + w / 2, yy, -0.2), 0.05, 0.05, colors.wood);
}
function facade(o, a, b, index, which, d, flip) {
  const f = frame(a, b),
    { len } = f,
    holes = [],
    config = galleries[`${which}/${index}`],
    at = (t) => (flip ? len - t : t);
  if (config) holes.push(...gallery(o, f, d, config, flip));
  else if (which === 0 && index === 16) {
    // Beside the clocktower only a narrow strip of this wall stays in the open.
    if (d > 1) for (const y of [1.1, 7.0]) smallWindow(o, f, d, at(5.45), y, 0.75, y + 1.5, holes);
  } else if ((which === 0 && index === 0) || (which === 1 && index === 4)) {
    for (const s of [-1, 1]) smallWindow(o, f, d, len / 2 + s * 0.68, 6.95, 0.76, 8.15, holes);
  } else if (d > 0 && len > 4.8 && !(which === 0 && index === 15)) {
    const count = Math.max(1, Math.floor(len / (d === 1 ? 13 : d === 2 ? 9 : 6.2)));
    for (let j = 0; j < count; j++)
      for (const y of [1.1, 7.0]) {
        const x = ((j + 0.5) * len) / count;
        if (which === 1 && index === 8 && y < 5) continue;
        smallWindow(o, f, d, x, y, 0.9, y + 1.7, holes);
      }
  }
  panel(o, rect(len / 2, footingY, len, 12.8 - footingY), holes, f);
  if (which === 0 && index === 15) return;
  cornice(o, f, d);
}
function hip(o, a, b, width, d) {
  const f = frame(a, b),
    p = f.p,
    h = 12.72,
    rise = 2.2,
    run = Math.min(7, f.len * 0.2),
    ps = [
      [
        p(0, h, -width / 2),
        p(f.len, h, -width / 2),
        p(f.len - run, h + rise, 0),
        p(run, h + rise, 0),
      ],
      [
        p(f.len, h, width / 2),
        p(0, h, width / 2),
        p(run, h + rise, 0),
        p(f.len - run, h + rise, 0),
      ],
    ];
  for (const r of ps) Q(o, 'roof', r, [0, 1, 0]);
  tri(o, 'roof', [p(0, h, width / 2), p(0, h, -width / 2), p(run, h + rise, 0)], [0, 1, 0]);
  tri(
    o,
    'roof',
    [p(f.len, h, -width / 2), p(f.len, h, width / 2), p(f.len - run, h + rise, 0)],
    [0, 1, 0],
  );
  if (d > 1)
    for (const x of [f.len * 0.25, f.len * 0.78])
      localBox(o, f, 'stone', x, 14.0, 0, 0.8, 1.65, 0.9);
}
// The gabled porch front between the clocktower and the stair turret of the west wing.
function westGable(o, f, at, d) {
  const x0 = at(2.75),
    x1 = at(11.5),
    x = (x0 + x1) / 2,
    w = Math.abs(x1 - x0),
    top = 12.6,
    peak = 15.4,
    back = -13.45,
    porch = 0.45;
  const holes = [],
    r = [
      [x - w / 2, 12.8],
      [x + w / 2, 12.8],
      [x, peak],
    ];
  if (d > 1) for (const j of [-1, 0, 1]) smallWindow(o, f, d, x + j * 0.7, 11.1, 0.44, 12.1, holes);
  panel(o, rect(x, 9.2, w, 3.6), holes, f, 'stone', 0.0201);
  panel(o, r, [], f, 'stone', 0.02);
  for (const s of [-1, 1]) {
    beam(o, 'trim', f.p(x + (s * w) / 2, top, 0), f.p(x, peak + 0.1, 0), 0.34, 0.3, parapet);
    Q(
      o,
      'roof',
      [
        f.p(x + (s * w) / 2, 12.8, back),
        f.p(x + (s * w) / 2, 12.8, 0),
        f.p(x, peak, 0),
        f.p(x, 14.88, back),
      ],
      [f.u[0] * s, 1, f.u[1] * s],
    );
  }
  // Three deep pointed arches under a lean-to roof.
  Q(
    o,
    'roof',
    [
      f.p(x - w / 2, 9.2, porch + 0.1),
      f.p(x + w / 2, 9.2, porch + 0.1),
      f.p(x + w / 2, 10.7, 0),
      f.p(x - w / 2, 10.7, 0),
    ],
    [f.n[0], 1, f.n[1]],
  );
  if (d === 0) {
    panel(o, rect(x, footingY, w, 9.2 - footingY), [], f, 'stone', porch);
    return;
  }
  const doors = [-1, 0, 1].map((j) => arch(x + j * 2.7, 0.1, 2.15, 6.6, [2, 2, 3, 8][d], true));
  panel(o, rect(x, footingY, w, 9.25 - footingY), doors, f, 'stone', porch);
  for (const q of doors) {
    for (let k = 0; k < q.length; k++) {
      const a = q[k],
        b = q[(k + 1) % q.length],
        ps = [f.p(...a, porch), f.p(...b, porch), f.p(...b, 0.05), f.p(...a, 0.05)];
      quad(o, 'trim', ps, normalFor(...ps), colors.trim);
      if (d === 3 && k > 0)
        beam(o, 'trim', f.p(...a, porch), f.p(...b, porch), 0.14, 0.14, colors.trim);
    }
    panel(o, q, [], f, 'metal', 0.05);
  }
  if (d > 1) {
    const tip = f.p(x, 0, 0);
    box(
      o,
      'trim',
      [tip[0] - 0.2, peak, tip[2] - 0.2],
      [tip[0] + 0.2, peak + 0.7, tip[2] + 0.2],
      parapet,
    );
    needle(o, tip[0], tip[2], 0.26, peak + 0.7, peak + 1.7);
  }
}
// A four-sided stone point.
function needle(o, x, z, half, y0, y1, slot = 'trim', col = parapet, sides = 4) {
  const turn = Math.PI / sides,
    r = Array.from({ length: sides }, (_, i) => [
      x + (Math.cos(turn + (i * 2 * Math.PI) / sides) * half) / Math.cos(turn),
      z + (Math.sin(turn + (i * 2 * Math.PI) / sides) * half) / Math.cos(turn),
    ]);
  for (let i = 0; i < sides; i++) {
    const a = r[i],
      b = r[(i + 1) % sides];
    tri(
      o,
      slot,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [x, y1, z],
      ],
      [(a[0] + b[0]) / 2 - x, 0.3, (a[1] + b[1]) / 2 - z],
      col,
    );
  }
}
// The stair turret: a square foot, an octagon above it, a slated point behind the parapet.
function turret(o, f, at, d) {
  const x = at(13.45),
    z = -1.55,
    ring = (radius, y) =>
      Array.from({ length: 8 }, (_, i) => {
        const a = Math.PI / 8 + (i * Math.PI) / 4,
          k = radius / Math.cos(Math.PI / 8);
        return f.p(x + Math.cos(a) * k, y, z + Math.sin(a) * k);
      }),
    wall = (lo, hi, s, col) => {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 4,
          target = [
            f.u[0] * Math.cos(a) + f.n[0] * Math.sin(a),
            0,
            f.u[1] * Math.cos(a) + f.n[1] * Math.sin(a),
          ];
        Q(o, s, [lo[i], lo[(i + 1) % 8], hi[(i + 1) % 8], hi[i]], target, col);
      }
    };
  localBox(o, f, 'stone', x, footingY, z, 4.1, 12.15 - footingY, 4.1);
  const foot = [
      [2.05, 0.85],
      [0.85, 2.05],
      [-0.85, 2.05],
      [-2.05, 0.85],
      [-2.05, -0.85],
      [-0.85, -2.05],
      [0.85, -2.05],
      [2.05, -0.85],
    ].map(([a, b]) => f.p(x + a, 12.2, z + b)),
    drum = ring(1.7, 13.9);
  wall(foot, drum, 'trim', parapet);
  localBox(o, f, 'trim', x, 12.04, z, 4.24, 0.16, 4.24);
  wall(drum, ring(1.7, 16.9), 'stone', colors.stone);
  wall(ring(1.95, 16.9), ring(1.95, 17.8), 'trim', parapet);
  const eave = ring(1.95, 16.9),
    top = ring(1.95, 17.8);
  for (let i = 1; i < 7; i++) {
    tri(o, 'trim', [eave[0], eave[i], eave[i + 1]], [0, -1, 0], parapet);
    tri(o, 'lead', [top[0], top[i], top[i + 1]], [0, 1, 0]);
  }
  const c = f.p(x, 0, z);
  needle(o, c[0], c[2], 1.1, 17.8, 20.9, 'roof', spire, 8);
  if (d === 0) return;
  beam(o, 'dark', [c[0], 20.7, c[2]], [c[0], 22.1, c[2]], 0.07, 0.07, colors.trim);
  if (d < 2) return;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 4,
      n = [
        f.u[0] * Math.cos(a) + f.n[0] * Math.sin(a),
        f.u[1] * Math.cos(a) + f.n[1] * Math.sin(a),
      ],
      u = [n[1], -n[0]],
      side = {
        u,
        n,
        p: (p, y, q = 0) => [
          c[0] + u[0] * p + n[0] * (1.7 + q),
          y,
          c[2] + u[1] * p + n[1] * (1.7 + q),
        ],
      },
      r = arch(0, 14.5, 0.55, 15.4, d === 2 ? 2 : 6, true);
    panel(o, r, [], side, 'metal', 0.02);
    surround(o, r, side);
  }
  const face = { ...f, p: (a, y, q = 0) => f.p(x + a, y, z + 2.05 + q) };
  for (const y of [4.9, 8.6])
    for (const s of [-1, 1])
      panel(o, arch(s * 0.36, y, 0.34, y + 1.3, 3, true), [], face, 'metal', 0.02);
  localBox(o, f, 'trim', x, 6.1, z, 4.24, 0.16, 4.24);
  cornerFoot(o, f, d, x + (at(1) > at(0) ? 1 : -1) * 1.75, z + 1.75, 0.95, 2.2, 3.7, 4);
}
// The great pointed gateway on the court side of the east wing, under a gablet of stone.
function eastGate(o, f, d) {
  const x = f.len / 2,
    r = arch(x, 0.1, 3.0, 4.4, [2, 3, 5, 8][d], true);
  opening(o, r, f, Math.min(d, 2), 0.08, 'metal');
  for (const s of [-1, 1])
    beam(o, 'trim', f.p(x + s * 2.55, 4.6, 0.12), f.p(x, 10.9, 0.12), 0.4, 0.34, parapet);
  if (d < 2) return;
  for (let y = 0.45; y < 6.2; y += 0.5)
    localBox(o, f, 'dark', x, y, 0.1, y > 4.4 ? 2 * (1.5 - (y - 4.4) * 0.72) : 3, 0.05, 0.04);
  for (const dx of [-0.75, 0, 0.75])
    localBox(o, f, 'dark', x + dx, 0.1, 0.1, 0.06, dx ? 5.4 : 6.6, 0.04);
  for (const s of [-1, 1]) {
    const c = circle(0, 0, 1, d === 2 ? 8 : 16).map(([a, b]) => [
      x + s * 3.1 + a * 0.42,
      8.9 + b * 1.1,
    ]);
    panel(o, c, [], f, 'dark', 0.03);
    surround(o, c, f);
  }
}
// Stone points on the corners of the east wing's court pavilion.
function pinnacle(o, d, [x, z]) {
  box(o, 'trim', [x - 0.42, footingY, z - 0.42], [x + 0.42, 13.6, z + 0.42], colors.trim);
  needle(o, x, z, 0.36, 13.6, 16.4);
  if (d > 1)
    for (const y of [5.4, 12.6])
      box(o, 'trim', [x - 0.5, y, z - 0.5], [x + 0.5, y + 0.18, z + 0.5], parapet);
}
const circle = (x, y, r, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
function clock(o, f, d) {
  const n = [12, 24, 40, 64][d],
    x = f.len / 2,
    y = 18.75,
    r = 1.1,
    ring = circle(x, y, r, n),
    inner = circle(x, y, r - 0.05, n);
  panel(o, ring, [], f, 'dark', 0.05);
  panel(o, ring, [inner], f, 'dark', 0.07, gold);
  if (d > 0)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2,
        xx = x + Math.sin(a) * (r - 0.2),
        yy = y + Math.cos(a) * (r - 0.2),
        tx = Math.cos(a),
        ty = -Math.sin(a),
        ry = [Math.sin(a), Math.cos(a)],
        numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'],
        word = numerals[i],
        unit = 0.026;
      if (d < 3) {
        Q(
          o,
          'dark',
          [
            f.p(xx - 0.04, yy - 0.12, 0.09),
            f.p(xx + 0.04, yy - 0.12, 0.09),
            f.p(xx + 0.04, yy + 0.12, 0.09),
            f.p(xx - 0.04, yy + 0.12, 0.09),
          ],
          [f.n[0], 0, f.n[1]],
          gold,
        );
        continue;
      }
      for (let j = 0; j < word.length; j++) {
        const offset = (j - (word.length - 1) / 2) * 0.085,
          cx = xx + tx * offset,
          cy = yy + ty * offset,
          point = (u, v) => f.p(cx + tx * u + ry[0] * v, cy + ty * u + ry[1] * v, 0.11),
          segments =
            word[j] === 'I'
              ? [[0, -0.13, 0, 0.13]]
              : word[j] === 'V'
                ? [
                    [-0.045, 0.13, 0, -0.13],
                    [0, -0.13, 0.045, 0.13],
                  ]
                : [
                    [-0.045, -0.13, 0.045, 0.13],
                    [-0.045, 0.13, 0.045, -0.13],
                  ];
        for (const [a, b, c, dd] of segments)
          beam(o, 'dark', point(a, b), point(c, dd), unit, unit, gold);
      }
    }
  for (const [angle, length, width] of [
    [0.05, 0.55, 0.075],
    [Math.PI / 2, 0.8, 0.05],
  ]) {
    const end = [x + Math.sin(angle) * length, y + Math.cos(angle) * length],
      v = [Math.cos(angle) * width, -Math.sin(angle) * width];
    tri(
      o,
      'dark',
      [f.p(x - v[0], y - v[1], 0.14), f.p(...end, 0.14), f.p(x + v[0], y + v[1], 0.14)],
      [f.n[0], 0, f.n[1]],
      gold,
    );
  }
}
const towerPlan = plan.westClockTowerEstimate;
function tower(o, d) {
  const w = towerPlan.width,
    [ux, uz] = towerPlan.axis,
    [cx, cz] = towerPlan.center,
    corner = (s, t) => [cx + (ux * s - uz * t) * (w / 2), cz + (uz * s + ux * t) * (w / 2)],
    r = [corner(-1, 1), corner(1, 1), corner(1, -1), corner(-1, -1)],
    n = [1, 1, 2, 5][d],
    [plinth, belfry, crown] = [6.15, 13.4, 20.3];
  for (let i = 0; i < 4; i++) {
    const f = frame(r[i], r[(i + 1) % 4]),
      holes = [],
      seen = i < 2;
    if (d > 0)
      for (const [y, width, spring, columns, low] of [
        [4.0, 0.42, 4.5, 1, true],
        [7.8, 0.44, 8.95, 2, true],
        [11.5, 0.44, 12.65, 2, i === 3],
        [14.0, 0.48, 15.55, 3, false],
      ]) {
        if (low && !seen) continue;
        for (let j = 0; j < columns; j++) {
          const middle = columns === 3 && j === 1,
            xx = w / 2 + (j - (columns - 1) / 2) * (width + 0.27),
            rr = arch(xx, y, width, spring + (middle ? 0.6 : 0), n, true);
          if (d === 1) {
            panel(o, rr, [], f, 'metal', 0.02);
            continue;
          }
          holes.push(rr);
          opening(o, rr, f, d, -0.28);
          if (y > 5)
            for (let yy = y + 0.12; yy < spring + (middle ? 0.6 : 0); yy += d === 2 ? 0.42 : 0.2)
              localBox(o, f, 'metal', xx, yy, -0.16, width * 0.9, 0.05, 0.09);
        }
      }
    if (d > 1) {
      // The relieving arch over the three belfry lights.
      const hoodArch = arch(w / 2, 14.9, 2.5, 15.2, d === 2 ? 3 : 8, true).slice(2);
      for (let k = 0; k < hoodArch.length - 1; k++)
        beam(
          o,
          'trim',
          f.p(...hoodArch[k], 0.05),
          f.p(...hoodArch[k + 1], 0.05),
          0.15,
          0.16,
          colors.trim,
        );
    }
    panel(
      o,
      rect(w / 2, footingY, w, belfry - footingY),
      holes.filter((q) => q[0][1] < belfry),
      f,
    );
    panel(
      o,
      rect(w / 2, belfry, w, crown - belfry),
      holes.filter((q) => q[0][1] > belfry),
      f,
    );
    panel(o, rect(w / 2, crown, w, 0.75), [], f, 'stone', 0.12, parapet);
    clock(o, f, d);
    if (d > 0) {
      for (const [y, out] of [
        [plinth, 0.14],
        [belfry, 0.12],
        [crown - 0.12, 0.22],
      ])
        localBox(o, f, 'trim', w / 2, y, 0, w + out * 2, 0.18, out * 2);
      for (const xx of [w * 0.24, w / 2, w * 0.76])
        localBox(o, f, 'stone', xx, crown + 0.75, -0.04, 0.62, 0.55, 0.36, parapet);
    } else localBox(o, f, 'stone', w / 2, crown + 0.7, -0.04, w * 0.6, 0.5, 0.36, parapet);
  }
  cap(o, r, crown + 0.4, 'lead');
  for (const [x, z] of r) {
    const dx = (x - cx) * 0.02,
      dz = (z - cz) * 0.02;
    box(
      o,
      'trim',
      [x + dx - 0.36, crown, z + dz - 0.36],
      [x + dx + 0.36, crown + 1.9, z + dz + 0.36],
      parapet,
    );
    needle(o, x + dx, z + dz, 0.3, crown + 1.9, crown + 4);
  }
  const south = frame(r[0], r[1]);
  cornerFoot(o, south, d, w - 0.25, -0.25, 1.0, 2.6, 5.0, 5);
  beam(o, 'dark', [cx, crown, cz], [cx, 28, cz], d === 0 ? 0.13 : 0.09, 0.09, colors.wood);
  if (d > 1) {
    const blue = rgb('244d9a'),
      yellow = rgb('e0ab2c');
    for (let j = 0; j < 3; j++) {
      const xx0 = cx - j * 0.72,
        xx1 = cx - (j + 1) * 0.72,
        zz0 = cz + Math.sin(j * 0.6) * 0.15,
        zz1 = cz + Math.sin((j + 1) * 0.6) * 0.15,
        ps = [
          [xx0, 27.7, zz0],
          [xx1, 27.7, zz1],
          [xx1, 26.4, zz1],
          [xx0, 26.4, zz0],
        ];
      Q(o, 'dark', ps, [0, 0, 1], j === 1 ? yellow : blue);
      Q(o, 'dark', ps, [0, 0, -1], j === 1 ? yellow : blue);
    }
  }
}
function fence(o, d) {
  const f = frame([-22.5, 38.4], [25.7, 27]),
    { len } = f;
  for (const [a, b] of [
    [0, len / 2 - 3],
    [len / 2 + 3, len],
  ]) {
    for (const y of [0.3, 1.8]) localBox(o, f, 'metal', (a + b) / 2, y, 0, b - a, 0.1, 0.12);
    if (d === 0) continue;
    const n = Math.ceil((b - a) / (d === 1 ? 3 : d === 2 ? 0.9 : 0.5));
    for (let j = 0; j <= n; j++) {
      const x = a + ((b - a) * j) / n;
      localBox(o, f, 'metal', x, footingY, 0, 0.055, 2 - footingY, 0.07);
      if (d > 1) {
        beam(o, 'metal', f.p(x - 0.12, 1.8), f.p(x, 2.12), 0.05, 0.05, colors.metal);
        beam(o, 'metal', f.p(x, 2.12), f.p(x + 0.12, 1.8), 0.05, 0.05, colors.metal);
      }
    }
  }
}
// Windows stand on the rounded ends by their place along the wall, across the corners of the mapped polygon.
function along(outline, first, distance) {
  let t = distance;
  for (let i = first; ; i++) {
    const a = outline[i % outline.length],
      b = outline[(i + 1) % outline.length],
      len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (t <= len) return [a[0] + ((b[0] - a[0]) * t) / len, a[1] + ((b[1] - a[1]) * t) / len];
    t -= len;
  }
}
function roundWindows(o, outline, cw, first, distances, d) {
  for (const t of distances) {
    const a = along(outline, first, t - 1.05),
      b = along(outline, first, t + 1.05),
      m = along(outline, first, t),
      [p, q] = cw ? [a, b] : [b, a],
      len = Math.hypot(q[0] - p[0], q[1] - p[1]),
      u = [(q[0] - p[0]) / len, (q[1] - p[1]) / len],
      f = frame([m[0] - u[0] * 1.05, m[1] - u[1] * 1.05], [m[0] + u[0] * 1.05, m[1] + u[1] * 1.05]);
    oriel(o, f, d);
    if (d > 0) shutterWindow(o, f, d);
  }
}
function build(o, _f, d = 3) {
  const edges = plan.components.map((c) => {
    const r = c.outline,
      cw = area(r) < 0;
    return {
      cw,
      outline: r,
      edge: (i) => {
        const a = r[i],
          b = r[(i + 1) % r.length],
          f = cw ? frame(a, b) : frame(b, a);
        return { f, at: (t) => (cw ? t : f.len - t) };
      },
    };
  });
  for (const [which, c] of plan.components.entries()) {
    const r = c.outline,
      { cw } = edges[which];
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length];
      facade(o, cw ? a : b, cw ? b : a, i, which, d, !cw);
    }
    cap(o, r, footingY, 'stone', false);
    cap(o, r, 12.8, 'lead');
  }
  const [west, east] = edges;
  roundWindows(o, west.outline, west.cw, 1, [2.05, 5.5, 8.95, 12.4, 15.8], d);
  roundWindows(o, east.outline, east.cw, 1, [2.75, 7.4, 11.0], d);
  hip(o, [-31, 34], [-30, -15], 10.5, d);
  hip(o, [31.1, 21], [9.2, -36], 11.4, d);
  // The pavilion on the court side of the east wing has its own hipped roof, joined to the long one.
  const q = east.outline,
    ridge = [
      [5.4, 16, -5.2],
      [19, 16, -10.5],
    ],
    e = (i) => [q[i][0], 12.72, q[i][1]];
  for (const i of [7, 8, 9]) tri(o, 'roof', [e(i), e(i + 1), ridge[0]], [0, 1, 0]);
  for (const [i, k] of [
    [6, 7],
    [11, 10],
  ]) {
    tri(o, 'roof', [e(i), e(k), ridge[0]], [0, 1, 0]);
    tri(o, 'roof', [e(i), ridge[0], ridge[1]], [0, 1, 0]);
  }
  const porch = west.edge(15),
    gate = east.edge(8);
  // Its distances run from the corner with the clocktower.
  const fromTower = (t) => porch.at(porch.f.len - t);
  westGable(o, porch.f, fromTower, d);
  turret(o, porch.f, fromTower, d);
  if (d > 0) eastGate(o, gate.f, d);
  for (const i of [6, 7, 8, 9, 10]) pinnacle(o, d, q[i]);
  tower(o, d);
  if (d > 0)
    for (const [side, i, k] of [
      [west, 17, 1],
      [east, 5, 0],
    ]) {
      const g = side.edge(i);
      cornerFoot(o, g.f, d, g.at(k ? g.f.len - 0.3 : 0.3), -0.3, 1.5, 2.6, 5.2, 6);
    }
  fence(o, d);
}
export const barbadosSkyline = outward((o, f) => build(o, f, 0));
export const barbadosDistrict = outward((o, f) => build(o, f, 1), { maxTriangles: 4000 });
export const barbadosStreet = outward((o, f) => build(o, f, 2), { maxTriangles: 16000 });
export const parliamentBarbadosModel = {
  id: 'parliament_buildings_barbados',
  key: 'parliament_buildings_barbados',
  recipe: 'structure-parliament-buildings-barbados.mjs',
  cell: 'dd/ddm',
  title: 'Parliament Buildings, Barbados',
  category: 'civic-institutional',
  progressLedger: 'qualla-002.PROGRESS.md',
  build: outward(build),
  surfaces,
  brief:
    'Both coral-limestone neo-Gothic Parliament wings round their open V-shaped court. Walls of pale pinkish-gray coral stone in low courses, blackened parapets over a row of small corbels. Rounded south ends with projecting upper windows: white-framed boxes with pale gray-green slatted shutters on stone brackets under sloping gray-brown hoods, plain pairs of shutters below. Open upper galleries of pointed arches with green balustrades over low round arches between stepped buttresses. West wing: slender square clocktower at the court corner with black and gold Roman dials, slatted pointed lights, battlements, pinnacles and flagpole, then the gabled porch with three deep arches and the octagonal stair turret with its slated point. East wing: court pavilion with stone points at its corners, a great green gateway under a stone gablet and a dark hipped roof. Green iron railings to the street; no vanished east tower or detached neighbors.',
  camera: [107, 61, 133],
  lookAt: [0, 11, 0],
  portableGroundY: -0.18,
  mediumFiContext: { scale: 2.6 },
  qaCameras: [
    { name: 'west-clocktower-and-open-gallery', position: [17, 9, 52], lookAt: [-20, 11, 14] },
    { name: 'rounded-oriels-and-pointed-arcade', position: [-6, 13, 62], lookAt: [-29, 7, 29] },
    { name: 'east-gallery-gable-and-open-courtyard', position: [-22, 18, 38], lookAt: [18, 8, -2] },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'preview-proposal',
  groundContactBasis:
    plan.geometryBasis +
    ' A fixed open southern court approach defines approximate groundY0 before terrain acquisition.',
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-parliament-buildings-barbados.mjs',
    level: 'skyline',
    export: 'barbadosSkyline',
    errorMeters: 3.2,
    surfaces,
    authoredLevels: {
      district: { export: 'barbadosDistrict', errorMeters: 0.6, surfaces },
      street: { export: 'barbadosStreet', errorMeters: 0.15, surfaces },
    },
  },
  limitations: [
    plan.geometryBasis,
    'Persistent exterior form follows open photographs from the street and the court between 2006 and 2023. The 12.8 m wall, the roofs and all heights are photographic medium-fi estimates; there is no survey. Clocktower, porch gable and stair turret were placed with two photographs whose cameras were fitted to the mapped corners: the tower is 4 m wide with its battlement at 21.6 m, give or take about 1 m. Clock hands are a static display.',
    'The two wings stay separate and the court stays open. The east wing carries the name on the map; the west wing is matched by its place on the court, its gallery, rounded end and clocktower. The vanished east tower, detached neighbors, interiors, roads, fountain, vegetation, people and vehicles are left out.',
    'Upper and lower galleries are real openings with a closed back wall, ends, floor and ceiling; doors and sash windows on the back wall are simple panels whose order is an interpretation. The skyline level uses dark pointed panels. Shutters are drawn closed, as in 2012 and 2023; in 2006 many were propped open. Hoods over the lower windows of the east wing, trefoil lights, the arch over the gate and the cast pattern of the railings are not drawn.',
    'Colors were measured in photographs of 2006, 2012 and 2023: the same stone reads from pinkish gray to warm cream with light and camera, and the middle is drawn. North, west and east street sides are not seen in open photographs; their small pointed windows are bounded interpretations.',
    'Walls, buttress feet and railing posts reach 0.9 m below level 0; the pavement of the court and the streets lies 0.18 m below level 0. The depth of the real foundations is not known. The ground round both wings is level in the coastal terrain model DeltaDTM; the viewer corrects its open elevation data there with a site grade.',
  ],
};
