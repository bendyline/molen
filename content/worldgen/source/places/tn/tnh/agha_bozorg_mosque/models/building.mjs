/**
 * Agha Bozorg Mosque, Kashan, 1844-50: a mosque and school of brick with tiled spandrels round a court on two levels. The
 * mosque's front has a tall iwan with two minarets, a brick dome behind it; the school's cells look onto a sunken court with a
 * pool; the entrance pavilion stands on a vaulted basement at the other end, between two wind towers.
 *
 * Frame (footprint.json): origin at the foot of the mosque's front on the axis, +Z the front (north-north-west, over the
 * court), Y = 0 the upper terrace of the court. The sunken floor lies 3.7 m below it: the placement cuts the ground open there.
 * Plan after the mapped outline, the court's divisions and the heights after cameras fitted to photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { arch, archWall, diamond, fan, fbox, flat, lathe, mix, panel, pick, quad4, rgb, TAU, tri } from './arcade.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'stucco', roughness: 0.95 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.92 },
  tile: { slot: 'door', graph: 'tile_mosaic', roughness: 0.45 },
  plain: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const BRICK = rgb('c39d78'),
  BRICK2 = rgb('b48c67'),
  SAND = rgb('dcbf9c'),
  DOME = rgb('c79e7a'),
  PLASTER = rgb('ddcbb4'),
  SHADE = rgb('c2ae96'),
  ROOF = rgb('bda488'),
  PAVE = rgb('c6b6a1'),
  PAVE2 = rgb('bba98f'),
  TURQ = rgb('6c949c'),
  BLUE = rgb('5a8fa5'),
  NAVY = rgb('5d6a93'),
  DARK = rgb('66676f'),
  GREY = rgb('96938c'),
  WHITE = rgb('dfe2dc'),
  LATTICE = rgb('9a8876'), // small lozenges of brick and black tile, seen as one colour
  SCRIPT = rgb('6f7480'),
  DADO = rgb('727766'),
  OCHRE = rgb('c9a565'),
  RIB = rgb('5b4a35'),
  GLOOM = rgb('3a2e25'),
  WOOD = rgb('5d4030'),
  GRILLE = rgb('8d6a4c'),
  WATER = rgb('55583a'),
  SOIL = rgb('6d6844'),
  FINIAL = rgb('2fa3a0'),
  IRON = rgb('55504a');

const faceZ = (z, s) => facade([0, z], [s, 0]), // looks along s·Z, u = s·x
  side = (x, s) => facade([x, 0], [0, -s]); // looks along s·X, u = -s·z

const W = 13.75, // half the court between its walls
  OUT = 15.66, // outside of those walls, as mapped
  TOP = 5.6, // their height
  COURT = 34.7, // length of the upper court from the mosque to the entrance terrace
  LOW = -3.7,
  LX = 7.95, // half the sunken court
  LZ0 = 9.3,
  LZ1 = 30.9,
  TERRACE = 2,
  NX = 10.2, // half the entrance terrace
  PAV = 51.7,
  BASE = -3;

/** Tiles between an arch and the line over it, as wide as the arch; lozenges on them close up. */
function spandrel(out, F, u, hw, spring, pts, top, d, color, detail, mark = WHITE, size = 0.21) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    if (b[0] - a[0] > 1e-5) quad4(out, 'tile', F.P(u + a[0], spring + a[1], d), F.P(u + b[0], spring + b[1], d), F.P(u + b[0], top, d), F.P(u + a[0], top, d), color);
  }
  if (detail < 3) return;
  const over = (x) => {
    for (let i = 0; i + 1 < pts.length; i++) if (x >= pts[i][0] && x <= pts[i + 1][0] && pts[i + 1][0] > pts[i][0]) return spring + pts[i][1] + ((x - pts[i][0]) / (pts[i + 1][0] - pts[i][0])) * (pts[i + 1][1] - pts[i][1]);
    return spring;
  };
  const n = Math.max(1, Math.round((2 * hw) / (size * 2))),
    a = hw / n;
  for (let row = 0; row < 40; row++) {
    const y = top - a * (row + 1);
    if (y - a < spring) break;
    for (let i = row % 2; i <= 2 * n; i += 2) {
      const x = -hw + i * a;
      if (x - a * 0.7 < -hw || x + a * 0.7 > hw || Math.max(over(x - a * 0.65), over(x), over(x + a * 0.65)) > y - a * 0.62) continue;
      diamond(out, 'plain', F, u + x, y, a * 0.6, a * 0.6, d + 0.012, mark);
    }
  }
}

/** One blind or open bay of an arcade, for run(). */
const bay = (u, hw, sill, spring, apex, top, tile, more = {}) => ({ u, hw, sill, spring, apex, top, tile, depth: 1.1, back: PLASTER, ...more });

/** A wall with a row of such bays: arches cut in close by, panels farther off. */
function run(out, F, detail, u0, u1, y0, y1, bays, { color = BRICK, d = 0 } = {}) {
  const n = pick(detail, 1, 2, 4, 6);
  if (detail < 2) flat(out, 'brick', F, u0, u1, y0, y1, d, color);
  else
    archWall(
      out, 'brick', F, u0, u1, y0, y1,
      bays.map((b) => ({ ...b, pts: arch(b.hw, b.apex - b.spring, n, b.style), backSlot: b.backSlot ?? 'plaster', reveal: b.reveal ?? PLASTER, revealSlot: b.revealSlot ?? 'plaster', floorSlot: 'paving', floor: PAVE2 })),
      { color, d },
    );
  for (const b of bays) {
    const pts = arch(b.hw, b.apex - b.spring, n, b.style);
    if (detail < 2) panel(out, b.backSlot ?? 'plaster', F, b.u, b.sill, b.spring, pts, d + 0.03, b.far ?? mix(b.back, GLOOM, 0.12));
    if (b.tile && detail > 0) spandrel(out, F, b.u, b.hw, b.spring, pts, b.top, d + 0.03, b.tile, detail, b.mark);
    if (detail >= 2 && b.inside) b.inside(F, b.u, d - b.depth);
  }
}
/** The coping of brick on edge. */
const coping = (out, F, detail, u0, u1, y, d = 0) => detail > 1 && fbox(out, 'brick', F, u0, u1, y - 0.24, y, d, d + 0.06, BRICK2, { bottom: true });

