/**
 * Osaka Castle, main keep: the concrete tenshu of 1931 on the stone base of 1626. Five roofs of green
 * copper tiles over white plaster, the top storey black with gilded tigers under a balcony; great
 * hip-and-gable fronts on the first and third roofs to the south and north, one on the second roof and
 * smaller ones on the first and fourth to the east and west; gilded shachi on every ridge. In front
 * stands the small keep's stone base with its court, stairs and the porch of the entrance.
 *
 * Frame (footprint.json): the axis of the keep is the origin, +Z faces the entrance front (5.2 degrees
 * off south) and +X is east. The mapped building parts are the walls of the first, second, third and
 * fifth storeys and the mapped building is the edge of the first roof; the other eaves are measured
 * from photographs against them. Y = 0 is the ground of the inner bailey: stone base to 13.4 m, tip of
 * the shachi 54.8 m. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'metal_copper', roughness: 0.7, metallic: 0.05 },
  black: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.38, metallic: 0.45 },
};

const STONE = rgb('a8a093'),
  QUOIN = rgb('b9ab93'),
  COPING = rgb('aaa08f'),
  WHITE = rgb('f1f0ea'),
  LATTICE = rgb('c6cbc8'),
  SOFFIT = rgb('dcdcd4'),
  TILE = rgb('6d9f8b'),
  RIB = rgb('a3cbb3'),
  RIDGE = rgb('3f5f55'),
  BLACK = rgb('26292b'),
  PANE = rgb('59646a'),
  GOLD = rgb('d9b04a');
const pick = (detail, ...values) => values[detail];
const S = facade([0, 0], [1, 0]),
  N = facade([0, 0], [-1, 0]),
  E = facade([0, 0], [0, -1]),
  W = facade([0, 0], [0, 1]);
const SIDES = [S, E, N, W];

/** The keep's storeys: half width and depth of the walls, the eaves over them and the roof's rise. */
const FLOORS = [
  { wall: [16.35, 18.85], from: 13.3, eave: [18.65, 20.85], y: 19.4, up: [13.5, 15.7], top: 22.7 },
  { wall: [13.5, 15.7], from: 21, eave: [15.7, 17.9], y: 26.6, up: [10.75, 10.85], top: 29.9 },
  { wall: [10.75, 10.85], from: 28.5, eave: [12.9, 13], y: 32.5, up: [8.3, 8.4], top: 35.2 },
  { wall: [8.3, 8.4], from: 34, eave: [10.15, 10.2], y: 37.9, up: [7.15, 7.1], top: 39.8 },
];
const TOP = { eave: [8.75, 8.6], y: 45.9, inner: [5.5, 6.2], mid: 48.1, ridge: 52.4 };

