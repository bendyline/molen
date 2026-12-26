/**
 * Gate Tower Building, Osaka (Azusa Sekkei, 1992): a round office tower of 16 storeys in grey granite with bands
 * of windows, and the Umeda exit ramp of the Hanshin Expressway passing through its fifth to seventh storeys in a
 * tube that touches it nowhere. A heliport stands on a funnel over the crown, a lift shaft against the south-east.
 *
 * Frame (footprint.json): origin in the middle of the mapped circle, +X east, +Z south, Y = 0 the street. The
 * tower is a polygon of 22 sides, counted in photographs. Heights are scaled between the published 71.9 m of the
 * heliport and an even storey of 3.51 m on a telephoto picture from the north. The ramp follows its mapped line.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, quad4, rgb, tower, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.75 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18, metallic: 0.1 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const GRANITE = rgb('b4b1aa'),
  GRANITE2 = rgb('acaaa4'),
  JOINT = rgb('86837d'),
  CROWN = rgb('cbc8c0'),
  FRAME = rgb('bdb9b1'),
  GLASS = rgb('3f5866'),
  GLASS2 = rgb('6f8c98'),
  LOUVRE = rgb('3a3836'),
  LINING = rgb('8d7d69'),
  DARK = rgb('2b2b2b'),
  SLATS = rgb('4b443f'),
  RIM = rgb('5d7370'),
  PAD = rgb('d2c8b6'),
  MARK = rgb('c6b48f'),
  RED = rgb('b83a3f'),
  WHITE = rgb('e6e5e0'),
  PANEL = rgb('cfd0cb'),
  STRIPE = rgb('7f9d8d'),
  GIRDER = rgb('a4a99d'),
  SOFFIT = rgb('979a8d'),
  CLAD = rgb('c3c4c2'),
  LINE = rgb('8f9290'),
  FENCE = rgb('55524e'),
  ASPHALT = rgb('5d5f61'),
  TUBE = rgb('3b3a38'),
  LAMP = rgb('e08a3c'),
  CONCRETE = rgb('a5a29b'),
  CLADDING = rgb('a9a5a1'),
  STEEL = rgb('b9b1a6');

const pick = (detail, ...v) => v[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scatter = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + 4.1) * 43758.5453;
  return v - Math.floor(v);
};
const flat = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

// ---------------------------------------------------------------- the tower
const N = 22,
  R = 12.08,
  FOOT = -1.5,
  STOREY = 3.51,
  row = (n) => 12.45 + STOREY * (n - 3), // middle of a storey's windows
  HALF = 0.62,
  SOFFIT_Y = 9.45, // over the entrance
  O0 = 18.4, // the opening for the ramp
  O1 = 27.4,
  SLOT = 60.6,
  TOP = 66.4,
  PADTOP = 71.9;
const azimuth = (i) => ((22.5 + (360 / N) * i) * Math.PI) / 180;
/** Corner i of the polygon, clockwise from north-north-east; the openings lie between 0 and 4 and between 11 and 15. */
const corner = (i, r = R) => [r * Math.sin(azimuth(i)), -r * Math.cos(azimuth(i))];
const V = range(N).map((i) => corner(i));
const side = (i, r = R) => wallFace(corner(i + 1, r), corner(i, r));
const inOpening = (i) => i < 4 || (i >= 11 && i < 15);
const louvred = (i) => i === 4 || i === 5 || i === 20 || i === 21 || i === 9 || i === 10 || i === 15 || i === 16;
const behindShaft = (i) => i === 6 || i === 7;

/** Pieces of wall of one side, from below: [y0, y1]. */
function wallParts(i) {
  const cuts = [];
  for (let n = 3; n <= 16; n++) {
    if (n >= 5 && n <= 7 && inOpening(i)) continue;
    cuts.push([row(n) - HALF, row(n) + HALF]);
  }
  if (inOpening(i)) cuts.push([O0, O1]);
  cuts.sort((a, b) => a[0] - b[0]);
  const parts = [];
  let y = i < 4 ? SOFFIT_Y : FOOT;
  for (const [a, b] of cuts) {
    parts.push([y, a]);
    y = b;
  }
  parts.push([y, SLOT - 0.35]);
  return parts;
}

