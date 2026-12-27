/**
 * Hotel Galvez, Galveston, Texas (Mauran & Russell, 1911): the long Spanish Colonial Revival hotel over the Seawall.
 *
 * A six-storey range between two wings that reach toward the Gulf, under red tile roofs with deep bracketed eaves. The
 * middle rises two storeys higher between four domed turrets and opens in a loggia of four arches. In front stand the
 * ground floor's arcades with striped awnings, the pergola over the drive, the round sun room of the west wing and the
 * wide round veranda of the east wing; behind the east wing lies the ballroom.
 *
 * Frame: +Z faces the Gulf (south-south-east), +X runs east-north-east along the Seawall, the origin lies under the
 * middle block. Y = 0 is the entrance court, 5.6 m above sea level; the street behind lies 2.5 m lower. Plan from
 * OpenStreetMap, every roof height from USGS lidar (2018), windows from photographs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const PINK = rgb('e6b2a2'),
  ROSE = rgb('d7a191'),
  PALE = rgb('ece6d6'),
  CREAM = rgb('e2dac6');
const TILE = rgb('a2604a'),
  HIPS = rgb('8f5038'),
  DARK = rgb('38352f'),
  FLAT = rgb('d6d3cb'),
  DOME = rgb('5d564b');
const GLASS = rgb('46525a'),
  SHADE = rgb('2f3437'),
  AWNING = rgb('f1eee6'),
  STONE = rgb('b9b1a2');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A run of points [u, y] from left to right as a slab standing on height `low`, between depths d0 and d1: a shaped gable or parapet. */
function shaped(out, slot, F, points, low, d0, d1, color, coping, detail, copeSlot = 'trim') {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, p] = points[i],
      [b, q] = points[i + 1];
    if (b - a < 1e-3) {
      const [k, y, Y] = p < q ? [1, p, q] : [-1, q, p];
      const e = k > 0 ? [d0, d1] : [d1, d0];
      quad4(out, copeSlot, F.P(a, y, e[0]), F.P(a, y, e[1]), F.P(a, Y, e[1]), F.P(a, Y, e[0]), coping);
      continue;
    }
    quad4(out, slot, F.P(a, low, d1), F.P(b, low, d1), F.P(b, q, d1), F.P(a, p, d1), color);
    quad4(out, slot, F.P(b, low, d0), F.P(a, low, d0), F.P(a, p, d0), F.P(b, q, d0), color);
    quad4(out, copeSlot, F.P(a, p, d1), F.P(b, q, d1), F.P(b, q, d0), F.P(a, p, d0), coping);
    if (detail > 1) for (const [d, s] of [[d1 + 0.05, 1], [d0 - 0.05, -1]]) {
      const v = [F.P(a, p - 0.34, d), F.P(b, q - 0.34, d), F.P(b, q, d), F.P(a, p, d)];
      quad4(out, copeSlot, ...(s > 0 ? v : v.reverse()), coping);
    }
  }
  const [a, p] = points[0],
    [b, q] = points.at(-1);
  if (p > low) quad4(out, slot, F.P(a, low, d0), F.P(a, low, d1), F.P(a, p, d1), F.P(a, p, d0), color);
  if (q > low) quad4(out, slot, F.P(b, low, d1), F.P(b, low, d0), F.P(b, q, d0), F.P(b, q, d1), color);
}

/** The outline of a Mission gable: level shoulders, a scoop up on each side and a round head. */
function mission(u, half, shoulder, top, steps) {
  const r = half * 0.5,
    spring = top - r * 0.75;
  const left = [[u - half, shoulder], [u - half * 0.78, shoulder]];
  for (let i = 1; i <= steps; i++) {
    const t = (i / steps) * (Math.PI / 2);
    left.push([u - half * 0.78 + half * 0.2 * Math.sin(t), shoulder + (spring - shoulder) * (1 - Math.cos(t))]);
  }
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * (Math.PI / 2);
    left.push([u - r * Math.cos(t), spring + r * 0.75 * Math.sin(t)]);
  }
  const right = left.map(([x, y]) => [2 * u - x, y]).reverse();
  return [...left, [u, top], ...right];
}

const MID = -4.4; // axis of the middle block and the entrance
const WINGS = [-43.6, 35.2];
const FLOORS = [7.5, 10.9, 14.3, 17.7, 21]; // middles of the windows over the ground floor
const south = (z) => facade([0, z], [1, 0]),
  north = (z) => facade([0, z], [-1, 0]),
  east = (x) => facade([x, 0], [0, -1]),
  west = (x) => facade([x, 0], [0, 1]);

