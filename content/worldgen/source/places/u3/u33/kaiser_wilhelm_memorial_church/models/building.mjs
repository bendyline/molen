/**
 * Kaiser Wilhelm Memorial Church on Breitscheidplatz, Berlin: the bombed west tower of Franz Schwechten's
 * neo-Romanesque church (1891–95), kept as a ruin with its broken copper spire, empty rose and open nave
 * arches, among Egon Eiermann's new buildings (1959–63): the eight-sided church, the six-sided bell tower,
 * the chapel in its court and the foyer, all walls of concrete honeycomb with blue glass in dark steel frames.
 *
 * Frame (footprint.json): origin under the old spire, +X runs east (8.9° south of it) toward the bell tower,
 * -X toward the new church, +Z south to the Kurfürstendamm. Y = 0 is the square; the common podium stands
 * three steps above it. Plan from the mapped building parts and Berlin's true orthophoto, heights from the
 * mapped parts and the photographs in reference-observations.json.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.4 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const STONE = rgb('a59986'),
  STONE_DARK = rgb('7d705d'),
  SOOT = rgb('564b46'),
  PALE = rgb('c0b5a4'),
  PLUM = rgb('6d5257'),
  RUIN = rgb('94846f'),
  RUIN_DARK = rgb('735f4b'),
  VOID = rgb('2c2621'),
  COPPER = rgb('6ea297'),
  COPPER_DARK = rgb('4d7f7a'),
  LEAD = rgb('5d5357'),
  GOLD = rgb('e0b23c'),
  CONCRETE = rgb('9c9e9b'),
  STEEL = rgb('565e64'),
  STEEL_DARK = rgb('3f464b'),
  BLUE = rgb('27344a'),
  MOSS = rgb('6d6250'),
  PAVE = rgb('a29c90'),
  GRANITE = rgb('8a8e86');

const pick = (detail, ...v) => v[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const oct = (c, apothem, y, n = 8) =>
  outwardRing(Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    return [c[0] + (apothem / Math.cos(Math.PI / n)) * Math.cos(a), c[1] + (apothem / Math.cos(Math.PI / n)) * Math.sin(a)];
  })).map(([x, z]) => (y === undefined ? [x, z] : [x, y, z]));
/** Straight-sided band between two rings of equal length. */
const band = (out, slot, a, b, color) => {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    tri(out, slot, a[i], a[j], b[j], color);
    tri(out, slot, a[i], b[j], b[i], color);
  }
};

/** Arch outline (u, y), counterclockwise from the front: feet at y, crown at y + h. */
const arch = (u, y, w, h, steps) => [
  [u - w / 2, y],
  [u + w / 2, y],
  ...roundArch(w / 2, steps).reverse().map(([a, b]) => [u + a, y + h - w / 2 + b]).slice(0),
].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-4);
const disc = (u, y, r, n) => Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2)]);

/** A rectangular wall slab with one star-shaped opening: front, back and reveals. */
function pierced(out, slot, F, [u0, u1, y0, y1], hole, t, color, back = color) {
  const c = hole.reduce((a, p) => [a[0] + p[0] / hole.length, a[1] + p[1] / hole.length], [0, 0]);
  const angle = (p) => Math.atan2(p[1] - c[1], p[0] - c[0]);
  const cast = (ring, a) => {
    const d = [Math.cos(a), Math.sin(a)];
    let best = 1e9;
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i],
        q = ring[(i + 1) % ring.length],
        e = [q[0] - p[0], q[1] - p[1]],
        k = d[0] * e[1] - d[1] * e[0];
      if (Math.abs(k) < 1e-9) continue;
      const w = [p[0] - c[0], p[1] - c[1]],
        s = (w[0] * e[1] - w[1] * e[0]) / k,
        r = (w[0] * d[1] - w[1] * d[0]) / k;
      if (s > 0 && r > -1e-6 && r < 1 + 1e-6) best = Math.min(best, s);
    }
    return [c[0] + d[0] * best, c[1] + d[1] * best];
  };
  const rect = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
  const angles = [...hole.map(angle), ...rect.map(angle)].sort((a, b) => a - b).filter((a, i, all) => i === 0 || a - all[i - 1] > 1e-3);
  for (let i = 0; i < angles.length; i++) {
    const a = angles[i],
      b = angles[(i + 1) % angles.length];
    const [p, q] = [cast(hole, a), cast(hole, b)],
      [P, Q] = [cast(rect, a), cast(rect, b)];
    quad4(out, slot, F.P(...p, 0), F.P(...P, 0), F.P(...Q, 0), F.P(...q, 0), color);
    if (t) {
      quad4(out, slot, F.P(...q, -t), F.P(...Q, -t), F.P(...P, -t), F.P(...p, -t), back);
      quad4(out, slot, F.P(...q, 0), F.P(...q, -t), F.P(...p, -t), F.P(...p, 0), back);
    }
  }
}

/** Dark arched light with a proud ring; `n` gives a small arcade. */
function light(out, F, u, y, w, h, detail, { n = 1, d = 0.12, ring = true, color = VOID, frame = STONE_DARK, slot = 'stone' } = {}) {
  const D = d + (detail < 2 ? 0.08 : 0);
  if (detail < 2) {
    const W = (n - 1) * w * 1.35 + w;
    return flat(out, 'glass', F, u - W / 2, u + W / 2, y, y + h * 0.93, D, color);
  }
  for (let i = 0; i < n; i++) {
    const c = u + (i - (n - 1) / 2) * w * 1.35;
    const o = arch(c, y, w, h, pick(detail, 2, 2, 4, 8));
    if (ring && detail === 3)
      fan(out, slot, o.map(([a, b]) => F.P(c + (a - c) * 1.28, b <= y ? y - 0.12 : b + w * 0.14, D - 0.06)), frame);
    fan(out, 'glass', o.map(([a, b]) => F.P(a, b, D)), color);
  }
}

