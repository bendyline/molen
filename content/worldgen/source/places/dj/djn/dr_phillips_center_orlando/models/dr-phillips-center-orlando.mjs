/**
 * Performing arts center: a wide thin canopy on pleated ribs over a row of teal glass volumes, with
 * a glass portal that bridges Magnolia Avenue and the concrete halls behind. Plans are written as
 * [a, w]: meters south of the middle of the front and meters west of the anchor. +Z faces west to
 * the plaza, +X faces south to South Street. Height 0 is Magnolia Avenue at the portal.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.86, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.1 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.15 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88, metallic: 0 },
};

const concrete = rgb('c6bca8');
const concreteDark = rgb('b0a694');
const roofGrey = rgb('b3b0a8');
const teal = ['3f7d7a', '4a8885', '377370', '528f8b'].map(rgb);
const tealPale = ['7fb0ab', '8dbab4', '74a7a3'].map(rgb);
const tealDeep = ['2f5c60', '37676a', '294f54'].map(rgb);
const dusk = rgb('22363a');
const pane = ['2d3d42', '35464a', '27363b'].map(rgb);
const white = rgb('e3e6e4');
const band = rgb('c9d2cf');
const mullion = rgb('a9b9b6');
const signBand = rgb('9cc7c2');
const soffitLight = rgb('9b9fa2');
const soffitDark = rgb('8d9194');
const pipe = rgb('bcc0c2');
const deck = rgb('85898c');
const grille = rgb('6d7275');
const granite = rgb('8f8e88');

const foot = -1.1;
/** The middle of the front lies 3.7 m north of the anchor. */
const C = 3.7;
const at = ([a, w]) => [a - C, w];
const P3 = (a, y, w) => [a - C, y, w];

const pitch = 4.85; // rib spacing
const half = 13 * pitch;
const edgeW = 87;
const rimW = 85.7;
const nodeW = 57;
const tipW = 50;
const backW = 34.3;
const top = 31.8;
const rimY = 30.9;
const apexY = 31.2;
const nodeY = 27.3;
const tipY = 26.3;

const faceW = (a0, a1, w) => wallFace(at([a0, w]), at([a1, w]));
const faceE = (a0, a1, w) => wallFace(at([a1, w]), at([a0, w]));
/** South wall; u starts at the western end. */
const faceS = (a, w0, w1) => wallFace(at([a, w1]), at([a, w0]));
/** North wall; u starts at the eastern end. */
const faceN = (a, w0, w1) => wallFace(at([a, w0]), at([a, w1]));

function strip(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
function cap(out, slot, ring, y, color, up = 1) {
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(ring.map(at)), [], () => y, [0, up, 0], (p) => p, color))
    throw new Error('cap triangulation failed');
}
const rect = (a0, a1, w0, w1) => [[a0, w0], [a1, w0], [a1, w1], [a0, w1]];

const minus = (p, q) => p.map((v, i) => v - q[i]);
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const unit = (p) => {
  const l = Math.hypot(...p);
  return p.map((v) => v / l);
};
/** Square bar through a list of points, closed at both ends. */
function bar(out, slot, points, r, color) {
  const rings = points.map((p, i) => {
    const d = unit(minus(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]));
    const side = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const rise = cross(side, d);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => p.map((v, k) => v + side[k] * s * r + rise[k] * t * r));
  });
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      quad4(out, slot, rings[i][k], rings[i][n], rings[i + 1][n], rings[i + 1][k], color);
    }
  const last = rings.at(-1);
  quad4(out, slot, rings[0][3], rings[0][2], rings[0][1], rings[0][0], color);
  quad4(out, slot, last[0], last[1], last[2], last[3], color);
}

/** Heights of the thin steel bands between the glass rows. */
const boxRows = [0.3, 2.95, 5.25, 9.1, 12.9, 16.9, 21.15];
const hallRows = [0.3, 4.9, 8.8, 12.8, 16.6, 20.6, 24.7];

