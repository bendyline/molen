/**
 * Khan Mohammad Mridha Mosque, Dhaka, 1704-06: a small three-domed Mughal mosque with corner minarets, lifted above the street
 * on a platform of vaulted rooms with arcaded verandahs. A straight stair of 25 steps climbs the east side to a tall gateway;
 * the low madrasa stands on the north-east corner of the terrace.
 *
 * Frame (footprint.json): origin the middle of the platform, +Z the stair and gate (east), +X north, Y = 0 the garden.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { arch, archBand, archWall, faces, fbox, flat, lathe, panel, pick, prism, quad4, rgb, tri } from './arcade.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  dome: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  floor: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  yard: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.7 },
};

const WALL = rgb('cb9a7f'), // the platform and gate, pale salmon plaster
  WALL2 = rgb('c08a6d'),
  WORN = rgb('6d5a4e'), // blackened tops
  NICHE = rgb('b27f64'),
  MOSQUE = rgb('cd7f57'), // the mosque's stronger orange
  BAND = rgb('d98c63'),
  HOLLOW = rgb('b26a46'),
  DOME = rgb('ba8b75'),
  TERRACE = rgb('a59d92'),
  RED = rgb('ad5a4a'),
  STEP = rgb('77736c'),
  YARD = rgb('978e80'),
  SHADE = rgb('6f4f3e'),
  DARK = rgb('2e2520'),
  SLAB = rgb('3a322d'),
  WHITE = rgb('e6dedb'),
  DOOR = rgb('7d241b'),
  PETAL = rgb('b98469');

const X = 14.48, // half the platform north to south
  Z = 19.05, // half of it east to west
  P = 5.1, // the terrace
  EAVE = 4.75,
  LOW = -2;

const faceZ = (z, s) => facade([0, z], [s, 0]), // looks along s·Z, u = s·x
  side = (x, s) => facade([x, 0], [0, -s]); // looks along s·X, u = -s·z

/** A parapet with a row of blind merlons in relief. */
function merlons(out, detail, F, u0, u1, y0, h, d, { pitch = 0.42, thick = 0.16, color = WALL, hollow = NICHE, slot = 'plaster', tipped = false } = {}) {
  fbox(out, slot, F, u0, u1, y0, y0 + h, d - thick, d, color, { bottom: true });
  if (detail < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / (detail < 3 ? pitch * 1.45 : pitch))),
    step = (u1 - u0) / n,
    hw = step * 0.34,
    pts = arch(hw, h * 0.32, pick(detail, 1, 1, 1, 2), detail < 3 ? 'point' : 'four');
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * step;
    panel(out, slot, F, u, y0 + h * 0.08, y0 + h * 0.56, pts, d + 0.012, hollow);
    if (detail > 2) archBand(out, slot, F, u, y0 + h * 0.08, y0 + h * 0.56, pts, step * 0.09, d + 0.035, color, 0.035);
  }
  if (tipped) fbox(out, slot, F, u0, u1, y0 + h, y0 + h + 0.06, d - thick - 0.02, d + 0.03, WORN, { bottom: true });
}

/** A thin sloping eave along a wall. */
function eave(out, F, u0, u1, y, reach, { color = WORN, slot = 'plaster', drop = 0.14, thick = 0.09 } = {}) {
  const p = (u, h, d) => F.P(u, h, d);
  quad4(out, slot, p(u0, y - drop, reach), p(u1, y - drop, reach), p(u1, y, 0), p(u0, y, 0), color);
  quad4(out, slot, p(u0, y - drop - thick, reach), p(u1, y - drop - thick, reach), p(u1, y - drop, reach), p(u0, y - drop, reach), color);
  quad4(out, slot, p(u0, y - thick, 0), p(u1, y - thick, 0), p(u1, y - drop - thick, reach), p(u0, y - drop - thick, reach), WALL2);
  quad4(out, slot, p(u0, y - thick, 0), p(u0, y - drop - thick, reach), p(u0, y - drop, reach), p(u0, y, 0), color);
  quad4(out, slot, p(u1, y - drop - thick, reach), p(u1, y - thick, 0), p(u1, y, 0), p(u1, y - drop, reach), color);
}

