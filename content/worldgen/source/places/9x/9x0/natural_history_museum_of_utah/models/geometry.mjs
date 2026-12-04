import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.91 },
  copper: { slot: 'wall', graph: 'metal_copper', roughness: 0.73, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  seam: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  glazing: { slot: 'window', localRef: 'palette:#8197a0', name: 'Canyon glass', roughness: 0.34 },
};

// East/south plan coordinates along with underside, plinth and roof heights.
const zones = [
  {
    name: 'north-gallery',
    controls: [
      [-55.915, -35.561, -7.704, -4.049, 14.57],
      [-39.811, -44.061, -3.575, -1.125, 14.924],
      [-46.745, -58.151, -3.447, -0.997, 14.772],
      [-29.971, -65.532, -0.394, 2.056, 15.141],
      [-30.329, -66.25, -0.416, 2.034, 15.133],
      [-32.182, -70.018, -0.531, 1.919, 15.092],
      [-16.551, -78.057, 1.758, 4.208, 15.436],
      [12.078, -21.248, 0.862, 3.312, 16.066],
      [12.184, -21, 0.869, 3.319, 16.068],
      [-48.861, -21, -7.963, -4.594, 14.725],
    ],
    indices: [1, 0, 9, 1, 9, 8, 1, 8, 7, 1, 7, 6, 1, 6, 5, 1, 5, 4, 1, 4, 3, 1, 3, 2],
  },
  {
    name: 'canyon',
    controls: [
      [-48.861, -21, -7.963, -4.594, 18.307],
      [12.184, -21, 0.869, 3.319, 18.673],
      [18.117, -7.156, 2.121, 4.571, 18.709],
      [19.906, -5.367, 2.519, 4.969, 18.719],
      [19.976, -5.578, 2.548, 4.998, 18.72],
      [20.127, -5.427, 2.574, 5.024, 18.721],
      [20.9, -7.746, 2.765, 5.215, 18.725],
      [20.9, 7.4, 1.933, 4.383, 18.725],
      [21.846, 7.4, 2.081, 4.531, 18.731],
      [23.037, 8.723, 2.166, 4.616, 18.738],
      [25.05, 10.96, 2.1, 4.55, 18.75],
      [27.958, 16.998, 1.392, 3.842, 18.768],
      [35.11, 28.2, 0.944, 3.394, 18.811],
      [-32.449, 28.2, -8.042, -5.592, 18.405],
      [-27.957, 23.708, -7.209, -4.759, 18.432],
      [-31.536, 14.762, -7.444, -4.994, 18.411],
    ],
    indices: [
      0, 15, 14, 0, 14, 13, 0, 13, 12, 12, 11, 10, 10, 9, 8, 8, 7, 6, 8, 6, 5, 8, 5, 4, 8, 4, 3, 8,
      3, 2, 8, 2, 1, 8, 1, 0, 8, 0, 12, 8, 12, 10,
    ],
  },
  {
    name: 'south-gallery',
    controls: [
      [-33.996, 29.747, -8.303, -5.853, 10.168],
      [-32.449, 28.2, -8.042, -5.592, 10.204],
      [35.11, 28.2, 0.944, 3.394, 11.758],
      [39.811, 35.562, 1.023, 3.473, 11.866],
      [29.299, 45.179, -2.369, 0.081, 11.624],
      [25.05, 41.825, -2.653, -0.203, 11.526],
      [12.078, 53.455, -5.586, -3.136, 11.228],
      [12.42, 53.863, -5.6, -3.15, 11.236],
      [12.212, 54.05, -5.634, -3.184, 11.231],
      [20.149, 63.488, -5.62, -3.17, 11.413],
      [9.618, 73.361, -7.615, -5.165, 11.171],
      [-16.998, 48.087, -7.318, -4.868, 10.559],
    ],
    indices: [
      1, 0, 11, 1, 11, 10, 10, 9, 8, 8, 7, 6, 5, 4, 3, 3, 2, 1, 3, 1, 10, 10, 8, 6, 10, 6, 5, 10, 5,
      3,
    ],
  },
  {
    name: 'hillside-terrace',
    controls: [
      [20.9, -7.746, 2.765, 5.215, 10.701],
      [21.484, -9.498, 2.907, 5.357, 10.708],
      [24.763, -12.777, 3.736, 6.186, 10.747],
      [30.866, -13.867, 5.294, 7.744, 10.82],
      [35.786, -11.406, 6.523, 8.973, 10.879],
      [38.917, -7.604, 7.069, 9.519, 10.917],
      [40.259, -2.908, 6.916, 9.366, 10.933],
      [37.128, 2.908, 5.484, 7.934, 10.896],
      [31.983, 5.815, 4.045, 6.495, 10.834],
      [27.216, 5.815, 3.087, 5.537, 10.777],
      [23.746, 4.297, 2.626, 5.076, 10.735],
      [23.696, 4.342, 2.614, 5.064, 10.734],
      [23.485, 4.25, 2.585, 5.035, 10.732],
      [21.024, 6.487, 2.012, 4.462, 10.702],
      [21.846, 7.4, 2.081, 4.531, 10.712],
      [20.9, 7.4, 1.933, 4.383, 10.701],
    ],
    indices: [
      0, 15, 14, 14, 13, 12, 14, 12, 11, 14, 11, 10, 14, 10, 9, 14, 9, 8, 14, 8, 7, 14, 7, 6, 14, 6,
      5, 14, 5, 4, 14, 4, 3, 14, 3, 2, 2, 1, 0, 2, 0, 14,
    ],
  },
];
const tones = ['b88a62', 'a0714f', 'c19570', '926249', 'b58c65', '976c54'].map(rgb);
const concrete = rgb('a89c86');
const roofing = rgb('867e71');
const glazing = rgb('627d87');
const seam = rgb('6b5142');
const trims = rgb('a7b0ac');

