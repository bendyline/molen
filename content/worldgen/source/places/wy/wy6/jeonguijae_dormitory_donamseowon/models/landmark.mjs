import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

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
  shape: { roof, slab, frame, gradePatch },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const palette = (names) => names.split(' ').map(rgb);
const tileTints = palette('485258 525b62 4e5861 545f65 5e686c');
const wood = palette('7d6854 6f5949 725949 634f41 786251 614f43');
const masonry = palette('ac9c81 b9a98a a89a83 b6a889 a29a88 a79777');
const soil = palette('b9a484 b6a185 b5a285 b4a083');
const pale = rgb('dad2bd');
const plaster = rgb('e4ded2');
const foundation = rgb('b8b2a6');
const underRoof = rgb('aca28b');
const shadow = rgb('463d34');
const plaque = rgb('3d3732');
const panel = rgb('685545');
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
    // Keep one roof-local metre frame for the field, raised rolls and ridge caps.
    // Per-face frames rotate the shared tile pattern at each roll and facet.
    const sign = reverse ? -1 : 1;
    const length = Math.hypot(...area);
    const uv = points.map(([u, , v]) => [u, Math.abs(v)]);
    out.addQuad(
      slot,
      'metric:uv',
      reverse ? [a, d, c, b] : [a, b, c, d],
      area.map((value) => (value * sign) / length),
      reverse ? [uv[0], uv[3], uv[2], uv[1]] : uv,
      color,
    );
  } else if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
}

