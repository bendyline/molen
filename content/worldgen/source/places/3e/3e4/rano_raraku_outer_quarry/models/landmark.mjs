import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  bed: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.99 },
};

const volcanicAsh = rgb('847968');
const weatheredScoria = rgb('98775e');
const slopeStone = rgb('686459');
const crevice = rgb('363327');
const tau = 2 * Math.PI;
const peak = (v, at, spread) => Math.max(0, 1 - Math.abs(v - at) / spread);
const shade = (tint, factor) => tint.map((value) => value * factor);

// Normalized height, half width, half depth, forward shear, nose, eye/brow, mouth.
// The shoulders of Hinariru pass into the ground. Its face overhangs the neck.
const hinariru = [
  [-0.095, 0.217, 0.153, -0.09, 0, 0, 0],
  [0.082, 0.221, 0.151, -0.09, 0, 0, 0],
  [0.205, 0.202, 0.141, -0.07, 0, 0, 0],
  [0.288, 0.159, 0.115, -0.03, 0, 0, 0],
  [0.359, 0.146, 0.095, -0.004, 0, 0, 0],
  [0.387, 0.175, 0.134, 0.041, 0, 0, 0],
  [0.416, 0.183, 0.148, 0.043, 0.004, 0, 0],
  [0.477, 0.198, 0.147, 0.044, 0.015, 0, 0],
  [0.502, 0.207, 0.143, 0.052, 0.034, 0, 0.014],
  [0.525, 0.209, 0.144, 0.05, 0.018, 0, -0.01],
  [0.548, 0.209, 0.149, 0.046, 0.023, 0, 0.012],
  [0.591, 0.211, 0.156, 0.041, 0.029, 0, 0],
  [0.618, 0.214, 0.151, 0.038, 0.079, 0.003, 0],
  [0.644, 0.218, 0.149, 0.034, 0.101, 0.008, 0],
  [0.682, 0.22, 0.143, 0.025, 0.081, 0.022, 0],
  [0.745, 0.217, 0.139, 0.019, 0.042, 0.034, 0],
  [0.792, 0.214, 0.147, 0.017, 0.029, 0.036, 0],
  [0.826, 0.214, 0.165, 0.014, 0.03, -0.015, 0],
  [0.876, 0.209, 0.18, 0.009, 0.016, -0.007, 0],
  [0.944, 0.201, 0.167, 0.009, 0.002, 0, 0],
  [0.982, 0.181, 0.14, -0.005, 0, 0, 0],
  [1, 0.148, 0.115, -0.009, 0, 0, 0],
];

// Raised paired knees and hands are continuous with the rounded, kneeling form.
const tukuturi = [
  [-0.118, 0.229, 0.198, 0.005, 0, 0, 0],
  [0.031, 0.233, 0.213, 0.022, 0, 0, 0],
  [0.13, 0.231, 0.218, 0.042, 0, 0, 0],
  [0.211, 0.224, 0.185, 0.026, 0, 0, 0],
  [0.263, 0.217, 0.153, -0.011, 0, 0, 0],
  [0.316, 0.209, 0.145, -0.029, 0, 0, 0],
  [0.386, 0.198, 0.148, -0.029, 0, 0, 0],
  [0.444, 0.21, 0.142, -0.032, 0, 0, 0],
  [0.508, 0.209, 0.139, -0.034, 0, 0, 0],
  [0.555, 0.19, 0.126, -0.032, 0, 0, 0],
  [0.612, 0.143, 0.105, -0.018, 0, 0, 0],
  [0.651, 0.141, 0.109, 0.025, 0.04, 0, 0],
  [0.677, 0.176, 0.144, 0.041, 0.054, 0, 0.004],
  [0.707, 0.182, 0.151, 0.033, 0.027, 0, -0.009],
  [0.738, 0.185, 0.155, 0.025, 0.026, 0, 0.008],
  [0.769, 0.183, 0.154, 0.014, 0.036, 0.012, 0],
  [0.801, 0.185, 0.153, 0.004, 0.062, 0.021, 0],
  [0.833, 0.185, 0.151, -0.008, 0.046, 0.024, 0],
  [0.867, 0.181, 0.155, -0.013, 0.029, 0.017, 0],
  [0.907, 0.175, 0.15, -0.016, 0.01, 0, 0],
  [0.947, 0.159, 0.138, -0.02, 0.001, 0, 0],
  [0.975, 0.13, 0.118, -0.021, 0, 0, 0],
  [1, 0.076, 0.068, -0.023, 0, 0, 0],
];

