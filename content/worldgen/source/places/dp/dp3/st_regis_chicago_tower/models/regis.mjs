/** The three offset stacks of alternating square frustums at Lakeshore East. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.23, roughness: 0.34 },
  mullion: { slot: 'trim', graph: 'metal_painted', metallic: 0.29, roughness: 0.54 },
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.82 },
  terrace: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
};

// The glass changes only a little from the narrow to the wide end of each frustum.
const palette = ['3f6b82', '44728a', '4a7a91', '528398', '5b8ca0', '6595a8'].map(rgb);
const rails = rgb('2f4c5a');
const sill = rgb('b4bfc2');
const recess = rgb('232b31');
const screenGlass = rgb('35505c');
const slab = rgb('a4a9a5');
const roof = rgb('7b8e85');
const louver = rgb('2a3136');
const post = rgb('59636a');
const baseGlass = rgb('456f82');
const air = [303, 311.5344];
// Phase 1 is wide at the foot. The tall stem is wide at the wind floor and narrow at the top;
// its neighbor swells where it is narrow.
// Centers are the three retained tower parts in the St. Regis viewer map frame.
const stems = [
  { x: 26.525, z: 3.504, start: 15.1, height: 362.9, bands: 7, phase: 1 },
  { x: 0, z: 0, start: 19.1, height: 260, bands: 5, phase: 0 },
  { x: -26.465, z: -3.946, start: 13.8, height: 176.2, bands: 3, phase: 1 },
];

function profile(s, y) {
  const position = ((y - s.start) / (s.height - s.start)) * s.bands;
  const band = Math.min(Math.floor(position), s.bands - 1);
  const u = position - band;
  const swell = (band + s.phase) % 2 ? 1 - u : u;
  return { width: (24.384 + 3.048 * swell) * 0.5, swell };
}

function ring(s, y, extra = 0) {
  const d = profile(s, y).width + extra;
  return [
    [s.x + d, y, s.z + d],
    [s.x + d, y, s.z - d],
    [s.x - d, y, s.z - d],
    [s.x - d, y, s.z + d],
  ];
}

function facadePoint(s, y, side, u, edge = 0) {
  const corners = ring(s, y, edge);
  const a = corners[side];
  const b = corners[(side + 1) % 4];
  return [a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u];
}

function glassPanel(out, slot, s, low, high, side, left, right, edge, tint) {
  const p = [
    facadePoint(s, low, side, left, edge),
    facadePoint(s, low, side, right, edge),
    facadePoint(s, high, side, right, edge),
    facadePoint(s, high, side, left, edge),
  ];
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), tint);
}

function tower(out, s, detail) {
  const rows = s.bands * detail.rows;
  const breaks = Array.from(
    { length: rows + 1 },
    (_, i) => s.start + ((s.height - s.start) * i) / rows,
  );
  const isTall = s.bands === 7;
  if (isTall) breaks.push(...air);
  breaks.sort((a, b) => a - b);
  for (let i = 1; i < breaks.length; i++) {
    const from = breaks[i - 1];
    const to = breaks[i];
    const midpoint = (from + to) / 2;
    if (isTall && midpoint > air[0] && midpoint < air[1]) continue;
    const tone = palette[Math.min(5, Math.floor(profile(s, midpoint).swell * palette.length))];
    for (let side = 0; side < 4; side++) {
      for (let bay = 0; bay < detail.bays; bay++) {
        const u0 = bay / detail.bays;
        const u1 = (bay + 1) / detail.bays;
        glassPanel(out, 'glass', s, from, to, side, u0, u1, 0, tone);
        if (detail.bays === 1) continue;
        glassPanel(out, 'mullion', s, from, to, side, u0, u0 + detail.line, 0.018, rails);
      }
      if (detail.bays > 1)
        glassPanel(out, 'mullion', s, Math.max(from, to - 0.42), to, side, 0, 1, 0.034, rails);
    }
  }
  loft(out, 'terrace', [ring(s, s.height - 0.5, 0.03), ring(s, s.height, 0.03)], roof);
  const whole = Array.from(
    { length: s.bands + 1 },
    (_, i) => s.start + ((s.height - s.start) * i) / s.bands,
  );
  if (isTall) whole.push(...air);
  balconies(out, s, detail.bays > 2 ? breaks : whole.sort((a, b) => a - b), detail, isTall);
  if (isTall) {
    loft(out, 'mullion', [ring(s, air[0] - 1.0, 0.07), ring(s, air[0], 0.07)], louver);
    loft(out, 'mullion', [ring(s, air[1], 0.07), ring(s, air[1] + 0.85, 0.07)], louver);
    // The open wind floor: a dark screen just behind the glass line, free only at the corners.
    const d = profile(s, air[0]).width;
    for (const [w, e] of [
      [d - 0.6, d - 1.8],
      [d - 1.8, d - 0.6],
    ])
      box(
        out,
        'concrete',
        [s.x - w, air[0] - 0.3, s.z - e],
        [s.x + w, air[1] + 0.3, s.z + e],
        louver,
      );
    for (const [i, k] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ])
      box(
        out,
        'mullion',
        [s.x + i * (d - 0.75) - 0.4, air[0], s.z + k * (d - 0.75) - 0.4],
        [s.x + i * (d - 0.75) + 0.4, air[1], s.z + k * (d - 0.75) + 0.4],
        post,
      );
    if (detail.bays > 2)
      for (let u = -d + 3.4; u < d - 3; u += 1.7)
        for (const k of [-1, 1]) {
          const w = d - 0.52;
          box(out, 'mullion', [s.x + u - 0.09, air[0], s.z + k * w - 0.05], [s.x + u + 0.09, air[1], s.z + k * w + 0.05], rails);
          box(out, 'mullion', [s.x + k * w - 0.05, air[0], s.z + u - 0.09], [s.x + k * w + 0.05, air[1], s.z + u + 0.09], rails);
        }
  }
  if (s.x === 0) {
    loft(out, 'concrete', [ring(s, s.start, 0), ring(s, s.start + 0.48, 0)], slab);
  }
}

/** Dark slot of balconies in the middle of every east and west face, with a pale edge at each floor. */
function balconies(out, s, breaks, detail, isTall) {
  const last = s.height - 7;
  for (const side of [0, 2]) {
    for (let i = 1; i < breaks.length; i++) {
      const low = Math.max(breaks[i - 1], s.start + 4),
        high = Math.min(breaks[i], last);
      if (high - low < 0.5) continue;
      if (isTall && (low + high) / 2 > air[0] && (low + high) / 2 < air[1]) continue;
      glassPanel(out, 'glass', s, low, high, side, 0.4, 0.61, 0.07, recess);
      if (detail.bays > 2) glassPanel(out, 'mullion', s, low, low + 0.75, side, 0.4, 0.61, 0.13, sill);
    }
  }
}

