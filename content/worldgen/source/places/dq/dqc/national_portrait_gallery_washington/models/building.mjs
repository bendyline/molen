/**
 * The Old Patent Office Building in Washington, home of the National Portrait Gallery and the Smithsonian
 * American Art Museum: Robert Mills's Greek Revival block of 1836 to 1867, filling two city blocks. Four
 * wings close a courtyard under Foster and Partners' waving glass canopy of 2007; each front has a Doric
 * portico on a rusticated podium, the sandstone one on F Street copied from the Parthenon.
 *
 * Frame (footprint.json): the origin lies near the middle of the courtyard, +X runs east to 7th Street
 * and +Z south to F Street. The plan is the mapped outline; heights are scaled between photographs
 * (reference-observations.json). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_marble', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const MARBLE = { wall: rgb('e7e3d9'), dark: rgb('dcd7cb'), pale: rgb('f1eee6'), base: rgb('dfdbd0') },
  SAND = { wall: rgb('dcc9b0'), dark: rgb('cdb89d'), pale: rgb('e6d6c0'), base: rgb('e2ddd2') };
const COPPER = rgb('8fa79b'),
  COPPER2 = rgb('87a094'),
  SKYLIGHT = rgb('dfe6e6'),
  PANE = rgb('cfdadd'),
  PANE2 = rgb('c2d0d4'),
  MESH = rgb('f0f3f3'),
  GLASS = rgb('4d5f68'),
  DOOR = rgb('4a3f36'),
  SHADE = rgb('a99c88'),
  FRAME = rgb('f0eee8');
const BASE = 8.3,
  ARCH = 18.7,
  TOP = 22;

/** Three rows of windows between pilasters over a rusticated ground floor, on a wall `length` long. */
function front(out, L, a, b, bays, tone, { from = 0, to = null, edge = 0.6, corner = [0, 0] } = {}) {
  const F = wallFace(a, b),
    length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    end = to ?? length,
    pitch = (end - from - 2 * edge) / bays,
    at = (i) => from + edge + (i + 0.5) * pitch;
  const w0 = L < 1 && tone === SAND ? 0.15 : 0;
  if (L > 0 || tone === SAND) quad4(out, 'stone', F.P(0, -2.6, w0), F.P(length, -2.6, w0), F.P(length, TOP, w0), F.P(0, TOP, w0), tone.wall);
  // Rusticated base, belt, entablature.
  const lap = corner[0],
    lap2 = corner[1];
  if (L > 0) fbox(out, 'stone', F, -lap * 0.3, length + lap2 * 0.3, -2.6, L > 2 ? 7.2 : 7.7, 0, 0.3, tone.base, {});
  if (L > 0) {
    fbox(out, 'stone', F, -lap * 0.5, length + lap2 * 0.5, 7.7, BASE, 0, 0.5, tone.pale, { bottom: true });
    fbox(out, 'stone', F, -lap * 0.45, length + lap2 * 0.45, ARCH, 21, 0, 0.45, tone.wall, { bottom: true });
    if (L > 1) fbox(out, 'stone', F, -lap * 0.6, length + lap2 * 0.6, ARCH + 1.05, ARCH + 1.25, 0.45, 0.6, tone.dark, { bottom: true });
  }
  fbox(out, 'stone', F, -lap * 1.1, length + lap2 * 1.1, L ? 21 : 20.8, 21.5, 0, 1.1, tone.pale, { bottom: true });
  if (L > 0) fbox(out, 'stone', F, -lap * 0.7, length + lap2 * 0.7, 21.5, 22.3, -0.6, 0.7, tone.dark, {});
  if (L > 2) {
    fbox(out, 'stone', F, -lap * 0.3, length + lap2 * 0.3, 7.2, 7.7, 0, 0.3, tone.wall, {});
    for (let y = 0.5; y < 7; y += 0.95) fbox(out, 'stone', F, -lap * 0.36, length + lap2 * 0.36, y, y + 0.72, 0.3, 0.37, tone.base, { bottom: true });
    // Triglyph blocks in the frieze.
    for (let i = 0; i <= bays * 2; i++) fbox(out, 'stone', F, from + edge + (i * pitch) / 2 - 0.42, from + edge + (i * pitch) / 2 + 0.42, ARCH + 1.25, 20.95, 0.45, 0.56, tone.pale, { bottom: true });
  }
  for (let i = 0; i <= bays; i++) {
    if (L < 1) break;
    const u = from + edge + i * pitch;
    const w = i === 0 || i === bays ? 0.55 : 0.6;
    fbox(out, 'stone', F, u - w, u + w, BASE, ARCH, 0, 0.32, tone.pale, {});
    if (L > 1) fbox(out, 'stone', F, u - w - 0.14, u + w + 0.14, ARCH - 0.6, ARCH, 0, 0.47, tone.wall, { bottom: true });
  }
  for (let i = 0; i < bays; i++) {
    const u = at(i),
      w = Math.min(1.75, pitch * 0.42);
    if (L < 1) {
      quad4(out, 'glass', F.P(u - w / 2, 9, 0.3), F.P(u + w / 2, 9, 0.3), F.P(u + w / 2, 17, 0.3), F.P(u - w / 2, 17, 0.3), GLASS);
      continue;
    }
    const pane = (y0, h, d) => {
      if (L < 3) {
        if (L > 1) fbox(out, 'stone', F, u - w / 2 - 0.16, u + w / 2 + 0.16, y0 - 0.16, y0 + h + 0.16, d, d + 0.12, tone.pale, { bottom: true });
        if (L > 1) d += 0.12;
        return quad4(out, 'glass', F.P(u - w / 2, y0, d + 0.12), F.P(u + w / 2, y0, d + 0.12), F.P(u + w / 2, y0 + h, d + 0.12), F.P(u - w / 2, y0 + h, d + 0.12), GLASS);
      }
      const G = { P: (p, y, q) => F.P(p, y, q + d), normal: F.normal };
      return opening(out, G, u, y0, w, h, {
        glassSlot: 'glass',
        frameSlot: 'stone',
        glass: GLASS,
        frame: tone.pale,
        frameWidth: 0.16,
        frameDepth: 0.16,
        sill: L > 2,
        mullions: L > 2 ? 2 : 0,
        transoms: L > 2 ? 3 : 1,
      });
    };
    pane(3.1, 2.5, L > 2 ? 0.37 : 0.3);
    pane(9.1, 3.1, 0);
    pane(14, 3.1, 0);
  }
}

