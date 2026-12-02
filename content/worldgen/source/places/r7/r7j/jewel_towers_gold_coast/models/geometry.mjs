import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  podium: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.28 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.33, metallic: 0.2 },
};
const podium = [0.76, 0.7, 0.58];
const roof = [0.62, 0.57, 0.49];
const frame = [0.76, 0.76, 0.69];
const joint = [0.45, 0.49, 0.46];
const glass = [
  [0.285, 0.4, 0.432],
  [0.32, 0.432, 0.46],
  [0.325, 0.389, 0.396],
  [0.263, 0.355, 0.39],
];
const podiumOutline = [
  [76.95, -13.86],
  [66.71, 6.68],
  [60.23, 14.93],
  [30.42, 44.99],
  [18.03, 52.53],
  [6, 39.61],
  [-2.63, 29.43],
  [26.92, -1.95],
  [25.75, -4.4],
  [25.27, -8.7],
  [27.33, -11.2],
  [26.29, -11.93],
  [28.3, -16.11],
  [16.79, -18.74],
  [8.5, -8.56],
  [-2.54, -10.63],
  [-13.84, -10.33],
  [-19.52, 11.85],
  [-22.1, 19.97],
  [-27.43, 26.02],
  [-39.29, 25.78],
  [-49.3, 21.26],
  [-62.45, 16.08],
  [-63.7, 15.38],
  [-76.95, 7.87],
  [-75.52, 1.19],
  [-62.01, -16.66],
  [-56.91, -21.08],
  [-45.48, -19.9],
  [-39.76, -22.18],
  [-37.94, -24.78],
  [-34.77, -37.62],
  [-16.96, -52.53],
  [6.35, -48.16],
  [18.49, -42.99],
  [18.86, -34.98],
  [28.23, -25.78],
  [32.78, -25.08],
  [34.99, -25.53],
  [35.73, -25.69],
  [39.25, -26.44],
  [43.31, -27.29],
  [49.23, -28.53],
  [56.13, -28.28],
];
const towerOutlines = [
  [
    [70.6, -7.69],
    [57.19, -22],
    [34.99, -25.53],
    [29.23, -10.51],
    [44.77, 5.9],
    [60.75, 9.9],
  ],
  [
    [-21.7, -16.42],
    [-24.63, -34.9],
    [-9.2, -41.68],
    [11.43, -35.32],
    [10.65, -18.56],
    [-2.95, -11.07],
  ],
  [
    [-30.26, -1.04],
    [-43.04, -19.44],
    [-58.62, -12.87],
    [-72.1, 0.97],
    [-63.7, 15.38],
    [-44.72, 11.88],
  ],
];

