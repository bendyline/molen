import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  edge,
  face,
  mix,
  pairs,
  palette,
  shell,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { east, south } = site.axes;
const [towerX, towerZ] = site.spireCenter;
const trim = 'trim',
  stone = 'stone',
  glass = 'glass';
const COLORS = palette({
  wall: 'ad8075',
  fresh: 'bc8b78',
  shade: '885b55',
  pink: 'ca998a',
  brown: '775b55',
  base: 'a18476',
  light: 'c09a88',
  dark: '372b31',
  blue: '474b57',
  glass: '343542',
  door: '4b413e',
  copper: '699384',
  copperLit: '8bb1a2',
  copperDark: '586f67',
  slate: '555961',
  lead: '665e62',
  clock: '5b716c',
  gold: 'c3a16d',
});
export const surfaces = {
  stone: surface('wall', 'stone_sandstone', 0.92),
  trim: surface('trim', 'stone_sandstone_raw', 0.91),
  glass: surface('trim', 'metal_painted', 0.51, 0.07),
  door: surface('door', 'wood_plain', 0.93),
  copper: surface('roof', 'metal_copper', 0.61, 0.29),
  slate: surface('roof', 'slate', 0.92),
};
const mainWest = -57.5,
  mainEast = -36.8,
  naveWest = -38.4,
  naveEast = 19.3;
const yBase = site.base;
const world = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const up = [0, 1, 0],
  tau = 2 * Math.PI;
const q = (out, slot, vertices, normal, color) => face(out, slot, vertices, normal, color);
const block = (out, slot, x0, x1, z0, z1, y0, y1, color) =>
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
const radial = (x, z, y, r, n, phase = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = phase + (i * tau) / n;
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  });
const frame = (plane, horizontal, y, depth = 0) => plane.p(horizontal, y, depth);

function flat(out, slot, w, polygon, depth, color) {
  const ids = earcut(polygon.flat());
  for (let i = 0; i < ids.length; i += 3)
    q(
      out,
      slot,
      ids.slice(i, i + 3).map((id) => frame(w, ...polygon[id], depth)),
      w.normal,
      color,
    );
}
function pane(out, slot, w, u, v, b, t, d, color) {
  q(out, slot, [w.p(u, b, d), w.p(v, b, d), w.p(v, t, d), w.p(u, t, d)], w.normal, color);
}
function rectangle(u, v, b, t) {
  return [
    [u, b],
    [v, b],
    [v, t],
    [u, t],
  ];
}
function profile(out, slot, a, b, normal, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    q(out, slot, [a[i], a[j], b[j], b[i]], normal(i), color);
  }
}
function radialSides(out, slot, rings, color) {
  const n = rings[0].length;
  for (const [a, b] of pairs(rings)) {
    const x = a.reduce((s, p) => s + p[0], 0) / n,
      z = a.reduce((s, p) => s + p[2], 0) / n;
    profile(
      out,
      slot,
      a,
      b,
      (i) => {
        const j = (i + 1) % n;
        return [a[i][0] + a[j][0] - 2 * x, 0.08, a[i][2] + a[j][2] - 2 * z];
      },
      color,
    );
  }
}
function top(out, slot, ring, color) {
  const n = ring.length;
  const center = ring[0].map((_, i) => ring.reduce((s, p) => s + p[i], 0) / n);
  for (let i = 0; i < n; i++) q(out, slot, [ring[i], ring[(i + 1) % n], center], up, color);
}
function stroke(out, w, a, b, width, d, color = COLORS.fresh) {
  const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = ((b[1] - a[1]) * width) / (2 * size),
    uy = ((a[0] - b[0]) * width) / (2 * size);
  q(
    out,
    trim,
    [
      w.p(a[0] + ux, a[1] + uy, d),
      w.p(b[0] + ux, b[1] + uy, d),
      w.p(b[0] - ux, b[1] - uy, d),
      w.p(a[0] - ux, a[1] - uy, d),
    ],
    w.normal,
    color,
  );
}
function lancet(center, half, low, high, n, round = false) {
  const height = high - low,
    spring = low + height * (round ? 0.64 : 0.69);
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const u = (2 * i) / n - 1;
    const y = round ? Math.sqrt(1 - u * u) : Math.pow(1 - Math.abs(u), 0.65);
    return [center + half * u, spring + (high - spring) * y];
  });
  return [[center - half, low], [center + half, low], ...arc.reverse()];
}
function opening(
  out,
  w,
  center,
  half,
  low,
  high,
  lod,
  { round = false, color = COLORS.glass, tracery = true } = {},
) {
  const n = [2, 2, 6, 10][lod];
  const outline = lancet(center, half, low, high, n, round);
  flat(out, glass, w, outline, 0.046, color);
  if (lod < 1) return;
  if (lod === 1) {
    if (tracery && high - low >= 3)
      pane(out, trim, w, center - 0.12, center + 0.12, low, high - 0.45, 0.087, COLORS.light);
    return;
  }
  const rim = lancet(center, half + 0.22, low - 0.11, high + 0.27, n, round);
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    q(
      out,
      trim,
      [
        [rim[i], 0.16],
        [rim[j], 0.16],
        [outline[j], 0.07],
        [outline[i], 0.07],
      ].map(([p, d]) => w.p(...p, d)),
      w.normal,
      i % 3 === 0 ? COLORS.pink : COLORS.fresh,
    );
  }
  if (!tracery || high - low < 3) return;
  pane(out, trim, w, center - 0.12, center + 0.12, low, high - 0.45, 0.087, COLORS.light);
  if (lod > 1) {
    const y = low + (high - low) * 0.73;
    const span = half * 0.57;
    for (const sign of [-1, 1]) {
      pane(
        out,
        trim,
        w,
        center + sign * span - 0.063,
        center + sign * span + 0.063,
        low,
        y,
        0.082,
        COLORS.fresh,
      );
      stroke(out, w, [center + sign * span, y], [center, high - 0.45], 0.155, 0.096, COLORS.light);
    }
  }
}

