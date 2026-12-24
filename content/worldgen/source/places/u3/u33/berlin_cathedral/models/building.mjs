/**
 * Berlin Cathedral (Julius Raschdorff, 1894-1905; domes rebuilt in simpler form 1975-1993): the giant-order
 * Baroque front on the Lustgarten with its great arch between two kiosks and two big belfries, the round drum
 * with eight pairs of columns and the ribbed copper dome under its gilded lantern, the two small belfries and the
 * rounded apse on the Spree, the baptismal wing on the south side, and the quay it stands on.
 *
 * Frame (footprint.json): the dome's axis is the origin, +Z is the Lustgarten front, -Z the Spree, +X the
 * Karl-Liebknecht-Strasse side. The plan is symmetric about x = 0 but for the south wing. Plan from the map and
 * Berlin's orthophoto; heights from the 1905 elevation and photographs, tied to the 98 m of the cross and the
 * walkway at 50 m. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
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
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('b0a287'),
  PALE = rgb('c0b397'),
  SHADE = rgb('93876f'),
  SOOT = rgb('6e6554'),
  DARK = rgb('544d42'),
  DEEP = rgb('2e2b27');
const COPPER = rgb('8fb1a2'),
  COPPER_RIB = rgb('a5c1b4'),
  COPPER_DARK = rgb('64897d'),
  ROOF = rgb('86a69a'),
  STATUE = rgb('6f9c8b');
const GOLD = rgb('d9a835'),
  GLASS = rgb('46545b'),
  MOSAIC = rgb('a5874f'),
  MOSAIC_BLUE = rgb('5c7078'),
  ROBE = rgb('cbb78d'),
  DOOR = rgb('4a3a2c');

const TAU = Math.PI * 2;
const pick = (detail, ...values) => values[detail];
const SIDES = [-1, 1];

// Storeys, metres above the pavement of the front.
const FLOOR = 2.4,
  LOW = 14.4, // the lower order's capitals
  LOW_TOP = 16.8,
  HIGH = 26.4, // the giant order's capitals
  CORNICE = 30.5,
  WALK = 51.3; // the walkway round the drum

const front = (x, z) => facade([x, z], [1, 0]);
const back = (x, z) => facade([x, z], [-1, 0]);
/** The wall looking out to side s (-1 north, 1 south) at |x|; u runs to the viewer's right from z. */
const side = (s, x, z) => facade([s * x, z], [0, -s]);
const mirror = (half) => [...half, ...half.slice().reverse().map(([x, z]) => [-x, z])];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A profile [[r, y], …] turned round a vertical axis: up the outside, outward below, inward on top. */
function turn(out, slot, [x, z], profile, n, color, { from = 0, to = TAU } = {}) {
  const at = (a, r, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  const point = (i) => from + ((to - from) * i) / n;
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r, y] = profile[j],
      [R, Y] = profile[j + 1];
    for (let i = 0; i < n; i++) {
      const a = point(i),
        b = point(i + 1);
      if (r < 1e-6) tri(out, slot, at(a, r, y), at(a, R, Y), at(b, R, Y), color);
      else if (R < 1e-6) tri(out, slot, at(a, r, y), at(a, R, Y), at(b, r, y), color);
      else quad4(out, slot, at(a, r, y), at(a, R, Y), at(b, R, Y), at(b, r, y), color);
    }
  }
}

/** A ring moved outward by d (inward when negative), mitred at its corners. */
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
    // Outward normals of the two edges, joined at their mitre.
    const n = [-e[1], e[0]],
      m = [-f[1], f[0]];
    const k = 1 + n[0] * m[0] + n[1] * m[1];
    return [p[0] + ((n[0] + m[0]) * d) / k, p[1] + ((n[1] + m[1]) * d) / k];
  });
}

/** A flat shape standing out of a wall: `points` counterclockwise seen from the front. */
function prism(out, slot, F, points, d0, d1, color) {
  fan(out, slot, points.map(([u, y]) => F.P(u, y, d1)), color);
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    quad4(out, slot, F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), color);
  });
}

/** A column with base and capital, its foot and head standing against other masonry. */
function column(out, at, r, y0, y1, detail, color = SOOT, cap = PALE) {
  if (detail < 2) {
    turn(out, 'trim', at, [[r * 1.05, y0], [r * 1.05, y1]], 4, color, { from: TAU / 8, to: TAU * 1.125 });
    return;
  }
  const n = detail === 3 ? 10 : 6;
  if (detail === 2) {
    turn(out, 'trim', at, [[r * 1.05, y0], [r * 0.9, y1 - r * 2.2]], n, color);
    turn(out, 'trim', at, [[r * 0.9, y1 - r * 2.2], [r * 1.35, y1]], n, cap);
    return;
  }
  turn(out, 'trim', at, [[r * 1.35, y0], [r * 1.35, y0 + r * 0.35], [r * 1.02, y0 + r * 0.6], [r * 0.88, y1 - r * 2.3]], n, color);
  turn(out, 'trim', at, [[r * 0.88, y1 - r * 2.3], [r * 1.06, y1 - r * 2.15], [r * 0.98, y1 - r * 1.6], [r * 1.5, y1 - r * 0.3], [r * 1.5, y1]], n, cap);
}

/** A flat pier on a wall with a foot and a capital. */
function pilaster(out, F, u, w, y0, y1, detail, color = STONE, d = 0.35) {
  const h = w / 2;
  if (detail < 2) return flat(out, 'trim', F, u - h, u + h, y0, y1, 0.16, color);
  const c = w * 1.05;
  fbox(out, 'trim', F, u - h, u + h, y0, y1 - c, 0, d, color);
  if (detail === 3) fbox(out, 'trim', F, u - h - 0.14, u + h + 0.14, y0, y0 + 0.5, 0, d + 0.14, color, { bottom: true });
  fbox(out, 'trim', F, u - h - 0.18, u + h + 0.18, y1 - c, y1, 0, d + 0.18, PALE, { bottom: true });
}

/** A window in its frame, crowned by a triangle ('tri'), an arc ('arc') or a plain cornice. */
function window(out, F, u, y, w, h, detail, crown = 'arc') {
  const half = w / 2;
  flat(out, 'glass', F, u - half, u + half, y, y + h, 0.08, GLASS);
  if (detail < 2) return;
  const b = 0.38;
  const strip = (a, A, y0, y1) =>
    detail === 3 ? fbox(out, 'trim', F, a, A, y0, y1, 0, 0.24, PALE) : flat(out, 'trim', F, a, A, y0, y1, 0.2, PALE);
  strip(u - half - b, u - half, y - 0.02, y + h);
  strip(u + half, u + half + b, y - 0.02, y + h);
  strip(u - half - b, u + half + b, y + h, y + h + 0.55);
  if (detail === 3) {
    fbox(out, 'trim', F, u - half - 0.6, u + half + 0.6, y - 0.42, y - 0.02, 0, 0.4, PALE, { bottom: true });
    flat(out, 'trim', F, u - 0.06, u + 0.06, y, y + h, 0.14, PALE);
    for (const t of [1 / 3, 2 / 3]) flat(out, 'trim', F, u - half, u + half, y + h * t - 0.05, y + h * t + 0.05, 0.14, PALE);
  }
  if (!crown) return;
  const top = y + h + 0.55,
    c = half + 0.75,
    rise = crown === 'tri' ? w * 0.42 : w * 0.4;
  const head =
    crown === 'tri'
      ? [[u - c, top], [u + c, top], [u + c, top + 0.22], [u, top + 0.22 + rise], [u - c, top + 0.22]]
      : [
          [u - c, top],
          [u + c, top],
          [u + c, top + 0.22],
          ...(detail === 3 ? [0.62, 0.25, -0.25, -0.62] : [0.5, -0.5]).map((k) => [u + c * k, top + 0.22 + rise * (1 - k * k)]),
          [u - c, top + 0.22],
        ];
  prism(out, 'trim', F, head, 0, 0.5, PALE);
}

/** A round window: a dark disc in a raised ring. */
function oculus(out, F, u, y, r, detail, color = PALE) {
  const n = detail === 3 ? 16 : 8;
  const at = (i, R, d) => F.P(u + R * Math.cos((i / n) * TAU), y + R * Math.sin((i / n) * TAU), d);
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(i, r, 0.08)), GLASS);
  if (detail < 2) return;
  for (let i = 0; i < n; i++) {
    quad4(out, 'trim', at(i, r, 0.24), at(i, r * 1.35, 0.24), at(i + 1, r * 1.35, 0.24), at(i + 1, r, 0.24), color);
    if (detail === 3) quad4(out, 'trim', at(i, r * 1.35, 0.24), at(i, r * 1.35, 0), at(i + 1, r * 1.35, 0), at(i + 1, r * 1.35, 0.24), color);
  }
}

