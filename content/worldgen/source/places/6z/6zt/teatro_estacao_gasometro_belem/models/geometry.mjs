/**
 * Teatro Estação Gasômetro: the reassembled gasworks shed. The wide glazed gable with the entrance
 * faces north along -x, on the long side of the mapped outline; the ridge runs along x.
 * On a gable, u runs to the viewer's right from the ridge line, y is up and n points outward.
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.25 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.73, metallic: 0.24 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  footing: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  stage: { slot: 'trim', graph: 'wood_plain', roughness: 0.75, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#dfedee',
    name: 'Clear pavilion glazing',
    roughness: 0.21,
    metallic: 0.02,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.3],
    doubleSided: true,
  },
  roofGlass: {
    slot: 'roof',
    localRef: 'palette:#b4d2cb',
    name: 'Tempered roof glazing',
    roughness: 0.25,
    metallic: 0.05,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.52],
    doubleSided: true,
  },
  fascia: {
    slot: 'trim',
    localRef: 'palette:#f3e2b0',
    name: 'Entrance sign trim',
    roughness: 0.69,
    metallic: 0,
  },
};
const paint = {
  post: rgb('3f7a68'),
  foot: rgb('235a54'),
  lattice: rgb('1f6663'),
  brace: rgb('2b6d68'),
  mint: rgb('7fbf9c'),
  door: rgb('9fd6b4'),
  stripe: rgb('27b27a'),
  sheet: rgb('b3b3a8'),
  sheetEdge: rgb('8b8d84'),
  inner: rgb('5a6664'),
  glass: rgb('5f7f80'),
  glassRoof: rgb('9fc4c0'),
  floor: rgb('8d8a82'),
  stone: rgb('a8a39a'),
  timber: rgb('4a2f22'),
  black: rgb('1c1f20'),
  shutter: rgb('dfe0da'),
  cream: rgb('eadcb4'),
  ink: rgb('39443a'),
};
const { front, rear, axis, bays, foot } = site.hall;
const { ridge, breakOffset, breakHeight, eaveOffset, eaveHeight, verge } = site.roof;
const [west, east] = [site.outline[0][1], site.outline[1][1]];
const half = (west - east) / 2;
const bay = (2 * half) / bays;
/** Offset from the ridge line of post `i`; posts 5 and 6 flank the door. */
const post = (i) => (i - bays / 2) * bay;

const roofY = (u) => {
  const d = Math.abs(u);
  if (d <= breakOffset) return ridge - (d * (ridge - breakHeight)) / breakOffset;
  return breakHeight - ((d - breakOffset) * (breakHeight - eaveHeight)) / (eaveOffset - breakOffset);
};
const gables = {
  north: (u, y, n) => [front - n, y, axis + u],
  south: (u, y, n) => [rear + n, y, axis - u],
};

function face(out, slot, points, color, desired) {
  const n = normalFor(...points.slice(0, 3));
  const turned = desired && n.reduce((sum, v, i) => sum + v * desired[i], 0) < 0;
  const ring = turned ? [...points].reverse() : points;
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    ring,
    turned ? n.map((v) => -v) : n,
    ([x, y, z]) => [x + z, y],
    color,
  );
}
/** A flat panel on a gable; its corners run counterclockwise as the viewer sees them. */
const panel = (out, slot, P, corners, n, color) =>
  face(out, slot, corners.map(([u, y]) => P(u, y, n)), color);
const rect = ([u0, u1], [y0, y1]) => [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
/** A box on a gable. */
function block(out, slot, P, [u0, u1], [y0, y1], [n0, n1], color) {
  const [a, b] = [P(u0, y0, n0), P(u1, y1, n1)];
  box(out, slot, a.map((v, i) => Math.min(v, b[i])), a.map((v, i) => Math.max(v, b[i])), color);
}
/** A flat bar between two points of a gable. */
function strip(out, slot, P, [a, b], width, n, color) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [du, dy] = [((b[0] - a[0]) / length) * width * 0.5, ((b[1] - a[1]) / length) * width * 0.5];
  const corners = [[a[0] + dy, a[1] - du], [b[0] + dy, b[1] - du], [b[0] - dy, b[1] + du], [a[0] - dy, a[1] + du]];
  panel(out, slot, P, corners, n, color);
}