/** Glass wall in rows: panes, upright joints and projecting bands. */
function glazed(out, F, rows, panes, colors, o, { bands = true, from = 0, to = F.length, seed = 0 } = {}) {
  const L = to - from;
  if (rows[0] > foot && rows[0] < 1) strip(out, 'base', F, from, to, foot, rows[0], 0, granite);
  if (o.k === 0) {
    strip(out, 'glass', F, from, to, rows[0], rows.at(-1), 0, colors[0]);
    return;
  }
  for (let j = 0; j + 1 < rows.length; j++) {
    if (o.k === 1) strip(out, 'glass', F, from, to, rows[j], rows[j + 1], 0, colors[(j + seed) % colors.length]);
    else
      for (let i = 0; i < panes; i++)
        strip(out, 'glass', F, from + (L * i) / panes, from + (L * (i + 1)) / panes, rows[j], rows[j + 1], 0, colors[(i * 2 + j * 3 + seed + ((i * j) % 2)) % colors.length]);
  }
  if (o.k === 2)
    for (let i = 1; i < panes; i++) {
      const u = from + (L * i) / panes;
      strip(out, 'trim', F, u - 0.035, u + 0.035, rows[0], rows.at(-1), 0.035, mullion);
    }
  if (!bands) return;
  for (const y of rows.slice(1)) {
    if (o.k === 2) fbox(out, 'trim', F, from - 0.1, to + 0.1, y - 0.1, y + 0.1, 0, 0.2, band, { bottom: true });
    else strip(out, 'trim', F, from, to, y - 0.16, y + 0.1, 0.05, band);
  }
}

/** Height of the soffit along a rib; t runs from the rim (0) to the wall line (1). */
const nodeRib = (t) => rimY - (rimY - nodeY) * t ** 2.2;
const apexRib = (t) => rimY + (apexY - rimY) * t;
const isNode = (k) => k % 2 === 0 && Math.abs(k) < 13;

function canopy(out, o) {
  const steps = [2, 3, 6][o.k];
  const ribs = [];
  for (let k = -13; k <= 13; k++) {
    if (o.k === 0 && k % 2 !== 0 && Math.abs(k) !== 13) continue;
    ribs.push(k);
  }
  const line = (k) => {
    const f = isNode(k) ? nodeRib : apexRib;
    const points = Array.from({ length: steps + 1 }, (_, i) => P3(k * pitch, f(i / steps), rimW + (nodeW - rimW) * (i / steps)));
    points.push(P3(k * pitch, isNode(k) ? tipY : apexY, tipW));
    return points;
  };
  if (o.k === 0) {
    // One smooth soffit at far range.
    const A = [-half, half];
    const rows = [[rimY, rimW], [29.9, 70], [28.2, nodeW], [28.2, tipW]];
    for (let i = 0; i + 1 < rows.length; i++)
      quad4(out, 'roof', P3(A[0], rows[i][0], rows[i][1]), P3(A[0], rows[i + 1][0], rows[i + 1][1]), P3(A[1], rows[i + 1][0], rows[i + 1][1]), P3(A[1], rows[i][0], rows[i][1]), soffitDark);
    quad4(out, 'roof', P3(A[0], 28.2, tipW), P3(A[0], 28.2, backW), P3(A[1], 28.2, backW), P3(A[1], 28.2, tipW), soffitDark);
    for (const s of A) {
      const ring = [[top, edgeW], [rimY, rimW], [29.9, 70], [28.2, nodeW], [28.2, backW], [top, backW]].map(([y, w]) => P3(s, y, w));
      for (let i = 1; i + 1 < ring.length; i++) tri(out, 'roof', ring[0], s < 0 ? ring[i + 1] : ring[i], s < 0 ? ring[i] : ring[i + 1], deck);
    }
  } else {
    for (let i = 0; i + 1 < ribs.length; i++) {
      const p = line(ribs[i]);
      const q = line(ribs[i + 1]);
      for (let j = 0; j + 1 < p.length; j++) {
        const color = (i + (o.k === 2 ? j : 0)) % 2 ? soffitLight : soffitDark;
        tri(out, 'roof', p[j], p[j + 1], q[j + 1], color);
        tri(out, 'roof', p[j], q[j + 1], q[j], color);
      }
    }
    // Upright gable faces at the inner end of the pleats, then the flat soffit over the halls.
    for (let k = -12; k <= 12; k += 2)
      tri(out, 'roof', P3((k - 1) * pitch, apexY, tipW), P3((k + 1) * pitch, apexY, tipW), P3(k * pitch, tipY, tipW), soffitDark);
    quad4(out, 'roof', P3(-half, apexY, tipW), P3(-half, apexY, backW), P3(half, apexY, backW), P3(half, apexY, tipW), soffitDark);
    for (const s of [-1, 1]) {
      const a = s * half;
      const ring = [[top, edgeW], [rimY, rimW], [apexY, nodeW], [apexY, backW], [top, backW]].map(([y, w]) => P3(a, y, w));
      for (let i = 1; i + 1 < ring.length; i++) tri(out, 'roof', ring[0], s < 0 ? ring[i + 1] : ring[i], s < 0 ? ring[i] : ring[i + 1], deck);
    }
  }
  // Rim: a sloping grille outside the soffit.
  quad4(out, 'roof', P3(-half, top, edgeW), P3(-half, rimY, rimW), P3(half, rimY, rimW), P3(half, top, edgeW), grille);
  quad4(out, 'roof', P3(-half, top, edgeW), P3(half, top, edgeW), P3(half, top, backW), P3(-half, top, backW), deck);
  quad4(out, 'roof', P3(-half, apexY - (o.k ? 0 : 3), backW), P3(-half, top, backW), P3(half, top, backW), P3(half, apexY - (o.k ? 0 : 3), backW), deck);
  if (o.k === 0) return;

  for (const k of ribs) {
    const a = k * pitch;
    const f = isNode(k) ? nodeRib : apexRib;
    const n = o.k === 2 ? (isNode(k) ? 6 : 1) : isNode(k) ? 3 : 1;
    const points = Array.from({ length: n + 1 }, (_, i) => P3(a, f(i / n) - 0.12, rimW + (nodeW - rimW) * (i / n)));
    if (o.k === 2) points.unshift(P3(a, top - 0.02, edgeW + 0.35));
    bar(out, 'trim', points, isNode(k) ? 0.24 : 0.17, pipe);
  }
  bar(out, 'trim', [P3(-half, rimY - 0.05, rimW), P3(half, rimY - 0.05, rimW)], o.k === 2 ? 0.12 : 0.18, pipe);
  if (o.k === 2)
    for (const t of [0.25, 0.5, 0.75])
      bar(out, 'trim', [P3(-half, top + (rimY - top) * t, edgeW + (rimW - edgeW) * t + 0.05), P3(half, top + (rimY - top) * t, edgeW + (rimW - edgeW) * t + 0.05)], 0.07, soffitLight);
  // Struts from every node up to its neighbours, and the long beam that ties the nodes together.
  const r = o.k === 2 ? 0.13 : 0.16;
  for (let k = -12; k <= 12; k += 2) {
    const node = P3(k * pitch, nodeY - 0.1, nodeW);
    for (const s of [-1, 1]) {
      const a = (k + s) * pitch;
      bar(out, 'trim', [node, P3(a, apexY - 0.1, nodeW)], r, pipe);
      if (o.k === 2) bar(out, 'trim', [node, P3(a - s * 1.2, apexY - 0.1, tipW + 2)], r, pipe);
    }
  }
  bar(out, 'trim', [P3(-12 * pitch, nodeY - 0.15, nodeW), P3(12 * pitch, nodeY - 0.15, nodeW)], 0.16, pipe);
}

