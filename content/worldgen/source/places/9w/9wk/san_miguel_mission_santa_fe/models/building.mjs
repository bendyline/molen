/**
 * San Miguel Chapel (San Miguel Mission), Old Santa Fe Trail, Santa Fe, New Mexico: a small adobe church of about
 * 1610, rebuilt in 1710, with a single blunt tower over its recessed door, an open belfry with one bell, a white cross
 * and rough stone buttresses against its front and north side. The low former convento lies along its south side.
 *
 * Frame (footprint.json): the origin lies on the tower's axis in the middle of the nave; +Z looks out of the front to
 * the west-northwest and +X is the convento's side (south). Plan, buttresses and wall heights follow the measured
 * drawings of the Historic American Buildings Survey (1934), the tower (rebuilt open in 1955) photographs solved on the
 * mapped plan. y = 0 is the floor of the entrance. Four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const ADOBE = rgb('b28069'),
  DEEP = rgb('8f6351'),
  ROOF = rgb('b59a80'),
  RUBBLE = rgb('a49585'),
  RUBBLE2 = rgb('9a8a7b'),
  RUBBLE3 = rgb('a08d7c');
const WHITE = rgb('e4e0d8'),
  WOOD = rgb('6b4632'),
  WEATHERED = rgb('8b7767'),
  DOOR = rgb('a26f43'),
  PAVE = rgb('9a6f60'),
  BRONZE = rgb('6f5a40'),
  GLASS = rgb('3d454b'),
  DARK = rgb('3a2e28'),
  PANEL = rgb('2e3742');
const FRAME = WHITE;
const OVER = ['trim', 'glass'];

const FRONT = 11.6,
  BACK = 8.2,
  SILL = 8.1, // belfry floor
  HEAD = 10.2; // belfry openings end
/** A flat patch on a wall, `d` proud of it. */
function flat(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}

/** A window: a pane from afar, a frame with a middle rail nearby, bars and a sill up close. */
function sash(out, F, u, y, w, h, detail, { frame = FRAME, glass = GLASS, slot = 'trim', nx = 2, ny = 1, edge = 0.14, sill = true, bar = 0.05 } = {}) {
  const a = u - w / 2,
    b = u + w / 2,
    Y = y + h;
  if (detail < 2) return flat(out, 'glass', F, a, b, y, Y, 0.12, glass);
  if (detail === 2) {
    flat(out, slot, F, a - edge, b + edge, y - edge, Y + edge, 0.06, frame);
    return flat(out, 'glass', F, a, b, y, Y, 0.12, glass);
  }
  flat(out, 'glass', F, a, b, y, Y, 0.05, glass);
  fbox(out, slot, F, a - edge, a, y, Y, 0, 0.13, frame);
  fbox(out, slot, F, b, b + edge, y, Y, 0, 0.13, frame);
  fbox(out, slot, F, a - edge, b + edge, Y, Y + edge, 0, 0.15, frame, { bottom: true });
  fbox(out, slot, F, a - edge - (sill ? 0.05 : 0), b + edge + (sill ? 0.05 : 0), y - edge, y, 0, sill ? 0.2 : 0.13, frame, { bottom: true });
  for (let i = 1; i < nx; i++) flat(out, slot, F, a + (w * i) / nx - bar / 2, a + (w * i) / nx + bar / 2, y, Y, 0.1, frame);
  for (let i = 1; i <= ny; i++) flat(out, slot, F, a, b, y + (h * i) / (ny + 1) - bar / 2, y + (h * i) / (ny + 1) + bar / 2, 0.11, frame);
}

/** A path moved `d` outward (to the right of its direction seen from above), with mitred corners. */
function moved(path, d, closed = false) {
  const n = path.length,
    normal = (a, b) => wallFace(a, b).normal;
  return path.map((p, i) => {
    const before = i > 0 || closed ? normal(path[(i + n - 1) % n], p) : null,
      after = i < n - 1 || closed ? normal(p, path[(i + 1) % n]) : null;
    const a = before ?? after,
      b = after ?? before,
      k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

const rect = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

/** A block whose top falls outward from y2 at the wall to y1 at its face. */
function slope(out, slot, F, u0, u1, y0, y1, y2, d0, d1, color) {
  quad4(out, slot, F.P(u0, y0, d1), F.P(u1, y0, d1), F.P(u1, y1, d1), F.P(u0, y1, d1), color);
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y2, d0), F.P(u0, y2, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y2, d0), F.P(u1, y1, d1), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y2, d0), color);
}

