/**
 * Tomb of the poet Saadi (Saadieh), Shiraz, by Mohsen Foroughi, 1950-52: a tall travertine cube with a turquoise dome on a low
 * eight-sided drum, a coffered portico on eight square granite pillars in front of a wall of blue tiles, and a lower wing to one side,
 * open through seven round arches front and back.
 *
 * Frame (footprint.json): origin under the dome, +Z the front (west-south-west, along the garden path), the wing towards -X.
 * Y = 0 is the paved court; the floor lies 0.55 m over it. Plan sizes follow the mapped outline; heights are scaled from
 * them on a frontal photograph. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { arch, archBand, archWall, fbox, flat, lathe, mix, pick, prism, quad4, rgb, shape, TAU, tri } from './arcade.mjs';

export const surfaces = {
  travertine: { slot: 'wall', graph: 'stone_travertine', roughness: 0.85 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.6 },
  dome: { slot: 'roof', graph: 'tile_glazed', roughness: 0.4 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.8 },
  tile: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.45 },
  plaster: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const STONE = rgb('ddd3c5'),
  JOINT = rgb('c3b6a5'),
  GRANITE = rgb('b3978c'),
  GRANITE2 = rgb('9d7f74'),
  TURQUOISE = rgb('2fb2bd'),
  DEEP = rgb('1d8f9d'),
  SEAM = rgb('8fd6da'),
  WHITE = rgb('dcdeda'),
  SOFFIT = rgb('c3c7c1'),
  COFFER = rgb('a9ada7'),
  TILE = rgb('62859a'),
  FLOWER = rgb('b9c6da'),
  HEART = rgb('2a3a4c'),
  FRAME = rgb('189ba8'),
  LATTICE = rgb('1d8d8f'),
  GLOOM = rgb('1c2a2c'),
  MARBLE = rgb('b9b0a2'),
  INSIDE = rgb('86bcc8'),
  FLOOR = rgb('6f6d6b'),
  STEP = rgb('9a958c'),
  BASE = rgb('b3b0aa'),
  CAP = rgb('55554f'),
  ROOF = rgb('a9a59c'),
  WATER = rgb('2f7d76');

const K = 0.92, // heights read off a frontal photograph, set between it and a view from beside the arcade
  FL = 0.55,
  A = 3.78, // half the width of the cube's front
  D = 4.04, // half its depth
  OUT = 0.49, // its middle part steps out this far at the sides
  MID = 2.31,
  CUBE = FL + 11.2 * K,
  SOFFIT_Y = FL + 10 * K,
  ROOF_TOP = SOFFIT_Y + 0.72,
  EDGE = 4.7, // half the width of the portico roof
  FRONT = 11.97,
  PILLARS = [6.46, 8.87, 11.28],
  PX = 4,
  WALL = FL + 6.4 * K, // top of the wing
  WEST = -24.63,
  HZ = 2.23, // half the depth of the wing
  THICK = 0.62,
  PITCH = 1.88,
  HALF = 0.655,
  ARCHES = Array.from({ length: 7 }, (_, i) => -18.86 + i * PITCH),
  SPRING = FL + 4.75 * K - HALF;

const side = (x, s) => facade([x, 0], [0, -s]); // looks along s * X; u runs towards -s * Z
const faceZ = (z, s) => facade([0, z], [s, 0]); // looks along s * Z; u = s * x

/** Joints of the stone slabs on a wall. */
function joints(out, F, u0, u1, y0, y1, d, detail, skip = () => false) {
  if (detail < 3) return;
  const h = 0.62,
    w = 1.25;
  for (let j = 1; y0 + j * h < y1 - 0.2; j++) if (!skip(u0, u1, y0 + j * h)) flat(out, 'travertine', F, u0, u1, y0 + j * h - 0.008, y0 + j * h + 0.008, d + 0.006, JOINT);
  for (let j = 0; y0 + j * h < y1 - 0.2; j += 1)
    for (let u = u0 + (j % 2 ? w : w / 2); u < u1 - 0.2; u += w * 2) if (!skip(u, u, y0 + (j + 0.5) * h)) flat(out, 'travertine', F, u - 0.008, u + 0.008, y0 + j * h, Math.min(y1, y0 + (j + 1) * h), d + 0.006, JOINT);
}

