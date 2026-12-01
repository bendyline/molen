/** SMESCO's curved glazed front, triangulated shell and lower public entry. */
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.73, metallic: 0.16 },
  lattice: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.2 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.21, metallic: 0.21 },
};

const cladding = ['dedfda', 'd6d9d6', 'd3d5d0', 'e0e2dc'].map(rgb);
const blue = ['3f7191', '436782', '41799b', '4d82a1', '356782', '4b7893'].map(rgb);
const ribbon = rgb('637980');
const white = rgb('d8dcd6');
const seam = rgb('a4adab');
const silver = rgb('a5adb0');
const gray = rgb('9a9d95');
const base = rgb('b6b5aa');
const pavement = rgb('a8a398');
const spring = 8.4;
const width = 28.5;
const depthAxis = -2;
const detail = {
  skyline: { hoops: 12, ribs: 5, glazing: 1, ring: 16, columns: 5 },
  district: { hoops: 20, ribs: 8, glazing: 3, ring: 24, columns: 7 },
  street: { hoops: 32, ribs: 12, glazing: 6, ring: 40, columns: 9 },
  closeup: { hoops: 40, ribs: 15, glazing: 8, ring: 56, columns: 9 },
};

const tint = (list, i) => list[i % list.length];
const same = (a, b) => a.every((value, i) => value === b[i]);
const risePoint = ([x, y, z], rise) => [x, y + rise, z];
const outPoint = ([x, y, z], offset) => [x, y, z + offset];
function quad(out, slot, a, b, c, d, color) {
  if (!same(b, c)) tri(out, slot, a, b, c, color);
  if (!same(a, d)) tri(out, slot, a, c, d, color);
}

function halfSection(u) {
  if (u === 0) return [-width, 0];
  if (u === 1) return [width, 0];
  return [-width * Math.cos(u * Math.PI), Math.sin(u * Math.PI)];
}

function domePoint(u, q) {
  const [x, span] = halfSection(u);
  const y = spring + 22.6 * span * Math.cos((q * Math.PI) / 2);
  const z = depthAxis + span * (21 - q * 46);
  return [x, y, z];
}

function dome(out, options, tier) {
  const { hoops, ribs } = options;
  const fine = tier === 'street' || tier === 'closeup';
  for (let i = 0; i < hoops; i++) {
    for (let j = 0; j < ribs; j++) {
      const a = domePoint(i / hoops, j / ribs);
      const b = domePoint((i + 1) / hoops, j / ribs);
      const c = domePoint((i + 1) / hoops, (j + 1) / ribs);
      const d = domePoint(i / hoops, (j + 1) / ribs);
      const color = tint(cladding, (i * 3 + j) % cladding.length);
      const reverse = (i + j) % 2 === 0 && i > 0 && i < hoops - 1;
      if (reverse) quad(out, 'roof', b, c, d, a, color);
      else quad(out, 'roof', a, b, c, d, color);
      if (fine) {
        const [lo, hi] = reverse ? [b, d] : [a, c];
        beam(out, 'lattice', risePoint(lo, 0.031), risePoint(hi, 0.031), 0.075, 0.047, seam);
      }
    }
  }
}

