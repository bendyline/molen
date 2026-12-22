/** Surveyed fan roof, rear cable mast and open spectator approaches. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam, loft, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.80, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.61, metallic: 0.20 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.53, metallic: 0.18 },
  stay: { slot: 'trim', graph: 'metal_painted', roughness: 0.51, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#577582', name: 'slate-blue spectator glazing', roughness: 0.27, metallic: 0.18 },
  canopy: { slot: 'roof', localRef: 'palette:#527e9c', name: 'blue glazed perimeter canopy', roughness: 0.36,
    metallic: 0.12, doubleSided: true, alphaMode: 'BLEND', baseColorFactor: [1, 1, 1, 0.70] },
};

const white = [0.72, 0.72, 0.68];
const concrete = [0.53, 0.53, 0.50];
const silver = [0.60, 0.62, 0.62];
const cablestay = [0.72, 0.73, 0.70];
const glazing = [0.28, 0.38, 0.42];
const blue = [0.29, 0.46, 0.55];
const deckY = 10.12;
const roofHub = [0, 4.9];

// Ordered in the original survey ring. The front is the long arc from index 22 to 0.
const perimeter = [
  [131.25, 0], [118.28, -4.39], [104.51, -8.44], [82.64, -13.71], [64.59, -16.69],
  [48.30, -18.54], [32.11, -19.56], [17.49, -19.79], [12.94, -19.78], [10.34, -23.51],
  [5.16, -26.80], [-0.89, -27.87], [-6.88, -26.54], [-11.92, -23.02], [-13.99, -19.78],
  [-17.94, -19.77], [-35.36, -19.05], [-51.02, -18.17], [-66.30, -16.48], [-86.10, -12.63],
  [-100.57, -8.96], [-118.52, -4.20], [-131.25, 0], [-127.66, 23.93], [-120.32, 43.53],
  [-112.02, 59.65], [-101.04, 75.28], [-86.78, 88.89], [-70.54, 101.07], [-57.09, 108.16],
  [-43.24, 113.67], [-28.30, 119.08], [-11.69, 121.82], [12.86, 122.22], [34.47, 118.37],
  [51.48, 112.19], [70.08, 102.82], [90.51, 86.25], [105.23, 69.51], [115.91, 51.99],
  [123.83, 34.55], [128.30, 16.03],
];
const skylineOutline = [0, 2, 5, 8, 11, 14, 17, 20, 22, 24, 26, 28, 31, 33, 35, 37, 39, 41];
const footbridges = [
  [[-122.35, 43.12], [-149.04, 55.10]],
  [[-21.07, 121.78], [-25.38, 148.05]],
  [[19.26, 122.45], [23.89, 148.56]],
  [[49.89, 114.48], [59.17, 138.41]],
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function band(out, slot, outline, below, above, color) {
  loft(out, slot, [outline.map(p => position(p, below)), outline.map(p => position(p, above))], color, { cap: false });
}

function position([x, z], y) {
  return [x, typeof y === 'number' ? y : y(z), z];
}

function lerp(a, b, t) {
  return a.map((value, i) => value + (b[i] - value) * t);
}

function shellPoint([x, z]) {
  return [0.965 * x, 47 + 0.965 * (z - 47)];
}

function eaveHeight(z) {
  return 18.4 + 0.039 * Math.max(0, z);
}

function roofHeight(z, t) {
  return eaveHeight(z) * (1 - t) + 15.1 * t - 0.95 * Math.sin(t * Math.PI);
}

function shell(out, stations, detail) {
  const ring = stations.map(shellPoint);
  band(out, 'base', ring, 0, 4.9, concrete);
  band(out, 'glass', ring, 4.9, 7.4, glazing);
  band(out, 'wall', ring, 7.4, deckY, white);
  band(out, 'wall', ring, z => eaveHeight(z) - 0.79, eaveHeight, white);
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    const glassAtrium = (p[1] + q[1]) / 2 > 61 && (p[0] + q[0]) / 2 > -46;
    face(out, glassAtrium ? 'glass' : 'wall', [position(p, deckY), position(q, deckY),
      position(q, eaveHeight(q[1]) - 0.79), position(p, eaveHeight(p[1]) - 0.79)],
      glassAtrium ? glazing : white);
    if (detail === 'skyline' || !glassAtrium) continue;
    const panels = detail === 'master' ? 4 : 2;
    for (let bay = 0; bay < panels; bay++) {
      const a = lerp(p, q, bay / panels);
      const b = lerp(p, q, (bay + (bay === 0 ? 0.25 : 0.08)) / panels);
      const positionOutside = ([x, z], y) => [x * 1.0007, y, 47 + (z - 47) * 1.0007];
      const width = bay === 0;
      face(out, width ? 'wall' : 'trim', [positionOutside(a, width ? 4.75 : deckY),
        positionOutside(b, width ? 4.75 : deckY), positionOutside(b, eaveHeight(b[1]) - 0.53),
        positionOutside(a, eaveHeight(a[1]) - 0.53)], width ? white : silver);
    }
  }
}

function roof(out, stations, detail) {
  const ringCount = { master: 8, district: 5, skyline: 3 }[detail];
  const rings = Array.from({ length: ringCount }, (_, i) => {
    const t = 0.97 * i / (ringCount - 1);
    return stations.map(([x,z]) => position(lerp([x,z], roofHub, t), roofHeight(z, t)));
  });
  loft(out, 'roof', rings, silver, { cap: false });
  const hub = position(roofHub, 15.1);
  const inner = rings.at(-1);
  for (const [i, p] of inner.entries()) {
    const points = [p, inner[(i + 1) % inner.length], hub];
    out.addTriangle('roof', '', points, normalFor(...points), [[0, 0], [0.5, 1], [1, 0]], silver);
  }
  const outside = stations.map(([x,z]) => {
    const direction = [x, z - 42];
    const length = Math.hypot(...direction);
    const width = 4.9 + 1.3 * Math.max(0, z) / 122;
    return [x + direction[0] * width / length, z + direction[1] * width / length];
  });
  const innerLip = stations.map(([x,z]) => position([x,z], eaveHeight(z) - 0.04));
  const outerLip = outside.map((p,i) => position(p, eaveHeight(stations[i][1]) - 1.62));
  loft(out, 'canopy', [outerLip, innerLip], blue, { cap: false });
  loft(out, 'trim', [outerLip.map(([x,y,z]) => [x,y-0.36,z]), outerLip], silver, { cap: false });
  if (detail === 'skyline') return;
  for (let i = 0; i < stations.length; i++) {
    const j = (i + 1) % stations.length;
    const [x, z] = shellPoint(lerp(stations[i], stations[j], 0.5));
    const a = outerLip[i];
    const b = outerLip[j];
    const inset = [x, (a[1] + b[1]) / 2 - 2.7, z];
    beam(out, 'trim', a, inset, 0.19, 0.24, silver);
    if (detail === 'master' || z > 25)
      beam(out, 'trim', inset, b, 0.19, 0.24, silver);
  }
}

function cablePylon(out, detail) {
  const head = [0, 68.65, -12.4];
  box(out, 'wall', [-10.3, 0, -25.5], [10.3, 14.1, -13.1], white);
  for (const sign of [-1, 1]) {
    beam(out, 'wall', [sign * 7.9, 13.0, -18.5], head, 2.57, 3.0, white);
    const anchor = [sign < 0 ? -14 : 13, 3.25, sign < 0 ? -43 : -42];
    box(out, 'base', [anchor[0] - 2.3, 0, anchor[2] - 1.8],
      [anchor[0] + 2.3, anchor[1], anchor[2] + 1.8], concrete);
    beam(out, 'stay', head, anchor, 0.22, 0.24, cablestay);
  }
  box(out, 'trim', [-1.18, 68.4, -13.6], [1.18, 70, -11.2], silver);
  const count = { master: 19, district: 13, skyline: 9 }[detail];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const theta = 0.05 + t * (Math.PI - 0.10);
    const x = 67.2 * Math.cos(theta);
    const z = 3.9 + 59.8 * Math.sin(theta);
    const radius = Math.hypot(x, z - roofHub[1]);
    const y = 15.3 + Math.max(0, z - roofHub[1]) * 0.046 + radius * 0.011;
    const p = [(1 - 2 * t) * 1.22, 68.76 - Math.abs(0.5 - t) * 3.32, head[2] + 0.54];
    beam(out, 'stay', p, [x, y+0.45, z], detail === 'skyline' ? 0.22 : 0.145, 0.17, cablestay);
    if (detail !== 'skyline') {
      box(out, 'trim', [x-0.46,y-0.85,z-0.37], [x+0.46,y+0.45,z+0.37], silver);
    }
  }
}

function deck(out, path, width, detail) {
  const sides = path.map(([x,y,z], i) => {
    const [a,,b] = path[Math.max(i-1, 0)];
    const [c,,d] = path[Math.min(i+1, path.length-1)];
    const length = Math.hypot(c-a, d-b);
    const dx = -(d-b) * width / (2 * length);
    const dz = (c-a) * width / (2 * length);
    return [[x+dx,y,z+dz],[x-dx,y,z-dz]];
  });
  const under = ([x,y,z]) => [x,y-0.64,z];
  const rail = ([x,y,z]) => [x,y+0.98,z];
  for (let i = 1; i < sides.length; i++) {
    const [a,b] = sides[i-1];
    const [c,d] = sides[i];
    face(out, 'base', [a,c,d,b], concrete);
    face(out, 'base', [under(b),under(d),under(c),under(a)], concrete);
    face(out, 'wall', [under(a),under(c),c,a], white);
    face(out, 'wall', [under(d),under(b),b,d], white);
    if (i === 1) face(out, 'wall', [under(b),under(a),a,b], white);
    if (i === sides.length - 1) face(out, 'wall', [under(c),under(d),d,c], white);
    if (detail === 'skyline') continue;
    beam(out, 'trim', rail(a), rail(c), 0.094, 0.10, silver);
    beam(out, 'trim', rail(b), rail(d), 0.094, 0.10, silver);
    if (detail !== 'master') continue;
    const posts = Math.ceil(Math.hypot(c[0]-a[0], c[2]-a[2]) / 3.2);
    for (let j = 0; j < posts; j++) {
      const left = lerp(a,c,j/posts);
      const right = lerp(b,d,j/posts);
      beam(out, 'trim', left, rail(left), 0.08, 0.08, silver);
      beam(out, 'trim', right, rail(right), 0.08, 0.08, silver);
    }
  }
}

function spectatorApproach(out, detail) {
  const gallery = perimeter.slice(24, 37).map(([x,z]) => [x*1.219, deckY, z*1.219]);
  deck(out, gallery, 5.7, detail);
  for (const [inside, outside] of footbridges) {
    deck(out, [position(shellPoint(inside), deckY), position(outside, deckY)], 5.0, detail);
  }
  const entrances = [
    [[-25.38, 148.05], [-28.0, 165.9], 5.43],
    [[23.89, 148.56], [26.0, 165.9], 4.52],
    [[59.17, 138.41], [68.3, 153.9], 3.92],
  ];
  for (const [top, bottom, y] of entrances) {
    // The continuous stair plinth and handrails read at distance, with treads near the gate.
    deck(out, [position(bottom, y),position(top, deckY)], 4.44, detail);
    if (detail !== 'master') continue;
    const n = 19;
    for (let i = 0; i < n; i++) {
      const a = lerp(bottom, top, i / n);
      const b = lerp(bottom, top, (i+1) / n);
      const level = y + (deckY-y) * (i+1) / n;
      deck(out, [position(a, level), position(b, level)], 4.29, 'skyline');
    }
  }
  for (const [i,[x,y,z]] of gallery.entries()) {
    if (detail === 'skyline' && i % 2) continue;
    box(out, 'wall', [x-0.78,0,z-0.78], [x+0.78,y-0.61,z+0.78], white);
  }
}

function ice(out, detail) {
  const ring = detail === 'skyline' ? skylineOutline.map(i => perimeter[i]) : perimeter;
  shell(out, ring, detail);
  roof(out, ring, detail);
  cablePylon(out, detail);
  spectatorApproach(out, detail);
}
export const buildModel = outward(out => ice(out, 'master'), { open: ['canopy'] });
export const buildDistrict = outward(out => ice(out, 'district'), { open: ['canopy'] });
export const buildSkyline = outward(out => ice(out, 'skyline'), { open: ['canopy'] });
