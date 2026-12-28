/**
 * The Parthenon in Centennial Park, Nashville (Hart, Freeland & Roberts with Russell E. Hart, 1921-31): a
 * full-size replica of the Athenian temple in tan exposed-aggregate concrete, whole, with its Doric
 * colonnade of 8 by 17, painted metopes, pediment sculpture, griffins at the corners and a low tiled roof.
 *
 * Frame (footprint.json): the origin is the middle of the temple, +Z is the east front with the museum's
 * entrance under the stairs. y = 0 is the lawn at the foot of the steps. Dimensions are those of the
 * Athenian original, which the replica repeats. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  steps: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const STONE = rgb('cbbd9f'),
  PALE = rgb('d3c7ac'),
  SHADE = rgb('b5a88c'),
  STEP = rgb('c6baa0');
const TILE = rgb('bdb294'),
  RIB = rgb('c9bfa3'),
  FIGURE = rgb('c8bca3');
const RED = rgb('9a5a4a'),
  BLUE = rgb('6f7e84'),
  DOOR = rgb('4a4038'),
  IRON = rgb('4a4a4d');

const PLUS_Z = [1, 0],
  MINUS_Z = [-1, 0],
  PLUS_X = [0, -1],
  MINUS_X = [0, 1];
const DEEP = -3.2;
const SX = 15.44, // stylobate half width and half length
  SZ = 34.75,
  FLOOR = 1.6;
const TOP = FLOOR + 10.43, // underside of the architrave
  FRIEZE = TOP + 1.35,
  GEISON = FRIEZE + 1.35,
  SHELF = GEISON + 0.6;
const AX = 15.3, // architrave face
  AZ = 34.6,
  LIP = 0.75;
const EAVE = SHELF + 0.2,
  RIDGE = SHELF + 4.15;
const FRONT = [-14.44, -10.74, -6.444, -2.148, 2.148, 6.444, 10.74, 14.44];
const FLANK = [-33.73, ...Array.from({ length: 15 }, (_, i) => (i - 7) * 4.291), 33.73];

/** A flat patch `d` proud of the wall. */
function flat(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}

/** A tapering prism from p to q: the building block of the sculpture. */
function limb(out, slot, p, q, r0, r1, sides, color, squash = 1) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    L = Math.hypot(...d) || 1,
    w = d.map((v) => v / L);
  const ref = Math.abs(w[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let a = cross(ref, w);
  const la = Math.hypot(...a);
  a = a.map((v) => v / la);
  const b = cross(w, a);
  const ring = (c, r) => Array.from({ length: sides }, (_, i) => {
    const t = (i * 2 * Math.PI) / sides;
    return [0, 1, 2].map((k) => c[k] + r * (a[k] * Math.cos(t) + b[k] * Math.sin(t) * squash));
  });
  const A = ring(p, r0),
    C = ring(q, r1);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, slot, A[i], A[j], C[j], C[i], color);
  }
  fan(out, slot, C, color);
  fan(out, slot, A.slice().reverse(), color);
}

/** A Doric column: fluted shaft with entasis, echinus and abacus. */
function doric(out, [x, z], y0, height, r, detail) {
  const y1 = y0 + height,
    top = r * 0.778,
    cap = r * 0.9;
  if (detail === 0) return lathe(out, 'stone', [x, z], [[y0, r, r], [y1, top * 1.1, top * 1.1]], 5, STONE, { capTop: false });
  const n = detail === 3 ? 20 : detail === 2 ? 10 : 6;
  if (detail === 3) {
    const ring = (y, q) => Array.from({ length: n * 2 }, (_, i) => {
      const a = (i * Math.PI) / n,
        e = i % 2 ? q * 0.94 : q;
      return [x + e * Math.cos(a), y, z + e * Math.sin(a)];
    });
    const rows = [ring(y0, r), ring(y0 + height * 0.45, r * 0.915), ring(y1 - cap, top)];
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < n * 2; i++) {
        const j = (i + 1) % (n * 2);
        quad4(out, 'stone', rows[k][j], rows[k][i], rows[k + 1][i], rows[k + 1][j], STONE);
      }
  } else lathe(out, 'stone', [x, z], detail === 2 ? [[y0, r, r], [y0 + height * 0.45, r * 0.91, r * 0.91], [y1 - cap, top, top]] : [[y0, r, r], [y1 - cap, top, top]], n, STONE, { capTop: false });
  const e = r * 1.04;
  if (detail > 1) lathe(out, 'stone', [x, z], detail === 3 ? [[y1 - cap - 0.02, top, top], [y1 - cap * 0.62, r * 0.93, r * 0.93], [y1 - cap * 0.42, e, e]] : [[y1 - cap - 0.02, top, top], [y1 - cap * 0.42, e, e]], detail === 3 ? 20 : n, PALE, { capTop: false });
  else lathe(out, 'stone', [x, z], [[y1 - cap, top, top], [y1 - 0.3, e, e]], n, PALE, { capTop: false });
  const h = r * 1.06;
  abox(out, 'stone', [x - h, y1 - cap * 0.44, z - h], [x + h, y1 + 0.03, z + h], PALE, { bottom: detail > 1 });
}