function cube(out, detail) {
  const box = (x, z) => abox(out, 'travertine', [-x, -1.6, -z], [x, CUBE, z], STONE, { bottom: false });
  box(A, D);
  box(A + OUT, MID);
  if (detail > 1) {
    for (const s of [-1, 1]) {
      joints(out, side(s * (A + OUT), s), -MID, MID, s < 0 ? WALL + 0.1 : FL, CUBE, 0, detail);
      const F = side(s * A, s);
      joints(out, F, MID, D, FL, CUBE, 0, detail);
      joints(out, F, -D, -MID, FL, CUBE, 0, detail);
    }
    joints(out, faceZ(-D, -1), -A, A, FL, CUBE, 0, detail);
  }
  // A thin coping, the drum and the dome.
  abox(out, 'plaster', [-A + 0.1, CUBE, -D + 0.1], [A - 0.1, CUBE + 0.06, D - 0.1], ROOF, { bottom: false });
  prism(out, 'travertine', [0, 0], [[CUBE - 0.1, 3.86], [CUBE + 0.82, 3.86]], 8, STONE);
  if (detail > 1) prism(out, 'travertine', [0, 0], [[CUBE + 0.8, 3.91], [CUBE + 0.88, 3.91]], 8, mix(STONE, JOINT, 0.2), { bottom: true });
  const y0 = CUBE + 0.84,
    R = 3.65,
    H = 3.25,
    n = pick(detail, 8, 16, 32, 48),
    rows = pick(detail, 3, 5, 9, 14);
  const at = (t) => {
    const e = (t * Math.PI) / 2,
      r = Math.cos(e);
    // Round, upright at the foot, with a faint point at the top.
    return [y0 + 0.3 + (H - 0.3) * (Math.sin(e) * 0.95 + 0.05 * Math.pow(t, 6)), R * r, R * r];
  };
  const layers = Array.from({ length: rows + 1 }, (_, i) => at(i / rows));
  lathe(out, 'dome', [0, 0], [[y0, R - 0.03, R - 0.03], [y0 + 0.3, R, R]], n, mix(TURQUOISE, DEEP, 0.55), { capTop: false });
  lathe(out, 'dome', [0, 0], layers.slice(0, -1).concat([[layers.at(-1)[0], 0, 0]]), n, TURQUOISE);
  if (detail > 1) {
    lathe(out, 'dome', [0, 0], [[y0 + 0.28, R + 0.02, R + 0.02], [y0 + 0.33, R + 0.02, R + 0.02]], n, CAP, { capTop: true, capBottom: true });
    // Pale joints from the foot to the top, and the spike.
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + 0.35;
      for (let i = 0; i < rows; i++) {
        const [p, q] = [at(i / rows), at(Math.min(0.985, (i + 1) / rows))],
          w = 0.022,
          P = ([y, r], s) => [(r + 0.02) * Math.sin(a) + s * w * Math.cos(a), y + 0.012, (r + 0.02) * Math.cos(a) - s * w * Math.sin(a)];
        quad4(out, 'tile', P(p, -1), P(p, 1), P(q, 1), P(q, -1), SEAM);
      }
    }
    lathe(out, 'plaster', [0, 0], [[y0 + H - 0.05, 0.06, 0.06], [y0 + H + 0.3, 0.02, 0.02], [y0 + H + 0.42, 0, 0]], 5, CAP);
  }
}