/** Doric column: a fluted, tapering shaft in two tones, echinus and square abacus. */
function column(out, L, x, z, tone, r = 0.98) {
  const flutes = L > 2 ? 14 : L > 1 ? 6 : L > 0 ? 5 : 4,
    y0 = BASE + 0.05,
    y1 = ARCH,
    n = L > 2 ? flutes * 2 : flutes * (L > 1 ? 2 : 1);
  const ring = (y, q) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2,
        k = L > 2 && i % 2 ? q * 0.9 : q;
      return [x + Math.cos(t) * k, y, z + Math.sin(t) * k];
    });
  const rings = L > 1 ? [ring(y0, r), ring(y0 + 4.2, r * 0.95), ring(y1 - 0.95, r * 0.79), ring(y1 - 0.45, r * 1.14)] : [ring(y0, r), ring(y1, r * 0.82)];
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad4(out, 'stone', rings[j - 1][k], rings[j - 1][i], rings[j][i], rings[j][k], L > 1 && i % 2 ? tone.dark : tone.pale);
    }
  if (L > 0) abox(out, 'stone', [x - r * 1.18, y1 - 0.45, z - r * 1.18], [x + r * 1.18, y1, z + r * 1.18], tone.wall);
}

/**
 * A portico in its own frame: `F` runs along the podium's face, `width` long, `depth` back to the wall.
 * The pediment's roof runs `reach` metres back into the wing behind.
 */