/** The verandah of the rooms under the terrace: arches, sunk panels between them, eave and merlons over it. */
function verandah(out, detail, F, u0, u1, bays, { closed = [], corner = [], parapet = [[u0, u1]] } = {}) {
  const HW = 0.74,
    SILL = 0.95,
    SPRING = 2.75,
    RISE = 0.78;
  if (detail < 2) {
    flat(out, 'plaster', F, u0, u1, LOW, P, 0, WALL);
    for (const u of bays) panel(out, 'dark', F, u, SILL, SPRING, arch(HW, RISE, 1, 'point'), 0.03, detail ? DARK : SLAB);
  } else {
    // The arches next to a corner are shallower, or they would run into those round it.
    const pts = arch(HW, RISE, pick(detail, 1, 1, 3, 5)),
      deep = (u) => (closed.includes(u) ? 0.3 : corner.includes(u) ? 1 : 1.9);
    archWall(out, 'plaster', F, u0, u1, LOW, P, bays.map((u) => ({ u, hw: HW, sill: SILL, spring: SPRING, pts, depth: deep(u), back: closed.includes(u) ? WALL2 : SHADE })), { color: WALL, reveal: WALL2, floor: YARD });
    for (const u of bays) {
      if (closed.includes(u)) flat(out, 'dark', F, u - 0.5, u + 0.5, SILL + 0.05, SPRING + 0.1, -0.27, DARK);
      else panel(out, 'dark', F, u, SILL, SPRING - 0.5, arch(0.5, 0.45, pick(detail, 1, 1, 1, 3), 'point'), 0.04 - deep(u), DARK);
    }
    // Sunk panels: a wide one over each arch, a tall one with two low ones between arches.
    const edge = [u0 + 0.1, ...bays.slice().sort((a, b) => a - b).flatMap((u) => [u - HW - 0.3, u + HW + 0.3]), u1 - 0.1];
    for (const u of bays) flat(out, 'plaster', F, u - HW - 0.1, u + HW + 0.1, 3.88, 4.22, 0.012, NICHE);
    for (let i = 0; i < edge.length; i += 2) {
      const w = edge[i + 1] - edge[i],
        m = (edge[i] + edge[i + 1]) / 2,
        hw = Math.min(0.68, w / 2 - 0.12);
      if (hw < 0.2) continue;
      for (const [a, b] of detail > 2 ? [[1.9, 3.1], [3.32, 3.66], [3.88, 4.22]] : [[1.9, 3.1], [3.88, 4.22]]) flat(out, 'plaster', F, m - hw, m + hw, a, b, 0.012, NICHE);
    }
    if (detail > 2)
      for (const u of bays) {
        // Streaks under the rain spouts.
        flat(out, 'plaster', F, u + HW + 0.12, u + HW + 0.3, 1.1, EAVE - 0.35, 0.02, WORN);
        fbox(out, 'plaster', F, u - HW - 0.2, u + HW + 0.2, 3.72, 3.8, 0, 0.05, WALL);
      }
  }
  if (detail > 0) eave(out, F, u0 - 0.3, u1 + 0.3, EAVE, 0.8);
  for (const [a, b] of parapet) merlons(out, detail, F, a, b, P, 0.78, 0.06, { pitch: 0.52, thick: 0.3, tipped: detail > 2 });
}

function platform(out, detail) {
  // Floor, with the red-painted prayer ground before the mosque.
  quad4(out, 'floor', [-X, P, Z], [X, P, Z], [X, P, -Z], [-X, P, -Z], TERRACE);
  if (detail > 0) quad4(out, 'floor', [-9.5, P + 0.02, 16.4], [6.6, P + 0.02, 16.4], [6.6, P + 0.02, 4.6], [-9.5, P + 0.02, 4.6], RED);

  const south = Array.from({ length: 11 }, (_, i) => -Z + (Z * 2 * (i + 0.5)) / 11),
    west = Array.from({ length: 8 }, (_, i) => -X + (X * 2 * (i + 0.5)) / 8),
    north = [-16.05, -12.2, -10.1, -8, -2.1, 0, 2.1, 8, 10.1, 12.2, 16.05];
  verandah(out, detail, side(-X, -1), -Z, Z, south, { corner: [south[0], south[10]] });
  verandah(out, detail, faceZ(-Z, -1), -X, X, west, { corner: [west[0], west[7]] });
  verandah(out, detail, side(X, 1), -Z, Z, north, { closed: [-16.05, 16.05], parapet: [[-3, Z]] });

  // East wall, plain, with a door at its south end between two buttresses.
  const E = faceZ(Z, 1),
    door = { u: -12.2, hw: 0.8, sill: 0.85, spring: 2.2, pts: arch(0.8, 1.05, pick(detail, 1, 2, 4, 6)), depth: 1.1, back: DARK, backSlot: 'dark', reveal: WALL2 };
  if (detail > 1) archWall(out, 'plaster', E, -X, X, LOW, P, [door], { color: WALL, floor: YARD });
  else {
    flat(out, 'plaster', E, -X, X, LOW, P, 0, WALL);
    panel(out, 'dark', E, door.u, door.sill, door.spring, door.pts, 0.03, DARK);
  }
  fbox(out, 'plaster', E, -X, 9.8, P, P + 0.42, -0.45, 0, detail > 1 ? WALL : WALL2);
  if (detail > 1) fbox(out, 'plaster', E, -X, 9.8, P + 0.42, P + 0.5, -0.47, 0.03, WORN, { bottom: true });
  if (detail > 0) {
    for (const [a, b, h] of [[-14.4, -13.35, 2.8], [-11.05, -10.05, 3.4]]) {
      fbox(out, 'plaster', E, a, b, LOW, h, 0, 1.5, WALL2);
      if (detail > 1) fbox(out, 'plaster', E, a - 0.03, b + 0.03, h, h + 0.18, 0, 1.2, WORN, { bottom: true });
    }
    for (let i = 0; i < 3; i++) fbox(out, 'yard', E, -13.35, -11.05, LOW, 0.85 - i * 0.28, 0, 0.55 + i * 0.4, YARD, { bottom: true });
  }
  if (detail > 1) for (const u of [-3.9, 3.9, 9.2]) flat(out, 'dark', E, u - 0.12, u + 0.12, 4.2, 4.5, 0.03, DARK);
  // The two octagonal towers, cut down to the terrace.
  for (const x of [-7.6, 7.6]) {
    if (detail === 0) {
      prism(out, 'plaster', [x, Z + 0.35], [[LOW, 1.3], [5.9, 1.3]], 8, WALL2);
      continue;
    }
    prism(out, 'plaster', [x, Z + 0.35], [[LOW, 1.32], [5, 1.3], [5.18, 1.52], [5.3, 1.52]], 8, WALL2, { turn: Math.PI / 8 });
    prism(out, 'plaster', [x, Z + 0.35], [[5.3, 1.38], [5.95, 1.36]], 8, WORN, { turn: Math.PI / 8 });
  }
}