/** A standing figure of a few facets; an angel also gets wings turned to `look`. */
function figure(out, slot, [x, y, z], h, detail, color, { look, width = 0.17 } = {}) {
  const r = h * width;
  const profile =
    detail === 3
      ? [[r * 1.1, y], [r * 0.85, y + h * 0.45], [r, y + h * 0.78], [r * 0.4, y + h * 0.84], [r * 0.5, y + h * 0.92], [0, y + h]]
      : [[r, y], [r * 0.95, y + h * 0.8], [0, y + h]];
  turn(out, slot, [x, z], profile, detail === 3 ? 7 : 4, color);
  if (look === undefined || detail < 2) return;
  const c = Math.cos(look),
    s = Math.sin(look);
  for (const k of SIDES) {
    const p = (across, up, behind) => [x - s * across * k - c * behind, y + up, z + c * across * k - s * behind];
    const wing = [p(r * 0.3, h * 0.5, r * 0.7), p(r * 2.4, h * 0.62, r * 1.5), p(r * 2.1, h * 1.08, r * 1.7), p(r * 0.3, h * 0.82, r * 0.8)];
    // A closed slab a hand thick: front, back and edges.
    const front = k < 0 ? wing : wing.slice().reverse();
    const rear = front.map(([a, b, e]) => [a - c * 0.12, b, e - s * 0.12]);
    fan(out, slot, front, color);
    fan(out, slot, rear.slice().reverse(), color);
    front.forEach((f, i) => {
      const j = (i + 1) % front.length;
      quad4(out, slot, f, rear[i], rear[j], front[j], color);
    });
  }
}

function vase(out, [x, z], y, r, h, detail, color = DARK) {
  turn(out, 'trim', [x, z], detail === 3 ? [[r * 0.75, y], [r * 0.45, y + h * 0.2], [r, y + h * 0.5], [r * 0.4, y + h * 0.75], [0, y + h]] : [[r * 0.8, y], [r * 0.8, y + h * 0.6], [0, y + h]], detail === 3 ? 8 : 4, color);
}

// ------------------------------------------------------------------------------------------ the plan

const FRONT = 35.2,
  KIOSK = [9, 17.2],
  TOWER = { x: 33.3, half: 8.4, z: 38.2, back: 21.5 }, // the big front towers' blocks
  REAR = { x0: 23.5, x1: 34.2, z0: -29.8, z1: -19.4 },
  NICHE = { half: 6.1, spring: 17.3, back: 29.4 };
const APSE = { z: -23.6, r: 10.6 };
const apsePoint = (a, r = APSE.r) => [r * Math.sin(a), APSE.z - r * Math.cos(a)];
const APSE_HALF = Math.acos((29.3 + APSE.z) / APSE.r);

/** The outer wall from the middle of the front round the south side to the middle of the apse. */
function halfPlan(detail, { niche = false, porches = false, kiosk = 36.7 } = {}) {
  const t = TOWER,
    ring = [];
  if (niche) ring.push([NICHE.half, NICHE.back], [NICHE.half, FRONT]);
  ring.push([KIOSK[0], FRONT], [KIOSK[0], kiosk], [KIOSK[1], kiosk], [KIOSK[1], FRONT]);
  if (porches) ring.push([18.4, FRONT], [18.4, 31.4], [23.8, 31.4], [23.8, FRONT]);
  ring.push([t.x - t.half, FRONT], [t.x - t.half, t.z]);
  if (porches) ring.push([t.x - 3.6, t.z], [t.x - 3.6, 33.8], [t.x + 3.6, 33.8], [t.x + 3.6, t.z]);
  ring.push([t.x + t.half, t.z]);
  if (porches) ring.push([t.x + t.half, 33.4], [37.6, 33.4], [37.6, 26.4], [t.x + t.half, 26.4]);
  ring.push([t.x + t.half, t.back], [30.5, t.back], [30.5, 10.9], [31.1, 10.9], [31.1, -10.9], [30.5, -10.9], [30.5, REAR.z1]);
  ring.push([REAR.x1, REAR.z1], [REAR.x1, REAR.z0], [REAR.x0, REAR.z0], [22.2, -28.2], [12.4, -28.2], [12.4, -29.3]);
  const n = pick(detail, 1, 2, 5, 10);
  for (let i = 0; i < n; i++) ring.push(apsePoint(APSE_HALF * (1 - i / n)));
  return ring;
}
const plan = (detail, options) => mirror(halfPlan(detail, options)).filter((p, i, all) => {
  const q = all[(i + 1) % all.length];
  return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6;
});

// ------------------------------------------------------------------------------------------ the body

function body(out, detail) {
  const open = detail > 1;
  extrude(out, 'stone', grow(plan(detail, { kiosk: 39.8 }), 0.45), -1.2, FLOOR, SHADE);
  if (open) extrude(out, 'stone', plan(detail, { niche: true, porches: true }), FLOOR, LOW, STONE, { top: false });
  extrude(out, 'stone', plan(detail, { niche: true }), open ? LOW : FLOOR, 24.4, STONE, { top: false, bottom: open });
  extrude(out, 'stone', plan(detail), 24.4, HIGH, STONE, { top: false, bottom: open });
  // The lower order's entablature, and the great one that everything above stands on.
  const ring = plan(detail, { kiosk: 39.5 });
  if (detail === 2) {
    band(out, plan(detail, { niche: true }), LOW, LOW_TOP, 0.4, PALE);
    extrude(out, 'trim', grow(ring, 0.25), HIGH, HIGH + 2.3, SHADE, { bottom: true, top: false });
    extrude(out, 'trim', grow(ring, 1.2), HIGH + 2.3, CORNICE, PALE, { bottom: true, topSlot: 'copper', topColor: ROOF });
  } else if (open) {
    for (const [y, Y, d, color] of [
      [LOW, LOW + 1.1, 0.22, STONE],
      [LOW + 1.1, LOW_TOP - 0.5, 0.12, SHADE],
      [LOW_TOP - 0.5, LOW_TOP, 0.62, PALE],
    ])
      band(out, plan(detail, { niche: true }), y, Y, d, color);
    extrude(out, 'trim', grow(ring, 0.25), HIGH, HIGH + 1.2, STONE, { bottom: true });
    extrude(out, 'trim', grow(ring, 0.12), HIGH + 1.2, HIGH + 2.3, SHADE);
    extrude(out, 'trim', grow(ring, 0.95), HIGH + 2.3, HIGH + 3.1, PALE, { bottom: true });
    extrude(out, 'trim', grow(ring, 1.3), HIGH + 3.1, CORNICE, SOOT, { bottom: true, topSlot: 'copper', topColor: ROOF });
  } else {
    extrude(out, 'trim', grow(ring, 0.2), HIGH, HIGH + 2.3, SHADE, { bottom: true, top: false });
    extrude(out, 'trim', grow(ring, 1.2), HIGH + 2.3, CORNICE, PALE, { bottom: true, topSlot: 'copper', topColor: ROOF });
  }
  // The blocking course over the cornice.
  if (open) {
    const p = plan(detail);
    extrude(out, 'stone', grow(p, -0.1), CORNICE, CORNICE + 1.1, SOOT, { holes: [grow(p, -0.9)] });
  }
  if (detail < 3) return;
  // Consoles under the great cornice.
  const outer = grow(ring, 0.12);
  outer.forEach((a, i) => {
    const F = wallFace(a, outer[(i + 1) % outer.length]);
    const n = Math.round(F.length / 1.8);
    for (let k = 0; k < n; k++) {
      const u = (F.length * (k + 0.5)) / n;
      fbox(out, 'trim', F, u - 0.2, u + 0.2, HIGH + 1.85, HIGH + 2.3, 0, 0.72, PALE, { bottom: true });
    }
  });
}