/** A sash window in its white frame. */
function sash(out, F, u, y, w, h, detail, lights = 1) {
  const a = u - w / 2,
    b = u + w / 2,
    y0 = y - h / 2,
    y1 = y + h / 2;
  if (detail < 2) return flat(out, 'glass', F, a, b, y0, y1, 0.1, GLASS);
  if (detail === 2) {
    flat(out, 'trim', F, a - 0.17, b + 0.17, y0 - 0.2, y1 + 0.12, 0.06, PALE);
    flat(out, 'glass', F, a, b, y0, y1, 0.12, GLASS);
    if (w > 1) flat(out, 'trim', F, u - 0.06, u + 0.06, y0, y1, 0.16, PALE);
    return;
  }
  const o = [[a, y0], [a, y1], [b, y1], [b, y0]],
    e = [[a - 0.14, y0], [a - 0.14, y1 + 0.14], [b + 0.14, y1 + 0.14], [b + 0.14, y0]];
  flat(out, 'glass', F, a, b, y0, y1, 0.03, GLASS);
  band(out, 'trim', F, o, e, 0.12, PALE);
  reveal(out, 'trim', F, e, e, 0, 0.12, PALE);
  reveal(out, 'trim', F, o, o, 0.12, 0.03, PALE);
  course(out, F, a - 0.24, b + 0.24, y0 - 0.18, y0, 0.2, PALE);
  if (w < 1) return;
  flat(out, 'trim', F, a, b, y - 0.05, y + 0.05, 0.09, PALE);
  for (let i = 1; i <= lights * 2 - 1; i++) {
    const m = a + (w * i) / (lights * 2),
      t = i % 2 ? 0.035 : 0.1;
    flat(out, 'trim', F, m - t, m + t, y0, y1, 0.09, PALE);
  }
}

/** Windows over the ground floor on one wall: wide ones and the narrow ones of the bathrooms. */
function rows(out, F, wide, narrow, floors, detail) {
  if (!detail) {
    for (const y of floors) flat(out, 'glass', F, Math.min(...wide) - 0.5, Math.max(...wide) + 0.5, y - 0.6, y + 0.6, 0.12, ROSE);
    return;
  }
  for (const y of floors) {
    for (const u of wide) sash(out, F, u, y, 1.5, 2, detail);
    if (detail > 1) for (const u of narrow) sash(out, F, u, y + 0.2, 0.6, 1.35, detail);
  }
}

/** Fascia, soffit and brackets of an eave round a rectangle [x0, z0, x1, z1]; the wall stands `over` inside it. */
function eave(out, [x0, z0, x1, z1], y, over, detail, sides = 'nesw') {
  const h = 0.3;
  quad4(out, 'trim', [x0, y - h, z0], [x1, y - h, z0], [x1, y - h, z1], [x0, y - h, z1], DARK);
  for (const [k, F, a, b] of [['s', south(z1), x0, x1], ['n', north(z0), -x1, -x0], ['e', east(x1), -z1, -z0], ['w', west(x0), z0, z1]]) {
    if (!sides.includes(k)) continue;
    flat(out, 'trim', F, a, b, y - h, y, 0, DARK);
    if (detail < 2) continue;
    const n = Math.round((b - a - 2 * over) / (detail === 3 ? 1.7 : 3.4));
    for (let i = 0; i <= n; i++) {
      const u = a + over + ((b - a - 2 * over) * i) / n;
      if (detail === 3) {
        // A bracket: deep at the wall, thin at the edge.
        for (const s of [-1, 1]) {
          const p = [F.P(u + s * 0.12, y - h - 0.75, -over), F.P(u + s * 0.12, y - h - 0.22, -0.2), F.P(u + s * 0.12, y - h, -0.2), F.P(u + s * 0.12, y - h, -over)];
          quad4(out, 'trim', ...(s > 0 ? p : p.reverse()), DARK);
        }
        quad4(out, 'trim', F.P(u - 0.12, y - h - 0.75, -over), F.P(u + 0.12, y - h - 0.75, -over), F.P(u + 0.12, y - h - 0.22, -0.2), F.P(u - 0.12, y - h - 0.22, -0.2), DARK);
        flat(out, 'trim', F, u - 0.12, u + 0.12, y - h - 0.22, y - h, -0.2, DARK);
      } else flat(out, 'trim', F, u - 0.15, u + 0.15, y - h - 0.5, y - h, -over + 0.35, DARK);
    }
  }
}