/** A pent or hipped roof: concave slopes from the eaves up to the next wall, with lifted corners. */
function skirt(out, r, detail, rim = SOFFIT) {
  const n = pick(detail, 1, 4, 6, 12),
    rows = pick(detail, 1, 1, 2, 3),
    lift = 0.75;
  for (const [k, F] of SIDES.entries()) {
    const [el, ed, wl, wd, ul, ud] = k % 2 ? [r.eave[1], r.eave[0], r.up[1], r.up[0], r.wall[1], r.wall[0]] : [r.eave[0], r.eave[1], r.up[0], r.up[1], r.wall[0], r.wall[1]];
    const at = (s, t, h = 0) => {
      const y = r.y + (r.top - r.y) * (0.72 * t + 0.28 * t * t) + (detail ? lift * Math.pow(Math.abs(s), 5) * Math.pow(1 - t, 1.4) : 0);
      return F.P(s * (el + (wl - el) * t), y + h, ed + (wd - ed) * t);
    };
    const step = (i) => {
      const s = -1 + (2 * i) / n;
      return Math.sign(s) * Math.pow(Math.abs(s), 0.75);
    };
    for (let i = 0; i < n; i++) {
      const [a, b] = [step(i), step(i + 1)];
      for (let j = 0; j < rows; j++) quad4(out, 'tile', at(a, j / rows), at(b, j / rows), at(b, (j + 1) / rows), at(a, (j + 1) / rows), TILE);
      // The white edge of the eaves and the plastered rafters under them.
      const drop = (p, d) => [p[0], p[1] - d, p[2]];
      quad4(out, 'white', drop(at(a, 0), 0.42), drop(at(b, 0), 0.42), at(b, 0), at(a, 0), rim);
      quad4(out, 'white', F.P(a * ul, r.y + 0.1, ud - 0.1), F.P(b * ul, r.y + 0.1, ud - 0.1), drop(at(b, 0), 0.42), drop(at(a, 0), 0.42), rim);
    }
    if (detail > 2) {
      const count = Math.floor((el * 2) / 0.62);
      for (let i = 0; i < count; i++) {
        const x = -el + ((i + 0.5) / count) * 2 * el;
        const end = Math.min(1, (el - Math.abs(x)) / Math.max(0.01, el - wl));
        if (end < 0.12) continue;
        const p = (t, w) => at((x + w) / (el + (wl - el) * t), t, 0.07);
        for (let j = 0; j < 2; j++) {
          const t0 = (j / 2) * end,
            t1 = ((j + 1) / 2) * end;
          quad4(out, 'tile', p(t0, -0.13), p(t0, 0.13), p(t1, 0.13), p(t1, -0.13), RIB);
        }
        const e = at(x / el, 0);
        if (i % 2) quad4(out, 'gold', [e[0] - F.along[0] * 0.12 + F.normal[0] * 0.04, e[1] - 0.12, e[2] - F.along[1] * 0.12 + F.normal[1] * 0.04], [e[0] + F.along[0] * 0.12 + F.normal[0] * 0.04, e[1] - 0.12, e[2] + F.along[1] * 0.12 + F.normal[1] * 0.04], [e[0] + F.along[0] * 0.12 + F.normal[0] * 0.04, e[1] + 0.1, e[2] + F.along[1] * 0.12 + F.normal[1] * 0.04], [e[0] - F.along[0] * 0.12 + F.normal[0] * 0.04, e[1] + 0.1, e[2] - F.along[1] * 0.12 + F.normal[1] * 0.04], GOLD);
      }
    }
    if (detail > 1) {
      const m = detail > 2 ? 3 : 1;
      for (let j = 0; j < m; j++) beam(out, 'tile', at(1, j / m, 0.12), at(1, (j + 1) / m, 0.12), 0.34, 0.34, RIDGE);
      const c = at(1, 0);
      abox(out, 'gold', [c[0] - 0.2, c[1], c[2] - 0.2], [c[0] + 0.2, c[1] + 0.62, c[2] + 0.2], GOLD);
    }
  }
}

/**
 * The gilded shachi (tiger-headed carp) that ends a ridge: head down on its pedestal, back arched
 * inward and tail in the air. `toward` points along the ridge, away from the gable.
 */
function shachi(out, p, size, detail, toward) {
  const at = (a, y) => [p[0] + toward[0] * a * size, p[1] + y * size, p[2] + toward[1] * a * size];
  if (detail < 2) return beam(out, 'gold', at(0, -0.1), at(0.1, 2.6), 0.55 * size, 0.55 * size, GOLD);
  const spine = [[-0.12, -0.1, 0.8], [0, 0.5, 0.86], [0.3, 1, 0.66], [0.42, 1.55, 0.44], [0.22, 2.05, 0.28]];
  for (let i = 0; i + 1 < spine.length; i++) beam(out, 'gold', at(spine[i][0], spine[i][1]), at(spine[i + 1][0], spine[i + 1][1] + 0.06), spine[i][2] * size * 0.8, spine[i][2] * size, GOLD);
  for (const [a, y] of [[-0.35, 2.75], [0.1, 2.85], [0.62, 2.6]]) beam(out, 'gold', at(0.22, 1.98), at(a, y), 0.14 * size, 0.24 * size, GOLD);
  if (detail > 2) for (const [a, y] of [[-0.5, 0.95], [0.85, 1.35]]) beam(out, 'gold', at(0.15, y - 0.35), at(a, y), 0.3 * size, 0.16 * size, GOLD);
}

/**
 * A gabled dormer or roof end (irimoya and chidori-hafu) facing F: concave tiled slopes from u = +-half
 * at y0 up to the ridge, running from `front` back to `back`; under them the white bargeboards and the
 * latticed pediment with its black base, gilded crest and corner pieces.
 */