/** Gable prism on a wall plane: triangle front, two slopes running back `depth`, copper verges. */
function gable(out, F, u, half, y, Y, depth, detail, { slot = 'stone', color = STONE, roof = LEAD } = {}) {
  const a = F.P(u - half, y, 0),
    b = F.P(u + half, y, 0),
    c = F.P(u, Y, 0),
    A = F.P(u - half, y, -depth),
    B = F.P(u + half, y, -depth),
    C = F.P(u, Y, -depth);
  tri(out, slot, a, b, c, color);
  tri(out, slot, B, A, C, color);
  quad4(out, 'copper', b, B, C, c, roof);
  quad4(out, 'copper', A, a, c, C, roof);
  if (detail < 1) return;
  const w = 0.7;
  for (const s of [-1, 1]) {
    const P = (k, dy, d) => F.P(u + s * half * (1 - k), y + (Y - y) * k + dy, d);
    const q = (p) => (s > 0 ? p : p.slice().reverse());
    quad4(out, slot, ...q([P(0, -0.1, 0.25), P(0, w, 0.25), P(1, w, 0.25), P(1, -0.1, 0.25)]), detail > 1 ? STONE_DARK : COPPER_DARK);
    quad4(out, 'copper', ...q([P(0, w, 0.25), P(0, w, -1), P(1, w, -1), P(1, w, 0.25)]), COPPER);
    if (detail > 1) quad4(out, 'copper', ...q([P(0, w, -1), P(0, 0, -1), P(1, 0, -1), P(1, w, -1)]), COPPER);
    // The lower end of the coping.
    if (detail > 1) quad4(out, 'copper', ...q([P(0, -0.1, 0.25), P(0, -0.1, -1), P(0, w, -1), P(0, w, 0.25)]), COPPER);
  }
}

// ------------------------------------------------------------------------------------- the old tower

function body(out, detail) {
  const EAVE = 24.5,
    FLOOR = 8.4;
  const W = facade([-9.2, 0], [0, 1]),
    E = facade([7.4, 0], [0, -1]),
    N = facade([0, -13.4], [-1, 0]),
    S = facade([0, 13.2], [1, 0]);
  if (detail < 2) {
    abox(out, 'stone', [-9.9, -1.2, -13.4], [5, EAVE, 13.2], STONE, { bottom: false });
    abox(out, 'brick', [4.9, -1.2, -13.3], [7.4, EAVE - 0.4, 13.1], RUIN, { bottom: false });
    const WW = facade([-9.9, 0], [0, 1]);
    fan(out, 'glass', disc(0, 16.2, 3.9, pick(detail, 6, 10)).map(([u, y]) => WW.P(u, y, 0.14)), VOID);
    fan(out, 'glass', arch(0, 9, 7.4, 9.6, pick(detail, 1, 3)).map(([u, y]) => E.P(u, y, 0.14)), VOID);
    if (detail) fan(out, 'glass', arch(0.4, 9, 6.2, 9.6, 3).map(([u, y]) => S.P(u, y, 0.14)), VOID);
  } else {
    abox(out, 'stone', [-9.9, -1.2, -13.4], [5, FLOOR, 13.2], STONE, { bottom: false });
    abox(out, 'brick', [4.9, -1.2, -13.35], [7.4, FLOOR, 13.15], RUIN, { bottom: false });
    // Arms either side of the hall under the tower; the hall itself stays open from rose to nave arch.
    abox(out, 'stone', [-9.9, FLOOR - 0.1, -13.4], [5, EAVE, -4.9], STONE, { bottom: false });
    abox(out, 'brick', [4.9, FLOOR - 0.1, -13.35], [7.4, EAVE - 0.4, -4.9], RUIN, { bottom: false });
    abox(out, 'stone', [-9.9, FLOOR - 0.1, 4.9], [5, EAVE, 13.2], STONE, { bottom: false });
    abox(out, 'brick', [4.9, FLOOR - 0.1, 4.9], [7.4, EAVE - 0.4, 13.15], RUIN, { bottom: false });
    abox(out, 'stone', [-9.9, 20.5, -4.9], [5, EAVE, 4.9], STONE, { bottom: true });
    abox(out, 'brick', [4.9, 20.4, -4.9], [7.4, EAVE - 0.4, 4.9], RUIN, { bottom: true });
    pierced(out, 'stone', W, [-5, 5, FLOOR, 20.6], disc(0, 15.2, 4.2, pick(detail, 0, 0, 14, 28)), 2, STONE, RUIN_DARK);
    pierced(out, 'brick', E, [-5, 5, FLOOR, 20.6], arch(0, FLOOR + 0.5, 7.6, 10.4, pick(detail, 0, 0, 5, 10)), 2.3, RUIN, RUIN_DARK);
    const n = pick(detail, 0, 0, 14, 28);
    for (let i = 0; i < n; i++) {
      const p = (k, r, d) => W.P(r * Math.cos((k / n) * Math.PI * 2), 15.2 + r * Math.sin((k / n) * Math.PI * 2), d);
      quad4(out, 'stone', p(i, 4.2, 0.2), p(i, 4.75, 0.2), p(i + 1, 4.75, 0.2), p(i + 1, 4.2, 0.2), STONE_DARK);
      quad4(out, 'stone', p(i, 4.2, 0), p(i, 4.2, 0.2), p(i + 1, 4.2, 0.2), p(i + 1, 4.2, 0), STONE_DARK);
      quad4(out, 'stone', p(i, 4.75, 0.2), p(i, 4.75, 0), p(i + 1, 4.75, 0), p(i + 1, 4.75, 0.2), STONE_DARK);
    }
    // South arm: the deep blind arch where the aisle broke away.
    const o = arch(0.4, 5.4, 6.4, 13, pick(detail, 0, 0, 5, 10));
    fan(out, 'brick', o.map(([u, y]) => S.P(0.4 + (u - 0.4) * 1.2, y < 5.5 ? y : y + 0.7, 0.07)), RUIN_DARK);
    fan(out, 'glass', o.map(([u, y]) => S.P(u, y, 0.14)), VOID);
    light(out, S, 0.4, 6, 1.7, 3.4, detail, { d: 0.2, color: BLUE });
  }
  if (detail > 0) {
    // Corbel table and cornice.
    for (const [F, a, b] of [[facade([-9.9, 0], [0, 1]), -13.4, 13.2], [N, -5, 9.9], [S, -9.9, 5]]) {
      fbox(out, 'stone', F, a, b, EAVE - 0.55, EAVE + 0.05, 0, 0.35, STONE_DARK, { bottom: true });
      if (detail === 3)
        for (let i = 0; i < Math.round((b - a) / 0.8); i++) fbox(out, 'stone', F, a + 0.2 + i * 0.8, a + 0.5 + i * 0.8, EAVE - 0.95, EAVE - 0.55, 0, 0.25, STONE_DARK, { bottom: true });
      if (detail > 1)
        for (const [p, q] of F.normal[1] > 0.9 ? [[a, -3.6], [4.4, b]] : [[a, b]])
          fbox(out, 'stone', F, p, q, 7.9, 8.3, 0, 0.22, STONE_DARK, { bottom: true });
    }
    for (const F of [facade([-9.9, 0], [0, 1])])
      for (const s of [-1, 1]) for (const y of [10.4, 15, 19.6]) light(out, F, s * 7.5, y, 0.55, 1.7, detail);
    for (const u of [-3.6, 7.4]) for (const y of [10.4, 15.4, 20]) light(out, N, u, y, 0.55, 1.6, detail);
    for (const u of [-6.6, 4.2]) for (const y of [11, 16, 20.4]) light(out, S, u, y, 0.55, 1.6, detail);
  }
  // Gables, west and north; the south one is gone.
  gable(out, facade([-9.9, 0], [0, 1]), 0, 6.6, EAVE, 31.4, 5, detail);
  gable(out, N, 0.2, 6, EAVE, 30.4, 8, detail);
  if (detail > 0)
    for (const [F, u, y] of [[facade([-9.9, 0], [0, 1]), 0, EAVE + 0.8], [N, 0.2, EAVE + 0.6]]) {
      light(out, F, u, y, 0.8, 2.6, detail, { n: 2 });
      for (const s of [-1, 1]) light(out, F, u + s * 2.9, y, 0.75, 1.6, detail, { n: detail > 1 ? 1 : 1 });
      if (detail > 1) fan(out, 'glass', disc(u, y + 3.6, 0.5, 8).map(([a, b]) => F.P(a, b, 0.12)), VOID);
    }
  // Broken masonry where the nave was torn off.
  if (detail > 0)
    for (const [x, z, w, d, y] of [[7.3, -6.6, 1.6, 2.4, 19], [7.3, 5.4, 1.5, 2.2, 21.5], [7.3, -12.6, 1.1, 2.6, 15.5], [7.3, 11.2, 1.2, 1.9, 17], [7.2, -9.4, 0.9, 1.6, 22.6], [7.2, 8.4, 0.8, 2, 13], [5.4, 13.1, 1.6, 1.1, 18.4]].slice(0, detail === 1 ? 4 : 7))
      abox(out, 'brick', [x, -1.2, z], [x + w, y, z + d], noiseTone(x + z), { bottom: false });
}
const noiseTone = (k) => (Math.sin(k * 91.7) > 0 ? RUIN : RUIN_DARK);

