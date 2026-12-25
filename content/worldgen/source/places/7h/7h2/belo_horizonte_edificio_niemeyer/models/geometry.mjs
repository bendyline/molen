/** Oscar Niemeyer's apartment tower at Praça da Liberdade: 36 thin blades around a three-lobed plan. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.83 },
  blade: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86 },
  pier: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  tile: { slot: 'wall', localRef: 'palette:#ffffff', name: 'Patterned tile', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Windows', roughness: 0.4 },
};
const white = rgb('e6e2d6'),
  edge = rgb('e4dcc6'),
  under = rgb('ecd8ac'),
  cream = rgb('d3c5a2'),
  pierTint = rgb('8b7b68'),
  dark = rgb('3a3732'),
  roofTint = rgb('b9b5a9');
const tiles = [rgb('c2a883'), rgb('b69a75')];
const farLight = rgb('cdbf9b'),
  farTile = rgb('a99470'),
  farGlass = rgb('7c725c');
const panes = ['47443d', '5d5a50', '7d7665', '3a3a37', '968c74', '57615f'].map(rgb);

/** Blade line: OpenStreetMap way 84484103, seen from above; +Z is west, +X is south. */
const outline = [
  [-7.87, 10.39],
  [-6.01, 11.08],
  [-4.34, 11.08],
  [-1.88, 9.99],
  [1.35, 9.9],
  [4.98, 10.88],
  [6.82, 12.34],
  [9.08, 14.61],
  [9.89, 15.12],
  [12.31, 16.3],
  [14.44, 16.01],
  [16.55, 14.24],
  [16.86, 12.36],
  [16.84, 11.34],
  [15.49, 8.7],
  [14.32, 6.88],
  [12.93, 5.45],
  [11.25, 3.98],
  [8.72, 3.08],
  [5.97, 2.69],
  [4.79, 1.8],
  [3.76, 0.17],
  [3.03, -1.55],
  [2.44, -5.11],
  [2.34, -8.47],
  [2.34, -11.33],
  [2.14, -14.29],
  [1.35, -17.74],
  [0.08, -19.81],
  [-2.58, -19.52],
  [-4.44, -19.03],
  [-6.59, -17.94],
  [-8.07, -15.96],
  [-9.05, -12.91],
  [-9.64, -8.47],
  [-9.43, -5.54],
  [-9.04, -3.02],
  [-8.47, -1.27],
  [-8.95, -0.18],
  [-10.23, 0.12],
  [-11.9, 1.11],
  [-12.48, 3.08],
  [-11.8, 4.96],
  [-10.13, 7.63],
];
const PILOTIS = 3.5,
  ROOF = 37,
  GAPS = 35,
  STEP = (ROOF - PILOTIS) / GAPS;

/** Points at equal distances along a smooth closed curve through the mapped corners. */
function smooth(n) {
  const dense = [];
  const m = outline.length;
  for (let i = 0; i < m; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => outline[(i + k + m) % m]);
    for (let s = 0; s < 8; s++) {
      const t = s / 8;
      dense.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
        ),
      );
    }
  }
  const length = [0];
  for (let i = 0; i < dense.length; i++) {
    const p = dense[i],
      q = dense[(i + 1) % dense.length];
    length.push(length[i] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const points = [];
  for (let k = 0, i = 0; k < n; k++) {
    const at = (length.at(-1) * k) / n;
    while (length[i + 1] < at) i++;
    const t = (at - length[i]) / (length[i + 1] - length[i]),
      p = dense[i],
      q = dense[(i + 1) % dense.length];
    points.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
  }
  return points;
}
/** The same curve moved inward; positive bend means a lobe, negative a hollow. */
function inset(points, by) {
  const n = points.length;
  return points.map((p, i) => {
    const a = points[(i + n - 1) % n],
      b = points[(i + 1) % n];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz);
    return [p[0] + (dz / l) * by, p[1] - (dx / l) * by];
  });
}
const bend = (points, i) => {
  const n = points.length,
    k = Math.max(1, Math.round(n / 26));
  const a = points[(i + n - k) % n],
    b = points[i],
    c = points[(i + k) % n];
  return Math.atan2(
    (c[0] - b[0]) * (b[1] - a[1]) - (c[1] - b[1]) * (b[0] - a[0]),
    (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]),
  );
};
const lift = (ring, y) => ring.map(([x, z]) => [x, y, z]);
function band(out, slot, low, high, tint) {
  for (let i = 0; i < low.length; i++) {
    const k = (i + 1) % low.length;
    const p = [low[i], low[k], high[k], high[i]];
    quad(out, slot, p, normalFor(...p.slice(0, 3)), typeof tint === 'function' ? tint(i) : tint);
  }
}
function lid(out, slot, ring, y, tint, up = true) {
  const index = earcut(ring.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3) {
    const p = index.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    if (normalFor(...p)[1] > 0 !== up) p.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      [0, up ? 1 : -1, 0],
      p.map(([x, , z]) => [x, z]),
      tint,
    );
  }
}

