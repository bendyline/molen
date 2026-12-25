/**
 * Berlin Victory Column (Heinrich Strack, 1864-1873; moved to the Grosser Stern and raised in 1938-1939): the round
 * stepped terrace, the red granite plinth with its bronze reliefs, the open round hall of sixteen columns before the
 * mosaic, the four fluted sandstone drums with their gilded gun barrels and laurel, the eagle capital with the gilt
 * railing of the viewing platform, and Friedrich Drake's gilded Victoria with wreath and standard.
 *
 * Frame (footprint.json): the column's axis is the origin, +Z is the way Victoria looks, west along the Strasse des
 * 17. Juni; +X is the south side with the entrance. Plan from Berlin's orthophoto and the map's rings, heights from
 * the published ones and the map's levels, the figure from photographs. One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.62 },
  paving: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.65 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  mosaic: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const GRANITE = rgb('9a5d50'),
  GRANITE_DARK = rgb('834b40'),
  PILLAR = rgb('a87565'),
  PAVING = rgb('cfc7b5'),
  RISER = rgb('b3aa97');
const SAND = rgb('928973'),
  SAND_LIGHT = rgb('b0a68e'),
  SAND_DARK = rgb('686051');
const GOLD = rgb('e3b03a'),
  GOLD_DARK = rgb('b9892a'),
  GOLD_FEATHER = rgb('d2a033');
const RELIEF = rgb('3f4240'),
  RELIEF_LIGHT = rgb('545852'),
  LEAD = rgb('6d7476'),
  COPPER = rgb('7f9b8f'),
  DEEP = rgb('26221f');
const GLASS = ['b08d45', '41597a', '8f4134', '57694f', 'cbb68d', '3b322d', 'a56f3f'].map(rgb);

const TAU = Math.PI * 2;
const pick = (detail, ...values) => values[detail];
const SIDES = [-1, 1];

/** A profile [[r, y], …] turned round a vertical axis: up the outside, outward below, inward on top. */
function turn(out, slot, [x, z], profile, n, color, { from = 0 } = {}) {
  const at = (i, r, y) => {
    const a = from + (i / n) * TAU;
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  };
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r, y] = profile[j],
      [R, Y] = profile[j + 1];
    for (let i = 0; i < n; i++) {
      if (r < 1e-6) tri(out, slot, at(i, r, y), at(i, R, Y), at(i + 1, R, Y), color);
      else if (R < 1e-6) tri(out, slot, at(i, r, y), at(i, R, Y), at(i + 1, r, y), color);
      else quad4(out, slot, at(i, r, y), at(i, R, Y), at(i + 1, R, Y), at(i + 1, r, y), color);
    }
  }
}

function grow(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const unit = (u, v) => {
      const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
      return [(v[0] - u[0]) / l, (v[1] - u[1]) / l];
    };
    const e = unit(a, p),
      f = unit(p, b);
    const n = [-e[1], e[0]],
      m = [-f[1], f[0]];
    const k = 1 + n[0] * m[0] + n[1] * m[1];
    return [p[0] + ((n[0] + m[0]) * d) / k, p[1] + ((n[1] + m[1]) * d) / k];
  });
}

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

// --------------------------------------------------------------------------- terrace, plinth and round hall

const TERRACE = 1.8,
  PLINTH = 9.2,
  HALL = 11.2,
  LINTEL = 15.9,
  ROOF = 18;

function terrace(out, detail) {
  const O = [0, 0],
    n = pick(detail, 16, 28, 44, 96);
  turn(out, 'paving', O, [[30.4, -1.6], [30.4, 0.36]], n, RISER);
  const steps = detail < 2 ? 1 : 5,
    rise = (TERRACE - 0.36) / steps;
  let r = 30.4;
  for (let i = 0; i < steps; i++) {
    const R = 24.3 - (i * 2) / Math.max(1, steps - 1),
      y = 0.36 + rise * i;
    turn(out, 'paving', O, [[r, y], [R, y]], n, PAVING);
    turn(out, 'paving', O, [[R, y], [R, y + rise]], n, RISER);
    r = R;
  }
  turn(out, 'paving', O, [[r, TERRACE], [detail < 2 ? 9 : 8, TERRACE]], n, PAVING);
}

