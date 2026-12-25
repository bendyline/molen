/**
 * Cité de la Culture, Tunis: long beige halls round two courts, a white marble portal toward the
 * avenue, two striped curved wings in the east and, in front of them, the tower of four white
 * pillars that hold a dark green glass egg. The halls follow the mapped outline.
 * Frame: +Z faces the avenue in the west, +X runs south, y = 0 is the ground at the anchor.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark green and blue glass',
    roughness: 0.3,
    metallic: 0.15,
  },
};
const beige = rgb('cdbba0'),
  tan = rgb('bf9d62'),
  marble = rgb('d2cabd'),
  brown = rgb('5e4735'),
  tile = rgb('dcdeda'),
  joint = rgb('b3b8b5'),
  roofing = rgb('a39c8e'),
  green = rgb('234f45'),
  teal = rgb('3a7466'),
  navy = rgb('1f2f3a'),
  lattice = rgb('b3904f'),
  white = rgb('d9dcda');
const DEEP = -3.6;
const REF = 'palette:#ffffff';
const pane = (out, slot, F, u0, u1, y0, y1, color, d = 0.05) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A hall: walls down into the ground, a parapet lip and a flat roof. */
function hall(out, [x0, z0, x1, z1], top, color = beige) {
  abox(out, 'wall', [x0, DEEP, z0], [x1, top, z1], color, { bottom: false });
  const [a0, b0, a1, b1] = [x0 + 0.5, z0 + 0.5, x1 - 0.5, z1 - 0.5];
  quad4(out, 'roof', [a0, top + 0.05, b1], [a1, top + 0.05, b1], [a1, top + 0.05, b0], [a0, top + 0.05, b0], roofing);
}
/** Window with a round head on a facade. */
function arched(out, F, u, width, y0, y1, color, tier, d = 0.06) {
  const r = width / 2,
    spring = y1 - r;
  pane(out, 'glass', F, u - r, u + r, y0, spring, color, d);
  const n = tier > 1 ? 8 : 4;
  const at = (i) => F.P(u + r * Math.cos((Math.PI * i) / n), spring + r * Math.sin((Math.PI * i) / n), d);
  for (let i = 0; i < n; i++)
    out.addTriangle('glass', REF, [F.P(u, spring, d), at(i), at(i + 1)], [F.normal[0], 0, F.normal[1]], [[0.5, 0], [0, 1], [1, 1]], color);
}
/** Small teeth along the top of a wall. */
function teeth(out, F, u0, u1, y, tier) {
  pane(out, 'wall', F, u0, u1, y - 2.2, y - 0.1, tan, 0.08);
  if (tier < 2) return;
  const n = Math.round((u1 - u0) / 1.6);
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    pane(out, 'wall', F, u - 0.35, u + 0.35, y - 3, y - 2.2, tan, 0.1);
  }
}
/** Framed lattice windows above a lattice band, with striped columns in front. */
function latticeWall(out, F, u0, u1, y1, tier) {
  if (tier === 0) return;
  const n = Math.round((u1 - u0) / 7),
    step = (u1 - u0) / n;
  pane(out, 'trim', F, u0 + 0.4, u1 - 0.4, 5.6, 8.8, lattice, 0.06);
  pane(out, 'glass', F, u0 + 0.6, u1 - 0.6, 0.6, 4.4, navy, 0.06);
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * step;
    pane(out, 'wall', F, u - 1.4, u + 1.4, 10, y1 - 3.4, marble, 0.06);
    arched(out, F, u, 1.7, 10.6, y1 - 4, lattice, tier, 0.1);
  }
  for (let i = 0; i <= n; i++) {
    const [x, , z] = F.P(Math.min(u1 - 0.7, Math.max(u0 + 0.7, u0 + i * step)), 0, 2.2);
    const post = (r, a, b, c) => abox(out, 'base', [x - r, a, z - r], [x + r, b, z + r], c, { bottom: false });
    post(0.75, DEEP, 4.6, tan);
    post(0.6, 4.6, 10.4, tan);
    post(0.95, 10.4, 11.2, marble);
    if (tier > 1) for (const y of [0.5, 1.7, 2.9, 4.1]) post(0.79, y, y + 0.55, brown);
  }
}
/** Two rows of plain openings for the quiet sides. */
function quiet(out, F, u0, u1, top, tier) {
  if (tier === 0) return;
  const n = Math.max(1, Math.round((u1 - u0) / (tier > 1 ? 5 : 10)));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n,
      w = tier > 1 ? 0.95 : 1.9;
    pane(out, 'glass', F, u - w, u + w, 2, 5.6, navy);
    if (tier > 1) arched(out, F, u, 1.9, 8, Math.min(top - 3.4, 13), navy, 1);
    else pane(out, 'glass', F, u - w, u + w, 8, Math.min(top - 3.4, 13), navy);
  }
  pane(out, 'wall', F, u0, u1, top - 2.2, top - 0.1, tan, 0.08);
}