/** A ring with rounded corners that can be drawn in or out: soft(...)(d) lies `d` outside it. */
const soft = (ring, r, n) => (d = 0) => rounded(d ? moved(outwardRing(ring), d, true) : ring, Math.max(0.04, r + d), n);
function rounded(ring, r, n) {
  if (!n) return outwardRing(ring);
  const out = [];
  ring.forEach((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length];
    const to = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, l * 0.4) / l; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    const [s, e] = [to(a), to(b)];
    for (let j = 0; j <= n; j++) { const t = j / n, m = 1 - t; out.push([m * m * s[0] + 2 * m * t * p[0] + t * t * e[0], m * m * s[1] + 2 * m * t * p[1] + t * t * e[1]]); }
  });
  return outwardRing(out);
}
/** A mass of adobe: the ring drawn in or out at each [height, offset], closed on top (and below where seen). */
function mass(out, slot, ring, levels, color, { cap = slot, capColor = color, under = null } = {}) {
  const R = levels.map(([y, d]) => ring(d).map(([x, z]) => [x, y, z])),
    n = R[0].length;
  for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < n; k++) quad4(out, slot, R[i][k], R[i][(k + 1) % n], R[i + 1][(k + 1) % n], R[i + 1][k], color);
  fan(out, cap, R[R.length - 1], capColor);
  if (under) fan(out, slot, R[0].slice().reverse(), under);
}
/** Battered walls with a soft parapet round a flat roof. */
function walled(out, ring, y0, top, batter, detail, { deck = 0.4, thick = 0.5 } = {}) {
  const low = detail === 0 ? [[y0, batter * 0.6], [top, 0]] : detail === 1 ? [[y0, batter], [top, 0]] : [[y0, batter], [top * 0.32, batter * 0.62], [top * 0.68, batter * 0.18], [top - 0.22, 0]];
  const lip = detail === 0 ? [] : detail === 1 ? [[top, -thick], [top - deck, -thick]] : [[top, -0.14], [top, -thick + 0.1], [top - deck, -thick]];
  mass(out, 'wall', ring, [...low, ...lip], ADOBE, { cap: 'roof', capColor: ROOF });
}
const face = (x, z, nx, nz) => facade([x, z], [nz, -nx]);
/** A rubble buttress leaning on a wall: courses that step out towards the foot. */
function buttress(out, F, w, top, head, foot, detail, { flare = 0.12 } = {}) {
  if (detail < 2) return slope(out, 'stone', F, -w / 2, w / 2, -1.4, 0, top, -0.4, foot, RUBBLE);
  const n = detail === 3 ? Math.round(top / 0.2) : Math.round(top / 0.5);
  const hash = (i) => Math.abs(Math.sin(i * 12.9898 + foot * 78.2 + w) * 43758.5453) % 1;
  fbox(out, 'stone', F, -w / 2 - flare, w / 2 + flare, -1.4, 0.02, -0.4, foot + 0.06, RUBBLE);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      j = (hash(i) - 0.5) * 0.08,
      e = flare * (1 - t) + (hash(i + 40) - 0.5) * 0.06;
    fbox(out, 'stone', F, -w / 2 - e, w / 2 + flare * (1 - t) + (hash(i + 80) - 0.5) * 0.06, (top * i) / n - 0.01, (top * (i + 1)) / n, -0.4, foot + (head - foot) * t + j, [RUBBLE, RUBBLE2, RUBBLE3][Math.floor(hash(i + 7) * 3)]);
  }
}

