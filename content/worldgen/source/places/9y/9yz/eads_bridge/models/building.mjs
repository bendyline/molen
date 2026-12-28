/**
 * Eads Bridge, St. Louis (James B. Eads, 1874): three ribbed steel arches of 153, 158 and 153 m on granite
 * and limestone piers, a road above a railway deck, the five masonry arches with their small arcade on the
 * Missouri levee, the stair tower and the blind arcades up through Laclede's Landing, the five arches in
 * Illinois, and the two modern carriageways with the MetroLink viaduct between them.
 *
 * Frame (footprint.json): origin over the middle of the centre span, +X to Illinois, -X to St. Louis,
 * +Z downstream (the Gateway Arch), Y above the river of the World (117.15 m). `deck(x)` is the road's height.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.1 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
};

const IRON = rgb('4b3b36'),
  IRON_DARK = rgb('372c2a'),
  IRON_LIGHT = rgb('5c4a43'),
  RAIL = rgb('2a2c2d'),
  VOID = rgb('1b1a1a'),
  LAMP = rgb('c9d0cf');
const LIME = rgb('c8b88f'),
  LIME_DARK = rgb('b3a27b'),
  LIME_LIGHT = rgb('d3c6a3'),
  GRANITE = rgb('908879'),
  GRANITE_DARK = rgb('7c7568'),
  WET = rgb('aa9b7c'),
  RED = rgb('8d6251');
const ROAD = rgb('bab6ab'),
  SLAB = rgb('aaa79d'),
  CONCRETE = rgb('c3beb2'),
  LINE = rgb('d9b84c'),
  BALLAST = rgb('6d645b');

export const WEST = -586;
export const EAST = 620;
const PIER = 84.2, // centres of the two river piers
  SHORE = 247.4, // and of the two abutments
  HALF = 8.2,
  RIB = 6.9,
  SPRING = 11.2;

/** Height of the road: a flat curve over the river, then a gentle fall to St. Louis and a longer one to Illinois. */
export const deck = (x) => {
  if (Math.abs(x) <= SHORE) return 33 - 1.8 * (x / SHORE) ** 2;
  if (x < 0) return 31.2 - (3.1 * (-x - SHORE)) / (-WEST - SHORE);
  const t = (x - SHORE) / (EAST - SHORE);
  return 31.2 - 15.4 * t + 0.9 * Math.sin(Math.PI * t);
};
/** Height of the MetroLink's floor. */
export const track = (x) => (x <= 260 ? deck(x) - 6.3 : 24.8 - (4.8 * (x - 260)) / (EAST - 260));
const lerpAt = (pts) => (x) => {
  for (let i = 1; i < pts.length; i++)
    if (x <= pts[i][0] || i === pts.length - 1) {
      const [a, b] = [pts[i - 1], pts[i]];
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    }
};
// Middle and half width of the two carriageways in Illinois, read from the orthoimage and the map's lines.
export const FORK = 312;
export const northZ = lerpAt([[300, -4.1], [330, -6.2], [360, -6.7], [500, -4.6], [620, -1.6]]);
export const southZ = lerpAt([[300, 4.1], [330, 7.4], [360, 9.6], [500, 11.4], [620, 14.4]]);
export const railZ = lerpAt([[300, 1], [336, 1.1], [620, 7]]);

const stations = (a, b, step) => {
  const n = Math.max(1, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
const rect = (y0, y1, z0, z1) => [[y0, z0], [y1, z0], [y1, z1], [y0, z1]];
/** A long member with one cross-section [y, z][] about the line (x, line(x), side(x)). */
function sweep(out, slot, xs, line, section, color, side = () => 0, cap = true) {
  loft(out, slot, xs.map((x) => section.map(([y, z]) => [x, line(x) + y, side(x) + z])), color, { cap });
}
/** A flat bar in the plane z between two [x, y] points, seen from the side `s`. */
function flat(out, slot, a, b, z, s, width, color) {
  const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), ox = (-dy / n) * (width / 2), oy = (dx / n) * (width / 2);
  const p = [[a[0] - ox, a[1] - oy, z], [b[0] - ox, b[1] - oy, z], [b[0] + ox, b[1] + oy, z], [a[0] + ox, a[1] + oy, z]];
  quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
}
/** A bar with depth between two [x, y] points. */
function bar(out, slot, a, b, z, width, depth, color) {
  const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), ox = (-dy / n) * (width / 2), oy = (dx / n) * (width / 2), d = depth / 2;
  loft(out, slot, [a, b].map((q) => [[-1, -d], [1, -d], [1, d], [-1, d]].map(([u, v]) => [q[0] + ox * u, q[1] + oy * u, z + v])), color, { cap: false });
}
/** A box whose plan changes from [hx, hz] at y0 to [hx, hz] at y1. */
function taper(out, slot, cx, cz, y0, [ax, az], y1, [bx, bz], color, cap = true) {
  const ring = (y, hx, hz) => [[cx - hx, y, cz - hz], [cx - hx, y, cz + hz], [cx + hx, y, cz + hz], [cx + hx, y, cz - hz]];
  loft(out, slot, [ring(y0, ax, az), ring(y1, bx, bz)], color, { cap });
}

