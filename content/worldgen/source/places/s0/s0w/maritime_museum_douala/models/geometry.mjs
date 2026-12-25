/**
 * Musée Maritime de Douala, measured from two open corner photographs that were solved against the
 * mapped length: slate and white ship's stern with a blue mast on the street corner, a round top
 * deck under a blue canopy, a red frame on the left and a striped fin at each end.
 * +Z faces Rue de l'Hôpital, +X the side street; y = 0 is the pavement.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.67 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Museum glazing',
    roughness: 0.3,
  },
};
const white = rgb('eeeeea'),
  slate = rgb('727a87'),
  pale = rgb('a9afb6'),
  soffit = rgb('d8d8d2'),
  red = rgb('c42f3b'),
  blue = rgb('27478f'),
  canopy = rgb('3f5e8c'),
  under = rgb('32486b'),
  lattice = rgb('c2a679'),
  glass = rgb('4d5e6b'),
  sky = rgb('8fa9b8'),
  metal = rgb('d5d9db'),
  gold = rgb('d9a440'),
  ink = rgb('3a3b40'),
  concrete = rgb('b9b8b0');

// Walls of the stern: corner on the street crossing, back wall, junction with the red wing.
const X1 = 10.4,
  Z1 = 3.1,
  BACK = -5.25,
  LEFT = -14.8,
  WING = -5.25,
  WING_Z = 4.5;
const WHITE0 = 4.4,
  DECK = 12.45,
  SOFFIT = 14.5,
  LIP = 16.6,
  FIN = 17.55;

/** Half ellipses of the round deck, all cut by the back wall. */
const oval = (cx, rx, rz, n, y) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [cx + rx * Math.cos(a), y, BACK + (rz + 0.2) * Math.sin(a)];
  });
function band(out, slot, low, high, color) {
  for (let i = 0; i + 1 < low.length; i++)
    quad4(out, slot, low[i], high[i], high[i + 1], low[i + 1], color);
}
function lid(out, slot, ring, color, up) {
  for (let i = 1; i + 1 < ring.length; i++)
    if (up) tri(out, slot, ring[0], ring[i + 1], ring[i], color);
    else tri(out, slot, ring[0], ring[i], ring[i + 1], color);
}
/** A point of a wall face: f = front (+Z at depth z) or side (+X at depth x), u runs to the viewer's right. */
const front =
  (z) =>
  (u, y, d = 0) => [u, y, z + d];
const side =
  (x) =>
  (u, y, d = 0) => [x + d, y, u];
const plate = (out, slot, at, u0, y0, u1, y1, d, color, turned = false) => {
  const p = [at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d)];
  quad4(out, slot, ...(turned ? p.reverse() : p), color);
};
/** Rounded ship's window: `w` by `h`, on a wall that faces +Z (or +X when `turned`). */
function porthole(out, at, u, y, w, h, detail, turned, ring = pale) {
  const n = detail >= 2 ? 12 : 8;
  const loop = (k, d) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * (i + 0.5)) / n;
      const c = Math.cos(a),
        s = Math.sin(a);
      const e = (v) => Math.sign(v) * Math.sqrt(Math.abs(v));
      return at(
        u + (e(c) * w * k * 0.5 * (turned ? -1 : 1)) / 1,
        y + e(s) * h * k * 0.5,
        d,
      );
    });
  const outer = loop(1.22, 0.05),
    inner = loop(1, 0.09);
  for (let i = 1; i + 1 < n; i++) {
    tri(out, 'trim', outer[0], outer[i], outer[i + 1], ring);
    tri(out, 'glass', inner[0], inner[i], inner[i + 1], glass);
  }
}
/** Curtain wall between two heights, `nu` by `nv` panes with pale bars. */
function curtain(out, at, u0, u1, y0, y1, nu, nv, detail, turned, color = glass) {
  if (detail === 0) {
    plate(out, 'glass', at, u0, y0, u1, y1, 0, color, turned);
    return;
  }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = u0 + ((u1 - u0) * i) / nu,
        b = u0 + ((u1 - u0) * (i + 1)) / nu,
        c = y0 + ((y1 - y0) * j) / nv,
        d = y0 + ((y1 - y0) * (j + 1)) / nv;
      const light = (i * 3 + j * 2) % 5 === 0 ? sky : color;
      plate(out, 'glass', at, a, c, b, d, 0, light, turned);
    }
  const t = 0.045;
  for (let i = 0; i <= nu; i++) {
    const u = u0 + ((u1 - u0) * i) / nu;
    plate(out, 'trim', at, u - t, y0, u + t, y1, 0.05, metal, turned);
  }
  for (let j = 0; j <= nv; j++) {
    const y = y0 + ((y1 - y0) * j) / nv;
    plate(out, 'trim', at, u0, y - t, u1, y + t, 0.08, metal, turned);
  }
}

