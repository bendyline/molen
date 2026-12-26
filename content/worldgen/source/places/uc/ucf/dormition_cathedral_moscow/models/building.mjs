/**
 * The Cathedral of the Dormition in the Moscow Kremlin, Aristotele Fioravanti, 1475-1479: a plain box
 * of white stone under a ring of round gables (zakomaras), five broad gilded domes on white drums, five
 * low apses between tall corner piers, and painted portals under copper hoods.
 *
 * Frame (footprint.json): the central dome stands at the origin, +X runs east to the apses and +Z south
 * to Cathedral Square. Plan, piers and domes are the mapped ones; heights of walls, drums and crosses are
 * read from the photographs in reference-observations.json against the mapped 20 m walls and 33.6 / 40.4 m
 * domes. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.32, metallic: 0.55 },
};

const STONE = rgb('e8dcc4'),
  PALE = rgb('f2e8d5'),
  SHADE = rgb('bcb19a'),
  WHITE = rgb('efebe1'),
  COPPER = rgb('5a615a'),
  COPPER_B = rgb('4a504b'),
  GOLD = rgb('e2ae4a'),
  GOLD_B = rgb('cd9a42'),
  DARK = rgb('2f2c2a'),
  RUST = rgb('8d5a44'),
  OCHRE = rgb('a88455'),
  BLUE = rgb('6d7c82'),
  FLESH = rgb('b98d63'),
  STEP = rgb('b8a892');

const XS = [-17.3, -8.7, 0, 8.6]; // bays along the south and north walls
const ZS = [-8.9, -0.25, 8.4]; // bays across
const PX = [-21.5, -13, -4.4, 4.4, 12.7];
const PZ = [-13.2, -4.6, 4.1, 12.7];
const X0 = -22, X1 = 13.4, Z0 = -13.9, Z1 = 13.4;
const SPRING = 19.6, RISE = 3.3;

const pick = (detail, ...values) => values[detail];
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A flat thing standing off a wall: its front, its sides and, when `caps`, its top and underside. */
function strip(out, slot, F, u0, u1, y0, y1, d0, d1, color, caps = false) {
  pane(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
  if (!caps) return;
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
}

/** Points of an arch over half-width hw, [u, y] from left to right. */
const archPts = (hw, rise, n, keel = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const c = -Math.cos((i / n) * Math.PI);
    const s = Math.sin((i / n) * Math.PI);
    return [hw * c, rise * ((1 - keel) * s + keel * Math.pow(1 - Math.abs(c), 1.6))];
  });

/** A round-headed (or keeled) opening filled with one colour. */
function archPane(out, slot, F, u, y0, hw, spring, rise, n, d, color, keel = 0) {
  const p = [[-hw, y0], [hw, y0], ...archPts(hw, rise, n, keel).reverse().map(([a, b]) => [a, spring + b])];
  for (let i = 1; i + 1 < p.length; i++) {
    if (Math.hypot(p[i][0] - p[i + 1][0], p[i][1] - p[i + 1][1]) < 1e-4) continue;
    tri(out, slot, F.P(u + p[0][0], p[0][1], d), F.P(u + p[i][0], p[i][1], d), F.P(u + p[i + 1][0], p[i + 1][1], d), color);
  }
}

/** The band between two arches on a wall, its outer and inner edges carried back to the wall. */
function archivolt(out, slot, F, u, y, inner, outer, d1, d0, color, reveal = false) {
  const p = (q, d) => F.P(u + q[0], y + q[1], d);
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    quad4(out, slot, p(a, d1), p(b, d1), p(B, d1), p(A, d1), color);
    if (d0 !== undefined) quad4(out, slot, p(A, d1), p(B, d1), p(B, d0), p(A, d0), color);
    if (reveal) quad4(out, slot, p(a, d0), p(b, d0), p(b, d1), p(a, d1), color);
  }
}

/** A hipped or mansard roof: from the rectangle lo [x0, z0, x1, z1] at y0 to hi at y1. */
function hip(out, slot, lo, hi, y0, y1, color, { top = slot, topColor = color } = {}) {
  const ring = ([a, b, c, d], y) => [[a, y, d], [c, y, d], [c, y, b], [a, y, b]];
  const L = ring(lo, y0), H = ring(hi, y1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const same = Math.hypot(H[i][0] - H[j][0], H[i][2] - H[j][2]) < 1e-4;
    if (same) tri(out, slot, L[i], L[j], H[i], color);
    else quad4(out, slot, L[i], L[j], H[j], H[i], color);
  }
  if (Math.abs(hi[2] - hi[0]) > 1e-4 && Math.abs(hi[3] - hi[1]) > 1e-4) quad4(out, top, ...H, topColor);
}

