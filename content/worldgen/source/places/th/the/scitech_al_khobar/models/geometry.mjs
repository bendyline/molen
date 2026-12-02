import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.85, metallic: 0 },
  concrete: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.9, metallic: 0 },
  alloy: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.58, metallic: 0.27 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.77, metallic: 0.22 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.48,
    metallic: 0.17,
    name: 'Museum cool tinted glass',
  },
};

const limestone = [0.81, 0.77, 0.68];
const whiteStone = [0.86, 0.84, 0.77];
const concrete = [0.62, 0.6, 0.55];
const blue = [0.29, 0.39, 0.43];
const dark = [0.26, 0.29, 0.29];
const joint = [0.42, 0.46, 0.46];
const darkSilver = [0.54, 0.6, 0.61];

function face(out, material, points, color) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), color);
}

function dome(out, detail) {
  const slices = [15, 24, 40][detail];
  const bands = [7, 11, 17][detail];
  const radius = 15.8;
  const rim = -0.46;
  const cap = 1.49;
  const center = [-37, 9.58, 9.6];
  const p = (theta, latitude, delta = 0) => {
    const r = radius + delta;
    const width = r * Math.cos(latitude);
    return [
      center[0] + width * Math.cos(theta),
      center[1] + r * Math.sin(latitude),
      center[2] + width * Math.sin(theta),
    ];
  };
  const shade = (x, y) => {
    const v = 0.77 + 0.03 * Math.cos(x * 7.13 + y * 1.87);
    return [v * 0.98, v, v * 1.014];
  };
  for (let band = 0; band < bands; band++) {
    const a = rim + ((cap - rim) * band) / bands;
    const b = rim + ((cap - rim) * (band + 1)) / bands;
    for (let i = 0; i < slices; i++) {
      const t = (2 * Math.PI * i) / slices;
      const u = (2 * Math.PI * (i + 1)) / slices;
      face(out, 'alloy', [p(t, a), p(t, b), p(u, b), p(u, a)], shade(i, band));
      if (detail) {
        const angle = b - 0.017;
        const wide = detail === 2 ? 0.0026 : 0.0038;
        face(
          out,
          'alloy',
          [
            p(t, angle - wide, 0.07),
            p(t, angle + wide, 0.07),
            p(u, angle + wide, 0.07),
            p(u, angle - wide, 0.07),
          ],
          darkSilver,
        );
      }
      if (detail === 2 && band < bands - 2) {
        face(
          out,
          'alloy',
          [
            p(t + 0.003, a, 0.09),
            p(t + 0.003, b, 0.09),
            p(t + 0.0065, b, 0.09),
            p(t + 0.0065, a, 0.09),
          ],
          joint,
        );
      }
    }
  }
  const interval = (2 * Math.PI) / slices;
  const apex = [center[0], center[1] + radius, center[2]];
  const base = [center[0], p(0, rim)[1], center[2]];
  for (let i = 0; i < slices; i++) {
    const u = i * interval;
    const v = (i + 1) * interval;
    for (const [points, color] of [
      [[p(u, cap), apex, p(v, cap)], shade(i, bands)],
      [[p(u, rim), p(v, rim), base], darkSilver],
    ]) {
      out.addTriangle(
        'alloy',
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0, 0],
          [0.5, 1],
          [1, 0],
        ],
        color,
      );
    }
  }
}

function mullions(out, detail, x0, x1, y0, y1, z) {
  const count =
    detail === 2 ? Math.ceil((x1 - x0) / 1.5) : detail === 1 ? Math.ceil((x1 - x0) / 2.6) : 4;
  for (let i = 0; i <= count; i++) {
    const x = x0 + ((x1 - x0) * i) / count;
    box(out, 'frame', [x - 0.055, y0, z], [x + 0.055, y1, z + 0.09], dark);
  }
  if (detail)
    box(
      out,
      'frame',
      [x0, y0 + (y1 - y0) * 0.62 - 0.048, z],
      [x1, y0 + (y1 - y0) * 0.62 + 0.048, z + 0.086],
      dark,
    );
}

function museum(out, detail) {
  box(out, 'concrete', [-62, 0, -42], [62, 0.29, 31], concrete);
  box(out, 'limestone', [-58, 0.27, -40], [55, 8.2, 4.2], limestone);
  box(out, 'limestone', [-20, 0.27, 3.96], [55, 8.2, 17.1], limestone);
  box(out, 'limestone', [-18, 7.87, -33], [45, 10.5, 14.3], whiteStone);
  box(out, 'limestone', [-45, 8.19, -40], [54, 8.78, -33], whiteStone);
  box(out, 'limestone', [-58, 8.19, -39.94], [-50.3, 8.77, 4.2], whiteStone);
  box(out, 'limestone', [-54, 0.24, -15], [-22.3, 3.39, 25.4], limestone);
  box(out, 'concrete', [-59.4, 0.26, 18], [50, 0.74, 28], concrete);
  box(out, 'limestone', [-20.8, 6.38, 16.96], [45.2, 8.06, 24.6], whiteStone);
  box(out, 'frame', [-17, 1.03, 16.9], [40, 5.92, 17.25], dark);
  box(out, 'glass', [-16.7, 1.11, 17.235], [39.7, 5.78, 17.37], blue);
  box(out, 'glass', [-46.8, 3.84, -40.14], [41.67, 6.88, -39.88], blue);
  const squares = detail
    ? [-18, -10.5, -3, 4.5, 12, 19.5, 27, 34.5, 42]
    : [-18, -7, 4, 15, 26, 37, 42];
  for (const x of squares) {
    box(out, 'limestone', [x - 0.34, 0.72, 23.23], [x + 0.34, 6.5, 23.91], whiteStone);
    if (detail) box(out, 'limestone', [x - 0.47, 6.18, 23.1], [x + 0.47, 6.48, 24.05], whiteStone);
  }
  mullions(out, detail, -16.65, 39.65, 1.12, 5.79, 17.361);
  const steps = detail ? 4 : 2;
  for (let i = 0; i < steps; i++) {
    box(out, 'concrete', [-17.5, 0.29, 27.5], [42.5, 0.38 + 0.09 * i, 29.5 - i * 0.48], concrete);
  }
  if (detail) {
    const units = detail === 2 ? 18 : 9;
    for (let i = 1; i < units; i++) {
      const x = -52 + (103 * i) / units;
      face(
        out,
        'limestone',
        [
          [x - 0.02, 1.25, -40.017],
          [x - 0.02, 7.8, -40.017],
          [x + 0.02, 7.8, -40.017],
          [x + 0.02, 1.25, -40.017],
        ],
        [0.69, 0.66, 0.6],
      );
    }
    for (const x of [48.7, 53.2]) {
      box(out, 'glass', [x - 0.83, 2.29, 17.08], [x + 0.83, 5.83, 17.2], blue);
    }
  }
}

function build(out, detail) {
  museum(out, detail);
  dome(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