const QUARTER = [[12.9, 8.1], [11.4, 8.1], [11.4, 11.35], [8.1, 11.35], [8.1, 12.85]];
const PLAN = [0, 1, 2, 3].flatMap((q) =>
  (q % 2 ? QUARTER.slice().reverse() : QUARTER).map(([x, z]) => [[x, z], [-x, z], [-x, -z], [x, -z]][q]),
);

function plinth(out, detail) {
  if (detail > 1) {
    extrude(out, 'granite', grow(PLAN, 0.5), -1.2, 2.5, GRANITE_DARK);
    extrude(out, 'granite', grow(PLAN, 0.25), 2.5, 3.3, GRANITE);
    extrude(out, 'granite', PLAN, 3.3, 8.2, GRANITE, { top: false });
    extrude(out, 'granite', grow(PLAN, 0.3), 8.2, 8.7, GRANITE_DARK, { bottom: true });
    extrude(out, 'granite', grow(PLAN, 0.12), 8.7, PLINTH, GRANITE);
  } else {
    extrude(out, 'granite', grow(PLAN, 0.4), -1.2, 3, GRANITE_DARK);
    extrude(out, 'granite', PLAN, 3, PLINTH, GRANITE);
  }
  // The low metal roof up to the hall's ring.
  const ring = outwardRing(PLAN);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const inner = ([x, z]) => {
      const l = Math.hypot(x, z);
      return [(x / l) * 8.3, 10, (z / l) * 8.3];
    };
    const [A, B] = [inner(a), inner(b)];
    tri(out, 'bronze', [a[0], PLINTH + 0.05, a[1]], [b[0], PLINTH + 0.05, b[1]], B, LEAD);
    if (Math.hypot(A[0] - B[0], A[2] - B[2]) > 0.02) tri(out, 'bronze', [a[0], PLINTH + 0.05, a[1]], B, A, LEAD);
  });
  if (detail > 1)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        x = Math.cos(a) * 9.6,
        z = Math.sin(a) * 9.6;
      abox(out, 'bronze', [x - 0.4, 9.2, z - 0.4], [x + 0.4, 10.35, z + 0.4], RELIEF_LIGHT, { bottom: false });
    }
  // Four bronze reliefs, 12 m by 2 m, and the door on the south side.
  const faces = [facade([0, 12.85], [1, 0]), facade([12.9, 0], [0, -1]), facade([0, -12.85], [-1, 0]), facade([-12.9, 0], [0, 1])];
  faces.forEach((F, f) => {
    if (detail < 2) return flat(out, 'bronze', F, -6, 6, 5.1, 7.3, 0.14, RELIEF);
    fbox(out, 'granite', F, -6.4, 6.4, 7.3, 7.6, 0, 0.18, GRANITE_DARK, { bottom: true });
    fbox(out, 'granite', F, -6.4, 6.4, 4.8, 5.1, 0, 0.18, GRANITE_DARK, { bottom: true });
    for (const s of SIDES) fbox(out, 'granite', F, s * 6.2 - 0.2, s * 6.2 + 0.2, 5.1, 7.3, 0, 0.18, GRANITE_DARK);
    flat(out, 'bronze', F, -6, 6, 5.1, 7.3, 0.08, RELIEF);
    const crowd = detail === 3 ? 26 : 9;
    for (let i = 0; i < crowd; i++) {
      const u = -5.75 + (11.5 * (i + 0.5)) / crowd,
        w = detail === 3 ? 0.17 : 0.4,
        h = 1.25 + 0.55 * ((i * 7 + f * 3) % 5) * 0.25,
        lean = (((i * 5 + f) % 3) - 1) * 0.12;
      const d = 0.2 + ((i * 3 + f) % 3) * 0.03;
      const p = [[u - w, 5.25], [u + w, 5.25], [u + w * 0.8 + lean, 5.25 + h * 0.75], [u + lean, 5.25 + h], [u - w * 0.8 + lean, 5.25 + h * 0.75]];
      fan(out, 'bronze', p.map(([a, y]) => F.P(a, y, d)), i % 2 ? RELIEF_LIGHT : RELIEF);
      if (detail === 3)
        p.forEach((q, k) => {
          const e = p[(k + 1) % p.length];
          quad4(out, 'bronze', F.P(...q, 0.08), F.P(...e, 0.08), F.P(...e, d), F.P(...q, d), RELIEF);
        });
    }
    if (f !== 1) return;
    flat(out, 'mosaic', F, -0.8, 0.8, TERRACE, 4.2, 0.55, DEEP);
    for (const s of SIDES) fbox(out, 'granite', F, s * 1 - 0.2, s * 1 + 0.2, -1, 4.2, 0, 0.72, GRANITE);
    fbox(out, 'granite', F, -1.2, 1.2, 4.2, 4.55, 0, 0.72, GRANITE, { bottom: true });
    fbox(out, 'granite', F, -0.8, 0.8, -1, 4.2, 0, 0.5, GRANITE_DARK);
  });
}