function rose(out, w, center, y, r, lod) {
  const n = [8, 16, 24, 40][lod];
  const p = (i, r) => [center + r * Math.cos((tau * i) / n), y + r * Math.sin((tau * i) / n)];
  for (let i = 0; i < n; i++) {
    const a = p(i, r),
      b = p(i + 1, r);
    q(
      out,
      glass,
      [w.p(center, y, 0.055), w.p(...a, 0.055), w.p(...b, 0.055)],
      w.normal,
      i % 3 === 0 ? COLORS.blue : COLORS.glass,
    );
    q(
      out,
      trim,
      [
        w.p(...a, 0.1),
        w.p(...b, 0.1),
        w.p(...p(i + 1, r + 0.36), 0.21),
        w.p(...p(i, r + 0.36), 0.21),
      ],
      w.normal,
      COLORS.pink,
    );
  }
  if (lod === 0) return;
  const spokes = lod === 1 ? 8 : 16;
  for (let i = 0; i < spokes; i++) {
    const t = (i * tau) / spokes;
    const local = (forward, side = 0) => [
      center + forward * Math.cos(t) - side * Math.sin(t),
      y + forward * Math.sin(t) + side * Math.cos(t),
    ];
    stroke(out, w, local(r * 0.18), local(r * 0.9), 0.135, 0.18, COLORS.pink);
    if (lod > 1)
      for (const side of [-1, 1]) {
        stroke(out, w, local(r * 0.43), local(r * 0.69, side * r * 0.11), 0.12, 0.19, COLORS.fresh);
        stroke(out, w, local(r * 0.69, side * r * 0.11), local(r * 0.9), 0.11, 0.19, COLORS.light);
      }
  }
  const small = r * 0.2;
  for (let i = 0; i < 12; i++) {
    const marker = (a) => [
      center + small * Math.cos((a * tau) / 12),
      y + small * Math.sin((a * tau) / 12),
    ];
    stroke(out, w, marker(i), marker(i + 1), 0.19, 0.2, COLORS.light);
  }
}

function finial(out, x, z, b, h, r, lod) {
  if (lod === 0) {
    const base = radial(x, z, b, r, 4, 0.25);
    for (let i = 0; i < base.length; i++) {
      const a = base[i],
        p = base[(i + 1) % base.length];
      q(
        out,
        trim,
        [a, p, [x, b + h, z]],
        [a[0] + p[0] - 2 * x, 0.3, a[2] + p[2] - 2 * z],
        COLORS.fresh,
      );
    }
    return;
  }
  const n = lod === 1 ? 4 : 6;
  const profile =
    lod === 1
      ? [
          [b, r],
          [b + h * 0.27, r],
          [b + h, r * 0.05],
        ]
      : [
          [b, r],
          [b + h * 0.25, r],
          [b + h * 0.92, r * 0.22],
          [b + h, r * 0.05],
        ];
  const rings = profile.map(([y, radius]) => radial(x, z, y, radius, n, 0.25));
  radialSides(out, trim, rings, COLORS.fresh);
}

function southRoof(out, x0, x1, center, half, eave, ridge, lod, { slate = false } = {}) {
  const slot = slate ? 'slate' : 'copper';
  const crest = slate ? COLORS.slate : COLORS.copper;
  for (const s of [-1, 1]) {
    const z = center + s * half;
    q(
      out,
      slot,
      [
        [x0, eave, z],
        [x1, eave, z],
        [x1, ridge, center],
        [x0, ridge, center],
      ],
      up,
      s < 0 ? crest : slate ? crest : COLORS.copperLit,
    );
    if (lod > 1) {
      const spacing = lod === 3 ? 1.7 : 3.4;
      for (let x = x0 + 0.8; x < x1 - 0.45; x += spacing)
        q(
          out,
          slot,
          [
            [x - 0.028, eave + 0.035, z],
            [x + 0.028, eave + 0.035, z],
            [x + 0.028, ridge + 0.035, center],
            [x - 0.028, ridge + 0.035, center],
          ],
          up,
          COLORS.copperDark,
        );
    }
  }
  for (const [x, d] of [
    [x0, -1],
    [x1, 1],
  ])
    q(
      out,
      trim,
      [
        [x, eave, center - half],
        [x, ridge, center],
        [x, eave, center + half],
      ],
      [d, 0, 0],
      COLORS.shade,
    );
}

