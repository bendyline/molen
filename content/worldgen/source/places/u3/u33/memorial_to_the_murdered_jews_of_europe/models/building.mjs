/**
 * Memorial to the Murdered Jews of Europe, Berlin (Peter Eisenman, 2005): 2,711 concrete slabs in a
 * grid of narrow lanes on a floor that falls away toward the middle, so the tops roll in one wave and
 * the floor in another.
 *
 * Frame (footprint.json): +X is east, +Z south; Y = 0 is the graded street level. ROWS lists, for each
 * of the 82 mapped lines from north to south, the columns in which a slab stands (OpenStreetMap maps
 * 2,604 of them; the 107 gaps closed are single ones inside full lines). The grid, the slabs'
 * 2.38 by 0.95 m and the greatest height of 4.7 m are given; the two waves are fitted to photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup; the coarser ones join neighbours into ridges.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
};

// biome-ignore format: one line of slabs per entry
const ROWS = [
  '36 41',
  '31-32 36-38 40-41',
  '25-26 29 31-33 35-37',
  '23 25-27 29-36 39-40',
  '13-14 16 21 23-36 39-41',
  '8 10-14 17-18 21-36 40-41',
  '7 10-14 16-38 40-41',
  '6-19 21-42',
  '7-10 12-19 21-42',
  '6-10 13-21 23-42',
  '7-11 13-21 23-41',
  '5-42',
  '5-42',
  '6-43',
  '5-43',
  '5-42',
  '6-43',
  '5-42 44',
  '5-43',
  '6-43',
  '5-44',
  '6-40 42-43',
  '5-40 42-43',
  '5-44',
  '4-43',
  '4-40 42',
  '4-40 42 45',
  '5-44',
  '5-46',
  '5-45',
  '4-46',
  '4-44',
  '4-44',
  '4-43',
  '4-43 47',
  '4-44 46-47',
  '4-44 46',
  '3-44 46',
  '3-43 47',
  '3-43 46-47',
  '4-43 45-48',
  '3-43 46-48',
  '3-43 46-48',
  '4-43 46-48',
  '3-43 46-47',
  '4-47',
  '4-47 49',
  '3-48',
  '4-45 48-49',
  '3-45 48-49',
  '2 4-35 37 39 43-45 48-49',
  '3-35 43-45 48',
  '2-36 38-47 49-50',
  '3-35 37-45 47-48',
  '3-35 37 39-45 47-49',
  '2-37 39-49',
  '2-37 40-45 47',
  '2-39 42-45',
  '2-40 44',
  '3-39 41-42',
  '2-39',
  '3-38',
  '3-36',
  '1-35',
  '1-30 32-33',
  '1-30',
  '1-25 28-29',
  '2-25 27',
  '1-26',
  '1-22 24',
  '1-18 20-22',
  '1-17 20',
  '1-16 18',
  '1-16',
  '1-11 13 15',
  '1-12',
  '0-9',
  '0-8',
  '1-3 5-7',
  '0-3 5',
  '0-4',
  '0-1',
];
const X0 = -95.3,
  PX = 3.3176,
  Z0 = -76.68,
  PZ = 1.8975; // the mapped grid
const LONG = 2.38 / 2,
  SHORT = 0.95 / 2;
/** Kerb line of the field. */
const EDGE = [
  [-99.5, 80.8],
  [75.8, 26.4],
  [41, -85.4],
  [22.3, -80.3],
  [11.3, -78],
  [-2.8, -77.3],
  [-80.5, -68.3],
];
const RIM = 0.32;
const TOPS = ['a09c96', '989490', 'a8a49d', '94908c'].map(rgb),
  SIDES = ['85827d', '7e7b77', '8b8882', '797672'].map(rgb);
const COBBLE = rgb('6f6b65'),
  KERB = rgb('9a958c'),
  PIT = rgb('2f2d2b');

