/** Phase-two Saigon Centre office and residence tower with its retail podium. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.33 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.49 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.86 },
};
const glazing = rgb('617d90');
const blue = rgb('7792a3');
const lobby = rgb('3e5763');
const white = rgb('e0e0d8');
const silver = rgb('a3b4b9');
const warm = rgb('cbc3ad');
const bronze = rgb('a29785');
const slate = rgb('747e83');
const green = rgb('788c6d');

function volume(out, slot, x, z, width, depth, low, high, tint, cut = 0.8) {
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, low, z, width, depth, cut),
      chamferedRectangle(x, high, z, width, depth, cut),
    ],
    tint,
  );
}

function zone(out, detail, section) {
  const { x, z, width, depth, low, high, tint, courses } = section;
  const corner = section.corner ?? 0.26;
  volume(out, 'glass', x, z, width, depth, low, high, tint, corner);
  for (const side of [-1, 1]) {
    const zz = z + (side * depth) / 2;
    const edge = x + (side * width) / 2;
    for (let i = 0; i < detail.lines; i++) {
      const p = (i + 0.75) / detail.lines - 0.5;
      const px = x + p * (width - 4 * corner);
      const pz = z + p * (depth - 4 * corner);
      box(out, 'trim', [px - 0.047, low, zz - 0.062], [px + 0.047, high, zz + 0.062], bronze);
      box(out, 'trim', [edge - 0.06, low, pz - 0.046], [edge + 0.06, high, pz + 0.046], silver);
    }
  }
  for (let k = detail.belts; k < courses; k += detail.belts) {
    const y = low + ((high - low) * k) / courses;
    volume(out, 'trim', x, z, width + 0.14, depth + 0.14, y, y + 0.13, slate, corner);
  }
}
function tower(out, detail) {
  zone(out, detail, {
    x: -0.075,
    z: -0.04,
    width: 42.69,
    depth: 36.7,
    low: 26.4,
    high: 117.6,
    tint: glazing,
    courses: 19,
  });
  zone(out, detail, {
    x: -0.27,
    z: -0.42,
    width: 41.94,
    depth: 35.95,
    low: 117.6,
    high: 188.45,
    tint: blue,
    courses: 17,
  });
  // The deep Le Loi wing steps back twice independently of the main shaft.
  zone(
    out,
    { lines: Math.max(1, Math.floor(detail.lines / 2)), belts: detail.belts },
    {
      x: -10.05,
      z: 25.25,
      width: 18.2,
      depth: 14.02,
      low: 26.5,
      high: 119.7,
      tint: glazing,
      courses: 22,
    },
  );
  zone(
    out,
    { lines: Math.max(1, Math.floor(detail.lines / 2)), belts: detail.belts },
    {
      x: 10.88,
      z: 25.36,
      width: 24.5,
      depth: 14.02,
      low: 26.5,
      high: 164.4,
      tint: blue,
      courses: 32,
    },
  );
  box(out, 'glass', [21.23, 26.5, 1.88], [26.08, 119.7, 18.27], glazing);
  box(out, 'glass', [-22.69, 26.5, 1.34], [-21.34, 117.6, 18.29], glazing);
  volume(out, 'roof', -0.27, -0.42, 41.94, 35.95, 188.4, 188.86, slate, 0.26);
  volume(out, 'glass', -10.15, -1.15, 22.1, 33.1, 188.86, 193.43, glazing, 0.21);
  volume(out, 'roof', -10.15, -1.15, 22.15, 33.16, 193.43, 193.7, silver, 0.21);
  for (const edge of [
    { x: -18.84, z: 32.3, width: 0.54, depth: 0.3, low: 27.2, high: 119.7 },
    { x: -1.32, z: 32.34, width: 0.34, depth: 0.26, low: 27.2, high: 164.4 },
    { x: 22.69, z: 32.34, width: 0.59, depth: 0.26, low: 27.3, high: 164.4 },
    { x: 20.72, z: 14.94, width: 0.26, depth: 1.17, low: 117.6, high: 188.4 },
    { x: -21.23, z: -14.04, width: 0.37, depth: 1.26, low: 117.6, high: 188.4 },
  ]) {
    box(
      out,
      'trim',
      [edge.x - edge.width / 2, edge.low, edge.z - edge.depth / 2],
      [edge.x + edge.width / 2, edge.high, edge.z + edge.depth / 2],
      silver,
    );
  }
}

const podiumRing = [
  [-28, -26.5],
  [31.75, -27.07],
  [30.59, 41.44],
  [-28, 68.05],
];

function retailEdge(out, index, detail) {
  const [x, z] = podiumRing[index];
  const [endX, endZ] = podiumRing[(index + 1) % podiumRing.length];
  const dx = endX - x;
  const dz = endZ - z;
  const length = Math.hypot(dx, dz);
  const east = dz / length;
  const south = -dx / length;
  const at = (t, y, off = 0.05) => [x + dx * t + east * off, y, z + dz * t + south * off];
  function facing(slot, a, b, low, high, tint, off) {
    const points = [at(b, low, off), at(a, low, off), at(a, high, off), at(b, high, off)];
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }

  const main = index === 2;
  const publicEdge = main || index === 1;
  facing('glass', 0, 1, 0.22, 7.65, lobby);
  facing('glass', 0, 1, 7.68, 19.2, blue);
  facing('wall', 0, 1, 19.2, 26.59, white);
  const count = publicEdge ? detail.pattern : Math.max(3, Math.floor(detail.pattern / 2));
  for (let i = 0; i < count; i++) {
    const a = i / count;
    const b = (i + 1) / count;
    const span = detail.pattern > 8 ? 0.055 / (length / count) : 0.18 / (length / count);
    facing('trim', a, a + span / count, 1.05, 26.56, bronze, 0.12);
    if (i % 4 !== 3) facing('glass', a + 0.13 / count, b - 0.13 / count, 20.46, 24.68, blue, 0.12);
    if (!publicEdge || i > Math.floor(count * (main ? 0.59 : 0.5))) continue;
    facing('glass', a + 0.045 / count, b - 0.045 / count, 8.1, 19.15, rgb('9da9ac'), 0.08);
    if (detail.pattern < 8) continue;
    const motifs = detail.pattern >= 15 ? 3 : 2;
    for (let j = 0; j < motifs; j++) {
      const mid = a + ((j + 0.5) * (b - a)) / motifs;
      const width = 0.34 / (count * motifs);
      for (const y of [9.28, 11.22, 13.16, 15.1, 17.04, 18.78]) {
        const points = [
          at(mid, y - 0.66, 0.13),
          at(mid - width, y, 0.13),
          at(mid, y + 0.66, 0.13),
          at(mid + width, y, 0.13),
        ];
        quad(out, 'trim', points, normalFor(...points.slice(0, 3)), white);
      }
    }
  }
  for (const y of [0.67, 7.7, 12.3, 16.7, 19.2, 24.8]) {
    facing('trim', 0, 1, y, y + (y === 7.7 || y === 19.2 ? 0.31 : 0.095), silver, 0.17);
  }
  if (!publicEdge) return;
  const doors = main ? [0.11, 0.31] : [0.5, 0.68];
  const threshold = main ? 0.65 : 0;
  const stepOutline = (a, b, far) =>
    [at(b, 0), at(a, 0), at(a, 0, far), at(b, 0, far)].map(([x, , z]) => [x, z]);
  for (const [d, t, h] of [
    [0.29, 1.23, 0.19],
    [0.12, 0.86, 0.36],
    [0.0, 0.5, 0.54],
  ]) {
    prism(
      out,
      'base',
      stepOutline(doors[0] - d / length, doors[1] + d / length, t),
      0,
      h + threshold,
      slate,
    );
  }
  facing(
    'trim',
    doors[0] - 0.005,
    doors[1] + 0.005,
    threshold + 0.54,
    threshold + 5.7,
    bronze,
    0.19,
  );
  facing('glass', doors[0], doors[1], threshold + 0.57, threshold + 4.03, lobby, 0.22);
  if (detail.pattern >= 8) {
    for (let i = 1; i < 6; i++) {
      const t = doors[0] + ((doors[1] - doors[0]) * i) / 6;
      beam(
        out,
        'trim',
        at(t, threshold + 0.59, 0.25),
        at(t, threshold + 4.035, 0.25),
        0.06,
        0.058,
        bronze,
      );
    }
  }
}

function podium(out, detail) {
  prism(out, 'base', podiumRing, 0, 0.54, warm);
  prism(out, 'glass', podiumRing, 0.52, 26.73, lobby);
  prism(out, 'roof', podiumRing, 26.69, 26.95, slate);
  for (let i = 0; i < podiumRing.length; i++) retailEdge(out, i, detail);
  if (detail.pattern >= 8) {
    box(out, 'roof', [-24.4, 26.95, 35.6], [-10.2, 27.22, 48.85], green);
    box(out, 'roof', [2.95, 26.95, 35.5], [12.75, 27.22, 44.15], green);
  }
}

function build(out, detail) {
  tower(out, detail);
  podium(out, detail);
}
export const buildSkyline = (out) => build(out, { lines: 1, belts: 25, pattern: 3 });
export const buildDistrict = (out) => build(out, { lines: 6, belts: 4, pattern: 11 });
export const buildStreet = (out) => build(out, { lines: 10, belts: 2, pattern: 15 });
export const buildCloseup = (out) => build(out, { lines: 15, belts: 1, pattern: 21 });