function portico(out, L, a, b, depth, reach, n, tone, { rise = 4.4, rows = 1, doors = 5, sand = false } = {}) {
  const F = wallFace(a, b),
    width = Math.hypot(b[0] - a[0], b[1] - a[1]),
    base = MARBLE;
  fbox(out, 'stone', F, 0, width, -2.6, BASE, -depth, 0, base.base, {});
  // Shaded wall behind the columns.
  if (L > 0) {
    fbox(out, 'stone', F, 0.8, width - 0.8, BASE, ARCH, -depth, -depth + 0.14, sand ? SHADE : tone.dark, {});
    for (let i = 0; i < n - 1; i++) {
      const u = (width * (i + 1)) / n;
      if (L > 1) for (const y of [9, 14.2]) fbox(out, 'glass', F, u - 0.85, u + 0.85, y, y + 3.2, -depth + 0.14, -depth + 0.28, GLASS, { bottom: true });
    }
  }
  const pitch = (width - 2.6) / (n - 1);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < (L > 1 ? rows : 1); k++) {
      const p = F.P(1.3 + i * pitch, 0, -1.3 - k * 4);
      column(out, L, p[0], p[2], tone);
    }
  // Entablature on three sides, cornice, pediment and roof.
  fbox(out, 'stone', F, 0.25, width - 0.25, ARCH, 20.95, -depth, -0.25, tone.wall, { bottom: true });
  if (L > 1) fbox(out, 'stone', F, 0.1, width - 0.1, ARCH + 1.05, ARCH + 1.27, -depth, -0.1, tone.dark, { bottom: true });
  fbox(out, 'stone', F, -0.75, width + 0.75, 20.95, 21.6, -depth, 0.8, tone.pale, { bottom: true });
  if (L > 2)
    for (let i = 0; i <= 2 * (n - 1); i++) {
      const u = 1.3 + (i * pitch) / 2;
      for (const s of [-0.27, 0, 0.27]) fbox(out, 'stone', F, u + s - 0.1, u + s + 0.1, ARCH + 1.27, 20.85, -0.25, -0.14, tone.pale, { bottom: true });
      fbox(out, 'stone', F, u - 0.45, u + 0.45, 20.75, 20.95, -0.25, 0.6, tone.dark, { bottom: true });
    }
  const m = width / 2,
    y0 = 21.6,
    y1 = y0 + rise,
    d = 0.8;
  tri(out, 'stone', F.P(0.6, y0, -0.3), F.P(width - 0.6, y0, -0.3), F.P(m, y1 - 0.35, -0.3), sand ? tone.pale : tone.wall);
  for (const s of [-1, 1]) {
    const e = m + s * (m + 0.9);
    const A = [e, y0],
      M = [m, y1];
    const slab = (p, q, dd, col, slot) => (s > 0 ? quad4(out, slot, F.P(p[0], p[1], dd[0]), F.P(p[0], p[1], dd[1]), F.P(q[0], q[1], dd[1]), F.P(q[0], q[1], dd[0]), col) : quad4(out, slot, F.P(p[0], p[1], dd[1]), F.P(p[0], p[1], dd[0]), F.P(q[0], q[1], dd[0]), F.P(q[0], q[1], dd[1]), col));
    // Raking cornice: front face, soffit, then the copper roof above it.
    const lift = 0.75;
    const f = [F.P(A[0], A[1], d), F.P(M[0], M[1], d), F.P(M[0], M[1] + lift, d), F.P(A[0], A[1] + lift, d)];
    if (s > 0) quad4(out, 'stone', f[1], f[0], f[3], f[2], tone.pale);
    else quad4(out, 'stone', f[0], f[1], f[2], f[3], tone.pale);
    if (L > 0) {
      const g = [F.P(A[0], A[1], -0.3), F.P(M[0], M[1], -0.3), F.P(M[0], M[1], d), F.P(A[0], A[1], d)];
      if (s > 0) quad4(out, 'stone', g[0], g[1], g[2], g[3], tone.dark);
      else quad4(out, 'stone', g[1], g[0], g[3], g[2], tone.dark);
    }
    const back = -depth - reach,
      hip = back + reach * 0.45;
    const [e0, e1, r1, r0] = [F.P(A[0], A[1] + lift, d), F.P(A[0], A[1] + lift, back), F.P(M[0], M[1] + lift, hip), F.P(M[0], M[1] + lift, d)];
    if (s > 0) quad4(out, 'roof', e0, e1, r1, r0, COPPER);
    else {
      quad4(out, 'roof', e1, e0, r0, r1, COPPER2);
      tri(out, 'roof', F.P(width + 0.9, A[1] + lift, back), e1, r1, COPPER2);
    }
    slab([A[0], A[1]], [A[0], A[1] + lift], [d, -depth - 1], tone.pale, 'stone');
  }
  if (!doors || L < 1) return;
  for (let i = 0; i < doors; i++) {
    const u = m + (i - (doors - 1) / 2) * 4.2;
    fbox(out, 'glass', F, u - 1.05, u + 1.05, 1, 4.9, 0, 0.13, DOOR, {});
    if (L > 1) for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * 1.2 - 0.15, u + s * 1.2 + 0.15, 1, 5.2, 0, 0.22, base.pale, { bottom: true });
    if (L > 1) fbox(out, 'stone', F, u - 1.35, u + 1.35, 4.9, 5.3, 0, 0.24, base.pale, { bottom: true });
  }
  if (L > 1) {
    for (let y = 0.4; y < 7.6; y += 0.95) {
      let from = 0;
      const step = L > 2 ? 1 : 3;
      if (Math.round(y / 0.95) % step) continue;
      for (const u of [...Array.from({ length: doors }, (_, i) => m + (i - (doors - 1) / 2) * 4.2), Infinity]) {
        const to = y > 5 ? width : Math.min(width, u - 1.4);
        if (to - from > 0.6) fbox(out, 'stone', F, from, to, y, y + 0.72, 0, 0.06, base.wall, { bottom: true });
        from = u + 1.4;
        if (y > 5) break;
      }
    }
    fbox(out, 'stone', F, -0.15, width + 0.15, 7.75, BASE, -0.4, 0.2, base.pale, { bottom: true });
    // Iron railings between the columns.
    if (L > 2)
      for (let i = 0; i < n - 1; i++) {
        const u0 = 1.3 + i * pitch + 1.05,
          u1 = 1.3 + (i + 1) * pitch - 1.05;
        for (const y of [BASE + 0.12, BASE + 0.95]) fbox(out, 'glass', F, u0, u1, y, y + 0.08, -0.7, -0.62, DOOR, { bottom: true });
        for (let k = 0; k <= 5; k++) fbox(out, 'glass', F, u0 + ((u1 - u0) * k) / 5 - 0.035, u0 + ((u1 - u0) * k) / 5 + 0.035, BASE, BASE + 1, -0.7, -0.62, DOOR, {});
      }
  }
}