/** An onion or helmet dome from its lip at y0 to its tip at y1; `belly` is its widest radius. */
function onion(out, slot, c, belly, y0, y1, sides, color, detail, { lip = 0.84, shape = ONION } = {}) {
  const pts = detail > 1 ? shape : shape.filter((_, i) => (detail ? i % 2 === 0 : [0, 2, 4, 6, 10].includes(i)));
  const layers = pts.map(([t, r]) => [lerp(y0, y1, t), belly * r, belly * r]);
  layers[0][1] = layers[0][2] = belly * lip;
  lathe(out, slot, c, layers, sides, color);
}
const ONION = [[0, 0.84], [0.07, 0.94], [0.16, 0.995], [0.26, 0.99], [0.37, 0.93], [0.48, 0.8], [0.58, 0.61], [0.67, 0.41], [0.77, 0.23], [0.88, 0.11], [1, 0.045]];

/** An Orthodox cross, broad side to the west and east, on a small ball. */
function cross(out, slot, [x, z], y, h, color, detail) {
  const t = Math.max(0.09, h * 0.035);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y, t * 1.3, t * 1.3], [y + h, t * 0.8, t * 0.8]], 3, color);
    if (detail === 1) abox(out, slot, [x - t, y + h * 0.62, z - h * 0.24], [x + t, y + h * 0.7, z + h * 0.24], color);
    return;
  }
  lathe(out, slot, [x, z], [[y, h * 0.03, h * 0.03], [y + h * 0.08, h * 0.085, h * 0.085], [y + h * 0.16, h * 0.03, h * 0.03]], detail === 3 ? 10 : 6, color);
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.62, z - h * 0.26], [x + t * 0.8, y + h * 0.62 + t * 2, z + h * 0.26], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.8, z - h * 0.12], [x + t * 0.8, y + h * 0.8 + t * 2, z + h * 0.12], color);
  if (detail === 3) quad4(out, slot, [x + t * 0.9, y + h * 0.36, z + h * 0.14], [x + t * 0.9, y + h * 0.44, z - h * 0.14], [x + t * 0.9, y + h * 0.44 + t * 2, z - h * 0.14], [x + t * 0.9, y + h * 0.36 + t * 2, z + h * 0.14], color);
}

/** Barrel vault roof over a bay: `axis` 'x' or 'z', centred at c, from a to b, open underneath. */
function barrel(out, slot, axis, c, a, b, hw, y, rise, n, color) {
  const p = archPts(hw, rise, n);
  const at = (q, k) => (axis === 'x' ? [k, y + q[1], c + q[0]] : [c + q[0], y + q[1], k]);
  for (let i = 0; i < n; i++) {
    const v = [at(p[i], a), at(p[i], b), at(p[i + 1], b), at(p[i + 1], a)];
    quad4(out, slot, ...(axis === 'x' ? v.reverse() : v), color);
  }
}
/** The round gable over one bay, with its gilded edge standing proud of the wall. */
function gable(out, F, u, detail) {
  const n = pick(detail, 4, 6, 8, 14);
  const o = archPts(4.25, RISE, n);
  for (let i = 0; i < n; i++) {
    if (i === 0 || i === n - 1) {
      const m = i ? o[n - 1] : o[1];
      const e = i ? o[n] : o[0];
      const a = [F.P(u + e[0], SPRING, 0), F.P(u + m[0], SPRING, 0), F.P(u + m[0], SPRING + m[1], 0)];
      tri(out, 'stone', ...(i ? [a[1], a[0], a[2]] : a), STONE);
    } else pane4(out, F, [u + o[i][0], SPRING], [u + o[i + 1][0], SPRING], [u + o[i + 1][0], SPRING + o[i + 1][1]], [u + o[i][0], SPRING + o[i][1]]);
  }
  if (detail === 0) return;
  archivolt(out, 'copper', F, u, SPRING, archPts(3.95, RISE - 0.3, n), archPts(4.35, RISE + 0.12, n), 0.55, detail > 1 ? -0.4 : -0.1, COPPER_B, detail === 3);
  if (detail > 1) archivolt(out, 'gold', F, u, SPRING, archPts(4.1, RISE - 0.14, n), archPts(4.36, RISE + 0.13, n), 0.62, undefined, GOLD);
}
const pane4 = (out, F, a, b, c, d) => quad4(out, 'stone', F.P(...a, 0), F.P(...b, 0), F.P(...c, 0), F.P(...d, 0), STONE);