/** A moulding round a ring that leaves the openings of the front free. */
function band(out, ring, y, Y, d, color) {
  const inner = outwardRing(ring),
    outer = grow(ring, d);
  inner.forEach((a, i) => {
    const k = (i + 1) % inner.length,
      b = inner[k],
      A = outer[i],
      B = outer[k];
    quad4(out, 'trim', [A[0], y, A[1]], [B[0], y, B[1]], [B[0], Y, B[1]], [A[0], Y, A[1]], color);
    quad4(out, 'trim', [A[0], Y, A[1]], [B[0], Y, B[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
    quad4(out, 'trim', [a[0], y, a[1]], [b[0], y, b[1]], [B[0], y, B[1]], [A[0], y, A[1]], color);
  });
}

/** The great arch of the front: a vaulted niche with the mosaic over the doors. */
function niche(out, detail) {
  const F = front(0, FRONT),
    { half, spring } = NICHE,
    deep = NICHE.back - FRONT;
  const steps = pick(detail, 4, 6, 10, 20);
  const arc = roundArch(half, steps).map(([u, y]) => [u, spring + y]);
  for (let i = 0; i < steps; i++) {
    const [a, y] = arc[i],
      [b, Y] = arc[i + 1];
    quad4(out, 'stone', F.P(a, y, 0), F.P(b, Y, 0), F.P(b, 24.4, 0), F.P(a, 24.4, 0), STONE);
    quad4(out, 'trim', F.P(a, y, 0), F.P(a, y, deep), F.P(b, Y, deep), F.P(b, Y, 0), i % 2 ? SHADE : STONE);
  }
  // The lunette and its picture.
  const B = front(0, NICHE.back);
  const lunette = [...arc].reverse().map(([u, y]) => B.P(u, y, 0.02));
  fan(out, 'glass', lunette, MOSAIC);
  if (detail < 2) return;
  // The moulded arch, its keystone arms and the angels on the imposts.
  const outer = roundArch(half + 1.45, steps).map(([u, y]) => [u, spring + y]);
  for (let i = 0; i < steps; i++) {
    quad4(out, 'trim', F.P(...outer[i], 0.45), F.P(...arc[i], 0.45), F.P(...arc[i + 1], 0.45), F.P(...outer[i + 1], 0.45), PALE);
    quad4(out, 'trim', F.P(...outer[i], 0), F.P(...outer[i], 0.45), F.P(...outer[i + 1], 0.45), F.P(...outer[i + 1], 0), PALE);
    quad4(out, 'trim', F.P(...arc[i], 0.45), F.P(...arc[i], 0), F.P(...arc[i + 1], 0), F.P(...arc[i + 1], 0.45), SHADE);
  }
  for (const s of SIDES) {
    fbox(out, 'trim', F, s * 7.3 - 1.1, s * 7.3 + 1.1, FLOOR, LOW, 0, 0.5, STONE);
    fbox(out, 'trim', F, s * 7.35 - 1.25, s * 7.35 + 1.25, LOW_TOP, LOW_TOP + 0.35, 0, 1.1, PALE, { bottom: true });
    figure(out, 'bronze', F.P(s * 7.9, LOW_TOP + 0.35, 0.62), 3.7, detail, STATUE, { look: Math.PI / 2 });
    column(out, [s * 7.3, FRONT + 1], 0.42, FLOOR, LOW, detail);
  }
  fbox(out, 'bronze', F, -1.1, 1.1, 23.8, 27.8, 0.3, 1.5, rgb('4c5a4e'), { bottom: true });
  for (const s of SIDES) {
    fbox(out, 'bronze', F, s * 2 - 0.8, s * 2 + 0.8, 24.3, 26.6, 0.3, 1.2, rgb('4c5a4e'), { bottom: true });
    if (detail === 3) prism(out, 'bronze', F, s > 0 ? [[2.6, 24.6], [4.2, 25.6], [3.2, 26.9]] : [[-2.6, 24.6], [-3.2, 26.9], [-4.2, 25.6]], 0.3, 0.9, rgb('4c5a4e'));
  }
  // The picture: Christ between two groups on a gold ground under a blue arc.
  const rim = (k) => arc.map(([u, y]) => [u * k, spring + (y - spring) * k]);
  const [r0, r1] = [rim(0.98), rim(0.8)];
  for (let i = 0; i < steps; i++) quad4(out, 'glass', B.P(...r0[i], 0.08), B.P(...r1[i], 0.08), B.P(...r1[i + 1], 0.08), B.P(...r0[i + 1], 0.08), MOSAIC_BLUE);
  for (const [u, h, w] of [[0, 4, 0.6], [-2, 3.2, 0.7], [2, 3.2, 0.7], [-3.5, 2.2, 0.75], [3.5, 2.2, 0.75]])
    fan(out, 'glass', [B.P(u - w, spring + 0.15, 0.1), B.P(u + w, spring + 0.15, 0.1), B.P(u + w * 0.6, spring + h * 0.8, 0.1), B.P(u, spring + h, 0.1), B.P(u - w * 0.6, spring + h * 0.8, 0.1)], u === 0 ? PALE : ROBE);
  // The wall of doors.
  fbox(out, 'trim', B, -half, half, LOW - 0.7, LOW, 0, 0.7, PALE, { bottom: true });
  fbox(out, 'trim', B, -half, half, spring - 0.6, spring, 0, 0.8, PALE, { bottom: true });
  for (const u of [-5.4, -2.2, 2.2, 5.4]) pilaster(out, B, u, 0.7, FLOOR, LOW - 0.7, detail, PALE, 0.3);
  flat(out, 'glass', B, -1.05, 1.05, FLOOR, 8.4, 0.1, DOOR);
  prism(out, 'trim', B, [[-1.6, 8.9], [1.6, 8.9], [1.6, 9.3], [1, 10], [0, 10.4], [-1, 10], [-1.6, 9.3]], 0, 0.5, PALE);
  for (const s of SIDES) {
    fbox(out, 'trim', B, s * 1.32 - 0.22, s * 1.32 + 0.22, FLOOR, 8.9, 0, 0.3, PALE);
    flat(out, 'glass', B, s * 3.8 - 0.7, s * 3.8 + 0.7, FLOOR, 6.6, 0.1, DOOR);
    prism(out, 'trim', B, [[s * 3.8 - 1, 6.7], [s * 3.8 + 1, 6.7], [s * 3.8, 7.5]], 0, 0.35, PALE);
    flat(out, 'trim', B, s * 3.8 - 0.7, s * 3.8 + 0.7, 9.2, 11.4, 0.1, SHADE);
  }
}

/** One kiosk: a tall pedestal with two giant columns, and above the cornice its own little temple. */
function kiosk(out, s, detail) {
  const [a, b] = KIOSK,
    mid = s * ((a + b) / 2),
    F = front(mid, 36.7);
  fbox(out, 'stone', F, -4.1, 4.1, FLOOR, 8.7, 0, 3.1, SHADE);
  if (detail > 1) fbox(out, 'trim', F, -4.35, 4.35, 8.7, 9.3, 0, 3.35, PALE, { bottom: true });
  for (const u of [-2.4, 2.4]) {
    column(out, [mid + u, 38.5], 0.98, detail > 1 ? 9.3 : 8.7, HIGH, detail, SOOT, DARK);
    if (detail > 1) pilaster(out, F, u, 1.7, 9.3, HIGH, detail, SHADE, 0.3);
  }
  if (detail > 1) {
    window(out, F, 0, 18.4, 1.5, 3.4, detail, 'tri');
    fbox(out, 'trim', F, -0.95, 0.95, 4.2, 7.4, 3.05, 3.3, DARK);
    for (const u of [-0.75, 0.75]) figure(out, 'bronze', [mid + u, 9.3, 39.3], 3.7, detail, STATUE, { width: 0.16 });
  }
  // The temple: a niche block under a curved gable with a vase, and two seated figures before it.
  const y = CORNICE;
  fbox(out, 'stone', F, -3.7, 3.7, y, y + 2, -3.6, 2, SHADE);
  fbox(out, 'stone', F, -2.3, 2.3, y + 2, y + 6.2, -3.4, 1, SOOT);
  if (detail < 2) return;
  fbox(out, 'trim', F, -2.6, 2.6, y + 6.2, y + 6.7, -3.7, 1.3, PALE, { bottom: true });
  prism(out, 'trim', F, [[-2.4, y + 6.7], [2.4, y + 6.7], [1.6, y + 7.6], [0, y + 8], [-1.6, y + 7.6]], -3.5, 1.1, SOOT);
  prism(out, 'trim', back(mid, 36.7 - 3.5), [[-2.4, y + 6.7], [2.4, y + 6.7], [1.6, y + 7.6], [0, y + 8], [-1.6, y + 7.6]], -0.1, 0, SOOT);
  vase(out, [mid, 35.5], y + 7.9, 0.85, 2.6, detail);
  oculus(out, facade([mid, 37.7], [1, 0]), 0, y + 4.4, 0.7, detail, SHADE);
  for (const u of [-3, 3]) figure(out, 'trim', [mid + u, y + 2, 37.9], 3, detail, SHADE, { width: 0.22 });
  for (const u of [-1.9, 1.9]) fbox(out, 'trim', F, u - 0.35, u + 0.35, y + 2, y + 6.2, 1, 1.3, SHADE);
}

/** The attic between the kiosks with Christ in his shrine, angels and the cross. */
function attic(out, detail) {
  const F = front(0, FRONT),
    y = CORNICE;
  fbox(out, 'stone', F, -9.3, 9.3, y, y + 6, -1.6, -0.3, STONE);
  if (detail > 1) {
    fbox(out, 'trim', F, -9.3, 9.3, y + 6, y + 6.5, -1.9, 0, PALE, { bottom: true });
    for (const s of SIDES) {
      fbox(out, 'trim', F, s * 5.9 - 2.2, s * 5.9 + 2.2, y + 2, y + 4.6, -0.3, -0.12, PALE, { bottom: true });
      flat(out, 'trim', F, s * 5.9 - 1.9, s * 5.9 + 1.9, y + 2.3, y + 4.3, -0.05, SHADE);
    }
  }
  fbox(out, 'stone', F, -2.9, 2.9, y, y + 1.6, -1.8, 1.1, STONE);
  const shrine = [[-2.6, y + 1.6], [2.6, y + 1.6], [2.6, y + 7.6], [0, y + 10], [-2.6, y + 7.6]];
  prism(out, 'stone', F, shrine, -1.6, 0.4, STONE);
  prism(out, 'stone', back(0, FRONT - 1.6), shrine, -0.1, 0, STONE);
  if (detail < 2) return;
  const arch = roundArch(1.15, detail === 3 ? 8 : 4).map(([u, h]) => [u, y + 6 + h]);
  fan(out, 'glass', [F.P(-1.15, y + 1.7, 0.46), F.P(1.15, y + 1.7, 0.46), ...arch.slice().reverse().map((p) => F.P(...p, 0.46))].slice(0, -1), DEEP);
  for (const s of SIDES) column(out, [s * 1.9, FRONT + 0.75], 0.3, y + 1.6, y + 7, detail, SHADE);
  fbox(out, 'trim', F, -2.75, 2.75, y + 7, y + 7.5, 0.4, 1.2, PALE, { bottom: true });
  prism(out, 'trim', F, [[-3, y + 7.5], [3, y + 7.5], [3, y + 7.85], [0, y + 10.6], [-3, y + 7.85]], 0.4, 1.25, PALE);
  figure(out, 'bronze', F.P(0, y + 1.6, 0.85), 4.9, detail, STATUE, { width: 0.16 });
  for (const s of SIDES) {
    figure(out, 'bronze', [s * 2, y + 8.4, FRONT - 0.4], 2.7, detail, STATUE, { look: Math.PI / 2, width: 0.24 });
    figure(out, 'bronze', [s * 0.9, y + 9.4, FRONT - 0.5], 2.4, detail, STATUE, { width: 0.22 });
  }
  abox(out, 'bronze', [-0.17, y + 10.2, FRONT - 0.6], [0.17, y + 15, FRONT - 0.26], STATUE);
  abox(out, 'bronze', [-1.3, y + 13, FRONT - 0.58], [1.3, y + 13.36, FRONT - 0.28], STATUE);
}

/** One wall of a front tower's block: the pedimented porch, the window over it, piers at the corners. */
function towerWall(out, F, detail, open) {
  const pier = (u, w, d) => pilaster(out, F, u, w, detail > 1 ? 9.5 : FLOOR, HIGH, detail, SHADE, d);
  for (const s of SIDES) {
    if (detail > 1) fbox(out, 'stone', F, s * 7.05 - 1.35, s * 7.05 + 1.35, FLOOR, 9.5, 0, 0.6, SHADE);
    pier(s * 7.05, 2.1, 0.45);
    if (detail > 1) pilaster(out, F, s * 4.5, 0.95, LOW_TOP + 1, HIGH, detail, STONE, 0.3);
  }
  if (!open) return;
  if (detail < 2) {
    flat(out, 'glass', F, -3.2, 3.2, FLOOR, LOW, 0.15, DEEP);
    prism(out, 'trim', F, [[-4.6, LOW], [4.6, LOW], [4.6, LOW_TOP], [0, LOW_TOP + 2.7], [-4.6, LOW_TOP]], 0, 1.2, PALE);
    window(out, F, 0, 19.9, 2.2, 3.6, detail);
    return;
  }
  // Porch: two pairs of columns, entablature and gable standing out from the wall.
  fbox(out, 'trim', F, -4.6, 4.6, LOW, LOW_TOP - 0.45, 0, 1.25, STONE, { bottom: true });
  fbox(out, 'trim', F, -4.95, 4.95, LOW_TOP - 0.45, LOW_TOP + 0.02, 0, 1.6, PALE, { bottom: true });
  prism(out, 'trim', F, [[-4.95, LOW_TOP + 0.02], [4.95, LOW_TOP + 0.02], [4.95, LOW_TOP + 0.3], [0, LOW_TOP + 2.9], [-4.95, LOW_TOP + 0.3]], 0, 1.5, PALE);
  prism(out, 'trim', F, [[-3.5, LOW_TOP + 0.45], [3.5, LOW_TOP + 0.45], [0, LOW_TOP + 2.2]], 1.5, 1.58, SHADE);
  for (const s of SIDES) for (const u of detail === 3 ? [2.9, 4.1] : [3.9]) column(out, F.P(s * u, 0, 0.72).filter((_, i) => i !== 1), 0.46, FLOOR, LOW, detail);
  window(out, F, 0, 20.6, 2, 3.2, detail, 'arc');
}

/** Four corner piers, four open arches, a cornice with gables and vases, a ribbed copper dome with a gilt ball. */
function belfry(out, [cx, cz], t, detail) {
  const { base, h0, h1, spring, half, gap, dome, top } = t;
  const at = (ring) => ring.map(([x, z]) => [cx + x, cz + z]);
  const quarter = (points) => {
    // One corner of the plan, turned round the four.
    const ring = [];
    for (let q = 0; q < 4; q++)
      for (const [x, z] of points) ring.push([[x, z], [-z, x], [-x, -z], [z, -x]][q]);
    return at(ring);
  };
  const d = half * 0.24;
  const foot = quarter([[half + d * 1.9, half - 0.05], [half - 0.05, half + d * 1.9]]);
  const head = quarter([[half + 0.35, half * 0.72], [half + d * 1.9, half + d * 0.3], [half + d * 0.3, half + d * 1.9], [half * 0.72, half + 0.35]]);
  extrude(out, 'stone', foot, CORNICE, detail > 1 ? h0 - 0.5 : h0, SHADE, { top: detail < 2 });
  if (detail > 1) extrude(out, 'trim', grow(foot, 0.35), h0 - 0.5, h0, PALE, { bottom: true });
  if (detail < 2) {
    extrude(out, 'stone', quarter([[half, half * 0.72], [half * 0.72, half]].map(([x, z]) => [x * 1.05, z * 1.05])), h0, h1, SOOT, { top: false });
    for (const F of [front(cx, cz + half * 1.05), back(cx, cz - half * 1.05), side(1, cx + half * 1.05, cz), facade([cx - half * 1.05, cz], [0, 1])])
      flat(out, 'glass', F, -gap, gap, h0 + 1, spring + gap * 0.7, 0.13, DEEP);
  } else {
    const inner = half * 0.74;
    const pier = [[gap, half], [half * 0.76, half], [half * 0.9, half * 1.16], [half * 1.16, half * 0.9], [half, half * 0.76], [half, gap], [inner, gap], [inner, inner], [gap, inner]];
    for (let q = 0; q < 4; q++)
      extrude(out, 'stone', at(pier.map(([x, z]) => [[x, z], [-z, x], [-x, -z], [z, -x]][q])), h0, h1, SOOT, { top: false });
    const n = detail === 3 ? 10 : 4;
    const arc = roundArch(gap, n).map(([u, y]) => [u, spring + y]);
    for (const F of [front(cx, cz + half), back(cx, cz - half), facade([cx + half, cz], [0, -1]), facade([cx - half, cz], [0, 1])]) {
      const deep = inner - half;
      for (let i = 0; i < n; i++) {
        const [a, y] = arc[i],
          [b, Y] = arc[i + 1];
        quad4(out, 'stone', F.P(a, y, 0), F.P(b, Y, 0), F.P(b, h1, 0), F.P(a, h1, 0), SOOT);
        quad4(out, 'stone', F.P(b, Y, deep), F.P(a, y, deep), F.P(a, h1, deep), F.P(b, h1, deep), DARK);
        quad4(out, 'stone', F.P(a, y, 0), F.P(a, y, deep), F.P(b, Y, deep), F.P(b, Y, 0), DARK);
        if (detail === 3) {
          const k = (gap + 0.42) / gap;
          const g = ([u, v]) => [u * k, spring + (v - spring) * k];
          quad4(out, 'trim', F.P(...g(arc[i]), 0.16), F.P(a, y, 0.16), F.P(b, Y, 0.16), F.P(...g(arc[i + 1]), 0.16), SHADE);
        }
      }
      if (detail === 3) fbox(out, 'trim', F, -gap, gap, h0, h0 + 1.1, -0.5, -0.2, SHADE);
      // The gable over each arch, and below a round window or a blind panel.
      const w = half * 0.72;
      prism(out, 'trim', F, [[-w, h1 + 1.5], [w, h1 + 1.5], [w, h1 + 1.8], [0, h1 + 1.8 + w * 0.42], [-w, h1 + 1.8]], -1.2, 0.75, SHADE);
      if (base) oculus(out, facade([F.P(0, 0, foot0(half, d) - half)[0], F.P(0, 0, foot0(half, d) - half)[2]], F.along), 0, (CORNICE + h0) / 2, 1.05, detail, SHADE);
    }
    // Pairs of columns before the corner piers.
    for (const sx of SIDES)
      for (const sz of SIDES) {
        for (const [a, b] of [[half * 1.02, half * 1.27], [half * 1.27, half * 1.02]]) column(out, [cx + sx * a, cz + sz * b], half * 0.085, h0, h1, detail, SOOT, SHADE);
        const e = half + d * 0.85;
        vase(out, [cx + sx * e, cz + sz * e], h1 + 1.5, half * 0.15, half * 0.62, detail);
        if (base) figure(out, 'trim', [cx + sx * (half + d * 2.05), CORNICE + 0.2, cz + sz * (half + d * 2.05)], 3.4, detail, DARK, { width: 0.2 });
      }
    extrude(out, 'stone', at([[-half, -half], [half, -half], [half, half], [-half, half]].map(([x, z]) => [x * 0.95, z * 0.95])), h1 - 0.12, h1 + 0.02, DARK, { bottom: true });
  }
  if (detail > 1) {
    extrude(out, 'trim', head, h1, h1 + 0.9, SHADE, { bottom: true });
    extrude(out, 'trim', grow(head, 0.4), h1 + 0.9, h1 + 1.5, PALE, { bottom: true });
  } else extrude(out, 'trim', foot, h1, h1 + 1.5, PALE, { bottom: true });
  const y = h1 + 1.5,
    r = dome,
    n = pick(detail, 8, 8, 14, 24),
    rows = pick(detail, 2, 3, 4, 7);
  const spr = y + (top - y) * 0.16;
  turn(out, 'stone', [cx, cz], [[r + 0.12, y], [r + 0.12, spr]], n, SHADE);
  if (detail > 1) turn(out, 'copper', [cx, cz], detail === 3 ? [[r + 0.12, spr], [r + 0.4, spr], [r + 0.4, spr + 0.25], [r, spr + 0.25]] : [[r + 0.12, spr], [r + 0.12, spr + 0.25], [r, spr + 0.25]], n, COPPER_DARK);
  const curve = Array.from({ length: rows + 1 }, (_, i) => {
    const a = (i / rows) * (Math.PI / 2);
    return [i === rows ? 0 : r * Math.cos(a), spr + (detail > 1 ? 0.25 : 0) + (top - spr - (detail > 1 ? 0.25 : 0)) * Math.sin(a)];
  });
  turn(out, 'copper', [cx, cz], detail > 1 ? curve : [[r + 0.12, spr], ...curve], n, COPPER);
  if (detail > 2) for (let i = 0; i < 8; i++) rib(out, [cx, cz], curve, (i / 8) * TAU + TAU / 16, r * 0.05, r * 0.03 + 0.05, COPPER_RIB);
  // Neck, gilt ball and spike.
  const b = r * 0.125,
    m = pick(detail, 4, 4, 6, 10);
  turn(out, 'copper', [cx, cz], [[b * 1.6, top - 0.25], [b * 0.7, top + b], [b * 0.6, top + b * 2]], m, COPPER_DARK);
  turn(out, 'gold', [cx, cz], [[b * 0.5, top + b * 1.9], [b, top + b * 2.9], [b * 0.6, top + b * 3.7], [0.1, top + b * 4], [0.07, top + b * 6]], m, GOLD);
}
/** How far a tower's foot stands out from its axis on the middle of each side. */
const foot0 = (half, d) => half + d * 1.9;

/** A raised rib following a dome's curve [[r, y], …] at angle a. */
function rib(out, [x, z], curve, a, w, lift, color) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const edge = (i, k, up) => {
    const [r, y] = curve[i],
      R = r + up;
    return [x + c * R - s * w * k, y + up * 0.6, z + s * R + c * w * k];
  };
  for (let i = 0; i + 1 < curve.length; i++) {
    if (curve[i + 1][0] < w * 2) break;
    quad4(out, 'copper', edge(i, 1, lift), edge(i + 1, 1, lift), edge(i + 1, -1, lift), edge(i, -1, lift), color);
    quad4(out, 'copper', edge(i, -1, lift), edge(i + 1, -1, lift), edge(i + 1, -1, -0.1), edge(i, -1, -0.1), color);
    quad4(out, 'copper', edge(i, 1, -0.1), edge(i + 1, 1, -0.1), edge(i + 1, 1, lift), edge(i, 1, lift), color);
  }
}

const BIG = { base: true, h0: 36.6, h1: 44, spring: 40.7, half: 5.3, gap: 1.75, dome: 5.75, top: 52.6 };
const SMALL = { base: false, h0: 32.3, h1: 39, spring: 36.2, half: 3.7, gap: 1.25, dome: 3.6, top: 45.6 };
const BIG_AT = (s) => [s * TOWER.x, 30];
const SMALL_AT = (s) => [s * 28.5, -24.4];

// ------------------------------------------------------------------------------------------- the dome

const DOME = { r: 18.7, y: 57.2, top: 78.7, tip: 3.4 };
const domeCurve = (rows) => {
  const end = Math.acos(DOME.tip / DOME.r),
    b = (DOME.top - DOME.y) / Math.sin(end);
  return Array.from({ length: rows + 1 }, (_, i) => {
    const a = (i / rows) * end;
    return [DOME.r * Math.cos(a), DOME.y + b * Math.sin(a)];
  });
};

function dome(out, detail) {
  const n = pick(detail, 12, 16, 32, 56),
    O = [0, 0];
  turn(out, 'stone', O, detail > 2 ? [[23.6, CORNICE], [23.6, 32.6], [22.6, 33], [22.6, 38], [22.9, 38.2], [22.9, 38.8], [19.9, 38.8]] : [[22.8, CORNICE], [22.8, 38.8], [19.9, 38.8]], n, SHADE);
  turn(out, 'stone', O, [[19.9, 38.8], [19.9, 48.4]], n, SOOT);
  if (detail > 2) turn(out, 'trim', O, [[19.9, 48.4], [21.4, 48.4], [21.4, 49.4], [21.25, 49.4], [21.25, 50.3], [22.3, 50.4], [22.3, WALK], [19, WALK]], n, STONE);
  else turn(out, 'trim', O, [[19.9, 48.4], [21.6, 48.4], [22, WALK], [19, WALK]], n, STONE);
  turn(out, 'stone', O, [[19, WALK], [19, 56.4]], n, STONE);
  turn(out, 'trim', O, [[19, 56.4], [19.45, 56.5], [19.45, DOME.y], [DOME.r, DOME.y]], n, PALE);
  const rows = pick(detail, 4, 5, 7, 14),
    curve = domeCurve(rows);
  turn(out, 'copper', O, curve, n, COPPER);
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * (TAU / 8),
      c = Math.cos(a),
      s = Math.sin(a);
    // A pier with two columns under a forward piece of the entablature, an angel over it.
    const F = facade([c * 19.7, s * 19.7], [-s, c]);
    // facade() faces inward for this turn, so walk the other way.
    const G = facade([c * 19.7, s * 19.7], [s, -c]);
    const P = F.normal[0] * c + F.normal[1] * s > 0 ? F : G;
    if (detail > 0) {
      fbox(out, 'stone', P, -2.7, 2.7, 38.8, 48.4, 0, 1.6, SOOT);
      if (detail > 1) for (const u of [-1.95, 1.95]) column(out, P.P(u, 0, 2.3).filter((_, k) => k !== 1), 0.62, 38.8, 48.4, detail, SOOT, SHADE);
      if (detail > 2) fbox(out, 'trim', P, -2.9, 2.9, 48.4, 50.3, 0, 3.05, STONE, { bottom: true });
      fbox(out, 'trim', P, -3.2, 3.2, detail > 2 ? 50.3 : 48.4, detail > 1 ? WALK : 53.4, 0, 3.5, PALE, { bottom: true });
      if (detail > 1) fbox(out, 'trim', P, -2.3, 2.3, WALK, 53.4, 0, 2.7, STONE);
    }
    if (detail > 1) {
      const y = 53.4,
        [x, , z] = P.P(0, 0, 1.5);
      figure(out, 'bronze', [x, y, z], 4.6, detail, STATUE, { look: a, width: 0.19 });
      for (const u of [-1.3, 1.3]) {
        const q = P.P(u, y, 1.7);
        figure(out, 'bronze', q, 1.9, detail, STATUE, { width: 0.22 });
      }
      const v = P.P(0, 0, 1.95);
      vase(out, [v[0], v[2]], 41, 0.55, 4, detail, STATUE);
      fbox(out, 'trim', P, -0.7, 0.7, 38.8, 41, 1.6, 2.5, SHADE);
    }
    // The double ribs over the pier, close together below and closing up toward the lantern.
    if (detail === 1) rib(out, O, curve, a, 0.9, 0.26, COPPER_RIB);
    if (detail > 1) for (const k of SIDES) rib(out, O, curve, a + k * 0.045, 0.27, 0.26, COPPER_RIB);
    if (detail > 2) for (const k of SIDES) rib(out, O, curve, a + k * 0.185, 0.16, 0.14, COPPER_RIB);
    // The bay between two piers: three tall windows with columns, small windows in the attic, two lucarnes.
    const m = (i + 1) * (TAU / 8),
      mc = Math.cos(m),
      ms = Math.sin(m);
    for (const k of [-1, 0, 1]) {
      const w = m + k * 0.152,
        W = facade([Math.cos(w) * 19.9, Math.sin(w) * 19.9], [Math.sin(w), -Math.cos(w)]);
      if (detail === 0) continue;
      flat(out, 'glass', W, -1.12, 1.12, 39.6, 47.6, 0.14, GLASS);
      if (detail === 3) {
        for (const u of [-0.4, 0.4]) flat(out, 'trim', W, u - 0.06, u + 0.06, 39.6, 47.6, 0.2, SOOT);
        for (const y of [41.6, 43.6, 45.6]) flat(out, 'trim', W, -1.12, 1.12, y - 0.06, y + 0.06, 0.2, SOOT);
      }
    }
    if (detail > 1) {
      for (const k of [-1.5, -0.5, 0.5, 1.5]) {
        const w = m + k * 0.152,
          at = [Math.cos(w) * 20.4, Math.sin(w) * 20.4];
        if (detail === 3) column(out, at, 0.44, 38.8, 48.4, detail, SOOT, SHADE);
        else turn(out, 'trim', at, [[0.44, 38.8], [0.44, 48.4]], 4, SOOT);
      }
      const W = facade([mc * 19, ms * 19], [ms, -mc]);
      flat(out, 'glass', W, -0.9, 0.9, 53.6, 55.2, 0.12, GLASS);
      lucarne(out, m, 64.6, 0.95, detail);
      lucarne(out, m, 72.8, 0.75, detail);
    }
  }
  if (detail > 1) balustrade(out, detail);
  lantern(out, detail);
}

/** A round window standing on the dome's slope. */
function lucarne(out, a, y, r, detail) {
  const end = Math.acos(DOME.tip / DOME.r),
    b = (DOME.top - DOME.y) / Math.sin(end);
  const q = Math.asin((y - DOME.y) / b),
    R = DOME.r * Math.cos(q);
  // Slope of the shell here: up the dome is `up`, out of it is `off`.
  const t = [-DOME.r * Math.sin(q), b * Math.cos(q)],
    l = Math.hypot(...t),
    up = [t[0] / l, t[1] / l],
    off = [up[1], -up[0]];
  const c = Math.cos(a),
    s = Math.sin(a),
    n = detail === 3 ? 14 : 6;
  const at = (i, k, h) => {
    const e = (i / n) * TAU,
      u = k * r * Math.cos(e),
      v = k * r * Math.sin(e);
    const rad = R + up[0] * v + off[0] * h,
      Y = y + up[1] * v + off[1] * h;
    return [c * rad + s * u, Y, s * rad - c * u];
  };
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(i, 1, 0.26)), GLASS);
  for (let i = 0; i < n; i++) {
    quad4(out, 'copper', at(i, 1, 0.5), at(i, 1.4, 0.5), at(i + 1, 1.4, 0.5), at(i + 1, 1, 0.5), COPPER_RIB);
    quad4(out, 'copper', at(i, 1.4, 0.5), at(i, 1.4, -0.3), at(i + 1, 1.4, -0.3), at(i + 1, 1.4, 0.5), COPPER_DARK);
    if (detail === 3) quad4(out, 'copper', at(i, 1, 0.2), at(i, 1, 0.5), at(i + 1, 1, 0.5), at(i + 1, 1, 0.2), COPPER_DARK);
  }
}

