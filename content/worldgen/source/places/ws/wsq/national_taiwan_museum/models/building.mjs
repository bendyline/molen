/**
 * National Taiwan Museum, Taipei (1915): a cream Doric building with a six-column portico, a square tower under a
 * copper dome, two long wings with engaged columns and end pavilions under stepped skylights.
 *
 * Frame (footprint.json): origin in the middle of the plan, +Z to the front (north, Guanqian Road), +X west, Y = 0 the
 * forecourt. Plan from the mapped outline; heights, columns, windows and dome were measured in a photograph from the
 * front whose camera was fitted to that outline, and checked against an aerial view. The back repeats the front, as an
 * old photograph of it shows. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stucco', roughness: 0.85 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.6, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.1 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const CREAM = rgb('d9d0b8'),
  CREAM2 = rgb('cfc5ab'),
  RELIEF = rgb('e2dac5'),
  JOINT = rgb('b9af95'),
  GREY = rgb('77726a'),
  STEP = rgb('8a867d'),
  PATINA = rgb('6e8476'),
  PATINA2 = rgb('5c7063'),
  RIB = rgb('93a898'),
  DRUM = rgb('4b5852'),
  RECESS = rgb('313a37'),
  ROOF = rgb('6f7d74'),
  DARK = rgb('2b2a28'),
  GLASS = rgb('343d40'),
  PANE = rgb('4a5b54'),
  FRAME = rgb('241f1c'),
  DOOR = rgb('3a2a21'),
  IRON = rgb('26282a'),
  GLOBE = rgb('f3efe2'),
  BOX = rgb('6d8481'),
  STEEL = rgb('8f9a98');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const pick = (detail, ...v) => v[detail];

/** Heights over the forecourt. */
const PL = 2.1, // plinth and top of the stairs
  CAP = 11.35, // top of the columns
  FRIEZE = 12.25,
  CORNICE = 13.5,
  TOP = 14.05;
const LOW = [3.5, 5.9],
  HIGH = [8.4, 10.8];

/** Front and back share a drawing: u runs to the right of whoever looks at it, d outwards from z. */
const side = (s, z) => facade([0, s * z], [s, 0]);
/** A quarter outline (x and z positive, from the front to the side) made whole. */
const mirror = (q) => outwardRing([...q, ...q.map(([x, z]) => [x, -z]).reverse(), ...q.map(([x, z]) => [-x, -z]), ...q.map(([x, z]) => [-x, z]).reverse()]);
const BODY = [[11.5, 13.5], [11.5, 8.1], [31.6, 8.1], [31.6, 9.1], [32.3, 9.1], [32.3, 10.9], [43.6, 10.9], [43.6, 9.1], [44.5, 9.1], [44.5, 5.9], [45.3, 5.9]];
/** Moves every wall of a quarter outline outwards by o; the side of a pavilion towards the middle moves the other way. */
const grow = (ring, o) =>
  ring.map(([x, z], i) => {
    const [p, q] = [ring[i - 1], ring[i + 1]];
    const inwards = (p?.[0] === x && p[1] < z) || (q?.[0] === x && q[1] > z);
    return [x + (inwards ? -o : o), z + o];
  });

/** A wall with openings that go back `depth`: windows in columns `us` on the given levels. */
function pierced(out, F, u0, u1, y0, y1, us, w, levels, detail, { depth = 0.35, color = CREAM } = {}) {
  const q = (a, b, c, d, dd, slot, col) => b - a > 0.01 && d - c > 0.01 && quad4(out, slot, F.P(a, c, dd), F.P(b, c, dd), F.P(b, d, dd), F.P(a, d, dd), col);
  if (detail === 0) return q(u0, u1, y0, y1, 0, 'stone', color);
  if (detail === 1) {
    q(u0, u1, y0, y1, 0, 'stone', color);
    for (const u of us) for (const [a, b] of levels) q(u - w / 2, u + w / 2, a, b, 0.05, 'glass', GLASS);
    return;
  }
  let at = u0;
  for (const u of us) {
    const [a, b] = [u - w / 2, u + w / 2];
    q(at, a, y0, y1, 0, 'stone', color);
    let y = y0;
    for (const [l, h] of levels) {
      q(a, b, y, l, 0, 'stone', color);
      quad4(out, 'stone', F.P(a, l, 0), F.P(b, l, 0), F.P(b, l, -depth), F.P(a, l, -depth), CREAM2);
      quad4(out, 'stone', F.P(a, h, -depth), F.P(b, h, -depth), F.P(b, h, 0), F.P(a, h, 0), CREAM2);
      quad4(out, 'stone', F.P(a, l, 0), F.P(a, l, -depth), F.P(a, h, -depth), F.P(a, h, 0), CREAM2);
      quad4(out, 'stone', F.P(b, l, -depth), F.P(b, l, 0), F.P(b, h, 0), F.P(b, h, -depth), CREAM2);
      q(a, b, l, h, -depth, 'glass', GLASS);
      if (detail === 3) {
        // Iron casements: two leaves of six panes.
        const bar = (x0, x1, v0, v1) => fbox(out, 'trim', F, x0, x1, v0, v1, -depth, -depth + 0.08, FRAME);
        bar(a, a + 0.08, l, h);
        bar(b - 0.08, b, l, h);
        bar(u - 0.07, u + 0.07, l, h);
        bar(a, b, l, l + 0.08);
        bar(a, b, h - 0.08, h);
        for (const t of [0.34, 0.66]) bar(a, b, l + (h - l) * t - 0.03, l + (h - l) * t + 0.03);
        fbox(out, 'stone', F, a - 0.2, b + 0.2, l - 0.22, l, 0, 0.12, RELIEF, { bottom: true });
        fbox(out, 'stone', F, a - 0.18, b + 0.18, h, h + 0.28, 0, 0.07, RELIEF, { bottom: true });
      }
      y = h;
    }
    q(a, b, y, y1, 0, 'stone', color);
    at = b;
  }
  q(at, u1, y0, y1, 0, 'stone', color);
}

