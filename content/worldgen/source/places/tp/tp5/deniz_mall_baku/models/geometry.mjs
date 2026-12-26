import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.85 },
  shell: { slot: 'roof', graph: 'metal_painted', roughness: 0.55 },
  bud: { slot: 'wall', graph: 'plaster_tadelakt', roughness: 0.7 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark banded glazing',
    roughness: 0.28,
    metallic: 0.1,
  },
};
const WHITE = rgb('efede7'),
  SOFFIT = rgb('9d9d9a'),
  LIP = rgb('d8d6d0'),
  PIER = rgb('dcdad3'),
  RECESS = rgb('3d3f42'),
  CHARCOAL = [rgb('55575c'), rgb('5e6065'), rgb('4c4e53')],
  DECK = rgb('6b6d71'),
  RED = [rgb('a25f49'), rgb('96543f'), rgb('ab6850')],
  RED_LINE = rgb('6f3c2e'),
  DARK_GLASS = [rgb('39474a'), rgb('42514f'), rgb('323f44')],
  BAND = rgb('8f9b98'),
  BLUE_GLASS = [rgb('7f9db0'), rgb('8eabbb'), rgb('6f8fa4')],
  FRAME = rgb('c9ced0');

const FOOT = -5,
  DECK_Y = 13.2,
  STEP = Math.PI / 4,
  HALF = Math.PI / 8;
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (table) => (v) => {
  if (v <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++)
    if (v <= table[i][0])
      return lerp(
        table[i - 1][1],
        table[i][1],
        (v - table[i - 1][0]) / (table[i][0] - table[i - 1][0]),
      );
  return table[table.length - 1][1];
};
/** Heights read from the fitted photographs, by distance from the tower axis. */
const ridge = pick([
  [14, 35],
  [22, 36.4],
  [30, 38.4],
  [38, 40.6],
  [45, 42.2],
  [52, 43.3],
  [60, 43.9],
  [68, 43.9],
  [74, 43.2],
  [79, 42.2],
  [83, 41],
  [85.6, 40],
  [87.4, 39.2],
]);
const valley = pick([
  [14, 34.6],
  [20, 34.3],
  [30, 33.1],
  [40, 31.5],
  [50, 29.6],
  [58, 27.7],
  [63.2, 26.4],
]);
/** Rim of a petal from the valley point to the corner of its blunt tip, by distance along the axis. */
const VALLEY_D = 63.2 * Math.cos(HALF),
  VALLEY_W = 63.2 * Math.sin(HALF),
  TIP_D = 85.6,
  TIP_W = 5.6;
const rim = pick([
  [VALLEY_D, 26.4],
  [61.1, 28.7],
  [63.9, 30.6],
  [66.6, 32.5],
  [69.3, 34.2],
  [72, 35.6],
  [74.8, 36.8],
  [77.5, 37.7],
  [80.2, 38.3],
  [83, 38.7],
  [TIP_D, 38.9],
]);
const halfWidth = (d) =>
  d <= VALLEY_D
    ? d * Math.tan(HALF)
    : d <= TIP_D
      ? lerp(VALLEY_W, TIP_W, (d - VALLEY_D) / (TIP_D - VALLEY_D))
      : lerp(TIP_W, 3, (d - TIP_D) / 1.8);
const edgeY = (d) => (d <= VALLEY_D ? valley(d / Math.cos(HALF)) : rim(d));
/** Height of a petal at distance d along its axis and v = -1..1 across it. */
const petalY = (d, v) => {
  const low = edgeY(d);
  return low + (ridge(d) - low) * (1 - Math.abs(v) ** 2.1);
};
const THICK = 0.9;
/** Rows and columns of a petal at each level; the far level draws the blunt tip as one taper. */
const ACROSS = [4, 6, 10, 16];
const ROWS = [
  [14, VALLEY_D, 72, TIP_D + 1.8],
  ...[
    [4, 5, [TIP_D + 1.8]],
    [7, 8, [TIP_D + 1, TIP_D + 1.8]],
    [10, 12, [TIP_D + 1, TIP_D + 1.8]],
  ].map(([n1, n2, tip]) => [
    ...Array.from({ length: n1 }, (_, i) => lerp(14, VALLEY_D, i / n1)),
    ...Array.from({ length: n2 + 1 }, (_, i) => lerp(VALLEY_D, TIP_D, i / n2)),
    ...tip,
  ]),
];
const columns = (level) =>
  Array.from({ length: ACROSS[level] + 1 }, (_, j) => -1 + (2 * j) / ACROSS[level]);