const slit = (out, F, u, y0, y1, w, detail, d = 0) => {
  if (detail < 2) return pane(out, 'paint', F, u - w * 0.7, u + w * 0.7, y0, y1, d + 0.12, DARK);
  archPane(out, 'paint', F, u, y0, w / 2, y1 - w / 2, w / 2, detail === 3 ? 6 : 2, d + 0.07, DARK);
  if (detail < 3) return;
  archivolt(out, 'stone', F, u, y1 - w / 2, archPts(w / 2, w / 2, 6), archPts(w * 0.95, w * 0.95, 6), d + 0.13, d, PALE);
  for (const s of [-1, 1]) strip(out, 'stone', F, u + s * w * 0.72 - w * 0.22, u + s * w * 0.72 + w * 0.22, y0, y1 - w / 2, d, d + 0.13, PALE);
};

/** The blind arcade on colonnettes that rings the walls at mid height. */
function belt(out, F, u, half, detail) {
  if (detail === 0) return;
  if (detail === 1) return pane(out, 'stone', F, u - half, u + half, 7.2, 10.2, 0.1, SHADE);
  const n = detail === 3 ? 7 : 5, w = (2 * half) / n;
  for (let i = 0; i <= n; i++) {
    const x = u - half + i * w;
    if (detail === 3) {
      lathe(out, 'stone', [F.P(x, 0, 0.16)[0], F.P(x, 0, 0.16)[2]], [[6.9, 0.2, 0.2], [7.1, 0.12, 0.12], [9.4, 0.11, 0.11], [9.6, 0.2, 0.2], [9.7, 0.2, 0.2]], 6, PALE);
      if (i < n) archivolt(out, 'stone', F, x + w / 2, 9.7, archPts(w * 0.34, w * 0.34, 5), archPts(w * 0.5, w * 0.5, 5), 0.24, 0, PALE);
    } else {
      pane(out, 'stone', F, x - 0.13, x + 0.13, 7, 9.7, 0.13, PALE);
      if (i < n) archivolt(out, 'stone', F, x + w / 2, 9.7, archPts(w * 0.3, w * 0.3, 2), archPts(w * 0.5, w * 0.5, 2), 0.13, undefined, PALE);
    }
  }
}