const headRows = [
  [0, 3, 5, 9, 13, 17, 21],
  [0, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21],
  [0, 1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 14, 16, 17, 18, 19, 21],
  hinariru.map((_, i) => i),
];
const kneeRows = [
  [0, 2, 5, 9, 12, 16, 20, 22],
  [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22],
  [0, 1, 2, 4, 5, 6, 8, 9, 10, 11, 12, 14, 16, 17, 18, 20, 22],
  tukuturi.map((_, i) => i),
];

function frame([x, z], bearing) {
  const angle = (bearing * Math.PI) / 180;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return (u, y, v) => [x - u * c + v * s, y, z - u * s - v * c];
}

function upright(out, record, level, isKneeling) {
  const profile = isKneeling ? tukuturi : hinariru;
  const rows = (isKneeling ? kneeRows : headRows)[level];
  const sides = [6, 10, 16, 24][level];
  const P = frame(record.modelCenter, record.faceBearing);
  const { exposedHeight, baseWidth, height } = record;
  const widthFactor = baseWidth / (exposedHeight * (isKneeling ? 0.466 : 0.442));
  const rings = rows.map((row) => {
    const [y, rx, rz, shear, nose, orbitalDepth, mouth] = profile[row];
    return Array.from({ length: sides }, (_, i) => {
      const angle = Math.PI / 2 - (i * tau) / sides;
      const c = Math.cos(angle),
        s = Math.sin(angle),
        side = Math.abs(c),
        face = Math.max(0, s);
      const ridgeline = peak(side, 0.0, isKneeling ? 0.36 : 0.32);
      const eyes = peak(side, 0.46, 0.33);
      const chin = mouth * peak(side, 0.18, 0.58);
      const ears = (isKneeling ? 0.008 : 0.019) * peak(s, 0.24, 0.45) * peak(y, 0.67, 0.24);
      const legs = isKneeling ? 0.053 * peak(y, 0.119, 0.18) * peak(side, 0.47, 0.42) : 0;
      const lowerHands = isKneeling ? 0.026 * peak(y, 0.26, 0.145) * peak(side, 0.68, 0.3) : 0;
      const elbows = isKneeling ? 0.04 * peak(y, 0.35, 0.215) * peak(side, 0.82, 0.32) : 0;
      const lean = (isKneeling ? -0.018 : -0.042) * Math.pow(Math.max(0, y), 1.85);
      const chip = level >= 2 ? 0.0041 * Math.sin(i * 3.179 + row * 2.277) : 0;
      const z =
        rz * s +
        shear +
        face *
          (ridgeline * nose - eyes * orbitalDepth * 0.7 + chin * 0.72 + legs + lowerHands + elbows);
      const profileWeight = Math.max(0, y);
      return P(
        (c * (rx + ears + chip) + lean) * exposedHeight * widthFactor,
        height + (y - profileWeight * 0.009 * c) * exposedHeight,
        (z + chip) * exposedHeight,
      );
    });
  });
  loft(out, 'tuff', rings, isKneeling ? weatheredScoria : volcanicAsh);
}

function bedHeight(x, z) {
  const { origin, count, step, samples } = site.bedField;
  const u = (x - origin[0]) / step,
    v = (z - origin[1]) / step;
  const i = Math.floor(u),
    j = Math.floor(v);
  if (i < 0 || j < 0 || i >= count - 1 || j >= count - 1)
    throw new Error('Te Tokanga relief exceeds its measured bed field');
  const a = u - i,
    b = v - j;
  const top = samples[j * count + i] * (1 - a) + samples[j * count + i + 1] * a;
  const bottom = samples[(j + 1) * count + i] * (1 - a) + samples[(j + 1) * count + i + 1] * a;
  return top * (1 - b) + bottom * b;
}