function gable(out, F, g, detail) {
  const { u = 0, half, y0, rise, front, back } = g;
  const n = pick(detail, 1, 2, 4, 7),
    over = Math.min(1.1, half * 0.13),
    thick = Math.min(1.15, half * 0.095);
  const curve = (t) => rise * (0.68 * t + 0.32 * t * t);
  const at = (k, t, d, h = 0) => F.P(u + k * half * (1 - t), y0 + curve(t) + h, d);
  const d1 = front + over;
  for (const k of [-1, 1]) {
    const face = (slot, a, b, c, d, color) => (k > 0 ? quad4(out, slot, b, a, d, c, color) : quad4(out, slot, a, b, c, d, color));
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n];
      // Slope, tile edge, bargeboard and the underside back to the pediment.
      face('tile', at(k, a, back), at(k, a, d1), at(k, b, d1), at(k, b, back), TILE);
      if (detail > 0) {
        face('tile', at(k, a, d1, -0.36), at(k, b, d1, -0.36), at(k, b, d1), at(k, a, d1), RIDGE);
        const low = (t) => -0.36 - thick * (1 - 0.25 * t);
        face('white', at(k, a, d1 - 0.12, low(a)), at(k, b, d1 - 0.12, low(b)), at(k, b, d1 - 0.12, -0.3), at(k, a, d1 - 0.12, -0.3), WHITE);
        face('white', at(k, a, front, low(a)), at(k, b, front, low(b)), at(k, b, d1 - 0.12, low(b)), at(k, a, d1 - 0.12, low(a)), SOFFIT);
      }
      if (detail > 2) {
        const ribs = Math.max(2, Math.round((d1 - back) / 0.75));
        for (let j = 0; j < ribs; j++) {
          const d = back + ((j + 0.5) / ribs) * (d1 - back);
          face('tile', at(k, a, d - 0.13, 0.07), at(k, a, d + 0.13, 0.07), at(k, b, d + 0.13, 0.07), at(k, b, d - 0.13, 0.07), RIB);
        }
      }
    }
    if (detail > 1) {
      // Gilded corner piece and rosettes on the bargeboard.
      const e = half * 0.94,
        w = half * 0.34,
        y = y0 + half * 0.05;
      const q = [[e, y], [e - w, y], [e - w, y + half * 0.07], [e - w * 0.72, y + curve(1 - (e - w * 0.72) / half) - thick * 1.1]];
      const pts = q.map(([x, h]) => F.P(u + k * x, h, front + 0.16));
      fan(out, 'gold', k > 0 ? [pts[1], pts[0], pts[3], pts[2]] : [pts[0], pts[1], pts[2], pts[3]], GOLD);
      if (detail > 2 && half > 4)
        for (const t of [0.3, 0.52, 0.72]) {
          const c = [half * (1 - t), y0 + curve(t) - 0.36 - thick * 0.5],
            r = thick * 0.26;
          fan(out, 'gold', [0, 1, 2, 3, 4, 5].map((i) => F.P(u + k * c[0] + r * Math.cos((i * Math.PI) / 3), c[1] + r * Math.sin((i * Math.PI) / 3), d1 - 0.06)), GOLD);
        }
    }
  }
  // The pediment.
  const base = y0 - 0.6,
    outline = [];
  for (let i = 0; i <= n; i++) outline.push([half * (1 - i / n), y0 + curve(i / n) - (detail ? 0.45 : 0.1)]);
  for (let i = 0; i < n; i++) {
    const [a0, h0] = outline[i],
      [a1, h1] = outline[i + 1];
    for (const k of [-1, 1]) {
      const p = [[k * a0, base], [k * a1, base], [k * a1, h1], [k * a0, h0]].map(([a, y]) => F.P(u + a, y, front));
      if (a1 < 1e-6) tri(out, 'white', ...(k > 0 ? [p[1], p[0], p[3]] : [p[0], p[1], p[2]]), LATTICE), k > 0 ? tri(out, 'white', p[1], p[3], p[2], LATTICE) : tri(out, 'white', p[0], p[2], p[3], LATTICE);
      else k > 0 ? quad4(out, 'white', p[1], p[0], p[3], p[2], LATTICE) : quad4(out, 'white', p[0], p[1], p[2], p[3], LATTICE);
    }
  }
  if (detail > 0) {
    // Black sill of the pediment, the lattice and the gilded crest.
    const h = half * 0.075;
    fbox(out, 'black', F, u - half * 0.8, u + half * 0.8, y0 - 0.1, y0 + h, front, front + 0.12, BLACK);
    const crest = half * 0.3,
      top = y0 + rise - 0.36 - thick * 0.6;
    for (const k of [-1, 1]) {
      const p = [[0, top], [k * crest, top - crest * 0.92], [k * crest * 0.72, top - crest * 1.02], [0, top - crest * 0.62]].map(([a, y]) => F.P(u + a, y, front + 0.14));
      fan(out, 'gold', k > 0 ? [p[0], p[3], p[2], p[1]] : [p[0], p[1], p[2], p[3]], GOLD);
    }
    if (detail > 1) {
      const wide = Math.max(1, Math.round(half / 3.4)) * 2;
      for (let i = 0; i < wide; i++) window(out, F, u + (i - (wide - 1) / 2) * Math.min(1.75, half * 0.22), y0 + h + half * 0.05, Math.min(1.2, half * 0.15), Math.min(1.7, half * 0.17), front, detail);
    }
    if (detail > 2) {
      const bars = Math.round((half * 1.36) / 0.55);
      for (let i = 0; i <= bars; i++) {
        const x = -half * 0.68 + (i / bars) * half * 1.36;
        const y = y0 + curve(1 - Math.abs(x) / half) - 0.5 - thick;
        if (y > y0 + h + 0.2) quad4(out, 'white', F.P(u + x - 0.13, y0 + h, front + 0.06), F.P(u + x + 0.13, y0 + h, front + 0.06), F.P(u + x + 0.13, y, front + 0.06), F.P(u + x - 0.13, y, front + 0.06), WHITE);
      }
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * half * 0.42;
        fbox(out, 'gold', F, u + x - half * 0.055, u + x + half * 0.055, y0 + h * 0.2, y0 + h * 0.8, front + 0.1, front + 0.17, GOLD);
      }
    }
  }
  // Ridge with its end tile, and the shachi.
  const y = y0 + rise;
  if (detail > 0) {
    fbox(out, 'tile', F, u - 0.32, u + 0.32, y - 0.25, y + 0.42, back, d1 + 0.1, RIDGE, { bottom: true });
    if (detail > 1) fbox(out, 'gold', F, u - 0.42, u + 0.42, y - 0.3, y + 0.5, d1 + 0.05, d1 + 0.22, GOLD, { bottom: true });
  }
  shachi(out, F.P(u, y + (detail ? 0.4 : 0), d1 - 0.5), g.fish, detail, [-F.normal[0], -F.normal[1]]);
}