function drum(out, detail) {
  for (const i of range(N)) {
    if (behindShaft(i)) {
      if (detail) flat(out, 'granite', side(i), 0, side(i).length, FOOT, TOP, 0, GRANITE);
      continue;
    }
    const F = side(i),
      L = F.length;
    if (detail < 2) {
      const zones = inOpening(i) ? [[i < 4 && detail ? SOFFIT_Y : FOOT, O0], [O1, SLOT - 0.35]] : [[FOOT, SLOT - 0.35]];
      for (const [a, b] of zones) flat(out, 'granite', F, 0, L, a, b, 0, GRANITE);
      if (detail === 0) {
        // Every third band, taller and softer, stands for the storeys from far away.
        for (let n = 4; n <= 16; n += 3) {
          if (n === 7) continue;
          flat(out, 'glass', F, 0, L, row(n) - 1.5, row(n) + 1.5, 0.12, mix(GRANITE, GLASS, 0.6));
        }
        continue;
      }
      for (let n = 3; n <= 16; n++) {
        const open = n >= 5 && n <= 7;
        if (open && inOpening(i)) continue;
        flat(out, 'glass', F, 0.05, L - 0.05, row(n) - HALF, row(n) + HALF, 0.1, open && louvred(i) ? LOUVRE : scatter(i, n) > 0.75 ? GLASS2 : GLASS);
      }
    } else {
      for (const [a, b] of wallParts(i)) {
        flat(out, 'granite', F, 0, L, a, b, 0, Math.round(a * 3 + i) % 3 ? GRANITE : GRANITE2);
        if (detail < 3) continue;
        // Joints of the granite slabs.
        const e = 0.012,
          t = 0.018;
        if (b - a > 1.6 && b - a < 3) for (const k of [1, 2]) flat(out, 'granite', F, 0, L, a + ((b - a) * k) / 3 - t, a + ((b - a) * k) / 3 + t, e, JOINT);
        else if (b - a >= 3) for (let y = a + 0.75; y < b - 0.3; y += 0.75) flat(out, 'granite', F, 0, L, y - t, y + t, e, JOINT);
        for (const k of [1, 2, 3]) flat(out, 'granite', F, (L * k) / 4 - t, (L * k) / 4 + t, a, b, e, JOINT);
        flat(out, 'granite', F, 0, 0.03, a, b, e, JOINT);
      }
      for (let n = 3; n <= 16; n++) {
        const open = n >= 5 && n <= 7;
        if (open && inOpening(i)) continue;
        const y0 = row(n) - HALF,
          y1 = row(n) + HALF,
          shut = open && louvred(i),
          deep = detail === 3 ? 0.14 : 0.08,
          v = scatter(i, n);
        const color = shut ? LOUVRE : mix(GLASS, GLASS2, v > 0.8 ? 1 : v * 0.5);
        // The pane, set back between its reveals.
        flat(out, 'glass', F, 0, L, y0, y1, -deep, color);
        quad4(out, 'steel', F.P(0, y0, 0), F.P(L, y0, 0), F.P(L, y0, -deep), F.P(0, y0, -deep), FRAME);
        quad4(out, 'steel', F.P(0, y1, -deep), F.P(L, y1, -deep), F.P(L, y1, 0), F.P(0, y1, 0), JOINT);
        // Upright frames where two sides meet, sill and the dark strip of the blind box.
        for (const [a, b] of [[0, 0.07], [L - 0.07, L]]) fbox(out, 'steel', F, a, b, y0, y1, -deep, 0.01, FRAME);
        if (detail < 3) continue;
        fbox(out, 'steel', F, 0, L, y0 - 0.02, y0 + 0.06, -deep, 0.03, FRAME);
        flat(out, 'granite', F, 0.45, L - 0.45, y1 + 0.05, y1 + 0.2, 0.02, JOINT);
        if (shut) for (const k of range(4)) fbox(out, 'steel', F, 0.07, L - 0.07, y0 + 0.2 + k * 0.27, y0 + 0.26 + k * 0.27, -deep, -deep + 0.07, rgb('57524d'));
      }
    }
  }
  // Crown: a dark slot, then tall pale panels. From far away the slot is a dark band on the wall.
  const low = corner(0, R - 0.35)[0];
  if (detail) tower(out, 'steel', [0, 0], R - 0.3, N, SLOT - 0.4, SLOT + 0.4, DARK, { rotation: turn, top: false });
  else for (const i of range(N)) flat(out, 'steel', side(i), 0, side(i).length, SLOT - 0.35, SLOT + 0.3, 0, DARK);
  for (const i of range(N)) {
    const F = side(i);
    flat(out, 'steel', F, 0, F.length, SLOT + 0.3, TOP, 0, CROWN);
    if (detail > 1) {
      quad4(out, 'steel', F.P(0, SLOT + 0.3, -0.3), F.P(F.length, SLOT + 0.3, -0.3), F.P(F.length, SLOT + 0.3, 0), F.P(0, SLOT + 0.3, 0), DARK);
      quad4(out, 'granite', F.P(0, SLOT - 0.35, 0), F.P(F.length, SLOT - 0.35, 0), F.P(F.length, SLOT - 0.35, -0.3), F.P(0, SLOT - 0.35, -0.3), GRANITE2);
      flat(out, 'steel', F, 0, 0.05, SLOT + 0.3, TOP, 0.015, LINE);
      if (detail === 3) flat(out, 'steel', F, 0, F.length, SLOT + 1.05, SLOT + 1.1, 0.015, LINE);
    }
  }
  return low;
}
/** Turn of tower() that puts its corners on ours: its angle runs from +X towards +Z. */
const turn = azimuth(0) - Math.PI / 2;

/** The way through the building: floor, ceiling and two walls between the openings. */
function passage(out, detail) {
  const hull = [0, 1, 2, 3, 4, 11, 12, 13, 14, 15].map((i) => V[i]);
  // Clockwise from above: reversed for a face that looks up.
  fan(out, 'concrete', hull.slice().reverse().map(([x, z]) => [x, O0, z]), mix(LINING, DARK, 0.25));
  fan(out, 'concrete', hull.map(([x, z]) => [x, O1, z]), mix(LINING, DARK, 0.15));
  for (const F of [wallFace(V[0], V[15]), wallFace(V[11], V[4])]) {
    flat(out, 'concrete', F, 0, F.length, O0, O1, 0, LINING);
    if (detail === 3) {
      for (const k of range(9)) flat(out, 'concrete', F, 1.9 + k * 2.3, 1.94 + k * 2.3, O0, O1, 0.015, mix(LINING, DARK, 0.4));
      for (const y of [O0 + 3, O0 + 6]) flat(out, 'concrete', F, 0, F.length, y, y + 0.04, 0.015, mix(LINING, DARK, 0.4));
    }
  }
}

