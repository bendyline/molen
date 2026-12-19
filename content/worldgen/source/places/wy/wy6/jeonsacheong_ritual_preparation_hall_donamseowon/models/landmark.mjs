import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  upright: { slot: 'trim', graph: 'wood_vertical', roughness: 0.93 },
  lattice: { slot: 'door', graph: 'wood_vertical', roughness: 0.94 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  tip: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
};
const {
  axis,
  front,
  shape: { roof, terrace, gradePatch },
} = site;
const { unitU, unitV } = site;
const P = (u, y, v) => [
  u * unitU * axis[0] + v * unitV * front[0],
  y,
  u * unitU * axis[1] + v * unitV * front[1],
];
const palette = (names) => names.split(' ').map(rgb);
const tileTints = palette('48525d 555f6a 505a65 4d5961 5a6570');
const wood = palette('86725d 756250 7b6755 674e3f 92806b 705544');
const masonry = palette('aaa69c b8aea0 aaa095 b7b2a9 a9a69c a19a91');
const soil = palette('b9a484 b6a185 b5a285 b4a083');
const pale = rgb('dad2bd');
const plaster = rgb('d7c8b2');
const foundation = rgb('b8b2a6');
const underRoof = rgb('aca28b');
const shadow = rgb('523c34');
const panel = rgb('8b624b');
const box = (out, slot, a, b, y, yy, v, w, c, bottom = false) =>
  fbox(out, slot, { P }, a, b, y, yy, v, w, c, { bottom });
function face(out, slot, points, color, n) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const normal = P(...n);
  const x = b.map((v, i) => v - a[i]),
    y = c.map((v, i) => v - a[i]);
  const area = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const reverse = area.reduce((s, v, i) => s + v * normal[i], 0) < 0;
  if (d && slot === 'tile' && n[1] > 0.5) {
    const order = reverse ? [0, 3, 2, 1] : [0, 1, 2, 3];
    const vertices = [a, b, c, d];
    const norm = Math.hypot(...area);
    out.addQuad(
      'tile',
      'metric:uv',
      order.map((i) => vertices[i]),
      area.map((value) => (value * (reverse ? -1 : 1)) / norm),
      order.map((i) => [points[i][0], points[i][2]]),
      color,
    );
  } else if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
}

function grade(out, level) {
  const { us, vs, innerU, innerV, values } = gradePatch;
  const ux =
    level === 0
      ? [0, 2, innerU, 10, 14, 16]
      : level === 1
        ? [0, 1, 2, 4, 6, innerU, 9, 10, 12, 14, 15, 16]
        : us.map((_, i) => i);
  const vx =
    level === 0
      ? [0, 2, innerV, 9, 12, 15]
      : level === 1
        ? [0, 1, 2, 4, 6, innerV, 8, 10, 12, 13, 14, 15]
        : vs.map((_, i) => i);
  for (const [i, a] of ux.slice(0, -1).entries())
    for (const [j, b] of vx.slice(0, -1).entries()) {
      if (a < innerU && b >= innerV) continue;
      const c = ux[i + 1],
        d = vx[j + 1];
      const p = (i, j) => [us[i], values[j][i], vs[j]];
      const tint = soil[(i + 3 * j) % soil.length];
      face(out, 'yard', [p(a, b), p(c, b), p(c, d)], tint, [0, 1, 0]);
      face(out, 'yard', [p(a, b), p(c, d), p(a, d)], tint, [0, 1, 0]);
    }
}

const apronHeight = (v) => -0.084 - 0.037 * v;

