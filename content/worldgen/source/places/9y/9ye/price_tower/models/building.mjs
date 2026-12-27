/**
 * Price Tower, Bartlesville, Oklahoma (Frank Lloyd Wright, 1952-1956): nineteen storeys of offices and
 * apartments hung from four concrete fins that cross at the middle. Three quarters of the plan carry
 * horizontal copper louvres, the turned fourth carries vertical ones, and a copper spire stands on the north fin.
 *
 * Frame (footprint.json): the origin is the crossing of the fins, +X runs along Sixth Street to the east and -Z is the
 * drawings' north. Plans, storeys and elevations are read from the HABS sheets OK-67; points are written as [east, north]
 * of the drawings and turned into x, z by `at`. y = 0 is the paving. Four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const STUCCO = rgb('e2d5bf'),
  PALE = rgb('e9ddc9'),
  SHADE = rgb('c3b6a1');
const PATINA = rgb('7f9488'),
  BLADE = rgb('6a6d62'),
  FIN = rgb('72887c');
const GLASS = rgb('41484a'),
  FAR = rgb('43504b'),
  FRAME = rgb('a9aca8'),
  ROOF = rgb('85605a'),
  DECK = rgb('a59a8c');
const OVER = ['copper', 'stucco', 'glass'];

const at = (list) => list.map(([e, n]) => [e, -n]);
// The tower's outline, counterclockwise: three quadrants, the turned fourth, three bays and the stair.
const NE = at([[6.74, 2.12], [2.66, 9.13], [0.1, 7.7]]),
  NW = at([[-2.28, 6.47], [-9.24, 2.5], [-8.2, 0.1]]),
  SE = at([[2.39, -6.74], [9.35, -2.7], [8, -0.27]]),
  SW = at([[-6.68, -2.45], [-6.68, -8.1], [0, -8.04]]);
const BAY_N = at([[0.1, 7.7], [-0.92, 8.15], [-2.34, 7.34], [-2.28, 6.47]]),
  BAY_W = at([[-8.2, 0.1], [-8.53, -1.25], [-7.88, -2.5], [-6.68, -2.45]]),
  BAY_S = at([[0, -8.04], [0.8, -8.6], [2.39, -7.6], [2.39, -6.74]]),
  STAIR = at([[8, -0.27], [9.35, 2.17], [6.74, 2.12]]);
const RING = [...STAIR, ...NE.slice(1), ...BAY_N.slice(1), ...NW.slice(1), ...BAY_W.slice(1), ...SW.slice(1), ...BAY_S.slice(1), SE[1]];

const SOFFIT = 5.9,
  F3 = 7.505, // sills of the third floor
  FLOOR = 2.743,
  PANE = 1.753;
const sill = (k) => F3 + FLOOR * k; // k = 0 is the third floor
const DECK16 = sill(13),
  LIVING = 51.5, // terrace over the turned quarter
  TOP = 57,
  CROWN = 58.2,
  SPIRE = 65.8;
const CANOPY = [2.34, 3.25],
  LOW = 6.6;
/** A flat patch on a wall, `d` proud of it. */
function flat(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}