// ---------------------------------------------------------------- the mosque
/** A deep porch: a half-octagon behind an arch, closed by a half-vault that starts from the arch's own curve. */
function iwan(out, F, detail, { hw, spring, apex, depth, floor, wall, vault, lunette, d = 0 }) {
  const n = pick(detail, 2, 3, 6, 10),
    pts = arch(hw, apex - spring, n),
    D = d - depth,
    plan = [[-hw, d], [-hw, d - depth * 0.42], [-hw * 0.56, D], [hw * 0.56, D], [hw, d - depth * 0.42], [hw, d]];
  for (let i = 0; i + 1 < plan.length; i++) quad4(out, 'plaster', F.P(plan[i][0], floor, plan[i][1]), F.P(plan[i + 1][0], floor, plan[i + 1][1]), F.P(plan[i + 1][0], spring, plan[i + 1][1]), F.P(plan[i][0], spring, plan[i][1]), wall);
  fan(out, 'paving', plan.map(([u, e]) => F.P(u, floor, e)), PAVE2);
  const cols = [];
  for (let i = 0; i + 1 < plan.length; i++) {
    const k = i === 2 ? pick(detail, 1, 1, 2, 4) : pick(detail, 1, 1, 1, 2);
    for (let j = 0; j < k; j++) cols.push([plan[i][0] + ((plan[i + 1][0] - plan[i][0]) * j) / k, plan[i][1] + ((plan[i + 1][1] - plan[i][1]) * j) / k]);
  }
  cols.push(plan.at(-1));
  const rows = pts.slice(0, n + 1).map(([u, h]) => [-u / hw, spring + h]),
    at = ([u, e], [f, y]) => F.P(u * f, y, d + (e - d) * f);
  for (let r = 0; r + 1 < rows.length; r++)
    for (let c = 0; c + 1 < cols.length; c++) {
      const t = r / (rows.length - 1),
        base = t < 0.3 ? mix(wall, vault, 0.35) : t > 0.82 ? mix(vault, RIB, 0.3) : vault,
        color = detail > 2 && t >= 0.3 && (r + c) % 2 ? mix(base, RIB, 0.1) : base;
      if (r + 2 === rows.length) tri(out, 'plaster', at(cols[c], rows[r]), at(cols[c + 1], rows[r]), at(cols[c], rows[r + 1]), color);
      else quad4(out, 'plaster', at(cols[c], rows[r]), at(cols[c + 1], rows[r]), at(cols[c + 1], rows[r + 1]), at(cols[c], rows[r + 1]), color);
    }
  if (detail > 1) {
    // Ribs of the net under the vault, slanting both ways from the springing to the crown.
    const last = rows.length - 1,
      point = (c, r) => {
        const x = Math.min(cols.length - 1.001, Math.max(0, c)),
          i = Math.floor(x),
          k = Math.min(last - 1, Math.floor(r)),
          a = at(cols[i], rows[k]).map((v, j) => v + (at(cols[i + 1], rows[k])[j] - v) * (x - i)),
          b = at(cols[i], rows[k + 1]).map((v, j) => v + (at(cols[i + 1], rows[k + 1])[j] - v) * (x - i)),
          p = a.map((v, j) => v + (b[j] - v) * (r - k)),
          o = F.P(0, spring, d);
        return p.map((v, j) => v + (o[j] - v) * 0.012); // just inside the vault
      };
    const m = cols.length - 1,
      count = 9,
      from = last * 0.3,
      to = last * 0.84;
    for (let i = 0; i <= count; i++)
      for (const w of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const q = (t, e) => point((i / count) * m + w * t * m * 0.22 + e, from + (to - from) * t),
            e = m * 0.006,
            c = [j / 4, (j + 1) / 4].map((t) => (i / count) * m + w * t * m * 0.22);
          if (Math.min(...c) < e || Math.max(...c) > m - e) continue;
          quad4(out, 'tile', q(j / 4, -e), q(j / 4, e), q((j + 1) / 4, e), q((j + 1) / 4, -e), RIB);
        }
  }
  if (lunette && detail > 0) lunette(D);
  return pts;
}