function nave(out, detail) {
  const n = [0, 1, 2, 3][detail];
  walled(out, soft([[-4.5, 8.9], [4.1, 8.9], [4.1, -7.9], [-4.1, -7.9]], 0.5, n), -1.6, 8.35, 0.32, detail);
  // The sanctuary stands higher than the nave, which leaves room for a window that lights the altar.
  walled(out, soft([[-4, -7.4], [4.15, -7.4], [4.1, -10.1], [1.9, -13.4], [-0.8, -13.5], [-3.5, -10.1]], 0.7, n), -1.6, 9.3, 0.4, detail);
  if (detail > 0) {
    const W = face(0, -7.4, 0, 1);
    flat(out, 'trim', W, -1.35, 1.35, 8.3, 9.05, 0.06, WOOD);
    flat(out, 'glass', W, -1.25, 1.25, 8.38, 8.97, 0.12, GLASS);
    // Solar panels on the nave's roof, below its parapet.
    abox(out, 'glass', [-2, 7.8, -5.8], [2.5, 8.16, 5.2], PANEL, { bottom: false });
    if (detail === 3) {
      for (let i = 1; i < 11; i++) abox(out, 'trim', [-2, 8.1, -5.8 + i - 0.02], [2.5, 8.18, -5.8 + i + 0.02], rgb('8d959b'), { bottom: false });
      for (const x of [-0.5, 1]) abox(out, 'trim', [x - 0.02, 8.1, -5.8], [x + 0.02, 8.185, 5.2], rgb('8d959b'), { bottom: false });
    }
  }
  // Deep windows high in the south wall, over the convento's roof.
  const S = face(4.23, 0, 1, 0);
  for (const z of [1.5, -5.4]) {
    sash(out, S, -z, 4.75, 1.15, 1.8, detail, { nx: 2, ny: 4 });
    if (detail > 1) fbox(out, 'trim', S, -z - 1.1, -z + 1.1, 6.72, 6.95, -0.1, 0.16, WEATHERED, { bottom: true });
  }
  // Three stone buttresses on the north side.
  for (const z of [4.25, -0.3, -5]) buttress(out, face(-4.45, z, -1, 0), 1.5, 3.95, 0.35, 2.05, detail);
  // A worn adobe foot at the front's north corner.
  if (detail > 0) mass(out, 'wall', soft([[-5.3, 9.35], [-3.4, 9.35], [-3.4, 6.9], [-5.15, 6.9]], 0.5, n), detail === 1 ? [[-1.4, 0.15], [4.2, -0.7]] : [[-1.4, 0.2], [1, 0.05], [2.6, -0.2], [4.4, -0.78]], ADOBE);
}