const west = (z, x0) => facade([x0, z], [1, 0]);
const east = (z, x1) => facade([x1, z], [-1, 0]);

function halls(out, tier) {
  hall(out, [49.5, 33.6, 80.4, 62], 18);
  hall(out, [-7.7, 33.2, 49.5, 59.1], 20);
  hall(out, [68.7, -41.9, 78.4, 33.6], 17);
  hall(out, [28, -41.9, 68.7, -6.6], 17);
  hall(out, [28, -66.6, 80.2, -48], 14);
  hall(out, [28, -48.2, 40, -41.7], 12);
  hall(out, [-43.2, -8, -7, 61.4], 21);
  hall(out, [-69.1, 33.2, -43.2, 61.1], 21.5);
  hall(out, [-104.7, 33.2, -69.1, 58.8], 20);
  hall(out, [-131, 45.7, -104.7, 61.4], 21);
  hall(out, [-159.6, -40.6, -72.5, 45.8], 20);
  hall(out, [-167.7, -10.2, -159.4, 34.5], 14);
  hall(out, [-168.4, -40.6, -159.4, -26.1], 14);
  hall(out, [-165.9, -65.8, -72.5, -45.1], 14);
  hall(out, [-129.5, -45.3, -72.5, -40.4], 12);
  // Stage house of the opera, bare concrete in the photographs.
  abox(out, 'wall', [-132, 19.9, -14], [-94, 34, 24], rgb('b5ab99'), { bottom: false });
  abox(out, 'roof', [-131.4, 33.9, -13.4], [-94.6, 34.06, 23.4], roofing, { bottom: false });

  // West front, from north to south.
  let F = west(61.4, -131);
  quiet(out, F, 0.6, 25.8, 21, tier);
  F = west(58.8, -104.7);
  latticeWall(out, F, 0.4, 35.4, 20, tier);
  teeth(out, F, 0, 35.6, 20, tier);
  F = west(61.1, -69.1);
  for (let i = 0; i < 4; i++) {
    const u = 4.2 + i * 5.7;
    arched(out, F, u, 3.5, 4.4, 17.6, navy, tier);
    if (tier) pane(out, 'trim', F, u - 1.75, u + 1.75, 1.4, 3.2, lattice);
  }
  teeth(out, F, 0, 25.8, 21.5, tier);
  F = west(59.1, -7.7);
  latticeWall(out, F, 1, 56.8, 20, tier);
  teeth(out, F, 0, 57.2, 20, tier);
  F = west(62, 49.5);
  for (let i = 0; i < 8 && tier; i++) arched(out, F, 2.6 + i * 3.7, 1.9, 4.6, 14.4, navy, tier);
  teeth(out, F, 0, 30.9, 18, tier);
  // Quiet sides.
  quiet(out, facade([80.4, 62], [0, -1]), 0.5, 27.8, 18, tier);
  quiet(out, facade([78.4, 33.6], [0, -1]), 0.5, 74.5, 17, tier);
  quiet(out, east(-66.6, 80.2), 0.5, 51.5, 14, tier);
  quiet(out, east(-65.8, -72.5), 0.5, 93, 14, tier);
  quiet(out, facade([-167.7, -10.2], [0, 1]), 0.5, 44, 14, tier);
  quiet(out, facade([-165.9, -65.8], [0, 1]), 0.5, 20, 14, tier);
}