/** White steel lattice in front of a glass wall between two uprights. */
function lattice(out, F, u0, u1, o) {
  const t = 0.24;
  const rows = hallRows;
  for (const u of [u0, u1]) fbox(out, 'trim', F, u - 0.3, u + 0.3, foot, rows.at(-1) + 0.2, 0.2, 0.6, white);
  for (const y of rows.slice(1)) fbox(out, 'trim', F, u0 + 0.3, u1 - 0.3, y - 0.22, y + 0.22, 0.2, 0.5, white, { bottom: true });
  const L = u1 - u0;
  const lean = (ua, ya, ub, yb) => {
    const du = ub - ua;
    const dy = yb - ya;
    const l = Math.hypot(du, dy);
    const [nu, ny] = [(-dy / l) * t * 0.6, (du / l) * t * 0.6];
    const corner = (u, y, s, d) => F.P(u + nu * s, y + ny * s, d);
    quad4(out, 'trim', corner(ua, ya, -1, 0.42), corner(ub, yb, -1, 0.42), corner(ub, yb, 1, 0.42), corner(ua, ya, 1, 0.42), white);
    if (o.k < 2) return;
    quad4(out, 'trim', corner(ua, ya, 1, 0.42), corner(ub, yb, 1, 0.42), corner(ub, yb, 1, 0.2), corner(ua, ya, 1, 0.2), white);
    quad4(out, 'trim', corner(ub, yb, -1, 0.42), corner(ua, ya, -1, 0.42), corner(ua, ya, -1, 0.2), corner(ub, yb, -1, 0.2), white);
  };
  // Zigzag legs: two in the lower rows, one wide pair in the top row.
  const tops = [[0.5], [0.25, 0.75], [0, 0.5, 1], [0.25, 0.75], [0, 0.5, 1], [0.25, 0.75]].reverse();
  const n = rows.length - 1;
  for (let j = 0; j < n; j++) {
    const lo = rows[j] + (j ? 0.22 : 0);
    const hi = rows[j + 1] - 0.22;
    for (const f of tops[j])
      for (const s of [-1, 1]) {
        const g = f + s * (j === n - 1 ? 0.5 : 0.25);
        if (g < -0.01 || g > 1.01) continue;
        lean(u0 + Math.min(0.97, Math.max(0.03, f)) * L, hi, u0 + Math.min(0.97, Math.max(0.03, g)) * L, lo);
      }
  }
}