function balustrade(out, detail) {
  const n = detail === 3 ? 56 : 24,
    O = [0, 0],
    r = 21.9;
  if (detail === 2) return turn(out, 'trim', O, [[r, WALK], [r, WALK + 1.3], [r - 0.32, WALK + 1.3], [r - 0.32, WALK]], n, SHADE);
  for (const [y, Y] of [[WALK, WALK + 0.25], [WALK + 1.05, WALK + 1.3]]) turn(out, 'trim', O, [[r - 0.32, y], [r, y], [r, Y], [r - 0.32, Y], [r - 0.32, y]], n, SHADE);
  const posts = 112;
  for (let i = 0; i < posts; i++) {
    const a = ((i + 0.5) / posts) * TAU;
    turn(out, 'trim', [Math.cos(a) * (r - 0.16), Math.sin(a) * (r - 0.16)], [[0.13, WALK + 0.25], [0.13, WALK + 1.05]], 4, SHADE, { from: a, to: a + TAU });
  }
}

function lantern(out, detail) {
  const O = [0, 0],
    n = pick(detail, 6, 8, 10, 20),
    y = DOME.top;
  turn(out, 'copper', O, [[DOME.tip, y - 0.2], [4, y], [4, y + 0.35], [3.3, y + 0.5], [3.3, y + 1], [detail > 1 ? 0 : 1.7, y + 1]], n, COPPER_DARK);
  turn(out, 'gold', O, [[detail > 1 ? 1.35 : 2.4, y + 1], [detail > 1 ? 1.35 : 2.4, y + 5.6]], pick(detail, 6, 8, 8, 12), detail > 1 ? rgb('b98f45') : COPPER_DARK);
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * (TAU / 8);
      for (const k of detail === 3 ? [-0.1, 0.1] : [0]) {
        const at = [Math.cos(a + k) * 2.75, Math.sin(a + k) * 2.75];
        turn(out, 'copper', at, [[0.2, y + 1], [0.2, y + 5.6]], 4, COPPER, { from: a + k, to: a + k + TAU });
      }
    }
  turn(out, 'copper', O, [[0, y + 5.6], [3.05, y + 5.6], [3.05, y + 6.1], [2.6, y + 6.2]], n, COPPER_DARK);
  const cone = [[2.6, y + 6.2], [1.75, y + 7.3], [1.2, y + 9], [0.85, y + 11.2], [0.72, y + 12.5], [0.35, y + 12.9], [0.3, y + 13.2]];
  turn(out, 'gold', O, detail > 1 ? cone : [cone[0], cone[2], cone[5]], n, GOLD);
  const m = pick(detail, 4, 4, 8, 12),
    b = y + 13.8;
  turn(out, 'gold', O, detail > 1 ? [[0.3, b - 0.62], [0.62, b - 0.3], [0.7, b], [0.6, b + 0.36], [0.2, b + 0.68]] : [[0.3, b - 0.7], [0.7, b], [0.2, b + 0.7]], m, GOLD);
  const w = detail > 0 ? 0.17 : 0.2;
  abox(out, 'gold', [-w, b + 0.6, -w], [w, 98, w], GOLD);
  abox(out, 'gold', [-1.35, 96.1, -w * 0.95], [1.35, 96.45, w * 0.95], GOLD);
}

