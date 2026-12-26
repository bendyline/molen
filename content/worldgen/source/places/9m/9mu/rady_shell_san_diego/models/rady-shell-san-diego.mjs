import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

/**
 * Drawn on the mapped outline and open photographs. +Z looks from the stage to the lawn. The rim is an
 * ellipse 40 m wide whose top leans 11 m farther out than its lower lip; the published 57 ft give its
 * height. Inside it a white lip, a gray panel ring and three shells step back to the black stage end.
 */
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  // Taut white fabric without joints; the shared membrane graph is jointed roofing.
  membrane: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};
const sail = rgb('fbfaf7');
const inner = rgb('f3f2ee');
const panel = rgb('c9cbcc');
const seam = rgb('8d9194');
const deck = rgb('a89a86');
const metal = rgb('c9cbca');
const louver = rgb('d9dad6');
const black = rgb('2b2f33');
const gear = rgb('4a4f55');
const screen = rgb('1d2126');
const glass = rgb('5d6d74');
const concrete = rgb('b4b2a9');

const STAGE = 1.5;
const GROUND = -1.6;
/** Half width, middle height, half height, distance to the front, forward lean of the top, floor. */
const RIM = [19.95, 8.95, 8.4236, 15.5, 5.5, 0];
const INSIDE = [
  RIM,
  [17.3, 8.25, 6.75, 14.6, 4.6, STAGE],
  [12.8, 5, 8, 8.6, 2.4, STAGE],
  [11, 4, 7.4, 3, 1, STAGE],
  [8.6, 3, 6.8, -3, 0.4, STAGE],
  [6.4, 2.5, 5.7, -8.5, 0, STAGE],
];
const OUTSIDE = [
  RIM,
  [19.7, 8.2, 8.1, 12, 4.4, 0.1],
  [18.3, 5.5, 10, 8, 3, GROUND],
  [15.8, 4.5, 9.6, 3, 1.5, GROUND],
  [12.6, 3.5, 9.2, -2.4, 0.5, GROUND],
  [9, 3, 7.8, -9, 0, GROUND],
  [5, 3, 5.6, -14, 0, GROUND],
];
const onFrame = ([a, cy, b, z, lean, floor], t) => {
  const s = Math.max(Math.sin(t), (floor - cy) / b);
  return [a * Math.cos(t), cy + b * s, z + lean * s];
};
const loop = (frame, count) =>
  Array.from({ length: count }, (_, i) => onFrame(frame, (i / count) * 2 * Math.PI));

/** Skin between two frames; flat floor strips get the stage surface. */
function skin(out, near, far, count, slot, color, inward) {
  const [a, b] = [loop(near, count), loop(far, count)];
  for (let i = 0; i < count; i++) {
    const n = (i + 1) % count;
    const corner = inward ? [a[i], a[n], b[n], b[i]] : [a[n], a[i], b[i], b[n]];
    const level = corner.every((p) => Math.abs(p[1] - corner[0][1]) < 1e-6);
    if (level && !inward) continue;
    const [s, c] = level ? ['base', deck] : [slot, color];
    // Two triangles: the four corners of a flaring strip do not lie in one plane.
    tri(out, s, corner[0], corner[1], corner[2], c);
    tri(out, s, corner[0], corner[2], corner[3], c);
  }
}
/** Close a frame with a flat face. */
function lid(out, frame, count, slot, color, front, dz = 0) {
  const ring = loop(frame, count).map(([x, y, z]) => [x, y, z + dz]);
  const middle = [0, frame[1], frame[3] + dz];
  for (let i = 0; i < count; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % count]];
    if (front) tri(out, slot, middle, p, q, color);
    else tri(out, slot, middle, q, p, color);
  }
}
/** A curved lighting truss under the shell: a dark lens, widest in the middle. */
function truss(out, [z, w, top, sag], steps, lamps) {
  const at = (i) => {
    const u = (2 * i) / steps - 1;
    const half = 0.12 + 0.75 * (1 - u * u);
    return { x: w * u, y: top - sag * u * u, half };
  };
  for (let i = 0; i < steps; i++) {
    const [a, b] = [at(i), at(i + 1)];
    const p = ({ x, y, half }, dz, dy) => [x, y + dy, z + dz * half];
    quad4(out, 'dark', p(a, 1, 0), p(a, -1, 0), p(b, -1, 0), p(b, 1, 0), gear);
    quad4(out, 'dark', p(a, 1, 0), p(b, 1, 0), p(b, 1, 0.3), p(a, 1, 0.3), gear);
    quad4(out, 'dark', p(b, -1, 0), p(a, -1, 0), p(a, -1, 0.3), p(b, -1, 0.3), gear);
    quad4(out, 'dark', p(a, 1, 0.3), p(b, 1, 0.3), p(b, -1, 0.3), p(a, -1, 0.3), gear);
  }
  for (let i = 1; i <= lamps; i++) {
    const { x, y, half } = at((i / (lamps + 1)) * steps);
    const lz = z + half * 0.5;
    abox(out, 'dark', [x - 0.16, y - 0.55, lz - 0.16], [x + 0.16, y + 0.05, lz + 0.16], black);
  }
}
const TRUSSES = [
  [7.6, 7.6, 11.5, 1.9],
  [4, 6.7, 10.7, 1.7],
  [0.5, 5.9, 9.9, 1.6],
  [-3, 5.1, 9, 1.4],
  [-6.3, 4.4, 8, 1.4],
];