function grade(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const a =
    level === 0
      ? [0, 3, 7, 11, 14]
      : level === 1
        ? [0, 2, 3, 5, 7, 9, 11, 12, 14]
        : us.map((_, i) => i);
  const b =
    level === 0 ? [0, 3, 9, 12] : level === 1 ? [0, 2, 3, 5, 6, 8, 9, 10, 12] : vs.map((_, i) => i);
  const p = (i, j) => [us[a[i]], gradeSamples[b[j]][a[i]], vs[b[j]]];
  for (let j = 1; j < b.length; j++)
    for (let i = 1; i < a.length; i++) {
      const points = [p(i - 1, j - 1), p(i, j - 1), p(i, j), p(i - 1, j)];
      face(
        out,
        'yard',
        [points[0], points[1], points[2]],
        soil[(i + 3 * j) % soil.length],
        [0, 1, 0],
      );
      face(
        out,
        'yard',
        [points[0], points[2], points[3]],
        soil[(i + 3 * j) % soil.length],
        [0, 1, 0],
      );
    }
}
function canopy(out, level) {
  const { half, depth, eaves, ridge, endRise } = roof;
  const rows =
    level === 0
      ? [0, 0.43, 1]
      : level === 1
        ? [0, 0.24, 0.52, 0.79, 1]
        : [0, 0.137, 0.306, 0.476, 0.651, 0.831, 1];
  const columns =
    level === 0 ? [-1, -0.56, 0, 0.56, 1] : [-1, -0.816, -0.546, -0.271, 0, 0.271, 0.546, 0.816, 1];
  const profile = (u, t) =>
    eaves +
    (ridge - eaves) * t * (0.49 + 0.51 * t) +
    endRise * Math.pow(Math.abs(u), 4) * (1 - 0.48 * t);
  const point = (u, t, s, dy = 0) => [half * u, profile(u, t) + dy, s * depth * (1 - t)];
  for (const s of [-1, 1]) {
    for (const [i, u] of columns.slice(0, -1).entries()) {
      const w = columns[i + 1],
        p = (u, t, h) => point(u, t, s, h);
      for (const [j, t] of rows.slice(0, -1).entries()) {
        const q = rows[j + 1];
        face(
          out,
          'tile',
          [p(u, t), p(w, t), p(w, q), p(u, q)],
          tileTints[(i + j) % tileTints.length],
          [0, 1, 0],
        );
        face(
          out,
          'timber',
          [p(u, t, -0.104), p(w, t, -0.104), p(w, q, -0.104), p(u, q, -0.104)],
          underRoof,
          [0, -1, 0],
        );
      }
      face(out, 'tile', [p(u, 0), p(w, 0), p(w, 0, -0.121), p(u, 0, -0.121)], tileTints[1], [
        0,
        0,
        s,
      ]);
      face(
        out,
        'timber',
        [p(u, 0, -0.123), p(w, 0, -0.123), p(w, 0, -0.196), p(u, 0, -0.196)],
        wood[3],
        [0, 0, s],
      );
    }
    const count = [0, 21, 34, 44][level];
    for (let i = 0; i < count; i++) {
      const u = -0.967 + (1.934 * (i + 0.5)) / count,
        w = 0.421 / count;
      const p = (u, t, h) => point(u, t, s, h);
      for (const [j, t] of rows.slice(0, -1).entries()) {
        const q = rows[j + 1],
          h = 0.049 + 0.008 * (i % 3);
        face(
          out,
          'tile',
          [p(u - w, t, 0.008), p(u, t, h), p(u, q, h), p(u - w, q, 0.008)],
          tileTints[(i + j) % tileTints.length],
          [0, 1, 0],
        );
        face(
          out,
          'tile',
          [p(u, t, h), p(u + w, t, 0.008), p(u + w, q, 0.008), p(u, q, h)],
          tileTints[(i + j + 1) % tileTints.length],
          [0, 1, 0],
        );
      }
      const c = p(u, 0, -0.031),
        r = 0.061,
        n = level === 1 ? 5 : 8;
      const edge = (t) => [c[0] + r * Math.cos(t), c[1] + 0.78 * r * Math.sin(t), c[2] + s * 0.012];
      for (let j = 0; j < n; j++)
        face(
          out,
          'tip',
          [c, edge((j * Math.PI * 2) / n), edge(((j + 1) * Math.PI * 2) / n)],
          j % 3 === 0 ? masonry[2] : pale,
          [0, 0, s],
        );
      if (level > 1) {
        const stops = [0, 0.171, 0.36, 0.576];
        for (const [j, t] of stops.slice(0, -1).entries()) {
          const q = stops[j + 1],
            w = 0.047 / half;
          const a = p(u, t, -0.151),
            b = p(u, q, -0.151);
          beam(out, 'timber', P(...a), P(...b), 0.075, 0.061, wood[(i + j) % wood.length]);
          face(
            out,
            'timber',
            [p(u - w, t, -0.179), p(u + w, t, -0.179), p(u + w, q, -0.179), p(u - w, q, -0.179)],
            wood[i % wood.length],
            [0, -1, 0],
          );
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    for (const d of [-1, 1])
      for (const [i, t] of rows.slice(0, -1).entries()) {
        const q = rows[i + 1];
        face(
          out,
          'tile',
          [
            point(s, t, d, 0.017),
            point(s, q, d, 0.017),
            point(s, q, d, -0.136),
            point(s, t, d, -0.136),
          ],
          tileTints[(i + 1) % tileTints.length],
          [s, 0, 0],
        );
      }
    const u = s === 1 ? frame.x.at(-1) : frame.x[0];
    const v = frame.front,
      w = frame.back + 0.051;
    const wallY = (v) => profile(u / half, 1 - Math.abs(v) / depth) - 0.064;
    const lanes = [w, -1.244, -0.604, 0, 0.592, 1.241, v];
    for (const [i, a] of lanes.slice(0, -1).entries()) {
      const b = lanes[i + 1];
      face(
        out,
        'lime',
        [
          [u, frame.upper + 0.026, a],
          [u, frame.upper + 0.026, b],
          [u, wallY(b), b],
          [u, wallY(a), a],
        ],
        i % 3 === 0 ? plaster : underRoof,
        [s, 0, 0],
      );
      if (level > 0) {
        beam(
          out,
          'timber',
          P(u + s * 0.027, wallY(a) - 0.031, a),
          P(u + s * 0.027, wallY(b) - 0.031, b),
          0.117,
          0.136,
          wood[1],
        );
      }
    }
    if (level > 1)
      for (const v of [-0.79, 0.033, 0.79])
        box(
          out,
          'upright',
          u - 0.056,
          u + 0.056,
          frame.upper + 0.067,
          wallY(v) - 0.078,
          v - 0.067,
          v + 0.067,
          wood[2],
        );
  }
  for (const [i, u] of columns.slice(0, -1).entries()) {
    const w = columns[i + 1],
      cap = (u, z, y) => [half * u, profile(u, 1) + y, z];
    face(
      out,
      'tile',
      [cap(u, -0.083, 0.133), cap(w, -0.083, 0.133), cap(w, 0.083, 0.133), cap(u, 0.083, 0.133)],
      tileTints[1],
      [0, 1, 0],
    );
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [
          cap(u, s * 0.079, -0.021),
          cap(w, s * 0.079, -0.021),
          cap(w, s * 0.083, 0.133),
          cap(u, s * 0.083, 0.133),
        ],
        tileTints[0],
        [0, 0, s],
      );
  }
  for (const d of [-1, 1]) {
    const v = d === 1 ? frame.front : frame.back + 0.051,
      t = 1 - Math.abs(v) / depth;
    for (const [i, u] of frame.x.slice(0, -1).entries()) {
      const w = frame.x[i + 1],
        low = frame.upper + 0.031;
      face(
        out,
        'timber',
        [
          [u, low, v],
          [w, low, v],
          [w, profile(w / half, t) - 0.061, v],
          [u, profile(u / half, t) - 0.061, v],
        ],
        wood[1],
        [0, 0, d],
      );
    }
  }
}
function apron(out, level) {
  const { half, back, front, bottom, top } = slab;
  box(out, 'stone', -half, half, bottom, top, back, front, masonry[0]);
  const count = [0, 10, 15, 20][level];
  for (const s of [-1, 1])
    for (let i = 0; i < count; i++) {
      const a = -half + (2 * half * (i + 0.054)) / count,
        b = -half + (2 * half * (i + 0.948)) / count;
      const v = s === 1 ? front : back;
      const y = -0.058 + 0.018 * ((i * 3) % 5);
      face(
        out,
        'stone',
        [
          [a, y, v + s * 0.013],
          [b - 0.016, y + 0.017, v + s * 0.015],
          [b, top - 0.026, v + s * 0.021],
          [a + 0.019, top - 0.013, v + s * 0.019],
        ],
        masonry[(i * 3 + (s > 0 ? 3 : 0)) % masonry.length],
        [0, 0, s],
      );
    }
  box(
    out,
    'stone',
    -0.494,
    0.448,
    slab.top - 0.253,
    slab.top - 0.091,
    2.57,
    2.917,
    masonry[2],
    true,
  );
}

function column(out, u, v, level) {
  const s = frame.post;
  const y = slab.top;
  const points = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [i, [a, b]] of points.entries()) {
    const [c, d] = points[(i + 1) % points.length],
      low = s * 1.53,
      high = s * 1.05;
    face(
      out,
      'stone',
      [
        [u + a * low, y, v + b * low],
        [u + c * low, y, v + d * low],
        [u + c * high, y + 0.147, v + d * high],
        [u + a * high, y + 0.147, v + b * high],
      ],
      masonry[(i + 1) % masonry.length],
      [a + c, 0, b + d],
    );
  }
  box(
    out,
    'upright',
    u - s,
    u + s,
    y + 0.146,
    frame.upper + 0.015,
    v - s,
    v + s,
    wood[u > 0 ? 2 : 1],
  );
  if (level > 0) {
    box(
      out,
      'timber',
      u - s - 0.077,
      u + s + 0.077,
      frame.beam + 0.015,
      frame.beam + 0.178,
      v - s - 0.055,
      v + s + 0.054,
      wood[3],
      true,
    );
    box(
      out,
      'timber',
      u - s - 0.121,
      u + s + 0.121,
      frame.beam + 0.178,
      frame.beam + 0.267,
      v - s - 0.093,
      v + s + 0.093,
      wood[1],
      true,
    );
  }
}

function latticeDoor(out, a, b, floor, top, v, s, level) {
  const w = b - a,
    h = top - floor;
  const z = v + s * 0.018;
  box(out, 'lattice', a, b, floor, top, v - 0.043, v + 0.042, shadow);
  if (!level) return;
  for (const u of [a, (a + b) / 2, b])
    box(out, 'upright', u - 0.036, u + 0.038, floor, top, v - 0.049, v + 0.052, wood[2]);
  for (const y of [floor + 0.034, top - 0.035])
    box(out, 'timber', a, b, y - 0.019, y + 0.021, v - 0.053, v + 0.055, wood[1]);
  for (const f of [0, 0.5]) {
    const p = a + f * w + 0.048,
      q = a + (f + 0.5) * w - 0.042;
    box(out, 'lattice', p, q, floor + 0.058, floor + h * 0.152, v - 0.043, v + 0.051, panel);
    const n = [0, 6, 10, 12][level];
    for (let i = 0; i < n; i++) {
      const u = p + 0.023 + ((q - p - 0.046) * (i + 0.43)) / n,
        r = level === 1 ? 0.008 : 0.0045;
      const depth = z + s * 0.042;
      face(
        out,
        'lattice',
        [
          [u - r, floor + h * 0.164, depth],
          [u + r, floor + h * 0.164, depth],
          [u + r, top - 0.084, depth],
          [u - r, top - 0.084, depth],
        ],
        wood[(i + 1) % wood.length],
        [0, 0, s],
      );
    }
    const rails =
      level === 1
        ? [0.213, 0.318, 0.75, 0.815]
        : [0.211, 0.237, 0.285, 0.307, 0.655, 0.697, 0.758, 0.781, 0.814, 0.856, 0.891];
    for (const k of rails) {
      const y = floor + h * k,
        d = z + s * 0.049;
      face(
        out,
        'lattice',
        [
          [p, y - 0.004, d],
          [q, y - 0.004, d],
          [q, y + 0.004, d],
          [p, y + 0.004, d],
        ],
        wood[2],
        [0, 0, s],
      );
    }
  }
}

function rooms(out, level) {
  const { x, front: v, back, deck, beam: beamY, upper } = frame;
  const wallFront = v - 0.451;
  const wallBack = back + 0.051;
  const top = beamY - 0.29;
  box(
    out,
    'timber',
    x[0] - 0.088,
    x.at(-1) + 0.084,
    deck - 0.142,
    deck,
    wallBack - 0.115,
    v + 0.163,
    wood[3],
    true,
  );
  box(
    out,
    'lime',
    x[0] + 0.037,
    x.at(-1) - 0.031,
    slab.top,
    deck - 0.141,
    wallBack - 0.055,
    wallBack + 0.147,
    foundation,
  );
  for (const u of x) {
    column(out, u, v, level);
    column(out, u, wallBack, level);
  }
  for (const s of [-1, 1]) {
    const u = s === 1 ? x.at(-1) : x[0],
      postDepth = v - 0.445;
    box(out, 'lime', u - 0.062, u + 0.061, deck, beamY, wallBack + 0.045, postDepth, plaster);
    if (level > 0) {
      for (const y of [deck + 0.031, 1.661, beamY - 0.073])
        box(
          out,
          'timber',
          u - 0.084,
          u + 0.082,
          y - 0.035,
          y + 0.036,
          wallBack,
          postDepth + 0.052,
          wood[2],
        );
      for (const w of [wallBack + 0.014, -0.282, postDepth])
        box(out, 'timber', u - 0.086, u + 0.085, deck, beamY, w - 0.043, w + 0.044, wood[1]);
      box(
        out,
        'stone',
        u - 0.156,
        u + 0.159,
        slab.top,
        deck - 0.139,
        wallBack,
        postDepth,
        masonry[4],
      );
    }
    box(
      out,
      'timber',
      u - 0.107,
      u + 0.107,
      beamY,
      upper + 0.074,
      wallBack - 0.129,
      v + 0.159,
      wood[0],
      true,
    );
  }
  for (const [i, l] of x.slice(0, -1).entries()) {
    const r = x[i + 1];
    const a = l + 0.134,
      b = r - 0.126;
    const y = deck + 0.081;
    for (const d of [-1, 1]) {
      const side = d === 1 ? wallFront : wallBack;
      const tile = d === 1 ? [slab.top, deck] : [deck - 0.011, deck + 0.104];
      const start = a + 0.582,
        end = b - 0.584;
      box(out, 'lime', a, b, top, beamY, side - 0.076, side + 0.078, plaster);
      box(out, 'lime', a, start, deck, top, side - 0.077, side + 0.072, plaster);
      box(out, 'lime', end, b, deck, top, side - 0.073, side + 0.073, plaster);
      if (level > 0) {
        if (d === -1)
          box(out, 'timber', a, b, tile[0], tile[1], side - 0.082, side + 0.073, wood[2]);
        box(out, 'timber', a, start, 1.586, 1.678, side - 0.087, side + 0.089, wood[2]);
        box(out, 'timber', end, b, 1.586, 1.678, side - 0.087, side + 0.089, wood[2]);
        box(out, 'timber', a, b, deck - 0.011, deck + 0.068, side - 0.091, side + 0.092, wood[0]);
      }
      latticeDoor(out, start, end, level === 0 ? deck : y, top - 0.049, side, d, level);
      box(out, 'timber', a, b, top - 0.056, top + 0.007, side - 0.092, side + 0.093, wood[1]);
    }
  }
  for (const z of [v, wallBack])
    box(
      out,
      'timber',
      x[0] - 0.183,
      x.at(-1) + 0.182,
      beamY - 0.002,
      upper + 0.09,
      z - 0.128,
      z + 0.128,
      wood[1],
      true,
    );
  if (level > 0) {
    const v0 = v + 0.104,
      y = beamY - 0.124;
    box(out, 'timber', -0.619, 0.617, y, y + 0.228, v0 - 0.027, v0 + 0.035, plaque, true);
    const forms = [
      [
        [0.49, 0.98, 0.49, 0.87],
        [0.09, 0.85, 0.9, 0.85],
        [0.22, 0.82, 0.42, 0.65],
        [0.78, 0.82, 0.59, 0.65],
        [0.19, 0.6, 0.08, 0.44],
        [0.31, 0.6, 0.31, 0.43],
        [0.71, 0.6, 0.72, 0.46],
        [0.82, 0.61, 0.93, 0.43],
        [0.18, 0.4, 0.18, 0.13],
        [0.82, 0.4, 0.82, 0.13],
        [0.34, 0.42, 0.34, 0.13],
        [0.66, 0.42, 0.66, 0.13],
        [0.34, 0.33, 0.66, 0.33],
        [0.34, 0.24, 0.66, 0.24],
        [0.34, 0.14, 0.66, 0.14],
      ],
      [
        [0.47, 0.93, 0.47, 0.87],
        [0.2, 0.79, 0.76, 0.79],
        [0.29, 0.75, 0.72, 0.75],
        [0.47, 0.79, 0.47, 0.64],
        [0.13, 0.62, 0.87, 0.62],
        [0.36, 0.61, 0.36, 0.52],
        [0.18, 0.45, 0.77, 0.45],
        [0.34, 0.54, 0.37, 0.19],
        [0.69, 0.54, 0.78, 0.19],
        [0.08, 0.31, 0.93, 0.34],
        [0.71, 0.26, 0.69, 0.35],
        [0.38, 0.31, 0.26, 0.12],
        [0.76, 0.32, 0.91, 0.13],
      ],
      [
        [0.18, 0.91, 0.18, 0.16],
        [0.04, 0.61, 0.39, 0.61],
        [0.06, 0.85, 0.14, 0.72],
        [0.29, 0.85, 0.22, 0.73],
        [0.18, 0.62, 0.04, 0.31],
        [0.18, 0.58, 0.38, 0.39],
        [0.48, 0.86, 0.93, 0.86],
        [0.7, 0.97, 0.7, 0.58],
        [0.52, 0.73, 0.89, 0.73],
        [0.45, 0.59, 0.95, 0.59],
        [0.52, 0.46, 0.9, 0.46],
        [0.52, 0.46, 0.52, 0.16],
        [0.9, 0.46, 0.9, 0.14],
        [0.53, 0.34, 0.9, 0.34],
        [0.53, 0.23, 0.89, 0.23],
      ],
    ];
    for (const [i, strokes] of forms.entries())
      for (const [a, b, c, d] of strokes) {
        const width = 0.269,
          height = 0.171,
          z = v0 + 0.039;
        const p = (s, t) => [-0.473 + i * 0.329 + width * s, y + 0.021 + height * t, z];
        const length = Math.hypot((c - a) * width, (d - b) * height);
        const s = (((-(d - b) * height) / length) * 0.006) / width,
          t = ((((c - a) * width) / length) * 0.006) / height;
        face(
          out,
          'upright',
          [p(a - s, b - t), p(c - s, d - t), p(c + s, d + t), p(a + s, b + t)],
          pale,
          [0, 0, 1],
        );
      }
  }
}

function build(out, level) {
  grade(out, level);
  apron(out, level);
  rooms(out, level);
  canopy(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
