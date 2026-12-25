import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { entry, podium, sideGrade, wings } from './plan.mjs';

export const surfaces = {
  terracotta: { slot: 'wall', graph: 'brick_longformat', roughness: 0.93, metallic: 0 },
  fold: { slot: 'trim', graph: 'clay_fired', roughness: 0.93, metallic: 0 },
  terrace: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.58, metallic: 0 },
  screen: { slot: 'trim', graph: 'metal_painted', roughness: 0.77, metallic: 0.1 },
};
const tile = rgb('8c443d');
const darkTile = rgb('733332');
const brightTile = rgb('a65849');
const stair = rgb('b6a499');
const roof = rgb('6e625e');
const glass = rgb('566e76');
const frame = rgb('4a4142');
const display = rgb('2d3f50');
// Below the lowest ground at the northwest end of the forecourt.
const bottom = -3.2;
const center = (entry.doors[0] + entry.doors[1]) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const at = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const align = (f) =>
  entry.a[1] + ((entry.b[1] - entry.a[1]) * (f - entry.a[0])) / (entry.b[0] - entry.a[0]);

function side(out, slot, a, b, minA, minB, maxA, maxB, n, tint) {
  const q = [
    [a[0], minA, a[1]],
    [b[0], minB, b[1]],
    [b[0], maxB, b[1]],
    [a[0], maxA, a[1]],
  ];
  quad(out, slot, q, n, tint);
}
function top(out, volume, polygon) {
  const rings = polygon.map((loop) => loop.slice(0, -1));
  const points = rings.flat();
  const holes = [];
  let groupCount = rings[0].length;
  for (const ring of rings.slice(1)) {
    holes.push(groupCount);
    groupCount += ring.length;
  }
  const triangles = earcut(points.flat(), holes);
  for (let i = 0; i < triangles.length; i += 3) {
    const xyz = triangles.slice(i, i + 3).map((k) => {
      const [x, z] = points[k];
      return [x, volume.y1 + volume.slopeX * x + volume.slopeZ * z, z];
    });
    let n = normalFor(...xyz);
    if (n[1] < 0) {
      [xyz[1], xyz[2]] = [xyz[2], xyz[1]];
      n = normalFor(...xyz);
    }
    if (n[1] > 1e-8)
      out.addTriangle(
        'roof',
        'palette:#ffffff',
        xyz,
        n,
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        roof,
      );
  }
}
function stripe(out, a, b, n, y, tint, push) {
  const p = [a[0] + n[0] * push, a[1] + n[2] * push];
  const q = [b[0] + n[0] * push, b[1] + n[2] * push];
  side(out, 'fold', p, q, y, y - 0.08, y + 0.31, y + 0.23, n, tint);
}
function strata(out, a, b, n, low, high, tier) {
  if (!tier || Math.hypot(a[0] - b[0], a[1] - b[1]) < 6) return;
  const spacing = [0, 2.4, 1.5, 1.16][tier];
  for (let y = low + spacing, i = 0; y + 0.43 < high; y += spacing, i++)
    stripe(out, a, b, n, y, i % 3 === 1 ? darkTile : brightTile, 0.035 + (i % 3) * 0.043);
}
function sideWing(out, a, b, n, tier) {
  const [p, q] = [at(a, b, 0.07), at(a, b, 0.92)];
  side(out, 'terrace', a, b, bottom, bottom, 1.25, 1.25, n, stair);
  side(out, 'terracotta', a, p, 1.25, 1.25, entry.wallTop, entry.wallTop, n, tile);
  side(out, 'terracotta', q, b, 1.25, 1.25, entry.wallTop, entry.wallTop, n, tile);
  side(out, 'terracotta', p, q, 6.7, 6.7, entry.wallTop, entry.wallTop, n, tile);
  side(out, 'glass', p, q, 1.25, 1.25, 6.7, 6.7, n, glass);
  strata(out, a, b, n, 6.75, entry.wallTop, tier);
}
function mainFront(out, n, tier) {
  const [lo, hi] = entry.doors;
  const z = entry.deck;
  const [a, b] = [entry.a, entry.b];
  const p = [lo, align(lo)],
    q = [hi, align(hi)];
  side(out, 'terrace', a, b, bottom, bottom, z, z, n, stair);
  side(out, 'terracotta', a, p, z, z, entry.wallTop, entry.wallTop, n, tile);
  side(out, 'terracotta', q, b, z, z, entry.wallTop, entry.wallTop, n, tile);
  side(
    out,
    'terracotta',
    p,
    q,
    entry.doorTop,
    entry.doorTop,
    entry.wallTop,
    entry.wallTop,
    n,
    tile,
  );
  const behind = (x) => align(x) - 0.16;
  side(
    out,
    'glass',
    [lo, behind(lo)],
    [hi, behind(hi)],
    z,
    z,
    entry.doorTop,
    entry.doorTop,
    n,
    glass,
  );
  box(
    out,
    'fold',
    [lo - 0.7, entry.doorTop - 0.07, align(lo) - 0.22],
    [hi + 0.72, entry.doorTop + 0.33, align(hi) + 1.18],
    brightTile,
  );
  const span = [center - 9.1, center + 9.1],
    screen0 = 9.05,
    screen1 = 11.85;
  side(
    out,
    'screen',
    [span[0], align(span[0]) + 0.21],
    [span[1], align(span[1]) + 0.21],
    screen0,
    screen0,
    screen1,
    screen1,
    n,
    display,
  );
  if (tier > 0) {
    for (let i = 1; i < 13; i++) {
      const x = lerp(lo, hi, i / 13),
        zz = behind(x);
      box(out, 'screen', [x - 0.075, z, zz], [x + 0.075, entry.doorTop, zz + 0.144], frame);
    }
    const left = [a, [span[0] - 1, align(span[0] - 1)]];
    const right = [[span[1] + 1, align(span[1] + 1)], b];
    strata(out, ...left, n, 7.11, entry.wallTop, tier);
    strata(out, ...right, n, 7.11, entry.wallTop, tier);
    stripe(
      out,
      [span[0] - 1.4, align(span[0] - 1.4)],
      [span[1] + 1.4, align(span[1] + 1.4)],
      n,
      12.05,
      brightTile,
      0.24,
    );
  }
}
function shell(out, volume, tier, isBase = false) {
  for (const polygon of volume.shape) {
    top(out, volume, polygon);
    for (const [index, ring] of polygon.entries()) {
      const winding = ring
        .slice(1)
        .reduce((v, q, j) => v + ring[j][0] * q[1] - ring[j][1] * q[0], 0);
      const sign = Math.sign(winding) * (index ? -1 : 1);
      for (let i = 1; i < ring.length; i++) {
        const a = ring[i - 1],
          b = ring[i];
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          span = Math.hypot(dx, dz);
        if (span < 0.00001) continue;
        const n = [(sign * dz) / span, 0, (-sign * dx) / span];
        const y = (p) => volume.y1 + volume.slopeX * p[0] + volume.slopeZ * p[1];
        if (isBase && n[2] > 0.6 && Math.min(a[1], b[1]) > 24) {
          const centerFace = Math.abs(b[1] - a[1]) < 0.42;
          if (centerFace) {
            mainFront(out, n, tier);
            continue;
          }
          sideWing(out, a, b, n, tier);
          continue;
        }
        const base = isBase ? 1.0 : volume.y0;
        if (isBase) side(out, 'terrace', a, b, bottom, bottom, base, base, n, stair);
        side(out, 'terracotta', a, b, base, base, y(a), y(b), n, n[2] < -0.5 ? darkTile : tile);
        strata(out, a, b, n, base, Math.min(y(a), y(b)), tier);
      }
    }
  }
}
function approach(out, tier) {
  for (let i = 1; i < sideGrade.length; i++) {
    const [a, yA] = sideGrade[i - 1],
      [b, yB] = sideGrade[i];
    const n = [0, 0, 1];
    const [outer, first, upper] = [entry.outerZ, entry.outerZ - 1.45, entry.upperZ];
    const y = (t) => [lerp(yA + 0.04, entry.deck, t), lerp(yB + 0.04, entry.deck, t)];
    function apron(x, aY, bY, x1, a1, b1) {
      const p = [
        [a, aY, x],
        [a, a1, x1],
        [b, b1, x1],
        [b, bY, x],
      ];
      quad(out, 'terrace', p, [0, 1, 0], stair);
      if (i === 1 || i === sideGrade.length - 1) {
        const x0 = i === 1 ? a : b;
        const y0 = i === 1 ? aY : bY,
          y1 = i === 1 ? a1 : b1;
        side(
          out,
          'terrace',
          [x0, x],
          [x0, x1],
          bottom,
          bottom,
          y0,
          y1,
          [i === 1 ? -1 : 1, 0, 0],
          stair,
        );
      }
    }
    // Front edge of the apron, down into the ground.
    side(out, 'terrace', [a, outer], [b, outer], bottom, bottom, yA, yB, n, stair);
    apron(outer, yA, yB, first, ...y(0));
    const steps = [4, 7, entry.steps, entry.steps][tier];
    for (let j = 0; j < steps; j++) {
      const t = j / steps,
        u = (j + 1) / steps;
      const z = lerp(first, upper, t),
        z1 = lerp(first, upper, u);
      side(out, 'terrace', [a, z], [b, z], ...y(t), ...y(u), n, stair);
      apron(z, ...y(u), z1, ...y(u));
    }
    const landing = [
      [a, entry.deck, upper],
      [a, entry.deck, align(a) - 0.015],
      [b, entry.deck, align(b) - 0.015],
      [b, entry.deck, upper],
    ];
    quad(out, 'terrace', landing, [0, 1, 0], stair);
    if (i === 1 || i === sideGrade.length - 1) {
      const x = i === 1 ? a : b;
      const wall = [[x, upper], [x, align(x) - 0.015]];
      side(out, 'terrace', ...wall, bottom, bottom, entry.deck, entry.deck, [i === 1 ? -1 : 1, 0, 0], stair);
    }
  }
}
function build(out, tier) {
  shell(out, { shape: podium, y0: bottom, y1: entry.wallTop, slopeX: 0, slopeZ: 0 }, tier, true);
  for (const wing of wings) shell(out, wing, tier);
  approach(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