/** A path moved `d` outward (to the right of its direction seen from above), with mitred corners. */
function moved(path, d, closed = false) {
  const n = path.length,
    normal = (a, b) => wallFace(a, b).normal;
  return path.map((p, i) => {
    const before = i > 0 || closed ? normal(path[(i + n - 1) % n], p) : null,
      after = i < n - 1 || closed ? normal(p, path[(i + 1) % n]) : null;
    const a = before ?? after,
      b = after ?? before,
      k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

/** A strip along a path whose section is [[out, y], ...], counterclockwise from its lower wall edge. */
function strip(out, slot, path, section, color, { closed = false, ends = true } = {}) {
  const lines = section.map(([d]) => moved(path, d, closed)),
    count = closed ? path.length : path.length - 1;
  const P = (s, i) => [lines[s][i % path.length][0], section[s][1], lines[s][i % path.length][1]];
  for (let i = 0; i < count; i++)
    for (let s = 0; s + 1 < section.length; s++) quad4(out, slot, P(s, i), P(s, i + 1), P(s + 1, i + 1), P(s + 1, i), color);
  if (closed || !ends) return;
  const e = path.length - 1;
  fan(out, slot, section.map((_, s) => P(s, 0)).reverse(), color);
  fan(out, slot, section.map((_, s) => P(s, e)), color);
}

/** A band of wall `d` proud of the path. */
const band = (out, slot, path, y0, y1, d, color, ends) => ends === 'flat' ? strip(out, slot, path, [[d, y0], [d, y1]], color, { ends: false }) : strip(out, slot, path, [[0, y0], [d, y0], [d, y1], [0, y1]], color, { ends });

/** A louvre blade: thin outside, thick at the wall. */
const blade = (out, path, y, h, d, color) => strip(out, 'copper', path, [[0, y], [d, y], [d, y + h * 0.35], [0, y + h]], color);

/** Upright copper blades on a wall, turned in plan by `skew`. */
function uprights(out, F, u0, u1, y0, y1, pitch, { deep = 0.5, thick = 0.1, skew = 0.25, from = 0 } = {}, color = FIN) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n,
      ring = [[u - thick / 2, from], [u + thick / 2, from], [u + thick / 2 + skew, from + deep], [u - thick / 2 + skew, from + deep]].map(([a, d]) => {
        const p = F.P(a, 0, d);
        return [p[0], p[2]];
      });
    extrude(out, 'copper', ring, y0, y1, color, { bottom: true });
  }
}

/** The three quarters with horizontal louvres. */
function quarter(out, path, detail) {
  for (let k = 0; k < 13; k++) {
    const y = sill(k),
      copper = k % 2 === 0;
    if (detail === 0) {
      if (!copper) band(out, 'stucco', path, y + PANE - 0.1, y + FLOOR + 0.1, 0.2, STUCCO, 'flat');
      continue;
    }
    band(out, copper ? 'copper' : 'stucco', path, y + PANE, y + FLOOR, 0.14, copper ? PATINA : STUCCO, detail > 1);
    if (detail === 1) blade(out, path, y + 0.75, 0.5, 0.7, BLADE);
    else for (const h of detail === 2 ? [0.35, 1.3] : [0.18, 0.78, 1.4]) blade(out, path, y + h, detail === 2 ? 0.34 : 0.27, 0.74, BLADE);
    if (detail === 3)
      for (let i = 0; i + 1 < path.length; i++) {
        const F = wallFace(path[i], path[i + 1]),
          n = Math.round(F.length / 1.5);
        for (let j = 1; j < n; j++) flat(out, 'stucco', F, (F.length * j) / n - 0.05, (F.length * j) / n + 0.05, y, y + PANE, 0.05, FRAME);
      }
  }
  // Pivoting blades round the open sixteenth floor.
  if (detail < 2) band(out, 'copper', path, DECK16 - 0.3, DECK16 + 2.84, 0.3, FIN);
  else
    for (let i = 0; i + 1 < path.length; i++) {
      const F = wallFace(path[i], path[i + 1]);
      uprights(out, F, 0.15, F.length - 0.35, DECK16 - 0.3, DECK16 + 2.84, detail === 2 ? 0.95 : 0.62, { deep: 0.3, thick: 0.09, skew: detail === 2 ? 0.55 : 0.4, from: 0.1 });
    }
  if (detail > 1) band(out, 'copper', path, DECK16, DECK16 + 0.55, 0.12, PATINA);
}

/** A bathroom or kitchen bay: copper between white bands. */
function bay(out, path, floors, detail) {
  const top = sill(floors);
  if (detail > 0) band(out, 'stucco', path, CANOPY[1], F3, 0.14, STUCCO);
  if (detail === 0) return band(out, 'copper', path, F3, top, 0.06, PATINA);
  band(out, 'copper', path, F3, top, 0.06, PATINA);
  for (let k = 0; k < floors; k++) {
    band(out, 'stucco', path, sill(k) + PANE, sill(k + 1), 0.18, STUCCO, detail > 1);
    if (detail < 3) continue;
    const F = wallFace(path[1], path[2]);
    flat(out, 'glass', F, F.length / 2 - 0.32, F.length / 2 + 0.32, sill(k) + 0.5, sill(k) + 1.35, 0.13, GLASS);
    band(out, 'copper', path, sill(k) + 0.26, sill(k) + 0.33, 0.12, BLADE);
    band(out, 'copper', path, sill(k) + 1.5, sill(k) + 1.57, 0.12, BLADE);
  }
}

/** The turned quarter: two-storey glass behind upright blades. */
function turned(out, detail) {
  const [a, b, c] = SW,
    W = wallFace(a, b),
    S = wallFace(b, c);
  for (let k = 1; k < 15; k += 2) band(out, 'stucco', SW, sill(k) + PANE, sill(k + 1), 0.16, STUCCO, detail === 0 ? 'flat' : detail > 1);
  band(out, 'stucco', SW, sill(15) + PANE, LIVING, 0.5, STUCCO);
  if (detail === 0) return;
  const pitch = [3.2, 1.9, 0.95, 0.76][detail],
    opts = detail < 2 ? { deep: 0.5, thick: 0.24, skew: 0.2 } : { deep: 0.52, thick: 0.1, skew: 0.3 };
  uprights(out, W, 0.12, W.length - 0.4, F3 - 0.15, sill(15) + PANE, detail === 3 ? 0.7 : pitch, opts);
  uprights(out, S, 0.12, S.length - 0.35, F3 - 0.15, sill(15) + PANE, pitch, opts);
  if (detail > 0) // small three-cornered balconies of the upper levels
    for (let k = 0; k < 16; k += 2) extrude(out, 'copper', at([[-3.3, -8], [-2.39, -9.35], [0.1, -8]]), sill(k) + PANE, sill(k + 1), PATINA, { bottom: true });
  if (detail === 3)
    for (let k = 0; k < 16; k += 2)
      for (const F of [W, S]) flat(out, 'copper', F, 0, F.length, sill(k) + PANE + 0.35, sill(k) + PANE + 0.65, 0.06, PATINA);
}

/** The open stair on the east: a leaning parapet for every flight. */
function stair(out, detail) {
  band(out, 'stucco', STAIR, F3, DECK16, 0.04, SHADE);
  const [a, b, c] = moved(STAIR, 0.16),
    lift = 0.36;
  for (let k = -1; k < 17; k++) {
    const y0 = k < 0 ? LOW - 0.2 : sill(k) - 0.05,
      y1 = sill(k) + PANE,
      P = (p, y, up) => [p[0], y + up, p[1]];
    const lo = [P(a, y0, 0), P(b, y0, lift), P(c, y0, 0.05)],
      hi = [P(a, y1, 0), P(b, y1, lift), P(c, y1, 0.05)];
    if (detail === 0 && k % 3) continue;
    quad4(out, 'stucco', lo[0], lo[1], hi[1], hi[0], PALE);
    quad4(out, 'stucco', lo[1], lo[2], hi[2], hi[1], PALE);
    fan(out, 'stucco', hi, PALE);
    fan(out, 'stucco', lo.slice().reverse(), SHADE);
    quad4(out, 'stucco', lo[2], lo[0], hi[0], hi[2], SHADE);
  }
}

/** Everything above the sixteenth floor: the fins run on, with the offices, balconies and copper crown between them. */
function crown(out, detail) {
  const both = [1, -1];
  extrude(out, 'glass', at([[-0.1, 0.1], [-6.68, 0.1], [-6.68, -8.1], [-0.1, -8.04]]), DECK16 - 0.1, LIVING - 0.35, detail ? GLASS : FAR, { topSlot: 'roof', topColor: DECK });
  extrude(out, 'glass', at([[-3.75, 0.1], [-3.75, -0.8], [-1.9, -3.8], [-0.1, -3.8], [-0.1, 0.1]]), LIVING - 0.4, 54.2, GLASS);
  extrude(out, 'copper', at([[-3.95, 0.1], [-3.95, -0.9], [-2, -4], [-0.1, -4], [-0.1, 0.1]]), 54.2, CROWN, PATINA, { bottom: true, topSlot: 'roof', topColor: DECK });
  for (const s of both) {
    const q = (list) => at(list.map(([e, n]) => [e * s, n * s]));
    extrude(out, 'stucco', q([[0.1, 0.1], [0.1, 4], [-3, 2.3], [-3.4, 0.1]]), DECK16 - 0.1, TOP - 0.3, SHADE, { topSlot: 'roof', topColor: DECK });
    const glazed = q([[-0.55, 3.75], [-3.05, 2.33]]),
      F = wallFace(...glazed);
    fbox(out, 'glass', F, 0, F.length, DECK16, 53.3, -0.5, 0.12, GLASS);
    fbox(out, 'copper', F, -0.1, F.length + 0.1, 53.3, CROWN, -2.4, 0.3, PATINA, { bottom: true });
    if (detail > 0)
      for (const [y, slot, color] of [[sill(14) + PANE, 'copper', PATINA], [sill(15) + PANE, 'stucco', STUCCO]]) extrude(out, slot, q([[0, 5.2], [-3.5, 3.3], [-3.2, 2.2], [0, 3.9]]), y, y + 0.99, color, { bottom: true });
    if (detail > 1) uprights(out, F, 0.62, F.length - 0.62, DECK16, CROWN, 0.6, { deep: 0.3, thick: 0.08, skew: 0, from: 0.1 }, BLADE);
    if (detail === 3) for (let y = DECK16 + 0.9; y < 53; y += FLOOR / 2) flat(out, 'stucco', F, 0, F.length, y, y + 0.08, 0.16, FRAME);
  }
  // The stair and lift head on the north-east.
  extrude(out, 'stucco', at([[0.1, -0.1], [8, -0.1], [8, 2], [2.1, 2], [0.1, 5]]), DECK16 - 0.1, 53.4, STUCCO, { topSlot: 'roof', topColor: DECK });
  const G = wallFace(...at([[1.9, 2.35], [0.5, 4.7]]));
  fbox(out, 'glass', G, 0.2, G.length - 0.2, DECK16, 53.3, -0.4, 0.14, GLASS);
  if (detail > 1) uprights(out, G, 0.6, G.length - 0.6, DECK16, 53.6, 1.2, { deep: 0.3, thick: 0.08, skew: 0, from: 0.1 }, BLADE);
  // Four fins.
  const fin = (e0, e1, n0, n1, y0, y1) => abox(out, 'stucco', [e0, y0, -n1], [e1, y1, -n0], PALE, { bottom: true });
  fin(0, 0.32, 0, 5.45, DECK16 - 0.2, TOP);
  fin(-0.32, 0, -7.85, 0, DECK16 - 0.2, TOP);
  fin(-7.75, 0, 0, 0.32, DECK16 - 0.2, TOP);
  fin(0, 8.15, -0.32, 0, DECK16 - 0.2, TOP);
  abox(out, 'copper', [0.02, DECK16 - 0.3, -5.95], [0.44, SPIRE, -5.5], FIN);
  if (detail > 1) for (let y = 47; y < SPIRE; y += detail === 3 ? 1.2 : 2.4) abox(out, 'copper', [-0.03, y, -6], [0.49, y + 0.12, -5.45], BLADE);
}

/** Lobby, entrances and the feet of the fins under the tower. */
function feet(out, detail) {
  if (detail === 0) return extrude(out, 'stucco', at([[-8, -0.3], [-1, -3], [-0.3, -8], [0.3, -8], [2, -3], [8, -0.3], [2, 3], [0.3, 8], [-2.4, 6]]), -1.2, SOFFIT + 0.1, SHADE, { top: false });
  const screens = [
    [[-2.4, 0.2], [0, 0.2], [0, 6.8], [-2.4, 6]],
    [[-5.9, 0], [-4.65, -2.2], [-1.6, -2.2], [-0.2, -3.2], [-0.2, 0]],
    [[0, -5.5], [2.2, -4.2], [2.2, 0], [0, 0]],
  ];
  for (const s of screens) {
    const ring = outwardRing(at(s));
    extrude(out, 'glass', ring, -1.2, SOFFIT + 0.1, GLASS, { top: false });
    if (detail < 2) continue;
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      if (F.length < 1.2) continue;
      const n = Math.max(1, Math.round(F.length / 0.9));
      for (let j = 0; j <= n; j++) flat(out, 'stucco', F, Math.max(0, (F.length * j) / n - 0.05), Math.min(F.length, (F.length * j) / n + 0.05), 0, SOFFIT, 0.06, FRAME);
      if (detail === 3) for (const y of [0.05, 1.2, 2.4, 3.4, 4.6]) flat(out, 'stucco', F, 0, F.length, y, y + 0.09, 0.07, FRAME);
    }
  }
  // The fins widen into wedges at the ground.
  const foot = (list) => extrude(out, 'stucco', at(list), -1.4, SOFFIT + 0.2, STUCCO, { top: false });
  foot([[-8.1, 0], [-3.2, 0], [-2.3, 1.6], [-2.4, 0.9], [-3, 0.35], [-8.1, 0.35]].filter((_, i) => i !== 3));
  foot([[0, 7.95], [0.35, 7.95], [0.35, 3.2], [1.9, 2.2], [0, 0.5]]);
  foot([[-0.35, -8], [0, -8], [0, -0.5], [-1.9, -2.3], [-0.35, -3.3]]);
  foot([[3.2, 0], [8.2, 0], [8.2, -0.35], [3.2, -0.35], [2.2, -1.6]]);
  // Ends of the fins between the quadrants.
  const end = (e0, e1, n0, n1, y1) => abox(out, 'stucco', [e0, SOFFIT, -n1], [e1, y1, -n0], PALE, { bottom: true });
  end(-0.02, 0.34, 0, 8.02, DECK16);
  end(-0.34, 0.02, -8.34, 0, LIVING);
  end(-8.5, 0, -0.02, 0.34, DECK16);
}