/** A latticed window: dark glass with white bars. */
function window(out, F, u, y, w, h, d, detail, slot = 'white', color = WHITE) {
  if (detail < 2) return;
  quad4(out, 'black', F.P(u - w / 2, y, d + 0.08), F.P(u + w / 2, y, d + 0.08), F.P(u + w / 2, y + h, d + 0.08), F.P(u - w / 2, y + h, d + 0.08), PANE);
  if (detail < 3) return;
  for (let i = 0; i < 4; i++) {
    const x = u - w / 2 + ((i + 0.5) / 4) * w;
    quad4(out, slot, F.P(x - 0.055, y, d + 0.14), F.P(x + 0.055, y, d + 0.14), F.P(x + 0.055, y + h, d + 0.14), F.P(x - 0.055, y + h, d + 0.14), color);
  }
}
const pair = (out, F, u, y, d, detail, w = 1.2, h = 2.1) => {
  for (const k of [-1, 1]) window(out, F, u + k * (w * 0.5 + 0.26), y, w, h, d, detail);
};

/** Stone-dropping chute: a plaster box that leans out of the wall. */
function chute(out, F, u0, u1, d, detail) {
  if (detail < 2) return;
  const [y0, y1, x] = [15.5, 18.7, 1.05];
  const p = (u, y, o) => F.P(u, y, d + o);
  quad4(out, 'white', p(u0, y0, x), p(u1, y0, x), p(u1, y1, 0.05), p(u0, y1, 0.05), WHITE);
  tri(out, 'white', p(u1, y0, x), p(u1, y0, -0.05), p(u1, y1, 0.05), WHITE);
  tri(out, 'white', p(u0, y0, -0.05), p(u0, y0, x), p(u0, y1, 0.05), WHITE);
  quad4(out, 'black', p(u0, y0, -0.05), p(u1, y0, -0.05), p(u1, y0, x), p(u0, y0, x), PANE);
}