/** Glass block with a flat roof; the lattice stands before `brace` on its west side. */
function block(out, a0, a1, w0, w1, rows, o, { colors = teal, brace, panes = 4, east = false, seed = 0 } = {}) {
  const y = rows.at(-1);
  const per = o.k === 2 ? 1.65 : 4;
  glazed(out, faceW(a0, a1, w1), rows, Math.round((a1 - a0) / per) || panes, colors, o, { seed });
  glazed(out, faceS(a1, w0, w1), rows, Math.max(1, Math.round((w1 - w0) / per)), colors, o, { seed: seed + 1 });
  glazed(out, faceN(a0, w0, w1), rows, Math.max(1, Math.round((w1 - w0) / per)), colors, o, { seed: seed + 2 });
  if (east) glazed(out, faceE(a0, a1, w0), rows, Math.round((a1 - a0) / per), colors, o, { seed: seed + 3 });
  cap(out, 'wall', rect(a0, a1, w0, w1), y, roofGrey);
  if (brace && o.k) lattice(out, faceW(a0, a1, w1), brace[0] - a0, brace[1] - a0, o);
}

/** Glass drum that bulges out of the hall beside the bridge. */
function drum(out, a, o) {
  const steps = [4, 7, 12][o.k];
  const radius = 8.3;
  const w0 = 54;
  const rows = [...hallRows.slice(0, -1), 23.2];
  const ring = Array.from({ length: steps + 1 }, (_, i) => {
    const t = Math.PI * (i / steps);
    return [a - radius * Math.cos(t), w0 + radius * Math.sin(t)];
  });
  for (let i = 0; i < steps; i++) {
    const F = wallFace(at(ring[i]), at(ring[i + 1]));
    glazed(out, F, rows, 1, tealPale, o, { bands: false, seed: i });
    if (o.k === 2) strip(out, 'trim', F, -0.04, 0.04, rows[0], rows.at(-1), 0.04, mullion);
    if (o.k) for (const y of rows.slice(1)) strip(out, 'trim', F, 0, F.length, y - 0.13, y + 0.1, 0.06, band);
  }
  cap(out, 'wall', ring, rows.at(-1), roofGrey);
}

