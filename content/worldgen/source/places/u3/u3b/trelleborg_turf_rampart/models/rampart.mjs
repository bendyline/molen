import controls from '../site-controls.json' with { type: 'json' };
import {
  normalFor,
  beam,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad, box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  turf: { slot: 'wall', graph: 'earth_rammed', roughness: 1 },
  soil: { slot: 'foundation', graph: 'stone_drywall', roughness: 1 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
};
const center = [0, -11.700578297488391],
  phase = Math.atan2(17.466080648824572, 91.40016961225774),
  Y0 = -3;
const grid = new Map(controls.ground.grid.map((p) => [p.x + '/' + p.z, p.h]));
export function ground(x, z) {
  const a = Math.floor(x / 5) * 5,
    b = Math.floor(z / 5) * 5,
    u = (x - a) / 5,
    v = (z - b) / 5;
  return (
    grid.get(a + '/' + b) * (1 - u) * (1 - v) +
    grid.get(a + 5 + '/' + b) * u * (1 - v) +
    grid.get(a + '/' + (b + 5)) * (1 - u) * v +
    grid.get(a + 5 + '/' + (b + 5)) * u * v
  );
}
const turf = ['96b18a', '97b28b', '95b089', '98b38c', '95b18a'].map(rgb),
  wood = rgb('8f8b78'),
  soil = rgb('88877b');
function vertex(r, a) {
  const x = center[0] + r * Math.cos(a),
    z = center[1] + r * Math.sin(a),
    d = (Math.abs(Math.sin(2 * (a - phase))) * r) / 2;
  const rise = r < 66 ? 0 : r < 75 ? (r - 66) / 9 : r < 78 ? 1 : r < 89 ? (89 - r) / 11 : 0;
  const gate = 1;
  const height = 3.15 * (1 + 0.035 * Math.sin(a * 3) + 0.018 * Math.cos(a * 7)) * rise * gate;
  return [x, ground(x, z) + height - Y0 - 0.04, z];
}
function triangle(out, p, color, slot = 'turf') {
  out.addTriangle(
    slot,
    'metric:uv',
    p,
    normalFor(...p),
    p.map((v) => [v[0], v[2]]),
    color,
  );
}
function bank(out, d) {
  const n = [12, 28, 60, 96][d],
    radii =
      d === 0
        ? [66, 75, 78, 89]
        : d === 1
          ? [66, 69, 72, 75, 78, 82, 85, 89]
          : [66, 67.5, 69, 70.5, 72, 73.5, 75, 76.5, 78, 80, 82, 84, 86, 89];
  for (let q = 0; q < 4; q++)
    for (let j = 0; j < n; j++) {
      const a = phase + (q * Math.PI) / 2 + 0.032 + ((Math.PI / 2 - 0.064) * j) / n,
        b = phase + (q * Math.PI) / 2 + 0.032 + ((Math.PI / 2 - 0.064) * (j + 1)) / n;
      for (let k = 0; k < radii.length - 1; k++) {
        const p = [
            vertex(radii[k], a),
            vertex(radii[k], b),
            vertex(radii[k + 1], b),
            vertex(radii[k + 1], a),
          ],
          color = turf[(Math.floor(j / 9) + q) % turf.length];
        triangle(out, [p[0], p[1], p[2]], color);
        triangle(out, [p[0], p[2], p[3]], color);
      }
    }
  for (let q = 0; q < 4; q++)
    for (const [edge, side] of [
      [0.032, 1],
      [Math.PI / 2 - 0.032, -1],
    ]) {
      const a = phase + (q * Math.PI) / 2 + edge;
      for (let k = 0; k < radii.length - 1; k++) {
        const p = vertex(radii[k], a),
          r = vertex(radii[k + 1], a),
          b = [p[0], ground(p[0], p[2]) - Y0 - 0.18, p[2]],
          s = [r[0], ground(r[0], r[2]) - Y0 - 0.18, r[2]],
          corners = side > 0 ? [b, p, r, s] : [s, r, p, b];
        triangle(out, [corners[0], corners[1], corners[2]], soil, 'soil');
        triangle(out, [corners[0], corners[2], corners[3]], soil, 'soil');
      }
    }
  // Skin extends into stock ground at both toes; no terrain replacement or hidden court floor.
}
function stairs(out, d) {
  const rows = controls.routes.find((f) => f.properties.kind_detail === 'steps').local;
  for (const path of rows) {
    let [a, b] = path;
    if (Math.hypot(a[0], a[1] - center[1]) < Math.hypot(b[0], b[1] - center[1])) [a, b] = [b, a];
    const dx = a[0] - b[0],
      dz = a[1] - b[1],
      len = Math.hypot(dx, dz),
      nx = -dz / len,
      nz = dx / len,
      w = 0.82,
      low = ground(...b) + 0.29,
      high =
        vertex(Math.hypot(a[0], a[1] - center[1]), Math.atan2(a[1] - center[1], a[0]))[1] +
        Y0 +
        0.06;
    const point = (u, y, side = 0) => [
      b[0] + dx * u + nx * side,
      y - Y0,
      b[1] + dz * u + nz * side,
    ];
    if (d === 0) {
      const p = [
        point(0, low, -w / 2),
        point(0, low, w / 2),
        point(1, high, w / 2),
        point(1, high, -w / 2),
      ];
      triangle(out, [p[0], p[1], p[2]], wood, 'wood');
      triangle(out, [p[0], p[2], p[3]], wood, 'wood');
    } else {
      const count = Math.max(8, Math.ceil((high - low) / 0.17));
      for (let j = 0; j < count; j++) {
        const t = j / count,
          u = (j + 1) / count,
          y = low + (high - low) * u,
          p = [point(t, y, -w / 2), point(t, y, w / 2), point(u, y, w / 2), point(u, y, -w / 2)];
        quad(out, 'wood', p, [0, 1, 0], wood);
        if (d > 1) {
          const l = low + (high - low) * t,
            p2 = [point(t, l, -w / 2), point(t, l, w / 2), point(t, y, w / 2), point(t, y, -w / 2)];
          quad(out, 'wood', p2, [-dx / len, 0, -dz / len], wood);
        }
      }
    }
    for (const side of [-w / 2, w / 2]) {
      beam(out, 'wood', point(0, low + 0.92, side), point(1, high + 0.92, side), 0.055, 0.06, wood);
      const count = d === 0 ? 2 : Math.ceil(len / 1.65);
      for (let j = 0; j <= count; j++) {
        const t = j / count,
          y = low + (high - low) * t;
        beam(out, 'wood', point(t, y - 0.08, side), point(t, y + 0.94, side), 0.065, 0.065, wood);
      }
    }
  }
}
function build(out, d) {
  bank(out, d);
  stairs(out, d);
}
export const buildSkyline = (out) => build(out, 0),
  buildDistrict = (out) => build(out, 1),
  buildStreet = (out) => build(out, 2),
  buildCloseup = (out) => build(out, 3),
  buildMaster = buildCloseup;