/** One of the two swelling balcony fronts: slate and white courses over a wall. */
const COURSES = [
  [7.45, 8.78, slate],
  [8.78, 9.6, white],
  [9.6, 10.07, slate],
  [10.07, 10.85, white],
  [10.85, DECK, slate],
];
/** Outline of the left balcony at height y: from its left end to the slanted cut beside the mast. */
function leftSwell(y, n) {
  const t = (y - 7.45) / (DECK - 7.45);
  const half = 4.5 + 0.9 * t,
    deep = 1.45 + 0.45 * t,
    end = 7.25 + 1.7 * t,
    mid = 4.6;
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (Math.PI - Math.acos((end - mid) / half)) * (i / n);
    return [mid + half * Math.cos(a), y, Z1 + deep * Math.sin(a)];
  });
}
/** Outline of the right balcony: from the cut beside the mast to the striped fin. */
function rightSwell(y, n) {
  const t = (y - 7.45) / (DECK - 7.45);
  const deep = 1.5 + 0.5 * t,
    end = -0.46 + 1.25 * t;
  const a0 = Math.acos((end - BACK) / 7.2);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + (Math.PI / 2 - a0) * (i / n);
    return [X1 + deep * Math.sin(a), y, BACK + 7.2 * Math.cos(a)];
  });
}
function balcony(out, swell, wall, windows, detail) {
  const n = [4, 7, 12, 18][detail];
  const rows = detail === 0 ? [[7.45, 8.78, slate], [8.78, 10.85, white], [10.85, DECK, slate]] : COURSES;
  for (const [y0, y1, color] of rows) {
    const a = swell(y0, n),
      b = swell(y1, n);
    for (let i = 0; i < n; i++) {
      tri(out, 'wall', a[i], a[i + 1], b[i + 1], color);
      tri(out, 'wall', a[i], b[i + 1], b[i], color);
    }
    // The slanted ends that return to the wall.
    for (const k of [0, n]) {
      const p = [a[k], b[k], wall(b[k]), wall(a[k])];
      if (k === 0) p.reverse();
      const flat = Math.abs(p[0][0] - p[3][0]) + Math.abs(p[0][2] - p[3][2]);
      const far = Math.abs(p[1][0] - p[2][0]) + Math.abs(p[1][2] - p[2][2]);
      if (flat > 0.02 && far > 0.02) {
        tri(out, 'wall', p[0], p[1], p[2], color);
        tri(out, 'wall', p[0], p[2], p[3], color);
      }
    }
  }
  const low = swell(7.45, n);
  for (let i = 0; i < n; i++) {
    const p = [low[i], wall(low[i]), wall(low[i + 1]), low[i + 1]];
    if (Math.abs(p[0][0] - p[1][0]) + Math.abs(p[0][2] - p[1][2]) > 0.02)
      tri(out, 'wall', p[0], p[1], p[2], soffit);
    if (Math.abs(p[2][0] - p[3][0]) + Math.abs(p[2][2] - p[3][2]) > 0.02)
      tri(out, 'wall', p[0], p[2], p[3], soffit);
  }
  const top = swell(DECK, n);
  for (let i = 0; i < n; i++) {
    const p = [top[i], top[i + 1], wall(top[i + 1]), wall(top[i])];
    if (Math.abs(p[1][0] - p[2][0]) + Math.abs(p[1][2] - p[2][2]) > 0.02)
      tri(out, 'wall', p[0], p[1], p[2], pale);
    if (Math.abs(p[0][0] - p[3][0]) + Math.abs(p[0][2] - p[3][2]) > 0.02)
      tri(out, 'wall', p[0], p[2], p[3], pale);
  }
  if (detail > 0)
    for (const [y0, y1] of [
      [8.82, 9.56],
      [10.12, 10.82],
    ])
      for (const [t, w, color] of windows) {
        const at = (y, f) => {
          const r = swell(y, 40),
            k = Math.max(0, Math.min(39.999, f * 40)),
            i = Math.floor(k);
          const p = r[i].map((v, j) => v + (r[i + 1][j] - v) * (k - i));
          const e = [r[i + 1][0] - r[i][0], r[i + 1][2] - r[i][2]];
          const l = Math.sqrt(e[0] ** 2 + e[1] ** 2);
          return [p[0] - (e[1] / l) * 0.07, y, p[2] + (e[0] / l) * 0.07];
        };
        const q = [at(y0, t), at(y0, t + w), at(y1, t + w), at(y1, t)];
        tri(out, 'glass', q[0], q[1], q[2], color);
        tri(out, 'glass', q[0], q[2], q[3], color);
      }
  // Deck rail.
  if (detail > 0)
    for (const h of detail >= 2 ? [0.35, 0.65, 0.95] : [0.9])
      for (let i = 0; i < n; i++)
        beam(out, 'trim', up(top[i], h), up(top[i + 1], h), 0.05, 0.05, metal);
}
const up = ([x, y, z], h) => [x, y + h, z];

