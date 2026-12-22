import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.95 },
  ledge: { slot: 'trim', graph: 'stone_basalt', roughness: 0.92 },
  river: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.22 },
  curtain: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.31 },
  foam: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.48 },
};

const brow = rgb('857962');
const basalt = rgb('715f52');
const basaltDark = rgb('50473b');
const river = rgb('296674');
const upstreamBlue = rgb('73a6aa');
const silver = rgb('d5e5e5');
const white = rgb('f2f1e7');
const deep = rgb('b4c9cc');
const paleFoam = rgb('8ab9bc');
const rgba = 'palette:#ffffff';
const { paths, riverGrade } = controls.gorge;
const rim = paths.flatMap((path) => path.stations.slice(0, -1));

function mix(a, b, t) {
  return a.map((value, i) => value + (b[i] - value) * t);
}

function riverHeight(x) {
  const right = riverGrade.findIndex(([start]) => start > x);
  if (right <= 0) return riverGrade[right === 0 ? 0 : riverGrade.length - 1][1];
  const [a, low] = riverGrade[right - 1];
  const [b, high] = riverGrade[right];
  return low + ((x - a) / (b - a)) * (high - low);
}

function inward(a, b) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2];
  const length = Math.hypot(dx, dz);
  return [-dz / length, dx / length];
}

const key = ([x, , z]) => `${x}/${z}`;
const corners = new Map(
  rim.map((vertex, i) => {
    const previous = rim[(i + rim.length - 1) % rim.length];
    const next = rim[(i + 1) % rim.length];
    const a = inward(previous, vertex);
    const b = inward(vertex, next);
    const m = a.map((value, j) => (value + b[j]) / 2);
    const length = Math.hypot(...m);
    return [key(vertex), m.map((value) => value / Math.max(0.45, length))];
  }),
);

function rockPoint([x, top, z], normal, depth, fraction) {
  const floor = riverHeight(x) - 0.76;
  return [x + normal[0] * depth, top + (floor - top) * fraction, z + normal[1] * depth];
}

function walls(out, path, lod) {
  if (path.type === 'outlet') return;
  const profile =
    lod === 0
      ? [
          [0, 0],
          [1, 4],
        ]
      : lod === 1
        ? [
            [0, 0],
            [0.14, 0.92],
            [0.51, 2.4],
            [1, 4],
          ]
        : [
            [0, 0],
            [0.09, 0.66],
            [0.21, 1.16],
            [0.32, 1.12],
            [0.34, 2.29],
            [0.51, 2.65],
            [0.66, 2.59],
            [0.69, 3.53],
            [0.91, 4.07],
            [1, 4.43],
          ];
  const maximum = [Infinity, 58, 21, 11][lod];
  for (let i = 1; i < path.stations.length; i++) {
    const a = path.stations[i - 1];
    const b = path.stations[i];
    const start = corners.get(key(a));
    const end = corners.get(key(b));
    const count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / maximum));
    const v = (t, layer) => {
      const [fraction, depth] = profile[layer];
      return rockPoint(mix(a, b, t), mix(start, end, t), depth, fraction);
    };
    for (let k = 0; k < count; k++) {
      for (let j = 1; j < profile.length; j++) {
        const u = k / count,
          w = (k + 1) / count;
        const eroded = lod >= 2 && (j === 4 || j === 7);
        const tone = j === 1 && lod > 0 ? brow : eroded ? basaltDark : basalt;
        const shade = 0.93 + 0.021 * ((k * 3 + i * 5 + j) % 6);
        quad4(
          out,
          eroded ? 'ledge' : 'basalt',
          v(u, j - 1),
          v(u, j),
          v(w, j),
          v(w, j - 1),
          tone.map((value) => value * shade),
        );
      }
    }
  }
}

