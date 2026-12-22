import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'brick_flemish', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'brick_longformat', roughness: 0.94 },
  floor: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.53, metallic: 0.34 },
  sheet: { slot: 'trim', graph: 'metal_painted', roughness: 0.57, metallic: 0.29 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
};
const C = palette({
  cream: 'cbb996',
  buff: 'c1ac89',
  warm: 'cfb594',
  yellow: 'bba274',
  corner: 'ccba9f',
  inside: '987e65',
  niche: '745e4c',
  concrete: 'cfcdc1',
  plinth: 'a7a69e',
  board: '7e6552',
  steel: 'b8c4ca',
  seam: '9aadb9',
  drip: '879599',
  roof: '91999b',
  flashing: '929b9c',
  white: 'd6d6cd',
});
const { shell, base, bottom, approach } = JSON.parse(
  readFileSync(new URL('../tojiddin-plan.json', import.meta.url), 'utf8'),
);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const ROOF = base + 4.19;
const outwardSign = areaSign(shell);
const arcades = shell.map((a, i) => edge(a, shell[(i + 1) % shell.length], outwardSign));
const shade = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const seq = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const profile = (t) => Math.sqrt(1 - t * t) * (1 - 0.24 * Math.abs(t));
const quad = (out, slot, wall, coordinates, normal, color) =>
  face(
    out,
    slot,
    coordinates.map((p) => wall.p(...p)),
    normal,
    color,
  );

/** An actual masonry void behind each stepped arch ring, with open air at the aisle. */
function archBay(out, wall, cx, rx, floor, rise, spring, depth, lod, color) {
  const pad = 0.122;
  const segments = [6, 10, 16, 22][lod];
  const pts = seq(-1, 1, segments);
  const l = cx - rx - pad;
  const r = cx + rx + pad;
  panel(out, 'wall', wall, 0, l, base, ROOF, 0, color);
  panel(out, 'wall', wall, r, wall.length, base, ROOF, 0, color);
  for (const dir of [-1, 1]) {
    const a = cx + dir * rx;
    const b = cx + dir * (rx + pad);
    panel(out, 'trim', wall, Math.min(a, b), Math.max(a, b), base, spring, 0.014, C.cream);
    quad(
      out,
      'wall',
      wall,
      [
        [a, floor, 0],
        [a, spring, 0],
        [a, spring, -depth],
        [a, floor, -depth],
      ],
      [wall.normal[2] * dir, 0, -wall.normal[0] * dir],
      C.inside,
    );
  }
  for (let i = 0; i < segments; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const x = cx + a * rx;
    const v = cx + b * rx;
    const y = spring + rise * profile(a);
    const z = spring + rise * profile(b);
    const x2 = cx + a * (rx + pad);
    const v2 = cx + b * (rx + pad);
    const y2 = y + pad * profile(a);
    const z2 = z + pad * profile(b);
    quad(
      out,
      'wall',
      wall,
      [
        [x2, y2, 0],
        [v2, z2, 0],
        [v2, ROOF, 0],
        [x2, ROOF, 0],
      ],
      wall.normal,
      color,
    );
    quad(
      out,
      'trim',
      wall,
      [
        [x, y, 0],
        [v, z, 0],
        [v2, z2, 0],
        [x2, y2, 0],
      ],
      wall.normal,
      shade(C.buff, C.cream, 0.5 + (i % 3) * 0.12),
    );
    quad(
      out,
      'wall',
      wall,
      [
        [x, y, 0],
        [v, z, 0],
        [v, z, -depth],
        [x, y, -depth],
      ],
      [0, -1, 0],
      C.inside,
    );
  }
}