/** The tiled front under the portico: a tall latticed opening framed in turquoise, a doorway in its foot and a low door on each side. */
function tiles(out, detail) {
  const F = faceZ(D, 1),
    put = (u0, u1, y0, y1, d, c, slot = 'tile') => flat(out, slot, F, u0, u1, FL + y0 * K, FL + y1 * K, d, c);
  put(-A, A, 0, 10, 0.02, TILE);
  if (detail === 0) {
    put(-1.5, 1.5, 0, 8.5, 0.05, mix(FRAME, GLOOM, 0.35));
    return;
  }
  put(-1.5, 1.5, 0, 8.5, 0.04, FRAME);
  if (detail === 1) {
    put(-0.82, 0.82, 0, 7.8, 0.06, mix(GLOOM, LATTICE, 0.45));
    for (const s of [-1, 1]) put(s * 2.6 - 0.72, s * 2.6 + 0.72, 0, 3.05, 0.04, mix(FRAME, MARBLE, 0.4));
    return;
  }
  // Tall opening: marble frame, dark behind the lattice.
  put(-0.82, 0.82, 0, 7.8, 0.055, GLOOM);
  for (const s of [-1, 1]) fbox(out, 'travertine', F, s * 0.86 - 0.05, s * 0.86 + 0.05, FL, FL + 7.9 * K, 0.04, 0.12, MARBLE);
  fbox(out, 'travertine', F, -0.91, 0.91, FL + 7.8 * K, FL + 7.9 * K, 0.04, 0.12, MARBLE, { bottom: true });
  const cell = detail === 3 ? 0.273 : 0.41,
    nx = Math.round(1.64 / cell),
    ny = Math.round((7.8 - 3) / cell),
    ch = (7.8 - 3) / ny;
  for (let i = 0; i <= nx; i++) put(-0.82 + i * cell - 0.02, -0.82 + i * cell + 0.02, 3, 7.8, 0.07, LATTICE);
  for (let j = 0; j <= ny; j++) put(-0.82, 0.82, 3 + j * ch - 0.02, 3 + j * ch + 0.02, 0.075, LATTICE);
  if (detail === 3)
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        // A ring of petals in every cell, drawn as a thin eight-sided ring.
        const u = -0.82 + (i + 0.5) * cell,
          y = FL + (3 + (j + 0.5) * ch) * K,
          ring = (r, k) => [u + r * Math.cos((k / 4) * Math.PI * 1), y + r * Math.sin((k / 4) * Math.PI * 1)];
        for (let k = 0; k < 8; k += 1) shape(out, 'tile', F, [ring(0.075, k), ring(0.105, k), ring(0.105, k + 1), ring(0.075, k + 1)], 0.068, LATTICE);
      }
  // Doorway.
  fbox(out, 'tile', F, -0.62, 0.62, FL, FL + 2.95 * K, 0.03, 0.14, FRAME, { bottom: true });
  put(-0.42, 0.42, 0.02, 2.6, 0.15, GLOOM);
  for (const s of [-1, 1]) {
    const u = s * 2.6;
    put(u - 0.75, u + 0.75, 0, 3.05, 0.04, FRAME);
    fbox(out, 'travertine', F, u - 0.56, u + 0.56, FL, FL + 2.86 * K, 0.03, 0.09, MARBLE, { bottom: true });
    put(u - 0.48, u + 0.48, 0.03, 2.78, 0.1, mix(TILE, MARBLE, 0.35));
    if (detail === 3) for (let i = 1; i < 4; i++) put(u - 0.48 + i * 0.24 - 0.012, u - 0.48 + i * 0.24 + 0.012, 0.03, 2.78, 0.108, FRAME);
  }
  if (detail < 3) return;
  // Flowered tiles: a pale flower of eight points round a dark heart in every square, on a darker ground.
  const nu = 27,
    nv = 33,
    p = (2 * A) / nu,
    q = 10 / nv,
    ground = mix(TILE, HEART, 0.3);
  put(-A, A, 0, 10, 0.024, ground);
  for (let i = 1; i < nu; i++) put(-A + i * p - 0.008, -A + i * p + 0.008, 0, 10, 0.028, FRAME);
  for (let j = 1; j < nv; j++) put(-A, A, j * q - 0.008, j * q + 0.008, 0.028, FRAME);
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const u = -A + (i + 0.5) * p,
        y = (j + 0.5) * q;
      if ((Math.abs(u) - p / 2 < 1.5 && y - q / 2 < 8.45) || (Math.abs(Math.abs(u) - 2.6) < 0.75 + p / 2 && y - q / 2 < 3)) continue;
      const f = (r, k, n) => [u + r * Math.cos((k / n) * TAU), FL + y * K + r * Math.sin((k / n) * TAU)];
      for (const turn of [0, 0.5]) shape(out, 'tile', F, [0, 1, 2, 3].map((k) => f(0.118, k + turn, 4)), 0.032 + turn * 0.008, FLOWER);
      shape(out, 'tile', F, [0, 1, 2, 3, 4, 5].map((k) => f(0.045, k, 6)), 0.042, HEART);
    }
  for (const s of [-1, 1]) put(s * 1.53 - 0.03, s * 1.53 + 0.03, 0, 8.56, 0.045, FLOWER);
  put(-1.56, 1.56, 8.5, 8.56, 0.045, FLOWER);
}