// ------------------------------------------------------------------------------- the steel arches

const SPANS = [
  { x0: -242.2, x1: -89.4, rise: 13.9, panels: 40 },
  { x0: -79.2, x1: 79.2, rise: 14.4, panels: 42 },
  { x0: 89.4, x1: 242.2, rise: 13.9, panels: 40 },
];
const DEPTH = 3.66;

function arches(out, detail) {
  for (const { x0, x1, rise, panels } of SPANS) {
    const mid = (x0 + x1) / 2, half = (x1 - x0) / 2, r = (half * half + rise * rise) / (2 * rise), cy = SPRING + rise - r;
    const low = (x) => cy + Math.sqrt(r * r - (x - mid) ** 2);
    const high = (x) => cy + Math.sqrt((r + DEPTH) ** 2 - (x - mid) ** 2);
    const every = [6, 4, 1, 1][detail];
    const at = (i) => x0 + ((x1 - x0) * i) / panels;
    if (detail === 0) {
      const xs = stations(x0, x1, half / 3);
      for (const s of [1, -1])
        for (let i = 0; i + 1 < xs.length; i++) {
          const [a, b] = [xs[i], xs[i + 1]];
          const p = [[a, low(a), s * RIB], [b, low(b), s * RIB], [b, high(b), s * RIB], [a, high(a), s * RIB]];
          quad4(out, 'steel', ...(s > 0 ? p : p.reverse()), IRON);
        }
      for (let i = 4; i < panels; i += 8)
        for (const s of [1, -1]) if (deck(at(i)) - 1.2 - high(at(i)) > 1.5) flat(out, 'steel', [at(i), high(at(i)) - 0.2], [at(i), deck(at(i)) - 1], s * RIB, s, 1.3, IRON);
      continue;
    }
    const ribs = detail === 1 ? [RIB, -RIB] : [RIB, -RIB, 1.85, -1.85];
    for (const z of ribs) {
      const outer = Math.abs(z) === RIB, s = Math.sign(z);
      const n = detail === 3 ? (outer ? panels : panels / 2) : detail === 2 ? (outer ? panels / 2 : panels / 4) : 8;
      const xs = Array.from({ length: n + 1 }, (_, i) => x0 - 0.15 + ((x1 - x0 + 0.3) * i) / n);
      const w = [0, 0.34, 0.27, 0.24][detail];
      const tube = detail === 3 && outer ? [0, 1, 2, 3, 4, 5].map((k) => [w * Math.cos((k * Math.PI) / 3), w * Math.sin((k * Math.PI) / 3)]) : rect(-w, w, -w, w);
      sweep(out, 'steel', xs, low, tube, outer ? IRON_LIGHT : IRON, () => z, false);
      sweep(out, 'steel', xs, high, tube, outer ? IRON_LIGHT : IRON, () => z, false);
      if (!outer && detail < 3) continue;
      const step = outer ? every : 2;
      const zf = z + s * (detail === 1 ? 0.02 : 0);
      for (let i = 0; i < panels; i += step) {
        const a = at(i), b = at(i + step), m = (a + b) / 2;
        const pair = [[[a, low(a)], [m, high(m)]], [[m, high(m)], [b, low(b)]]];
        for (const [p, q] of pair)
          if (detail === 3) bar(out, 'steel', p, q, z, outer ? 0.3 : 0.34, 0.24, IRON);
          else flat(out, 'steel', p, q, zf, s, [0, 0.9, 0.4][detail], IRON);
      }
      // The posts of the spandrels carry both decks.
      for (let i = 0; i <= panels; i += step) {
        const x = at(i === 0 ? 0.18 : i === panels ? panels - 0.18 : i), top = deck(x) - 0.95;
        if (top - high(x) < 0.7) continue;
        if (detail === 3 && outer) {
          for (const u of [-0.24, 0.24]) bar(out, 'steel', [x + u, high(x) - 0.1], [x + u, top], z, 0.13, 0.4, IRON);
          const lace = Math.max(1, Math.round((top - high(x)) / 1.9));
          for (let k = 0; k < lace; k++) {
            const y0 = high(x) + ((top - high(x)) * k) / lace, y1 = high(x) + ((top - high(x)) * (k + 1)) / lace;
            flat(out, 'steel', [x + (k % 2 ? -0.24 : 0.24), y0], [x + (k % 2 ? 0.24 : -0.24), y1], z + s * 0.05, s, 0.12, IRON);
          }
        } else if (detail === 3) bar(out, 'steel', [x, high(x) - 0.1], [x, top], z, 0.4, 0.3, IRON_DARK);
        else flat(out, 'steel', [x, high(x) - 0.1], [x, top], zf, s, [0, 1.3, 0.52][detail], IRON);
      }
    }
    // The railway floor between the ribs, its edge beams, and the road's stringers and floor beams.
    const xs = [x0 - 0.3, mid - half / 2, mid, mid + half / 2, x1 + 0.3];
    sweep(out, 'steel', xs, track, rect(-0.55, 0, -RIB + 0.45, RIB - 0.45), IRON_DARK, undefined, false);
    if (detail > 1) for (const s of [1, -1]) sweep(out, 'steel', xs, deck, rect(-1.5, -0.9, s * RIB - 0.2, s * RIB + 0.2), IRON_DARK, undefined, false);
    if (detail < 3) continue;
    for (const s of [1, -1]) sweep(out, 'steel', xs, track, rect(0.9, 1.05, s * (RIB - 0.5) - 0.06, s * (RIB - 0.5) + 0.06), IRON, undefined, false);
    for (const z of [-3.4, -1.95, 1.95, 3.4]) sweep(out, 'steel', xs, track, rect(0, 0.16, z - 0.09, z + 0.09), IRON_LIGHT, undefined, false);
    for (let i = 0; i <= panels; i += 1) {
      const x = at(Math.min(panels - 0.3, Math.max(0.3, i)));
      abox(out, 'steel', [x - 0.13, deck(x) - 1.45, -HALF + 0.25], [x + 0.13, deck(x) - 0.65, HALF - 0.25], IRON_DARK, { bottom: true });
    }
    for (let i = 2; i < panels; i += 3) {
      const x = at(i), m = at(i + 0.5);
      abox(out, 'steel', [x - 0.13, low(x) - 0.13, -RIB], [x + 0.13, low(x) + 0.13, RIB], IRON_DARK, { bottom: true });
      if (high(m) < track(m) - 0.8) abox(out, 'steel', [m - 0.13, high(m) - 0.13, -RIB], [m + 0.13, high(m) + 0.13, RIB], IRON_DARK, { bottom: true });
    }
  }
}