/** The recessed entrance under the four sides below the eastern opening. */
function entrance(out, detail) {
  if (!detail) return;
  const a = V[4],
    b = V[0],
    W = wallFace(a, b),
    mid = W.length / 2;
  // Floor, soffit, side walls and the glass wall three meters behind the chord.
  const back = -2.6,
    hull = [0, 1, 2, 3, 4].map((i) => V[i]),
    P = W.P;
  const line = (y) => [...hull.map(([x, z]) => [x, y, z]), P(0, y, back), P(W.length, y, back)];
  fan(out, 'concrete', line(0.06).reverse(), rgb('8b867f'));
  fan(out, 'granite', line(SOFFIT_Y), mix(GRANITE2, DARK, 0.3));
  quad4(out, 'granite', P(0, FOOT, 0), P(0, FOOT, back), P(0, SOFFIT_Y, back), P(0, SOFFIT_Y, 0), GRANITE2);
  quad4(out, 'granite', P(W.length, FOOT, back), P(W.length, FOOT, 0), P(W.length, SOFFIT_Y, 0), P(W.length, SOFFIT_Y, back), GRANITE2);
  flat(out, 'glass', W, 0, W.length, FOOT, SOFFIT_Y, back, mix(GLASS, DARK, 0.6));
  for (const i of range(4)) quad4(out, 'granite', [V[i + 1][0], FOOT, V[i + 1][1]], [V[i][0], FOOT, V[i][1]], [V[i][0], 0.06, V[i][1]], [V[i + 1][0], 0.06, V[i + 1][1]], JOINT);
  if (detail < 2) return;
  const n = pick(detail, 0, 0, 5, 8);
  for (const k of range(n + 1)) fbox(out, 'steel', W, Math.max(0, (W.length * k) / n - 0.06), Math.min(W.length, (W.length * k) / n + 0.06), 0, SOFFIT_Y, back, back + 0.12, LINE);
  for (const y of [2.7, 5.9]) fbox(out, 'steel', W, 0, W.length, y, y + 0.14, back, back + 0.12, LINE);
  // Doors between two pale jambs.
  fbox(out, 'steel', W, mid - 1.7, mid + 1.7, 0.06, 2.7, back, back + 0.5, rgb('77706a'));
  flat(out, 'glass', W, mid - 1.45, mid + 1.45, 0.1, 2.5, back + 0.52, mix(GLASS, DARK, 0.4));
}

/** The lift shaft against the south-east: granite cheeks, a bowed glass front, a steel ring on top. */
function shaft(out, detail) {
  const az = (azimuth(6) + azimuth(8)) / 2,
    s = [Math.sin(az), -Math.cos(az)],
    t = [-s[1], s[0]]; // to the right of someone looking at the shaft from outside: decreasing azimuth is right
  const at = (u, d) => [s[0] * d - t[0] * u, s[1] * d - t[1] * u];
  const W = 3.45,
    y1 = TOP - 0.25;
  const nose = pick(detail, [[-2.9, 14.5], [0, 16.9], [2.9, 14.5]], [[-2.9, 14.5], [-1.6, 16.4], [1.6, 16.4], [2.9, 14.5]], null, null) ?? range(9).map((k) => {
    const a = ((k - 4) / 4) * 1.18;
    return [(2.9 * Math.sin(a)) / Math.sin(1.18), 14.5 + (2.4 * (Math.cos(a) - Math.cos(1.18))) / (1 - Math.cos(1.18))];
  });
  // at() has +u to the left of a viewer outside; walk the ring from right to left.
  const base = [[-W, 11], [-W, 14.5], ...nose, [W, 14.5], [W, 11]].map(([u, d]) => at(-u, d));
  const ring = base.map(([x, z]) => [x, z]);
  const last = ring.length - 1;
  for (let k = 0; k < last; k++) {
    const F0 = wallFace(ring[k], ring[k + 1]),
      F = Math.abs(F0.normal[0] * s[0] + F0.normal[1] * s[1]) >= 0 && outsideOf(F0, at(0, 12.5)) ? F0 : wallFace(ring[k + 1], ring[k]);
    const glazed = k >= 2 && k < 2 + nose.length - 1;
    flat(out, glazed ? 'glass' : 'granite', F, 0, F.length, FOOT, y1, 0, glazed ? mix(GLASS, GLASS2, 0.25) : GRANITE);
    if (detail < 2) continue;
    if (glazed) {
      const rows = detail === 3 ? 36 : 18;
      for (const r of range(rows + 1)) flat(out, 'steel', F, 0, F.length, 1 + (r * (y1 - 1.3)) / rows - 0.05, 1 + (r * (y1 - 1.3)) / rows + 0.05, 0.03, FRAME);
      if (detail === 3) flat(out, 'steel', F, 0, 0.07, FOOT, y1, 0.04, FRAME);
    } else if (detail === 3 && F.length > 1) for (const r of range(44)) flat(out, 'granite', F, 0, F.length, 1.2 + r * 1.5, 1.24 + r * 1.5, 0.012, JOINT);
  }
  extrudeCap(out, 'deck', ring, y1, JOINT);
  if (detail < 1) return;
  // The ring stands upright over the shaft, half of it above the roof.
  const c = at(0, 13.4),
    n = pick(detail, 0, 8, 14, 24),
    a5 = (5 * Math.PI) / 180,
    G = facade(c, [-Math.sin(a5), Math.cos(a5)]);
  const r0 = 1.95,
    r1 = 2.25,
    yc = TOP + 0.35;
  for (const k of range(n)) {
    const [p, q] = [k, k + 1].map((m) => [Math.cos((m / n) * 2 * Math.PI), Math.sin((m / n) * 2 * Math.PI)]);
    const w = 0.16;
    const pt = (v, r, d) => G.P(v[0] * r, yc + v[1] * r, d);
    quad4(out, 'steel', pt(p, r0, w), pt(p, r1, w), pt(q, r1, w), pt(q, r0, w), RIM);
    quad4(out, 'steel', pt(q, r0, -w), pt(q, r1, -w), pt(p, r1, -w), pt(p, r0, -w), RIM);
    quad4(out, 'steel', pt(p, r1, w), pt(p, r1, -w), pt(q, r1, -w), pt(q, r1, w), RIM);
    quad4(out, 'steel', pt(q, r0, w), pt(q, r0, -w), pt(p, r0, -w), pt(p, r0, w), RIM);
  }
  if (detail > 1) for (const [u0, u1] of [[-0.09, 0.09]]) fbox(out, 'steel', G, u0, u1, y1 - 0.1, yc + r0 + 0.05, -0.09, 0.09, RIM);
  if (detail === 3) fbox(out, 'steel', G, -r0 - 0.05, r0 + 0.05, yc - 0.09, yc + 0.09, -0.08, 0.08, RIM, { bottom: true });
}
const outsideOf = (F, inner) => (F.origin[0] - inner[0]) * F.normal[0] + (F.origin[1] - inner[1]) * F.normal[1] > 0;
function extrudeCap(out, slot, ring, y, color) {
  extrude(out, slot, ring, y - 0.02, y, color);
}

