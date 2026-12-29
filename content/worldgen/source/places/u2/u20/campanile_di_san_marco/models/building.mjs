/**
 * St Mark's Campanile in Venice as rebuilt in 1912: the plain brick shaft with its lesenes and small
 * ramp windows, the white Istrian stone band with four shell arches a side, the open belfry with its four
 * arches between corner piers, the brick attic with the lion of St Mark on two faces and Venice as
 * Justice on the other two, the copper pyramid between stone ribs and the gilded archangel; and Sansovino's
 * loggetta with its terrace on the side towards the basilica and the Doge's Palace.
 *
 * Frame (footprint.json): the tower's centre stands at the origin, +X runs to the Clock Tower and +Z to
 * the Porta della Carta, so the loggetta is on +Z. Plan and storey heights are the mapped building
 * parts' (50, 54.5, 55.3, 63.8, 64.6, 73.8, 74.6 and 98.6 m); divisions between them are read from the
 * photographs named in the facts. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.75 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const BRICK = rgb('a4563d'),
  BRICK_DEEP = rgb('8f4833');
const STONE = rgb('ded9cc'),
  STONE_SHADE = rgb('b9b3a5'),
  ROSE = rgb('cdb3a0'),
  FIGURE = rgb('b4c0b2');
const COPPER = rgb('6fa38b'),
  COPPER_DARK = rgb('659a82');
const GOLD = rgb('e2ab36'),
  VOID = rgb('34302c'),
  BRONZE = rgb('4c4a40');

const SHAFT = 12.07; // the lesenes' faces
const RECESS = 0.32;
const CORNER = 1.35,
  LESENE = 0.62,
  BAY = (SHAFT - 2 * CORNER - 3 * LESENE) / 4;
const BAYS = [0, 1, 2, 3].map((i) => -SHAFT / 2 + CORNER + BAY / 2 + i * (BAY + LESENE));
const BELFRY = 11.9,
  ATTIC = 10.9;

const square = (w) => [
  [-w / 2, -w / 2],
  [w / 2, -w / 2],
  [w / 2, w / 2],
  [-w / 2, w / 2],
];
/** The four faces of a square of width w: +Z (loggetta), +X, -Z, -X; u = 0 in the middle. */
const faces = (w) => [
  facade([0, w / 2], [1, 0]),
  facade([w / 2, 0], [0, -1]),
  facade([0, -w / 2], [-1, 0]),
  facade([-w / 2, 0], [0, 1]),
];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const block = (out, slot, w, y, Y, color, options = {}) =>
  extrude(out, slot, square(w), y, Y, color, { bottom: true, ...options });

const archLine = (u, half, low, spring, steps) => [
  [u - half, low],
  ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];
const pane = (out, slot, F, line, d, color) =>
  fan(
    out,
    slot,
    line
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );
/** A moulding that follows an arch: front, outer and inner edges. */
function hood(out, F, u, r0, r1, spring, steps, d0, d1, color) {
  const a = roundArch(r0, steps).map(([x, y]) => [u + x, spring + y]),
    b = roundArch(r1, steps).map(([x, y]) => [u + x, spring + y]);
  for (let i = 0; i < steps; i++) {
    quad4(out, 'stone', F.P(...a[i], d1), F.P(...a[i + 1], d1), F.P(...b[i + 1], d1), F.P(...b[i], d1), color);
    quad4(out, 'stone', F.P(...b[i], d1), F.P(...b[i + 1], d1), F.P(...b[i + 1], d0), F.P(...b[i], d0), color);
    quad4(out, 'stone', F.P(...a[i], d0), F.P(...a[i + 1], d0), F.P(...a[i + 1], d1), F.P(...a[i], d1), color);
  }
  for (const s of [0, steps])
    quad4(out, 'stone', F.P(a[s][0], spring, d1), F.P(b[s][0], spring, d1), F.P(b[s][0], spring, d0), F.P(a[s][0], spring, d0), color);
}