function mosque(out, detail) {
  const F = faceZ(0, 1),
    P = 0.35, // the middle part stands out
    PX = 7.25,
    PT = 13.3,
    WT = 10.9,
    BX = 14.4,
    BACK = -23;
  // Wings, both sides alike.
  for (const s of [-1, 1]) {
    const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]),
      m = (list) => list.map((b) => ({ ...b, u: s * b.u })),
      door = (G, u, d) => fbox(out, 'plain', G, u - s * 0.42 - 0.36, u - s * 0.42 + 0.36, 0.15, 2.1, d, d + 0.05, WOOD);
    run(out, F, detail, ...span(PX, 11.25), BASE, 5.45, m([bay(9.19, 1.9, 0.15, 3.53, 5.07, 5.25, GREY, { depth: 3.4, back: rgb('4a3a2e'), backSlot: 'plain', far: rgb('6a5442'), reveal: SHADE })]));
    run(out, F, detail, ...span(PX, 11.25), 5.45, WT, m([-1.32, 0, 1.32].map((o) => bay(9.19 + o, 0.51, 5.65, 7.55, 8.15, 0, null, { depth: 1.5, back: rgb('5c4938'), backSlot: 'plain', far: rgb('6a5442'), style: 'round', reveal: SHADE }))));
    if (detail > 0) spandrel(out, F, s * 9.19, 1.9, 8.55, arch(1.9, 1.6, pick(detail, 1, 2, 4, 6)), 10.35, 0.03, DARK, detail);
    run(out, F, detail, ...span(11.25, BX), BASE, 5.45, m([bay(12.36, 0.93, 0.15, 3.3, 4.15, 4.4, TURQ, { depth: 0.8, inside: door })]));
    run(out, F, detail, ...span(11.25, BX), 5.45, 7.95, m([bay(12.7, 0.6, 5.55, 7.75, 7.75, 0, null, { style: 'flat', depth: 1.4, back: rgb('55432f'), backSlot: 'plain', far: rgb('6a5442'), reveal: SHADE })]));
    run(out, F, detail, ...span(11.25, BX), 7.95, WT, m([bay(12.7, 0.64, 8.1, 9.3, 10, 10.35, GREY, { depth: 0.5 })]));
    coping(out, F, detail, ...span(PX, BX), WT);
    // Side of the block.
    const S = side(s * BX, s);
    flat(out, 'brick', S, s > 0 ? 0 : BACK, s > 0 ? -BACK : 0, BASE, WT, 0, BRICK);
    // Piers of the middle part with three blind niches one over the other.
    const tier = (y0, y1, sill, spring, apex, top) =>
      run(out, F, detail, ...span(4.98, PX), y0, y1, detail > 0 ? m([bay(6.05, 0.62, sill, spring, apex, top, top > 6 && top < 12 ? DARK : GREY, { depth: 0.13, back: BRICK, backSlot: 'brick', reveal: BRICK2, revealSlot: 'brick', far: BRICK2 })]) : [], { d: P });
    if (detail > 0) {
      tier(BASE, 5.45, 1.46, 4.72, 5.18, 5.3);
      tier(5.45, 10.55, 5.68, 9.5, 9.95, 10.4);
      tier(10.55, PT, 10.72, 12.2, 12.6, 12.75);
    } else flat(out, 'brick', F, ...span(4.98, PX), BASE, PT, P, BRICK);
    const E = side(s * PX, s);
    flat(out, 'brick', E, s > 0 ? -P : -1.6, s > 0 ? 1.6 : P, BASE, PT, 0, BRICK);
  }
  // The iwan: tiled frame, arch and porch.
  const IW = { hw: 4.62, spring: 7, apex: 12.3, depth: 4.6, floor: 0.15, wall: PLASTER, vault: OCHRE, d: P };
  const pts = iwan(out, F, detail, {
    ...IW,
    lunette: (D) => {
      const n = pick(detail, 1, 2, 5, 7),
        e = D + 0.5,
        big = arch(2.45, 2.3, n),
        upper = { u: 0, hw: 1.05, sill: 5.65, spring: 7.2, pts: arch(1.05, 1.35, n), depth: 0.4, back: rgb('55432f'), backSlot: 'plain', reveal: SHADE },
        lower = { u: 0, hw: 1.45, sill: 0.15, spring: 2.9, pts: arch(1.45, 1.6, n), depth: 0.4, back: rgb('3f3128'), backSlot: 'plain', reveal: SHADE };
      if (detail > 1) {
        archWall(out, 'plaster', F, -2.45, 2.45, 0.15, 4.9, [lower], { color: PLASTER, d: e });
        archWall(out, 'plaster', F, -2.45, 2.45, 4.9, 8.6, [upper], { color: PLASTER, d: e });
        // the arched top of the wall over the window, and its cheeks
        const cut = big.map(([u, h]) => [u, 7 + h]).filter(([, y]) => y > 8.6);
        fan(out, 'plaster', [[-1.9, 8.6], [1.9, 8.6], ...cut.reverse()].map(([u, y]) => F.P(u, y, e)), PLASTER);
        for (const s of [-1, 1]) quad4(out, 'plaster', F.P(s * 2.45, 0.15, e), F.P(s * 2.45, 0.15, D - 0.1), F.P(s * 2.45, 8.6, D - 0.1), F.P(s * 2.45, 8.6, e), SHADE);
      } else {
        panel(out, 'plain', F, 0, 0.15, 2.9, lower.pts, D + 0.04, lower.back);
        panel(out, 'plain', F, 0, 5.65, 7.2, upper.pts, D + 0.04, upper.back);
      }
      // Arches in the slanting walls, the band of script and the tiled foot, all round.
      const hw = IW.hw,
        q = [[-hw, P - IW.depth * 0.42], [-hw * 0.56, D]],
        at = ([u, z]) => { const p = F.P(u, 0, z); return [p[0], p[2]]; };
      for (const s of [-1, 1]) {
        const a = at([s * q[0][0], q[0][1]]),
          b = at([s * q[1][0], q[1][1]]),
          G = s > 0 ? wallFace(a, b) : wallFace(b, a),
          J = side(-s * hw, s),
          j0 = s > 0 ? -P : -(IW.depth * 0.42 - P),
          j1 = s > 0 ? IW.depth * 0.42 - P : P;
        panel(out, 'plain', G, G.length / 2, 0.15, 2.7, arch(0.72, 1, n), 0.03, rgb('4a3a2e'));
        if (detail < 2) continue;
        fbox(out, 'tile', G, 0, G.length, 4.95, 5.6, 0, 0.14, SCRIPT, { bottom: true });
        fbox(out, 'tile', J, j0, j1, 4.95, 5.6, 0, 0.14, SCRIPT, { bottom: true });
        for (const [u0, u1] of [[0, G.length / 2 - 0.75], [G.length / 2 + 0.75, G.length]]) flat(out, 'tile', G, u0, u1, 0.2, 1.2, 0.04, DADO);
        flat(out, 'tile', J, j0, j1, 0.2, 1.2, 0.04, DADO);
        flat(out, 'tile', F, s > 0 ? 1.5 : -2.4, s > 0 ? 2.4 : -1.5, 0.2, 1.2, e + 0.03, DADO);
        panel(out, 'plaster', G, G.length / 2, 5.7, 7.6, arch(0.7, 1.05, n), 0.05, SHADE);
      }
      if (detail > 1) fbox(out, 'tile', F, -2.55, 2.55, 4.95, 5.6, e, e + 0.12, SCRIPT, { bottom: true });
    },
  });
  // The wall over the arch.
  for (const s of [-1, 1]) flat(out, 'brick', F, ...(s > 0 ? [4.62, 4.98] : [-4.98, -4.62]), BASE, IW.spring, P, detail > 1 ? LATTICE : BRICK);
  flat(out, 'brick', F, -4.62, 4.62, BASE, 0.15, P, BRICK);
  const full = [[-4.98, 0], ...pts, [4.98, 0]].map(([u, h]) => [u, IW.spring + h]);
  for (let i = 0; i + 1 < full.length; i++) {
    const [a, b] = [full[i], full[i + 1]];
    if (b[0] - a[0] < 1e-5) continue;
    quad4(out, 'tile', F.P(a[0], a[1], P), F.P(b[0], b[1], P), F.P(b[0], 12.72, P), F.P(a[0], 12.72, P), detail > 1 ? BLUE : mix(BLUE, BRICK, 0.45));
  }
  flat(out, 'brick', F, -4.98, 4.98, 12.72, PT, P, BRICK);
  if (detail > 1) {
    // Lozenges in brick on the blue, and the twisted edge of the arch.
    const a = pick(detail, 0, 0, 0.36, 0.27),
      over = (x) => { const c = Math.abs(x); for (let i = 0; i + 1 < pts.length; i++) if (-c >= pts[i][0] && -c <= pts[i + 1][0]) return IW.spring + pts[i][1] + ((-c - pts[i][0]) / (pts[i + 1][0] - pts[i][0] || 1)) * (pts[i + 1][1] - pts[i][1]); return IW.spring + 1.5; };
    for (let r = 0; r < 24; r++)
      for (let i = -10; i <= 10; i++) {
        const x = (i * 2 + (r % 2)) * a,
          y = 12.62 - a * 0.82 - r * a;
        if (Math.abs(x) + a * 0.82 > 4.9 || y - a * 0.82 < 7.2 || Math.max(over(x - a * 0.7), over(x), over(x + a * 0.7)) + 0.06 > y - a * 0.82) continue;
        diamond(out, 'brick', F, x, y, a * 0.82, a * 0.82, P + 0.02, SAND);
        diamond(out, 'tile', F, x, y, a * 0.5, a * 0.5, P + 0.035, BLUE);
      }
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-4) continue;
      const o = [-((q[1] - p[1]) / l) * 0.3, ((q[0] - p[0]) / l) * 0.3];
      quad4(out, 'tile', F.P(p[0], 7 + p[1], P + 0.05), F.P(q[0], 7 + q[1], P + 0.05), F.P(q[0] + o[0], 7 + q[1] + o[1], P + 0.05), F.P(p[0] + o[0], 7 + p[1] + o[1], P + 0.05), LATTICE);
    }
  }
  coping(out, F, detail, -PX, PX, PT, P);
  // Roofs, the back of the middle part and the vault's hump behind it.
  const roof = (x0, x1, z0, z1, y) => quad4(out, 'roof', [x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], ROOF);
  roof(-BX, BX, BACK, -4.4, WT - 0.3); // left open over the porch
  for (const s of [-1, 1]) roof(s > 0 ? 4.4 : -BX, s > 0 ? BX : -4.4, -4.4, 0, WT - 0.3);
  roof(-PX, PX, -1.6, P, PT);
  flat(out, 'brick', faceZ(-1.6, -1), -PX, PX, PT - 0.7, PT, 0, BRICK);
  for (const s of [-1, 1]) flat(out, 'brick', faceZ(-1.6, -1), s > 0 ? 4.4 : -PX, s > 0 ? PX : -4.4, WT - 0.4, PT - 0.7, 0, BRICK);
  // The vault's hump; its front stays open, for it would hang in the porch.
  roof(-4.4, 4.4, -4.4, -1.6, PT - 0.7);
  flat(out, 'roof', faceZ(-4.4, -1), -4.4, 4.4, WT - 0.4, PT - 0.7, 0, ROOF);
  for (const s of [-1, 1]) flat(out, 'roof', side(s * 4.4, s), s > 0 ? 1.6 : -4.4, s > 0 ? 4.4 : -1.6, WT - 0.4, PT - 0.7, 0, ROOF);
  if (detail > 0) {
    // Inner sides of the parapet.
    const t = 0.35,
      lid = (x0, x1, z0, z1) => quad4(out, 'brick', [x0, WT, z0], [x0, WT, z1], [x1, WT, z1], [x1, WT, z0], BRICK2);
    for (const s of [-1, 1]) {
      lid(Math.min(s * BX, s * (BX - t)), Math.max(s * BX, s * (BX - t)), BACK, 0);
      flat(out, 'brick', side(s * (BX - t), -s), s > 0 ? BACK : 0, s > 0 ? 0 : -BACK, WT - 0.35, WT, 0, BRICK);
      lid(s > 0 ? PX : t - BX, s > 0 ? BX - t : -PX, -t, 0);
      flat(out, 'brick', faceZ(-t, -1), s > 0 ? -BX : PX, s > 0 ? -PX : BX, WT - 0.35, WT, 0, BRICK);
    }
    lid(t - BX, BX - t, BACK, BACK + t);
    flat(out, 'brick', faceZ(BACK + t, 1), -BX, BX, WT - 0.35, WT, 0, BRICK);
  }
  // Back: opens onto a third court.
  run(out, faceZ(BACK, -1), detail, -BX, BX, BASE, WT, [bay(0, 2.4, 0.15, 5, 7.4, 7.7, GREY, { depth: 1.6, back: rgb('4a3a2e'), backSlot: 'plain', far: rgb('6a5442') }), ...[-1, 1].map((s) => bay(s * 8.5, 1.9, 0.15, 3.5, 5.05, 5.25, GREY, { depth: 1.6, back: rgb('4a3a2e'), backSlot: 'plain', far: rgb('6a5442') }))]);
  // Step along the front.
  abox(out, 'paving', [-BX + 0.7, -0.6, -0.02], [BX - 0.7, 0.15, 0.9], PAVE2, { bottom: false });

  // Dome on its drum.
  const C = [0, -11.5],
    seg = pick(detail, 14, 24, 32, 48),
    all = [[WT - 0.5, 5.85], [15.2, 6], [16.5, 5.96], [17.7, 5.69], [18.5, 5.4], [19.6, 4.7], [20.6, 3.9], [21.55, 2.88], [22.3, 1.82], [22.8, 0.86], [23.05, 0]],
    use = pick(detail, [0, 2, 5, 7, 10], [0, 1, 3, 5, 6, 7, 8, 10], all.map((_, i) => i), all.map((_, i) => i));
  lathe(out, 'brick', C, use.map((i) => [all[i][0], all[i][1], all[i][1]]), seg, DOME);
  if (detail > 2)
    for (const [y, r, k] of [[16.6, 5.95, 16], [18.5, 5.4, 14], [20.5, 4, 12]])
      for (let i = 0; i < k; i++) {
        const t = (i / k) * TAU,
          G = facade([C[0] + Math.sin(t) * r, C[1] + Math.cos(t) * r], [Math.cos(t), -Math.sin(t)]);
        fbox(out, 'plain', G, -0.07, 0.07, y - 0.07, y + 0.07, -0.2, 0.05, GLOOM);
      }
  for (const s of [-1, 1]) minaret(out, detail, [s * 6.03, -0.62]);
}