const quarter = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function range(out, detail) {
  const [x0, x1] = [-37.4, 28.6];
  abox(out, 'stucco', [x0, 3, -7.8], [x1, 22.75, 7.8], PINK, { bottom: false });
  // Roof with its ridge over the corridor; coped gable walls close it over the wings.
  eave(out, [x0 + 0.2, -9.6, x1 - 0.2, 9.6], 22.9, 1.8, detail, 'ns');
  for (const F of [south(0), north(0)]) {
    const [a, b] = F.along[0] > 0 ? [x0, x1] : [-x1, -x0];
    quad4(out, 'tile', F.P(a, 22.9, 9.6), F.P(b, 22.9, 9.6), F.P(b, 26.4, 0), F.P(a, 26.4, 0), TILE);
  }
  if (detail > 1) rib(out, 'tile', south(0), x0, x1, 26.35, 26.6, -0.2, 0.2, HIPS), quad4(out, 'tile', [x0, 26.6, 0.2], [x1, 26.6, 0.2], [x1, 26.6, -0.2], [x0, 26.6, -0.2], HIPS);
  const s = pickN(detail, 2, 3, 4);
  const cap = !detail ? [[-9.7, 23.5], [0, 27.4], [9.7, 23.5]] : [[-9.7, 22.6], [-9.7, 23.5], [-6, 24.9], [-3.4, 25.9], ...quarter(s, 0, Math.PI).map((t) => [-3 * Math.cos(t), 26.3 + 1.3 * Math.sin(t)]), [3.4, 25.9], [6, 24.9], [9.7, 23.5], [9.7, 22.6]];
  for (const x of [x0 + 0.25, x1 - 0.25]) shaped(out, 'stucco', east(x), cap, x < 0 ? 18 : 18, -0.45, 0.25, PINK, PALE, detail);
  if (!detail) {
    for (const F of [south(7.8), north(-7.8)]) for (const y of FLOORS) for (const [a, b] of [[-35, -14.6], [5.6, 25.4]]) flat(out, 'glass', F, F.along[0] > 0 ? a : -b, F.along[0] > 0 ? b : -a, y - 0.55, y + 0.55, 0.15, ROSE);
    return;
  }
  for (const F of [south(7.8), north(-7.8)]) {
    const k = F.along[0];
    rows(out, F, [-33.4, -30.4, -24.9, -21.7, -15.6, 6.4, 12.6, 15.8, 22.3, 25.1].map((x) => x * k), [-28.4, -26.9, -19.4, -17.8, 8.7, 10.3, 18.3, 19.9].map((x) => x * k), FLOORS, detail);
    if (detail > 1) for (const [a, b] of [[-37, -14], [6, 28]]) course(out, F, k > 0 ? a : -b, k > 0 ? b : -a, 18.95, 19.2, 0.12, ROSE, 'stucco');
  }
}
const pickN = (detail, ...v) => v[Math.max(0, detail - 1)];

function wing(out, detail, c) {
  const [x0, x1, z0, z1] = [c - 7.4, c + 7.4, -10.4, 26.4];
  abox(out, 'stucco', [x0, -3.6, z0], [x1, 19.4, z1], PINK, { bottom: false });
  const r = [c - 9, z0 - 1.8, c + 9, z1 + 1.8],
    A = 19.55,
    R = 23.1,
    g = 3.3;
  hip(out, 'tile', r, A, [c, z0 + 6.2, c, z1 - 6.2], R, TILE, { sides: detail ? 'ew' : 'nesw' });
  if (!detail) eave(out, r, A, 1.7, 0);
  else {
    // At both ends the eave stops on either side of the shaft that rises into the gable.
    eave(out, [c - 9, z0, c + 9, z1], A, 1.7, detail, 'ew');
    for (const [z, k] of [[z1, 1], [z0, -1]]) {
      const cut = A + ((R - A) * 1.8) / 8;
      for (const s of [-1, 1]) {
        eave(out, [Math.min(c + s * 9, c + s * g), Math.min(z, z + k * 1.8), Math.max(c + s * 9, c + s * g), Math.max(z, z + k * 1.8)], A, 1.7, detail, k > 0 ? 'sew' : 'new');
        const a = [c + s * 9, A, z + k * 1.8],
          b = [c + s * g, A, z + k * 1.8],
          e = [c + s * g, cut, z],
          t = [c, R, z - k * 6.2];
        for (const p of [[a, b, e], [a, e, t]]) tri(out, 'tile', ...(s * k < 0 ? p : [p[0], p[2], p[1]]), TILE);
        tri(out, 'trim', ...(s < 0 === k > 0 ? [b, [b[0], A, z], e] : [b, e, [b[0], A, z]]), DARK);
      }
      tri(out, 'tile', ...(k > 0 ? [[c - g, cut, z], [c + g, cut, z]] : [[c + g, cut, z], [c - g, cut, z]]), [c, R, z - k * 6.2], TILE);
    }
  }
  const out1 = c < 0 ? west(x0) : east(x1),
    in1 = c < 0 ? east(x1) : west(x0);
  const wide = [-8.2, -4.8, 1.2, 4.6, 10.6, 14, 20, 23.4],
    thin = [-2.7, -1.1, 6.7, 8.3, 16.1, 17.7];
  const sgn = (F, v) => v.map((z) => z * F.along[1]);
  rows(out, out1, sgn(out1, wide), sgn(out1, thin), FLOORS.slice(0, 4), detail);
  rows(out, in1, sgn(in1, wide.slice(4)), sgn(in1, thin.slice(3)), FLOORS.slice(0, 4), detail);
  for (const [F, k] of [[south(z1), 1], [north(z0), -1]]) {
    const u = c * k;
    // Two shallow bays under curved copings, and between them the shaft of doors under a Mission gable.
    for (const s of [-1, 1]) {
      const m = u + s * 4.9;
      if (!detail) continue;
      const head = [[m - 2.1, 15.9], [m - 1.6, 15.9], ...quarter(pickN(detail, 2, 4, 8), 0, Math.PI).map((t) => [m - 1.3 * Math.cos(t), 16 + 0.5 * Math.sin(t)]), [m + 1.6, 15.9], [m + 2.1, 15.9]];
      shaped(out, 'stucco', F, head, -3.6, 0, 1.2, PINK, PALE, detail);
      const B = facade(F.P(0, 0, 1.2).filter((_, i) => i !== 1), F.along);
      for (const y of FLOORS.slice(0, 3)) sash(out, B, m, y - 0.1, 2.5, 2.1, detail, 3);
      if (detail) sash(out, F, m, FLOORS[3] + 0.1, 1.5, 1.7, detail);
    }
    const g = detail ? mission(u, 3.3, 20.9, 22.9, pickN(detail, 1, 2, 5)) : [[u - 3.3, 20.9], [u, 23], [u + 3.3, 20.9]];
    shaped(out, 'stucco', F, g, detail > 1 ? 16.9 : -3.6, -2.2, 0.35, PINK, PALE, detail);
    if (!detail) continue;
    if (detail > 1) fbox(out, 'stucco', F, u - 3.3, u + 3.3, 16.9, 17, 0, 0.35, PINK, { bottom: true });
    const G = facade(F.P(0, 0, 0.35).filter((_, i) => i !== 1), F.along);
    if (detail > 1) for (const s of [-1, 1]) sash(out, G, u + s * 0.75, 20.8, 0.75, 0.9, detail);
    for (const y of FLOORS.slice(0, 4)) sash(out, y > 17 ? G : F, u, y - 0.15, 1.4, 2.3, detail);
    // Iron fire escape: landings, and stairs from one to the next.
    for (const [i, y] of FLOORS.slice(0, 4).entries()) {
      const f = y - 1.35;
      fbox(out, 'trim', F, u - 2.2, u + 2.2, f - 0.14, f, 0.4, 1.9, DARK, { bottom: true });
      if (detail < 2) continue;
      for (const h of [0.55, 1.05]) fbox(out, 'trim', F, u - 2.2, u + 2.2, f + h - 0.05, f + h + 0.03, 1.82, 1.9, DARK, { bottom: true });
      if (detail > 2) for (let j = 0; j <= 8; j++) fbox(out, 'trim', F, u - 2.2 + j * 0.54, u - 2.13 + j * 0.54, f, f + 1.05, 1.83, 1.89, DARK);
      if (i === 3) continue;
      const s = i % 2 ? 1 : -1,
        a = u - s * 1.9,
        b = u + s * 1.5;
      for (const d of [1.05, 1.75]) rake(out, 'trim', F, [a, f + 0.1], [b, f + 3.3], 0.26, d - 0.05, d + 0.05, DARK);
      if (detail > 2) for (let j = 1; j < 14; j++) fbox(out, 'trim', F, a + ((b - a) * j) / 14 - 0.13, a + ((b - a) * j) / 14 + 0.13, f + 0.2 + (3.2 * j) / 14, f + 0.25 + (3.2 * j) / 14, 1.05, 1.75, DARK, { bottom: true });
    }
  }
}