function walls(out, detail) {
  for (const f of FLOORS) abox(out, 'white', [-f.wall[0], f.from, -f.wall[1]], [f.wall[0], f.y + 0.35, f.wall[1]], WHITE, { bottom: false });
  if (detail < 2) {
    if (detail === 1)
      for (const [k, F] of SIDES.entries()) {
        const [w, d] = k % 2 ? [18.85, 16.35] : [16.35, 18.85];
        for (let i = 0; i < 6; i++) {
          const u = (i - 2.5) * w * 0.31;
          quad4(out, 'black', F.P(u - 1.2, 16.3, d + 0.12), F.P(u + 1.2, 16.3, d + 0.12), F.P(u + 1.2, 18.6, d + 0.12), F.P(u - 1.2, 18.6, d + 0.12), PANE);
        }
      }
    return;
  }
  for (const [k, F] of SIDES.entries()) {
    const side = k % 2,
      [w, d] = side ? [18.85, 16.35] : [16.35, 18.85];
    // First storey: barred windows in pairs, small loopholes, chutes in the middle and at the corners.
    const pairs = side ? [-12.4, -8.2, -1.6, 1.6, 8.2, 12.4] : [-12, -8.6, -4.9, 3.6, 7.4, 11.4];
    for (const u of pairs) pair(out, F, u, 16, d, detail, 1.25, 2.6);
    for (const u of side ? [-4.9, 4.9] : [-0.8]) chute(out, F, u - 1.6, u + 1.6, d, detail);
    for (const s of [-1, 1]) chute(out, F, s > 0 ? w - 2.6 : -w - (side ? 0 : 1.05), s > 0 ? w + (side ? 0 : 1.05) : -w + 2.6, d, detail);
    for (let i = 0; i < 10; i++) {
      const u = (i - 4.5) * w * 0.19;
      if (detail > 2 && !(k === 0 && Math.abs(u + 4.6) < 3.4)) window(out, F, u, 14, 0.6, 0.75, d, 2);
    }
    // Upper storeys.
    const [d2, d3, d4] = side ? [13.5, 10.75, 8.3] : [15.7, 10.85, 8.4];
    for (const u of side ? [-13.2, -4.2, 4.2, 13.2] : [-10.9, 10.9]) pair(out, F, u, 23.9, d2, detail, 1.15, 1.9);
    for (const u of side ? [-8.7, 8.7] : [-8.2, -2.7, 2.7, 8.2]) pair(out, F, u, 30.2, d3, detail, 1.15, 1.8);
    for (const u of [-6.3, 6.3]) pair(out, F, u, 35.8, d4, detail, 1.05, 1.5);
    if (detail > 2) {
      fbox(out, 'black', F, -(side ? 15.7 : 13.5) - 0.06, (side ? 15.7 : 13.5) + 0.06, 22.75, 23.15, d2, d2 + 0.09, BLACK, { bottom: true });
      fbox(out, 'black', F, -(side ? 10.85 : 10.75) - 0.06, (side ? 10.85 : 10.75) + 0.06, 29.95, 30.05, d3, d3 + 0.09, BLACK, { bottom: true });
    }
  }
}

/** A gilded tiger crouching on the black wall, `dir` toward which it faces. */
function tiger(out, F, u, y, dir, d) {
  const part = (pts) => {
    const p = pts.map(([a, b]) => F.P(u + dir * a, y + b, d));
    fan(out, 'gold', dir > 0 ? p : p.reverse(), GOLD);
  };
  part([[-1.1, 0.45], [-0.6, 0.3], [0.7, 0.3], [1, 0.5], [0.9, 0.95], [0.1, 0.9], [-0.7, 1], [-1.1, 0.8]]);
  part([[0.85, 0.35], [1.25, 0.25], [1.5, 0.45], [1.5, 0.8], [1.2, 1], [0.85, 0.9]]);
  part([[-1.2, 0], [-0.75, 0], [-0.55, 0.5], [-1.05, 0.7]]);
  part([[-0.45, 0.02], [-0.1, 0.02], [-0.25, 0.45], [-0.55, 0.45]]);
  part([[0.45, 0], [0.95, 0], [0.85, 0.45], [0.5, 0.45]]);
  part([[-1.55, 1.15], [-1.35, 1.1], [-0.95, 0.75], [-1.1, 0.6]]);
}

