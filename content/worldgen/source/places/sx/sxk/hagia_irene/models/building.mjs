/**
 * Hagia Irene, Istanbul, the domed basilica of the 6th and 8th centuries in the first court of Topkapi Palace:
 * walls of brick and stone bands with gabled arches over both cross arms, the plastered drum of twenty bays between
 * brick piers under a low lead dome, the oval lead roof of the west vault, the three-sided apse, the narthex, and the
 * walled atrium with its arcades.
 *
 * Frame (footprint.json): origin on the axis of the church 7.5 m west of the middle of the dome, +Z along the axis to
 * the apse (east-south-east), +X to the north side, Y = 0 the lawn on the north side; the floor of the church lies
 * 3.7 m lower. Heights and bays follow the measured section and plan of W. S. George (1912).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, lathe, quad4, rgb, roundArch, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const BRICK = rgb('b28a75'),
  WARM = rgb('bf937b'),
  DUSK = rgb('9e7a69'),
  EDGE = rgb('8b6656'),
  STONE = rgb('cbbba3'),
  RUBBLE = rgb('b9a98f'),
  MOSS = rgb('9c927b'),
  CREAM = rgb('dccfae'),
  SHADE = rgb('c4b591'),
  LEAD = rgb('a9aeaf'),
  LEAD_DARK = rgb('8d9396'),
  GLASS = rgb('4d565c'),
  BAR = rgb('8a9092'),
  GOLD = rgb('d9b25a'),
  WOOD = rgb('6b4a38');
const TONES = [STONE, WARM, DUSK, RUBBLE, STONE];
const FOOT = -9; // foundations under the lowest ground of the atrium
const LOW = -4.2; // and under the church
const HW = 16.7; // outer wall from the axis
const DOME = 7.5; // middle of the dome on the axis
const VAULT = -11.2; // middle of the west vault

const pick = (detail, ...values) => values[detail];
const noise = (n) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const at = (v, u) => (typeof v === 'function' ? v(u) : v);
const flat = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** Round-headed outline from the left foot over the head to the right foot; square with `flat`. */
const arch = ({ u, half, low, spring, flat: square }, steps) =>
  square
    ? [[u - half, low], [u - half, spring], [u + half, spring], [u + half, low]]
    : [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]), [u + half, low]];

/**
 * One face of a wall from `y0` to `top` (a height or a curve) with one row of windows. Near by each window is a real
 * recess with glass or blind masonry at its back; from afar it is a dark panel on the plain wall.
 */
function skin(out, F, [u0, u1], y0, top, holes, detail, { slot = 'brick', color = BRICK, depth = 0.45 } = {}) {
  const curved = typeof top === 'function';
  const wide = pick(detail, 9.2, 3, 1.6, 0.9);
  const piece = (a, b, low) => {
    if (b - a < 0.002) return;
    const n = curved ? Math.max(1, Math.ceil((b - a) / wide)) : 1;
    for (let i = 0; i < n; i++) {
      const [p, q] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
      quad4(out, slot, F.P(p, low), F.P(q, low), F.P(q, at(top, q)), F.P(p, at(top, p)), color);
    }
  };
  const list = detail === 0 ? [] : [...holes].sort((a, b) => a.u - b.u);
  const steps = pick(detail, 1, 2, 4, 8);
  if (detail < 2) {
    piece(u0, u1, y0);
    for (const h of list) if (!h.blind) fan(out, 'glass', arch(h, steps).map(([u, y]) => F.P(u, y, 0.07)).reverse(), GLASS);
    return;
  }
  let from = u0;
  for (const h of list) {
    piece(from, h.u - h.half, y0);
    from = h.u + h.half;
    if (h.low > y0 + 0.01) flat(out, slot, F, h.u - h.half, h.u + h.half, y0, h.low, 0, color);
    const o = arch(h, steps),
      inner = o.slice(1, -1);
    for (let k = 0; k + 1 < inner.length; k++) {
      const [p, y] = inner[k],
        [q, Y] = inner[k + 1];
      quad4(out, slot, F.P(p, y), F.P(q, Y), F.P(q, at(top, q)), F.P(p, at(top, p)), color);
    }
    const d = -(h.depth ?? depth),
      side = h.blind ? color : EDGE;
    for (let k = 0; k + 1 < o.length; k++) quad4(out, slot, F.P(...o[k]), F.P(...o[k], d), F.P(...o[k + 1], d), F.P(...o[k + 1]), side);
    quad4(out, slot, F.P(...o[0]), F.P(...o.at(-1)), F.P(...o.at(-1), d), F.P(...o[0], d), side);
    fan(out, h.blind ? slot : 'glass', o.map(([u, y]) => F.P(u, y, d)).reverse(), h.blind ? (h.tone ?? SHADE) : (h.tone ?? GLASS));
    if (detail < 3) continue;
    if (!h.blind && !h.door) {
      // The lattice before the panes, and a stone sill.
      const n = Math.max(1, Math.round((h.half * 2) / 0.62) - 1);
      for (let i = 1; i <= n; i++) {
        const u = h.u - h.half + (h.half * 2 * i) / (n + 1);
        const rise = h.flat ? 0 : Math.sqrt(Math.max(0, h.half ** 2 - (u - h.u) ** 2));
        flat(out, 'glass', F, u - 0.045, u + 0.045, h.low, h.spring + rise - 0.03, d + 0.07, BAR);
      }
      const rows = Math.round((h.spring - h.low) / 0.7);
      for (let i = 1; i <= rows; i++) {
        const y = h.low + ((h.spring - h.low) * i) / rows;
        flat(out, 'glass', F, h.u - h.half, h.u + h.half, y - 0.045, y + 0.045 > h.spring && h.flat ? y : y + 0.045, d + 0.09, BAR);
      }
      fbox(out, 'stone', F, h.u - h.half - 0.12, h.u + h.half + 0.12, h.low - 0.2, h.low, 0, 0.12, STONE, { bottom: true });
    }
    if (h.flat || h.plain) continue;
    // Arch bricks stand a little proud of the wall.
    const w = arch({ ...h, half: h.half + 0.4 }, steps).slice(1, -1);
    for (let k = 0; k + 1 < inner.length; k++) quad4(out, slot, F.P(...inner[k], 0.06), F.P(...inner[k + 1], 0.06), F.P(...w[k + 1], 0.06), F.P(...w[k], 0.06), k % 2 ? DUSK : WARM);
  }
  piece(from, u1, y0);
}

