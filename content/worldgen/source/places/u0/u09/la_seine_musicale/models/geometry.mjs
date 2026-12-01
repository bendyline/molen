/** River-edge concert hall, glazed timber egg and curved solar sail. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.77 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.48, metallic: 0.26 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Timber auditorium glazing and photovoltaic surface',
    roughness: 0.39,
    metallic: 0.31,
  },
};
const white = rgb('bdc4b8');
const stone = rgb('a5aaa0');
const edge = rgb('b0aca0');
const shade = rgb('304751');
const timber = rgb('ab8d64');
const screen = rgb('3b4951');
const green = ['697751', '7d8b5d', '748463', '88916a'].map(rgb);
const eggglass = ['92a4a3', 'a7b3ac', '82969a', 'b9b7a5'].map(rgb);
const solar = ['304a5a', '344f5e', '3e5665', '47606a'].map(rgb);

function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function hull(out, front, rear, levels, halves, detail) {
  for (let i = 0; i < levels.length - 1; i++) {
    const [z, y, width] = levels[i],
      [b, top, w] = levels[i + 1];
    quad(out, 'wall', [-width, -0.44, z], [-w, -0.44, b], [-w, top, b], [-width, y, z], stone);
    quad(out, 'wall', [w, -0.44, b], [width, -0.44, z], [width, y, z], [w, top, b], white);
    quad(out, 'roof', [-width, y, z], [-w, top, b], [w, top, b], [width, y, z], green[i % 4]);
    if (detail)
      for (const s of [-1, 1]) {
        beam(out, 'metal', [s * width, y + 0.36, z], [s * w, top + 0.36, b], 0.36, 0.75, edge);
        if (i > 0)
          beam(out, 'wall', [s * width, y - 2.0, z], [s * w, top - 2.0, b], 0.48, 0.38, edge);
      }
  }
  quad(
    out,
    'wall',
    [-halves[0], -0.44, front],
    [-halves[0], levels[0][1], front],
    [halves[0], levels[0][1], front],
    [halves[0], -0.44, front],
    stone,
  );
  quad(
    out,
    'wall',
    [halves[1], -0.44, rear],
    [halves[1], levels.at(-1)[1], rear],
    [-halves[1], levels.at(-1)[1], rear],
    [-halves[1], -0.44, rear],
    white,
  );
}
function terracedApproach(out, detail) {
  const levels = [
    [-140, 1.8, 9],
    [-118, 4.2, 20],
    [-92, 7.4, 28],
    [-58, 9.0, 35],
    [-22, 16.8, 39],
    [23, 18, 40],
    [89, 19.6, 38],
    [127, 17.0, 31],
    [140, 13.9, 25],
  ];
  hull(out, -140, 140, levels, [9, 25], detail);
  box(out, 'wall', [-35.3, -0.26, 121], [35.3, 1.04, 140.2], edge);
  box(out, 'glass', [-10.5, 1.26, 139.4], [25.4, 14.4, 141.18], shade);
  box(out, 'metal', [-10.8, 13.75, 139.5], [26.75, 14.86, 143.45], white);
  box(out, 'metal', [-6.26, 6.1, 141.2], [25.01, 13.23, 141.58], screen);
  const steps = [7, 13, 18, 23][detail];
  for (let i = 0; i < steps; i++) {
    const u = i / steps,
      dz = 25 / steps,
      z = 140 - 25 * u;
    box(out, 'wall', [-30.5, 0.15, z - dz], [-14.2, 1.24 + 17.8 * u, z], white);
  }
  if (detail) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < (detail + 3) * 3; i++) {
        const z = -42 + (i * 129) / ((detail + 3) * 3 - 1),
          x = s * (34.0 - (i % 3) * 1.2);
        const y = 13.4 + 5 * Math.min(1, (z + 42) / 70);
        box(out, 'roof', [x - 1.45, y, z - 1.72], [x + 1.45, y + 0.84, z + 1.72], green[i % 4]);
      }
      for (let j = 4; j < levels.length - 2; j++) {
        const [z, , w] = levels[j];
        const [nextZ, , nextW] = levels[j + 1];
        beam(out, 'glass', [s * w, 6.7, z], [s * nextW, 6.7, nextZ], 0.31, 4.1, shade);
      }
    }
  }
}

function auditorium(out, detail) {
  const n = [12, 18, 24, 32][detail],
    m = [6, 9, 12, 15][detail];
  function pt(i, j) {
    const q = (Math.PI * (i + 0.25)) / (m + 0.5),
      a = (2 * Math.PI * (j + 0.5 * (i % 2))) / n;
    const s = Math.sin(q);
    return [26.2 * s * Math.cos(a), 20.5 - 17.4 * Math.cos(q), -88 + 30.8 * s * Math.sin(a)];
  }
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const a = pt(i, j),
        b = pt(i, j + 1),
        c = pt(i + 1, j + 1),
        d = pt(i + 1, j);
      quad(out, 'glass', a, d, c, b, eggglass[(i * 3 + j) % 4]);
      if (detail && ((i + j) % 2 === 0 || detail >= 2)) {
        beam(out, 'wood', a, d, 0.26, 0.18, timber);
        if (detail >= 2)
          beam(out, 'wood', a, i % 2 === 0 ? c : pt(i + 1, j - 1), 0.22, 0.18, timber);
      }
      if (i === 0) tri(out, 'glass', [0, 3.1, -88], a, b, eggglass[0]);
      if (i === m - 1) tri(out, 'glass', [0, 37.9, -88], c, d, eggglass[1]);
    }
  }
}

function solarSail(out, detail) {
  const across = [9, 16, 22, 30][detail],
    rise = [6, 9, 13, 17][detail];
  function pt(u, v) {
    const width = 1.6 + 1.91 * Math.pow(1 - v, 1.12);
    const a = -0.8 + 0.48 * v + (u - 0.54) * width;
    const r = 33.2 - 5.1 * v + 1.9 * Math.sin(Math.PI * v);
    return [r * Math.cos(a), 5.9 + 39.1 * v, -87.3 + r * 1.15 * Math.sin(a)];
  }
  for (let i = 0; i < rise; i++) {
    for (let j = 0; j < across; j++) {
      const a = pt(j / across, i / rise),
        b = pt((j + 1) / across, i / rise),
        c = pt((j + 1) / across, (i + 1) / rise),
        d = pt(j / across, (i + 1) / rise);
      if (
        j < Math.floor((i / rise) * across * 0.52) ||
        j > across - 2 - Math.floor((i / rise) * across * 0.25)
      )
        continue;
      quad(out, 'glass', a, b, c, d, solar[(i * 3 + j) % 4]);
      const rear = ([x, y, z]) => [x - 0.2, y, z + 0.12];
      quad(out, 'metal', rear(a), rear(d), rear(c), rear(b), solar[(i + j + 1) % 4]);
      if (detail === 3 && j % 3 === 0) beam(out, 'metal', a, b, 0.12, 0.09, edge);
    }
  }
  for (const u of [0.19, 0.44, 0.67, 0.81]) {
    const [x, y, z] = pt(u, 0);
    beam(out, 'metal', [x * 0.81, 0.52, z], [x, y + 0.4, z], 0.62, 0.56, shade);
  }
  let prior = pt(0, 0);
  for (let j = 1; j <= across; j++) {
    const p = pt(j / across, 0);
    beam(out, 'metal', prior, p, 0.4, 0.43, shade);
    prior = p;
  }
}

function venue(out, detail) {
  terracedApproach(out, detail);
  auditorium(out, detail);
  solarSail(out, detail);
}
export const buildSkyline = (out) => venue(out, 0);
export const buildDistrict = (out) => venue(out, 1);
export const buildStreet = (out) => venue(out, 2);
export const buildCloseup = (out) => venue(out, 3);