function minaret(out, detail, c) {
  const n = pick(detail, 6, 8, 12, 16),
    r = 0.8,
    y0 = 13.3,
    ring = (slot, a, b, ra, rb, color) => lathe(out, slot, c, [[a, ra, ra], [b, rb, rb]], n, color);
  if (detail < 1) {
    lathe(out, 'tile', c, [[y0, r, r], [18.35, r, r], [20.1, 0.75, 0.75], [20.9, 0.2, 0.2], [22.1, 0, 0]], n, GREY, { capBottom: false });
    return;
  }
  ring('brick', y0, 15.95, r, r, mix(BRICK, GREY, 0.35));
  ring('tile', 15.95, 16.45, r, r, DARK);
  ring('tile', 16.45, 17.1, r, r, rgb('b39f78'));
  ring('tile', 17.1, 17.3, r, r + 0.03, DARK);
  ring('tile', 17.3, 17.65, r - 0.02, r + 0.04, rgb('cdbf94'));
  ring('tile', 17.65, 18.4, r, r, GREY);
  if (detail > 1) {
    // Lozenges of the shaft, laid round it.
    const k = detail > 2 ? 8 : 6;
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < k; i++) {
        const t = ((i + (row % 2) / 2) / k) * TAU,
          G = facade([c[0] + Math.sin(t) * r, c[1] + Math.cos(t) * r], [Math.cos(t), -Math.sin(t)]),
          y = 13.75 + row * 0.44;
        diamond(out, 'plain', G, 0, y, 0.24, 0.36, 0.035, row % 2 ? WHITE : rgb('46636f'));
        diamond(out, 'plain', G, 0, y, 0.13, 0.2, 0.045, row % 2 ? DARK : BLUE);
      }
  }
  // Lantern: posts under a round eave, open between them.
  const posts = pick(detail, 0, 6, 8, 8);
  lathe(out, 'plaster', c, [[18.4, 0.8, 0.8], [18.42, 0, 0]], n, SHADE);
  for (let i = 0; i < posts; i++) {
    const t = ((i + 0.5) / posts) * TAU,
      G = facade([c[0] + Math.sin(t) * 0.76, c[1] + Math.cos(t) * 0.76], [Math.cos(t), -Math.sin(t)]);
    fbox(out, 'brick', G, -0.1, 0.1, 18.38, 19.75, -0.16, 0, mix(BRICK, DARK, 0.3));
  }
  lathe(out, 'tile', c, [[19.7, 0.62, 0.62], [19.7, 0.82, 0.82], [19.95, 0.82, 0.82], [20.0, 0.98, 0.98], [20.08, 0.98, 0.98], [20.35, 0.72, 0.72], [20.6, 0.3, 0.3]], n, GREY);
  lathe(out, 'plain', c, [[20.55, 0.22, 0.22], [21, 0.18, 0.18], [21.25, 0.33, 0.33], [21.5, 0.33, 0.33], [21.8, 0.16, 0.16], [22.05, 0.02, 0.02]], pick(detail, 5, 6, 8, 10), FINIAL);
  if (detail > 1) for (const a of [[1, 0], [0, 1]]) fbox(out, 'plain', facade(c, a), -0.2, 0.2, 22.12, 22.15, -0.015, 0.015, IRON);
  if (detail > 1) fbox(out, 'plain', facade(c, [1, 0]), -0.02, 0.02, 22, 22.35, -0.02, 0.02, IRON);
}

