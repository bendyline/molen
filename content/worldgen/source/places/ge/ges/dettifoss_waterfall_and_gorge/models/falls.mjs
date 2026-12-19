import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../water-shape.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.94 },
  joint: { slot: 'trim', graph: 'stone_basalt', roughness: 0.92 },
  river: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.28 },
  curtain: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.44 },
  foam: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.52 },
};

const { crest, westLower, eastLower, westUpper, eastUpper, upper, lower } = controls;
export const upstream = [...crest, ...eastUpper, ...westUpper.toReversed()];
export const downstream = [...crest.toReversed(), ...westLower, ...eastLower.toReversed()];
const rock = ['6d665a', '716b60', '787064', '776d60', '6a645b', '7b7162'].map(rgb);
const glacial = rgb('879e9d');
const glacialDeep = rgb('5b7476');
const snow = rgb('fcfffe');
const spray = rgb('e4f1ef');
const darkFall = rgb('98b6bc');
const whiteWake = rgb('edfdfd');
const riverBase = rgb('738e91');
const nativeWater = rgb('214f62');
const ref = 'palette:#ffffff';
const mix = (a, b, t) => a + (b - a) * t;
const color = (a, b, t) => a.map((c, i) => mix(c, b[i], t));
const clamp = (x) => Math.min(1, Math.max(0, x));
const noise = (p, q) =>
  0.47 * Math.sin(p * 0.79 + q * 0.73) +
  0.34 * Math.sin(p * 0.28 - q * 1.67) +
  0.19 * Math.cos(p * 1.47 + q * 0.31);