function shaft(out, detail) {
  block(out, 'stone', 13.1, -1.2, 0.45, STONE_SHADE, { bottom: false });
  block(out, 'stone', 12.6, 0.45, 0.95, STONE, { bottom: false });
  if (detail === 0) return block(out, 'brick', SHAFT, 0.95, 50, BRICK, { bottom: false, top: false });
  const w = SHAFT - 2 * RECESS;
  block(out, 'brick', w, 0.95, 50, BRICK_DEEP, { bottom: false, top: false });
  const h = SHAFT / 2;
  for (const [x, z] of [[-h, -h], [h - CORNER, -h], [h - CORNER, h - CORNER], [-h, h - CORNER]])
    abox(out, 'brick', [x, 0.95, z], [x + CORNER, 50, z + CORNER], BRICK, { bottom: false });
  faces(SHAFT).forEach((F, side) => {
    for (const i of [0, 1, 2]) {
      const u = (BAYS[i] + BAYS[i + 1]) / 2;
      fbox(out, 'brick', F, u - LESENE / 2, u + LESENE / 2, 0.95, 50, -RECESS - 0.05, 0, BRICK);
    }
    if (detail < 2) return;
    // The ramp inside is lit by one small window at every turn, beside the corner lesene.
    for (let n = 0; n < 7; n++) {
      const y = 9.5 + side * 1.4 + n * 5.7;
      if (y > 47) continue;
      const u = -SHAFT / 2 + CORNER * 0.5;
      const line = archLine(u, 0.24, y, y + 0.85, 4);
      if (detail === 3) {
        const wide = archLine(u, 0.46, y - 0.2, y + 0.85, 4);
        pane(out, 'stone', F, wide, 0.1, STONE);
        for (let i = 0; i + 1 < wide.length; i++)
          quad4(out, 'stone', F.P(...wide[i], 0), F.P(...wide[i], 0.1), F.P(...wide[i + 1], 0.1), F.P(...wide[i + 1], 0), STONE);
      } else flat(out, 'stone', F, u - 0.46, u + 0.46, y - 0.2, y + 1.3, 0.1, STONE);
      pane(out, 'dark', F, line, 0.16, VOID);
    }
  });
}

/** White band over the brick: four blind arches with their shells, then the first great cornice. */
function band(out, detail) {
  block(out, 'stone', SHAFT, 50, 54.3, STONE, { top: false });
  const steps = [0, 4, 6, 12][detail];
  if (detail > 0)
    for (const F of faces(SHAFT))
      for (const u of BAYS) {
        if (detail === 1) {
          pane(out, 'stone', F, archLine(u, 0.95, 50.25, 50.6, steps), 0.14, STONE_SHADE);
          continue;
        }
        hood(out, F, u, 0.92, 1.22, 50.55, steps, 0, 0.26, STONE);
        pane(out, 'stone', F, archLine(u, 0.9, 50.2, 50.55, steps), 0.05, STONE_SHADE);
        if (detail === 3) {
          hood(out, F, u, 0.42, 0.62, 50.55, 8, 0, 0.16, STONE);
          for (let i = 1; i < 6; i++) {
            const a = (i / 6) * Math.PI;
            beam(out, 'stone', F.P(u + 0.12 * Math.cos(a), 50.55 + 0.12 * Math.sin(a), 0.07), F.P(u + 0.4 * Math.cos(a), 50.55 + 0.4 * Math.sin(a), 0.1), 0.07, 0.07, STONE);
          }
        }
        for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * 1.07 - 0.2, u + s * 1.07 + 0.2, 50.15, 50.55, 0, 0.3, STONE, { bottom: true });
      }
  cornice(out, detail, 54.3, 55.3, SHAFT, 13.35);
}

/** A cornice in one, two or four steps from the wall's width to its own. */
function cornice(out, detail, y, Y, w0, w1, slot = 'stone') {
  if (detail < 2) return block(out, slot, w1, y + (Y - y) * 0.35, Y, STONE), block(out, slot, (w0 + w1) / 2, y, y + (Y - y) * 0.36, STONE, { top: false });
  const n = detail === 3 ? 4 : 2;
  const profile = detail === 3 ? [0.24, 0.42, 0.86, 1] : [0.4, 1];
  const rise = detail === 3 ? [0.22, 0.45, 0.8, 1] : [0.45, 1];
  for (let i = 0; i < n; i++)
    block(out, slot, w0 + (w1 - w0) * profile[i], y + (i ? (Y - y) * rise[i - 1] - 0.01 : 0), y + (Y - y) * rise[i], i === n - 1 ? STONE_SHADE : STONE, { top: true });
}

