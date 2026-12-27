/**
 * Cathedral of the Madeleine, Salt Lake City (Carl M. Neuhausen and Bernard O. Mecklenburg, 1900-1909): a sandstone
 * church with two square towers crowned by gables and round turrets, a rose window over a triple gabled porch, a steep
 * metal roof with a flèche at the crossing, short transepts and a polygonal apse on the uphill side.
 *
 * Frame (footprint.json): the origin is the middle of the front on the mapped axis, +Z looks south down the front
 * stairs and +X is east. The plan is the mapped one; heights come from one photograph solved against the mapped plan.
 * y = 0 is the pavement by the west tower; the ground rises 6.5 m to the apse, so the rear walls stand in the slope.
 * Four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const STONE = rgb('b8a794'),
  MAUVE = rgb('a69185'),
  TRIM = rgb('c0ae98'),
  LIGHT = rgb('d0c4ae'),
  DEEP = rgb('8f7f70'),
  STEP = rgb('9d8c7e');
const ROOF = rgb('737e79'),
  COPPER = rgb('728a80'),
  LEAD = rgb('4c5354'),
  FLAT = rgb('b5b0a6');
const GLASS = rgb('4e5a62'),
  ROSE = rgb('7d9097'),
  LOUVRE = rgb('3d3c3c'),
  FRAME = rgb('a89b88'),
  DOOR = rgb('6d4c35'),
  IRON = rgb('3a3937');
const OVER = ['trim', 'glass'];

const FLOOR = 3.9, // church floor and porch
  C1 = 7.6, // course under the small arcades
  C2 = 14.5, // course of gablets
  C3 = 24.6, // course under the blind arcade
  SILL = 28.3, // foot of the belfry openings
  C4 = 39.4, // corbelled course
  EAVE = 18.6,
  RIDGE = 33;
const TX = [7.7, 15.4], // towers
  TZ = [-16.8, -8.2],
  FZ = -10.2, // front of the nave
  NX = 11.6, // nave walls
  WZ = -38.4, // transepts
  EZ = -53.7,
  WX = 15;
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

/** The curve of an opening's head from left to right as [du, dy] above its springing line. */
function headOf(half, head, rise, n) {
  if (head === 'flat') return [[-half, 0], [half, 0]];
  if (head === 'pointed') return pointedArch(half, rise, Math.max(1, Math.round(n / 2)));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    pts.push([half * Math.cos(a), (rise ?? half) * Math.sin(a)]);
  }
  pts[0] = [-half, 0];
  pts[n] = [half, 0];
  return pts;
}

/** An arched opening: pane, surround, and bars; `h` is the whole height with its head. */
function arched(out, F, u, y, w, h, detail, { head = 'round', rise, frame = FRAME, glass = GLASS, slot = 'trim', edge = 0.2, proud = 0.16, bars = 2, fanBars = 0, pane = 'glass', sill = true } = {}) {
  const half = w / 2,
    r = rise ?? half,
    n = [3, 4, 8, 12][detail],
    s = y + h - r;
  const pts = headOf(half, head, r, n).map(([a, b]) => [u + a, s + b]);
  const ring = [[u - half, y], [u + half, y], ...pts.slice().reverse()].filter((p, i, all) => { const q = all[(i || all.length) - 1]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-6; });
  fan(out, pane, ring.map(([a, b]) => F.P(a, b, detail < 2 ? 0.12 : 0.05)), glass);
  if (detail < 2 || edge <= 0) return;
  const k = (half + edge) / half,
    q = (r + edge) / r;
  const wide = pts.map(([a, b]) => [u + (a - u) * k, s + (b - s) * q]);
  const inn = [[u - half, y], ...pts, [u + half, y]],
    outer = [[u - half - edge, y], ...wide, [u + half + edge, y]];
  for (let i = 0; i + 1 < inn.length; i++) {
    const [a, b, c, e] = [outer[i], inn[i], inn[i + 1], outer[i + 1]];
    if (Math.hypot(b[0] - c[0], b[1] - c[1]) < 1e-6) continue;
    quad4(out, slot, F.P(...a, proud), F.P(...b, proud), F.P(...c, proud), F.P(...e, proud), frame);
    if (detail === 3) {
      quad4(out, slot, F.P(...e, 0), F.P(...a, 0), F.P(...a, proud), F.P(...e, proud), frame);
      quad4(out, slot, F.P(...b, 0), F.P(...c, 0), F.P(...c, proud), F.P(...b, proud), frame);
    }
  }
  if (sill) fbox(out, slot, F, u - half - edge, u + half + edge, y - edge * 0.8, y, 0, proud + 0.05, frame, { bottom: true });
  const t = detail === 3 ? 0.05 : 0.08;
  for (let i = 1; i <= bars; i++) {
    const a = u - half + (w * i) / (bars + 1);
    flat(out, slot, F, a - t, a + t, y, s, 0.1, frame);
  }
  if (bars > 0 && head !== 'flat') flat(out, slot, F, u - half, u + half, s - t, s + t, 0.11, frame);
  if (detail === 3)
    for (let i = 1; i <= fanBars; i++) {
      const a = Math.PI - (i / (fanBars + 1)) * Math.PI,
        [c, e] = [Math.cos(a), Math.sin(a)],
        [p, m] = [e * 0.035, c * 0.035];
      const at = (z, side) => F.P(u + c * half * z + side * p, s + e * r * z - side * m, 0.1);
      quad4(out, slot, at(0.2, 1), at(0.97, 1), at(0.97, -1), at(0.2, -1), frame);
    }
}

/** A solid gabled block on facade F: u0..u1 wide, from d = d0 back to d1 (d1 < d0), eaves y1, ridge y2. */
function gabled(out, F, u0, u1, y0, y1, y2, d0, d1, { wall, wallColor, roof, roofColor, trim, trimColor, over = 0.3, thick = 0.18 }) {
  const m = (u0 + u1) / 2,
    half = (u1 - u0) / 2;
  flat(out, wall, F, u0, u1, y0, y1, d0, wallColor);
  tri(out, wall, F.P(u0, y1, d0), F.P(u1, y1, d0), F.P(m, y2, d0), wallColor);
  quad4(out, wall, F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), wallColor);
  quad4(out, wall, F.P(u0, y0, d1), F.P(u0, y0, d0), F.P(u0, y1, d0), F.P(u0, y1, d1), wallColor);
  const k = (y2 - y1) / half,
    e = half + over,
    f = d0 + over;
  for (const s of [-1, 1]) {
    const lo = (d) => F.P(m + s * e, y1 - over * k + thick, d),
      hi = (d) => F.P(m, y2 + thick, d),
      loB = (d) => F.P(m + s * e, y1 - over * k, d),
      hiB = (d) => F.P(m, y2, d);
    const put = (sl, c, ...p) => quad4(out, sl, ...(s > 0 ? p : p.reverse()), c);
    put(roof, roofColor, lo(f), lo(d1), hi(d1), hi(f));
    put(trim, trimColor, loB(f), lo(f), hi(f), hiB(f));
    put(trim, trimColor, loB(d1), lo(d1), lo(f), loB(f));
    put(trim, trimColor, hiB(f), hiB(d1), loB(d1), loB(f));
  }
}