function turret(out, [x, z], detail) {
  const h = 1.45;
  if (!detail) {
    abox(out, 'trim', [x - h, 3, z - h], [x + h, 31.4, z + h], PALE, { bottom: false });
    return lathe(out, 'trim', [x, z], [[31.4, 1.3, 1.3], [33.4, 1.3, 1.3], [35, 0, 0]], 6, DOME);
  }
  abox(out, 'trim', [x - h, 3, z - h], [x + h, 31, z + h], PALE, { bottom: false });
  abox(out, 'trim', [x - h - 0.2, 30.4, z - h - 0.2], [x + h + 0.2, 30.8, z + h + 0.2], PALE);
  const n = 8,
    turn = Math.PI / 8;
  lathe(out, 'trim', [x, z], [[31, 1.35, 1.35], [33.5, 1.35, 1.35], [33.6, 1.62, 1.62], [33.85, 1.62, 1.62]], n, PALE, { rotation: turn });
  lathe(out, 'tile', [x, z], [[33.85, 1.38, 1.38], ...(detail > 1 ? [[34.35, 1.28, 1.28]] : []), [34.85, 0.98, 0.98], [35.25, 0.5, 0.5], [35.4, 0.09, 0.09], [36.1, 0.06, 0.06]], pickN(detail, 6, 8, 16), DOME, { rotation: turn });
  if (detail < 2) return;
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * 2 * Math.PI,
      F = facade([x + 1.25 * Math.cos(t), z + 1.25 * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
    pane(out, 'glass', F, arch({ half: 0.3, low: 31.6, spring: 32.7, round: true }, detail === 3 ? 4 : 2), 0.06, SHADE);
  }
  for (const F of [south(z + h), north(z - h), east(x + h), west(x - h)]) {
    const u = F.along[0] ? x * F.along[0] : z * F.along[1];
    for (const y of [9.8, 14.4, 19, 23.6, 28.4]) sash(out, F, u, y, 0.5, 1.2, detail);
    if (detail > 2) for (const s of [-1, 1]) rib(out, 'trim', F, u + s * 1.2 - 0.25, u + s * 1.2 + 0.25, 6, 30.4, 0, 0.12, CREAM);
  }
}

function middle(out, detail) {
  const X = [MID - 7.8, MID + 7.8],
    Z = 8;
  abox(out, 'stucco', [X[0] - 1.6, 3, -4.6], [X[1] + 1.6, 29.1, 4.6], PINK, { bottom: false });
  abox(out, 'stucco', [X[0], 3, -Z], [X[1], 29.1, Z], PINK, { bottom: false });
  for (const x of [-7.8, 7.8]) for (const z of [-7, 7]) turret(out, [MID + x, z], detail);
  // A pyramid of tiles with its corners cut away for the turrets.
  const A = 11.8,
    B = 10.3,
    a = 6.5,
    b = 5,
    y = 29.35,
    top = [MID, 33.7, 0];
  const plan = [[-a, B], [a, B], [a, b], [A, b], [A, -b], [a, -b], [a, -B], [-a, -B], [-a, -b], [-A, -b], [-A, b], [-a, b]];
  const at = ([x, z]) => [MID + x, 33.7 - 4.35 * Math.max(Math.abs(x) / A, Math.abs(z) / B), z];
  plan.forEach((p, i) => tri(out, 'tile', at(p), at(plan[(i + 1) % 12]), top, TILE));
  for (const [x0, z0, x1, z1, sides] of [[-a, -B, a, B, 'ns'], [-A, -b, A, b, 'ew']]) eave(out, [MID + x0, z0, MID + x1, z1], y, 2.3, detail, sides);
  for (const [i, p] of plan.entries()) {
    // The short returns beside the turrets.
    const q = plan[(i + 1) % 12];
    if (Math.abs(p[0]) === a && Math.abs(q[0]) === a && p[0] === q[0]) quad4(out, 'trim', [MID + p[0], y - 0.3, p[1]], [MID + q[0], y - 0.3, q[1]], at(q), at(p), DARK);
    if (p[1] === q[1] && Math.abs(p[1]) === b) quad4(out, 'trim', [MID + p[0], y - 0.3, p[1]], [MID + q[0], y - 0.3, q[1]], at(q), at(p), DARK);
  }
  if (detail > 1) lathe(out, 'tile', [MID, 0], [[33.5, 0.3, 0.3], [34.2, 0.12, 0.12], [34.6, 0, 0]], 6, HIPS);
  for (const [F, k] of [[south(Z), 1], [north(-Z), -1]]) {
    const u = MID * k,
      bays = [-4.8, -1.6, 1.6, 4.8].map((d) => u + d);
    fbox(out, 'trim', F, u - 6.35, u + 6.35, 22.6, 28.9, 0, 0.2, PALE, { bottom: true });
    const G = facade(F.P(0, 0, 0.2).filter((_, i) => i !== 1), F.along);
    for (const m of bays) {
      if (!detail) {
        flat(out, 'glass', G, m - 1.05, m + 1.05, 23.4, 27.6, 0.1, GLASS);
        flat(out, 'glass', F, m - 0.75, m + 0.75, 6.4, 21.9, 0.1, ROSE);
        continue;
      }
      // Loggia: a window, a pale panel and a glazed head under a round arch.
      pane(out, 'stucco', G, arch({ u: m, half: 1.2, low: 23.4, spring: 26.7, round: true }, pickN(detail, 2, 3, 6)), detail < 3 ? 0.04 : 0.015, PINK);
      if (detail > 1) band(out, 'trim', G, arch({ u: m, half: 1.2, low: 23.4, spring: 26.7, round: true }, pickN(detail, 2, 3, 6)), arch({ u: m, half: 1.42, low: 23.4, spring: 26.7, round: true }, pickN(detail, 2, 3, 6)), 0.16, CREAM);
      sash(out, G, m, 24.6, 1.6, 2, detail);
      pane(out, 'glass', G, arch({ u: m, half: 0.95, low: 26.3, spring: 26.7, round: true }, pickN(detail, 1, 2, 5)), 0.12, GLASS);
      rows(out, F, [m], [], FLOORS, detail);
    }
    if (!detail) continue;
    fbox(out, 'trim', F, u - 6.4, u + 6.4, 22.35, 23.35, 0, 0.75, PALE, { bottom: true });
    if (detail > 1) for (let i = 0; i < 12; i++) flat(out, 'glass', F, u - 6 + i, u - 5.4 + i, 22.65, 23.1, 0.81, CREAM);
    for (const y of FLOORS.slice(0, 4)) {
      const f = y + 2.0;
      if (f > 21.5) continue;
      fbox(out, 'trim', F, u - 2.9, u + 2.9, f, f + 0.22, 0, 1.25, PALE, { bottom: true });
      if (detail < 2) continue;
      fbox(out, 'trim', F, u - 2.9, u + 2.9, f + 1.05, f + 1.15, 1.13, 1.23, PINK, { bottom: true });
      for (let j = 0; j <= (detail > 2 ? 16 : 6); j++) flat(out, 'trim', F, u - 2.86 + (5.72 * j) / (detail > 2 ? 16 : 6) - 0.05, u - 2.86 + (5.72 * j) / (detail > 2 ? 16 : 6) + 0.05, f + 0.22, f + 1.05, 1.18, PINK);
    }
  }
  if (detail) for (const F of [east(X[1] + 1.6), west(X[0] - 1.6)]) rows(out, F, [-2.6, 0, 2.6], [], [27.3], detail);
}

/** The square lookout at the corner of the east wing. */
function lookout(out, detail) {
  const c = [30.7, 3.8],
    h = 2.6;
  abox(out, 'stucco', [c[0] - h, 18, c[1] - h], [c[0] + h, 27.9, c[1] + h], PINK, { bottom: false });
  const r = [c[0] - 3.9, c[1] - 4.1, c[0] + 3.9, c[1] + 4.1];
  eave(out, r, 28.1, 1.4, detail);
  hip(out, 'tile', r, 28.1, [c[0] - 0.02, c[1] - 0.02, c[0] + 0.02, c[1] + 0.02], 30, TILE, { top: false });
  if (detail) for (const F of [south(c[1] + h), north(c[1] - h), east(c[0] + h), west(c[0] - h)]) sash(out, F, F.along[0] ? c[0] * F.along[0] : c[1] * F.along[1], 26.6, 1.1, 1, detail);
}

/** A round-headed window of the ground floor, with a striped awning where the drive passes. */
function court(out, F, u, half, top, detail, { awning = false, low = 0.7 } = {}) {
  const steps = pickN(detail, 2, 3, 6);
  const o = arch({ u, half, low, spring: top - half, round: true }, steps);
  pane(out, 'glass', F, o, detail < 3 ? 0.1 : 0.04, GLASS);
  if (detail < 2) return awning && awn(out, F, u, half, top, detail);
  const e = arch({ u, half: half + 0.22, low, spring: top - half, round: true }, steps);
  band(out, 'trim', F, o, e, 0.16, PALE);
  if (detail > 2) {
    reveal(out, 'trim', F, e, e, 0, 0.16, PALE);
    reveal(out, 'trim', F, o, o, 0.16, 0.04, PALE);
    course(out, F, u - half - 0.4, u + half + 0.4, top - half - 0.12, top - half + 0.05, 0.22, PALE);
  }
  const n = detail > 2 ? 5 : 3;
  for (let i = 1; i < n; i++) flat(out, 'trim', F, u - half + (2 * half * i) / n - 0.05, u - half + (2 * half * i) / n + 0.05, low, top - half + (detail > 2 ? half * 0.7 : 0), 0.14, PALE);
  flat(out, 'trim', F, u - half, u + half, top - half - 0.1, top - half + 0.08, 0.15, PALE);
  if (awning) awn(out, F, u, half, top, detail);
}

function awn(out, F, u, half, top, detail) {
  const n = detail < 2 ? 1 : detail === 2 ? 5 : 9,
    r = half + 0.15,
    y = top - half - 0.05;
  const P = (t, k) => F.P(u - r * Math.cos(t), y + (top + 0.1 - y) * Math.sin(t) * (1 - k * 0.35), k ? 1.5 * Math.max(0.25, Math.sin(t)) : 0.12);
  // A quarter dome in gores, black and white, with a hanging edge.
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (i / n),
      b = Math.PI * ((i + 1) / n);
    const x = (t) => u - r * Math.cos(t);
    const c = i % 2 ? DARK : AWNING;
    const head = F.P(u, top + 0.15, 0.13);
    const p = F.P(x(a), y, 0.12 + 1.5 * Math.sin(a)),
      q = F.P(x(b), y, 0.12 + 1.5 * Math.sin(b));
    const p1 = F.P(u + (x(a) - u) * 0.72, y + (top - y) * 0.68, 0.12 + 1.05 * Math.sin(a)),
      q1 = F.P(u + (x(b) - u) * 0.72, y + (top - y) * 0.68, 0.12 + 1.05 * Math.sin(b));
    if (n === 1) {
      flat(out, 'trim', F, u - r, u + r, y - 0.2, top, 0.6, rgb('8f8c86'));
      break;
    }
    quad4(out, 'trim', p, q, q1, p1, c);
    tri(out, 'trim', p1, q1, head, c);
    quad4(out, 'trim', [p[0], y - 0.3, p[2]], [q[0], y - 0.3, q[2]], q, p, c);
  }
}