function hall(out, detail) {
  const O = [0, 0],
    n = pick(detail, 12, 16, 32, 64);
  turn(out, 'granite', O, detail > 1 ? [[8.7, 9.4], [8.7, 10.5], [8.45, 10.5], [8.45, HALL], [4, HALL]] : [[8.6, 9.4], [8.6, HALL], [4, HALL]], n, GRANITE);
  // The core and its mosaic: a crowd of colours on gold.
  const m = pick(detail, 8, 12, 24, 48);
  turn(out, 'granite', O, [[4, HALL], [4, LINTEL]], pick(detail, 8, 12, 24, 48), GRANITE_DARK);
  if (detail > 0) {
    const rows = detail === 1 ? [[11.9, 15.5]] : detail === 2 ? [[11.9, 12.8], [12.8, 14.2], [14.2, 15.5]] : [[11.9, 12.4], [12.4, 13], [13, 13.7], [13.7, 14.3], [14.3, 14.9], [14.9, 15.5]];
    rows.forEach(([y, Y], j) => {
      for (let i = 0; i < m; i++) {
        if (detail > 1 && i % (m / 8) === 0 && detail === 3) continue;
        const a = (i / m) * TAU,
          b = ((i + 1) / m) * TAU,
          r = 4.09;
        const pickColor = j === rows.length - 1 ? 0 : (i * 5 + j * 3 + ((i * j) % 4)) % GLASS.length;
        quad4(out, 'mosaic', [r * Math.cos(a), y, r * Math.sin(a)], [r * Math.cos(a), Y, r * Math.sin(a)], [r * Math.cos(b), Y, r * Math.sin(b)], [r * Math.cos(b), y, r * Math.sin(b)], GLASS[pickColor]);
      }
    });
  }
  // Sixteen columns.
  const count = 16;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * TAU,
      at = [Math.cos(a) * 7.9, Math.sin(a) * 7.9];
    if (detail < 2) turn(out, 'granite', at, [[0.5, HALL], [0.5, LINTEL]], detail === 0 ? 3 : 4, PILLAR, { from: a + (detail ? TAU / 8 : 0) });
    else if (detail === 2) turn(out, 'granite', at, [[0.52, HALL], [0.44, 15.4], [0.62, LINTEL]], 8, PILLAR);
    else {
      turn(out, 'granite', at, [[0.64, HALL], [0.64, 11.4], [0.5, 11.55], [0.43, 15.3]], 14, PILLAR);
      turn(out, 'bronze', at, [[0.43, 15.3], [0.5, 15.36], [0.44, 15.44], [0.62, 15.72], [0.62, LINTEL]], 14, RELIEF);
    }
    if (detail === 3) {
      // The gilt railing between this column and the next.
      const b = ((i + 1.5) / count) * TAU,
        p = [Math.cos(a) * 8.1, Math.sin(a) * 8.1],
        q = [Math.cos(b) * 8.1, Math.sin(b) * 8.1];
      for (const y of [11.55, 12.25]) beam(out, 'gold', [p[0], y, p[1]], [q[0], y, q[1]], 0.1, 0.1, GOLD_DARK);
      for (let k = 1; k < 5; k++) {
        const x = p[0] + ((q[0] - p[0]) * k) / 5,
          z = p[1] + ((q[1] - p[1]) * k) / 5;
        beam(out, 'gold', [x, HALL, z], [x, 12.3, z], 0.1, 0.1, GOLD_DARK);
      }
    }
  }
  turn(
    out,
    'granite',
    O,
    detail > 1
      ? [[4, LINTEL], [8.45, LINTEL], [8.45, 16.55], [8.6, 16.6], [8.6, 17.1], [8.95, 17.3], [8.95, 17.75]]
      : [[4, LINTEL], [8.5, LINTEL], [8.5, 16.8], [8.9, 17.2], [8.9, 17.75]],
    n,
    GRANITE,
  );
  turn(out, 'bronze', O, [[detail > 1 ? 8.95 : 8.9, 17.75], [8.7, 17.95]], n, COPPER);
  turn(out, 'bronze', O, [[8.7, 17.95], [3, ROOF + 0.35]], n, LEAD);
}

