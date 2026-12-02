import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  body: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.88, metallic: 0 },
  terrace: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.35, metallic: 0.17 },
  greenery: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 0.91, metallic: 0 },
};
const concrete = [0.73, 0.7, 0.63];
const pale = [0.83, 0.8, 0.72];
const floor = [0.62, 0.61, 0.55];
const glass = [0.26, 0.33, 0.34];
const iron = [0.47, 0.5, 0.47];
const green = [0.36, 0.45, 0.28];
const darkGreen = [0.29, 0.36, 0.22];
const podiumOutline = [
  [-23.84, 31.93],
  [-17.03, 0.28],
  [-5.38, 2.45],
  [-1.15, -0.08],
  [6.85, -34.45],
  [23.84, -30.93],
  [11.53, 23.59],
  [3.69, 31.93],
  [-8.67, 34.45],
];

function planRing(origin, width, depth, angle, y) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [
    [-width, depth],
    [width, depth],
    [width, -depth],
    [-width, -depth],
  ].map(([x, z]) => [origin[0] + x * c + z * s, y, origin[1] - x * s + z * c]);
}

function podium(out, detail) {
  const area = podiumOutline.reduce((sum, a, i) => {
    const b = podiumOutline[(i + 1) % podiumOutline.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0);
  const plan = area > 0 ? [...podiumOutline].reverse() : podiumOutline;
  const point = (i, y) => [plan[i][0], y, plan[i][1]];
  for (let i = 0; i < plan.length; i++) {
    const j = (i + 1) % plan.length;
    for (const [low, high, slot, tint] of [
      [0, 0.63, 'terrace', floor],
      [0.63, 5.4, 'glass', glass],
      [5.4, 6.24, 'body', pale],
      [6.24, 9.43, 'body', concrete],
    ]) {
      const p = [point(i, low), point(j, low), point(j, high), point(i, high)];
      quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
    }
    if (detail > 0) {
      const a = plan[i],
        b = plan[j];
      const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5.1);
      for (let k = 0; k < count; k++) {
        const x = a[0] + ((b[0] - a[0]) * k) / count;
        const z = a[1] + ((b[1] - a[1]) * k) / count;
        box(out, 'body', [x - 0.25, 0.62, z - 0.27], [x + 0.25, 5.39, z + 0.27], pale);
      }
    }
  }
  const cap = earcut(plan.flat(), [], 2);
  for (const y of [0, 9.43]) {
    for (let i = 0; i < cap.length; i += 3) {
      const p = cap.slice(i, i + 3).map((k) => point(k, y));
      if (normalFor(...p)[1] > 0 !== y > 0) p.reverse();
      out.addTriangle(
        'terrace',
        'palette:#ffffff',
        p,
        [0, y > 0 ? 1 : -1, 0],
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        floor,
      );
    }
  }
}

function core(out, detail) {
  const profile = [
    [-15.51, 21.4],
    [-15.51, -10.63],
    [10.73, -10.63],
    [12.13, 7.8],
    [11.18, 17.23],
    [6.31, 23.23],
    [-2.4, 25.4],
    [-12.5, 25.4],
  ].reverse();
  const a = profile.map(([x, z]) => [x, 9.42, z]);
  const b = profile.map(([x, z]) => [x, 132.63, z]);
  const c = profile.map(([x, z]) => [x * 0.999, 133, z * 0.999]);
  loft(out, 'glass', [a, b], glass);
  loft(out, 'body', [b, c], pale);
  const count = detail === 2 ? 32 : detail === 1 ? 16 : 6;
  for (let i = 0; i < count; i++) {
    const y = 9.53 + i * (123 / count);
    for (const [x0, x1, z] of [
      [-15.63, -12.4, -10.68],
      [-7.7, -4.9, -10.68],
      [0.94, 3.7, -10.68],
      [8.2, 10.74, -10.68],
    ]) {
      box(out, 'body', [x0, y, z - 0.11], [x1, y + 0.72, z + 0.04], i % 5 === 0 ? pale : concrete);
    }
    if (detail > 0) {
      const y1 = y + 0.28;
      box(out, 'body', [-15.54, y, -10.78], [10.8, y1, -10.54], pale);
      if (detail === 2) {
        for (const x of [-11.1, -8.2, -5.2, -2.2, 0.7, 3.7, 6.65, 9.5]) {
          box(out, 'metal', [x - 0.036, y1, -10.73], [x + 0.036, y + 3.49, -10.58], iron);
        }
      }
    }
  }
}

function balcony(out, floorNumber, y, detail) {
  const range = detail === 0 ? 3 : 5;
  for (let i = 0; i < range; i++) {
    const x = -16.45 + i * (detail === 0 ? 9.4 : 6.1);
    const wave = Math.sin(floorNumber * 0.39 + i * 0.99);
    const twist = 0.16 * wave + (i > range * 0.6 ? 0.23 : 0.07);
    const z = 25.55 - 0.024 * (x + 3.7) * (x + 3.7) + 1.91 * wave;
    const width = detail === 0 ? 4.8 : 3.14;
    const hull = (level, w, d) => planRing([x, z], w, d, twist, level);
    loft(out, 'terrace', [hull(y, width, 3.48), hull(y + 0.67, width, 3.61)], pale);
    const far = hull(y + 1.46, width, 3.59);
    const bottom = hull(y + 0.67, width, 3.62);
    const points = [bottom[0], bottom[1], far[1], far[0]];
    quad(out, 'body', points, normalFor(...points.slice(0, 3)), concrete);
    if (detail > 0) {
      const inner = hull(y + 0.68, width, 3.58);
      const top = hull(y + 3.15, width, 3.58);
      for (const j of [0, 1]) {
        const k = j === 0 ? 3 : 2;
        const panel = [inner[j], inner[k], top[k], top[j]];
        if (j === 0) panel.reverse();
        quad(out, 'body', panel, normalFor(...panel.slice(0, 3)), pale);
      }
      if (detail === 2 && (i + floorNumber) % 2 === 0) {
        const cx = x + width * 0.54;
        const cz = z + 2.31;
        box(
          out,
          'terrace',
          [cx - 0.78, y + 0.69, cz - 0.7],
          [cx + 0.78, y + 0.99, cz + 0.65],
          floor,
        );
        const top = 1.52 + 0.26 * (i % 3);
        loft(
          out,
          'greenery',
          [
            planRing([cx, cz], 0.56, 0.49, 0.12, y + 0.98),
            planRing([cx, cz], 0.43, 0.4, 0.12, y + top),
          ],
          i % 2 ? green : darkGreen,
        );
      }
    }
  }
}

function wrapCorner(out, id, y, detail) {
  const origin = [10.6 + Math.sin(id * 0.37) * 1.04, 12.9 + Math.cos(id * 0.24) * 1.8];
  const angle = Math.PI / 2 + 0.17 * Math.sin(id * 0.34);
  const plan = (level) => planRing(origin, 2.95, 3.35, angle, level);
  loft(out, 'terrace', [plan(y), plan(y + 0.72)], pale);
  const a = plan(y + 0.72);
  const b = plan(y + 1.51);
  const p = [a[0], a[1], b[1], b[0]];
  quad(out, 'body', p, normalFor(...p.slice(0, 3)), concrete);
  if (detail === 2 && id % 3 === 1) {
    const [x, z] = origin;
    box(out, 'greenery', [x + 1.4, y + 0.75, z - 0.61], [x + 2.52, y + 1.32, z + 0.66], green);
  }
}

function residence(out, detail) {
  podium(out, detail);
  core(out, detail);
  const stride = [5, 2, 1][detail];
  for (let i = 1; i < 32; i += stride) {
    const y = 9.77 + (i - 1) * 3.84;
    balcony(out, i, y, detail);
    wrapCorner(out, i, y, detail);
  }
  if (detail > 0) {
    box(out, 'body', [-5.19, 129.64, -9.12], [4.23, 132.42, -5.4], concrete);
    box(out, 'terrace', [-13.14, 131.07, 11.41], [-5.33, 132.2, 19.14], floor);
  }
}

export const buildSkyline = (out) => residence(out, 0);
export const buildDistrict = (out) => residence(out, 1);
export const buildMaster = (out) => residence(out, 2);