/** The belfry: a solid sill, four arches a side between corner piers, open right through, and the frieze. */
function belfry(out, detail) {
  const W = BELFRY,
    half = 0.74,
    pitch = 1.9,
    spring = 59.75,
    crown = 61.1,
    wall = 1.0;
  block(out, 'stone', W, 55.3, 56.5, STONE, { bottom: false });
  if (detail < 2) {
    block(out, 'stone', W, 56.5, 63.6, STONE, { bottom: false, top: false });
    for (const F of faces(W)) {
      if (detail === 0) flat(out, 'dark', F, -3.6, 3.6, 56.8, 60.4, 0.14, VOID);
      else for (const i of [-1.5, -0.5, 0.5, 1.5]) pane(out, 'dark', F, archLine(i * pitch, half, 56.5, spring, 4), 0.14, VOID);
    }
    return cornice(out, detail, 63.4, 64.6, W, 13.5);
  }
  const edge = 2 * pitch,
    h = W / 2;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const at = (s) => (s < 0 ? [-h, -edge] : [edge, h]);
    const [x0, x1] = at(sx),
      [z0, z1] = at(sz);
    abox(out, 'stone', [x0, 56.5, z0], [x1, crown + 0.5, z1], STONE, { bottom: false });
  }
  const steps = detail === 3 ? 10 : 6;
  for (const F of faces(W)) {
    for (const i of [-1.5, -0.5, 0.5, 1.5]) {
      const u = i * pitch;
      const curve = roundArch(half, steps).map(([a, y]) => [u + a, spring + y]);
      for (const [d, flip] of [[0, false], [-wall, true]]) {
        const q = (a, b, c, e) => (flip ? quad4(out, 'stone', b, a, e, c, STONE) : quad4(out, 'stone', a, b, c, e, STONE));
        const P = (a, y) => F.P(a, y, d);
        const Y = crown + 0.5;
        q(P(u - pitch / 2, spring), P(u - half, spring), P(u - half, Y), P(u - pitch / 2, Y));
        q(P(u + half, spring), P(u + pitch / 2, spring), P(u + pitch / 2, Y), P(u + half, Y));
        for (let k = 0; k < steps; k++) {
          const [a, y] = curve[k],
            [b, z] = curve[k + 1];
          q(P(a, y), P(b, z), P(b, Y), P(a, Y));
        }
      }
      for (let k = 0; k < steps; k++) {
        const [a, y] = curve[k],
          [b, z] = curve[k + 1];
        quad4(out, 'stone', F.P(a, y, 0), F.P(a, y, -wall), F.P(b, z, -wall), F.P(b, z, 0), STONE_SHADE);
      }
      hood(out, F, u, half + 0.02, half + 0.2, spring, steps, 0, 0.12, STONE);
      if (detail === 3) fbox(out, 'stone', F, u - 0.13, u + 0.13, spring + half - 0.02, spring + half + 0.5, 0, 0.26, STONE, { bottom: true });
    }
    for (const i of [-2, -1, 0, 1, 2]) {
      const u = i * pitch,
        inner = Math.abs(i) < 2;
      const [cx, , cz] = F.P(u, 0, -wall / 2);
      fbox(out, 'stone', F, u - 0.24, u + 0.24, spring - 0.42, spring, -wall, 0.06, STONE, { bottom: true });
      fbox(out, 'stone', F, u - 0.26, u + 0.26, 56.5, 56.9, -0.78, -0.22, STONE);
      if (inner) lathe(out, 'stone', [cx, cz], [[56.85, 0.23, 0.23], [58, 0.215, 0.215], [spring - 0.4, 0.185, 0.185]], detail === 3 ? 14 : 8, STONE, { capTop: false });
      else fbox(out, 'stone', F, u - 0.2, u + 0.2, 56.8, spring - 0.4, -0.3, 0.06, STONE);
    }
    // Corner pilasters and the string that joins them.
    for (const s of [-1, 1]) {
      const a = s > 0 ? 4.35 : -5.75;
      fbox(out, 'stone', F, a, a + 1.4, 56.55, spring + 0.9, -0.05, 0.14, STONE);
      fbox(out, 'stone', F, a - 0.1, a + 1.5, spring + 0.9, spring + 1.2, -0.05, 0.24, STONE, { bottom: true });
    }
  }
  block(out, 'stone', W, crown + 0.5, 63.4, STONE, { top: false });
  block(out, 'stone', W + 0.5, 61.75, 62.05, STONE);
  // The bells: the Marangona and her sisters.
  for (const [x, z, r] of [[0, 0, 0.9], [2.5, 1.6, 0.7], [-2.5, 1.6, 0.62], [2.4, -2.1, 0.55], [-2.4, -2.1, 0.66]]) {
    lathe(out, 'dark', [x, z], [[59.9 - r * 1.7, r, r], [59.9 - r * 1.45, r * 0.82, r * 0.82], [59.9 - r * 0.6, r * 0.6, r * 0.6], [59.9 - r * 0.1, r * 0.5, r * 0.5], [59.9, r * 0.2, r * 0.2]], detail === 3 ? 16 : 8, BRONZE, { capBottom: true });
    abox(out, 'dark', [x - 0.12, 59.85, z - 0.12], [x + 0.12, crown + 0.55, z + 0.12], BRONZE);
  }
  for (const z of [-2.1, 0, 1.6]) abox(out, 'dark', [-4.9, 60.6, z - 0.15], [4.9, 60.95, z + 0.15], BRONZE);
  cornice(out, detail, 63.4, 64.6, W, 13.5);
}