function portal(out, tier) {
  const [x0, x1, z0, z1, h] = [-41.2, -7.7, 61.2, 78.2, 27];
  const jamb = 6.4;
  const block = (lo, hi) => abox(out, 'wall', lo, hi, marble);
  block([x0, DEEP, z0], [x0 + jamb, h, z1]);
  block([x1 - jamb, DEEP, z0], [x1, h, z1]);
  block([x0 + jamb, 20.6, z0], [x1 - jamb, h, z1]);
  abox(out, 'base', [x0 + jamb, DEEP, z0], [x1 - jamb, 0.35, z1 + 1.5], rgb('b9ab93'));
  // Dark stone stripes on the lower part of both jambs, outside and in the passage.
  const sides = [
    [facade([x0, z1], [1, 0]), jamb],
    [facade([x1 - jamb, z1], [1, 0]), jamb],
    [facade([x0, z0], [0, 1]), z1 - z0],
    [facade([x1, z1], [0, -1]), z1 - z0],
    [facade([x0 + jamb, z1], [0, -1]), z1 - z0],
    [facade([x1 - jamb, z0], [0, 1]), z1 - z0],
  ];
  for (const [F, w] of sides)
    for (const y of [3.5, 5.8, 8.1, 10.4]) pane(out, 'base', F, 0, w, y, y + 1.25, brown);
  const F = west(61.4, x0 + jamb);
  arched(out, F, 10.35, 9.4, 0.4, 16.5, navy, tier, 0.06);
  if (tier) for (const u of [2.6, 18.1]) arched(out, F, u, 2.6, 0.4, 9, navy, tier, 0.06);
  if (tier > 1)
    for (const u of [7.4, 10.35, 13.3]) pane(out, 'trim', F, u - 0.15, u + 0.15, 0.4, 14, tan, 0.12);
}