function plinth(out, level) {
  const { u0, u1, u2, v0, v1, v2, deck } = terrace;
  const rings = [
    [u0, u1, v0, v1],
    [u1, u2, v0, v2],
  ];
  for (const [a, b, c, d] of rings) {
    const points = [
      [a, c],
      [b, c],
      [b, d],
      [a, d],
    ];
    const top = points.map(([u, v]) => [u, apronHeight(v), v]);
    face(out, 'stone', top, foundation, [0, 1, 0]);
    for (const [i, [u, v]] of points.entries()) {
      const [x, z] = points[(i + 1) % 4],
        normal = [z - v, 0, u - x];
      face(
        out,
        'stone',
        [[u, apronHeight(v) - 0.402, v], [x, apronHeight(z) - 0.402, z], top[(i + 1) % 4], top[i]],
        masonry[(i + 1) % masonry.length],
        normal,
      );
    }
    box(
      out,
      'timber',
      a + 0.015,
      b - 0.011,
      deck - 0.096,
      deck,
      c + 0.016,
      d - 0.019,
      rgb('837a6d'),
      true,
    );
    if (level > 0)
      for (let i = 0, n = [0, 15, 28, 43][level]; i < n; i++) {
        const x = a + 0.039 + ((b - a - 0.082) * i) / n;
        face(
          out,
          'timber',
          [
            [x, deck + 0.002, c + 0.022],
            [x + 0.007, deck + 0.002, c + 0.023],
            [x + 0.007, deck + 0.002, d - 0.024],
            [x, deck + 0.002, d - 0.024],
          ],
          shadow,
          [0, 1, 0],
        );
      }
  }
  for (const [u, v] of [
    [-8.62, v1],
    [-2.64, v1],
    [u1, 2.61],
    [u1, 4.34],
  ]) {
    const along = u !== u1;
    const P = (a, y, b) => (along ? [u + a, y, v + b] : [u - b, y, v + a]);
    const pad = apronHeight(v),
      rise = (deck - pad) / 3;
    for (const [step, [w, start, end]] of [
      [0.442, -0.062, 0.547],
      [0.354, -0.064, 0.251],
    ].entries()) {
      const A = P(-w, 0, start),
        B = P(w, 0, end);
      box(
        out,
        'stone',
        Math.min(A[0], B[0]),
        Math.max(A[0], B[0]),
        step === 0 ? pad - 0.15 : pad + rise,
        pad + (step + 1) * rise,
        Math.min(A[2], B[2]),
        Math.max(A[2], B[2]),
        masonry[(step + 1) % masonry.length],
      );
    }
  }
}

const wiggle = (n) => ((Math.imul(n + 3, 1849831) >>> 12) & 31) / 31 - 0.5;
function pier(out, u, v, index, level) {
  const y = apronHeight(v);
  const table =
    level === 0
      ? [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ]
      : [
          [-0.7, -1],
          [0.7, -1],
          [1, -0.7],
          [1, 0.7],
          [0.7, 1],
          [-0.7, 1],
          [-1, 0.7],
          [-1, -0.7],
        ];
  for (const [i, [a, b]] of table.entries()) {
    const [c, d] = table[(i + 1) % table.length],
      wide = 0.224 + 0.03 * wiggle(index * 5 + i),
      top = 0.157;
    face(
      out,
      'stone',
      [
        [u + a * wide, y + 0.01, v + b * wide],
        [u + c * wide, y + 0.014, v + d * wide],
        [u + c * top, y + 0.226, v + d * top],
        [u + a * top, y + 0.221, v + b * top],
      ],
      masonry[(i + index) % masonry.length],
      [a + c, 0, b + d],
    );
  }
  box(
    out,
    'upright',
    u - 0.136,
    u + 0.137,
    y + 0.192,
    3.012,
    v - 0.137,
    v + 0.136,
    wood[(index + 2) % wood.length],
    true,
  );
  if (level > 0)
    box(out, 'timber', u - 0.208, u + 0.209, 2.783, 2.994, v - 0.203, v + 0.207, wood[1], true);
}