/** The gateway: a tall block in front of the wall with an arched niche and door, a wider and lower one behind it. */
function gate(out, detail) {
  const z0 = 17.3,
    z1 = 20.7,
    top = 9.3;
  const front = faceZ(z1, 1),
    back = faceZ(z0, -1);
  const door = { hw: 0.68, sill: P, spring: 6.45, rise: 0.62 },
    niche = { hw: 1.25, sill: P, spring: 7.45, rise: 1.1 };
  if (detail < 2) {
    abox(out, 'plaster', [-1.75, LOW, Z], [1.75, 9.9, z1], WALL, { bottom: false });
    abox(out, 'plaster', [-2.15, P - 0.1, z0], [2.15, 9.7, Z], WALL, { bottom: false });
    panel(out, 'plaster', front, 0, niche.sill, niche.spring, arch(niche.hw, niche.rise, pick(detail, 1, 2)), 0.03, WALL2);
    panel(out, 'dark', front, 0, door.sill, door.spring, arch(door.hw, door.rise, pick(detail, 1, 2)), 0.06, DARK);
    panel(out, 'dark', back, 0, door.sill, door.spring + 0.4, arch(door.hw + 0.25, door.rise, pick(detail, 1, 2)), 0.03, DARK);
    return;
  }
  const big = arch(niche.hw, niche.rise, pick(detail, 1, 1, 5, 8)),
    small = arch(door.hw, door.rise, pick(detail, 1, 1, 4, 6));
  // Front with the niche, the door in its back wall, and the passage through to the terrace.
  archWall(out, 'plaster', front, -1.75, 1.75, P, top, [{ u: 0, ...niche, pts: big, depth: 0.65 }], { color: WALL, reveal: WALL2, floorSlot: 'floor', floor: STEP });
  const inner = faceZ(z1 - 0.65, 1);
  archWall(out, 'plaster', inner, -1.3, 1.3, P, top, [{ u: 0, ...door, pts: small, depth: 0.5 }], { color: WALL2, reveal: WALL, floorSlot: 'floor', floor: STEP });
  const gardenside = { hw: 0.95, sill: P, spring: 6.75, rise: 0.85 },
    wide = arch(gardenside.hw, gardenside.rise, pick(detail, 1, 1, 4, 6));
  archWall(out, 'plaster', back, -2.15, 2.15, P - 0.1, top - 0.15, [{ u: 0, ...gardenside, pts: wide, depth: 0.5 }], { color: WALL, reveal: WALL2, floorSlot: 'floor', floor: STEP });
  // Passage: two walls, ceiling and floor.
  const a = z0 + 0.5,
    b = z1 - 1.15;
  flat(out, 'plaster', side(-1.05, 1), -b, -a, P, 7.9, 0, NICHE);
  flat(out, 'plaster', side(1.05, -1), a, b, P, 7.9, 0, NICHE);
  quad4(out, 'plaster', [-1.05, 7.9, b], [-1.05, 7.9, a], [1.05, 7.9, a], [1.05, 7.9, b], NICHE);
  quad4(out, 'floor', [-1.05, P, b], [1.05, P, b], [1.05, P, a], [-1.05, P, a], STEP);
  for (const [z, s] of [[a, 1], [b, -1]]) archWall(out, 'plaster', faceZ(z, s), -1.05, 1.05, P, 7.9, [{ u: 0, ...(s > 0 ? gardenside : door), pts: s > 0 ? wide : small, depth: 0.02, floor: false }], { color: NICHE });
  // Flanks. The front block runs down to the garden, the back one stands on the terrace.
  for (const s of [-1, 1]) {
    flat(out, 'plaster', side(s * 1.75, s), s > 0 ? -z1 : Z, s > 0 ? -Z : z1, LOW, top, 0, WALL);
    flat(out, 'plaster', side(s * 2.15, s), s > 0 ? -Z : z0, s > 0 ? -z0 : Z, P - 0.1, top - 0.15, 0, WALL);
    flat(out, 'plaster', faceZ(Z, 1), s > 0 ? 1.75 : -2.15, s > 0 ? 2.15 : -1.75, P - 0.1, top - 0.15, 0, WALL2);
  }
  abox(out, 'floor', [-1.75, top - 0.05, Z - 0.1], [1.75, top, z1], TERRACE, { bottom: false });
  abox(out, 'floor', [-2.15, top - 0.2, z0], [2.15, top - 0.15, Z], TERRACE, { bottom: false });
  // Cornice and merlons round both blocks.
  const crown = (F, u0, u1, y) => {
    fbox(out, 'plaster', F, u0 - 0.1, u1 + 0.1, y, y + 0.1, -0.1, 0.1, WORN, { bottom: true });
    merlons(out, detail, F, u0, u1, y + 0.1, 0.52, 0.02, { pitch: 0.34, thick: 0.2, color: WALL2, hollow: WORN });
  };
  crown(front, -1.75, 1.75, top);
  crown(back, -2.15, 2.15, top - 0.15);
  for (const s of [-1, 1]) {
    crown(side(s * 1.75, s), s > 0 ? -z1 : Z, s > 0 ? -Z : z1, top);
    crown(side(s * 2.15, s), s > 0 ? -Z : z0, s > 0 ? -z0 : Z, top - 0.15);
    // Pierced crosses that light the passage.
    if (detail > 2) for (const [du, dy] of [[0, 0], [-0.13, 0.13], [0.13, 0.13], [-0.13, -0.13], [0.13, -0.13]]) flat(out, 'dark', side(s * 1.75, s), -s * 19.5 + du - 0.05, -s * 19.5 + du + 0.05, 6.5 + dy - 0.05, 6.5 + dy + 0.05, 0.02, DARK);
  }
  // Rectangular frame round the niche.
  for (const s of [-1, 1]) fbox(out, 'plaster', front, s > 0 ? 1.45 : -1.75, s > 0 ? 1.75 : -1.45, P, top, 0, 0.07, WALL);
  fbox(out, 'plaster', front, -1.45, 1.45, 8.85, top, 0, 0.07, WALL);
  fbox(out, 'plaster', inner, -1.24, 1.24, 7.38, 7.46, 0, 0.06, WALL);
  flat(out, 'dark', inner, -0.42, 0.02, 7.14, 7.28, 0.03, SLAB);
}