function groundFloor(out, detail) {
  // The low range round the court and beside the west wing.
  abox(out, 'stucco', [-51.4, -3.6, -10], [42.6, 5.55, 12], PINK, { bottom: false });
  const roof = (r, y, over, sides) => {
    const [x0, z0, x1, z1] = r;
    quad4(out, 'trim', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], FLAT);
    eave(out, r, y, over, detail, sides);
  };
  roof([-34, 5, 25, 13], 5.8, 1, 's');
  const F = south(12);
  if (detail) for (const d of [10, 14.9, 19.8, 24.6]) for (const s of [-1, 1]) court(out, F, MID + s * d, 1.55, 4.7, detail, { awning: true });
  // West wing: side range, end walls with Mission gables, round sun room on its terrace.
  abox(out, 'stucco', [-56.3, -3.6, 0.8], [-31.4, 5.7, 30.3], PINK, { bottom: false });
  flatTop(out, [-56.3, 0.8, -31.4, 30.3], 5.72);
  for (const u of [-53.9, -33.7]) {
    const G = south(30.3);
    const g = !detail ? [[u - 2.4, 6.8], [u, 8.6], [u + 2.4, 6.8]] : u < -40 ? mission(u + 0.2, 2.6, 6.5, 8.5, pickN(detail, 1, 2, 5)) : mission(u, 2.3, 6.5, 8.4, pickN(detail, 1, 2, 5));
    shaped(out, 'stucco', G, g, 5.6, -0.5, 0.12, PINK, PALE, detail);
    if (detail) court(out, G, u, 1.3, 4.4, detail, { low: 0.5 });
    if (detail > 1) course(out, G, u - 2.3, u + 2.3, 5.5, 5.75, 0.25, PALE);
  }
  if (detail) for (const [G, k] of [[west(-56.3), 1], [east(-31.4), -1]]) for (const z of k > 0 ? [4, 8.4, 12.8, 17.2, 21.6, 26] : [16.4, 21, 25.6]) court(out, G, z * k, 1.35, 4.5, detail, { awning: k < 0 });
  sunRoom(out, detail);
  veranda(out, detail);
  // East: the ballroom behind the pool terrace, and the kitchens.
  abox(out, 'stucco', [42.4, -3.6, -6.2], [77, 6.1, 13.6], PINK, { bottom: false });
  flatTop(out, [42.4, -6.2, 77, 13.6], 6.12);
  abox(out, 'stucco', [51.2, 6, -5], [72, 8.2, 4.2], CREAM, { bottom: false });
  flatTop(out, [51.2, -5, 72, 4.2], 8.22);
  abox(out, 'stucco', [72.2, -3.6, -5.6], [79.2, 5.4, 0.8], CREAM, { bottom: false });
  abox(out, 'stucco', [50, -4, -17.4], [63.4, 2.1, -6], CREAM, { bottom: false });
  if (detail) for (const x of [55.5, 60, 64.5, 69, 73.5]) court(out, south(13.6), x, 1.4, 4.7, detail);
  if (detail > 1) for (const [G, a, b, d] of [[south(13.6), 53, 77.1, 0], [east(77), -13.7, -1, 0]]) course(out, G, a, b, 5.6, 6.3, 0.3, PALE);
  // Entrance from the street behind.
  abox(out, 'stucco', [-12.2, -4, -16], [3, 4.5, -7], PINK, { bottom: false });
  flatTop(out, [-12.2, -16, 3, -7], 4.52);
  if (detail) {
    const N = north(-16);
    for (const d of [-4.6, 0, 4.6]) court(out, N, -MID + d, 1.4, 3, detail, { low: -2.2 });
    course(out, N, -3.2, 12.4, 4.1, 4.75, 0.35, PALE);
    for (const x of [-32, -27, -22, -17, 9, 14, 19, 24]) court(out, north(-10), -x, 1.2, 4, detail, { low: -0.4 });
  }
}
const flatTop = (out, [x0, z0, x1, z1], y) => quad4(out, 'trim', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], FLAT);