// ------------------------------------------------------------------------------- the other three fronts

/** The gabled middle of the north and south fronts with its blind arch, and the wall beside it. */
function flank(out, s, detail) {
  const F = side(s, 31.1, 0),
    y = CORNICE;
  // The gable and the low roof running back to the drum.
  const w = 12.2,
    apex = y + 3.8;
  prism(out, 'trim', F, [[-w, y], [w, y], [w, y + 0.35], [0, apex], [-w, y + 0.35]], -0.6, 1.25, PALE);
  const eave = (k) => F.P(k * w, y + 0.2, 0),
    eaveIn = (k) => F.P(k * w, y + 0.2, -10.6);
  quad4(out, 'copper', eave(1), eaveIn(1), F.P(0, apex - 0.2, -10.6), F.P(0, apex - 0.2, 0), ROOF);
  quad4(out, 'copper', eaveIn(-1), eave(-1), F.P(0, apex - 0.2, 0), F.P(0, apex - 0.2, -10.6), ROOF);
  if (detail > 1) prism(out, 'trim', F, [[-w + 2.6, y + 0.45], [w - 2.6, y + 0.45], [0, apex - 0.55]], 1.25, 1.33, STONE);
  const steps = pick(detail, 4, 6, 10, 18);
  const spring = 16.6,
    arc = (r) => roundArch(r, steps).map(([u, v]) => [u, spring + v]);
  if (detail > 0) {
    const [a, b] = [arc(6.2), arc(5)];
    const rise = detail > 1 ? 0.35 : 0.16;
    for (let i = 0; i < steps; i++) {
      quad4(out, 'trim', F.P(...a[i], rise), F.P(...b[i], rise), F.P(...b[i + 1], rise), F.P(...a[i + 1], rise), PALE);
      if (detail === 3) {
        quad4(out, 'trim', F.P(...a[i], 0), F.P(...a[i], rise), F.P(...a[i + 1], rise), F.P(...a[i + 1], 0), PALE);
        quad4(out, 'trim', F.P(...b[i], rise), F.P(...b[i], 0), F.P(...b[i + 1], 0), F.P(...b[i + 1], rise), SHADE);
      }
    }
    // The half-round window in the arch: glazed over the south wing, walled up on the north.
    if (s > 0) fan(out, 'glass', arc(4.2).reverse().map(([u, v]) => F.P(u, v + 0.8, 0.1)), GLASS);
  }
  for (const k of SIDES) {
    if (detail > 1) pilaster(out, F, k * 9.6, 1.7, 9.5, HIGH, detail, STONE, 0.3);
    const W = side(s, 30.5, 0);
    window(out, W, k * 14.3, 19.4, 2, 3.4, detail, 'arc');
    if (s < 0) {
      if (detail > 1) {
        const at = W.P(k * 14.3, 7.8, 0.62);
        fan(out, 'glass', [W.P(k * 14.3 - 1, 7.8, 0.07), W.P(k * 14.3 + 1, 7.8, 0.07), W.P(k * 14.3 + 1, 11.6, 0.07), W.P(k * 14.3, 12.6, 0.07), W.P(k * 14.3 - 1, 11.6, 0.07)], DARK);
        fbox(out, 'trim', W, k * 14.3 - 1.4, k * 14.3 + 1.4, 7, 7.8, 0, 0.9, PALE, { bottom: true });
        figure(out, 'bronze', at, 3.9, detail, rgb('55675c'), { width: 0.14 });
      }
      if (detail > 0) window(out, W, k * 14.3, 3.6, 1.7, 2.6, detail, null);
    }
  }
}