function tower(out, detail) {
  const n = [0, 1, 2, 3][detail],
    F = face(0, FRONT, 0, 1);
  if (detail === 0) {
    mass(out, 'wall', soft(rect(-2.78, 2.78, BACK, FRONT), 0, 0), [[-1.4, 0.06], [11.15, -0.14]], ADOBE);
    flat(out, 'glass', F, -1.6, 1.6, 0, 3.7, 0.14, DARK);
    flat(out, 'glass', F, -0.95, 0.95, SILL, HEAD, 0.12, DARK);
    flat(out, 'trim', F, -0.47, 0.47, 4.8, 6.4, 0.12, WHITE);
  } else {
    // Piers beside the recess, then the closed part of the tower.
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-2.8, -1.55] : [1.55, 2.8];
      mass(out, 'wall', soft([[a, FRONT + 0.1], [b, FRONT + 0.1], [b, BACK], [a, BACK]], 0.18, n), detail === 1 ? [[-1.4, 0.1], [4.1, 0]] : [[-1.4, 0.12], [1.2, 0.03], [3.85, 0], [4.15, -0.12]], ADOBE);
    }
    const body = soft(rect(-2.78, 2.78, BACK, FRONT), 0.28, n);
    mass(out, 'wall', body, detail === 1 ? [[3.72, 0], [SILL, -0.1]] : [[3.72, 0.02], [5.8, -0.02], [SILL, -0.1]], ADOBE, { under: DARK });
    // Entrance: dark reveals, a white panel on the south side, double doors and the sign.
    const D = face(0, 9.2, 0, 1);
    fbox(out, 'trim', D, -1.6, 1.6, -1.4, 3.75, -0.9, 0, WOOD);
    abox(out, 'trim', [-1.6, -1.4, 9.1], [1.6, 0.03, FRONT + 0.15], PAVE, { bottom: false });
    if (detail > 1) {
      const side = face(1.55, 10.4, -1, 0);
      flat(out, 'trim', side, -1, 1.05, 0.4, 3.6, 0.03, WHITE);
      for (const s of [-1, 1]) {
        const [p, q] = s < 0 ? [-1.12, -0.02] : [0.02, 1.12];
        fbox(out, 'trim', D, p, q, 0.05, 2.35, 0, 0.06, DOOR);
        if (detail === 3) for (const [y0, y1] of [[0.25, 1], [1.15, 1.55], [1.7, 2.2]]) for (const m of [p + 0.12, p + 0.62]) fbox(out, 'trim', D, m, m + 0.38, y0, y1, 0.05, 0.11, rgb('8f5f37'));
      }
      fbox(out, 'trim', D, -1.2, 1.2, 2.55, 3.2, 0, 0.07, rgb('7d4f35'));
      if (detail === 3) {
        for (const [a, b, y] of [[-0.95, -0.55, 2.93], [-0.4, 0.75, 2.93], [-0.05, 0.95, 2.68]]) fbox(out, 'trim', D, a, b, y, y + 0.1, 0.06, 0.12, DARK);
        lathe(out, 'trim', [0, 10.9], [[3.2, 0.16, 0.16], [3.4, 0.07, 0.07], [3.75, 0.03, 0.03]], 8, WHITE, { capBottom: true });
      }
      fbox(out, 'trim', F, -1.75, 1.75, 3.62, 3.8, -0.3, 0.16, WOOD, { bottom: true });
      for (const s of [-1, 1]) { const x = s * 1.6; lathe(out, 'trim', [x, FRONT - 0.02], [[-0.1, 0.12, 0.12], [3.65, 0.11, 0.11]], detail === 3 ? 8 : 5, WOOD); }
    } else flat(out, 'glass', D, -1.55, 1.55, 0, 2.4, 0.12, DOOR);

    // Window over the entrance: white woodwork with a cusped head.
    const W = face(0, FRONT - 0.03, 0, 1);
    if (detail === 1) { flat(out, 'trim', W, -0.52, 0.52, 4.75, 6.45, 0.12, WHITE); flat(out, 'glass', W, -0.3, 0.3, 5, 6.15, 0.24, GLASS); }
    else {
      fbox(out, 'trim', W, -0.5, 0.5, 4.74, 6.42, -0.05, 0.08, WHITE, { bottom: true });
      fbox(out, 'trim', W, -0.56, 0.56, 4.68, 4.78, -0.05, 0.14, WHITE, { bottom: true });
      fbox(out, 'trim', W, -0.56, 0.56, 6.4, 6.5, -0.05, 0.12, WHITE, { bottom: true });
      const P = [[-0.37, 4.88], [0.37, 4.88], [0.37, 5.98], [0.27, 6.08], [0.27, 6.18], [0.1, 6.32], [-0.1, 6.32], [-0.27, 6.18], [-0.27, 6.08], [-0.37, 5.98]];
      fan(out, 'glass', P.map(([a, b]) => W.P(a, b, 0.14)), GLASS);
      if (detail === 3) {
        for (const u of [-0.13, 0.13]) flat(out, 'trim', W, u - 0.018, u + 0.018, 4.88, 6.25, 0.18, WHITE);
        for (let i = 1; i < 5; i++) flat(out, 'trim', W, -0.37, 0.37, 4.88 + i * 0.27 - 0.018, 4.88 + i * 0.27 + 0.018, 0.185, WHITE);
      }
    }
    belfry(out, detail, n);
  }
  // Stone buttresses against the tower's flanks, with adobe shoulders over them.
  for (const s of [-1, 1]) {
    const B = face(s * 3.25, FRONT, 0, 1);
    buttress(out, B, 0.95, 4.1, 0.15, 2.1, detail);
    if (detail === 0) continue;
    fbox(out, 'wall', B, -0.52, 0.52, -1.4, 4, -3.2, -0.1, ADOBE);
    slope(out, 'wall', B, -0.52, 0.52, 3.9, 4.6, 8, -3.2, 0.02, ADOBE);
    if (detail > 1) slope(out, 'wall', B, -0.38, 0.38, 3.95, 4.7, 8.15, -3.2, 0.12, ADOBE);
  }
  // White cross.
  const z = 10.75;
  if (detail < 2) { fbox(out, 'trim', face(0, z, 0, 1), -0.09, 0.09, 11, 14.1, -0.09, 0.09, WHITE); fbox(out, 'trim', face(0, z, 0, 1), -0.8, 0.8, 13.15, 13.35, -0.08, 0.08, WHITE); }
  else { abox(out, 'trim', [-0.075, 11.2, z - 0.075], [0.075, 14.1, z + 0.075], WHITE); abox(out, 'trim', [-0.8, 13.18, z - 0.065], [0.8, 13.32, z + 0.065], WHITE); }
}

