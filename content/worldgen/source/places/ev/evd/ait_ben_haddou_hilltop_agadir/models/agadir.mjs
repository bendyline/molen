import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: 0.98 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.98 },
  timber: { slot: 'roof', graph: 'wood_plain', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83, metallic: 0.35 },
};
const p = palette({
  earth: 'bc9180',
  earthDark: 'a67d69',
  earthLight: 'cba08a',
  stone: 'b79a88',
  stone2: 'ab8b7c',
  stone3: 'a58171',
  wood: '696051',
  metal: '868b85',
});
const base = -1.1;
const rand = (n) => {
  const a = Math.sin(n * 37.172 + 11.13) * 43758.5453;
  return a - Math.floor(a);
};
function edge(a, b) {
  const d = [b[0] - a[0], b[1] - a[1]],
    l = Math.hypot(...d),
    u = d.map((v) => v / l),
    n = [-u[1], u[0]];
  return {
    l,
    u,
    n,
    at: (s, y, t = 0) => [a[0] + u[0] * s + n[0] * t, y, a[1] + u[1] * s + n[1] * t],
  };
}
function pane(out, slot, e, a, b, y0, y1, d, c) {
  if (b - a > 1e-6 && y1 - y0 > 1e-6) {
    const points = [e.at(a, y0, d), e.at(b, y0, d), e.at(b, y1, d), e.at(a, y1, d)],
      normal = [e.n[0], 0, e.n[1]];
    if (slot === 'rubble')
      out.addQuad(
        slot,
        'metric:uv',
        points,
        normal,
        [
          [a * 2, y0 * 2],
          [b * 2, y0 * 2],
          [b * 2, y1 * 2],
          [a * 2, y1 * 2],
        ],
        c,
      );
    else face(out, slot, points, normal, c);
  }
}
function section(out, e, a, b, h0, h1, t, slot, c, holes = []) {
  const xs = [
    a,
    b,
    ...holes.flatMap((h) => [h.x - h.w / 2, h.x + h.w / 2]).filter((v) => v > a && v < b),
  ].sort((a, b) => a - b);
  for (let i = 1; i < xs.length; i++) {
    const lo = xs[i - 1],
      hi = xs[i],
      m = (lo + hi) / 2,
      ha = h0 + ((h1 - h0) * (lo - a)) / (b - a),
      hb = h0 + ((h1 - h0) * (hi - a)) / (b - a),
      cuts = holes.filter((h) => m > h.x - h.w / 2 && m < h.x + h.w / 2).sort((a, b) => a.y - b.y);
    for (const d of [0, -t]) {
      let y = base;
      for (const h of cuts) {
        pane(out, slot, e, lo, hi, y, h.y, d, c);
        y = h.y + h.h;
      }
      face(
        out,
        slot,
        [e.at(lo, y, d), e.at(hi, y, d), e.at(hi, hb, d), e.at(lo, ha, d)],
        [e.n[0] * (d === 0 ? 1 : -1), 0, e.n[1] * (d === 0 ? 1 : -1)],
        c,
      );
    }
    face(
      out,
      slot,
      [e.at(lo, ha, 0), e.at(hi, hb, 0), e.at(hi, hb, -t), e.at(lo, ha, -t)],
      [0, 1, 0],
      p.earthLight,
    );
  }
  for (const [s, h] of [
    [a, h0],
    [b, h1],
  ])
    face(
      out,
      slot,
      [e.at(s, base, 0), e.at(s, base, -t), e.at(s, h, -t), e.at(s, h, 0)],
      [e.u[0] * (s === a ? -1 : 1), 0, e.u[1] * (s === a ? -1 : 1)],
      c,
    );
  for (const h of holes) {
    const x = h.x - h.w / 2,
      z = h.x + h.w / 2,
      y = h.y,
      v = h.y + h.h;
    for (const [s, sgn] of [
      [x, 1],
      [z, -1],
    ])
      face(
        out,
        slot,
        [e.at(s, y, 0), e.at(s, y, -t), e.at(s, v, -t), e.at(s, v, 0)],
        [e.u[0] * sgn, 0, e.u[1] * sgn],
        p.earthDark,
      );
    for (const [yy, sgn] of [
      [y, 1],
      [v, -1],
    ])
      face(
        out,
        slot,
        [e.at(x, yy, 0), e.at(z, yy, 0), e.at(z, yy, -t), e.at(x, yy, -t)],
        [0, sgn, 0],
        p.earthDark,
      );
  }
}
function wall(out, a, b, profile, lod, holes = [], seed = 1) {
  const e = edge(a, b),
    t = 0.56;
  for (let i = 1; i < profile.length; i++) {
    const [s0, h0] = profile[i - 1],
      [s1, h1] = profile[i];
    section(
      out,
      e,
      s0,
      s1,
      h0,
      h1,
      t,
      'earth',
      p.earth,
      holes.filter((h) => h.x - h.w / 2 >= s0 - 1e-5 && h.x + h.w / 2 <= s1 + 1e-5),
    );
  }
  // Exposed rubble base follows the surviving wall, with a ragged upper edge.
  const count = lod === 0 ? 3 : lod === 1 ? 7 : 18;
  for (let i = 0; i < count; i++) {
    const a = (e.l * i) / count,
      b = (e.l * (i + 1)) / count,
      cap = 1.55 + 0.32 * rand(seed + i);
    pane(out, 'rubble', e, a, b, base, cap, 0.018, p.stone);
  }
  return e;
}
function rock(out, x, y, z, rx, ry, rz, seed) {
  const n = 5,
    lower = [],
    upper = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      r = 0.85 + 0.2 * rand(seed + i);
    lower.push([x + Math.cos(a) * rx * r, y - ry * 0.35, z + Math.sin(a) * rz * r]);
    upper.push([
      x + Math.cos(a + 0.12) * rx * r * 0.65,
      y + ry * (0.65 + 0.22 * rand(seed + 11 + i)),
      z + Math.sin(a + 0.12) * rz * r * 0.65,
    ]);
  }
  for (let i = 0; i < n; i++)
    face(
      out,
      'stone',
      [lower[i], lower[(i + 1) % n], upper[(i + 1) % n], upper[i]],
      [Math.cos((i / n) * Math.PI * 2), 0.1, Math.sin((i / n) * Math.PI * 2)],
      [p.stone, p.stone2, p.stone3][seed % 3],
    );
  face(out, 'stone', upper, [0, 1, 0], p.stone);
}
function build(out, lod) {
  // The surviving southeast wall has two slit openings. The west half has collapsed.
  const front = wall(
    out,
    [-3.15, 3.06],
    [3.66, 3.06],
    [
      [0, 0.98],
      [0.32, 1.28],
      [0.7, 1.15],
      [0.98, 1.72],
      [1.17, 1.57],
      [1.3, 2.07],
      [1.62, 1.78],
      [1.92, 1.67],
      [2.19, 2.0],
      [2.45, 2.08],
      [2.52, 4.22],
      [2.69, 4.26],
      [2.76, 5.59],
      [3.2, 5.63],
      [6.12, 5.48],
      [6.16, 5.12],
      [6.38, 5.02],
      [6.41, 4.54],
      [6.81, 4.45],
    ],
    lod,
    [
      { x: 3.86, y: 3.62, w: 0.24, h: 0.62 },
      { x: 5.25, y: 3.57, w: 0.25, h: 0.65 },
    ],
    11,
  );
  wall(
    out,
    [3.66, 3.06],
    [3.66, -1.54],
    [
      [0, 4.45],
      [0.45, 4.2],
      [0.9, 4.55],
      [2.1, 4.76],
      [3.2, 5.0],
      [4.6, 5.12],
    ],
    lod,
    [],
    30,
  );
  wall(
    out,
    [3.66, -1.54],
    [5.97, -1.54],
    [
      [0, 5.12],
      [0.55, 3.9],
      [1.25, 3.2],
      [2.31, 2.3],
    ],
    lod,
    [],
    60,
  );
  wall(
    out,
    [5.97, -1.54],
    [5.97, -4.33],
    [
      [0, 2.3],
      [1.2, 2.8],
      [1.8, 2.05],
      [2.79, 2.7],
    ],
    lod,
    [],
    80,
  );
  wall(
    out,
    [5.97, -4.33],
    [2.64, -4.33],
    [
      [0, 2.7],
      [0.9, 2.18],
      [1.7, 3.7],
      [2.4, 4.32],
      [3.33, 4.45],
    ],
    lod,
    [],
    100,
  );
  wall(
    out,
    [2.64, -4.33],
    [2.64, -3.07],
    [
      [0, 4.45],
      [1.26, 4.9],
    ],
    lod,
    [],
    120,
  );
  wall(
    out,
    [2.64, -3.07],
    [-3.15, -3.07],
    [
      [0, 4.9],
      [1.2, 4.82],
      [2.5, 4.3],
      [3.3, 3.6],
      [4.4, 3.8],
      [5.79, 4.05],
    ],
    lod,
    [],
    140,
  );
  wall(
    out,
    [-3.15, -3.07],
    [-3.15, 3.06],
    [
      [0, 4.05],
      [0.37, 4.17],
      [0.43, 4.48],
      [0.91, 4.39],
      [1.03, 4.01],
      [1.4, 4.13],
      [1.52, 3.75],
      [2.1, 3.62],
      [2.14, 3.27],
      [2.66, 3.42],
      [2.7, 3.06],
      [3.15, 2.98],
      [3.21, 2.51],
      [3.6, 2.62],
      [3.9, 2.19],
      [4.15, 2.36],
      [4.4, 1.83],
      [4.9, 1.92],
      [5.02, 1.41],
      [5.6, 1.52],
      [5.65, 1.03],
      [6.13, 0.98],
    ],
    lod,
    [],
    160,
  );
  // A small roof remnant and exposed timber span survive behind the tall wall.
  box(out, 'earth', [-0.33, 4.65, -2.6], [3.1, 4.86, 2.48], p.earthDark);
  box(out, 'earth', [-0.6, 5.52, 2.96], [2.98, 5.66, 3.18], p.earthLight);
  const beamCount = lod === 0 ? 2 : lod === 1 ? 3 : 5;
  for (let i = 0; i < beamCount; i++) {
    const z = -2.5 + (4.8 * i) / (beamCount - 1);
    beam(
      out,
      'timber',
      [-2.6 + 0.2 * rand(i), 4.53, z],
      [3.26, 4.57, z + 0.12 * rand(i + 3)],
      0.09,
      0.12,
      p.wood,
    );
  }
  beam(out, 'timber', [-2.6, 1.8, 2.3], [-0.45, 4.5, 2.2], 0.1, 0.1, p.wood);
  // No invented complete roof or visitor interior is supplied; the breached volume is open.
  const rubble = lod === 0 ? 10 : lod === 1 ? 30 : lod === 2 ? 75 : 135;
  for (let i = 0; i < rubble; i++) {
    const x = -2.75 + 2.8 * rand(i + 333),
      z = -2.6 + 5.3 * rand(i + 777),
      y = 0.14 + (1 - Math.min(1, (x + 2.75) / 2.8)) * 0.52;
    rock(
      out,
      x,
      y,
      z,
      0.16 + 0.24 * rand(i + 21),
      0.13 + 0.21 * rand(i + 100),
      0.15 + 0.22 * rand(i + 150),
      i,
    );
  }
  if (lod >= 1) {
    for (let i = 0; i < (lod === 1 ? 18 : 45); i++)
      rock(
        out,
        -3 + 2.8 * rand(i + 55),
        0.05 + 0.5 * rand(i + 18),
        2.75 + 0.42 * rand(i + 21),
        0.16 + 0.14 * rand(i),
        0.13 + 0.1 * rand(i + 2),
        0.14 + 0.15 * rand(i + 11),
        i + 45,
      );
    // Temporary gray safety barriers visible in the 2025 ordinary reference.
    for (const k of [0, 1]) {
      const a = [-0.2 + k * 1.7, 0.35, 3.22],
        b = [1.45 + k * 1.7, 0.4, 3.22];
      for (const dy of [0, 1.05])
        beam(out, 'metal', [a[0], a[1] + dy, a[2]], [b[0], b[1] + dy, b[2]], 0.035, 0.035, p.metal);
      for (let j = 0; j <= 8; j++) {
        const x = a[0] + ((b[0] - a[0]) * j) / 8;
        beam(out, 'metal', [x, a[1], 3.22], [x, a[1] + 1.05, 3.22], 0.018, 0.018, p.metal);
      }
    }
  }
  if (lod >= 2) {
    for (let i = 0; i < 16; i++) {
      const x = -0.32 + (3.35 * i) / 15;
      beam(out, 'timber', [x, 4.86, 2.3], [x, 4.88, 2.82], 0.025, 0.025, p.wood);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
