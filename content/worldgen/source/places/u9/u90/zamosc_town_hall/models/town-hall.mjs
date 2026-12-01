import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const { outline, east, south, palette, stairFootGround } = JSON.parse(
  readFileSync(new URL('../zamosc-layout.json', import.meta.url)),
);
const [pink, limestone, copper, stone, clockFace] = Object.values(palette).map((h) =>
  rgb(h.slice(1)),
);
const window = rgb('536573'),
  tile = rgb('8d8274'),
  iron = rgb('424e49'),
  rose = rgb('b89da3');
const ref = 'palette:#ffffff';
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  step: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.96 },
  dome: { slot: 'roof', graph: 'metal_copper', roughness: 0.81, metallic: 0.17 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.89 },
  glazing: { slot: 'window', graph: 'window_punched', roughness: 0.53 },
  metal: { slot: 'door', graph: 'metal_painted', roughness: 0.73, metallic: 0.14 },
};
const transform = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
function frame(out) {
  const wrap = (method) => (slot, material, points, normal, uv, color) =>
    out[method](slot, material, points.map(transform), transform(normal), uv, color);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const rect = (out, slot, l, r, n, s, b, t, color) => box(out, slot, [l, b, n], [r, t, s], color);
function face(out, slot, points, color) {
  out[points.length === 3 ? 'addTriangle' : 'addQuad'](
    slot,
    ref,
    points,
    normalFor(...points),
    [],
    color,
  );
}
function upper(out, slot, p, color) {
  if (normalFor(...p)[1] < 0) p.reverse();
  face(out, slot, p, color);
}
const mixing = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function radial(x, z, levels, sides) {
  return levels.map(([y, r]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-(2 * i + 1) * Math.PI) / sides;
      return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
    }),
  );
}
function cupola(out, x, y, z, r, tier) {
  const profile = [
    [0, 0.79],
    [0.17, 0.93],
    [0.46, 1],
    [0.73, 0.82],
    [1.16, 0.51],
    [1.61, 0.46],
    [1.72, 0.58],
    [1.88, 0.59],
    [2.13, 0.49],
    [2.45, 0.47],
    [2.52, 0.64],
    [2.75, 0.63],
    [3.03, 0.48],
    [3.42, 0.31],
    [3.59, 0.09],
  ];
  const simpler = profile.filter((_, i) => tier >= 2 || i % 2 === 0);
  loft(
    out,
    'dome',
    radial(
      x,
      z,
      simpler.map(([h, w]) => [y + h * r, w * r]),
      tier >= 2 ? 12 : 8,
    ),
    copper,
  );
  tube(out, 'metal', [x, y + 3.57 * r, z], [x, y + 4.23 * r, z], 0.052 * r, iron, 4);
}
function wall(out, a, b, tier, front) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    dx = (b[0] - a[0]) / length,
    dz = (b[1] - a[1]) / length;
  const at = (u, y, d) => [a[0] + u * dx + dz * d, y, a[1] + u * dz - dx * d];
  const panel = (slot, l, r, lo, hi, d, c) =>
    face(out, slot, [at(l, lo, d), at(l, hi, d), at(r, hi, d), at(r, lo, d)], c);
  panel('wall', 0, length, -1.2, 17.6, 0, pink);
  for (const [h, d] of [
    [2.95, 0.16],
    [5.34, 0.22],
    [9.88, 0.23],
    [14.03, 0.34],
    [17.09, 0.26],
  ]) {
    if (tier || h === 14.03 || h === 17.09) panel('trim', 0, length, h, h + 0.39, d, limestone);
  }
  const count = Math.round(length / (tier === 0 ? 8.1 : tier === 1 ? 4.1 : 2.58)),
    width = length / count;
  for (let i = 0; i < count; i++) {
    const c = (i + 0.5) * width,
      w = Math.min(width * 0.24, 0.71);
    if (front && Math.abs(at(c, 0, 0)[0]) < 3.1) continue;
    for (const [lo, hi] of tier === 0
      ? [[7.2, 9.5]]
      : [
          [5.7, 9.25],
          [10.9, 13.29],
        ]) {
      panel('glazing', c - w, c + w, lo, hi, 0.036, window);
      if (tier) {
        panel('trim', c - w - 0.18, c + w + 0.18, lo - 0.16, lo, 0.15, limestone);
        panel('trim', c - w - 0.2, c + w + 0.2, hi, hi + 0.19, 0.18, limestone);
      }
      if (tier >= 2) {
        panel('trim', c - w - 0.16, c - w, lo, hi, 0.11, limestone);
        panel('trim', c + w, c + w + 0.16, lo, hi, 0.11, limestone);
        panel('trim', c - 0.045, c + 0.045, lo, hi, 0.073, iron);
      }
    }
    if (tier && front)
      panel('trim', (i + 0.08) * width, (i + 0.19) * width, 5.73, 13.98, 0.13, limestone);
    if (tier >= 2) {
      panel('trim', c - w - 0.24, c + w + 0.24, 14.51, 16.33, 0.064, limestone);
      panel('wall', c - w - 0.075, c + w + 0.075, 14.65, 16.18, 0.087, rose);
    }
  }
}

