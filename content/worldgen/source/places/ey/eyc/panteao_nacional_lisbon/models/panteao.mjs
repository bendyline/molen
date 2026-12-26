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
  stoneRecess = [0.52, 0.47, 0.39],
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
// Rendered exterior at the center of the Campo approach is about 44.40 m.
// Local Y zero meets that toe. Retaining masonry continues below the downhill side.
const foundationBottom = -3.85;
const floor = 1.82;
const towerEdge = 23.4;
const towerJoint = 12.14;
const sideWall = [
  [-12.2, 21.05], [-10.1, 19.25], [-7.6, 20.2], [-5.2, 21.9],
  [-2.65, 22.98], [0, 23.31], [2.65, 22.98], [5.2, 21.9],
  [7.6, 20.2], [10.1, 19.25], [12.2, 21.05],
];
const rearWall = [
  [-12.2, 21.25], [-10.2, 19.52], [-8.8, 21.95], [-6.7, 24.62],
  [-4.6, 25.77], [-2.35, 26.54], [0, 26.91], [2.35, 26.54],
  [4.6, 25.77], [6.7, 24.62], [8.8, 21.95], [10.2, 19.52], [12.2, 21.25],
];
const frontWall = [
  [-12.2, 22.07], [-10.45, 20.36], [-9.0, 21.28], [-7.5, 23.55],
  [0, 24.18], [7.5, 23.55], [9.0, 21.28], [10.45, 20.36], [12.2, 22.07],
];
function arm(out, profile, angle, detail) {
  for (let i = 1; i < profile.length; i++) {
    const [x, z] = profile[i - 1];
    const [nextX, nextZ] = profile[i];
    const frontStrip = (slot, low, high, offset, color) =>
      face(out, slot, [[x, low, z + offset], [nextX, low, nextZ + offset],
        [nextX, high, nextZ + offset], [x, high, z + offset]], color, angle);
    frontStrip('plinth', foundationBottom, floor, 0.035, paving);
    frontStrip('stone', floor, 26, 0, beige);
    face(out, 'stone', [[x, 26, z], [nextX, 26, nextZ],
      [nextX, 26, 16.7], [x, 26, 16.7]], beige, angle);
    if (detail) for (const y of [5.2, 19.5, 24.4]) frontStrip('edges', y, y + 0.62, 0.12, light);
  }
}
function portal(out, x, y, w, h, z, detail, angle, taper = 0, tint = shadow) {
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
    tint,
  );
  const n = detail === 2 ? 9 : detail === 1 ? 5 : 3;
  const arc = (i, r, d) => [
    x + r * Math.cos((Math.PI * i) / n),
    spring + r * Math.sin((Math.PI * i) / n),
    z + d,
  ];
  for (let i = 0; i < n; i++) {
    draw('recess', [[x, spring, z], arc(i, rad, 0), arc(i + 1, rad, 0)], tint);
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

function panel(out, slot, x, low, high, width, depth, tint, angle = 0, taper = 0) {
  const a = x - width / 2;
  const b = x + width / 2;
  const top = depth + (high - low) * taper;
  face(out, slot, [[a, low, depth], [b, low, depth], [b, high, top], [a, high, top]], tint, angle);
}

function baroqueFront(out, detail) {
  for (const x of [-5.25, 0, 5.25]) {
    const z = 24.23 - Math.abs(x) * 0.071;
    panel(out, 'recess', x, 15.17, 19.46, 2.1, z + 0.015, shadow);
    if (detail) {
      panel(out, 'recess', x, 21.6, 23.42, 1.61, z + 0.016, shadow);
      panel(out, 'edges', x, 19.49, 19.69, 2.56, z + 0.067, light);
      panel(out, 'edges', x, 15.04, 15.16, 2.39, z + 0.064, light);
    }
  }
  if (!detail) return;
  for (const x of [-17.55, 17.55]) {
    for (const y of [8.1, 19.15]) {
      panel(out, 'recess', x, y, y + 3.54, 1.98, 23.693, shadow);
      panel(out, 'edges', x, y - 0.19, y, 2.48, 23.73, light);
      face(out, 'edges', [[x - 1.26, y + 3.79, 23.744], [x + 1.26, y + 3.79, 23.744],
        [x, y + 4.29, 23.748]], light);
    }
    panel(out, 'edges', x, 13.07, 13.72, 11.1, 23.744, light);
    for (const offset of [-4.51, 4.51])
      panel(out, 'edges', x + offset, 14.03, 24.24, 0.5, 23.794, light);
  }
}

function drumBay(out, detail, angle) {
  portal(out, 0, 28.97, 5.04, 7.12, 14.646, detail, angle, -0.188, stoneRecess);
  panel(out, 'recess', 0, 29.35, 33.46, 1.88, 14.633, shadow, angle, -0.188);
  panel(out, 'edges', 0, 33.53, 33.74, 2.36, 13.849, light, angle, -0.188);
  for (const side of [-1, 1])
    panel(out, 'edges', side * 2.66, 29.0, 33.87, 0.53, 14.69, light, angle, -0.188);
  panel(out, 'recess', 0, 54.64, 56.93, 0.69, 2.231, shadow, angle, -0.128);
}

function pantheon(out, detail) {
  box(out, 'stone', [-16.8, floor, -16.8], [16.8, 26.0, 16.8], beige);
  arm(out, frontWall, 0, detail);
  arm(out, sideWall, Math.PI / 2, detail);
  arm(out, rearWall, Math.PI, detail);
  arm(out, sideWall, (Math.PI * 3) / 2, detail);
  baroqueFront(out, detail);
  box(out, 'stone', [-21.2, 25.8, -21.2], [21.2, 26.34, 21.2], light);
  box(out, 'edges', [-21.38, 25.38, -21.38], [21.38, 26.14, 21.38], light);
  for (const sideX of [-1, 1]) {
    for (const sideZ of [-1, 1]) {
      const [x0, x1] = sideX < 0 ? [-towerEdge, -towerJoint] : [towerJoint, towerEdge];
      const [z0, z1] = sideZ < 0 ? [-22.9, -towerJoint] : [towerJoint, 23.61];
      box(out, 'plinth', [x0, foundationBottom, z0], [x1, floor, z1], paving);
      box(out, 'stone', [x0, floor, z0], [x1, 25.98, z1], beige);
      box(out, 'edges', [x0 - 0.16, 24.57, z0 - 0.16], [x1 + 0.16, 26.46, z1 + 0.16], light);
      box(out, 'stone', [x0 + 0.42, 26.2, z0 + 0.42], [x1 - 0.42, 28.33, z1 - 0.42], beige);
      box(out, 'edges', [x0 + 0.32, 28.1, z0 + 0.32], [x1 - 0.32, 28.61, z1 - 0.32], light);
    }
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
      drumBay(out, a === 0 ? detail : 1, a);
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
  // The portico and its stair occupy the central approach only. Native perimeter paths and
  // the separate public stairs across the forecourt stay in the vector scene.
  box(out, 'plinth', [-11.46, foundationBottom, 23.15], [11.46, floor, 28.76], paving);
  box(out, 'edges', [-10.4, floor, 22.8], [10.4, 12.67, 26.1], beige);
  box(out, 'edges', [-11.4, 11.93, 24.5], [11.4, 12.7, 28.2], light);
  const steps = detail === 2 ? 8 : detail === 1 ? 5 : 3;
  const stepDepth = 4.42 / steps;
  for (let i = 0; i < steps; i++) {
    const z = 28.73 + i * stepDepth;
    const rise = (floor * (steps - i - 1)) / steps;
    box(out, 'plinth', [-11.58, foundationBottom, z], [11.58, 0.08 + rise, z + stepDepth], paving);
  }
  for (const x of [-6.85, 0, 6.85])
    portal(out, x, 1.83, x === 0 ? 4.2 : 2.9, x === 0 ? 8.7 : 6.9, 26.14, detail, 0);
  if (detail) {
    for (const x of [-9.5, -3.55, 3.55, 9.5]) {
      tube(out, 'edges', [x, 1.85, 27.24], [x, 11.94, 27.24], 0.4, light, detail === 2 ? 9 : 6);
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