/** The two service wings: the mapped outer line from the back to the front, and the line inside the shell. */
const WINGS = [
  {
    side: 1,
    outer: [
      [13.1, -24.7],
      [18.7, -19.2],
      [24.9, -10.6],
      [28.7, -3],
      [30.6, 7.3],
    ],
    inner: [
      [7.1, -13.8],
      [7.4, -9.4],
      [11, -2.4],
      [14.4, 3],
      [16.9, 7.8],
    ],
  },
  {
    side: -1,
    outer: [
      [-13.1, -25],
      [-18.3, -20.5],
      [-23.2, -15.7],
      [-27.9, -8.4],
      [-31.1, -1.3],
      [-32.1, 6.2],
    ],
    inner: [
      [-6.1, -13.3],
      [-7, -9.9],
      [-9, -6],
      [-11.6, -1.6],
      [-14.4, 3],
      [-16.9, 7.8],
    ],
  },
];
const EAVES = 6.6;

function wing(out, { side, outer, inner: hidden }, detail) {
  const face = (a, b, slot, y0, y1, color, d = 0) => {
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dz);
    const p = ([x, z], y) => [x + (dz / l) * d * -1, y, z + (dx / l) * d];
    quad4(out, slot, p(a, y0), p(b, y0), p(b, y1), p(a, y1), color);
  };
  // Walk the visible walls so that they face out: front to back on the right, back to front on the left.
  const line = [hidden[0], ...outer, hidden.at(-1)];
  if (side > 0) line.reverse();
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    face(a, b, 'base', GROUND, 0.9, concrete);
    face(a, b, 'glass', 0.9, EAVES, glass);
    face(a, b, 'wall', EAVES, 7.1, metal);
  }
  for (let i = 1; i < outer.length; i++) {
    const at = ([x, z]) => [x, 7.1, z];
    const [a, b, c, d] = [outer[i - 1], outer[i], hidden[i], hidden[i - 1]].map(at);
    if (side > 0) quad4(out, 'wall', a, d, c, b, metal);
    else quad4(out, 'wall', a, b, c, d, metal);
  }
  if (detail === 0) return;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dz);
    const p = ([x, z], y) => [x - (dz / l) * 0.16, y, z + (dx / l) * 0.16];
    // Horizontal blades in front of the glass, held by posts.
    const rows = detail === 1 ? 3 : 9;
    for (let r = 0; r < rows; r++) {
      const y = 1.5 + (4.7 * r) / (rows - 1);
      beam(out, 'trim', p(a, y), p(b, y), 0.12, detail === 1 ? 0.3 : 0.14, louver);
    }
    const posts = Math.max(1, Math.round(l / (detail === 1 ? 5 : 2.5)));
    for (let k = 0; k < posts; k++) {
      const q = [a[0] + (dx * k) / posts, a[1] + (dz * k) / posts];
      beam(out, 'trim', p(q, 0.85), p(q, EAVES + 0.05), 0.2, 0.2, metal);
    }
  }
}

function make(out, detail) {
  const count = [20, 32, 72][detail];
  const box = (slot, x0, y0, z0, x1, y1, z1, color) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
  for (let i = 1; i < INSIDE.length; i++) {
    if (detail === 0 && i === 4) continue;
    const near = INSIDE[detail === 0 && i === 5 ? 3 : i - 1];
    skin(out, near, INSIDE[i], count, 'membrane', [sail, panel, inner, inner, inner][i - 1], true);
  }
  for (let i = 1; i < OUTSIDE.length; i++)
    skin(out, OUTSIDE[i - 1], OUTSIDE[i], count, 'membrane', sail, false);
  lid(out, INSIDE.at(-1), count, 'dark', black, true);
  lid(out, OUTSIDE.at(-1), count, 'membrane', sail, false);
  for (const one of WINGS) wing(out, one, detail);
  // The video screens beside the shell, each on one broad post.
  for (const s of [-1, 1]) {
    const x = s * 27.2;
    box('dark', x - 3.9, 4.4, 10.6, x + 3.9, 8.9, 11.2, screen);
    box('trim', x + s * 1.2 - 1.3, GROUND, 10.7, x + s * 1.2 + 1.3, 4.4, 11.1, metal);
  }
  if (detail === 0) return;
  for (const t of detail === 1 ? TRUSSES.slice(0, 4) : TRUSSES)
    truss(out, t, detail === 1 ? 6 : 14, detail === 1 ? 0 : 9);
  // Loudspeakers and the small screens on the stage.
  for (const s of [-1, 1]) {
    box('dark', s * 8.9 - 0.7, 4, 8.4, s * 8.9 + 0.7, 9.4, 9.2, gear);
    if (detail === 2) box('dark', s * 10.2 - 0.5, 4.1, 7.4, s * 10.2 + 0.5, 8.4, 8.1, gear);
    box('dark', s * 9.2 - 1.2, STAGE, 6.6, s * 9.2 + 1.2, STAGE + 1.8, 6.8, screen);
  }
  box('dark', -0.8, 8.4, 8.6, 0.8, 11.3, 9.4, gear);
  if (detail === 1) return;
  // Seams of the panel ring and the edges between the shells.
  for (let i = 0; i < 48; i++) {
    const t = ((i + 0.5) / 48) * 2 * Math.PI;
    const [a, b] = [onFrame(INSIDE[1], t), onFrame(INSIDE[2], t)];
    if (b[1] > STAGE + 0.01) beam(out, 'trim', a, b, 0.07, 0.07, seam);
  }
  for (const k of [1, 2, 3, 4, 5]) {
    const ring = loop(INSIDE[k], count);
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % count];
      if (p[1] > STAGE + 0.01 || q[1] > STAGE + 0.01)
        beam(out, 'trim', p, q, 0.12, 0.12, k < 3 ? metal : seam);
    });
  }
  const rim = loop(RIM, count).map(([x, y, z]) => [x * 0.996, y - 0.09, z]);
  rim.forEach((p, i) => beam(out, 'trim', p, rim[(i + 1) % count], 0.16, 0.16, seam));
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