function porch(out, detail) {
  const F = facade([-10.2, 0], [0, 1]);
  if (detail === 0) return;
  // Three gabled portals under a lean-to of seamed metal.
  quad4(out, 'copper', F.P(-5, 7.4, 0.9), F.P(5, 7.4, 0.9), F.P(5, 9.9, -0.9), F.P(-5, 9.9, -0.9), LEAD);
  for (const s of [-1, 1]) {
    const q = [F.P(s * 5, 7.4, 0.9), F.P(s * 5, 7.4, -0.9), F.P(s * 5, 9.9, -0.9)];
    tri(out, 'copper', ...(s > 0 ? q : q.reverse()), LEAD);
  }
  fbox(out, 'stone', F, -5, 5, -1.2, 7.4, -0.6, 0.9, STONE);
  for (const u of [-3.3, 0, 3.3]) {
    tri(out, 'stone', F.P(u - 1.75, 6.3, 1), F.P(u + 1.75, 6.3, 1), F.P(u, 9.3, 1), SOOT);
    quad4(out, 'copper', F.P(u + 1.75, 6.3, 1), F.P(u + 1.75, 6.3, 0.3), F.P(u, 9.3, -0.6), F.P(u, 9.3, 1), LEAD);
    quad4(out, 'copper', F.P(u - 1.75, 6.3, 0.3), F.P(u - 1.75, 6.3, 1), F.P(u, 9.3, 1), F.P(u, 9.3, -0.6), LEAD);
    if (detail > 1) {
      const o = arch(u, 0.7, 2.5, 6, pick(detail, 0, 0, 5, 9));
      fan(out, 'stone', o.map(([a, y]) => F.P(a, y, 1.07)), STONE_DARK);
      fan(out, 'stone', arch(u, 0.7, 2, 5.6, pick(detail, 0, 0, 5, 9)).map(([a, y]) => F.P(a, y, 1.14)), SOOT);
    }
    fan(out, 'glass', arch(u, 0.7, 1.5, 4.9, pick(detail, 1, 1, 4, 8)).map(([a, y]) => F.P(a, y, 1.21)), VOID);
    if (detail > 1) lathe(out, 'stone', [-11.1, u], [[9.1, 0.22, 0.22], [9.9, 0.3, 0.3], [10.4, 0, 0]], 5, SOOT);
  }
}