/** The balustrade round the attic's walk. */
function balustrade(out, F, a, b, y, Y, detail, posts, { slot = 'stone', color = STONE, d = 0 } = {}) {
  const h = Y - y;
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - 0.35, d, color);
  fbox(out, slot, F, a, b, y, y + h * 0.24, d - 0.42, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.2, Y, d - 0.42, d + 0.04, color, { bottom: true });
  const width = (b - a) / (posts - 1);
  for (let i = 0; i < posts; i++) {
    const u = a + i * width,
      u0 = Math.max(a, u - 0.24),
      u1 = Math.min(b, u + 0.24);
    fbox(out, slot, F, u0, u1, y + h * 0.2, Y - h * 0.18, d - 0.4, d - 0.02, color);
    if (i === posts - 1) break;
    const n = detail === 3 ? Math.max(3, Math.round((width - 0.48) / 0.34)) : 3;
    for (let k = 0; k < n; k++) {
      const v = u + 0.24 + ((width - 0.48) * (k + 0.5)) / n;
      if (detail === 3) {
        const [cx, , cz] = F.P(v, 0, d - 0.21);
        lathe(out, slot, [cx, cz], [[y + h * 0.22, 0.05, 0.05], [y + h * 0.42, 0.11, 0.11], [y + h * 0.62, 0.05, 0.05], [Y - h * 0.18, 0.08, 0.08]], 6, color, { capTop: false });
      } else fbox(out, slot, F, v - 0.09, v + 0.09, y + h * 0.22, Y - h * 0.18, d - 0.3, d - 0.12, color);
    }
  }
}

/** The winged lion walking to the left, its forepaw on the open book. */
function lion(out, F, y, detail) {
  const P = (u, h, d = 0.55) => F.P(u, y + h, d);
  const n = detail === 3 ? 12 : 7;
  fbox(out, 'stone', F, -2, 1.9, y - 0.35, y, -0.05, 0.95, STONE, { bottom: true });
  const body = (points) => {
    for (let i = 0; i + 1 < points.length; i++) {
      const [a, b] = [points[i], points[i + 1]];
      limb(out, 'stone', P(a[0], a[1], a[3]), P(b[0], b[1], b[3]), a[2], b[2], n, FIGURE);
    }
  };
  body([[1.25, 1.35, 0.4], [0.5, 1.4, 0.42], [-0.4, 1.45, 0.48], [-0.95, 1.65, 0.45]]);
  for (const [u, foot, d] of [[1.35, 1.5, 0.75], [1.05, 0.85, 0.35], [-0.55, -0.35, 0.75], [-0.8, -1.45, 0.35]])
    body([[u, 1.25, 0.24, d], [(u + foot) / 2 + 0.05, 0.62, 0.17, d], [foot, 0.08, 0.13, d]]);
  limb(out, 'stone', P(-0.85, 1.7), P(-1.35, 2.1), 0.5, 0.42, n, FIGURE);
  sphere(out, 'stone', P(-1.45, 2.15), [0.5, 0.52, 0.5], FIGURE, n, Math.max(4, n >> 1));
  fbox(out, 'stone', F, -1.95, -1.3, y, y + 0.75, 0.15, 0.4, STONE);
  // Wings, raised over the back.
  for (const d of [0.35, 0.8]) {
    const tip = [P(-0.5, 1.7, d), P(0.35, 1.75, d), P(1.0, 2.95, d), P(0.45, 2.75, d), P(-0.2, 2.35, d)];
    slab(out, 'stone', tip, F.normal, 0.1, FIGURE);
  }
  body([[1.5, 1.45, 0.12], [1.95, 1.7, 0.08], [1.8, 2.15, 0.09]]);
  if (detail === 3) sphere(out, 'gold', P(-1.45, 2.7), [0.42, 0.07, 0.42], GOLD, 14, 4);
}