function drops(out, path, lod) {
  if (path.type !== 'fall') return;
  const intervals = [Infinity, 36, 15, 8.2];
  const detail = [2, 4, 5, 7][lod];
  for (let i = 1; i < path.stations.length; i++) {
    const a = path.stations[i - 1],
      b = path.stations[i];
    const direction = inward(a, b);
    const start = corners.get(key(a));
    const end = corners.get(key(b));
    const count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / intervals[lod]));
    for (let k = 0; k < count; k++) {
      const position = (k + 0.5) / count;
      const [centerX, , centerZ] = mix(a, b, position);
      const noise = 0.5 + 0.5 * Math.sin(0.077 * centerX - 0.058 * centerZ);
      const pulse = 0.5 + 0.5 * Math.cos(0.031 * centerX + 0.052 * centerZ);
      const gap = (1 - path.waterFraction) * (0.26 + 1.04 * noise * noise);
      const left = (k + gap * (0.26 + 0.39 * pulse)) / count;
      const right = (k + 1 - gap * (0.58 - 0.36 * noise)) / count;
      const color = mix(deep, white, 0.28 + 0.7 * pulse);
      const sheet = (u, t, offset = 0) => {
        const wave = 0.085 * (right - left) * Math.sin(t * 3.14) * (noise - 0.5);
        const [x, top, z] = mix(a, b, u + wave);
        const normal = mix(start, end, u + wave);
        const floor = riverHeight(x);
        const drift = 0.28 + t * (8.12 + t * (0.35 + 1.16 * noise)) + offset;
        return [
          x + normal[0] * drift,
          top + (floor - top) * t + 0.14 * (1 - t),
          z + normal[1] * drift,
        ];
      };
      for (let j = 0; j < detail; j++) {
        const t = j / detail,
          next = (j + 1) / detail;
        const shade = 0.94 + 0.06 * Math.sin(j * 1.7 + centerX * 0.06 + centerZ * 0.035);
        quad4(
          out,
          'curtain',
          sheet(left, t),
          sheet(left, next),
          sheet(right, next),
          sheet(right, t),
          color.map((value) => value * shade),
        );
        if (lod >= 2 && j >= 1 && noise > 0.44) {
          const u = left + (right - left) * (0.28 + 0.24 * noise);
          const w = u + (right - left) * (0.045 + 0.09 * pulse);
          quad4(
            out,
            'curtain',
            sheet(u, t, 0.16),
            sheet(u, next, 0.2),
            sheet(w, next, 0.21),
            sheet(w, t, 0.16),
            mix(silver, white, 0.65 * pulse),
          );
        }
      }
      if (lod >= 1) {
        const mouth = (u, drift, lift) => {
          const [x, , z] = sheet(u, 1, drift);
          return [x, riverHeight(x) + lift, z];
        };
        const reach = 4.4 + 8.8 * noise;
        quad4(
          out,
          'foam',
          mouth(left, 0, 0.19),
          mouth(left, reach * 0.51, 0.17),
          mouth(right, reach * 0.35, 0.17),
          mouth(right, 0, 0.19),
          mix(silver, white, noise),
        );
        if (lod >= 2) {
          const mid = (left + right) / 2;
          tri(
            out,
            'foam',
            mouth(left, reach * 0.51, 0.17),
            mouth(mid, reach, 0.16),
            mouth(right, reach * 0.35, 0.17),
            paleFoam,
          );
        }
      }
      if (lod >= 2) {
        const glint = (u, d) => {
          const [x, y, z] = mix(a, b, u);
          return [x + direction[0] * d, y + 0.19, z + direction[1] * d];
        };
        quad4(
          out,
          'foam',
          glint(left, 0),
          glint(right, 0),
          glint(right, -1.1),
          glint(left, -1.6),
          noise > 0.43 ? white : upstreamBlue,
        );
      }
    }
  }
}

function water(out) {
  const terrainDepth = withFootprintCaps({
    ...out,
    addTriangle(slot, ref, points, _normal, uv, color) {
      const vertices = points.map(([x, , z]) => [x, riverHeight(x), z]);
      return out.addTriangle(slot, ref, vertices, normalFor(...vertices), uv, color);
    },
  });
  if (
    !terrainDepth.addCap(
      'river',
      rgba,
      controls.outline,
      [],
      () => 0,
      [0, 1, 0],
      ([x, , z]) => [x, z],
      river,
    )
  )
    throw new Error('Unable to triangulate the mapped river corridor');
}

function build(out, lod) {
  water(out);
  for (const path of paths) {
    walls(out, path, lod);
    drops(out, path, lod);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['basalt', 'curtain'], grade: -53 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['basalt', 'curtain'], grade: -53 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['basalt', 'curtain'], grade: -53 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['basalt', 'curtain'], grade: -53 });
export const buildMaster = buildCloseup;