/** Half-round stair bays, north whole with its gallery, south cut down to a shop. */
function apses(out, detail) {
  const n = pick(detail, 6, 12, 24, 36),
    c = [0, -13.4];
  if (detail === 0) {
    lathe(out, 'stone', c, [[-1.2, 4.6, 4.6], [12.3, 4.6, 4.6]], n, STONE);
    return;
  }
  lathe(out, 'stone', c, [[-1.2, 4.8, 4.8], [4.6, 4.6, 4.6], [4.7, 4.9, 4.9], [5, 4.9, 4.9], [5.05, 4.3, 4.3], [11.6, 4.3, 4.3], [11.7, 4.9, 4.9], [12.3, 4.9, 4.9]], n, STONE);
  lathe(out, 'copper', c, [[12.25, 4.8, 4.8], [13.2, 0, 0]], n, LEAD);
  if (detail > 0) {
    const on = (a, r) => facade([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.58,
        F = on(a, 4.3);
      light(out, F, 0, 5.4, 1.5, 3.7, detail, { d: 0.05, color: BLUE });
      if (detail > 1) for (const s of i === 4 ? [-1, 1] : [-1]) {
        const p = a + s * 0.29;
        lathe(out, 'stone', [c[0] + 4.55 * Math.cos(p), c[1] + 4.55 * Math.sin(p)], [[5, 0.24, 0.24], [8.6, 0.2, 0.2], [8.7, 0.34, 0.34], [9, 0.34, 0.34]], detail === 3 ? 8 : 5, SOOT, { capBottom: false });
      }
    }
    for (let i = 0; i < 13; i++) light(out, on(-Math.PI / 2 + (i - 6) * 0.235, 4.3), 0, 10, 0.62, 1.4, Math.min(detail, 2), { d: 0.05 });
  }
  const s = [0.2, 13.2];
  lathe(out, 'stone', s, [[-1.2, 4.7, 4.7], [2.5, 4.7, 4.7]], n, STONE);
  lathe(out, 'copper', s, [[2.9, 5.2, 5.2], [3.3, 5.5, 5.5], [3.6, 5.2, 5.2]], n, rgb('b5a58d'), { capBottom: true, capTop: false });
  lathe(out, 'brick', s, [[2.4, 4.4, 4.4], [3.55, 5.2, 5.2], [4.6, 0, 0]], n, rgb('8f5c48'));
}

/** Clock tower: square to octagon, clocks, arcades, belfry, and the broken copper spire. */
function shaft(out, detail) {
  const at = (r, y) => oct([0, 0], r, y);
  // The square crossing narrows to eight sides; its foot stands in the walls, the east wall being the lowest and nearest.
  const base = at(6.5, 0).map(([x, , z]) => {
    const k = Math.abs(x) > Math.abs(z);
    return [Math.sign(x) * (k ? (x > 0 ? 7.35 : 7.55) : 5), 24, Math.sign(z) * (k ? 5 : 7.55)];
  });
  band(out, 'brick', base, at(6.45, 33), RUIN);
  const rings = [[33, 6.45], [45, 6.3], [45.1, 6.8], [45.9, 6.8]];
  for (let i = 0; i + 1 < rings.length; i++) band(out, 'stone', at(rings[i][1], rings[i][0]), at(rings[i + 1][1], rings[i + 1][0]), i === 0 ? STONE : STONE_DARK);
  fan(out, 'stone', at(6.8, 45.9), SOOT);
  const E = facade([6.9, 0], [0, -1]);
  // Upper nave arch, open into the dark drum.
  const o = arch(0, 25, 5.6, 6.2, pick(detail, 1, 3, 5, 10));
  const lean = (u, y, d) => E.P(u, y, d + 0.45 - (y - 24) * 0.1);
  if (detail > 1) fan(out, 'brick', o.map(([u, y]) => lean(u * 1.2, y > 25 ? y + 0.6 : y, 0.08)), RUIN_DARK);
  fan(out, 'glass', o.map(([u, y]) => lean(u, y, 0.16)), VOID);
  const ring = oct([0, 0], 6.45);
  for (let i = 0; i < 8; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 8]),
      m = F.length / 2,
      cardinal = Math.max(Math.abs(F.normal[0]), Math.abs(F.normal[1])) > 0.95;
    if (cardinal) clock(out, F, m, 35.6, detail);
    else if (detail > 0) {
      // Little roofed oriels fill the corners at clock height.
      const [x, , z] = F.P(m, 0, 0.3);
      lathe(out, 'stone', [x, z], [[29.5, 0.6, 0.6], [31.5, 1.7, 1.7], [34.6, 1.7, 1.7]], 6, STONE);
      lathe(out, 'copper', [x, z], [[34.5, 2, 2], [38.3, 0, 0]], 6, PLUM, { capBottom: true });
    }
    if (detail === 0) continue;
    light(out, F, m, 39.3, 0.8, 1.8, detail, { n: 3, d: 0.1 });
    if (detail > 1) {
      fbox(out, 'stone', F, -0.1, F.length + 0.1, 38.4, 38.8, -0.3, 0.22, STONE_DARK, { bottom: true });
      fbox(out, 'stone', F, -0.1, F.length + 0.1, 41.6, 42, -0.3, 0.2, STONE_DARK, { bottom: true });
      const k = detail === 3 ? 7 : 4;
      for (let j = 0; j < k; j++) flat(out, 'stone', F, 0.4 + (j * (F.length - 0.8)) / k, 0.4 + ((j + 0.62) * (F.length - 0.8)) / k, 42.5, 44, 0.06, SOOT);
    }
  }
  // A green copper skirt sheds the rain under the belfry.
  if (detail > 0) {
    band(out, 'copper', at(7.15, 45.6), at(6.76, 46.35), COPPER);
    band(out, 'stone', at(6.7, 45.6), at(7.15, 45.6), STONE_DARK);
  }
  belfry(out, detail);
  spire(out, detail);
}

function clock(out, F, u, y, detail) {
  const n = pick(detail, 6, 10, 16, 32),
    p = (k, r, d) => F.P(u + r * Math.cos((k / n) * Math.PI * 2), y + r * Math.sin((k / n) * Math.PI * 2), d);
  fan(out, 'stone', Array.from({ length: n }, (_, i) => p(i, 2.3, 0.14)), SOOT);
  if (detail === 0) return;
  for (let i = 0; i < n; i++) {
    quad4(out, 'gold', p(i, 1.98, 0.24), p(i, 2.36, 0.24), p(i + 1, 2.36, 0.24), p(i + 1, 1.98, 0.24), GOLD);
    if (detail > 1) quad4(out, 'gold', p(i, 1.28, 0.24), p(i, 1.48, 0.24), p(i + 1, 1.48, 0.24), p(i + 1, 1.28, 0.24), GOLD);
  }
  const bar = (a, r0, r1, w, d) => {
    const c = Math.sin(a),
      s = Math.cos(a);
    const q = (r, k) => F.P(u + c * r + s * k, y + s * r - c * k, d);
    quad4(out, 'gold', q(r0, w), q(r1, w), q(r1, -w), q(r0, -w), GOLD);
  };
  if (detail > 1) for (let i = 0; i < 12; i++) bar((i / 12) * Math.PI * 2, 1.48, 1.98, 0.15, 0.24);
  bar(5.24, -0.3, 1.3, 0.16, 0.32);
  bar(1.05, -0.4, 1.95, 0.12, 0.36);
}