// ------------------------------------------------------------------------------------------------ the shaft

const FOOT = 20.6,
  DRUM = 6.7,
  CAPITAL = FOOT + 4 * DRUM,
  DECK = 50.66;
const shaft = (y) => 2.87 - ((y - FOOT) * 0.42) / (4 * DRUM);

function column(out, detail) {
  const O = [0, 0],
    n = pick(detail, 8, 12, 24, 60);
  turn(out, 'stone', O, detail > 1 ? [[3.75, 17.8], [3.75, 18.6], [3.5, 18.7], [3.55, 19], [3.5, 19.3], [3.15, 19.5], [3.05, 20], [3.1, 20.3], [3.1, FOOT], [2.8, FOOT]] : [[3.7, 17.8], [3.5, 19.2], [3.05, FOOT], [2.7, FOOT]], n, SAND_LIGHT);
  for (let i = 0; i < 4; i++) {
    const y = FOOT + i * DRUM,
      top = y + DRUM,
      r = shaft(y),
      R = shaft(top);
    if (detail < 2) {
      turn(out, 'stone', O, [[r, y], [R, top]], n, SAND);
      if (detail > 0) turn(out, 'gold', O, [[r, y + 0.4], [r + 0.2, y + 0.5], [r + 0.2, y + 2], [r - 0.02, y + 2.1]], n, i === 3 ? GOLD_DARK : GOLD);
      else turn(out, 'gold', O, [[r + 0.02, y + 0.1], [r + 0.2, y + 1], [r - 0.04, y + 2.1]], n, i === 3 ? GOLD_DARK : GOLD);
      continue;
    }
    // A plain ring, twenty flutes, a ring again.
    turn(out, 'stone', O, [[r + 0.02, y], [r + 0.22, y + 0.08], [r + 0.22, y + 0.38], [r - 0.2, y + 0.42]], n, SAND_LIGHT);
    turn(out, 'stone', O, [[R - 0.2, top - 0.5], [R + 0.04, top - 0.45], [R + 0.04, top - 0.1], [R, top]], n, SAND_LIGHT);
    const Ya = y + 0.42,
      Yb = top - 0.5;
    if (detail === 3) {
      // Flutes: a ridge, a hollow, a ridge.
      const at = (k, Y) => {
        const a = (k / 60) * TAU,
          q = shaft(Y) - (k % 3 === 1 ? 0.2 : 0);
        return [q * Math.cos(a), Y, q * Math.sin(a)];
      };
      for (let k = 0; k < 60; k++) quad4(out, 'stone', at(k, Ya), at(k, Yb), at(k + 1, Yb), at(k + 1, Ya), k % 3 === 2 ? SAND_LIGHT : SAND);
      // Round heads close the flutes.
      turn(out, 'stone', O, [[shaft(Yb) - 0.2, Yb - 0.02], [shaft(Yb) + 0.01, Yb - 0.02], [shaft(Yb) + 0.01, Yb]], 60, SAND_LIGHT);
    } else turn(out, 'stone', O, [[shaft(Ya), Ya], [shaft(Yb), Yb]], n, SAND);
    const g = shaft(y + 1);
    // In each flute of the three lower drums stands a gilded gun barrel with a laurel wreath, in the lowest one with
    // garlands from barrel to barrel; in the flutes of the top drum hangs a rod of laurel.
    const spot = (k, q) => [Math.cos(((k * 3 + 1) / 60) * TAU) * q, Math.sin(((k * 3 + 1) / 60) * TAU) * q];
    if (i === 0 && detail === 2) turn(out, 'gold', O, [[g - 0.1, y + 0.85], [g + 0.2, y + 0.9], [g + 0.2, y + 1.15], [g - 0.1, y + 1.2]], 20, GOLD_DARK);
    for (let k = 0; k < 20; k++) {
      const from = { from: ((k * 3 + 1) / 60) * TAU },
        c = spot(k, g + 0.04);
      if (i === 3) {
        if (detail === 2) turn(out, 'gold', c, [[0, y + 0.45], [0.17, y + 0.8], [0.15, y + 1.7], [0, y + 2.15]], 3, GOLD, from);
        else turn(out, 'gold', c, [[0, 0.45], [0.13, 0.55], [0.19, 0.7], [0.12, 0.8], [0.2, 0.95], [0.12, 1.05], [0.19, 1.2], [0.12, 1.3], [0.18, 1.45], [0.11, 1.55], [0.16, 1.7], [0.09, 1.8], [0.13, 1.95], [0, 2.15]].map(([q, h]) => [q, y + h]), 5, GOLD, from);
        continue;
      }
      if (detail === 2) {
        turn(out, 'gold', c, [[0.24, y + 0.5], [0.13, y + 2.1], [0, y + 2.35]], 3, GOLD, from);
        continue;
      }
      turn(out, 'gold', c, [[0, y + 0.5], [0.18, y + 0.5], [0.18, y + 1.12], [0.145, y + 1.2], [0.125, y + 2.1], [0.17, y + 2.15], [0.17, y + 2.28], [0, y + 2.32]], 6, GOLD, from);
      turn(out, 'gold', c, [[0.15, y + 0.98], [0.3, y + 1.03], [0.33, y + 1.14], [0.27, y + 1.24], [0.14, y + 1.26]], 7, GOLD_DARK, from);
      if (i > 0) continue;
      const [a, b] = [spot(k, g + 0.2), spot(k + 1, g + 0.2)];
      const at = (t) => {
        const [px, pz] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
          q = (g + 0.2) / Math.hypot(px, pz);
        return [px * q, y + 1.1 - 1.5 * t * (1 - t), pz * q];
      };
      for (const [t, T] of [[0.12, 0.38], [0.38, 0.62], [0.62, 0.88]]) beam(out, 'gold', at(t), at(T), 0.17, 0.17, GOLD);
    }
  }
  // The capital of eagles under an eight-sided slab.
  const c = CAPITAL,
    q = pick(detail, 8, 8, 24, 32);
  turn(out, 'stone', O, [[shaft(c), c], [2.6, c + 0.5], [2.75, c + 1.5], [3.15, 49.85]], q, SAND_DARK, { from: TAU / 16 });
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU,
        [x, z] = [Math.cos(a), Math.sin(a)];
      const F = facade([x * 2.62, z * 2.62], [z, -x]);
      // An eagle: breast, head and two spread wings.
      turn(out, 'stone', [x * 2.85, z * 2.85], [[0.12, c + 0.55], [0.4, c + 1.1], [0.36, c + 1.7], [0.16, c + 1.95], [0.2, c + 2.15], [0, c + 2.35]], detail === 3 ? 7 : 4, SAND);
      for (const s of SIDES) {
        const wing = [[s * 0.2, c + 1], [s * 0.95, c + 1.5], [s * 1.02, c + 2.2], [s * 0.25, c + 1.8]];
        const p = s > 0 ? wing : wing.slice().reverse();
        fan(out, 'stone', p.map(([u, y]) => F.P(u, y, 0.3 + (y - c) * 0.12)), SAND);
        fan(out, 'stone', p.slice().reverse().map(([u, y]) => F.P(u, y, 0.1 + (y - c) * 0.12)), SAND_DARK);
      }
    }
  turn(out, 'stone', O, [[3.1, 49.85], [3.5, 49.85], [3.5, 50.2], [3.65, 50.25], [3.65, DECK], [1.5, DECK]], 8, SAND_DARK, { from: TAU / 16 });
  railing(out, detail);
  turn(out, 'stone', O, detail > 1 ? [[1.7, DECK], [1.6, 50.9], [1.6, 54.3], [1.8, 54.4], [1.8, 54.75], [1.65, 54.9], [0, 54.9]] : [[1.65, DECK], [1.65, 55], [0, 55]], pick(detail, 6, 8, 16, 28), SAND_LIGHT);
}