/** The open bell stage: rounded corners round four openings, and the raised crown over the front. */
function belfry(out, detail, n) {
  const H = 2.68,
    f = FRONT - 0.1,
    b = BACK + 0.1,
    t = 0.55,
    r = 0.26;
  const up = [[SILL - 0.05, 0], [HEAD + 0.05, 0]];
  const arc = (z, k) => Array.from({ length: n + 1 }, (_, i) => { const e = i / n, m = 1 - e; return k > 0 ? [H - m * m * r, z - e * e * r] : [H - e * e * r, z + m * m * r]; });
  for (const s of [-1, 1]) {
    const post = (pts) => mass(out, 'wall', soft(s > 0 ? pts : pts.map(([x, z]) => [-x, z]).reverse(), 0, 0), up, ADOBE);
    post([[0.95, f], ...arc(f, 1), [H, f - t], [0.95, f - t]]);
    post([[H - t, f - t + 0.04], [H, f - t + 0.04], [H, 10.35], [H - t, 10.35]]);
    post([[H - t, 9.2], [H, 9.2], [H, b + t - 0.04], [H - t, b + t - 0.04]]);
    post([[0.45, b + t], [H, b + t], ...arc(b, -1), [0.45, b]]);
  }
  abox(out, 'wall', [-0.5, 9.35, b + 0.01], [0.5, HEAD + 0.05, b + t], ADOBE);
  const ring = soft(rect(-H, H, b, f), r, n);
  mass(out, 'wall', ring, detail === 1 ? [[HEAD, 0], [11.1, -0.1]] : [[HEAD, 0], [10.85, -0.03], [11.08, -0.16], [11.1, -0.36], [10.92, -0.42]], ADOBE, { under: DEEP, cap: 'roof', capColor: ROOF });
  const F = face(0, f - 0.05, 0, 1);
  const pts = (detail === 1 ? [-1.9, -0.5, 0.5, 1.9] : detail === 2 ? [-2.2, -1.3, -0.45, 0.45, 1.3, 2.2] : [-2.3, -1.85, -1.4, -0.95, -0.5, 0, 0.5, 0.95, 1.4, 1.85, 2.3]).map((u) => { const c = Math.cos((u / 2.45) * (Math.PI / 2)); return [u, 10.8, 11.09 + 0.45 * c * c]; });
  if (detail === 1) curve(out, 'wall', F, pts, -0.8, 0, ADOBE);
  else {
    curve(out, 'wall', F, pts.map(([u, a, c]) => [u, a, c - 0.1]), -0.9, 0, ADOBE);
    curve(out, 'wall', F, pts.map(([u, a, c]) => [u, a, c]), -0.75, -0.14, ADOBE);
  }
  if (detail < 2) return;
  // Old carved lintel on corbels, the bell on its beam.
  fbox(out, 'trim', F, -1.25, 1.25, 10.02, 10.32, -0.6, 0.12, WEATHERED, { bottom: true });
  if (detail === 3) fbox(out, 'trim', F, -1.27, 1.27, 10.12, 10.18, -0.1, 0.16, WOOD, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'trim', F, s > 0 ? 0.62 : -0.97, s > 0 ? 0.97 : -0.62, 9.88, 10.04, -0.6, 0.1, WEATHERED, { bottom: true });
  abox(out, 'trim', [-2.3, 9.92, 10.2], [2.3, 10.08, 10.36], WOOD);
  lathe(out, 'trim', [0.1, 10.28], detail === 3 ? [[9.2, 0.36, 0.36], [9.26, 0.33, 0.33], [9.4, 0.25, 0.25], [9.68, 0.2, 0.2], [9.78, 0.12, 0.12], [9.95, 0.05, 0.05]] : [[9.2, 0.36, 0.36], [9.45, 0.23, 0.23], [9.8, 0.1, 0.1]], detail === 3 ? 14 : 7, BRONZE, { capBottom: true });
}
/** A curved wall piece on facade F from [u, low, high] stations. */
function curve(out, slot, F, pts, d0, d1, color) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    quad4(out, slot, F.P(a[0], a[1], d1), F.P(b[0], b[1], d1), F.P(b[0], b[2], d1), F.P(a[0], a[2], d1), color);
    quad4(out, slot, F.P(b[0], b[1], d0), F.P(a[0], a[1], d0), F.P(a[0], a[2], d0), F.P(b[0], b[2], d0), color);
    quad4(out, slot, F.P(a[0], a[2], d1), F.P(b[0], b[2], d1), F.P(b[0], b[2], d0), F.P(a[0], a[2], d0), color);
  }
  const [a, b] = [pts[0], pts[pts.length - 1]];
  quad4(out, slot, F.P(a[0], a[1], d0), F.P(a[0], a[1], d1), F.P(a[0], a[2], d1), F.P(a[0], a[2], d0), color);
  quad4(out, slot, F.P(b[0], b[1], d1), F.P(b[0], b[1], d0), F.P(b[0], b[2], d0), F.P(b[0], b[2], d1), color);
}