/** A round column with a square plinth and capital block. */
function column(out, slot, [x, z], y0, y1, r, detail, color, { cap = r * 0.55, base = r * 0.6, sides = [4, 5, 8, 14][detail], taper = 0.86 } = {}) {
  if (detail < 2) return lathe(out, slot, [x, z], [[y0, r, r], [y1, r * taper, r * taper]], sides, color, { capTop: false, rotation: Math.PI / sides });
  const p = r * 1.32;
  abox(out, slot, [x - p, y0, z - p], [x + p, y0 + base, z + p], color, { bottom: false });
  lathe(out, slot, [x, z], detail === 3 ? [[y0 + base, r * 1.18, r * 1.18], [y0 + base * 1.5, r * 1.18, r * 1.18], [y0 + base * 1.8, r, r], [y1 - cap * 1.7, r * taper, r * taper], [y1 - cap * 1.5, r * 1.02, r * 1.02], [y1 - cap, r * 1.2, r * 1.2]] : [[y0 + base, r, r], [y1 - cap, r * taper, r * taper]], sides, color, { capTop: false });
  abox(out, slot, [x - p, y1 - cap, z - p], [x + p, y1, z + p], color);
}

/** Solid steps falling outward from y1 at d0 to y0 over `run`. */
function steps(out, slot, F, u0, u1, y0, y1, d0, run, detail, color, { rise = 0.16, foot = -1.2, back = 0.3 } = {}) {
  const real = Math.max(2, Math.round((y1 - y0) / rise));
  const n = detail === 3 ? real : detail === 2 ? Math.max(2, Math.round(real / 2)) : detail === 1 ? Math.min(3, real) : 1;
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * i) / n - (n === 1 ? (y1 - y0) / 2 : 0);
    fbox(out, slot, F, u0, u1, foot, y, i ? d0 + (run * i) / n - 0.02 : d0 - back, d0 + (run * (i + 1)) / n, color);
  }
}

/** Small blocks under a cornice. */
function modillions(out, slot, F, u0, u1, y0, y1, d0, d1, step, detail, color, width = 0.24) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / (detail === 3 ? step : step * 2)));
  const w = detail === 3 ? width / 2 : width * 0.8;
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    fbox(out, slot, F, u - w, u + w, y0, y1, d0, d1, color, { bottom: true });
  }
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

/** A strip along a path whose section is [[out, y], ...], counterclockwise from its lower wall edge. */
function strip(out, slot, path, section, color, { closed = false, ends = true } = {}) {
  const lines = section.map(([d]) => moved(path, d, closed)),
    count = closed ? path.length : path.length - 1;
  const P = (s, i) => [lines[s][i % path.length][0], section[s][1], lines[s][i % path.length][1]];
  for (let i = 0; i < count; i++)
    for (let s = 0; s + 1 < section.length; s++) quad4(out, slot, P(s, i), P(s, i + 1), P(s + 1, i + 1), P(s + 1, i), color);
  if (closed || !ends) return;
  const e = path.length - 1;
  fan(out, slot, section.map((_, s) => P(s, 0)).reverse(), color);
  fan(out, slot, section.map((_, s) => P(s, e)), color);
}

/** An upright disc or part of one on facade F: a prism from d0 out to d1, `from`..`to` in turns counterclockwise from +u. */
function disc(out, slot, F, u, y, r, d0, d1, n, color, { ry = r, from = 0, to = 1 } = {}) {
  const pts = [],
    whole = to - from > 0.999;
  for (let i = 0; i < n + (whole ? 0 : 1); i++) {
    const a = (from + ((to - from) * i) / n) * Math.PI * 2;
    pts.push([u + r * Math.cos(a), y + ry * Math.sin(a)]);
  }
  fan(out, slot, pts.map(([a, b]) => F.P(a, b, d1)), color);
  fan(out, slot, pts.map(([a, b]) => F.P(a, b, d0)).reverse(), color);
  for (let i = 0; i < pts.length; i++) {
    const [p, q] = [pts[i], pts[(i + 1) % pts.length]];
    quad4(out, slot, F.P(...p, d0), F.P(...q, d0), F.P(...q, d1), F.P(...p, d1), color);
  }
}

/** The face of a wall at depth d1 with a round-headed way through it, its sides running back to d0. `top` may slope. */
function archway(out, slot, F, u0, u1, y0, top, u, half, spring, d0, d1, n, color, { rise = half, through = color } = {}) {
  const T = typeof top === 'function' ? top : () => top;
  quad4(out, slot, F.P(u0, y0, d1), F.P(u - half, y0, d1), F.P(u - half, T(u - half), d1), F.P(u0, T(u0), d1), color);
  quad4(out, slot, F.P(u + half, y0, d1), F.P(u1, y0, d1), F.P(u1, T(u1), d1), F.P(u + half, T(u + half), d1), color);
  const p = headOf(half, 'round', rise, n).map(([a, b]) => [u + a, spring + b]);
  for (let i = 0; i < n; i++) {
    const [a, b] = [p[i], p[i + 1]];
    quad4(out, slot, F.P(...a, d1), F.P(...b, d1), F.P(b[0], T(b[0]), d1), F.P(a[0], T(a[0]), d1), color);
    quad4(out, slot, F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), through);
  }
  quad4(out, slot, F.P(u - half, y0, d1), F.P(u - half, y0, d0), F.P(u - half, spring, d0), F.P(u - half, spring, d1), through);
  quad4(out, slot, F.P(u + half, y0, d0), F.P(u + half, y0, d1), F.P(u + half, spring, d1), F.P(u + half, spring, d0), through);
}

/** Stepped arch orders round an opening: ring i lies at depth ds[i] between rs[i] and rs[i + 1], then steps back to ds[i + 1]. */
function orders(out, slot, F, u, y0, spring, rs, ds, n, color, { wall = null, legs = true } = {}) {
  const line = (r) => { const p = headOf(r, 'round', r, n).map(([a, b]) => [u + a, spring + b]); return legs ? [[u - r, y0], ...p, [u + r, y0]] : p; };
  const all = rs.map(line);
  const side = (p, a, b, flipped) => {
    for (let i = 0; i + 1 < p.length; i++) {
      const q = [F.P(...p[i], a), F.P(...p[i + 1], a), F.P(...p[i + 1], b), F.P(...p[i], b)];
      quad4(out, slot, ...(flipped ? q.reverse() : q), color);
    }
  };
  if (wall !== null) side(all[0], wall, ds[0], true);
  for (let k = 0; k + 1 < rs.length; k++) {
    const [o, m] = [all[k], all[k + 1]];
    for (let i = 0; i + 1 < o.length; i++) quad4(out, slot, F.P(...o[i], ds[k]), F.P(...m[i], ds[k]), F.P(...m[i + 1], ds[k]), F.P(...o[i + 1], ds[k]), color);
    if (ds[k + 1] !== undefined) side(m, ds[k + 1], ds[k]);
  }
}

const rect = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
const faces = (x0, x1, z0, z1) => rect(x0, x1, z0, z1).map((p, i, r) => wallFace(p, r[(i + 1) % 4]));