/** The mixed masonry: single courses and patches of stone and other brick a few centimetres proud of the wall. */
function courses(out, F, [u0, u1], [y0, y1], detail, seed, clear = [], share = 0.3) {
  if (detail < 2) return;
  const h = detail === 3 ? 0.62 : 1.24,
    w = detail === 3 ? 2.1 : 3.6;
  for (let r = 0, y = y0; y + h < y1 + 6; r++, y += h)
    for (let i = 0, u = u0 + (r % 2) * w * 0.5; u + w <= u1 + 0.01; i++, u += w) {
      const n = noise(seed + r * 17.3 + i * 3.7);
      if (n > share) continue;
      const k = 0.5 + 0.5 * noise(seed + r * 5.1 + i * 11.9);
      const [a, b, c, d] = [u + 0.04, u + w * k, y + 0.04, y + h - 0.04];
      if (d > Math.min(at(y1, a), at(y1, b)) - 0.5) continue;
      if (clear.some((q) => a < q.u + q.half + 0.45 && b > q.u - q.half - 0.45 && c < q.spring + q.half + 0.45 && d > q.low - 0.25)) continue;
      const tone = Math.floor(n * 997) % 5;
      flat(out, tone % 3 ? 'brick' : 'stone', F, a, b, c, d, detail === 3 ? 0.04 : 0.07, TONES[tone]);
    }
}

/** Brick cornice with a lead edge along the top of a wall. */
function rim(out, F, [u0, u1], top, detail, proud = 0.35) {
  if (detail < 1) return;
  const curved = typeof top === 'function',
    n = curved ? Math.max(1, Math.ceil((u1 - u0) / pick(detail, 9, 3, 1.6, 0.9))) : 1;
  const band = (slot, lo, hi, d, color) => {
    for (let i = 0; i < n; i++) {
      const [p, q] = [u0 + ((u1 - u0) * i) / n, u0 + ((u1 - u0) * (i + 1)) / n];
      const [a, b] = [at(top, p), at(top, q)];
      quad4(out, slot, F.P(p, a + lo, d), F.P(q, b + lo, d), F.P(q, b + hi, d), F.P(p, a + hi, d), color);
      quad4(out, slot, F.P(p, a + hi, d), F.P(q, b + hi, d), F.P(q, b + hi, 0), F.P(p, a + hi, 0), color);
      quad4(out, slot, F.P(p, a + lo, 0), F.P(q, b + lo, 0), F.P(q, b + lo, d), F.P(p, a + lo, d), color);
    }
    for (const [u, s] of [[u0, -1], [u1, 1]]) {
      const y = at(top, u),
        e = [F.P(u, y + lo, 0), F.P(u, y + lo, d), F.P(u, y + hi, d), F.P(u, y + hi, 0)];
      quad4(out, slot, ...(s > 0 ? [e[1], e[0], e[3], e[2]] : e), color);
    }
  };
  if (detail > 1) band('brick', -0.45, -0.12, proud * 0.6, EDGE);
  band('lead', -0.12, 0.05, proud, LEAD_DARK);
}

/** A buttress or block against a wall with a sloping lead or stone top. */
function block(out, F, [u0, u1], y0, front, back, d, { slot = 'brick', color = BRICK, cap = 'lead', capColor = LEAD, d0 = 0 } = {}) {
  const P = F.P;
  quad4(out, slot, P(u0, y0, d), P(u1, y0, d), P(u1, front, d), P(u0, front, d), color);
  quad4(out, slot, P(u1, y0, d), P(u1, y0, d0), P(u1, back, d0), P(u1, front, d), color);
  quad4(out, slot, P(u0, y0, d0), P(u0, y0, d), P(u0, front, d), P(u0, back, d0), color);
  quad4(out, cap, P(u0, front, d), P(u1, front, d), P(u1, back, d0), P(u0, back, d0), capColor);
}

// ---------------------------------------------------------------------------------------- the church
/** A low gable: circle through both shoulders and the crown. */
const gable = (mid, half, shoulder, crown) => {
  const rise = crown - shoulder,
    r = (half * half + rise * rise) / (2 * rise);
  return (z) => crown - r + Math.sqrt(Math.max(0, r * r - Math.min(half, Math.abs(z - mid)) ** 2));
};
const MAIN = gable(DOME, 9.1, 17, 20.6); // over the cross arm of the dome
const WEST = gable(VAULT, 7, 17.2, 19.9); // over the west bay
const FRONT = (x) => 17.3 + 3.1 * (1 - Math.min(1, Math.abs(x) / HW)); // west wall above the narthex
const Z = { atrium: -28.2, west: -19.6, bay: -18.2, pier: -4.2, main: -1.6, east: 16.6, room: 22, end: 28.2 };

const row = (mid, n, step, half, low, spring) => Array.from({ length: n }, (_, i) => ({ z: mid + (i - (n - 1) / 2) * step, half, low, spring }));