/** The roof, the funnel of slats and the round heliport. */
function heliport(out, detail) {
  const n = pick(detail, N, N, N, N * 2),
    ring = V.map(([x, z]) => [x * 0.985, z * 0.985]);
  const inner = 9.3,
    outer = 12.2,
    y0 = 68;
  if (!detail) {
    // From far away: a flat roof, the funnel, its rim and the pad, closed without hidden faces.
    const pad = range(N).map((i) => corner(i, 12.45));
    const level = (ring, y) => ring.map(([x, z]) => [x, y, z]).reverse();
    fan(out, 'deck', level(V, TOP), rgb('6b6a68'));
    lathe(out, 'steel', [0, 0], [[y0, inner, inner], [PADTOP - 0.45, 12.45, 12.45]], N, SLATS, { capTop: false, capBottom: true, rotation: turn });
    lathe(out, 'steel', [0, 0], [[PADTOP - 0.45, 12.45, 12.45], [PADTOP, 12.45, 12.45]], N, RIM, { capTop: false, capBottom: false, rotation: turn });
    fan(out, 'deck', level(pad, PADTOP), PAD);
    tower(out, 'steel', [0, 0], 7.6, 11, TOP, y0, DARK, { rotation: turn, top: false });
    return;
  }
  extrude(out, 'deck', V, TOP - 0.02, TOP, CROWN, { top: false });
  if (detail < 2) extrude(out, 'deck', V, TOP - 0.05, TOP, rgb('6b6a68'));
  else {
    // A coping and the sunk roof behind it.
    extrude(out, 'steel', V, TOP - 0.3, TOP + 0.02, CROWN, { holes: [ring] });
    extrude(out, 'deck', ring, TOP - 1.3, TOP - 1.2, rgb('5e5d5b'));
    for (const i of range(N)) quad4(out, 'steel', [ring[i][0], TOP - 1.2, ring[i][1]], [ring[(i + 1) % N][0], TOP - 1.2, ring[(i + 1) % N][1]], [ring[(i + 1) % N][0], TOP, ring[(i + 1) % N][1]], [ring[i][0], TOP, ring[i][1]], LINE);
  }
  lathe(out, 'steel', [0, 0], [[y0, inner, inner], [PADTOP - 0.45, outer, outer]], n, SLATS, { capTop: false, capBottom: true, rotation: turn });
  lathe(out, 'steel', [0, 0], [[PADTOP - 0.45, 12.45, 12.45], [PADTOP, 12.45, 12.45]], n, RIM, { capTop: false, capBottom: true, rotation: turn });
  tower(out, 'deck', [0, 0], 12.44, n, PADTOP - 0.02, PADTOP, PAD, { rotation: turn });
  // The plant room and the legs that carry the funnel.
  tower(out, 'steel', [0, 0], detail < 2 ? 7.6 : 5.6, 12, TOP - 1.25, y0 + 0.05, DARK, { rotation: turn, top: false });
  if (detail > 1) {
    const m = 22;
    for (const k of range(m)) {
      const a = turn + ((k + 0.5) / m) * 2 * Math.PI,
        F = facade([Math.cos(a) * 9, Math.sin(a) * 9], [-Math.sin(a), Math.cos(a)]);
      fbox(out, 'steel', F, -0.12, 0.12, TOP - 1.25, y0 + 0.1, -0.12, 0.12, SLATS);
    }
    // Slats of the funnel.
    const s = detail === 3 ? 88 : 44;
    for (const k of range(s)) {
      const a = turn + (k / s) * 2 * Math.PI,
        [cx, cz] = [Math.cos(a), Math.sin(a)],
        w = 0.05;
      const p = (r, y, q) => [cx * r - cz * q, y, cz * r + cx * q];
      const lift = 0.16;
      quad4(out, 'steel', p(inner + lift, y0 + 0.02, w), p(inner + lift, y0 + 0.02, -w), p(outer + lift, PADTOP - 0.46, -w), p(outer + lift, PADTOP - 0.46, w), rgb('6d645c'));
      if (detail === 3) for (const q of [-w, w]) {
        const A = p(inner - 0.05, y0 + 0.02, q),
          B = p(inner + lift, y0 + 0.02, q),
          C = p(outer + lift, PADTOP - 0.46, q),
          D = p(outer - 0.05, PADTOP - 0.46, q);
        q < 0 ? quad4(out, 'steel', A, B, C, D, SLATS) : quad4(out, 'steel', D, C, B, A, SLATS);
      }
    }
  }
  if (detail < 2) return;
  // Worn markings and two red lamp boxes on the south edge.
  const y = PADTOP + 0.015,
    seg = detail === 3 ? 40 : 20;
  for (const k of range(seg)) {
    const [a, b] = [k, k + 1].map((m) => (m / seg) * 2 * Math.PI),
      p = (g, r) => [Math.cos(g) * r, y, Math.sin(g) * r];
    quad4(out, 'deck', p(a, 8.6), p(b, 8.6), p(b, 9.1), p(a, 9.1), MARK);
    quad4(out, 'deck', p(a, 11.9), p(b, 11.9), p(b, 12.2), p(a, 12.2), WHITE);
  }
  for (const [x0, x1, z0, z1] of [[-1.9, -1.3, -2.4, 2.4], [1.3, 1.9, -2.4, 2.4], [-1.3, 1.3, -0.3, 0.3]]) quad4(out, 'deck', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], MARK);
  for (const [x, z] of [[9.2, 7.6], [6.6, 9.8]]) abox(out, 'paint', [x - 0.45, PADTOP, z - 0.45], [x + 0.45, PADTOP + 0.85, z + 0.45], rgb('c8452f'), { bottom: false });
}