/** Curved wings in the east: tan walls with dark green ribbon windows, round the tower. */
function wings(out, tier) {
  const left = [[-72.6, -65.9], [-61.8, -65.8], [-62.2, -54.6], [-59.9, -45.2], [-54.4, -38.2], [-47.2, -32.2], [-43.4, -29]];
  const right = [[-4.3, -27.4], [3.6, -33], [10.4, -42], [14.3, -53.2], [15.4, -66.4], [28.1, -66.5]];
  const middle = [[-43.4, -29], [-36.2, -32.6], [-30.3, -35], [-24, -35.8], [-19.2, -35.5], [-13.8, -34.1], [-6.8, -30.3], [-4.3, -27.4]];
  const wall = (line, top, stripes, color, dark) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const F = wallFace(line[i + 1], line[i]);
      pane(out, 'wall', F, 0, F.length, DEEP, top, color, 0);
      for (const [y0, y1] of stripes) pane(out, 'glass', F, 0, F.length, y0, y1, dark, 0.05);
    }
  };
  const ribbons = tier ? [[1.5, 3.6], [5.4, 7], [8.8, 10.4], [12.2, 13.8], [15.6, 17]] : [[2, 7], [10, 15]];
  wall(left, 19, ribbons, tan, green);
  wall(right, 19, ribbons, tan, green);
  for (let i = 0; i + 1 < middle.length; i++) {
    const F = wallFace(middle[i + 1], middle[i]);
    pane(out, 'glass', F, 0, F.length, DEEP, 17, teal, 0);
    if (tier) for (const y of [4, 8, 12, 16.4]) pane(out, 'trim', F, 0, F.length, y, y + 0.35, green, 0.05);
    if (tier > 1) pane(out, 'trim', F, F.length - 0.12, F.length, 0, 17, green, 0.06);
  }
  // Roofs, drawn as fans from the halls behind.
  const roofFan = (hub, line, y) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const t = [hub, line[i + 1], line[i]];
      out.addTriangle('roof', REF, t.map(([x, z]) => [x, y, z]), [0, 1, 0], t, roofing);
    }
  };
  roofFan([-72.6, -7.9], [...left, [-43.3, -7.9]], 18.6);
  roofFan([28.1, -6.6], [[-6.9, -6.6], ...right], 18.6);
  roofFan([-25, -7.9], [[-43.3, -7.9], ...middle, [-6.9, -7.9]], 17);
  abox(out, 'wall', [-43.6, 10, -29.2], [-42.9, 19, -7.9], tan);
  abox(out, 'wall', [-7.4, 10, -27.6], [-6.7, 19, -6.6], tan);
  // North and south ends of the wings above the lower halls.
  abox(out, 'wall', [-73, 10, -65.8], [-72.4, 19, -7.9], beige);
  abox(out, 'wall', [27.9, 10, -66.4], [28.5, 19, -6.6], beige);
  // Their backs, which close the two courts in the east.
  abox(out, 'wall', [-72.6, DEEP, -8.2], [-43.3, 19, -7.7], beige);
  abox(out, 'wall', [-6.9, DEEP, -6.9], [28.1, 19, -6.4], beige);
  quiet(out, west(-7.7, -72.6), 0.5, 28.8, 18.6, tier);
  quiet(out, west(-6.4, -6.9), 0.5, 34.5, 18.6, tier);
  // Shallow white vault over the hall behind the portal.
  const n = [6, 8, 14][tier];
  for (let i = 0; i < n; i++) {
    const p = (k, x) => {
      const a = (Math.PI * k) / n;
      return [x, 20.8 + 5.4 * Math.sin(a), 8 + 13 * Math.cos(a)];
    };
    quad4(out, 'roof', p(i, -37), p(i + 1, -37), p(i + 1, -13), p(i, -13), white);
    out.addTriangle('glass', REF, [[-37, 20.8, 8], p(i + 1, -37), p(i, -37)], [-1, 0, 0], [[0, 0], [1, 0], [0, 1]], navy);
    out.addTriangle('glass', REF, [[-13, 20.8, 8], p(i, -13), p(i + 1, -13)], [1, 0, 0], [[0, 0], [1, 0], [0, 1]], navy);
  }
}