function flank(out, s, detail) {
  const F = facade([s * HW, 0], [0, -s]);
  const north = s > 0;
  const span = (a, b) => (s > 0 ? [-b, -a] : [a, b]);
  const u = (z) => -s * z;
  const onto = (list) => list.map((h) => ({ ...h, u: u(h.z) }));
  const top = (f) => (typeof f === 'function' ? (v) => f(-s * v) : f);
  const wall = (z0, z1, y0, Y, list, seed, share) => {
    const holes = onto(list);
    skin(out, F, span(z0, z1), y0, top(Y), holes, detail);
    courses(out, F, span(z0, z1), [y0, top(Y)], detail, seed, holes, share);
  };
  // Cross arm of the dome: five rows of windows under the gable.
  const M = [Z.main, Z.east];
  const [r1, r2, r3, r4] = [row(DOME, 3, 3.1, 0.75, 15, 17.1), row(DOME, 5, 3.15, 0.75, 11.4, 13.5), row(DOME, 5, 3.15, 0.75, 6.7, 8.7), row(DOME, 5, 3.15, 0.62, 1.9, 3.5)];
  r1[1].low = 15.4;
  r1[1].spring = 17.5;
  wall(...M, 14.7, MAIN, r1, 11, 0.24);
  wall(...M, 10.2, 14.7, r2, 23);
  wall(...M, 5.4, 10.2, r3, 37);
  // The thick lower wall and its lead ledge.
  const G = facade([s * (HW + 0.8), 0], [0, -s]);
  skin(out, G, span(...M), LOW, 4.9, onto(r4), detail, { color: DUSK });
  courses(out, G, span(...M), [-1.2, 4.9], detail, 51, onto(r4), 0.5);
  quad4(out, 'lead', G.P(span(...M)[0], 4.9), G.P(span(...M)[1], 4.9), F.P(span(...M)[1], 5.6, 0.02), F.P(span(...M)[0], 5.6, 0.02), LEAD);
  for (const z of M) {
    const e = [[s * HW, LOW, z], [s * (HW + 0.8), LOW, z], [s * (HW + 0.8), 4.9, z], [s * HW, 5.6, z]];
    fan(out, 'brick', (z === Z.east) === north ? e : e.reverse(), DUSK);
  }
  // West bay.
  const W = [Z.west, Z.pier];
  const westTop = (z) => (z < Z.bay ? 17.2 : WEST(z));
  wall(...W, 14.7, westTop, row(VAULT, 2, 2.9, 0.75, 15, 17), 71, 0.24);
  wall(...W, 10.2, 14.7, row(VAULT, 4, 3.05, 0.75, 11.4, 13.5), 83);
  wall(...W, 5.4, 10.2, row(VAULT, 4, 3.05, 0.75, 6.7, 8.7), 97);
  wall(...W, LOW, 5.4, north ? [] : row(VAULT, 3, 3.6, 0.65, 1.7, 3.3), 101, 0.5);
  // The pier between the two gables.
  const notch = gable((Z.pier + Z.main) / 2, 1.3, 17, 17.7);
  wall(Z.pier, Z.main, LOW, notch, [], 113);
  // East bay: a taller block beside the cross arm, then the corner room.
  const pair = north ? [{ z: 18.4, half: 0.62, low: 6.2, spring: 8.9 }, { z: 20, half: 0.62, low: 6.2, spring: 8.9 }] : row(19.3, 2, 1.7, 0.62, 6.4, 9);
  wall(Z.east, Z.room, 4.6, 14, pair, 127);
  wall(Z.east, Z.room, LOW, 4.6, [{ z: 19.4, half: 0.75, low: 0.6, spring: 1.9 }], 131, 0.5);
  wall(Z.room, Z.end, 4.6, 12, [{ z: 25.2, half: 0.85, low: 5.9, spring: 9.2 }], 137);
  wall(Z.room, Z.end, LOW, 4.6, north ? [] : [{ z: 25, half: 0.7, low: 1.6, spring: 3.2, flat: true }], 139, 0.5);
  // The narthex end.
  wall(Z.atrium, Z.west, 4.6, 13, row(-23.9, 2, 3, 0.7, 6.2, 8.8), 149, 0.42);
  wall(Z.atrium, Z.west, FOOT + 4, 4.6, north ? [] : [{ z: -23, half: 1, low: 0.6, spring: 2.8, flat: true }], 151, 0.55);
  // Blind arch that frames the windows of each cross arm.
  if (detail > 0)
    for (const [mid, r, y] of [[DOME, 8.1, 11.2], [VAULT, 6.4, 12.1]]) {
      const n = pick(detail, 0, 6, 12, 20);
      const p = (rr, i) => [u(mid) - rr * Math.cos((Math.PI * i) / n), y + rr * Math.sin((Math.PI * i) / n)];
      const d = 0.2;
      for (let i = 0; i < n; i++) {
        const tone = detail === 3 && i % 2 ? DUSK : EDGE;
        quad4(out, 'brick', F.P(...p(r + 0.5, i), d), F.P(...p(r, i), d), F.P(...p(r, i + 1), d), F.P(...p(r + 0.5, i + 1), d), tone);
        if (detail < 2) continue;
        quad4(out, 'brick', F.P(...p(r, i), d), F.P(...p(r, i), 0), F.P(...p(r, i + 1), 0), F.P(...p(r, i + 1), d), EDGE);
        quad4(out, 'brick', F.P(...p(r + 0.5, i), 0), F.P(...p(r + 0.5, i), d), F.P(...p(r + 0.5, i + 1), d), F.P(...p(r + 0.5, i + 1), 0), EDGE);
      }
    }
  for (const [a, b, f] of [[Z.main, Z.east, MAIN], [Z.pier, Z.main, notch], [Z.west, Z.pier, westTop], [Z.east, Z.room, 14], [Z.room, Z.end, 12], [Z.atrium, Z.west, 13]]) rim(out, F, span(a, b), top(f), detail);
  // Buttresses.
  if (north) {
    block(out, F, span(-5.4, -1.7), LOW, 12.2, 13.4, 2.4);
    block(out, F, span(-17.4, -11.6), LOW, 9.4, 11.6, 1.9, { color: DUSK });
    block(out, F, span(-20.4, -18.6), LOW, 14.6, 14.9, 1.5, { color: RUBBLE, slot: 'stone' });
    courses(out, facade([HW + 2.4, 0], [0, -1]), [1.7, 5.4], [-1, 12.2], detail, 161, [], 0.4);
  } else {
    block(out, F, span(-5.4, -1.7), LOW, 3.6, 5.2, 1.9, { color: RUBBLE, slot: 'stone', cap: 'stone', capColor: MOSS });
    block(out, F, span(15.6, 17.6), LOW, 5.4, 7.2, 1.5, { color: RUBBLE, slot: 'stone', cap: 'stone', capColor: MOSS });
    block(out, F, span(-20.6, -18.6), LOW, 9.4, 11, 1.7, { color: RUBBLE, slot: 'stone', cap: 'stone', capColor: MOSS });
  }
}