/** Height of the shell as drawn at a level, flat facets and all, so that walls end inside its thickness. */
function roofY(level, x, z) {
  const f = frame(Math.round(Math.atan2(x, z) / STEP) * STEP),
    d = x * f.out[0] + z * f.out[2],
    w = (x * f.side[0] + z * f.side[2]) * 0.99999;
  const ds = ROWS[level],
    vs = columns(level);
  const i = Math.max(0, Math.min(ds.length - 2, ds.findIndex((v) => v > d) - 1)),
    t = (d - ds[i]) / (ds[i + 1] - ds[i]),
    h0 = halfWidth(ds[i]),
    h1 = halfWidth(ds[i + 1]);
  const v = Math.max(-1, Math.min(0.99999, w / lerp(h0, h1, t))),
    j = Math.floor(((v + 1) / 2) * ACROSS[level]),
    s = ((v + 1) / 2) * ACROSS[level] - j;
  const q = (a, b) => petalY(ds[i + a], vs[j + b]);
  // the diagonal runs from the inner left to the outer right corner of a cell
  const share = (s * lerp(h0, h1, t)) / lerp(h0, h1, t);
  return share <= t
    ? q(0, 0) + (q(1, 0) - q(0, 0)) * (t - share) + (q(1, 1) - q(0, 0)) * share
    : q(0, 0) + (q(0, 1) - q(0, 0)) * (share - t) + (q(1, 1) - q(0, 0)) * t;
}

const UV = [
  [0, 0],
  [1, 0],
  [0, 1],
];
function tri(out, slot, p, color, want) {
  let n = normalFor(...p);
  if (!n.every(Number.isFinite)) return;
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) {
    p = [p[0], p[2], p[1]];
    n = n.map((v) => -v);
  }
  out.addTriangle(slot, 'palette:#ffffff', p, n, UV, color);
}
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-3;
function face(out, slot, a, b, c, d, color, want) {
  if (!same(a, b) && !same(b, c)) tri(out, slot, [a, b, c], color, want);
  if (!same(c, d) && !same(d, a)) tri(out, slot, [a, c, d], color, want);
}
/** Local frame of a direction: d outward, w to the side, y up. */
const frame = (angle) => {
  const s = Math.sin(angle),
    c = Math.cos(angle);
  return {
    at: (d, w, y) => [d * s + w * c, y, d * c - w * s],
    out: [s, 0, c],
    side: [c, 0, -s],
  };
};

function petal(out, k, level) {
  const f = frame(k * STEP),
    across = ACROSS[level],
    ds = ROWS[level],
    from = ds.indexOf(VALLEY_D);
  const p = (d, v, drop = 0) => f.at(d, v * halfWidth(d), petalY(d, v) - drop);
  const vs = columns(level);
  for (let i = 0; i + 1 < ds.length; i++)
    for (let j = 0; j < across; j++)
      face(
        out,
        'shell',
        p(ds[i], vs[j]),
        p(ds[i + 1], vs[j]),
        p(ds[i + 1], vs[j + 1]),
        p(ds[i], vs[j + 1]),
        WHITE,
        [0, 1, 0],
      );
  // the lip around the open part and the soffit behind it
  const end = ds.length - 1,
    drop = (v) => THICK * (Math.abs(v) > 0.99 ? 0.85 : 1);
  for (let i = from; i < end; i++)
    for (const v of [-1, 1])
      face(
        out,
        'trim',
        p(ds[i], v),
        p(ds[i + 1], v),
        p(ds[i + 1], v, drop(v)),
        p(ds[i], v, drop(v)),
        LIP,
        f.side.map((q, a) => q * v + f.out[a] * 0.4),
      );
  for (let j = 0; j < across; j++)
    face(
      out,
      'trim',
      p(ds[end], vs[j]),
      p(ds[end], vs[j + 1]),
      p(ds[end], vs[j + 1], drop(vs[j + 1])),
      p(ds[end], vs[j], drop(vs[j])),
      LIP,
      f.out,
    );
  for (let i = from; i < end; i++)
    for (let j = 0; j < across; j++)
      face(
        out,
        'trim',
        p(ds[i], vs[j], drop(vs[j])),
        p(ds[i + 1], vs[j], drop(vs[j])),
        p(ds[i + 1], vs[j + 1], drop(vs[j + 1])),
        p(ds[i], vs[j + 1], drop(vs[j + 1])),
        SOFFIT,
        [0, -1, 0],
      );
}