/** A painted portal: stepped round arches round the door, saints in an arcade, the icon, the hood. */
function portal(out, F, u, detail) {
  const n = pick(detail, 2, 4, 6, 12);
  const hw = 3.35;
  pane(out, 'paint', F, u - hw, u + hw, 1.1, 11.7, 0.09, RUST);
  archPane(out, 'paint', F, u, 11.7, hw, 11.7, 3.1, n, 0.09, detail === 0 ? RUST : BLUE);
  // The hood on its two brackets.
  const o = archPts(hw + 0.55, 3.6, n);
  for (let i = 0; i < n; i++) {
    const p = (q, d) => F.P(u + q[0], 11.7 + q[1], d);
    quad4(out, 'copper', p(o[i], 1.9), p(o[i + 1], 1.9), p(o[i + 1], -0.2), p(o[i], -0.2), COPPER);
    if (detail > 1) quad4(out, 'copper', p([o[i][0] * 0.95, o[i][1] * 0.95], -0.02), p([o[i + 1][0] * 0.95, o[i + 1][1] * 0.95], -0.02), p([o[i + 1][0] * 0.95, o[i + 1][1] * 0.95], 1.9), p([o[i][0] * 0.95, o[i][1] * 0.95], 1.9), COPPER_B);
    if (detail > 1) quad4(out, 'gold', p([o[i][0] * 0.95, o[i][1] * 0.95], 1.92), p([o[i + 1][0] * 0.95, o[i + 1][1] * 0.95], 1.92), p(o[i + 1], 1.92), p(o[i], 1.92), GOLD);
  }
  if (detail === 0) return;
  if (detail === 1) {
    pane(out, 'paint', F, u - hw, u + hw, 7.4, 10.6, 0.15, OCHRE);
    archPane(out, 'paint', F, u, 1.1, 1.1, 3.4, 1.1, 4, 0.2, DARK);
    return;
  }
  // The icon in the lunette: the Mother of God between angels.
  const fig = (x, y0, y1, w, c, d = 0.14) => {
    pane(out, 'paint', F, u + x - w, u + x + w, y0, y0 + (y1 - y0) * 0.72, d, c);
    archPane(out, 'gold', F, u + x, y0 + (y1 - y0) * 0.74, w * 0.55, y0 + (y1 - y0) * 0.86, (y1 - y0) * 0.14, detail === 3 ? 6 : 3, d, GOLD_B);
  };
  fig(0, 11.8, 14.5, 0.75, RUST);
  for (const s of [-1, 1]) fig(s * 1.75, 11.8, 13.6, 0.42, OCHRE);
  // Saints between colonnettes.
  const m = detail === 3 ? 8 : 5, w = (2 * hw) / m;
  pane(out, 'paint', F, u - hw, u + hw, 7.3, 10.9, 0.13, OCHRE);
  for (let i = 0; i <= m; i++) {
    const x = -hw + i * w;
    if (detail === 3) fbox(out, 'stone', F, u + x - 0.1, u + x + 0.1, 7.2, 10.2, 0.09, 0.32, FLESH);
    if (i < m) fig(x + w / 2, 7.4, 10.2, w * 0.24, i % 2 ? BLUE : RUST, 0.19);
  }
  fbox(out, 'stone', F, u - hw, u + hw, 6.9, 7.2, 0, 0.36, FLESH, { bottom: true });
  fbox(out, 'stone', F, u - hw, u + hw, 10.9, 11.2, 0, 0.3, FLESH, { bottom: true });
  // Archivolts round the door.
  const orders = detail === 3 ? 5 : 2;
  for (let i = 0; i < orders; i++) {
    const R = 2.9 - (i * 1.7) / orders, r = 2.9 - ((i + 1) * 1.7) / orders, d = 0.6 - i * 0.09;
    archivolt(out, 'stone', F, u, 3.5, archPts(r, r, n), archPts(R, R, n), d, i ? undefined : 0, i % 2 ? RUST : FLESH);
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [u - R, u - r] : [u + r, u + R];
      strip(out, 'stone', F, a, b, 1.1, 3.5, i ? d - 0.1 : 0, d, i % 2 ? RUST : FLESH);
    }
  }
  archPane(out, 'paint', F, u, 1.1, 1.2, 3.5, 1.2, n, 0.12, DARK);
}

/** Steps up to a portal. */
function steps(out, F, u, half, detail) {
  const n = pick(detail, 1, 1, 3, 5);
  for (let i = 0; i < n; i++) {
    const y = (1.1 * (i + 1)) / n, d = 4.2 - (i * 2.4) / n;
    fbox(out, 'stone', F, u - half - d * 0.6, u + half + d * 0.6, i ? y - 1.1 / n - 0.05 : -1.2, y, -0.2, d, STEP);
  }
}

/** One long or short wall: piers, gables, slits, belt. */
function wall(out, F, bays, posts, detail, { slits = true, door } = {}) {
  for (const [i, u] of bays.entries()) {
    gable(out, F, u, detail);
    if (!slits) continue;
    if (i !== door) {
      slit(out, F, u, 15.2, 18.4, 0.62, detail);
      belt(out, F, u, 3.35, detail);
      if (detail) slit(out, F, u, 7.5, 9.6, 0.62, Math.min(detail, 2), detail === 3 ? 0.03 : 0.05);
      if (detail === 3) {
        pane(out, 'paint', F, u - 0.45, u + 0.45, 3, 4, 0.07, DARK);
        for (const [a, b, y, Y] of [[-0.75, 0.75, 4, 4.25], [-0.75, 0.75, 2.75, 3], [-0.75, -0.45, 3, 4], [0.45, 0.75, 3, 4]]) fbox(out, 'stone', F, u + a, u + b, y, Y, 0, 0.16, PALE);
      }
    } else if (detail) {
      slit(out, F, u, 16.4, 18.6, 0.62, detail);
      portal(out, F, u, detail);
      steps(out, F, u, 3.2, detail);
    } else portal(out, F, u, 0);
  }
  for (const p of posts) {
    fbox(out, 'stone', F, p - 0.72, p + 0.72, -1.2, SPRING, -0.2, 0.75, STONE);
    if (detail > 1) {
      fbox(out, 'stone', F, p - 0.85, p + 0.85, SPRING - 0.55, SPRING + 0.1, -0.2, 0.95, PALE, { bottom: true });
      fbox(out, 'stone', F, p - 0.9, p + 0.9, -1.2, 0.9, -0.2, 1, PALE);
    }
    // Copper gutters fill the valleys between the gables.
    if (detail === 3) fbox(out, 'copper', F, p + 0.8, p + 0.98, 0.9, SPRING, 0.02, 0.2, COPPER_B);
  }
  if (detail > 1) {
    const a = posts[0], b = posts.at(-1);
    fbox(out, 'stone', F, a, b, -1.2, 0.75, -0.2, 0.32, PALE);
  }
}