/** The portal on the north side: two pairs of columns under a gable. */
function northPortal(out, detail) {
  const F = side(-1, 31.1, 0.1);
  fbox(out, 'stone', F, -5.4, 5.4, -1.2, FLOOR, 0, 2.6, SHADE);
  if (detail < 2) {
    fbox(out, 'stone', F, -3.6, 3.6, FLOOR, 14.6, 0, 2, STONE);
    prism(out, 'trim', F, [[-4.4, 14.6], [4.4, 14.6], [0, 17.3]], 0, 2.4, PALE);
    flat(out, 'glass', F, -1.2, 1.2, FLOOR, 8.6, 2.15, DOOR);
    return;
  }
  flat(out, 'glass', F, -1.3, 1.3, FLOOR, 8.6, 0.15, DOOR);
  for (const k of SIDES) {
    fbox(out, 'trim', F, k * 1.62 - 0.32, k * 1.62 + 0.32, FLOOR, 9.2, 0, 0.35, PALE);
    for (const u of [2.5, 4]) column(out, F.P(k * u, 0, 1.5).filter((_, i) => i !== 1), 0.55, FLOOR, 13, detail);
    fbox(out, 'stone', F, k * 3.25 - 1.1, k * 3.25 + 1.1, FLOOR, 13, 0, 0.6, STONE);
  }
  prism(out, 'trim', F, [[-2, 9.2], [2, 9.2], [2, 9.6], [0, 10.6], [-2, 9.6]], 0, 0.6, PALE);
  oculus(out, F, 0, 11.7, 0.6, detail);
  fbox(out, 'trim', F, -4.8, 4.8, 13, 14.3, 0, 2.3, STONE, { bottom: true });
  fbox(out, 'trim', F, -5.1, 5.1, 14.3, 14.7, 0, 2.7, PALE, { bottom: true });
  prism(out, 'trim', F, [[-5.1, 14.7], [5.1, 14.7], [5.1, 15], [0, 17.7], [-5.1, 15]], 0, 2.6, PALE);
  prism(out, 'trim', F, [[-3.4, 15.1], [3.4, 15.1], [0, 16.9]], 2.6, 2.68, SHADE);
}