/** The tenant's red boards with white letters, bent round a corner of the crown. */
const SIGNS = [0, 4, 12, 16];
const LETTERS = {
  T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]],
  K: [[0.1, 0, 0.1, 1], [0.1, 0.45, 0.95, 1], [0.35, 0.6, 0.95, 0]],
  P: [[0.1, 0, 0.1, 1], [0.1, 0.95, 0.85, 0.95], [0.85, 0.97, 0.85, 0.45], [0.85, 0.47, 0.1, 0.47]],
};
function signs(out, detail) {
  if (!detail) return;
  const clip = (poly, sign) => {
    const o = [];
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length],
        ina = a[0] * sign >= 0,
        inb = b[0] * sign >= 0;
      if (ina) o.push(a);
      if (ina !== inb) o.push([0, a[1] + ((b[1] - a[1]) * a[0]) / (a[0] - b[0])]);
    });
    return o;
  };
  for (const i of SIGNS) {
    const L = side((i + N) % N),
      Rr = side((i + N - 1) % N);
    const put = (poly, d, color) => {
      for (const sgn of [-1, 1]) {
        const c = clip(poly, sgn);
        if (c.length < 3) continue;
        fan(out, 'paint', c.map(([u, y]) => (sgn < 0 ? L.P(L.length + u, y, d) : Rr.P(u, y, d))), color);
      }
    };
    const y0 = 62.7,
      y1 = 65.3,
      lean = 0.7;
    const quad = (a, b) => [[a - lean / 2, y0], [b - lean / 2, y0], [b + lean / 2, y1], [a + lean / 2, y1]];
    put(quad(-2.75, 2.75), 0.09, RED);
    if (detail < 2) continue;
    const h = 1.75,
      w = 1.35,
      t = 0.17,
      yb = y0 + 0.42;
    ['T', 'K', 'P'].forEach((letter, k) => {
      const u0 = -2.35 + k * 1.62;
      for (const [a, b, c, e] of LETTERS[letter]) {
        const p = [u0 + a * w + b * lean * 0.7, yb + b * h],
          q = [u0 + c * w + e * lean * 0.7, yb + e * h],
          l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          m = [(-(q[1] - p[1]) / l) * t, ((q[0] - p[0]) / l) * t];
        const poly = [[p[0] - m[0], p[1] - m[1]], [q[0] - m[0], q[1] - m[1]], [q[0] + m[0], q[1] + m[1]], [p[0] + m[0], p[1] + m[1]]];
        put(poly, 0.13, WHITE);
      }
    });
  }
}