function portico(out, detail) {
  // Roof: soffit, two steps and a hollow curve out to its edge.
  const T = [D - 0.1, FRONT],
    ring = (y0, o0, y1, o1, c) => {
      const p = (o, y) => [[-EDGE + 0.55 + -o, y, T[0]], [-EDGE + 0.55 - o, y, T[1] - 0.55 + o], [EDGE - 0.55 + o, y, T[1] - 0.55 + o], [EDGE - 0.55 + o, y, T[0]]],
        [a, b] = [p(o0, y0), p(o1, y1)];
      for (let i = 0; i < 3; i++) quad4(out, 'plaster', a[i], a[i + 1], b[i + 1], b[i], c);
    };
  const steps = detail < 2
    ? [[SOFFIT_Y, 0.1], [SOFFIT_Y + 0.25, 0.2], [ROOF_TOP, 0.55]]
    : [[SOFFIT_Y, 0], [SOFFIT_Y + 0.07, 0], [SOFFIT_Y + 0.08, -0.03], [SOFFIT_Y + 0.22, 0.08], [SOFFIT_Y + 0.22, 0.14], [SOFFIT_Y + 0.31, 0.14], [SOFFIT_Y + 0.31, 0.16], [SOFFIT_Y + 0.46, 0.22], [SOFFIT_Y + 0.58, 0.34], [SOFFIT_Y + 0.66, 0.5], [SOFFIT_Y + 0.66, 0.55], [ROOF_TOP, 0.55]];
  for (let i = 0; i + 1 < steps.length; i++) ring(steps[i][0], steps[i][1], steps[i + 1][0], steps[i + 1][1], i % 2 ? SOFFIT : WHITE);
  // The ends of the roof that reach past the cube, seen from behind.
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < steps.length; i++) {
      const [[y0, o0], [y1, o1]] = [steps[i], steps[i + 1]],
        x = (o) => s * (EDGE - 0.55 + o);
      if (y1 - y0 > 1e-3) quad4(out, 'plaster', ...(s > 0 ? [[x(o0), y0, T[0]], [s * 3.6, y0, T[0]], [s * 3.6, y1, T[0]], [x(o1), y1, T[0]]] : [[s * 3.6, y0, T[0]], [x(o0), y0, T[0]], [x(o1), y1, T[0]], [s * 3.6, y1, T[0]]]), SOFFIT);
    }
  quad4(out, 'plaster', [-EDGE, ROOF_TOP, T[0]], [-EDGE, ROOF_TOP, T[1]], [EDGE, ROOF_TOP, T[1]], [EDGE, ROOF_TOP, T[0]], ROOF);
  const e = EDGE - 0.55 + steps[0][1],
    zf = T[1] - 0.55 + steps[0][1];
  if (detail < 2) quad4(out, 'plaster', [-e, SOFFIT_Y, T[0]], [e, SOFFIT_Y, T[0]], [e, SOFFIT_Y, zf], [-e, SOFFIT_Y, zf], SOFFIT);
  else {
    // Three by three coffers between the pillars.
    const xs = [-e, -3.5, -1.85, -0.82, 0.82, 1.85, 3.5, e],
      zs = [T[0], 4.75, 5.95, 7.05, 8.25, 9.4, 10.75, zf],
      up = 0.24;
    for (let i = 0; i + 1 < xs.length; i++)
      for (let j = 0; j + 1 < zs.length; j++) {
        const [x0, x1, z0, z1] = [xs[i], xs[i + 1], zs[j], zs[j + 1]],
          deep = i % 2 === 1 && j % 2 === 1,
          y = deep ? SOFFIT_Y + up : SOFFIT_Y;
        quad4(out, 'plaster', [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], deep ? COFFER : SOFFIT);
        if (!deep) continue;
        const q = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
        for (let k = 0; k < 4; k++) {
          const [a, b] = [q[k], q[(k + 1) % 4]];
          quad4(out, 'plaster', [b[0], SOFFIT_Y, b[1]], [a[0], SOFFIT_Y, a[1]], [a[0], y, a[1]], [b[0], y, b[1]], COFFER);
        }
      }
  }
  const spots = [...PILLARS.slice(0, 2).flatMap((z) => [[-PX, z], [PX, z]]), ...[-1, -1 / 3, 1 / 3, 1].map((k) => [k * PX, PILLARS[2]])];
  for (const [x, z] of spots) {
    const w = 0.34,
      d = 0.25;
    abox(out, 'granite', [x - w, FL - 0.1, z - d], [x + w, FL + 9.7 * K, z + d], GRANITE, { bottom: false });
    abox(out, 'plaster', [x - w + 0.03, FL + 9.7 * K, z - d + 0.03], [x + w - 0.03, SOFFIT_Y + 0.02, z + d - 0.03], WHITE);
    if (detail < 3) continue;
    for (let i = 1; i < 12; i++) {
      const y = FL + i * 0.74;
      for (const [F, h] of [[faceZ(z + d, 1), w], [faceZ(z - d, -1), w]]) flat(out, 'granite', F, (F.P(1, 0, 0)[0] > 0 ? x : -x) - h, (F.P(1, 0, 0)[0] > 0 ? x : -x) + h, y - 0.008, y + 0.008, 0.005, GRANITE2);
      for (const s of [-1, 1]) flat(out, 'granite', side(x + s * w, s), -s * z - d, -s * z + d, y - 0.008, y + 0.008, 0.005, GRANITE2);
    }
  }
}