/** Point of a rising line where it meets the middle of the shell's thickness. */
function underRoof(level, at) {
  let y = 30;
  for (let i = 0; i < 24; i++) {
    const q = at(y);
    y = (y + roofY(level, q[0], q[2]) - THICK / 2) / 2;
  }
  return y;
}
/** Front plane of the white cladding, and its edge from the deck to the shell. */
const pierR = pick([
  [DECK_Y, 59.4],
  [22.6, 61.5],
  [31.5, 64],
]);
const PIER_TOP = 6.2;
function PIER_EDGE(level, k, s) {
  const f = frame(k * STEP),
    p = (w, y) => f.at(pierR(y), w, y);
  return [
    p(s * 5, DECK_Y),
    p(s * 7.9, 22.6),
    p(
      s * PIER_TOP,
      underRoof(level, (y) => p(s * PIER_TOP, y)),
    ),
  ];
}

const GLASS_W = 18.2;
/** and narrows behind the white cladding. */
const narrow = pick([
  [DECK_Y, 1],
  [22.6, 0.934],
]);
/** The glazing leans outward while it rises. */
const lean = pick([
  [DECK_Y, 57.4],
  [22, 58.7],
  [30, 61.4],
  [38, 63.8],
  [44, 65],
]);
function glazing(out, k, level) {
  const f = frame(k * STEP),
    p = (w, y) => f.at(lean(y), w * narrow(y), y),
    head = (w) => underRoof(level, (y) => p(w, y));
  // the far levels set their columns under the folds of the shell
  const ws =
    level > 1
      ? Array.from({ length: level === 3 ? 11 : 9 }, (_, i) =>
          lerp(-GLASS_W, GLASS_W, i / (level === 3 ? 10 : 8)),
        )
      : level
        ? [-GLASS_W, -15.4, -7.6, 0, 7.6, 15.4, GLASS_W]
        : [-11.4, 0, 11.4];
  const cols = ws.length - 1;
  if (!level)
    // the far level has no blade sides: its glass runs to the edges of the cladding
    for (const s of [-1, 1]) {
      const e = PIER_EDGE(level, k + s * 0.5, -s),
        a = p(s * 11.4, DECK_Y),
        b = p(s * 11.4, head(s * 11.4));
      face(out, 'glass', a, e[0], e[1], b, DARK_GLASS[0], f.out);
      tri(out, 'glass', [b, e[1], e[2]], DARK_GLASS[0], f.out);
    }
  const levels = level > 1 ? [DECK_Y, 22, 30, 38, 44] : [DECK_Y, 44];
  for (let i = 0; i < cols; i++) {
    const a = ws[i],
      b = ws[i + 1],
      ha = head(a),
      hb = head(b);
    for (let j = 0; j + 1 < levels.length; j++) {
      const y0 = levels[j],
        y1 = levels[j + 1];
      if (y0 >= Math.max(ha, hb)) break;
      face(
        out,
        'glass',
        p(a, Math.min(y0, ha)),
        p(b, Math.min(y0, hb)),
        p(b, Math.min(y1, hb)),
        p(a, Math.min(y1, ha)),
        DARK_GLASS[level > 1 ? (i + j * 2 + k) % 3 : 0],
        f.out,
      );
    }
  }
  if (level < 2) return;
  const q = (w, y) => f.at(lean(y) + 0.09, w * narrow(y), y),
    every = level === 3 ? 1.45 : 2.9,
    thick = level === 3 ? 0.13 : 0.2;
  for (let y = DECK_Y + every; y < 42; y += every) {
    let half = GLASS_W;
    while (half > 0.5 && head(half) < y + thick) half -= 0.25;
    if (half < 2) break;
    face(
      out,
      'trim',
      q(-half, y),
      q(half, y),
      q(half, y + thick),
      q(-half, y + thick),
      BAND,
      f.out,
    );
  }
}
/** White cladding below a valley: two blades around a dark notch, a hood and a door niche. */
function pier(out, k, level) {
  const f = frame((k + 0.5) * STEP);
  const r = pierR,
    p = (w, y, d = 0) => f.at(r(y) + d, w, y),
    under = (w) => underRoof(level, (y) => p(w, y));
  const want = f.out;
  for (const s of [-1, 1]) {
    face(out, 'trim', p(0, DECK_Y), p(s * 5, DECK_Y), p(s * 7.9, 22.6), p(0, 18.6), PIER, want);
    face(
      out,
      'trim',
      p(0, 18.6),
      p(s * 7.9, 22.6),
      p(s * PIER_TOP, under(s * PIER_TOP)),
      p(s * 3.1, under(s * 3.1)),
      PIER,
      want,
    );
    tri(out, 'trim', [p(0, 18.6), p(s * 3.1, under(s * 3.1)), p(0, under(0))], RECESS, want);
    if (!level) continue;
    // side of the blade back to the glazing
    const back = (w, y) => f.at(r(y) - 3.2, w, y);
    face(
      out,
      'trim',
      p(s * 5, DECK_Y),
      p(s * 7.9, 22.6),
      back(s * 7.9, 22.6),
      back(s * 5, DECK_Y),
      SOFFIT,
      [f.side[0] * s, 0, f.side[2] * s],
    );
    face(
      out,
      'trim',
      p(s * 7.9, 22.6),
      p(s * PIER_TOP, under(s * PIER_TOP)),
      back(s * PIER_TOP, under(s * PIER_TOP)),
      back(s * 7.9, 22.6),
      SOFFIT,
      [f.side[0] * s, 0.3, f.side[2] * s],
    );
    // above, the cladding narrows more than the glazing: a strip joins the two edges
    const g = frame((k + 0.5 + s * 0.5) * STEP),
      glassEdge = (y) => g.at(lean(y), -s * GLASS_W * narrow(y), y);
    const top = under(s * PIER_TOP),
      high = underRoof(level, glassEdge),
      low = 25.6;
    const edge = (y) => p(s * lerp(7.9, PIER_TOP, (y - 22.6) / (top - 22.6)), y);
    const facing = f.out.map((v, a) => v + f.side[a] * s);
    const n = level > 1 ? 4 : 2;
    for (let i = 0; i < n; i++) {
      const y0 = (end) => lerp(low, end, i / n),
        y1 = (end) => lerp(low, end, (i + 1) / n);
      face(
        out,
        'trim',
        edge(y0(top)),
        glassEdge(y0(high)),
        glassEdge(y1(high)),
        edge(y1(top)),
        SOFFIT,
        facing,
      );
    }
  }
  if (level < 2) return;
  const d = 0.08;
  face(out, 'trim', p(-2.1, 13.3, d), p(2.1, 13.3, d), p(2.1, 16, d), p(-2.1, 16, d), RECESS, want);
  for (const s of [-1, 1])
    face(
      out,
      'trim',
      p(s * 3.1, 13.4, d),
      p(s * 3.8, 13.4, d),
      p(s * 5, 17.2, d),
      p(s * 4.3, 17.2, d),
      RECESS,
      want,
    );
  if (level === 3) {
    face(
      out,
      'trim',
      p(-2.1, 14.4, 0.14),
      p(2.1, 14.4, 0.14),
      p(2.1, 14.75, 0.14),
      p(-2.1, 14.75, 0.14),
      PIER,
      want,
    );
    face(
      out,
      'trim',
      p(-2.7, 16.1, 0.12),
      p(2.7, 16.1, 0.12),
      p(1.6, 18.3, 0.12),
      p(-1.6, 18.3, 0.12),
      LIP,
      want,
    );
  }
}