const mix = (a, b, t) => a + (b - a) * t;
const point = ([east, south], y) => [south, y, -east];

function cap(out, controls, indices, upper, tint) {
  for (let k = 0; k < indices.length; k += 3) {
    const pts = indices.slice(k, k + 3).map((i) => {
      const p = controls[i];
      return point(p, p[upper ? 4 : 2]);
    });
    const want = upper ? 1 : -1;
    if (normalFor(...pts)[1] * want < 0) pts.reverse();
    out.addTriangle(
      upper ? 'roof' : 'base',
      'palette:#ffffff',
      pts,
      normalFor(...pts),
      pts.map(([x, , z]) => [x, z]),
      tint,
    );
  }
}

function facing(out, name, a, b, index, detail) {
  const p0 = point(a, a[2]),
    p1 = point(b, b[2]),
    p2 = point(b, b[4]);
  const normal = normalFor(p0, p1, p2);
  const e = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2;
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const sample = (t, heights, offset) => [
    mix(p0[0], p1[0], t) + normal[0] * offset,
    mix(heights[0], heights[1], t),
    mix(p0[2], p1[2], t) + normal[2] * offset,
  ];
  const bounds = (index) => [a[index], b[index]];
  const panel = (material, t0, t1, lower, upper, offset, tint) => {
    const p = [
      sample(t0, lower, offset),
      sample(t1, lower, offset),
      sample(t1, upper, offset),
      sample(t0, upper, offset),
    ];
    quad(out, material, p, normal, tint);
  };
  const top = bounds(4);
  const plinth = bounds(3);
  panel('base', 0, 1, bounds(2), plinth, 0, concrete);
  const west = normal[2] > 0.42 && e < 0;
  const canyon = west && name === 'canyon' && width > 24 && z > -17 && z < 21;
  const entrance = west && name === 'canyon' && width > 4 && width < 16 && z > 12 && z < 25;
  const layers = detail ? [0, 0.19, 0.37, 0.5, 0.65, 0.84, 1] : [0, 0.34, 0.66, 1];
  const band = (t) => [mix(plinth[0], top[0], t), mix(plinth[1], top[1], t)];
  for (let i = 1; i < layers.length; i++) {
    const lo = layers[i - 1],
      hi = layers[i];
    const tint = tones[(i + index * 2) % tones.length];
    panel('copper', 0, 1, band(lo), band(hi), 0, tint);
    if (detail && i !== layers.length - 1 && width > 3)
      panel('seam', 0.01, 0.99, band(hi - 0.004), band(hi + 0.004), 0.026, seam);
  }
  if (canyon || entrance) {
    const start = canyon ? 0.17 : 0.12;
    const end = canyon ? 0.72 : 0.91;
    const low = canyon ? band(0.12) : plinth.map((v) => v - 0.98);
    const high = canyon ? band(0.74) : band(0.24);
    panel('glazing', start, end, low, high, 0.068, glazing);
    if (detail) {
      const columns = canyon ? 7 : 4;
      for (let k = 1; k < columns; k++) {
        const t = mix(start, end, k / columns),
          w = 0.052 / width;
        panel('seam', t - w, t + w, low, high, 0.082, trims);
      }
      if (canyon)
        for (const f of [0.34, 0.67]) {
          const h = low.map((v, i) => mix(v, high[i], f));
          panel(
            'seam',
            start,
            end,
            h,
            h.map((v) => v + 0.11),
            0.082,
            trims,
          );
        }
    }
  }
  if (detail > 1 && width > 11) {
    const columns = Math.round(width / 4.8);
    for (let k = 1; k < columns; k++) {
      const t = k / columns,
        w = 0.024 / width;
      if ((canyon && t > 0.15 && t < 0.74) || (entrance && t > 0.1 && t < 0.92)) continue;
      panel('seam', t - w, t + w, band(0.045), band(0.975), 0.019, seam);
    }
  }
}

function build(out, detail) {
  for (const { name, controls, indices } of zones) {
    const clockwise = controls.toReversed();
    cap(out, clockwise, indices, false, concrete);
    cap(out, clockwise, indices, true, roofing);
    for (const [i, a] of clockwise.entries())
      facing(out, name, a, clockwise[(i + 1) % clockwise.length], i, detail);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
