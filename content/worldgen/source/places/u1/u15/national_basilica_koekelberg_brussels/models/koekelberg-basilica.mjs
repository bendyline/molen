/**
 * Koekelberg Basilica in metres. The ground plan is the mapped outline in site-outline.mjs.
 * Heights and widths above it were measured by resection from three open aerial photographs by
 * Giles Laurent (see reference-rights/open-review.md); the three agree to within about a metre.
 */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { base, center as C, entranceY, lower } from './site-outline.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.9 },
  limestone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.86 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.82 },
  bronze: { slot: 'door', localRef: 'palette:#3f4a48', roughness: 0.66 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.43 },
};
const buff = rgb('b98d70');
const drumBrick = rgb('94664f');
const pale = rgb('d3c8b0');
const shade = rgb('b3a78f');
const plinth = rgb('9c948a');
const step = rgb('8f8b87');
const patina = rgb('83c9ad');
const patinaDeep = rgb('6db498');
const lead = rgb('3c4544');
const pane = rgb('3b4548');
const doorBlue = rgb('6f9fb0');

/** The dome's axis; every `u` below is a distance from the centre line x = C. */
const Z = -7.4;
const FOOT = 2.4;
const TAU = Math.PI * 2;

const span = (a, b) => [Math.min(a, b), Math.max(a, b)];
/** A box given in distances from the centre line, on side `s`. */
function block(out, slot, s, [u0, u1], [y0, y1], [z0, z1], tint) {
  const [x0, x1] = span(C + s * u0, C + s * u1);
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], tint, { bottom: false });
}
function cap(out, slot, ring, y, tint, down = false) {
  const t = earcut(ring.flat());
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = t.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]);
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    if (up === down) tri(out, slot, a, c, b, tint);
    else tri(out, slot, a, b, c, tint);
  }
}
function groundAt([x, z]) {
  let best = base[0];
  let far = Infinity;
  for (const p of base) {
    const d = (p[0] - x) ** 2 + (p[2] - z) ** 2;
    if (d < far) [far, best] = [d, p];
  }
  return best[1];
}
/** The two rings of chapels in few corners, for the far levels. */
const farEnds = [
    [[-37.6, 11.9], [-46.2, 9.5], [-54, 3], [-57.2, -8.2], [-52.8, -20.1], [-43.2, -26.7], [-37.3, -26.9]],
    [[30.9, -26.8], [38.9, -24.6], [47.3, -18.3], [50.6, -8.2], [47.2, 3.5], [38.9, 9.9], [30.7, 11.9]],
  ];
/** Walls along an open run of the mapped outline: granite foot, then brick. */
function run(out, points, top, plain = false) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [b, a] = [points[i], points[i + 1]];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02) continue;
    const [ga, gb] = [groundAt(a), groundAt(b)];
    if (plain) {
      quad4(out, 'brick', [a[0], ga, a[1]], [b[0], gb, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], buff);
      continue;
    }
    quad4(
      out,
      'granite',
      [a[0], ga, a[1]],
      [b[0], gb, b[1]],
      [b[0], FOOT, b[1]],
      [a[0], FOOT, a[1]],
      plinth,
    );
    quad4(
        out,
        'brick',
        [a[0], FOOT, a[1]],
        [b[0], FOOT, b[1]],
        [b[0], top, b[1]],
        [a[0], top, a[1]],
        buff,
      );
  }
}
/** The mapped corners from the one nearest `a` on to the one nearest `b`. */
function stretch(a, b) {
  const near = (p) => {
    const d = lower.points.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]));
    return d.indexOf(Math.min(...d));
  };
  const all = lower.points;
  const points = [];
  for (let i = near(a), end = near(b); ; i = (i + 1) % all.length) {
    points.push(all[i]);
    if (i === end) return points;
  }
}
function loftRing(out, slot, low, high, tint) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    quad4(out, slot, low[i], low[j], high[j], high[i], tint);
  }
}
/** A pyramid cap on a rectangle. */
function pyramid(out, slot, [x0, z0, x1, z1], y, tip, tint, inset = 0) {
  const ring = outwardRing([
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]);
  const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const low = ring.map(([x, z]) => [x, y, z]);
  if (inset) {
    const high = ring.map(([x, z]) => [mx + (x - mx) * inset, tip, mz + (z - mz) * inset]);
    loftRing(out, slot, low, high, tint);
    fan(out, slot, high, tint);
  } else for (const [i, p] of low.entries()) tri(out, slot, p, low[(i + 1) % 4], [mx, tip, mz], tint);
}
/** Windows: a dark pane with stone mullions and, up close, a stone frame. */
function lancets(out, tier, F, u, y, w, h, count = 3, extra = {}) {
  opening(out, F, u, y, w, h, {
    glass: pane,
    frameSlot: 'limestone',
    frame: pale,
    frameWidth: tier >= 2 ? 0.26 : 0,
    frameDepth: 0.2,
    mullions: tier >= 2 ? count - 1 : 0,
    sill: tier >= 2,
    d: 0.06,
    ...extra,
  });
}
/** A radial wall of the ring at `a` round (x, z), out to r. */
const radial = (x, z, r, a) =>
  facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