function portals(out, lod) {
  const facade = edge([mainWest, 26], [mainWest, -26]);
  const n = [2, 4, 6, 10][lod],
    outer = rectangle(0, 52, yBase, 20.9);
  const openings = [
    [10.7, 4.02, 12.6],
    [26, 5.6, 16.2],
    [41.1, 4.1, 12.6],
  ];
  if (lod === 0) {
    pane(out, stone, facade, 0, 52, yBase, 20.9, 0, COLORS.wall);
    for (const [u, r, h] of openings)
      flat(out, 'door', facade, lancet(u, r, 0.09, h, n), 0.05, COLORS.door);
    return;
  }
  const gaps = openings.map(([u, r, h]) => lancet(u, r, 0.09, h, n));
  const all = [outer, ...gaps],
    vertices = all.flat();
  const holes = [
    outer.length,
    outer.length + gaps[0].length,
    outer.length + gaps[0].length + gaps[1].length,
  ];
  const ids = earcut(vertices.flat(), holes);
  for (let i = 0; i < ids.length; i += 3)
    q(
      out,
      stone,
      ids.slice(i, i + 3).map((index) => facade.p(...vertices[index])),
      facade.normal,
      COLORS.wall,
    );
  for (const [j, [u, r, h]] of openings.entries()) {
    const gap = gaps[j];
    const door = gap.map(([x, y]) => [mix(u, x, 0.62), y * 0.72 + 0.06]);
    const depth = -2.55;
    flat(out, 'door', facade, door, depth, COLORS.door);
    for (let i = 0; i < gap.length; i++) {
      const k = (i + 1) % gap.length;
      const pp = (p, d) => facade.p(...p, d);
      q(
        out,
        trim,
        [pp(gap[i], 0), pp(gap[k], 0), pp(door[k], depth), pp(door[i], depth)],
        facade.normal,
        i % 3 === 0 ? COLORS.brown : COLORS.shade,
      );
    }
    for (const [step, depth] of [
      [0.1, 0.22],
      [0.35, 0.72],
      [0.6, 1.16],
    ]) {
      const ring = lancet(u, r + step, 0.12, h + step * 1.65, n);
      const far = lancet(u, r + step + 0.145, 0.12, h + step * 1.65 + 0.26, n);
      for (let k = 1; k < ring.length; k++) {
        const l = (k + 1) % ring.length;
        q(
          out,
          trim,
          [
            facade.p(...ring[k], depth),
            facade.p(...ring[l], depth),
            facade.p(...far[l], depth + 0.14),
            facade.p(...far[k], depth + 0.14),
          ],
          facade.normal,
          COLORS.pink,
        );
      }
    }
    if (lod < 2) continue;
    const rise = j === 1 ? 26 : 19.7;
    for (const sign of [-1, 1]) {
      stroke(out, facade, [u + sign * (r + 1.22), h * 0.68], [u, rise], 0.34, 0.72, COLORS.fresh);
      for (let i = 0; i < 5; i++) {
        const t = i / 5,
          x = mix(u + sign * (r + 1.25), u, t),
          y = mix(h * 0.68, rise, t);
        pane(out, trim, facade, x - 0.11, x + 0.11, y, y + 0.98, 0.88, COLORS.pink);
      }
      for (let i = 0; i < (lod === 3 ? 5 : 3); i++) {
        const x = u + sign * (r + 0.2 + i * 0.28);
        pane(
          out,
          trim,
          facade,
          x - 0.15,
          x + 0.15,
          1.15,
          4.1 + (i % 2) * 0.56,
          1.45 - i * 0.15,
          COLORS.light,
        );
      }
    }
  }
}