/** A fighter and a centaur, or two fighters, in low relief on a metope. */
function metope(out, F, u, y, i) {
  const s = i % 2 ? 1 : -1;
  const poly = (pts, d, c = FIGURE) => {
    const p = pts.map(([a, b]) => F.P(u + s * a, y + b, d));
    fan(out, 'trim', s > 0 ? p : p.reverse(), c);
  };
  const D = 0.16;
  const man = (x, lean) => {
    poly([[x - 0.1, 0.55], [x + 0.12, 0.55], [x + 0.15 + lean, 0.95], [x - 0.13 + lean, 0.95]], D);
    poly([[x - 0.07 + lean, 0.97], [x + 0.07 + lean, 0.97], [x + 0.09 + lean, 1.08], [x + lean, 1.17], [x - 0.08 + lean, 1.08]], D);
    poly([[x - 0.26, 0.06], [x - 0.14, 0.06], [x + 0.05, 0.56], [x - 0.1, 0.56]], D);
    poly([[x + 0.18, 0.06], [x + 0.29, 0.06], [x + 0.12, 0.56], [x - 0.02, 0.56]], D);
    poly([[x + 0.1 + lean, 0.8], [x + 0.42 + lean, 0.88], [x + 0.42 + lean, 0.98], [x + 0.1 + lean, 0.94]], D);
  };
  if (i % 3 !== 2) {
    poly([[-0.52, 0.42], [0.02, 0.4], [0.1, 0.62], [-0.05, 0.72], [-0.48, 0.68]], D);
    poly([[-0.04, 0.66], [0.12, 0.62], [0.14, 0.95], [-0.08, 0.95]], D);
    poly([[-0.04, 0.97], [0.1, 0.97], [0.12, 1.08], [0.03, 1.17], [-0.05, 1.08]], D);
    poly([[-0.56, 0.06], [-0.46, 0.06], [-0.36, 0.45], [-0.52, 0.45]], D);
    poly([[-0.02, 0.44], [0.08, 0.4], [0.24, 0.2], [0.16, 0.14]], D);
    man(0.38, -0.05);
  } else {
    man(-0.3, 0.06);
    man(0.28, -0.04);
  }
}

/** Triglyphs, metopes, regulae and mutules along one side between -half and +half. */
function frieze(out, F, half, count, detail, offset) {
  const w = 0.845,
    step = (2 * half - w) / (count - 1);
  flat(out, 'trim', F, -half, half, FRIEZE + 0.05, GEISON, 0.05, RED);
  for (let i = 0; i < count; i++) {
    const u = -half + w / 2 + i * step;
    if (detail === 1) flat(out, 'stone', F, u - w / 2, u + w / 2, FRIEZE, GEISON, 0.14, PALE);
    else if (detail === 2) fbox(out, 'stone', F, u - w / 2, u + w / 2, FRIEZE, GEISON + 0.02, 0, 0.14, PALE);
    else {
      fbox(out, 'stone', F, u - w / 2, u + w / 2, GEISON - 0.17, GEISON + 0.02, 0, 0.2, PALE, { bottom: true });
      fbox(out, 'stone', F, u - w / 2, u + w / 2, FRIEZE, GEISON - 0.15, 0, 0.08, SHADE);
      for (const o of [-1, 0, 1]) fbox(out, 'stone', F, u + o * 0.29 - 0.1, u + o * 0.29 + 0.1, FRIEZE, GEISON - 0.15, 0.06, 0.17, PALE);
      fbox(out, 'stone', F, u - w / 2, u + w / 2, FRIEZE - 0.28, FRIEZE - 0.1, 0, 0.13, PALE, { bottom: true });
      if (i < count - 1) metope(out, F, u + step / 2, FRIEZE + 0.06, i + offset);
    }
  }
}