/** The glass portal: two towers west of the avenue and a bridge of glass over it. */
function portal(out, o) {
  const outer = 18.15;
  const inner = 10.6;
  for (const s of [-1, 1]) block(out, s < 0 ? -outer : inner, s < 0 ? -inner : outer, 83, 90.7, boxRows, o, { colors: teal, east: true, seed: s + 1 });
  const low = 9.35;
  const high = 19.4;
  const w1 = 92;
  const w0 = 53;
  const rows = [low, 13.2, 17.2, 18.15];
  // West front: teal corner panes, dark panes in the middle, a pale band for the name on top.
  const F = faceW(-inner + 0.15, inner - 0.15, w1);
  const L = F.length;
  const cuts = [0, 0.85, 2.1, 3.8, 5.6, 7.2, 8.8, L / 2, L - 8.8, L - 7.2, L - 5.6, L - 3.8, L - 2.1, L - 0.85, L];
  const middle = (u) => u > 5.6 && u < L - 5.6;
  if (o.k === 2) {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i + 1 < cuts.length; i++) {
        const m = (cuts[i] + cuts[i + 1]) / 2;
        strip(out, 'glass', F, cuts[i], cuts[i + 1], rows[j], rows[j + 1], 0, j === 2 ? tealPale[i % 3] : middle(m) ? pane[(i + j) % 3] : tealPale[(i + j * 2) % 3]);
      }
    for (const u of cuts.slice(1, -1)) fbox(out, 'trim', F, u - (middle(u) ? 0.09 : 0.04), u + (middle(u) ? 0.09 : 0.04), low, middle(u) ? 17.2 : 18.15, 0, middle(u) ? 0.16 : 0.05, middle(u) ? white : mullion);
    for (const y of [13.2, 17.2, 18.15]) fbox(out, 'trim', F, 0, L, y - 0.08, y + 0.08, 0, 0.22, band, { bottom: true });
  } else {
    strip(out, 'glass', F, 0, 5.6, low, 18.15, 0, tealPale[0]);
    strip(out, 'glass', F, 5.6, L - 5.6, low, 18.15, 0, pane[0]);
    strip(out, 'glass', F, L - 5.6, L, low, 18.15, 0, tealPale[0]);
    if (o.k) for (const y of [13.2, 17.2]) strip(out, 'trim', F, 0, L, y - 0.12, y + 0.12, 0.05, band);
  }
  strip(out, 'glass', F, 0, L, 18.15, high, 0, signBand);
  // Side walls over the avenue, with the steel trusses behind the glass.
  for (const s of [-1, 1]) {
    const E = s < 0 ? faceN(-inner + 0.15, w0, w1) : faceS(inner - 0.15, w0, w1);
    glazed(out, E, [low, 13.2, 18.15], 18, tealPale, o, {});
    strip(out, 'glass', E, 0, E.length, 18.15, high, 0, signBand);
    if (o.k) {
      const n = 8;
      for (let i = 0; i < n; i++) {
        const [ua, ub] = [(E.length * i) / n, (E.length * (i + 1)) / n];
        const [ya, yb] = i % 2 ? [9.8, 17.6] : [17.6, 9.8];
        quad4(out, 'trim', E.P(ua, ya, 0.07), E.P(ub, yb, 0.07), E.P(ub, yb + 0.5, 0.07), E.P(ua, ya + 0.5, 0.07), mullion);
      }
    }
  }
  cap(out, 'wall', rect(-inner + 0.15, inner - 0.15, w0, w1), high, roofGrey);
  // Deck under the bridge, with a white edge beam and cross beams.
  const edge = faceW(-10.3, 10.3, w1);
  fbox(out, 'trim', edge, 0, 20.6, 7.9, low, -0.4, 1.1, white, { bottom: true });
  cap(out, 'trim', rect(-inner + 0.15, inner - 0.15, w0, w1), low, band, -1);
  if (o.k === 2)
    for (let w = 61; w < 91; w += 3.6) {
      const B = faceW(-10.3, 10.3, w);
      fbox(out, 'trim', B, 0, 20.6, 8.45, low, -0.2, 0.2, white, { bottom: true });
    }
  if (o.k)
    for (const a of [-9.3, 9.3])
      for (const w of [92.6, 69.5]) fbox(out, 'trim', faceW(a - 0.25, a + 0.25, w), 0, 0.5, foot, 8.45, -0.5, 0, white);
  if (o.k) {
    // Open frame on the roof.
    const y = 21.6;
    const t = o.k === 2 ? 0.13 : 0.18;
    bar(out, 'trim', [P3(-9.6, y, 91.4), P3(9.6, y, 91.4)], t, white);
    bar(out, 'trim', [P3(-9.6, y, 82), P3(9.6, y, 82)], t, white);
    for (const a of [-9.6, 9.6]) bar(out, 'trim', [P3(a, y, 91.4), P3(a, y, 82)], t, white);
    for (const a of [-9.6, -6.5, 6.5, 9.6]) for (const w of [91.4, 82]) bar(out, 'trim', [P3(a, high, w), P3(a, y - t, w)], t, white);
  }
  // Entrance wall on the far side of the avenue.
  const G = faceW(-10, 10, 59);
  strip(out, 'base', G, 0, 20, foot, 0.2, 0, granite);
  strip(out, 'glass', G, 0, 20, 0.2, low, 0, pane[1]);
  if (o.k) {
    fbox(out, 'trim', G, 0.6, 19.4, 4.6, 5.6, 0, 1.6, mullion, { bottom: true });
    for (let u = 1; u < 20; u += o.k === 2 ? 1.5 : 4.5) strip(out, 'trim', G, u - 0.06, u + 0.06, 0.2, 4.6, 0.05, white);
    strip(out, 'glass', G, 0.8, 19.2, 5.9, 8.2, 0.05, dusk);
  }
}

