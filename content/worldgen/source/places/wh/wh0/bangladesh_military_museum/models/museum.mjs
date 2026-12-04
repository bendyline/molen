/** The north arrival, daylight dome and circular annex of the Bangladesh Military Museum. */
import {
  chamferedRectangle,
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

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
  granite: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.78 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.93 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.24, roughness: 0.48 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.32 },
  water: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0.11, roughness: 0.35 },
};
const concrete = rgb('cfc9bc');
const joint = rgb('a29a89');
const granite = rgb('c6bdae');
const shadow = rgb('777a73');
const mullion = rgb('8eabb1');
const recess = rgb('384e57');
const grass = rgb('658163');
const pale = rgb('dad6ca');
const water = rgb('5c9396');
const panes = ['587886', '668b9a', '7299a4', '547383', '618b9b', '6f919b'].map(rgb);

function patch(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function dome(out, detail) {
  const { domeSides: sides, domeRows: rows } = detail;
  const base = 1.2;
  const radius = 18.288;
  const height = 18.288;
  const center = [0, base, 15];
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
      'glass',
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
    'granite',
    [radialRing(0, 19.04, 19.04, sides, [0, 15]), radialRing(base, 19.04, 19.04, sides, [0, 15])],
    granite,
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
    tube(out, 'steel', a, b, detail.domeFrame, mullion, 4);
  }
}

function annularBand(out, detail, radii, elevations, start, span, slot, tint) {
  const cx = -28;
  const cz = -37;
  const segments = detail.arcSteps;
  const at = (i, radius, y) => {
    const angle = ((start + (span * i) / segments) * Math.PI) / 180;
    return [cx + radius * Math.cos(angle), y, cz + radius * Math.sin(angle)];
  };
  for (let i = 0; i < segments; i++) {
    const low = (k) => [at(k, radii[0], elevations[0]), at(k, radii[1], elevations[0])];
    const y = (k) => elevations[1] + (elevations[2] * k) / segments;
    const high = (k) => [at(k, radii[0], y(k)), at(k, radii[1], y(k))];
    patch(out, slot, [high(i)[0], high(i + 1)[0], high(i + 1)[1], high(i)[1]], tint);
    patch(out, slot, [low(i)[1], high(i)[1], high(i + 1)[1], low(i + 1)[1]], tint);
    patch(out, slot, [low(i)[0], low(i + 1)[0], high(i + 1)[0], high(i)[0]], tint);
    if (i === 0) patch(out, slot, [low(i)[0], high(i)[0], high(i)[1], low(i)[1]], tint);
    if (i === segments - 1)
      patch(out, slot, [low(i + 1)[1], high(i + 1)[1], high(i + 1)[0], low(i + 1)[0]], tint);
  }
}

function court(out, detail) {
  annularBand(out, detail, [26, 46], [0, 2.7, 5.5], -103, 247, 'concrete', concrete);
  annularBand(out, detail, [26.7, 45.2], [2.72, 2.79, 5.5], -103, 247, 'roof', grass);
  annularBand(out, detail, [24.7, 26.1], [0, 2.55, 5.5], -103, 247, 'granite', pale);
  const paving = radialRing(0.055, 24.4, 24.4, detail.arcSteps + 10, [-28, -37]);
  loft(out, 'water', [paving.map(([x, , z]) => [x, 0.013, z]), paving], water);
  const terrace = radialRing(0.43, 12.5, 10.5, detail.arcSteps + 10, [-30, -35]);
  loft(out, 'roof', [terrace.map(([x, , z]) => [x, 0.039, z]), terrace], grass);
}

function gallery(out, detail) {
  for (const side of [-1, 1]) {
    const x = side * 43;
    const depth = side < 0 ? 21 : 34;
    const z = side < 0 ? 0 : -1;
    loft(
      out,
      'concrete',
      [
        chamferedRectangle(x, 0, z, 47, depth, 5.5),
        chamferedRectangle(x, 8.3, z, 47, depth, 5.5),
        chamferedRectangle(x, 11.9, z - 4, 42, depth - 2, 5),
      ],
      concrete,
    );
    box(
      out,
      'glass',
      [x - 16.6, 1.2, z + depth / 2],
      [x + 16.6, 6.65, z + depth / 2 + 0.36],
      recess,
    );
    box(
      out,
      'concrete',
      [x - 19.2, 6.7, z + depth / 2 - 0.42],
      [x + 19.2, 7.56, z + depth / 2 + 2.2],
      pale,
    );
    for (let i = 0; i < detail.columns; i++) {
      const q = x - 16 + (32 * i) / (detail.columns - 1);
      box(
        out,
        'concrete',
        [q - 0.27, 0.27, z + depth / 2 + 1.45],
        [q + 0.27, 6.7, z + depth / 2 + 2.02],
        pale,
      );
    }
    if (detail.detail)
      for (let i = 0; i < 13; i++) {
        const q = x - 15 + i * 2.5;
        box(
          out,
          'steel',
          [q - 0.035, 1.24, z + depth / 2 + 0.35],
          [q + 0.035, 6.63, z + depth / 2 + 0.4],
          shadow,
        );
      }
  }
  box(out, 'glass', [-16, 0.47, -6], [16, 6, 3], recess);
  box(out, 'steel', [-17, 5.72, -6.3], [17, 6.23, 4], joint);
}

function arrival(out, detail) {
  const grade = [
    [-59, 0, 20],
    [-59, 0, 38],
    [-45, 0, 58],
    [35, 0, 58],
    [57, 0, 42],
    [57, 0, 20],
  ];
  loft(out, 'granite', [grade, grade.map(([x, , z]) => [x, 0.18, z])], granite);
  box(out, 'water', [-15.8, 0.188, 37.4], [15.8, 0.22, 55.9], water);
  for (const x of [-16.2, 16.2]) {
    box(out, 'granite', [x - 0.29, 0.18, 37], [x + 0.29, 0.35, 56.3], pale);
  }
  box(out, 'granite', [-16.5, 0.18, 55.95], [16.5, 0.35, 56.34], pale);
  for (let s = 0; s < detail.steps; s++) {
    const z = 37.35 - (5.5 * s) / detail.steps;
    const y = 0.18 + (0.95 * (s + 1)) / detail.steps;
    box(out, 'granite', [-21.5, 0.185, z - 2.05], [21.5, y, z], s % 2 ? granite : pale);
  }
}

function build(out, detail) {
  gallery(out, detail);
  court(out, detail);
  arrival(out, detail);
  dome(out, detail);
}

export function buildSkyline(out) {
  build(out, { domeSides: 14, domeRows: 5, domeFrame: 0, arcSteps: 11, columns: 3, steps: 2 });
}

export function buildDistrict(out) {
  build(out, { domeSides: 18, domeRows: 6, domeFrame: 0, arcSteps: 24, columns: 7, steps: 5 });
}

export function buildStreet(out) {
  build(out, { domeSides: 22, domeRows: 7, domeFrame: 0.075, arcSteps: 32, columns: 9, steps: 7 });
}

export function buildCloseup(out) {
  build(out, {
    domeSides: 30,
    domeRows: 9,
    domeFrame: 0.065,
    arcSteps: 48,
    columns: 11,
    steps: 8,
    detail: true,
  });
}