/** Lead over aisles and cross arms: strips across the church at one distance along the axis after another. */
function roofs(out, detail) {
  const inner = 7.7;
  for (const s of [-1, 1]) {
    const strip = (z0, z1, f0, f1, x0 = inner, x1 = HW) => {
      const p = [[s * x0, f0(x0, z0), z0], [s * x1, f0(x1, z0), z0], [s * x1, f1(x1, z1), z1], [s * x0, f1(x0, z1), z1]];
      const tone = LEAD;
      if (s > 0) for (const t of [[0, 2, 1], [0, 3, 2]]) fan(out, 'lead', t.map((i) => p[i]), tone);
      else for (const t of [[0, 1, 2], [0, 2, 3]]) fan(out, 'lead', t.map((i) => p[i]), tone);
    };
    const run = (z0, z1, f, step) => {
      const n = Math.max(1, Math.round((z1 - z0) / step));
      for (let i = 0; i < n; i++) strip(z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n, f, f);
    };
    const step = pick(detail, 9.1, 3, 1.6, 0.9);
    run(Z.main, Z.east, (x, z) => MAIN(z), step);
    run(detail ? Z.bay : Z.west, Z.pier, (x, z) => WEST(z), step);
    run(Z.pier, Z.main, () => 17, 9);
    // East bay, rising to the wall of the choir.
    const block = (x) => 14 + ((HW - x) / 9) * 0.9,
      room = (x) => 12 + ((HW - x) / 9) * 1.7;
    run(Z.east, Z.room, block, 9);
    // The corner room falls to both of its outer walls.
    const [A, C, D] = [[s * HW, 12, Z.room], [s * inner, 12, Z.end], [s * inner, 13.7, Z.room]];
    for (const t of [[A, [s * HW, 12, Z.end], D], [[s * HW, 12, Z.end], C, D]]) fan(out, 'lead', s > 0 ? t.reverse() : t, LEAD);
    const step2 = (z, lo, hi, color = BRICK) => {
      const p = [[s * inner, lo(inner), z], [s * HW, lo(HW), z], [s * HW, hi(HW), z], [s * inner, hi(inner), z]];
      fan(out, 'brick', s > 0 ? p : p.reverse(), color);
    };
    step2(Z.east, block, () => 17);
    step2(Z.room, room, block);
  }
  // Between the west wall and the west vault.
  const n = pick(detail, 2, 4, 8, 14);
  for (let i = 0; i < n; i++) {
    const [a, b] = [-HW + (2 * HW * i) / n, -HW + (2 * HW * (i + 1)) / n];
    quad4(out, 'lead', [a, FRONT(a), Z.west], [a, FRONT(a) + 0.2, Z.bay + 1], [b, FRONT(b) + 0.2, Z.bay + 1], [b, FRONT(b), Z.west], LEAD);
  }
}

/** West wall over the narthex: a low gable, one great window between two buttresses. */
function west(out, detail) {
  const F = facade([0, Z.west], [-1, 0]);
  const holes = [{ u: 0, half: 0.8, low: 15.9, spring: 18.1 }];
  skin(out, F, [-HW, HW], 11, FRONT, holes, detail);
  courses(out, F, [-HW, HW], [15.6, FRONT], detail, 171, holes, 0.42);
  rim(out, F, [-HW, HW], FRONT, detail);
  for (const u of [-2.7, 2.7]) block(out, F, [u - 1.1, u + 1.1], 13.6, 18.9, 19.6, 1.7, { slot: 'stone', color: STONE });
  // Narthex roof, hipped at both ends.
  const [e, r] = [13, 16.1],
    hip = 3.4;
  const a = [[HW, e, Z.atrium], [-HW, e, Z.atrium], [-HW + hip, r, Z.west], [HW - hip, r, Z.west]];
  quad4(out, 'lead', ...a, LEAD);
  fan(out, 'lead', [[HW, e, Z.west], [HW, e, Z.atrium], [HW - hip, r, Z.west]], LEAD);
  fan(out, 'lead', [[-HW, e, Z.atrium], [-HW, e, Z.west], [-HW + hip, r, Z.west]], LEAD);
  const N = facade([0, Z.atrium], [-1, 0]);
  const W = row(0, 5, 5.6, 0.75, 7.2, 9.4).map((h) => ({ ...h, u: h.z }));
  skin(out, N, [-HW, HW], 5, 13, W, detail);
  skin(out, N, [-HW, HW], FOOT + 4, 5, [{ u: 0, half: 1.3, low: -3.7, spring: 0.4, tone: WOOD, door: true }, { u: -5, half: 0.9, low: -3.7, spring: 0, blind: true, tone: DUSK }, { u: 5, half: 0.9, low: -3.7, spring: 0, blind: true, tone: DUSK }], detail, { color: DUSK });
  courses(out, N, [-HW, HW], [5, 13], detail, 181, W, 0.4);
  rim(out, N, [-HW, HW], 13, detail);
}

