import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import support from '../native-map.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  grass: { slot: 'roof', graph: 'earth_rammed', roughness: 0.98 },
  sod: { slot: 'wall', graph: 'earth_adobe', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_weatherboard', roughness: 0.89 },
  recess: { slot: 'door', localRef: 'palette:#ffffff', roughness: 1 },
};

const ring = support.entries[0].ring.slice(0, -1);
const frame = wallFace(ring[9], ring[8]);
const width = (x, z) => x * frame.normal[0] + z * frame.normal[1];
const axial = (x, z) => x * frame.along[0] + z * frame.along[1];
const plan = ring.map(([x, z]) => [
  axial(x - frame.origin[0], z - frame.origin[1]),
  width(x - frame.origin[0], z - frame.origin[1]),
]);
const ordered = plan.map(([a]) => a).sort((a, b) => a - b);
const min = ordered[0],
  max = ordered.at(-1);
const lerp = (a, b, t) => a + (b - a) * t;
const peat = rgb('665345'),
  loam = rgb('554339'),
  lichen = rgb('716944');
const moss = rgb('697438'),
  turf = rgb('536a2d'),
  straw = rgb('8a8350');
const weathered = rgb('9c9890'),
  wood = rgb('877d68'),
  black = rgb('2d241b');
const mix = (a, b, t) => a.map((c, i) => lerp(c, b[i], t));

function sides(u) {
  const hits = [];
  for (let i = 0; i < plan.length; i++) {
    const [a, c] = plan[i],
      [b, d] = plan[(i + 1) % plan.length];
    if (u >= Math.min(a, b) - 1e-8 && u <= Math.max(a, b) + 1e-8 && Math.abs(a - b) > 1e-10)
      hits.push(lerp(c, d, (u - a) / (b - a)));
  }
  return [Math.min(...hits), Math.max(...hits)];
}
const shoulder = (u) =>
  0.56 + 3.76 * Math.pow(Math.max(0, Math.sin((Math.PI * (u - min)) / (max - min))), 0.44);
const lip = (u) => 0.96 + 0.14 * Math.sin((u - min) * 0.367);
function roofPoint(u, r, detail) {
  const [east, west] = sides(u);
  const d = lerp(east, west, (r + 1) / 2);
  const curve = Math.pow(Math.max(0, 1 - r * r), 0.74);
  const relief =
    detail < 2 ? 0 : Math.sin(u * 3.77 + r * 13.8) * Math.sin(r * 7.13 - u * 0.65) * curve * 0.058;
  return frame.P(u, lip(u) + shoulder(u) * curve + relief, d);
}

function roof(out, lod) {
  const rows = [9, 18, 30, 45][lod],
    bays = [2, 5, 9, 13][lod];
  const stations = [
    ...new Set([
      min + 0.001,
      max - 0.001,
      ...ordered.slice(1, -1),
      ...Array.from({ length: rows - 1 }, (_, i) => lerp(min, max, (i + 1) / rows)),
    ]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < stations.length; i++)
    for (let j = 0; j < bays; j++) {
      const a = stations[i - 1],
        b = stations[i],
        x = -1 + (2 * j) / bays,
        y = -1 + (2 * (j + 1)) / bays;
      const patch =
        0.5 +
        0.5 *
          Math.sin((a + b) * 0.481 + (x + y) * 6.78) *
          Math.cos((a + b) * 0.598 - (x + y) * 2.84);
      const color = mix(mix(turf, moss, patch), straw, Math.pow(patch, 3) * 0.41);
      const A = roofPoint(a, x, lod),
        B = roofPoint(b, x, lod),
        C = roofPoint(b, y, lod),
        D = roofPoint(a, y, lod);
      tri(out, 'grass', A, C, B, color);
      tri(out, 'grass', A, D, C, color);
    }
  if (lod > 1)
    for (let i = 1; i <= rows; i++)
      for (let j = 0; j < 6; j++) {
        const pulse = 0.5 + 0.5 * Math.sin(i * 14.63 + j * 17.57);
        const u = lerp(min, max, (i - 0.6 + 0.2 * pulse) / rows);
        const r = -0.98 + ((j + 0.23 + 0.51 * pulse) * 1.96) / 6;
        const p = roofPoint(u, r, lod);
        if (pulse < 0.26) continue;
        const root = [p[0], p[1] + 0.013, p[2]];
        const h = 0.047 + 0.117 * pulse;
        for (const sign of [-1, 1]) {
          const base = [root[0] + sign * 0.045, root[1], root[2] + 0.043];
          const tip = [root[0] + sign * 0.025, root[1] + h, root[2] + 0.096];
          const color = mix(turf, straw, pulse * 0.6);
          tri(out, 'grass', root, base, tip, color);
          tri(out, 'grass', root, tip, base, color);
        }
      }
}

const mainSide = wallFace(ring[5], ring[2]);
const doors = [7.32, 16.3];
function walls(out, lod) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[(i + 1) % ring.length],
      b = ring[i],
      face = wallFace(a, b);
    const east = i >= 2 && i <= 4;
    const dist = (x, z) =>
      (x - mainSide.origin[0]) * mainSide.along[0] + (z - mainSide.origin[1]) * mainSide.along[1];
    const shift = dist(...a);
    const cells = lod < 2 ? 1 : Math.ceil(face.length / (lod === 3 ? 0.96 : 1.65));
    const rows = lod === 0 ? 1 : lod === 1 ? 3 : 5;
    const splits = [
      0,
      face.length,
      ...Array.from({ length: cells - 1 }, (_, k) => (face.length * (k + 1)) / cells),
    ];
    if (east)
      for (const u of doors)
        for (const end of [u - 0.53, u + 0.53]) {
          const cut = end - shift;
          if (cut > 0 && cut < face.length) splits.push(cut);
        }
    splits.sort((a, b) => a - b);
    for (let k = 1; k < splits.length; k++) {
      const start = splits[k - 1],
        end = splits[k];
      if (east && doors.some((u) => Math.abs((start + end) / 2 + shift - u) < 0.529)) continue;
      if (lod > 1)
        quad4(
          out,
          'sod',
          face.P(start, -0.64),
          face.P(end, -0.64),
          face.P(end, 1.13),
          face.P(start, 1.13),
          loam,
        );
      for (let row = 0; row < rows; row++) {
        const t = (row + 1) / rows,
          bottom = -0.62 + (row / rows) * 1.66;
        const top = -0.62 + t * 1.74;
        const tint = mix(
          mix(peat, loam, 0.5 + 0.5 * Math.sin(k * 3.962 + i * 0.92 + row * 1.304)),
          lichen,
          t * t * 0.37,
        );
        const depth = lod < 2 ? 0 : 0.031 + 0.024 * Math.sin(k * 3.71 + row * 2.421 + i * 0.718);
        const A = face.P(start, bottom, depth),
          B = face.P(end, bottom, depth);
        quad4(out, 'sod', A, B, face.P(end, top, depth), face.P(start, top, depth), tint);
      }
    }
  }
}

