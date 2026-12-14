/** The original 2015 assembly seat, with its two open courts and circular exterior arcade. */
import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';

export const surfaces = {
  outer: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  edge: { slot: 'trim', graph: 'stone_marble', roughness: 0.69 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.24, roughness: 0.73 },
  cap: { slot: 'roof', graph: 'membrane', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.21, roughness: 0.43 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
};
const clay = rgb('84483f');
const shade = rgb('76423a');
const copper = rgb('843f40');
const cream = rgb('e0d1b0');
const pale = rgb('e9dabd');
const step = rgb('a59d8b');
const roof = rgb('686b62');
const pane = rgb('38494c');
const rings = [
  [
    [-60.768, -57.085],
    [-60.768, -19.279],
    [-72.903, -19.541],
    [-72.987, -11.131],
    [-78.763, -11.137],
    [-78.763, -7.691],
    [-83.213, -7.783],
    [-83.357, -0.275],
    [-78.738, -0.191],
    [-78.727, 4.256],
    [-73.039, 4.242],
    [-73.05, 10.873],
    [-60.823, 10.852],
    [-60.883, 43.83],
    [-41.645, 43.872],
    [-40.706, 11.182],
    [-39.237, 11.22],
    [-39.055, 3.737],
    [-29.919, 3.961],
    [-28.421, 8.299],
    [-25.767, 15.842],
    [-19.181, 23.18],
    [-10.599, 28.03],
    [-0.907, 29.865],
    [8.864, 28.494],
    [17.681, 24.075],
    [24.611, 17.05],
    [28.932, 8.186],
    [46.756, 7.882],
    [46.958, 19.41],
    [67.875, 19.05],
    [67.21, -13.023],
    [60.638, -32.442],
    [48.811, -47.033],
    [35.788, -56.766],
    [18.734, -63.447],
    [-0.012, -65.758],
    [-17.942, -63.782],
    [-30.944, -57.857],
    [-41.777, -50.605],
    [-41.489, -57.087],
  ],
  [
    [-39.322, -4.556],
    [-29.48, -4.283],
    [-28.259, -10.433],
    [-23.612, -18.475],
    [-16.725, -24.706],
    [-8.256, -28.503],
    [-5.532, -28.812],
    [-4.923, -49.947],
    [-15.964, -47.157],
    [-24.073, -42.664],
    [-31.266, -37.05],
    [-38.765, -29.156],
  ],
  [
    [47.497, -1.376],
    [28.614, -2.06],
    [28.326, -7.817],
    [24.448, -16.256],
    [18.15, -23.089],
    [10.071, -27.66],
    [0.97, -29.524],
    [1.239, -50.186],
    [10.154, -49.27],
    [19.577, -46.83],
    [27.799, -42.582],
    [35.431, -36.699],
    [42.491, -29.491],
    [47.767, -20.303],
    [48.22, -10.617],
  ],
];
const lowFoot = -6.15;
const deckY = 0.74;
const roofY = 22.45;
const topDome = 53.3;

function sheet(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}
function mass(out, slot, levels, vertices, tint) {
  loft(
    out,
    slot,
    levels.map(([y, r]) => radialRing(y, r, r, vertices)),
    tint,
  );
}
const radial = (angle, radius, y) => [radius * Math.sin(angle), y, radius * Math.cos(angle)];
function cap(out, slot, outer, holes, y, color) {
  const mesh = new MeshBufferBuilder(),
    up = [0, 1, 0],
    ref = 'palette:#ffffff';
  if (
    !mesh.addCap(
      'roof',
      ref,
      outer,
      holes,
      () => y,
      up,
      ([x, z]) => [x, z],
      color,
    )
  )
    throw new Error('Could not triangulate the wing roof around the two courtyards');
  const { indices, positions } = mesh.finalize();
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = Array.from(indices.slice(i, i + 3), (j) =>
      Array.from(positions.slice(j * 3, j * 3 + 3)),
    );
    out.addTriangle(
      slot,
      ref,
      triangle,
      up,
      triangle.map(([x, , z]) => [x, z]),
      color,
    );
  }
}