function railing(out, detail) {
  const O = [0, 0],
    r = 3.45,
    opt = { from: TAU / 16 };
  if (detail < 2) {
    turn(out, 'gold', O, [[r, DECK], [r, 52], [r - 0.25, 52], [r - 0.25, DECK]], 8, GOLD_DARK, opt);
    return;
  }
  for (const [y, h] of [[DECK + 0.05, 0.12], [51.85, 0.14]]) turn(out, 'gold', O, [[r - 0.12, y], [r, y], [r, y + h], [r - 0.12, y + h], [r - 0.12, y]], 8, GOLD, opt);
  for (let i = 0; i < 8; i++) {
    const p = (k) => {
      const at = (j) => [r * Math.cos(TAU / 16 + (j / 8) * TAU), r * Math.sin(TAU / 16 + (j / 8) * TAU)];
      const [a, b] = [at(i), at(i + 1)];
      return [(a[0] + (b[0] - a[0]) * k) * 0.985, (a[1] + (b[1] - a[1]) * k) * 0.985];
    };
    const [x, z] = p(0);
    turn(out, 'gold', [x, z], [[0.12, DECK], [0.12, 52], [0.07, 52.05], [0, 52.55]], 5, GOLD);
    const panels = detail === 3 ? 6 : 3;
    for (let k = 0; k < panels; k++) {
      const [a, b] = [p(k / panels), p((k + 1) / panels)];
      beam(out, 'gold', [a[0], DECK + 0.15, a[1]], [b[0], 51.87, b[1]], 0.07, 0.05, GOLD);
      beam(out, 'gold', [b[0], DECK + 0.15, b[1]], [a[0], 51.87, a[1]], 0.07, 0.05, GOLD);
    }
  }
}