/** Steps, floor and the two broad flights at the ends. */
function krepis(out, detail) {
  if (detail < 2) {
    abox(out, 'steps', [-SX - 1.1, DEEP, -SZ - 1.1], [SX + 1.1, FLOOR * 0.55, SZ + 1.1], STEP, { bottom: false });
    abox(out, 'steps', [-SX, 0, -SZ], [SX, FLOOR, SZ], STEP, { bottom: false });
    return;
  }
  for (const [e, y, c] of [[1.42, 0.53, STEP], [0.71, 1.07, STEP], [0, FLOOR, PALE]]) abox(out, 'steps', [-SX - e, DEEP + (y > 0.6 ? 2.8 : 0), -SZ - e], [SX + e, y, SZ + e], c, { bottom: false });
  for (const F of [facade([0, SZ], PLUS_Z), facade([0, -SZ], MINUS_Z)])
    for (const [d, y] of [[1.77, 0.27], [1.06, 0.8], [0.35, 1.34]]) fbox(out, 'steps', F, -6.3, 6.3, y - 0.3, y, 0, d, PALE);
}

function temple(out, detail) {
  krepis(out, detail);
  const r = 0.95;
  for (const z of [-33.73, 33.73]) for (const x of FRONT) doric(out, [x, z], FLOOR - 0.02, 10.45, r, detail);
  for (const x of [-14.44, 14.44]) for (const z of FLANK.slice(1, -1)) doric(out, [x, z], FLOOR - 0.02, 10.45, r, detail);

  // The cella with a porch of six columns at each end.
  const cx = 10.86,
    cz = 24.9,
    f = FLOOR + 0.5;
  abox(out, 'steps', [-cx - 0.4, FLOOR - 0.05, -29.9], [cx + 0.4, f, 29.9], STEP, { bottom: false });
  abox(out, 'stone', [-cx, f - 0.05, -22.6], [cx, TOP + 2.2, 22.6], SHADE, { bottom: false });
  if (detail > 0) {
    for (const s of detail > 1 ? [-1, 1] : [])
      for (const x of [-9.95, -5.97, -1.99, 1.99, 5.97, 9.95]) doric(out, [x, s * 28.75], f - 0.02, TOP - f + 0.05, 0.82, detail);
    for (const s of [-1, 1]) for (const e of [-1, 1]) abox(out, 'stone', [Math.min(e * cx, e * (cx - 1.2)), f - 0.05, Math.min(s * 22.5, s * cz)], [Math.max(e * cx, e * (cx - 1.2)), TOP + 0.05, Math.max(s * 22.5, s * cz)], SHADE, { bottom: false });
    // The porches' own entablature, and the ceiling over everything.
    for (const s of [-1, 1]) abox(out, 'stone', [-cx, TOP, Math.min(s * 22.4, s * 29.6)], [cx, TOP + 2.2, Math.max(s * 22.4, s * 29.6)], SHADE, { bottom: true });
    for (const s of [-1, 1]) {
      const D = facade([0, s * 22.6], s > 0 ? PLUS_Z : MINUS_Z);
      flat(out, 'trim', D, -2.45, 2.45, f, f + 9, 0.12, DOOR);
      if (detail > 1) {
        for (const e of [-1, 1]) fbox(out, 'stone', D, e * 2.75 - 0.32, e * 2.75 + 0.32, f - 0.02, f + 9.4, 0, 0.25, PALE);
        fbox(out, 'stone', D, -3.2, 3.2, f + 9, f + 9.7, 0, 0.35, PALE, { bottom: true });
      }
      if (detail === 3) {
        for (const [a, b] of [[0.3, 2.7], [3.1, 5.6], [6, 8.6]]) for (const e of [-1, 1]) flat(out, 'trim', D, e * 1.2 - 0.85, e * 1.2 + 0.85, f + a, f + b, 0.18, rgb('6b5844'));
      }
    }
  }
  // Entablature: one ring of beams open to the porch, with the ceiling inside it.
  const inner = 1.75;
  for (const s of [-1, 1]) {
    abox(out, 'stone', [-AX, TOP, Math.min(s * AZ, s * (AZ - inner))], [AX, SHELF - 0.05, Math.max(s * AZ, s * (AZ - inner))], STONE, { bottom: true });
    abox(out, 'stone', [Math.min(s * AX, s * (AX - inner)), TOP, -AZ + inner - 0.02], [Math.max(s * AX, s * (AX - inner)), SHELF - 0.05, AZ - inner + 0.02], STONE, { bottom: true });
  }
  if (detail > 0) abox(out, 'stone', [-AX + 1, TOP + 2.1, -AZ + 1], [AX - 1, SHELF - 0.1, AZ - 1], SHADE, { bottom: true });

  const sides = [
    [facade([0, AZ], PLUS_Z), AX, 15],
    [facade([0, -AZ], MINUS_Z), AX, 15],
    [facade([AX, 0], PLUS_X), AZ, 33],
    [facade([-AX, 0], MINUS_X), AZ, 33],
  ];
  sides.forEach(([F, half, count], k) => {
    if (detail === 0) flat(out, 'trim', F, -half, half, FRIEZE + 0.1, GEISON, 0.12, rgb('a98f7b'));
    else frieze(out, F, half, count, detail, k * 5);
    if (detail > 1) {
      fbox(out, 'stone', F, -half - 0.1, half + 0.1, FRIEZE - 0.12, FRIEZE + 0.03, 0, 0.1, PALE, { bottom: true });
      fbox(out, 'trim', F, -half - 0.45, half + 0.45, GEISON, GEISON + 0.16, 0, 0.45, BLUE, { bottom: true });
    }
    fbox(out, 'stone', F, -half - LIP, half + LIP, GEISON + (detail > 1 ? 0.14 : 0), SHELF, 0, LIP, PALE, { bottom: true });
    if (detail === 3)
      for (let i = 0; i < count * 2 - 1; i++) {
        const u = -half + 0.42 + ((2 * half - 0.845) * i) / (count * 2 - 2);
        fbox(out, 'trim', F, u - 0.38, u + 0.38, GEISON + 0.06, GEISON + 0.16, 0.42, 0.68, BLUE, { bottom: true });
      }
  });
  if (detail < 2) return;
  // Low plinths along the cella's long walls.
  for (const s of [-1, 1]) for (let i = 1; i < 16; i += 2) abox(out, 'stone', [Math.min(s * 11.3, s * 12.1), FLOOR - 0.02, (i - 8) * 4.291 + 1.6], [Math.max(s * 11.3, s * 12.1), FLOOR + 1, (i - 8) * 4.291 + 2.7], PALE, { bottom: false });
}