const cells = ROWS.map((row) => {
  const on = new Set();
  for (const run of row.split(' ')) {
    const [a, b = a] = run.split('-').map(Number);
    for (let c = a; c <= b; c++) on.add(c);
  }
  return on;
});
const step = (t) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};
/** Distance from the kerb, metres. */
function inland(x, z) {
  let best = 1e9;
  EDGE.forEach(([ax, az], i) => {
    const [bx, bz] = EDGE[(i + 1) % EDGE.length];
    const ux = bx - ax,
      uz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)));
    best = Math.min(best, Math.hypot(x - ax - ux * t, z - az - uz * t));
  });
  return best;
}
const floorAt = (x, z) => {
  const d = inland(x, z);
  return (
    RIM -
    2.35 * step((d - 1) / 36) * (0.55 + 0.45 * step((x + 88) / 48)) +
    0.3 * step(d / 16) * Math.sin(x / 9 + z / 17)
  );
};
/** A stable scatter in 0..1 for a slab. */
const scatter = (r, c, k) => {
  const v = Math.sin(r * 12.9898 + c * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};
const topAt = (r, c, x, z) => {
  const d = inland(x, z),
    low = floorAt(x, z);
  const wave = 0.42 * Math.sin(x / 11 + z / 21 + 0.8) + 0.3 * Math.sin(z / 12 - x / 31);
  const y = RIM + 0.12 + step((d - 1.5) / 24) * (0.35 + 1.35 * step((x + 78) / 46)) + step(d / 18) * wave + (scatter(r, c, 1) - 0.5) * (d < 9 ? 0.7 : 0.16);
  return Math.max(low + (d < 7 && scatter(r, c, 2) < 0.3 ? 0.07 : 0.22), Math.min(low + 4.7, y));
};
const at = (r, c) => [X0 + PX * c, Z0 + PZ * r];
/** The two open stairs to the Information Centre, x0, z0, x1, z1. */
const STAIRS = [
  [49.4, -15.6, 56.2, 4.8],
  [26.6, 18.7, 42.2, 21.1],
];
for (const [x0, z0, x1, z1] of STAIRS)
  cells.forEach((on, r) => {
    for (const c of [...on]) {
      const [x, z] = at(r, c);
      if (x > x0 - 1.6 && x < x1 + 1.6 && z > z0 - 0.9 && z < z1 + 0.9) on.delete(c);
    }
  });

/** A slab without its underside: sides slightly leaning, top slightly tilted. */
function slab(out, [x0, z0], [x1, z1], y0, y1, shade, lean = [0, 0], tilt = [0, 0]) {
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  const B = (x, z) => [x, y0, z],
    T = (x, z) => [x + lean[0], y1 + (x - cx) * tilt[0] + (z - cz) * tilt[1], z + lean[1]];
  const side = SIDES[shade],
    top = TOPS[shade];
  quad4(out, 'concrete', B(x0, z1), B(x1, z1), T(x1, z1), T(x0, z1), side);
  quad4(out, 'concrete', B(x1, z0), B(x0, z0), T(x0, z0), T(x1, z0), side);
  quad4(out, 'concrete', B(x1, z1), B(x1, z0), T(x1, z0), T(x1, z1), side);
  quad4(out, 'concrete', B(x0, z0), B(x0, z1), T(x0, z1), T(x0, z0), side);
  quad4(out, 'concrete', T(x0, z1), T(x1, z1), T(x1, z0), T(x0, z0), top);
}

function slabs(out) {
  cells.forEach((on, r) => {
    for (const c of on) {
      const [x, z] = at(r, c);
      const y = topAt(r, c, x, z),
        low = floorAt(x, z);
      const k = Math.min(1, (y - low) / 3);
      const lean = [(scatter(r, c, 3) - 0.5) * 0.14 * k, (scatter(r, c, 4) - 0.5) * 0.14 * k];
      slab(out, [x - LONG, z - SHORT], [x + LONG, z + SHORT], low - 0.6, y, Math.floor(scatter(r, c, 5) * 4), lean, [(scatter(r, c, 6) - 0.5) * 0.03, (scatter(r, c, 7) - 0.5) * 0.03]);
    }
  });
}

/** Two slabs of neighbouring lines as one block. */
function pairs(out) {
  for (let r = 0; r < cells.length; r += 2)
    for (let c = 0; c < 51; c++) {
      const a = cells[r].has(c),
        b = cells[r + 1]?.has(c);
      if (!a && !b) continue;
      const [x, z] = at(a ? r : r + 1, c),
        z1 = at(b ? r + 1 : r, c)[1];
      const m = (z + z1) / 2;
      const y = topAt(r, c, x, m);
      slab(out, [x - LONG, z - SHORT], [x + LONG, z1 + SHORT], floorAt(x, m) - 0.6, y, Math.floor(scatter(r, c, 5) * 4), [0, 0], [0, a && b ? (topAt(r + 1, c, x, z1) - topAt(r, c, x, z)) * 0.3 : 0]);
    }
}

/** Whole columns as ridges that follow the wave: `wide` columns together, a knot every `every` lines. */
function ridges(out, wide, every) {
  for (let c = 0; c < 51; c += wide) {
    const lines = cells.map((on, r) => (on.has(Math.min(50, c + (wide >> 1))) ? r : -1)).filter((r) => r >= 0);
    if (lines.length < 2) continue;
    const from = lines[0],
      to = lines.at(-1);
    const n = Math.max(1, Math.round((to - from) / every));
    const x0 = at(0, c)[0] - LONG,
      x1 = at(0, Math.min(50, c + wide - 1))[0] + LONG,
      x = (x0 + x1) / 2;
    const knots = Array.from({ length: n + 1 }, (_, i) => {
      const r = from + ((to - from) * i) / n,
        z = Z0 + PZ * r;
      return [z + (i === 0 ? -SHORT : i === n ? SHORT : 0), floorAt(x, z) - 0.6, Math.max(floorAt(x, z) + 0.25, topAt(7, 7, x, z))];
    });
    const side = SIDES[0];
    for (let i = 0; i < n; i++) {
      const [z, b, t] = knots[i],
        [Z, B, T] = knots[i + 1];
      quad4(out, 'concrete', [x0, T, Z], [x1, T, Z], [x1, t, z], [x0, t, z], TOPS[c % 4]);
      tri(out, 'concrete', [x1, B, Z], [x1, b, z], [x1, t, z], side);
      tri(out, 'concrete', [x1, B, Z], [x1, t, z], [x1, T, Z], side);
      tri(out, 'concrete', [x0, b, z], [x0, B, Z], [x0, T, Z], side);
      tri(out, 'concrete', [x0, b, z], [x0, T, Z], [x0, t, z], side);
    }
    const [z, b, t] = knots[0],
      [Z, B, T] = knots[n];
    quad4(out, 'concrete', [x1, b, z], [x0, b, z], [x0, t, z], [x1, t, z], side);
    quad4(out, 'concrete', [x0, B, Z], [x1, B, Z], [x1, T, Z], [x0, T, Z], side);
  }
}

/** The cobbled floor: rings from the kerb to the middle, sunk with the ground. */
function ground(out, around, shares) {
  const rim = [];
  EDGE.forEach(([ax, az], i) => {
    const [bx, bz] = EDGE[(i + 1) % EDGE.length];
    const n = Math.max(1, Math.round((Math.hypot(bx - ax, bz - az) / 500) * around));
    for (let k = 0; k < n; k++) rim.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  });
  const c = [-10, 0];
  const ring = (t) => rim.map(([x, z]) => {
    const X = c[0] + (x - c[0]) * t,
      Z = c[1] + (z - c[1]) * t;
    return [X, t === 1 ? RIM : floorAt(X, Z), Z];
  });
  const rings = shares.map(ring),
    n = rim.length;
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    const a = rings[0][i],
      b = rings[0][k];
    quad4(out, 'floor', [a[0], -1.2, a[2]], [b[0], -1.2, b[2]], b, a, KERB);
    for (let j = 0; j + 1 < rings.length; j++) {
      const color = j === 0 ? KERB : COBBLE;
      tri(out, 'floor', rings[j][i], rings[j][k], rings[j + 1][k], color);
      tri(out, 'floor', rings[j][i], rings[j + 1][k], rings[j + 1][i], color);
    }
    tri(out, 'floor', rings.at(-1)[i], rings.at(-1)[k], [c[0], floorAt(...c), c[1]], COBBLE);
  }
}