/** The part of the line u*nx + y*ny = c inside a convex ring. */
function clip(ring, [nx, ny], c) {
  const hits = [];
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    const [a, b] = [p[0] * nx + p[1] * ny - c, q[0] * nx + q[1] * ny - c];
    if (a < 0 !== b < 0) hits.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]);
  }
  return hits.length === 2 && Math.hypot(hits[0][0] - hits[1][0], hits[0][1] - hits[1][1]) > 0.08 ? hits : null;
}
/** Crossing diagonals inside a convex ring; one direction lies 4 cm behind the other. */
function lattice(out, P, ring, pitch, width) {
  for (const side of [-1, 1]) {
    const normal = [0.848, side * 0.53];
    const reach = ring.map(([u, y]) => u * normal[0] + y * normal[1]);
    const [low, high] = [Math.min(...reach), Math.max(...reach)];
    const count = Math.max(2, Math.round((high - low) / pitch));
    for (let i = 0; i < count; i++) {
      const line = clip(ring, normal, low + ((i + 0.5) * (high - low)) / count);
      if (line) strip(out, 'frame', P, line, width, side < 0 ? 0.045 : 0.005, paint.lattice);
    }
  }
}

function base(out) {
  box(out, 'plinth', [front, foot, axis - half], [rear, -0.001, axis + half], paint.stone);
}

function roof(out, detail) {
  const [x0, x1] = [front - verge, rear + verge];
  const lines = [-eaveOffset, -breakOffset, 0, breakOffset, eaveOffset];
  // Two glazed bays cross the upper slopes.
  const glazed = detail < 0 ? [] : [[-7.4, -4.6], [5.2, 8.0]];
  const [skyLow, skyHigh] = [11.2, 2.2];
  const at = (x, u, drop = 0) => [x, roofY(u) - drop, axis + u];
  const slope = (key, [a, b], [p, q], color, drop = 0, up = 1) =>
    face(out, key, [at(a, p, drop), at(b, p, drop), at(b, q, drop), at(a, q, drop)], color, [0, up, 0]);
  for (let i = 0; i < 4; i++) {
    const [p, q] = [lines[i], lines[i + 1]];
    if (i === 0 || i === 3) {
      slope('roof', [x0, x1], [p, q], paint.sheet);
      continue;
    }
    const cuts = [x0, ...glazed.flat(), x1];
    const s = Math.sign(p + q);
    for (let j = 0; j < cuts.length - 1; j++) {
      const span = [cuts[j], cuts[j + 1]];
      if (j % 2 === 0) slope('roof', span, [p, q], paint.sheet);
      else {
        slope('roof', span, [s * breakOffset, s * skyLow], paint.sheet);
        slope('roofGlass', span, [s * skyLow, s * skyHigh], paint.glassRoof);
        slope('roof', span, [s * skyHigh, 0], paint.sheet);
      }
    }
  }
  // Edge boards along both verges and the eaves; the sheets are 14 cm thick there.
  const thick = 0.14;
  for (const [x, dir] of [[x0, -1], [x1, 1]])
    for (let i = 0; i < 4; i++)
      face(
        out,
        'roof',
        [at(x, lines[i]), at(x, lines[i + 1]), at(x, lines[i + 1], thick), at(x, lines[i], thick)],
        paint.sheetEdge,
        [dir, 0, 0],
      );
  for (const u of [-eaveOffset, eaveOffset])
    face(out, 'roof', [at(x0, u), at(x1, u), at(x1, u, thick), at(x0, u, thick)], paint.sheetEdge, [0, 0, Math.sign(u)]);
  // Underside, seen through the glazed gables and under the overhangs.
  for (let i = 0; i < 4; i++) {
    const [p, q] = [lines[i], lines[i + 1]];
    if (i === 0 || i === 3 || detail < 0) slope('roof', [x0, x1], [p, q], paint.inner, thick, -1);
    else {
      const cuts = [x0, ...glazed.flat(), x1];
      for (let j = 0; j < cuts.length - 1; j++) {
        const s = Math.sign(p + q);
        const span = [cuts[j], cuts[j + 1]];
        if (j % 2 === 0) slope('roof', span, [p, q], paint.inner, thick, -1);
        else {
          slope('roof', span, [s * breakOffset, s * skyLow], paint.inner, thick, -1);
          slope('roof', span, [s * skyHigh, 0], paint.inner, thick, -1);
        }
      }
    }
  }
  beam(out, 'roof', [x0, ridge + 0.04, axis], [x1, ridge + 0.04, axis], 0.4, 0.12, paint.sheetEdge);
  if (detail < 1) return;
  // Trusses and purlins inside.
  const beamAt = (a, b, w) => beam(out, 'frame', a, b, w, w, paint.inner);
  for (const x of [-9.6, -3.2, 3.2, 9.6]) {
    for (const s of [-1, 1]) {
      beamAt(at(x, s * breakOffset, 0.26), at(x, 0, 0.26), 0.13);
      for (const [a, b] of [[8.49, 5.1], [5.1, 1.7]]) beamAt([x, 6.46, axis + s * a], at(x, s * b, 0.3), 0.08);
    }
    beamAt([x, 6.46, axis - 8.49], [x, 6.46, axis + 8.49], 0.12);
    beamAt([x, 6.46, axis], [x, ridge - 0.3, axis], 0.08);
  }
  for (const u of [-14.2, -11.8, -9.2, -6.6, -4, 4, 6.6, 9.2, 11.8, 14.2])
    beamAt(at(x0 + 0.1, u, 0.19), at(x1 - 0.1, u, 0.19), 0.09);
}