function roof(out, detail) {
  const H = AX + LIP,
    Z = AZ + LIP,
    rise = RIDGE - EAVE,
    k = rise / H,
    band = 0.72;
  for (const s of [-1, 1]) {
    const p = [[s * H, EAVE, Z], [s * H, EAVE, -Z], [0, RIDGE, -Z], [0, RIDGE, Z]];
    quad4(out, 'tile', ...(s > 0 ? p : p.reverse()), TILE);
    const E = facade([s * H, 0], s > 0 ? PLUS_X : MINUS_X);
    flat(out, 'stone', E, -Z, Z, SHELF - 0.05, EAVE, 0, PALE);
    if (detail < 2) continue;
    // Cover tiles run up the slope to an upright antefix at each eave.
    const n = detail === 3 ? 36 : 18;
    for (let i = 0; i <= n; i++) {
      const u = -Z + 0.25 + ((2 * Z - 0.5) * i) / n;
      const P = (x, z, lift) => [s * x, EAVE + (H - x) * k + lift, z];
      const w = 0.13,
        h = 0.14;
      const q = [[P(H - 0.05, u + w, 0), P(H - 0.05, u, h), P(0, u, h), P(0, u + w, 0)], [P(H - 0.05, u, h), P(H - 0.05, u - w, 0), P(0, u - w, 0), P(0, u, h)]];
      if (detail === 3) for (const f of q) quad4(out, 'tile', ...(s > 0 ? f : f.slice().reverse()), RIB);
      if (i === 0 || i === n) continue;
      const v = -s * u,
        W = detail === 3 ? 0.24 : 0.3;
      for (const [d, e] of [[-0.02, 1], [-0.12, -1]]) {
        const leaf = [E.P(v - W * 0.75, EAVE, d), E.P(v + W * 0.75, EAVE, d), E.P(v + W, EAVE + 0.36, d), E.P(v, EAVE + 0.62, d), E.P(v - W, EAVE + 0.36, d)];
        fan(out, 'stone', e > 0 ? leaf : leaf.reverse(), PALE);
      }
    }
  }
  for (const F of [facade([0, AZ], PLUS_Z), facade([0, -AZ], MINUS_Z)]) {
    const inset = detail === 0 ? 0.2 : -0.35;
    tri(out, 'trim', F.P(-H, SHELF - 0.02, inset), F.P(H, SHELF - 0.02, inset), F.P(0, RIDGE - 0.1, inset), detail === 0 ? rgb('ae8f7b') : RED);
    for (const s of [-1, 1]) {
      const put = (slot, color, ...p) => quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
      const at = (u, drop, d) => F.P(s * u, EAVE + (H - u) * k - drop, d);
      const m = band * 0.5,
        q = LIP * 0.55;
      put('stone', PALE, at(H, m, LIP), at(H, 0, LIP), at(0, 0, LIP), at(0, m, LIP));
      if (detail === 0) continue;
      const U = H - 1.6;
      put('stone', SHADE, at(H, m, LIP), at(0, m, LIP), at(0, m, q), at(H, m, q));
      put('stone', PALE, at(U, band, q), at(U, m, q), at(0, m, q), at(0, band, q));
      put('stone', SHADE, at(U, band, q), at(0, band, q), at(0, band, inset), at(U, band, inset));
      if (detail === 3) put('trim', rgb('b28a74'), at(H - 0.1, 0.24, LIP + 0.05), at(H - 0.1, 0.1, LIP + 0.05), at(0, 0.1, LIP + 0.05), at(0, 0.24, LIP + 0.05));
    }
    // The palmette on the peak and the griffins at the corners.
    const y = RIDGE - 0.05;
    if (detail === 0) {
      abox(out, 'stone', [-0.55, y, F.P(0, 0, 0.1)[2] - 0.3], [0.55, y + 2, F.P(0, 0, 0.1)[2] + 0.3], PALE, { bottom: false });
      continue;
    }
    fbox(out, 'stone', F, -1.05, 1.05, y - 0.35, y + 0.35, -0.55, LIP - 0.05, PALE);
    const leaf = [[-0.62, 0.3], [0.62, 0.3], [0.78, 0.95], [0.72, 1.6], [0.42, 2.15], [0, 2.4], [-0.42, 2.15], [-0.72, 1.6], [-0.78, 0.95]];
    const front = leaf.map(([a, b]) => F.P(a, y + b, 0.3)),
      back = leaf.map(([a, b]) => F.P(a, y + b, -0.1));
    fan(out, 'stone', front, PALE);
    fan(out, 'stone', back.slice().reverse(), PALE);
    for (let i = 0; i < leaf.length; i++) {
      const j = (i + 1) % leaf.length;
      quad4(out, 'stone', back[i], back[j], front[j], front[i], SHADE);
    }
    if (detail === 3)
      for (const [a, b, c, d] of [[-0.35, 0.6, -0.5, 1.6], [0.35, 0.6, 0.5, 1.6], [0, 0.6, 0, 2.05], [-0.18, 0.6, -0.27, 1.95], [0.18, 0.6, 0.27, 1.95]]) limb(out, 'stone', F.P(a, y + b, 0.3), F.P(c, y + d, 0.3), 0.06, 0.1, 4, PALE);
    for (const s of [-1, 1]) griffin(out, F, s, detail);
  }
}