/** Openings of the Information Centre below: the way in and the way out, walled, with their steps. */
function stairwells(out, detail) {
  for (const [x0, z0, x1, z1] of STAIRS) {
    const alongZ = z1 - z0 > x1 - x0;
    const y = Math.max(floorAt(x0, z0), floorAt(x1, z1), floorAt(x0, z1), floorAt(x1, z0), floorAt((x0 + x1) / 2, (z0 + z1) / 2)) + 0.12;
    abox(out, 'floor', [x0, y - 1.6, z0], [x1, y, z1], PIT, { bottom: false });
    const w = 0.3,
      H = y + 0.95;
    abox(out, 'concrete', [x0 - w, y - 1.6, z0], [x0, H, z1], SIDES[0], { bottom: false });
    abox(out, 'concrete', [x1, y - 1.6, z0], [x1 + w, H, z1], SIDES[0], { bottom: false });
    if (alongZ) abox(out, 'concrete', [x0 - w, y - 1.6, z1], [x1 + w, H, z1 + w], SIDES[0], { bottom: false });
    else abox(out, 'concrete', [x1, y - 1.6, z0 - w], [x1 + w, H, z1 + w], SIDES[0], { bottom: false });
    if (detail < 3) continue;
    const n = alongZ ? 14 : 12;
    for (let i = 0; i < n; i++) {
      const t = i / n,
        c = rgb(['8a867f', '7c7872', '6e6a65', '605d58'][Math.min(3, Math.floor(t * 4.6))]);
      const p = alongZ ? z0 + t * 9 : x0 + t * 7;
      if (alongZ) abox(out, 'floor', [x0 + 0.1, y - 0.1, p], [x1 - 0.1, y + 0.02 + (1 - t) * 0.05, p + 0.36], c, { bottom: false });
      else abox(out, 'floor', [p, y - 0.1, z0 + 0.1], [p + 0.33, y + 0.02 + (1 - t) * 0.05, z1 - 0.1], c, { bottom: false });
    }
  }
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['floor', 'concrete'] });
const raw = {
  skyline: (out) => {
    ground(out, 24, [1, 0.95, 0.72, 0.4]);
    ridges(out, 2, 19);
  },
  district: (out) => {
    ground(out, 40, [1, 0.97, 0.88, 0.74, 0.5]);
    ridges(out, 1, 7);
  },
  street: (out) => {
    ground(out, 48, [1, 0.97, 0.9, 0.8, 0.66, 0.45, 0.2]);
    pairs(out);
    stairwells(out, 2);
  },
  closeup: (out) => {
    ground(out, 90, [1, 0.98, 0.94, 0.88, 0.8, 0.7, 0.58, 0.44, 0.28, 0.12]);
    slabs(out);
    stairwells(out, 3);
  },
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