function windows(out, level, pts, band, outward, center) {
  const [a, b] = pts;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (d < 4.2) return;
  const n = Math.max(1, Math.round(d / (level === 1 ? 8.6 : 4.7)));
  const ux = (b[0] - a[0]) / d,
    uz = (b[1] - a[1]) / d;
  const vertical = (y) => [y, y + band[1]];
  const point = (dist, y, extra = 0) => [
    a[0] + ux * dist + outward[0] * (0.09 + extra),
    y,
    a[1] + uz * dist + outward[1] * (0.09 + extra),
  ];
  for (let i = 0; i < n; i++) {
    const x = (d * (i + 0.5)) / n;
    const w = center ? 0.8 : Math.min(0.95, (d / n) * 0.26);
    const [y, h] = vertical(band[0]);
    const points = [point(x - w, y), point(x + w, y), point(x + w, h), point(x - w, h)];
    sheet(out, 'glass', points, pane);
    if (level === 3)
      beamPath(
        out,
        'edge',
        [
          point(x - w, y, 0.018),
          point(x - w, h, 0.018),
          point(x + w, h, 0.018),
          point(x + w, y, 0.018),
        ],
        0.105,
        0.13,
        cream,
      );
    if (level === 2) {
      for (const [a, b] of [
        [x - w - 0.095, x - w + 0.03],
        [x + w - 0.03, x + w + 0.095],
      ])
        sheet(
          out,
          'edge',
          [point(a, y, 0.04), point(b, y, 0.04), point(b, h, 0.04), point(a, h, 0.04)],
          cream,
        );
      sheet(
        out,
        'edge',
        [
          point(x - w - 0.092, h - 0.035, 0.04),
          point(x + w + 0.092, h - 0.035, 0.04),
          point(x + w + 0.092, h + 0.095, 0.04),
          point(x - w - 0.092, h + 0.095, 0.04),
        ],
        cream,
      );
    }
  }
}

function wings(out, detail) {
  const [outline, ...courts] = rings;
  for (const [ri, source] of rings.entries()) {
    const signed = source.reduce((sum, [x, z], i) => {
      const b = source[(i + 1) % source.length];
      return sum + x * b[1] - z * b[0];
    }, 0);
    const forward = signed < 0 === (ri === 0);
    for (let i = 0; i < source.length; i++) {
      const pair = [source[i], source[(i + 1) % source.length]];
      const [a, b] = forward ? pair : [...pair].reverse();
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const outward = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
      const surface = (h, point, shift = 0) => [
        point[0] + outward[0] * shift,
        h,
        point[1] + outward[1] * shift,
      ];
      const panel = (lo, hi, slot, color, shift = 0) =>
        sheet(
          out,
          slot,
          [
            surface(lo, a, shift),
            surface(lo, b, shift),
            surface(hi, b, shift),
            surface(hi, a, shift),
          ],
          color,
        );
      if (detail || ri === 0) panel(lowFoot, deckY, 'base', step);
      if (ri === 0 && i >= 18 && i <= 26) continue;
      panel(deckY - 0.03, roofY, 'outer', i % 3 === 0 ? shade : clay);
      const bands = detail
        ? [
            [4.4, 4.78],
            [9.95, 10.35],
            [15.96, 16.42],
            [21.35, roofY],
          ]
        : [[21.42, roofY]];
      for (const [lo, hi] of bands) panel(lo, hi, 'edge', cream, 0.075);
      if (detail) {
        for (const band of [
          [1.04, 3.0],
          [5.37, 3.42],
          [11.07, 3.32],
          [17.13, 3.3],
        ])
          windows(out, detail, [a, b], band, outward, ri !== 0);
        if (detail > 1 && d > 5.2) {
          const n = Math.ceil(d / 7.8);
          for (let j = 0; j < n; j++) {
            const t = (j + 0.09) / n,
              x = a[0] + (b[0] - a[0]) * t,
              z = a[1] + (b[1] - a[1]) * t;
            beamPath(
              out,
              'edge',
              [
                [x + outward[0] * 0.12, 4.75, z + outward[1] * 0.12],
                [x + outward[0] * 0.12, 21.38, z + outward[1] * 0.12],
              ],
              0.41,
              0.22,
              cream,
            );
          }
        }
      }
      if (ri === 0 && i === 13) {
        const x = (a[0] + b[0]) / 2;
        const z = (a[1] + b[1]) / 2;
        box(out, 'edge', [x - 2.85, deckY, z + 0.04], [x + 2.85, 7.64, z + 0.46], pale);
        box(out, 'glass', [x - 2.32, deckY, z + 0.43], [x + 2.32, 7.08, z + 0.5], pane);
      }
    }
  }
  cap(out, 'cap', outline, courts, roofY, roof);
}

