import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { joinedBeamPath } from '../../../../../../../../packages/worldgen/scripts/joined-path.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const c = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  deck: { slot: 'roof', graph: 'wood_plain', roughness: 0.92 },
  rail: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  support: { slot: 'foundation', graph: 'wood_plain', roughness: 0.96 },
};
const colors = { deck: rgb('93948e'), rail: rgb('cbc9bf'), support: rgb('777970') };
const position = (p) => [p.x, p.deck, p.z];
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const a = position(points[0]),
    b = position(points.at(-1)),
    axis = b.map((v, i) => v - a[i]),
    length = axis.reduce((s, n) => s + n * n, 0);
  let far = -1,
    index = -1;
  for (let i = 1; i < points.length - 1; i++) {
    const v = position(points[i]).map((n, j) => n - a[j]),
      t = Math.max(0, Math.min(1, v.reduce((s, n, j) => s + n * axis[j], 0) / length)),
      distance = Math.hypot(...v.map((n, j) => n - t * axis[j]));
    if (distance > far) {
      far = distance;
      index = i;
    }
  }
  return far > tolerance
    ? [
        ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
        ...simplify(points.slice(index), tolerance),
      ]
    : [points[0], points.at(-1)];
}
function at(p, s) {
  let i = p.samples.findIndex((q) => q.s >= s);
  i = i < 1 ? (i < 0 ? p.samples.length - 1 : 1) : i;
  const a = p.samples[i - 1],
    b = p.samples[i],
    t = (s - a.s) / (b.s - a.s),
    dx = b.x - a.x,
    dz = b.z - a.z,
    len = Math.hypot(dx, dz);
  return {
    x: a.x + dx * t,
    z: a.z + dz * t,
    deck: a.deck + (b.deck - a.deck) * t,
    ground: a.ground + (b.ground - a.ground) * t,
    s,
    n: [-dz / len, dx / len],
  };
}
function strip(out, slot, points, width, color) {
  for (let i = 1; i < points.length; i++) {
    const q = [points[i - 1][0], points[i - 1][1], points[i][1], points[i][0]];
    if (normalFor(...q.slice(0, 3))[1] < 0) q.reverse();
    quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
  }
}
function ribbon(out, slot, path, width, offset, height, color) {
  const center = path.map((p, i) => {
      const a = path[Math.max(0, i - 1)],
        b = path[Math.min(path.length - 1, i + 1)],
        len = Math.hypot(b.x - a.x, b.z - a.z),
        n = [-(b.z - a.z) / len, (b.x - a.x) / len];
      return [p.x + n[0] * offset, p.deck + height - 0.001, p.z + n[1] * offset];
    }),
    m = joinedBeamPath(center, width, 0.002, false);
  for (let i = 0; i < m.indices.length; i += 3) {
    const p = m.indices.slice(i, i + 3).map((k) => m.positions.slice(k * 3, k * 3 + 3)),
      n = normalFor(...p);
    if (n[1] > 0.5)
      out.addTriangle(
        slot,
        'palette:#ffffff',
        p,
        n,
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        color,
      );
  }
}
function hull(points) {
  const sorted = points.sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const half = (ps) => {
    const h = [];
    for (const p of ps) {
      while (h.length > 1 && cross(h.at(-2), h.at(-1), p) <= 0) h.pop();
      h.push(p);
    }
    return h;
  };
  return [...half(sorted).slice(0, -1), ...half([...sorted].reverse()).slice(0, -1)];
}
function build(out, tier) {
  for (const j of c.junctions.filter((j) => j.degree > 2)) {
    const ends = [];
    for (const p of c.paths)
      for (const [index, end] of p.ends.entries())
        if (end.key === j.key) {
          const q = at(p, index === 0 ? 1.1 : p.length - 1.1);
          ends.push(
            [q.x + q.n[0] * 0.9, q.z + q.n[1] * 0.9],
            [q.x - q.n[0] * 0.9, q.z - q.n[1] * 0.9],
          );
        }
    const ring = hull(ends).reverse();
    loft(
      out,
      'deck',
      [ring.map(([x, z]) => [x, j.deck - 0.09, z]), ring.map(([x, z]) => [x, j.deck, z])],
      colors.deck,
    );
  }
  for (const p of c.paths) {
    const start = p.ends[0].degree > 2 ? 1.1 : 0,
      end = p.length - (p.ends[1].degree > 2 ? 1.1 : 0);
    const samples = [
        at(p, start),
        ...p.samples.filter((s) => s.s > start && s.s < end),
        at(p, end),
      ],
      path = tier === 4 ? samples : simplify(samples, [0.32, 0.22, 0.08, 0.025][tier]);
    if (tier === 0) ribbon(out, 'deck', path, 1.8, 0, 0, colors.deck);
    else
      beamPath(
        out,
        'deck',
        path.map((q) => [q.x, q.deck - 0.045, q.z]),
        1.8,
        0.09,
        colors.deck,
      );
    if (tier >= 3)
      for (let s = start + 0.15; s < end; s += tier === 4 ? 0.4 : 1.4) {
        const q = at(p, s);
        beam(
          out,
          'deck',
          [q.x - q.n[0] * 0.895, q.deck + 0.003, q.z - q.n[1] * 0.895],
          [q.x + q.n[0] * 0.895, q.deck + 0.003, q.z + q.n[1] * 0.895],
          0.014,
          0.008,
          rgb('70736d'),
        );
      }
    if (tier === 0) continue;
    for (const side of [-1, 1]) {
      const rail = path.map((q, i) => {
        const a = path[Math.max(0, i - 1)],
          b = path[Math.min(path.length - 1, i + 1)],
          len = Math.hypot(b.x - a.x, b.z - a.z),
          n = [-(b.z - a.z) / len, (b.x - a.x) / len];
        return [q.x + n[0] * side * 0.85, q.deck + 1.02, q.z + n[1] * side * 0.85];
      });
      if (tier === 1) ribbon(out, 'rail', path, 0.1, side * 0.85, 1.02, colors.rail);
      else {
        beamPath(out, 'rail', rail, 0.1, 0.065, colors.rail);
        beamPath(
          out,
          'rail',
          rail.map((q) => [q[0], q[1] - 0.83, q[2]]),
          0.055,
          0.07,
          colors.rail,
        );
      }
      for (let s = start; s <= end; s += [0, 25, 5, 3, 2][tier]) {
        const q = at(p, s),
          x = q.x + q.n[0] * side * 0.85,
          z = q.z + q.n[1] * side * 0.85;
        beam(
          out,
          'rail',
          [x, q.ground - 0.08, z],
          [x, q.deck + 1.055, z],
          0.095,
          0.095,
          colors.rail,
        );
      }
      if (tier >= 3)
        for (let s = start + 0.3; s < end; s += tier === 4 ? 0.4 : 1.1) {
          const q = at(p, s),
            x = q.x + q.n[0] * side * 0.85,
            z = q.z + q.n[1] * side * 0.85;
          beam(out, 'rail', [x, q.deck + 0.2, z], [x, q.deck + 1.02, z], 0.042, 0.042, colors.rail);
        }
    }
    for (const [i, endpoint] of p.ends.entries())
      if (endpoint.degree === 1 && !endpoint.links.length) {
        const q = at(p, i === 0 ? 0 : p.length);
        for (const h of tier > 1 ? [0.19, 1.02] : [1.02])
          beam(
            out,
            'rail',
            [q.x - q.n[0] * 0.85, q.deck + h, q.z - q.n[1] * 0.85],
            [q.x + q.n[0] * 0.85, q.deck + h, q.z + q.n[1] * 0.85],
            0.08,
            0.065,
            colors.rail,
          );
      }
  }
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 }),
  buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 }),
  buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 }),
  buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 }),
  buildMaster = (out) => build(out, 4);