function westwork(out, lod) {
  portals(out, lod);
  const w = edge([mainWest, 26], [mainWest, -26]);
  const bounds = [
    [mainWest, -26],
    [mainEast, -26],
    [mainEast, 26],
    [mainWest, 26],
  ];
  shell(
    out,
    bounds,
    () => yBase,
    66,
    { wall: stone, color: COLORS.wall },
    (i) => i !== 3,
  );
  pane(out, stone, w, 0, 52, 20.9, 66, 0, COLORS.wall);
  const bases = [0, 16.8, 35.3, 52];
  for (const [i, u] of bases.entries()) {
    const z = 26 - u,
      width = i === 0 || i === 3 ? 2.35 : 1.55;
    const x = mainWest - (i === 0 || i === 3 ? 3.24 : 2.7);
    block(
      out,
      trim,
      x,
      mainWest + 0.4,
      z - width * 0.5,
      z + width * 0.5,
      yBase,
      66.8,
      COLORS.shade,
    );
    if (lod > 0) {
      block(
        out,
        trim,
        x - 0.38,
        x + 0.18,
        z - width * 0.65,
        z + width * 0.65,
        yBase,
        2.58,
        COLORS.base,
      );
      for (const y of [20.9, 42.85, 65.9])
        block(
          out,
          trim,
          x - 0.32,
          mainWest + 0.21,
          z - width * 0.62,
          z + width * 0.62,
          y - 0.24,
          y + 0.25,
          COLORS.pink,
        );
    }
    if (lod > 1) {
      const wp = edge([x, z + width * 0.5], [x, z - width * 0.5]);
      for (const off of [0.18, 0.59, 1.0])
        if (off < wp.length - 0.1)
          pane(out, trim, wp, off, off + 0.12, 2.6, 64.9, 0.14, COLORS.pink);
    }
  }
  rose(out, w, 26, 32.5, 5.83, lod);
  for (const u of [10.15, 41.75]) {
    opening(out, w, u - 2, 1.65, 23, 41.5, lod);
    opening(out, w, u + 2, 1.65, 23, 41.5, lod);
  }
  for (const [i, u] of [7.15, 12.0, 21.78, 26, 30.2, 39.95, 44.82].entries())
    opening(out, w, u, i === 3 ? 1.29 : 1.92, 46.2, 63.0, lod, { color: COLORS.dark });
  for (const y of [21.15, 43.6, 65.9]) {
    pane(out, trim, w, 0, 52, y - 0.23, y + 0.32, 0.74, COLORS.pink);
    if (lod > 1) pane(out, trim, w, 0, 52, y - 0.21, y - 0.06, 1.05, COLORS.shade);
  }
  for (const [sign, z] of [
    [-1, -26],
    [1, 26],
  ]) {
    const side = sign < 0 ? edge([mainWest, z], [mainEast, z]) : edge([mainEast, z], [mainWest, z]);
    opening(out, side, side.length * 0.5, 3.45, 23.0, 41.5, lod);
    opening(out, side, side.length * 0.5, 4.05, 46.1, 62.5, lod, { color: COLORS.dark });
    if (lod > 0)
      for (const u of [3.1, 8.1, 13.1, 18.1])
        pane(out, trim, side, u, u + 0.31, 3.48, 65.0, 0.19, COLORS.pink);
  }
  const courtX = -48.28,
    courtZ = 13.95;
  block(out, trim, courtX - 7.4, courtX + 7.2, courtZ - 7.1, courtZ + 7.2, 66, 69.35, COLORS.shade);
  for (const [x, z] of [
    [courtX - 7.3, courtZ - 7.1],
    [courtX - 7.3, courtZ + 7.1],
    [courtX + 7.2, courtZ - 7.1],
    [courtX + 7.2, courtZ + 7.1],
  ])
    block(out, trim, x - 0.76, x + 0.76, z - 0.76, z + 0.76, 66.75, 71.2, COLORS.fresh);
  if (lod === 0) return;
  for (const [l, r] of [
    [0.7, 16.3],
    [17.85, 34.5],
    [36.0, 51.2],
  ]) {
    const step = lod === 1 ? 2.1 : 1.4;
    for (let u = l + step * 0.5; u < r - step * 0.22; u += step) {
      pane(out, glass, w, u - 0.28, u + 0.28, 43.95, 45.6, 0.08, COLORS.brown);
      pane(out, trim, w, u - 0.38, u - 0.25, 43.91, 45.75, 0.36, COLORS.light);
    }
  }
  if (lod < 2) return;
  for (const u of [2.15, 4.7, 14.7, 18.3, 19.7, 22.1, 29.9, 32.4, 34.3, 37.5, 47.4, 50.1]) {
    for (const [b, t] of [
      [2.8, 20.4],
      [21.65, 42.6],
      [45.1, 63.5],
    ]) {
      const d = 0.65 + (Math.round(3 * u) % 3) * 0.19;
      beam(out, trim, w.p(u, b, d), w.p(u, t, d), 0.28, 0.4, COLORS.fresh);
      const [x, , z] = w.p(u, t, d);
      finial(out, x, z, t - 0.04, b < 20 ? 1.15 : 1.64, 0.26, lod === 3 ? 1 : 0);
      if (lod === 3)
        for (const hand of [-1, 1])
          beam(
            out,
            trim,
            w.p(u + hand * 0.24, b + 0.12, d - 0.07),
            w.p(u + hand * 0.24, t - 0.43, d - 0.07),
            0.095,
            0.13,
            COLORS.pink,
          );
    }
  }
  // Open fretted tracery stands ahead of the actual screen, where it can cast lateral shadows.
  for (const [u, spring, height, r] of [
    [5.4, 22.2, 19.3, 2.28],
    [12.5, 22.15, 19.7, 2.35],
    [39.32, 22.1, 19.4, 2.28],
    [46.35, 22.25, 19.6, 2.12],
    [20.0, 46.3, 16.9, 1.96],
    [32, 46.3, 16.8, 1.96],
  ]) {
    const phase = [COLORS.fresh, COLORS.pink, COLORS.fresh];
    const ring = lancet(u, r, spring, spring + height, lod === 3 ? 8 : 4);
    for (const [i, [a, b]] of pairs([...ring.slice(1), ring[0]]).entries())
      beam(out, trim, w.p(...a, 0.97), w.p(...b, 0.97), 0.19, 0.26, phase[i % phase.length]);
  }
  if (lod === 3) {
    for (const [u, y, r] of [
      [26, 32.5, 6.52],
      [26, 32.5, 6.86],
    ]) {
      const points = Array.from({ length: 40 }, (_, i) =>
        w.p(u + r * Math.cos((tau * i) / 40), y + r * Math.sin((tau * i) / 40), 0.42),
      );
      beamPath(out, trim, points, 0.2, 0.4, COLORS.fresh, true);
    }
  }
  if (lod === 3)
    for (const [l, r] of [
      [1.5, 15.8],
      [18.0, 34.7],
      [36.0, 50.5],
    ]) {
      for (let u = l; u < r; u += 0.71)
        pane(out, trim, w, u - 0.075, u + 0.075, 64.7, 66.7, 0.72, COLORS.shade);
      pane(out, trim, w, l, r, 66.43, 66.72, 0.75, COLORS.pink);
    }
}