function rotunda(out, detail) {
  const sides = [10, 21, 32, 40][detail];
  mass(
    out,
    'outer',
    [
      [deckY, 27.48],
      [11.2, 27.48],
      [23.4, 26.18],
    ],
    sides,
    clay,
  );
  mass(
    out,
    'edge',
    [
      [9.56, 30.15],
      [10.92, 30.15],
      [11.64, 29.14],
    ],
    sides,
    cream,
  );
  mass(
    out,
    'edge',
    [
      [21.35, 29.36],
      [22.33, 29.36],
      [23.11, 28.51],
    ],
    sides,
    pale,
  );
  mass(
    out,
    'outer',
    [
      [22.24, 27.14],
      [23.16, 25.36],
      [25.89, 22.43],
    ],
    sides,
    shade,
  );
  mass(
    out,
    'edge',
    [
      [25.56, 23.11],
      [26.08, 22.75],
      [26.44, 21.45],
    ],
    sides,
    cream,
  );
  const columns = [9, 13, 15, 15][detail];
  const limit = 1.42;
  const angle = (i) => -limit + (i * limit * 2) / (columns - 1);
  for (let i = 0; i < columns; i++) {
    const a = angle(i);
    if (detail === 0) {
      const [x, , z] = radial(a, 29.31, 0);
      box(out, 'edge', [x - 0.39, deckY, z - 0.39], [x + 0.39, 9.7, z + 0.39], pale);
      continue;
    }
    tube(
      out,
      'edge',
      radial(a, 29.38, deckY),
      radial(a, 29.38, 9.67),
      0.55,
      pale,
      detail > 1 ? 8 : 4,
    );
    tube(
      out,
      'edge',
      radial(a, 28.68, 11.26),
      radial(a, 28.68, 21.58),
      0.49,
      cream,
      detail > 1 ? 8 : 4,
    );
    if (i === columns - 1) continue;
    const mid = (a + angle(i + 1)) / 2,
      spread = (angle(i + 1) - a) * 0.39;
    const y = 7.23,
      h = 2.38,
      segments = detail > 1 ? 7 : 4;
    const arch = Array.from({ length: segments + 1 }, (_, j) => {
      const t = (j / segments) * Math.PI;
      return radial(mid - spread * Math.cos(t), 29.41, y + h * Math.sin(t));
    });
    const lower = radial(mid - spread, 29.41, 4.43),
      upper = radial(mid + spread, 29.41, 4.43);
    if (detail > 1) beamPath(out, 'edge', [lower, ...arch, upper], 0.21, 0.18, cream);
    else
      for (let j = 0; j < arch.length - 1; j++) {
        const [a, b] = [arch[j], arch[j + 1]];
        sheet(out, 'edge', [a, b, [b[0], b[1] + 0.27, b[2]], [a[0], a[1] + 0.27, a[2]]], cream);
      }
    const lowerPane = Array.from({ length: segments + 1 }, (_, j) => {
      const t = (j / segments) * Math.PI;
      const angle = mid - spread * 0.78 * Math.cos(t);
      return [radial(angle, 27.82, deckY + 0.41), radial(angle, 27.82, 6.1 + 2.24 * Math.sin(t))];
    });
    for (let j = 0; j < segments; j++) {
      const [baseA, topA] = lowerPane[j],
        [baseB, topB] = lowerPane[j + 1];
      sheet(out, 'glass', [baseA, baseB, topB, topA], pane);
    }
    if (detail === 3) {
      const glassArc = lowerPane.map(([, p]) => p);
      beamPath(out, 'edge', [lowerPane[0][0], ...glassArc, lowerPane.at(-1)[0]], 0.105, 0.12, pale);
      beamPath(
        out,
        'edge',
        [radial(mid, 27.87, deckY + 0.41), radial(mid, 27.87, 8.3)],
        0.13,
        0.14,
        pale,
      );
    }
    const narrow = spread * 0.73;
    const bottom = (t) => radial(t, 27.68, 11.84);
    const top = (t) => radial(t, 26.77, 20.72);
    sheet(
      out,
      'glass',
      [bottom(mid - narrow), bottom(mid + narrow), top(mid + narrow), top(mid - narrow)],
      pane,
    );
    if (detail > 1) {
      beamPath(
        out,
        'edge',
        [bottom(mid - narrow), top(mid - narrow), top(mid + narrow), bottom(mid + narrow)],
        0.11,
        0.12,
        pale,
      );
      for (let j = 1; j < 5; j++) {
        const t = j / 5,
          y = 11.84 + (20.72 - 11.84) * t,
          r = 27.73 + (26.82 - 27.73) * t;
        sheet(
          out,
          'edge',
          [
            radial(mid - narrow, r, y),
            radial(mid + narrow, r, y),
            radial(mid + narrow, r, y + 0.1),
            radial(mid - narrow, r, y + 0.1),
          ],
          cream,
        );
      }
    }
  }
  if (detail > 0) {
    const count = detail === 1 ? 22 : 35;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const span = 1.92 / count;
      sheet(
        out,
        'glass',
        [
          radial(a - span, 25.28, 23.45),
          radial(a + span, 25.28, 23.45),
          radial(a + span, 23.47, 25.05),
          radial(a - span, 23.47, 25.05),
        ],
        pane,
      );
      if (detail > 1) {
        beamPath(
          out,
          'edge',
          [radial(a - span, 25.29, 23.45), radial(a - span, 23.48, 25.05)],
          0.16,
          0.16,
          cream,
        );
      }
    }
  }
  // Low concentric steps follow the arc of the original rotunda entrance.
  const arcSteps = [false, true, true, true][detail];
  const radians = 0.58;
  const stairCount = arcSteps ? 4 : 1;
  for (let i = 0; i < stairCount; i++) {
    const y = (deckY * (i + 1)) / stairCount;
    const r = 32.3 - (i * 2.16) / stairCount;
    const inner = 29.13;
    const n = detail ? 16 : 8;
    for (let j = 0; j < n; j++) {
      const a = -radians + (j * 2 * radians) / n,
        b = -radians + ((j + 1) * 2 * radians) / n;
      sheet(
        out,
        'base',
        [radial(a, r, y), radial(b, r, y), radial(b, inner, y), radial(a, inner, y)],
        step,
      );
      sheet(
        out,
        'base',
        [
          radial(a, r, y - deckY / stairCount),
          radial(b, r, y - deckY / stairCount),
          radial(b, r, y),
          radial(a, r, y),
        ],
        cream,
      );
    }
  }
}

