/**
 * Bostanlı Footbridge: a low bow of thermally treated ash on a steel frame. The section is asymmetric: a timber balustrade
 * and a 2.3 m path on the city side, then three broad terraces that step down towards the bay.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './exterior-fit.json' with { type: 'json' };

export const surfaces = {
  wood: { graph: 'wood_plain', slot: 'roof', roughness: 0.87 },
  fascia: { graph: 'wood_plain', slot: 'trim', roughness: 0.83 },
  beam: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.24 },
  footing: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.93 },
  ramp: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.86 },
};
const decking = [0.7, 0.53, 0.37], lightDeck = [0.75, 0.58, 0.42], fascia = [0.6, 0.45, 0.33], inner = [0.66, 0.5, 0.36];
const steel = [0.42, 0.45, 0.45], concrete = [0.72, 0.7, 0.65], paving = [0.67, 0.66, 0.61];

/** Distances from the city-side edge, meters: balustrade, path, then the terraces share what is left. */
const WALL = 0.5, PATH = WALL + 2.3, TERRACES = 3;
/** Fall from one level to the next at the crown, and the height of the balustrade above the path. */
const DROP = 0.4, GUARD = 1.1;
/** Steel frame between the faces of the two bulkheads; the balustrade runs on over both. */
const span = [-13.7, 21.3], bulkheads = [[-15.5, span[0]], [span[1], 23.1]], guarded = [-18.6, 24.6];
const minY = -3.25, rampFoot = -1.1;

function section(x) {
  const rows = site.profile;
  const index = rows.findIndex((row) => row.x >= x);
  const next = index < 0 ? rows.length - 1 : Math.max(1, index);
  const a = rows[next - 1], b = rows[next], t = (x - a.x) / (b.x - a.x);
  const mix = (key) => a[key] + (b[key] - a[key]) * t;
  return { x, y: mix('y'), north: mix('north'), south: mix('south'), step: mix('step') };
}
/** Point of a cross-section: `d` from the city-side edge, `level` terraces down, `up` meters above that surface. */
const at = (row, d, level = 0, up = 0) => [row.x, row.y - DROP * level * row.step + up, row.north + d];
/** Distance of the k-th terrace edge from the city-side edge. */
const edge = (row, k) => PATH + ((row.south - row.north - PATH) * k) / TERRACES;
/** Underside of the frame as [distance, level, offset], from the bay to the city side. */
const underside = (row) => [[edge(row, 3), 3, -0.28], [edge(row, 2), 3, -0.28], [PATH, 1, -0.34], [0, 0, -0.5]].map(([d, level, up]) => at(row, d, level, up));

function face(out, role, points, color, toward) {
  let ring = points.filter((p, i) => points.findIndex((q) => q.every((v, k) => Math.abs(v - p[k]) < 1e-6)) === i);
  if (ring.length < 3) return;
  let normal = normalFor(ring[0], ring[1], ring[2]);
  if (normal[0] * toward[0] + normal[1] * toward[1] + normal[2] * toward[2] < 0) {
    ring = ring.toReversed();
    normal = normalFor(ring[0], ring[1], ring[2]);
  }
  if (ring.length === 3) out.addTriangle(role, 'palette:#ffffff', ring, normal, [[0, 0], [1, 0], [0.5, 1]], color);
  else quad(out, role, ring, normal, color);
}
const UP = [0, 1, 0], DOWN = [0, -1, 0], CITY = [0, 0, -1], BAY = [0, 0, 1], WEST = [-1, 0, 0], EAST = [1, 0, 0];