function tower(out, lod) {
  const n = 8,
    phase = tau / 16;
  const rim = (yr) => radial(towerX, towerZ, ...yr, n, phase);
  const collar = [
    [66, 9.45],
    [71.0, 9.45],
    [72.7, 7.76],
  ];
  radialSides(out, stone, collar.map(rim), COLORS.wall);
  const a = rim([72.7, 7.76]),
    b = rim([102.1, 7.68]);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const blend = (p, q, t) => p.map((v, k) => mix(v, q[k], t));
    const atEdge = (k, lower, upper) => [
      blend(lower[k], lower[(k + 1) % n], 0.18),
      blend(upper[k], upper[(k + 1) % n], 0.18),
    ];
    const center = [a[i][0] + a[j][0] - 2 * towerX, 0, a[i][2] + a[j][2] - 2 * towerZ];
    const low = blend(a[i], a[j], 0.8),
      high = blend(b[i], b[j], 0.8);
    const [nlo, nhi] = atEdge(j, a, b);
    // Eight outer piers keep the octagonal belfry open behind the Gothic screen.
    q(out, trim, [low, nlo, nhi, high], center, COLORS.fresh);
    if (lod > 0) {
      const w = edge([a[i][0], a[i][2]], [a[j][0], a[j][2]]);
      const n = lod === 1 ? 4 : 8;
      const opening = lancet(w.length * 0.5, w.length * 0.34, 77.2, 99.9, n);
      const outer = rectangle(0, w.length, 72.76, 102.1);
      const xy = [...outer, ...opening];
      const ids = earcut(xy.flat(), [outer.length]);
      for (let i = 0; i < ids.length; i += 3) {
        const p = ids.slice(i, i + 3).map((index) => w.p(...xy[index], -0.15));
        q(out, stone, p, w.normal, COLORS.wall);
        if (lod > 1)
          q(
            out,
            trim,
            p.map(([x, y, z]) => [x - 1.25 * w.normal[0], y, z - 1.25 * w.normal[2]]),
            w.normal.map((v) => -v),
            COLORS.shade,
          );
      }
      if (lod > 1)
        for (const [u, v] of pairs([...opening, opening[0]]))
          q(
            out,
            trim,
            [w.p(...u, -0.15), w.p(...v, -0.15), w.p(...v, -1.4), w.p(...u, -1.4)],
            w.normal,
            COLORS.shade,
          );
    }
    if (lod > 1) {
      beam(out, trim, low, high, 0.56, 0.68, COLORS.pink);
      const mid = blend(a[i], a[j], 0.5),
        peak = blend(b[i], b[j], 0.5);
      beam(out, trim, [mid[0], 80, mid[2]], [peak[0], 99, peak[2]], 0.28, 0.48, COLORS.shade);
      for (const t of [0.27, 0.72]) {
        const pt = blend(a[i], a[j], t);
        beam(out, trim, [pt[0], 94.8, pt[2]], [peak[0], 99.5, peak[2]], 0.31, 0.38, COLORS.pink);
      }
    }
    if (lod > 0 && i % 2 === 0) {
      const foot = a[i],
        head = b[i];
      const t = lod === 0 ? 0.56 : 0.68;
      beam(out, trim, [foot[0], 68.7, foot[2]], [head[0], 102.9, head[2]], t, t, COLORS.shade);
      if (lod > 1) finial(out, head[0], head[2], 102, 6.5, 0.62, lod);
    }
  }
  for (const [y, r, w] of [
    [76.1, 7.76, 0.6],
    [91.0, 7.75, 0.52],
    [102, 8.25, 1.34],
    [104.14, 7.2, 0.68],
  ]) {
    if (lod === 0 && y === 91) continue;
    radialSides(out, trim, [rim([y, r]), rim([y + w, r])], COLORS.pink);
  }
  if (lod > 1) {
    for (const [y, r] of [
      [74, 6.1],
      [86.9, 4.65],
      [100.4, 6.32],
    ]) {
      const ring = rim([y, r]);
      top(out, trim, ring, COLORS.brown);
      radialSides(out, trim, [rim([y - 0.4, r]), rim([y, r])], COLORS.shade);
    }
    for (let i = 0; i < 4; i++) {
      const plate = radial(towerX, towerZ, 75, 5.18, 4, phase)[i];
      beam(out, trim, plate, [plate[0], 100.5, plate[2]], 0.58, 0.62, COLORS.brown);
    }
  }
  const steps = [
    [104.5, 7.16],
    [110, 6.1],
    [116, 4.96],
    [122, 3.85],
    [128, 2.76],
    [132.5, 1.96],
    [137, 1.05],
    [140, 0.44],
    [142.11, 0.065],
  ];
  const step =
    lod === 0
      ? [steps[0], steps[3], steps[6], steps.at(-1)]
      : lod === 1
        ? [steps[0], steps[2], steps[4], steps[6], steps.at(-1)]
        : steps;
  for (const [k, [[y, r], [Y, R]]] of pairs(step).entries()) {
    const p = rim([y, r]),
      qRing = rim([Y, R]);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const d = [p[i][0] + p[j][0] - 2 * towerX, 0.2, p[i][2] + p[j][2] - 2 * towerZ];
      const rimPt = (a, b, u) => a.map((v, k) => mix(v, b[k], u));
      const side = lod === 0 ? 0.2 : 0.3;
      q(
        out,
        trim,
        [p[i], rimPt(p[i], p[j], side), rimPt(qRing[i], qRing[j], side), qRing[i]],
        d,
        COLORS.fresh,
      );
      q(
        out,
        trim,
        [rimPt(p[i], p[j], 1 - side), p[j], qRing[j], rimPt(qRing[i], qRing[j], 1 - side)],
        d,
        COLORS.shade,
      );
      if (lod > 1 && k < 6) {
        const half = rimPt(qRing[i], qRing[j], 0.5);
        const tip = rimPt(p[i], p[j], 0.5);
        beam(
          out,
          trim,
          [tip[0], y + 0.22, tip[2]],
          [half[0], Y - 0.23, half[2]],
          lod === 3 ? 0.23 : 0.31,
          0.18,
          COLORS.pink,
        );
      }
    }
    if (lod > 0 || k % 2 === 0)
      radialSides(out, trim, [rim([y, r + 0.21]), rim([y + 0.38, r + 0.19])], COLORS.pink);
  }
}