function stern(out, detail) {
  const F = front(Z1),
    R = side(X1);
  // Ground floor: glass a little behind the white walls.
  box(out, 'base', [WING, -1.75, BACK], [X1 - 0.2, 0.12, Z1 - 0.1], concrete);
  curtain(out, front(Z1 - 0.25), WING, X1 - 0.85, 0.12, WHITE0, 13, 5, detail, false);
  curtain(out, side(X1 - 0.85), Z1 - 0.25, BACK, 0.12, WHITE0, 7, 5, detail, false);
  quad4(
    out,
    'wall',
    [WING, WHITE0, Z1 - 0.3],
    [X1 - 0.9, WHITE0, Z1 - 0.3],
    [X1, WHITE0, Z1],
    [WING, WHITE0, Z1],
    soffit,
  );
  quad4(
    out,
    'wall',
    [X1 - 0.9, WHITE0, Z1 - 0.3],
    [X1 - 0.9, WHITE0, BACK],
    [X1, WHITE0, BACK],
    [X1, WHITE0, Z1],
    soffit,
  );
  if (detail > 0) {
    // Entrance portal.
    box(out, 'wall', [-1.12, 0.1, Z1 - 0.3], [-0.72, 3.2, Z1 + 0.25], slate);
    box(out, 'wall', [4.72, 0.1, Z1 - 0.3], [5.12, 3.2, Z1 + 0.25], slate);
    box(out, 'wall', [-1.12, 2.85, Z1 - 0.3], [5.12, 3.2, Z1 + 0.25], slate);
  }
  // White walls up to the open deck.
  plate(out, 'wall', F, WING, WHITE0, X1, DECK, 0, white);
  plate(out, 'wall', R, Z1, WHITE0, BACK, DECK, 0, white);
  quad4(out, 'base', [WING, DECK, Z1], [X1, DECK, Z1], [X1, DECK, BACK], [WING, DECK, BACK], concrete);
  if (detail === 0) {
    plate(out, 'glass', F, -4.5, 5.75, 9.4, 6.4, 0.06, glass);
    plate(out, 'glass', R, 1.7, 5.75, -4.2, 6.4, 0.06, glass);
  } else {
    for (const u of [8.9, 6.35, 3.8, 1.23, -1.4, -4.0]) porthole(out, F, u, 6.08, 0.86, 0.68, detail);
    for (const u of [1.25, -1.15, -3.75]) porthole(out, R, u, 6.08, 0.86, 0.68, detail, true);
    // Badge and name.
    box(out, 'wall', [-4.0, 8.6, Z1], [-1.75, 10.65, Z1 + 0.14], pale);
    const disc = (r, d, color) => {
      const n = 14;
      const p = Array.from({ length: n }, (_, i) => {
        const a = (2 * Math.PI * i) / n;
        return [-2.875 + r * Math.cos(a), 9.62 + r * Math.sin(a), Z1 + d];
      });
      for (let i = 1; i + 1 < n; i++) tri(out, 'trim', p[0], p[i], p[i + 1], color);
    };
    disc(0.92, 0.18, gold);
    disc(0.5, 0.22, blue);
    box(out, 'trim', [-0.8, 4.86, Z1], [5.35, 5.24, Z1 + 0.1], ink);
    box(out, 'trim', [1.9, 4.46, Z1], [3.45, 4.8, Z1 + 0.1], ink);
    if (detail >= 2) {
      box(out, 'trim', [-0.6, 4.95, Z1 + 0.1], [5.15, 5.15, Z1 + 0.13], gold);
      box(out, 'trim', [2.05, 4.54, Z1 + 0.1], [3.3, 4.72, Z1 + 0.13], gold);
    }
  }
  balcony(
    out,
    leftSwell,
    (p) => [p[0], p[1], Z1],
    [
      [0.12, 0.05, sky],
      [0.21, 0.06, sky],
      [0.62, 0.07, sky],
      [0.76, 0.08, glass],
    ],
    detail,
  );
  balcony(
    out,
    rightSwell,
    (p) => [X1, p[1], p[2]],
    [
      [0.6, 0.09, sky],
      [0.79, 0.09, glass],
    ],
    detail,
  );
  mast(out, detail);
}
/** Blue half round on the corner, with a white ring and a white cap. */
function mast(out, detail) {
  const n = [4, 6, 10, 14][detail];
  const ring = (y, r = 0.58) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = -Math.PI / 4 - 0.25 + ((Math.PI + 0.5) * i) / n;
      return [X1 + 0.12 + r * Math.cos(a), y, Z1 + 0.12 + r * Math.sin(a)];
    });
  const rows = [
    [6.5, 11.72, blue],
    [11.72, 11.84, white],
    [11.84, 12.5, blue],
    [12.5, 13.4, pale],
  ];
  for (const [y0, y1, color] of detail === 0 ? [[6.5, 12.5, blue], rows[3]] : rows)
    band(out, 'wall', ring(y0), ring(y1), color);
  lid(out, 'wall', ring(6.5), slate, false);
  lid(out, 'wall', ring(13.4), pale, true);
  // Back of the free-standing cap.
  const a = ring(DECK),
    b = ring(13.4);
  quad4(out, 'wall', a[n], b[n], b[0], a[0], pale);
}