/** One long wall of the wing with its arches, drawn from outside; the inner face is painted blue. */
function arcade(out, s, detail) {
  const F = faceZ(s * HZ, s),
    [u0, u1] = s > 0 ? [WEST, -A] : [A, -WEST],
    pts = arch(HALF, HALF, pick(detail, 1, 3, 6, 9), 'round');
  if (detail === 0) {
    flat(out, 'travertine', F, u0, u1, -1.6, WALL, 0, STONE);
    for (const x of ARCHES) shape(out, 'plaster', F, [[s * x - HALF, FL], [s * x + HALF, FL], [s * x + HALF, SPRING], [s * x, SPRING + HALF], [s * x - HALF, SPRING]], 0.04, mix(GRANITE2, GLOOM, 0.55));
    return;
  }
  flat(out, 'travertine', F, u0, u1, -1.6, FL, 0, STONE);
  archWall(out, 'travertine', F, u0, u1, FL, WALL, ARCHES.map((x) => ({ u: s * x, hw: HALF, sill: FL, spring: SPRING, pts, depth: THICK })), { color: STONE, reveal: GRANITE, revealSlot: 'granite', floor: FLOOR, floorSlot: 'paving' });
  // The inner face.
  const G = faceZ(s * (HZ - THICK), -s);
  const span = [-s * (WEST + 5.03), s * (A + OUT)].sort((a, b) => a - b);
  archWall(out, 'plaster', G, span[0], span[1], FL, WALL - 0.7, ARCHES.map((x) => ({ u: -s * x, hw: HALF, sill: FL, spring: SPRING, pts, depth: 0.001, floor: false })), { color: INSIDE });
  if (detail < 2) return;
  for (const x of ARCHES) archBand(out, 'granite', F, s * x, FL + 0.35, SPRING, pts, 0.13, 0.035, GRANITE, 0.035);
  for (let i = 0; i < 6; i++) {
    // Foot of each pier, and the band under its face.
    const x = ARCHES[i] + PITCH / 2,
      w = PITCH / 2 - HALF;
    flat(out, 'granite', F, s * x - w, s * x + w, FL + 0.35, FL + 0.45, 0.034, GRANITE);
    fbox(out, 'paving', F, s * x - w - 0.004, s * x + w + 0.004, FL, FL + 0.35, -THICK - 0.004, 0.012, BASE);
  }
  if (detail === 3) {
    joints(out, F, u0, u1, FL, WALL, 0, detail, (a, b, y) => b - a > 1 ? y < SPRING + HALF + 0.2 : ARCHES.some((x) => Math.abs(s * x - a) < HALF + 0.2) && y < SPRING + HALF + 0.35);
    // Courses stop at the arches: the blank end and the strip beside the cube.
    for (let j = 1; FL + j * 0.62 < SPRING + HALF + 0.2; j++) {
      const y = FL + j * 0.62;
      for (const [a, b] of [[WEST, ARCHES[0] - HALF - 0.14], [ARCHES[6] + HALF + 0.14, -A - OUT]]) flat(out, 'travertine', F, Math.min(s * a, s * b), Math.max(s * a, s * b), y - 0.008, y + 0.008, 0.006, JOINT);
      for (const x of ARCHES) for (let k = 0; k < 2; k++) flat(out, 'granite', { ...F, P: (u, v, d) => (([px, , pz]) => [px, v, pz])(F.P(s * x + (k ? HALF : -HALF), v, -THICK / 2 + (k ? 1 : -1) * u)) }, -THICK / 2, THICK / 2, y - 0.008, y + 0.008, 0, GRANITE2);
    }
  }
}