const bow = ([x, z], r, n) => Array.from({ length: n + 1 }, (_, i) => [x - r * Math.cos((Math.PI * i) / n), z + r * Math.sin((Math.PI * i) / n)]);

/** A half-round roof: its top, its dark edge and the soffit under it. */
function bowRoof(out, c, r, n, y, h, back) {
  const p = [...bow(c, r, n)];
  if (back) p.push([c[0] + r, back]), p.unshift([c[0] - r, back]);
  fan(out, 'trim', p.map(([x, z]) => [x, y, z]), FLAT);
  fan(out, 'trim', p.map(([x, z]) => [x, y - h, z]).reverse(), DARK);
  for (let i = 0; i + 1 < p.length; i++) quad4(out, 'trim', [p[i][0], y - h, p[i][1]], [p[i + 1][0], y - h, p[i + 1][1]], [p[i + 1][0], y, p[i + 1][1]], [p[i][0], y, p[i][1]], DARK);
}

function sunRoom(out, detail) {
  const c = [WINGS[0] - 0.2, 30],
    r = 8,
    n = detail ? 9 : 6;
  const p = bow(c, r, n);
  if (detail) for (const [k, y] of detail > 1 ? [[14, 0.12], [13.4, 0.3], [12.8, 0.48]] : [[13.4, 0.48]]) {
    const q = bow([c[0], 30], k, detail > 2 ? 18 : 9).map(([x, z]) => [x, z]);
    fan(out, 'trim', q.map(([x, z]) => [x, y, z]), STONE);
    for (let i = 0; i + 1 < q.length; i++) quad4(out, 'trim', [q[i][0], -1.2, q[i][1]], [q[i + 1][0], -1.2, q[i + 1][1]], [q[i + 1][0], y, q[i + 1][1]], [q[i][0], y, q[i][1]], STONE);
  }
  for (let i = 0; i < n; i++) {
    const F = wallFace(p[i], p[i + 1]),
      L = F.length;
    flat(out, 'trim', F, 0, L, -1.2, 5.7, 0, PALE);
    if (!detail) {
      flat(out, 'glass', F, 0.5, L - 0.5, 1.2, 4.6, 0.1, GLASS);
      continue;
    }
    for (const [a, b] of detail > 1 ? [[0.35, L / 2 - 0.12], [L / 2 + 0.12, L - 0.35]] : [[0.4, L - 0.4]]) {
      flat(out, 'glass', F, a, b, 1.2, 3.7, 0.06, GLASS);
      flat(out, 'glass', F, a, b, 3.95, 4.85, 0.06, GLASS);
      if (detail > 2) {
        for (let j = 1; j < 3; j++) flat(out, 'trim', F, a + ((b - a) * j) / 3 - 0.03, a + ((b - a) * j) / 3 + 0.03, 1.2, 4.85, 0.1, PALE);
        for (const y of [1.8, 2.45, 3.1]) flat(out, 'trim', F, a, b, y - 0.03, y + 0.03, 0.11, PALE);
      }
    }
    if (detail > 1) fbox(out, 'trim', F, -0.22, 0.22, -1.2, 5.6, -0.1, 0.22, PALE);
  }
  bowRoof(out, c, r + 1.5, detail > 2 ? 18 : 9, 6.0, 0.4);
}