/** The wing on the south side: the baptismal and marriage church and today's way in. */
function southWing(out, detail) {
  const block = (x0, x1, z0, z1, top) => {
    abox(out, 'stone', [x0, -1.2, z0], [x1, top, z1], STONE, { bottom: false });
    if (detail > 1) abox(out, 'stone', [x0, -1.2, z0 - 0.3], [x1 + 0.3, 1.6, z1 + 0.3], SHADE, { bottom: false });
  };
  // Wings, main room, entrance porch; each keeps to its own ground so that no two walls lie in one plane.
  block(30.4, 39, -19.3, -11.2, 14.2);
  block(30.4, 38.8, 10.9, 21.4, 14.2);
  block(30.9, 44.2, -11.2, 10.9, 15.8);
  block(44.2, 46, -8, 7.8, 14.6);
  const roof = (x0, x1, z0, z1, y, o) =>
    abox(out, 'trim', [x0, y, z0 - o], [x1 + o, y + 0.9, z1 + o], PALE);
  const copper = (x0, x1, z0, z1, y) =>
    quad4(out, 'copper', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], ROOF);
  roof(30.4, 39, -19.3, -11.9, 14.2, 0.6);
  roof(30.4, 38.8, 11.6, 20.9, 14.2, 0.6);
  roof(30.9, 44.2, -11.2, 10.9, 15.8, 0.7);
  copper(31, 38.7, -19, -12, 15.16);
  copper(31, 38.5, 11.7, 20.7, 15.16);
  copper(32.6, 44.2, -10.6, 10.3, 16.76);
  const F = side(1, 46, -0.1),
    H = side(1, 44.2, -0.1);
  // Porch front: four columns' worth of piers, entablature, gable, door and gilt cross.
  prism(out, 'trim', F, [[-8.3, 14.6], [8.3, 14.6], [8.3, 15.4], [0, 18.6], [-8.3, 15.4]], -2.6, 0.5, PALE);
  if (detail > 1) prism(out, 'trim', F, [[-6, 15.5], [6, 15.5], [0, 17.8]], 0.5, 0.58, SHADE);
  const rear = side(-1, -43.4, -0.1);
  fan(out, 'trim', [[-8.3, 14.6], [8.3, 14.6], [8.3, 15.4], [0, 18.6], [-8.3, 15.4]].map((q) => rear.P(...q)), PALE);
  flat(out, 'glass', F, -1.5, 1.5, 0.4, 7.4, detail > 1 ? 0.12 : 0.15, DOOR);
  if (detail > 1) {
    for (const k of SIDES) {
      fbox(out, 'trim', F, k * 1.85 - 0.35, k * 1.85 + 0.35, 0, 8.2, 0, 0.4, PALE);
      for (const u of [3.3, 6.8]) column(out, F.P(k * u, 0, 0.75).filter((_, i) => i !== 1), 0.55, 1.6, 12.9, detail, SHADE);
      fbox(out, 'stone', F, k * 5.05 - 2.6, k * 5.05 + 2.6, -1.2, 1.6, 0.3, 1.4, SHADE);
      flat(out, 'glass', F, k * 5.05 - 0.75, k * 5.05 + 0.75, 4.4, 9, 0.12, GLASS);
      figure(out, 'trim', F.P(k * 9.4, 16.7, -3.4), 3.2, detail, DARK, { width: 0.24 });
    }
    fbox(out, 'trim', F, -8.2, 8.2, 12.9, 14.6, 0, 1.4, STONE, { bottom: true });
    prism(out, 'trim', F, [[-2.3, 8.2], [2.3, 8.2], [2.3, 8.6], [0, 9.9], [-2.3, 8.6]], 0, 0.7, PALE);
    const p = F.P(0, 0, -1.2);
    abox(out, 'gold', [p[0] - 0.12, 18.2, p[2] - 0.12], [p[0] + 0.12, 21.6, p[2] + 0.12], GOLD);
    abox(out, 'gold', [p[0] - 0.11, 20.1, p[2] - 0.95], [p[0] + 0.11, 20.36, p[2] + 0.95], GOLD);
  }
  for (const k of SIDES) window(out, H, k * 9.5, 6, 1.5, 4, detail, 'tri');
  window(out, side(1, 39, -15.3), 0, 5.6, 1.8, 4.2, detail, 'arc');
  window(out, side(1, 38.8, 16.1), 0, 5.6, 1.8, 4.2, detail, 'arc');
}

/** The river front: the rounded choir between giant piers, the wall beside it and the small towers. */
function river(out, detail) {
  // Three great windows with round windows over them, four piers.
  const at = (a) => {
    const [x, z] = apsePoint(a);
    return facade([x, z], [-Math.cos(a), Math.sin(a) * -1]);
  };
  const face = (a) => {
    const F = at(a),
      n = [Math.sin(a), -Math.cos(a)];
    return F.normal[0] * n[0] + F.normal[1] * n[1] > 0 ? F : facade(F.origin, F.along.map((v) => -v));
  };
  for (const a of [-0.66, 0, 0.66]) {
    const F = face(a);
    const arc = roundArch(1.25, detail === 3 ? 8 : 4).map(([u, y]) => [u, 14.6 + y]);
    fan(out, 'glass', [F.P(-1.25, 6.2, 0.16), F.P(1.25, 6.2, 0.16), ...arc.slice(1, -1).reverse().map((p) => F.P(...p, 0.16)), F.P(-1.25, 14.6, 0.16)], GLASS);
    if (detail < 2) continue;
    for (const s of SIDES) column(out, F.P(s * 1.85, 0, 0.35).filter((_, i) => i !== 1), 0.34, 6, 14.8, detail, SHADE);
    fbox(out, 'trim', F, -2.4, 2.4, 5.2, 6, -0.2, 0.9, PALE, { bottom: true });
    prism(out, 'trim', F, [[-2.4, 14.8], [2.4, 14.8], [2.4, 15.4], [1.4, 16.9], [0, 17.5], [-1.4, 16.9], [-2.4, 15.4]], -0.2, 0.8, PALE);
    oculus(out, facade([F.P(0, 0, 0.12)[0], F.P(0, 0, 0.12)[2]], F.along), 0, 20.9, 1, detail);
  }
  if (detail > 0) for (const a of [-0.98, -0.33, 0.33, 0.98]) pilaster(out, face(a), 0, 1.5, 9.5, HIGH, detail, STONE, 0.45);
  // The choir's low half-cone roof behind its cornice.
  const n = pick(detail, 3, 6, 12, 20);
  for (let i = 0; i < n; i++) {
    const p = apsePoint(APSE_HALF * (1 - (2 * i) / n), 9.6),
      q = apsePoint(APSE_HALF * (1 - (2 * (i + 1)) / n), 9.6);
    tri(out, 'copper', [p[0], CORNICE + 0.15, p[1]], [q[0], CORNICE + 0.15, q[1]], [0, CORNICE + 2.9, -23.2], ROOF);
  }
  tri(out, 'copper', [-9.4, CORNICE + 0.15, -28.4], [0, CORNICE + 2.9, -23.2], [0, CORNICE + 0.15, -23.2], ROOF);
  tri(out, 'copper', [9.4, CORNICE + 0.15, -28.4], [0, CORNICE + 0.15, -23.2], [0, CORNICE + 2.9, -23.2], ROOF);
  const W = back(0, -28.2);
  for (const s of SIDES) {
    for (const [y, h, crown] of [[4.4, 3, null], [9.6, 3.6, 'arc'], [18.8, 4, 'tri']]) {
      if (detail === 0 || (detail === 1 && crown === null)) continue;
      window(out, W, s * 17.3, y, 2.1, h, detail, crown);
      // The small towers: a stair of windows on the river side and one round the corner.
      const T = back(s * (REAR.x0 + REAR.x1) * 0.5, REAR.z0),
        U = side(s, REAR.x1, (REAR.z0 + REAR.z1) / 2);
      window(out, T, 0, y, 2, h, detail, crown);
      window(out, U, 0, y, 2, h, detail, crown);
    }
    if (detail > 0)
      for (const F of [back(s * 28.85, REAR.z0), side(s, REAR.x1, -24.6)])
        for (const k of SIDES) pilaster(out, F, k * 3.9, 1.6, 9.5, HIGH, detail, SHADE, 0.35);
  }
}