/** Venice as Justice, seated between two lions, with sword and scales. */
function justice(out, F, y, detail) {
  const P = (u, h, d = 0.5) => F.P(u, y + h, d);
  const n = detail === 3 ? 12 : 7;
  fbox(out, 'stone', F, -0.75, 0.75, y - 0.5, y - 0.1, -0.05, 0.8, STONE, { bottom: true });
  limb(out, 'stone', P(0, -0.15, 0.45), P(0, 0.9, 0.5), 0.72, 0.56, n, FIGURE);
  limb(out, 'stone', P(0, 0.85, 0.45), P(0, 1.95, 0.35), 0.5, 0.36, n, FIGURE);
  sphere(out, 'stone', P(0, 2.3, 0.4), [0.25, 0.3, 0.25], FIGURE, n, Math.max(4, n >> 1));
  for (const s of [-1, 1]) {
    limb(out, 'stone', P(s * 0.35, 1.75, 0.4), P(s * 0.75, 1.45, 0.6), 0.14, 0.11, n >> 1, FIGURE);
    sphere(out, 'stone', P(s * 0.95, 0.75, 0.45), [0.42, 0.5, 0.42], FIGURE, n, Math.max(4, n >> 1));
    limb(out, 'stone', P(s * 0.75, 0.55, 0.4), P(s * 0.7, -0.1, 0.4), 0.32, 0.22, n >> 1, FIGURE);
  }
  if (detail < 3) return;
  beam(out, 'gold', P(-0.78, 1.3, 0.68), P(-0.78, 3.0, 0.68), 0.09, 0.05, GOLD);
  lathe(out, 'gold', [P(0, 0, 0.4)[0], P(0, 0, 0.4)[2]], [[y + 2.52, 0.24, 0.24], [y + 2.72, 0.29, 0.29]], 10, GOLD, { capBottom: true });
  for (const u of [0.62, 1.0]) sphere(out, 'gold', P(u, 1.1, 0.75), [0.13, 0.06, 0.13], GOLD, 8, 4);
}

/** A tapering round limb between two points. */
function limb(out, slot, a, b, ra, rb, n, color) {
  const axis = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...axis);
  const t = axis.map((v) => v / length);
  const seed = Math.abs(t[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let s = cross(seed, t);
  const m = Math.hypot(...s);
  s = s.map((v) => v / m);
  const r = cross(t, s);
  const ring = (c, radius) => Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * Math.PI * 2;
    return c.map((v, k) => v + radius * (Math.cos(angle) * s[k] + Math.sin(angle) * r[k]));
  });
  loft(out, slot, [ring(a, ra), ring(b, rb)], color);
}

/** A flat plate with thickness: `points` counterclockwise seen from the wall's front. */
function slab(out, slot, points, normal, t, color) {
  const off = (p, s) => [p[0] + normal[0] * s, p[1], p[2] + normal[1] * s];
  const front = points.map((p) => off(p, t / 2)),
    back = points.map((p) => off(p, -t / 2));
  fan(out, slot, front, color);
  fan(out, slot, back.slice().reverse(), color);
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    quad4(out, slot, back[i], back[j], front[j], front[i], color);
  }
}