/** The mapped low block toward the river, in front of the middle stem, behind a screen of zigzag bars. */
function frontBlock(out, detail) {
  const [w, back, front, top] = [12.7, 9.4, 23.2, 28];
  // North Field Boulevard runs through under the middle of it.
  const [gate, clear] = [8.5, 7];
  box(out, 'glass', [-w, clear, back], [w, top, front], screenGlass);
  for (const s of [-1, 1])
    box(
      out,
      'glass',
      [Math.min(s * gate, s * w), 0.05, back],
      [Math.max(s * gate, s * w), clear, front],
      screenGlass,
    );
  box(out, 'terrace', [-w - 0.1, top - 0.02, back], [w + 0.1, top + 0.7, front + 0.1], louver);
  if (detail.bays < 3) return;
  const rows = 8,
    step = top / rows;
  // p(u, y) lies just outside one of the three visible faces.
  for (const [p, length] of [
    [(u, y) => [u - w, y, front + 0.08], 2 * w],
    [(u, y) => [w + 0.08, y, front - u], front - back],
    [(u, y) => [-w - 0.08, y, back + u], front - back],
  ]) {
    const strip = (points) =>
      quad(out, 'mullion', points, normalFor(points[0], points[1], points[2]), sill);
    const bars = Math.round(length / 3.1);
    for (let j = 0; j < rows; j++) {
      const [y, Y] = [j * step, (j + 1) * step];
      const open = Y <= clear && length > front - back + 0.1;
      const rail = (a, b) => strip([p(a, Y - 0.14), p(b, Y - 0.14), p(b, Y), p(a, Y)]);
      if (open) {
        rail(0, w - gate);
        rail(w + gate, length);
      } else rail(0, length);
      for (let i = 0; i < bars; i++) {
        const middle = ((i + 0.5) * length) / bars,
          lean = ((i + j) % 2 ? 1 : -1) * 0.62;
        if (open && Math.abs(middle - w) < gate + 0.8) continue;
        strip([
          p(middle - lean - 0.13, y),
          p(middle - lean + 0.13, y),
          p(middle + lean + 0.13, Y - 0.14),
          p(middle + lean - 0.13, Y - 0.14),
        ]);
      }
    }
  }
}

function base(out, detail) {
  for (const s of [stems[0], stems[2]]) {
    const d = profile(s, s.start).width;
    box(
      out,
      'concrete',
      [s.x - d - 0.8, 0, s.z - d - 0.6],
      [s.x + d + 0.8, 0.52, s.z + d + 0.7],
      slab,
    );
    box(out, 'glass', [s.x - d, 0.49, s.z - d], [s.x + d, s.start + 0.02, s.z + d], baseGlass);
    if (detail.bays === 1) continue;
    for (let y = 3.15; y < s.start; y += 3.75) {
      box(
        out,
        'mullion',
        [s.x - d - 0.07, y, s.z - d - 0.07],
        [s.x + d + 0.07, y + 0.16, s.z + d + 0.07],
        rails,
      );
    }
    for (let x = s.x - d + 0.7; x < s.x + d; x += 3.1) {
      for (const z of [s.z - d, s.z + d])
        box(out, 'mullion', [x, 0.5, z - 0.08], [x + 0.15, s.start, z + 0.08], rails);
    }
  }
  frontBlock(out, detail);
  for (const x of [-10.8, 10.8]) {
    box(out, 'concrete', [x - 0.82, 0, -4.8], [x + 0.82, 19.4, -2.4], slab);
  }
  box(out, 'glass', [-12.4, 16.9, -1.8], [12.4, 19.5, 9.3], baseGlass);
}

function build(out, detail) {
  base(out, detail);
  for (const stem of stems) tower(out, stem, detail);
}

export const buildSkyline = layered((out) => build(out, { rows: 4, bays: 1, line: 0.012 }));
export const buildDistrict = layered((out) => build(out, { rows: 5, bays: 2, line: 0.008 }));
export const buildStreet = layered((out) => build(out, { rows: 9, bays: 4, line: 0.006 }));
export const buildCloseup = layered((out) => build(out, { rows: 14, bays: 6, line: 0.005 }));
