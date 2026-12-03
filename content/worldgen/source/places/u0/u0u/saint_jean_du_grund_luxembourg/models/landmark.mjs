import {
  beam,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  block,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.96),
  trim: surface('trim', 'stone_limestone_raw', 0.92),
  roof: surface('roof', 'slate', 0.96),
  metal: surface('roof', 'metal_standing_seam', 0.88, 0.06),
  wood: surface('door', 'wood_plain', 0.95),
};
const t = palette({
  buff: 'd9c18e',
  warm: 'cfb68b',
  light: 'e0ceaa',
  sand: 'c9ba95',
  base: 'a99b83',
  ash: 'afb5b2',
  slate: '4c5257',
  graySlate: '5d696e',
  chapel: '596a73',
  tileSeam: '657073',
  shade: '7d7666',
  window: '353b38',
  green: '47524d',
  oak: '625046',
  gray: '888b84',
  iron: '555854',
  gold: '9c8964',
});
const {
  plan,
  grade,
  base,
  axes: { along, right },
} = fit;
const rotate = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, ps, n, uv, c) =>
        out[k](
          slot,
          ref,
          ps.map(([x, y, z]) => [x * along[0] + z * right[0], y, x * along[1] + z * right[1]]),
          [n[0] * along[0] + n[2] * right[0], n[1], n[0] * along[1] + n[2] * right[1]],
          uv,
          c,
        ),
    ]),
  );
const up = [0, 1, 0];
function fill(out, slot, w, trace, offset, color) {
  const tris = earcut(trace.flat());
  for (let i = 0; i < tris.length; i += 3)
    face(
      out,
      slot,
      tris.slice(i, i + 3).map((j) => w.p(...trace[j], offset)),
      w.normal,
      color,
    );
}
function outline(u, width, low, mid, top, n) {
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [u + width * 0.5 * Math.cos(a), mid + (top - mid) * Math.sin(a)];
  });
  return [[u - width * 0.5, low], ...points, [u + width * 0.5, low]];
}
function lancet(
  out,
  w,
  u,
  width,
  low,
  mid,
  top,
  lod,
  { frame = t.light, tint = t.window, glazing = true } = {},
) {
  const n = [5, 7, 9, 13][lod];
  const arch = outline(u, width, low, mid, top, n);
  fill(out, 'wood', w, arch, 0.031, tint);
  if (lod === 0) return;
  const surround = outline(u, width + 0.262, low - 0.13, mid + 0.023, top + 0.18, n);
  for (let i = 1; i < arch.length; i++) {
    const a = arch[i - 1],
      b = arch[i],
      c = surround[i],
      d = surround[i - 1];
    face(
      out,
      'trim',
      [w.p(...a, 0.052), w.p(...b, 0.052), w.p(...c, 0.052), w.p(...d, 0.052)],
      w.normal,
      frame,
    );
  }
  panel(out, 'trim', w, u - width * 0.58, u + width * 0.58, low - 0.21, low - 0.08, 0.087, t.sand);
  if (!glazing || lod === 1) return;
  panel(out, 'trim', w, u - 0.034, u + 0.034, low + 0.07, top - 0.085, 0.075, t.gray);
  for (const y of [low + (top - low) * 0.37, low + (top - low) * 0.71])
    panel(out, 'wood', w, u - width * 0.46, u + width * 0.46, y, y + 0.05, 0.077, t.green);
  if (lod === 3)
    for (const dx of [-0.29, 0.29])
      panel(out, 'wood', w, u + dx - 0.021, u + dx + 0.021, low + 0.11, top - 0.32, 0.077, t.green);
}
function perimeter(out, lod) {
  const s = areaSign(plan);
  for (const [i, a] of plan.entries()) {
    const j = (i + 1) % plan.length,
      b = plan[j],
      w = edge(a, b, s),
      length = w.length;
    const top = i >= 33 && i <= 37 ? 7.25 : i >= 4 && i <= 11 ? 5.93 : 7.04;
    face(
      out,
      'wall',
      [at(a, base), at(b, base), at(b, top), at(a, top)],
      w.normal,
      i === 38 ? t.light : t.buff,
    );
    if (lod > 0 || length > 2.4)
      face(
        out,
        'trim',
        [
          w.p(0, base, 0.019),
          w.p(length, base, 0.019),
          w.p(length, grade[j] + 0.61, 0.019),
          w.p(0, grade[i] + 0.61, 0.019),
        ],
        w.normal,
        t.base,
      );
  }
}
const west = -17.94,
  east = 23.12,
  north = -4.79,
  south = 8.14,
  eave = 14.34,
  ridge = 23.38,
  center = (north + south) * 0.5;