function frontCurtainWall(out, options, tier) {
  const { hoops, glazing } = options;
  const fine = tier === 'street' || tier === 'closeup';
  const glassPoint = (u, height) => {
    const [x, span] = halfSection(u);
    const y = spring + height * 20.2 * span;
    return [x, y, depthAxis + span * (21.2 - height * 0.82)];
  };
  for (let i = 0; i < hoops; i++) {
    const u = i / hoops;
    const v = (i + 1) / hoops;
    const a = domePoint(u, 0);
    const b = domePoint(v, 0);
    const c = glassPoint(v, 1);
    const d = glassPoint(u, 1);
    if (i !== hoops - 1) tri(out, 'roof', d, c, b, white);
    if (i !== 0) tri(out, 'roof', d, b, a, white);
    for (let row = 0; row < glazing; row++) {
      const low = row / glazing;
      const high = (row + 1) / glazing;
      const left = glassPoint(u, low);
      const right = glassPoint(v, low);
      quad(
        out,
        'glass',
        left,
        right,
        glassPoint(v, high),
        glassPoint(u, high),
        tint(blue, (i % 3) + row * 2),
      );
      if (fine && row > 0) {
        beam(out, 'lattice', outPoint(left, 0.09), outPoint(right, 0.09), 0.1, 0.1, seam);
      }
    }
    if (fine && i > 0) {
      beam(out, 'lattice', outPoint(glassPoint(u, 0), 0.1), outPoint(d, 0.1), 0.115, 0.13, silver);
    }
  }
  if (tier !== 'skyline') {
    const innerRim = Array.from({ length: hoops + 1 }, (_, i) =>
      outPoint(glassPoint(i / hoops, 1), 0.11),
    );
    beamPath(out, 'lattice', innerRim, 0.22, 0.13, white);
  }
}

function podium(out, options, tier) {
  const { ring } = options;
  const center = [0, depthAxis];
  lathe(
    out,
    'ground',
    center,
    [
      [0, 30.9, 27.1],
      [0.52, 30.9, 27.1],
    ],
    ring,
    pavement,
  );
  lathe(
    out,
    'wall',
    center,
    [
      [0.52, 29.6, 25.65],
      [5.35, 29.6, 25.65],
    ],
    ring,
    base,
    { capTop: false },
  );
  lathe(
    out,
    'glass',
    center,
    [
      [5.35, 29.6, 25.65],
      [7.84, 29.28, 25.3],
    ],
    ring,
    ribbon,
    { capTop: false },
  );
  lathe(
    out,
    'roof',
    center,
    [
      [7.84, 29.28, 25.3],
      [spring, 29.88, 25.9],
    ],
    ring,
    silver,
  );
  if (tier === 'street' || tier === 'closeup') {
    for (let i = 0; i < ring; i++) {
      const theta = (i * Math.PI * 2) / ring;
      const a = [29.64 * Math.cos(theta), 5.35, depthAxis + 25.69 * Math.sin(theta)];
      const b = [29.32 * Math.cos(theta), 7.84, depthAxis + 25.34 * Math.sin(theta)];
      beam(out, 'lattice', a, b, 0.105, 0.105, silver);
    }
  }
  abox(out, 'ground', [-13, 0, 19.1], [13, 0.3, 36], pavement);
}

function entry(out, options, tier) {
  const sides = tier === 'skyline' ? 5 : 10;
  const { columns } = options;
  abox(out, 'wall', [-14.7, 0.33, 18.8], [14.7, 5.6, 25.3], base);
  abox(out, 'roof', [-14.8, 5.4, 22.1], [14.8, 5.94, 31.5], white);
  const span = 26.6;
  for (let i = 0; i < columns; i++) {
    const x = -span / 2 + (i * span) / (columns - 1);
    lathe(
      out,
      'wall',
      [x, 30.05],
      [
        [0.3, 0.34, 0.34],
        [5.4, 0.39, 0.39],
      ],
      sides,
      white,
      { capTop: false },
    );
    if (i === columns - 1) continue;
    const end = x + span / (columns - 1);
    quad(
      out,
      'glass',
      [x + 0.14, 0.58, 25.32],
      [end - 0.14, 0.58, 25.32],
      [end - 0.14, 5.1, 25.32],
      [x + 0.14, 5.1, 25.32],
      blue[i % blue.length],
    );
  }
  if (tier !== 'skyline') {
    for (const y of [0.63, 3.55, 5.12]) {
      beam(out, 'lattice', [-13.3, y, 25.38], [13.3, y, 25.38], 0.09, 0.09, silver);
    }
  }
}

function build(out, tier) {
  const options = detail[tier];
  dome(out, options, tier);
  frontCurtainWall(out, options, tier);
  podium(out, options, tier);
  entry(out, options, tier);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