function belfry(out, detail) {
  const R = 6.75,
    ring = oct([0, 0], R),
    y0 = 45.8,
    y1 = 56.6;
  if (detail === 0) band(out, 'stone', oct([0, 0], R - 0.2, y0), oct([0, 0], R - 0.2, y1 + 1), SOOT);
  for (let i = 0; i < 8; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 8]),
      L = F.length,
      m = L / 2,
      cardinal = Math.max(Math.abs(F.normal[0]), Math.abs(F.normal[1])) > 0.95;
    if (detail < 2) {
      if (detail === 1) flat(out, 'stone', F, 0, L, y0, y1, 0, SOOT);
      fan(out, 'glass', arch(m, y0 + 1, 3, 7.6, pick(detail, 1, 3)).map(([u, y]) => F.P(u, y, detail ? 0.12 : 0.02)), VOID);
    } else {
      pierced(out, 'stone', F, [0, L, y0, y1], arch(m, y0 + 1, 3.3, 8, pick(detail, 0, 0, 4, 9)), 0.9, SOOT);
      // Pale stone where the tracery and the facing broke away round the heads of the arches.
      for (const [a, b, y, Y] of [[-2.3, -1.68, 51.6, 55], [1.68, 2.3, 51.6, 55], [-1.9, 1.9, 54.85, 55.6], [-1.25, 1.25, 55.6, 56.5]]) flat(out, 'stone', F, m + a, m + b, y, Y, 0.05, PALE);
      // Slender columns stand in the openings: one pair in the corners, a twin light on the diagonals.
      const cols = cardinal ? [-1.45, 1.45] : [-1.45, 0, 1.45];
      for (const u of cols) {
        const [x, , z] = F.P(m + u, 0, -0.4);
        lathe(out, 'stone', [x, z], [[y0 + 0.4, 0.3, 0.3], [y0 + 1, 0.2, 0.2], [y0 + 6, 0.18, 0.18], [y0 + 6.1, 0.34, 0.34], [y0 + 6.6, 0.34, 0.34]], detail === 3 ? 8 : 5, STONE_DARK);
      }
      if (!cardinal) for (const u of [-0.74, 0.74]) {
        const q = arch(m + u, y0 + 6.5, 1.36, 0.95, 3);
        void q;
        fbox(out, 'stone', F, m + u - 0.78, m + u + 0.78, y0 + 7.5, y0 + 8, -0.7, -0.2, SOOT, { bottom: true });
      }
      fbox(out, 'stone', F, 0.1, L - 0.1, y0 + 2.1, y0 + 2.3, -0.5, -0.35, STONE_DARK, { bottom: true });
    }
    // A gable over every face, copper behind it, beasts at the corners.
    const G = y1 + 3.7;
    tri(out, 'stone', F.P(0, y1, 0.1), F.P(L, y1, 0.1), F.P(m, G, 0.1), SOOT);
    if (detail > 0) {
      quad4(out, 'copper', F.P(L, y1, 0.1), F.P(L, y1, -1), F.P(m, G, -1.7), F.P(m, G, 0.1), COPPER);
      quad4(out, 'copper', F.P(0, y1, -1), F.P(0, y1, 0.1), F.P(m, G, 0.1), F.P(m, G, -1.7), COPPER);
      tri(out, 'stone', F.P(L, y1, -1), F.P(0, y1, -1), F.P(m, G, -1.7), RUIN_DARK);
      const c = F.P(0, 55.6, 0),
        k = Math.hypot(c[0], c[2]);
      if (detail > 1) {
        beam(out, 'stone', [c[0] * 0.94, 55.4, c[2] * 0.94], [c[0] * (1 + 1.3 / k), 55.9, c[2] * (1 + 1.3 / k)], 0.42, 0.5, SOOT);
        light(out, F, m, y1 + 0.4, 0.8, 1.7, detail, { d: 0.18, ring: false });
        lathe(out, 'stone', [c[0], c[2]], [[y0, 0.42, 0.42], [y1 + 0.4, 0.42, 0.42]], 6, STONE_DARK);
      }
    }
  }
  if (detail > 1) fan(out, 'stone', oct([0, 0], R - 0.8, y1 - 0.1).reverse(), VOID);
  fan(out, 'stone', oct([0, 0], R - 0.3, y1), SOOT);
}

/**
 * Height of the broken edge every 9 degrees, from the east over south, west and north. The surface model of 2025
 * (1 m grid, dl-de/zero-2-0) gives the course: whole in the west, gone down to the belfry in the east; the
 * photograph from the northwest gives the steps, up to the published 71 m.
 */