function drum(out, [x, z], r, y0, y1, belly, tip, top, detail) {
  const sides = pick(detail, 7, 12, 20, 32);
  lathe(out, 'stone', [x, z], [[y0 - 1.2, r * 1.02, r * 1.02], [y1, r, r]], sides, WHITE, { capTop: detail === 0 });
  if (detail > 1) {
    lathe(out, 'copper', [x, z], [[y0 - 1, r * 1.45, r * 1.45], [y0 + 0.5, r * 1.015, r * 1.015]], sides, COPPER, { capTop: false });
    lathe(out, 'stone', [x, z], [[y1 - 1.1, r * 1.005, r * 1.005], [y1 - 0.95, r * 1.05, r * 1.05], [y1 - 0.6, r * 1.05, r * 1.05], [y1 - 0.5, r * 1.02, r * 1.02], [y1 - 0.2, r * 1.09, r * 1.09]], sides, PALE, { capTop: false });
  }
  if (detail > 0) {
    const w = detail === 1 ? 4 : 8;
    for (let i = 0; i < w; i++) {
      const a = ((i + 0.5) / w) * TAU;
      const F = facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      slit(out, F, 0, y0 + 1, y1 - 1.5, 0.6, detail === 3 ? 2 : detail, 0.06);
      if (detail === 3) for (const s of [-1, 1]) strip(out, 'stone', F, s * 0.5 - 0.09, s * 0.5 + 0.09, y0 + 0.9, y1 - 1.4, -0.05, 0.16, PALE);
    }
  }
  onion(out, 'gold', [x, z], belly, y1 - 0.2, tip, sides, GOLD, detail, { lip: 0.88 });
  if (detail === 3) lathe(out, 'gold', [x, z], [[y1 - 0.45, r * 1.06, r * 1.06], [y1 - 0.3, belly * 0.93, belly * 0.93], [y1 - 0.05, belly * 0.93, belly * 0.93]], sides, GOLD_B);
  cross(out, 'gold', [x, z], tip - 0.3, top - tip + 0.3, GOLD, detail);
}