// ----------------------------------------------------------------------------------- the masonry

/** A row of round arches in a wall that shows both sides: `through` openings, or recesses with a dark back. */
function arcade(out, detail, { x0, x1, n, radius, spring, base, top, z = [HALF - 0.8, -HALF + 0.8], sill = null, back = 0, color = LIME, inner = LIME_DARK, void: dark = VOID, ring = 0 }) {
  const segs = [3, 4, 6, 10][detail], w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + w * i, b = a + w, c = (a + b) / 2, r = radius;
    const arc = Array.from({ length: segs + 1 }, (_, k) => [c - r * Math.cos((Math.PI * k) / segs), spring + r * Math.sin((Math.PI * k) / segs)]);
    const foot = sill ?? base;
    for (const s of [1, -1]) {
      const zz = s > 0 ? z[0] : z[1];
      const face = (p, q) => {
        const o = [[p[0], p[1], zz], [q[0], p[1], zz], [q[0], q[1], zz], [p[0], q[1], zz]];
        quad4(out, 'stone', ...(s > 0 ? o : o.reverse()), color);
      };
      face([a, base], [c - r, top]);
      face([c + r, base], [b, top]);
      if (sill !== null) face([c - r, base], [c + r, sill]);
      for (let k = 0; k < segs; k++) {
        const [p, q] = [arc[k], arc[k + 1]];
        const o = [[p[0], p[1], zz], [q[0], q[1], zz], [q[0], top, zz], [p[0], top, zz]];
        quad4(out, 'stone', ...(s > 0 ? o : o.reverse()), color);
        if (ring) {
          const f = (v) => [c + ((v[0] - c) * (r + ring)) / r, spring + ((v[1] - spring) * (r + ring)) / r];
          const zr = zz + s * 0.1, g = [[...p, zr], [...q, zr], [...f(q), zr], [...f(p), zr]];
          quad4(out, 'stone', ...(s > 0 ? g : g.reverse()), LIME_LIGHT);
        }
      }
      if (back) {
        const zb = zz - s * back, line = [[c - r, foot], ...arc, [c + r, foot]];
        for (let k = 0; k + 1 < line.length; k++) {
          const [p, q] = [line[k], line[k + 1]], o = [[p[0], p[1], zz], [q[0], q[1], zz], [q[0], q[1], zb], [p[0], p[1], zb]];
          quad4(out, 'stone', ...(s > 0 ? o.reverse() : o), inner);
        }
        const o = [[c - r, foot], [c + r, foot]];
        const dq = (p) => quad4(out, dark === VOID ? 'steel' : 'stone', ...(s > 0 ? p : p.reverse()), dark);
        dq([[o[0][0], foot, zb], [o[1][0], foot, zb], [o[1][0], spring, zb], [o[0][0], spring, zb]]);
        for (let k = 0; k < segs / 2; k++) {
          const [p, q, m, l] = [arc[k], arc[k + 1], arc[segs - k - 1], arc[segs - k]];
          if (Math.abs(q[0] - m[0]) < 1e-6) continue;
          dq([[p[0], p[1], zb], [l[0], l[1], zb], [m[0], m[1], zb], [q[0], q[1], zb]]);
        }
        if (sill !== null) quad4(out, 'stone', ...((p) => (s > 0 ? p : p.reverse()))([[c - r, foot, zz], [c + r, foot, zz], [c + r, foot, zb], [c - r, foot, zb]]), inner);
      }
    }
    if (!back) {
      const line = [[c - r, foot], ...arc, [c + r, foot]];
      for (let k = 0; k + 1 < line.length; k++) {
        const [p, q] = [line[k], line[k + 1]];
        quad4(out, 'stone', [p[0], p[1], z[0]], [p[0], p[1], z[1]], [q[0], q[1], z[1]], [q[0], q[1], z[0]], inner);
      }
    }
  }
}