// ---------------------------------------------------------------- the court
/** Middles along the upper walls, from the mosque: three wide bays, narrow, the tiled one, narrow, three wide bays. */
const UPPER = [2.45, 6.7, 10.95, 14.1, 17.35, 20.6, 23.75, 28, 32.25];

function court(out, detail) {
  const recess = (F, u, d, w) => {
    if (detail < 3) return;
    for (const o of [-1, 0, 1]) {
      fbox(out, 'plaster', F, u + o * w - w * 0.38, u + o * w + w * 0.38, 0.75, 1.95, d, d + 0.05, SHADE);
      panel(out, 'plaster', F, u + o * w, 2.3, 3.1, arch(w * 0.38, 0.55, 3), d + 0.05, SHADE);
    }
  };
  const dark = (F, u, d) => fbox(out, 'plain', F, u - 0.4, u + 0.4, 0.3, 2.2, d, d + 0.05, WOOD);
  for (const s of [-1, 1]) {
    const F = side(s * W, -s),
      at = (z) => s * z,
      bays = UPPER.map((z, i) => {
        if (i === 4) return bay(at(z), 1.62, 0.3, 3.1, 4.4, 5.12, NAVY, { inside: (G, u, d) => detail > 2 && [[-1, 0.33], [0, 0.42], [1, 0.33]].forEach(([o, h]) => fbox(out, 'plain', G, u + o - h, u + o + h, o ? 1.2 : 0.35, 2.15, d, d + 0.05, WOOD)) });
        if (i === 3 || i === 5) return bay(at(z), 0.58, 0.3, 3.55, 4.55, 5.1, TURQ, { inside: dark });
        return bay(at(z), 1.72, 0.3, 3.25, 4.75, 5.12, [TURQ, DARK, GREY][i % 3], { inside: (G, u, d) => recess(G, u, d, 1.05) });
      });
    run(out, F, detail, ...(s > 0 ? [0, COURT] : [-COURT, 0]), -0.4, TOP, bays);
    coping(out, F, detail, ...(s > 0 ? [0, COURT] : [-COURT, 0]), TOP);
    if (detail > 1) {
      // Tiles down both sides of the middle bay, and the bench at the foot.
      for (const o of [-1.75, 1.75]) flat(out, 'tile', F, at(17.35) + o - 0.12, at(17.35) + o + 0.12, 0.3, 5.12, 0.03, NAVY);
      fbox(out, 'paving', F, ...(s > 0 ? [0, COURT] : [-COURT, 0]), -0.3, 0.28, 0, 0.28, PAVE2);
    }
    // Top, outside and the end towards the mosque.
    quad4(out, 'roof', [s * W, TOP, 0], [s * OUT, TOP, 0], [s * OUT, TOP, COURT], [s * W, TOP, COURT], ROOF);
    flat(out, 'brick', side(s * OUT, s), s > 0 ? -COURT : 0, s > 0 ? 0 : COURT, BASE, TOP, 0, BRICK);
    flat(out, 'brick', faceZ(0, -1), s > 0 ? -OUT : W, s > 0 ? -W : OUT, BASE, TOP, 0, BRICK);
  }
  // Floors: terrace round the opening, the step before the entrance terrace.
  const floor = (slot, x0, x1, z0, z1, y, c) => quad4(out, slot, [x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c);
  floor('paving', -W, W, 0, LZ0 - 0.3, 0, PAVE);
  floor('paving', LX + 0.3, W, LZ0 - 0.3, LZ1 + 0.7, 0, PAVE);
  floor('paving', -W, -LX - 0.3, LZ0 - 0.3, LZ1 + 0.7, 0, PAVE);
  floor('paving', -W, W, LZ1 + 0.7, COURT, 0.45, PAVE);
  for (const s of [-1, 1]) flat(out, 'paving', faceZ(LZ1 + 0.7, -1), s > 0 ? -W : LX + 0.3, s > 0 ? -LX - 0.3 : W, -0.5, 0.45, 0, PAVE2);
  // The kerb round the opening.
  for (const s of [-1, 1]) abox(out, 'brick', [Math.min(s * LX, s * (LX + 0.3)), -0.5, LZ0 - 0.3], [Math.max(s * LX, s * (LX + 0.3)), 0.16, LZ1 + 0.7], BRICK, { bottom: false });
  abox(out, 'brick', [-LX, -0.5, LZ0 - 0.3], [LX, 0.16, LZ0], BRICK, { bottom: false });
  for (const s of [-1, 1]) abox(out, 'brick', [s > 0 ? 5.4 : -LX, -0.5, LZ1], [s > 0 ? LX : -5.4, 0.16, LZ1 + 0.7], BRICK, { bottom: false });
  abox(out, 'brick', [-5.4, -0.5, LZ1 + 0.7], [5.4, 0.75, LZ1 + 1], BRICK, { bottom: false });
}

function sunken(out, detail) {
  const cell = (F, u, d) => {
    if (detail < 2) return;
    for (const [o, w] of [[-0.88, 0.36], [0, 0.34], [0.88, 0.36]]) fbox(out, 'plain', F, u + o - w, u + o + w, o ? LOW + 0.55 : LOW + 0.4, LOW + 1.85, d, d + 0.03, o ? GRILLE : WOOD);
    lathe3(out, F, u, -0.95, 0.24, d + 0.03);
  };
  const door = (F, u, d) => detail > 1 && fbox(out, 'plain', F, u - 0.5, u + 0.5, LOW + 0.3, LOW + 2.1, d, d + 0.05, GLOOM);
  const C = (u, hw, tile) => bay(u, hw, LOW + 0.35, -1.45, -0.32, -0.28, tile, { depth: 0.25, inside: cell }),
    D = (u, tile) => bay(u, 0.62, LOW + 0.3, -1.1, -0.42, -0.3, tile, { depth: 0.9, inside: door }),
    Y0 = LOW - 0.4,
    Y1 = -0.1;
  const mid = (LZ0 + LZ1) / 2;
  for (const s of [-1, 1]) {
    const F = side(s * LX, -s),
      seq = [[-9, 0], [-5.4, 0], [-2.7, 1], [0, 0], [2.7, 1], [5.4, 0], [9, 0]];
    run(out, F, detail, ...(s > 0 ? [LZ0, LZ1] : [-LZ1, -LZ0]), Y0, Y1, seq.map(([z, k], i) => (k ? D(s * (mid + z), DARK) : C(s * (mid + z), 1.5, i % 3 ? TURQ : GREY))));
  }
  // The side under the mosque.
  const stair = (u) => bay(u, 0.95, LOW + 0.1, -1.3, -0.45, -0.3, GREY, { depth: 2.2, back: GLOOM, backSlot: 'plain', far: rgb('6a5442') });
  run(out, faceZ(LZ0, 1), detail, -LX, LX, Y0, Y1, [stair(-6.7), C(-4.3, 1.3, TURQ), D(-2.15, DARK), C(0, 1.32, NAVY), D(2.15, DARK), C(4.3, 1.3, TURQ), stair(6.7)]);
  // The side of the basement hall: corner arches stand forward, three wide arches with lattices between them.
  const N = faceZ(LZ1, -1);
  for (const s of [-1, 1]) {
    run(out, N, detail, s > 0 ? 5.4 : -LX, s > 0 ? LX : -5.4, Y0, Y1, [stair(s * 6.7)]);
    flat(out, 'brick', side(s * 5.4, -s), s > 0 ? LZ1 : -LZ1 - 0.7, s > 0 ? LZ1 + 0.7 : -LZ1, Y0, Y1, 0, BRICK);
  }
  const lattice = (F, u, d) => {
    if (detail < 2) return;
    for (const o of [-0.88, 0, 0.88]) panel(out, 'plain', F, u + o, -1.85, -0.95, arch(0.36, 0.4, 3, 'round'), d + 0.03, o ? GRILLE : WOOD);
    if (u === 0) panel(out, 'plain', F, 0, LOW + 0.1, LOW + 1, arch(0.9, 0.5, 4), d + 0.03, GLOOM);
  };
  run(out, faceZ(LZ1 + 0.7, -1), detail, -5.4, 5.4, Y0, 0.5, [-3.74, 0, 3.74].map((u) => bay(u, 1.35, LOW + 0.1, -0.9, 0.05, 0.2, u ? DARK : NAVY, { depth: 0.6, inside: lattice })));
  // Floor, pool and four beds.
  const y = LOW;
  quad4(out, 'paving', [-LX, y, LZ0], [-LX, y, LZ1 + 0.7], [LX, y, LZ1 + 0.7], [LX, y, LZ0], PAVE);
  const pool = [[2.3, 2.9], [3.3, 2.1], [4.4, 2.1], [5.3, 1.1]],
    half = [...pool.map(([x, z]) => [x, mid + z]), ...pool.slice().reverse().map(([x, z]) => [x, mid - z])],
    ring = [...half, ...half.slice().reverse().map(([x, z]) => [-x, z])],
    inner = ring.map(([x, z]) => [x * 0.94, mid + (z - mid) * 0.9]);
  if (detail > 1) extrude(out, 'paving', ring, y - 0.1, y + 0.2, PAVE2, { holes: [inner] });
  extrude(out, 'plain', detail > 1 ? inner : ring, y - 0.1, y + 0.08, WATER);
  if (detail > 0) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 3.9, z = mid + sz * 6.6;
    abox(out, 'paving', [x - 1.9, y - 0.1, z - 2.1], [x + 1.9, y + 0.14, z + 2.1], SOIL, { bottom: false });
  }
}
/** A round lattice on a wall. */
function lathe3(out, F, u, y, r, d) {
  const n = 10;
  fan(out, 'plain', Array.from({ length: n }, (_, i) => F.P(u + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r, d)), GRILLE);
}