// ---------------------------------------------------------------------------------------------- the Victoria

const V = 55; // where she stands

/**
 * Elliptical rings [y, x, z, radius x, radius z, depth, drop] joined up into cloth: `folds` pleats of uneven
 * depth that lean round the body on their way down, and a hem that hangs lower at every ridge by `drop`.
 */
function cloth(out, rings, n, folds, color) {
  const at = ([y, x, z, a, b, depth = 0, drop = 0], i) => {
    const t = (i / n) * TAU,
      w = Math.cos(folds * t + y * 0.35) * (0.72 + 0.28 * Math.cos(3 * t + 1)),
      k = 1 + depth * w;
    return [x + a * k * Math.cos(t), V + y - drop * w, z + b * k * Math.sin(t)];
  };
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < n; i++) {
      tri(out, 'gold', at(rings[j], i), at(rings[j + 1], i), at(rings[j + 1], i + 1), color);
      tri(out, 'gold', at(rings[j], i), at(rings[j + 1], i + 1), at(rings[j], i + 1), color);
    }
  fan(out, 'gold', Array.from({ length: n }, (_, i) => at(rings[0], i)), GOLD_DARK);
  fan(out, 'gold', Array.from({ length: n }, (_, i) => at(rings.at(-1), n - i)), color);
}

/** A bent arm: rounds of `n` corners along the points, thinner toward the hand. */
function limb(out, points, radii, n) {
  const sub = (a, b) => a.map((v, i) => v - b[i]),
    unit = (a) => a.map((v) => v / Math.hypot(...a)),
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const rings = points.map((c, i) => {
    const w = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)])),
      u = unit(cross([0.3, 0.1, 1], w)),
      v = cross(w, u);
    return Array.from({ length: n }, (_, k) => {
      const t = (k / n) * TAU;
      return c.map((q, j) => q + radii[i] * (u[j] * Math.cos(t) + v[j] * Math.sin(t)));
    });
  });
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < n; k++) {
      const m = (k + 1) % n;
      tri(out, 'gold', rings[i][k], rings[i][m], rings[i + 1][m], GOLD);
      tri(out, 'gold', rings[i][k], rings[i + 1][m], rings[i + 1][k], GOLD);
    }
  fan(out, 'gold', rings[0].slice().reverse(), GOLD);
  fan(out, 'gold', rings.at(-1), GOLD);
}