/** The former convento (shop and rooms) and its porch along the south side. */
function convento(out, detail) {
  const n = [0, 1, 2, 2][detail];
  walled(out, soft([[3.7, 12.9], [9.8, 12.9], [9.8, -16.3], [3.6, -15.7]], 0.4, n), -1.4, 4.3, 0.15, detail, { deck: 0.35, thick: 0.45 });
  // The front wall rises towards the church.
  const F = face(0, 13.5, 0, 1);
  const top = [[3.75, 5.3], [5.6, 5.2], [6.7, 5.1], [7.5, 4.85], [8.4, 4.62], [9.85, 4.5]];
  const pts = (detail < 2 ? [top[0], top[2], top[5]] : top).map(([u, h]) => [u, -1.4, h]);
  curve(out, 'wall', F, pts.map(([u, a, h]) => [u, a, detail > 1 ? h - 0.1 : h]), -0.85, 0, ADOBE);
  if (detail > 1) curve(out, 'wall', F, pts.map(([u, , h], i) => [i === 0 ? u + 0.12 : i === pts.length - 1 ? u - 0.12 : u, 3.8, h]), -0.73, -0.12, ADOBE);
  buttress(out, face(4.95, 13.5, 0, 1), 0.95, 2.8, 0.2, 1.45, detail);
  // Porch: a low roof on wooden posts, doors and windows in its shade.
  const [x1, z0, z1] = [13.3, -16.2, 9.6];
  if (detail === 0) return extrude(out, 'wall', outwardRing(rect(9.6, x1, z0, z1)), -1.4, 3.15, DEEP, { topSlot: 'roof', topColor: ROOF });
  abox(out, 'roof', [9.6, 2.95, z0], [x1 + 0.25, 3.15, z1 + 0.15], ROOF);
  abox(out, 'trim', [x1 - 0.3, 2.65, z0 + 0.05], [x1 - 0.05, 2.97, z1 - 0.05], WOOD);
  abox(out, 'stone', [9.6, -1.4, z0 + 0.1], [x1, 0.05, z1 - 0.1], rgb('a89c8e'), { bottom: false });
  const posts = detail === 1 ? 6 : 10;
  for (let i = 0; i < posts; i++) {
    const z = z0 + 0.25 + ((z1 - z0 - 0.5) * i) / (posts - 1);
    abox(out, 'trim', [x1 - 0.27, 0, z - 0.09], [x1 - 0.08, 2.7, z + 0.09], WOOD);
    if (detail === 3) abox(out, 'trim', [x1 - 0.25, 2.5, z - 0.4], [x1 - 0.1, 2.67, z + 0.4], WOOD);
    if (detail === 3) abox(out, 'trim', [9.7, 2.76, z - 0.07], [x1 + 0.4, 2.94, z + 0.07], WOOD);
  }
  const S = face(9.85, 0, 1, 0);
  for (const [z, w, y, h] of [[7, 0.95, 0.1, 2.1], [4.2, 1.2, 0.9, 1.3], [1.2, 1.2, 0.9, 1.3], [-2, 0.95, 0.1, 2.1], [-4.8, 1.2, 0.9, 1.3], [-7.6, 0.95, 0.1, 2.1], [-10.4, 1.2, 0.9, 1.3], [-13.6, 1.1, 0.9, 1.3]]) {
    if (y > 0.5) sash(out, S, -z, y, w, h, detail, { nx: 2, ny: 2, edge: 0.1 });
    else if (detail > 1) { fbox(out, 'trim', S, -z - w / 2 - 0.1, -z + w / 2 + 0.1, y, y + h + 0.1, 0, 0.08, WHITE); fbox(out, 'trim', S, -z - w / 2, -z + w / 2, y, y + h, 0, 0.13, WOOD); }
  }
  // The end wall to the east.
  const E = face(6.7, -16.18, 0, -1);
  sash(out, E, 0, 1, 1.1, 1.2, detail, { nx: 2, ny: 2, edge: 0.1 });
}