// ---------------------------------------------------------------- the entrance end
/** Street end of the mapped outline, from the west side round to the east. */
const STREET = [[OUT, 73.6], [10.42, 73.85], [4.17, 71.42], [3.63, 65.55], [-1.25, 64.58], [-6.38, 62.74], [-OUT, 58.1]];

function entrance(out, detail) {
  // Rooms on both sides of the terrace and behind the pavilion: one storey as high as the court's walls.
  extrude(out, 'brick', [[OUT, 57.9], ...STREET, [-OUT, 57.9]], BASE, TOP, BRICK, { topSlot: 'roof', topColor: ROOF });
  for (const s of [-1, 1]) {
    quad4(out, 'roof', [s * NX, TOP, COURT], [s * OUT, TOP, COURT], [s * OUT, TOP, 57.9], [s * NX, TOP, 57.9], ROOF);
    flat(out, 'brick', side(s * OUT, s), s > 0 ? -57.9 : COURT, s > 0 ? -COURT : 57.9, BASE, TOP, 0, BRICK);
  }
  const S = faceZ(COURT, -1);
  for (const s of [-1, 1]) {
    // The open passages beside the terrace.
    run(out, S, detail, s > 0 ? NX - 0.05 : -W, s > 0 ? W : 0.05 - NX, -0.4, TOP, [bay(s * 11.98, 1.5, 0.45, 2.95, 4.65, 5.1, TURQ, { depth: 1.6, inside: (F, u, d) => panel(out, 'plain', F, u - s * 0.3, 0.45, 2.6, arch(0.85, 1.1, 4), d + 0.04, GLOOM) })], { d: 0.05 });
    coping(out, S, detail, s > 0 ? NX - 0.05 : -W, s > 0 ? W : 0.05 - NX, TOP, 0.05);
    // Blind bays along the terrace.
    const F = side(s * NX, -s),
      z = (v) => s * v;
    run(out, F, detail, ...(s > 0 ? [COURT - 0.05, PAV] : [-PAV, 0.05 - COURT]), TERRACE - 0.2, TOP, [bay(z(COURT + 5.9), 1.4, TERRACE + 0.05, 3.7, 4.75, 5.12, TURQ, { depth: 0.6 }), bay(z(COURT + 10.4), 1.5, TERRACE + 0.05, 3.7, 4.75, 5.12, GREY, { depth: 0.6 }), bay(z(COURT + 14.7), 1.3, TERRACE + 0.05, 3.7, 4.75, 5.12, TURQ, { depth: 0.6 })], { d: 0.05 });
    if (detail > 1) {
      panel(out, 'plaster', F, z(COURT + 1.6), TERRACE + 0.3, 4.1, arch(0.6, 0.65, 4), 0.08, SHADE);
      for (let i = 0; i < 4; i++) diamond(out, 'tile', F, z(COURT + 1.6), 2.75 + i * 0.5, 0.26, 0.27, 0.1, i % 2 ? OCHRE : BLUE);
    }
    windTower(out, detail, [s * 11.8, 40]);
  }
  // Wall of the terrace over the basement: five low arches filled with lattice.
  run(out, S, detail, -NX, NX, -0.4, TERRACE + 0.3, [-7.9, -4.07, 0, 4.07, 7.9].map((u) => bay(u, Math.abs(u) > 5 ? 1.3 : 1.58, 0.5, 0.65, 1.62, 1.78, u % 7.9 ? TURQ : NAVY, { depth: 0.12, back: GRILLE, backSlot: 'plain', reveal: BRICK2, revealSlot: 'brick' })));
  coping(out, S, detail, -NX, NX, TERRACE + 0.3);
  quad4(out, 'brick', [-NX, TERRACE + 0.3, COURT], [-NX, TERRACE + 0.3, COURT + 0.4], [NX, TERRACE + 0.3, COURT + 0.4], [NX, TERRACE + 0.3, COURT], BRICK);
  flat(out, 'brick', faceZ(COURT + 0.4, 1), -NX, NX, TERRACE - 0.1, TERRACE + 0.3, 0, BRICK);
  quad4(out, 'paving', [-NX, TERRACE, COURT], [-NX, TERRACE, PAV + 1], [NX, TERRACE, PAV + 1], [NX, TERRACE, COURT], PAVE);

  // The pavilion: two storeys of arcades and an iwan in the middle.
  const F = faceZ(PAV, -1),
    PT = 10.4,
    HX = 11.55,
    HM = 3.35,
    MT = 11.45,
    BACK = 58,
    T = TERRACE;
  const three = (u) => (G, c, d) => {
    if (detail < 2) return;
    for (const o of [-0.95, 0, 0.95]) panel(out, 'plain', G, c + o, 5.9, 7.7, arch(0.4, 0.4, 3, 'round'), d + 0.02, rgb('6d5a48'));
    if (detail > 2) for (const o of [-0.475, 0.475]) fbox(out, 'plaster', G, c + o - 0.06, c + o + 0.06, 5.86, 7.9, d, d + 0.12, WHITE);
  };
  for (const s of [-1, 1]) {
    const cs = [s * 4.82, s * 8.63],
      span = s > 0 ? [HM, HX] : [-HX, -HM];
    run(out, F, detail, ...span, T - 0.2, 5.6, cs.map((u, i) => bay(u, 1.5, T + 0.3, 4.05, 5.05, 5.38, i ? DARK : TURQ, { depth: 0.9 })));
    run(out, F, detail, ...span, 5.6, PT, cs.map((u, i) => bay(u, 1.5, 5.86, 8.3, 9.45, 9.75, i ? GREY : TURQ, { depth: 0.45, inside: three(u) })));
    coping(out, F, detail, ...span, PT);
  }
  const mid = { hw: 2.3, spring: 7.4, apex: 10.15, depth: 3, floor: T + 0.3, wall: PLASTER, vault: OCHRE, d: 0.2 };
  const pts = iwan(out, F, detail, { ...mid, lunette: (D) => { panel(out, 'plain', F, 0, T + 0.3, 4.8, arch(1.05, 0, 1, 'flat'), D + 0.04, rgb('9db4bd')); if (detail > 1) for (const s of [-1, 1]) flat(out, 'plain', F, s > 0 ? 1.05 : -1.2, s > 0 ? 1.2 : -1.05, T + 0.3, 4.95, D + 0.06, GLOOM); } });
  const full = [[-2.7, 0], ...pts, [2.7, 0]].map(([u, h]) => [u, mid.spring + h]);
  for (const s of [-1, 1]) {
    flat(out, 'brick', F, ...(s > 0 ? [2.3, 2.7] : [-2.7, -2.3]), T - 0.2, mid.spring, 0.2, GREY);
    flat(out, 'brick', F, ...(s > 0 ? [2.7, HM] : [-HM, -2.7]), T - 0.2, MT, 0.2, BRICK);
    flat(out, 'brick', side(s * HM, s), ...(s > 0 ? [-PAV - 2, -PAV + 0.2] : [PAV - 0.2, PAV + 2]), T - 0.2, MT, 0, BRICK);
  }
  for (let i = 0; i + 1 < full.length; i++) {
    const [a, b] = [full[i], full[i + 1]];
    if (b[0] - a[0] > 1e-5) quad4(out, 'tile', F.P(a[0], a[1], 0.2), F.P(b[0], b[1], 0.2), F.P(b[0], 10.85, 0.2), F.P(a[0], 10.85, 0.2), rgb('8f8b7c'));
  }
  if (detail > 2) spandrel(out, F, 0, 2.3, mid.spring, pts, 10.8, 0.215, rgb('8f8b7c'), 3, NAVY, 0.22);
  flat(out, 'brick', F, -2.7, 2.7, 10.85, MT, 0.2, BRICK);
  flat(out, 'brick', F, -2.3, 2.3, T - 0.2, T + 0.3, 0.2, BRICK);
  coping(out, F, detail, -HM, HM, MT, 0.2);
  abox(out, 'paving', [-NX, T - 0.1, PAV - 0.75], [NX, T + 0.18, PAV - 0.1], PAVE2, { bottom: false });
  // Its sides, back and roofs.
  for (const s of [-1, 1]) flat(out, 'brick', side(s * HX, s), ...(s > 0 ? [-BACK, -PAV] : [PAV, BACK]), TOP - 0.2, PT, 0, BRICK);
  flat(out, 'brick', faceZ(BACK, 1), -HX, HX, TOP - 0.2, PT, 0, BRICK);
  quad4(out, 'roof', [-HX, PT, PAV], [-HX, PT, BACK], [HX, PT, BACK], [HX, PT, PAV], ROOF);
  quad4(out, 'roof', [-HM, MT, PAV - 0.2], [-HM, MT, PAV + 2], [HM, MT, PAV + 2], [HM, MT, PAV - 0.2], ROOF);
  flat(out, 'brick', faceZ(PAV + 2, 1), -HM, HM, PT - 0.1, MT, 0, BRICK);
  // The gate to the street.
  const G = faceZ(65.5, 1);
  run(out, G, detail, -2.4, 2.6, BASE, 8.2, [bay(0.1, 1.9, 1.9, 5, 6.9, 7.5, TURQ, { depth: 1.2, inside: (H, u, d) => fbox(out, 'plain', H, u - 0.95, u + 0.95, 1.9, 4.6, d, d + 0.06, WOOD) })]);
  flat(out, 'brick', side(2.6, 1), -65.5, -62, BASE, 8.2, 0, BRICK);
  flat(out, 'brick', side(-2.4, -1), 62, 65.5, BASE, 8.2, 0, BRICK);
  flat(out, 'brick', faceZ(62, -1), -2.6, 2.4, TOP - 0.2, 8.2, 0, BRICK);
  quad4(out, 'roof', [-2.4, 8.2, 62], [-2.4, 8.2, 65.5], [2.6, 8.2, 65.5], [2.6, 8.2, 62], ROOF);
}

