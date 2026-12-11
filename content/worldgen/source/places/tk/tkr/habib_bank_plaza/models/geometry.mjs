/** Medium-fi exterior of Habib Bank Plaza, aligned to its two offset curves. */
import frame from '../map-frame.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.57 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque office window glazing',
    roughness: 0.43,
  },
};

const cream = rgb('cfc3ac');
const raisedConcrete = rgb('d4c8b2');
const reveal = rgb('998c78');
const baseConcrete = rgb('b6a791');
const trim = rgb('6e6c62');
const roof = rgb('928a7d');
const groundGlass = rgb('515b57');
const glazing = ['606866', '646866', '626b6a', '5f6768'].map(rgb);
const baseTop = 8.45;
const crown = 94.35;
const highestSpine = 95.5;

const { outlineMeters: outline, lobeSplitIndex: split } = frame.geometry;
const lobes = [outline.slice(0, split), outline.slice(split)];

function uniformArc(points, divisions) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i], [a, b] = points[i - 1];
    lengths.push(lengths[i - 1] + Math.hypot(x - a, z - b));
  }
  return Array.from({ length: divisions + 1 }, (_, i) => {
    if (i === 0) return points[0];
    if (i === divisions) return points.at(-1);
    const distance = lengths.at(-1) * i / divisions;
    const right = lengths.findIndex(length => length >= distance);
    const fraction = (distance - lengths[right - 1]) / (lengths[right] - lengths[right - 1]);
    return points[right - 1].map((value, axis) => value + fraction * (points[right][axis] - value));
  });
}

function quad(out, slot, corners, color) {
  for (const triangle of [[0, 1, 2], [0, 2, 3]]) {
    const points = triangle.map(index => corners[index]);
    out.addTriangle(slot, 'palette:#ffffff', points, normalFor(...points),
      [[0, 0], [1, 0], [1, 1]], color);
  }
}

function wallSegment(a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const length = Math.hypot(dx, dz);
  return (along, height, inset = 0) => [
    a[0] + dx * along + dz * inset / length,
    height,
    a[1] + dz * along - dx * inset / length,
  ];
}

function bay(out, p, bottom, top, tint, inset, ground = false) {
  const y0 = bottom + (ground ? 0.52 : 0.62);
  const y1 = top - (ground ? 0.62 : 0.51);
  const a = p(0, bottom), b = p(1, bottom), c = p(1, top), d = p(0, top);
  const g0 = p(ground ? 0.25 : 0.4, y0, inset), g1 = p(ground ? 0.75 : 0.6, y0, inset);
  const g2 = p(ground ? 0.75 : 0.67, y1, inset), g3 = p(ground ? 0.25 : 0.33, y1, inset);
  if (inset < 0) {
    quad(out, 'stone', [a, b, c, d], cream);
  } else {
    quad(out, 'stone', [a, b, g1, g0], reveal);
    quad(out, 'stone', [b, c, g2, g1], cream);
    quad(out, 'stone', [c, d, g3, g2], raisedConcrete);
    quad(out, 'stone', [d, a, g0, g3], cream);
  }
  quad(out, 'glass', [g0, g1, g2, g3], tint);
}

function spine(out, left, right, top) {
  const p = wallSegment(left, right);
  const glassLine = (a, b, bottom, upper, inset = 0) =>
    [p(a, bottom, inset), p(b, bottom, inset), p(b, upper, inset), p(a, upper, inset)];
  quad(out, 'stone', glassLine(0, 1, 0.05, baseTop), baseConcrete);
  quad(out, 'stone', glassLine(0, 0.27, baseTop, crown), raisedConcrete);
  quad(out, 'stone', glassLine(0.55, 1, baseTop, crown), cream);
  quad(out, 'glass', glassLine(0.27, 0.55, baseTop, crown, 0.26), groundGlass);
  for (let i = 0; i < 21; i++) {
    const y = baseTop + i * 4.04;
    quad(out, 'metal', glassLine(0.27, 0.55, y, y + 0.2, 0.23), trim);
  }
  if (top > crown) {
    const [ax, az] = left, [bx, bz] = right;
    prism(out, 'stone', [left, right, [bx - 1.8, bz - 2.5], [ax - 0.7, az - 2.2]], crown, top, cream);
  }
}

function buildHabib(out, detail) {
  const counts = [7, 11, 14, 17];
  const rows = [6, 11, 22, 22][detail];
  const arcs = lobes.map(lobe => uniformArc(lobe, counts[detail]));
  const shell = arcs.flat();
  prism(out, 'stone', outline, -1.25, 0.18, baseConcrete);
  for (const arc of arcs) {
    for (let i = 0; i < arc.length - 1; i++) {
      const wall = wallSegment(arc[i], arc[i + 1]);
      bay(out, wall, 0.18, baseTop, groundGlass, detail ? 0.8 : -0.03, true);
      for (let row = 0; row < rows; row++) {
        const y = baseTop + (crown - 1.3 - baseTop) * row / rows;
        const next = baseTop + (crown - 1.3 - baseTop) * (row + 1) / rows;
        bay(out, wall, y, next, glazing[(i + Math.floor(row / 3)) % glazing.length],
          detail === 0 ? -0.035 : 1.02);
      }
    }
  }
  spine(out, arcs[0].at(-1), arcs[1][0], crown);
  spine(out, arcs[1].at(-1), arcs[0][0], highestSpine);
  prism(out, 'stone', shell, crown - 1.3, crown - 0.29, raisedConcrete);
  prism(out, 'roof', shell, crown - 0.29, crown, roof);
}

export const buildSkyline = out => buildHabib(out, 0);
export const buildDistrict = out => buildHabib(out, 1);
export const buildStreet = out => buildHabib(out, 2);
export const buildCloseup = out => buildHabib(out, 3);