/** Cast-iron posts with a flared foot, a collar at each band and a capital under the roof. */
function posts(out, P, detail) {
  const { lowerBand, upperBand } = site.gable;
  for (let i = 0; i <= bays; i++) {
    const u = Math.max(-half + 0.15, Math.min(half - 0.15, post(i)));
    const tall = i >= 3 && i <= 8;
    const top = roofY(u) - 0.17;
    const [low, high] = tall ? [0.14, 0.105] : [0.09, 0.08];
    if (detail < 0) {
      block(out, 'frame', P, [u - high, u + high], [0, top], [-0.12, 0.12], paint.post);
      continue;
    }
    const collar = tall ? lowerBand[1] : 2.2;
    block(out, 'frame', P, [u - low, u + low], [0, collar], [-0.14, low], tall ? paint.foot : paint.post);
    block(out, 'frame', P, [u - high, u + high], [collar, tall ? upperBand[1] : top], [-0.13, high], paint.post);
    if (!tall) continue;
    block(out, 'frame', P, [u - 0.045, u + 0.045], [upperBand[1], top], [-0.1, 0.05], paint.post);
    if (detail < 1) continue;
    const ring = (h, y) => [[u - h, y], [u + h, y]];
    // Flared foot.
    const [[a, y0], [b]] = ring(0.22, 0);
    const [[c, y1], [d]] = ring(low, 0.42);
    face(out, 'frame', [P(a, y0, 0.22), P(b, y0, 0.22), P(d, y1, low + 0.003), P(c, y1, low + 0.003)], paint.foot);
    face(out, 'frame', [P(b, y0, 0.22), P(b, y0, -0.1), P(d, y1, -0.1), P(d, y1, low + 0.003)], paint.foot);
    face(out, 'frame', [P(a, y0, -0.1), P(a, y0, 0.22), P(c, y1, low + 0.003), P(c, y1, -0.1)], paint.foot);
    for (const [y, h, w] of [[lowerBand[0] - 0.06, 0.1, 0.18], [lowerBand[1] + 0.02, 0.14, 0.2], [upperBand[0] - 0.05, 0.1, 0.145], [upperBand[1] - 0.12, 0.22, 0.165]])
      block(out, 'frame', P, [u - w, u + w], [y, y + h], [-0.13, w], paint.post);
  }
}

