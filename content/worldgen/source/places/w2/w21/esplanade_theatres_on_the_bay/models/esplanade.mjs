/** Esplanade's paired glass space frames with individual triangular sunshades. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  podium: { slot: 'wall', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
  shade: { slot: 'trim', graph: 'metal_painted', metallic: 0.29, roughness: 0.63 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.24, roughness: 0.38 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.88 },
};

const paving = rgb('ada99d');
const cream = rgb('b4aa96');
const grey = rgb('8c8f84');
const glass = ['6e7976', '79827a', '807f73', '697673'].map(rgb);
const sunshades = ['baaf93', 'b8aa89', 'c1b69b', '9c947f'].map(rgb);

function tri(out, slot, p, tint) {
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

function poncho(out, points, height, tint, lean) {
  const normal = normalFor(...points);
  const mid = points[0].map((_, i) => points.reduce((sum, p) => sum + p[i], 0) / 3);
  const vertices = points.map((p) => p.map((v, i) => mid[i] * 0.17 + v * 0.83 + normal[i] * 0.085));
  const apex = points[lean].map((v, i) => mid[i] * 0.68 + v * 0.32 + normal[i] * height);
  for (let i = 0; i < 3; i++) tri(out, 'shade', [vertices[i], vertices[(i + 1) % 3], apex], tint);
}

function dome(out, { cx, z, width, depth, rise, slope }, detail) {
  const { sides, rings, shades } = detail;
  const point = (j, i) => {
    const h = (Math.PI * 0.5 * j) / rings;
    const a = (-i / sides) * Math.PI * 2 + ((j % 2) * Math.PI) / sides;
    const scale = Math.cos(h);
    const bump = scale * Math.sin(h) * 0.57 * Math.cos(a - slope);
    return [
      cx + width * Math.cos(a) * (1 + 0.083 * Math.cos(a)) * scale + 1.5 * scale * Math.sin(h),
      10.9 + Math.sin(h) * rise + bump,
      z + depth * Math.sin(a) * scale - 3.1 * scale * Math.sin(h),
    ];
  };
  for (let row = 1; row <= rings; row++)
    for (let i = 0; i < sides; i++) {
      const a = point(row - 1, i);
      const b = point(row - 1, i + 1);
      const c = point(row, i + 1);
      const d = point(row, i);
      const p = [a, b, c];
      const shade = sunshades[(row * 3 + i * 11) % sunshades.length];
      tri(out, 'glass', p, glass[(row + i) % glass.length]);
      if (row !== rings) {
        const q = [a, c, d];
        tri(out, 'glass', q, glass[(row * 3 + i + 2) % glass.length]);
        if (shades > 1 && row > 1 && (shades === 3 || i % 2 === 0)) {
          poncho(out, q, detail.fin * (0.8 + 0.18 * Math.sin(i)), shade, (row + i) % 3);
        }
      }
      if (row > 1 && (shades > 1 || i % 2 === row % 2))
        poncho(out, p, detail.fin * (0.86 + 0.18 * Math.sin(i + row)), shade, i % 3);
    }
}

function podium(out, detail) {
  loft(
    out,
    'concrete',
    [
      chamferedRectangle(-4, 0, -12, 211.4, 128.9, 10.1),
      chamferedRectangle(-4, 0.66, -12, 211.5, 129.2, 10.1),
    ],
    paving,
  );
  loft(
    out,
    'glass',
    [
      chamferedRectangle(-6, 0.51, -14.1, 202.8, 119.8, 11.6),
      chamferedRectangle(-6, 7.55, -14.1, 202.8, 119.8, 11.12),
    ],
    glass[1],
  );
  for (const [low, hi, width, depth, tint] of [
    [3.18, 3.82, 204.5, 122.0, grey],
    [7.0, 7.38, 207.2, 124.5, cream],
    [9.78, 10.88, 204.3, 123.3, cream],
  ]) {
    loft(
      out,
      'podium',
      [
        chamferedRectangle(-4.8, low, -13, width, depth, 10),
        chamferedRectangle(-4.8, hi, -13, width, depth, 10),
      ],
      tint,
    );
  }
  if (detail.sides > 15) {
    box(out, 'glass', [-101.0, 7.36, -71.25], [93.7, 10.1, 46.9], glass[0]);
    box(out, 'roof', [26.3, 10.34, 5.2], [97.8, 12.82, 42.7], grey);
    box(out, 'roof', [-95.1, 10.33, 7.4], [-44.2, 12.16, 42.2], cream);
    for (let i = -detail.panes; i <= detail.panes; i++) {
      const x = (i * 86.7) / detail.panes;
      box(out, 'shade', [x - 0.095, 0.64, 45.63], [x + 0.095, 7.26, 46.22], grey);
    }
    for (const x of [-70, -44, -18, 45, 69]) {
      beam(out, 'concrete', [x, 0.63, 51.5], [x, 7.1, 51.5], 0.7, 0.68, grey);
    }
  }
  box(out, 'concrete', [-30, 0, 43.3], [25.6, 0.48, 60.26], paving);
  box(out, 'roof', [-30.4, 6.82, 44.35], [25.9, 7.29, 54.6], cream);
}

function build(out, detail) {
  podium(out, detail);
  dome(out, { cx: -51.65, z: -38.46, width: 43.8, depth: 36.8, rise: 24.6, slope: 0.55 }, detail);
  dome(out, { cx: 50.2, z: -38.46, width: 44.6, depth: 36.4, rise: 27.6, slope: -0.3 }, detail);
}

export const buildSkyline = layered((out) =>
  build(out, { sides: 12, rings: 5, shades: 1, fin: 2.02, panes: 0 }),
);
export const buildDistrict = layered((out) =>
  build(out, { sides: 24, rings: 8, shades: 2, fin: 1.62, panes: 10 }),
);
export const buildStreet = layered((out) =>
  build(out, { sides: 42, rings: 11, shades: 3, fin: 1.37, panes: 19 }),
);
export const buildCloseup = layered((out) =>
  build(out, { sides: 70, rings: 18, shades: 3, fin: 1.08, panes: 28 }),
);