// ---------------------------------------------------------------- the ramp
/** Its middle line from west to north-east, [x, z]: the mapped way, drawn a meter further south at the building. */
export const LINE_POINTS = [[-27, 7.7], [-19, 6.8], [-10.9, 5.1], [-5, 2.8], [0, -0.1], [5, -3.9], [9.4, -8.2], [13, -13.2], [15.9, -19], [17.7, -25.5], [18.6, -33]];
const ROAD = 21.7;
function track(perSpan) {
  const p = LINE_POINTS,
    points = [];
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[Math.max(0, i - 1)],
      b = p[i],
      c = p[i + 1],
      d = p[Math.min(p.length - 1, i + 2)];
    for (const k of range(perSpan)) {
      const t = k / perSpan;
      points.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
    }
  }
  points.push(p.at(-1));
  return points.map((q, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(points.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // To the right of someone driving east: south.
    return { q, n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] };
  });
}
const HW = 4;
function ramp(out, detail) {
  const per = pick(detail, 1, 1, 2, 3),
    T = track(per),
    M = T.length - 1,
    s0 = per, // the tube begins at the second given point …
    s1 = 7 * per; // … and ends at the eighth
  const at = (i, o, y) => [T[i].q[0] + T[i].n[0] * o, y, T[i].q[1] + T[i].n[1] * o];
  /** Sheet between two profile points along part of the ramp, seen from the outside of the ramp on side s. */
  const strip = (slot, a, b, i0, i1, s, color, inside = false) => {
    for (let i = i0; i < i1; i++) {
      const A = at(i, a[0] * s, a[1]),
        B = at(i + 1, a[0] * s, a[1]),
        C = at(i + 1, b[0] * s, b[1]),
        D = at(i, b[0] * s, b[1]);
      s > 0 !== inside ? quad4(out, slot, A, B, C, D, color) : quad4(out, slot, B, A, D, C, color);
    }
  };
  if (!detail) {
    // From far away: a closed body with thin side walls, the tube over it and dark plates in its mouths.
    const across = (slot, o, y, i, color, up) => {
      const p = [at(i, o, y), at(i + 1, o, y), at(i + 1, -o, y), at(i, -o, y)];
      quad4(out, slot, ...(up ? p : p.reverse()), color);
    };
    for (const i of range(M)) {
      const open = i < s0 || i >= s1;
      across('concrete', 2.5, 19.9, i, SOFFIT, false);
      if (open) across('deck', HW, ROAD, i, ASPHALT, true);
      else across('steel', 2.4, 26.65, i, CLAD, true);
      for (const s of [-1, 1]) {
        strip('concrete', [2.5, 19.9], [HW, 21.4], i, i + 1, s, GIRDER);
        strip('steel', [HW, 21.4], [HW, 24.6], i, i + 1, s, mix(PANEL, STRIPE, 0.12));
        if (open) strip('steel', [HW, ROAD], [HW, 24.6], i, i + 1, s, FENCE, true);
        else strip('steel', [HW, 24.6], [2.4, 26.65], i, i + 1, s, CLAD);
      }
    }
    const plate = (i, away, pts, color) => fan(out, 'concrete', (away < 0 ? pts : pts.slice().reverse()).map(([o, y]) => at(i, o, y)), color);
    for (const [i, away] of [[s0, -1], [s1, 1]]) plate(i, away, [[-HW, ROAD], [HW, ROAD], [HW, 24.6], [2.4, 26.65], [-2.4, 26.65], [-HW, 24.6]], TUBE);
    for (const [i, away] of [[0, -1], [M, 1]]) plate(i, away, [[-2.5, 19.9], [2.5, 19.9], [HW, 21.4], [HW, ROAD], [-HW, ROAD], [-HW, 21.4]], GIRDER);
    return;
  }
  const low = [[0, 19.9], [2.5, 19.9], [3.45, 20.15], [3.88, 20.75], [HW, 21.4]];
  const arch = detail === 1 ? [[HW, 24.6], [3.3, 26.1], [2.1, 26.6], [0, 26.7]] : [[HW, 24.6], [3.86, 25.4], [3.4, 26.05], [2.7, 26.45], [1.8, 26.65], [0, 26.7]];
  const vault = detail < 2 ? [[3.6, 24.5], [3, 25.75], [1.9, 26.15], [0, 26.25]] : [[3.6, 24.5], [3.45, 25.2], [3, 25.75], [2.3, 26.1], [1.4, 26.23], [0, 26.25]];
  const WALLTOP = 24.4;
  for (const s of [-1, 1]) {
    const girder = detail === 1 ? [low[0], low[1], low[2], low[4]] : low;
    girder.slice(1).forEach((b, k) => strip('concrete', girder[k], b, 0, M, s, k ? GIRDER : SOFFIT));
    if (detail < 2) strip('steel', [HW, 21.4], [HW, 24.6], 0, M, s, mix(PANEL, STRIPE, 0.12));
    else {
      strip('steel', [HW, 21.4], [HW + 0.08, 21.5], 0, M, s, LINE);
      strip('steel', [HW + 0.08, 21.5], [HW + 0.08, 22.5], 0, M, s, PANEL);
      strip('steel', [HW + 0.08, 22.5], [HW, 22.5], 0, M, s, PANEL);
      strip('steel', [HW, 22.5], [HW, 22.86], 0, M, s, STRIPE);
      strip('steel', [HW, 22.86], [HW, WALLTOP], 0, M, s, CLAD);
      strip('steel', [HW, WALLTOP], [HW, 24.6], s0, s1, s, CLAD);
    }
    // Open stretches: a barrier of concrete with a dark sound screen inside, and its coping.
    for (const [a, b] of [[0, s0], [s1, M]]) {
      const top = detail < 2 ? 24.6 : WALLTOP;
      strip('steel', [HW, top], [3.62, top], a, b, s, PANEL);
      strip('concrete', [3.62, ROAD - 0.02], [3.62, ROAD + 1], a, b, s, CONCRETE, true);
      strip('steel', [3.62, ROAD + 1], [3.62, top], a, b, s, FENCE, true);
    }
    // The tube, its inner lining and the white rim of its mouths.
    arch.slice(1).forEach((b, k) => strip('steel', arch[k], b, s0, s1, s, CLAD));
    strip('concrete', [3.6, ROAD - 0.02], [3.6, ROAD + 1.1], s0, s1, s, mix(CONCRETE, TUBE, 0.5), true);
    strip('concrete', [3.6, ROAD + 1.1], vault[0], s0, s1, s, TUBE, true);
    vault.slice(1).forEach((b, k) => strip('concrete', vault[k], b, s0, s1, s, TUBE, true));
    for (const [i, away] of [[s0, -1], [s1, 1]]) {
      const outerLine = [[HW, ROAD], ...arch],
        innerLine = [[3.6, ROAD], ...vault];
      outerLine.slice(1).forEach((b, k) => {
        const a = outerLine[k],
          c = innerLine[k + 1],
          d = innerLine[k];
        const p = [at(i, a[0] * s, a[1]), at(i, b[0] * s, b[1]), at(i, c[0] * s, c[1]), at(i, d[0] * s, d[1])];
        s * away > 0 ? quad4(out, 'paint', p[3], p[2], p[1], p[0], WHITE) : quad4(out, 'paint', p[0], p[1], p[2], p[3], WHITE);
      });
      if (detail < 2) continue;
      // Outside the mouths the side walls come down from the tube to the screen in a slope.
      const j = i + away,
        m = i + away * (per > 1 ? 1 : 0.5),
        k = Math.round(m);
      const A = at(i, HW * s, WALLTOP),
        B = at(k, HW * s, WALLTOP),
        C = at(i, 3.86 * s, 25.4),
        A2 = at(i, 3.62 * s, WALLTOP),
        B2 = at(k, 3.62 * s, WALLTOP),
        C2 = at(i, 3.6 * s, 25.35);
      if (j >= 0) {
        s * away > 0 ? tri(out, 'steel', A, B, C, CLAD) : tri(out, 'steel', B, A, C, CLAD);
        s * away > 0 ? tri(out, 'steel', B2, A2, C2, FENCE) : tri(out, 'steel', A2, B2, C2, FENCE);
        s * away > 0 ? quad4(out, 'steel', B, B2, C2, C, PANEL) : quad4(out, 'steel', C, C2, B2, B, PANEL);
      }
    }
    // White edge lines.
    if (detail > 1) strip('paint', [2.85, ROAD + 0.02], [2.7, ROAD + 0.02], 0, M, s, WHITE);
  }
  for (const i of range(M)) quad4(out, 'deck', at(i, 3.65, ROAD), at(i + 1, 3.65, ROAD), at(i + 1, -3.65, ROAD), at(i, -3.65, ROAD), ASPHALT);
  // The cut ends of the girder and of the barriers.
  for (const [i, away] of [[0, -1], [M, 1]]) {
    const top = detail < 2 ? 24.6 : WALLTOP;
    const turnFan = (slot, pts, color) => fan(out, slot, away < 0 ? pts : pts.slice().reverse(), color);
    turnFan('concrete', [...low.slice(1).map(([o, y]) => [o, y]), [HW, ROAD], [-HW, ROAD], ...low.slice(1).reverse().map(([o, y]) => [-o, y])].map(([o, y]) => at(i, o, y)), GIRDER);
    for (const s of [-1, 1]) turnFan('concrete', (s > 0 ? [[3.62, ROAD], [HW, ROAD], [HW, top], [3.62, top]] : [[-HW, ROAD], [-3.62, ROAD], [-3.62, top], [-HW, top]]).map(([o, y]) => at(i, o, y)), CONCRETE);
  }
  if (detail === 3) {
    // Lines of the cladding, joints of the panels, brackets of the service pipe, lamps in the tube.
    for (const s of [-1, 1]) {
      for (const y of [23.15, 23.45, 23.75, 24.05]) strip('steel', [HW + 0.015, y], [HW + 0.015, y + 0.04], 0, M, s, LINE);
      for (let i = 1; i < M; i++) {
        const G = facade([at(i, HW * s, 0)[0], at(i, HW * s, 0)[2]], [T[i].n[1] * s, -T[i].n[0] * s]);
        flat(out, 'steel', G, -0.03, 0.03, 22.86, WALLTOP, 0.03, LINE);
        flat(out, 'steel', G, -0.03, 0.03, 21.5, 22.5, 0.1, LINE);
        fbox(out, 'steel', G, -0.1, 0.1, 22.55, 22.8, 0, 0.22, DARK);
      }
      for (let i = s0 + 1; i < s1; i++) {
        const G = facade([at(i, 2.55 * s, 0)[0], at(i, 2.55 * s, 0)[2]], T[i].n);
        fbox(out, 'paint', G, -0.18, 0.18, 25.75, 25.9, -0.2, 0.2, LAMP, { bottom: true });
      }
    }
    for (let i = s0; i <= s1; i++) for (const s of [-1, 1]) {
      const k = Math.min(M, i);
      for (const [a, b] of arch.slice(1).map((b, m) => [arch[m], b])) {
        const w = 0.03,
          dir = [T[k].n[1], -T[k].n[0]];
        const P = (o, e) => {
          const g = at(k, (o[0] + 0.012) * s, o[1] + 0.012);
          return [g[0] + dir[0] * e, g[1], g[2] + dir[1] * e];
        };
        if (i === s0 || i === s1) continue;
        s > 0 ? quad4(out, 'steel', P(a, -w), P(a, w), P(b, w), P(b, -w), LINE) : quad4(out, 'steel', P(a, w), P(a, -w), P(b, -w), P(b, w), LINE);
      }
    }
  }
}