/** A seated griffin on its block, facing outward along the front. */
function griffin(out, F, s, detail) {
  const u0 = AX + LIP - 0.75,
    y = EAVE + 0.18,
    n = detail === 3 ? 6 : 4;
  const p = (a, b, d) => F.P(s * (u0 + a), y + b, d);
  fbox(out, 'stone', F, s * u0 - 0.7, s * u0 + 0.7, SHELF, y + 0.22, -0.5, LIP - 0.1, PALE);
  const c = 0.15;
  if (detail === 1) return limb(out, 'stone', p(-0.3, 0.2, c), p(0.15, 1.5, c), 0.42, 0.2, 4, FIGURE);
  limb(out, 'stone', p(-0.5, 0.45, c), p(0.2, 1.05, c), 0.3, 0.27, n, FIGURE);
  limb(out, 'stone', p(0.2, 1, c), p(0.42, 1.6, c), 0.24, 0.14, n, FIGURE);
  limb(out, 'stone', p(0.36, 1.58, c), p(0.78, 1.55, c), 0.17, 0.06, n, FIGURE);
  for (const e of [-0.17, 0.17]) {
    limb(out, 'stone', p(0.28, 1, c + e), p(0.42, 0.2, c + e), 0.12, 0.08, 4, FIGURE);
    limb(out, 'stone', p(-0.45, 0.5, c + e), p(-0.05, 0.25, c + e), 0.2, 0.1, 4, FIGURE);
    // Wings.
    const w = [p(0.1, 1.2, c + e * 1.2), p(-0.25, 1.05, c + e * 1.2), p(-0.75, 1.85, c + e * 1.5), p(-0.3, 1.95, c + e * 1.5)];
    fan(out, 'stone', w, FIGURE);
    fan(out, 'stone', w.map((v) => v.slice()).reverse(), FIGURE);
  }
  if (detail === 3) {
    limb(out, 'stone', p(-0.6, 0.4, c), p(-0.95, 0.75, c), 0.07, 0.05, 4, FIGURE);
    limb(out, 'stone', p(-0.95, 0.75, c), p(-0.8, 1.15, c), 0.05, 0.03, 4, FIGURE);
  }
}