/** A Doric column, fluted over a plain foot; `half` for the ones that stand in a wall. */
function column(out, x, z, r, detail, y0 = PL, y1 = CAP) {
  if (detail < 2) return lathe(out, 'stone', [x, z], [[y0, r, r], [y1, r * 0.86, r * 0.86]], detail === 0 ? 4 : 6, CREAM, { capTop: false, rotation: Math.PI / 4 });
  const n = detail === 3 ? 16 : 10,
    foot = y0 + 2.6,
    neck = y1 - 0.62;
  if (detail === 2) lathe(out, 'stone', [x, z], [[y0, r, r], [foot, r * 0.97, r * 0.97], [neck, r * 0.84, r * 0.84]], n, CREAM, { capTop: false });
  else {
    lathe(out, 'stone', [x, z], [[y0, r, r], [foot, r * 0.97, r * 0.97]], n, CREAM, { capTop: true });
    const P = (i, k, y) => {
      const a = (i * Math.PI) / n,
        rr = r * k * (i % 2 ? 0.925 : 1);
      return [x + rr * Math.cos(a), y, z + rr * Math.sin(a)];
    };
    for (const i of range(n * 2)) quad4(out, 'stone', P(i + 1, 0.965, foot), P(i, 0.965, foot), P(i, 0.84, neck), P(i + 1, 0.84, neck), CREAM);
  }
  lathe(out, 'stone', [x, z], [[neck, r * 0.86, r * 0.86], [neck + 0.3, r * 1.12, r * 1.12]], n, RELIEF, { capTop: false });
  abox(out, 'stone', [x - r * 1.14, neck + 0.3, z - r * 1.14], [x + r * 1.14, y1, z + r * 1.14], RELIEF, { bottom: false });
}

/** Triglyphs along a wall, `n` of them from u0 to u1. */
function triglyphs(out, F, u0, u1, n, d, detail) {
  if (detail < 2) return;
  for (const i of range(n)) {
    const u = n === 1 ? (u0 + u1) / 2 : u0 + ((u1 - u0) * i) / (n - 1);
    if (detail === 2) fbox(out, 'stone', F, u - 0.26, u + 0.26, FRIEZE + 0.12, CORNICE - 0.1, d, d + 0.1, CREAM2);
    else {
      for (const k of [-1, 0, 1]) fbox(out, 'stone', F, u + k * 0.19 - 0.07, u + k * 0.19 + 0.07, FRIEZE + 0.12, CORNICE - 0.18, d, d + 0.1, RELIEF);
      fbox(out, 'stone', F, u - 0.28, u + 0.28, CORNICE - 0.2, CORNICE - 0.06, d, d + 0.13, RELIEF);
      fbox(out, 'stone', F, u - 0.28, u + 0.28, FRIEZE - 0.14, FRIEZE - 0.03, d, d + 0.08, RELIEF, { bottom: true });
    }
    // The block under the cornice over each one.
    fbox(out, 'stone', F, u - 0.3, u + 0.3, CORNICE - 0.02, CORNICE + 0.1, d + 0.1, d + 0.52, CREAM2, { bottom: true });
  }
}
/** Architrave, frieze and cornice round an outline. */
function entablature(out, ringAt, detail) {
  const e = (o, y0, y1, color, o2 = {}) => extrude(out, 'stone', ringAt(o), y0, y1, color, { top: false, ...o2 });
  if (detail === 0) return e(0.35, CAP, TOP, CREAM, { bottom: true, top: true, topSlot: 'copper', topColor: ROOF });
  e(0, CAP, CORNICE, CREAM, { bottom: true });
  if (detail > 1) e(0.1, FRIEZE - 0.03, FRIEZE + 0.1, RELIEF, { bottom: true, top: true });
  e(0.55, CORNICE + 0.08, detail > 1 ? TOP - 0.18 : TOP, RELIEF, { bottom: true, top: true });
  if (detail > 1) e(0.72, TOP - 0.2, TOP, RELIEF, { bottom: true, top: true });
}
/** A pediment on a front: field, raking cornice and the roof behind it back to d = -back. */
function pediment(out, F, half, rise, back, detail) {
  const y = TOP,
    d = 0.6;
  tri(out, 'stone', F.P(-half + 0.6, y - 0.02, 0.05), F.P(half - 0.6, y - 0.02, 0.05), F.P(0, y + rise - 0.35, 0.05), CREAM2);
  for (const s of [-1, 1]) {
    const A = [s * half, y],
      B = [0, y + rise],
      t = 0.5;
    const P = ([u, v], dy, dd) => F.P(u, v + dy, dd);
    const turn = (m) => (s < 0 ? m : [m[1], m[0], m[3], m[2]]);
    // Raking cornice: face, underside, then the metal roof over it.
    quad4(out, 'stone', ...turn([P(A, 0, d), P(B, -t, d), P(B, 0, d), P(A, 0.06, d)]), RELIEF);
    if (detail > 0) quad4(out, 'stone', ...turn([P(A, 0, 0), P(B, -t, 0), P(B, -t, d), P(A, 0, d)]), CREAM2);
    quad4(out, 'copper', ...turn([P(A, 0.06, d), P(B, 0, d), P(B, 0, -back), P(A, 0.06, -back)]), ROOF);
    if (detail === 3) {
      const n = Math.round((back + d) / 0.9);
      for (const i of range(n)) {
        const k = d - 0.3 - i * 0.9;
        const w = 0.05;
        quad4(out, 'copper', ...turn([P(A, 0.14, k), P(B, 0.08, k), P(B, 0.08, k - w), P(A, 0.14, k - w)]), PATINA);
        quad4(out, 'copper', ...turn([P(A, 0.02, k), P(B, -0.04, k), P(B, 0.08, k), P(A, 0.14, k)]), PATINA);
      }
    }
  }
}