/** Brick forecourt with its two curved adobe benches. */
function forecourt(out, detail) {
  const pts = [[-6.4, 9.2], [-6.4, 17], [-5.4, 23.4], [-2.4, 26], [4.2, 26], [8.6, 23], [9.6, 13.2], [9.6, 9.2]];
  extrude(out, 'trim', outwardRing(pts), -1, 0, PAVE);
  if (detail < 1) return;
  const C = [1, 20],
    m = [0, 4, 8, 16][detail],
    H = 0.52;
  for (const [from, to] of [[0.62, Math.PI - 0.5], [Math.PI + 0.42, 2 * Math.PI - 0.62]]) {
    const at = (i, r) => { const a = from + ((to - from) * i) / m; return [C[0] + r * Math.sin(a), C[1] + r * Math.cos(a)]; };
    const inner = [],
      outer = [];
    for (let i = 0; i <= m; i++) { inner.push(at(i, 4.6)); outer.push(at(i, 5.15)); }
    for (let i = 0; i < m; i++) {
      const [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]];
      const U = ([x, z], y) => [x, y, z];
      const E = detail > 1 ? 0.07 : 0;
      const mix = (p, q) => [p[0] + (q[0] - p[0]) * (E / 0.55), p[1] + (q[1] - p[1]) * (E / 0.55)];
      quad4(out, 'wall', U(a, -0.2), U(b, -0.2), U(b, H - E), U(a, H - E), ADOBE);
      quad4(out, 'wall', U(c, -0.2), U(d, -0.2), U(d, H - E), U(c, H - E), ADOBE);
      const [a2, b2, c2, d2] = [mix(a, d), mix(b, c), mix(c, b), mix(d, a)];
      if (E) { quad4(out, 'wall', U(a, H - E), U(b, H - E), U(b2, H), U(a2, H), ADOBE); quad4(out, 'wall', U(c, H - E), U(d, H - E), U(d2, H), U(c2, H), ADOBE); }
      quad4(out, 'wall', U(a2, H), U(b2, H), U(c2, H), U(d2, H), ADOBE);
    }
    for (const [p, q] of [[inner[0], outer[0]], [outer[m], inner[m]]]) quad4(out, 'wall', [p[0], -0.2, p[1]], [q[0], -0.2, q[1]], [q[0], H - 0.04, q[1]], [p[0], H - 0.04, p[1]], ADOBE);
  }
}

function build(out, detail) {
  nave(out, detail);
  tower(out, detail);
  convento(out, detail);
  forecourt(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const LAYERS = { over: OVER };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), LAYERS);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), LAYERS);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), LAYERS);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), LAYERS);