function tower(out, detail) {
  const n = [18, 24, 52, 112][detail];
  const rim = smooth(n),
    wall = inset(rim, detail === 0 ? 0.3 : 1.15);
  // Tiled walls on the lobes, windows in the hollows between them.
  const tiled = rim.map((_, i) => bend(rim, i) > 0.19);
  if (detail === 0) {
    // Far away the blades of a storey run together into one light and one dark band.
    for (let j = 0; j < 11; j++) {
      const y = PILOTIS + STEP * (2 + 3 * j);
      const rings = [y, y + 1.7, y + 3 * STEP].map((h) => lift(wall, h));
      band(out, 'blade', rings[0], rings[1], farLight);
      band(out, 'tile', rings[1], rings[2], (i) => (tiled[i] ? farTile : farGlass));
    }
    band(out, 'white', lift(wall, PILOTIS), lift(wall, PILOTIS + 2 * STEP), cream);
    lid(out, 'blade', wall, PILOTIS, under, false);
    lid(out, 'pier', wall, ROOF, roofTint);
  } else {
    lid(out, 'blade', wall, PILOTIS, under, false);
    lid(out, 'pier', inset(rim, 0.6), ROOF + 0.02, roofTint);
    for (let j = 0; j < GAPS; j++) {
      const y = PILOTIS + STEP * j,
        low = lift(wall, y),
        high = lift(wall, y + STEP);
      if (j < 2) band(out, 'white', low, high, cream);
      else if (detail === 1) {
        // One tall face per column; the blades cut it into bands.
        if (j === 2)
          band(out, 'tile', low, lift(wall, ROOF), (i) => (tiled[i] ? tiles[0] : panes[2]));
      } else
        for (let i = 0; i < n; i++) {
          const k = (i + 1) % n,
            p = [low[i], low[k], high[k], high[i]];
          const storey = Math.floor((j - 2) / 3);
          const tint = tiled[i]
            ? tiles[(i + j) % 2]
            : panes[(i * 7 + storey * 5 + ((i * storey) % 4) + (j % 3)) % panes.length];
          quad(out, tiled[i] ? 'tile' : 'glass', p, normalFor(...p.slice(0, 3)), tint);
          if (detail === 3 && !tiled[i]) {
            // Light window post at the start of each pane.
            const t = 0.09,
              m = [low[k][0] - low[i][0], low[k][2] - low[i][2]],
              l = Math.hypot(...m),
              off = [(-m[1] / l) * 0.05, (m[0] / l) * 0.05];
            const at = (s, h) => [low[i][0] + m[0] * s + off[0], h, low[i][2] + m[1] * s + off[1]];
            const q = [at(0, y), at(t, y), at(t, y + STEP), at(0, y + STEP)];
            quad(out, 'blade', q, normalFor(...q.slice(0, 3)), edge);
          }
        }
    }
    // The blades: thin slabs that stand 1.15 m out from the wall.
    const thick = 0.12;
    for (let j = 0; j <= GAPS; j++) {
      const y = PILOTIS + STEP * j;
      if (detail === 1) {
        // One wedge each: a pale upper slope and an ochre lower one.
        band(out, 'blade', lift(rim, y), lift(wall, y + 0.14), edge);
        band(out, 'blade', lift(wall, y - 0.2), lift(rim, y), under);
        continue;
      }
      band(out, 'blade', lift(rim, y - thick / 2), lift(rim, y + thick / 2), edge);
      band(out, 'blade', lift(rim, y + thick / 2), lift(wall, y + thick / 2), edge);
      band(out, 'blade', lift(wall, y - thick / 2), lift(rim, y - thick / 2), under);
    }
  }
  roof(out, detail, rim);
  // White stair shaft in the northern notch, from the ground to above the roof.
  const sides = [6, 8, 16, 28][detail];
  const round = (y) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-2 * Math.PI * i) / sides;
      return [-9.3 + 1.35 * Math.cos(a), y, -0.7 + 1.25 * Math.sin(a)];
    });
  loft(out, 'white', [round(-3.9), round(38.6)], white);
  pilotis(out, detail, rim);
}

