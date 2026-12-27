/** Heliopolis museum's pale drum, glazed dome and diagonal garden stair. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.82 },
  paving: { graph: 'stone_travertine', slot: 'foundation', metallic: 0, roughness: 0.85 },
  rim: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.59 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.86 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'blue geometric glass',
    slot: 'window',
    metallic: 0.18,
    roughness: 0.25,
  },
};
const tau = 2 * Math.PI,
  cream = [0.7, 0.68, 0.62],
  pale = [0.77, 0.76, 0.7],
  sand = [0.53, 0.49, 0.41];
const glass = [0.089, 0.19, 0.26],
  dome = [0.045, 0.15, 0.4],
  frame = [0.49, 0.56, 0.56];
const tint = (color, f) => color.map((x) => x * f);
// The maximum 17.5 m radius is inscribed in OSM way 822643170.
const at = (a, y, r) => [r * Math.sin(a), y, r * Math.cos(a)];
function face(out, name, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((n0, x, i) => n0 + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      name,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, name, p, normalFor(...p.slice(0, 3)), color);
}
function belt(out, key, a, b, y0, r0, y1, r1, color) {
  face(
    out,
    key,
    [at(a, y0, r0), at(b, y0, r0), at(b, y1, r1), at(a, y1, r1)],
    [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)],
    color,
  );
}
function stair(out, steps, rails) {
  // Axis midway between the two mapped step flights (OSM ways 1232615468 and 1232615469), from the
  // courtyard end to the terrace end; each flight 2.4 m wide either side of the channel between them.
  const point = (t, v, y) => [-8.005 + 0.015 * t + v, y, 38.18 - 16.835 * t];
  const width = 3.0;
  for (let i = 0; i < steps; i++) {
    const a = i / steps,
      b = (i + 1) / steps,
      y = 0.05 + (4.81 * (i + 1)) / steps;
    const p = point(a, -width, y),
      q = point(a, width, y),
      r = point(b, width, y),
      s = point(b, -width, y);
    const lo = y - 4.81 / steps;
    face(out, 'paving', [p, s, r, q], [0, 1, 0], tint(pale, 0.9 + 0.04 * (i % 3)));
    const low = i ? lo : -0.6;
    face(out, 'paving', [p, q, point(a, width, low), point(a, -width, low)], [0, 0, 1], sand);
    for (const side of [-1, 1]) {
      const x = side * width;
      face(
        out,
        'paving',
        [point(a, x, -0.6), point(b, x, -0.6), point(b, x, y), point(a, x, y)],
        [side, 0, 0],
        sand,
      );
      if (rails) {
        face(
          out,
          'glazing',
          [
            point(a, x, lo + 0.18),
            point(b, x, y + 0.18),
            point(b, x, y + 0.96),
            point(a, x, lo + 0.96),
          ],
          [side, 0, 0],
          tint(glass, 1.33),
        );
        face(
          out,
          'rim',
          [
            point(a, x, lo + 0.98),
            point(b, x, y + 0.98),
            point(b, x, y + 1.05),
            point(a, x, lo + 1.05),
          ],
          [side, 0, 0],
          frame,
        );
      }
    }
  }
  // The podium terrace (forecourtFacade) is the landing at the top step.
  deckChannel(out, point);
}
function deckChannel(out, point) {
  for (let row = 0; row < 5; row++) {
    const a = row / 5;
    const b = (row + 1) / 5 - 0.018;
    const height = (t) => 0.62 + 4.55 * t;
    face(
      out,
      'glazing',
      [
        point(a, -0.6, height(a)),
        point(b, -0.6, height(b)),
        point(b, 1.38, height(b)),
        point(a, 1.38, height(a)),
      ],
      [0, 1, 0],
      dome,
    );
  }
}

// OSM way 822643170 (tourism=museum) in the model frame (+X south, +Z west), walls outward to the
// left of each edge. Generic rule for everything round the drum: the mapped outline is one podium
// with a flat terrace at the stair landing height; the lower foyer glazing runs along the mapped
// west frontage that holds entrance node 13597799024, from the outline's notch corner to the stair;
// every other long wall carries one strip of generic glazing.
const podium = [
  [20.8, -20.75],
  [21.34, 16.25],
  [8.42, 16.07],
  [8.46, 21.12],
  [-0.96, 21.43],
  [-6.12, 21.37],
  [-9.86, 21.32],
  [-22.31, 21.17],
  [-22.1, 3.35],
  [-20.21, 3.37],
  [-20.09, -6.77],
  [-16.15, -6.73],
  [-15.97, -22.2],
];
const terrace = 4.86;
// The ground falls by up to 6.4 m along the north and east walls; they reach below it.
const FOOT = -6.8;
const foyerEdges = new Set([3, 4]);
function wallBand(out, key, a, b, s0, s1, y0, y1, color, offset = 0.03) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const n = [t[1], -t[0]];
  const p = (s, y) => [a[0] + t[0] * s + n[0] * offset, y, a[1] + t[1] * s + n[1] * offset];
  face(out, key, [p(s0, y0), p(s1, y0), p(s1, y1), p(s0, y1)], [n[0], 0, n[1]], color);
}
function forecourtFacade(out, detail) {
  for (const [i, a] of podium.entries()) {
    const b = podium[(i + 1) % podium.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    wallBand(out, 'stone', a, b, 0, length, FOOT, terrace, cream, 0);
    if (foyerEdges.has(i)) {
      // Stop the foyer glass at the south side of the stair (axis x -7.99, half-width 3 m).
      const end = i === 4 ? ((a[0] + 4.49) / (a[0] - b[0])) * length : length;
      wallBand(out, 'glazing', a, b, 0, end, 0.5, 4.0, glass);
      if (detail)
        for (let s = 3.5; s < end - 0.5; s += 3.5)
          wallBand(out, 'rim', a, b, s - 0.045, s + 0.045, 0.5, 4.0, frame, 0.06);
    } else if (length > 6) {
      wallBand(out, 'glazing', a, b, 1, length - 1, 1.5, 3, glass);
    }
  }
  if (
    !withFootprintCaps(out).addCap(
      'paving',
      'palette:#ffffff',
      podium,
      [],
      () => terrace,
      [0, 1, 0],
      (p) => p,
      pale,
    )
  )
    throw Error('Children’s museum terrace triangulation failed');
}
function build(out, sides, rows, mode) {
  const details = mode !== 'skyline';
  forecourtFacade(out, details);
  const domePoint = (a, p, lift = 0) => at(a, 11 + 8 * Math.cos(p) + lift, 14 * Math.sin(p));
  const domeTop = [0, 19, 0];
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides;
    const shade = tint(cream, 0.96 + 0.02 * (i % 5));
    belt(out, 'stone', a, b, terrace, 16.5, 10.5, 16.5, shade);
    belt(out, 'stone', a, b, 10.5, 16.5, 10.75, 17.5, pale);
    belt(out, 'stone', a, b, 10.75, 17.5, 11, 17.5, pale);
    belt(out, 'roof', a, b, 11, 17.5, 11, 14, pale);
    const cap = Math.PI / (2 * rows);
    face(out, 'glazing', [domeTop, domePoint(a, cap), domePoint(b, cap)], [0, 1, 0], dome);
    for (let j = 1; j < rows; j++) {
      const q0 = j * cap,
        q1 = (j + 1) * cap;
      const rowTint = tint(dome, 0.88 + 0.041 * ((i * 5 + j * 7) % 7));
      face(
        out,
        'glazing',
        [domePoint(a, q0), domePoint(a, q1), domePoint(b, q1), domePoint(b, q0)],
        [0, 1, 0],
        rowTint,
      );
      if (details) {
        const p = (t, r) => domePoint(t, r, 0.045);
        face(
          out,
          'rim',
          [p(a, q0), p(a, q1), p(a + 0.004, q1), p(a + 0.004, q0)],
          [0, 1, 0],
          frame,
        );
        if (j % 2 === 1)
          face(
            out,
            'rim',
            [p(a, q0), p(b, q0), p(b, q0 + 0.007), p(a, q0 + 0.007)],
            [0, 1, 0],
            frame,
          );
      }
    }
  }
  stair(out, details ? 17 : 5, details);
}
export const buildSkyline = outward((out) => build(out, 20, 6, 'skyline'), {
  ground: ['paving'],
  grade: -6.8,
});
export const buildDistrict = outward((out) => build(out, 32, 8, 'district'), {
  ground: ['paving'],
  grade: -6.8,
});
export const buildMaster = outward((out) => build(out, 56, 14, 'master'), {
  ground: ['paving'],
  grade: -6.8,
});
