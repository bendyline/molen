/** Arfa Karim Tower, concave road podium and the original integrated parking volume. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { garageOutline, podiumOutline, towerOutline } from './alignment.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  aluminum: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.18 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.37, metallic: 0.18 },
};

const curtain = [0.318, 0.488, 0.51];
const dark = [0.236, 0.306, 0.306];
const pale = [0.805, 0.814, 0.78];
const screen = [0.66, 0.675, 0.644];
const roof = [0.507, 0.518, 0.489];
const foundation = [0.615, 0.6, 0.56];
const tint = (color, amount) => color.map((v) => v * amount);
const blend = (a, b, f) => a.map((value, i) => value + (b[i] - value) * f);
function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}
function rings(outline, subdivide) {
  if (subdivide === 1) return outline;
  return outline.flatMap((a, i) =>
    Array.from({ length: subdivide }, (_, j) =>
      blend(a, outline[(i + 1) % outline.length], j / subdivide),
    ),
  );
}
const point = ([x, z], y, scale = 1) => [x * scale, y, z * scale];
function facade(out, slot, a, b, lowA, lowB, highA, highB, color, scale = 1) {
  panel(
    out,
    slot,
    [
      point(a, lowA, scale),
      point(b, lowB, scale),
      point(b, highB, scale),
      point(a, highA, scale),
    ],
    color,
  );
}
function roofDeck(out, outline, y, center, color, scale = 1) {
  for (const [i, a] of outline.entries()) {
    const points = [
      point(center, y, scale),
      point(a, y, scale),
      point(outline[(i + 1) % outline.length], y, scale),
    ];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      points.map(([x, , z]) => [x, z]),
      color,
    );
  }
}

function tower(out, tier) {
  const skyline = tier === 'skyline',
    master = tier === 'master';
  const ring = rings(towerOutline, master ? 2 : 1);
  const floors = master ? 17 : skyline ? 4 : 9;
  const tallEnd = (x, z) =>
    Math.max(
      0,
      Math.min(
        1,
        ((x + 24.379) * 49.644 + (27.239 - z) * 54.649) / (49.644 * 49.644 + 54.649 * 54.649),
      ),
    );
  const trimY = ([x, z]) => 92.25 + 5.6 * tallEnd(x, z);
  const screenY = ([x, z]) => 97.85 + 8.15 * tallEnd(x, z);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    facade(out, 'stone', a, b, -6.9, -6.9, 3.25, 3.25, foundation);
    for (let j = 0; j < floors; j++) {
      const low = 3.25 + (86 * j) / floors,
        high = 3.25 + (86 * (j + 1)) / floors;
      const split = high - (high - low) * 0.28;
      const color = tint(curtain, 0.84 + ((i * 3 + j * 7) % 12) * 0.028);
      facade(out, 'glass', a, b, low, low, split, split, color, 0.995);
      facade(out, 'aluminum', a, b, split, split, high, high, pale, 1.001);
    }
    const va = trimY(a),
      vb = trimY(b);
    facade(out, 'aluminum', a, b, 89.25, 89.25, va, vb, pale, 1.006);
    const ta = screenY(a),
      tb = screenY(b);
    const rails = master ? 9 : skyline ? 2 : 5;
    // The crown is an inclined metal screen above a lower equipment deck.
    // Fine blades preserve its light silhouette and the opening remains visible aboveboard.
    for (let wave = 1; wave <= rails; wave++) {
      const t = wave / rails;
      const yA = va + (ta - va) * t,
        yB = vb + (tb - vb) * t;
      const thickness = skyline ? 0.32 : 0.16;
      facade(out, 'aluminum', a, b, yA - thickness, yB - thickness, yA, yB, screen, 1.004);
      if (!skyline)
        panel(
          out,
          'aluminum',
          [
            point(b, yB - thickness, 1.002),
            point(a, yA - thickness, 1.002),
            point(a, yA, 1.002),
            point(b, yB, 1.002),
          ],
          screen,
        );
    }
    if (!skyline || i % 2 === 0) {
      const [x, z] = a;
      box(out, 'aluminum', [x - 0.14, va - 0.15, z - 0.14], [x + 0.14, ta, z + 0.14], screen);
    }
    if (master && i % 2 === 0) {
      const [x, z] = a;
      beam(
        out,
        'aluminum',
        [x * 1.001, 3.7, z * 1.001],
        [x * 1.001, 89.3, z * 1.001],
        0.115,
        0.12,
        screen,
      );
    }
  }
  roofDeck(out, ring, 93.91, [0, 0], roof, 0.977);
  box(out, 'stone', [-7.2, 93.9, -9.3], [8.7, 97.43, 7.5], foundation);
  box(out, 'roof', [-7.35, 97.43, -9.45], [8.87, 97.62, 7.68], roof);
  if (master)
    for (const p of [
      [5, -6],
      [-3, 3],
      [-4, -4],
    ])
      box(
        out,
        'aluminum',
        [p[0] - 1.65, 97.61, p[1] - 1.58],
        [p[0] + 1.52, 98.55, p[1] + 1.68],
        screen,
      );
}

function podium(out, tier) {
  const outline = podiumOutline;
  const podiumY = 14.9;
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    facade(out, 'stone', a, b, -5.2, -5.2, 0.55, 0.55, foundation);
    facade(out, 'glass', a, b, 0.55, 0.55, 7.1, 7.1, tint(curtain, 0.84 + (i % 4) * 0.07));
    facade(out, 'aluminum', a, b, 7.1, 7.1, 8.1, 8.1, pale);
    facade(out, 'glass', a, b, 8.1, 8.1, 14.24, 14.24, tint(curtain, 0.96 + (i % 3) * 0.04));
    facade(out, 'aluminum', a, b, 14.24, 14.24, podiumY, podiumY, pale);
    if (tier === 'master') {
      const [x, z] = a;
      beam(out, 'aluminum', [x, 0.65, z], [x, 14.32, z], 0.16, 0.17, screen);
    }
    if (i === 1 || i === 2) entrance(out, a, b, tier);
  }
  // Triangulate the narrow curved strip between the mapped glass wall and the tower.
  const front = outline.slice(0, 7);
  const inside = [outline[0], ...outline.slice(7).reverse(), outline[6]];
  const join = (outLine, i, count) => {
    const k = ((outLine.length - 1) * i) / count,
      j = Math.min(outLine.length - 2, Math.floor(k));
    return blend(outLine[j], outLine[j + 1], k - j);
  };
  for (let i = 0; i < 10; i++) {
    const a = join(front, i, 10),
      b = join(front, i + 1, 10),
      d = join(inside, i, 10),
      c = join(inside, i + 1, 10);
    for (const tri of [
      [a, b, c],
      [a, c, d],
    ]) {
      const [p, q, r] = tri;
      if (Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) < 0.000001)
        continue;
      const points = tri.map((p) => point(p, podiumY));
      const normal = normalFor(...points);
      if (normal[1] < 0) points.reverse();
      out.addTriangle(
        'roof',
        'palette:#ffffff',
        points,
        [0, 1, 0],
        points.map(([x, , z]) => [x, z]),
        pale,
      );
    }
  }
}

function entrance(out, a, b, tier) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dz);
  const edge = (f, depth) => {
    const [x, z] = blend(a, b, f);
    return [x - (depth * dz) / length, z + (depth * dx) / length];
  };
  const left = edge(0.16, 0.085),
    right = edge(0.84, 0.085);
  facade(out, 'glass', left, right, 0.18, 0.18, 3.24, 3.24, dark);
  const lintelA = edge(0.15, 0.1),
    lintelB = edge(0.85, 0.1);
  facade(out, 'aluminum', lintelA, lintelB, 3.1, 3.1, 3.24, 3.24, pale);
  facade(out, 'stone', lintelA, lintelB, -0.14, -0.14, 0.18, 0.18, foundation);
  if (tier === 'skyline') return;
  const panes = tier === 'master' ? 6 : 3;
  for (let i = 0; i <= panes; i++) {
    const a = edge(0.16 + (0.68 * i) / panes - 0.004, 0.11),
      b = edge(0.16 + (0.68 * i) / panes + 0.004, 0.11);
    facade(out, 'aluminum', a, b, 0.19, 0.19, 3.2, 3.2, pale);
  }
}

function garage(out, tier) {
  const skyline = tier === 'skyline',
    master = tier === 'master';
  const shell = garageOutline;
  const floors = skyline ? 2 : 6;
  for (const [i, a] of shell.entries()) {
    const b = shell[(i + 1) % shell.length];
    facade(out, 'stone', a, b, -7.3, -7.3, 1.2, 1.2, foundation);
    for (let j = 0; j < floors; j++) {
      const low = 1.2 + (21.6 * j) / floors,
        high = 1.2 + (21.6 * (j + 1)) / floors;
      facade(out, 'stone', a, b, low, low, high, high, pale);
      const openingA = blend(a, b, j > 3 ? 0.21 : 0.14),
        openingB = blend(a, b, j > 3 ? 0.79 : 0.86);
      const [nx, nz] = [-(b[1] - a[1]), b[0] - a[0]],
        l = Math.hypot(nx, nz);
      for (const p of [openingA, openingB]) {
        p[0] += (nx / l) * 0.082;
        p[1] += (nz / l) * 0.082;
      }
      const sill = low + (high - low) * 0.23,
        top = low + (high - low) * 0.67;
      facade(out, 'glass', openingA, openingB, sill, sill, top, top, dark);
    }
  }
  // Generic roof fittings: a stair core at the deck centre (5.3, -52.4); plant and screen rows inset
  // from the deck's back-east corner (33, -85.5).
  roofDeck(out, shell, 22.81, [5.3, -52.4], roof);
  box(out, 'stone', [-0.9, 22.81, -57.5], [11.5, 26.7, -47.3], pale);
  if (!skyline) {
    box(out, 'stone', [20.6, 22.81, -79.5], [29.4, 27.12, -72.3], pale);
    for (let j = 0; j < (master ? 5 : 2); j++) {
      const z = -76 + j * (master ? 8.2 : 27);
      box(out, 'aluminum', [16.5, 22.83, z], [26.7, 24.62, z + 5.6], screen);
    }
  }
}

function park(out, tier) {
  tower(out, tier);
  podium(out, tier);
  garage(out, tier);
}
export const buildMaster = outward((out) => park(out, 'master'), { grade: -5 });
export const buildDistrict = outward((out) => park(out, 'district'), { grade: -5 });
export const buildSkyline = outward((out) => park(out, 'skyline'), { grade: -5, maxTriangles: 1000 });