/** Bands, braces and glass that both gables share. */
function gableFrame(out, P, detail, plain) {
  const { lowerBand, upperBand } = site.gable;
  const w = half - 0.12;
  const skin = [[-w, 0.02], [w, 0.02], [w, roofY(w) - 0.16], [breakOffset, breakHeight - 0.16], [0, ridge - 0.16], [-breakOffset, breakHeight - 0.16], [-w, roofY(w) - 0.16]];
  panel(out, 'glass', P, skin, -0.16, paint.glass);
  posts(out, P, detail);
  const rail = ([u0, u1], y, h, color = paint.lattice) =>
    block(out, 'frame', P, [u0, u1], [y - h / 2, y + h / 2], [-0.08, 0.08], color);
  const inner = 0.26;
  const reach = (y) => Math.min(half - 0.1, breakOffset - ((y - breakHeight) * breakOffset) / (ridge - breakHeight)) - inner;
  rail([-reach(upperBand[0] + 0.1), reach(upperBand[0] + 0.1)], upperBand[0], 0.11);
  rail([-reach(upperBand[1] + 0.1), reach(upperBand[1] + 0.1)], upperBand[1], 0.11);
  const door = plain ? [] : [[post(5) + 0.17, post(6) - 0.17]];
  const lower = door.length ? [[post(3), door[0][0] - 0.34], [door[0][1] + 0.34, post(8)]] : [[post(3), post(8)]];
  for (const y of lowerBand) for (const span of lower) rail(span, y, 0.09);
  for (const s of [-1, 1]) rail([s * (half - 0.1), s * post(8)].sort((a, b) => a - b), 2.28, 0.14, paint.mint);
  if (detail < 0) return;
  for (let i = 0; i < bays; i++) {
    const [a, b] = [post(i), post(i + 1)];
    const tall = i >= 3 && i <= 7;
    const isDoor = !plain && i === 5;
    // Lattice bands.
    if (detail > 0 && i >= 2 && i <= 8) {
      const [y0, y1] = [upperBand[0] + 0.05, upperBand[1] - 0.05];
      const cap = (u) => Math.min(y1, roofY(u) - 0.2);
      const [u0, u1] = [a + 0.13, b - 0.13];
      const ring = [[u0, y0], [u1, y0], [u1, cap(u1)], [u0, cap(u0)]].filter(([, y], n) => n < 2 || y > y0 + 0.05);
      const cut = Math.abs(cap(u0) - cap(u1)) > 0.02 && Math.max(cap(u0), cap(u1)) >= y1;
      if (cut) {
        const s = Math.sign(a + b);
        const knee = s * (((ridge - 0.2 - y1) * breakOffset) / (ridge - breakHeight));
        if (knee > u0 && knee < u1) ring.splice(s > 0 ? 3 : 3, 0, [knee, y1]);
      }
      if (ring.length > 2) lattice(out, P, ring, plain ? 0.8 : 0.42, 0.035);
    }
    if (detail > 0 && tall && !isDoor)
      lattice(out, P, rect([a + 0.18, b - 0.18], [lowerBand[0] + 0.04, lowerBand[1] - 0.04]), plain ? 0.5 : 0.25, 0.03);
    // Crossed flat bars between the bands.
    if (i >= 1 && i <= 9 && !isDoor) {
      const y0 = tall ? lowerBand[1] + 0.08 : 2.36;
      const y1 = (u) => Math.min(upperBand[0] - 0.08, roofY(u) - 0.3);
      const [u0, u1] = [a + 0.15, b - 0.15];
      strip(out, 'frame', P, [[u0, y0], [u1, y1(u1)]], 0.085, 0.0, paint.brace);
      strip(out, 'frame', P, [[u0, y1(u0)], [u1, y0]], 0.085, 0.045, paint.brace);
    }
    // Side aisles: two shuttered bays and a glazed door frame on either side.
    if (i <= 1 || i >= 9) panel(out, 'footing', P, rect([a + 0.1, b - 0.1], [0.04, 2.21]), -0.02, paint.shutter);
    else if (!tall) {
      for (let k = 0; k <= 4; k++) {
        const u = a + 0.2 + ((b - a - 0.4) * k) / 4;
        block(out, 'frame', P, [u - 0.045, u + 0.045], [0, 2.2], [-0.08, 0.05], paint.door);
      }
    }
    if (detail > 0 && tall && !isDoor)
      panel(out, 'frame', P, rect([a + 0.22, b - 0.22], [1.2, 1.25]), -0.12, paint.stripe);
    // Joint between the two panes of a bay.
    if (detail > 0 && tall && !isDoor)
      panel(out, 'frame', P, rect([(a + b) / 2 - 0.012, (a + b) / 2 + 0.012], [0.05, upperBand[0]]), -0.12, paint.inner);
  }
}

