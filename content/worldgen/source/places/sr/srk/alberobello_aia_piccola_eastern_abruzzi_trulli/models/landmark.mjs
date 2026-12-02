// The three mapped Galilei groups share the standard lime, oak and dry stone surfaces.
import { readFileSync } from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  surfaces as baseSurfaces,
  buildTrulliLane,
} from '../../../../../../../../packages/worldgen/scripts/trulli-lane-geometry.mjs';

const { houses } = JSON.parse(
  readFileSync(new URL('./abruzzi-east-controls.json', import.meta.url), 'utf8'),
);
export const surfaces = {
  ...baseSurfaces,
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
};

const hippedStone = rgb('777870');
const ridgeLime = rgb('b2b0a2');
const terraceStone = rgb('c4bca8');
const roofTile = rgb('a46861');
const paleLimestone = rgb('a49f94');
const limeWall = rgb('e9e5d8');

const xyz = ([x, z, y], rise = 0) => [x, y + rise, z];
const mix = (a, b, fraction) => a.map((value, i) => value + (b[i] - value) * fraction);
const tint = (base, strength) => base.map((v) => Math.min(1, v * strength));

function face(out, slot, points, color, expected = [0, 1, 0]) {
  const surface = points.slice();
  const normal = normalFor(...surface);
  if (normal.reduce((dot, value, i) => dot + value * expected[i], 0) < 0) surface.reverse();
  out.addTriangle(slot, '', surface, normalFor(...surface), null, color);
}

function quad(out, slot, [a, b, c, d], color, expected) {
  face(out, slot, [a, b, c], color, expected);
  face(out, slot, [a, c, d], color, expected);
}

function hip(out, roof, tier) {
  const [a, b, c, d] = roof.eaves.map((p) => xyz(p, -0.06));
  const height = roof.ridge.reduce((sum, p) => sum + p[2], 0) / 2 + roof.rise;
  const [first, last] = roof.ridge.map(([x, z]) => [x, height, z]);
  const slot = roof.finish === 'tile' ? 'tile' : 'dryStone';
  const color = roof.finish === 'tile' ? roofTile : hippedStone;
  const sides = [
    [a, b, last, first],
    [b, c, last, last],
    [c, d, first, last],
    [d, a, first, first],
  ];
  const courses = [1, 2, 6, 12][tier];
  for (const [left, right, highRight, highLeft] of sides) {
    for (let i = 0; i < courses; i++) {
      const base = i / courses;
      const upper = (i + 1) / courses;
      const from = mix(left, highLeft, base);
      const to = mix(right, highRight, base);
      const toward = mix(right, highRight, upper);
      const away = mix(left, highLeft, upper);
      const shade = tier >= 2 ? tint(color, [0.94, 1.01, 0.98, 1.045][i % 4]) : color;
      // Triangle end faces converge at one end of the same closed ridge.
      face(out, slot, [from, to, toward], shade);
      if (upper < 1 || highLeft !== highRight) face(out, slot, [from, toward, away], shade);
    }
  }
  if (tier >= 1) {
    const [dx, , dz] = last.map((v, i) => v - first[i]);
    const length = Math.hypot(dx, dz);
    const offset = [(-dz / length) * 0.085, 0.017, (dx / length) * 0.085];
    const shift = (point, sign) => [
      point[0] + sign * offset[0],
      point[1] + offset[1],
      point[2] + sign * offset[2],
    ];
    quad(
      out,
      'finial',
      [shift(first, -1), shift(last, -1), shift(last, 1), shift(first, 1)],
      ridgeLime,
    );
  }
}

function terrace(out, perimeter, tier) {
  const [cx, cz] = perimeter.reduce(
    ([a, b], [x, z]) => [a + x / perimeter.length, b + z / perimeter.length],
    [0, 0],
  );
  const winding = Math.sign(
    perimeter.reduce((area, [x, z], i) => {
      const [u, v] = perimeter[(i + 1) % perimeter.length];
      return area + x * v - z * u;
    }, 0),
  );
  const high = tier ? 0.5 : 0.42;
  const center = (p) => [cx, p[2], cz];
  const width = tier >= 2 ? 0.18 : 0.13;
  for (const [i, p] of perimeter.entries()) {
    const q = perimeter[(i + 1) % perimeter.length];
    const inset = (v, height) => {
      const length = Math.hypot(v[0] - cx, v[1] - cz);
      const moved = mix(xyz(v, height), center(v), width / length);
      return [moved[0], v[2] + height, moved[2]];
    };
    const ap = xyz(p, -0.07),
      aq = xyz(q, -0.07),
      bp = xyz(p, high),
      bq = xyz(q, high);
    const c = inset(q, high),
      d = inset(p, high);
    const outward = [(q[1] - p[1]) * winding, 0, (p[0] - q[0]) * winding];
    quad(out, 'whitewash', [ap, aq, bq, bp], limeWall, outward);
    quad(
      out,
      'whitewash',
      [inset(p, -0.05), d, c, inset(q, -0.05)],
      tint(limeWall, 0.92),
      outward.map((value) => -value),
    );
    quad(out, 'finial', [bp, bq, c, d], ridgeLime);
  }
}

function closestCone(points, cones) {
  const [x, , z] = points.reduce(
    (center, point) => center.map((v, i) => v + point[i] / points.length),
    [0, 0, 0],
  );
  let distance = Infinity;
  let nearest;
  for (const cone of cones) {
    const [u, v] = cone.center;
    const d = Math.hypot(x - u, z - v);
    if (d < distance) {
      distance = d;
      nearest = cone;
    }
  }
  return nearest;
}

function build(out, tier) {
  for (const house of houses) {
    const mappedSurfaces = {
      addQuad: (...args) => out.addQuad(...args),
      addConvexPolygon: (...args) => out.addConvexPolygon(...args),
      addTriangle(slot, material, points, normal, uv, color) {
        let tint = color;
        if (slot === 'dryStone') {
          if (house.terrace) tint = terraceStone;
          else {
            tint = color.map((value, i) => value * [0.91, 0.95, 1.12][i]);
            if (normal[1] < 0.94 && closestCone(points, house.cones)?.paler)
              tint = tint.map((value, i) => value * 0.35 + paleLimestone[i] * 0.65);
          }
        }
        out.addTriangle(slot, material, points, normal, uv, tint);
      },
    };
    buildTrulliLane(mappedSurfaces, [house], tier);
    for (const roof of house.hips) hip(out, roof, tier);
    if (house.terrace) terrace(out, house.terrace, tier);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