function sideWall(x0, x1, z) {
  return z < 0 ? edge([x0, z], [x1, z]) : edge([x1, z], [x0, z]);
}
function buttress(out, x, s, lod) {
  const outside = s * 19.6,
    near = s * 8.4;
  if (lod < 2) {
    q(
      out,
      trim,
      [
        [x - 0.79, 15.4, outside],
        [x - 0.79, 17.85, outside],
        [x - 0.79, 31.7, near],
        [x - 0.79, 29.69, near],
      ],
      [-1, 0, 0],
      COLORS.shade,
    );
    q(
      out,
      trim,
      [
        [x - 0.79, 17.85, outside],
        [x + 0.79, 17.85, outside],
        [x + 0.79, 31.7, near],
        [x - 0.79, 31.7, near],
      ],
      up,
      COLORS.fresh,
    );
    block(out, stone, x - 0.84, x + 0.84, outside - 0.6, outside + 0.6, yBase, 20, COLORS.wall);
    if (lod === 1) finial(out, x, outside, 19.7, 5.8, 0.67, 0);
    return;
  }
  block(out, stone, x - 1.18, x + 1.18, outside - 1.1, outside + 1.1, yBase, 18.5, COLORS.wall);
  finial(out, x, outside, 18.2, 8.0, 0.76, lod);
  const lo = [
    [x, 17.35, outside],
    [x, 21.4, s * 15.6],
    [x, 24.7, s * 12.0],
    [x, 25.5, near],
  ];
  const hi = [
    [x, 20.65, outside],
    [x, 21.85, s * 16.2],
    [x, 29.5, s * 11.9],
    [x, 32.35, near],
  ];
  beamPath(out, trim, lo, 1.13, 1.11, COLORS.fresh);
  beamPath(out, trim, hi, 0.98, 0.86, COLORS.pink);
  if (lod < 2) return;
  for (const y of [5.2, 13.0, 17.85])
    block(out, trim, x - 1.27, x + 1.27, outside - 1.19, outside + 1.19, y, y + 0.31, COLORS.fresh);
  if (lod === 3)
    for (const [a, b] of [
      [lo[1], hi[1]],
      [lo[2], hi[2]],
    ])
      beam(out, trim, a, b, 0.25, 0.27, COLORS.shade);
}