function attic(out, detail) {
  const W = ATTIC;
  for (const F of faces(12.35)) balustrade(out, F, -12.35 / 2, 12.35 / 2, 64.6, 65.85, detail, 5);
  block(out, 'stone', W + 0.3, 64.6, 65.3, STONE, { bottom: false });
  block(out, 'brick', W, 65.3, 73.5, BRICK, { bottom: false, top: false });
  const out1 = detail < 2 ? 0.14 : 0.1;
  faces(W).forEach((F, side) => {
    const h = W / 2;
    if (detail > 0) {
      for (const [a, b] of [[-h - 0.1, -h + 0.55], [h - 0.55, h + 0.1]]) fbox(out, 'stone', F, a, b, 65.3, 73.5, -0.1, out1, STONE);
      const e = h - 1.15,
        t = detail === 1 ? 0.3 : 0.2;
      for (const [a, b, y, Y] of [[-e, e, 72.4, 72.4 + t], [-e, e, 66.0, 66.0 + t], [-e, -e + t, 66.0 + t, 72.4], [e - t, e, 66.0 + t, 72.4]]) {
        if (detail === 3) fbox(out, 'stone', F, a, b, y, Y, 0, 0.1, STONE, { bottom: true });
        else flat(out, 'stone', F, a, b, y, Y, 0.12, STONE);
      }
    }
    if (detail === 0) return;
    if (detail === 1) {
      const lionLike = side % 2 === 1;
      if (lionLike) fbox(out, 'stone', F, -1.6, 1.5, 66.7, 69.1, 0, 0.7, FIGURE, { bottom: true });
      else fbox(out, 'stone', F, -0.8, 0.8, 66.7, 69.9, 0, 0.7, FIGURE, { bottom: true });
      return;
    }
    if (side % 2 === 1) lion(out, F, 66.75, detail);
    else justice(out, F, 67.4, detail);
  });
  cornice(out, detail, 73.4, 74.6, W, 12.7);
}

function spire(out, detail) {
  const y = 74.6,
    Y = 93.3,
    b = 5.45,
    t = 0.62;
  const at = (k) => b + (t - b) * k;
  const s = (k) => [at(k), y + (Y - y) * k];
  extrude(out, 'stone', square(2 * b + 0.4), y, y + 0.35, STONE, { bottom: false });
  for (const F of faces(0)) {
    const P = (u, k, d = 0) => {
      const [r, h] = s(k);
      return F.P(u * r, h, r + d);
    };
    quad4(out, 'stone', P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), STONE);
    // Copper between the ribs: the ribs keep about a metre at the foot and half of one at the top.
    const inner = (k) => (at(k) - (1.05 - 0.62 * k)) / at(k);
    const K = 0.955,
      rows = [1, 1, 3, 6][detail],
      d = detail < 2 ? 0.14 : 0.07;
    for (let i = 0; i < rows; i++) {
      const k0 = 0.02 + ((K - 0.02) * i) / rows,
        k1 = 0.02 + ((K - 0.02) * (i + 1)) / rows;
      quad4(out, 'copper', P(-inner(k0), k0, d), P(inner(k0), k0, d), P(inner(k1), k1, d), P(-inner(k1), k1, d), i % 2 ? COPPER_DARK : COPPER);
    }
    if (detail < 2) continue;
    // The ribs' own edge, a little proud of the copper.
    for (const e of [-1, 1]) {
      const a = P(e * inner(0.02), 0.02, 0.1),
        c = P(e * inner(K), K, 0.1);
      beam(out, 'stone', a, c, detail === 3 ? 0.2 : 0.26, 0.16, ROSE);
    }
    if (detail === 3)
      for (const [u, k] of [[-0.3, 0.16], [0.34, 0.2], [0, 0.36], [-0.25, 0.52], [0.2, 0.66]]) {
        const [r, h] = s(k);
        fbox(out, 'copper', facade(F.P(0, 0, r).filter((_, i) => i !== 1), F.along), u * r - 0.22, u * r + 0.22, h - 0.1, h + 0.5, -0.4, 0.16, COPPER_DARK, { bottom: true });
      }
  }
  if (detail > 1)
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(out, 'stone', [sx * b, y + 0.2, sz * b], [sx * t, Y, sz * t], 0.34, 0.34, STONE);
  block(out, 'stone', 1.55, Y - 0.1, Y + 0.35, STONE);
  block(out, 'stone', 1.15, Y + 0.35, Y + 1.0, STONE_SHADE, { bottom: false });
  block(out, 'stone', 1.6, Y + 1.0, Y + 1.25, STONE);
}