function topStorey(out, detail) {
  // The black storey with the tigers, the balcony and the glazed lookout behind it.
  abox(out, 'black', [-7.15, 37.6, -7.1], [7.15, 42.75, 7.1], BLACK, { bottom: false });
  abox(out, 'black', [-6.05, 42.6, -5.75], [6.05, 46.2, 5.75], detail ? PANE : BLACK, { bottom: false });
  if (detail > 0) abox(out, 'black', [-7.75, 42.6, -7.7], [7.75, 43, 7.7], BLACK);
  if (detail > 1)
    for (const [k, F] of SIDES.entries()) {
      const side = k % 2,
        [w, d, b, e, wide, deep] = side ? [7.1, 7.15, 7.7, 7.75, 5.75, 6.05] : [7.15, 7.1, 7.75, 7.7, 6.05, 5.75];
      // Rail, posts, and the piers and lintel of the lookout.
      for (const y of [43.45, 44]) fbox(out, 'black', F, -b, b, y - 0.06, y + 0.06, e - 0.18, e - 0.04, BLACK, { bottom: true });
      const posts = detail > 2 ? 9 : 5;
      for (let i = 0; i < posts; i++) {
        const u = -b + 0.12 + (i / (posts - 1)) * (2 * b - 0.24);
        fbox(out, 'black', F, u - 0.07, u + 0.07, 42.95, 44.12, e - 0.2, e - 0.06, BLACK);
      }
      for (const u of [-1, -0.34, 0.34, 1]) fbox(out, 'black', F, u * (wide - 0.2) - 0.22, u * (wide - 0.2) + 0.22, 42.95, 46, deep, deep + 0.12, BLACK);
      fbox(out, 'black', F, -wide, wide, 45.2, 46, deep, deep + 0.1, BLACK, { bottom: true });
      // Gilded fittings and the tigers.
      for (const s of [-1, 1]) {
        fbox(out, 'gold', F, s * (w - 0.35) - 0.3, s * (w - 0.35) + 0.3, 42.05, 42.35, d, d + 0.09, GOLD, { bottom: true });
        fbox(out, 'gold', F, s * (w - 0.35) - 0.3, s * (w - 0.35) + 0.3, 40.15, 40.45, d, d + 0.09, GOLD, { bottom: true });
        if (detail > 2) tiger(out, F, s * 4.3, 40.55, -s, d + 0.08);
        else fbox(out, 'gold', F, s * 4.3 - 1.2, s * 4.3 + 1.2, 40.6, 41.4, d, d + 0.08, GOLD);
      }
      if (detail > 2) {
        for (const y of [40.0, 41.8]) fbox(out, 'gold', F, -w + 0.05, w - 0.05, y - 0.05, y + 0.05, d, d + 0.05, GOLD, { bottom: true });
        for (let i = 0; i < 9; i++) {
          const u = (i - 4) * (w / 4.4);
          fbox(out, 'gold', F, u - 0.16, u + 0.16, 42.42, 42.62, d, d + 0.07, GOLD, { bottom: true });
          fbox(out, 'gold', F, u * 1.06 - 0.14, u * 1.06 + 0.14, 42.7, 42.9, e, e + 0.07, GOLD, { bottom: true });
        }
        window(out, F, -1, 40.4, 1, 1.2, d, 3, 'black', BLACK);
        window(out, F, 1, 40.4, 1, 1.2, d, 3, 'black', BLACK);
      }
    }
  // The top roof: a hipped skirt, then the ridge from south to north with a gable at either end.
  skirt(out, { wall: [6.05, 5.75], eave: TOP.eave, y: TOP.y, up: TOP.inner, top: TOP.mid }, detail);
  for (const F of [S, N]) gable(out, F, { half: TOP.inner[0] + 0.1, y0: TOP.mid - 0.1, rise: TOP.ridge - TOP.mid, front: TOP.inner[1] - 0.6, back: 0, fish: 0.9 }, detail);
  // Bow-shaped gables (karahafu) in the eaves of the east and west sides.
  if (detail > 1)
    for (const F of [E, W]) {
      const m = detail > 2 ? 10 : 6,
        w = 3.3;
      const y = (i) => TOP.y + 0.05 + 1.15 * (0.5 + 0.5 * Math.cos((Math.pow(Math.abs(-1 + (2 * i) / m), 0.9)) * Math.PI));
      const p = (i, d, h = 0) => F.P(-w + (2 * w * i) / m, y(i) + h, d);
      for (let i = 0; i < m; i++) {
        quad4(out, 'tile', p(i, 8.9), p(i + 1, 8.9), p(i + 1, 6), p(i, 6), i % 2 ? RIB : TILE);
        quad4(out, 'white', p(i, 8.9, -0.5), p(i + 1, 8.9, -0.5), p(i + 1, 8.9), p(i, 8.9), SOFFIT);
        quad4(out, 'black', p(i, 6, -0.5), p(i + 1, 6, -0.5), p(i + 1, 8.9, -0.5), p(i, 8.9, -0.5), BLACK);
      }
      fbox(out, 'gold', F, -0.75, 0.75, TOP.y + 0.5, TOP.y + 0.72, 8.9, 8.98, GOLD, { bottom: true });
      shachi(out, F.P(0, TOP.y + 1.2, 8.6), 0.32, detail, [-F.normal[0], -F.normal[1]]);
    }
}