/** 25 steps between sloping walls, with the low rooms under them. */
function stair(out, detail) {
  const z0 = 20.7,
    z1 = 30,
    N = 25,
    IN = 1.2,
    OUT = 1.75;
  if (detail < 2) {
    quad4(out, 'floor', [-IN, 0, z1], [IN, 0, z1], [IN, P, z0], [-IN, P, z0], STEP);
  } else {
    const rise = P / N,
      run = (z1 - z0) / N;
    for (let i = 0; i < N; i++) {
      const z = z1 - i * run,
        y = i * rise;
      quad4(out, 'floor', [-IN, y, z], [IN, y, z], [IN, y + rise, z], [-IN, y + rise, z], WORN);
      quad4(out, 'floor', [-IN, y + rise, z], [IN, y + rise, z], [IN, y + rise, z - run], [-IN, y + rise, z - run], STEP);
    }
  }
  const h0 = P + 0.75,
    h1 = 1.05;
  for (const s of [-1, 1]) {
    const F = side(s * OUT, s),
      G = side(s * IN, -s),
      u = (z) => -s * z,
      v = (z) => s * z;
    const wall = (f, m, base) => {
      const [p, q] = [f.P(m(z0), base, 0), f.P(m(z1), base, 0)],
        [r, t] = [f.P(m(z1), h1, 0), f.P(m(z0), h0, 0)];
      m(z0) < m(z1) ? quad4(out, 'plaster', p, q, r, t, WALL) : quad4(out, 'plaster', q, p, t, r, WALL);
    };
    wall(F, u, LOW);
    if (detail > 0) wall(G, v, 0);
    const [a, b] = s > 0 ? [IN, OUT] : [-OUT, -IN];
    quad4(out, 'plaster', [a, h1, z1], [b, h1, z1], [b, h0, z0], [a, h0, z0], detail > 1 ? WALL2 : WALL);
    quad4(out, 'plaster', [a, LOW, z1], [b, LOW, z1], [b, h1, z1], [a, h1, z1], WALL);
    if (detail < 1) continue;
    // Under the stair: panels, a door, a small eave with merlons, and an arched way in.
    const at = (z) => -s * z,
      rect = (za, zb, y0, y1, d, slot, c) => flat(out, slot, F, Math.min(at(za), at(zb)), Math.max(at(za), at(zb)), y0, y1, d, c);
    rect(20.85, 21.9, 0.05, 1.5, 0.02, 'dark', DARK);
    panel(out, 'dark', F, at(26.7), 0.05, 0.95, arch(0.56, 0.55, pick(detail, 1, 1, 3, 5)), 0.02, DARK);
    if (detail < 2) continue;
    for (const [za, zb] of [[19.35, 20.2], [22.45, 23.3], [24.25, 25.25]]) {
      rect(za, zb, 0.05, 1.45, 0.015, 'plaster', NICHE);
      rect(za, zb, 1.66, 1.98, 0.015, 'plaster', NICHE);
      const m = (za + zb) / 2;
      for (const [du, dy] of [[0, 0], [-0.14, 0.14], [0.14, 0.14], [-0.14, -0.14], [0.14, -0.14]]) flat(out, 'dark', F, at(m) + du - 0.06, at(m) + du + 0.06, 0.9 + dy - 0.06, 0.9 + dy + 0.06, 0.03, DARK);
    }
    rect(20.85, 21.9, 1.66, 1.98, 0.015, 'plaster', NICHE);
    const [ua, ub] = [at(19.1), at(23.6)].sort((p, q) => p - q);
    eave(out, F, ua, ub, 2.95, 0.5, { thick: 0.06 });
    const [uc, ud] = [at(19.3), at(22.6)].sort((p, q) => p - q);
    merlons(out, detail, F, uc, ud, 3.3, 0.62, 0.07, { pitch: 0.42, thick: 0.07 });
  }
}

/** The madrasa on the north-east corner: two halls between two small rooms, under a deep eave. */
function madrasa(out, detail) {
  const H = 3.45,
    T = 4.3;
  const ring = [[9.8, Z], [X, Z], [X, 3], [9.8, 3], [9.8, 6.9], [6.9, 6.9], [6.9, 15], [9.8, 15]];
  extrude(out, 'plaster', ring, P - 0.1, P + T, BAND, { topSlot: 'floor', topColor: TERRACE });
  if (detail === 0) return;
  const lines = [[side(6.9, -1), 6.9, 15], [side(9.8, -1), 15, Z], [side(9.8, -1), 3, 6.9], [faceZ(Z, 1), 9.8, X], [faceZ(15, 1), 6.9, 9.8], [faceZ(6.9, -1), -9.8, -6.9], [faceZ(3, -1), -X, -9.8]];
  for (const [F, a, b] of lines) {
    const inner = F === lines[1][0] || F === lines[2][0];
    eave(out, F, a - (inner && a === 15 ? 0 : 0.5), b + (inner && b === 6.9 ? 0 : 0.5), P + H, 0.75, { color: HOLLOW });
    if (detail > 1) fbox(out, 'plaster', F, a - 0.08, b + 0.08, P + T - 0.12, P + T, -0.1, 0.09, WORN, { bottom: true });
  }
  if (detail > 1) fbox(out, 'plaster', side(X, 1), -Z, -3, P + T - 0.12, P + T, -0.1, 0.09, WORN, { bottom: true });
  // Three cusped doorways to the terrace, and windows.
  const S = lines[0][0],
    pts = arch(0.62, 0.7, pick(detail, 1, 2, 8, 12), detail > 1 ? 'lobed' : 'four');
  for (const u of [8.4, 10.95, 13.5]) {
    if (detail > 1) flat(out, 'plaster', S, u - 0.9, u + 0.9, P + 0.05, P + 2.75, 0.02, MOSQUE);
    panel(out, 'dark', S, u, P, P + 1.65, pts, 0.04, DARK);
  }
  const win = (F, u, y, w = 0.36, h = 1.1) => {
    flat(out, 'dark', F, u - w, u + w, y, y + h, 0.03, DARK);
    if (detail > 1) eave(out, F, u - w - 0.15, u + w + 0.15, y + h + 0.2, 0.3, { drop: 0.05, thick: 0.05 });
  };
  win(faceZ(Z, 1), 12.1, P + 0.75);
  const N = side(X, 1);
  win(N, -16.3, P + 1.5, 0.27, 0.55);
  for (const u of [-12.7, -10.6, -8.6]) win(N, u, P + 0.55);
  if (detail < 2) return;
  const E = faceZ(15, 1);
  for (const u of [7.45, 8.35, 9.25]) for (const [a, b] of [[0.7, 1.7], [2.1, 2.6]]) flat(out, 'plaster', E, u - 0.3, u + 0.3, P + a, P + b, 0.02, HOLLOW);
  flat(out, 'dark', side(9.8, -1), 16.5, 17.3, P, P + 1.95, 0.03, DARK);
  flat(out, 'plaster', faceZ(Z, 1), 12.45, 12.75, 1.9, 2.55, 0.02, DARK);
}