function stair(out, side, tier) {
  const left = side < 0;
  const outer = left ? outline.slice(0, 15) : outline.slice(31, 47).reverse();
  const inner = left ? outline.slice(61, 74).reverse() : outline.slice(48, 60);
  const interp = (route, t) => {
    const p = t * (route.length - 1),
      i = Math.min(route.length - 2, Math.floor(p));
    return mixing(route[i], route[i + 1], p - i);
  };
  const base = stairFootGround[left ? 0 : 1],
    end = 7.01,
    count = [5, 9, 19, 24][tier];
  const point = (route, t, y) => {
    const [x, z] = interp(route, t);
    return [x, y, z];
  };
  for (let i = 0; i < count; i++) {
    const a = i / count,
      b = (i + 1) / count,
      lo = base + (end - base) * a,
      hi = base + (end - base) * b;
    const p = point(outer, a, hi),
      q = point(inner, a, hi),
      r = point(inner, b, hi),
      s = point(outer, b, hi);
    upper(out, 'step', [p, q, r, s], stone);
    const riser = [point(outer, a, lo), point(inner, a, lo), q, p];
    face(out, 'step', left ? riser : riser.reverse(), limestone);
    // A shallow outer spandrel follows the stair without filling the open undercroft.
    const fascia = [point(outer, a, hi - 0.42), p, s, point(outer, b, hi - 0.42)];
    face(out, 'step', left ? fascia : fascia.reverse(), stone);
    if (tier >= 2) {
      beam(
        out,
        'step',
        point(outer, a, lo + 1.11),
        point(outer, b, hi + 1.11),
        0.18,
        0.23,
        limestone,
      );
      beam(
        out,
        'step',
        point(inner, a, lo + 1.1),
        point(inner, b, hi + 1.1),
        0.18,
        0.23,
        limestone,
      );
      if (i % 2 === 0) {
        beam(
          out,
          'step',
          point(outer, a, lo + 0.14),
          point(outer, a, lo + 1.1),
          0.13,
          0.13,
          limestone,
        );
        beam(
          out,
          'step',
          point(inner, a, lo + 0.14),
          point(inner, a, lo + 1.1),
          0.13,
          0.13,
          limestone,
        );
      }
    }
  }
}

function portalArcades(out, tier) {
  const pitch = 3.44,
    k = [2, 4, 10, 10][tier];
  const z = (x) => 16.92 + Math.abs(x) * 0.057;
  const roof = (x) => 7.01 - Math.max(0, Math.abs(x) - 1.85) * 0.206;
  for (let i = 0; i < 5; i++) {
    const c = (i - 2) * pitch,
      half = pitch * 0.39;
    const spring = roof(c) * 0.566,
      crown = roof(c) * 0.855;
    for (const [l, r] of [
      [c - pitch * 0.5, c - half],
      [c + half, c + pitch * 0.5],
    ])
      rect(out, 'step', l, r, z(c) - 0.42, z(c) + 0.49, -0.61, roof((l + r) / 2), stone);
    for (let j = 0; j < k; j++) {
      const a = (Math.PI * j) / k,
        b = (Math.PI * (j + 1)) / k;
      const w = c + half * Math.cos(a),
        u = c + half * Math.cos(b),
        y = spring + (crown - spring) * Math.sin(a),
        v = spring + (crown - spring) * Math.sin(b);
      const near = z(c) + 0.49,
        far = z(c) - 0.42;
      face(
        out,
        'step',
        [
          [u, v, near],
          [w, y, near],
          [w, roof(w), near],
          [u, roof(u), near],
        ],
        stone,
      );
      face(
        out,
        'step',
        [
          [w, y, far],
          [u, v, far],
          [u, roof(u), far],
          [w, roof(w), far],
        ],
        stone,
      );
      if (tier)
        face(
          out,
          'trim',
          [
            [u, v, near],
            [w, y, near],
            [w, y, far],
            [u, v, far],
          ],
          limestone,
        );
    }
  }
}