function body(out, lod) {
  const wN = edge([west, north], [east, north], 1),
    wS = edge([east, south], [west, south], 1);
  for (const [w, c] of [
    [wN, t.buff],
    [wS, t.light],
  ]) {
    panel(out, 'wall', w, 0, w.length, 6.66, eave, 0, c);
    panel(out, 'trim', w, 0, w.length, eave - 0.18, eave, 0.064, t.light);
    if (lod > 0) panel(out, 'trim', w, 0, w.length, eave - 0.27, eave - 0.2, 0.109, t.ash);
  }
  for (const [p, isFront] of [
    [west, true],
    [east, false],
  ]) {
    const w = isFront ? edge([p, south], [p, north], 1) : edge([p, north], [p, south], 1);
    panel(out, 'wall', w, 0, w.length, 6.67, eave, 0, isFront ? t.light : t.warm);
    face(
      out,
      'wall',
      [
        [p, eave, north],
        [p, eave, south],
        [p, ridge, center],
      ],
      w.normal,
      isFront ? t.light : t.warm,
    );
    const u = (south - north) * 0.5;
    if (isFront) {
      lancet(out, w, u, 1.74, 7.32, 10.53, 11.88, lod, { frame: t.sand });
      const n = lod > 1 ? 18 : 10;
      const round = Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * Math.PI) / n;
        return [u + 0.61 * Math.cos(a), 17.15 + 0.61 * Math.sin(a)];
      });
      fill(out, 'wood', w, round, 0.034, t.window);
      if (lod > 0)
        for (const [i, a] of round.entries())
          beam(
            out,
            'trim',
            w.p(...a, 0.05),
            w.p(...round[(i + 1) % n], 0.05),
            0.108,
            0.105,
            t.sand,
          );
      const door = outline(u, 2.54, 0.63, 3.28, 4.81, lod > 1 ? 11 : 7);
      panel(out, 'wall', w, 0, w.length, base, 7.083, 0.012, t.light);
      fill(out, 'wood', w, door, 0.083, t.oak);
      if (lod > 0) {
        panel(out, 'trim', w, 0.07, w.length - 0.07, eave - 0.14, eave + 0.085, 0.075, t.ash);
        for (const [i, a] of door.slice(0, -1).entries())
          beam(out, 'trim', w.p(...a, 0.105), w.p(...door[i + 1], 0.105), 0.16, 0.148, t.sand);
      }
    }
  }
  panel(out, 'wall', wN, 0, 4.9, base, 7.083, 0.016, t.buff);
  const bays = [-14.62, -8.06, -1.37, 7.21, 13.94, 19.58];
  for (const u of bays) {
    lancet(out, wN, u - west, 1.84, 5.53, 10.23, 11.4, lod, { frame: t.sand });
    if (lod > 0) lancet(out, wS, east - u, 1.51, 7.27, 10.47, 11.26, lod, { frame: t.sand });
  }
  const x0 = west - 0.04,
    x1 = east + 0.08;
  for (const [i, v] of [north - 0.12, south + 0.115].entries()) {
    const lower = eave - 0.006,
      c = i === 0 ? t.slate : t.graySlate;
    face(
      out,
      'roof',
      [
        [x0, lower, v],
        [x1, lower, v],
        [x1, ridge, center],
        [x0, ridge, center],
      ],
      up,
      c,
    );
    if (lod > 0) {
      beam(out, 'metal', [x0, lower - 0.022, v], [x1, lower - 0.022, v], 0.101, 0.137, t.ash);
      if (lod > 1)
        beam(out, 'trim', [x0, lower - 0.28, v], [x1, lower - 0.28, v], 0.133, 0.179, t.light);
    }
    if (lod > 1) {
      const positions = [-11.15, -4.51, 2.1, 8.64, 15.68, 21.25];
      for (const u of positions) {
        const f = 0.22,
          y = mix(eave, ridge, f),
          z = mix(v, center, f);
        const f2 = 0.35,
          z2 = mix(v, center, f2),
          y2 = mix(eave, ridge, f2);
        const a1 = [u - 0.3, y + 0.054, z - 0.015],
          a2 = [u + 0.3, y + 0.054, z - 0.015],
          c1 = [u, y + 0.91, z + 0.055],
          b = [u, y2 + 0.19, z2];
        face(out, 'wood', [a1, a2, c1], [0, 0, Math.sign(v - center)], t.window);
        face(out, 'roof', [a1, b, c1], up, t.graySlate);
        face(out, 'roof', [a2, c1, b], up, t.slate);
      }
    }
  }
  beam(
    out,
    'roof',
    [x0, ridge + 0.025, center],
    [x1, ridge + 0.025, center],
    0.114,
    0.101,
    t.graySlate,
  );
}
function buttresses(out, lod) {
  for (const [a, b] of [
    [3.44, 4.72],
    [10.14, 11.41],
    [17.14, 18.36],
    [20.73, 22.01],
    [-17.94, -16.79],
    [-10.05, -8.12],
    [-5.37, -4.08],
  ]) {
    const width = b - a,
      z = north - 1.2;
    const low = 11.95,
      top = 12.82;
    block(out, 'wall', a, base, z, width, low - base, 1.26, t.warm);
    for (const x of [a, b])
      face(
        out,
        'trim',
        [
          [x, low, z],
          [x, low + 0.02, north + 0.045],
          [x, top, north + 0.045],
        ],
        [x === a ? -1 : 1, 0, 0],
        t.sand,
      );
    face(
      out,
      'trim',
      [
        [a, low, z],
        [b, low, z],
        [b, top, north + 0.045],
        [a, top, north + 0.045],
      ],
      up,
      t.ash,
    );
    if (lod > 0) block(out, 'trim', a - 0.025, 4.81, z - 0.028, width + 0.05, 0.108, 1.23, t.sand);
  }
}
function chapel(out, lod) {
  const outer = [
    [-10.47, -6.02],
    [-9.92, -9.56],
    [-8.28, -10.55],
    [-5.63, -10.09],
    [-3.3, -8.62],
    [-2.59, -6.8],
    [-3.38, -4.59],
    [-10.3, -4.78],
  ];
  const direction = areaSign(outer),
    e = 6.0,
    p = [-6.48, 11.63, -6.3],
    start = [-6.48, 9.03, -6.3];
  for (const [i, a] of outer.entries()) {
    const b = outer[(i + 1) % outer.length],
      w = edge(a, b, direction);
    face(out, 'wall', [at(a, base), at(b, base), at(b, e), at(a, e)], w.normal, t.warm);
    const low = at(a, e),
      high = at(b, e);
    face(out, 'roof', [low, high, p], up, i % 2 ? t.chapel : t.graySlate);
    if (lod > 0) {
      beam(out, 'metal', low, high, 0.12, 0.13, t.ash);
      if (i !== 6 && i !== 7)
        beam(out, 'roof', at(a, e + 0.042), [p[0], p[1] + 0.055, p[2]], 0.061, 0.067, t.tileSeam);
    }
    if (i >= 1 && i <= 4 && w.length > 2.25)
      lancet(out, w, w.length * 0.5, Math.min(1.58, w.length * 0.65), 1.89, 3.83, 4.64, lod, {
        frame: t.light,
      });
  }
  if (lod > 1) {
    beam(out, 'metal', start, p, 0.078, 0.078, t.graySlate);
    beam(out, 'metal', p, [p[0], p[1] + 0.72, p[2]], 0.11, 0.114, t.iron);
  }
}
const tower = { u0: 23.08, u1: 28.27, v0: -0.4, v1: 4.61, y: 24.65 };
function towerAndSpire(out, lod) {
  const { u0, u1, v0, v1, y } = tower,
    c = [(u0 + u1) * 0.5, (v0 + v1) * 0.5];
  const q = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ];
  const trimY = [13.8, 20.41, 24.45];
  for (const [i, a] of q.entries()) {
    const b = q[(i + 1) % q.length],
      w = edge(a, b, 1);
    panel(out, 'wall', w, 0, w.length, base, y, 0, i === 0 ? t.warm : t.buff);
    for (const h of trimY) {
      if (lod === 0 && h === 13.8) continue;
      panel(out, 'trim', w, 0, w.length, h - 0.08, h + 0.081, 0.089, t.sand);
    }
    lancet(out, w, w.length * 0.5, 1.28, 20.82, 22.49, 23.63, lod, {
      frame: t.light,
      tint: t.window,
      glazing: false,
    });
    if (lod > 0 && i !== 3)
      lancet(out, w, w.length * 0.5, 0.34, 11.41, 12.21, 12.45, lod, {
        frame: t.sand,
        tint: t.shade,
        glazing: false,
      });
    if (lod > 1) {
      for (const u of [0.075, w.length - 0.155])
        panel(out, 'trim', w, u, u + 0.081, 14.15, 24.39, 0.058, t.light);
      const mid = w.length * 0.5;
      for (let j = 0; j < 5; j++)
        panel(
          out,
          'wood',
          w,
          mid - 0.56,
          mid + 0.56,
          21.05 + j * 0.23,
          21.105 + j * 0.23,
          0.049,
          t.green,
        );
    }
  }
  const square = [
    [u0 - 0.09, v0 - 0.09],
    [u1 + 0.09, v0 - 0.09],
    [u1 + 0.09, v1 + 0.09],
    [u0 - 0.09, v1 + 0.09],
  ];
  const collar = radialRing(26.6, 1.48, 1.48, 4, c, Math.PI * 1.25);
  for (const [i, a] of square.entries()) {
    const b = square[(i + 1) % 4];
    face(out, 'metal', [at(a, y), at(b, y), collar[(3 - i) % 4], collar[(4 - i) % 4]], up, t.ash);
  }
  cap(
    out,
    'metal',
    collar.map(([x, , z]) => [x, z]),
    26.61,
    t.ash,
  );
  const sides = [8, 8, 12, 16][lod];
  const stages = [
    [26.59, 1.56],
    [34.4, 1.33],
    [46.12, 0.61],
    [52.16, 0.26],
    [54.41, 0.087],
  ];
  const rings = stages.map(([h, r]) => radialRing(h, r, r, sides, c, Math.PI / 4));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides,
        n = [rings[j][i][0] - c[0], 0.06, rings[j][i][2] - c[1]];
      face(
        out,
        'roof',
        [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]],
        n,
        i % 3 === 1 ? t.graySlate : t.slate,
      );
      if (lod === 3 && i % 2 === 0)
        beam(out, 'metal', rings[j - 1][i], rings[j][i], 0.025, 0.031, t.tileSeam);
    }
  beam(out, 'metal', [c[0], 54.36, c[1]], [c[0], 56.1, c[1]], 0.072, 0.071, t.iron);
  beam(out, 'metal', [c[0] - 0.45, 55.46, c[1]], [c[0] + 0.46, 55.46, c[1]], 0.069, 0.076, t.iron);
  if (lod > 1) block(out, 'metal', c[0] - 0.13, 54.35, c[1] - 0.13, 0.26, 0.28, 0.26, t.gold);
}
function build(out, lod) {
  const o = rotate(out);
  perimeter(o, lod);
  body(o, lod);
  buttresses(o, lod);
  chapel(o, lod);
  towerAndSpire(o, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
