/** Curved Phase I office clusters with glass bands and standing-seam roof curves. */
import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.23, roughness: 0.35 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.56 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.32, roughness: 0.61 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  land: { slot: 'foundation', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.91 },
};

const glazing = ['56777d', '60848a', '4e6f77', '65858a', '5a7e82'].map(rgb);
const metal = rgb('b6bab0');
const steel = rgb('829392');
const walls = rgb('9fa69c');
const roof = rgb('adb5ae');
const shadow = rgb('858d86');
const paving = rgb('a4a59a');
const land = rgb('78886e');
const height = 33.6;
const quarter = Math.PI / 2;
const clusters = [
  { position: [4.8, 83], turn: 0.12, scale: 1.0, top: 33.6 },
  { position: [81.0, -1], turn: quarter + 0.09, scale: 1.01, top: 32.8 },
  { position: [-7.7, -79], turn: 2 * quarter + 0.13, scale: 1.0, top: 32.95 },
  { position: [-83.8, 5.1], turn: 3 * quarter + 0.18, scale: 1.02, top: 33.15 },
  { position: [116.0, -97], turn: 2.49, scale: 0.68, top: 29.3 },
];

function plan(cluster, t, u, y, extra = 0) {
  const w = 14.8 + 13.45 * Math.sin(Math.PI * t) + 3.3 * Math.sin((Math.PI * t) / 2);
  const center = 18.8 * Math.sin(Math.PI * t) - 9.2 * (t - 0.5);
  const x = (center + (w + extra) * u) * cluster.scale;
  const z = (t - 0.5) * 136 * cluster.scale;
  const c = Math.cos(cluster.turn);
  const s = Math.sin(cluster.turn);
  return [cluster.position[0] + x * c + z * s, y, cluster.position[1] - x * s + z * c];
}

function outline(cluster, y, n, extra = 0) {
  const points = [];
  for (const side of [1, -1]) {
    for (let i = 0; i <= n; i++) {
      const t = side > 0 ? 1 - i / n : i / n;
      points.push(plan(cluster, t, side, y, extra));
    }
  }
  return points;
}

function surface(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function ribbons(out, cluster, detail) {
  const n = detail.curve;
  loft(out, 'base', [outline(cluster, 0, n, 1.5), outline(cluster, 0.95, n, 1.5)], paving, {
    cap: false,
  });
  loft(out, 'wall', [outline(cluster, 0.9, n), outline(cluster, 3.95, n)], walls, { cap: false });
  const count = cluster.scale < 0.8 ? detail.levels - 1 : detail.levels;
  for (let floor = 0; floor < count; floor++) {
    const y0 = 3.85 + (floor * (cluster.top - 6)) / count;
    const y1 = 3.85 + ((floor + 1) * (cluster.top - 6)) / count;
    const low = outline(cluster, y0, n);
    const high = outline(cluster, y1 - 0.48, n);
    const ledge = outline(cluster, y1 - 0.49, n, 0.11);
    const top = outline(cluster, y1, n, 0.11);
    for (let i = 0; i < low.length; i++) {
      const k = (i + 1) % low.length;
      surface(
        out,
        'glazing',
        [low[i], low[k], high[k], high[i]],
        glazing[(i + Math.floor(floor / 3)) % glazing.length],
      );
      surface(out, 'metal', [ledge[i], ledge[k], top[k], top[i]], metal);
    }
    if (detail.curve < 10) continue;
    for (const side of [-1, 1])
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const p = (w, y) => plan(cluster, w, side, y, 0.079);
        const points = [p(t, y0), p(t + 0.0021, y0), p(t + 0.0021, y1 - 0.49), p(t, y1 - 0.49)];
        surface(out, 'metal', side > 0 ? points.reverse() : points, steel);
      }
  }
}

function upper(out, cluster, detail) {
  const n = detail.curve;
  const width = detail.roof;
  const point = (i, j) => {
    const t = i / n;
    const u = (2 * j) / width - 1;
    const y = cluster.top - 1.3 * (u * u) - 0.65 * Math.abs(2 * t - 1) ** 2;
    return plan(cluster, t, u, y, 0.14);
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < width; j++) {
      surface(
        out,
        'roof',
        [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)],
        j % 2 ? shadow : roof,
      );
    }
  for (const side of [-1, 1]) {
    const j = side > 0 ? width : 0;
    for (let i = 0; i < n; i++) {
      const p = point(i, j);
      const q = point(i + 1, j);
      const a = plan(cluster, i / n, side, cluster.top - 2.25);
      const b = plan(cluster, (i + 1) / n, side, cluster.top - 2.25);
      surface(out, 'roof', side > 0 ? [p, q, b, a] : [q, p, a, b], shadow);
    }
  }
  for (const end of [0, n])
    for (let j = 0; j < width; j++) {
      const a = point(end, j);
      const b = point(end, j + 1);
      const lower = (v) => [v[0], cluster.top - 2.25, v[2]];
      const endFace = [lower(a), lower(b), b, a];
      surface(out, 'roof', end === n ? endFace : endFace.reverse(), shadow);
    }
  if (detail.roof < 6) return;
  for (let j = 0; j <= width; j++) {
    const seams = Array.from({ length: n + 1 }, (_, i) => {
      const p = point(i, j);
      p[1] += 0.012;
      return p;
    });
    beamPath(out, 'metal', seams, 0.068, 0.066, steel);
  }
}

function courtyard(out, detail) {
  const n = detail.curve > 10 ? 16 : 8;
  loft(out, 'land', [radialRing(0, 40.4, 39.55, n), radialRing(0.12, 40.4, 39.55, n)], land);
  loft(out, 'base', [radialRing(0, 18.8, 17.6, n), radialRing(0.23, 18.7, 17.5, n)], paving);
  const links = [
    [
      [-5.6, 0.02, 12.4],
      [5.6, 0.3, 30],
    ],
    [
      [-31, 0.02, -4.8],
      [-11.55, 0.3, 5.3],
    ],
    [
      [11.4, 0.02, -4.4],
      [29.4, 0.3, 5.6],
    ],
    [
      [-4.4, 0.02, -29.9],
      [4.4, 0.3, -11.8],
    ],
  ];
  for (const [a, b] of links) box(out, 'base', a, b, paving);
  if (detail.curve < 10) return;
  box(out, 'land', [18.8, 0.12, -27.92], [37.5, 0.17, -4.05], glazing[1]);
  for (const z of [-20.89, -13.04]) box(out, 'land', [18.9, 0.17, z], [37.4, 0.2, z + 0.08], metal);
}

function build(out, detail) {
  courtyard(out, detail);
  for (const cluster of clusters) {
    ribbons(out, cluster, detail);
    upper(out, cluster, detail);
  }
}

export const buildSkyline = (out) => build(out, { curve: 4, levels: 2, roof: 2 });
export const buildDistrict = (out) => build(out, { curve: 7, levels: 4, roof: 4 });
export const buildStreet = (out) => build(out, { curve: 12, levels: 6, roof: 6 });
export const buildCloseup = (out) => build(out, { curve: 18, levels: 8, roof: 8 });