const SIDE = 70, // distance of the podium sides
  EDGE_W = 47, // half length of a level podium edge
  ARCH_W = 50;
const arch = (w) => 4.6 + 5.9 * (1 - (w / ARCH_W) ** 2);
function podium(out, level) {
  const n = [4, 10, 18, 28][level];
  const top = (w) => {
    const a = Math.abs(w);
    return a <= EDGE_W ? DECK_Y : lerp(DECK_Y, 4.6, (a - EDGE_W) / (62 - EDGE_W));
  };
  for (let k = 0; k < 4; k++) {
    const f = frame(k * 2 * STEP),
      p = (w, y, d = 0) => f.at(SIDE + d, w, y);
    const xs = Array.from({ length: n + 1 }, (_, i) => lerp(-ARCH_W, ARCH_W, i / n));
    for (const v of [-EDGE_W, EDGE_W]) if (!xs.includes(v)) xs.push(v);
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i],
        b = xs[i + 1];
      // dark band over the arch, pale edge, soffit, and the shop glass behind it
      face(
        out,
        'base',
        p(a, arch(a)),
        p(b, arch(b)),
        p(b, top(b)),
        p(a, top(a)),
        CHARCOAL[0],
        f.out,
      );
      if (level > 1)
        face(
          out,
          'trim',
          p(a, arch(a), 0.1),
          p(b, arch(b), 0.1),
          p(b, arch(b) + 0.4, 0.1),
          p(a, arch(a) + 0.4, 0.1),
          LIP,
          f.out,
        );
      face(
        out,
        'base',
        p(a, arch(a)),
        p(b, arch(b)),
        p(b, arch(b), -3),
        p(a, arch(a), -3),
        DECK,
        [0, -1, 0],
      );
      face(
        out,
        'glass',
        p(a, 0, -3),
        p(b, 0, -3),
        p(b, arch(b), -3),
        p(a, arch(a), -3),
        DARK_GLASS[level > 1 ? i % 3 : 0],
        f.out,
      );
      if (level > 1 && i)
        face(
          out,
          'trim',
          p(a - 0.12, 0, -2.9),
          p(a + 0.12, 0, -2.9),
          p(a + 0.12, arch(a), -2.9),
          p(a - 0.12, arch(a), -2.9),
          BAND,
          f.out,
        );
    }
    face(
      out,
      'base',
      p(-ARCH_W, 0),
      p(ARCH_W, 0),
      p(ARCH_W, 0, -3),
      p(-ARCH_W, 0, -3),
      DECK,
      [0, 1, 0],
    );
    face(
      out,
      'base',
      p(-ARCH_W, FOOT),
      p(ARCH_W, FOOT),
      p(ARCH_W, 0),
      p(-ARCH_W, 0),
      CHARCOAL[2],
      f.out,
    );
    for (const s of [-1, 1]) {
      face(
        out,
        'base',
        p(s * ARCH_W, 0),
        p(s * ARCH_W, 0, -3),
        p(s * ARCH_W, 4.6, -3),
        p(s * ARCH_W, 4.6),
        CHARCOAL[2],
        f.side.map((v) => -v * s),
      );
      // the leg that comes down to the corner
      face(
        out,
        'base',
        p(s * ARCH_W, FOOT),
        p(s * 62, FOOT, 2),
        p(s * 62, 4.6, 2),
        p(s * ARCH_W, top(ARCH_W)),
        CHARCOAL[1],
        f.out,
      );
    }
    // folded corner between two sides
    const g = frame((k * 2 + 1) * STEP),
      e = frame((k * 2 + 2) * STEP);
    const a0 = p(EDGE_W, DECK_Y),
      a1 = p(ARCH_W, top(ARCH_W)),
      a2 = p(62, 4.6, 2),
      b0 = e.at(SIDE, -EDGE_W, DECK_Y),
      b1 = e.at(SIDE, -ARCH_W, top(ARCH_W)),
      b2 = e.at(SIDE + 2, -62, 4.6);
    const up = [g.out[0] * 0.5, 1, g.out[2] * 0.5],
      c = g.at(87, 0, 9.2);
    tri(out, 'base', [a0, b0, c], CHARCOAL[1], up);
    face(out, 'base', a0, a1, a2, c, CHARCOAL[0], up);
    face(out, 'base', b0, b1, b2, c, CHARCOAL[2], up);
    tri(out, 'base', [a2, b2, c], CHARCOAL[1], up);
    const drop = (q) => [q[0], FOOT, q[2]];
    face(out, 'base', drop(a2), drop(b2), b2, a2, CHARCOAL[0], g.out);
    if (level > 1) {
      // outer stairs on the folded corner
      const m = level === 3 ? 14 : 7;
      for (let i = 0; i < m; i++) {
        const t0 = i / m,
          t1 = (i + 0.55) / m,
          q = (t, w) => {
            const d = lerp(87.4, 94.2, t),
              y = 9.2 - (d - 87) * 0.594;
            return g.at(d, w, y + 0.12);
          };
        face(out, 'trim', q(t0, -2.6), q(t0, 2.6), q(t1, 2.6), q(t1, -2.6), LIP, up);
      }
    }
    // deck: from the level edges to the foot of the glazing
    const inner = (kk) => frame(kk * STEP);
    const i0 = inner(k * 2),
      i1 = inner(k * 2 + 1),
      dY = DECK_Y;
    const G = 56;
    face(
      out,
      'base',
      p(-EDGE_W, dY),
      p(EDGE_W, dY),
      i0.at(G, G * Math.tan(HALF), dY),
      i0.at(G, -G * Math.tan(HALF), dY),
      DECK,
      [0, 1, 0],
    );
    face(
      out,
      'base',
      a0,
      b0,
      i1.at(G, G * Math.tan(HALF), dY),
      i1.at(G, -G * Math.tan(HALF), dY),
      DECK,
      [0, 1, 0],
    );
  }
}