// biome-ignore format: ten directions a line
const CROWN = [
  58.8, 58.8, 59, 59.3, 59.6, 61.2, 63.6, 63.6, 63, 66.6,
  68, 68.4, 68.9, 68.9, 69.4, 69.4, 69.4, 69.6, 70.9, 71,
  71, 71, 70.6, 69.4, 69.2, 69, 69, 68.8, 67.9, 65.2,
  64.6, 63.4, 62.8, 61.2, 59.8, 59.2, 59, 58.8, 58.8, 58.8,
];
/** What the bombs of November 1943 left of the 113 m spire: copper skin broken off in steps. */
function spire(out, detail) {
  const per = pick(detail, 1, 2, 4, 5),
    n = 8 * per,
    y0 = 57.2;
  const corners = oct([0, 0], 1);
  const dir = (k) => {
    const i = Math.floor(k / per) % 8,
      t = (k % per) / per,
      a = corners[i],
      b = corners[(i + 1) % 8];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const r = (y) => 6.15 - ((y - y0) / 14) * 1.9;
  const tip = (k) => {
    const p = dir((k + 0.5) % n);
    return CROWN[Math.round((Math.atan2(p[1], p[0]) / Math.PI) * 20 + 40) % 40];
  };
  const P = (k, y, q = 0) => {
    const d = dir(((k % n) + n) % n);
    return [d[0] * (r(y) - q), y, d[1] * (r(y) - q)];
  };
  const T = 0.3;
  for (let k = 0; k < n; k++) {
    const h = tip(k),
      prev = tip((k + n - 1) % n);
    const tone = Math.sin(k * 5.3) > 0.2 ? COPPER : COPPER_DARK;
    quad4(out, 'copper', P(k, y0), P(k + 1, y0), P(k + 1, h), P(k, h), k % 2 && detail > 1 ? tone : COPPER);
    quad4(out, 'brick', P(k + 1, y0, T), P(k, y0, T), P(k, h, T), P(k + 1, h, T), RUIN_DARK);
    quad4(out, 'copper', P(k, h), P(k + 1, h), P(k + 1, h, T), P(k, h, T), COPPER_DARK);
    if (Math.abs(h - prev) > 0.05) {
      const [a, b] = [Math.min(h, prev), Math.max(h, prev)];
      const q = [P(k, a), P(k, a, T), P(k, b, T), P(k, b)];
      quad4(out, 'copper', ...(h > prev ? q.reverse() : q), COPPER_DARK);
    }
    if (detail === 3) beam(out, 'copper', P(k, y0, -0.02), P(k, Math.min(h, prev), -0.02), 0.09, 0.09, COPPER_DARK);
  }
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const k = i * per + per / 2,
        at = (u, y, d) => {
          const a = P(i * per, y, -d),
            b = P((i + 1) * per, y, -d);
          return a.map((v, j) => v + (b[j] - v) * (0.5 + u));
        };
      if (tip(Math.floor(k)) < 64.5) continue;
      fan(out, 'copper', [at(-0.16, 62.2, 0.12), at(0.16, 62.2, 0.12), at(0.2, 63.7, 0.12), at(0, 65, 0.12), at(-0.2, 63.7, 0.12)], COPPER_DARK);
      fan(out, 'glass', [at(-0.1, 62.4, 0.2), at(0.1, 62.4, 0.2), at(0.11, 63.5, 0.2), at(0, 64.3, 0.2), at(-0.11, 63.5, 0.2)], VOID);
    }
}

/** The two stair turrets of the west front: south with its spire, north broken off. */
function turrets(out, detail) {
  const n = pick(detail, 5, 8, 8, 8);
  for (const [z, whole] of [[10.2, true], [-10.2, false]]) {
    const c = [-7.5, z],
      R = 2.6,
      ring = oct(c, R);
    abox(out, 'stone', [c[0] - 2.6, 24.3, z - 3], [c[0] + 2.6, 26.2, z + 3], STONE, { bottom: false });
    const rot = Math.PI / 8,
      k = 1 / Math.cos(rot);
    lathe(out, 'stone', c, [[26.1, 3 * k, 3 * k], [27.6, R * k, R * k], [33, R * k, R * k], [33.1, (R + 0.3) * k, (R + 0.3) * k], [33.6, (R + 0.3) * k, (R + 0.3) * k]], n, STONE, { rotation: rot });
    lathe(out, 'stone', c, [[33.5, R * k, R * k], [whole ? 38.2 : 36.8, R * k, R * k]], n, SOOT, { rotation: rot });
    if (whole) {
      lathe(out, 'stone', c, [[38.1, (R + 0.3) * k, (R + 0.3) * k], [38.6, (R + 0.2) * k, (R + 0.2) * k], [47.6, 0.12, 0.12]], n, SOOT, { rotation: rot, capBottom: true });
      if (detail > 1) {
        beam(out, 'stone', [c[0], 47, z], [c[0], 49, z], 0.2, 0.2, SOOT);
        beam(out, 'stone', [c[0], 48.3, z - 0.55], [c[0], 48.3, z + 0.55], 0.2, 0.2, SOOT);
      }
    } else if (detail > 0)
      for (let i = 0; i < 8; i += detail === 1 ? 2 : 1) {
        const F = wallFace(ring[i], ring[(i + 1) % 8]);
        fbox(out, 'stone', F, 0.1, F.length - 0.1, 36.7, 37.2 + Math.abs(Math.sin(i * 3.1)) * 1.5, -0.6, 0.05, SOOT);
      }
    if (detail > 0)
      for (let i = 0; i < 8; i++) {
        const F = wallFace(ring[i], ring[(i + 1) % 8]);
        light(out, F, F.length / 2, 34, 0.68, 2.6, Math.min(detail, 2), { n: detail === 1 ? 1 : 2, d: 0.08 });
        if (detail > 1 && i % 2 === 0) light(out, F, F.length / 2, 28.6, 0.4, 2.4, detail, { d: 0.06 });
        if (detail > 1 && whole) {
          tri(out, 'stone', F.P(0.1, 38.6, 0.32), F.P(F.length - 0.1, 38.6, 0.32), F.P(F.length / 2, 40.5, 0.32), STONE_DARK);
          tri(out, 'stone', F.P(F.length - 0.1, 38.6, 0.32), F.P(F.length / 2, 39.6, -1.2), F.P(F.length / 2, 40.5, 0.32), SOOT);
          tri(out, 'stone', F.P(0.1, 38.6, 0.32), F.P(F.length / 2, 40.5, 0.32), F.P(F.length / 2, 39.6, -1.2), SOOT);
        }
      }
  }
}

// ------------------------------------------------------------------------------------- Eiermann's buildings