/** Round piers in dark cladding beside the ramp, each with a pale steel bracket under the girder. */
function piers(out, detail) {
  const sides = pick(detail, 5, 8, 12, 12),
    top = 17.6;
  // [x, z of the column, x, z of the bracket's far end]
  for (const [x, z, bx, bz] of [[8.6, -15.4, 14.6, -11.2], [-19.6, 0.9, -18.9, 9.4], [18.4, -30, null, null]]) {
    const head = bx === null ? 19.95 : 19.95;
    tower(out, 'granite', [x, z], 1.35, sides, FOOT, bx === null ? 18.4 : top, CLADDING, { rotation: Math.PI / sides, top: false });
    tower(out, 'steel', [x, z], 1.36, sides, bx === null ? 18.4 : top, head, STEEL, { rotation: Math.PI / sides });
    if (detail > 1) for (const y of [2.5, 6.2, 9.9, 13.6, 17.3]) tower(out, 'granite', [x, z], 1.4, sides, y, y + 0.28, FENCE, { rotation: Math.PI / sides });
    if (bx === null) continue;
    const l = Math.hypot(bx - x, bz - z),
      F = facade([x, z], [bx - x, bz - z]),
      w = 1.05;
    // The bracket tapers from the column to its end.
    const y0 = 17.75,
      y1 = 18.7,
      y2 = 19.95;
    const p = (u, y, d) => F.P(u, y, d);
    for (const s of [1, -1]) {
      const f = [p(0, y0, w * s), p(l * 0.45, y0, w * s), p(l, y1, w * s), p(l, y2, w * s), p(0, y2, w * s)];
      fan(out, 'steel', s > 0 ? f : f.reverse(), STEEL);
    }
    quad4(out, 'steel', p(l, y1, w), p(l, y1, -w), p(l, y2, -w), p(l, y2, w), STEEL);
    quad4(out, 'steel', p(0, y0, -w), p(l * 0.45, y0, -w), p(l * 0.45, y0, w), p(0, y0, w), STEEL);
    quad4(out, 'steel', p(l * 0.45, y0, -w), p(l, y1, -w), p(l, y1, w), p(l * 0.45, y0, w), STEEL);
    quad4(out, 'steel', p(0, y2, w), p(l, y2, w), p(l, y2, -w), p(0, y2, -w), STEEL);
  }
}