/** One pediment figure `h` tall at u; pose 'stand', 'sit' or 'lie', `s` the way it faces. */
function figure(out, F, u, h, pose, s, detail, k) {
  const n = detail === 3 ? 6 : 4,
    c = 0.22 + 0.1 * (k % 2);
  const y = SHELF - 0.03;
  const p = (a, b, d = 0) => F.P(u + s * a * h, y + b * h, c + d * h);
  const L = (a, b, r0, r1, sq) => limb(out, 'stone', a, b, r0 * h, r1 * h, n, FIGURE, sq);
  if (detail === 1) {
    if (pose === 'lie') return L(p(-0.7, 0.35), p(0.8, 0.2), 0.3, 0.2);
    return L(p(0, 0), p(0, 0.95), 0.24, 0.1);
  }
  if (pose === 'stand') {
    const lean = 0.05 * ((k % 3) - 1);
    L(p(-0.02, 0), p(lean / 2, 0.52), 0.15, 0.11);
    L(p(lean / 2, 0.5), p(lean, 0.82), 0.11, 0.15, 0.75);
    L(p(lean, 0.82), p(lean + 0.01, 0.87), 0.05, 0.05);
    L(p(lean + 0.01, 0.86), p(lean + 0.01, 1), 0.075, 0.06);
    const up = k % 2;
    L(p(lean + 0.13, 0.79), p(lean + 0.3, up ? 0.98 : 0.6, 0.04), 0.045, 0.03);
    L(p(lean - 0.13, 0.79), p(lean - 0.24, up ? 0.52 : 0.6, 0.04), 0.045, 0.03);
    if (detail === 3) L(p(-0.12, 0), p(-0.05, 0.5), 0.07, 0.05);
  } else if (pose === 'sit') {
    L(p(-0.12, 0), p(-0.12, 0.42), 0.24, 0.2);
    L(p(-0.12, 0.42), p(-0.06, 0.8), 0.15, 0.17, 0.75);
    L(p(-0.05, 0.84), p(-0.04, 1), 0.085, 0.07);
    for (const e of [-0.08, 0.08]) {
      L(p(-0.05, 0.42, e), p(0.28, 0.44, e), 0.1, 0.08);
      L(p(0.28, 0.44, e), p(0.3, 0, e), 0.08, 0.06);
    }
    L(p(0.05, 0.75), p(0.32, 0.62, 0.08), 0.05, 0.035);
    if (detail === 3) L(p(-0.2, 0.75), p(-0.33, 0.45, 0.05), 0.05, 0.035);
  } else {
    L(p(-0.55, 0.15), p(-0.4, 0.75), 0.24, 0.24, 0.75);
    L(p(-0.4, 0.82), p(-0.38, 1), 0.13, 0.1);
    L(p(-0.5, 0.2), p(0.35, 0.34), 0.22, 0.17);
    L(p(0.35, 0.34), p(1.2, 0.1), 0.16, 0.08);
    L(p(-0.55, 0.7), p(-0.95, 0.08), 0.09, 0.07);
  }
}