/** The archangel Gabriel, 1822, turning with the wind; here he looks to the basilica (+Z). */
function angel(out, detail) {
  const y = 94.55,
    n = [5, 6, 8, 16][detail];
  lathe(out, 'dark', [0, 0], [[y - 0.05, 0.6, 0.6], [y + 0.35, 0.42, 0.42], [y + 0.8, 0.3, 0.3]], n, BRONZE);
  lathe(out, 'gold', [0, 0], [[y + 0.7, 0.42, 0.42], [y + 1.4, 0.4, 0.36], [y + 2.1, 0.3, 0.26], [y + 2.65, 0.4, 0.28], [y + 2.95, 0.16, 0.16]], n, GOLD, { capBottom: true });
  const F = facade([0, 0], [1, 0]);
  if (detail === 0) return slab(out, 'gold', [[-0.95, 1.1], [0.95, 1.1], [0.8, 3.0], [0, 3.95], [-0.8, 3.0]].map(([u, h]) => F.P(u, y + h, -0.25)), F.normal, 0.16, GOLD);
  sphere(out, 'gold', [0, y + 3.2, 0.02], [0.23, 0.28, 0.24], GOLD, n, Math.max(4, n >> 1));
  for (const e of [-1, 1]) {
    const wing = [[0.12, 1.55], [0.62, 0.95], [0.98, 1.3], [1.0, 2.35], [0.72, 2.95], [0.12, 2.7]].map(([u, h]) => [e * u, h]);
    if (e < 0) wing.reverse();
    slab(out, 'gold', wing.map(([u, h]) => F.P(u, y + h, -0.3)), F.normal, 0.14, GOLD);
  }
  if (detail < 2) return;
  limb(out, 'gold', [-0.35, y + 2.6, 0.05], [-0.72, y + 3.1, 0.3], 0.12, 0.09, 6, GOLD);
  limb(out, 'gold', [-0.72, y + 3.08, 0.3], [-0.6, y + 3.72, 0.35], 0.09, 0.06, 6, GOLD);
  limb(out, 'gold', [0.35, y + 2.55, 0.05], [0.6, y + 2.0, 0.42], 0.12, 0.09, 6, GOLD);
  limb(out, 'gold', [0.6, y + 1.9, 0.42], [0.66, y + 3.0, 0.5], 0.05, 0.1, 6, GOLD);
  limb(out, 'dark', [0, y + 3.4, -0.1], [0, 98.6, -0.1], 0.035, 0.025, 5, BRONZE);
}