/** The deep block in the middle, its porticoes front and back. */
function centre(out, detail) {
  for (const s of [1, -1]) {
    const F = side(s, 10.8),
      G = side(s, 13.4);
    // Wall behind the columns: three doors, windows over and beside them.
    pierced(out, F, -8.6, detail < 2 ? 8.6 : -6.3, PL, CAP, detail < 2 ? [-7.1, -3.54, 0, 3.54, 7.1] : [-7.1], 1.6, [LOW, HIGH], detail);
    if (detail > 1) {
      pierced(out, F, 6.3, 8.6, PL, CAP, [7.1], 1.6, [LOW, HIGH], detail);
      pierced(out, F, -6.3, 6.3, PL, CAP, [-3.54, 0, 3.54], 1.85, [[PL, 5.5], [8.4, 10.8]], detail, { depth: 0.5 });
      for (const u of [-3.54, 0, 3.54]) {
        quad4(out, 'trim', F.P(u - 0.92, PL, -0.42), F.P(u + 0.92, PL, -0.42), F.P(u + 0.92, 5.5, -0.42), F.P(u - 0.92, 5.5, -0.42), DOOR);
        fbox(out, 'stone', F, u - 1.3, u + 1.3, 5.75, 6.25, 0, 0.45, RELIEF, { bottom: true });
        fbox(out, 'stone', F, u - 0.55, u + 0.55, 6.25, 7.45, 0, 0.28, RELIEF);
        if (detail < 3) continue;
        for (const k of [-1, 1]) {
          fbox(out, 'stone', F, u + k * 0.95 - 0.15, u + k * 0.95 + 0.15, 5.2, 5.75, 0, 0.38, CREAM2, { bottom: true });
          fbox(out, 'stone', F, u + k * 1.12 - 0.17, u + k * 1.12 + 0.17, PL, 5.5, 0, 0.12, RELIEF);
        }
        fbox(out, 'stone', F, u - 1.5, u + 1.5, 6.25, 6.4, 0, 0.6, RELIEF, { bottom: true });
        fbox(out, 'trim', F, u - 0.03, u + 0.03, PL, 5.4, -0.42, -0.36, DARK);
        for (const k of [-1, 1]) for (const [a, b] of [[2.4, 3.3], [3.5, 5.2]]) fbox(out, 'trim', F, u + k * 0.45 - 0.3, u + k * 0.45 + 0.3, a, b, -0.42, -0.38, DARK);
        lathe(out, 'trim', [s * u, s * (10.8 + 0.45)], [[6.75, 0, 0], [6.95, 0.14, 0.14], [7.25, 0.12, 0.12], [7.3, 0, 0]], 6, IRON);
      }
    }
    // Ceiling and floor of the porch, and the piers either side.
    quad4(out, 'stone', F.P(-8.6, CAP - 0.02, 5), F.P(8.6, CAP - 0.02, 5), F.P(8.6, CAP - 0.02, 0), F.P(-8.6, CAP - 0.02, 0), CREAM2);
    for (const k of [-1, 1]) {
      const [a, b] = k < 0 ? [-11.4, -8.6] : [8.6, 11.4];
      quad4(out, 'stone', G.P(a, PL, 0), G.P(b, PL, 0), G.P(b, CAP, 0), G.P(a, CAP, 0), CREAM);
      const i = [G.P(k * 8.6, PL, 0), G.P(k * 8.6, PL, -2.6), G.P(k * 8.6, CAP, -2.6), G.P(k * 8.6, CAP, 0)];
      quad4(out, 'stone', ...(k < 0 ? i : [i[1], i[0], i[3], i[2]]), CREAM2);
      const o = [G.P(k * 11.4, PL, -5.8), G.P(k * 11.4, PL, 0), G.P(k * 11.4, CAP, 0), G.P(k * 11.4, CAP, -5.8)];
      quad4(out, 'stone', ...(k < 0 ? o : [o[1], o[0], o[3], o[2]]), CREAM);
      if (detail === 3)
        for (const j of range(12)) {
          // Courses cut into the ashlar.
          const y = PL + 0.75 * (j + 1);
          fbox(out, 'trim', G, a, b, y - 0.025, y + 0.025, -0.02, 0.012, JOINT);
          const S = k < 0 ? wallFace([-s * 11.4, s * 13.4], [-s * 11.4, s * 8]) : wallFace([s * 11.4, s * 13.4], [s * 11.4, s * 8]);
          quad4(out, 'trim', S.P(0, y - 0.025, 0.012), S.P(S.length, y - 0.025, 0.012), S.P(S.length, y + 0.025, 0.012), S.P(0, y + 0.025, 0.012), JOINT);
        }
    }
    for (const i of range(6)) column(out, s * (-8.84 + i * 3.536), s * 15.1, 0.68, detail);
    // Portico entablature, pediment and roof.
    const E = side(s, 15.75);
    const ringAt = (o) => outwardRing([[-9.4 - o, s * 12], [9.4 + o, s * 12], [9.4 + o, s * (15.75 + o)], [-9.4 - o, s * (15.75 + o)]]);
    entablature(out, ringAt, detail);
    triglyphs(out, E, -9.1, 9.1, 11, 0, detail);
    pediment(out, E, 9.95, 4.15, detail === 0 ? 6 : 10, detail);
    if (detail > 1) relief(out, E, detail);
    triglyphs(out, side(s, 13.5), 10.75, 10.75, 1, 0, detail);
    triglyphs(out, side(s, 13.5), -10.75, -10.75, 1, 0, detail);
    if (detail > 0) stairs(out, s, detail);
    else quad4(out, 'plinth', side(s, 16.5).P(-9, PL, 0), side(s, 21).P(-10, 0, 0), side(s, 21).P(10, 0, 0), side(s, 16.5).P(9, PL, 0), STEP);
  }
}
/** The arms and leaves in the pediment. */
function relief(out, F, detail) {
  const y = TOP + 0.35;
  const shield = [[-0.55, 0.9], [-0.35, 0.35], [0, 0.2], [0.35, 0.35], [0.55, 0.9], [0.55, 2.1], [-0.55, 2.1]];
  const plate = (pts, d, color) => {
    fan(out, 'stone', pts.map(([u, v]) => F.P(u, y + v, d)), color);
    for (let i = 0; i < pts.length; i++) {
      const [a, b] = [pts[i], pts[(i + 1) % pts.length]];
      quad4(out, 'stone', F.P(a[0], y + a[1], 0.05), F.P(b[0], y + b[1], 0.05), F.P(b[0], y + b[1], d), F.P(a[0], y + a[1], d), color);
    }
  };
  plate(shield.map(([u, v]) => [u * 1.6, (v - 1.15) * 1.25 + 1.2]), 0.22, CREAM2);
  plate(shield, 0.36, RELIEF);
  const n = detail === 3 ? 6 : 5;
  // Foliage: knobs that thin out towards the corners.
  const rows = detail === 3 ? 13 : 6;
  for (const s of [-1, 1])
    for (const i of range(rows)) {
      const t = (i + 0.6) / rows,
        u = 1.25 + t * 5.2,
        room = (1 - u / 9.3) * 3.6 - 0.35;
      for (const j of range(detail === 3 ? 3 : 1)) {
        const v = 0.2 + room * (detail === 3 ? [0.18, 0.5, 0.8][j] : 0.4),
          r = 0.2 + 0.14 * (((i * 5 + j * 3) % 4) / 3),
          c = [s * (u + ((i + j) % 2) * 0.12), y + v];
        const ring = (q) => range(n).map((k) => [c[0] + q * r * Math.cos((k / n) * Math.PI * 2 + i), c[1] + q * r * 0.85 * Math.sin((k / n) * Math.PI * 2 + i)]);
        const [low, top] = [ring(1), ring(0.55)],
          tone = (i + j) % 2 ? RELIEF : CREAM;
        for (const k of range(n)) quad4(out, 'stone', F.P(...low[k], 0.06), F.P(...low[(k + 1) % n], 0.06), F.P(...top[(k + 1) % n], 0.28), F.P(...top[k], 0.28), tone);
        fan(out, 'stone', top.map((q) => F.P(...q, 0.28)), tone);
      }
    }
}
function stairs(out, s, detail) {
  const n = pick(detail, 1, 4, 6, 12),
    [z0, z1] = [16.4, 21.2];
  for (const i of range(n)) {
    const y = PL - (PL * i) / n,
      w = 8.7 + (1.6 * (i + 1)) / n,
      z = z0 + ((z1 - z0) * (i + 1)) / n;
    const [a, b] = [Math.min(s * 14, s * z), Math.max(s * 14, s * z)];
    abox(out, 'plinth', [-w, i === n - 1 ? -0.6 : y - PL / n, a], [w, i ? y : y - 0.001, b], STEP, { bottom: false });
  }
  if (detail < 2) return;
  for (const k of [-1, 1]) {
    // Lamp standards on their pedestals.
    const x = k * 5.3,
      z = s * 19.5;
    abox(out, 'plinth', [x - 0.6, 0, z - 0.6], [x + 0.6, 1.05, z + 0.6], GREY, { bottom: false });
    lathe(out, 'trim', [x, z], [[1.05, 0.42, 0.42], [1.35, 0.2, 0.2], [2.9, 0.12, 0.12], [3.05, 0.3, 0.3]], 6, IRON);
    abox(out, 'trim', [x - 0.55, 2.98, z - 0.06], [x + 0.55, 3.08, z + 0.06], IRON);
    abox(out, 'trim', [x - 0.06, 2.98, z - 0.55], [x + 0.06, 3.08, z + 0.55], IRON);
    const m = detail === 3 ? 8 : 5;
    for (const [a, b] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) lathe(out, 'trim', [x + a, z + b], [[3.08, 0, 0], [3.16, 0.15, 0.15], [3.3, 0.2, 0.2], [3.44, 0.15, 0.15], [3.52, 0, 0]], m, GLOBE);
  }
}