const dist = ([x, z], [u, v]) => Math.hypot(u - x, v - z);
const tintPanel = (out, a, b, c) => {
  const n = a.n.map((v, i) => (v + b.n[i] + c.n[i]) / 3);
  const length = Math.hypot(...n);
  const tint = a.tint.map((v, i) => (v + b.tint[i] + c.tint[i]) / 3);
  out.addTriangle(
    'curtain',
    ref,
    [a.p, b.p, c.p],
    n.map((v) => v / length),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
};

function sample(path, step) {
  let arc = 0;
  return path.slice(0, -1).flatMap((p, i) => {
    const q = path[i + 1];
    const length = dist(p, q),
      count = Math.ceil(length / step),
      first = arc;
    arc += length;
    const samples = Array.from({ length: count }, (_, j) => {
      const t = j / count;
      return { p: [mix(p[0], q[0], t), mix(p[1], q[1], t)], arc: first + t * length };
    });
    if (i === path.length - 2) samples.push({ p: q, arc });
    return samples;
  });
}

function cascade(out, lod) {
  const stations = sample(crest, [6.2, 3.2, 1.78, 1.11][lod]);
  const end = stations.at(-1).arc;
  const profile = [
    [
      [0, 0],
      [0.15, 1.2],
      [0.68, 4],
      [1, 6],
    ],
    [
      [0, 0],
      [0.046, 0.91],
      [0.13, 1.73],
      [0.4, 2.25],
      [0.74, 4.2],
      [1, 6.4],
    ],
    [
      [0, 0],
      [0.025, 0.83],
      [0.08, 1.42],
      [0.21, 1.87],
      [0.35, 2.25],
      [0.49, 2.71],
      [0.66, 3.28],
      [0.81, 4.41],
      [0.92, 5.55],
      [1, 6.68],
    ],
    [
      [0, 0],
      [0.012, 0.55],
      [0.039, 1.05],
      [0.087, 1.54],
      [0.15, 1.8],
      [0.24, 2.1],
      [0.32, 2.31],
      [0.41, 2.51],
      [0.51, 2.79],
      [0.6, 3.04],
      [0.69, 3.63],
      [0.77, 4.13],
      [0.85, 5.03],
      [0.93, 6.03],
      [1, 7.02],
    ],
  ][lod];
  function strand(station, [t, thrust]) {
    const {
      p: [x, z],
      arc,
    } = station;
    const side = clamp(Math.min(arc, end - arc) / 9.1);
    const rough = noise(arc * 0.68, 5 * t);
    const push = side * (thrust + 0.51 * Math.sin(Math.PI * t) * rough);
    const y = mix(upper, lower - 0.055, t) + 0.25 * Math.sin(t * Math.PI) * noise(arc, 3 * t);
    const broken = noise(arc * 0.71 + t * t * 1.9, t * 3.2);
    const froth = clamp(0.79 + 0.23 * broken + 0.18 * t + 0.05 * Math.sin(0.83 * arc - 6 * t));
    return {
      p: [x - 0.814 * push, y, z - 0.581 * push],
      n: [-0.815 + 0.045 * rough, 0.116 + 0.51 * Math.exp(-8 * t) + 0.2 * t * t, -0.58],
      tint: color(
        darkFall,
        color(snow, spray, clamp(2.8 * (t - 0.74))),
        froth * (0.43 + 0.57 * side),
      ),
    };
  }
  for (let i = 0; i < stations.length - 1; i++) {
    for (let j = 0; j < profile.length - 1; j++) {
      const a = strand(stations[i], profile[j]);
      const b = strand(stations[i + 1], profile[j]);
      const c = strand(stations[i + 1], profile[j + 1]);
      const d = strand(stations[i], profile[j + 1]);
      tintPanel(out, a, b, c);
      tintPanel(out, a, c, d);
    }
  }
}

function basaltWall(out, path, top, lod, reverse = false) {
  const stations = sample(path, [13, 8, 4.25, 2.7][lod]);
  const rows = [3, 5, 8, 13][lod];
  for (let i = 0; i < stations.length - 1; i++) {
    const a = stations[i];
    function bed(index, r) {
      const {
        p: [x, z],
        arc,
      } = stations[index];
      const p = stations[Math.max(0, index - 1)].p,
        q = stations[Math.min(stations.length - 1, index + 1)].p;
      const dx = q[0] - p[0],
        dz = q[1] - p[1],
        length = Math.hypot(dx, dz);
      const inward = [dz / length, -dx / length];
      const t = r / rows,
        feather = Math.sin(Math.PI * t);
      const joint =
        0.46 * noise(arc * 0.64, r) + 0.53 * Math.cos(arc * 1.21) + 0.23 * Math.cos(r * 1.9);
      const depth = (reverse ? -1 : 1) * feather * (0.48 + 0.76 * joint);
      return [
        x + inward[0] * depth,
        mix(top(arc), lower - 0.55, t) + feather * 0.83 * noise(arc * 0.36, r),
        z + inward[1] * depth,
      ];
    }
    for (let j = 0; j < rows; j++) {
      const p = bed(i, j),
        q = bed(i + 1, j),
        r = bed(i + 1, j + 1),
        s = bed(i, j + 1);
      const grain = rock[Math.abs(Math.floor((a.arc + j * 1.4) * 0.37)) % rock.length];
      const material = j % 5 === 1 && Math.sin(i * 0.47 + j * 2.7) > -0.19 ? 'joint' : 'basalt';
      if (reverse) {
        tri(out, material, q, p, r, grain);
        tri(out, material, p, s, r, grain);
      } else {
        tri(out, material, p, q, r, grain);
        tri(out, material, p, r, s, grain);
      }
    }
  }
}

function ribbon(out, start, shape, tint, width) {
  const [x, z, y] = start;
  const point = ([along, shear], across) => [x + across + shear, y, z + along];
  const boundary = y > 10 ? upstream : downstream;
  const inside = ([x, , z]) => {
    let hit = false;
    for (let i = 0, j = boundary.length - 1; i < boundary.length; j = i++) {
      const [a, b] = boundary[i],
        [c, d] = boundary[j];
      if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) hit = !hit;
    }
    return hit;
  };
  for (let i = 0; i < shape.length - 1; i++) {
    const p = point(shape[i], width[i]),
      q = point(shape[i], -width[i]);
    const r = point(shape[i + 1], -width[i + 1]),
      s = point(shape[i + 1], width[i + 1]);
    if (![p, q, r, s].every(inside)) continue;
    if (r[2] > p[2]) {
      tri(out, 'foam', p, q, r, tint);
      tri(out, 'foam', s, p, r, tint);
    } else {
      tri(out, 'foam', q, p, r, tint);
      tri(out, 'foam', p, s, r, tint);
    }
  }
}

function clipWaterEdge(ring, edge, keepNorth) {
  const retains = (z) => (keepNorth ? z <= edge : z >= edge);
  return ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length];
    const inside = retains(p[1]);
    if (inside === retains(q[1])) return inside ? [p] : [];
    const base =
      p[1] === edge || q[1] === edge
        ? []
        : [[mix(p[0], q[0], (edge - p[1]) / (q[1] - p[1])), edge]];
    return inside ? [p, ...base] : base;
  });
}

