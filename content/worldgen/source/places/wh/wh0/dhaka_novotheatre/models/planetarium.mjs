import {
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.82 },
  granite: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  blue: { slot: 'roof', graph: 'metal_painted', metallic: 0.27, roughness: 0.47 },
  frame: { slot: 'trim', graph: 'metal_stainless', metallic: 0.28, roughness: 0.44 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.19, roughness: 0.32 },
};
const limestone = rgb('d6d3c6');
const pale = rgb('e2dfd3');
const granite = rgb('bab3a4');
const dark = rgb('48616b');
const trim = rgb('929d9b');
const mullion = rgb('9ebcc4');
const roof = rgb('b0b7b5');
const panes = ['47788f', '548ba1', '6297b0', '467f97', '588da7', '5788a0'].map(rgb);

function dome(out, detail) {
  const { domeSides: sides, domeRows: rows } = detail;
  const base = 8.9;
  const radius = 15.5;
  const height = 15.5;
  const center = [-3, base, -2];
  const at = (row, col) => {
    if (row === rows) return [center[0], base + height, center[2]];
    const p = ((row / rows) * Math.PI) / 2;
    const a = ((col + (row % 2) / 2) / sides) * Math.PI * 2;
    return [
      center[0] + Math.cos(a) * Math.cos(p) * radius,
      base + Math.sin(p) * height,
      center[2] + Math.sin(a) * Math.cos(p) * radius,
    ];
  };
  const trim = new Map();
  function triangle(points, row, col, shift) {
    let n = normalFor(...points);
    if (n.reduce((dot, v, i) => dot + v * (points[0][i] - center[i]), 0) < 0) {
      points = [points[0], points[2], points[1]];
      n = n.map((value) => -value);
    }
    out.addTriangle(
      'blue',
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      panes[(row * 3 + col * 7 + shift) % panes.length],
    );
    if (!detail.domeFrame) return;
    for (let i = 0; i < 3; i++) {
      const endpoints = [points[i], points[(i + 1) % 3]];
      const key = endpoints
        .map((p) => p.map((v) => v.toFixed(4)).join(','))
        .sort()
        .join('|');
      trim.set(key, endpoints);
    }
  }
  loft(
    out,
    'concrete',
    [
      radialRing(0, 16.2, 16.2, sides, [-3, -2]),
      radialRing(base - 0.35, 16.2, 16.2, sides, [-3, -2]),
      radialRing(base, 15.7, 15.7, sides, [-3, -2]),
    ],
    limestone,
  );
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < sides; col++) {
      const a = at(row, col);
      const b = at(row, col + 1);
      if (row === rows - 1) {
        triangle([a, b, at(rows, col)], row, col, 0);
        continue;
      }
      const c = at(row + 1, col);
      const d = at(row + 1, col + 1);
      if (row % 2 === 0) {
        triangle([a, b, c], row, col, 0);
        triangle([b, d, c], row, col, 1);
      } else {
        triangle([a, b, d], row, col, 0);
        triangle([a, d, c], row, col, 1);
      }
    }
  for (const [a, b] of trim.values()) {
    tube(out, 'frame', a, b, detail.domeFrame, mullion, 4);
  }
}

function wing(out, side, detail) {
  const x = side === -1 ? -33.8 : 28.7;
  const width = side === -1 ? 31.7 : 26.1;
  const depth = side === -1 ? 33 : 30.5;
  const z = side === -1 ? 0.2 : -0.1;
  const spring = side === -1 ? 7.9 : 9.1;
  loft(
    out,
    'concrete',
    [
      chamferedRectangle(x, 0, z, width, depth, 3.6),
      chamferedRectangle(x, spring, z, width, depth, 3.6),
    ],
    limestone,
  );
  loft(
    out,
    'roof',
    [
      chamferedRectangle(x, spring - 0.08, z + 0.6, width + 2.6, depth + 3.0, 3.6),
      chamferedRectangle(x, spring + 0.55, z + 0.6, width + 2.6, depth + 3.0, 3.6),
    ],
    roof,
  );
  const front = z + depth / 2;
  const left = x - width * 0.37;
  const right = x + width * 0.37;
  box(out, 'glass', [left, 0.8, front], [right, spring - 0.9, front + 0.15], dark);
  box(
    out,
    'concrete',
    [x - width * 0.46, spring * 0.53, front - 0.05],
    [x + width * 0.46, spring * 0.53 + 0.27, front + 0.38],
    pale,
  );
  for (let i = 0; i < detail.panes; i++) {
    const xi = left + ((right - left) * i) / (detail.panes - 1);
    box(
      out,
      'frame',
      [xi - 0.068, 0.8, front + 0.14],
      [xi + 0.068, spring - 0.9, front + 0.22],
      trim,
    );
  }
}