/** East end: end walls of the corner rooms, the stepped choir roof and the apse. */
function east(out, detail) {
  const E = facade([0, Z.end], [1, 0]);
  const inner = 6.6;
  for (const s of [-1, 1]) {
    const span = s > 0 ? [inner, HW] : [-HW, -inner];
    // The southern room keeps the wavy cornice of its two small vaults.
    const top = s > 0 ? 12 : (x) => 12.1 + 0.5 * (1 + Math.cos(((x + HW) / (HW - inner)) * Math.PI * 1.9));
    const holes = [9.2, 13.6].map((x) => ({ u: s * x, half: 0.72, low: 6, spring: 8.4 }));
    skin(out, E, span, 4.6, top, holes, detail);
    courses(out, E, span, [4.6, top], detail, 191 + s, holes);
    const lower = [{ u: s * 13.4, half: 0.8, low: 1.5, spring: 3.2, flat: true }, { u: s * 9, half: 0.8, low: 0.9, spring: 1.5, blind: true, tone: DUSK, plain: true }];
    skin(out, E, span, LOW, 4.6, lower, detail);
    courses(out, E, span, [0.4, 4.6], detail, 197 + s, lower, 0.45);
    rim(out, E, span, top, detail);
    // Back of the wavy cornice over the roof.
    if (s < 0) {
      const back = facade([0, Z.end - 0.02], [-1, 0]);
      skin(out, back, [inner, HW], 11.9, (u) => top(-u) + 0.05, [], detail, { color: EDGE });
    }
  }
  // Walls of the choir over the aisles, in two steps, each under its own gabled roof.
  const step = (x, z0, z1, y0, eave, ridge) => {
    for (const s of [-1, 1]) {
      const p = [[s * x, y0, z0], [s * x, y0, z1], [s * x, eave, z1], [s * x, eave, z0]];
      quad4(out, 'brick', ...(s > 0 ? [p[1], p[0], p[3], p[2]] : p), BRICK);
      const o = x + 0.3;
      const q = [[s * o, eave - 0.1, z0], [s * o, eave - 0.1, z1 + 0.25], [0, ridge, z1 + 0.25], [0, ridge, z0]];
      quad4(out, 'lead', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), LEAD);
      if (detail > 1) {
        const l = [[s * o, eave - 0.45, z1 + 0.25], [s * o, eave - 0.1, z1 + 0.25], [0, ridge, z1 + 0.25], [0, ridge - 0.35, z1 + 0.25]];
        fan(out, 'lead', s > 0 ? l : l.reverse(), LEAD_DARK);
      }
    }
    fan(out, 'brick', [[-x, y0, z1], [x, y0, z1], [x, eave, z1], [0, ridge - 0.12, z1], [-x, eave, z1]], WARM);
  };
  step(7.9, 14, 20.6, 13.4, 17.5, 20.6);
  step(7.5, 20.6, 23.6, 13, 16.6, 19.2);
  // Apse of three sides.
  const ring = [[-6.6, 23.6], [-6.6, 28.2], [-3.6, 31.3], [3.6, 31.3], [6.6, 28.2], [6.6, 23.6]];
  const eave = 15.6;
  for (let i = 0; i + 1 < ring.length; i++) {
    const F = wallFace(ring[i], ring[i + 1]);
    const L = F.length;
    const outer = i === 1 || i === 2 || i === 3;
    const holes = outer ? [{ u: L / 2, half: i === 2 ? 1.15 : 0.95, low: 2.9, spring: 7.4 }] : [];
    if (outer) {
      skin(out, F, [0, L], LOW, eave, holes, detail, { color: WARM });
      courses(out, F, [0, L], [1.7, eave], detail, 211 + i, holes, 0.26);
      fbox(out, 'stone', F, -0.12, L + 0.12, LOW, 1.5, -0.3, 0.32, RUBBLE);
    } else flat(out, 'brick', F, 0, L, 11.4, eave, 0, BRICK);
    rim(out, F, [0, L], eave, detail, 0.45);
  }
  const apex = [0, 18.4, 24.4];
  for (let i = 0; i + 1 < ring.length; i++) {
    const g = ([x, z]) => [x * 1.05, eave + 0.02, z + (z > 24 ? 0.35 : 0)];
    fan(out, 'lead', [g(ring[i]), g(ring[i + 1]), apex], LEAD);
  }
  fan(out, 'lead', [[6.93, eave + 0.02, 23.6], [0, 18.4, 23.6], apex], LEAD);
  fan(out, 'lead', [[0, 18.4, 23.6], [-6.93, eave + 0.02, 23.6], apex], LEAD);
}

