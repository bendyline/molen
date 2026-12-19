/** Two unequal arc canopies, blue athletics bowl and the torch at the north end. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.92 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.85 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.5, roughness: 0.58 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.47, roughness: 0.55 },
  color: {
    localRef: 'palette:#ffffff',
    name: 'athletics track, grass and seat colors',
    slot: 'foundation',
    metallic: 0,
    roughness: 0.89,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'stadium concourse glazing',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.35,
  },
};
const tau = Math.PI * 2;
const pale = [0.79, 0.8, 0.77],
  roof = [0.73, 0.75, 0.74],
  gray = [0.61, 0.64, 0.64];
const stone = [0.67, 0.67, 0.62],
  blue = [0.25, 0.45, 0.6],
  glazing = [0.32, 0.43, 0.45];
const grass = [0.29, 0.48, 0.28],
  track = [0.58, 0.27, 0.24],
  white = [0.84, 0.82, 0.72];
const tint = (c, f) => c.map((v) => v * f);
const mix = (a, b, f) => a + (b - a) * f;
const p = (a, x, z, y) => [x * Math.cos(a), y, z * Math.sin(a)];

function sheet(out, slot, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const q = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  if (q.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      q,
      normalFor(...q),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function band(out, slot, a, b, inside, outside, dir, color) {
  sheet(out, slot, [inside(a), inside(b), outside(b), outside(a)], dir, color);
}
function bowl(out, tier) {
  const count = [24, 48, 80][tier],
    rows = [1, 5, 11][tier];
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count,
      b = ((i + 1) * tau) / count,
      c = (a + b) / 2;
    const dir = [Math.cos(c), 0, Math.sin(c)];
    const high = (d) => 16.0 + 5.0 * Math.abs(Math.cos(d));
    const color = tint(glazing, 0.9 + 0.036 * (i % 5));
    band(
      out,
      'base',
      a,
      b,
      (d) => p(d, 135, 136, 0),
      (d) => p(d, 135, 136, 1.32),
      dir,
      stone,
    );
    band(
      out,
      'base',
      a,
      b,
      (d) => p(d, 135, 136, 1.32),
      (d) => p(d, 126, 130, 4.82),
      [0, 1, 0],
      pale,
    );
    band(
      out,
      'glass',
      a,
      b,
      (d) => p(d, 126, 130, 4.82),
      (d) => p(d, 123, 126, high(d) - 0.47),
      dir,
      color,
    );
    band(
      out,
      'wall',
      a,
      b,
      (d) => p(d, 123, 126, high(d) - 0.47),
      (d) => p(d, 123.66, 126.7, high(d)),
      dir,
      pale,
    );
    const seats = (d, f, back) =>
      p(d, mix(55, 122, f), mix(96, 124, f), mix(2.48, high(d) - 0.43, f) + (back ? 0.34 : 0));
    for (let r = 0; r < rows; r++) {
      const f = r / rows,
        g = (r + 1) / rows;
      band(
        out,
        'color',
        a,
        b,
        (d) => seats(d, f, true),
        (d) => seats(d, g, false),
        [0, 1, 0],
        tint(blue, 0.88 + 0.033 * ((i + 2 * r) % 5)),
      );
      if (tier > 0)
        band(
          out,
          'wall',
          a,
          b,
          (d) => seats(d, f, false),
          (d) => seats(d, f, true),
          dir.map((v) => -v),
          stone,
        );
    }
  }
}
function arenaField(out, tier) {
  const divisions = [9, 17, 31][tier],
    y = 2.1;
  box(out, 'color', [-49.4, 1.2, -92], [49.4, y, 92], grass);
  function deck(x0, x1, z0, z1, height, c) {
    sheet(
      out,
      'color',
      [
        [x0, height, z0],
        [x1, height, z0],
        [x1, height, z1],
        [x0, height, z1],
      ],
      [0, 1, 0],
      c,
    );
  }
  for (const side of [-1, 1]) {
    const arc = (a, r, h) => [r * Math.cos(a), h, side * (42.2 + r * Math.sin(a))];
    deck(side * 36.7, side * 47.1, -42.2, 42.2, y + 0.02, track);
    for (let i = 0; i < divisions; i++) {
      const a = (i * Math.PI) / divisions,
        b = ((i + 1) * Math.PI) / divisions;
      band(
        out,
        'color',
        a,
        b,
        (d) => arc(d, 36.7, y + 0.02),
        (d) => arc(d, 47.1, y + 0.02),
        [0, 1, 0],
        track,
      );
      if (tier === 2)
        for (let lane = 1; lane <= 8; lane++) {
          const r = 36.7 + 1.22 * lane;
          band(
            out,
            'color',
            a,
            b,
            (d) => arc(d, r, y + 0.04),
            (d) => arc(d, r + 0.08, y + 0.04),
            [0, 1, 0],
            white,
          );
        }
    }
    if (tier > 0) {
      for (let lane = 1; lane <= (tier === 1 ? 2 : 8); lane++) {
        const x = side * (36.7 + 1.22 * lane * (tier === 1 ? 3 : 1));
        deck(x, x + side * 0.08, -42.2, 42.2, y + 0.04, white);
      }
    }
  }
  if (tier > 0) {
    for (const x of [-34, 33.88]) deck(x, x + 0.12, -52.5, 52.5, y + 0.057, white);
    for (const z of [-52.5, 0, 52.38]) deck(-34, 34, z, z + 0.12, y + 0.057, white);
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24,
        b = ((i + 1) * tau) / 24;
      band(
        out,
        'color',
        a,
        b,
        (d) => p(d, 9.15, 9.15, y + 0.055),
        (d) => p(d, 9.28, 9.28, y + 0.055),
        [0, 1, 0],
        white,
      );
    }
  }
}
function crescent(out, west, tier) {
  const begin = west ? 1.7 : -1.37,
    end = west ? 4.6 : 1.31;
  const count = (west ? [13, 28, 57] : [10, 22, 46])[tier];
  const across = [2, 4, 7][tier];
  const f = (d) => (d - begin) / (end - begin);
  const pos = (d, u) => {
    const t = f(d);
    const aperture = Math.sin(Math.PI * t);
    const rx = mix(139, 139 - (25 + 28 * aperture), u);
    const rz = mix(139, 139 - (10 + 17 * aperture), u);
    const elevation = west ? mix(23.1, 51.5, t) : 24.0 + 5.4 * aperture;
    return p(d, rx, rz, elevation + 1.32 * Math.sin(u * Math.PI) + 1.5 * u * (west ? t : aperture));
  };
  for (let i = 0; i < count; i++) {
    const a = mix(begin, end, i / count),
      b = mix(begin, end, (i + 1) / count),
      c = (a + b) / 2;
    const dir = [Math.cos(c), 0, Math.sin(c)];
    for (let j = 0; j < across; j++) {
      const u = j / across,
        v = (j + 1) / across;
      band(
        out,
        'roof',
        a,
        b,
        (d) => pos(d, u),
        (d) => pos(d, v),
        [0, 1, 0],
        tint(roof, 0.94 + 0.028 * ((i + j) % 4)),
      );
      if (tier > 0 && j === 0)
        band(
          out,
          'trim',
          a,
          b,
          (d) => pos(d, u).map((x, k) => (k === 1 ? x - 0.94 : x)),
          (d) => pos(d, u),
          dir,
          gray,
        );
    }
    if (tier === 0 || i % 2 === 0) {
      const [x, y, z] = pos(c, 0.05);
      const [u, v, w] = pos(c, 0.64);
      const spacing = tier === 0 ? 4 : tier === 1 ? 2 : 1;
      if (i % spacing === 0) {
        const col = p(c, 126.8, 129.2, 4.03),
          fork = p(c, 132, 133.8, Math.max(18.4, y - 9.2));
        if (tier === 0) tube(out, 'trim', col, [x, y - 0.08, z], 0.88, gray, 4);
        else {
          tube(out, 'trim', col, fork, 0.97, gray, 5);
          tube(out, 'trim', fork, [x, y - 0.08, z], 0.74, gray, 5);
          tube(out, 'trim', fork, [u, v - 0.18, w], 0.62, gray, 5);
        }
      }
    }
  }
}
function torch(out, tier) {
  const x = -47,
    z = -142;
  box(out, 'base', [x - 6.1, 0, z - 5.2], [x + 6.1, 1.16, z + 5.2], stone);
  const tower = [
    [1.12, 3.2, 3.2, 'wall', pale],
    [8, 2.54, 2.54, 'wall', pale],
    [32, 1.98, 1.98, 'trim', gray],
    [45.3, 2.21, 2.21, 'trim', gray],
    [46.3, 3.17, 3.17, 'trim', pale],
    [49.15, 3.88, 3.88, 'glass', glazing],
    [50.8, 3.85, 3.85, 'trim', gray],
    [52.0, 2.67, 2.67, 'trim', pale],
    [54.43, 2.09, 2.09, 'trim', pale],
    [56, 2.17, 2.17, 'trim', [0.63, 0.58, 0.44]],
  ];
  profile(
    out,
    tier === 0 ? [tower[0], tower[2], tower[4], tower[7], tower[9]] : tower,
    [6, 11, 22][tier],
    [x, z],
  );
}
function build(out, tier) {
  arenaField(out, tier);
  bowl(out, tier);
  crescent(out, true, tier);
  crescent(out, false, tier);
  torch(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2));