/** The two-storey wing with its canopies and car ports. */
function wing(out, detail) {
  const ring = outwardRing(at([[9.4, 2.2], [18.3, 2.3], [19.9, 0], [29.6, 0], [29.6, 28.6], [18.4, 28.6], [18.8, 17.6], [12, 13.8], [9.3, 12], [5.2, 10], [4.9, 8.8], [3.4, 7.6], [0.3, 7.6], [0.3, 2.2]]));
  const kitchen = outwardRing(at([[19.8, 0.2], [22.2, -3.8], [28.1, -3.8], [28.1, 0.2]]));
  for (const r of [ring, kitchen]) {
    if (detail === 0) {
      extrude(out, 'stucco', r, -1.2, LOW - 0.2, STUCCO, { topSlot: 'roof', topColor: ROOF });
      continue;
    }
    extrude(out, 'stucco', r, -1.2, LOW - 0.45, STUCCO, { topSlot: 'roof', topColor: ROOF });
    extrude(out, 'stucco', r, LOW - 0.6, LOW, STUCCO, { holes: [moved(r, -0.38, true)], topColor: PALE });
  }
  if (detail > 0) extrude(out, 'stucco', at([[18.2, 0.4], [18.9, -1.2], [20.5, -1.2], [24.2, -7.6], [25.2, -7.9], [25.2, -9.3], [28.05, -9.3], [28.05, 0.4]]), -1.2, CANOPY[0] + 0.1, STUCCO, { top: false });
  if (detail > 0) extrude(out, 'glass', at([[10.3, 2.6], [10.3, 0], [18.4, 0], [18.4, 2.6]]), -1.2, CANOPY[0] + 0.1, GLASS, { top: false });
  // Roof slabs over the entrance, the garden front and both car ports.
  const slab = (list, detailTop = DECK) => extrude(out, 'stucco', at(list), CANOPY[0], CANOPY[1], STUCCO, { bottom: true, topSlot: 'roof', topColor: detailTop });
  slab([[-2.3, 11.4], [4.3, 11.4], [18.85, 19.9], [18.85, 17.4], [9.5, 11.8], [5.4, 9.8], [0.2, 7.4], [-2.3, 7.4]]);
  slab([[6.46, -11.5], [22.3, -11.5], [24.4, -7.9], [22.1, -3.7], [28.12, -3.7], [28.12, -16.6], [6.46, -16.6]]);
  slab([[-10.4, 22.6], [18.7, 22.6], [18.7, 27.9], [-10.4, 27.9]]);
  slab([[9.2, -0.2], [18.6, -0.2], [18.6, 2.5], [9.2, 2.5]], rgb('6f7d55'));
  if (detail > 0) abox(out, 'stucco', [29.4, -1.2, -24.5], [33.2, 2.5, -18.5], STUCCO, { bottom: false });
  if (detail === 0) return;
  // Copper planter over the door, louvres and copper parapet of the garden front.
  extrude(out, 'copper', at([[-2.38, 8.3], [-0.1, 8.3], [-0.1, 11.48], [-2.38, 11.48]]), CANOPY[1] - 0.3, 4.15, PATINA, { bottom: true });
  const front = at([[18.75, 17.55], [12, 13.8], [9.3, 12]]);
  band(out, 'glass', front, CANOPY[1], 6.05, 0.1, GLASS);
  band(out, 'copper', front, CANOPY[1], 4.2, 0.18, PATINA);
  for (const y of detail === 3 ? [4.5, 5.05, 5.6] : [4.55, 5.4]) blade(out, front, y, 0.28, 0.72, BLADE);
  // Piers of the car ports: leaning walls on the outside, tapered copper posts inside.
  const wall = (e, n, de, dn) => {
    const F = wallFace(...at([[e, n], [e + de, n + dn]]));
    fbox(out, 'stucco', F, 0, F.length, -1.2, CANOPY[0] + 0.1, -0.18, 0.18, STUCCO);
  };
  for (let i = 0; i < 5; i++) wall(-7 + i * 5.27, 27.7, -0.95, -1.6);
  extrude(out, 'stucco', at([[-9.2, 26.2], [-7.6, 26.2], [-9.2, 23.5]]), -1.2, CANOPY[0] + 0.1, STUCCO, { top: false });
  for (const e of [10.4, 15.6, 20.9, 26]) wall(e, -16.5, -0.95, 1.6);
  extrude(out, 'stucco', at([[8, -12.4], [9.6, -15.1], [8, -15.1]]), -1.2, CANOPY[0] + 0.1, STUCCO, { top: false });
  const post = (e, n) => lathe(out, 'copper', [e, -n], [[-0.5, 0.14, 0.14], [CANOPY[0] + 0.05, 0.3, 0.3]], detail === 3 ? 6 : 4, FIN, { capTop: false });
  for (let i = 0; i < 5; i++) post(-3.8 + i * 5.27, 24.4);
  for (const e of [13.3, 18.6, 23.9]) post(e, -12.6);
  // Slit windows of the kitchen block, doors and shop front.
  const slits = (a, b, n, y0, y1, u0, u1) => {
    const F = wallFace(...at([a, b]));
    for (let i = 0; i < n; i++) flat(out, 'glass', F, u0 + ((u1 - u0) * (i + 0.5)) / n - 0.13, u0 + ((u1 - u0) * (i + 0.5)) / n + 0.13, y0, y1, 0.12, GLASS);
  };
  if (detail > 1) {
    slits([19.9, 0], [22.2, -3.8], 5, 3.7, 5.6, 0.4, 4);
    slits([28.1, -3.8], [28.1, 0.1], 8, 3.6, 5.5, 0.2, 3.7);
    const F = wallFace(...at([[10.3, 0], [18.4, 0]]));
    for (let u = 0.05; u < F.length; u += 1.15) flat(out, 'stucco', F, u, u + 0.1, 0, CANOPY[0], 0.06, FRAME);
    flat(out, 'stucco', F, 0, F.length, 1.9, 2, 0.07, FRAME);
  }
  // Skylight and plant on the roof.
  extrude(out, 'glass', at([[17.8, 11.9], [19.8, 8.4], [23.6, 8.4], [23.6, 14.6], [21, 16]]), LOW - 0.5, LOW + 0.5, rgb('b7bdbb'));
  abox(out, 'stucco', [8.2, LOW - 0.5, -8.3], [9.6, LOW + 0.9, -6.6], SHADE, { bottom: false });
  if (detail > 1) lathe(out, 'copper', [11.4, -6.2], [[LOW - 0.5, 0.35, 0.35], [LOW + 1.9, 0.35, 0.35]], 10, rgb('5a5a55'));
}

