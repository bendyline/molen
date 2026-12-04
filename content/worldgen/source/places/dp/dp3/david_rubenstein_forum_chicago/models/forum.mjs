/** Zinc-clad, mirrored cantilevers over the Forum's broad glazed lower floors. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  zinc: { slot: 'wall', graph: 'metal_painted', metallic: 0.29, roughness: 0.61 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.36 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.22, roughness: 0.55 },
  base: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
};

const dark = rgb('53656a');
const glass = ['4b686f', '587379', '496168', '678388', '526d71'].map(rgb);
const zinc = ['949a9b', '9fa5a3', 'a7aaa8', '8d9696', '979e9b'].map(rgb);
const soffit = rgb('777f7e');
const seam = rgb('7d8787');
const concrete = rgb('a9aaa1');
const roof = rgb('788275');
const layers = [
  {
    height: [9.83, 19.16],
    at: [7.3, 3.4],
    size: [27, 32],
    turn: -0.105,
    taper: [-1.2, -2.2],
    mask: [2, 3],
  },
  {
    height: [18.85, 28.75],
    at: [6.1, -1.2],
    size: [25, 29.5],
    turn: 0.112,
    taper: [2.2, 1.1],
    mask: [1, 3],
  },
  {
    height: [28.44, 37.6],
    at: [11.9, 0.1],
    size: [24, 32],
    turn: -0.12,
    taper: [-1.9, 0.5],
    mask: [0, 2],
  },
  {
    height: [37.29, 45.71],
    at: [6.7, -2.75],
    size: [29.5, 24.5],
    turn: 0.105,
    taper: [1.25, -1.1],
    mask: [1, 3],
  },
  {
    height: [45.3, 52.1],
    at: [7.6, 2.9],
    size: [27.5, 24.2],
    turn: -0.045,
    taper: [0.25, 0],
    mask: [0, 3],
  },
];

function plan(y, x, z, width, depth, turn = 0) {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const corners = [
    [width / 2, depth / 2],
    [width / 2, -depth / 2],
    [-width / 2, -depth / 2],
    [-width / 2, depth / 2],
  ];
  return corners.map(([u, v]) => [x + c * u - s * v, y, z + s * u + c * v]);
}

function panel(out, slot, lower, upper, edge, left, right, offset, tint) {
  const b = (edge + 1) % lower.length;
  const sample = (points, fraction) => {
    const a = points[edge];
    const x = points[b][0] - a[0];
    const z = points[b][2] - a[2];
    const length = Math.hypot(x, z);
    return [
      a[0] + x * fraction - (z * offset) / length,
      a[1],
      a[2] + z * fraction + (x * offset) / length,
    ];
  };
  const p = [sample(lower, left), sample(lower, right), sample(upper, right), sample(upper, left)];
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function neighborhood(out, spec, detail, index) {
  const [low, high] = spec.height;
  const [cx, cz] = spec.at;
  const [width, depth] = spec.size;
  const profile = (y) => {
    const fraction = (y - low) / (high - low);
    const x = cx + fraction * spec.taper[0];
    const z = cz + fraction * spec.taper[1];
    return plan(y, x, z, width, depth, spec.turn);
  };
  const start = profile(low + 0.58);
  const end = profile(high - 0.34);
  loft(out, 'zinc', [profile(low), start], soffit);
  loft(out, 'zinc', [end, profile(high)], zinc[index]);
  for (let edge = 0; edge < 4; edge++) {
    const open = spec.mask.includes(edge);
    if (open) {
      panel(out, 'zinc', start, end, edge, 0, 0.08, 0, zinc[(index + 1) % zinc.length]);
      panel(out, 'zinc', start, end, edge, 0.92, 1, 0, zinc[index]);
      for (let bay = 0; bay < detail.glass; bay++) {
        const a = 0.08 + (0.84 * bay) / detail.glass;
        const b = 0.08 + (0.84 * (bay + 1)) / detail.glass;
        panel(
          out,
          'glass',
          start,
          end,
          edge,
          a,
          b,
          -0.049,
          glass[(bay + index + edge) % glass.length],
        );
        if (bay > 0) panel(out, 'metal', start, end, edge, a, a + 0.004, -0.026, seam);
      }
      if (index === 0 || index === 3) {
        const y = (low + high) / 2;
        panel(out, 'metal', profile(y - 0.13), profile(y + 0.13), edge, 0.08, 0.92, -0.012, dark);
      }
    } else {
      const rows = detail.glass >= 9 ? 5 : 2;
      for (let course = 0; course < rows; course++) {
        const a = profile(start[0][1] + ((end[0][1] - start[0][1]) * course) / rows);
        const b = profile(start[0][1] + ((end[0][1] - start[0][1]) * (course + 1)) / rows);
        panel(out, 'zinc', a, b, edge, 0, 1, 0, zinc[(index + course) % zinc.length]);
        if (detail.glass >= 9 && course > 0) {
          const upper = profile(a[0][1] + 0.035);
          panel(out, 'metal', a, upper, edge, 0, 1, 0.02, seam);
          for (let i = 1; i < detail.glass; i++) {
            const u = (i + 0.43 * (course % 2)) / detail.glass;
            panel(out, 'metal', a, b, edge, u, u + 0.0017, 0.019, seam);
          }
        }
      }
    }
  }
}

function podium(out, detail) {
  box(out, 'base', [-35, 0, -18.25], [20.3, 0.55, 17.1], concrete);
  box(out, 'base', [-10.8, 0.06, 15.25], [21.5, 0.5, 21.9], concrete);
  box(out, 'glass', [-33.4, 0.48, -16.7], [19.15, 5.05, 16.2], glass[1]);
  box(out, 'zinc', [-34.2, 4.72, -17.4], [19.9, 5.68, 16.95], zinc[2]);
  box(out, 'glass', [-32.9, 5.63, -16.85], [17.95, 9.65, 15.8], dark);
  box(out, 'zinc', [-34.2, 9.47, -17.45], [19.75, 10.08, 16.2], zinc[1]);
  box(out, 'roof', [-33.6, 10.01, -16.95], [-7.25, 10.14, 15.2], roof);
  box(out, 'metal', [-6.8, 4.4, 13.9], [18.7, 4.79, 19.45], soffit);
  box(out, 'glass', [-2.55, 9.72, -9], [16.25, 47.71, 8.42], dark);
  for (const side of [-1, 1]) {
    const z = side > 0 ? 16.23 : -16.73;
    for (let bay = 0; bay < detail.glass; bay++) {
      const x = -31.7 + (bay * 50.1) / detail.glass;
      box(out, 'metal', [x, 0.5, z - 0.048], [x + 0.11, 4.77, z + 0.048], seam);
    }
  }
}

function build(out, detail) {
  podium(out, detail);
  for (let index = 0; index < layers.length; index++)
    neighborhood(out, layers[index], detail, index);
}

export const buildSkyline = (out) => build(out, { glass: 2 });
export const buildDistrict = (out) => build(out, { glass: 5 });
export const buildStreet = (out) => build(out, { glass: 9 });
export const buildCloseup = (out) => build(out, { glass: 16 });