function roundDeck(out, detail) {
  const n = [10, 18, 28, 40][detail];
  // Open deck: glazing set back, thin posts, then the flaring slate ring.
  const glaze = [3, 3, 3, 3][detail];
  curtain(out, front(Z1 - 0.6), WING, X1 - 0.6, DECK, SOFFIT, 13, glaze, detail, false);
  curtain(out, side(X1 - 0.6), Z1 - 0.6, BACK, DECK, SOFFIT, 7, glaze, detail, false);
  const low = oval(5.8, 7.3, 10.15, n, SOFFIT),
    mid = oval(5.4, 7.85, 10.4, n, SOFFIT + 0.45),
    lip = oval(3.85, 9.9, 11.05, n, LIP),
    eave = oval(3.6, 10.5, 11.15, n, 18.15);
  band(out, 'wall', low, mid, pale);
  band(out, 'wall', mid, lip, slate);
  lid(out, 'wall', low, soffit, false);
  lid(out, 'base', oval(3.85, 9.7, 10.85, n, LIP - 0.7), concrete, true);
  const inner = oval(3.85, 9.7, 10.85, n, LIP);
  band(out, 'wall', lip, inner, slate);
  band(out, 'wall', [...inner].reverse(), oval(3.85, 9.7, 10.85, n, LIP - 0.7).reverse(), slate);
  // Closed back of the drum.
  const ends = (r) => [r[0], r[r.length - 1]];
  for (const [a, b, color] of [
    [low, mid, pale],
    [mid, lip, slate],
  ]) {
    const [p, q] = ends(a),
      [s, t] = ends(b);
    quad4(out, 'wall', q, t, s, p, color);
  }
  // Blue canopy: thin, dark below, a shallow cone above.
  const peak = [3.6, 18.85, BACK + 3.2];
  const top = eave.map((p) => up(p, 0.14));
  band(out, 'trim', eave, top, pale);
  for (let i = 0; i < n; i++) tri(out, 'roof', top[i], peak, top[i + 1], canopy);
  tri(out, 'roof', top[n], peak, top[0], canopy);
  quad4(out, 'trim', eave[n], top[n], top[0], eave[0], pale);
  lid(out, 'trim', eave, under, false);
  const posts = [0, 4, 7, 7][detail];
  for (let i = 0; i < posts; i++) {
    const k = Math.round((n * (i + 0.5)) / posts);
    const p = lip[k];
    beam(out, 'trim', p, [p[0], 18.16, p[2]], 0.09, 0.09, metal);
  }
  if (detail > 0) {
    for (const h of detail >= 2 ? [0.22, 0.44] : [0.42])
      for (let i = 0; i < n; i++) beam(out, 'trim', up(lip[i], h), up(lip[i + 1], h), 0.05, 0.05, metal);
    // Posts between the balconies and the ring.
    for (const [x, z] of [
      [0.7, 4.25],
      [4.6, 4.75],
      [8.4, 4.1],
      [11.35, 0.2],
      [12.0, -3.4],
    ])
      beam(out, 'trim', [x, DECK, z], [x, SOFFIT + 0.02, z], 0.13, 0.13, metal);
  }
  if (detail >= 2)
    // Diamond lattice under the canopy.
    for (let i = 0; i < 9; i++) {
      const a = 0.35 + i * 0.27,
        r = 0.72;
      const c = [3.6 + 10.5 * r * Math.cos(a), 18.08, BACK + 11 * r * Math.sin(a)];
      quad4(
        out,
        'trim',
        [c[0] - 1.05, 18.08, c[2]],
        [c[0], 18.08, c[2] - 1.05],
        [c[0] + 1.05, 18.08, c[2]],
        [c[0], 18.08, c[2] + 1.05],
        lattice,
      );
    }
}