function chapelsAndChoirFoot(out, tier) {
  // Mapped ring of five round chapels at each end of the transept.
  const ends = [
    [tier < 2 ? farEnds[0] : stretch([-37.6, 10.7], [-37.3, -26]), -1],
    [tier < 2 ? farEnds[1] : stretch([30.9, -25.4], [30.7, 11]), 1],
  ];
  for (const [ring, s] of ends) {
    run(out, ring, 5.0);
    cap(out, 'copper', ring, 5.0, patinaDeep);
    for (const [u, z] of [
      [39.1, -23.3],
      [47.5, -17.3],
      [50.4, -7.5],
      [47.5, 2.5],
      [39.2, 8.2],
    ]) {
      const p = [C + s * u, z];
      const sides = [6, 8, 12, 16][tier];
      if (tier >= 2) {
        lathe(out, 'limestone', p, [[4.3, 3.62, 3.62], [5.15, 3.72, 3.72]], sides, pale, { capTop: false });
        for (let i = 0; tier > 2 && i < 5; i++) {
          const a = (s > 0 ? 0 : Math.PI) + Math.atan2(z - Z, s * 14) * s + (i - 2) * 0.5;
          lancets(out, 1, radial(...p, 3.55, a), 0, 2.7, 1.0, 1.5);
        }
      }
      lathe(out, 'copper', p, [[5.1, 3.85, 3.85], [7.6, 0, 0]], sides, patina);
    }
  }
  // The choir ambulatory, with two domed round chapels.
  const choir = stretch([-22.1, -57.6], [15.8, -57.2]);
  run(out, choir, 17.3);
  cap(out, 'copper', choir, 17.3, patinaDeep);
  for (const s of [-1, 1]) {
    const p = [C + s * 14.6, -62.4];
    lathe(out, 'limestone', p, [[17.3, 4.35, 4.35], [18.6, 4.35, 4.35]], [8, 10, 16, 20][tier], shade);
    dome(out, p, 18.6, 4.25, 4.5, tier);
    for (const [x, z, X, Zz] of [
      [6.4, -75.0, 5.3, -66.4],
      [15.3, -68.6, 10.4, -59.6],
    ])
      wedge(out, [C + s * x, z], [C + s * X, Zz], 0.95, 17.2, 19.4, 20.6, tier);
  }
  if (!tier) return;
  const faces = [
    [2.861, -75.596, -9.117, -75.599],
    [-9.117, -75.599, -18.546, -68.071],
    [12.275, -68.87, 2.861, -75.596],
  ];
  for (const [x0, z0, x1, z1] of faces) {
    const F = wallFace([x0, z0], [x1, z1]);
    lancets(out, tier, F, F.length / 2, 10.1, 5.4, 5.7, 3);
    lancets(out, tier, F, F.length / 2, 6.6, 5.4, 2.4, 4);
    lancets(out, tier, F, F.length / 2, 3.3, 5.4, 2.2, 4);
    if (tier >= 2) fbox(out, 'limestone', F, 0.1, F.length - 0.1, 16.7, 17.45, 0, 0.16, pale);
  }
}
/** A low buttress wall with a sloped stone cap, from its outer end `a` in to `b`. */
function wedge(out, a, b, w, y0, y1, y2, tier) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const p = (t, e, y) => [a[0] + ux * t - uz * e, y, a[1] + uz * t + ux * e];
  const h = w / 2;
  const slot = tier ? 'limestone' : 'brick';
  const tint = tier ? shade : buff;
  for (const [t, e, T, E] of [
    [0, h, 0, -h],
    [0, -h, l, -h],
    [l, h, 0, h],
  ]) {
    const [top, Top] = [t ? y2 : y1, T ? y2 : y1];
    quad4(out, slot, p(t, e, y0), p(T, E, y0), p(T, E, Top), p(t, e, top), tint);
  }
  quad4(out, slot, p(0, h, y1), p(0, -h, y1), p(l, -h, y2), p(l, h, y2), tint);
}
/** A round copper dome of radius r and height h standing on y. */
function dome(out, p, y, r, h, tier, slot = 'copper') {
  const steps = [2, 3, 5, 7][tier];
  const layers = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (Math.PI / 2) * (i / steps);
    const q = i === steps ? 0 : r * Math.cos(a);
    return [y + h * Math.sin(a), q, q];
  });
  lathe(out, slot, p, layers, [6, 10, 16, 20][tier], patina);
}

/** The outer half of a dome that leans on a wall; it faces side `s`. */
function halfDome(out, [x, z], s, y, r, h, tier) {
  const rows = [2, 3, 5, 7][tier];
  const seg = [4, 6, 10, 14][tier];
  const at = (i, k) => {
    const a = -Math.PI / 2 + (Math.PI * i) / seg;
    const b = (Math.PI / 2) * (k / rows);
    const q = r * Math.cos(b);
    return [x + s * q * Math.cos(a), y + h * Math.sin(b), z + s * q * Math.sin(a)];
  };
  for (let i = 0; i < seg; i++)
    for (let k = 0; k < rows; k++) {
      const [a, b, c, d] = [at(i + 1, k), at(i, k), at(i, k + 1), at(i + 1, k + 1)];
      if (k === rows - 1) tri(out, 'copper', a, b, c, patina);
      else quad4(out, 'copper', a, b, c, d, patina);
    }
}