function horizontalStep(out, wall, a, b, low, high, inner, outer, color) {
  panel(out, 'floor', wall, a, b, low, high, outer, color);
  quad(
    out,
    'floor',
    wall,
    [
      [a, high, inner],
      [b, high, inner],
      [b, high, outer],
      [a, high, outer],
    ],
    UP,
    color,
  );
  const left = [wall.normal[2] * outwardSign, 0, -wall.normal[0] * outwardSign];
  for (const [u, normal] of [
    [a, left],
    [b, left.map((n) => -n)],
  ]) {
    quad(
      out,
      'floor',
      wall,
      [
        [u, low, inner],
        [u, low, outer],
        [u, high, outer],
        [u, high, inner],
      ],
      normal,
      color,
    );
  }
}
function foundation(out, lod) {
  cap(out, 'floor', shell, base, C.concrete);
  for (const w of arcades) {
    panel(out, 'floor', w, 0, w.length, bottom, base, 0, C.plinth);
    panel(out, 'lime', w, 0, w.length, base - 0.245, base + 0.024, 0.008, C.white);
  }
  const w = arcades[approach.segment];
  const stepCount = [4, 8, 9, 9][lod];
  const run = 3.68;
  for (let i = 0; i < stepCount; i++) {
    const near = run * (1 - (i + 1) / stepCount);
    const far = run * (1 - i / stepCount);
    const y = mix(approach.grades[4] + 0.09, base + 0.016, (i + 1) / stepCount);
    horizontalStep(out, w, 0.37, w.length - 1.82, bottom - 0.14, y, near, far, C.concrete);
  }
}

function enclosure(out, lod) {
  const c = lod === 0 ? C.buff : C.cream;
  cap(out, 'sheet', shell, ROOF, C.roof);
  for (const [i, w] of arcades.entries()) {
    const faceColor = shade(c, C.warm, (i % 4) * 0.1);
    const left = w.length * 0.5;
    const radius = w.length * (i % 2 === 0 ? 0.371 : 0.373);
    archBay(out, w, left, radius, base + 0.012, 1.57, base + 1.83, 0.49, lod, faceColor);
    panel(out, 'trim', w, 0.053, w.length - 0.053, ROOF - 0.06, ROOF + 0.023, 0.014, C.buff);
    panel(out, 'trim', w, 0.07, w.length - 0.07, ROOF - 0.595, ROOF - 0.553, 0.018, C.yellow);
    if (lod < 1) continue;
    panel(out, 'trim', w, 0.046, 0.245, base, ROOF - 0.08, 0.022, C.corner);
    panel(out, 'trim', w, w.length - 0.245, w.length - 0.046, base, ROOF - 0.08, 0.022, C.corner);
    if (i === 2 || i === 3) {
      trimBlock(out, 'sheet', w, 0.13, 0.238, base + 0.074, ROOF - 0.062, 0.037, 0.114, C.drip);
      trimBlock(
        out,
        'sheet',
        w,
        0.099,
        0.268,
        ROOF - 0.267,
        ROOF - 0.091,
        0.038,
        0.134,
        C.flashing,
      );
    }
    if (lod > 1) {
      const count = Math.floor(w.length / (lod === 2 ? 0.82 : 0.42));
      for (let k = 0; k < count; k++) {
        const u = 0.32 + (w.length - 0.64) * ((k + 0.5) / count);
        panel(
          out,
          'trim',
          w,
          u - 0.04,
          u + 0.04,
          ROOF - 0.53,
          ROOF - 0.31,
          0.012,
          shade(C.buff, C.yellow, (k % 5) / 5),
        );
      }
    }
  }
  face(
    out,
    'timber',
    shell.map((p) =>
      at(
        p.map((v) => v * 0.99),
        ROOF - 0.22,
      ),
    ),
    DOWN,
    C.board,
  );
}