function veranda(out, detail) {
  // The wide round porch: flat roof on white posts, dark glazing set back under it.
  const c = [WINGS[1], 30],
    n = detail ? 14 : 7,
    r = 15.6;
  bowRoof(out, c, 17.4, detail ? 28 : 8, 5.05, 0.5, 11.8);
  bowRoof(out, [c[0], 28.4], 9.8, detail ? 14 : 6, 5.95, 0.95);
  const p = [[c[0] - r, 11.8], [c[0] - r, 17.8], [c[0] - r, 23.9], ...bow(c, r, n), [c[0] + r, 23.9], [c[0] + r, 17.8], [c[0] + r, 11.8]];
  const q = p.map(([x, z]) => [c[0] + (x - c[0]) * 0.93, z > 30 ? 30 + (z - 30) * 0.93 : z]);
  for (let i = 0; i + 1 < p.length; i++) {
    const F = wallFace(q[i], q[i + 1]);
    flat(out, 'glass', F, 0, F.length, -1.2, 4.6, 0, SHADE);
    const G = wallFace(p[i], p[i + 1]);
    fbox(out, 'trim', G, 0, G.length, -1.2, 0.35, -1.1, 0, PALE);
    if (detail < 2) continue;
    if (detail > 2) for (const y of [0.9, 3.4]) flat(out, 'trim', F, 0, F.length, y, y + 0.12, 0.05, PALE);
    fbox(out, 'trim', G, -0.2, 0.2, 0.3, 4.6, -0.5, -0.1, PALE);
    if (detail > 2) fbox(out, 'trim', F, F.length / 2 - 0.05, F.length / 2 + 0.05, 0.35, 4.6, 0, 0.08, PALE);
  }
}