function nave(out, tier) {
  // Aisles between crossing and front towers, on the mapped lines.
  for (const s of [-1, 1]) {
    const x = s < 0 ? -22.38 : 15.52;
    const ends = [
      [x, 53.4],
      [x, 12],
    ];
    if (s > 0) ends.reverse();
    if (tier) run(out, stretch(...ends), 15);
    else run(out, ends, 15, true);
    const u = Math.abs(x - C);
    const top = (z, y0, e) => [
      [C + s * e, y0, z],
      [C + s * 10.7, y0 + 1.6, z],
    ];
    const [a, b] = top(11.6, 15, u);
    const [c, d] = top(53.4, 15, u);
    if (s > 0) quad4(out, 'copper', a, b, d, c, patina);
    else quad4(out, 'copper', b, a, c, d, patina);
    const F = facade([x, 0], [0, -s]);
    const H = facade([C + s * 10.7, 0], [0, -s]);
    for (let i = 0; i < 4; i++) {
      const z = 17.4 + i * 9.15;
      if (tier) {
        lancets(out, tier, F, -s * z, 6.9, 5.2, 6.0, 4);
        lancets(out, tier, F, -s * z, 0.4, 5.2, 4.4, 4);
        lancets(out, tier, H, -s * z, 17.3, 4.4, 5.6, 3, { head: 'round' });
      }
      if (tier >= 2) archBand(out, H, -s * z, 21.2, 3.3, 0.5, 0.45);
      if (i < 3 && tier)
        wedge(out, [x + s * 0.05, z + 4.57], [C + s * 10.6, z + 4.57], 0.9, 14.6, 16.6, 18.6, tier);
    }
  }
  block(out, 'brick', 1, [-10.7, 10.7], [14, 26], [4, 58], buff);
  gableRoof(out, 'copper', [C, 4], [C, 60.6], 21.4, 26, 36, patina, { overhang: 0.3 });
  // Choir: straight part, then half a decagon with a fan roof.
  const end = -55.3;
  block(out, 'brick', 1, [-10.7, 10.7], [14, 26], [end, -19], buff);
  gableRoof(out, 'copper', [C, end], [C, -19], 21.4, 26, 36, patina, { overhang: 0.3 });
  const apse = Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI + (i * Math.PI) / 5;
    const edge = i === 0 || i === 5;
    return [C + 11.25 * Math.cos(a) * (edge ? 0.951 : 1), end + 11.25 * Math.sin(a)];
  });
  for (let i = 0; i < 5; i++) {
    const [b, a] = [apse[i], apse[i + 1]];
    const F = wallFace(a, b);
    if (tier) fbox(out, 'brick', F, 0, F.length, 17, 26, -0.3, 0, buff);
    else quad4(out, 'brick', F.P(0, 17), F.P(F.length, 17), F.P(F.length, 26), F.P(0, 26), buff);
    tri(out, 'copper', F.P(-0.1, 26, 0.3), F.P(F.length + 0.1, 26, 0.3), [C, 36, end], patina);
    if (tier) lancets(out, tier, F, F.length / 2, 18.4, 2.7, 5.4, 3, { head: 'round' });
    if (tier >= 2) fbox(out, 'limestone', F, 0, F.length, 25.2, 26.2, 0, 0.24, pale);
  }
  for (const s of [-1, 1]) {
    block(out, 'brick', s, [10.4, s < 0 ? 18.7 : 19.3], [tier ? FOOT : -0.9, 15], [-57.6, -26.5], buff);
    if (tier) block(out, 'granite', s, [10.4, s < 0 ? 18.68 : 19.28], [s < 0 ? 0 : -0.95, FOOT], [-57.6, -26.5], plinth);
    if (tier) block(out, 'copper', s, [10.4, s < 0 ? 18.5 : 19.1], [15, 15.2], [-57.6, -26.5], patinaDeep);
    if (!tier) continue;
    const F = facade([C + s * (s < 0 ? 18.7 : 19.3), 0], [0, -s]);
    const H = facade([C + s * 10.7, 0], [0, -s]);
    for (const z of [-32, -41, -50]) {
      lancets(out, tier, F, -s * z, 7.2, 5, 6.2, 4);
      lancets(out, tier, H, -s * z, 17.3, 4.4, 5.6, 3, { head: 'round' });
    }
    if (tier >= 2)
      for (const [z0, z1] of [[-55.3, -24], [9, 53.3]])
        fbox(out, 'limestone', H, ...span(-s * z0, -s * z1), 25.1, 26.15, 0, 0.24, pale);
  }
}
/** A round-headed hood standing out of a wall. */
function archBand(out, F, u, spring, r, w, depth, slot = 'limestone', tint = pale, steps = 6) {
  const at = (q, i) => {
    const [du, dy] = roundArch(q, steps)[i];
    return [u + du, spring + dy];
  };
  for (let i = 0; i < steps; i++) {
    const [a, b, c, d] = [at(r, i), at(r, i + 1), at(r + w, i + 1), at(r + w, i)];
    quad4(out, slot, F.P(...a, depth), F.P(...b, depth), F.P(...c, depth), F.P(...d, depth), tint);
    quad4(out, slot, F.P(...d, depth), F.P(...c, depth), F.P(...c), F.P(...d), tint);
    quad4(out, slot, F.P(...b, depth), F.P(...a, depth), F.P(...a), F.P(...b), tint);
  }
}