/** A small gable leaning on a wall. */
function gablet(out, F, u, w, y0, y1, d0, d1, color = LIGHT) {
  const a = [F.P(u - w / 2, y0, d1), F.P(u + w / 2, y0, d1), F.P(u, y1, d1)],
    b = [F.P(u - w / 2, y0, d0), F.P(u + w / 2, y0, d0), F.P(u, y1, d0)];
  tri(out, 'trim', ...a, color);
  quad4(out, 'trim', a[1], b[1], b[2], a[2], color);
  quad4(out, 'trim', b[0], a[0], a[2], b[2], color);
  quad4(out, 'trim', b[0], b[1], a[1], a[0], color);
}
/** One face of a tower from the small arcade to the blind arcade. */
function shaftFace(out, F, detail, low) {
  const m = F.length / 2;
  if (low) {
    if (detail > 1) for (const s of [-1, 0, 1]) arched(out, F, m + s * 1.15, 8.1, 0.75, 1.85, detail, { frame: TRIM, edge: 0.14, bars: 0, proud: 0.14 });
    // Niche with its shelf, two columns and gabled hood.
    if (detail > 0) flat(out, detail > 1 ? 'trim' : 'glass', F, m - 0.75, m + 0.75, 10.9, 13.2, 0.06, detail > 1 ? DEEP : GLASS);
    if (detail > 1) {
      fbox(out, 'trim', F, m - 1.5, m + 1.5, 10.4, 10.9, 0, 1, TRIM, { bottom: true });
      fbox(out, 'trim', F, m - 1.1, m + 1.1, 9.95, 10.45, 0, 0.6, TRIM, { bottom: true });
      for (const s of [-1, 1]) {
        const [x, , z] = F.P(m + s * 0.95, 0, 0.62);
        column(out, 'trim', [x, z], 10.9, 13.25, 0.19, detail, TRIM);
        fbox(out, 'trim', F, m + s * 0.95 - 0.32, m + s * 0.95 + 0.32, 13.2, 13.7, -0.1, 0.95, TRIM, { bottom: true });
      }
      const D = 0.98;
      for (const s of [-1, 1]) {
        const q = [F.P(m + s * 1.55, 13.25, D), F.P(m + s * 0.63, 13.25, D), F.P(m, 14.35, D), F.P(m, 15.5, D)],
          b = [F.P(m + s * 1.55, 13.25, 0), F.P(m + s * 0.63, 13.25, 0), F.P(m, 14.35, 0), F.P(m, 15.5, 0)];
        const put = (...p) => quad4(out, 'trim', ...(s > 0 ? p : p.reverse()), LIGHT);
        put(q[1], q[0], q[3], q[2]);
        put(q[0], b[0], b[3], q[3]);
        put(b[1], q[1], q[2], b[2]);
        put(b[0], q[0], q[1], b[1]);
      }
    }
    for (const s of [-1, 1]) {
      if (detail < 2) flat(out, 'glass', F, m + s * 1.12 - 0.62, m + s * 1.12 + 0.62, 16.2, 22.4, 0.14, GLASS);
      else {
        arched(out, F, m + s * 1.12, 16.1, 1.3, 6.4, detail, { frame: TRIM, edge: 0.3, proud: 0.22, bars: 1, glass: GLASS });
        if (detail === 3) {
          flat(out, 'trim', F, m + s * 1.12 - 0.65, m + s * 1.12 + 0.65, 19.7, 19.95, 0.13, TRIM);
          disc(out, 'trim', F, m + s * 1.12, 22, 0.3, 0.05, 0.16, 10, TRIM);
        }
      }
    }
  }
  // Blind arcade.
  if (detail > 0) flat(out, 'trim', F, 1.35, F.length - 1.35, 25.2, 27.5, 0.05, detail > 1 ? DEEP : MAUVE);
  if (detail > 1) {
    const n = 7,
      a = 1.35,
      w = (F.length - 2.7) / n;
    fbox(out, 'trim', F, a, F.length - a, 27.1, 27.65, 0, 0.3, MAUVE, { bottom: true });
    for (let i = 0; i <= n; i++) {
      fbox(out, 'trim', F, a + w * i - 0.1, a + w * i + 0.1, 25.1, 26.7, 0, 0.26, TRIM);
      if (detail === 3) fbox(out, 'trim', F, a + w * i - 0.19, a + w * i + 0.19, 26.65, 27.15, 0, 0.32, TRIM, { bottom: true });
    }
  }
  // Belfry opening: three orders, louvres, two columns and the ring above them.
  const s0 = 34.6;
  if (detail < 2) return flat(out, 'glass', F, m - 1.3, m + 1.3, SILL + 0.2, detail ? 35.9 : 35.5, 0.14, LOUVRE);
  arched(out, F, m, SILL + 0.1, 3.1, s0 + 1.55 - SILL - 0.1, detail, { edge: 0, glass: LOUVRE, bars: 0 });
  orders(out, 'trim', F, m, SILL + 0.1, s0, detail === 3 ? [2.35, 1.95, 1.55] : [2.3, 1.55], detail === 3 ? [0.32, 0.2, 0.05] : [0.26, 0.05], detail === 3 ? 14 : 8, MAUVE, { wall: 0 });
  for (const t of [-1, 1]) {
    fbox(out, 'trim', F, m + t * 0.5 - 0.15, m + t * 0.5 + 0.15, SILL + 0.1, 33.6, 0, 0.24, TRIM);
    if (detail === 3) fbox(out, 'trim', F, m + t * 0.5 - 0.26, m + t * 0.5 + 0.26, 33.2, 33.85, 0, 0.32, TRIM, { bottom: true });
  }
  fbox(out, 'trim', F, m - 1.55, m + 1.55, 33.8, 34.15, 0, 0.18, MAUVE, { bottom: true });
  if (detail === 3) for (let y = SILL + 0.5; y < 35.6; y += 0.42) flat(out, 'trim', F, m - (y > 34.6 ? 1.15 : 1.5), m + (y > 34.6 ? 1.15 : 1.5), y, y + 0.12, 0.09, DEEP);
}
/** The open gable at the top of each face with its two pinnacles. */
function crown(out, F, detail) {
  const m = F.length / 2,
    h = 1.55,
    y0 = 41,
    y1 = 45,
    top = 48.6;
  const ring = [[m - h, y0], [m + h, y0], [m + h, y1], [m, top], [m - h, y1]];
  fan(out, 'stone', ring.map(([a, b]) => F.P(a, b, 0.05)), MAUVE);
  fan(out, 'stone', ring.map(([a, b]) => F.P(a, b, -0.6)).reverse(), MAUVE);
  for (let i = 1; i < 5; i++) quad4(out, 'trim', F.P(...ring[i], 0.05), F.P(...ring[i], -0.6), F.P(...ring[(i + 1) % 5], -0.6), F.P(...ring[(i + 1) % 5], 0.05), LIGHT);
  if (detail === 0) return;
  if (detail === 1) return flat(out, 'glass', F, m - 0.55, m + 0.55, 41.9, 45.2, 0.2, LOUVRE);
  arched(out, F, m, 41.7, 1.3, 3.9, detail, { frame: TRIM, edge: 0.32, proud: 0.26, bars: 1, glass: LOUVRE });
  const k = (top - y1) / h;
  for (const s of [-1, 1]) {
    // Coping of the gable and pinnacle beside it.
    const a = [m + s * (h + 0.25), y1 - 0.25 * k],
      b = [m, top];
    const put = (...p) => quad4(out, 'trim', ...(s > 0 ? p : p.reverse()), LIGHT);
    put(F.P(...a, 0.22), F.P(a[0], a[1] + 0.5, 0.22), F.P(b[0], b[1] + 0.5, 0.22), F.P(...b, 0.22));
    put(F.P(a[0], a[1] + 0.5, 0.22), F.P(a[0], a[1] + 0.5, -0.7), F.P(b[0], b[1] + 0.5, -0.7), F.P(b[0], b[1] + 0.5, 0.22));
    put(F.P(a[0], a[1] + 0.5, -0.7), F.P(...a, -0.7), F.P(...b, -0.7), F.P(b[0], b[1] + 0.5, -0.7));
    put(F.P(...a, -0.7), F.P(...a, 0.22), F.P(...b, 0.22), F.P(...b, -0.7));
    put(F.P(...a, -0.7), F.P(a[0], a[1] + 0.5, -0.7), F.P(a[0], a[1] + 0.5, 0.22), F.P(...a, 0.22));
    const u = m + s * (h + 0.05);
    fbox(out, 'trim', F, u - 0.27, u + 0.27, 38.7, 45.2, -0.3, 0.42, MAUVE, { bottom: true });
    fbox(out, 'trim', F, u - 0.34, u + 0.34, 45.1, 45.4, -0.36, 0.48, LIGHT, { bottom: true });
    const [x, , z] = F.P(u, 0, 0.06);
    lathe(out, 'trim', [x, z], [[45.35, 0.42, 0.42], [46.4, 0.1, 0.1], [46.7, 0.1, 0.1]], 4, LIGHT, { rotation: Math.PI / 4 });
  }
  const [x, , z] = F.P(m, 0, -0.25);
  lathe(out, 'trim', [x, z], [[top + 0.2, 0.32, 0.32], [top + 1, 0.18, 0.18], [top + 1.2, 0.24, 0.24], [top + 1.35, 0, 0]], 4, LIGHT, { rotation: Math.PI / 4 });
}
/** A tower; `side` is -1 for the west one. */
function bell(out, side, detail) {
  const [x0, x1] = side < 0 ? [-TX[1], -TX[0]] : TX,
    [z0, z1] = TZ;
  const box = (d) => [x0 + d, x1 - d, z0 + d, z1 - d];
  if (detail === 0) extrude(out, 'stone', rect(x0, x1, z0, z1), -3, 36, STONE, {});
  else extrude(out, 'stone', rect(...box(0.4)), -3, C3 + 0.1, STONE, {});
  extrude(out, 'stone', rect(...box(detail ? 0.55 : 0.25)), detail ? C3 : 35.9, 41, MAUVE, { topSlot: 'roof', topColor: FLAT });
  if (detail === 0) for (const F of faces(...box(0))) flat(out, 'trim', F, 0, F.length, C3, 27.6, 0.12, MAUVE);
  const sides = faces(...box(detail ? 0.4 : 0)),
    high = faces(...box(detail ? 0.55 : 0));
  const outer = side < 0 ? 3 : 1;
  sides.forEach((F, i) => {
    const low = i === 0 || i === outer;
    shaftFace(out, { ...high[i], P: (u, y, d = 0) => (y > C3 ? high[i].P(detail ? u - 0.15 : u, y, d) : F.P(u, y, d)), length: F.length }, detail, low);
    if (!low || detail === 0) return;
    const m = F.length / 2;
    if (i === outer) for (const s of [-1, 0, 1]) sash(out, F, m + s * 1.5, 0.95, 0.85, 1.95, detail, { frame: TRIM, glass: GLASS, nx: 1, ny: 1 });
    else if (side < 0) arched(out, F, m, 0.05, 1.5, 2.9, detail, { frame: TRIM, edge: 0.35, bars: 0, pane: detail > 1 ? 'trim' : 'glass', glass: detail > 1 ? LIGHT : GLASS, sill: false });
    if (detail === 3)
      for (let i2 = 0; i2 < 9; i2++) {
        const u = 1.9 + ((F.length - 3.8) * i2) / 8;
        fbox(out, 'trim', F, u - 0.13, u + 0.13, 6.75, 7.35, 0, 0.26, TRIM, { bottom: true });
      }
    if (detail === 3) modillions(out, 'trim', F, 1.7, F.length - 1.7, 13.85, 14.3, 0, 0.34, 0.5, detail, TRIM, 0.24);
  });
  // Clasping buttresses, narrower stage by stage.
  if (detail > 0)
    for (const sx of [0, 1])
      for (const sz of [0, 1]) {
        const at = (w, d, y0, y1, color, bottom) => {
          const [a, b] = sx ? [x1 - d - w, x1 - d] : [x0 + d, x0 + d + w],
            [c, e] = sz ? [z1 - d - w, z1 - d] : [z0 + d, z0 + d + w];
          abox(out, 'stone', [a, y0, c], [b, y1, e], color, { bottom });
        };
        const inner = side < 0 ? sx === 1 : sx === 0;
        at(2, -0.15, -3, 4, STONE, false);
        at(1.95, 0, 3.9, C1, STONE, false);
        at(1.7, 0.08, C1 - 0.1, C2, STONE, false);
        at(1.7, 0.16, C2 - 0.1, C3, detail > 1 ? STONE : MAUVE, false);
        at(1.55, 0.24, C3 - 0.1, 32.7, MAUVE, false);
        at(1.35, 0.4, 32.6, 36, MAUVE, false);
        if (detail > 1) {
          const G = faces(...box(0.05));
          for (const [i, u] of [[0, sx ? G[0].length - 0.9 : 0.9], [2, sx ? 0.9 : G[0].length - 0.9], [1, sz ? 0.9 : G[1].length - 0.9], [3, sz ? G[1].length - 0.9 : 0.9]]) {
            if ((i === 0) !== (sz === 1) && (i === 0 || i === 2)) continue;
            if ((i === 1 && !sx) || (i === 3 && sx)) continue;
            const F = G[i],
              hid = (inner && i === (side < 0 ? 1 : 3)) || i === 2;
            if (!hid) gablet(out, F, u, 1.75, 13.6, 14.95, -0.3, 0.12);
            gablet(out, F, u, 1.6, 32.1, 33.6, -0.5, 0);
            gablet(out, F, u + (u < 2 ? 0.1 : -0.1), 1.3, 35.6, 36.8, -0.8, -0.15);
            if (detail === 3 && !hid) for (const t of [-0.42, 0.42]) fbox(out, 'trim', F, u + t - 0.07, u + t + 0.07, 8.2, 13.2, -0.1, 0.06, TRIM, { bottom: true });
            if (detail === 3) for (const t of [-0.35, 0.35]) fbox(out, 'trim', F, u + t - 0.06, u + t + 0.06, 25.3, 31.6, -0.3, -0.1, TRIM, { bottom: true });
          }
        }
      }
  // Courses.
  if (detail > 0) {
    const r = outwardRing(rect(x0, x1, z0, z1)),
      band = (y, h, d, back = 0.45) => strip(out, 'trim', r, detail === 1 ? [[-back, y], [d, y], [d, y + h], [-back, y + h]] : [[-back, y - 0.1], [d, y], [d, y + h * 0.6], [-back, y + h * 1.5]], TRIM, { closed: true });
    band(3.85, 0.4, 0.28);
    band(C1 - 0.1, 0.4, 0.16);
    band(C3, 0.35, 0);
    if (detail > 1) band(C2, 0.3, 0.02);
    band(SILL - 0.5, 0.4, -0.2, 0.7);
    band(C4, 0.35, -0.12, 0.7);
    if (detail === 3) for (const F of high) modillions(out, 'trim', F, 1.6, F.length - 1.6, 38.7, 39.35, 0, 0.36, 0.45, detail, TRIM, 0.24);
    if (detail === 3) for (const F of high) modillions(out, 'trim', F, 1.38, F.length - 1.38, 38.2, 38.75, 0, 0.2, 0.45, detail, MAUVE, 0.24);
  }
  // Parapet, gables, corner turrets.
  const top = box(0.5),
    P = faces(...top);
  for (const F of P) {
    fbox(out, 'stone', F, 0.6, F.length - 0.6, 40.8, 42.9, -0.5, 0, MAUVE);
    if (detail > 1) fbox(out, 'trim', F, 0.9, F.length - 0.9, 42.85, 43.15, -0.6, 0.12, LIGHT, { bottom: true });
    crown(out, F, detail);
  }
  const n = [4, 6, 8, 12][detail];
  for (const x of [x0 + 1.05, x1 - 1.05])
    for (const z of [z0 + 1.05, z1 - 1.05]) {
      const rot = detail === 0 ? Math.PI / 4 : 0,
        k = detail === 0 ? 1.25 : 1;
      lathe(out, 'stone', [x, z], [[35.4, 0.92 * k, 0.92 * k], [43.7, 0.92 * k, 0.92 * k]], n, MAUVE, { capTop: false, rotation: rot });
      if (detail < 2) {
        lathe(out, 'trim', [x, z], [[43.6, 1.2, 1.2], [44.1, 1.2, 1.2], [46.7, 0.12, 0.12]].slice(detail ? 0 : 1), n, LIGHT, { capBottom: true, rotation: rot });
        continue;
      }
      const cone = detail === 3 ? [0.95, 0.75, 0.56, 0.38].flatMap((r, i) => [[44.15 + i * 0.45, r, r], [44.55 + i * 0.45, r * 0.86, r * 0.86]]) : [[44.15, 0.95, 0.95], [45.9, 0.25, 0.25]];
      lathe(out, 'trim', [x, z], [[43.6, 0.95, 0.95], [43.85, 1.2, 1.2], [44.1, 1.2, 1.2], ...cone, [46.1, 0.12, 0.12], [46.7, 0.1, 0.1], [46.85, 0.34, 0.34], [47.1, 0.34, 0.34], [47.25, 0.1, 0.1]], n, LIGHT, {});
      if (detail === 3) lathe(out, 'trim', [x, z], [[39.3, 0.93, 0.93], [39.45, 1.04, 1.04], [39.6, 1.04, 1.04], [39.8, 0.93, 0.93]], n, TRIM, { capTop: false });
      // Gargoyle leaning out sideways from the corner.
      const s = x < (x0 + x1) / 2 ? -1 : 1;
      const lo = [x + s * 0.6, 38.35, z],
        hi = [x + s * 2.35, 38.3, z];
      beam(out, 'trim', lo, hi, 0.4, 0.4, DEEP);
      if (detail === 3) {
        beam(out, 'trim', [x + s * 1.5, 38.6, z], [x + s * 2.7, 38.15, z], 0.26, 0.3, DEEP);
        beam(out, 'trim', [x + s * 0.9, 38.75, z], [x + s * 1.6, 38.7, z], 0.7, 0.14, DEEP);
      }
    }
}