/** Wings and pavilions, four times over. */
function wings(out, detail) {
  for (const sx of [1, -1])
    for (const sz of [1, -1]) {
      const m = sx * sz > 0;
      const face = (a, b) => {
        const [p, q] = [[a[0] * sx, a[1] * sz], [b[0] * sx, b[1] * sz]];
        return m ? wallFace(p, q) : wallFace(q, p);
      };
      const W = face([11.4, 7.6], [31.7, 7.6]),
        us = range(6).map((i) => (m ? 2.15 + 3.3 * i : W.length - 2.15 - 3.3 * i)).sort((a, b) => a - b);
      pierced(out, W, 0, W.length, PL, CAP, us, 1.6, [LOW, HIGH], detail);
      if (detail === 3) for (const u of us) fbox(out, 'stone', W, u - 0.75, u + 0.75, 6.95, 7.75, 0, 0.06, RELIEF);
      if (detail > 0) for (const i of range(7)) column(out, sx * (11.9 + 3.3 * i), sz * 7.8, 0.6, detail);
      triglyphs(out, face([11.5, 8.1], [31.6, 8.1]), 1.2, 18.9, 12, 0, detail);
      // The pavilion: a porch of two columns between piers.
      const R = face([31.7, 9.1], [44.4, 9.1]);
      pierced(out, R, 0, R.length, PL, CAP, [3.1, 6.35, 9.6], 1.6, [LOW, HIGH], detail);
      const I = face([31.7, 7.6], [31.7, 9.1]),
        O = face([44.4, 9.1], [44.4, 5.9]),
        N = face([44.4, 5.9], [45.3, 5.9]);
      for (const S of [I, O, N]) quad4(out, 'stone', S.P(0, PL, 0), S.P(S.length, PL, 0), S.P(S.length, CAP, 0), S.P(0, CAP, 0), CREAM);
      for (const [a, b] of [[32.4, 33.7], [42.2, 43.5]]) abox(out, 'stone', [Math.min(sx * a, sx * b), PL, Math.min(sz * 9, sz * 10.8)], [Math.max(sx * a, sx * b), CAP, Math.max(sz * 9, sz * 10.8)], CREAM, { bottom: false });
      if (detail > 0) for (const x of [36.3, 39.6]) column(out, sx * x, sz * 10.2, 0.6, detail);
      const G = face([32.3, 10.9], [43.6, 10.9]);
      triglyphs(out, G, 0.35, G.length - 0.35, 7, 0, detail);
      const C = { P: (u, y, d) => G.P(u + G.length / 2, y, d) };
      pediment(out, C, 6.25, 2.55, 2.4, detail);
      if (detail > 1) {
        const n = detail === 3 ? 14 : 8;
        const ring = (r, k) => [r * 0.8 * Math.cos((k / n) * Math.PI * 2), TOP + 1.05 + r * Math.sin((k / n) * Math.PI * 2)];
        fan(out, 'glass', range(n).map((k) => C.P(...ring(0.42, k), 0.1)), GLASS);
        for (const k of range(n)) quad4(out, 'stone', C.P(...ring(0.42, k), 0.2), C.P(...ring(0.72, k), 0.2), C.P(...ring(0.72, k + 1), 0.2), C.P(...ring(0.42, k + 1), 0.2), RELIEF);
      }
    }
  for (const sx of [1, -1]) {
    // The end wall, its engaged columns, and the pavilion's attic and skylight.
    const E = sx > 0 ? wallFace([45.3, 5.9], [45.3, -5.9]) : wallFace([-45.3, -5.9], [-45.3, 5.9]);
    pierced(out, E, 0, E.length, PL, CAP, [2.6, 5.9, 9.2], 1.6, [LOW, HIGH], detail);
    if (detail > 0) for (const z of [-1.65, 1.65, 4.95, -4.95]) column(out, sx * 45.35, z, 0.55, detail);
    triglyphs(out, sx > 0 ? wallFace([45.3, 5.9], [45.3, -5.9]) : wallFace([-45.3, -5.9], [-45.3, 5.9]), 0.4, 11.4, 7, 0, detail);
    const cx = sx * 38.05;
    abox(out, 'stone', [cx - 6.4, TOP - 0.1, -8.9], [cx + 6.4, 17, 8.9], CREAM, { bottom: false });
    if (detail > 0) {
      abox(out, 'stone', [cx - 6.6, 16.95, -9.1], [cx + 6.6, 17.3, 9.1], RELIEF);
      const [a, b] = sx > 0 ? [44, 45.2] : [-45.2, -44];
      abox(out, 'stone', [a, TOP - 0.05, -5.8], [b, 15.4, 5.8], CREAM, { bottom: false });
    }
    skylight(out, cx, detail);
    if (detail === 3)
      for (const s of [1, -1]) {
        const F = facade([cx, s * 8.9], [s, 0]);
        for (const [u0, u1] of [[-5.9, -4.3], [-3.9, 3.9], [4.3, 5.9]]) panel(out, F, u0, u1, 14.8, 16.6);
      }
    // The wing's metal roof.
    const [x0, x1] = sx > 0 ? [11.3, 31.8] : [-31.8, -11.3];
    const ridge = 16.6;
    for (const s of [1, -1]) {
      const P = (x, t) => [x, TOP - 0.05 + (ridge - TOP + 0.05) * t, s * 8.45 * (1 - t)];
      const [a, b] = s > 0 ? [x0, x1] : [x1, x0];
      quad4(out, 'copper', P(a, 0), P(b, 0), P(b, 1), P(a, 1), ROOF);
      if (detail === 3)
        for (const i of range(34)) {
          const x = x0 + ((x1 - x0) * (i + 0.5)) / 34;
          const up = (p, d) => [p[0] + d, p[1] + 0.09, p[2]];
          const [l, r] = s > 0 ? [x - 0.04, x + 0.04] : [x + 0.04, x - 0.04];
          quad4(out, 'copper', up(P(l, 0), 0), up(P(r, 0), 0), up(P(r, 1), 0), up(P(l, 1), 0), PATINA);
          quad4(out, 'copper', P(l, 0), up(P(l, 0), 0), up(P(l, 1), 0), P(l, 1), PATINA2);
          quad4(out, 'copper', up(P(r, 0), 0), P(r, 0), P(r, 1), up(P(r, 1), 0), PATINA2);
        }
    }
  }
}
/** A sunk panel on an attic wall. */
function panel(out, F, u0, u1, y0, y1) {
  const t = 0.12,
    d = 0.07;
  fbox(out, 'stone', F, u0, u1, y0, y0 + t, 0, d, RELIEF, { bottom: true });
  fbox(out, 'stone', F, u0, u1, y1 - t, y1, 0, d, RELIEF, { bottom: true });
  fbox(out, 'stone', F, u0, u0 + t, y0 + t, y1 - t, 0, d, RELIEF);
  fbox(out, 'stone', F, u1 - t, u1, y0 + t, y1 - t, 0, d, RELIEF);
}
/** The stepped glass roof of a pavilion: five tiers and a hipped lantern. */
function skylight(out, cx, detail) {
  const [hx, hz, y] = [5.7, 8.1, 17.05];
  if (detail === 0) {
    const r = [[cx - hx, hz], [cx + hx, hz], [cx + hx, -hz], [cx - hx, -hz]],
      top = [[cx, 3.5], [cx, -3.5]];
    const at = (p, h) => [p[0], h, p[1]];
    quad4(out, 'copper', at(r[1], y), at(r[2], y), at(top[1], 20.4), at(top[0], 20.4), PATINA);
    quad4(out, 'copper', at(r[3], y), at(r[0], y), at(top[0], 20.4), at(top[1], 20.4), PATINA);
    tri(out, 'copper', at(r[0], y), at(r[1], y), at(top[0], 20.4), PATINA);
    tri(out, 'copper', at(r[2], y), at(r[3], y), at(top[1], 20.4), PATINA);
    return;
  }
  const n = 5,
    inset = 0.95,
    rise = 0.3,
    slope = 0.26;
  for (const k of range(n)) {
    // Each tier: a dark louvred riser, then a gently sloping band of glass.
    const [a, b, a2, b2] = [hx - inset * k, hz - inset * k, hx - inset * (k + 1), hz - inset * (k + 1)];
    const y0 = y + k * (rise + slope),
      y1 = y0 + rise,
      y2 = y1 + slope;
    const ring = (p, q, v) => [[cx - p, v, q], [cx + p, v, q], [cx + p, v, -q], [cx - p, v, -q]];
    const [r0, r1, r2] = [ring(a, b, y0), ring(a, b, y1), ring(a2 - 0.02, b2 - 0.02, y2)];
    for (const i of range(4)) {
      const j = (i + 1) % 4;
      quad4(out, 'copper', r0[i], r0[j], r1[j], r1[i], DARK);
      quad4(out, 'copper', r1[i], r1[j], r2[j], r2[i], PATINA);
      if (detail < 3) continue;
      const L = Math.hypot(r1[j][0] - r1[i][0], r1[j][2] - r1[i][2]),
        m = Math.max(1, Math.round(L / 0.95));
      for (const g of range(m)) {
        const mix = (p, q, t) => p.map((v, c) => v + (q[c] - v) * t);
        const Q = (t, v) => {
          const w = mix(mix(r1[i], r1[j], t), mix(r2[i], r2[j], t), v);
          return [w[0], w[1] + 0.05, w[2]];
        };
        const [t0, t1] = [(g + 0.1) / m, (g + 0.9) / m];
        quad4(out, 'glass', Q(t0, 0.14), Q(t1, 0.14), Q(t1, 0.88), Q(t0, 0.88), PANE);
      }
    }
  }
  // The lantern on top.
  const [a, b, v, h] = [hx - inset * n, hz - inset * n, y + n * (rise + slope), 0.85];
  const c = [[cx - a, v, b], [cx + a, v, b], [cx + a, v, -b], [cx - a, v, -b]],
    t = [[cx, v + h, b - a], [cx, v + h, a - b]];
  tri(out, 'copper', c[0], c[1], t[0], RIB);
  quad4(out, 'copper', c[1], c[2], t[1], t[0], RIB);
  tri(out, 'copper', c[2], c[3], t[1], RIB);
  quad4(out, 'copper', c[3], c[0], t[0], t[1], RIB);
}