function inwardWing(out, level, wing) {
  const { xs, back, front, wall, turned, fullRoom, open } = wing;
  const Q = turned ? (x, y, d) => [-d, y, x] : (x, y, d) => [x, y, d];
  const T = (x, y, d) => P(...Q(x, y, d));
  const B = (slot, a, b, y, h, v, w, color, bottom = false) =>
    fbox(out, slot, { P: T }, a, b, y, h, v, w, color, { bottom });
  const d = terrace.deck;
  const head = 2.651;
  const a0 = xs[0],
    aN = xs.at(-1);
  for (const [j, u] of xs.entries()) {
    const [x, , z] = Q(u, 0, front);
    pier(out, x, z, j, level);
  }
  for (const v of [back, front])
    B('timber', a0 - 0.122, aN + 0.139, 2.728, 3.06, v - 0.124, v + 0.124, wood[3], true);
  B('lime', a0 - 0.047, aN + 0.041, d, 3.02, back - 0.052, back + 0.063, plaster);
  if (level === 0) B('lime', a0, aN, head - 0.05, 2.741, wall - 0.068, wall + 0.062, plaster);
  if (level > 0) {
    for (const x of xs)
      B('upright', x - 0.081, x + 0.082, d, 2.81, back - 0.072, back + 0.075, wood[2]);
  }
  const faceSide = turned ? [-1, 0, 0] : [0, 0, 1];
  function window(a, b, y, h, woodBase) {
    B('lattice', a, b, y, h, wall - 0.042, wall + 0.038, shadow);
    if (level < 1) return;
    B('timber', a, b, y, y + 0.094, wall + 0.047, wall + 0.076, woodBase);
    B('timber', a, b, h - 0.068, h, wall + 0.045, wall + 0.071, woodBase);
    for (const x of [a, (a + b) / 2, b])
      B('upright', x - 0.037, x + 0.038, y, h, wall + 0.04, wall + 0.079, woodBase);
    for (let i = 0, n = [0, 13, 26, 38][level]; i < n; i++) {
      const x = a + 0.059 + ((b - a - 0.118) * (i + 0.42)) / n;
      const z = wall + 0.062;
      const r = 0.0072;
      face(
        out,
        'lattice',
        [
          [x - r, y + 0.097, z],
          [x + r, y + 0.097, z],
          [x + r, h - 0.067, z],
          [x - r, h - 0.067, z],
        ].map((p) => Q(...p)),
        wood[(i + 1) % wood.length],
        faceSide,
      );
    }
    if (!woodBase) return;
    for (const y0 of [y + (h - y) * 0.49, y + (h - y) * 0.534]) {
      face(
        out,
        'lattice',
        [
          [a, y0 - 0.01, wall + 0.067],
          [b, y0 - 0.01, wall + 0.067],
          [b, y0 + 0.011, wall + 0.067],
          [a, y0 + 0.011, wall + 0.067],
        ].map((p) => Q(...p)),
        wood[1],
        faceSide,
      );
    }
  }
  for (const [i, a] of xs.slice(0, -1).entries()) {
    const b = xs[i + 1];
    if (level > 0) {
      B(
        'timber',
        a - 0.049,
        b + 0.051,
        head - 0.087,
        head + 0.083,
        wall - 0.069,
        wall + 0.067,
        wood[2],
        true,
      );
      B('lime', a + 0.025, b - 0.025, head + 0.08, 2.741, wall - 0.069, wall + 0.064, plaster);
    }
    if (open.includes(i)) {
      if (fullRoom === i) {
        const x = a + 0.481;
        B('lime', a + 0.011, x, d, head, wall - 0.063, wall + 0.058, plaster);
        B('lime', b - 0.61, b - 0.03, d, head, wall - 0.062, wall + 0.062, plaster);
        B('timber', x - 0.047, x + 0.052, d, head, wall - 0.059, wall + 0.048, wood[2]);
        B('timber', x + 0.044, x + 0.083, d, d + 1.514, wall - 0.576, wall + 0.032, wood[0], true);
        B('timber', b - 0.654, b - 0.606, d, head, wall - 0.081, wall + 0.071, wood[2]);
        if (level > 1) window(a + 0.091, b - 0.079, head - 0.35, head - 0.021, wood[3]);
      }
      continue;
    }
    const left = a + 0.464,
      right = b - 0.448;
    B('lime', a + 0.088, left, d, head, wall - 0.061, wall + 0.059, plaster);
    B('lime', right, b - 0.087, d, head, wall - 0.061, wall + 0.059, plaster);
    if (turned && i === xs.length - 2) {
      B('lime', left, right, d, head - 0.395, wall - 0.052, wall + 0.057, plaster);
      window(left, right, head - 0.397, head - 0.041, wood[3]);
    } else {
      if (!turned && i === 0)
        B('lime', left, right, d, d + 0.744, wall - 0.061, wall + 0.059, plaster);
      window(left, right, !turned && i === 0 ? d + 0.744 : d + 0.037, head - 0.137, panel);
      B('lime', left, right, head - 0.138, head, wall - 0.061, wall + 0.059, plaster);
    }
    B('upright', a - 0.065, a + 0.066, d, head + 0.046, wall - 0.081, wall + 0.08, wood[2]);
  }
  if (level > 0)
    B('upright', aN - 0.066, aN + 0.066, d, head + 0.042, wall - 0.082, wall + 0.084, wood[2]);
  const x = turned ? aN : a0;
  B('lime', x - 0.068, x + 0.065, d, 2.89, back + 0.033, wall - 0.041, plaster);
  B('timber', x - 0.079, x + 0.078, d + 0.03, d + 0.124, back + 0.018, wall + 0.036, wood[2], true);
  B('timber', x - 0.08, x + 0.078, 1.429, 1.521, back + 0.014, wall + 0.025, wood[2], true);
}