/** The pergola over the drive: pink piers, dark beams and slats, and the arched pediment on the wall behind. */
function pergola(out, detail) {
  const x0 = MID - 9.2,
    x1 = MID + 9.2,
    z0 = 12,
    z1 = 32.6;
  if (!detail) return abox(out, 'trim', [x0, 4.4, z0], [x1, 5.3, z1], DARK);
  const cols = [-8, -2.9, 2.9, 8].map((d) => MID + d),
    lines = [15.5, 23.6, 31.6];
  for (const x of cols) for (const z of lines) {
    abox(out, 'stucco', [x - 0.45, -1.2, z - 0.45], [x + 0.45, 4.2, z + 0.45], PINK, { bottom: false });
    if (detail > 1) abox(out, 'trim', [x - 0.55, 3.8, z - 0.55], [x + 0.55, 4.1, z + 0.55], PALE);
  }
  for (const x of cols) abox(out, 'trim', [x - 0.2, 4.2, z0], [x + 0.2, 4.7, z1], DARK);
  if (detail < 2) return abox(out, 'trim', [x0, 4.7, z0], [x1, 5.2, z1], DARK);
  const n = detail > 2 ? 26 : 13,
    w = detail > 2 ? 0.16 : 0.3;
  for (let i = 0; i <= n; i++) {
    const z = z0 + 0.4 + ((z1 - z0 - 0.8) * i) / n;
    abox(out, 'trim', [x0, 4.7, z - w / 2], [x1, 5.1, z + w / 2], DARK);
  }
  if (detail > 2) for (let i = 0; i <= 18; i++) {
    const x = x0 + 0.4 + ((x1 - x0 - 0.8) * i) / 18;
    abox(out, 'trim', [x - 0.06, 5.1, z0], [x + 0.06, 5.25, z1], DARK);
  }
  const F = south(12);
  shaped(out, 'trim', F, [[MID - 3, 5.8], ...quarter(8, 0, Math.PI).map((t) => [MID - 2.6 * Math.cos(t), 6.1 + 1.2 * Math.sin(t)]), [MID + 3, 5.8]], 5.6, 0.1, 0.9, PALE, PALE, 1);
  court(out, F, MID, 2.3, 4.1, detail, { low: 0 });
  for (const s of [-1, 1]) court(out, F, MID + s * 5, 1.2, 3.9, detail, { low: 0.3 });
}

function skyline(out) {
  build(out, 0);
}

function build(out, detail) {
  range(out, detail);
  for (const c of WINGS) wing(out, detail, c);
  middle(out, detail);
  lookout(out, detail);
  groundFloor(out, detail);
  pergola(out, detail);
}

const OVER = ['stucco', 'trim', 'tile', 'glass'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

