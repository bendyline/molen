import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  foundation: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.86, metallic: 0.06 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
};
const C = {
  wall: rgb('c3b49b'),
  foundation: rgb('ae9d82'),
  trim: rgb('c7b59a'),
  tile: rgb('b78062'),
  copper: rgb('90ada6'),
  glass: rgb('687572'),
  door: rgb('685346'),
};
const {
  parts,
  grade,
  foundation,
  frame: { origin, u, v },
} = site;
const Y = (h) => grade + h;
const point = (a, b) => [origin[0] + u[0] * a + v[0] * b, origin[1] + u[1] * a + v[1] * b];
const center = (ring) =>
  ring.reduce(([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length], [0, 0]);
const ringOf = (part) => part.shapes[0][0];
const facades = (ring) => outwardRing(ring).map((p, i, r) => wallFace(p, r[(i + 1) % r.length]));
function frameBounds(r) {
  return [u, v].map(([a, b]) => {
    const p = r.map(([x, z]) => a * (x - origin[0]) + b * (z - origin[1]));
    return [Math.min(...p), Math.max(...p)];
  });
}
function block(mesh, part, low, top, roof = 'tile') {
  for (const [r, ...holes] of part.shapes)
    extrude(mesh, 'wall', r, Y(low), Y(top), C.wall, { holes, topSlot: roof, topColor: C[roof] });
}
function gable(out, part, low, top, transverse, level) {
  const [x, z] = frameBounds(ringOf(part)),
    a = transverse ? z : x,
    b = transverse ? x : z,
    m = (b[0] + b[1]) * 0.5;
  const p = transverse ? (t) => point(m, t) : (t) => point(t, m);
  gableRoof(out, 'tile', p(a[0]), p(a[1]), b[1] - b[0], Y(low), Y(top), C.tile, {
    overhang: level === 0 ? 0.075 : 0.17,
    endSlot: 'wall',
    endColor: C.wall,
  });
}
function ringRoof(out, slot, ring, profile) {
  const c = center(ring),
    r = outwardRing(ring);
  const points = profile.map(([h, k]) =>
    r.map(([x, z]) => [c[0] + (x - c[0]) * k, Y(h), c[1] + (z - c[1]) * k]),
  );
  for (let i = 1; i < points.length; i++)
    for (let j = 0; j < r.length; j++) {
      const n = (j + 1) % r.length,
        a = points[i - 1],
        b = points[i];
      quad4(out, slot, a[j], a[n], b[n], b[j], C[slot]);
    }
  fan(out, slot, points.at(-1), C[slot]);
}
function arch(out, S, u, b, w, h, level, door = false) {
  const slot = door ? 'door' : 'glass';
  if (level <= 1) {
    const r = w * 0.5,
      sy = b + h - r;
    const p = roundArch(r, 4)
      .reverse()
      .map(([x, y]) => S.P(u + x, Y(sy + y), 0.035));
    fan(out, slot, [S.P(u - r, Y(b), 0.035), S.P(u + r, Y(b), 0.035), ...p], C[slot]);
  } else {
    opening(out, S, u, Y(b), w, h, {
      head: 'round',
      d: 0.039,
      glassSlot: slot,
      glass: C[slot],
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: level === 2 ? 0.094 : 0.15,
      frameDepth: 0.1,
      sill: !door,
      mullions: !door && level === 3 ? 1 : 0,
    });
  }
}
function stringcourse(out, S, y, w = 0.2) {
  fbox(out, 'trim', S, -0.055, S.length + 0.055, Y(y), Y(y + w), -0.073, 0.18, C.trim);
}

function church(out, mesh, level) {
  const nave = parts.nave,
    upper = parts.upper;
  block(mesh, nave, foundation - grade, 11.45);
  block(mesh, upper, 7.9, 17.94);
  gable(out, upper, 17.92, 21.0, false, level);
  const [x, z] = frameBounds(ringOf(nave));
  for (const side of [0, 1]) {
    const v = z[side],
      inner = side === 0 ? -3.4 : 3.4;
    const q = (a, b, y) => {
      const [x, z] = point(a, b);
      return [x, Y(y), z];
    };
    const a = q(x[0], v, 11.42),
      b = q(x[1], v, 11.42),
      c = q(x[1], inner, 14.12),
      d = q(x[0], inner, 14.12);
    quad4(out, 'tile', ...(side === 1 ? [a, b, c, d] : [d, c, b, a]), C.tile);
    const endLeft = q(x[0], inner, 11.42),
      endRight = q(x[1], inner, 11.42);
    tri(out, 'wall', ...(side === 1 ? [a, d, endLeft] : [endLeft, d, a]), C.wall);
    tri(out, 'wall', ...(side === 1 ? [b, endRight, c] : [c, endRight, b]), C.wall);
  }
  for (const [i, b] of parts.transepts.entries()) {
    block(mesh, b, foundation - grade, 16.43);
    gable(out, b, 16.4, 21.04, true, level);
    for (const S of facades(ringOf(b))) {
      if (S.length > 14) continue;
      for (const u of [0.29, 0.7]) arch(out, S, S.length * u, 10.11, 1.8, 3.66, level);
      if (level >= 1) stringcourse(out, S, 15.94);
    }
    const t = parts.crossings[i];
    block(mesh, t, 16.36, 29.05, 'copper');
    ringRoof(out, 'copper', ringOf(t), [
      [28.96, 1.055],
      [35.0, 0.016],
    ]);
    if (level >= 1)
      for (const S of facades(ringOf(t))) {
        for (const u of [0.185, 0.505, 0.825]) arch(out, S, S.length * u, 24.76, 1.62, 3.03, level);
        stringcourse(out, S, 28.78);
      }
  }
  for (const [part, eave, crest] of [
    [parts.westFoundation, 3.62, 6.36],
    [parts.westChoir, 12.98, 17.1],
    ...parts.apses.map((p, i) => [p, [13.3, 11.15, 11.15, 10.65][i], p.height]),
  ]) {
    block(mesh, part, foundation - grade, eave);
    const r = ringOf(part);
    if (part === parts.westChoir) gable(out, part, eave, crest, false, level);
    else
      ringRoof(out, 'tile', r, [
        [eave, 1.016],
        [crest, 0.1],
      ]);
    if (level >= 1)
      for (const S of facades(r))
        if (S.length > 2.8 && S.length < 12.2 && eave > 8)
          arch(out, S, S.length * 0.5, eave - 5.05, 1.28, 3.09, level);
  }
  if (level >= 1) {
    const edges = facades(ringOf(nave)).filter((S) => S.length > 20);
    for (const [j, S] of edges.entries()) {
      const n = 5;
      for (let i = 0; i < n; i++) arch(out, S, (S.length * (i + 0.5)) / n, 4.37, 2.52, 4.45, level);
      if (j === 0) arch(out, S, S.length * 0.72, 0.05, 2.19, 3.77, level, true);
    }
    for (const S of facades(ringOf(upper)).filter((S) => S.length > 50)) {
      const n = 12;
      for (let i = 0; i < n; i++)
        arch(out, S, (S.length * (i + 0.57)) / n, 14.2, 1.31, 2.57, level);
    }
  }
}
function turret(out, mesh, [base, shaft], level) {
  block(mesh, base, foundation - grade, 16.31, 'copper');
  const r = ringOf(shaft),
    p = center(r);
  const R = r.reduce((s, q) => s + Math.hypot(q[0] - p[0], q[1] - p[1]) / r.length, 0);
  const sides = level === 0 ? 6 : level === 1 ? 8 : 12,
    rotation = Math.atan2(r[0][1] - p[1], r[0][0] - p[0]);
  lathe(
    out,
    'wall',
    p,
    [
      [Y(16.18), R, R],
      [Y(26.8), R * 0.92, R * 0.92],
    ],
    sides,
    C.wall,
    { rotation },
  );
  lathe(
    out,
    'copper',
    p,
    [
      [Y(26.75), R * 0.99, R * 0.99],
      [Y(29.9), 0.051, 0.051],
    ],
    sides,
    C.copper,
    { rotation },
  );
  if (level >= 1) {
    for (const S of facades(ringOf(base)).filter((S) => S.length > 1.4)) {
      if (S.normal[1] > 0.4 || S.normal[0] > 0.55)
        arch(out, S, S.length * 0.5, 6.71, 0.55, 3.33, level);
    }
    for (const S of facades(r).filter((S) => S.length > 1.13)) {
      if (S.normal[1] > 0.22 || S.normal[0] > 0.31)
        arch(out, S, S.length * 0.5, 23.04, 0.77, 2.02, level);
    }
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  if (level > 0) extrude(mesh, 'foundation', site.outline, foundation, Y(1.24), C.foundation);
  church(out, mesh, level);
  for (const t of parts.towers) turret(out, mesh, t, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