function dome(out, detail) {
  const rows = [4, 7, 10, 13][detail],
    sides = [12, 21, 32, 44][detail];
  const base = 26.2,
    rise = 22.8;
  const levels = Array.from({ length: rows }, (_, j) => {
    const a = ((j / rows) * Math.PI) / 2;
    return [base + rise * Math.sin(a), 21 * Math.cos(a)];
  });
  levels.push([49, 0.96]);
  mass(out, 'roof', levels, sides, copper);
  mass(
    out,
    'outer',
    [
      [48.83, 2.24],
      [51.68, 2.24],
    ],
    [6, 8, 10, 14][detail],
    shade,
  );
  mass(
    out,
    'edge',
    [
      [51.64, 2.52],
      [52.42, 2.52],
      [topDome, 0.62],
    ],
    [6, 8, 10, 14][detail],
    pale,
  );
  if (detail > 1)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      beamPath(out, 'edge', [radial(a, 2.2, 49.03), radial(a, 2.2, 51.72)], 0.27, 0.28, pale);
    }
  const ribs = [0, 8, 14, 18][detail];
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * 2 * Math.PI;
    const path = levels.map(([y, r]) => radial(a, r + 0.044, y + 0.026));
    beamPath(out, 'edge', path, 0.19, 0.2, pale);
  }
}

function build(out, detail) {
  wings(out, detail);
  rotunda(out, detail);
  dome(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