/** White framed entrance with a balcony and a deep porch roof. */
function porch(out, a0, a1, w, o) {
  const F = faceW(a0, a1, w);
  const L = F.length;
  const y1 = 12.9;
  strip(out, 'base', F, 0, L, foot, 0.2, 0, granite);
  strip(out, 'glass', F, 0, L, 0.2, 7.6, 0, pane[0]);
  strip(out, 'glass', F, 0, L, 7.6, y1, 0, pane[1]);
  for (const [G, s] of [[faceS(a1, 50, w), 1], [faceN(a0, 50, w), -1]]) {
    strip(out, 'glass', G, 0, G.length, foot, y1, 0, teal[s + 1]);
    if (o.k === 2) for (const y of [4.9, 8.8]) strip(out, 'trim', G, 0, G.length, y - 0.1, y + 0.1, 0.05, band);
  }
  cap(out, 'wall', rect(a0, a1, 50, w), y1 + 1.2, roofGrey);
  for (const [G] of [[F], [faceS(a1, 50, w)], [faceN(a0, 50, w)]]) strip(out, 'glass', G, 0, G.length, y1, y1 + 1.2, 0, tealPale[1]);
  if (o.k === 0) return;
  for (const u of [0.25, L - 0.25]) fbox(out, 'trim', F, u - 0.3, u + 0.3, foot, y1, 0, 0.45, white);
  fbox(out, 'trim', F, 0.55, L - 0.55, y1 - 0.9, y1, 0, 0.45, white, { bottom: true });
  fbox(out, 'trim', F, 0.55, L - 0.55, 8.9, 9.5, 0, 0.3, white, { bottom: true });
  // Porch roof and balcony.
  fbox(out, 'trim', F, -0.6, L + 0.6, 7.2, 7.75, 0, 5.2, white, { bottom: true });
  if (o.k < 2) return;
  for (let i = 0; i <= 6; i++) {
    const u = 0.55 + ((L - 1.1) * i) / 6;
    strip(out, 'trim', F, u - 0.05, u + 0.05, 9.5, y1 - 0.9, 0.05, mullion);
    strip(out, 'trim', F, u - 0.07, u + 0.07, 0.2, 4, 0.05, white);
  }
  fbox(out, 'trim', F, 0.55, L - 0.55, 3.9, 4.2, 0, 0.25, white, { bottom: true });
  for (const [u0, u1, d0, d1] of [[-0.5, L + 0.5, 5, 5.08], [-0.5, -0.42, 0.5, 5], [L + 0.42, L + 0.5, 0.5, 5]])
    fbox(out, 'glass', F, u0, u1, 7.75, 8.75, d0, d1, tealPale[2]);
}

/** Recessed floors with white edges between the glass volumes. */
function loggia(out, a0, a1, w, y1, o) {
  const F = faceW(a0, a1, w);
  strip(out, 'base', F, 0, F.length, foot, 0.2, 0, granite);
  strip(out, 'glass', F, 0, F.length, 0.2, y1, 0, dusk);
  if (o.k === 0) return;
  for (const y of [4.9, 8.8, 12.4]) fbox(out, 'trim', F, 0, F.length, y - 0.35, y + 0.35, 0, y === 8.8 ? 2.4 : 0.8, white, { bottom: true });
  fbox(out, 'trim', F, 0, F.length, y1 - 0.8, y1, 0, 1.1, white, { bottom: true });
  if (o.k < 2) return;
  const n = Math.round(F.length / 1.9);
  for (let i = 1; i < n; i++) strip(out, 'trim', F, (F.length * i) / n - 0.05, (F.length * i) / n + 0.05, 0.2, y1 - 0.8, 0.04, mullion);
  fbox(out, 'glass', F, 0.1, F.length - 0.1, 9.15, 10.2, 2.25, 2.33, tealPale[2]);
}

