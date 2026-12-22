/** Original medium-fi exterior of the Intuit Dome and its public-facing arena shell. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.54, metallic: 0.34 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque arrival glazing',
    roughness: 0.36,
    metallic: 0.23,
  },
  solar: { slot: 'roof', localRef: 'palette:#ffffff', name: 'Solar cells', roughness: 0.68 },
};
const pale = rgb('d5d8d4');
const white = rgb('ecebe2');
const gray = rgb('aeb1a9');
const dark = rgb('53636b');
const roof = rgb('d3d1c6');
const black = rgb('374b54');
const blue = rgb('638eb6');
const red = rgb('a6443b');
const lightRed = rgb('b75749');
const shade = ['ccd0ca', 'c1c8c6', 'cbd0cb', 'd0d3cc', 'c6ceca', 'bfc8c7'].map(rgb);
const tau = Math.PI * 2;
// Plan half-axes of the widest ring follow OpenStreetMap way 1209626565 (135.1 m north–south,
// 234.2 m east–west) about the outline's bounding-rectangle centre. One section profile, a visual
// height estimate from the cited photographs, scales both axes, so the shell, roof plate, medallion
// and solar rings are symmetric about that centre (generic estimate).
const planX = 67.53;
const planZ = 117.1;
const section = [
  [6.1, 0.74, 0.83],
  [13.9, 0.88, 0.83],
  [22.2, 0.97, 0.83],
  [30.45, 1, 0.86],
  [36.6, 0.955, 0.9],
  [42.8, 0.845, 0.94],
  [45.45, 0.72, 0.97],
];
const profiles = section.map(([y, r, curve]) => [y, planX * r, planZ * r, 0, 0, curve]);
const plateX = profiles.at(-1)[1] + 0.05;
const plateZ = profiles.at(-1)[2] + 0.05;
// Generic estimates: medallion radius 45% of the roof plate's shorter half-axis.
const medallion = 0.45 * plateX;
// The operator venue map puts the open lobby on the northwest; it is modeled as the
// west-to-northwest octant, open through the three lower rings (generic estimate).
const lobbyStart = tau - Math.PI / 4;
const edgeOf = (value, curve) => Math.sign(value) * Math.pow(Math.abs(value), curve);

function face(out, slot, points, tint) {
  for (const order of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const a = order.map((i) => points[i]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      a,
      normalFor(...a),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

function envelope(out, detail, n) {
  const steps = tau / n;
  const edge = edgeOf;
  const at = (row, theta, lift = 0) => {
    const [y, x, z, cx, cz, curve] = profiles[row];
    return [
      cx + (x + lift) * edge(Math.sin(theta), curve),
      y,
      cz + (z + lift) * edge(Math.cos(theta), curve),
    ];
  };
  for (let row = 0; row < profiles.length - 1; row++) {
    const shift = row % 2 ? 0.5 : 0;
    const upperShift = (row + 1) % 2 ? 0.5 : 0;
    for (let i = 0; i < n; i++) {
      const a = (i + shift) * steps,
        b = (i + 1 + shift) * steps;
      const c = (i + 1 + upperShift) * steps,
        d = (i + upperShift) * steps;
      const center = ((i + shift + 0.5) % n) * steps;
      const front = center > lobbyStart;
      const open = front && row < 3;
      const tint = shade[(i + Math.floor(row / 2) * 3) % shade.length];
      if (!open) {
        face(out, 'membrane', [at(row, a), at(row, b), at(row + 1, c), at(row + 1, d)], tint);
      } else {
        beam(out, 'steel', at(row, a), at(row + 1, c), 0.64, 0.53, red);
        beam(out, 'steel', at(row, b), at(row + 1, d), 0.64, 0.53, lightRed);
      }
      if (open) continue;
      const width = detail === 0 ? 0.007 : 0.0036;
      for (const [lo, hi] of [
        [a, c],
        [b, d],
      ]) {
        face(
          out,
          'steel',
          [
            at(row, lo - width, 0.17),
            at(row, lo + width, 0.17),
            at(row + 1, hi + width, 0.17),
            at(row + 1, hi - width, 0.17),
          ],
          front && row < 4 ? lightRed : white,
        );
      }
    }
  }
  const skirtPoint = (theta, y, factor) => {
    const [x, , z] = at(0, theta);
    return [x * factor, y, z * factor];
  };
  if (detail) {
    const start = Math.ceil((lobbyStart - tau) / steps);
    for (let i = start; i < 0; i++) {
      const a = at(0, i * steps);
      const b = at(0, (i + 1) * steps);
      beam(out, 'steel', a, b, 0.63, 0.54, red);
      if (i > start && i % 2) {
        const [x, , z] = a;
        beam(out, 'steel', [x + 2.2, -0.36, z - 1.1], a, 0.69, 0.6, red);
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const a = i * steps;
    const b = (i + 1) * steps;
    if (a + 0.5 * steps > lobbyStart) continue;
    face(
      out,
      'wall',
      [
        skirtPoint(a, -1.15, 0.971),
        skirtPoint(b, -1.15, 0.971),
        skirtPoint(b, 6.12, 1),
        skirtPoint(a, 6.12, 1),
      ],
      gray,
    );
  }
  const plateSegments = detail === 0 ? 16 : n;
  const plate = (y, rx, rz) => radialRing(y, rx, rz, plateSegments);
  loft(out, 'membrane', [plate(45.44, plateX, plateZ), plate(45.57, plateX, plateZ)], roof);
  loft(out, 'wall', [plate(45.565, medallion, medallion), plate(45.63, medallion, medallion)], pale);
  const disc = medallion - 1.1;
  loft(out, 'glass', [plate(45.629, disc, disc), plate(45.73, disc, disc)], blue);
}

// Recessed glazing: a straight wall across the open octant with its ends 4 m inside the base ring
// (generic estimate). The plaza slab, canopy and bays are laid out along it.
const baseAt = (theta) => [
  profiles[0][1] * edgeOf(Math.sin(theta), profiles[0][5]),
  profiles[0][2] * edgeOf(Math.cos(theta), profiles[0][5]),
];
const inset = (p, d) => {
  const r = Math.hypot(...p);
  return p.map((v) => v * (1 - d / r));
};
const glazeA = inset(baseAt(lobbyStart - tau), 4);
const glazeB = inset(baseAt(0), 4);

function plaza(out, detail) {
  const length = Math.hypot(glazeB[0] - glazeA[0], glazeB[1] - glazeA[1]);
  const u = [(glazeB[0] - glazeA[0]) / length, (glazeB[1] - glazeA[1]) / length];
  const normal = [-u[1], u[0]];
  const point = (s, y, offset = 0) => [
    glazeA[0] + u[0] * s + normal[0] * offset,
    y,
    glazeA[1] + u[1] * s + normal[1] * offset,
  ];
  const facade = (s0, s1, y0, y1, offset) => [
    point(s0, y0, offset),
    point(s1, y0, offset),
    point(s1, y1, offset),
    point(s0, y1, offset),
  ];
  const end = length;
  face(out, 'glass', facade(0, end, 0.29, 14.94, 0), dark);
  face(out, 'wall', facade(0, end, 14.94, 18.5, -0.04), gray);
  face(
    out,
    'wall',
    [point(-1, 0.21, -2), point(-1, 0.21, 12), point(end + 2, 0.21, 12), point(end + 2, 0.21, -2)],
    pale,
  );
  face(out, 'wall', facade(-1, end + 2, -0.63, 0.21, 12), gray);
  face(
    out,
    'wall',
    [point(-1, -0.63, 12), point(-1, 0.21, 12), point(-1, 0.21, -2), point(-1, -0.63, -2)],
    gray,
  );
  face(
    out,
    'wall',
    [
      point(end + 2, -0.63, -2),
      point(end + 2, 0.21, -2),
      point(end + 2, 0.21, 12),
      point(end + 2, -0.63, 12),
    ],
    gray,
  );
  for (const y of [3.2, 7.3, 11.36, 14.97]) {
    beam(out, 'steel', point(0, y, 0.17), point(end, y, 0.17), 0.19, 0.22, y === 3.2 ? pale : gray);
  }
  for (let s = 1; s <= end; s += detail ? 3.6 : 9) {
    beam(out, 'steel', point(s, 0.27, 0.16), point(s, 14.94, 0.16), 0.14, 0.17, pale);
  }
  const canopy = (y) => [
    point(2, y, -0.9),
    point(end - 6, y, -0.9),
    point(end - 5.3, y, 5),
    point(0.8, y, 5),
  ];
  loft(out, 'wall', [canopy(3.27), canopy(3.64)], pale);
  if (detail) {
    for (let k = 0; k < 6; k++) {
      const s = 7 + (k * (end - 18)) / 5;
      face(out, 'glass', facade(s - 2.3, s + 2.3, 0.25, 3.11, 0.19), black);
      beam(out, 'steel', point(s, 0.27, 0.26), point(s, 3.18, 0.26), 0.09, 0.12, pale);
    }
  }
  for (const s of [0, end]) {
    const side = [point(s, -0.75, -11), point(s, -0.75, 0), point(s, 18.5, 0), point(s, 18.5, -11)];
    face(out, 'wall', s === 0 ? side.slice().reverse() : side, gray);
  }
}

function solar(out, detail) {
  const rings = [1, 3, 5, 7][detail];
  const azimuths = [13, 23, 32, 38][detail];
  const top = (t, r) => [
    Math.sin(t) * (medallion + r * (plateX - medallion - 1.5)),
    45.66,
    Math.cos(t) * (medallion + r * (plateZ - medallion - 1.5)),
  ];
  for (let ring = 0; ring < rings; ring++) {
    const inner = (ring + 0.2) / rings;
    const outer = (ring + 0.88) / rings;
    for (let i = 0; i < azimuths; i++) {
      const start = ((i + 0.12) * tau) / azimuths;
      const end = ((i + 0.88) * tau) / azimuths;
      const seam = (start - inner * 0.46 + tau) % tau;
      if (seam < 0.12 || (seam > Math.PI && seam < Math.PI + 0.12)) continue;
      face(
        out,
        'solar',
        [
          top(start + inner * 0.5, inner),
          top(start + outer * 0.5, outer),
          top(end + outer * 0.5, outer),
          top(end + inner * 0.5, inner),
        ],
        black,
      );
    }
  }
}

function buildDome(out, detail) {
  const n = [12, 24, 36, 48][detail];
  envelope(out, detail, n);
  plaza(out, detail);
  solar(out, detail);
}
export const buildSkyline = outward((out) => buildDome(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildDome(out, 1));
export const buildStreet = outward((out) => buildDome(out, 2));
export const buildCloseup = outward((out) => buildDome(out, 3));