/** The great stone base: battered walls that flare toward the ground, with lighter quoins. */
function stoneBase(out, detail) {
  const profile = pick(detail, [[-1.5, 21.4, 23.9], [13.4, 16.5, 19]], [[-1.5, 21.4, 23.9], [5, 18.8, 21.3], [13.4, 16.5, 19]], [[-1.5, 21.6, 24.1], [2.5, 19.9, 22.4], [7, 18.1, 20.6], [13.4, 16.5, 19]], [[-1.5, 21.6, 24.1], [1, 20.5, 23], [4, 19.25, 21.75], [7, 18.15, 20.65], [10, 17.2, 19.7], [13.4, 16.5, 19]]);
  for (let i = 0; i + 1 < profile.length; i++) {
    const [y0, a0, b0] = profile[i],
      [y1, a1, b1] = profile[i + 1];
    const lo = [[-a0, b0], [a0, b0], [a0, -b0], [-a0, -b0]],
      hi = [[-a1, b1], [a1, b1], [a1, -b1], [-a1, -b1]];
    for (let k = 0; k < 4; k++) {
      const [p, q] = [lo[k], lo[(k + 1) % 4]],
        [r, s] = [hi[k], hi[(k + 1) % 4]];
      const at = (a, b, t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
      quad4(out, 'stone', at(p, q, 0, y0), at(p, q, 1, y0), at(r, s, 1, y1), at(r, s, 0, y1), STONE);
      if (detail > 2) {
        // Long and short quoins, a little proud of the face.
        const F = SIDES[k],
          c = 4;
        for (let j = 0; j < c; j++) {
          const t0 = j / c,
            t1 = (j + 0.94) / c,
            w = (j + i + k) % 2 ? 1.1 : 2.1;
          const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
          const g = (t, u) => {
            const x = at(at(p, q, u, 0).filter((_, n) => n !== 1), at(r, s, u, 0).filter((_, n) => n !== 1), t, y0 + (y1 - y0) * t);
            return [x[0] + F.normal[0] * 0.07, x[1], x[2] + F.normal[1] * 0.07];
          };
          for (const [u0, u1] of [[0, w / L], [1 - (((j + i + k) % 2 ? 1.1 : 2.1) / L), 1]]) quad4(out, 'stone', g(t0, u0), g(t0, u1), g(t1, u1), g(t1, u0), QUOIN);
        }
      }
    }
  }
  quad4(out, 'stone', [-16.5, 13.4, 19], [16.5, 13.4, 19], [16.5, 13.4, -19], [-16.5, 13.4, -19], COPING);
}

/** The base of the lost small keep: a stone court inside thick walls, its stairs, and the entrance. */
function smallBase(out, detail) {
  const box = (x0, z0, x1, z1, y, color = STONE, y0 = -1.5) => abox(out, 'stone', [x0, y0, z0], [x1, y, z1], color, { bottom: false });
  if (detail === 0) {
    box(-14, 19, 11.7, 47, 9.6);
    return box(11.6, 19, 17.6, 30, 5.4);
  }
  // Battered outside: a wider foot under the walls.
  const foot = (x0, z0, x1, z1, y, b) => {
    const lo = [[x0 - b, z1 + b], [x1 + b, z1 + b], [x1 + b, z0], [x0 - b, z0]],
      hi = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      quad4(out, 'stone', [lo[k][0], -1.5, lo[k][1]], [lo[n][0], -1.5, lo[n][1]], [hi[n][0], y, hi[n][1]], [hi[k][0], y, hi[k][1]], STONE);
    }
    quad4(out, 'stone', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], COPING);
  };
  foot(-14, 19, 11.7, 47, 8.2, 1.6);
  box(8.7, 27, 11.65, 46.95, 11, STONE, 8);
  box(-13.95, 43.9, 8.8, 46.95, 11, STONE, 8);
  box(-13.95, 39.9, -11.3, 44, 11, STONE, 8);
  box(-13.95, 29.6, -13.2, 40, 9.3, COPING, 8);
  box(-14.1, 19, 0.6, 29.7, 10, COPING, 8);
  foot(11.6, 19, 17.6, 27, 5.4, 0.5);
  // Two flights of steps: up the east side, then west into the court; and the few to the entrance.
  const n = pick(detail, 0, 4, 10, 24),
    m = pick(detail, 0, 2, 6, 12);
  for (let i = 0; i < n; i++) box(12.7, 26.9, 16.9, 37 - (i / n) * 10, (5.4 * (i + 1)) / n, COPING);
  for (let i = 0; i < m; i++) box(6.4, 21.8, 11.7 - (i / m) * 5, 26.9, 5.4 + (2.8 * (i + 1)) / m, COPING, 5.2);
  if (detail < 2) return;
  for (let i = 0; i < 5; i++) box(-6.6, 29.6, -2.4, 31.4 - i * 0.36, 8.2 + (1.8 * (i + 1)) / 5, COPING, 8.1);
  box(12.2, 26.9, 12.7, 37.2, 6.2);
  box(16.9, 26.9, 17.5, 37.2, 6.2);
  // Parapet of the upper landing, the entrance and its porch roof.
  const [x, z] = [-4.5, 19.9];
  abox(out, 'black', [x - 2.6, 9.9, 18.4], [x + 2.6, 14, z], BLACK, { bottom: false });
  quad4(out, 'black', [x - 1.5, 10, z + 0.06], [x + 1.5, 10, z + 0.06], [x + 1.5, 12.6, z + 0.06], [x - 1.5, 12.6, z + 0.06], rgb('0f1112'));
  for (const k of [-1, 1]) fbox(out, 'gold', S, x + k * 2.1 - 0.3, x + k * 2.1 + 0.3, 13.3, 13.7, z, z + 0.08, GOLD, { bottom: true });
  const roof = { P: (u, y, d) => S.P(x + u, y, d) };
  quad4(out, 'tile', roof.P(-3.7, 14.4, 21.3), roof.P(3.7, 14.4, 21.3), roof.P(3.1, 15.4, 18.8), roof.P(-3.1, 15.4, 18.8), TILE);
  quad4(out, 'white', roof.P(-3.7, 14.05, 21.3), roof.P(3.7, 14.05, 21.3), roof.P(3.7, 14.4, 21.3), roof.P(-3.7, 14.4, 21.3), SOFFIT);
  quad4(out, 'white', roof.P(-3.7, 14, 18.8), roof.P(3.7, 14, 18.8), roof.P(3.7, 14.05, 21.3), roof.P(-3.7, 14.05, 21.3), SOFFIT);
  for (const k of [-1, 1]) {
    const q = [roof.P(k * 3.7, 14.05, 21.3), roof.P(k * 3.7, 14, 18.8), roof.P(k * 3.1, 15.4, 18.8), roof.P(k * 3.7, 14.4, 21.3)];
    fan(out, 'tile', k > 0 ? q : q.reverse(), RIDGE);
  }
  // The well house on the court (Kimmeisui).
  for (const [a, b] of [[1, 35.4], [6, 35.4], [1, 40.4], [6, 40.4]]) abox(out, 'black', [a - 0.18, 8.1, b - 0.18], [a + 0.18, 11, b + 0.18], BLACK, { bottom: false });
  const eave = [[0.2, 34.7], [6.8, 34.7], [6.8, 41.1], [0.2, 41.1]];
  const ridge = [[3.5, 13, 35.4], [3.5, 13, 40.4]];
  quad4(out, 'tile', [eave[3][0], 11, eave[3][1]], [...ridge[1]], [...ridge[0]], [eave[0][0], 11, eave[0][1]], TILE);
  quad4(out, 'tile', [eave[1][0], 11, eave[1][1]], [...ridge[0]], [...ridge[1]], [eave[2][0], 11, eave[2][1]], TILE);
  tri(out, 'tile', [eave[3][0], 11, eave[3][1]], [eave[2][0], 11, eave[2][1]], ridge[1], RIB);
  tri(out, 'tile', [eave[1][0], 11, eave[1][1]], [eave[0][0], 11, eave[0][1]], ridge[0], RIB);
  quad4(out, 'black', [eave[0][0], 10.98, eave[0][1]], [eave[1][0], 10.98, eave[1][1]], [eave[2][0], 10.98, eave[2][1]], [eave[3][0], 10.98, eave[3][1]], BLACK);
}

function build(out, detail) {
  stoneBase(out, detail);
  smallBase(out, detail);
  walls(out, detail);
  for (const r of FLOORS) skirt(out, r, detail);
  for (const F of [S, N]) {
    gable(out, F, { half: 15.6, y0: 19.95, rise: 10, front: 18.7, back: 10.6, fish: 1 }, detail);
    gable(out, F, { half: 11.2, y0: 33, rise: 8.3, front: 11.2, back: 7, fish: 0.9 }, detail);
  }
  for (const F of [E, W]) {
    gable(out, F, { half: 8.9, y0: 27.1, rise: 6.8, front: 14, back: 8.1, fish: 0.75 }, detail);
    if (detail === 0) continue;
    for (const u of [-11.6, 11.6]) gable(out, F, { u, half: 5.2, y0: 19.9, rise: 4.2, front: 16.9, back: 13.4, fish: 0.55 }, detail);
    gable(out, F, { half: 3.8, y0: 38.2, rise: 3.1, front: 9.1, back: 7, fish: 0.5 }, detail);
  }
  topStorey(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'white', 'tile', 'black', 'gold'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