function wing(out, detail) {
  for (const s of [1, -1]) arcade(out, s, detail);
  // End wall: piers at the corners, the middle a little forward with one arched window.
  const F = side(WEST, -1),
    n = pick(detail, 1, 3, 6, 9);
  flat(out, 'travertine', F, -HZ, HZ, -1.6, WALL, 0, STONE);
  fbox(out, 'travertine', F, -HZ + 0.82, HZ - 0.82, -1.6, WALL, 0, 0.19, STONE);
  if (detail > 0) {
    const pts = arch(0.42, 0.42, n, 'round');
    shape(out, 'plaster', F, [[-0.42, FL + 0.5], [0.42, FL + 0.5], ...pts.slice().reverse().map(([u, h]) => [u, SPRING - 0.1 + h])], 0.2, GLOOM);
    if (detail > 1) archBand(out, 'granite', F, 0, FL + 0.5, SPRING - 0.1, pts, 0.16, 0.24, GRANITE2, 0.05);
  }
  // Roof behind a thin metal edge.
  const lid = (x0, x1, z, y, c, slot = 'plaster') => abox(out, slot, [x0, y - 0.08, -z], [x1, y, z], c);
  lid(WEST - 0.03, -A - 0.05, HZ + 0.05, WALL + 0.06, CAP);
  lid(WEST - 0.24, WEST + 0.02, HZ - 0.8, WALL + 0.06, CAP);
  if (detail > 0) quad4(out, 'plaster', [WEST + 0.25, WALL + 0.075, -HZ + 0.25], [WEST + 0.25, WALL + 0.075, HZ - 0.25], [-A - OUT, WALL + 0.075, HZ - 0.25], [-A - OUT, WALL + 0.075, -HZ + 0.25], ROOF);
  if (detail === 0) return;
  // Walk between the arcades: floor, ceiling, and the wall of the end room.
  const z = HZ - THICK;
  quad4(out, 'paving', [WEST + 5.03, FL + 0.004, -z], [WEST + 5.03, FL + 0.004, z], [-A - OUT, FL + 0.004, z], [-A - OUT, FL + 0.004, -z], FLOOR);
  quad4(out, 'plaster', [WEST + 5.03, WALL - 0.7, -z], [-A - OUT, WALL - 0.7, -z], [-A - OUT, WALL - 0.7, z], [WEST + 5.03, WALL - 0.7, z], WHITE);
  const E = side(WEST + 5.03, 1),
    W = side(-A - OUT, -1);
  flat(out, 'plaster', E, -z, z, FL, WALL - 0.7, 0, INSIDE);
  flat(out, 'plaster', W, -z, z, FL, WALL - 0.7, 0.03, INSIDE);
  if (detail < 2) return;
  for (const G of [E, W]) {
    fbox(out, 'granite', G, -0.62, 0.62, FL, FL + 2.6, 0.03, 0.08, GRANITE2, { bottom: true });
    flat(out, 'tile', G, -0.5, 0.5, FL, FL + 2.48, 0.09, LATTICE);
    flat(out, 'tile', G, -0.95, 0.95, FL + 3.4, FL + 4.4, 0.045, rgb('2f2f86'));
  }
}

function court(out, detail) {
  // Floors of wing and portico with steps down to the court.
  const n = pick(detail, 1, 2, 4, 4),
    r = FL / n;
  for (let i = 0; i < n; i++) {
    const o = i * 0.36,
      y = FL - i * r,
      c = i % 2 ? STEP : mix(STEP, FLOOR, 0.35),
      low = i === n - 1 ? -1.6 : y - r - 0.3;
    abox(out, 'paving', [-20.2 - o, low, HZ - 0.2], [-A, y, HZ + 0.5 + o], c, { bottom: false });
    abox(out, 'paving', [-EDGE - 0.3 - o, low, D - 0.2], [EDGE + 0.3 + o, y, FRONT + 0.3 + o], c, { bottom: false });
  }
  if (detail < 1) return;
  // The pool in front of the arcade.
  const [x0, x1, z0, z1] = [-17.1, -9.3, 5.9, 9.2],
    k = 0.32;
  for (const [a, b, c, d] of [[x0, x1, z0, z0 + k], [x0, x1, z1 - k, z1], [x0, x0 + k, z0 + k, z1 - k], [x1 - k, x1, z0 + k, z1 - k]]) abox(out, 'paving', [a, -0.6, c], [b, 0.14, d], BASE, { bottom: false });
  quad4(out, 'tile', [x0 + k, 0.05, z0 + k], [x0 + k, 0.05, z1 - k], [x1 - k, 0.05, z1 - k], [x1 - k, 0.05, z0 + k], WATER);
}

function build(out, detail) {
  cube(out, detail);
  tiles(out, detail);
  portico(out, detail);
  wing(out, detail);
  court(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'travertine', 'plaster', 'granite', 'dome', 'tile'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