function wing(out, detail) {
  const top = 17.25;
  const P = front(WING_Z - 0.15),
    B = front(WING_Z + 0.2);
  box(out, 'base', [LEFT + 0.1, -1.75, BACK], [WING, 0.12, WING_Z - 0.2], concrete);
  // Slate panel in a red frame that turns the corner.
  plate(out, 'wall', P, LEFT + 0.3, 0.1, WING, top, 0, slate);
  box(out, 'wall', [WING - 1.35, -0.4, WING_Z - 0.2], [WING, top, WING_Z + 0.17], red);
  box(out, 'wall', [LEFT + 0.3, 15.0, WING_Z - 0.2], [WING - 1.35, top, WING_Z + 0.17], red);
  plate(out, 'wall', side(WING), WING_Z, 0, 0.9, top, 0, red);
  plate(out, 'wall', side(WING), 0.9, DECK, BACK, top, 0, slate);
  quad4(
    out,
    'base',
    [LEFT, top - 0.02, WING_Z],
    [WING, top - 0.02, WING_Z],
    [WING, top - 0.02, BACK],
    [LEFT, top - 0.02, BACK],
    concrete,
  );
  // White panel that hangs in front of the slate one.
  box(out, 'wall', [LEFT + 0.3, 4.27, WING_Z - 0.2], [-9.55, 12.05, WING_Z + 0.2], white);
  if (detail === 0) {
    plate(out, 'glass', P, -13.6, 12.5, -7.2, 13.1, 0.06, glass);
  } else {
    for (const u of [-7.45, -8.85, -10.55, -11.95, -13.35])
      porthole(out, P, u, 12.72, 0.74, 0.74, detail, false, white);
    for (const y of [9.45, 5.9])
      for (const u of [-7.45, -8.85]) porthole(out, P, u, y, 0.74, 0.74, detail, false, white);
    for (const u of [-13.2, -10.95]) porthole(out, B, u, 5.92, 0.6, 0.7, detail);
  }
  curtain(out, front(WING_Z - 0.06), -13.9, WING - 1.35, 0.2, 2.95, 8, 3, detail, false);
  // Blue shed roof on short posts.
  box(out, 'roof', [LEFT - 0.1, 17.62, BACK - 0.1], [WING + 0.5, 17.78, WING_Z + 0.75], canopy);
  if (detail > 0)
    for (const x of [-14.2, -11.4, -8.4, -5.6])
      box(out, 'trim', [x - 0.05, top, WING_Z - 0.1], [x + 0.05, 17.63, WING_Z], metal);
  // Beam and glazing that join the wing to the round deck.
  box(out, 'wall', [WING, SOFFIT + 0.45, 1.4], [-1.4, 15.85, Z1 - 0.05], slate);
}