/** Stations along the bridge: the profile rows, the ends of frame and balustrade, and board joints between them. */
function stations(spacing) {
  const fixed = [...site.profile.map((row) => row.x), ...span, ...guarded].sort((a, b) => a - b).filter((x, i, all) => i === 0 || x - all[i - 1] > 1e-6);
  const list = [];
  for (let i = 0; i < fixed.length - 1; i++) {
    const inside = fixed[i] > guarded[0] - 1e-6 && fixed[i + 1] < guarded[1] + 1e-6;
    const n = inside && spacing ? Math.max(1, Math.round((fixed[i + 1] - fixed[i]) / spacing)) : 1;
    for (let k = 0; k < n; k++) list.push(fixed[i] + ((fixed[i + 1] - fixed[i]) * k) / n);
  }
  list.push(fixed.at(-1));
  return list.map(section);
}

function deck(out, L) {
  const rows = stations([0, 2.4, 0.8, 0.4][L]);
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i], middle = (a.x + b.x) / 2;
    const timber = middle > guarded[0] && middle < guarded[1], framed = middle > span[0] && middle < span[1];
    const tone = i % 2 ? decking : lightDeck, slot = timber ? 'wood' : 'ramp';
    const strip = (role, from, to, color, toward) => face(out, role, [from(a), to(a), to(b), from(b)], color, toward);
    const flat = (from, to, level, up, color, role = slot) => strip(role, (r) => at(r, from(r), level, up), (r) => at(r, to(r), level, up), color, UP);
    const step = a.step > 0 || b.step > 0;
    if (timber) {
      flat(() => 0, () => WALL, 0, GUARD, i % 2 ? lightDeck : inner);
      strip('fascia', (r) => at(r, 0, 0, GUARD), (r) => at(r, 0, 0, -0.5), i % 2 ? fascia : inner, CITY);
      strip('fascia', (r) => at(r, WALL, 0, GUARD), (r) => at(r, WALL), i % 2 ? inner : fascia, BAY);
    }
    flat(() => (timber ? WALL : 0), () => PATH, 0, 0, timber ? tone : paving);
    for (let k = 0; k < TERRACES; k++) {
      flat((r) => edge(r, k), (r) => edge(r, k + 1), k + 1, 0, timber ? tone : paving);
      if (step) strip(timber ? 'fascia' : 'ramp', (r) => at(r, edge(r, k), k), (r) => at(r, edge(r, k), k + 1), timber ? fascia : paving, BAY);
    }
    if (framed) {
      strip('fascia', (r) => at(r, edge(r, 3), 3), (r) => at(r, edge(r, 3), 3, -0.28), fascia, BAY);
      const [p, q] = [underside(a), underside(b)];
      for (let k = 0; k < 3; k++) if (L > 0) face(out, 'beam', [p[k], p[k + 1], q[k + 1], q[k]], steel, DOWN);
      if (L === 0) face(out, 'beam', [p[0], p[3], q[3], q[0]], steel, DOWN);
    } else {
      const wall = (d, level, toward) => {
        const [p, q] = [at(a, d(a), level, timber && toward === CITY ? -0.5 : 0), at(b, d(b), level, timber && toward === CITY ? -0.5 : 0)];
        face(out, 'footing', [p, q, [q[0], rampFoot, q[2]], [p[0], rampFoot, p[2]]], concrete, toward);
      };
      wall(() => 0, 0, CITY);
      wall((r) => edge(r, 3), 3, BAY);
    }
  }
  for (const [row, toward] of [[rows[0], WEST], [rows.at(-1), EAST]]) {
    const [p, q] = [at(row, 0), at(row, edge(row, 3), 3)];
    face(out, 'footing', [p, q, [q[0], rampFoot, q[2]], [p[0], rampFoot, p[2]]], concrete, toward);
  }
  for (const [x, toward] of [[guarded[0], WEST], [guarded[1], EAST]]) {
    const row = section(x);
    face(out, 'fascia', [at(row, 0), at(row, WALL), at(row, WALL, 0, GUARD), at(row, 0, 0, GUARD)], fascia, toward);
  }
}