function transepts(out, tier) {
  for (const s of [-1, 1]) {
    // Low outer blocks, from the mapped plan.
    const [outer, front, rear] = [33.9, 11.5, -26.55];
    const ground = s < 0 ? 0 : -2.95;
    if (tier) block(out, 'granite', s, [18, outer], [ground, FOOT], [rear, front], plinth);
    block(out, 'brick', s, [18, outer], [tier ? FOOT : ground, 16.2], [rear, front], buff);
    if (tier) block(out, 'copper', s, [19.2, outer - 0.5], [16.2, 16.5], [rear + 0.4, front - 0.4], patinaDeep);
    // High arm under its gable.
    const zc = -7.6;
    const half = 8.2;
    block(out, 'brick', s, [10, 32.8], [16, 26], [zc - half, zc + half], buff);
    const ends = [
      [C + s * 10, zc],
      [C + s * 32.6, zc],
    ];
    gableRoof(out, 'copper', ...(s < 0 ? ends.reverse() : ends), 2 * half, 26, 36.1, patina, {
      overhang: 0.3,
    });
    const G = facade([C + s * 33, zc], [0, -s]);
    fbox(out, 'brick', G, -half - 0.4, half + 0.4, 16, 26.2, -0.9, 0, buff);
    gable(out, G, half + 0.4, 26.2, 37.4, 0.9, tier);
    for (const e of tier ? [-1, 1] : []) {
      // Sloped stone pylons at the two corners of the arm.
      const z = zc + e * (half + 1.6);
      const [x0, x1] = span(C + s * 31.3, C + s * 34.1);
      abox(out, 'brick', [x0, 16, z - 1.2], [x1, 18.2, z + 1.2], buff, { bottom: false });
      pyramid(out, 'limestone', [x0, z - 1.2, x1, z + 1.2], 18.2, 25, shade, 0.3);
      const F = facade([C + s * 25, zc + e * half], [e, 0]);
      lancets(out, tier, F, 0, 17.5, 5.2, 5.9, 3, { head: 'round' });
      if (tier >= 2) {
        archBand(out, F, 0, 21, 3.5, 0.5, 0.45);
        fbox(out, 'limestone', F, -8.4, 7.8, 25.2, 26.15, 0, 0.24, pale);
      }
      const L = facade([C + s * 25.6, e < 0 ? rear : front], [e, 0]);
      lancets(out, tier, L, 0, 8.6, 5.4, 5.6, 4);
      lancets(out, tier, L, 0, 5.7, 5.4, 1.7, 4);
      const sill = ground + (e < 0 && s > 0 ? 1.5 : 0.15);
      opening(out, L, 0, sill, 4.4, 4.9 - sill, {
        head: 'round',
        glassSlot: 'bronze',
        glass: e < 0 && s > 0 ? doorBlue : lead,
        frameSlot: 'limestone',
        frame: pale,
        frameWidth: tier >= 2 ? 0.5 : 0,
        frameDepth: 0.34,
        d: 0.07,
        sill: false,
      });
    }
    transeptApse(out, tier, s);
  }
}
/** A gable wall with a stone coping, outside on the normal side of F. */
function gable(out, F, half, y0, y1, depth, tier, slot = 'brick', tint = buff) {
  const at = (d) => [F.P(-half, y0, d), F.P(half, y0, d), F.P(0, y1, d)];
  const [a, b, c] = at(0);
  const [A, B, D] = at(-depth);
  tri(out, slot, a, b, c, tint);
  tri(out, slot, B, A, D, tint);
  const cope = tier ? 0.55 : 0;
  quad4(out, 'limestone', b, B, D, c, shade);
  quad4(out, 'limestone', A, a, c, D, shade);
  if (!cope) return;
  for (const s of [-1, 1]) {
    const [p, q] = [F.P(s * half, y0, 0.16), F.P(0, y1, 0.16)];
    const [P, Q] = [F.P(s * (half - 0.9), y0, 0.16), F.P(0, y1 - 1.25, 0.16)];
    if (s > 0) quad4(out, 'limestone', P, p, q, Q, pale);
    else quad4(out, 'limestone', p, P, Q, q, pale);
    const [i, j] = [F.P(s * (half - 0.9), y0, 0), F.P(0, y1 - 1.25, 0)];
    if (s > 0) quad4(out, 'limestone', i, P, Q, j, shade);
    else quad4(out, 'limestone', P, i, j, Q, shade);
  }
}
function transeptApse(out, tier, s) {
  const [cx, cz] = [C + s * 33.2, -7.5];
  // Half a decagon of ambulatory walls, five bays facing away from the crossing.
  const turn = (a) => (s > 0 ? a : Math.PI - a);
  const corner = (r, i) => {
    const a = turn(-Math.PI / 2 + (i * Math.PI) / 5);
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  };
  for (let i = 0; i < 5; i++) {
    const [p, q] = [corner(13.4, i), corner(13.4, i + 1)];
    const F = s > 0 ? wallFace(q, p) : wallFace(p, q);
    const l = F.length;
    if (tier) fbox(out, 'brick', F, 0, l, 4.6, 16.6, -0.4, 0, buff);
    else quad4(out, 'brick', F.P(0, 4.9), F.P(l, 4.9), F.P(l, 16.6), F.P(0, 16.6), buff);
    const [P, Q] = [corner(10.2, i), corner(10.2, i + 1)];
    const [a, b] = s > 0 ? [q, p] : [p, q];
    const [A, B] = s > 0 ? [Q, P] : [P, Q];
    quad4(
      out,
      'copper',
      [a[0], 16.6, a[1]],
      [b[0], 16.6, b[1]],
      [B[0], 18.4, B[1]],
      [A[0], 18.4, A[1]],
      patina,
    );
    if (tier) lancets(out, tier, F, l / 2, 8.4, 4.2, 6.6, 3);
    if (tier >= 2) fbox(out, 'limestone', F, 0, l, 15.9, 16.7, 0, 0.16, pale);
    // Small brick gables with a dark window ring the foot of the half dome.
    const G = s > 0 ? wallFace(Q, P) : wallFace(P, Q);
    if (tier) {
      const m = G.length / 2;
      fbox(out, 'brick', G, 0.4, G.length - 0.4, 18, 20.8, -1.4, 0.05, buff);
      tri(out, 'brick', G.P(0.4, 20.8, 0.05), G.P(G.length - 0.4, 20.8, 0.05), G.P(m, 23.3, 0.05), buff);
      const back = G.P(m, 23.3, -3);
      tri(out, 'copper', G.P(G.length - 0.2, 20.8, 0.1), G.P(m, 23.4, 0.1), back, patina);
      tri(out, 'copper', G.P(m, 23.4, 0.1), G.P(0.2, 20.8, 0.1), back, patina);
      lancets(out, 1, G, m, 18.9, 2.1, 2.6, 2, { d: 0.12 });
    }
    if (tier && i) wedge(out, corner(14.1, i), corner(9.3, i), 0.9, 15, 17.6, 20, tier);
  }
  if (tier) lathe(out, 'brick', [cx, cz], [[18, 8.7, 8.7], [20.6, 8.7, 8.7]], [8, 12, 20, 24][tier], buff, { capTop: false });
  halfDome(out, [cx - s * 0.3, cz], s, tier ? 20.4 : 18.4, 9.3, tier ? 8.9 : 10.9, tier);
}