/** Striped slate fin; `at(u, y, d)` runs out from the wall. */
function fin(out, corners, thick, dir, detail) {
  const [a, b, c, d] = corners; // wall-bottom, tip-bottom, tip-top, wall-top
  const shift = (p) => p.map((v, i) => v + dir[i] * thick);
  quad4(out, 'wall', a, b, c, d, slate);
  const [e, f, g, h] = corners.map(shift);
  quad4(out, 'wall', f, e, h, g, slate);
  quad4(out, 'wall', b, f, g, c, white);
  quad4(out, 'wall', d, c, g, h, white);
  const step = [0, 1.54, 0.77, 0.77][detail];
  if (!step) return;
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  const lines = Math.floor((c[1] - b[1] - 0.3) / step);
  const w = detail === 1 ? 0.075 : 0.045;
  for (let i = 1; i <= lines; i++) {
    const at = (y) => (y - b[1]) / (c[1] - b[1]);
    const y = c[1] - i * step;
    for (const [p, q, r, s, sign] of [
      [a, b, c, d, -1],
      [f, e, h, g, 1],
    ]) {
      const off = (v) => v.map((x, j) => x + dir[j] * 0.035 * sign);
      quad4(
        out,
        'trim',
        off(mix(p, s, at(y - w))),
        off(mix(q, r, at(y - w))),
        off(mix(q, r, at(y + w))),
        off(mix(p, s, at(y + w))),
        white,
      );
    }
  }
}

function rear(out, detail) {
  // Not seen in any open photograph: plain wall with two window rows.
  const at = front(BACK - 0.06);
  plate(out, 'wall', at, X1, -0.5, WING, DECK, 0, white);
  plate(out, 'wall', at, X1 - 0.6, DECK, WING, SOFFIT, 0, white);
  plate(out, 'wall', at, -1.4, SOFFIT, WING, 15.85, 0, white);
  plate(out, 'wall', at, WING, -0.5, LEFT, 17.25, 0, white);
  if (detail === 0) return;
  for (const y of [5.4, 9.2])
    for (const x of [-12.4, -9.4, -2.6, 0.6, 3.8, 7])
      plate(out, 'glass', at, x + 0.75, y, x - 0.75, y + 1.3, -0.05, glass);
}

function build(out, detail) {
  stern(out, detail);
  roundDeck(out, detail);
  wing(out, detail);
  rear(out, detail);
  // Right fin at the back corner, seen from the street crossing; left fin at the far end.
  fin(
    out,
    [
      [X1 - 0.6, -1.6, BACK + 0.32],
      [13.45, -1.6, BACK + 0.32],
      [14.5, FIN, BACK + 0.32],
      [X1 - 0.6, FIN, BACK + 0.32],
    ],
    0.32,
    [0, 0, -1],
    detail,
  );
  fin(
    out,
    [
      [LEFT + 0.32, -1.6, 6.15],
      [LEFT + 0.32, -1.6, BACK],
      [LEFT + 0.32, 17.2, BACK],
      [LEFT + 0.32, 17.2, 5.95],
    ],
    0.32,
    [-1, 0, 0],
    detail,
  );
  box(out, 'base', [-1.4, -1.75, Z1 - 0.2], [5.4, 0.1, Z1 + 1.3], concrete);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -1, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -1, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -1, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -1, maxTriangles: 64000 });