function windTower(out, detail, c) {
  const h = 1.02,
    k = 0.4,
    ring = (e) => { const a = h + e, b = h - k + e * 0.42; return [[a, b], [b, a], [-b, a], [-a, b], [-a, -b], [-b, -a], [b, -a], [a, -b]].map(([x, z]) => [c[0] + x, c[1] + z]); };
  if (detail < 1) return abox(out, 'brick', [c[0] - h, TOP - 0.2, c[1] - h], [c[0] + h, 11.2, c[1] + h], BRICK, { bottom: false });
  extrude(out, 'brick', ring(0), TOP - 0.2, 8.6, BRICK);
  if (detail < 2) {
    extrude(out, 'brick', ring(-0.1), 8.6, 10.7, BRICK2);
    extrude(out, 'brick', ring(0.12), 10.7, 11.2, BRICK, { topSlot: 'roof', topColor: ROOF, bottom: true });
    if (detail) for (const F of [facade([c[0], c[1] + h - 0.1], [1, 0]), facade([c[0], c[1] - h + 0.1], [-1, 0]), facade([c[0] + h - 0.1, c[1]], [0, -1]), facade([c[0] - h + 0.1, c[1]], [0, 1])]) flat(out, 'plain', F, -0.42, 0.42, 8.8, 10.5, 0.02, GLOOM);
    return;
  }
  extrude(out, 'brick', ring(0.1), 8.6, 8.78, BRICK2, { bottom: true });
  extrude(out, 'plain', ring(-0.42), 8.7, 10.7, GLOOM, { top: false });
  extrude(out, 'brick', ring(0), 10.55, 10.8, BRICK, { bottom: true });
  extrude(out, 'brick', ring(0.13), 10.8, 11.05, BRICK2, { bottom: true });
  extrude(out, 'brick', ring(0.06), 11.05, 11.2, BRICK, { topSlot: 'roof', topColor: ROOF });
  // Posts between the vents: at the corners and two on each broad side.
  const r = ring(0);
  for (let i = 0; i < 8; i++) {
    const F = wallFace(r[(i + 1) % 8], r[i]),
      G = F.normal[0] * (r[i][0] - c[0]) + F.normal[1] * (r[i][1] - c[1]) > 0 ? F : wallFace(r[i], r[(i + 1) % 8]),
      L = G.length,
      p = L > 0.9 ? [0.08, L * 0.32, L * 0.68, L - 0.08] : [0.07, L - 0.07];
    for (const u of p) fbox(out, 'brick', G, u - 0.07, u + 0.07, 8.76, 10.6, -0.3, 0, BRICK);
  }
}