/** Hipped copper roof over a rectangle, ridge along the longer side; `ends` run into another roof. */
function hipped(out, [x0, x1, z0, z1], y0, y1, ridge, { hips = true, color = COPPER } = {}) {
  const alongX = x1 - x0 > z1 - z0;
  const run = hips ? (alongX ? (z1 - z0) / 2 : (x1 - x0) / 2) : 0;
  if (alongX) {
    quad4(out, 'roof', [x0, y0, z1], [x1, y0, z1], [x1 - run, y1, ridge], [x0 + run, y1, ridge], color);
    quad4(out, 'roof', [x1, y0, z0], [x0, y0, z0], [x0 + run, y1, ridge], [x1 - run, y1, ridge], COPPER2);
  } else {
    quad4(out, 'roof', [x1, y0, z1], [x1, y0, z0], [ridge, y1, z0 + run], [ridge, y1, z1 - run], color);
    quad4(out, 'roof', [x0, y0, z0], [x0, y0, z1], [ridge, y1, z1 - run], [ridge, y1, z0 + run], COPPER2);
    tri(out, 'roof', [x0, y0, z1], [x1, y0, z1], [ridge, y1, z1 - run], color);
    tri(out, 'roof', [x1, y0, z0], [x0, y0, z0], [ridge, y1, z0 + run], COPPER2);
  }
}