/** A half-round of petals and a stem of beads: the finial of every dome and turret. */
function finial(out, detail, [x, z], y, h, r, n) {
  if (detail < 2) {
    lathe(out, 'plaster', [x, z], [[y, r, r], [y + h * 0.35, r * 0.7, r * 0.7], [y + h, 0, 0]], 4, PETAL);
    return;
  }
  const rows = [[0, 0.7], [0.12, 1.25], [0.26, 1], [0.32, 0.5], [0.4, 0.5], [0.5, 1], [0.6, 0.5], [0.72, 0.75], [0.8, 0.35], [1, 0]];
  lathe(out, 'plaster', [x, z], (detail > 2 ? rows : [[0, 0.7], [0.14, 1.2], [0.32, 0.5], [0.5, 0.9], [0.68, 0.4], [1, 0]]).map(([t, k]) => [y + h * t, r * k, r * k]), n, PETAL);
}

/** Squat dome: full at the shoulder, on a ring of mouldings, a lotus on top. */
function dome(out, detail, [x, z], y, r, h) {
  const profile = [[0, 0.95], [0.1, 1], [0.26, 1], [0.42, 0.96], [0.6, 0.86], [0.76, 0.7], [0.89, 0.49], [0.97, 0.26], [1, 0]],
    rows = pick(detail, [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  lathe(out, 'dome', [x, z], rows.map((i) => [y + h * profile[i][0], r * profile[i][1], r * profile[i][1]]), pick(detail, 10, 14, 20, 40), DOME);
  if (detail > 1) {
    const n = pick(detail, 0, 0, 24, 32);
    lathe(out, 'plaster', [x, z], [[y - 0.3, r * 0.97, r * 0.97], [y - 0.2, r * 1.01, r * 1.01], [y - 0.1, r * 0.97, r * 0.97], [y - 0.04, r * 1.01, r * 1.01], [y + 0.02, r * 0.96, r * 0.96]], n, MOSQUE, { capTop: false });
    // Lotus: a ring of petals that turn up.
    const k = pick(detail, 0, 0, 8, 12),
      R = r * 0.27;
    lathe(out, 'plaster', [x, z], [[y + h * 0.95, R * 0.95, R * 0.95], [y + h * 0.985, R * 1.05, R * 1.05], [y + h + 0.03, R * 0.5, R * 0.5]], k * 2, PETAL);
    if (detail > 2)
      for (let i = 0; i < k; i++) {
        const a = (i / k) * Math.PI * 2,
          b = Math.PI / k,
          at = (t, rr, yy) => [x + Math.cos(t) * rr, yy, z + Math.sin(t) * rr],
          y2 = y + h * 0.97;
        tri(out, 'plaster', at(a + b * 0.8, R, y2), at(a - b * 0.8, R, y2), at(a, R * 1.28, y2 + 0.12), PETAL);
        tri(out, 'plaster', at(a - b * 0.8, R * 0.95, y2 + 0.03), at(a + b * 0.8, R * 0.95, y2 + 0.03), at(a, R * 1.28, y2 + 0.12), PETAL);
      }
  }
  finial(out, detail, [x, z], y + h, r * 0.42, r * 0.055 + 0.03, pick(detail, 4, 4, 6, 10));
}

const MOULDINGS = [0.45, 1.05, 2.1, 3.1, 4.05, 4.5];

/** Octagonal turret engaged in the walls, with mouldings, a crown of leaves and a finial. `vase` stands it on a bulb. */
function turret(out, detail, [x, z], a, top, vase) {
  const n = pick(detail, 4, 4, vase ? 6 : 8, 8);
  if (detail < 2) {
    prism(out, 'plaster', [x, z], [[P - 0.1, a], [top - 0.3, a * 0.85], [top, a * 1.2]], n, MOSQUE, { turn: 0 });
    return;
  }
  const bulb = [[P - 0.05, a * 1.1], [P + 0.14, a * 1.1], [P + 0.2, a * 0.6], [P + 0.42, a * 1.15], [P + 0.66, a * 0.7], [P + 0.8, a * 1.35], [P + 0.9, a * 1.3], [P + 0.96, a]],
    levels = vase ? (detail > 2 ? bulb : [bulb[0], bulb[2], bulb[3], bulb[4], bulb[5], bulb[7]]) : [[P - 0.05, a * 1.05]];
  for (const y of detail > 2 ? MOULDINGS : [2.1, 3.1, 4.5]) {
    if (vase && y < 1.2) continue;
    if (detail > 2) levels.push([P + y - 0.06, a], [P + y, a * 1.28], [P + y + 0.05, a * 1.22], [P + y + 0.09, a]);
    else levels.push([P + y - 0.09, a], [P + y + 0.02, a * 1.28], [P + y + 0.07, a]);
  }
  levels.push([P + 5.05, a], [P + 5.25, a * 0.72], ...(detail > 2 ? [[top - 0.36, a * 0.72], [top - 0.3, a * 0.95]] : []), [top - 0.24, a * 0.8], [top, a * 1.26]);
  prism(out, 'plaster', [x, z], levels, n, MOSQUE, { turn: n === 8 ? Math.PI / 8 : 0 });
  if (detail > 2)
    for (const F of faces([x, z], a, 8, Math.PI / 8)) panel(out, 'plaster', F, 0, P + 4.62, P + 4.9, arch(F.half * 0.62, 0.1, 1, 'point'), 0.012, HOLLOW);
  // Leaves of the crown.
  if (detail > 2)
    for (const F of faces([x, z], a * 1.26, 8, 0)) {
      const w = a * 0.52;
      tri(out, 'plaster', F.P(-w, top - 0.02, 0), F.P(w, top - 0.02, 0), F.P(0, top + 0.12, 0.06), PETAL);
      tri(out, 'plaster', F.P(w, top - 0.02, -0.02), F.P(-w, top - 0.02, -0.02), F.P(0, top + 0.12, 0.06), PETAL);
    }
  lathe(out, 'plaster', [x, z], [[top - 0.02, a * 0.75, a * 0.75], [top + 0.09, a * 0.42, a * 0.42], [top + 0.16, a * 0.4, a * 0.4], [top + 0.36, 0, 0]], 6, PETAL);
}

/** Corner minaret: octagonal shaft, arched lantern under a wide eave, two carved bands and a ribbed cupola. */
function minaret(out, detail, c) {
  const a = 0.5;
  if (detail < 2) {
    prism(out, 'plaster', c, [[P - 0.1, a], [P + 6.2, a * 0.85]], pick(detail, 4, 8), MOSQUE);
    prism(out, 'plaster', c, [[P + 6.15, 0.78], [P + 6.35, 0.5]], pick(detail, 4, 8), MOSQUE, { bottom: true });
    lathe(out, 'dome', c, [[P + 6.35, 0.42, 0.42], [P + 7.05, 0.42, 0.42], [P + 7.2, 0.5, 0.5], [P + 7.6, 0.2, 0.2], [P + 8.15, 0, 0]], pick(detail, 4, 8), DOME);
    return;
  }
  const turn = Math.PI / 8,
    levels = [[P - 0.05, a * 1.12], [P + 0.4, a * 1.12]];
  for (const y of detail > 2 ? MOULDINGS : [1.05, 2.1, 3.1, 4.5]) levels.push(...(detail > 2 ? [[P + y - 0.06, a * 1.04], [P + y, a * 1.2], [P + y + 0.05, a * 1.16]] : [[P + y - 0.08, a], [P + y + 0.03, a * 1.19]]), [P + y + 0.1, a]);
  levels.push([P + 5.25, a], [P + 5.38, a * 0.84], [P + 6.2, a * 0.84]);
  prism(out, 'plaster', c, levels, 8, MOSQUE, { turn });
  // The eave.
  prism(out, 'plaster', c, [[P + 6.14, a * 0.8], [P + 6.18, 0.8], [P + 6.25, 0.8], [P + 6.44, 0.47]], 8, MOSQUE, { turn, bottom: true });
  prism(out, 'plaster', c, [[P + 6.42, 0.42], [P + 6.62, 0.43], [P + 6.65, 0.49], [P + 6.72, 0.47], [P + 6.74, 0.42], [P + 6.95, 0.42], [P + 6.98, 0.38]], 8, HOLLOW, { turn });
  lathe(out, 'plaster', c, [[P + 6.95, 0.35, 0.35], [P + 7.05, 0.36, 0.36], [P + 7.08, 0.39, 0.39], [P + 7.12, 0.36, 0.36], [P + 7.2, 0.4, 0.4]], pick(detail, 8, 8, 10, 16), MOSQUE);
  // Cupola with ribs.
  const ribs = pick(detail, 0, 0, 6, 16),
    prof = [[7.17, 0.52], [7.27, 0.54], [7.42, 0.47], [7.55, 0.33], [7.64, 0.17], [7.7, 0]];
  const at = (i, [y, r]) => {
    const t = (i / (ribs * 2)) * Math.PI * 2,
      k = i % 2 ? r * 0.88 : r;
    return [c[0] + Math.cos(t) * k, P + y, c[1] + Math.sin(t) * k];
  };
  for (let j = 0; j + 1 < prof.length; j++)
    for (let i = 0; i < ribs * 2; i++) {
      if (prof[j + 1][1] === 0) tri(out, 'dome', at(i, prof[j]), at(i, prof[j + 1]), at(i + 1, prof[j]), DOME);
      else quad4(out, 'dome', at(i, prof[j]), at(i, prof[j + 1]), at(i + 1, prof[j + 1]), at(i + 1, prof[j]), DOME);
    }
  lathe(out, 'plaster', c, [[P + 7.17, 0.38, 0.38], [P + 7.18, 0.5, 0.5]], ribs * 2, HOLLOW, { capTop: false, capBottom: true });
  finial(out, detail, c, P + 7.68, 0.5, 0.075, pick(detail, 4, 4, 6, 8));
  for (const F of faces(c, a, 8, turn)) {
    panel(out, 'plaster', F, 0, P + 4.68, P + 5, arch(F.half * 0.7, 0.16, pick(detail, 1, 1, 1, 2), 'point'), 0.012, HOLLOW);
    panel(out, 'plaster', F, 0, P + 5.46, P + 5.9, arch(F.half * 0.6, 0.12, pick(detail, 1, 1, 1, 3), 'point'), -0.07, HOLLOW);
  }
}

/** A cusped doorway in a projecting frame: white hollow behind the arch, a red door, small panels over it. */
function portal(out, detail, F, u, half, d, top, { hw, spring, rise, door = 2.2, slabs = 3, blind = false, inscription = false, low = 0 }) {
  const y = (h) => P + h;
  if (blind) {
    fbox(out, 'plaster', F, u - half, u + half, P - 0.1, y(top), 0, d, MOSQUE);
    return;
  }
  if (detail < 2) {
    fbox(out, 'plaster', F, u - half, u + half, P - 0.1, y(top), 0, d, MOSQUE);
    panel(out, 'dome', F, u, y(low), y(spring), arch(hw, rise, pick(detail, 1, 3)), d + 0.03, WHITE);
    if (detail) flat(out, 'wood', F, u - hw * 0.94, u + hw * 0.94, y(low), y(door), d + 0.05, DOOR);
    else panel(out, 'wood', F, u, y(low), y(spring), arch(hw, rise, 1), d + 0.05, DOOR);
    return;
  }
  const pts = arch(hw, rise, pick(detail, 1, 1, 8, 20), 'lobed', pick(detail, 4, 4, 4, 5));
  archWall(out, 'plaster', F, u - half, u + half, P - 0.1, y(top), [{ u, hw, sill: y(low), spring: y(spring), pts, depth: d - 0.02, back: WHITE, backSlot: 'dome', reveal: WHITE, revealSlot: 'dome' }], { color: MOSQUE, d, floorSlot: 'floor', floor: STEP });
  for (const s of [-1, 1]) flat(out, 'plaster', facade(F.P(u + s * half, 0, 0).filter((_, i) => i !== 1), [F.normal[0] * -s, F.normal[1] * -s]), s > 0 ? -d : 0, s > 0 ? 0 : d, P - 0.1, y(top), 0, MOSQUE);
  flat(out, 'wood', F, u - hw * 0.88, u + hw * 0.88, y(low), y(door), 0.05, DOOR);
  if (detail > 2) {
    for (const k of [-0.44, 0, 0.44]) flat(out, 'dark', F, u + hw * k * 2 * 0.88 * 0.5 - 0.012, u + hw * k * 2 * 0.88 * 0.5 + 0.012, y(low), y(door), 0.06, SLAB);
    for (const h of [0.35, 0.7]) flat(out, 'dark', F, u - hw * 0.88, u + hw * 0.88, y(low + (door - low) * h) - 0.012, y(low + (door - low) * h) + 0.012, 0.06, SLAB);
    archBand(out, 'plaster', F, u, y(low), y(spring), pts, 0.07, d + 0.04, BAND, 0.04);
  }
  // Rectangular frame, sunk panels, mouldings.
  const f = half - 0.12,
    ft = spring + rise + 0.28;
  for (const s of [-1, 1]) fbox(out, 'plaster', F, u + s * f - 0.07, u + s * f + 0.07, P, y(top - 0.55), d, d + 0.06, BAND);
  fbox(out, 'plaster', F, u - f, u + f, y(ft), y(ft + 0.07), d, d + 0.05, BAND);
  if (inscription) flat(out, 'dark', F, u - 0.55, u + 0.55, y(ft + 0.2), y(ft + 0.46), d + 0.03, SLAB);
  const w = (f * 2) / slabs;
  for (let i = 0; i < slabs; i++) {
    const m = u - f + (i + 0.5) * w;
    if (inscription && Math.abs(m - u) < 0.6) continue;
    flat(out, 'plaster', F, m - w * 0.36, m + w * 0.36, y(ft + 0.2), y(ft + 0.44), d + 0.015, HOLLOW);
  }
}

/** The prayer hall: 14.9 by 7.6 m over the corner minarets. */
function mosque(out, detail) {
  const cz = 1.6,
    hx = 6.97,
    hz = 3.31,
    y = (h) => P + h;
  const front = faceZ(cz + hz, 1),
    back = faceZ(cz - hz, -1),
    ends = [facade([hx, cz], [0, -1]), facade([-hx, cz], [0, 1])];
  abox(out, 'plaster', [-hx, P - 0.1, cz - hz], [hx, y(4.6), cz + hz], MOSQUE, { bottom: false });
  abox(out, 'plaster', [-2.95, y(4.5), cz - hz + 0.01], [2.95, y(4.95), cz + hz - 0.01], MOSQUE, { bottom: false });
  const sides = [-4.65, 4.65];
  for (const F of [front, back]) {
    const blind = F === back;
    portal(out, detail, F, 0, 1.68, 0.36, 5.05, { hw: 1, spring: 2.35, rise: 1, slabs: 3, inscription: true, blind });
    for (const u of sides) portal(out, detail, F, u, 1, 0.26, 4.65, { hw: 0.75, spring: 2.1, rise: 0.85, door: 2.05, blind });
    if (detail > 0) {
      const o = { color: MOSQUE, hollow: BAND };
      merlons(out, detail, F, -1.7, 1.7, y(5.05), 0.55, 0.4, o);
      for (const u of sides) merlons(out, detail, F, u - 1, u + 1, y(4.65), 0.5, 0.3, o);
      for (const s of [-1, 1]) {
        merlons(out, detail, F, s > 0 ? 1.7 : -2.95, s > 0 ? 2.95 : -1.7, y(4.95), 0.45, 0.04, { ...o, pitch: 0.3 });
        merlons(out, detail, F, s > 0 ? 2.95 : -3.65, s > 0 ? 3.65 : -2.95, y(4.6), 0.45, 0.04, { ...o, pitch: 0.3 });
        merlons(out, detail, F, s > 0 ? 5.65 : -6.6, s > 0 ? 6.6 : -5.65, y(4.6), 0.45, 0.04, { ...o, pitch: 0.3 });
      }
    }
    if (detail > 1) {
      // Mouldings that run along the wall and step up over the middle.
      const run = (a, b, h, d) => fbox(out, 'plaster', F, a, b, y(h), y(h + 0.07), 0, d, BAND, { bottom: true });
      for (const h of [4.1, 4.53]) {
        for (const s of [-1, 1]) {
          run(s > 0 ? 5.65 : -6.6, s > 0 ? 6.6 : -5.65, h, 0.07);
          run(s > 0 ? 2.95 : -3.65, s > 0 ? 3.65 : -2.95, h, 0.07);
          run(s > 0 ? 1.68 : -2.95, s > 0 ? 2.95 : -1.68, h + 0.38, 0.07);
        }
        for (const u of sides) run(u - 1.04, u + 1.04, h + 0.05, 0.33);
        run(-1.73, 1.73, h + 0.45, 0.43);
      }
    }
    const zf = F === front ? cz + hz : cz - hz,
      s = F === front ? 1 : -1;
    for (const u of [-1, 1]) {
      if (detail > 0) turret(out, detail, [u * 2.13, zf + s * 0.2], 0.28, y(6.4), false);
      if (detail > 1) for (const x of [3.42, 5.88]) turret(out, detail, [u * x, zf + s * 0.12], 0.2, y(5.95), true);
    }
  }
  for (const F of ends) {
    portal(out, detail, F, 0, 1.2, 0.26, 4.65, { hw: 0.72, spring: 2, rise: 0.8, door: 1.9, low: 0.1 });
    if (detail > 0) {
      const o = { color: MOSQUE, hollow: BAND };
      merlons(out, detail, F, -1.25, 1.25, y(4.65), 0.5, 0.3, o);
      for (const s of [-1, 1]) merlons(out, detail, F, s > 0 ? 1.25 : -2.9, s > 0 ? 2.9 : -1.25, y(4.6), 0.45, 0.04, { ...o, pitch: 0.36 });
    }
    if (detail > 1) {
      for (const h of [4.1, 4.53]) {
        fbox(out, 'plaster', F, -1.25, 1.25, y(h + 0.05), y(h + 0.12), 0, 0.33, BAND, { bottom: true });
        for (const s of [-1, 1]) fbox(out, 'plaster', F, s > 0 ? 1.2 : -2.9, s > 0 ? 2.9 : -1.2, y(h), y(h + 0.07), 0, 0.07, BAND, { bottom: true });
      }
      for (const s of [-1, 1]) {
        const p = F.P(s * 2.07, 0, 0.1);
        turret(out, detail, [p[0], p[2]], 0.2, y(5.95), true);
      }
    }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) minaret(out, detail, [sx * hx, cz + sz * hz]);

  // Domes on their drums, each drum with its own ring of merlons.
  const drum = (x, a, y0, y1, h) => {
    prism(out, 'plaster', [x, cz], [[y(y0), a], [y(y1), a]], 8, MOSQUE, { turn: Math.PI / 8 });
    if (detail === 0) return;
    for (const F of faces([x, cz], a, 8, Math.PI / 8)) merlons(out, detail, F, -F.half, F.half, y(y1 - 0.05), h, 0.03, { pitch: pick(detail, 1, 1, 0.75, 0.42), thick: 0.1, color: MOSQUE, hollow: BAND });
  };
  for (const s of [-1, 1]) {
    drum(s * 4.75, 1.86, 4.5, 5.55, 0.5);
    prism(out, 'plaster', [s * 4.75, cz], [[y(5.5), 1.8], [y(6.35), 1.8]], pick(detail, 8, 12, 24, 32), MOSQUE);
    dome(out, detail, [s * 4.75, cz], y(6.45), 1.9, 1.95);
  }
  drum(0, 2.5, 4.8, 5.75, 0.55);
  prism(out, 'plaster', [0, cz], [[y(5.7), 2.4], [y(6.75), 2.4]], pick(detail, 8, 12, 24, 32), MOSQUE);
  dome(out, detail, [0, cz], y(6.85), 2.52, 2.55);
}

/** Paved strip on the north side and the low wall along the street on the south, both inside the mapped outline. */
function grounds(out, detail) {
  abox(out, 'yard', [X, LOW, -19.2], [18.8, 0.04, 19.3], YARD, { bottom: false });
  extrude(out, 'yard', [[-X, -19.3], [-X, 19.3], [-21.4, 19.3], [-16, -19.3]], LOW, 0.04, YARD);
  const a = [-15.9, -19.3],
    b = [-21.4, 19.3],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    F = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
  fbox(out, 'plaster', F, 0, l, LOW, 1.45, -0.2, 0.2, detail > 1 ? WALL2 : WALL);
  if (detail > 1) fbox(out, 'plaster', F, 0, l, 1.45, 1.55, -0.26, 0.26, WORN, { bottom: true });
}

function build(out, detail) {
  platform(out, detail);
  gate(out, detail);
  stair(out, detail);
  madrasa(out, detail);
  mosque(out, detail);
  grounds(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['floor', 'yard', 'plaster', 'dome', 'wood', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