/** Attic, tower and dome over the middle. */
function crown(out, detail) {
  const zc = -1.85;
  // Attic walls and the glazed roof they hide.
  abox(out, 'stone', [-11.4, TOP - 0.1, -13.3], [11.4, detail === 0 ? 17.6 : 16.4, 13.3], CREAM, { bottom: false });
  if (detail > 0) {
    abox(out, 'copper', [-10.4, 16.4, -12.4], [10.4, 16.75, 12.4], PATINA2, { bottom: false });
    for (const s of [1, -1]) {
      abox(out, 'stone', [-11.4, 16.35, s > 0 ? 12.3 : -13.3], [11.4, 17.6, s > 0 ? 13.3 : -12.3], CREAM, { bottom: false });
      abox(out, 'stone', [s > 0 ? 10.4 : -11.4, 16.35, -12.4], [s > 0 ? 11.4 : -10.4, 17.35, 12.4], CREAM, { bottom: false });
      for (const k of [1, -1]) {
        const [x0, x1] = k > 0 ? [6.1, 10.65] : [-10.65, -6.1];
        const [z0, z1] = s > 0 ? [9.4, 13.42] : [-13.42, -9.4];
        abox(out, 'stone', [x0, 14.4, z0], [x1, 18.05, z1], CREAM, { bottom: false });
        abox(out, 'stone', [x0 - 0.15, 18, z0 - 0.15], [x1 + 0.15, 18.4, z1 + 0.15], RELIEF);
        if (detail === 3) {
          const F = facade([0, s * 13.42], [s, 0]),
            [u0, u1] = k * s > 0 ? [6.1, 10.65] : [-10.65, -6.1];
          panel(out, F, u0 + 0.75, u1 - 0.75, 15.6, 17.5);
          for (const u of [u0 + 0.4, u1 - 0.4]) {
            // A bundle of rods either side of the panel.
            const p = F.P(u, 0, 0.05);
            lathe(out, 'stone', [p[0], p[2]], [[15.3, 0.26, 0.26], [15.45, 0.32, 0.32], [15.6, 0.26, 0.26], [17.4, 0.26, 0.26], [17.55, 0.34, 0.34], [17.75, 0.3, 0.3]], 8, RELIEF);
          }
        }
      }
    }
    if (detail === 3) {
      for (const i of range(12)) for (const k of [1, -1]) abox(out, 'copper', [k > 0 ? 8 : -10.3, 16.7, -12 + i * 2.1], [k > 0 ? 10.3 : -8, 16.84, -11.9 + i * 2.1], RIB, { bottom: false });
    }
  }
  // The square tower, its corners cut back.
  const T = (o) => outwardRing([[6.5, 7.65], [6.5, 6.5], [7.75, 6.5], [7.75, -6.5], [6.5, -6.5], [6.5, -7.65], [-6.5, -7.65], [-6.5, -6.5], [-7.75, -6.5], [-7.75, 6.5], [-6.5, 6.5], [-6.5, 7.65]].map(([x, z]) => [x + Math.sign(x) * o, zc + z + Math.sign(z) * o]));
  if (detail === 0) extrude(out, 'stone', [[-7.6, zc + 7.5], [7.6, zc + 7.5], [7.6, zc - 7.5], [-7.6, zc - 7.5]], 14, 21.6, CREAM, { topSlot: 'copper', topColor: PATINA });
  else {
    extrude(out, 'stone', T(0), 14, 20.5, CREAM, { top: false });
    extrude(out, 'stone', T(0.4), 20.45, 20.95, RELIEF, { bottom: true });
    extrude(out, 'stone', T(0.05), 20.9, 21.6, CREAM, { topSlot: 'copper', topColor: PATINA2 });
    if (detail > 1) extrude(out, 'stone', T(0.12), 17.6, 17.85, RELIEF, { bottom: true });
    const faces = [facade([0, zc + 7.65], [1, 0]), facade([0, zc - 7.65], [-1, 0]), facade([7.75, zc], [0, -1]), facade([-7.75, zc], [0, 1])];
    for (const F of faces)
      for (const u of [-3.7, 0, 3.7]) {
        if (detail < 3) quad4(out, 'glass', F.P(u - 0.55, 18.3, 0.14), F.P(u + 0.55, 18.3, 0.14), F.P(u + 0.55, 19.5, 0.14), F.P(u - 0.55, 19.5, 0.14), GLASS);
        else {
          quad4(out, 'glass', F.P(u - 0.55, 18.3, 0.05), F.P(u + 0.55, 18.3, 0.05), F.P(u + 0.55, 19.5, 0.05), F.P(u - 0.55, 19.5, 0.05), GLASS);
          fbox(out, 'stone', F, u - 0.75, u - 0.55, 18.1, 19.7, 0, 0.18, RELIEF);
          fbox(out, 'stone', F, u + 0.55, u + 0.75, 18.1, 19.7, 0, 0.18, RELIEF);
          fbox(out, 'stone', F, u - 0.55, u + 0.55, 19.5, 19.7, 0, 0.18, RELIEF, { bottom: true });
          fbox(out, 'stone', F, u - 0.55, u + 0.55, 18.1, 18.3, 0, 0.18, RELIEF, { bottom: true });
          fbox(out, 'trim', F, u - 0.05, u + 0.05, 18.3, 19.5, 0, 0.1, FRAME);
        }
      }
  }
  // The skirt of the dome, its dark drum with eight blocks between sunk panels, the dome and its crown.
  const c = [0, zc],
    n = pick(detail, 10, 16, 24, 48);
  if (detail > 0)
    for (const [a, b] of [[[1, 1], [-1, 1]], [[1, -1], [1, 1]], [[-1, -1], [1, -1]], [[-1, 1], [-1, -1]]]) {
      const P = ([p, q], r, y) => [p * r, y, zc + q * r];
      quad4(out, 'copper', P(b, 7, 21.6), P(a, 7, 21.6), P(a, 4.5, 23.1), P(b, 4.5, 23.1), PATINA);
    }
  const dome = (y0, r0, b, r1, m) => range(m + 1).map((i) => {
    const t = (Math.acos(r1 / r0) * i) / m;
    return [y0 + b * Math.sin(t), r0 * Math.cos(t), r0 * Math.cos(t)];
  });
  const shell = dome(25.4, 5.65, 4.5, 2.5, pick(detail, 3, 4, 6, 9));
  if (detail === 0) {
    lathe(out, 'copper', c, [[21.6, 6.3, 6.3], [25.4, 6.2, 6.2]], n, DRUM, { capTop: false });
    lathe(out, 'copper', c, [[25.4, 6.2, 6.2], ...shell.slice(1), [30.1, 1.7, 1.7]], n, PATINA);
  } else {
    lathe(out, 'copper', c, [[22, 6.3, 6.3], [23.7, 6.3, 6.3], [23.95, 6.15, 6.15], [24.05, 5.8, 5.8]], n, DRUM, { capTop: false });
    lathe(out, 'copper', c, [[24.05, 5.8, 5.8], [25.1, 5.8, 5.8]], n, RECESS, { capTop: false });
    lathe(out, 'copper', c, [[25.1, 5.8, 5.8], [25.1, 6.2, 6.2], [25.42, 6.2, 6.2], [25.5, 5.7, 5.7]], n, DRUM, { capTop: false });
    lathe(out, 'copper', c, [[25.5, 5.7, 5.7], ...shell.slice(1)], n, PATINA, { capTop: false });
    lathe(out, 'copper', c, [[29.4, 2.4, 2.4], [29.42, 2.85, 2.85], [29.62, 2.85, 2.85], [29.62, 1.85, 1.85], [30.05, 1.8, 1.8], [30.25, 1.1, 1.1], [30.3, 0, 0]], detail === 3 ? 24 : 12, RIB);
    if (detail > 1) {
      lathe(out, 'trim', c, [[30.25, 0.07, 0.07], [33.2, 0.04, 0.04]], 4, IRON);
      for (const i of range(8)) {
        // The blocks: one in the middle of each side of the tower and one at each corner.
        const a = (i / 8) * Math.PI * 2,
          [x, z] = [Math.cos(a), Math.sin(a)];
        const w = 0.7;
        const P = (r, k, y) => [x * r - z * k, y, zc + z * r + x * k];
        const [R, y0, y1] = [6.45, 23.8, 25.5];
        quad4(out, 'copper', P(R, w, y0), P(R, -w, y0), P(R, -w, y1), P(R, w, y1), DRUM);
        quad4(out, 'copper', P(5.7, w, y0), P(R, w, y0), P(R, w, y1), P(5.7, w, y1), DRUM);
        quad4(out, 'copper', P(R, -w, y0), P(5.7, -w, y0), P(5.7, -w, y1), P(R, -w, y1), DRUM);
        quad4(out, 'copper', P(R, w, y1), P(R, -w, y1), P(5.6, -w, y1), P(5.6, w, y1), PATINA2);
        quad4(out, 'copper', P(R, -w, y0), P(R, w, y0), P(6.1, w, y0), P(6.1, -w, y0), DRUM);
        if (detail === 3) {
          const q = (k0, k1, v0, v1) => quad4(out, 'copper', P(R + 0.03, k1, v0), P(R + 0.03, k0, v0), P(R + 0.03, k0, v1), P(R + 0.03, k1, v1), RECESS);
          q(-0.45, 0.45, 24.05, 25.2);
        }
      }
    }
    if (detail === 3) {
      // Ribs up the dome and the hoops between them.
      const g = dome(25.4, 5.65, 4.5, 2.5, 9);
      for (const i of range(24)) {
        const a = (i / 24) * Math.PI * 2;
        const P = (r, k, y, up) => [Math.cos(a) * (r + up) - Math.sin(a) * k, y + up * 0.5, zc + Math.sin(a) * (r + up) + Math.cos(a) * k];
        for (const j of range(9)) {
          const [[y0, r0], [y1, r1]] = [g[j], g[j + 1]],
            w = 0.085;
          quad4(out, 'copper', P(r0, w, y0, 0.12), P(r0, -w, y0, 0.12), P(r1, -w, y1, 0.12), P(r1, w, y1, 0.12), RIB);
          quad4(out, 'copper', P(r0, w, y0, 0), P(r0, w, y0, 0.12), P(r1, w, y1, 0.12), P(r1, w, y1, 0), RIB);
          quad4(out, 'copper', P(r0, -w, y0, 0.12), P(r0, -w, y0, 0), P(r1, -w, y1, 0), P(r1, -w, y1, 0.12), RIB);
        }
      }
      for (const j of range(8)) {
        const [y0, r0] = g[j + 1];
        lathe(out, 'copper', c, [[y0 - 0.06, r0 + 0.1, r0 + 0.1], [y0 + 0.08, r0 + 0.02, r0 + 0.02]], n, RIB, { capTop: false });
      }
    }
  }
}