const pen = {
  E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.52], [0.8, 0.52]]],
  s: [[[0.9, 0.62], [0.5, 0.72], [0.1, 0.55], [0.85, 0.2], [0.5, 0], [0.05, 0.1]]],
  t: [[[0.4, 1], [0.4, 0.1], [0.8, 0]], [[0, 0.7], [0.85, 0.7]]],
  a: [[[0.1, 0.65], [0.5, 0.74], [0.85, 0.55], [0.85, 0]], [[0.85, 0.42], [0.2, 0.36], [0.1, 0.08], [0.5, 0], [0.85, 0.15]]],
  c: [[[0.9, 0.6], [0.5, 0.74], [0.08, 0.5], [0.08, 0.2], [0.5, 0], [0.9, 0.12]]],
  o: [[[0.5, 0.74], [0.08, 0.5], [0.08, 0.2], [0.5, 0], [0.92, 0.2], [0.92, 0.5], [0.5, 0.74]]],
  G: [[[1, 0.8], [0.55, 1], [0.05, 0.7], [0.05, 0.3], [0.55, 0], [1, 0.15], [1, 0.45], [0.6, 0.45]]],
  m: [[[0, 0], [0, 0.72]], [[0, 0.55], [0.3, 0.72], [0.5, 0.55], [0.5, 0]], [[0.5, 0.55], [0.8, 0.72], [1, 0.55], [1, 0]]],
  e: [[[0.1, 0.38], [0.9, 0.38], [0.85, 0.6], [0.5, 0.74], [0.08, 0.5], [0.08, 0.2], [0.5, 0], [0.9, 0.12]]],
  r: [[[0.1, 0], [0.1, 0.72]], [[0.1, 0.5], [0.5, 0.72], [0.8, 0.68]]],
};
const marks = {
  ç: ['c', [[0.5, 0], [0.62, -0.14], [0.4, -0.24]]],
  ã: ['a', [[0.15, 0.88], [0.4, 0.98], [0.6, 0.88], [0.85, 0.98]]],
  ô: ['o', [[0.2, 0.88], [0.5, 1.08], [0.8, 0.88]]],
};
/** The oval plate over the door: "Estação Gasômetro". */
function signPlate(out, P, detail) {
  const [y0, y1] = site.gable.sign;
  const y = (y0 + y1) / 2;
  const oval = (a, b) =>
    Array.from({ length: 20 }, (_, i) => [a * Math.cos((i * Math.PI) / 10), y + b * Math.sin((i * Math.PI) / 10)]);
  panel(out, 'frame', P, oval(0.79, 0.255), 0.2, paint.foot);
  panel(out, 'fascia', P, oval(0.74, 0.21), 0.235, paint.cream);
  if (detail < 2) return;
  const text = 'Estação Gasômetro';
  const [pitch, tall] = [0.077, 0.17];
  for (const [i, letter] of [...text].entries()) {
    if (letter === ' ') continue;
    const [name, mark] = marks[letter] ?? [letter];
    const left = (i - text.length / 2 + 0.12) * pitch;
    for (const path of [...pen[name], ...(mark ? [mark] : [])])
      for (let k = 1; k < path.length; k++) {
        const line = [path[k - 1], path[k]].map(([a, b]) => [left + a * pitch * 0.74, y - 0.07 + b * tall]);
        strip(out, 'frame', P, line, 0.018, 0.265, paint.ink);
      }
  }
}

function doorway(out, P, detail) {
  const [u0, u1] = [post(5) + 0.17, post(6) - 0.17];
  const { doorHead, sign } = site.gable;
  for (const u of [u0, u1 - 0.17]) block(out, 'frame', P, [u, u + 0.17], [0, doorHead], [-0.12, 0.13], paint.door);
  block(out, 'frame', P, [u0, u1], [doorHead - 0.17, doorHead], [-0.12, 0.14], paint.door);
  block(out, 'fascia', P, [u0, u1], [sign[0], sign[1]], [-0.12, 0.1], paint.cream);
  block(out, 'frame', P, [u0 - 0.02, u1 + 0.02], [sign[1], sign[1] + 0.1], [-0.12, 0.17], paint.foot);
  if (detail < 0) return;
  for (const f of [0.25, 0.5, 0.75]) {
    const u = u0 + 0.17 + f * (u1 - u0 - 0.34);
    block(out, 'frame', P, [u - 0.055, u + 0.055], [0.02, doorHead - 0.17], [-0.1, 0.06], paint.door);
  }
  signPlate(out, P, detail);
  if (detail > 0) block(out, 'frame', P, [-0.05, 0.05], [0.95, 1.25], [0.06, 0.11], paint.foot);
}