/** Honeycomb wall: concrete grid of `cell` metre squares with recessed blue lights, in steel-framed panels. */
function honeycomb(out, F, u0, u1, y0, y1, detail, { panels = 5, rows = 4, cell = 0.66 } = {}) {
  const W = u1 - u0,
    H = y1 - y0;
  if (detail < 2) {
    if (detail === 0) return;
    const c = Math.min(panels, 5),
      r = Math.min(rows, 6);
    for (let i = 0; i < c; i++)
      for (let j = 0; j < r; j++)
        flat(out, 'glass', F, u0 + (W * (i + 0.12)) / c, u0 + (W * (i + 0.88)) / c, y0 + (H * (j + 0.12)) / r, y0 + (H * (j + 0.88)) / r, 0.1, rgb('59616a'));
    return;
  }
  const s = detail === 3 ? cell : cell * 2,
    pw = W / panels,
    ph = H / rows,
    cu = Math.max(1, Math.round((pw - 0.24) / s)),
    cv = Math.max(1, Math.round((ph - 0.24) / s)),
    su = (pw - 0.24) / cu,
    sv = (ph - 0.24) / cv,
    m = detail === 3 ? 0.2 : 0.17;
  for (let i = 0; i < panels; i++)
    for (let j = 0; j < rows; j++)
      for (let a = 0; a < cu; a++)
        for (let b = 0; b < cv; b++) {
          const u = u0 + i * pw + 0.12 + a * su,
            y = y0 + j * ph + 0.12 + b * sv;
          flat(out, 'glass', F, u + su * m, u + su * (1 - m), y + sv * m, y + sv * (1 - m), 0.05, BLUE);
        }
  for (let i = 1; i < panels; i++) flat(out, 'steel', F, u0 + i * pw - 0.09, u0 + i * pw + 0.09, y0, y1, 0.08, STEEL);
  for (let j = 1; j < rows; j++) flat(out, 'steel', F, u0, u1, y0 + j * ph - 0.09, y0 + j * ph + 0.09, 0.08, STEEL);
}

function newChurch(out, detail) {
  const ring = outwardRing([[-24.3, -14.6], [-24.3, 0.2], [-34.7, 10], [-49.1, 9.9], [-59.4, -0.4], [-59.2, -14.8], [-48.2, -25.1], [-34.4, -24.9]]);
  extrude(out, 'concrete', ring, -1.2, 20.2, CONCRETE, { topSlot: 'paving', topColor: MOSS });
  for (let i = 0; i < 8; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 8]),
      L = F.length;
    fbox(out, 'steel', F, -0.1, L + 0.1, 19.3, 20.6, -0.5, 0.22, STEEL, { bottom: detail > 0 });
    if (detail === 0) continue;
    fbox(out, 'steel', F, -0.1, L + 0.1, 0.5, 1, -0.2, 0.2, STEEL_DARK);
    fbox(out, 'steel', F, -0.1, L + 0.1, 3.9, 4.9, -0.2, 0.2, STEEL_DARK, { bottom: true });
    fbox(out, 'steel', F, -0.25, 0.25, -1, 19.4, -0.3, 0.26, STEEL_DARK);
    honeycomb(out, F, 0.5, L - 0.5, 5, 19.2, detail, { panels: 5, rows: 4 });
    honeycomb(out, F, 0.5, L - 0.5, 1, 3.8, detail, { panels: 5, rows: 1 });
    if (detail > 1) {
      // Doors toward the old tower and the foyer; rain spouts at the corners.
      if (Math.abs(F.normal[0]) > 0.95) fbox(out, 'steel', F, L / 2 - 2.6, L / 2 + 2.6, 0.5, 3.9, 0, 0.3, STEEL_DARK);
      const [x, , z] = F.P(0, 0, 0.3);
      abox(out, 'steel', [x - 0.35, 18.2, z - 0.35], [x + 0.35, 19.2, z + 0.35], STEEL);
    }
  }
  for (const [x0, z0, x1, z1, y] of [[-23.9, -10, -16.6, -3.7, 4.8], [-64.4, -11.6, -59, -8.4, 3.6]]) {
    abox(out, 'concrete', [x0, -1.2, z0], [x1, y - 0.7, z1], CONCRETE, { bottom: false });
    abox(out, 'steel', [x0 - 0.3, y - 0.7, z0 - 0.3], [x1 + 0.3, y, z1 + 0.3], STEEL_DARK);
    if (detail > 0) for (const F of [facade([(x0 + x1) / 2, z1], [1, 0]), facade([(x0 + x1) / 2, z0], [-1, 0])]) honeycomb(out, F, -(x1 - x0) / 2 + 0.4, (x1 - x0) / 2 - 0.4, 1, y - 0.9, detail, { panels: 2, rows: 1 });
  }
  if (detail > 1) {
    const c = [-41.8, -7.4];
    for (const r of ring) beam(out, 'steel', [c[0], 20.26, c[1]], [c[0] + (r[0] - c[0]) * 0.94, 20.26, c[1] + (r[1] - c[1]) * 0.94], 0.5, 0.12, rgb('857b69'));
    for (const [x, z] of [[-34.2, -10.4], [-50.3, -6.8], [-42.4, -0.2]]) lathe(out, 'steel', [x, z], [[20.1, 1.1, 1.1], [20.9, 1.1, 1.1], [21.3, 0, 0]], 10, STEEL_DARK);
  }
}