// ---------------------------------------------------------------- hall and courts beside and behind the mosque
function annexes(out, detail) {
  // The pillared prayer hall beside the mosque.
  extrude(out, 'brick', [[14.4, 0], [15.66, 0], [15.66, -0.8], [34.5, -0.8], [34.4, -29.62], [14.4, -29.62]], BASE, 7.8, BRICK, { topSlot: 'roof', topColor: ROOF });
  if (detail > 1) {
    const F = faceZ(-0.8, 1);
    coping(out, F, detail, 15.66, 34.5, 7.8);
    flat(out, 'plain', F, 16.2, 16.9, 5.75, 7, 0.02, GLOOM);
  }
  // Walls round the small side court and the court behind, 1.1 m thick, blind bays towards the courts.
  const t = 1.1,
    H = 5.3,
    outer = [[-14.4, 0.8], [-24.2, 0.8], [-24.8, -43.7], [-22.2, -46.4], [16.85, -46.1], [16.75, -29.62], [15.65, -29.62], [15.7, -45], [-21.7, -45.3], [-23.7, -43.2], [-23.1, -0.3], [-14.4, -0.3]];
  extrude(out, 'brick', outer, BASE, H, BRICK, { topSlot: 'roof', topColor: ROOF });
  fan(out, 'paving', [[-23.1, -0.3], [-23.7, -43.2], [-21.7, -45.3], [15.7, -45], [15.65, -23], [-14.4, -23]].reverse().map(([x, z]) => [x, 0, z]), PAVE);
  fan(out, 'paving', [[-23.1, -0.3], [-14.4, -23], [-14.4, -0.3]].map(([x, z]) => [x, 0, z]), PAVE);
  flat(out, 'brick', side(15.67, -1), -29.62, -23, -0.4, 7.8, 0, BRICK);
  if (detail > 0) {
    const B = wallFace([-21.7, -45.3], [15.7, -45]);
    for (let i = 0; i < 9; i++) {
      const u = 2.4 + i * 4.08,
        pts = arch(1.5, 1.3, pick(detail, 1, 2, 4, 5));
      panel(out, 'plaster', B, u, 0.3, 3.1, pts, 0.03, SHADE);
      spandrel(out, B, u, 1.5, 3.1, pts, 4.75, 0.03, TURQ, Math.min(detail, 2));
    }
  }
}

function build(out, detail) {
  mosque(out, detail);
  court(out, detail);
  sunken(out, detail);
  entrance(out, detail);
  annexes(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'roof', 'brick', 'plaster', 'tile', 'plain'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