/** The five apses, their domed copper roofs, and the frescoed gables above them. */
function east(out, detail) {
  const F = facade([X1, 0], [0, -1]);
  const list = [[-0.25, 3.95, 3.7, 2.7], [-10.25, 2.05, 2.1, 1.5], [-6.15, 2.05, 2.1, 1.5], [5.65, 2.05, 2.1, 1.5], [9.75, 2.05, 2.1, 1.5]];
  for (const [z, r, reach, rise] of list) {
    const n = pick(detail, r > 3 ? 4 : 2, 4, 8, r > 3 ? 18 : 12);
    const p = Array.from({ length: n + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI;
      return [X1 + Math.cos(a) * reach, z + Math.sin(a) * r];
    });
    for (let i = 0; i < n; i++) {
      const [a, b] = [p[i], p[i + 1]];
      quad4(out, 'stone', [b[0], -1.2, b[1]], [a[0], -1.2, a[1]], [a[0], 13.3, a[1]], [b[0], 13.3, b[1]], STONE);
    }
    const m = pick(detail, 1, 2, 3, 5);
    const at = (i, j) => {
      const t = (j / m) * (Math.PI / 2), a = -Math.PI / 2 + (i / n) * Math.PI, k = 1.05;
      return [X1 + Math.cos(a) * reach * Math.cos(t) * k, 13.3 + rise * Math.sin(t), z + Math.sin(a) * r * Math.cos(t) * k];
    };
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const q = [at(i + 1, j), at(i, j), at(i, j + 1), at(i + 1, j + 1)];
        if (j === m - 1) tri(out, 'copper', q[0], q[1], q[2], COPPER);
        else quad4(out, 'copper', ...q, COPPER);
      }
    if (detail > 1) {
      // Lip of the roof, slender shafts and windows on the curve.
      for (let i = 0; i < n; i++) {
        const [a, b] = [at(i, 0), at(i + 1, 0)];
        quad4(out, 'copper', [b[0], 13, b[2]], [a[0], 13, a[2]], a, b, COPPER_B);
        const [c, e] = [p[i], p[i + 1]];
        quad4(out, 'copper', [c[0], 13.02, c[1]], [a[0], 13, a[2]], [b[0], 13, b[2]], [e[0], 13.02, e[1]], COPPER_B);
      }
      const w = r > 3 ? [-0.95, -0.32, 0.32, 0.95] : [-0.45, 0.45];
      for (const a of w) {
        const c = [X1 + Math.cos(a) * reach, z + Math.sin(a) * r];
        const S = facade(c, [Math.sin(a), -Math.cos(a)]);
        slit(out, S, 0, 7.2, 10.6, 0.7, detail, 0.05);
      }
      const shafts = r > 3 ? [-1.3, -0.64, 0, 0.64, 1.3] : [-1.15, 0, 1.15];
      for (const a of shafts) lathe(out, 'stone', [X1 + Math.cos(a) * (reach + 0.04), z + Math.sin(a) * (r + 0.04)], [[-1.2, 0.2, 0.2], [13, 0.2, 0.2]], detail === 3 ? 6 : 4, PALE, { capTop: false });
    } else for (const s of [-0.4, 0.4]) {
      const a = r > 3 ? s : 0;
      if (r < 3 && s > 0) continue;
      const S = facade([X1 + Math.cos(a) * reach, z + Math.sin(a) * r], [Math.sin(a), -Math.cos(a)]);
      if (detail) pane(out, 'paint', S, -0.4, 0.4, 7, 10.6, 0.14, DARK);
    }
  }
  // Frescoes in the gables, under deep copper hoods.
  for (const z of ZS) {
    const u = -z, n = pick(detail, 4, 6, 8, 14);
    pane(out, 'paint', F, u - 3.7, u + 3.7, 15.6, SPRING, 0.08, OCHRE);
    archPane(out, 'paint', F, u, SPRING, 3.7, SPRING, RISE - 0.45, n, 0.08, OCHRE);
    const o = archPts(4.3, RISE + 0.08, n);
    for (let i = 0; i < n; i++) {
      const p = (q, k, d) => F.P(u + q[0] * k, SPRING + q[1] * k, d);
      quad4(out, 'copper', p(o[i], 1, 2.1), p(o[i + 1], 1, 2.1), p(o[i + 1], 1, -0.6), p(o[i], 1, -0.6), COPPER);
      if (detail) quad4(out, 'copper', p(o[i], 0.93, -0.05), p(o[i + 1], 0.93, -0.05), p(o[i + 1], 0.93, 2.1), p(o[i], 0.93, 2.1), COPPER_B);
      if (detail) quad4(out, 'gold', p(o[i], 0.93, 2.12), p(o[i + 1], 0.93, 2.12), p(o[i + 1], 1, 2.12), p(o[i], 1, 2.12), GOLD);
    }
    if (detail > 1) {
      pane(out, 'paint', F, u - 3.4, u + 3.4, 16, 17, 0.13, BLUE);
      for (const [x, y0, y1, w] of [[0, 17, 21.6, 0.95], [-1.9, 17, 20.6, 0.5], [1.9, 17, 20.6, 0.5], [-2.9, 17, 19.6, 0.36], [2.9, 17, 19.6, 0.36]]) {
        pane(out, 'paint', F, u + x - w, u + x + w, y0, lerp(y0, y1, 0.7), 0.15, Math.abs(x) > 2.5 ? BLUE : RUST);
        archPane(out, 'gold', F, u + x, lerp(y0, y1, 0.72), w * 0.55, lerp(y0, y1, 0.86), (y1 - y0) * 0.14, detail === 3 ? 6 : 3, 0.15, GOLD_B);
      }
    }
  }
  // The tall corner piers that hide the apses from the sides.
  for (const [a, b] of [[Z0 - 0.1, Z0 + 1.35], [Z1 - 1.35, Z1 + 0.1]]) abox(out, 'stone', [X1 - 0.3, -1.2, a], [15.6, SPRING, b], STONE, { bottom: false });
  if (detail > 1) for (const [a, b] of [[Z0 - 0.3, Z0 + 1.5], [Z1 - 1.5, Z1 + 0.3]]) {
    abox(out, 'stone', [X1 - 0.3, SPRING - 0.55, a], [15.85, SPRING + 0.1, b], PALE);
    abox(out, 'copper', [X1 - 0.3, SPRING + 0.1, a], [15.85, SPRING + 0.35, b], COPPER);
  }
}