function piers(out, detail) {
  const top = (x) => deck(x) - 0.95;
  if (detail === 0) {
    for (const [x, w, z] of [[-SHORE, 5.6, 11.6], [-PIER, 4.4, 11.2], [PIER, 4.4, 11.2], [SHORE, 5.6, 11.6]]) {
      taper(out, 'stone', x, 0, -7, [w + 2.6, z + 2], SPRING - 0.6, [w + 1.6, z + 1], x === -SHORE ? GRANITE : WET);
      taper(out, 'stone', x, 0, SPRING - 0.7, [w, z], deck(x) + 0.05, [w * 0.8, z - 0.6], GRANITE);
    }
    return;
  }
  for (const x of [-PIER, PIER]) {
    taper(out, 'stone', x, 0, -7, [7.6, 14.4], 0.9, [7.2, 13.9], WET);
    taper(out, 'stone', x, 0, 0.9, [7.2, 13.9], SPRING - 1.4, [6.2, 12.4], WET, false);
    abox(out, 'stone', [x - 6.5, SPRING - 1.4, -12.7], [x + 6.5, SPRING - 0.6, 12.7], GRANITE, { bottom: true });
    // Between the arches the pier is narrower, with a shaft at each end up to the road.
    taper(out, 'stone', x, 0, SPRING - 0.6, [5.1, RIB + 1], top(x), [4.7, RIB + 1], GRANITE_DARK);
    for (const s of [1, -1]) {
      taper(out, 'stone', x, s * 9.3, SPRING - 0.6, [3.5, 2.5], deck(x) - 3, [3.1, 2], GRANITE);
      if (detail > 0) {
        taper(out, 'stone', x, s * 9.1, deck(x) - 3.05, [3.05, 1.95], deck(x) - 1.7, [3.7, 2.3], GRANITE);
        abox(out, 'stone', [x - 3.8, deck(x) - 1.7, s > 0 ? 6.4 : -11.5], [x + 3.8, deck(x) - 0.02, s > 0 ? 11.5 : -6.4], LIME_LIGHT, { bottom: true });
      }
    }
  }
  for (const x of [-SHORE, SHORE]) {
    const w = 5.2;
    taper(out, 'stone', x, 0, -7, [w + 1.2, 13], SPRING - 0.2, [w + 0.5, 12], x < 0 ? GRANITE : WET);
    abox(out, 'stone', [x - w - 0.7, SPRING - 0.2, -12.2], [x + w + 0.7, SPRING + 0.8, 12.2], GRANITE_DARK, { bottom: true });
    taper(out, 'stone', x, 0, SPRING + 0.8, [w, RIB + 1], top(x), [w, RIB + 1], GRANITE_DARK);
    for (const s of [1, -1]) {
      taper(out, 'stone', x, s * 9.5, SPRING + 0.8, [w, 2.4], deck(x) - 3, [4.5, 1.9], GRANITE);
      if (detail > 0) {
        taper(out, 'stone', x, s * 9.3, deck(x) - 3.05, [4.55, 1.95], deck(x) - 1.7, [5, 2.4], GRANITE);
        abox(out, 'stone', [x - 5, deck(x) - 1.7, s > 0 ? 6.4 : -11.8], [x + 5, deck(x) - 0.02, s > 0 ? 11.8 : -6.4], LIME_LIGHT, { bottom: true });
      }
    }
  }
}