function riverReach(caps, ring, elevation, tint, seamZ, inland) {
  const fade = [0, 2.3, 4.6, 7.3, 10.7, 15.0, 21.1];
  for (const [i, distance] of fade.entries()) {
    const start = clipWaterEdge(ring, seamZ + inland * distance, inland < 0);
    const limit = fade[i + 1];
    const band =
      limit === undefined ? start : clipWaterEdge(start, seamZ + inland * limit, inland > 0);
    const blend = limit === undefined ? 1 : (distance + limit) / (2 * fade.at(-1));
    caps.addCap(
      'river',
      ref,
      band,
      [],
      () => elevation,
      [0, 1, 0],
      () => [0, 0],
      color(nativeWater, tint, blend),
    );
  }
}

function water(out, lod) {
  const caps = withFootprintCaps(out);
  riverReach(caps, upstream, upper - 0.035, glacial, eastUpper.at(-1)[1], -1);
  riverReach(caps, downstream, lower, riverBase, eastLower.at(-1)[1], 1);
  const stations = sample(crest, [8.1, 4.7, 2.95, 1.91][lod]);
  const end = stations.at(-1).arc;
  for (const {
    p: [x, z],
    arc,
  } of stations.slice(1, -1)) {
    const shoulder = clamp(Math.min(arc, end - arc) / 16);
    const strength = 0.23 + 0.22 * noise(arc * 0.36, 55);
    const length = shoulder * (8.7 + 9 * noise(arc * 0.37, 34));
    const y = upper + 0.022 + (Math.floor(arc * 3) % 13) * 0.002;
    ribbon(
      out,
      [x + 0.46, z + 0.57, y],
      [
        [0, 0],
        [length * 0.26, 0.36 * length],
        [length * 0.67, 0.51 * length],
        [length, 0.62 * length],
      ],
      color(glacial, snow, strength),
      [0.57, 0.96, 0.44, 0.015],
    );
    const reach = shoulder * (11.4 + 4.4 * noise(0.71 * arc, 19));
    const spread = shoulder * (1.1 + 0.52 * noise(arc, 11));
    const toeY = lower + 0.042 + (Math.floor(arc * 4.1) % 17) * 0.002;
    ribbon(
      out,
      [x - shoulder * 1.8, z - shoulder * 2.5, toeY],
      [
        [0, 0],
        [-0.24 * reach, -0.65 * reach],
        [-0.64 * reach, -0.71 * reach],
        [-reach, -0.65 * reach],
      ],
      color(spray, whiteWake, strength),
      [spread * 0.9, spread * 2.14, 0.64 * spread, 0.025],
    );
  }
  for (let i = 0; i < [32, 72, 168, 299][lod]; i++) {
    const x = -66 + ((i * 0.6180339887) % 1) * 140;
    const z = -117 + ((i * 0.7548776662) % 1) * 188;
    const shift = noise(i * 9.2, z * 0.18);
    const nearCrest = z >= -2 * x - 5;
    const grade = nearCrest ? upper : lower;
    const y = grade + 0.09 + (i % 31) * 0.003;
    const seam = nearCrest ? eastUpper.at(-1)[1] - z : z - eastLower.at(-1)[1];
    const waterTint = color(nativeWater, nearCrest ? glacial : riverBase, clamp(seam / 21.1));
    const tint = color(
      waterTint,
      i % 4 === 2 ? glacialDeep : spray,
      (0.22 + shift * 0.17) * clamp(seam / 16),
    );
    const reach = 4.7 + (shift + 1) * 8.7;
    ribbon(
      out,
      [x, z, y],
      [
        [0, 0],
        [-reach * 0.21, 0.11 * reach * shift],
        [-reach * 0.67, -0.36 * reach],
        [-reach, -0.61 * reach],
      ],
      tint,
      [0.04, 0.19 + 0.17 * shift, 0.56, 0.015],
    );
  }
}

function build(out, lod) {
  basaltWall(out, crest, () => upper - 0.09, lod);
  basaltWall(out, [crest[0], ...westLower], (arc) => 47.05 - 0.02 * arc, lod, true);
  basaltWall(out, [crest.at(-1), ...eastLower], (arc) => 42.8 - 0.011 * arc, lod);
  water(out, lod);
  cascade(out, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['basalt', 'curtain', 'joint', 'river'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['basalt', 'curtain', 'joint', 'river'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['basalt', 'curtain', 'joint', 'river'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['basalt', 'curtain', 'joint', 'river'] });
export const buildMaster = buildCloseup;