/** The closed porch on the west door. */
function westPorch(out, detail) {
  const x0 = -25.8, z0 = -3.8, z1 = 3.2;
  abox(out, 'stone', [x0, -1.2, z0], [X0 + 0.2, 6, z1], WHITE, { bottom: false });
  hip(out, 'copper', [x0 - 0.35, z0 - 0.35, X0 + 0.1, z1 + 0.35], [X0 - 1, -0.3, X0 + 0.1, -0.3], 6, 7.9, COPPER);
  if (detail === 0) return;
  const F = facade([x0, -0.3], [0, 1]);
  archPane(out, 'paint', F, 0, 0.3, 1.15, 2.9, 1.15, pick(detail, 0, 3, 4, 10), 0.09, RUST);
  if (detail < 2) return;
  archivolt(out, 'stone', F, 0, 2.9, archPts(1.15, 1.15, detail === 3 ? 10 : 4), archPts(1.65, 1.65, detail === 3 ? 10 : 4), 0.24, 0, PALE);
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s * 1.4 - 0.25, s * 1.4 + 0.25, 0, 2.9, 0, 0.24, PALE);
    fbox(out, 'stone', F, s * 3.1 - 0.4, s * 3.1 + 0.4, -1.2, 5.6, 0, 0.22, PALE);
  }
  fbox(out, 'stone', F, -3.5, 3.5, 5.5, 6, -0.4, 0.36, PALE, { bottom: true });
  for (const [S, w] of [[facade([-23.9, z1], [1, 0]), 0.9], [facade([-23.9, z0], [-1, 0]), 0.9]]) archPane(out, 'paint', S, 0, 1.6, w / 2, 3.4, w / 2, 4, 0.08, DARK);
  fbox(out, 'stone', F, -2.2, 2.2, -1.2, 0.3, -0.2, 1.2, STEP);
}

function build(out, detail) {
  abox(out, 'stone', [X0, -1.2, Z0], [X1, SPRING, Z1], STONE, { bottom: false });
  const S = facade([0, Z1], [1, 0]), N = facade([0, Z0], [-1, 0]), W = facade([X0, 0], [0, 1]);
  wall(out, S, XS, PX, detail, { door: 2 });
  wall(out, N, XS.map((x) => -x).reverse(), PX.map((x) => -x).reverse(), detail, { door: 1 });
  wall(out, W, ZS, PZ, detail, { door: 1 });
  const n = pick(detail, 4, 6, 8, 14);
  // Copper over crossing barrel vaults, a gable at every end.
  for (const x of XS) barrel(out, 'copper', 'z', x, Z0 - 0.3, Z1 + 0.3, 4.28, SPRING, RISE + 0.04, n, COPPER);
  for (const z of ZS) barrel(out, 'copper', 'x', z, X0 - 0.3, X1 + 0.2, 4.28, SPRING, RISE + 0.06, n, COPPER);
  abox(out, 'copper', [-6, SPRING, -6], [6, 24.2, 5.5], COPPER, { bottom: false });
  east(out, detail);
  westPorch(out, detail);
  drum(out, [0, 0], 4.1, 24, 34.4, 4.85, 42.2, 46.4, detail);
  for (const c of [[-8.8, -9], [8.7, -9.1], [-8.8, 8.1], [8.6, 8.1]]) drum(out, c, 3.45, 22.6, 28.3, 4.05, 35, 39.6, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'copper', 'paint', 'gold'] });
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