function victoria(out, detail) {
  const n = pick(detail, 5, 8, 22, 66);
  const p = detail === 3 ? 0.13 : detail === 2 ? 0.07 : 0,
    d = detail === 3 ? 0.13 : 0;
  // Skirt blown back and out over the striding legs, the overfold with its wavy hem, girdle, breast, shoulders.
  const gown = [
    [0.02, 0.05, -0.35, 1.9, 1.8, p, 0],
    [0.35, 0.05, -0.4, 1.98, 1.95, p, 0],
    [1.3, 0.05, -0.2, 1.66, 1.62, p, 0],
    [2.35, 0, -0.02, 1.4, 1.32, p * 0.9, 0],
    [2.95, 0, 0, 1.44, 1.28, p, d],
    [3.02, 0, 0, 1.3, 1.14, p, d],
    [4.75, 0, 0, 0.93, 0.8, p * 0.6, 0],
    [4.9, 0, 0, 0.98, 0.85, p * 0.4, 0],
    [5.9, 0, 0.06, 1.05, 0.9, p * 0.25, 0],
    [6.65, 0, 0, 1.12, 0.68, 0, 0],
    [7, 0, 0, 0.52, 0.42, 0, 0],
    [7.2, 0, 0, 0.32, 0.32, 0, 0],
  ];
  cloth(out, detail < 2 ? [0, 2, 6, 9, 11].map((i) => gown[i]) : gown, n, 11, GOLD);
  const m = pick(detail, 4, 5, 8, 16);
  turn(out, 'gold', [0, 0.05], detail < 2 ? [[0.3, V + 7.1], [0.52, V + 7.7], [0, V + 8.4]] : [[0.3, V + 7.1], [0.45, V + 7.3], [0.5, V + 7.65], [0.6, V + 7.72], [0.55, V + 8], [0.34, V + 8.3], [0, V + 8.42]], m, GOLD);
  if (detail > 1) {
    // The eagle on her helmet.
    turn(out, 'gold', [0, 0.05], [[0.06, V + 8.3], [0.17, V + 8.55], [0.12, V + 8.8], [0, V + 8.98]], 5, GOLD);
    for (const s of SIDES) {
      const w = [[s * 0.08, V + 8.45, 0], [s * 0.62, V + 8.85, -0.25], [s * 0.1, V + 8.78, 0]];
      fan(out, 'gold', s > 0 ? w : w.slice().reverse(), GOLD);
      fan(out, 'gold', (s > 0 ? w.slice().reverse() : w).map(([x, y, z]) => [x, y, z - 0.1]), GOLD);
    }
  }
  for (const s of SIDES) wing(out, s, detail);
  // Right arm up with the laurel wreath; left hand on the standard with the iron cross.
  const arm = (points, w) => {
    if (detail > 1 && w[0] > 0.3) return limb(out, points.map(([x, y, z]) => [x, y + V, z]), [w[0] / 2, w[0] * 0.42, w[1] * 0.38], detail === 3 ? 10 : 6);
    for (let i = 0; i + 1 < points.length; i++) beam(out, 'gold', points[i].map((v, k) => (k === 1 ? v + V : v)), points[i + 1].map((v, k) => (k === 1 ? v + V : v)), w[i], w[i], GOLD);
  };
  arm([[-0.85, 6.45, 0.05], [-1.85, 7.2, 0.4], [-2.3, 8.7, 0.6]], [0.58, 0.42]);
  const ring = (cx, cy, cz, r, w, k) => {
    for (let i = 0; i < k; i++) {
      const q = (j) => [cx + r * Math.cos((j / k) * TAU), V + cy + r * Math.sin((j / k) * TAU), cz];
      beam(out, 'gold', q(i), q(i + 1), w, w, GOLD);
    }
  };
  ring(-2.35, 9.35, 0.6, 0.6, 0.24, pick(detail, 4, 5, 8, 16));
  arm([[0.85, 6.4, 0.05], [1.5, 5.3, 0.35], [0.92, 5.8, 1.05]], [0.56, 0.42]);
  beam(out, 'gold', [0.92, V + 3.5, 1.05], [0.92, V + 10.15, 1.05], detail > 1 ? 0.15 : 0.22, detail > 1 ? 0.15 : 0.22, GOLD);
  ring(0.92, 10.62, 1.05, 0.47, 0.16, pick(detail, 4, 4, 8, 16));
  if (detail > 1) {
    abox(out, 'gold', [0.84, V + 10.2, 0.99], [1, V + 11.04, 1.11], GOLD_DARK);
    abox(out, 'gold', [0.5, V + 10.54, 0.995], [1.34, V + 10.7, 1.105], GOLD_DARK);
    // Ribbons from the standard.
    arm([[0.95, 10.1, 0.95], [1.5, 9.2, 0.5], [1.45, 8.2, 0.35]], [0.13, 0.13]);
  }
  turn(out, 'gold', [0.92, 1.05], [[0.06, V + 11.05], [0.2, V + 11.35], [0, V + 11.9]], detail > 1 ? 6 : 4, GOLD);
}