// Feet to crown, across the attached rock. The relief retains the body/neck
// transition, thick brow, projecting nose and incised space around the outline.
const reclining = [
  [0, 0.35, 0.17, 0, 0],
  [0.033, 0.66, 0.3, 0, 0],
  [0.125, 0.79, 0.43, 0, 0],
  [0.24, 0.84, 0.51, 0, 0],
  [0.36, 0.91, 0.55, 0, 0],
  [0.48, 0.99, 0.71, 0, 0],
  [0.56, 1, 0.67, 0, 0],
  [0.6, 0.89, 0.53, 0, 0],
  [0.626, 0.65, 0.36, 0, 0],
  [0.66, 0.69, 0.57, 0.09, 0],
  [0.707, 0.83, 0.67, 0.12, 0],
  [0.743, 0.89, 0.72, 0.21, 0.03],
  [0.769, 0.91, 0.75, 0.4, 0.07],
  [0.8, 0.96, 0.77, 0.36, 0.09],
  [0.829, 0.99, 0.76, 0.28, 0.18],
  [0.866, 0.98, 0.96, 0.17, 0.02],
  [0.892, 0.96, 0.91, 0.11, 0],
  [0.939, 0.91, 0.78, 0.03, 0],
  [0.972, 0.81, 0.59, 0, 0],
  [1, 0.58, 0.35, 0, 0],
];
const reliefRows = [
  [0, 2, 5, 8, 10, 13, 15, 19],
  [0, 1, 2, 4, 6, 8, 9, 10, 12, 13, 15, 17, 19],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19],
  reclining.map((_, i) => i),
];

function giant(out, record, level) {
  const P = frame(record.modelCenter, record.crownBearing);
  const stations = reliefRows[level];
  const widthCuts =
    level < 2
      ? [-1, -0.73, 0, 0.73, 1]
      : [-1, -0.86, -0.62, -0.38, -0.16, 0, 0.16, 0.38, 0.62, 0.86, 1];
  const shape = (row, t) => {
    const [s, w, relief, nose, eye] = reclining[row];
    const offset = 0.21 * Math.sin(6.82 * s) + 0.09 * s;
    const v = (s - 0.5) * record.surfaceLength;
    const [x, , z] = P((t * w * record.baseWidth) / 2 + offset, 0, v);
    const edge = 1 - Math.pow(Math.min(1, Math.abs(t)), 4.3);
    const h = edge * (relief + nose * peak(t, 0.02, 0.38) - eye * peak(Math.abs(t), 0.46, 0.33));
    const chips = level === 3 ? 0.042 * edge * Math.sin(3.1 * row + t * 13.3) : 0;
    return [x, bedHeight(x, z) + record.exposedRelief * h + chips - 0.072, z];
  };
  const quad = (slot, a, b, c, d, color) => {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  };
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1],
      b = stations[i];
    for (let j = 1; j < widthCuts.length; j++) {
      const u = widthCuts[j - 1],
        v = widthCuts[j];
      const tint = shade(slopeStone, 0.89 + 0.09 * Math.cos(i * 2.24 + j * 1.73));
      quad('tuff', shape(a, u), shape(b, u), shape(b, v), shape(a, v), tint);
    }
    // The resulting shape remains part of the surrounding excavated bed.
    for (const side of [-1, 1]) {
      const margin = (row, width) => {
        const [x, , z] = shape(row, width * side);
        const r = 0.45 + 0.55 * Math.sin(Math.PI * reclining[row][0]);
        return [x, bedHeight(x, z) + 0.052 * r, z];
      };
      const outer = (row) => 1.05 + 0.14 * Math.sin(Math.PI * reclining[row][0]);
      const p = [margin(a, 0.91), margin(b, 0.91), margin(b, outer(b)), margin(a, outer(a))];
      const color = shade(crevice, 0.93 + 0.09 * Math.cos(i * 3.2 + side));
      if (side > 0) quad('bed', ...p, color);
      else quad('bed', ...p.reverse(), color);
      if (level === 0) continue;
      const apron = (row, border) => {
        const progress = reclining[row][0];
        const taper = Math.sin(Math.PI * progress);
        const width = border ? 1.36 + 0.1 * Math.sin(row * 2.43 + side) * taper : outer(row);
        const [x, , z] = shape(row, width * side);
        const h = border ? -0.03 : 0.09 + 0.18 * taper * (0.5 + 0.5 * Math.sin(row * 2.67 + side));
        return [x, bedHeight(x, z) + h, z];
      };
      const rim = [apron(a, false), apron(b, false), apron(b, true), apron(a, true)];
      const tint = shade(slopeStone, 0.81 + 0.12 * Math.sin(i * 3.67 + side));
      if (side > 0) quad('bed', ...rim, tint);
      else quad('bed', ...rim.reverse(), tint);
    }
  }
}

function build(out, level) {
  const [hinariru, teTokanga, tukuturi] = site.monuments;
  upright(out, hinariru, level, false);
  giant(out, teTokanga, level);
  upright(out, tukuturi, level, true);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['tuff'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['tuff'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['tuff'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['tuff'] });
export const buildMaster = buildCloseup;