/** Four pillars, 61 m, with the glass egg between them. */
function tower(out, tier) {
  const [cx, cz] = [-22.6, -58.4],
    inner = 3.1,
    outer = 8.6;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const span = (a, b, s, c) => (s > 0 ? [c + a, c + b] : [c - b, c - a]);
      const [x0, x1] = span(inner, outer, sx, cx),
        [z0, z1] = span(inner, outer, sz, cz);
      abox(out, 'wall', [x0, DEEP, z0], [x1, 58.4, z1], tile);
      // The inner half of every pillar rises a little higher.
      const [a0, a1] = span(inner, outer - 1.9, sx, cx);
      abox(out, 'wall', [a0, 58.3, z0], [a1, 61, z1], tile);
      const faces = [
        facade([x0, z1], [1, 0]),
        facade([x1, z0], [-1, 0]),
        facade([x1, z1], [0, -1]),
        facade([x0, z0], [0, 1]),
      ];
      for (const F of faces) {
        const w = outer - inner;
        if (tier === 0) pane(out, 'wall', F, 0, w, 37.4, 41.6, green, 0.05);
        for (const y of tier ? [37.4, 1] : [])
          for (let i = 0; i < 5; i++)
            pane(out, 'wall', F, 0, w, y + i * 0.85, y + (i + 1) * 0.85, i % 2 ? tan : green, 0.05);
        if (tier < 2) continue;
        for (let y = 7; y < 58; y += 1.7) if (y < 36.6 || y > 42) pane(out, 'trim', F, 0, w, y, y + 0.07, joint, 0.04);
        for (const u of [w / 3, (2 * w) / 3]) for (const [y0, y1] of [[5.3, 37.3], [41.7, 58.3]]) pane(out, 'trim', F, u - 0.035, u + 0.035, y0, y1, joint, 0.07);
      }
    }
  // Egg: narrow at the foot, widest at 49 m, facets in several greens.
  const profile = tier > 1
      ? [[35.6, 1.6], [37.5, 3], [40, 5], [42.5, 6.9], [45, 8.3], [47.5, 9.1], [50, 9.2], [52.4, 8.3], [54.4, 6.4], [55.8, 3.6], [56.3, 0.4]]
      : [[35.6, 1.6], [40, 5], [45, 8.3], [49, 9.2], [53.4, 7.5], [56.3, 0.4]],
    n = [8, 12, 20][tier],
    shades = [green, teal, rgb('2d6055'), rgb('1b4038')];
  const at = ([y, r], i, shift) => {
    const a = (2 * Math.PI * (i + shift)) / n;
    return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  };
  const tri = (a, b, c, color) => {
    const m = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3);
    const cross = (p, q, r) => {
      const u = q.map((v, k) => v - p[k]),
        v = r.map((w, k) => w - p[k]);
      return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    };
    let p = [a, b, c],
      q = cross(a, b, c);
    if (q[0] * (m[0] - cx) + q[2] * (m[2] - cz) + q[1] * (m[1] - 47) < 0) {
      p = [a, c, b];
      q = q.map((v) => -v);
    }
    const len = Math.hypot(...q);
    out.addTriangle('glass', REF, p, q.map((v) => v / len), [[0.5, 0], [0, 1], [1, 1]], color);
  };
  for (let r = 0; r + 1 < profile.length; r++)
    for (let i = 0; i < n; i++) {
      const s = (r % 2) / 2,
        t = ((r + 1) % 2) / 2,
        k = t - s > 0 ? 0 : 1;
      const [a, b] = [at(profile[r], i, s), at(profile[r], i + 1, s)],
        [c, d] = [at(profile[r + 1], i + k, t), at(profile[r + 1], i + k + 1, t)];
      // Staggered rows make the triangular glass net.
      if (k === 0) {
        tri(a, b, c, shades[(i + r) % 4]);
        tri(b, c, d, shades[(i * 3 + r) % 4]);
      } else {
        const e = at(profile[r + 1], i, t);
        tri(a, b, c, shades[(i + r) % 4]);
        tri(a, e, c, shades[(i * 3 + r) % 4]);
      }
    }
  abox(out, 'wall', [cx - inner, 56.4, cz - inner], [cx + inner, 58.2, cz + inner], tile);
  // Round foot building under the pillars.
  const m = [10, 16, 28][tier],
    ring = Array.from({ length: m }, (_, i) => [cx + 11.1 * Math.cos((2 * Math.PI * i) / m), cz + 11.1 * Math.sin((2 * Math.PI * i) / m)]);
  ring.forEach((p, i) => {
    const F = wallFace(ring[(i + 1) % m], p);
    pane(out, 'wall', F, 0, F.length, DEEP, 4.4, tan, 0);
    pane(out, 'glass', F, 0, F.length, 0.9, 2.9, green, 0.05);
    const t = [[cx, cz], ring[(i + 1) % m], p];
    out.addTriangle('roof', REF, t.map(([x, z]) => [x, 4.4, z]), [0, 1, 0], t, roofing);
  });
}

function build(out, tier) {
  halls(out, tier);
  portal(out, tier);
  wings(out, tier);
  tower(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = buildStreet;