/** One wing: feathers between a leading edge that sweeps up and back and their tips behind. */
function wing(out, s, detail) {
  const lead = [[0.45, 6.55, -0.5], [1, 7.45, -0.95], [1.75, 8.25, -1.55], [2.65, 9, -2.25], [3.6, 9.65, -3]],
    tips = [[0.75, 4.5, -1], [1.4, 5, -1.55], [2.25, 5.95, -2.15], [3.05, 7.35, -2.7], [3.65, 9.35, -3.05]];
  const along = (line, t) => {
    const k = Math.min(line.length - 2, Math.floor(t * (line.length - 1))),
      f = t * (line.length - 1) - k;
    return line[k].map((v, i) => v + (line[k + 1][i] - v) * f);
  };
  const n = pick(detail, 2, 3, 6, 12),
    thick = detail > 1 ? 0.1 : 0.14;
  const at = ([x, y, z], d) => [s * (x + d * 0.6), V + y, z - d * 0.8];
  const face = (points, color) => fan(out, 'gold', s > 0 ? points : points.slice().reverse(), color);
  for (let i = 0; i < n; i++) {
    const [a, b] = [along(lead, i / n), along(lead, (i + 1) / n)],
      [c, d] = [along(tips, i / n), along(tips, (i + 1) / n)];
    // Each feather lies half over the next, so the rows read as slats.
    const lap = detail > 1 ? 0.07 : 0;
    const F = [at(a, -thick), at(c, -thick), at(d, -thick - lap), at(b, -thick - lap)],
      G = [at(a, thick), at(c, thick), at(d, thick - lap), at(b, thick - lap)];
    for (const [p, q, r] of [[0, 1, 2], [0, 2, 3]]) {
      face([F[p], F[q], F[r]], i % 2 ? GOLD : GOLD_FEATHER);
      face([G[p], G[r], G[q]], i % 2 ? GOLD : GOLD_FEATHER);
    }
    for (const [p, q] of [[1, 0], [2, 1], [3, 2], [0, 3]]) {
      face([F[p], F[q], G[q]], GOLD);
      face([F[p], G[q], G[p]], GOLD);
    }
  }
}

/** From far off: one solid of revolution over the plinth, the gilt collars and the figure. */
function skyline(out) {
  const O = [0, 0];
  turn(out, 'paving', O, [[30.4, -1.6], [30.4, 0.36], [24, 0.36], [23, TERRACE], [8, TERRACE]], 14, PAVING);
  extrude(out, 'granite', PLAN, -1, PLINTH, GRANITE);
  for (const F of [facade([0, 12.85], [1, 0]), facade([12.9, 0], [0, -1]), facade([0, -12.85], [-1, 0]), facade([-12.9, 0], [0, 1])]) flat(out, 'bronze', F, -6, 6, 5.1, 7.3, 0.2, RELIEF);
  turn(out, 'bronze', O, [[11.6, PLINTH - 0.05], [8.6, 10]], 8, LEAD);
  turn(out, 'granite', O, [[8.6, PLINTH - 0.05], [8.6, HALL], [4, HALL], [4, LINTEL], [8.5, LINTEL], [8.9, 17.9]], 10, GRANITE_DARK);
  turn(out, 'bronze', O, [[8.9, 17.9], [3, ROOF + 0.4]], 10, LEAD);
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * TAU;
    turn(out, 'granite', [Math.cos(a) * 7.6, Math.sin(a) * 7.6], [[0.55, HALL], [0.55, LINTEL]], 3, PILLAR, { from: a });
  }
  turn(out, 'stone', O, [[3.7, ROOF - 0.2], [3.05, FOOT], [shaft(CAPITAL), CAPITAL], [3.3, 50]], 8, SAND);
  turn(out, 'gold', O, [[3.3, 50], [3.4, 51.9], [1.65, 51.9]], 8, GOLD_DARK);
  turn(out, 'stone', O, [[1.65, 51.9], [1.65, V], [0, V]], 6, SAND_LIGHT);
  for (let i = 0; i < 4; i++) {
    const y = FOOT + i * DRUM,
      g = shaft(y);
    turn(out, 'gold', O, [[g - 0.05, y + 0.1], [g + 0.25, y + 0.9], [g - 0.1, y + 2.2]], 8, GOLD);
  }
  victoria(out, 0);
}

function build(out, detail) {
  terrace(out, detail);
  plinth(out, detail);
  hall(out, detail);
  column(out, detail);
  victoria(out, detail);
}

export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const OVER = { over: ['wall', 'trim', 'window'] };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), OVER);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), OVER);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), OVER);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), OVER);