/** The glass lift beside the portico. */
function lift(out, detail) {
  const [x0, x1, z0, z1, h] = [-18.5, -11.6, 8.4, 12.1, 7];
  abox(out, 'glass', [x0, -1, z0], [x1, h, z1], BOX, { bottom: false });
  if (detail < 2) return;
  const F = facade([x0, z1], [1, 0]),
    G = wallFace([x0, z0], [x0, z1]);
  for (const [S, L, m] of [[F, 6.9, 4], [G, 3.7, 2]]) {
    for (const i of range(m + 1)) {
      const u = 0.08 + ((L - 0.16) * i) / m;
      fbox(out, 'trim', S, u - 0.08, u + 0.08, 0, h, 0, 0.12, STEEL);
    }
    for (const y of [0.4, 3.5, h - 0.2]) fbox(out, 'trim', S, 0, L, y, y + 0.2, 0, 0.1, STEEL, { bottom: true });
  }
}

function build(out, detail) {
  // Plinth, a dark stone foot round the whole plan and under the porticoes.
  const ring = (o) => mirror(grow(BODY, o));
  extrude(out, 'plinth', ring(0.25), -1.5, PL, GREY, { topColor: STEP });
  for (const s of [1, -1]) abox(out, 'plinth', [-10, -1.5, s > 0 ? 13 : -16.4], [10, PL, s > 0 ? 16.4 : -13], GREY, { bottom: false });
  if (detail > 1) extrude(out, 'plinth', ring(0.4), PL - 0.3, PL, STEP, { bottom: true, topColor: STEP });
  centre(out, detail);
  wings(out, detail);
  entablature(out, ring, detail);
  crown(out, detail);
  lift(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['plinth', 'stone', 'copper', 'glass', 'trim'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
