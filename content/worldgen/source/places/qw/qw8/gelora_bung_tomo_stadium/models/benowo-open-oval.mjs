/** Red oval grandstand roof, green and yellow seating, and four floodlight pylons. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  slab: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  supports: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.44, roughness: 0.49 },
  frames: { graph: 'metal_painted', slot: 'trim', metallic: 0.46, roughness: 0.61 },
  seats: {
    localRef: 'palette:#ffffff',
    name: 'stadium seating colours',
    slot: 'wall',
    metallic: 0,
    roughness: 0.87,
  },
  surface: {
    localRef: 'palette:#ffffff',
    name: 'grass and athletics surfaces',
    slot: 'foundation',
    metallic: 0,
    roughness: 0.96,
  },
};
const tau = 2 * Math.PI;
const red = [0.58, 0.21, 0.17];
const fascia = [0.43, 0.15, 0.13];
const rust = [0.54, 0.26, 0.21];
const grass = [0.3, 0.48, 0.27];
const concrete = [0.69, 0.7, 0.64];
const coolStone = [0.45, 0.58, 0.54];
const dark = [0.27, 0.37, 0.35];
const yellow = [0.76, 0.63, 0.23];
const green = [0.27, 0.49, 0.33];
const white = [0.83, 0.82, 0.73];
const tint = (color, value) => color.map((c) => c * value);
const oval = (angle, x, z, y) => [x * Math.cos(angle), y, z * Math.sin(angle)];
const mix = (a, b, f) => a + (b - a) * f;

function face(out, slot, pts, dir, color) {
  const normal = normalFor(...pts.slice(0, 3));
  const points = normal.reduce((sum, n, i) => sum + n * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function ringSegment(out, slot, a, b, edge1, edge2, dir, color) {
  face(out, slot, [edge1(a), edge1(b), edge2(b), edge2(a)], dir, color);
}
function stadium(out, tier) {
  const count = [20, 44, 80][tier];
  const slabOuter = (a) => oval(a, 136, 100, 0.82);
  const concourseOuter = (a) => oval(a, 130, 95, 4.85);
  const wallTop = (a) => oval(a, 120, 86, 21.6 + 3.3 * Math.abs(Math.sin(a)));
  const roofRim = (a) => oval(a, 131, 94.2, 28.1 + 3.3 * Math.abs(Math.sin(a)));
  const roofEdge = (a) => oval(a, 103, 65, 29.9 + 3.3 * Math.abs(Math.sin(a)));
  const roofCrest = (a) => oval(a, 116, 78.9, 31 + 3.3 * Math.abs(Math.sin(a)));
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count;
    const b = ((i + 1) * tau) / count;
    const c = (a + b) / 2;
    const outwards = [Math.cos(c), 0, Math.sin(c)];
    ringSegment(out, 'slab', a, b, slabOuter, (d) => oval(d, 136, 100, 0), outwards, concrete);
    ringSegment(out, 'slab', a, b, slabOuter, concourseOuter, [0, 1, 0], concrete);
    ringSegment(
      out,
      'supports',
      a,
      b,
      concourseOuter,
      wallTop,
      outwards,
      tint(coolStone, 0.83 + 0.045 * (i % 5)),
    );
    ringSegment(
      out,
      'roof',
      a,
      b,
      roofRim,
      roofCrest,
      [0, 1, 0],
      tint(red, 0.92 + 0.031 * (i % 5)),
    );
    ringSegment(
      out,
      'roof',
      a,
      b,
      roofCrest,
      roofEdge,
      [0, 1, 0],
      tint(red, 0.92 + 0.031 * (i % 5)),
    );
    ringSegment(
      out,
      'roof',
      a,
      b,
      (d) => {
        const [x, y, z] = roofRim(d);
        return [x, y - 1.02, z];
      },
      roofRim,
      outwards,
      fascia,
    );
    if (tier === 0 || i % 2 === 0) {
      const pier = oval(c, 125, 91.6, 0);
      const head = oval(c, 123, 90.0, roofRim(c)[1] - 0.98);
      if (tier === 0) {
        box(
          out,
          'supports',
          [pier[0] - 0.82, 0.82, pier[2] - 0.82],
          [pier[0] + 0.82, head[1], pier[2] + 0.82],
          concrete,
        );
      } else {
        tube(out, 'supports', [pier[0], 0.82, pier[2]], head, 1.13, concrete, 4);
        const [ux, uy, uz] = roofEdge(c);
        const below = [ux, uy - 1.23, uz];
        tube(out, 'frames', head, below, 0.28, fascia, 4);
        if (tier === 2) {
          const [rx, ry, rz] = roofCrest(c);
          tube(out, 'frames', [rx, ry - 0.54, rz], below, 0.18, fascia, 4);
        }
      }
    }
    const rows = [1, 6, 12][tier];
    for (let row = 0; row < rows; row++) {
      const f = row / rows;
      const g = (row + 1) / rows;
      const y = mix(3.5, 21 + 3 * Math.abs(Math.sin(c)), g);
      const edge = (d, ref, ry) => oval(d, mix(93.5, 119.8, ref), mix(51.4, 86.1, ref), ry);
      const band =
        (row > rows * 0.56 && (i % 12 < 3 || i % 12 > 8)) || (i + Math.floor(row / 3)) % 9 === 0;
      const color = band ? yellow : tint(green, 0.86 + 0.027 * (row % 5));
      const topY = tier === 0 ? 3.5 : y - 0.14;
      ringSegment(
        out,
        'seats',
        a,
        b,
        (d) => edge(d, f, topY),
        (d) => edge(d, g, y),
        [0, 1, 0],
        color,
      );
      if (tier > 0) {
        const prev = mix(3.5, 21 + 3 * Math.abs(Math.sin(c)), f) + 0.05;
        ringSegment(
          out,
          'slab',
          a,
          b,
          (d) => edge(d, f, prev),
          (d) => edge(d, f, topY),
          outwards.map((v) => -v),
          concrete,
        );
      }
    }
  }
}
function stadiumField(out, tier) {
  const count = [10, 18, 30][tier];
  const fieldY = 2.18;
  const marker = (a, r, s) => [s * (42.2 + r * Math.sin(a)), fieldY + 0.01, r * Math.cos(a)];
  box(out, 'surface', [-91, 1.68, -50.9], [91, fieldY, 50.9], grass);
  for (const side of [-1, 1]) {
    const [a, b] = [side * 42.2, -side * 42.2].sort((x, z) => x - z);
    const [lo, hi] = [side * 36.6, side * 47.5].sort((x, z) => x - z);
    face(
      out,
      'surface',
      [
        [a, fieldY + 0.01, lo],
        [b, fieldY + 0.01, lo],
        [b, fieldY + 0.01, hi],
        [a, fieldY + 0.01, hi],
      ],
      [0, 1, 0],
      rust,
    );
    for (let i = 0; i < count; i++) {
      const angle = (i * Math.PI) / count;
      const next = ((i + 1) * Math.PI) / count;
      const cur = (t, r) => marker(t, r, side);
      ringSegment(
        out,
        'surface',
        angle,
        next,
        (t) => cur(t, 36.6),
        (t) => cur(t, 47.5),
        [0, 1, 0],
        rust,
      );
      if (tier === 2) {
        for (let lane = 1; lane <= 8; lane++) {
          const radius = 36.6 + 1.22 * lane;
          const rise = (t, r) => {
            const p = cur(t, r);
            p[1] += 0.018;
            return p;
          };
          ringSegment(
            out,
            'surface',
            angle,
            next,
            (t) => rise(t, radius),
            (t) => rise(t, radius + 0.09),
            [0, 1, 0],
            white,
          );
        }
      }
      if (i === 0 && tier === 2) {
        for (let lane = 1; lane <= 8; lane++) {
          const z = side * (36.6 + 1.22 * lane);
          face(
            out,
            'surface',
            [
              [a, fieldY + 0.028, z],
              [b, fieldY + 0.028, z],
              [b, fieldY + 0.028, z + side * 0.09],
              [a, fieldY + 0.028, z + side * 0.09],
            ],
            [0, 1, 0],
            white,
          );
        }
      }
    }
  }
  const pitch = (x, z, a, b, color) =>
    face(
      out,
      'surface',
      [
        [x, fieldY + 0.042, z],
        [a, fieldY + 0.042, z],
        [a, fieldY + 0.042, b],
        [x, fieldY + 0.042, b],
      ],
      [0, 1, 0],
      color,
    );
  if (tier > 0) {
    for (const z of [-34, 33.85]) pitch(-52.5, z, 52.5, z + 0.15, white);
    for (const x of [-52.5, 0, 52.35]) pitch(x, -34, x + 0.15, 34, white);
    for (const s of [-1, 1]) {
      for (const z of [-20.15, 20]) pitch(s * 36, z, s * 52.5, z + 0.15, white);
      pitch(s * 36, -20.15, s * 36.15, 20.15, white);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24;
      const b = ((i + 1) * tau) / 24;
      ringSegment(
        out,
        'surface',
        a,
        b,
        (d) => oval(d, 9.15, 9.15, fieldY + 0.045),
        (d) => oval(d, 9.31, 9.31, fieldY + 0.045),
        [0, 1, 0],
        white,
      );
    }
  }
}
function lights(out, x, z, tier) {
  box(out, 'slab', [x - 3.2, 0, z - 3.2], [x + 3.2, 1.01, z + 3.2], coolStone);
  const positions = [
    [-2, -1.75],
    [2, -1.75],
    [2, 1.75],
    [-2, 1.75],
  ];
  const leg = ([dx, dz], y) => [x + dx * (1 - y / 78), y, z + dz * (1 - y / 78)];
  if (tier === 0) {
    box(out, 'frames', [x - 0.8, 1, z - 0.78], [x + 0.8, 49.3, z + 0.78], concrete);
  } else {
    for (let i = 0; i < positions.length; i++) {
      const p = positions[i];
      const q = positions[(i + 1) % positions.length];
      tube(out, 'frames', leg(p, 1), leg(p, 51.2), 0.31, concrete, 4);
      const segments = tier === 1 ? 4 : 8;
      for (let j = 0; j < segments; j++) {
        tube(
          out,
          'frames',
          leg(p, 3 + (j * 47) / segments),
          leg(q, 3 + ((j + 1) * 47) / segments),
          0.13,
          concrete,
          4,
        );
      }
    }
  }
  box(out, 'frames', [x - 4.4, 50, z - 0.95], [x + 4.4, 54.3, z + 0.95], dark);
  if (tier === 2) {
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 3; j++) {
        const px = x + 0.91 * (i - 4);
        const py = 50.28 + 1.31 * j;
        const pz = z - Math.sign(z) * 1.03;
        box(out, 'frames', [px - 0.37, py, pz - 0.15], [px + 0.37, py + 0.91, pz + 0.15], white);
      }
  }
}
function build(out, tier) {
  stadiumField(out, tier);
  stadium(out, tier);
  for (const x of [-110, 110]) for (const z of [-93, 93]) lights(out, x, z, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2));