/** The platform before the front, its stair, and the quay over the river behind. */
function ground(out, detail) {
  const n = pick(detail, 1, 2, 5, 14),
    rise = FLOOR / n,
    run = 5 / n;
  abox(out, 'trim', [-42.2, -1.2, 38], [42.2, FLOOR - 0.02, 40.6], SHADE, { bottom: false });
  for (let i = 1; i < n; i++) abox(out, 'trim', [-42.2, -1.2, 40.6 + run * (i - 1)], [42.2, FLOOR - 0.02 - rise * i, 40.6 + run * i], PALE, { bottom: false });
  if (detail > 1)
    for (const s of SIDES) {
      fbox(out, 'stone', front(s * 13.1, 40.6), -4.6, 4.6, -1.2, 3.1, 0, 3.4, SHADE);
      fbox(out, 'stone', front(s * 41.4, 40.6), -0.9, 0.9, -1.2, 3.1, 0, 5.2, SHADE);
      fbox(out, 'stone', front(s * 25.4, 40.6), -0.7, 0.7, -1.2, 2.7, 0, 5.2, SHADE);
    }
  const quay = [[-40, -20], [-40, -36.1], [-28, -35.9], [0, -35.05], [23, -33.2], [46, -31.4], [46, -20]];
  extrude(out, 'trim', quay, -11, 0.4, SHADE, { topColor: rgb('a39c8d') });
  if (detail > 1) {
    const edge = outwardRing(quay);
    edge.forEach((a, i) => {
      const b = edge[(i + 1) % edge.length];
      if (a[1] > -25 && b[1] > -25) return;
      if (Math.abs(a[0] - b[0]) < 0.1) return;
      const F = wallFace(a, b);
      fbox(out, 'trim', F, 0, F.length, 0.4, 1.4, -0.45, -0.1, PALE);
    });
  }
}

// ------------------------------------------------------------------------------------------- assembly

function build(out, detail) {
  ground(out, detail);
  body(out, detail);
  niche(out, detail);
  attic(out, detail);
  for (const s of SIDES) {
    kiosk(out, s, detail);
    towerWall(out, front(s * TOWER.x, TOWER.z), detail, true);
    towerWall(out, side(s, TOWER.x + TOWER.half, 29.9), detail, true);
    // Between tower and kiosk: a loggia between columns below, a window above.
    const F = front(s * 21.1, FRONT);
    if (detail > 1)
      for (const u of [-2.4, 2.4]) {
        column(out, [s * 21.1 + u, FRONT - 0.55], 0.46, FLOOR, LOW, detail);
        pilaster(out, F, u * 1.25, 0.9, LOW_TOP, HIGH, detail, STONE, 0.3);
      }
    else flat(out, 'glass', F, -2.7, 2.7, FLOOR, LOW, 0.15, DEEP);
    window(out, F, 0, 19, 2.1, 3.8, detail, 'arc');
    belfry(out, BIG_AT(s), BIG, detail);
    belfry(out, SMALL_AT(s), SMALL, detail);
    flank(out, s, detail);
  }
  northPortal(out, detail);
  southWing(out, detail);
  river(out, detail);
  dome(out, detail);
}

/** The whole from kilometres away: blocks, domes and the lantern. */
function skyline(out) {
  const O = [0, 0];
  const t = TOWER,
    half = [[24.9, FRONT], [24.9, t.z], [41.7, t.z], [41.7, t.back], [30.8, t.back], [30.8, REAR.z1], [REAR.x1, REAR.z1], [REAR.x1, REAR.z0], [REAR.x0, REAR.z0], [12.4, -28.6], [6.4, -32.4]];
  const ring = mirror(half);
  extrude(out, 'stone', ring, -1.2, HIGH, STONE, { top: false });
  extrude(out, 'trim', grow(ring, 0.9), HIGH, CORNICE, PALE, { bottom: true, topSlot: 'copper', topColor: ROOF });
  abox(out, 'trim', [-42, -1.2, 38], [42, 2.4, 43], SHADE, { bottom: false });
  extrude(out, 'trim', [[-40, -20], [-40, -36.1], [0, -35.05], [46, -31.4], [46, -20]], -11, 0.4, SHADE);
  const F = front(0, FRONT);
  fan(out, 'glass', [F.P(-6, FLOOR, 0.3), F.P(6, FLOOR, 0.3), F.P(6, 17.3, 0.3), F.P(4, 21.6, 0.3), F.P(-4, 21.6, 0.3), F.P(-6, 17.3, 0.3)], DARK);
  prism(out, 'stone', F, [[-9, CORNICE], [9, CORNICE], [9, 36.6], [2.7, 36.6], [0, 40.6], [-2.7, 36.6], [-9, 36.6]], -1.6, 0.3, STONE);
  for (const s of SIDES) {
    fbox(out, 'stone', front(s * 13.1, 38.4), -2.8, 2.8, CORNICE - 0.1, 37.6, -5, 0, SOOT, { bottom: true });
    fbox(out, 'trim', front(s * 13.1, FRONT), -4, 4, HIGH, CORNICE, 0, 4.9, PALE, { bottom: true });
    fbox(out, 'stone', front(s * 13.1, FRONT), -4, 4, 0, 8.7, 0, 4.4, SHADE);
    for (const u of [-2.4, 2.4]) column(out, [s * 13.1 + u, 38.5], 1, 8.7, HIGH, 0);
    for (const [x, z] of [[33.3, t.z], [21.1, FRONT]]) flat(out, 'glass', front(s * x, z), -3, 3, FLOOR, LOW, 0.3, DEEP);
    for (const [[x, z], b, r] of [[BIG_AT(s), BIG, 6.3], [SMALL_AT(s), SMALL, 4.4]]) {
      const G = front(x, z),
        R = r * 1.12;
      fbox(out, 'stone', G, -R, R, CORNICE - 0.1, b.h0, -R, R, SHADE);
      fbox(out, 'stone', G, -r * 0.92, r * 0.92, b.h0, b.h1, -r * 0.92, r * 0.92, SOOT);
      fbox(out, 'trim', G, -R, R, b.h1, b.h1 + 1.5, -R, R, SHADE, { bottom: true });
      const h = b.top - b.h1 - 1.5;
      turn(out, 'copper', [x, z], [[b.dome, b.h1 + 1.5], [b.dome * 0.82, b.h1 + 1.5 + h * 0.62], [0, b.top]], 8, COPPER);
      turn(out, 'gold', [x, z], [[0.7, b.top - 0.2], [0, b.top + 3.4]], 3, GOLD);
    }
    prism(out, 'copper', side(s, 31.1, 0), [[-12.2, CORNICE], [12.2, CORNICE], [0, 34.3]], -10, 0.9, ROOF);
  }
  abox(out, 'stone', [30.6, -1.2, -11.2], [45.4, 16.6, 10.9], STONE, { bottom: false });
  abox(out, 'stone', [30.7, -1.2, -19.3], [39, 15, 21.4], STONE, { bottom: false });
  turn(out, 'stone', O, [[22.8, CORNICE - 0.1], [22.8, 38.8], [20.4, 38.8], [20.4, 48.4], [22, 52.2], [19.1, 52.2], [19.1, DOME.y]], 12, SOOT, { from: 0.1, to: 0.1 + TAU });
  const c = domeCurve(4);
  c[0][0] = 19.1;
  turn(out, 'copper', O, c, 12, COPPER, { from: 0.1, to: 0.1 + TAU });
  const y = DOME.top;
  turn(out, 'copper', O, [[2.9, y - 0.4], [2.9, y + 6.2]], 6, COPPER_DARK);
  turn(out, 'gold', O, [[2.9, y + 6.2], [1.2, y + 9], [0, y + 15]], 6, GOLD);
  abox(out, 'gold', [-0.2, y + 14, -0.2], [0.2, 98, 0.2], GOLD);
  abox(out, 'gold', [-1.35, 96, -0.2], [1.35, 96.4, 0.2], GOLD);
}

export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const OVER = { over: ['wall', 'trim', 'roof', 'window'] };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), OVER);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), OVER);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), OVER);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), OVER);