function frontTowers(out, tier) {
  for (const s of [-1, 1]) {
    const x = C + s * 14.2;
    const [x0, x1] = s < 0 ? [-23.05, -12.05] : [5.2, 16.05];
    const [z0, z1] = [53.4, 63.85];
    const cx = (x0 + x1) / 2;
    if (tier) abox(out, 'granite', [x0, -5.05, z0], [x1, FOOT, z1], plinth, { bottom: false });
    abox(out, 'brick', [x0, tier ? FOOT : -5.05, z0], [x1, 29.4, z1], buff, { bottom: false });
    const w = 3.9;
    for (const [X, Y] of [
      [x0, z0],
      [x1 - w, z0],
      [x0, z1 - w],
      [x1 - w, z1 - w],
    ])
      if (tier) pyramid(out, 'limestone', [X, Y, X + w, Y + w], 29.4, 33, shade);
    if (!tier) pyramid(out, 'limestone', [x0, z0, x1, z1], 29.4, 33, shade, 0.7);
    const p = [cx, 58.6];
    const oct = { rotation: Math.PI / 8 };
    lathe(out, 'brick', p, [[29, 4.95, 4.95], [38.2, 4.8, 4.8]], 8, drumBrick, { ...oct, capTop: false });
    // A ring of small openings, then the pale stone shaft that steps in twice.
    lathe(
      out,
      'limestone',
      p,
      [
        [38.2, 5.15, 5.15],
        [41.8, 5.05, 5.05],
        [42.4, 4.7, 4.7],
        [46.8, 4.35, 4.35],
        [47.4, 3.95, 3.95],
        [51, 3.75, 3.75],
        [51.5, 3.3, 3.3],
        [59.1, 3.1, 3.1],
      ].filter((_, i) => tier || i === 0 || i === 4 || i === 7),
      8,
      pale,
      oct,
    );
    const round = [6, 10, 16, 20][tier];
    lathe(
      out,
      'copper',
      p,
      [
        [59.1, 2.85, 2.85],
        [60.6, 3.0, 3.0],
        [62, 2.7, 2.7],
        [63.1, 1.85, 1.85],
        [tier ? 63.8 : 65, 0, 0],
      ].filter((_, i) => tier || i % 2 === 0),
      round,
      patina,
    );
    if (!tier) continue;
    lathe(out, 'copper', p, [[63.6, 0.5, 0.5], [65, 0, 0]], tier > 1 ? 6 : 3, patinaDeep);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const F = radial(...p, 2.98, a);
      // Tall louvred slots between slender piers.
      if (tier > 1) fbox(out, 'bronze', F, -0.62, 0.62, 48.6, 58.2, -0.4, 0.14, lead);
      else quad4(out, 'bronze', F.P(-0.62, 51.5, 0.2), F.P(0.62, 51.5, 0.2), F.P(0.62, 58.2, 0.14), F.P(-0.62, 58.2, 0.14), lead);
      const c = a + Math.PI / 8;
      for (const [r, y0, y1, w2] of [
        [4.55, 42, 48.4, 0.5],
        [3.95, 47, 52.6, 0.46],
      ]) {
        if (tier < 2) continue;
        const B = radial(...p, r, c);
        fbox(out, 'limestone', B, -w2, w2, y0, y1, -0.8, 0.12, pale);
        if (tier >= 2)
          quad4(
            out,
            'limestone',
            B.P(-w2, y1, 0.12),
            B.P(w2, y1, 0.12),
            B.P(w2, y1 + 1.3, -0.8),
            B.P(-w2, y1 + 1.3, -0.8),
            shade,
          );
      }
      if (tier < 2) continue;
      const S = radial(...p, 3.05, c);
      fbox(out, 'limestone', S, -0.28, 0.28, 51, 59.3, -0.3, 0.22, pale);
      const O = radial(...p, 4.72, a);
      for (const u of [-1.15, 0, 1.15])
        quad4(out, 'bronze', O.P(u - 0.3, 39.2, 0.09), O.P(u + 0.3, 39.2, 0.09), O.P(u + 0.3, 40.9, 0.05), O.P(u - 0.3, 40.9, 0.05), lead);
      const R = radial(...p, 4.47, a);
      for (const u of [-1.2, 1.2])
        fbox(out, 'brick', R, u - 0.3, u + 0.3, 31, 38.2, -0.2, 0.18, drumBrick);
    }
    // Paired slits up the middle of the square block.
    for (const F of [facade([cx, z1], [1, 0]), facade([s < 0 ? x0 : x1, 58.6], [0, -s])]) {
      for (const [y, h] of [
        [3.2, 2.9],
        [9.2, 2],
        [17, 2],
        [28.6, 1.5],
      ])
        for (const u of [-0.5, 0.5])
          quad4(out, 'bronze', F.P(u - 0.3, y, 0.07), F.P(u + 0.3, y, 0.07), F.P(u + 0.3, y + h, 0.07), F.P(u - 0.3, y + h, 0.07), lead);
      if (tier < 2) continue;
      for (const y of [8.4, 16.3]) fbox(out, 'limestone', F, -1.2, 1.2, y, y + 0.6, 0, 0.3, pale);
      archBand(out, F, 0, 5.6, 1.15, 0.7, 0.2);
    }
  }
  // Front wall between them: a deep round arch round the great window, under a stone gable.
  const z = 62.9;
  const F = facade([C, z], [1, 0]);
  const [half, r, spring] = [8.75, 7.0, 22.0];
  if (!tier) {
    fbox(out, 'brick', F, -half, half, 13.5, 31.3, -3.4, 0, buff);
    opening(out, F, 0, 14.2, 12, 13.6, { head: 'round', glass: pane, frameWidth: 0, sill: false, d: 0.1 });
    gable(out, F, half, 31.3, 39.2, 1.2, tier, 'limestone', rgb('cbb48f'));
    return;
  }
  const steps = [6, 8, 12, 18][tier];
  const head = roundArch(r, steps);
  for (const s of [-1, 1]) fbox(out, 'brick', F, ...span(s * half, s * r), 13.5, spring, -2.2, 0, buff);
  for (let i = 0; i < steps; i++) {
    const [a, b] = [head[i], head[i + 1]];
    quad4(
      out,
      'brick',
      F.P(a[0], spring + a[1]),
      F.P(b[0], spring + b[1]),
      F.P((b[0] * half) / r, 31),
      F.P((a[0] * half) / r, 31),
      buff,
    );
    quad4(
      out,
      'brick',
      F.P(b[0], spring + b[1]),
      F.P(a[0], spring + a[1]),
      F.P(a[0], spring + a[1], -2.2),
      F.P(b[0], spring + b[1], -2.2),
      drumBrick,
    );
  }
  tri(out, 'brick', F.P(-half, spring), F.P(-r, spring), F.P(-half, 31), buff);
  tri(out, 'brick', F.P(r, spring), F.P(half, spring), F.P(half, 31), buff);
  abox(out, 'brick', [C - half, 13.5, z - 3.4], [C + half, 31, z - 1.6], buff, { bottom: false });
  const W = facade([C, z - 1.6], [1, 0]);
  opening(out, W, 0, 14.2, 11.6, 13.4, {
    head: 'round',
    glass: pane,
    frameSlot: 'limestone',
    frame: shade,
    frameWidth: tier >= 2 ? 0.7 : 0,
    frameDepth: 0.4,
    mullions: tier >= 1 ? 6 : 0,
    sill: false,
    d: 0.08,
  });
  fbox(out, 'limestone', F, -half, half, 30.4, 31.3, -3.4, 0.3, shade);
  gable(out, F, half, 31.3, 39.2, 1.2, tier, 'limestone', rgb('cbb48f'));
  if (tier >= 2)
    abox(out, 'limestone', [C - 0.75, 38.4, z - 1.2], [C + 0.75, 40.6, z + 0.3], shade, { bottom: false });
}