/** The canopy: three glass domes flowing into one another over the courtyard, in a diagonal grid. */
function canopy(out, L) {
  const [x0, x1, z0, z1] = [-41.5, 44.5, -21, 20],
    edge = 24.2;
  const height = (x, z) => {
    const u = (x - x0) / (x1 - x0),
      v = (z - z0) / (z1 - z0),
      g = (c, s) => Math.exp(-(((u - c) / s) ** 2));
    const across = Math.pow(Math.max(0, Math.sin(Math.PI * v)), 1.2),
      ends = Math.min(1, 9 * u, 9 * (1 - u));
    return edge + 0.7 + across * ends * (3.2 * g(0.5, 0.16) + 2.1 * g(0.15, 0.12) + 2.1 * g(0.85, 0.12) + 0.4);
  };
  const nx = L < 1 ? 6 : L < 2 ? 14 : L < 3 ? 22 : 44,
    nz = L < 1 ? 3 : L < 2 ? 5 : L < 3 ? 8 : 18;
  extrude(out, 'stone', [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x1 - 1, z1 - 1], [x0 + 1, z1 - 1]], 21, edge, FRAME, {});
  extrude(out, 'stone', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], edge, edge + 0.7, MESH, { bottom: true });
  const P = (i, j) => {
    const x = x0 + ((x1 - x0) * i) / nx,
      z = z0 + ((z1 - z0) * j) / nz;
    return [x, height(x, z) + 0.02, z];
  };
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const color = (i + j) % 2 ? PANE : PANE2;
      tri(out, 'glass', P(i, j), P(i, j + 1), P(i + 1, j + 1), color);
      tri(out, 'glass', P(i, j), P(i + 1, j + 1), P(i + 1, j), color);
    }
  if (L < 2) return;
  // Diagonal ribs laid on the glass as thin strips.
  const W = x1 - x0,
    H = z1 - z0,
    step = L > 2 ? 4.1 : 8.2,
    parts = L > 2 ? 12 : 7,
    half = L > 2 ? 0.16 : 0.24;
  for (const dir of [1, -1])
    for (let c = -H + step / 2; c < W; c += step) {
      const u0 = Math.max(0, c),
        u1 = Math.min(W, c + H);
      if (u1 - u0 < 2) continue;
      const pt = (u, o) => {
        const w = dir > 0 ? u - c : H - (u - c);
        const x = x0 + u + o * half,
          z = z0 + w - o * dir * half;
        return [Math.min(x1, Math.max(x0, x)), height(x0 + u, z0 + w) + 0.14, Math.min(z1, Math.max(z0, z))];
      };
      const count = Math.max(2, Math.round((parts * (u1 - u0)) / H));
      for (let k = 0; k < count; k++) {
        const a = u0 + ((u1 - u0) * k) / count,
          b = u0 + ((u1 - u0) * (k + 1)) / count;
        const q = [pt(a, -1), pt(b, -1), pt(b, 1), pt(a, 1)];
        if (dir > 0) quad4(out, 'glass', q[0], q[1], q[2], q[3], MESH);
        else quad4(out, 'glass', q[0], q[1], q[2], q[3], MESH);
      }
    }
}

const RING = outwardRing([[-61, -43.5], [-38, -43.5], [-38, -40], [40.6, -40], [40.6, -43.6], [63.6, -43.6], [63.6, 42.1], [40.6, 42.1], [40.6, 38.1], [-38.2, 38.1], [-38.2, 41.6], [-61, 41.6]]);