function interiorCore(out, lod) {
  const angle = (68.435 * Math.PI) / 180;
  const x = Math.sin(angle);
  const z = -Math.cos(angle);
  const plan = [
    [-4.086, -4.522],
    [-4.086, 4.522],
    [4.086, 4.522],
    [4.086, -4.522],
  ].map(([a, b]) => [a * x - b * z - 0.13, a * z + b * x + 0.04]);
  const sign = areaSign(plan);
  for (const [i, p] of plan.entries()) {
    const w = edge(p, plan[(i + 1) % 4], sign);
    if (i !== 0) {
      panel(out, 'wall', w, 0, w.length, base, ROOF - 0.22, 0, C.inside);
      continue;
    }
    const cw = w.length * 0.5;
    const spring = base + 1.87;
    archBay(out, w, cw, 0.76, base, 0.54, spring, 0.2, lod, C.inside);
    panel(out, 'wall', w, cw - 1.17, cw + 1.17, base + 0.002, spring + 0.71, -0.268, C.inside);
    const back = -0.201;
    panel(out, 'timber', w, cw - 0.775, cw + 0.775, base + 0.007, spring, back, C.niche);
    quad(
      out,
      'timber',
      w,
      seq(-1, 1, 12).map((u) => [cw + u * 0.775, spring + 0.555 * profile(u), back]),
      w.normal,
      C.niche,
    );
  }
  if (lod < 2) return;
  for (const w of arcades) {
    for (const s of seq(0.42, w.length - 0.42, lod === 3 ? 9 : 5)) {
      quad(
        out,
        'timber',
        w,
        [
          [s, ROOF - 0.25, -0.48],
          [s + 0.07, ROOF - 0.25, -0.48],
          [s + 0.07, ROOF - 0.25, -2.12],
          [s, ROOF - 0.25, -2.12],
        ],
        [0, -1, 0],
        C.board,
      );
    }
  }
}

function domeSurface(out, slot, levels, segments, position, color, ribs = false) {
  const point = (y, radius, a) => [
    position[0] + radius * Math.cos(a),
    ROOF + y,
    position[1] + radius * Math.sin(a),
  ];
  for (let j = 0; j < levels.length - 1; j++) {
    const [y, r] = levels[j];
    const [v, s] = levels[j + 1];
    for (let i = 0; i < segments; i++) {
      const a = (i * 2 * Math.PI) / segments;
      const b = ((i + 1) * 2 * Math.PI) / segments;
      const m = (a + b) * 0.5;
      const n = [Math.cos(m), 0.3, Math.sin(m)];
      face(
        out,
        slot,
        [point(y, r, a), point(y, r, b), point(v, s, b), point(v, s, a)],
        n,
        ribs ? shade(color, C.seam, (i % 4) * 0.036) : color,
      );
      if (!ribs || i % 2 !== 0) continue;
      const d = 0.009 + 0.008 / Math.max(0.39, r);
      face(
        out,
        'sheet',
        [
          point(y, r + 0.018, a - d),
          point(y, r + 0.018, a + d),
          point(v, s + 0.018, a + d),
          point(v, s + 0.018, a - d),
        ],
        n,
        C.seam,
      );
    }
  }
  const [y, r] = levels.at(-1);
  cap(
    out,
    slot,
    seq(0, 2 * Math.PI, segments)
      .slice(0, -1)
      .map((a) => [position[0] + r * Math.cos(a), position[1] + r * Math.sin(a)]),
    ROOF + y,
    color,
  );
}

function dome(out, lod) {
  const center = [-0.19, 0.23];
  const count = [14, 24, 48, 64][lod];
  const complete = [
    [-0.022, 3.34],
    [0.055, 3.38],
    [0.137, 3.38],
    [0.193, 3.22],
    [0.34, 3.2],
    [0.65, 3.04],
    [0.98, 2.81],
    [1.29, 2.56],
    [1.58, 2.25],
    [1.85, 1.91],
    [2.08, 1.56],
    [2.28, 1.19],
    [2.45, 0.8],
    [2.59, 0.46],
    [2.67, 0.18],
    [2.69, 0.09],
  ];
  const reduced = [
    complete[0],
    complete[3],
    complete[5],
    complete[7],
    complete[9],
    complete[11],
    complete[13],
    complete[15],
  ];
  domeSurface(out, 'roof', lod < 2 ? reduced : complete, count, center, C.steel, lod > 1);
  domeSurface(
    out,
    'sheet',
    [
      [2.67, 0.095],
      [2.87, 0.066],
      [2.96, 0.108],
      [3.08, 0.31],
      [3.17, 0.35],
      [3.24, 0.25],
      [3.33, 0.06],
      [3.51, 0.024],
    ],
    lod === 0 ? 8 : 16,
    center,
    C.drip,
  );
}

function build(out, lod) {
  foundation(out, lod);
  enclosure(out, lod);
  interiorCore(out, lod);
  dome(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