function entry(out, detail) {
  const platform = [
    [-35, 0, 14],
    [-34, 0, 39],
    [-27, 0, 45],
    [38, 0, 45],
    [45, 0, 39],
    [45, 0, 14],
  ];
  loft(out, 'granite', [platform, platform.map(([x, , z]) => [x, 0.26, z])], granite);
  for (let i = 0; i < detail.stairs; i++) {
    const run = (4.3 * i) / detail.stairs;
    const rise = (1.48 * (i + 1)) / detail.stairs;
    box(
      out,
      'granite',
      [-20.8, 0.245, 17],
      [24.7, 0.26 + rise, 36.7 - run],
      i % 2 ? granite : limestone,
    );
  }
  box(out, 'glass', [-18.8, 1.73, 11.6], [14.4, 7.45, 18.65], dark);
  box(out, 'concrete', [-19.5, 7.31, 11.3], [15.2, 7.92, 19.2], limestone);
  const canopy = [
    [-14, 16.25, 9],
    [-21.6, 16.25, 30.9],
    [1.8, 16.25, 33.6],
    [24.6, 16.25, 24.9],
    [22.4, 16.25, 12.5],
  ];
  loft(out, 'concrete', [canopy, canopy.map(([x, y, z]) => [x, y + 0.54, z])], pale);
  loft(
    out,
    'roof',
    [
      canopy.map(([x, y, z]) => [x * 0.985, y + 0.545, z * 0.985 + 0.24]),
      canopy.map(([x, y, z]) => [x * 0.985, y + 0.66, z * 0.985 + 0.24]),
    ],
    roof,
  );
  for (const x of [-13, -8.3, 10.6, 15.1]) {
    const z = x < 0 ? 24.9 : 24.0;
    tube(
      out,
      'concrete',
      [x, 1.74, z],
      [x, 16.3, z],
      x === -13 || x === 15.1 ? 0.58 : 0.45,
      pale,
      detail.columnSides,
    );
  }
  loft(
    out,
    'concrete',
    [
      chamferedRectangle(20.9, 0, 10.9, 10.1, 14.7, 0.85),
      chamferedRectangle(21.4, 12.5, 10.3, 10.9, 14.2, 0.82),
      chamferedRectangle(23.6, 23.15, 7.7, 9.3, 12.3, 0.68),
    ],
    limestone,
  );
  loft(
    out,
    'glass',
    [
      chamferedRectangle(21.1, 9.1, 17.1, 5.05, 1.22, 0.24),
      chamferedRectangle(23.6, 22.7, 13.85, 4.55, 0.87, 0.2),
    ],
    dark,
  );
}

function build(out, detail) {
  wing(out, -1, detail);
  wing(out, 1, detail);
  entry(out, detail);
  dome(out, detail);
}

export function buildSkyline(out) {
  build(out, { domeSides: 12, domeRows: 5, domeFrame: 0, columnSides: 4, stairs: 2, panes: 2 });
}

export function buildDistrict(out) {
  build(out, { domeSides: 18, domeRows: 6, domeFrame: 0, columnSides: 6, stairs: 4, panes: 7 });
}

export function buildStreet(out) {
  build(out, {
    domeSides: 22,
    domeRows: 7,
    domeFrame: 0.065,
    columnSides: 8,
    stairs: 6,
    panes: 12,
  });
}

export function buildCloseup(out) {
  build(out, {
    domeSides: 28,
    domeRows: 9,
    domeFrame: 0.055,
    columnSides: 12,
    stairs: 8,
    panes: 17,
  });
}