/** Sansovino's loggetta: three arched doors between paired columns, a storey of reliefs, a balustrade. */
function loggetta(out, detail) {
  const x0 = -7.55,
    x1 = 7.5,
    zBack = SHAFT / 2 - RECESS - 0.1,
    z = 11.35,
    T = 0.8;
  const front = facade([0, z], [1, 0]);
  abox(out, 'stone', [x0 - 0.25, -1.2, zBack], [x1 + 0.25, T, 16.15], ROSE, { bottom: false });
  if (detail === 0) return abox(out, 'stone', [x0, T, zBack], [x1, 9, z], ROSE, { bottom: false });
  abox(out, 'stone', [x0, T, zBack], [x1, 5.0, z], ROSE, { bottom: false });
  abox(out, 'stone', [x0 + 0.05, 5.6, zBack], [x1 - 0.05, 7.75, z - 0.05], STONE);
  abox(out, 'stone', [x0 - 0.4, 5.0, zBack], [x1 + 0.4, 5.6, z + 0.62], STONE);
  abox(out, 'stone', [x0 - 0.2, 7.75, zBack], [x1 + 0.2, 8.0, z + 0.2], STONE);
  const sides = [
    { F: front, a: x0, b: x1, posts: 7 },
    { F: facade([x1, (z + zBack) / 2], [0, -1]), a: -(z - zBack) / 2, b: (z - zBack) / 2, posts: 3 },
    { F: facade([x0, (z + zBack) / 2], [0, 1]), a: -(z - zBack) / 2, b: (z - zBack) / 2, posts: 3 },
  ];
  for (const { F, a, b, posts } of sides) balustrade(out, F, a, b, 8.0, 9.0, detail, posts);
  const steps = [0, 3, 6, 12][detail];
  for (const u of [-4.4, 0, 4.4]) {
    pane(out, 'dark', front, archLine(u, 1.05, T, 3.3, steps), detail < 2 ? 0.13 : 0.05, VOID);
    if (detail < 2) continue;
    hood(out, front, u, 1.05, 1.35, 3.3, steps, 0, 0.18, STONE);
    for (const s of [-1, 1]) fbox(out, 'stone', front, u + s * 1.2 - 0.15, u + s * 1.2 + 0.15, T, 3.3, 0, 0.16, STONE);
    if (detail === 3) {
      flat(out, 'dark', front, u - 0.03, u + 0.03, T, 3.25, 0.09, BRONZE);
      flat(out, 'dark', front, u - 1.03, u + 1.03, 3.22, 3.34, 0.09, BRONZE);
    }
    // Reliefs of the upper storey.
    fbox(out, 'stone', front, u - 1.2, u + 1.2, 5.95, 7.4, -0.06, 0.06, STONE_SHADE, { bottom: true });
    if (detail === 3)
      for (const [du, h, r] of [[-0.75, 0.62, 0.2], [-0.3, 0.8, 0.26], [0.2, 0.7, 0.3], [0.72, 0.86, 0.22]])
        fbox(out, 'stone', front, u + du - r, u + du + r, 6.1, 6.1 + h, 0.04, 0.13, STONE);
  }
  for (const u of [-7.2, -6.15, -2.75, -1.65, 1.65, 2.75, 6.15, 7.2]) {
    const [cx, , cz] = front.P(u, 0, 0.36);
    if (detail === 1) {
      fbox(out, 'stone', front, u - 0.2, u + 0.2, T, 5.0, 0, 0.5, STONE);
      continue;
    }
    fbox(out, 'stone', front, u - 0.3, u + 0.3, T, T + 0.4, 0, 0.66, STONE);
    lathe(out, 'stone', [cx, cz], [[T + 0.35, 0.23, 0.23], [2.6, 0.22, 0.22], [4.45, 0.18, 0.18], [4.95, 0.3, 0.3]], detail === 3 ? 14 : 8, STONE, { capTop: false });
    fbox(out, 'stone', front, u - 0.32, u + 0.32, 4.85, 5.02, 0, 0.68, STONE, { bottom: true });
  }
  // Bronze gods in the niches between the columns.
  if (detail > 1)
    for (const u of [-6.68, -2.2, 2.2, 6.68]) {
      pane(out, 'stone', front, archLine(u, 0.32, 1.7, 3.2, 4), 0.05, STONE_SHADE);
      const [cx, , cz] = front.P(u, 0, 0.2);
      lathe(out, 'dark', [cx, cz], [[1.75, 0.16, 0.12], [2.5, 0.2, 0.14], [2.85, 0.1, 0.09], [3.15, 0.1, 0.09]], 6, BRONZE);
    }
  // The terrace: its balustrade, the bronze gates and the steps.
  const edge = facade([0, 16.15], [1, 0]);
  for (const [a, b] of [[x0 - 0.25, -1.6], [1.6, x1 + 0.25]]) balustrade(out, edge, a, b, T, 1.9, detail, 4, { color: ROSE });
  for (const [F, a, b] of [[facade([x1 + 0.25, 13.9], [0, -1]), -2.25, 2.0], [facade([x0 - 0.25, 13.9], [0, 1]), -2.0, 2.25]])
    balustrade(out, F, a, b, T, 1.9, detail, 3, { color: ROSE });
  if (detail === 1) return;
  for (const s of [-1, 1]) {
    fbox(out, 'dark', edge, Math.min(0, s * 1.55), Math.max(0, s * 1.55), T, 2.35, -0.3, -0.18, BRONZE, { bottom: true });
    sphere(out, 'dark', edge.P(s * 0.9, 2.5, -0.24), [0.42, 0.32, 0.12], BRONZE, 8, 4);
  }
  for (let i = 0; i < 4; i++) fbox(out, 'stone', edge, -1.7, 1.7, -0.6, T - 0.2 * (i + 1), 0.3 * i - 0.05, 0.3 * (i + 1), ROSE);
}

const build = (detail) => (out) => {
  shaft(out, detail);
  band(out, detail);
  belfry(out, detail);
  attic(out, detail);
  spire(out, detail);
  angel(out, detail);
  loggetta(out, detail);
};

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['brick', 'stone', 'copper', 'gold', 'dark'] });
const raw = { skyline: build(0), district: build(1), street: build(2), closeup: build(3) };
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