/** The gallery behind the north glass, with its railing, columns and stair. */
function gallery(out, detail) {
  const P = gables.north;
  const deck = site.gable.gallery;
  const [u0, u1] = [post(3) + 0.83 * bay, post(8) + 0.4];
  const [near, far] = [-2.0, -5.6];
  block(out, 'frame', P, [u0, u1], [deck - 0.2, deck], [far, near], paint.mint);
  // The theatre box inside: timber front, dark above.
  box(out, 'stage', [front + 5.6, 0.01, axis - 11.4], [rear - 0.7, 3.25, axis + 11.4], paint.timber);
  box(out, 'footing', [front + 5.9, 3.25, axis - 11.2], [rear - 0.9, 5.6, axis + 11.2], paint.black);
  if (detail < 0) return;
  const columns = detail > 0 ? 6 : 4;
  for (const n of [-3])
    for (const i of [3.95, 5.05, 6, 7, 8]) {
      const u = post(i);
      const ring = (y) =>
        Array.from({ length: columns }, (_, k) => {
          const t = (2 * Math.PI * (k + 0.5)) / columns;
          return P(u + 0.15 * Math.cos(t), y, n + 0.15 * Math.sin(t));
        });
      const [low, high] = [ring(0), ring(deck - 0.2)];
      for (let k = 0; k < columns; k++) {
        const j = (k + 1) % columns;
        const mid = P(u, 0, n);
        const outward = low[k].map((v, c) => v + low[j][c] - 2 * mid[c]);
        face(out, 'frame', [low[k], low[j], high[j], high[k]], paint.mint, [outward[0], 0, outward[2]]);
      }
    }
  const top = deck + 1.06;
  for (const y of [deck + 0.1, top]) block(out, 'frame', P, [u0, u1], [y - 0.035, y + 0.035], [near - 0.07, near], paint.mint);
  if (detail < 1) return;
  const count = Math.round((u1 - u0) / 0.92);
  const step = (u1 - u0) / count;
  for (let i = 0; i <= count; i++) {
    const u = u0 + i * step;
    block(out, 'frame', P, [u - 0.03, u + 0.03], [deck, top], [near - 0.065, near - 0.005], paint.mint);
    if (i === count) break;
    const [y0, y1, mid, c] = [deck + 0.14, top - 0.04, (deck + top) / 2 + 0.04, u + step / 2];
    const [a, b] = [step * 0.2, 0.17];
    const square = rect([c - a, c + a], [mid - b, mid + b]);
    const outer = rect([u + 0.03, u + step - 0.03], [y0, y1]);
    for (let k = 0; k < 4; k++) {
      strip(out, 'frame', P, [square[k], square[(k + 1) % 4]], 0.03, near - 0.02, paint.mint);
      strip(out, 'frame', P, [outer[k], square[k]], 0.03, near - 0.02, paint.mint);
    }
  }
  // The stair to the gallery rises to the right.
  for (const n of [-3.6, -4.7])
    beam(out, 'frame', P(post(6) + 1.6, 0.05, n), P(post(8) - 0.4, deck - 0.1, n), 0.08, 0.34, paint.mint);
}

/** Low side walls under the steep lower roof. */
function sides(out, detail) {
  const count = 8;
  for (const [z, s] of [[axis - half, -1], [axis + half, 1]]) {
    const [a, b] = [z - s * 0.2, z - s * 0.05].sort((p, q) => p - q);
    box(out, 'footing', [front + 0.15, 0, a], [rear - 0.15, eaveHeight + 0.04, b], paint.shutter);
    if (detail < 0) continue;
    for (let i = 0; i <= count; i++) {
      const x = front + 0.15 + ((rear - front - 0.3) * i) / count;
      const [c, d] = [z - s * 0.1, z + s * 0.04].sort((p, q) => p - q);
      box(out, 'frame', [x - 0.08, 0, c], [x + 0.08, eaveHeight + 0.02, d], paint.post);
    }
  }
}

function build(out, detail) {
  base(out);
  roof(out, detail);
  gableFrame(out, gables.north, detail, false);
  doorway(out, gables.north, detail);
  gableFrame(out, gables.south, Math.min(detail, 1), true);
  gallery(out, detail);
  sides(out, detail);
}
export const buildSkyline = (out) => build(out, -1);
export const buildDistrict = (out) => build(out, 0);
export const buildStreet = (out) => build(out, 1);
export const buildCloseup = (out) => build(out, 2);
