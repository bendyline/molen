/** KNUST Great Hall's tropical modernist canopy, brise-soleil and recessed foyer. */
import {
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  wall: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.88, metallic: 0 },
  ground: { graph: 'stone_granite', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.12 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.12 },
};
const concrete = [0.64, 0.619, 0.555],
  light = [0.756, 0.721, 0.639],
  pad = [0.544, 0.547, 0.503];
const windows = [0.139, 0.277, 0.276],
  metal = [0.25, 0.307, 0.289];
const tint = (rgb, k) => rgb.map((c) => c * k);
const face = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);

const roofHeight = 14.32;
const bandStart = 10.68;
const terraceInner = 16.75;
const terraceFront = 22;

function gradeSeatedHall(out, tier) {
  for (const { start, end, opening } of site.walls) {
    const [x, y, z] = start;
    const [u, v, w] = end;
    const normal = normalize([w - z, 0, x - u]);
    quad(
      out,
      'wall',
      [
        [x, opening ?? y, z],
        [u, opening ?? v, w],
        [u, roofHeight, w],
        [x, roofHeight, z],
      ],
      normal,
      concrete,
    );
  }
  for (const {
    a: [x, z],
    b: [u, w],
    inner,
    entrance,
  } of site.profiles) {
    const distance = Math.hypot(u - x, w - z);
    if (distance < 2.5) continue;
    const normal = normalize([w - z, 0, x - u]);
    const point = (t, y, d) => [
      x + (u - x) * t + normal[0] * d,
      y,
      z + (w - z) * t + normal[2] * d,
    ];
    const stripe = (slot, a, b, low, high, projection, color) =>
      quad(
        out,
        slot,
        [
          point(a, low, projection),
          point(b, low, projection),
          point(b, high, projection),
          point(a, high, projection),
        ],
        normal,
        color,
      );
    stripe('wall', 0, 1, 12.16, 14.04, 0.14, light);
    if (entrance) continue;
    const bays = Math.max(
      1,
      Math.round(distance / (tier === 'master' ? 3.1 : tier === 'district' ? 5.2 : 8.3)),
    );
    for (let i = 0; i < bays; i++) {
      const start = (i + 0.12) / bays;
      const end = (i + 0.88) / bays;
      stripe('glass', start, end, 7.58, 10.21, 0.05, tint(windows, inner ? 0.78 : 0.93));
      if (tier !== 'skyline') {
        stripe('trim', start, (i + 0.17) / bays, 7.58, 10.21, 0.095, metal);
        if (!inner) {
          const p = point(start, 7.52, 0.34);
          box(
            out,
            'wall',
            [p[0] - 0.16, 7.52, p[2] - 0.18],
            [p[0] + 0.16, 10.26, p[2] + 0.18],
            light,
          );
        }
      }
    }
  }
  const { vertices, indices } = site.roof;
  for (let i = 0; i < indices.length; i += 3) {
    const point = indices.slice(i, i + 3).map((index) => {
      const [x, z] = vertices[index];
      return [x, roofHeight, z];
    });
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      point,
      [0, 1, 0],
      point.map(([x, , z]) => [x, z]),
      tint(pad, 0.96),
    );
  }
  box(out, 'wall', [6, roofHeight, -7.1], [17, 14.75, -1.7], tint(concrete, 0.97));
  box(out, 'roof', [6, 14.74, -7.1], [17, 14.9, -1.7], pad);
}

function stairs(out, tier) {
  const ranges = site.treads;
  const count = tier === 'master' ? 7 : tier === 'district' ? 5 : 4;
  for (const [i, a] of ranges.slice(0, -1).entries()) {
    const b = ranges[i + 1];
    for (let step = 0; step < count; step++) {
      const fraction = step / (count - 1);
      const height = (row) => row.first + (row.top - row.first) * fraction;
      const front = terraceFront - ((terraceFront - terraceInner) * step) / count;
      const back = terraceFront - ((terraceFront - terraceInner) * (step + 1)) / count;
      const A = [a.x, height(a), front],
        B = [b.x, height(b), front];
      face(out, 'ground', [A, B, [b.x, height(b), back], [a.x, height(a), back]], pad);
      const low = (row) =>
        step === 0 ? row.base : row.first + ((row.top - row.first) * (step - 1)) / (count - 1);
      quad(
        out,
        'ground',
        [[a.x, low(a), front], [b.x, low(b), front], B, A],
        [0, 0, 1],
        tint(pad, 0.9),
      );
    }
    face(
      out,
      'ground',
      [
        [a.x, a.top, terraceInner],
        [b.x, b.top, terraceInner],
        [b.x, b.top, 10.7],
        [a.x, a.top, 10.7],
      ],
      pad,
    );
  }
}
function foyer(out, tier) {
  stairs(out, tier);
  const podiumAt = (x) => {
    const a = site.treads.findLast((row) => row.x <= x);
    const b = site.treads.find((row) => row.x >= x);
    if (a === b) return a.top;
    return a.top + ((b.top - a.top) * (x - a.x)) / (b.x - a.x);
  };
  for (const x of [-19, -9, 1, 11, 21]) {
    box(out, 'wall', [x - 0.47, podiumAt(x), 17.28], [x + 0.47, bandStart + 0.19, 18.16], light);
  }
  const bays = tier === 'master' ? 36 : tier === 'district' ? 18 : 9;
  for (let i = 0; i < bays; i++) {
    const a = -19.86 + (43.72 * i) / bays;
    const b = -19.86 + (43.72 * (i + 1)) / bays - 0.09;
    const low = podiumAt(a),
      high = podiumAt(b);
    quad(
      out,
      'glass',
      [
        [a, low, 10.73],
        [b, high, 10.73],
        [b, 10.94, 10.73],
        [a, 10.94, 10.73],
      ],
      [0, 0, 1],
      tint(windows, 0.86 + (i % 7) * 0.046),
    );
    quad(
      out,
      'trim',
      [
        [a, low, 10.76],
        [a + 0.057, low, 10.76],
        [a + 0.057, 10.96, 10.76],
        [a, 10.96, 10.76],
      ],
      [0, 0, 1],
      metal,
    );
  }
  for (const y of [3.37, 6.51, 8.67]) {
    box(out, 'trim', [-19.9, y, 10.71], [23.9, y + 0.084, 10.83], metal);
  }
}
function build(out, tier) {
  gradeSeatedHall(out, tier);
  foyer(out, tier);
}
export const buildMaster = outward((out) => build(out, 'master'), { ground: ['ground'], grade: -3 });
export const buildDistrict = outward((out) => build(out, 'district'), { ground: ['ground'], grade: -3 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { ground: ['ground'], grade: -3 });