/** An arched opening as a flat panel on the wall, for the levels where its depth does not show. */
function panel(out, slot, c, r, y0, spring, z, s, color, round) {
  const q = (p) => quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
  if (!round) return q([[c - r, y0, z], [c + r, y0, z], [c + r, spring + r * 0.8, z], [c - r, spring + r * 0.8, z]]);
  q([[c - r, y0, z], [c + r, y0, z], [c + r, spring, z], [c - r, spring, z]]);
  q([[c - r, spring, z], [c + r, spring, z], [c + r * 0.6, spring + r * 0.88, z], [c - r * 0.6, spring + r * 0.88, z]]);
}
/** One stretch of the masonry approaches: big arches below, the small arcade beside the railway above. */
function approach(out, detail, { x0, x1, n, radius, spring, base, small, through, z = 7.4, color = LIME }) {
  const mid = track((x0 + x1) / 2) - 0.9, top = deck((x0 + x1) / 2) - 1.5;
  const at = [z, -z], w = (x1 - x0) / n;
  const wall = (y0, y1) => {
    for (const s of [1, -1]) {
      const p = [[x0, y0, s * z], [x1, y0, s * z], [x1, y1, s * z], [x0, y1, s * z]];
      quad4(out, 'stone', ...(s > 0 ? p : p.reverse()), color);
    }
  };
  if ((through && detail > 0) || detail === 3)
    arcade(out, detail, { x0, x1, n, radius, spring, base, top: detail === 3 ? mid : top, z: at, back: through ? 0 : 0.7, color, inner: LIME_DARK, void: LIME_DARK, ring: detail === 3 ? 0.95 : 0 });
  else {
    wall(base, top);
    if (detail > 0 || through)
      for (let i = 0; i < n; i++) for (const s of [1, -1]) panel(out, 'stone', x0 + w * (i + 0.5), radius, base + 0.5, spring, s * (z + 0.13), s, LIME_DARK, detail > 1);
  }
  if (detail === 3) arcade(out, 2, { x0, x1, n: small, radius: 0.78, spring: mid + 3.3, sill: mid + 1.15, base: mid, top, z: at, back: 0.6, color, inner: LIME_DARK });
  else if (detail > 0) {
    const m = detail === 1 ? Math.round(small / 2) : small, v = (x1 - x0) / m;
    for (let i = 0; i < m; i++) for (const s of [1, -1]) panel(out, 'steel', x0 + v * (i + 0.5), detail === 1 ? 1.1 : 0.78, mid + 1.15, mid + 3.3, s * (z + 0.13), s, VOID, detail > 1);
  } else for (const s of [1, -1]) panel(out, 'steel', (x0 + x1) / 2, (x1 - x0) / 2 - 1, mid + 1.6, mid + 3 - ((x1 - x0) / 2 - 1) * 0.8, s * (z + 0.2), s, IRON, false);
  // String courses, the wall's ends and its roof under the road.
  if (detail > 1) for (const s of [1, -1]) abox(out, 'stone', [x0, mid - 0.2, s > 0 ? z - 0.1 : -z - 0.22], [x1, mid + 0.25, s > 0 ? z + 0.22 : -z + 0.1], LIME_LIGHT, { bottom: true });
  quad4(out, 'stone', [x0, base, -z], [x0, base, z], [x0, top, z], [x0, top, -z], color);
  quad4(out, 'stone', [x1, base, z], [x1, base, -z], [x1, top, -z], [x1, top, z], color);
  sweep(out, 'steel', [x0, x1], deck, rect(-1.75, -0.45, -z - 0.1, z + 0.1), IRON_DARK);
  if (detail === 3)
    for (let x = x0 + 1.3; x < x1; x += 2.6)
      for (const s of [1, -1]) {
        const y = deck(x) - 0.62;
        abox(out, 'steel', [x - 0.1, y - 0.42, s > 0 ? z : -HALF + 0.1], [x + 0.1, y, s > 0 ? HALF - 0.1 : -z], IRON_DARK, { bottom: true });
      }
}