/** The rose window: a glass wheel with twelve petals under a stepped arch. */
function rose(out, F, u, y, R, detail) {
  const n = [8, 12, 24, 36][detail];
  if (detail < 2) return disc(out, 'glass', F, u, y, R, 0, 0.16, n, ROSE);
  fan(out, 'glass', Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return F.P(u + R * Math.cos(a), y + R * Math.sin(a), 0.05); }), ROSE);
  const ring = (r0, r1, d0, d1, color) => {
    for (let i = 0; i < n; i++) {
      const p = [i, i + 1].map((j) => { const a = (j / n) * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
      const at = (q, r, d) => F.P(u + r * q[0], y + r * q[1], d);
      quad4(out, 'trim', at(p[0], r0, d1), at(p[0], r1, d1), at(p[1], r1, d1), at(p[1], r0, d1), color);
      quad4(out, 'trim', at(p[0], r1, d0), at(p[1], r1, d0), at(p[1], r1, d1), at(p[0], r1, d1), color);
      quad4(out, 'trim', at(p[1], r0, d0), at(p[0], r0, d0), at(p[0], r0, d1), at(p[1], r0, d1), color);
    }
  };
  ring(R - 0.08, R + 0.5, 0, 0.3, TRIM);
  ring(0.55, 0.85, 0, 0.2, TRIM);
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (r, w, d) => F.P(u + c * r - s * w, y + s * r + c * w, d);
    for (const [w, d] of [[0.09, 0.18]]) {
      quad4(out, 'trim', at(0.8, -w, d), at(R, -w * 1.4, d), at(R, w * 1.4, d), at(0.8, w, d), TRIM);
      if (detail === 3) {
        quad4(out, 'trim', at(0.8, w, 0), at(0.8, w, d), at(R, w * 1.4, d), at(R, w * 1.4, 0), TRIM);
        quad4(out, 'trim', at(0.8, -w, d), at(0.8, -w, 0), at(R, -w * 1.4, 0), at(R, -w * 1.4, d), TRIM);
      }
    }
    if (detail === 3) {
      // Round heads of the petals.
      const b = (i / 12) * Math.PI * 2,
        m = 6,
        r1 = (R * Math.sin(Math.PI / 12)) / (1 + Math.sin(Math.PI / 12)),
        rc = R - r1;
      const pt = (r, v, d) => { const [x, w] = [rc + r * Math.cos(v), r * Math.sin(v)]; return F.P(u + Math.cos(b) * x - Math.sin(b) * w, y + Math.sin(b) * x + Math.cos(b) * w, d); };
      for (let j = 0; j < m; j++) {
        const [v, z] = [j, j + 1].map((k) => -Math.PI * 0.56 + (k / m) * Math.PI * 1.12);
        quad4(out, 'trim', pt(r1 - 0.13, v, 0.15), pt(r1 + 0.02, v, 0.15), pt(r1 + 0.02, z, 0.15), pt(r1 - 0.13, z, 0.15), TRIM);
        quad4(out, 'trim', pt(r1 - 0.13, z, 0.02), pt(r1 - 0.13, v, 0.02), pt(r1 - 0.13, v, 0.15), pt(r1 - 0.13, z, 0.15), TRIM);
      }
    }
  }
}

