import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const c = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  deck: { slot: 'roof', graph: 'wood_plain', roughness: 0.92 },
  rail: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  support: { slot: 'foundation', graph: 'wood_plain', roughness: 0.96 },
};
const colors = { deck: rgb('93948e'), rail: rgb('cbc9bf'), support: rgb('777970') };
const samples = c.samples;
function at(s) {
  let i = samples.findIndex((p) => p.s >= s);
  if (i < 1) i = i < 0 ? samples.length - 1 : 1;
  const a = samples[i - 1],
    b = samples[i],
    t = (s - a.s) / (b.s - a.s),
    dx = b.x - a.x,
    dz = b.z - a.z,
    len = Math.hypot(dx, dz);
  return {
    x: a.x + dx * t,
    z: a.z + dz * t,
    y: a.deck + (b.deck - a.deck) * t,
    ground: a.ground + (b.ground - a.ground) * t,
    n: [-dz / len, dx / len],
  };
}

function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const a = points[0],
    b = points.at(-1),
    axis = [b.x - a.x, b.deck - a.deck, b.z - a.z],
    length = axis.reduce((s, n) => s + n * n, 0);
  let far = -1,
    index = -1;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i],
      v = [p.x - a.x, p.deck - a.deck, p.z - a.z],
      t = Math.max(0, Math.min(1, v.reduce((s, n, j) => s + n * axis[j], 0) / length));
    const d = Math.hypot(...v.map((n, j) => n - t * axis[j]));
    if (d > far) {
      far = d;
      index = i;
    }
  }
  return far > tolerance
    ? [
        ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
        ...simplify(points.slice(index), tolerance),
      ]
    : [a, b];
}
function renderSamples(tier) {
  if (tier >= 2) return samples;
  const cuts = [
    0,
    ...samples.flatMap((p, i) => (c.junctions.some((j) => Math.abs(p.s - j.s) < 4) ? [i] : [])),
    samples.length - 1,
  ].sort((a, b) => a - b);
  return [
    ...new Set(
      cuts
        .slice(1)
        .flatMap((end, i) => simplify(samples.slice(cuts[i], end + 1), tier === 0 ? 0.2 : 0.07)),
    ),
  ];
}
function build(out, tier) {
  const path = renderSamples(tier);
  const deck = path.map((p) => [p.x, p.deck - 0.045, p.z]);
  beamPath(out, 'deck', deck, 1.8, 0.09, colors.deck);
  if (tier >= 2) {
    const spacing = tier === 3 ? 0.21 : 0.62;
    for (let s = 0.12; s < c.length; s += spacing) {
      const p = at(s),
        a = [p.x - p.n[0] * 0.895, p.y + 0.003, p.z - p.n[1] * 0.895],
        b = [p.x + p.n[0] * 0.895, p.y + 0.003, p.z + p.n[1] * 0.895];
      beam(out, 'deck', a, b, 0.014, 0.008, rgb('70736d'));
    }
  }
  const gap = (s, side) => c.junctions.some((j) => j.side === side && Math.abs(j.s - s) < 1.45);
  for (const side of [-1, 1]) {
    const rail = path.map((p, i) => {
      const a = path[Math.max(0, i - 1)],
        b = path[Math.min(path.length - 1, i + 1)],
        l = Math.hypot(b.x - a.x, b.z - a.z),
        n = [-(b.z - a.z) / l, (b.x - a.x) / l];
      return [p.x + n[0] * side * 0.85, p.deck + 1.02, p.z + n[1] * side * 0.85];
    });
    const runs = [];
    let run = [];
    for (let i = 0; i < rail.length; i++) {
      if (gap(path[i].s, side)) {
        if (run.length > 1) runs.push(run);
        run = [];
      } else run.push(rail[i]);
    }
    if (run.length > 1) runs.push(run);
    for (const r of runs) {
      beamPath(out, 'rail', r, 0.1, 0.065, colors.rail);
      if (tier > 0)
        beamPath(
          out,
          'rail',
          r.map((p) => [p[0], p[1] - 0.83, p[2]]),
          0.055,
          0.07,
          colors.rail,
        );
    }
    const spacing = tier === 0 ? 12 : tier === 1 ? 4 : 2;
    for (let s = 0; s <= c.length; s += spacing) {
      if (gap(s, side)) continue;
      const p = at(s),
        x = p.x + p.n[0] * side * 0.85,
        z = p.z + p.n[1] * side * 0.85;
      beam(
        out,
        'rail',
        [x, tier === 0 ? p.ground - 0.08 : p.y - 0.07, z],
        [x, p.y + 1.055, z],
        0.095,
        0.095,
        colors.rail,
      );
      if (tier > 0)
        beam(out, 'support', [x, p.ground - 0.08, z], [x, p.y - 0.05, z], 0.1, 0.1, colors.support);
    }
    if (tier >= 2)
      for (let s = 0.2; s < c.length; s += tier === 3 ? 0.31 : 0.62) {
        if (gap(s, side)) continue;
        const p = at(s),
          x = p.x + p.n[0] * side * 0.85,
          z = p.z + p.n[1] * side * 0.85;
        beam(out, 'rail', [x, p.y + 0.2, z], [x, p.y + 1.02, z], 0.042, 0.042, colors.rail);
      }
  }
}
export function buildSkyline(out) {
  const strips = (path, side, width, height, slot, color) => {
    const edges = path.map((p, i) => {
      const a = path[Math.max(0, i - 1)],
        b = path[Math.min(path.length - 1, i + 1)],
        len = Math.hypot(b.x - a.x, b.z - a.z),
        n = [-(b.z - a.z) / len, (b.x - a.x) / len];
      return [-1, 1].map((k) => [
        p.x + n[0] * (side + (width * k) / 2),
        p.deck + height,
        p.z + n[1] * (side + (width * k) / 2),
      ]);
    });
    for (let i = 1; i < edges.length; i++) {
      if (
        side &&
        c.junctions.some(
          (j) =>
            Math.sign(side) === j.side && Math.abs((path[i].s + path[i - 1].s) / 2 - j.s) < 1.45,
        )
      )
        continue;
      const q = [edges[i - 1][0], edges[i - 1][1], edges[i][1], edges[i][0]];
      if (normalFor(...q.slice(0, 3))[1] < 0) q.reverse();
      quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
    }
  };
  strips(samples, 0, 1.8, 0, 'deck', colors.deck);
  let tolerance = 0.5,
    rail = simplify(samples, tolerance);
  while (rail.length > 45) {
    tolerance += 0.1;
    rail = simplify(samples, tolerance);
  }
  for (const side of [-0.85, 0.85]) strips(rail, side, 0.1, 1.02, 'rail', colors.rail);
}
export const buildDistrict = (out) => build(out, 0);
export const buildStreet = (out) => build(out, 1);
export const buildCloseup = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