function build(out, detail) {
  extrude(out, 'glass', RING, SOFFIT + 0.2, DECK16, detail ? GLASS : FAR, { topSlot: 'roof', topColor: DECK });
  if (detail > 0) strip(out, 'stucco', RING, [[-0.05, SOFFIT], [0.16, SOFFIT], [0.16, F3], [-0.05, F3]], STUCCO, { closed: true });
  extrude(out, 'stucco', moved(RING, detail ? -0.02 : 0.15, true), SOFFIT, detail ? SOFFIT + 0.3 : F3, STUCCO, { top: false, bottom: true });
  for (const path of [NE, NW, SE]) quarter(out, path, detail);
  bay(out, BAY_N, 13, detail);
  bay(out, BAY_S, 13, detail);
  // The west bay climbs two floors higher; carry its walls past the sixteenth floor.
  extrude(out, 'copper', [...BAY_W, ...at([[-6.6, 0.1]])], DECK16 - 0.1, sill(15), PATINA, { topSlot: 'roof', topColor: DECK });
  bay(out, BAY_W, 15, detail);
  turned(out, detail);
  stair(out, detail);
  crown(out, detail);
  feet(out, detail);
  wing(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const LAYERS = { over: OVER };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), LAYERS);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), LAYERS);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), LAYERS);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), LAYERS);