/** A rearing chariot horse of the west pediment. */
function horse(out, F, u, h, s, detail) {
  const n = detail === 3 ? 6 : 4,
    y = SHELF - 0.03;
  for (const c of detail === 3 ? [0.02, 0.42] : [0.22]) {
    const p = (a, b, d = 0) => F.P(u + s * (a + c * 0.5) * h, y + b * h, c + d * h);
    const L = (a, b, r0, r1) => limb(out, 'stone', a, b, r0 * h, r1 * h, n, FIGURE);
    L(p(-0.42, 0.42), p(0.2, 0.62), 0.16, 0.17);
    L(p(0.2, 0.62), p(0.42, 0.92), 0.14, 0.08);
    L(p(0.4, 0.95), p(0.62, 0.82), 0.09, 0.05);
    for (const e of [-0.06, 0.06]) {
      L(p(-0.4, 0.42, e), p(-0.5, 0, e), 0.09, 0.04);
      L(p(0.25, 0.55, e), p(0.55, 0.42 + e, e), 0.07, 0.05);
      L(p(0.55, 0.42 + e, e), p(0.5, 0.2 + e, e), 0.05, 0.035);
    }
  }
}

function pediments(out, detail) {
  if (detail === 0) return;
  const room = (u) => (RIDGE - 0.75 - SHELF) * (1 - Math.abs(u) / (AX + LIP - 1.4)) + 0.05;
  const E = facade([0, AZ], PLUS_Z),
    W = facade([0, -AZ], MINUS_Z);
  const line = (F, list) =>
    list.forEach(([u, pose, dir, scale = 0.95], k) => {
      const reach = pose === 'lie' ? 0.35 : 0.25;
      figure(out, F, u, Math.max(0.35, room(Math.abs(u) + reach) * scale * (pose === 'lie' ? 0.92 : 1)), pose, dir, detail, k);
    });
  // East: the birth of Athena. Zeus enthroned, Athena beside him, the gods on both sides.
  const half = [
    [3.05, 'stand'],
    [4.3, 'stand'],
    [5.35, 'sit'],
    [6.5, 'stand'],
    [7.6, 'sit'],
    [8.7, 'sit'],
    [10.2, 'lie'],
    [12.4, 'lie'],
  ];
  line(E, [[-1.15, 'sit', 1, 0.93], [1.15, 'stand', -1, 0.93], [0.15, 'stand', 1, 0.95], ...half.map(([u, p]) => [u, p, -1]), ...half.map(([u, p]) => [-u, p, 1])]);
  if (detail > 1) {
    const h = room(1.5);
    fbox(out, 'stone', E, -2.05, -0.9, SHELF - 0.03, SHELF + h * 0.36, -0.3, 0.35, FIGURE);
    fbox(out, 'stone', E, -2.2, -1.75, SHELF - 0.03, SHELF + h * 0.72, -0.3, 0.3, FIGURE);
    // Athena's shield.
    const c = E.P(2.15, SHELF + 1.05, 0.45);
    limb(out, 'stone', [c[0], c[1], c[2] - 0.12], c, 0.62, 0.55, detail === 3 ? 14 : 8, FIGURE);
  }
  // West: Athena and Poseidon with their chariots.
  const rest = [
    [6.6, 'sit'],
    [7.7, 'stand'],
    [8.8, 'sit'],
    [10.1, 'sit'],
    [11.8, 'lie'],
  ];
  line(W, [[-0.75, 'stand', -1, 0.97], [0.75, 'stand', 1, 0.97], [4.6, 'stand', -1, 0.9], [-4.6, 'stand', 1, 0.9], ...rest.map(([u, p]) => [u, p, -1]), ...rest.map(([u, p]) => [-u, p, 1])]);
  for (const s of [-1, 1]) {
    horse(out, W, s * 2.75, room(3.1) * 0.98, -s, detail);
    if (detail > 1) {
      const c = W.P(s * 4.7, SHELF + 0.5, 0.5);
      limb(out, 'stone', [c[0], c[1], c[2] + 0.1], c, 0.5, 0.5, detail === 3 ? 12 : 8, FIGURE);
    }
  }
}