function crossing(out, tier) {
  for (const s of [-1, 1])
    for (const [e, [z0, z1]] of [
      [-1, [-26.5, -15.6]],
      [1, [0.8, 11.6]],
    ]) {
      const [x0, x1] = span(C + s * 10.2, C + s * 19.3);
      // Solid to the ground, so the inner corner beside the aisle has no gap.
      abox(out, 'brick', [x0, s < 0 ? -0.4 : -2.4, z0], [x1, 27.3, z1 + (e > 0 ? 0.6 : 0)], buff, {
        bottom: false,
      });
      pyramid(out, 'limestone', [x0 - 0.15, z0 - 0.15, x1 + 0.15, z1 + 0.15], 27.3, 30.6, shade, tier ? 0.72 : 0);
      const p = [C + s * 14.4, Z + e * 14.4];
      const oct = { rotation: Math.PI / 8 };
      lathe(out, 'brick', p, [[28, 3.6, 3.6], [49.6, 3.55, 3.55]], tier ? 8 : 6, drumBrick, oct);
      if (!tier) continue;
      lathe(out, 'limestone', p, [[40.9, 3.75, 3.75], [41.9, 3.68, 3.68]], 8, pale, { ...oct, capTop: false });
      lathe(out, 'limestone', p, [[48.9, 3.7, 3.7], [50.5, 3.85, 3.85]], 8, pale, oct);
      if (tier >= 2)
        for (let i = 0; i < 8; i++) {
          const F = radial(...p, 3.62, (i * TAU) / 8 + Math.PI / 8);
          fbox(out, 'brick', F, -0.42, 0.42, 30.4, 48.9, -0.4, 0.12, buff);
        }
    }
}

function mainDome(out, tier) {
  const p = [C, Z];
  if (!tier) return farDome(out, p, 10);
  const sides = [0, 18, 32, 40][tier];
  lathe(out, 'brick', p, [[25, 17.1, 17.1], [40.8, 17.1, 17.1]], sides, drumBrick, { capTop: false });
  lathe(
    out,
    'limestone',
    p,
    [
      [40.8, 17.3, 17.3],
      [42.3, 16.5, 16.5],
    ],
    sides,
    pale,
  );
  lathe(out, 'brick', p, [[42.2, 16.4, 16.4], [48.6, 16.4, 16.4]], sides, drumBrick, { capTop: false });
  lathe(out, 'limestone', p, [[48.6, 17.2, 17.2], [49.7, 17.4, 17.4]], sides, pale, {
    capBottom: tier > 0,
  });
  if (tier >= 2)
    lathe(out, 'limestone', p, [[49.6, 17.35, 17.35], [50.7, 17.35, 17.35]], sides, shade, { capTop: false });
  // The pale colonnade, its parapet band and the dome with its ribs.
  lathe(out, 'limestone', p, [[49.6, 14.7, 14.7], [54.6, 14.7, 14.7]], sides, shade, { capTop: false });
  lathe(out, 'limestone', p, [[54.4, 15.8, 15.8], [57.2, 15.1, 15.1]], sides, pale, { capBottom: tier > 0 });
  const all = [
    [57.1, 14.4],
    [60.3, 14.5],
    [63.1, 14.2],
    [65.9, 13.5],
    [68.7, 12.3],
    [71.5, 10.5],
    [73.6, 8.5],
    [75.2, 6.3],
    [76.4, 4.1],
  ];
  const profile = all.filter((_, i) => tier >= 2 || i % 2 === 0).filter((_, i) => tier || i !== 1);
  lathe(out, 'copper', p, profile.map(([y, r]) => [y, r, r]), sides, patina);
  const small = [6, 10, 16, 20][tier];
  lathe(out, 'copper', p, [[76, 4.7, 4.7], [77.8, 4.0, 4.0]], small, patinaDeep);
  lathe(out, 'bronze', p, [[77.6, 2.9, 2.9], [81, 2.9, 2.9]], small, lead, { capTop: false });
  lathe(out, 'copper', p, [[80.8, 3.45, 3.45], [81.3, 3.5, 3.5]], small, patinaDeep, { capBottom: tier > 0 });
  dome(out, p, 81.2, 3.4, 3.5, tier);
  abox(out, 'bronze', [C - 0.17, 84.4, Z - 0.17], [C + 0.17, 89, Z + 0.17], lead);
  abox(out, 'bronze', [C - 1.15, 87, Z - 0.15], [C + 1.15, 87.36, Z + 0.15], lead);
  if (!tier) return;
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      const a = (i * Math.PI) / 2 + (j - 2) * 0.2;
      lancets(out, 1, radial(...p, 16.52, a), 0, 43, 1.9, 5, 2);
      if (tier < 2) continue;
      const F = radial(...p, 16.4, a + 0.1);
      if (j < 4) fbox(out, 'brick', F, -0.4, 0.4, 42.2, 48.6, -0.3, 0.5, drumBrick);
    }
  const bays = tier === 1 ? 14 : 24;
  for (let i = 0; i < bays; i++) {
    const a = (i * TAU) / bays;
    const F = radial(...p, 14.62, a);
    opening(out, F, 0, 49.8, tier === 1 ? 3.4 : 2.4, 4.6, {
      head: 'round',
      glass: lead,
      frameWidth: 0,
      sill: false,
      d: 0.12,
    });
    const B = radial(...p, 14.7, a + Math.PI / bays);
    fbox(out, 'limestone', B, -0.55, 0.55, 49.6, 54.6, -0.2, 1.15, pale);
    if (tier >= 2) fbox(out, 'limestone', B, -0.3, 0.3, 54.5, 57.3, 0, 1.0, pale);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + Math.PI / 2;
    // Three rows of small triangular dormers.
    for (const [y, r, w] of tier >= 2 ? [[62, 14.3, 1.7], [68.2, 12.5, 1.4], [72.6, 9.6, 1.2]] : []) {
      const F = radial(...p, r + 0.35, a);
      const [l, m, t] = [F.P(-w / 2, y), F.P(w / 2, y), F.P(0, y + w)];
      const back = F.P(0, y + w, -2.4 - (y - 60) * 0.12);
      tri(out, 'bronze', l, m, t, lead);
      tri(out, 'copper', m, back, t, patinaDeep);
      tri(out, 'copper', back, l, t, patinaDeep);
    }
  }
  if (tier < 2) return;
  const ribs = tier === 3 ? 24 : 12;
  for (let i = 0; i < ribs; i++) {
    const a = ((i + 0.5) * TAU) / ribs;
    for (let j = 1; j < all.length; j++) {
      const [[y0, r0], [y1, r1]] = [all[j - 1], all[j]];
      const at = (r, y, e) => [
        C + (r + 0.12) * Math.cos(a) - e * Math.sin(a),
        y,
        Z + (r + 0.12) * Math.sin(a) + e * Math.cos(a),
      ];
      quad4(out, 'copper', at(r0, y0, 0.09), at(r0, y0, -0.09), at(r1, y1, -0.09), at(r1, y1, 0.09), patinaDeep);
    }
  }
  for (let i = 0; i < 12; i++) {
    const F = radial(...p, 3.05, (i * TAU) / 12);
    fbox(out, 'copper', F, -0.24, 0.24, 77.6, 81, -0.3, 0.3, patina);
  }
}