function structure(out, level) {
  inwardWing(out, level, {
    xs: [-10.054, -7.157, -4.271, -1.375, 1.177],
    back: -5.302,
    front: 0.817,
    wall: -0.794,
    turned: false,
    fullRoom: -1,
    open: [2, 3],
  });
  inwardWing(out, level, {
    xs: [-5.34, -2.231, 0.817, 3.565, 6.094, 8.931],
    back: -6.851,
    front: -1.177,
    wall: -2.903,
    turned: true,
    fullRoom: 3,
    open: [0, 1, 3],
  });
  box(out, 'lime', 1.173, 6.82, terrace.deck, 3.025, -5.363, -5.242, plaster);
  if (level > 0) {
    const v = -5.302;
    box(out, 'timber', 1.12, 6.855, 2.74, 3.191, v - 0.126, v + 0.126, wood[3], true);
    for (const u of [1.177, 3.957, 6.814])
      box(out, 'upright', u - 0.088, u + 0.088, terrace.deck, 2.86, v - 0.077, v + 0.077, wood[2]);
  }
}

const mix = (a, b, t) => a + (b - a) * t;
function crown(out, level) {
  const { edges, eaves, ridge, knee, hipSouth, hipEast } = roof;
  const crest = [
    [hipSouth, hipSouth],
    [hipSouth, knee],
    [knee, hipEast],
    [hipEast, hipEast],
    [hipEast, knee],
    [knee, hipSouth],
  ];
  const tiers =
    level === 0
      ? [0, 0.5, 1]
      : level === 1
        ? [0, 0.28, 0.61, 0.83, 1]
        : [0, 0.16, 0.33, 0.52, 0.69, 0.84, 0.94, 1];
  const slopes = [0, 1, 2, 3, 4, 5];
  for (const i of slopes) {
    const j = (i + 1) % 6;
    const [a, b] = [edges[i], edges[j]],
      [c, d] = crest[i];
    const delta = b.map((x, k) => x - a[k]);
    const width = Math.hypot(...delta);
    const normal = [delta[1] / width, 0, -delta[0] / width];
    const tangent = [delta[0] / width, delta[1] / width];
    const flat = c === d;
    const slices = [2, 4, 7, 11][level];
    const S = (s, t, lift = 0) => {
      const u = mix(mix(a[0], b[0], s), mix(c[0], d[0], s), t);
      const v = mix(mix(a[1], b[1], s), mix(c[1], d[1], s), t);
      const dips = flat ? 0.063 : 0.059;
      const side = mix(eaves[i], eaves[j], s) - dips * 4 * s * (1 - s);
      return [u, mix(side, ridge, t * (0.47 + 0.53 * t)) + lift, v];
    };
    for (let n = 0; n < slices; n++) {
      const a = n / slices,
        b = (n + 1) / slices;
      for (const [k, t] of tiers.slice(0, -1).entries()) {
        const q = tiers[k + 1];
        if (flat && q === 1) {
          face(
            out,
            'tile',
            [S(a, t), S(b, t), S(0.5, q)],
            tileTints[(i + n) % tileTints.length],
            [0, 1, 0],
          );
          face(
            out,
            'lime',
            [S(a, t, -0.112), S(b, t, -0.112), S(0.5, q, -0.112)],
            underRoof,
            [0, -1, 0],
          );
        } else {
          face(
            out,
            'tile',
            [S(a, t), S(b, t), S(b, q), S(a, q)],
            tileTints[(i + n) % tileTints.length],
            [0, 1, 0],
          );
          face(
            out,
            'lime',
            [S(a, t, -0.112), S(b, t, -0.112), S(b, q, -0.112), S(a, q, -0.112)],
            underRoof,
            [0, -1, 0],
          );
        }
      }
      face(out, 'tile', [S(a, 0), S(b, 0), S(b, 0, -0.112), S(a, 0, -0.112)], tileTints[2], normal);
    }
    if (level === 0) continue;
    const count = Math.max(5, Math.round(width / [1, 1.01, 0.381, 0.245][level]));
    const last = flat ? tiers.length - 2 : tiers.length - 1;
    for (let n = 0; n < count; n++) {
      const u = (n + 0.5) / count,
        h = 0.36 / count;
      for (let k = 0; k < last; k++) {
        const t = tiers[k],
          q = tiers[k + 1];
        const gap = 0.019;
        for (const s of [-1, 1])
          face(
            out,
            'tile',
            [S(u, t, 0.057), S(u + s * h, t, gap), S(u + s * h, q, gap), S(u, q, 0.057)],
            tileTints[(n + i) % tileTints.length],
            [0, 1, 0],
          );
      }
      const base = S(u, 0, -0.035),
        radius = 0.059;
      const tip = (angle) => [
        base[0] + Math.cos(angle) * radius * tangent[0] + normal[0] * 0.012,
        base[1] + Math.sin(angle) * radius * 0.86,
        base[2] + Math.cos(angle) * radius * tangent[1] + normal[2] * 0.012,
      ];
      for (let l = 0; l < 5; l++)
        face(
          out,
          'tip',
          [base, tip((2 * Math.PI * l) / 5), tip((2 * Math.PI * (l + 1)) / 5)],
          l === 4 ? masonry[1] : pale,
          normal,
        );
      const rafters = level === 2 ? [0, 0.234, 0.493] : [0, 0.16, 0.332, 0.51];
      if (level > 1)
        for (const [k, t] of rafters.slice(0, -1).entries()) {
          const q = rafters[k + 1];
          beam(
            out,
            'timber',
            P(...S(u, t, -0.153)),
            P(...S(u, q, -0.153)),
            0.081,
            0.092,
            wood[n % wood.length],
          );
        }
    }
  }
  for (const [a, b] of [
    [hipSouth, knee],
    [knee, hipEast],
  ]) {
    const h = ridge + 0.062;
    beam(out, 'tile', P(a[0], h, a[1]), P(b[0], h, b[1]), 0.193, 0.223, tileTints[0]);
  }
  for (const [i, p] of edges.entries()) {
    if (i === 5) continue;
    if (level === 0) continue;
    const inner = i < 2 ? hipSouth : i === 2 ? knee : hipEast;
    const at = (t) => [
      mix(p[0], inner[0], t),
      mix(eaves[i], ridge, t * (0.47 + 0.53 * t)) + 0.025,
      mix(p[1], inner[1], t),
    ];
    for (const [j, t] of [0, 0.35, 0.7].entries()) {
      const n = [0.35, 0.7, 1][j];
      beam(out, 'tile', P(...at(t)), P(...at(n)), 0.123, 0.121, tileTints[2]);
    }
  }
}

function build(out, level) {
  grade(out, level);
  plinth(out, level);
  structure(out, level);
  crown(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['yard'], grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['yard'], grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['yard'], grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['yard'], grade: -2 });
export const buildMaster = buildCloseup;