/** The oval roof of the west vault on its bowed wall. */
function vault(out, detail) {
  const [b, e, apex] = [15.5, 22.1, 24.8];
  const half = [[8.3, 1.2], [8.7, -7], [8.7, -12], [8, -17.3], [5.4, -18.2], [2.2, -18.6]];
  const ring = [...half, ...half.map(([x, z]) => [-x, z]).reverse()];
  for (let i = 0; i + 1 < ring.length; i++) {
    const F = wallFace(ring[i + 1], ring[i]);
    const holes = i === 3 || i === 4 || i === 6 || i === 7 ? [{ u: F.length / 2, half: 0.5, low: 20, spring: 20.8, depth: 0.5 }] : [];
    skin(out, F, [0, F.length], b, e, holes, detail);
    courses(out, F, [0, F.length], [18.4, e], detail, 223 + i, holes, 0.35);
    rim(out, F, [0, F.length], e, detail, 0.4);
  }
  // Slightly swelling lead, seam by seam round the crown.
  const m = pick(detail, 1, 2, 4, 6);
  const eave = ring.flatMap((p, i) => (i + 1 < ring.length ? Array.from({ length: detail === 3 ? 3 : 1 }, (_, k) => [p[0] + ((ring[i + 1][0] - p[0]) * k) / (detail === 3 ? 3 : 1), p[1] + ((ring[i + 1][1] - p[1]) * k) / (detail === 3 ? 3 : 1)]) : [p]));
  const point = ([x, z], k) => {
    const t = k / m,
      q = 1.04 * (1 - t);
    return [x * q, e + 0.05 + (apex - e) * (1 - (1 - t) ** 2 * 0.45 - (1 - t) * 0.55), VAULT + (z - VAULT) * q];
  };
  for (let i = 0; i + 1 < eave.length; i++)
    for (let k = 0; k < m; k++) {
      const [p, q] = [eave[i + 1], eave[i]];
      const f = [point(p, k), point(q, k), point(q, k + 1), point(p, k + 1)];
      fan(out, 'lead', k === m - 1 ? f.slice(0, 3) : f, i % 2 && detail === 3 ? rgb('a2a7a9') : LEAD);
    }
}