/** The dome in as few faces as its outline needs. */
function farDome(out, p, sides) {
  const open = { capTop: false };
  lathe(out, 'brick', p, [[27, 17, 17], [48.6, 16.6, 16.6]], sides, drumBrick, open);
  lathe(out, 'limestone', p, [[48.6, 17.3, 17.3], [49.7, 17.3, 17.3]], sides, pale);
  lathe(out, 'limestone', p, [[49.7, 15, 15], [54.6, 15, 15]], sides, shade, open);
  lathe(out, 'limestone', p, [[54.6, 15.6, 15.6], [57.2, 15.1, 15.1]], sides, pale, open);
  const skin = [[57.2, 14.6], [63.1, 14.2], [68.7, 12.3], [73.6, 8.5], [76.4, 4.4]];
  lathe(out, 'copper', p, skin.map(([y, r]) => [y, r, r]), sides, patina);
  lathe(out, 'bronze', p, [[76.4, 3.2, 3.2], [81, 3.2, 3.2]], 6, lead, open);
  dome(out, p, 81, 3.5, 3.7, 0);
  abox(out, 'bronze', [C - 0.17, 84.4, Z - 0.17], [C + 0.17, 89, Z + 0.17], lead);
}

function entranceFront(out, tier) {
  // Tall five-sided stone porch: its corners are those of the mapped plan.
  const posts = [
    [-13.5, 70.9],
    [-11.8, 76.2],
    [-6.45, 79.3],
    [-0.4, 79.3],
    [4.95, 76.2],
    [6.7, 70.9],
  ];
  const floor = entranceY;
  const mid = [C, 70];
  const inner = posts.map(([x, z]) => {
    const l = Math.hypot(x - mid[0], z - mid[1]);
    return [x - ((x - mid[0]) / l) * 1.5, z - ((z - mid[1]) / l) * 1.5];
  });
  const roof = [...posts, [6.7, 60.9], [-13.5, 60.9]];
  cap(out, 'limestone', roof, 14.2, shade);
  cap(out, 'limestone', roof, 12.4, shade, true);
  const steps = [0, 4, 6, 12][tier];
  for (let i = 0; i < 5; i++) {
    const F = wallFace(posts[i], posts[i + 1]);
    const l = F.length;
    if (!tier) {
      quad4(out, 'limestone', F.P(0, 10), F.P(l, 10), F.P(l, 16.7), F.P(0, 16.7), pale);
      quad4(out, 'limestone', F.P(l, 10, -1), F.P(0, 10, -1), F.P(0, 16.7, -1), F.P(l, 16.7, -1), shade);
      quad4(out, 'limestone', F.P(0, 16.7), F.P(l, 16.7), F.P(l, 16.7, -1), F.P(0, 16.7, -1), shade);
      continue;
    }
    const r = l / 2 - 0.85;
    const rise = Math.min(r, 2.3);
    const spring = 10.6 - rise;
    fbox(out, 'limestone', F, 0, l, 11.2, 12.9, -1.2, 0, pale);
    fbox(out, 'limestone', F, 0, l, 12.9, 16.7, -0.9, -0.25, pale);
    if (tier >= 2) {
      fbox(out, 'limestone', F, -0.1, l + 0.1, 12.6, 13.2, -0.4, 0.3, shade);
      fbox(out, 'limestone', F, 0.9, l - 0.9, 13.7, 16.1, -0.4, -0.12, shade);
    }
    const arc = Array.from({ length: steps + 1 }, (_, k) => {
      const a = Math.PI * (1 - k / steps);
      return [l / 2 + r * Math.cos(a), spring + rise * Math.sin(a)];
    });
    for (let k = 0; k < steps; k++) {
      const [a, b] = [arc[k], arc[k + 1]];
      quad4(out, 'limestone', F.P(...a), F.P(...b), F.P(b[0], 11.2), F.P(a[0], 11.2), pale);
      quad4(out, 'limestone', F.P(...b, -1), F.P(...a, -1), F.P(a[0], 11.2, -1), F.P(b[0], 11.2, -1), shade);
      quad4(out, 'limestone', F.P(...b), F.P(...a), F.P(...a, -1), F.P(...b, -1), shade);
    }
    for (const [a, b] of [
      [0, l / 2 - r],
      [l / 2 + r, l],
    ])
      fbox(out, 'limestone', F, a, b, spring, 11.2, -1, 0, pale);
  }
  for (const [i, [x, z]] of posts.entries()) {
    const F = facade([x, z], [-(z - mid[1]), x - mid[0]].map((v) => -v));
    fbox(out, 'limestone', F, -0.8, 0.8, floor, 12.9, -1.5, 0.35, pale);
    if (tier >= 2) fbox(out, 'limestone', F, -0.95, 0.95, floor, 0.8, -1.6, 0.5, shade);
    // A standing figure on each pier, up the parapet.
    if (tier && i && i < 5) {
      fbox(out, 'limestone', F, -0.7, 0.7, 12.9, 17.2, -0.8, 0.1, pale);
      if (tier >= 2)
        lathe(
          out,
          'limestone',
          F.P(0, 0, 0.45).filter((_, k) => k !== 1),
          [
            [13.2, 0.42, 0.42],
            [15.3, 0.5, 0.5],
            [15.9, 0.22, 0.22],
            [16.3, 0.27, 0.27],
            [16.6, 0.1, 0.1],
          ].filter((_, k) => tier === 3 || k === 0 || k === 1 || k === 4),
          tier === 3 ? 8 : 6,
          shade,
        );
    }
  }
  // Solid flanks that join the porch to the towers.
  for (const [x0, x1] of [
    [-15.15, -12.3],
    [5.5, 8.25],
  ]) {
    if (tier) abox(out, 'granite', [x0, -4.95, 63], [x1, FOOT, 69.65], plinth, { bottom: false });
    abox(out, 'limestone', [x0, tier ? FOOT : -4.95, 63], [x1, 17.3, 69.65], pale, { bottom: false });
  }
  // Doors at the back of the porch.
  const D = facade([C, 66.4], [1, 0]);
  if (!tier) {
    quad4(out, 'bronze', D.P(-9, floor), D.P(9, floor), D.P(9, 12.5), D.P(-9, 12.5), lead);
    return stairs(out, tier, floor);
  }
  fbox(out, 'limestone', D, -9, 9, floor, 12.5, -0.6, 0, shade);
  for (const u of [-5.4, 0, 5.4])
    opening(out, D, u, floor + 0.02, 3.5, u ? 7.4 : 8.6, {
      head: 'round',
      glassSlot: 'bronze',
      glass: lead,
      frameSlot: 'limestone',
      frame: pale,
      frameWidth: tier >= 2 ? 0.35 : 0,
      frameDepth: 0.3,
      mullions: tier >= 2 ? 1 : 0,
      transoms: tier >= 3 ? 2 : 0,
      sill: false,
      d: 0.07,
    });
  stairs(out, tier, floor);
}
/** The half round of steps in front of the porch: outer edge on the mapped lines. */
function stairs(out, tier, floor) {
  const foot = -5.636;
  const [cz, r0, r1] = [69.6, 11.2, 19.0];
  const rows = [2, 4, 11, 11][tier];
  const seg = [5, 10, 18, 28][tier];
  const at = (r, i, y) => {
    const a = (Math.PI * i) / seg;
    return [C + r * Math.cos(a), y, cz + r * Math.sin(a)];
  };
  const drop = (floor - foot - 0.12) / rows;
  // The floor runs on under the porch to its doors.
  abox(out, 'granite', [C - 10.5, foot, 65.7], [C + 10.5, floor, cz], step, { bottom: false });
  const top = Array.from({ length: seg + 1 }, (_, i) => at(r0, seg - i, floor));
  fan(out, 'granite', top, step);
  for (let k = 0; k < rows; k++) {
    const y = floor - k * drop;
    const r = r0 + ((r1 - r0) * k) / (rows - 1);
    const next = r0 + ((r1 - r0) * (k + 1)) / (rows - 1);
    const down = k === rows - 1 ? foot : y - drop;
    for (let i = 0; i < seg; i++) {
      quad4(out, 'granite', at(r, i + 1, down), at(r, i, down), at(r, i, y), at(r, i + 1, y), step);
      if (k < rows - 1)
        quad4(
          out,
          'granite',
          at(next, i + 1, y - drop),
          at(next, i, y - drop),
          at(r, i, y - drop),
          at(r, i + 1, y - drop),
          step,
        );
    }
  }
  const back = facade([C, cz], [1, 0]);
  for (const s of [-1, 1])
    quad4(
      out,
      'granite',
      ...(s > 0 ? [[r1, 0], [0, 0]] : [[0, 0], [-r1, 0]]).map(([u]) => back.P(u, foot)),
      ...(s > 0 ? [0, r0] : [-r0, 0]).map((u) => back.P(u, floor)),
      plinth,
    );
  if (tier < 2) return;
  // Four stone blocks divide the flight.
  for (const a of [0.62, 1.17, 1.97, 2.52]) {
    const F = facade([C + r1 * Math.cos(a), cz + r1 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    fbox(out, 'granite', F, -0.75, 0.75, foot, -3.3, -3.4, -0.2, plinth);
    fbox(out, 'granite', F, -0.75, 0.75, -4.6, -1.8, -7.2, -4.1, plinth);
  }
}

function build(out, tier) {
  if (tier) chapelsAndChoirFoot(out, tier);
  else farFoot(out);
  nave(out, tier);
  transepts(out, tier);
  crossing(out, tier);
  frontTowers(out, tier);
  mainDome(out, tier);
  entranceFront(out, tier);
}
/** From far away the chapels are one low half ring at each end of the transept. */
function farFoot(out) {
  for (const ring of farEnds) {
    run(out, ring, 5, true);
    cap(out, 'copper', ring, 5, patinaDeep);
  }
  const choir = [[-22.1, -57.6], [-23.4, -63], [-18.5, -68.1], [-9.1, -75.6], [2.9, -75.6], [12.3, -68.9], [16.4, -63.3], [15.8, -57.2]];
  run(out, choir, 17.3, true);
  cap(out, 'copper', choir, 17.3, patinaDeep);

}

const levels = (tier, options) => {
  const grade = -5.636;
  return layered(
    outward((out) => build(out, tier), { grade, ...options }),
    { over: ['copper', 'brick', 'granite', 'limestone', 'bronze', 'glass'], grade },
  );
};
export const buildSkyline = levels(0, { maxTriangles: 1000, dropUnseen: true });
export const buildDistrict = levels(1, { maxTriangles: 4000, dropUnseen: true });
export const buildStreet = levels(2, { maxTriangles: 16000 });
export const buildMaster = levels(3, {});