/** The front between the towers and the triple porch before it. */
function front(out, detail) {
  const F = wallFace([-NX, FZ], [NX, FZ]),
    m = NX;
  rose(out, F, m, 17.4, 3.25, detail);
  if (detail > 1) orders(out, 'trim', F, m, 13, 17.4, detail === 3 ? [5.05, 4.65, 4.25, 3.9] : [5.05, 4.2], detail === 3 ? [0.42, 0.3, 0.16, 0] : [0.34, 0], detail === 3 ? 20 : 12, TRIM, { wall: 0 });
  for (const [u, h] of [[-1.35, 2.3], [0, 3.1], [1.35, 2.3]]) {
    if (detail === 0) continue;
    arched(out, F, m + u, 25.4, 0.9, h, detail, { frame: TRIM, edge: 0.22, bars: 0, sill: false, glass: GLASS });
  }
  if (detail > 1) fbox(out, 'trim', F, m - 2.4, m + 2.4, 24.95, 25.35, 0, 0.35, LIGHT, { bottom: true });
  const k = (RIDGE - EAVE) / NX;
  if (detail === 3)
    for (const s of [-1, 1])
      for (let i = 1; i < 11; i++) {
        const u = i * 0.72;
        fbox(out, 'trim', F, m + s * u - 0.12, m + s * u + 0.12, RIDGE - u * k - 1.35, RIDGE - u * k - 0.35, 0, 0.24, TRIM, { bottom: true });
      }
  if (detail > 1) {
    fbox(out, 'trim', F, m - 7.6, m + 7.6, 12.9, 13.2, 0, 0.3, TRIM, { bottom: true });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) arched(out, F, m + s * (4 + i * 0.95), 11, 0.6, 1.6, detail, { frame: TRIM, edge: 0.12, bars: 0, sill: false, glass: DEEP, pane: 'trim' });
  }
  // Cross on the gable.
  if (detail > 0) {
    fbox(out, 'trim', F, m - 0.32, m + 0.32, RIDGE + 0.6, RIDGE + 1.7, -0.5, 0.35, LIGHT);
    fbox(out, 'trim', F, m - 0.15, m + 0.15, RIDGE + 1.6, RIDGE + 3.6, -0.2, 0.1, LIGHT);
    fbox(out, 'trim', F, m - 0.62, m + 0.62, RIDGE + 2.65, RIDGE + 2.95, -0.2, 0.1, LIGHT, { bottom: true });
  }
  // Porch.
  const bays = [[0, 4.1, -7, 8, 14.1, 3, 6.9, [3, 2.5, 2], [0, -0.45, -0.9, -1.35]], [-5.85, 1.75, -7.55, 7.7, 10.5, 1.3, 6.8, [1.3, 1, 0.8], [0, -0.35, -0.7, -1.1]], [5.85, 1.75, -7.55, 7.7, 10.5, 1.3, 6.8, [1.3, 1, 0.8], [0, -0.35, -0.7, -1.1]]];
  for (const [x, h, z, y1, y2, half, spring, rs, ds] of bays) {
    const G = wallFace([x - h, z], [x + h, z]),
      kk = (y2 - y1) / h,
      topY = (u) => y2 - Math.abs(u - h) * kk;
    if (detail < 2) {
      abox(out, 'stone', [x - h, FLOOR - 0.2, FZ - 0.2], [x + h, y1, z], STONE, { bottom: false });
      gabled(out, G, 0, 2 * h, y1 - 0.1, y1, y2, 0, FZ - z - 0.2, { wall: 'stone', wallColor: STONE, roof: 'roof', roofColor: COPPER, trim: 'trim', trimColor: LIGHT, over: 0.25, thick: 0.25 });
      if (detail === 1) arched(out, G, h, FLOOR, half * 1.6, spring - FLOOR + half * 0.8, detail, { glass: GLASS });
      else flat(out, 'glass', G, h - half * 0.7, h + half * 0.7, FLOOR, spring + half * 0.5, 0.12, GLASS);
      continue;
    }
    const n = detail === 3 ? 16 : 8;
    archway(out, 'stone', G, 0, 2 * h, FLOOR - 0.1, topY, h, half, spring, ds[1], 0, n, STONE, { through: TRIM });
    for (const s of [0, 1]) {
      const [a, b] = s ? [[x + h, z], [x + h, FZ - 0.1]] : [[x - h, FZ - 0.1], [x - h, z]];
      const S = wallFace(a, b);
      flat(out, 'stone', S, 0, S.length, FLOOR - 0.1, y1, 0, STONE);
    }
    // The orders step back inside; then the wall with the doors.
    orders(out, 'trim', G, h, FLOOR, spring, [half, ...rs.slice(1), rs[2] - (half > 2 ? 0.35 : 0.2)], ds.slice(1).concat(ds[3] - 0.25), n, TRIM);
    const D = ds[3] - 0.25,
      r = rs[2] - (half > 2 ? 0.35 : 0.2);
    const p = headOf(r, 'round', r, n).map(([a, b]) => [h + a, spring + b]);
    fan(out, 'trim', [...p.slice().reverse()].map(([a, b]) => G.P(a, b, D)), detail === 3 ? LIGHT : TRIM);
    fbox(out, 'trim', G, h - r, h + r, spring - 0.75, spring, D - 0.1, D + 0.18, TRIM, { bottom: true });
    flat(out, 'trim', G, h - r, h + r, FLOOR, spring - 0.75, D, DOOR);
    if (half > 2) fbox(out, 'trim', G, h - 0.2, h + 0.2, FLOOR, spring - 0.7, D, D + 0.25, TRIM);
    if (detail === 3) {
      for (const t of half > 2 ? [-1, 1] : [0]) {
        const c = h + t * (r / 2 + 0.1),
          w = half > 2 ? r / 2 - 0.15 : r - 0.08;
        flat(out, 'trim', G, c - 0.03, c + 0.03, FLOOR, spring - 0.8, D + 0.06, IRON);
        for (const v of [-1, 1]) flat(out, 'trim', G, c + (v * w) / 2 - w * 0.3, c + (v * w) / 2 + w * 0.3, FLOOR + 0.4, spring - 1.3, D + 0.06, rgb('5b3f2c'));
      }
      if (half > 2) {
        // Tympanum: Christ between the apostles, as plain figures.
        for (let i = -4; i <= 4; i++) {
          const w = 0.13,
            u = h + i * 0.33,
            y = spring + 0.05,
            t = i === 0 ? 1.35 : 0.95 - Math.abs(i) * 0.05;
          if (Math.hypot(i * 0.33 + 0.15, t) > r) continue;
          fbox(out, 'trim', G, u - w, u + w, y, y + t, D, D + 0.16, TRIM);
        }
      }
    }
    // Gable coping, copper on its back, and finial.
    for (const s of [-1, 1]) {
      const q = (e, dy, d) => G.P(h + s * e, y2 - e * kk + dy, d);
      const put = (slot, c, ...v) => quad4(out, slot, ...(s > 0 ? v : v.reverse()), c);
      const e = h + 0.22,
        t = 0.42,
        b = FZ - z - 0.1;
      put('trim', LIGHT, q(e, -0.05, 0.28), q(e, t, 0.28), q(0, t, 0.28), q(0, -0.05, 0.28));
      put('trim', COPPER, q(e, t, 0.28), q(e, t, -0.5), q(0, t, -0.5), q(0, t, 0.28));
      put('trim', COPPER, q(e, t, -0.5), q(e, 0.05, -0.5), q(0, 0.05, -0.5), q(0, t, -0.5));
      put('trim', LIGHT, q(e, -0.05, 0), q(e, -0.05, 0.28), q(0, -0.05, 0.28), q(0, -0.05, 0));
      put('trim', LIGHT, q(e, -0.05, -0.5), q(e, t, -0.5), q(e, t, 0.28), q(e, -0.05, 0.28));
      put('roof', LEAD, q(e, 0.05, -0.45), q(e, 0.05, b), q(0, 0.05, b), q(0, 0.05, -0.45));
    }
    const [fx, , fz] = G.P(h, 0, 0);
    lathe(out, 'trim', [fx, fz], [[y2 + 0.2, 0.22, 0.22], [y2 + 0.7, 0.12, 0.12], [y2 + 0.85, 0.24, 0.24], [y2 + 1.1, 0.2, 0.2], [y2 + 1.3, 0, 0]], detail === 3 ? 8 : 5, LIGHT);
  }
  stairs(out, detail);
}