/** Bulkhead of solid concrete under the end of the frame, shaped by the section above it. */
function bulkhead(out, [x0, x1], L) {
  const [a, b] = [section(x0), section(x1)];
  const ring = (row) => (L === 0 ? [underside(row)[0], underside(row)[3]] : underside(row)).map(([x, y, z], i, all) => [x, y + 0.05, z + (i === 0 ? -0.12 : i === all.length - 1 ? 0.12 : 0)]);
  const [p, q] = [ring(a), ring(b)], low = ([x, , z]) => [x, minY, z];
  for (let k = 0; k < p.length - 1; k++) {
    face(out, 'footing', [p[k], p[k + 1], low(p[k + 1]), low(p[k])], concrete, WEST);
    face(out, 'footing', [q[k], q[k + 1], low(q[k + 1]), low(q[k])], concrete, EAST);
  }
  face(out, 'footing', [p[0], q[0], low(q[0]), low(p[0])], concrete, BAY);
  face(out, 'footing', [p.at(-1), q.at(-1), low(q.at(-1)), low(p.at(-1))], concrete, CITY);
}

/** A deeper beam under the path, a smaller one under the terraces, and ten tapering cross girders four meters apart. */
function frame(out, L) {
  if (L === 0) return;
  const rows = stations(0).filter((row) => row.x > span[0] - 1e-6 && row.x < span[1] + 1e-6);
  const beam = (d, level, top, bottom, width) => {
    for (let i = 1; i < rows.length; i++) {
      const [a, b] = [rows[i - 1], rows[i]];
      for (const [side, toward] of [[-width / 2, CITY], [width / 2, BAY]]) face(out, 'beam', [at(a, d(a) + side, level, top), at(b, d(b) + side, level, top), at(b, d(b) + side, level, bottom), at(a, d(a) + side, level, bottom)], steel, toward);
      face(out, 'beam', [at(a, d(a) - width / 2, level, bottom), at(b, d(b) - width / 2, level, bottom), at(b, d(b) + width / 2, level, bottom), at(a, d(a) + width / 2, level, bottom)], steel, DOWN);
    }
  };
  beam(() => 1.55, 0, -0.4, -1.05, 0.36);
  beam((r) => edge(r, 2) - 0.2, 3, -0.2, -0.52, 0.3);
  if (L < 2) return;
  for (let i = 0; i < 10; i++) {
    const x = (span[0] + span[1]) / 2 + (i - 4.5) * 4;
    if (x < span[0] || x > span[1]) continue;
    const row = section(x), [bayTip, bay, city, cityTip] = underside(row);
    const lower = [[bayTip[2] - 0.15, bayTip[1] - 0.05], [bay[2], bay[1] - 0.2], [city[2] - 1.2, city[1] - 0.42], [cityTip[2] + 0.15, cityTip[1] - 0.08]];
    const upper = [bayTip, bay, city, cityTip];
    for (let k = 0; k < 3; k++) {
      const plate = (dx) => [[x + dx, upper[k][1] + 0.02, lower[k][0]], [x + dx, upper[k + 1][1] + 0.02, lower[k + 1][0]], [x + dx, lower[k + 1][1], lower[k + 1][0]], [x + dx, lower[k][1], lower[k][0]]];
      face(out, 'beam', plate(-0.09), steel, WEST);
      face(out, 'beam', plate(0.09), steel, EAST);
      const [w, e] = [plate(-0.09), plate(0.09)];
      face(out, 'beam', [w[2], w[3], e[3], e[2]], steel, DOWN);
    }
  }
}

function bridge(out, L) {
  deck(out, L);
  for (const range of bulkheads) bulkhead(out, range, L);
  frame(out, L);
}
export const buildSkyline = layered(outward((out) => bridge(out, 0)));
export const buildDistrict = layered(outward((out) => bridge(out, 1)));
export const buildStreet = layered(outward((out) => bridge(out, 2)));
export const buildCloseup = layered(outward((out) => bridge(out, 3)));