function portal(out, u, lod) {
  const B = mainSide.P(u, 0, 0);
  const F = facade([B[0], B[2]], mainSide.along);
  const s = 0.54,
    l = -0.38,
    w = 0.18;
  fbox(out, 'recess', F, -s, s, -0.22, 1.76, l - 0.22, l, black);
  fbox(out, 'timber', F, -s - w, -s, -0.27, 1.73, l, 0.21, wood);
  fbox(out, 'timber', F, s, s + w, -0.27, 1.73, l, 0.21, wood);
  fbox(out, 'timber', F, -s - w, s + w, 1.56, 1.8, l, 0.27, weathered);
  tri(out, 'timber', F.P(-0.84, 1.68, 0.31), F.P(0.84, 1.68, 0.31), F.P(0, 2.61, 0.31), weathered);
  const horn = lod === 0 ? 0 : 0.19;
  for (const sign of [-1, 1]) {
    const A = F.P(sign * 0.86, 1.73, 0.34),
      B = F.P(-sign * horn, 2.7 + horn, 0.34);
    const C = F.P(-sign * (horn + 0.1), 2.62 + horn, 0.34),
      D = F.P(sign * 0.78, 1.65, 0.34);
    if (sign < 0) quad4(out, 'timber', A, D, C, B, weathered);
    else quad4(out, 'timber', A, B, C, D, weathered);
    quad4(
      out,
      'timber',
      F.P(sign * 0.86, 1.73, -0.68),
      A,
      B,
      F.P(-sign * horn, 2.7 + horn, -0.68),
      wood,
    );
  }
  if (lod > 1) fbox(out, 'timber', F, -0.56, 0.56, -0.25, -0.1, -0.48, 0.32, wood);
}

function stoveHood(out, u, lod) {
  const P = roofPoint(u, 0, lod);
  const F = facade([P[0], P[2]], frame.along);
  const y = P[1] - 0.25;
  fbox(out, 'timber', F, -0.31, 0.31, y, y + 0.88, -0.32, 0.33, weathered);
  fbox(out, 'timber', F, -0.43, 0.43, y + 0.88, y + 0.98, -0.44, 0.44, wood);
  if (lod > 0) {
    fbox(out, 'recess', F, -0.23, 0.23, y + 0.72, y + 0.82, 0.331, 0.349, black);
    fbox(out, 'recess', F, -0.22, 0.22, y + 0.72, y + 0.82, -0.35, -0.321, black);
  }
}

function build(out, lod) {
  roof(out, lod);
  walls(out, lod);
  for (const u of doors) portal(out, u, lod);
  for (const t of [0.18, 0.39, 0.61, 0.82]) stoveHood(out, lerp(min, max, t), lod);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