// ---------------------------------------------------------------- terrace and stairs
const DECK = 8.6;
/** The raised terrace on the north side and the concrete stairs that climb to it on the west. */
function terrace(out, detail) {
  if (!detail) return;
  const edge = [[6.9, -18.6], [6.6, -20.1], [-10.9, -16.2], [-16.4, -13], [-16.4, -9.6]];
  const inner = [V[15], V[16], V[17], V[18], V[19], V[20], V[21], V[0]].map(([x, z]) => [x * 0.97, z * 0.97]);
  const plan = [...edge, [-12.6, -9.6], ...inner.slice(1)];
  extrude(out, 'concrete', plan, DECK - 1, DECK, CONCRETE, { bottom: true, topColor: mix(CONCRETE, DARK, 0.15) });
  const wall = (a, b, ya, yb, h = 1.1) => {
    // A parapet from a to b whose foot may climb.
    const F = wallFace(a, b),
      l = F.length,
      t = 0.2;
    const f = (u, y, d) => F.P(u, y, d);
    for (const d of [t / 2, -t / 2]) {
      const q = [f(0, ya - 1, d), f(l, yb - 1, d), f(l, yb + h, d), f(0, ya + h, d)];
      quad4(out, 'concrete', ...(d > 0 ? q : [q[1], q[0], q[3], q[2]]), CONCRETE);
    }
    quad4(out, 'concrete', f(0, ya + h, t / 2), f(l, yb + h, t / 2), f(l, yb + h, -t / 2), f(0, ya + h, -t / 2), CONCRETE);
    quad4(out, 'concrete', f(l, yb - 1, t / 2), f(l, yb - 1, -t / 2), f(l, yb + h, -t / 2), f(l, yb + h, t / 2), CONCRETE);
    quad4(out, 'concrete', f(0, ya - 1, -t / 2), f(0, ya - 1, t / 2), f(0, ya + h, t / 2), f(0, ya + h, -t / 2), CONCRETE);
    if (detail === 3) {
      const r = 0.05;
      quad4(out, 'steel', f(0, ya + h + 0.18, r), f(l, yb + h + 0.18, r), f(l, yb + h + 0.28, r), f(0, ya + h + 0.28, r), STEEL);
      quad4(out, 'steel', f(l, yb + h + 0.18, -r), f(0, ya + h + 0.18, -r), f(0, ya + h + 0.28, -r), f(l, yb + h + 0.28, -r), STEEL);
      quad4(out, 'steel', f(0, ya + h + 0.28, r), f(l, yb + h + 0.28, r), f(l, yb + h + 0.28, -r), f(0, ya + h + 0.28, -r), STEEL);
      const n = Math.max(1, Math.round(l / 1.8));
      for (const k of range(n + 1)) {
        const u = Math.min(l - 0.05, Math.max(0.05, (l * k) / n)),
          y = ya + ((yb - ya) * u) / l + h;
        fbox(out, 'steel', F, u - 0.03, u + 0.03, y - 0.05, y + 0.2, -0.03, 0.03, STEEL);
      }
    }
  };
  const pt = plan;
  for (const k of range(edge.length - 1)) wall(pt[k], pt[k + 1], DECK, DECK);
  wall([4.7, -11.6], pt[0], DECK, DECK);
  if (detail > 1) for (const [x, z] of [[6, -18.3], [0.5, -17.6], [-6.5, -16], [-12, -13.6], [-15.4, -11]]) tower(out, 'concrete', [x, z], 0.45, 10, FOOT, DECK - 0.95, CONCRETE, { top: false });
  // Three flights along the west side: outer lane up to the north, inner lane back to the south, outer lane again.
  const lanes = { outer: [-16.4, -14.6], inner: [-14.5, -12.7] },
    [zn, zs] = [-7.8, -0.2];
  const flight = ([x0, x1], z0, z1, y0, y1) => {
    const n = detail === 3 ? 16 : detail === 2 ? 8 : 1;
    for (const k of range(n)) {
      const a = z0 + ((z1 - z0) * k) / n,
        b = z0 + ((z1 - z0) * (k + 1)) / n,
        y = y0 + ((y1 - y0) * (k + 1)) / n,
        under = Math.max(FOOT, y - (y1 - y0) / n - 0.45);
      abox(out, 'concrete', [x0, under, Math.min(a, b)], [x1, y, Math.max(a, b)], CONCRETE);
    }
  };
  flight(lanes.outer, zs, zn, 0, 2.9);
  abox(out, 'concrete', [-16.4, 2.4, -9.6], [-12.7, 2.9, zn], CONCRETE);
  flight(lanes.inner, zn, zs, 2.9, 5.7);
  abox(out, 'concrete', [-16.4, 5.2, zs], [-12.7, 5.7, 1.6], CONCRETE);
  flight(lanes.outer, zs, zn, 5.7, DECK);
  abox(out, 'concrete', [-16.4, DECK - 0.5, -9.7], [-14.6, DECK, zn], CONCRETE);
  if (detail < 2) return;
  const xo = -16.42;
  wall([xo, zn], [xo, zs], 2.9, 0, 1);
  wall([xo, -9.6], [xo, zn], 2.9, 2.9, 1);
  wall([xo, zn], [xo, zs], DECK, 5.7, 1);
  wall([xo, -9.6], [xo, zn], DECK, DECK, 1);
  wall([xo, zs], [xo, 1.6], 5.7, 5.7, 1);
  wall([xo, 1.7], [-12.7, 1.7], 5.7, 5.7, 1);
  wall([-14.5, zs], [-14.5, zn], 5.7, 2.9, 1);
  for (const [x, z, h] of [[-15.5, 0.8, 5.25], [-15.5, -8.8, 2.45]]) tower(out, 'concrete', [x, z], 0.4, 10, FOOT, h, CONCRETE, { top: false });
}

function build(out, detail) {
  drum(out, detail);
  passage(out, detail);
  entrance(out, detail);
  shaft(out, detail);
  heliport(out, detail);
  signs(out, detail);
  ramp(out, detail);
  piers(out, detail);
  terrace(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['concrete', 'granite', 'glass', 'steel', 'deck', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