function clockwise(source) {
  const signed = source.reduce((sum, p, i) => {
    const q = source[(i + 1) % source.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  return signed > 0 ? [...source].reverse() : source;
}
function plane(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}
function cap(out, slot, ring, plan, tint, top) {
  const indices = earcut(plan.flat(), [], 2);
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((id) => ring[id]);
    const reverse = normalFor(...p)[1] > 0 !== top;
    if (reverse) p.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

function base(out, detail) {
  const p = clockwise(detail === 0 ? podiumOutline.filter((_, i) => i % 2 === 0) : podiumOutline);
  const floors = detail === 0 ? [0, 1.2, 10.4] : [0, 1.2, 3.7, 4.05, 7.11, 7.53, 10.4];
  const levels = floors.map((y) => p.map(([x, z]) => [x, y, z]));
  for (let k = 1; k < levels.length; k++) {
    const slot = k > 1 && k % 2 === 0 ? 'glass' : 'podium';
    const tint = slot === 'glass' ? glass[k % glass.length] : podium;
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length;
      plane(out, slot, [levels[k - 1][i], levels[k - 1][j], levels[k][j], levels[k][i]], tint);
      if (detail === 2 && slot === 'glass') {
        const a = levels[k - 1][i],
          b = levels[k - 1][j],
          span = Math.hypot(b[0] - a[0], b[2] - a[2]);
        const count = Math.ceil(span / 3.9);
        const [, y1] = levels[k][i];
        for (let c = 1; c < count; c++) {
          const t = c / count;
          const x = a[0] + (b[0] - a[0]) * t;
          const z = a[2] + (b[2] - a[2]) * t;
          beam(out, 'metal', [x, a[1], z], [x, y1, z], 0.19, 0.19, frame);
        }
      }
    }
  }
  cap(out, 'deck', levels[0], p, roof, false);
  cap(out, 'deck', levels.at(-1), p, roof, true);
}

function tower(out, source, yTop, floors, phase, detail) {
  const plan = clockwise(source);
  const center = plan.reduce(
    ([u, v], [x, z]) => [u + x / plan.length, v + z / plan.length],
    [0, 0],
  );
  const seamHeight = [0, 0.07, 0.1, 0.03, 0.046, 0.025];
  const station = (t, i) => {
    const [x, z] = plan[(i + 6) % 6];
    const taper = 1 + 0.06 * Math.sin(t * Math.PI) - 0.16 * t;
    const lean = [1.1, 2.4, -1.9][phase];
    const skew = [-0.88, 0.84, 1.23][phase];
    return [
      center[0] + (x - center[0]) * taper + lean * t + 1.2 * Math.sin(t * Math.PI),
      10.34 + t * (yTop - 10.34) - t * t * t * (yTop - 10.34) * seamHeight[(i + phase) % 6],
      center[1] + (z - center[1]) * taper + skew * t,
    ];
  };
  const ring = (t) => plan.map((_, i) => station(t, i));
  const cuts = [4, Math.ceil(floors / 3), floors][detail];
  for (let k = 0; k < cuts; k++) {
    const t0 = k / cuts,
      t1 = (k + 1) / cuts;
    const a = ring(t0),
      b = ring(t1);
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      plane(
        out,
        'glass',
        [a[i], a[j], b[j], b[i]],
        glass[(i + (k % 7 === 0 ? 1 : 0) + phase) % glass.length],
      );
      if (detail === 2 && k < cuts - 1 && k % 2 === 0) {
        const normal = normalFor(a[i], a[j], b[i]);
        const offset = (p) => p.map((v, axis) => v + normal[axis] * 0.13);
        beam(out, 'metal', offset(b[i]), offset(b[j]), 0.13, 0.17, joint);
      }
    }
  }
  cap(out, 'deck', ring(1), plan, roof, true);
  const markers = detail === 0 ? [0.08, 0.44, 0.77, 1] : [0.08, 0.26, 0.47, 0.69, 0.87, 1];
  for (let i = 0; i < plan.length; i++) {
    if (detail > 0 || i % 2 === 0) {
      for (let k = 1; k < markers.length; k++) {
        const start = station(markers[k - 1], i);
        const end = station(markers[k], i);
        if (k === markers.length - 1) end[1] -= 0.11;
        beam(out, 'metal', start, end, 0.37, 0.32, frame);
      }
    }
    if (i % 2 === 0) {
      for (let j = 0; j < markers.length - 1; j++) {
        const left = station(markers[j], i);
        const right = station(markers[j + 1], (i + 1) % 6);
        const normal = normalFor(
          left,
          station(markers[j], (i + 1) % 6),
          station(markers[j + 1], i),
        );
        const p = (v) =>
          v.map((value, axis) => value + normal[axis] * 0.19 - (axis === 1 ? 0.33 : 0));
        const thickness = detail === 2 ? 0.43 : 0.46;
        beam(out, 'metal', p(left), p(right), thickness, thickness, frame);
      }
    }
  }
}

function jewel(out, detail) {
  base(out, detail);
  for (const [i, height, floors] of [
    [0, 144, 41],
    [1, 170, 47],
    [2, 117.5, 34],
  ]) {
    tower(out, towerOutlines[i], height, floors, i, detail);
  }
}

export const buildSkyline = (out) => jewel(out, 0);
export const buildDistrict = (out) => jewel(out, 1);
export const buildMaster = (out) => jewel(out, 2);