function nave(out, lod) {
  block(out, stone, naveWest, naveEast, -8.55, 8.5, yBase, 31.5, COLORS.wall);
  southRoof(out, naveWest, naveEast, 0, 8.7, 31.5, 40.05, lod);
  const bays = 7;
  for (const s of [-1, 1]) {
    const outer = s * 19.2,
      inner = s > 0 ? 8.5 : -8.55;
    block(
      out,
      stone,
      naveWest,
      naveEast,
      Math.min(outer, inner),
      Math.max(outer, inner),
      yBase,
      14.6,
      COLORS.wall,
    );
    const pitch = (naveEast - naveWest) / bays;
    q(
      out,
      'copper',
      [
        [naveWest, 14.6, outer],
        [naveEast, 14.6, outer],
        [naveEast, 18.4, inner],
        [naveWest, 18.4, inner],
      ],
      up,
      COLORS.copperLit,
    );
    const aisle = sideWall(naveWest, naveEast, outer),
      clere = sideWall(naveWest, naveEast, inner);
    pane(out, trim, clere, 0, clere.length, 31.09, 31.55, 0.22, COLORS.pink);
    pane(out, trim, aisle, 0, aisle.length, 13.98, 14.52, 0.22, COLORS.pink);
    for (let i = 0; i < bays; i++) {
      if (lod > 0 || i % 2 === 0) {
        const u = pitch * (i + 0.52);
        opening(out, clere, u, pitch * 0.36, 19.4, 30.9, lod);
        opening(out, aisle, u, pitch * 0.29, 6.2, 13.28, lod);
      }
      if (lod > 0 || i % 2 === 1) buttress(out, naveWest + pitch * (i + 0.06), s, lod);
    }
  }
}

function transeptRoof(out, s, lod) {
  const x0 = 18.82,
    x1 = 36.05,
    center = (x0 + x1) / 2,
    z0 = s * 7.9,
    z = s * 29.06;
  const endY = 30.2,
    ridge = 41.15;
  block(out, stone, x0, x1, Math.min(z0, z), Math.max(z0, z), yBase, endY, COLORS.wall);
  for (const [x, f] of [
    [x0, -1],
    [x1, 1],
  ]) {
    q(
      out,
      'copper',
      [
        [x, endY, z0],
        [x, endY, z],
        [center, ridge, z],
        [center, ridge, z0],
      ],
      up,
      f === 1 ? COLORS.copper : COLORS.copperDark,
    );
    if (lod > 0) {
      const wall =
        f > 0
          ? edge([x, Math.min(z0, z)], [x, Math.max(z0, z)])
          : edge([x, Math.max(z0, z)], [x, Math.min(z0, z)]);
      for (const u of [4, 10.0, 16.1]) opening(out, wall, u, 1.4, 16.6, 27.3, lod, { round: true });
    }
  }
  const wall = s > 0 ? edge([x1, z], [x0, z]) : edge([x0, z], [x1, z]);
  q(
    out,
    trim,
    [
      [x0, endY, z],
      [x1, endY, z],
      [center, ridge, z],
    ],
    [0, 0, s],
    COLORS.fresh,
  );
  const centerU = (x1 - x0) * 0.5;
  if (lod === 0) opening(out, wall, centerU, 3.1, 19.0, 28.2, 0, { round: true });
  else {
    for (const u of [5.2, 12.1])
      opening(out, wall, u, 2.1, 2.2, 10.45, lod, { round: true, color: COLORS.dark });
    for (const u of [4.3, 12.6]) rose(out, wall, u, 25.5, 2.17, lod);
    for (const u of [3.7, 8.6, 13.5]) opening(out, wall, u, 1.48, 11.7, 18.5, lod, { round: true });
    for (const y of [9.98, 18.72, 30.28])
      pane(out, trim, wall, 0.2, wall.length - 0.2, y, y + 0.37, 0.26, COLORS.pink);
  }
  for (const x of [x0 + 0.91, x1 - 0.91]) {
    block(out, trim, x - 0.6, x + 0.6, z - 0.68, z + 0.68, yBase, 31.65, COLORS.shade);
    finial(out, x, z, 31.45, 12.5, 1.04, lod);
  }
}

function choir(out, lod) {
  const apse = [
    [35.7, -8.4],
    [44.8, -8.4],
    [48.4, -5.2],
    [48.7, 5.0],
    [45.3, 8.48],
    [35.7, 8.48],
  ];
  const sign = areaSign(apse);
  shell(out, apse, () => yBase, 26.7, { wall: stone, color: COLORS.wall });
  const crest = [40.1, 36, 0.0];
  for (const [i, [a, b]] of pairs([...apse, apse[0]]).entries()) {
    q(
      out,
      'copper',
      [at(a, 26.7), at(b, 26.7), crest],
      up,
      i % 2 ? COLORS.copperLit : COLORS.copper,
    );
    if (lod === 0 || i === 5) continue;
    const w = edge(a, b, sign);
    for (const y of [7.4, 16.6, 24.1])
      pane(out, trim, w, 0, w.length, y, y + 0.37, 0.15, COLORS.pink);
    opening(out, w, w.length * 0.5, Math.min(1.25, w.length * 0.27), 17.3, 24.2, lod, {
      round: true,
    });
  }
  for (const s of [-1, 1]) {
    const a = s * 8.35,
      b = s * 19.35;
    block(out, stone, 35.65, 47.9, Math.min(a, b), Math.max(a, b), yBase, 13.0, COLORS.wall);
    q(
      out,
      'slate',
      [
        [35.65, 13, b],
        [47.9, 13, b],
        [47.9, 16.8, a],
        [35.65, 16.8, a],
      ],
      up,
      COLORS.slate,
    );
    if (lod > 0) {
      const w = sideWall(35.65, 47.9, b);
      for (const u of [2.1, 5.3, 8.5, 11.05])
        opening(out, w, u, 0.85, 4.5, 11.92, lod, { round: true });
    }
  }
  block(out, stone, 35.4, 48.65, 28.6, 40.99, yBase, 12.7, COLORS.fresh);
  southRoof(out, 35.4, 48.65, 34.8, 6.26, 12.7, 18.1, lod, { slate: true });
  const northern = [
    [35.4, -31.8],
    [35.7, -37.5],
    [46.43, -37.5],
    [48.0, -35.1],
    [48.0, -30.6],
    [45.15, -28.8],
    [35.4, -28.8],
  ];
  shell(out, northern, () => yBase, 9.9, { wall: stone, color: COLORS.wall });
  for (const [a, b] of pairs([...northern, northern[0]]))
    q(out, 'slate', [at(a, 9.9), at(b, 9.9), [41.9, 14.3, -33.15]], up, COLORS.slate);
}