/** Porch platform, central stairs and the walled terraces beside them. */
function stairs(out, detail) {
  const F = wallFace([-8.6, -3.7], [8.6, -3.7]),
    u = (x) => x + 8.6;
  abox(out, 'stone', [-8.6, -3, FZ - 0.3], [8.6, FLOOR, -3.7], STEP, { bottom: false });
  if (detail > 0) {
    const flight = (y0, y1, d, run) => steps(out, 'trim', F, u(-3.4), u(3.4), y0, y1, d, run, detail, LIGHT, { foot: -3 });
    flight(2.2, FLOOR - 0.02, 0, 3.2);
    fbox(out, 'trim', F, u(-3.4), u(3.4), -3, 2.2, 3.1, 4.6, LIGHT);
    flight(-0.6, 2.2, 4.6, 5.4);
  } else abox(out, 'stone', [-3.4, -3, -3.8], [3.4, 1.8, 3], STEP, { bottom: false });
  for (const s of [-1, 1]) {
    const box = (x0, x1, z0, z1, y) => {
      const [a, b] = s < 0 ? [-x1, -x0] : [x0, x1];
      abox(out, 'stone', [a, -3, z0], [b, y, z1], STEP, { bottom: false });
      if (detail > 1) abox(out, 'trim', [a - 0.08, y - 0.02, z0], [b + 0.08, y + 0.28, z1 + 0.1], LIGHT);
    };
    box(3.35, 8.4, -3.8, 0.9, 2.2);
    if (detail > 0) box(3.35, 7.6, 0.8, 4.4, 0.75);
    if (detail < 2) continue;
    box(3.35, 3.85, -3.8, 0.9, 2.95);
    box(3.35, 3.85, 0.8, 5.9, 1.4);
    // Railing of the platform and of the terrace.
    const rail = (a, b, y) => {
      for (const h of [0.12, 1]) beam(out, 'trim', [a[0] * s, y + h, a[1]], [b[0] * s, y + h, b[1]], 0.06, 0.06, IRON);
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.round(L / (detail === 3 ? 0.35 : 1.2));
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          x = (a[0] + (b[0] - a[0]) * t) * s,
          z = a[1] + (b[1] - a[1]) * t,
          w = i % 6 && i !== n ? 0.022 : 0.05;
        abox(out, 'trim', [x - w, y, z - w], [x + w, y + 1.05, z + w], IRON, { bottom: false });
      }
    };
    rail([8.4, -7.2], [8.4, -3.9], FLOOR);
    rail([8.4, -3.9], [3.6, -3.9], FLOOR);
    rail([8.2, -3.5], [8.2, 0.7], 2.45);
    rail([8.2, 0.7], [4.1, 0.7], 2.45);
  }
}