function build(out, L) {
  if (L < 1) extrude(out, 'stone', RING, -2.6, TOP, MARBLE.wall, { top: true });
  else extrude(out, 'stone', RING.map(([x, z]) => [x * 0.985, z * 0.98]), 20, TOP, MARBLE.dark, { top: true });
  // South front on F Street: marble pavilions, sandstone in the middle.
  const both = [1, 1];
  front(out, L, [-61, 41.6], [-38.2, 41.6], 5, MARBLE, { corner: both });
  front(out, L, [40.6, 42.1], [63.6, 42.1], 5, MARBLE, { corner: both });
  front(out, L, [-38.2, 38.1], [-14.6, 38.1], 5, SAND);
  front(out, L, [16.8, 38.1], [40.6, 38.1], 5, SAND);
  // North front on G Street.
  front(out, L, [63.6, -43.6], [40.6, -43.6], 5, MARBLE, { corner: both });
  front(out, L, [-38, -43.5], [-61, -43.5], 5, MARBLE, { corner: both });
  front(out, L, [40.6, -40], [16.3, -40], 5, MARBLE);
  front(out, L, [-13.8, -40], [-38, -40], 5, MARBLE);
  // Long east and west fronts, eight bays to each side of the portico.
  front(out, L, [63.6, 42.1], [63.6, 10.4], 8, MARBLE);
  front(out, L, [63.6, -13.1], [63.6, -43.6], 8, MARBLE);
  front(out, L, [-61, -43.5], [-61, -13.6], 8, MARBLE);
  front(out, L, [-61, 9.7], [-61, 41.6], 8, MARBLE);
  // Returns of the pavilions.
  for (const [a, b] of [[[-38.2, 41.6], [-38.2, 38.1]], [[40.6, 38.1], [40.6, 42.1]], [[40.6, -43.6], [40.6, -40]], [[-38, -40], [-38, -43.5]]]) {
    const F = wallFace(a, b),
      w = Math.abs(a[1] - b[1]);
    if (L < 1) continue;
    fbox(out, 'stone', F, 0, w, -2.6, BASE, -0.2, 0.3, MARBLE.base, {});
    fbox(out, 'stone', F, 0, w, BASE, 21, -0.2, 0.05, MARBLE.wall, {});
    fbox(out, 'stone', F, 0, w, 21, 21.5, -0.2, 1.1, MARBLE.pale, { bottom: true });
    fbox(out, 'stone', F, 0, w, 21.5, 22.3, -0.6, 0.7, MARBLE.dark, {});
  }
  portico(out, L, [-14.6, 48.5], [16.8, 48.5], 10.4, 8, 8, SAND, { rise: 4.5, rows: 2, sand: true });
  portico(out, L, [16.3, -45.4], [-13.8, -45.4], 5.4, 9, 8, MARBLE, { rise: 4.1, doors: 3 });
  portico(out, L, [69.3, 10.4], [69.3, -13.1], 5.7, 11, 6, MARBLE, { rise: 3.3, doors: 0 });
  portico(out, L, [-66.4, -13.6], [-66.4, 9.7], 5.4, 10, 6, MARBLE, { rise: 3.3, doors: 3 });
  // Copper roofs.
  hipped(out, [-60.6, -39.2, -43, 41.2], 22.2, 24.7, -50);
  hipped(out, [41, 63.2, -43.2, 41.7], 22.2, 24.7, 52.1);
  hipped(out, [-49, 51, 17, 37.7], 22.2, 24.5, 30.5, { hips: false });
  hipped(out, [-49, 51, -39.6, -18], 22.2, 24.5, -31, { hips: false });
  if (L > 0) {
    abox(out, 'glass', [-53, 24, -37], [-47, 25.25, -19.5], SKYLIGHT, {});
    abox(out, 'glass', [-53, 24, -13], [-47, 25.25, 38], SKYLIGHT, {});
    for (const [x0, x1] of [[-35, -5], [7, 37]]) abox(out, 'glass', [x0, 23, 24], [x1, 24.75, 29], SKYLIGHT, {});
    for (const [x, z] of [[46, -17], [58.5, -17], [46, 27], [58.5, 27]]) lathe(out, 'glass', [x, z], [[23, 1.4, 1.4], [24.6, 1.4, 1.4], [25.3, 0.8, 0.8]], L > 1 ? 12 : 6, SKYLIGHT, { capTop: true });
    abox(out, 'stone', [-42.5, 22, -4], [-34.5, 27.6, 9.8], FRAME, {});
    if (L > 1) {
      abox(out, 'glass', [-42.7, 24.9, -3.6], [-34.3, 27, 9.4], GLASS);
      abox(out, 'glass', [-42.1, 27.6, -3.6], [-34.9, 27.73, 9.4], GLASS, {});
    }
  }
  canopy(out, L);
  // Steps up to the doors on F Street and the flight up to the east portico.
  const steps = L > 2 ? 6 : L > 0 ? 3 : 1;
  for (let i = 0; i < steps; i++) abox(out, 'stone', [-9.4 - (steps - i) * 0.05, -1.2, 48.4], [11.6 + (steps - i) * 0.05, 1 - i / steps, 49.2 + (i + 1) * (2 / steps)], i % 2 ? MARBLE.base : MARBLE.wall, { bottom: false });
  if (L > 0) {
    const n = L > 2 ? 24 : L > 1 ? 12 : 4;
    abox(out, 'stone', [69.2, -1.2, -6], [71, BASE, 3.4], MARBLE.base, { bottom: false });
    for (let i = 0; i < n; i++) abox(out, 'stone', [71, -1.2, -5.4], [71 + ((i + 1) * 7.2) / n, BASE - ((i + 1) * (BASE - 0.05)) / (n + 1), 2.8], i % 2 ? MARBLE.dark : MARBLE.pale, { bottom: false });
    for (const z of [-6.3, 2.7]) {
      const p = (x, y) => [x, y];
      const prof = [p(70.9, -1.2), p(78.4, -1.2), p(78.4, 1), p(71.4, 9.1), p(70.9, 9.1)];
      for (let i = 1; i < 4; i++) {
        tri(out, 'stone', [prof[0][0], prof[0][1], z + 1], [prof[i][0], prof[i][1], z + 1], [prof[i + 1][0], prof[i + 1][1], z + 1], MARBLE.base);
        tri(out, 'stone', [prof[0][0], prof[0][1], z], [prof[i + 1][0], prof[i + 1][1], z], [prof[i][0], prof[i][1], z], MARBLE.base);
      }
      for (let i = 0; i < 5; i++) {
        const q = prof[i],
          r = prof[(i + 1) % 5];
        quad4(out, 'stone', [q[0], q[1], z + 1], [q[0], q[1], z], [r[0], r[1], z], [r[0], r[1], z + 1], MARBLE.pale);
      }
    }
  }
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: ['glass'] });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: ['glass'] });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: ['glass'] });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: ['glass'] });
