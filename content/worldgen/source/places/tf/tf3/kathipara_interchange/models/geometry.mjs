/** Signed four-arm Kathipara interchange with four ramp loops and the existing elevated metro span. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  deck: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91, metallic: 0 },
  pavement: {
    slot: 'roof',
    localRef: 'palette:#565c57',
    name: 'slate road paving',
    roughness: 0.94,
    metallic: 0,
  },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.57, metallic: 0.12 },
  grass: {
    slot: 'foundation',
    localRef: 'palette:#71814f',
    name: 'planted traffic islands',
    roughness: 0.99,
    metallic: 0,
  },
  marking: {
    slot: 'trim',
    localRef: 'palette:#e5dbb8',
    name: 'lane markings',
    roughness: 0.91,
    metallic: 0,
  },
};
const concrete = [0.58, 0.57, 0.52];
const paving = [0.26, 0.28, 0.26];
const metal = [0.51, 0.53, 0.49];
const white = [0.74, 0.73, 0.63];
const grass = [0.39, 0.46, 0.28];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function smooth(nodes, count) {
  const end = nodes.length - 1;
  return Array.from({ length: count + 1 }, (_, i) => {
    const u = (end * i) / count,
      j = Math.min(end - 1, Math.floor(u)),
      t = u - j;
    const a = nodes[Math.max(0, j - 1)],
      b = nodes[j],
      c = nodes[j + 1],
      d = nodes[Math.min(end, j + 2)];
    return b.map((value, k) => {
      const left = (c[k] - a[k]) / 2,
        right = (d[k] - value) / 2;
      return (
        ((2 * (value - c[k]) + left + right) * t + (3 * (c[k] - value) - 2 * left - right)) *
          t *
          t +
        left * t +
        value
      );
    });
  });
}

function road(out, path, width, detail, { mode = 'road', piers = 0 } = {}) {
  const stations = path.map((point, i) => {
    const before = path[Math.max(0, i - 1)],
      after = path[Math.min(path.length - 1, i + 1)];
    const vx = after[0] - before[0],
      vz = after[2] - before[2];
    const length = Math.hypot(vx, vz);
    return [point, -vz / length, vx / length];
  });
  const at = (i, d, h = 0) => {
    const [point, sx, sz] = stations[i];
    return [point[0] + sx * d, Math.max(0, point[1] + h), point[2] + sz * d];
  };
  const edge = width / 2;
  const fascia = mode === 'rail' ? 0.94 : 0.66;
  for (let i = 0; i < stations.length - 1; i++) {
    const j = i + 1;
    face(out, 'pavement', [at(i, -edge), at(i, edge), at(j, edge), at(j, -edge)], paving);
    face(
      out,
      'deck',
      [at(i, -edge, -fascia), at(i, -edge), at(j, -edge), at(j, -edge, -fascia)],
      concrete,
    );
    face(
      out,
      'deck',
      [at(j, edge, -fascia), at(j, edge), at(i, edge), at(i, edge, -fascia)],
      concrete,
    );
    if (detail === 'skyline') continue;
    for (const side of [-1, 1]) {
      const d = side * edge;
      const rim = [
        at(i, d - side * 0.21, 0.14),
        at(i, d + side * 0.1, 0.14),
        at(j, d + side * 0.1, 0.14),
        at(j, d - side * 0.21, 0.14),
      ];
      face(out, 'rail', side > 0 ? rim : rim.reverse(), metal);
    }
    if (mode === 'rail') {
      for (const d of [-3.1, -1.7, 1.7, 3.1])
        face(
          out,
          'rail',
          [
            at(i, d - 0.063, 0.19),
            at(i, d + 0.063, 0.19),
            at(j, d + 0.063, 0.19),
            at(j, d - 0.063, 0.19),
          ],
          white,
        );
    } else if (i % 2 === 0) {
      for (const d of width > 18 ? [-5.4, 0, 5.4] : [0])
        face(
          out,
          'marking',
          [
            at(i, d - 0.068, 0.028),
            at(i, d + 0.068, 0.028),
            at(j, d + 0.068, 0.028),
            at(j, d - 0.068, 0.028),
          ],
          white,
        );
    }
  }
  if (piers === 0) return;
  for (let i = piers; i < stations.length - 1; i += piers) {
    const [x, y, z] = stations[i][0];
    if (y < 2.8 || Math.hypot(x, z) < 12) continue;
    const size = mode === 'rail' ? 1.45 : 1.23;
    box(out, 'base', [x - size, 0, z - size], [x + size, y - fascia + 0.08, z + size], concrete);
    if (detail !== 'skyline')
      box(
        out,
        'deck',
        [x - size * 1.3, y - fascia - 0.62, z - size * 1.3],
        [x + size * 1.3, y - fascia, z + size * 1.3],
        concrete,
      );
  }
}

const arterial = [
  [-340, 0.46, -166],
  [-205, 0.46, -43],
  [-105, 0.46, -9],
  [-28, 0.46, -1.3],
  [0, 0.46, 0],
  [83, 0.46, 5],
  [189, 0.46, -7],
  [340, 0.46, -25],
];
const flyover = [
  [-49, 0.52, -330],
  [-22, 2.35, -198],
  [-4, 6.62, -100],
  [0.9, 8.13, -27],
  [1.2, 8.16, 28],
  [-8, 7.35, 92],
  [-54, 4.2, 162],
  [-155, 0.79, 214],
  [-331, 0.48, 260],
];
function merge(path, axis, value) {
  const i = path.findIndex((point) => point[axis] >= value);
  const before = path[i - 1];
  const after = path[i];
  const fraction = (value - before[axis]) / (after[axis] - before[axis]);
  return before.map((coordinate, axis) => coordinate + (after[axis] - coordinate) * fraction);
}

function trunkRoads(out, detail) {
  const count = { master: 68, district: 38, skyline: 14 }[detail];
  const a = smooth(arterial, count);
  const b = smooth(flyover, count);
  road(out, a, 24.4, detail);
  road(out, b, 22.3, detail, {
    piers: detail === 'master' ? 6 : detail === 'district' ? 4 : 3,
  });
  return [a, b];
}

function loops(out, detail, [lower, upper]) {
  const count = { master: 38, district: 22, skyline: 9 }[detail];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const cx = 61.5 + (sx === -1 ? 2.3 : 0),
        cz = 58.4 + (sz === 1 ? 5.2 : 0);
      const r = 38.4 + (sx * sz === 1 ? 1.2 : 0);
      const arc = Array.from({ length: 9 }, (_, i) => {
        const t = i / 8,
          a = -Math.PI / 2 + ((3 * Math.PI) / 2) * t;
        return [
          sx * (cx + r * Math.cos(a)),
          0.6 + 6.64 * (0.5 - Math.cos(t * Math.PI) * 0.5),
          sz * (cz + r * Math.sin(a)),
        ];
      });
      const [loopX, loopFloor, loopZ] = merge(lower, 0, sx * 30.5);
      const [loopUpperX, loopUpperY, loopUpperZ] = merge(upper, 2, sz * 29);
      const loop = [
        [loopX, loopFloor + 0.018, loopZ + sz * 8.8],
        [sx * 44, 0.55, sz * 15.4],
        ...arc,
        [loopUpperX + sx * 17.15, 7.74, sz * 42],
        [loopUpperX + sx * 8.45, loopUpperY + 0.018, loopUpperZ],
      ];
      const [slipX, slipFloor, slipZ] = merge(lower, 0, sx * 161.7);
      const [slipUpperX, slipUpperY, slipUpperZ] = merge(upper, 2, sz * 158.9);
      const slip = [
        [slipX, slipFloor + 0.022, slipZ + sz * 8.65],
        [sx * 130, 0.72, sz * 24.9 + slipZ * 0.54],
        [sx * 110, 1.42, sz * 66 + slipZ * 0.1],
        [slipUpperX * 0.66 + sx * 44, 0.61 * slipUpperY + 0.24, sz * 125.1],
        [slipUpperX + sx * 8.4, slipUpperY + 0.022, slipUpperZ],
      ];
      road(out, smooth(loop, count), 6.25, detail, {
        piers: detail === 'master' ? 7 : detail === 'district' ? 6 : 3,
      });
      road(
        out,
        smooth(slip, detail === 'master' ? 24 : detail === 'district' ? 13 : 5),
        5.9,
        detail,
      );
    }
}

function transit(out, detail) {
  const count = { master: 40, district: 23, skyline: 9 }[detail];
  const axis = [
    [-337, 18.9, 249],
    [-205, 18.9, 184],
    [-111, 18.9, 133],
    [-54, 18.9, 77],
    [13, 18.9, 36],
    [120, 18.9, 10],
    [234, 18.9, -7],
    [341, 18.9, -33],
  ];
  road(out, smooth(axis, count), 11.6, detail, {
    mode: 'rail',
    piers: detail === 'master' ? 4 : detail === 'district' ? 3 : 2,
  });
}

function islandSurface(out, detail) {
  const n = detail === 'master' ? 15 : detail === 'district' ? 10 : 5;
  const uv = [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const center = [sx * 64, 0.06, sz * 60];
      const rim = Array.from({ length: n }, (_, i) => {
        const t = (-i / n) * 2 * Math.PI;
        return [center[0] + 27.5 * Math.cos(t), center[1], center[2] + 26.5 * Math.sin(t)];
      });
      for (let i = 0; i < n; i++) {
        const p = [center, rim[i], rim[(i + 1) % n]];
        out.addTriangle('grass', '', p, normalFor(...p), uv, grass);
      }
    }
  box(out, 'base', [-2.4, 0, -1.95], [2.4, 0.13, 1.95], concrete);
}

function interchange(out, detail) {
  islandSurface(out, detail);
  const trunks = trunkRoads(out, detail);
  loops(out, detail, trunks);
  transit(out, detail);
}
export const buildModel = (out) => interchange(out, 'master');
export const buildDistrict = (out) => interchange(out, 'district');
export const buildSkyline = (out) => interchange(out, 'skyline');