function rail(out, F, a, b, y, d, detail) {
  fbox(out, 'trim', F, a, b, y + 0.98, y + 1.07, d - 0.04, d + 0.04, IRON, { bottom: true });
  if (detail < 3) return;
  fbox(out, 'trim', F, a, b, y + 0.12, y + 0.19, d - 0.03, d + 0.03, IRON, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / 1.4));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.04 + ((b - a - 0.08) * i) / n;
    fbox(out, 'trim', F, u - 0.04, u + 0.04, y - 0.02, y + 1, d - 0.035, d + 0.035, IRON);
    if (i === n) break;
    const v = u + (b - a - 0.08) / n;
    for (const [p, q] of [[y + 0.2, y + 0.98], [y + 0.98, y + 0.2]])
      for (const e of [1, -1]) {
        const f = [F.P(u, p - 0.025, d + e * 0.012), F.P(v, q - 0.025, d + e * 0.012), F.P(v, q + 0.025, d + e * 0.012), F.P(u, p + 0.025, d + e * 0.012)];
        quad4(out, 'trim', ...(e > 0 ? f : f.reverse()), IRON);
      }
  }
}

/** The museum's entrance block under the east steps, between two flights. */
function entrance(out, detail) {
  const F = facade([0, SZ], PLUS_Z),
    z1 = 10.4,
    low = -1.4;
  fbox(out, 'steps', F, -3.7, 3.7, DEEP, 1.12, 0.3, z1, STEP);
  if (detail === 0) {
    for (const s of [-1, 1]) fbox(out, 'steps', F, s > 0 ? 3.6 : -13.4, s > 0 ? 13.4 : -3.6, DEEP, -0.4, 1, 9.4, STEP);
    return;
  }
  const D = facade([0, SZ + z1], PLUS_Z);
  flat(out, 'trim', D, -1.1, 1.1, low, 0.6, 0.1, DOOR);
  if (detail > 1) {
    fbox(out, 'steps', D, -3.85, 3.85, 0.98, 1.2, -0.3, 0.15, PALE, { bottom: true });
    fbox(out, 'steps', D, -1.35, 1.35, 0.6, 0.76, 0, 0.18, PALE, { bottom: true });
    rail(out, D, -3.6, 3.6, 1.2, -0.12, detail);
    for (const s of [-1, 1]) rail(out, facade([s * 3.6, SZ + 6], s > 0 ? PLUS_X : MINUS_X), -4.3, 4.3, 1.12, -0.08, detail);
  }
  for (const s of [-1, 1]) {
    const flight = (u1, d0, d1, y0, y1, n) => {
      for (let i = 0; i < n; i++) fbox(out, 'steps', F, s > 0 ? 3.6 : -u1, s > 0 ? u1 : -3.6, DEEP, y0 + ((y1 - y0) * (n - 1 - i)) / n + (y1 - y0) / n, d0 - 0.1, d0 + ((d1 - d0) * (i + 1)) / n, i % 2 ? STEP : PALE);
    };
    // The upper flight, a landing, the wider lower flight.
    const n = detail === 1 ? 1 : detail === 2 ? 3 : 5;
    flight(10.6, 1.3, 4.2, 0.05, 0.9, n);
    fbox(out, 'steps', F, s > 0 ? 3.6 : -13.4, s > 0 ? 13.4 : -3.6, DEEP, 0.05, 1.2, 6.2, STEP);
    flight(13.4, 6.1, 9.2, low, -0.12, n);
    for (const [u, a, b, y] of [[11.3, 1.3, 4.9, 0.95], [14.1, 4.6, 9.9, 0.1]])
      fbox(out, 'steps', F, s > 0 ? u - 0.75 : -u - 0.05, s > 0 ? u + 0.05 : -u + 0.75, DEEP, y, a, b, SHADE);
  }
  fbox(out, 'steps', F, -14.1, 14.1, DEEP, low, 9, 12.5, SHADE);
}

function build(out, detail) {
  temple(out, detail);
  roof(out, detail);
  pediments(out, detail);
  entrance(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'steps', 'tile', 'trim'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