/** Nave, transepts, apse and sacristies with their roofs. */
function body(out, detail) {
  const cross = [[-NX, FZ], [-NX, WZ], [-WX, WZ], [-WX, EZ], [WX, EZ], [WX, WZ], [NX, WZ], [NX, FZ]].reverse();
  extrude(out, 'stone', outwardRing(cross), -3, EAVE, STONE, { top: false });
  const look = { wall: 'stone', wallColor: STONE, roof: 'roof', roofColor: ROOF, trim: 'trim', trimColor: LIGHT, over: 0.35, thick: 0.35 };
  gabled(out, wallFace([-NX, FZ], [NX, FZ]), 0, 2 * NX, EAVE - 0.1, EAVE, RIDGE, 0, EZ - FZ, look);
  const w = -WZ + EZ; // negative: transept depth along z
  const half = Math.abs(w) / 2,
    ty = 31.6;
  for (const s of [-1, 1]) {
    const F = s < 0 ? wallFace([-WX, EZ], [-WX, WZ]) : wallFace([WX, WZ], [WX, EZ]);
    gabled(out, F, 0, F.length, EAVE - 0.1, EAVE, ty, 0, -(WX - 1.4), look);
    if (detail > 0) {
      arched(out, F, half, 8.4, 4.2, 9.4, detail, { frame: TRIM, edge: 0.55, bars: 2, glass: GLASS, proud: 0.26 });
      for (const [u, h] of [[-1.2, 2.2], [0, 2.9], [1.2, 2.2]]) arched(out, F, half + u, 21.6, 0.8, h, detail, { frame: TRIM, edge: 0.2, bars: 0, sill: detail > 2 });
      for (const u of [0.75, F.length - 0.75]) {
        fbox(out, 'stone', F, u - 0.95, u + 0.95, -3, EAVE + 1.2, -1.4, 0.45, STONE);
        if (detail > 1) gablet(out, F, u, 2.1, EAVE + 1.15, EAVE + 2.5, -1.4, 0.55);
      }
      if (detail > 1) {
        fbox(out, 'trim', F, 1.7, F.length - 1.7, C1, C1 + 0.35, 0, 0.3, TRIM, { bottom: true });
        const [x, , z] = F.P(half, 0, -0.2);
        fbox(out, 'trim', F, half - 0.25, half + 0.25, ty + 0.5, ty + 1.5, -0.5, 0.3, LIGHT);
        fbox(out, 'trim', F, half - 0.13, half + 0.13, ty + 1.4, ty + 3, -0.25, 0.05, LIGHT);
        fbox(out, 'trim', F, half - 0.55, half + 0.55, ty + 2.15, ty + 2.4, -0.25, 0.05, LIGHT, { bottom: true });
      }
    } else flat(out, 'glass', F, half - 1.9, half + 1.9, 8.6, 16.8, 0.14, GLASS);
    // Side of the nave: four bays between buttresses.
    const N = s < 0 ? wallFace([-NX, WZ], [-NX, TZ[0]]) : wallFace([NX, TZ[0]], [NX, WZ]);
    for (let i = 0; i < 4; i++) {
      const u = (N.length * (i + 0.5)) / 4;
      if (detail === 0) flat(out, 'glass', N, u - 1, u + 1, 8.8, 15, 0.14, GLASS);
      else arched(out, N, u, 8.5, 2, 7.1, detail, { frame: TRIM, edge: 0.4, bars: 1, glass: GLASS, proud: 0.22 });
      if (detail === 3) for (const y of [10, 11.6, 13.2]) flat(out, 'trim', N, u - 1, u + 1, y, y + 0.08, 0.12, FRAME);
      if (i && detail > 0) {
        const v = (N.length * i) / 4;
        fbox(out, 'stone', N, v - 0.55, v + 0.55, -3, 15.6, -0.1, 0.55, STONE);
        if (detail > 1) gablet(out, N, v, 1.3, 15.5, 16.7, -0.1, 0.65);
      }
    }
    if (detail > 1) {
      fbox(out, 'trim', N, 0, N.length, C1, C1 + 0.35, 0, 0.25, TRIM, { bottom: true });
      modillions(out, 'trim', N, 0.3, N.length - 0.3, 17.5, 18.05, 0, 0.32, 0.75, detail, TRIM, 0.34);
      fbox(out, 'trim', N, 0, N.length, 17.95, 18.35, 0, 0.42, TRIM, { bottom: true });
    }
    // Vents on the slope.
    if (detail > 0)
      for (const z of [-22.8, -30, -37.2]) {
        const F2 = s < 0 ? wallFace([-6.1, z - 0.9], [-6.1, z + 0.9]) : wallFace([6.1, z + 0.9], [6.1, z - 0.9]);
        const y = RIDGE - 6.1 * ((RIDGE - EAVE) / NX);
        fbox(out, 'roof', F2, 0, 1.8, y - 0.4, y + 1.5, -1.6, 0, LEAD);
        if (detail > 1) flat(out, 'glass', F2, 0.3, 1.5, y + 0.45, y + 1.35, 0.13, LOUVRE);
        const [x, , cz] = F2.P(0.9, 0, -0.9);
        lathe(out, 'roof', [x, cz], [[y + 1.45, 1.75, 1.75], [y + 3, 0.05, 0.05]], 4, LEAD, { rotation: Math.PI / 4, capBottom: true });
      }
  }
  // North gable, with the apse against it.
  const NG = wallFace([NX, EZ], [-NX, EZ]);
  fan(out, 'stone', [[0.05, EAVE - 0.2], [2 * NX - 0.05, EAVE - 0.2], [NX, RIDGE + 0.1]].map(([a, b]) => NG.P(a, b, 0.02)), STONE);
  const A = [[-7.6, EZ + 0.4], [-7.6, -59.1], [-3.6, -63.4], [3.6, -63.4], [7.6, -59.1], [7.6, EZ + 0.4]].reverse(),
    apse = outwardRing(A);
  extrude(out, 'stone', apse, -1.5, 16.5, STONE, { top: false });
  const eave = moved(apse, 0.4, true),
    peak = [0, 25.5, -55.2];
  for (let i = 0; i < apse.length; i++) {
    const [a, b] = [eave[i], eave[(i + 1) % eave.length]];
    if (a[1] > EZ && b[1] > EZ) continue;
    tri(out, 'roof', [a[0], 16.4, a[1]], [b[0], 16.4, b[1]], peak, ROOF);
    if (detail > 0) quad4(out, 'trim', [a[0], 16, a[1]], [b[0], 16, b[1]], [b[0], 16.45, b[1]], [a[0], 16.45, a[1]], TRIM);
    const F = wallFace(apse[i], apse[(i + 1) % apse.length]);
    if (detail > 0 && F.length > 4) arched(out, F, F.length / 2, 10, 1.7, 5, detail, { frame: TRIM, edge: 0.35, bars: 1, glass: GLASS });
  }
  if (detail > 0) fan(out, 'trim', eave.map(([x, z]) => [x, 16, z]).reverse(), TRIM);
  for (const s of [-1, 1]) {
    const r = [[s * 7.7, EZ + 0.3], [s * 14.3, EZ + 0.3], [s * 14.3, -63.6], [s * 12.4, -65.5], [s * 9.3, -65.5], [s * 7.7, -63.6]];
    extrude(out, 'stone', outwardRing(r), -1.5, 11.7, STONE, { topSlot: 'roof', topColor: FLAT });
    if (detail > 1) strip(out, 'trim', outwardRing(r), [[0, 11.4], [0.2, 11.5], [0.2, 11.95], [-0.35, 11.95], [-0.35, 11.6]], LIGHT, { closed: true });
    const F = s < 0 ? wallFace([-14.3, -63.6], [-14.3, EZ]) : wallFace([14.3, EZ], [14.3, -63.6]);
    if (detail > 0) for (const u of [2.6, 7.2]) sash(out, F, u, 8.1, 1.2, 2.1, detail, { frame: TRIM, glass: GLASS });
  }
  extrude(out, 'stone', outwardRing([[-7.8, -58], [-7.8, -63.6], [-4.6, -65.5], [4.6, -65.5], [7.8, -63.6], [7.8, -58]]), -1.5, 9.2, STONE, { topSlot: 'roof', topColor: FLAT });
  fleche(out, detail);
}
/** The little spire on the crossing. */
function fleche(out, detail) {
  const c = [0, -46],
    n = detail === 0 ? 4 : 8,
    o = { rotation: Math.PI / n };
  lathe(out, 'roof', c, [[31.4, 1.55, 1.55], [36.4, 1.45, 1.45]], n, LEAD, { ...o, capTop: false });
  lathe(out, 'roof', c, detail < 2 ? [[36.3, 1.75, 1.75], [45, 0.12, 0.12]] : [[36.2, 1.45, 1.45], [36.4, 1.85, 1.85], [36.7, 1.8, 1.8], [38, 1.15, 1.15], [41, 0.7, 0.7], [44.6, 0.14, 0.14]], n, LEAD, { ...o, capBottom: true });
  if (detail < 2) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2,
      r = 1.5 * Math.cos(Math.PI / 8),
      F = facade([c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    flat(out, 'glass', F, -0.3, 0.3, 34, 35.6, 0.12, LOUVRE);
    if (detail === 3) gablet(out, F, 0, 1.05, 36.1, 37.6, -0.6, 0.42, LEAD);
  }
  lathe(out, 'trim', c, [[44.5, 0.14, 0.14], [44.7, 0.36, 0.36], [44.9, 0.14, 0.14], [46.3, 0.1, 0.1]], 6, LEAD);
  abox(out, 'trim', [-0.6, 45.5, -46.1], [0.6, 45.75, -45.9], LEAD);
}
function build(out, detail) {
  body(out, detail);
  front(out, detail);
  bell(out, -1, detail);
  bell(out, 1, detail);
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