/** Square base, brick ring, the drum of twenty bays between piers, and the dome. */
function dome(out, detail) {
  const c = [0, DOME];
  const sides = pick(detail, 10, 20, 40, 40);
  const turn = Math.PI / 20;
  lathe(out, 'brick', c, [[14.5, 10.4, 10.4], [21.5, 10.4, 10.4]], sides, WARM, { capTop: false, rotation: turn });
  lathe(out, 'lead', c, [[21.5, 10.65, 10.65], [21.7, 10.65, 10.65], [22.5, 9.4, 9.4]], sides, LEAD_DARK, { capTop: false, rotation: turn });
  const R = 9.45,
    bays = 20;
  if (detail === 0) {
    lathe(out, 'brick', c, [[22, R, R], [25.8, R, R]], 10, BRICK, { capTop: false, rotation: turn });
    lathe(out, 'plaster', c, [[25.8, R, R], [28.8, 10, 10]], 10, CREAM, { capTop: false, rotation: turn });
  } else {
    const half = R * Math.tan(Math.PI / bays);
    for (let i = 0; i < bays; i++) {
      const a = (i * 2 * Math.PI) / bays;
      const F = facade([R * Math.cos(a), DOME + R * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      const open = i % 2 === 0;
      const h = { u: 0, half: 0.86, low: 22.9, spring: 25.95, depth: 0.7, plain: true, ...(open ? {} : { blind: true }) };
      skin(out, F, [-half, half], 22.3, 27.7, [h], detail, { slot: 'plaster', color: CREAM });
      // The brick pier on the corner between two bays.
      const b = a + Math.PI / bays;
      const G = facade([R * Math.cos(b), DOME + R * Math.sin(b)], [Math.sin(b), -Math.cos(b)]);
      block(out, G, [-0.62, 0.62], 22.2, 25.5, 25.95, 0.85, { color: detail > 1 && i % 3 === 0 ? DUSK : BRICK, capColor: LEAD_DARK, d0: -0.1 });
      if (detail === 3) {
        quad4(out, 'lead', G.P(-0.7, 25.42, 0.95), G.P(0.7, 25.42, 0.95), G.P(0.7, 25.55, 0.95), G.P(-0.7, 25.55, 0.95), LEAD_DARK);
        for (const y of [23, 24.1]) flat(out, 'brick', G, -0.6, 0.6, y, y + 0.4, 0.88, WARM);
      }
    }
    lathe(out, 'plaster', c, [[27.7, R / Math.cos(Math.PI / 20), R / Math.cos(Math.PI / 20)], [28.4, 9.75, 9.75], [28.75, 10.1, 10.1]], 20, CREAM, { capTop: false, rotation: turn });
  }
  // Two heavy buttresses lean on the drum over the west vault.
  for (const a of [Math.PI * 1.5 - 0.62, Math.PI * 1.5 + 0.62]) {
    const F = facade([9.2 * Math.cos(a), DOME + 9.2 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    block(out, F, [-1.4, 1.4], 18, 26.4, 28, 2.6, { slot: 'stone', color: STONE });
    if (detail > 0) block(out, F, [-1.3, 1.3], 17, 22.4, 24.2, 3.9, { slot: 'stone', color: RUBBLE, d0: 2.6 });
  }
  const n = pick(detail, 10, 20, 40, 40);
  const profile = [[28.72, 10.35], [28.88, 10.35], [29.5, 8.9], [30.6, 7.5], [31.6, 5.7], [32.4, 3.7], [32.9, 1.7], [33, 0]];
  const keep = detail === 0 ? [1, 3, 5, 7] : detail === 1 ? [0, 1, 2, 3, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
  lathe(out, 'lead', c, keep.map((i) => [profile[i][0], profile[i][1], profile[i][1]]), n, LEAD, { capTop: false, rotation: turn });
  if (detail === 3)
    // Rolls of the lead every second seam.
    for (let i = 0; i < 40; i += 2) {
      const a = turn + (i * 2 * Math.PI) / 40;
      for (let k = 1; k + 2 < profile.length; k++) {
        const [y, r] = profile[k],
          [Y, q] = profile[k + 1];
        const p = (rr, yy, d) => [rr * Math.cos(a + d / Math.max(rr, 0.5)), yy + 0.06, DOME + rr * Math.sin(a + d / Math.max(rr, 0.5))];
        quad4(out, 'lead', p(r, y, 0.09), p(r, y, -0.09), p(q, Y, -0.09), p(q, Y, 0.09), LEAD_DARK);
      }
    }
  lathe(out, 'lead', c, [[32.7, 1.15, 1.15], [33.6, 1.05, 1.05]], pick(detail, 4, 6, 8, 12), LEAD_DARK);
  const f = pick(detail, 4, 5, 6, 10);
  const knob = [[33.6, 0.42], [34, 0.3], [34.5, 0.62], [35, 0.62], [35.4, 0.26], [36.6, 0.2], [36.8, 0.3], [37, 0.12], [37.6, 0]];
  const bits = detail === 0 ? [0, 2, 8] : detail === 1 ? [0, 3, 4, 8] : knob.map((_, i) => i);
  lathe(out, 'plaster', c, bits.map((i) => [knob[i][0], knob[i][1], knob[i][1]]), f, GOLD);
  if (detail > 1) {
    // The crescent.
    const C = (r, a, d) => [d, 37.95 + r * Math.sin(a), DOME + r * Math.cos(a)];
    for (let i = 0; i < 6; i++) {
      const [a, b] = [Math.PI * (0.62 + (1.76 * i) / 6), Math.PI * (0.62 + (1.76 * (i + 1)) / 6)];
      for (const s of [1, -1]) {
        const q = [C(0.42, a, 0.04 * s), C(0.42, b, 0.04 * s), C(0.28, b, 0.04 * s), C(0.28, a, 0.04 * s)];
        quad4(out, 'plaster', ...(s < 0 ? q : q.reverse()), GOLD);
      }
    }
  }
}

// ----------------------------------------------------------------------------------- entrance and atrium
/** The low entrance block on the north side, its porch and its lead canopy. */
function entrance(out, detail) {
  const [x0, x1, z0, z1] = [HW, 27.4, -30, -4.2];
  const N = facade([x1, 0], [0, -1]);
  const holes = [{ u: 7, half: 0.85, low: -0.5, spring: 1.3, tone: WOOD, door: true }, { u: 24.5, half: 0.7, low: 1.6, spring: 3 }, { u: 28, half: 0.7, low: 1.6, spring: 3 }];
  skin(out, N, [-z1, -z0], FOOT + 3, 4.9, holes, detail);
  courses(out, N, [-z1, -z0], [-0.6, 4.9], detail, 241, holes, 0.45);
  for (const [z, s] of [[z1, 1], [z0, -1]]) {
    const F = facade([0, z], [s, 0]);
    const span = s > 0 ? [x0, x1] : [-x1, -x0];
    const top = (u) => 4.9 + ((x1 - s * u) / (x1 - x0)) * 0.9;
    skin(out, F, span, FOOT + 3, top, s > 0 ? [{ u: 22, half: 0.8, low: 1.4, spring: 3 }] : [], detail);
    courses(out, F, span, [-0.6, 4.9], detail, 251 + s, s > 0 ? [{ u: 22, half: 0.8, low: 1.4, spring: 3 }] : [], 0.45);
    rim(out, F, span, top, detail);
  }
  rim(out, N, [-z1, -z0], 4.9, detail);
  quad4(out, 'lead', [x1, 4.95, z1], [x1, 4.95, z0], [x0, 5.85, z0], [x0, 5.85, z1], LEAD);
  // Porch: a walled bay with the wooden doors, under a lead roof that runs on over them.
  const [px, a, b] = [31.5, -20.8, -11.7];
  const P = facade([px, 0], [0, -1]);
  const doors = [13.7, 16.25, 18.8].map((u) => ({ u, half: 0.95, low: -1.1, spring: 1.8, flat: true, door: true, tone: WOOD, depth: 0.6 }));
  skin(out, P, [-b, -a], FOOT + 3, 3.4, doors, detail, { color: DUSK });
  for (const [z, s] of [[b, 1], [a, -1]]) {
    const F = facade([0, z], [s, 0]);
    flat(out, 'brick', F, s > 0 ? x1 : -px, s > 0 ? px : -x1, FOOT + 3, 3.4, 0, BRICK);
    const q = [[x1, 3.4, z], [px, 3.4, z], [x1, 4.6, z]];
    fan(out, 'brick', s > 0 ? q : q.reverse(), BRICK);
  }
  const o = 0.9;
  quad4(out, 'lead', [px + o, 3.2, b + o], [px + o, 3.2, a - o], [x1, 4.62, a - o], [x1, 4.62, b + o], LEAD);
  if (detail > 1) {
    quad4(out, 'lead', [px + o, 3.05, b + o], [px + o, 3.05, a - o], [px + o, 3.2, a - o], [px + o, 3.2, b + o], LEAD_DARK);
    quad4(out, 'lead', [px + o, 3.05, a - o], [px + o, 3.05, b + o], [x1, 4.47, b + o], [x1, 4.47, a - o], LEAD_DARK);
  }
}

/** The atrium: high rubble walls round vaulted ranges, with arcades on a sunken court. */
function atrium(out, detail) {
  const [x0, x1, z1] = [-16.75, 16.6, Z.atrium];
  const ends = [-68.3, -72.2]; // the west wall runs askew
  const court = { x0: -4.9, x1: 4.6, z0: -56.8, z1: -35.8, floor: -3.7 };
  const roof = 2.5,
    wall = 3.4;
  const S = facade([x0, 0], [0, 1]),
    N = facade([x1, 0], [0, -1]);
  // The long southern wall stands higher beside the church and carries blind arches.
  const blind = Array.from({ length: 7 }, (_, i) => ({ u: -31.5 - i * 5.4, half: 1.9, low: -7, spring: -1.6, blind: true, tone: DUSK, depth: 0.4 }));
  skin(out, S, [ends[0], z1], FOOT, 1.8, blind, detail, { slot: 'stone', color: RUBBLE });
  const step = (z) => (z > -39 ? 5.8 : wall + 0.6 * noise(Math.floor(z / 4)));
  const parts = detail > 1 ? [-68.3, -63, -57, -51, -45, -39, z1] : [-68.3, -39, z1];
  for (let i = 0; i + 1 < parts.length; i++) {
    const y = step((parts[i] + parts[i + 1]) / 2);
    flat(out, 'stone', S, parts[i], parts[i + 1], 1.8, y, 0, STONE);
    // Coping and the inner face.
    quad4(out, 'stone', [x0, y, parts[i]], [x0, y, parts[i + 1]], [x0 + 1, y, parts[i + 1]], [x0 + 1, y, parts[i]], MOSS);
    quad4(out, 'stone', [x0 + 1, roof - 0.3, parts[i + 1]], [x0 + 1, roof - 0.3, parts[i]], [x0 + 1, y, parts[i]], [x0 + 1, y, parts[i + 1]], RUBBLE);
    for (const [z, s] of [[parts[i], -1], [parts[i + 1], 1]]) {
      const q = [[x0, 1.8, z], [x0 + 1, 1.8, z], [x0 + 1, y, z], [x0, y, z]];
      quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), RUBBLE);
    }
    courses(out, S, [parts[i], parts[i + 1]], [1.8, y], detail, 261 + i, [], 0.35);
  }
  courses(out, S, [ends[0], z1], [-6.5, 1.8], detail, 281, blind, 0.35);
  // The northern and the slanting western wall.
  flat(out, 'stone', N, -z1, -ends[1], FOOT, wall, 0, RUBBLE);
  courses(out, N, [-z1, -ends[1]], [-6.5, wall], detail, 291, [], 0.4);
  const W = wallFace([x1, ends[1]], [x0, ends[0]]);
  const slits = [6, 13, 20, 27].map((u) => ({ u, half: 0.6, low: -1.2, spring: 0.4, flat: true }));
  skin(out, W, [0, W.length], FOOT, wall, slits, detail, { slot: 'stone', color: RUBBLE });
  courses(out, W, [0, W.length], [-6.5, wall], detail, 301, slits, 0.4);
  // Tops of these two walls and their inner faces.
  const slant = (x) => ends[0] + ((x - x0) / (x1 - x0)) * (ends[1] - ends[0]);
  quad4(out, 'stone', [x1, wall, z1], [x1, wall, ends[1]], [x1 - 1, wall, slant(x1 - 1) + 1], [x1 - 1, wall, z1], MOSS);
  quad4(out, 'stone', [x1, wall, ends[1]], [x0, wall, ends[0]], [x0 + 1, wall, slant(x0 + 1) + 1], [x1 - 1, wall, slant(x1 - 1) + 1], MOSS);
  flat(out, 'stone', facade([x1 - 1, 0], [0, 1]), slant(x1 - 1) + 1, z1, roof - 0.3, wall, 0, RUBBLE);
  quad4(out, 'stone', [x0 + 1, roof - 0.3, slant(x0 + 1) + 1], [x1 - 1, roof - 0.3, slant(x1 - 1) + 1], [x1 - 1, wall, slant(x1 - 1) + 1], [x0 + 1, wall, slant(x0 + 1) + 1], RUBBLE);
  // Lead terraces that fall a little to the court.
  const [a, b, c, d] = [x0 + 1, x1 - 1, z1, 0];
  const lo = 1.7;
  const o = 0.35;
  const [cx0, cx1, cz0, cz1] = [court.x0 - o + 0.7, court.x1 + o - 0.7, court.z0 - o + 0.7, court.z1 + o - 0.7];
  void d;
  quad4(out, 'lead', [a, roof, slant(a) + 1], [a, roof, c], [cx0, lo, cz1], [cx0, lo, cz0], LEAD);
  quad4(out, 'lead', [b, roof, c], [b, roof, slant(b) + 1], [cx1, lo, cz0], [cx1, lo, cz1], LEAD);
  quad4(out, 'lead', [a, roof, c], [b, roof, c], [cx1, lo, cz1], [cx0, lo, cz1], LEAD);
  quad4(out, 'lead', [b, roof, slant(b) + 1], [a, roof, slant(a) + 1], [cx0, lo, cz0], [cx1, lo, cz0], LEAD);
  // The court and its arcades.
  quad4(out, 'stone', [court.x0, court.floor, court.z1], [court.x1, court.floor, court.z1], [court.x1, court.floor, court.z0], [court.x0, court.floor, court.z0], MOSS);
  const sides = [
    [facade([court.x0, 0], [0, -1]), [-court.z1, -court.z0], 5],
    [facade([court.x1, 0], [0, 1]), [court.z0, court.z1], 5],
    [facade([0, court.z0], [1, 0]), [court.x0, court.x1], 3],
    [facade([0, court.z1], [-1, 0]), [-court.x1, -court.x0], 3],
  ];
  for (const [F, [u0, u1], n] of sides) {
    const w = (u1 - u0) / n;
    const arches = Array.from({ length: n }, (_, i) => ({ u: u0 + w * (i + 0.5), half: Math.min(1.25, w / 2 - 0.5), low: court.floor, spring: -1.1, depth: 1.2, tone: rgb('55483e'), door: true }));
    skin(out, F, [u0, u1], court.floor, lo, arches, detail, { slot: 'brick', color: BRICK });
    rim(out, F, [u0, u1], lo, detail, 0.3);
  }
}

function build(out, detail) {
  for (const s of [-1, 1]) flank(out, s, detail);
  roofs(out, detail);
  west(out, detail);
  east(out, detail);
  vault(out, detail);
  dome(out, detail);
  entrance(out, detail);
  atrium(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: Object.keys(surfaces) });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