function crossing(out, lod) {
  const x = 27.49,
    z = -0.18,
    n = 8,
    p = tau / 16;
  const ring = (y, r) => radial(x, z, y, r, n, p);
  const stages =
    lod === 0
      ? [
          [31.4, 8.22],
          [46.06, 7.9],
          [47, 7.9],
        ]
      : [
          [31.4, 8.22],
          [40, 8.22],
          [46.06, 7.9],
          [47, 7.9],
        ];
  radialSides(
    out,
    stone,
    stages.map(([y, r]) => ring(y, r)),
    COLORS.wall,
  );
  for (const y of lod === 0 ? [46.7] : [39.6, 45.55, 46.7])
    radialSides(out, trim, [ring(y, 8.28), ring(y + 0.5, 8.29)], COLORS.pink);
  radialSides(
    out,
    'copper',
    [
      [47, 7.85],
      [49.8, 6.1],
      [52.3, 3.07],
      [53.7, 0.7],
    ].map(([y, r]) => ring(y, r)),
    COLORS.copper,
  );
  top(out, 'copper', ring(53.7, 0.7), COLORS.copperLit);
  finial(out, x, z, 53.72, 1.86, 0.49, lod);
  if (lod === 0) return;
  const a = ring(40, 8.2).map(([x, , z]) => [x, z]),
    s = areaSign(a);
  for (let i = 0; i < a.length; i++) {
    const w = edge(a[i], a[(i + 1) % a.length], s);
    for (const f of [0.24, 0.5, 0.76])
      opening(out, w, w.length * f, 0.47, 41.3, 44.55, lod, { round: true, tracery: false });
  }
}

function galleries(out, lod) {
  for (const [s, x1, z0, z1] of [
    [-1, 18.9, -28.5, -19.25],
    [1, 18.9, 19.25, 29.5],
  ]) {
    const z = s < 0 ? z0 : z1;
    const start = -39.2;
    const xStep = (x1 - start) / 15;
    const outside = sideWall(start, x1, z + s * 0.52);
    block(out, stone, start, x1, z - 0.52, z + 0.52, yBase, 5.8, COLORS.base);
    if (lod === 0) continue;
    for (let i = 0; i < 15; i++)
      opening(out, outside, (i + 0.5) * xStep, 0.72, 1.4, 4.95, lod, {
        round: true,
        tracery: false,
      });
    pane(out, trim, outside, 0, outside.length, 5.4, 5.78, 0.18, COLORS.pink);
  }
  for (const [x0, x1, z0, z1] of [
    [-1.7, 18.4, -31.65, -20.0],
    [-0.5, 18.55, 19.6, 29.4],
  ]) {
    block(out, stone, x0, x1, z0, z1, yBase, 14, COLORS.wall);
    southRoof(out, x0, x1, (z1 + z0) * 0.5, (z1 - z0) * 0.5, 14, 20.2, lod, { slate: true });
    if (lod > 0) {
      const outer = z0 < 0 ? z0 : z1,
        w = sideWall(x0, x1, outer);
      for (const u of [2.05, 6.0, 10.0, 14.0, 17.6]) opening(out, w, u, 1.04, 6.4, 12.3, lod);
    }
  }
}

function rotated(out) {
  return {
    addConvexPolygon(slot, ref, pts, n, uv, color) {
      out.addConvexPolygon(slot, ref, pts.map(world), world(n), uv, color);
    },
    addQuad(slot, ref, pts, n, uv, color) {
      out.addQuad(slot, ref, pts.map(world), world(n), uv, color);
    },
    addTriangle(slot, ref, pts, n, uv, color) {
      out.addTriangle(slot, ref, pts.map(world), world(n), uv, color);
    },
  };
}

function build(builder, lod) {
  const out = rotated(builder);
  westwork(out, lod);
  tower(out, lod);
  nave(out, lod);
  transeptRoof(out, -1, lod);
  transeptRoof(out, 1, lod);
  choir(out, lod);
  crossing(out, lod);
  galleries(out, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
