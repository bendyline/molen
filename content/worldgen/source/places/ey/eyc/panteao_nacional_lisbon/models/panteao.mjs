import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.86, metallic: 0 },
  edges: { graph: 'stone_limestone', slot: 'trim', roughness: 0.78, metallic: 0 },
  plinth: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  slate: { graph: 'stone_limestone', slot: 'roof', roughness: 0.85, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.1 },
  recess: {
    localRef: 'palette:#ffffff',
    name: 'shadowed portal and drum windows',
    slot: 'window',
    roughness: 0.62,
    metallic: 0,
  },
};
const beige = [0.79, 0.72, 0.59],
  light = [0.89, 0.85, 0.72],
  shadow = [0.28, 0.29, 0.25],
  roof = [0.73, 0.73, 0.67],
  paving = [0.62, 0.57, 0.49];
function turn([x, y, z], a) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [x * c + z * s, y, z * c - x * s];
}
function face(out, slot, pts, color, angle = 0) {
  const p = pts.map((v) => turn(v, angle)),
    normal = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  else quad(out, slot, p, normal, color);
}
function circle(y, r, n, phase = Math.PI / n) {
  return Array.from({ length: n }, (_, i) => {
    const a = phase + (i * Math.PI * 2) / n;
    return [r * Math.sin(a), y, r * Math.cos(a)];
  });
}
function ring(out, slot, rows, n, color) {
  loft(
    out,
    slot,
    rows.map(([y, r]) => circle(y, r, n)),
    color,
  );
}
function arm(out, angle, detail) {
  const n = detail === 2 ? 10 : 5;
  for (let i = 0; i < n; i++) {
    const x = -14.4 + (28.8 * i) / n,
      x2 = -14.4 + (28.8 * (i + 1)) / n;
    const z = 20.5 - 2.52 * (1 - (x / 14.4) * (x / 14.4));
    const z2 = 20.5 - 2.52 * (1 - (x2 / 14.4) * (x2 / 14.4));
    face(
      out,
      'stone',
      [
        [x, 1.82, z],
        [x2, 1.82, z2],
        [x2, 26.0, z2],
        [x, 26.0, z],
      ],
      beige,
      angle,
    );
    for (const y of [5.2, 19.5, 24.4]) {
      face(
        out,
        'edges',
        [
          [x, y, z + 0.12],
          [x2, y, z2 + 0.12],
          [x2, y + 0.62, z2 + 0.12],
          [x, y + 0.62, z + 0.12],
        ],
        light,
        angle,
      );
    }
  }
}
function portal(out, x, y, w, h, z, detail, angle, taper = 0) {
  const rad = w / 2,
    spring = y + h - rad;
  const draw = (slot, p, color) =>
    face(
      out,
      slot,
      p.map(([x, py, z]) => [x, py, z + (py - y) * taper]),
      color,
      angle,
    );
  draw(
    'recess',
    [
      [x - rad, y, z],
      [x + rad, y, z],
      [x + rad, spring, z],
      [x - rad, spring, z],
    ],
    shadow,
  );
  const n = detail === 2 ? 9 : 5;
  const arc = (i, r, d) => [
    x + r * Math.cos((Math.PI * i) / n),
    spring + r * Math.sin((Math.PI * i) / n),
    z + d,
  ];
  for (let i = 0; i < n; i++) {
    draw('recess', [[x, spring, z], arc(i, rad, 0), arc(i + 1, rad, 0)], shadow);
    draw(
      'edges',
      [
        arc(i, rad, 0.055),
        arc(i, rad + 0.34, 0.08),
        arc(i + 1, rad + 0.34, 0.08),
        arc(i + 1, rad, 0.055),
      ],
      light,
    );
  }
}
function pantheon(out, detail) {
  box(out, 'plinth', [-27.4, 0, -24.2], [27.4, 1.82, 26.25], paving);
  box(out, 'stone', [-16.8, 1.8, -16.8], [16.8, 26.0, 16.8], beige);
  for (let i = 0; i < 4; i++) arm(out, (i * Math.PI) / 2, detail);
  box(out, 'stone', [-21.2, 25.8, -21.2], [21.2, 26.34, 21.2], light);
  box(out, 'edges', [-21.38, 25.38, -21.38], [21.38, 26.14, 21.38], light);
  for (const x of [-18.3, 18.3])
    for (const z of [-18.3, 18.3]) {
      box(out, 'stone', [x - 3.82, 1.8, z - 3.82], [x + 3.82, 25.98, z + 3.82], beige);
      box(out, 'edges', [x - 4.02, 24.57, z - 4.02], [x + 4.02, 26.46, z + 4.02], light);
      box(out, 'stone', [x - 3.56, 26.2, z - 3.56], [x + 3.56, 28.33, z + 3.56], beige);
      box(out, 'edges', [x - 3.68, 28.1, z - 3.68], [x + 3.68, 28.61, z + 3.68], light);
    }
  ring(
    out,
    'stone',
    [
      [26.0, 16.1],
      [27.4, 16.1],
      [37.5, 14.05],
      [38.32, 14.3],
    ],
    8,
    beige,
  );
  ring(
    out,
    'edges',
    [
      [36.2, 14.37],
      [36.64, 14.42],
      [37.1, 14.18],
    ],
    8,
    light,
  );
  const d = [
    [37.93, 12.95],
    [39.01, 13.05],
    [41.67, 12.66],
    [44.86, 11.56],
    [47.78, 9.85],
    [50.62, 7.48],
    [52.95, 4.56],
    [54.1, 2.26],
  ];
  const n = [16, 24, 48][detail];
  const shape = detail === 0 ? d.filter((_, i) => i === 0 || i === 2 || i === 4 || i === 7) : d;
  ring(out, 'slate', shape, n, roof);
  ring(
    out,
    'edges',
    [
      [53.95, 2.1],
      [54.29, 2.28],
      [57.1, 1.92],
      [57.71, 2.17],
      [58.28, 1.71],
      [59.29, 0.53],
      [59.55, 0.22],
    ],
    detail ? 16 : 8,
    light,
  );
  tube(out, 'iron', [0, 59.49, 0], [0, 61.01, 0], 0.092, shadow, 5);
  if (detail) {
    tube(out, 'iron', [-0.37, 60.63, 0], [0.37, 60.63, 0], 0.079, shadow, 5);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      portal(out, 0, 29.61, 2.63, 4.92, 14.48, a === 0 ? detail : 1, a, -0.188);
      if (detail === 2)
        for (let j = 1; j < d.length; j++) {
          const [ya, ra] = d[j - 1],
            [yb, rb] = d[j];
          tube(
            out,
            'edges',
            turn([0, ya, ra + 0.018], a),
            turn([0, yb, rb + 0.018], a),
            0.085,
            light,
            4,
          );
        }
    }
  }
  box(out, 'edges', [-11.4, 1.8, 17.8], [11.4, 12.67, 24.43], beige);
  box(out, 'edges', [-12.06, 11.93, 23.9], [12.06, 12.7, 24.96], light);
  const steps = detail === 2 ? 8 : 3;
  for (let i = 0; i < steps; i++) {
    const z = 26.11 + (i * 4.73) / steps;
    box(
      out,
      'plinth',
      [-12.6, 0, z],
      [12.6, (1.82 * (steps - i)) / steps, z + 4.73 / steps],
      paving,
    );
  }
  if (detail) {
    for (const x of [-7.2, 0, 7.2])
      portal(out, x, 1.83, x === 0 ? 4.2 : 2.9, x === 0 ? 8.7 : 6.9, 24.47, detail, 0);
    for (const x of [-10.1, -3.78, 3.78, 10.1]) {
      tube(out, 'edges', [x, 1.85, 24.56], [x, 11.94, 24.56], 0.36, light, detail === 2 ? 9 : 6);
    }
  }
}
export function buildMaster(out) {
  pantheon(out, 2);
}
export function buildDistrict(out) {
  pantheon(out, 1);
}
export function buildSkyline(out) {
  pantheon(out, 0);
}