function roundClock(out, x, y, z, direction, tier) {
  const transform = (u, v, d) =>
    direction === 'z' ? [x + u, y + v, z + d] : [x + d, y + v, z + u];
  tube(
    out,
    'trim',
    transform(0, 0, 0),
    transform(0, 0, 0.19),
    1.26,
    limestone,
    tier >= 2 ? 22 : 10,
  );
  tube(out, 'metal', transform(0, 0, 0.17), transform(0, 0, 0.23), 1.16, iron, tier >= 2 ? 22 : 10);
  tube(
    out,
    'trim',
    transform(0, 0, 0.23),
    transform(0, 0, 0.25),
    1.02,
    clockFace,
    tier >= 2 ? 22 : 10,
  );
  if (tier)
    for (let i = 0; i < 12; i++) {
      const q = (i * Math.PI) / 6,
        u = Math.sin(q),
        v = Math.cos(q);
      beam(
        out,
        'metal',
        transform(u * 0.84, v * 0.84, 0.26),
        transform(u * 0.96, v * 0.96, 0.26),
        0.07,
        0.044,
        iron,
      );
    }
  if (tier) {
    beam(out, 'metal', transform(0, 0, 0.265), transform(-0.36, 0.31, 0.265), 0.066, 0.049, iron);
    beam(out, 'metal', transform(0, 0, 0.27), transform(0.12, 0.7, 0.27), 0.064, 0.047, iron);
  }
}
function build(target, tier) {
  const out = frame(target);
  const body = outline.slice(19, 28);
  for (let i = 0; i < body.length; i++)
    wall(out, body[i], body[(i + 1) % body.length], tier, i >= 7);
  const lower = [
    [-16.5, 17.61, -19],
    [16, 17.61, -19],
    [16, 17.61, 4.04],
    [-16.5, 17.61, 4.04],
  ];
  const upperRoof = [
    [-10.9, 21.65, -12.5],
    [10.4, 21.65, -12.5],
    [10.4, 21.65, -7.25],
    [-10.9, 21.65, -7.25],
  ];
  for (let i = 0; i < 4; i++)
    upper(out, 'roof', [lower[i], lower[(i + 1) % 4], upperRoof[(i + 1) % 4], upperRoof[i]], tile);
  upper(out, 'roof', upperRoof, tile);
  rect(out, 'trim', -16.51, 16.02, 3.8, 4.16, 17.57, 18.28, limestone);
  rect(out, 'wall', -2.06, 2.12, -4.5, 6.04, -0.72, 26.12, pink);
  rect(out, 'trim', -2.62, 2.64, -3.9, 6.17, 17.54, 18.32, limestone);
  rect(out, 'trim', -3.15, 3.19, -3.02, 3.05, 25.91, 27.02, limestone);
  loft(
    out,
    'wall',
    radial(
      0,
      0,
      [
        [26.97, 3.19],
        [31.61, 2.98],
        [35.81, 2.67],
      ],
      8,
    ),
    pink,
  );
  loft(
    out,
    'trim',
    radial(
      0,
      0,
      [
        [31.28, 3.11],
        [32.01, 3.41],
        [32.19, 3.32],
      ],
      8,
    ),
    limestone,
  );
  roundClock(out, 0, 29.18, 2.952, 'z', tier);
  if (tier) roundClock(out, 2.955, 29.18, 0, 'x', tier);
  cupola(out, 0, 35.76, 0, 3.84, tier);
  for (const x of [-15.12, 14.52]) cupola(out, x, 17.57, 3.35, 0.97, tier);
  if (tier) {
    for (const x of [-1.9, 1.99])
      rect(out, 'trim', x - 0.25, x + 0.25, 6.04, 6.22, 7.14, 26.13, limestone);
    for (const y of [13.3, 20.5]) {
      rect(out, 'glazing', -0.52, 0.56, 6.06, 6.105, y, y + 2.77, window);
      rect(out, 'trim', -0.72, 0.75, 6.04, 6.2, y - 0.2, y, limestone);
    }
    for (const x of [-14.16, -9.42, -4.54, 4.42, 9.16, 13.99]) {
      rect(out, 'trim', x - 0.14, x + 0.14, 3.77, 4.24, 17.99, 18.56, limestone);
      if (tier >= 2)
        loft(
          out,
          'trim',
          radial(
            x,
            4.01,
            [
              [18.55, 0.13],
              [18.71, 0.2],
              [18.88, 0.1],
              [19.02, 0.063],
            ],
            6,
          ),
          limestone,
        );
    }
    const rails = radial(
      0,
      0,
      [
        [33.17, 3.33],
        [32.14, 3.32],
      ],
      8,
    );
    for (let i = 0; i < 8; i++) {
      beam(out, 'metal', rails[0][i], rails[0][(i + 1) % 8], 0.071, 0.066, iron);
      beam(out, 'metal', rails[0][i], rails[1][i], 0.075, 0.07, iron);
      if (tier >= 2)
        for (const t of [0.25, 0.5, 0.75])
          beam(
            out,
            'metal',
            mixing(rails[0][i], rails[0][(i + 1) % 8], t),
            mixing(rails[1][i], rails[1][(i + 1) % 8], t),
            0.055,
            0.055,
            iron,
          );
    }
  }
  rect(out, 'step', -2.14, 2.1, 6.0, 17.0, 6.53, 7.03, limestone);
  rect(out, 'trim', -1.11, 1.14, 6.03, 6.24, 7.0, 11.33, limestone);
  rect(out, 'metal', -0.81, 0.86, 6.243, 6.33, 7.02, 10.89, iron);
  for (const side of [-1, 1]) stair(out, side, tier);
  portalArcades(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