function masonry(out, detail) {
  // Missouri: five arches over the levee, the stair tower, blind arcades between the streets of the Landing.
  approach(out, detail, { x0: -305, x1: -252.4, n: 5, radius: 3.95, spring: 15.2, base: 3.5, small: 20, through: true });
  approach(out, detail, { x0: -380, x1: -316, n: 7, radius: 3.3, spring: 18.2, base: 6, small: 21, through: false });
  approach(out, detail, { x0: -436, x1: -393, n: 5, radius: 2.9, spring: 18.3, base: 13, small: 14, through: false });
  approach(out, detail, { x0: -489, x1: -443, n: 5, radius: 2.9, spring: 18, base: 14.5, small: 15, through: false });
  // Over the cross streets the road runs on girders.
  for (const [a, b] of [[-393.4, -379.6], [-443.4, -435.6], [-502.4, -488.6]])
    for (const z of detail > 1 ? [-7, -2.4, 2.4, 7] : [-7, 7]) sweep(out, 'steel', [a, b], deck, rect(-2.1, -0.6, z - 0.25, z + 0.25), IRON);
  // The ramp to Third Street between retaining walls.
  loft(out, 'stone', [[-502, 15], [-545, 19.5], [WEST, 25.5]].map(([x, y]) => [[x, y, -HALF], [x, y, HALF], [x, deck(x) - 0.55, HALF], [x, deck(x) - 0.55, -HALF]]), LIME_DARK);
  // The stair tower, wider toward the Arch.
  const [a, b] = [-316, -305], T = deck(-310);
  abox(out, 'stone', [a, 5, -9.1], [b, T - 1.2, 13.4], LIME, { bottom: false });
  abox(out, 'stone', [a - 0.35, T - 1.3, -9.5], [b + 0.35, T - 0.1, 13.8], LIME_LIGHT, { bottom: true });
  if (detail > 1) {
    abox(out, 'stone', [a - 0.25, T - 7.6, 7], [b + 0.25, T - 7.1, 13.65], LIME_LIGHT, { bottom: true });
    for (const y of [T - 6.4, T - 15.4])
      for (const [x, w] of [[a + 5.5, 1.5]]) {
        abox(out, 'stone', [x - w - 0.3, y - 0.35, 13.3], [x + w + 0.3, y, 13.75], LIME_LIGHT, { bottom: true });
        const seg = detail === 3 ? 8 : 4, z = 13.47;
        quad4(out, 'stone', [x - w, y, z], [x + w, y, z], [x + w, y + 2.8, z], [x - w, y + 2.8, z], RED);
        for (let k = 0; k < seg / 2; k++) {
          const q = (j) => [x - w * Math.cos((Math.PI * j) / seg), y + 2.8 + w * Math.sin((Math.PI * j) / seg), z];
          if (k + 1 < seg / 2) quad4(out, 'stone', q(k), q(seg - k), q(seg - k - 1), q(k + 1), RED);
          else quad4(out, 'stone', q(k), q(seg - k), [x + 0.02, y + 2.8 + w, z], [x - 0.02, y + 2.8 + w, z], RED);
        }
        for (const e of [a - 0.07, b + 0.07]) {
          const zc = 10.8, p = [[e, y, zc + 0.9], [e, y, zc - 0.9], [e, y + 3.7, zc - 0.9], [e, y + 3.7, zc + 0.9]];
          quad4(out, 'stone', ...(e > -310 ? p : p.reverse()), RED);
        }
      }
  }
  // Illinois: five arches on the bank and the plain pier where the old masonry ends.
  approach(out, detail, { x0: 252.4, x1: 305, n: 5, radius: 3.95, spring: 13.6, base: -3, small: 20, through: true });
  abox(out, 'stone', [305, -2, -8.4], [312.5, 22.8, 8.4], LIME_DARK, { bottom: false });
}