function roof(out, detail, rim) {
  // Low white parapet, set back from the last blade, and the flat over the southeastern lobe.
  const inner = inset(rim, 1.6);
  if (detail === 0) {
    box(out, 'white', [-6, ROOF - 0.1, -15], [-0.5, 38.9, -6], white);
    return;
  }
  band(out, 'white', lift(inner, ROOF), lift(inner, ROOF + 0.9), white);
  lid(out, 'pier', inner, ROOF + 0.9, roofTint);
  const flat = [
    [-7.4, -2.6],
    [-1.6, -2.6],
    [-0.6, -9],
    [-1, -14.5],
    [-2.6, -17],
    [-5.4, -16.2],
    [-7, -12.4],
    [-7.8, -7],
  ].reverse();
  const area = flat.reduce((s, p, i) => {
    const q = flat[(i + 1) % flat.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const ring = area < 0 ? flat : flat.slice().reverse();
  band(out, 'white', lift(ring, ROOF + 0.8), lift(ring, 39.4), white);
  lid(out, 'pier', ring, 39.4, roofTint);
}

/** Broad concrete piers set crosswise under the edge, and the dark entrance hall between them. */
function pilotis(out, detail, rim) {
  const n = rim.length;
  const hall = [
    [-5.2, -8.2],
    [0.4, -8.2],
    [2.2, 4.4],
    [-4.4, 4.4],
  ].reverse();
  band(out, 'pier', lift(hall, -0.6), lift(hall, PILOTIS), dark);
  const count = [6, 10, 11, 11][detail];
  for (let c = 0; c < count; c++) {
    const i = Math.round((n * (c + 0.5)) / count) % n;
    const p = rim[i],
      a = rim[(i + n - 1) % n],
      b = rim[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      v = [u[1], -u[0]];
    const at = (s, t) => [p[0] + u[0] * s + v[0] * t, p[1] + u[1] * s + v[1] * t];
    const foot = [at(-1.25, 1.5), at(1.25, 1.5), at(1.25, 2.2), at(-1.25, 2.2)];
    band(out, 'pier', lift(foot, -0.6), lift(foot, PILOTIS), pierTint);
  }
  lid(out, 'pier', inset(rim, 1.2), 0.06, roofTint);
  // The floor slab is also the plinth: the street falls about 3 m to the northwest.
  band(out, 'pier', lift(inset(rim, 1.2), -3.9), lift(inset(rim, 1.2), 0.06), roofTint);
}

export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildStreet = (out) => tower(out, 2);
export const buildCloseup = (out) => tower(out, 3);