function bellTower(out, detail) {
  const ring = outwardRing([[17.8, 6.4], [17.8, 0.4], [23, -2.8], [28.4, 0.2], [28.4, 6.3], [23.2, 9.5]]),
    TOP = 52.4;
  extrude(out, 'concrete', ring, -1.2, TOP - 0.4, CONCRETE, { topSlot: 'paving', topColor: MOSS });
  for (let i = 0; i < 6; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 6]),
      L = F.length;
    fbox(out, 'steel', F, -0.1, L + 0.1, TOP - 1.4, TOP, -0.4, 0.2, STEEL, { bottom: true });
    if (detail === 0) continue;
    fbox(out, 'steel', F, -0.22, 0.22, -1, TOP - 1.3, -0.25, 0.24, STEEL_DARK);
    fbox(out, 'steel', F, 0, L, 25.6, 26.9, -0.2, 0.18, STEEL, { bottom: true });
    honeycomb(out, F, 0.4, L - 0.4, 1.4, 25.5, detail, { panels: 2, rows: 6 });
    honeycomb(out, F, 0.4, L - 0.4, 27, TOP - 1.5, detail, { panels: 2, rows: 6 });
    fbox(out, 'steel', F, 0, L, 0.4, 1.3, -0.2, 0.2, STEEL_DARK);
  }
  // Gilded ball and cross.
  const c = [23.1, 3.6];
  beam(out, 'steel', [c[0], TOP - 0.5, c[1]], [c[0], TOP + 1.4, c[1]], 0.3, 0.3, STEEL_DARK);
  lathe(out, 'gold', c, [[TOP + 0.8, 0.2, 0.2], [TOP + 1.3, 0.62, 0.62], [TOP + 1.8, 0.2, 0.2]], pick(detail, 4, 5, 8, 14), GOLD, { capBottom: true });
  if (detail > 0) {
    beam(out, 'gold', [c[0], TOP + 1.6, c[1]], [c[0], TOP + 5, c[1]], 0.3, 0.3, GOLD);
    beam(out, 'gold', [c[0], TOP + 3.7, c[1] - 1], [c[0], TOP + 3.7, c[1] + 1], 0.3, 0.3, GOLD);
  }
}

function chapelAndFoyer(out, detail) {
  // Foyer west of the church.
  const box = (x0, z0, x1, z1, y, panels) => {
    abox(out, 'concrete', [x0, -1.2, z0], [x1, y - 0.8, z1], CONCRETE, { bottom: false });
    abox(out, 'steel', [x0 - 0.2, y - 0.9, z0 - 0.2], [x1 + 0.2, y, z1 + 0.2], STEEL_DARK);
    if (detail === 0) return;
    const c = [(x0 + x1) / 2, (z0 + z1) / 2],
      a = (x1 - x0) / 2,
      b = (z1 - z0) / 2;
    for (const [F, h, n] of [[facade([c[0], z1], [1, 0]), a, panels[0]], [facade([c[0], z0], [-1, 0]), a, panels[0]], [facade([x1, c[1]], [0, -1]), b, panels[1]], [facade([x0, c[1]], [0, 1]), b, panels[1]]]) {
      if (detail > 1) flat(out, 'steel', F, -h, h, 0.3, 0.9, 0.08, STEEL_DARK);
      honeycomb(out, F, -h + 0.3, h - 0.3, 1, y - 1, detail, { panels: n, rows: 1 });
    }
  };
  box(-82.1, -15.8, -64.4, -4.2, 4.6, [6, 4]);
  // Chapel in its walled court, and the canopy that leads to it.
  box(28.1, -21.4, 45.1, -10, 5.6, [6, 4]);
  const o = [25, -23.9, 48, -6.8],
    t = 0.5,
    y = 4.1;
  for (const [x0, z0, x1, z1] of [[o[0], o[1], o[2], o[1] + t], [o[0], o[3] - t, o[2], o[3]], [o[2] - t, o[1] + t, o[2], o[3] - t], [o[0], o[1] + t, o[0] + t, -17], [o[0], -13.4, o[0] + t, o[3] - t]]) {
    abox(out, 'concrete', [x0, -1.2, z0], [x1, y - 0.5, z1], CONCRETE, { bottom: false });
    abox(out, 'steel', [x0 - 0.12, y - 0.5, z0 - 0.12], [x1 + 0.12, y, z1 + 0.12], STEEL_DARK);
  }
  if (detail > 0)
    for (const [F, h, n] of [[facade([36.5, o[3]], [1, 0]), 11.5, 7], [facade([36.5, o[1]], [-1, 0]), 11.5, 7], [facade([o[2], -15.35], [0, -1]), 8.55, 5]]) {
      flat(out, 'steel', F, -h, h, -0.2, 0.9, 0.08, STEEL_DARK);
      honeycomb(out, F, -h + 0.2, h - 0.2, 1, y - 0.6, detail, { panels: n, rows: 1 });
    }
  abox(out, 'steel', [14.2, 3, -16.9], [25.4, 3.4, -13.8], STEEL_DARK);
  if (detail > 0) for (const x of [14.8, 19.6, 24.4]) for (const z of [-16.6, -14.1]) abox(out, 'steel', [x - 0.12, 0, z - 0.12], [x + 0.12, 3.05, z + 0.12], STEEL, { bottom: false });
}

function podium(out, detail) {
  const r = [-67.6, -29.4, 35.3, 15.8];
  if (detail > 0) abox(out, 'paving', [r[0], -1.2, r[1]], [r[2], 0.28, r[3]], GRANITE, { bottom: false });
  if (detail > 1) abox(out, 'paving', [r[0] + 0.55, 0.2, r[1] + 0.55], [r[2] - 0.55, 0.46, r[3] - 0.55], GRANITE, { bottom: false });
  abox(out, 'paving', [r[0] + 1.1, detail ? 0.1 : -1.2, r[1] + 1.1], [r[2] - 1.1, 0.64, r[3] - 1.1], PAVE, { bottom: false });
  if (detail < 2) return;
  // Ring-shaped planters of the 1960s.
  for (const [x, z] of [[-59, -23.6], [-55.4, 9.8], [-26, 8.8], [-12.6, -18.4]]) {
    lathe(out, 'paving', [x, z], [[0.5, 2, 2], [1.05, 2, 2], [1.1, 1.5, 1.5]], pick(detail, 0, 0, 10, 16), GRANITE);
    lathe(out, 'copper', [x, z], [[1.05, 1.5, 1.5], [1.35, 0, 0]], 8, rgb('6c7a4f'));
  }
}

function build(out, detail) {
  podium(out, detail);
  body(out, detail);
  porch(out, detail);
  apses(out, detail);
  shaft(out, detail);
  turrets(out, detail);
  newChurch(out, detail);
  bellTower(out, detail);
  chapelAndFoyer(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['paving', 'brick', 'stone', 'copper', 'concrete', 'steel', 'gold', 'glass'] });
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