// ---------------------------------------------------------------------------------------- the road

const LAMPS = [];
for (let x = -560; x < 610; x += 36.5) LAMPS.push(x);

function road(out, detail) {
  const step = [120, 62, 41, 20][detail];
  const xs = [...stations(WEST, -SHORE, 340), ...stations(-SHORE, SHORE, step).slice(1), 280, FORK].sort((p, q) => p - q);
  const thick = [1.6, 1, 0.7, 0.6][detail];
  sweep(out, 'road', xs, deck, rect(-thick, 0, -HALF, HALF), ROAD);
  const far = stations(FORK, EAST, [160, 78, 44, 26][detail]);
  const lanes = [[northZ, 4.6], [southZ, 5.3]];
  for (const [side, w] of lanes) {
    loft(out, 'road', far.map((x) => [[x, deck(x) - thick, side(x) - w], [x, deck(x), side(x) - w], [x, deck(x), side(x) + w], [x, deck(x) - thick, side(x) + w]]), ROAD, { cap: true });
    if (detail > 0) sweep(out, 'steel', far, deck, rect(-2.1, -thick + 0.02, -w + 1.1, w - 1.1), IRON_LIGHT, side);
    if (detail > 1)
      for (const s of [1, -1]) sweep(out, 'road', far, deck, rect(-0.05, 0.95, s * (w - 0.2) - 0.18, s * (w - 0.2) + 0.18), CONCRETE, side);
  }
  // The gore where the road divides.
  loft(out, 'road', [[[FORK - 0.5, deck(FORK) - thick, -1], [FORK - 0.5, deck(FORK) - 0.02, -1], [FORK - 0.5, deck(FORK) - 0.02, 1], [FORK - 0.5, deck(FORK) - thick, 1]], [[326, deck(326) - thick, 0.2], [326, deck(326) - 0.02, 0.2], [326, deck(326) - 0.02, 1.1], [326, deck(326) - thick, 1.1]]], ROAD);
  // The railway viaduct between the carriageways.
  const line = [...stations(300, EAST, [320, 160, 80, 53][detail])];
  sweep(out, 'road', line, track, rect(-1.6, 0, -4.2, 4.2), SLAB, railZ);
  if (detail > 1) {
    sweep(out, 'road', line, track, rect(-0.1, 0.3, -3.5, 3.5), BALLAST, railZ);
    if (detail === 3) for (const z of [-2.7, -1.3, 1.3, 2.7]) sweep(out, 'steel', line, track, rect(0.2, 0.46, z - 0.08, z + 0.08), IRON_LIGHT, railZ, false);
  }
  // Piers of the modern viaducts, one line of columns under a cap for each deck.
  const every = [96, 64, 32, 32][detail];
  for (let x = 330; x < EAST - 6; x += every) {
    if (x > 345 && x < 366) continue;
    for (const [side, w, line] of [[northZ, 3.6, deck], [southZ, 4.2, deck], [railZ, 3, track]]) {
      const z = side(x), top = line(x) - (line === deck ? 2.05 : 1.55);
      if (detail > 0) abox(out, 'road', [x - 0.9, top - 1.2, z - w], [x + 0.9, top, z + w], CONCRETE, { bottom: true });
      const legs = detail < 2 ? [0] : [-w * 0.62, w * 0.62], t = detail < 2 ? 1.5 : 0.75;
      for (const u of legs) abox(out, 'road', [x - 0.75, 6.5, z + u - t], [x + 0.75, top - (detail > 0 ? 1.1 : 0), z + u + t], CONCRETE, { bottom: false });
    }
  }
  if (detail < 2) return;
  // Centre line, walks and railings of the old bridge; its lamps.
  const strip = (z0, z1, h, color, list = xs) => {
    for (let i = 0; i + 1 < list.length; i++) {
      const [p, q] = [list[i], list[i + 1]];
      quad4(out, 'road', [p, deck(p) + h, z1], [q, deck(q) + h, z1], [q, deck(q) + h, z0], [p, deck(p) + h, z0], color);
    }
  };
  strip(-0.7, -0.4, 0.05, LINE);
  strip(-0.1, 0.2, 0.05, LINE);
  sweep(out, 'road', xs, deck, rect(-0.1, 0.2, 5.4, HALF - 0.05), CONCRETE);
  const ends = [[-SHORE, 11.6, 5], [-PIER, 11.3, 3.8], [PIER, 11.3, 3.8], [SHORE, 11.6, 5]];
  for (const s of [1, -1]) {
    const z = s * (HALF - 0.2);
    const runs = [];
    let a = WEST + 0.5;
    for (const [x, , w] of ends) {
      runs.push([a, x - w]);
      a = x + w;
    }
    runs.push([a, FORK]);
    const fence = (list, zz) => {
      sweep(out, 'steel', list, deck, rect(1.02, 1.16, zz - 0.07, zz + 0.07), RAIL, undefined, false);
      sweep(out, 'steel', list, deck, rect(detail === 3 ? 0.24 : 0.3, detail === 3 ? 0.34 : 0.62, zz - 0.04, zz + 0.04), RAIL, undefined, false);
      if (detail === 3) sweep(out, 'steel', list, deck, rect(0.76, 0.84, zz - 0.04, zz + 0.04), RAIL, undefined, false);
    };
    for (const [p, q] of runs) {
      const list = xs.filter((x) => x > p + 1 && x < q - 1);
      fence([p, ...list, q], z);
      if (detail === 3)
        for (let x = p + 0.6; x < q; x += 3.3) abox(out, 'steel', [x - 0.09, deck(x) - 0.05, z - 0.09], [x + 0.09, deck(x) + 1.25, z + 0.09], RAIL, { bottom: false });
    }
    for (const [x, zz, w] of ends) {
      fence([x - w, x + w], s * (zz - 0.25));
      for (const e of [-w, w]) for (const [y0, y1] of detail === 3 ? [[1.02, 1.16], [0.24, 0.34]] : [[1.02, 1.16]]) abox(out, 'steel', [x + e - 0.07, deck(x) + y0, s > 0 ? z : -zz + 0.25], [x + e + 0.07, deck(x) + y1, s > 0 ? zz - 0.25 : z], RAIL, { bottom: true });
    }
  }
  // Railing round the head of the stair tower.
  const T = deck(-310);
  for (const [p, q] of [[[-316, 8], [-316, 13.4]], [[-316, 13.4], [-305, 13.4]], [[-305, 8], [-305, 13.4]]])
    for (const [y0, y1] of [[0.95, 1.12], [0.2, 0.35]]) abox(out, 'steel', [p[0] - 0.07, T + y0, p[1] - 0.07], [q[0] + 0.07, T + y1, q[1] + 0.07], RAIL, { bottom: true });
  for (const [i, x] of LAMPS.entries()) {
    if (detail === 2 && i % 2) continue;
    for (const s of [1, -1]) {
      const z = x < FORK + 6 ? s * (HALF - 0.55) : (s > 0 ? southZ(x) + 4.7 : northZ(x) - 4), y = deck(x), t = detail === 3 ? 0.1 : 0.16, h = s > 0 ? 5 : 8.4;
      abox(out, 'steel', [x - t, y, z - t], [x + t, y + h, z + t], RAIL, { bottom: false });
      abox(out, 'steel', [x - t * 0.8, y + h - 0.4, s > 0 ? z - 1.1 : z], [x + t * 0.8, y + h - 0.2, s > 0 ? z : z + 1.1], RAIL, { bottom: true });
      if (detail === 3) taper(out, 'steel', x, z - s * 1, y + h - 1.15, [0.14, 0.14], y + h - 0.4, [0.27, 0.27], LAMP);
    }
  }
}

function build(out, detail) {
  piers(out, detail);
  arches(out, detail);
  masonry(out, detail);
  road(out, detail);
}
export const parts = { piers, arches, masonry, road };
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['steel', 'road'];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
