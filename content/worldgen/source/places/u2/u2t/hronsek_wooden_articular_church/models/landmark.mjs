import {
  beam,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'wood_vertical', roughness: 0.93 },
  beam: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
};

const {
  frame: { east, south },
  footprintUV,
  gradeGrid,
} = site;
const P = ([u, y, v]) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const at = ([u, v], y) => [u, y, v];
const wall = rgb('624f40'),
  timber = rgb('84674b'),
  dark = rgb('292a29');
const roof = rgb('5e574f'),
  stone = rgb('a79e85'),
  metal = rgb('646050');
const tint = (c, f) => c.map((v) => v * f);
const subtract = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const ring = outwardRing(footprintUV);
const plinth = 0.38;
const eave = 5.76;
const tiers = [0.46, 1.43, 2.6, 3.76, 4.89, 5.73];

function local(out) {
  return {
    addTriangle: (slot, ref, p, n, uv, c) => out.addTriangle(slot, ref, p.map(P), P(n), uv, c),
    addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(P), P(n), uv, c),
    addConvexPolygon: (slot, ref, p, n, uv, c) =>
      out.addConvexPolygon(slot, ref, p.map(P), P(n), uv, c),
  };
}
function grade(u, v) {
  const { center, values } = gradeGrid;
  const a = u + center,
    b = v + center,
    i = Math.floor(a),
    j = Math.floor(b),
    p = a - i,
    q = b - j;
  return (
    (values[j][i] * (1 - p) + values[j][i + 1] * p) * (1 - q) +
    (values[j + 1][i] * (1 - p) + values[j + 1][i + 1] * p) * q
  );
}
function shingle(out, points, color, soffit = true) {
  const [a, b, c] = points;
  const along = normalize(subtract(b, a));
  const raw = normalize(cross(along, subtract(c, a)));
  const flip = raw[1] < 0,
    n = flip ? raw.map((x) => -x) : raw,
    p = flip ? [...points].reverse() : points;
  const across = normalize(cross(n, along));
  const uv = p.map((q) => [dot(subtract(q, a), along), Math.abs(dot(subtract(q, a), across))]);
  const order = p.length === 3 ? 'addTriangle' : 'addQuad';
  out[order]('roof', 'metric:uv', p, n, uv, color);
  if (!soffit) return;
  const under = p.map(([u, h, v]) => [u, h - 0.084, v]).reverse();
  if (under.length === 4) quad4(out, 'beam', ...under, tint(timber, 0.46));
  else tri(out, 'beam', ...under, tint(timber, 0.46));
}
function hip(out, bounds, ridge, high, level) {
  const [a, b, c, d] = bounds;
  const [l, r] = ridge.map((p) => at(p, high));
  const [A, B, C, D] = [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map((p) => at(p, eave));
  const xDirection = l[2] === r[2];
  const faces = xDirection
    ? [
        [A, B, r, l],
        [C, D, l, r],
        [D, A, l],
        [B, C, r],
      ]
    : [
        [B, C, r, l],
        [D, A, l, r],
        [A, B, l],
        [C, D, r],
      ];
  for (const [i, face] of faces.entries())
    shingle(out, face, tint(roof, [1, 0.94, 0.97, 1.035][i]));
  if (level === 0) return;
  for (const [u, v] of [
    [A, B],
    [B, C],
    [C, D],
    [D, A],
  ])
    beam(out, 'beam', u, v, 0.11, 0.14, tint(timber, 0.53));
  beam(out, 'roof', l, r, 0.118, 0.123, tint(roof, 0.9));
  for (const [x, y, z] of [l, r]) {
    beam(out, 'iron', [x, y - 0.015, z], [x, y + 0.52, z], 0.036, 0.036, metal);
    beam(out, 'iron', [x - 0.13, y + 0.35, z], [x + 0.13, y + 0.35, z], 0.034, 0.036, metal);
  }
}
function skirt(out, F, y, d, level, opening) {
  const edge = y - d * 0.44;
  const spans = opening
    ? [
        [0, opening.u - 0.7],
        [opening.u + 0.7, F.length],
      ]
    : [[0, F.length]];
  for (const [a, b] of spans) {
    shingle(out, [F.P(a, edge, d), F.P(b, edge, d), F.P(b, y), F.P(a, y)], tint(roof, 1.03));
    if (level > 0)
      fbox(
        out,
        'beam',
        F,
        a,
        b,
        edge - 0.061,
        edge + 0.008,
        d - 0.052,
        d + 0.012,
        tint(timber, 0.58),
      );
  }
}

function light(out, F, u, y, w, h, level) {
  fbox(out, 'beam', F, u - w / 2, u + w / 2, y, y + h, 0.019, 0.051, dark);
  if (level === 0) return;
  for (const x of [u - w / 2 - 0.044, u + w / 2])
    fbox(out, 'beam', F, x, x + 0.044, y, y + h, 0.033, 0.096, tint(timber, 0.78));
  fbox(
    out,
    'beam',
    F,
    u - w / 2 - 0.055,
    u + w / 2 + 0.055,
    y - 0.06,
    y,
    0.012,
    0.13,
    tint(timber, 0.82),
  );
  if (level < 2) return;
  for (const a of [u - w / 6, u + w / 6])
    fbox(out, 'beam', F, a - 0.013, a + 0.013, y, y + h, 0.051, 0.076, tint(timber, 0.71));
  fbox(
    out,
    'beam',
    F,
    u - w / 2,
    u + w / 2,
    y + h * 0.52,
    y + h * 0.52 + 0.027,
    0.052,
    0.079,
    tint(timber, 0.71),
  );
}
function entry(out, F, u, level) {
  const w = 0.99;
  light(out, F, u, plinth, w, 1.94, level);
  if (level === 0) return;
  for (const x of [u - w / 2 - 0.089, u + w / 2])
    fbox(out, 'beam', F, x, x + 0.089, plinth, 2.31, 0.04, 0.18, timber);
  fbox(out, 'beam', F, u - w / 2 - 0.089, u + w / 2 + 0.089, 2.28, 2.43, 0.04, 0.19, timber);
  for (let i = 0; i < 3; i++)
    fbox(
      out,
      'stone',
      F,
      u - 0.68,
      u + 0.68,
      0.1 * i - 0.15,
      0.127 * (i + 1),
      0,
      0.7 - 0.2 * i,
      stone,
    );
}
function frameSide(out, F, isEnd, level, openings) {
  if (level === 0) return;
  const cols = isEnd ? Math.round(F.length / 2.3) : Math.max(1, Math.round(F.length / 2.65));
  const overlaps = (a, b, y, h) =>
    openings.some(
      (p) =>
        b > p.u - p.w * 0.5 - 0.13 &&
        a < p.u + p.w * 0.5 + 0.13 &&
        h > p.y - 0.08 &&
        y < p.y + p.h + 0.08,
    );
  for (let i = 0; i <= cols; i++) {
    const u = 0.024 + ((F.length - 0.048) * i) / cols;
    if (!overlaps(u - 0.069, u + 0.069, plinth, eave - 0.1)) {
      fbox(
        out,
        'beam',
        F,
        u - 0.069,
        u + 0.069,
        plinth,
        eave - 0.1,
        0.009,
        0.13,
        tint(timber, 1.03),
      );
      continue;
    }
    for (let j = 1; j < tiers.length; j++) {
      const y = tiers[j - 1] - 0.05,
        h = tiers[j] - 0.025;
      if (!overlaps(u - 0.069, u + 0.069, y, h))
        fbox(out, 'beam', F, u - 0.069, u + 0.069, y, h, 0.009, 0.13, tint(timber, 1.03));
    }
  }
  const top = level === 1 ? 4 : tiers.length;
  for (let row = 1; row < top; row++) {
    const y = tiers[row - 1] + 0.1,
      h = tiers[row] - 0.14;
    for (let i = 0; i < cols; i++) {
      const a = ((i + 0.05) * F.length) / cols,
        b = ((i + 0.95) * F.length) / cols;
      if (overlaps(a, b, y, h)) continue;
      const c = (a + b) / 2,
        forward = (row + i) % 2 === 0;
      beam(
        out,
        'beam',
        F.P(forward ? a + 0.03 : b - 0.03, y, 0.054),
        F.P(c, h, 0.054),
        0.089,
        0.114,
        tint(timber, 0.895 + (row % 3) * 0.05),
      );
      if (level > 1)
        beam(
          out,
          'beam',
          F.P(forward ? b - 0.03 : a + 0.03, y + 0.01, 0.054),
          F.P(c + (forward ? 0.04 : -0.04), h, 0.054),
          0.076,
          0.1,
          tint(timber, 0.845 + (i % 3) * 0.045),
        );
      if (level === 3) {
        const pegY = y + 0.085;
        fbox(
          out,
          'beam',
          F,
          a - 0.006,
          a + 0.033,
          pegY,
          pegY + 0.031,
          0.125,
          0.135,
          tint(timber, 0.57),
        );
      }
    }
  }
}
function build(out, level) {
  const o = local(out);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    quad4(
      o,
      'stone',
      at(a, grade(...a) - 0.14),
      at(b, grade(...b) - 0.14),
      at(b, plinth),
      at(a, plinth),
      tint(stone, 0.98 + i * 0.002),
    );
    quad4(
      o,
      'wall',
      at(a, plinth),
      at(b, plinth),
      at(b, eave),
      at(a, eave),
      tint(wall, 0.97 + (i % 3) * 0.026),
    );
    const longEnd = Math.abs(a[1]) > 11 && Math.abs(b[1]) > 11;
    const end = longEnd || (Math.abs(a[0]) > 8.8 && Math.abs(b[0]) > 8.8);
    const door = longEnd ? { u: F.length / 2, y: plinth, w: 1.09, h: 2.04 } : null;
    const openings = end
      ? [0.29, 0.71].map((t) => ({ u: F.length * t, y: 3.91, w: 0.69, h: 0.63 }))
      : [];
    if (door) openings.push(door);
    else if (end) openings.push({ u: F.length / 2, y: 2.72, w: 0.6, h: 0.85 });
    for (const [j, y] of tiers.slice(1, -1).entries()) {
      const d = j === 3 ? (end ? 1.31 : 0.55) : 0.28 + 0.026 * (j % 2);
      skirt(o, F, y, d, level, door && y < 2.43 ? door : null);
    }
    frameSide(o, F, end, level, openings);
    for (const w of openings) {
      if (w === door) entry(o, F, w.u, level);
      else light(o, F, w.u, w.y, w.w, w.h, level);
    }
  }
  hip(
    o,
    [-5.85, 5.82, -12.24, 12.21],
    [
      [0.045, -9.1],
      [0.045, 9.07],
    ],
    9.42,
    level,
  );
  hip(
    o,
    [-9.67, 9.59, -3.93, 3.93],
    [
      [-7.4, 0],
      [7.42, 0],
    ],
    8.63,
    level,
  );
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