function front(out, o) {
  // High glass wall of the foyers, set back under the canopy.
  const F = faceW(-39, 44, 49.4);
  const rows = [0.3, 4.9, 8.8, 12.8, 16.6, 20.6, 24.4, 27.2];
  glazed(out, F, rows, Math.round(F.length / 1.65), tealDeep, o, { bands: o.k > 0 });
  strip(out, 'glass', F, 0, F.length, 27.2, apexY + 0.05, 0, dusk);
  // The foyers reach back to the halls: ends above the side blocks and a wall over the low roof.
  for (const G of [faceS(44, 34.8, 49.4), faceN(-39, 34.8, 49.4)]) strip(out, 'glass', G, 0, G.length, 16.9, apexY + 0.05, 0, tealDeep[0]);
  strip(out, 'wall', faceE(-39, 44, 34.8), 0, 83, 16.9, apexY + 0.05, 0, concrete);
  for (const s of [-1, 1]) drum(out, s * 13.2, o);
  // Angular towers beside the drums.
  block(out, 20.6, 26.6, 49.4, 62.8, hallRows, o, { seed: 1 });
  block(out, -26.6, -20.6, 49.4, 62.8, hallRows, o, { seed: 2 });
  porch(out, 30, 40, 61, o);
  loggia(out, -39, -26.6, 55.5, 17.2, o);
  if (o.k) cap(out, 'wall', rect(-39, -26.6, 49.4, 55.5), 17.2, roofGrey);
  // Glass blocks with white lattices, and the low glass stairs at both ends.
  block(out, 44, 58.4, backW, 59, hallRows, o, { brace: [48.8, 58.1], seed: 3 });
  block(out, -48.8, -39, backW, 59, hallRows, o, { brace: [-48.5, -39.3], seed: 0 });
  strip(out, 'wall', faceE(44, 58.4, backW), 0, 14.4, 16.9, 24.7, 0, concrete);
  strip(out, 'wall', faceE(-48.8, -39, backW), 0, 9.8, foot, 24.7, 0, concrete);
  const stairRows = [0.3, 4.9, 8.8, 12.8, 16.4, 17.5];
  block(out, 58.4, 63, 47, 57, stairRows, o, { colors: tealPale, east: true });
  block(out, -53.4, -48.8, 47, 57, stairRows, o, { colors: tealPale, east: true });
  if (o.k === 0) return;
  // Posts between the block roofs and the canopy nodes.
  for (const k of [-10, -8, 10, 12]) for (const w of [nodeW, 46]) bar(out, 'trim', [P3(k * pitch, 24.7, w), P3(k * pitch, w === nodeW ? nodeY - 0.2 : apexY, w)], 0.2, white);
}

/** Concrete halls behind the foyers. The plan is mapped; the upper volumes are estimates. */
function halls(out, o) {
  const g = ([e, n]) => [C - n, -e];
  const plan = [
    [35.7, 8], [30.1, 8], [30.2, -17.5], [36.2, -17.5], [36.3, -54.2], [-34.2, -54.4], [-34.3, 51.5], [8, 51.6], [8, 46.7], [16.1, 46.7], [16.1, 53.2], [35.5, 53.2],
  ].map(g);
  const wall = (ring, y0, y1, color, seam) => {
    const r = outwardRing(ring.map(at));
    r.forEach((p, i) => {
      const F = wallFace(p, r[(i + 1) % r.length]);
      strip(out, 'wall', F, 0, F.length, y0, y1, 0, color);
      if (o.k === 0) return;
      const rows = Math.max(1, Math.round((y1 - Math.max(y0, 0)) / 4.2));
      for (let j = 1; j < rows; j++) {
        const y = Math.max(y0, 0) + ((y1 - Math.max(y0, 0)) * j) / rows;
        strip(out, 'wall', F, 0, F.length, y - 0.05, y + 0.05, 0.035, seam);
      }
      if (o.k < 2) return;
      const n = Math.round(F.length / 7);
      for (let j = 1; j < n; j++) strip(out, 'wall', F, (F.length * j) / n - 0.04, (F.length * j) / n + 0.04, Math.max(y0, 0), y1, 0.035, seam);
    });
    cap(out, 'wall', ring, y1, roofGrey);
  };
  wall(plan, foot, 17, concrete, concreteDark);
  wall(rect(12, 52, -14, 34.25), 17, 29.5, concrete, concreteDark);
  wall(rect(-46, -12, -4, 34.25), 17, 29.5, concrete, concreteDark);
}

function build(out, o) {
  halls(out, o);
  front(out, o);
  portal(out, o);
  canopy(out, o);
}

const lod = (o) => layered(outward((out) => build(out, o)), { over: ['trim', 'glass'] });
export const buildSkyline = lod({ k: 0 });
export const buildDistrict = lod({ k: 1 });
export const buildMaster = lod({ k: 2 });