const leafR = pick([
  [33, 16.2],
  [38, 17.2],
  [44, 16.9],
  [50, 15.4],
  [55, 13.6],
  [60, 11.6],
]);
const domeR = pick([
  [33, 14.6],
  [40, 15.2],
  [47, 14.6],
  [54, 12.4],
  [59, 10.2],
  [63, 7.9],
  [66, 5.2],
  [67.2, 2.8],
]);
function tower(out, level) {
  const n = [6, 14, 24, 36][level],
    ys = [
      [33, 59, 67.2],
      [33, 47, 59, 67.2],
      [33, 40, 47, 54, 59, 63, 67.2],
      [33, 37, 41, 45, 49, 53, 56, 59, 61.5, 64, 66, 67.2],
    ][level];
  const at = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
  for (let j = 0; j + 1 < ys.length; j++)
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        b = ((i + 1) * 2 * Math.PI) / n,
        m = (a + b) / 2;
      face(
        out,
        'glass',
        at(a, domeR(ys[j]), ys[j]),
        at(b, domeR(ys[j]), ys[j]),
        at(b, domeR(ys[j + 1]), ys[j + 1]),
        at(a, domeR(ys[j + 1]), ys[j + 1]),
        BLUE_GLASS[level > 1 ? (i * 5 + j * 2) % 3 : 0],
        [Math.sin(m), 0.4, Math.cos(m)],
      );
      if (level > 1 && i % (level === 3 ? 3 : 4) === 0) {
        const w = 0.12,
          q = (s, y) => {
            const r = domeR(y) + 0.1;
            return at(a + (s * w) / r, r, y);
          };
        face(out, 'trim', q(-1, ys[j]), q(1, ys[j]), q(1, ys[j + 1]), q(-1, ys[j + 1]), FRAME, [
          Math.sin(a),
          0.4,
          Math.cos(a),
        ]);
      }
    }
  // crown
  const cr = 2.9,
    top = 70.7;
  for (let i = 0; i < Math.min(n, 16); i++) {
    const c = Math.min(n, 16),
      a = (i * 2 * Math.PI) / c,
      b = ((i + 1) * 2 * Math.PI) / c,
      m = (a + b) / 2,
      w = [Math.sin(m), 0, Math.cos(m)];
    face(
      out,
      'glass',
      at(a, cr, 66.4),
      at(b, cr, 66.4),
      at(b, cr, top),
      at(a, cr, top),
      BLUE_GLASS[2],
      w,
    );
    tri(out, 'trim', [at(a, cr, top), at(b, cr, top), [0, top, 0]], FRAME, [0, 1, 0]);
    if (level > 1) {
      const r = cr + 0.25;
      for (const y of [66.9, top - 0.45])
        face(out, 'trim', at(a, r, y), at(b, r, y), at(b, r, y + 0.4), at(a, r, y + 0.4), FRAME, w);
    }
  }
  // four terracotta leaves that lean around the glass bud
  const cols = [2, 5, 8, 12][level],
    rows = [2, 3, 6, 9][level];
  const tipY = 59.6,
    base = 33;
  const height = (s) => lerp(41, tipY, Math.sin((s * Math.PI) / 2) ** 1.15);
  for (let k = 0; k < 4; k++) {
    const tip = Math.PI / 4 + (k * Math.PI) / 2;
    const p = (s, y, lift = 0) => {
      const right = tip - (0.62 * (tipY - y)) / (tipY - base),
        left = tip - 1.62;
      return at(lerp(left, right, s), leafR(y) + lift, y);
    };
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const s0 = i / cols,
          s1 = (i + 1) / cols;
        const y = (s, t) => lerp(base, height(s), t);
        const q = [
            p(s0, y(s0, j / rows)),
            p(s1, y(s1, j / rows)),
            p(s1, y(s1, (j + 1) / rows)),
            p(s0, y(s0, (j + 1) / rows)),
          ],
          mid = [(q[0][0] + q[2][0]) / 2, 2, (q[0][2] + q[2][2]) / 2];
        const color = RED[level > 1 ? (i * 2 + j + k) % 3 : 0];
        face(out, 'bud', ...q, color, mid);
        if (!level) continue;
        // the inner side shows above the glass and at the slanted openings
        const inside = q.map((v) => [v[0] * 0.985, v[1], v[2] * 0.985]);
        face(out, 'bud', ...inside, RED[1], [-mid[0], -2, -mid[2]]);
      }
    if (level < 2) continue;
    // dark joints between the panels
    const lines = level === 3 ? 9 : 4;
    for (let l = 1; l <= lines; l++) {
      const y = lerp(base + 2, tipY - 1.5, l / (lines + 1));
      let s0 = 0;
      while (s0 < 1 && height(s0) < y + 0.3) s0 += 0.02;
      for (let i = 0; i < cols; i++) {
        const a = lerp(s0, 1, i / cols),
          b = lerp(s0, 1, (i + 1) / cols);
        const m = p((a + b) / 2, y);
        face(
          out,
          'trim',
          p(a, y, 0.16),
          p(b, y, 0.16),
          p(b, y + 0.14, 0.16),
          p(a, y + 0.14, 0.16),
          RED_LINE,
          [m[0], 0, m[2]],
        );
      }
    }
  }
  // skirt that closes the foot of the bud against the petals
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n,
      m = (a + b) / 2;
    face(out, 'shell', at(a, 17.4, 32), at(b, 17.4, 32), at(b, 16, 35.4), at(a, 16, 35.4), WHITE, [
      Math.sin(m),
      0.5,
      Math.cos(m),
    ]);
  }
}
function build(out, level) {
  for (let k = 0; k < 8; k++) {
    petal(out, k, level);
    glazing(out, k, level);
    pier(out, k, level);
  }
  podium(out, level);
  tower(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
