/**
 * San Diego Convention Center over its mapped outline: the first building with the Sails
 * Pavilion between concrete fins, and the longer eastern hall with its barrel-vaulted glass.
 * +X runs northwest along Harbor Drive, +Z faces the street, -Z the bay.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.74, metallic: 0.05 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.9, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Green glazing',
    roughness: 0.22,
    metallic: 0.12,
  },
};
const LAYERS = ['base', 'wall', 'roof', 'membrane', 'glass', 'trim'];
const stone = rgb('c3b9ac'),
  stoneDark = rgb('b0a79b'),
  deck = rgb('c9bfb2'),
  paving = rgb('c4a99b'),
  white = rgb('eceae4'),
  darkRoof = rgb('75787a'),
  tanRoof = rgb('a39888'),
  vaultRoof = rgb('dfe1df'),
  sail = rgb('f0f0ec'),
  shade = rgb('39403f'),
  planting = rgb('74825a'),
  greens = ['486f6a', '587f79', '3b5e59', '6d918b'].map((c) => rgb(c));
const lerp = (a, b, t) => a + (b - a) * t;

const FOOT = -2.8;
/** Terrace level toward the bay, and the fascia over the street doors. */
const TERRACE = 8.8;
const FASCIA = 5.9;
/** Roof edge of the eastern hall. */
const EAVES = 19.5;

/** Mapped outline of the eastern hall, meters in the building frame. */
const EAST = [
  [35.4, 61],
  [-207.7, 61],
  [-207.9, 51.9],
  [-216, 51.5],
  [-216.3, 42.2],
  [-222.6, 42.5],
  [-231.1, 31],
  [-245, 12.3],
  [-275.7, -29.2],
  [-271.7, -32.2],
  [-269.8, -33.6],
  [-276.8, -43.6],
  [-276.5, -46.3],
  [-247.6, -90.3],
  [-227.4, -89.2],
  [-17.9, -76.7],
  [-17.2, -93.4],
  [48.3, -89.8],
  [41.5, -79.3],
  [48.1, -79.8],
  [51.8, -77.4],
  [53.4, -74.3],
  [53.7, 64.4],
  [42.9, 65.2],
  [37, 64.5],
];
/** Mapped outline of the bay terraces and the northwest end of the first building. */
const WEST = [
  [53.4, -74.3],
  [63.3, -87],
  [71.5, -95.8],
  [80.4, -103.7],
  [88.1, -110.4],
  [99.4, -117.6],
  [100.9, -123.1],
  [130.7, -124.4],
  [129.4, -117.1],
  [144.6, -118.3],
  [166.5, -119.1],
  [184.9, -120],
  [201.7, -119.4],
  [230, -118.4],
  [282.2, -71.4],
  [344.5, -13.9],
  [317.8, 15.9],
  [308.9, 7.9],
  [287.8, 31],
  [282.7, 31.1],
  [284.1, 53.9],
  [60, 63.7],
  [53.7, 64.4],
];
/** The first building stands 2.5 degrees off the later hall: its own frame, u along, w to the street. */
const TURN = 0.0437;
const W = (u, w) => [60 + u * Math.cos(TURN) + w * Math.sin(TURN), w * Math.cos(TURN) - u * Math.sin(TURN)];
const PITCH = 18.35;
const FINS = Array.from({ length: 13 }, (_, i) => 1.6 + PITCH * i);

function make(out, detail) {
  const fine = detail === 2;
  const box = (slot, x0, y0, z0, x1, y1, z1, color, bottom = false) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
  const panel = (slot, F, u0, u1, y0, y1, d, color) =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  /** Sweeps a [distance, height] profile along a wall, lowest point first. */
  const sweep = (slot, F, u0, u1, profile, color) => {
    for (let i = 0; i + 1 < profile.length; i++) {
      const [p, q] = [profile[i], profile[i + 1]];
      quad4(out, slot, F.P(u0, p[1], p[0]), F.P(u1, p[1], p[0]), F.P(u1, q[1], q[0]), F.P(u0, q[1], q[0]), color(i));
    }
  };
  const arc = (d, y, rd, ry, from, to, steps) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
      return [d + rd * Math.cos(a), y + ry * Math.sin(a)];
    });
  /** Glass barrel with white ribs. */
  const barrel = (F, u0, u1, profile, ribs, seed) => {
    const n = fine ? Math.max(1, Math.round((u1 - u0) / 6)) : 1;
    for (let k = 0; k < n; k++)
      sweep('glass', F, lerp(u0, u1, k / n), lerp(u0, u1, (k + 1) / n), profile, (i) => greens[(i + k * 3 + seed) % 4]);
    if (!ribs) return;
    const count = Math.max(1, Math.round((u1 - u0) / ribs));
    const proud = profile.map(([d, y], i) => {
      const [a, b] = [profile[Math.max(0, i - 1)], profile[Math.min(profile.length - 1, i + 1)]];
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const l = Math.hypot(dx, dy);
      return [d + (dy / l) * 0.14, y - (dx / l) * 0.14];
    });
    for (let k = 0; k <= count; k++) {
      const u = lerp(u0 + 0.15, u1 - 0.15, k / count);
      sweep('trim', F, u - 0.14, u + 0.14, proud, () => white);
    }
  };
  /** Closes the end of a barrel; `side` is -1 for the low-u end. */
  const barrelEnd = (slot, F, u, profile, back, side, color) => {
    const pts = [...profile.map(([d, y]) => F.P(u, y, d)), F.P(u, profile.at(-1)[1], back), F.P(u, profile[0][1], back)];
    fan(out, slot, side < 0 ? pts : pts.reverse(), color);
  };
  const roundWindow = (F, u, y, r, d) => {
    const n = fine ? 20 : 10;
    const ring = (q, e) => Array.from({ length: n }, (_, k) => F.P(u + q * Math.cos((k * 2 * Math.PI) / n), y + q * Math.sin((k * 2 * Math.PI) / n), e));
    fan(out, 'glass', ring(r, d), greens[2]);
    if (!fine) return;
    for (const f of [-0.42, 0, 0.42]) {
      const half = r * Math.sqrt(1 - f * f);
      panel('trim', F, u - half, u + half, y + f * r - 0.09, y + f * r + 0.09, d + 0.05, white);
    }
    for (const f of [-0.3, 0.3]) {
      const half = r * Math.sqrt(1 - f * f);
      panel('trim', F, u + f * r - 0.12, u + f * r + 0.12, y - half, y + half, d + 0.08, white);
    }
  };

  // ---------------------------------------------------------------- eastern hall
  // Ground floor, with the terrace level behind the street front.
  extrude(out, 'wall', EAST, FOOT, FASCIA, stone, { topSlot: 'roof', topColor: deck });
  const podium = [
    [50, 48],
    [-216.1, 48],
    ...EAST.slice(4, 16),
    [-17.2, -93.4],
    [48.3, -89.8],
    [41.5, -79.3],
    [48.1, -79.8],
    [51.8, -77.4],
    [53.4, -74.3],
    [53.5, 48],
  ];
  extrude(out, 'wall', podium, FASCIA - 0.2, TERRACE, stone, { topSlot: 'roof', topColor: deck });
  // Hall above the terrace level. Its bay side runs parallel to the mapped terrace edge.
  const bay = (x) => -78.6 + (x + 239) * 0.0495;
  const HALL = [
    [24, 48],
    [-213.5, 48],
    [-253, -12],
    [-251, -60],
    [-248.5, -88.5],
    [-239, -88.2],
    [-239, bay(-239)],
    [24, bay(24)],
  ];
  const inner = [
    [-26, 21],
    [-224, 12.5],
    [-226, -40],
    [-40, -31.5],
    [-26, -30.5],
  ];
  extrude(out, 'wall', HALL, TERRACE - 0.2, EAVES, stone, {
    topSlot: 'roof',
    topColor: darkRoof,
    holes: detail > 0 ? [inner] : [],
  });
  if (detail > 0) {
    // Sunken middle of the roof with its rows of plant boxes.
    extrude(out, 'roof', inner, EAVES - 1.7, EAVES - 1.6, darkRoof);
    const rows = [
      [-218, -205, 6.5, 11.5],
      [-200, -181, 8, 13],
      [-172, -163, 11, 15],
      [-156, -141, 9, 14.5],
      [-127, -116, 13.5, 17],
      [-101, -86, 12.5, 18.5],
      [-77, -62, 13, 19],
      [-55, -40, 15, 20],
      [-218, -205, -39, -33.5],
      [-201, -187, -39, -34.5],
      [-176, -159, -38, -32],
      [-154, -138, -36, -29.5],
      [-123, -110, -35, -28.5],
      [-99, -83, -32.5, -26],
      [-76, -61, -31, -19.5],
      [-222.5, -216.5, -33, -15],
    ];
    for (const [x0, x1, z0, z1] of rows.filter((_, i) => fine || i % 2 === 0))
      box('roof', x0, EAVES - 1.7, z0, x1, EAVES + 1.1, z1, vaultRoof);
  }
  // White barrel roof over the ballroom at the northwest end of the hall.
  {
    const F = facade([-41, 45], [1, 0]);
    const steps = detail === 0 ? 6 : 12;
    const profile = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      return [-96 * t, EAVES + 0.05 + 5.6 * Math.sin(Math.PI * t)];
    });
    sweep('roof', F, 0, 80, profile, () => vaultRoof);
    for (const [u, side] of [
      [0, -1],
      [80, 1],
    ]) {
      const pts = profile.map(([d, y]) => F.P(u, y, d));
      const low = F.P(u, EAVES - 0.4, -48);
      for (let i = 0; i + 1 < pts.length; i++)
        if (side < 0) tri(out, 'wall', pts[i], pts[i + 1], low, stone);
        else tri(out, 'wall', pts[i + 1], pts[i], low, stone);
    }
    // The last strip of the hall under the barrel.
    extrude(
      out,
      'wall',
      [
        [24, 46],
        [39.2, 46],
        [39.2, -52],
        [24, -52],
      ],
      TERRACE - 0.2,
      EAVES + 0.1,
      stone,
      { topSlot: 'roof', topColor: vaultRoof },
    );
    const G = wallFace([39.2, 46], [39.2, -52]);
    if (detail > 0) panel('glass', G, 28, 72, 12, 17, 0.06, greens[2]);
  }
  // Street front: doors, fascia, the lower barrel between piers, windows and the upper barrel.
  const street = facade([-207.7, 61], [1, 0]);
  const at = (x) => x + 207.7;
  const PIERS = [-207.7, -172.5, -154, -135.8, -117.6, -99.4, -81.2, -63, -44.8, -26.5, 15.5];
  const lower = arc(-5.2, 8.9, 3.5, 3.4, -52, detail === 0 ? 100 : 112, detail === 0 ? 3 : fine ? 7 : 4);
  const upper = arc(-13.2, 14.9, 5.2, 4.9, 0, 92, detail === 0 ? 2 : fine ? 5 : 3);
  panel('glass', street, 0.6, at(34.6), 0.1, 3.7, 0.05, greens[2]);
  if (detail > 0) {
    panel('trim', street, 0.6, at(34.6), 2.5, 3, 0.1, white);
    for (let u = 0.6; u < at(34.6); u += fine ? 3.06 : 9.18) panel('trim', street, u, u + 0.28, 0.1, 3.7, 0.14, white);
  }
  for (let i = 0; i + 1 < PIERS.length; i++)
    barrel(street, at(PIERS[i]) + (i ? 1.2 : 0.4), at(PIERS[i + 1]) - 1.2, lower, detail === 2 ? 2.6 : 0, i);
  for (const [i, x] of PIERS.entries())
    if (detail > 0 || i % 5 === 0) fbox(out, 'wall', street, at(x) - (i ? 1.3 : 0), at(x) + 1.3, FOOT, 12.8, -13.2, i ? 0.35 : 0.2, stone);
  barrelEnd('wall', street, 0.45, lower, -9, -1, stone);
  if (detail > 0) panel('glass', facade([-207.7, 48], [1, 0]), 3, 226, 12.6, 14.2, 0.07, greens[2]);
  fbox(out, 'wall', street, at(-216), at(22), 14.5, 14.95, -13.2, -7.8, stoneDark, { bottom: true });
  barrel(street, at(-215.6), at(22), upper, fine ? 2.9 : 0, 1);
  barrelEnd('wall', street, at(-215.6), upper, -13.4, -1, stone);
  barrelEnd('wall', street, at(22), upper, -13.4, 1, stone);
  // Southeast ends of both barrels with their round windows.
  {
    const F = wallFace([-216.2, 47.8], [-216.2, 61]);
    fbox(out, 'wall', F, 0, 6.2, TERRACE - 0.2, EAVES, -3, 0, stone);
    if (detail > 0) roundWindow(F, 3.1, 15.6, 2.85, 0.07);
    const G = wallFace([-207.95, 51.9], [-207.95, 61]);
    if (detail > 0) roundWindow(G, 4.6, 9.1, 2.9, 0.09);
    if (detail > 0) panel('glass', G, 0.6, 8.4, 1.2, 3.8, 0.09, greens[2]);
  }
  // Planted ledge in front of the lower barrel.
  if (detail > 0) panel('trim', street, 0.6, at(16), FASCIA - 0.1, FASCIA + 0.75, -0.9, planting);
  // White wave canopies over the sidewalk.
  const wave = [
    [0.1, 5.1],
    [1.4, 5.75],
    [2.8, 5.85],
    [4.2, 5.4],
    [5.6, 5.25],
  ];
  const canopy = (F, u0, u1) => {
    const p = fine ? wave : [wave[0], wave[2], wave[4]];
    const back = p.map(([d, y]) => [d, y]).reverse();
    // The top is seen from above: farthest point first.
    sweep('trim', F, u0, u1, back, () => white);
    sweep('trim', F, u0, u1, p.map(([d, y]) => [d, y - 0.3]), () => white);
    panel('trim', F, u0, u1, 4.95, 5.25, 5.6, white);
    for (const [u, s] of [
      [u0, -1],
      [u1, 1],
    ])
      for (let i = 0; i + 1 < p.length; i++) {
        const q = [F.P(u, p[i][1] - 0.3, p[i][0]), F.P(u, p[i + 1][1] - 0.3, p[i + 1][0]), F.P(u, p[i + 1][1], p[i + 1][0]), F.P(u, p[i][1], p[i][0])];
        if (s < 0) q.reverse();
        quad4(out, 'trim', ...q.reverse(), white);
      }
    if (fine)
      for (let u = u0 + 1.3; u < u1; u += 2.6)
        fbox(out, 'trim', F, u - 0.1, u + 0.1, 5.05, 5.98, 1.2, 3.2, white);
  };
  if (detail > 0)
    for (const [a, b] of [
      [-206, -186],
      [-171, -137],
      [-134, -101],
      [-98, -82],
      [-62, -28],
      [-25, -8],
    ])
      canopy(street, at(a), at(b));

  // Bay side: leaning glass band between piers over the terrace, loading openings under it.
  {
    const F = wallFace([24, bay(24)], [-239, bay(-239)]);
    const band = [
      [2.6, TERRACE + 0.1],
      [2.6, TERRACE + 4.4],
      ...arc(-1.2, TERRACE + 4.4, 3.8, EAVES - TERRACE - 4.7, detail === 0 ? 90 : 30, 90, detail === 0 ? 1 : 3).slice(detail === 0 ? 1 : 0),
    ];
    const n = 12;
    for (let k = 0; k < n; k++) {
      const [a, b] = [47 + ((F.length - 47) * k) / n, 47 + ((F.length - 47) * (k + 1)) / n];
      if (detail === 0 && k) continue;
      barrel(F, a + 0.4, detail === 0 ? F.length : b - 0.4, band, fine ? 4.4 : 0, k);
      if (detail > 0) fbox(out, 'wall', F, a - 0.5, a + 0.5, TERRACE, EAVES + 0.25, -1.4, 3.1, stone);
    }
    if (detail > 0) sweep('trim', F, 47, F.length, [[2.8, TERRACE + 2.6], [2.8, TERRACE + 3.1]], () => white);
    // Bay window of the ballroom lobby.
    const bump = [
      [30, -59.5],
      [18, -75],
      [-9, -75.6],
      [-21, bay(-21) - 0.5],
      [-21, -58],
    ];
    extrude(out, 'glass', bump, TERRACE - 0.1, EAVES - 2.4, greens[1], { topSlot: 'glass', topColor: greens[3] });
    if (detail > 0) {
      const r = [bump[0], bump[1], bump[2], bump[3]];
      for (let i = 0; i + 1 < r.length; i++) {
        const G = wallFace(r[i], r[i + 1]);
        for (let u = 0.2; u < G.length; u += fine ? 3 : 9) panel('trim', G, u, u + 0.3, TERRACE, EAVES - 2.4, 0.1, white);
        for (const y of [TERRACE + 3.4, EAVES - 2.75]) panel('trim', G, 0, G.length, y, y + 0.35, 0.13, white);
      }
    }
    const D = wallFace([-17.9, -76.7], [-227.4, -89.2]);
    const docks = detail === 0 ? 1 : 11;
    for (let k = 0; k < docks; k++) {
      const [a, b] = [(D.length * k) / docks, (D.length * (k + 1)) / docks];
      panel('glass', D, a + 1.6, b - 1.6, 0.1, 4.6, 0.06, shade);
    }
    if (detail > 0) panel('trim', D, 0, D.length, TERRACE - 0.35, TERRACE, 0.08, stoneDark);
  }
  // Southeast face: a lower wall on the mapped edge, windows above it and six leaning fins.
  {
    const L = wallFace([-222.6, 42.5], [-275.7, -29.2]);
    const low = 10.6;
    extrude(
      out,
      'wall',
      [
        [-216.2, 47.9],
        [-216.3, 42.2],
        [-222.6, 42.5],
        [-275.7, -29.2],
        [-251.5, -29.2],
      ],
      TERRACE - 0.1,
      low,
      stone,
      { topSlot: 'roof', topColor: deck },
    );
    const U = wallFace([-213.5, 48], [-253, -12]);
    if (detail > 0) {
      panel('glass', U, 3, U.length - 2, low + 0.4, 14, 0.07, greens[2]);
      panel('glass', L, 6, L.length - 4, 1, 4, 0.07, greens[2]);
    }
    for (const z of detail === 0 ? [-4, 14.2, 32.4] : [-4, 5.1, 14.2, 23.3, 32.4, 41.5]) {
      const xo = -222.6 + (z - 42.5) * 0.7406,
        xi = -253 + (z + 12) * 0.6667;
      const blade = (pts, half, slot = 'wall') => {
        const front = pts.map(([x, y]) => [x, y, z + half]),
          rear = pts.map(([x, y]) => [x, y, z - half]);
        fan(out, slot, front, stone);
        fan(out, slot, rear.slice().reverse(), stone);
        for (let i = 0; i < pts.length; i++) {
          const j = (i + 1) % pts.length;
          quad4(out, slot, front[j], front[i], rear[i], rear[j], stone);
        }
      };
      blade(
        [
          [xo - 3.4, 8.2],
          [xi + 1.5, 8.2],
          [xi + 1.5, 21.8],
          [xi - 1, 21.8],
          [xo - 3.4, 9.6],
        ],
        0.55,
      );
      if (detail > 0)
        blade(
          [
            [xo - 6.2, FOOT],
            [xo + 0.6, FOOT],
            [xo + 0.6, 6.6],
            [xo - 0.4, 6.6],
          ],
          0.35,
        );
    }
    // Upper roof edge.
    if (detail > 0)
      for (const [a, b] of [
        [HALL[1], HALL[2]],
        [HALL[2], HALL[3]],
      ]) {
        const F = wallFace(a, b);
        fbox(out, 'wall', F, 0, F.length, EAVES - 0.1, EAVES + 0.7, -0.8, 0.05, stone);
      }
  }
  // Link with its two glass domes and the walled stair tower on the bay side.
  {
    box('wall', 23.8, FASCIA - 0.2, 44, 38, 14.6, 60.6, stone);
    box('wall', 38, TERRACE - 0.2, -78, 52.4, 13, 58, stone);
    const n = fine ? 14 : 8,
      m = fine ? 4 : 2;
    for (const [cx, cz, r, y] of [
      [26.5, 51, 5, 14.5],
      [33.5, 51, 4.4, 14.5],
      [30, 57, 3.6, 12.6],
    ].slice(0, detail === 0 ? 0 : 3))
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const p = (a, b) => {
            const t = (a * 2 * Math.PI) / n,
              s = (b * Math.PI) / 2 / m;
            const q = b === m ? 0 : r * Math.cos(s);
            return [cx + q * Math.cos(t), y + r * Math.sin(s), cz - q * Math.sin(t)];
          };
          const color = greens[(i + j) % 4];
          tri(out, 'glass', p(i, j), p(i + 1, j), p(i + 1, j + 1), color);
          if (j + 1 < m) tri(out, 'glass', p(i, j), p(i + 1, j + 1), p(i, j + 1), color);
        }
    if (detail > 0) {
      const ring = (r) => Array.from({ length: 16 }, (_, k) => [46 + r * Math.cos((k * Math.PI) / 8), -75 + r * Math.sin((k * Math.PI) / 8)]);
      extrude(out, 'wall', ring(5.6), TERRACE - 0.2, 14.4, stone, { topSlot: 'roof', topColor: deck });
    }
  }

  // ---------------------------------------------------------------- first building
  // Bay terraces, the higher deck in front of the pavilion and the grand stair to the marina.
  extrude(out, 'wall', WEST, FOOT, FASCIA, stone, { topSlot: 'roof', topColor: paving });
  const upperDeck = [W(-6.8, 57), W(223, 57), W(223, -74), W(196, -92), W(112, -92), W(104, -84), W(28, -88), W(12, -78), W(-6, -74)];
  extrude(out, 'wall', upperDeck, FASCIA - 0.2, TERRACE, stone, { topSlot: 'roof', topColor: deck });
  if (detail > 0) {
    const edge = [W(196, -92), W(112, -92)];
    const F = wallFace(...edge);
    panel('trim', F, 0, F.length, TERRACE - 0.5, TERRACE, 0.1, planting);
  }
  {
    const n = detail === 0 ? 2 : fine ? 14 : 7;
    for (let i = 0; i < n; i++) {
      const z0 = lerp(-156.5, -118.6, i / n);
      box('base', 144.3, FOOT, z0, 165.4, lerp(-1.7, FASCIA, (i + 1) / n), -118, deck);
    }
    if (detail > 0)
      for (const [x0, x1] of [
        [142.6, 144.4],
        [165.3, 167],
      ])
        box('wall', x0, FOOT, -156.6, x1, FASCIA + 1, -118, stone);
  }
  // Low northwest end and the rounded main volume.
  extrude(
    out,
    'wall',
    [W(222, 36), W(222, -60), [282.2, -71.4], [344.5, -13.9], [317.8, 15.9], [308.9, 7.9], [287.8, 31]],
    FOOT,
    11.2,
    stone,
    { topSlot: 'roof', topColor: tanRoof },
  );
  extrude(out, 'wall', [W(FINS[5], 35.5), W(222.5, 35.5), W(222.5, -57), W(FINS[5], -57)], TERRACE - 0.2, 17.6, stone, {
    topSlot: 'roof',
    topColor: rgb('93a096'),
  });
  {
    const n = detail === 0 ? 5 : 12;
    const drum = Array.from({ length: n + 1 }, (_, k) => {
      const a = Math.PI / 2 - (k * Math.PI) / n;
      return W(231 + 26.8 * Math.cos(a), -13.2 + 26.8 * Math.sin(a));
    });
    extrude(out, 'wall', [W(103, 13.6), ...drum, W(103, -40)], 11, 20.8, stone, { topSlot: 'roof', topColor: tanRoof });
    if (detail > 0) {
      const court = (u0, u1, w0, w1, color) =>
        extrude(out, 'roof', [W(u0, w0), W(u1, w0), W(u1, w1), W(u0, w1)], 17.55, 17.68, color);
      court(182, 220, -56, -41.5, rgb('5f84a4'));
      court(186, 220.5, 15.5, 33, rgb('b25a45'));
    }
  }
  // Fins on both sides, one plane each, with an open truss under the sloping beam.
  const slab = (u, pts, half) => {
    const P = ([w, y], s) => {
      const [x, z] = W(u + s * half, w);
      return [x, y, z];
    };
    const left = pts.map((p) => P(p, -1)),
      right = pts.map((p) => P(p, 1));
    fan(out, 'wall', right, stone);
    fan(out, 'wall', left.slice().reverse(), stone);
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      quad4(out, 'wall', right[j], right[i], left[i], left[j], stone);
    }
  };
  /** Slab of a polygon given as [w, height], in either direction. */
  const plate = (u, half, pts) => {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const [a, b] = [pts[i], pts[(i + 1) % pts.length]];
      area += a[0] * b[1] - b[0] * a[1];
    }
    slab(u, area < 0 ? pts : pts.slice().reverse(), half);
  };
  /** Straight member between two points of the fin plane. */
  const member = (u, half, a, b, t) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [(-(b[1] - a[1]) / l) * (t / 2), ((b[0] - a[0]) / l) * (t / 2)];
    plate(u, half, [
      [a[0] + nx, a[1] + ny],
      [b[0] + nx, b[1] + ny],
      [b[0] - nx, b[1] - ny],
      [a[0] - nx, a[1] - ny],
    ]);
  };
  const FINTOP = 24;
  for (const [i, u] of FINS.entries()) {
    if (detail === 0 && i % 3) continue;
    const half = detail === 0 ? 1.2 : 0.95;
    // s = 1 toward the street, -1 toward the bay.
    for (const s of [1, -1]) {
      const [foot, shoulder, head] = s > 0 ? [64.1, 10.6, 36.6] : [77, TERRACE + 0.6, 54.6];
      const low = s > 0 ? FOOT : FASCIA;
      const rise = (d) => lerp(shoulder, FINTOP, (foot - d) / (foot - head));
      if (detail === 0) {
        plate(u, half, [
          [s * foot, low],
          [s * foot, shoulder],
          [s * head, FINTOP],
          [s * (head - 1.6), low],
        ]);
        continue;
      }
      const sill = 12.8;
      const d0 = foot - ((foot - head) * (sill - shoulder)) / (FINTOP - shoulder);
      plate(u, half, [
        [s * foot, low],
        [s * foot, shoulder],
        [s * d0, sill],
        [s * (head - 2), sill],
        [s * (head - 2), low],
      ]);
      member(u, half, [s * (d0 + 0.6), sill - 1.1], [s * (head - 0.4), FINTOP - 1.1], 2);
      member(u, half, [s * (head - 0.9), sill - 0.3], [s * (head - 0.9), FINTOP - 0.3], 2.1);
      const mid = 17.4;
      const reach = foot - ((foot - head) * (mid - shoulder)) / (FINTOP - shoulder);
      member(u, half * 0.8, [s * (reach - 1), mid], [s * (head - 1), mid], 1.1);
      if (fine) {
        member(u, half * 0.8, [s * (reach - 1.4), sill - 0.3], [s * (reach - 1.4), mid + 0.2], 1);
        member(u, half * 0.8, [s * (reach - 1.4), mid], [s * (head - 0.2), sill], 1);
      }
    }
  }
  // Street bays: doors, fascia and a glass barrel between the fins.
  const front = facade(W(0, 63.64), [Math.cos(TURN), -Math.sin(TURN)]);
  const end = FINS.at(-1);
  panel('glass', front, 0, end, 0.1, 3.7, 0.12, greens[2]);
  if (detail > 0) {
    panel('trim', front, 0, end, 2.5, 3, 0.16, white);
    for (let u = 1.6; u < end; u += PITCH / (fine ? 6 : 2)) panel('trim', front, u, u + 0.28, 0.1, 3.7, 0.2, white);
  }
  if (detail > 0) panel('trim', front, 1.6, end, FASCIA - 0.1, FASCIA + 0.75, -0.9, planting);
  extrude(out, 'wall', [W(0.5, 63.3), W(222, 63.3), W(222, 56), W(0.5, 56)], FASCIA - 0.2, FASCIA + 0.06, stone, {
    topSlot: 'roof',
    topColor: deck,
  });
  const rear = facade(W(0, -57), [-Math.cos(TURN), Math.sin(TURN)]);
  const streetBarrel = arc(-5.4, 7.9, 3.6, 3.2, -38, detail === 0 ? 95 : 118, detail === 0 ? 2 : fine ? 6 : 3);
  for (let i = 0; i + 1 < FINS.length; i++) {
    const [a, b] = [FINS[i] + 0.9, FINS[i + 1] - 0.9];
    barrel(front, a, b, streetBarrel, fine ? 2.4 : 0, i);
    if (detail > 0) {
      // Slatted shades on the deck behind the barrel.
      const rows = fine ? [-11, -16.5, -22] : [-16.5];
      for (const d of rows) fbox(out, 'trim', front, a + 1.2, b - 1.2, TERRACE + 1.4, TERRACE + 1.7, d - 1.3, d + 1.3, stoneDark, { bottom: true });
    }
    // Bay side: a quarter barrel of glass from the deck up to the roof or the sail.
    const tall = i >= 5;
    const h = tall ? 8.2 : 4.6;
    const bayBarrel = arc(0.2, TERRACE + 0.05, tall ? 9 : 7, h, 0, 90, detail === 0 ? 2 : fine ? 5 : 3);
    barrel(rear, -b, -a, bayBarrel, fine ? 3.3 : 0, i + 2);
  }
  if (detail > 0) canopy(front, FINS[5] + 1, FINS[7] - 1);

  // Sails Pavilion: five bays of white fabric with two raised points each.
  {
    const mid = -6.5,
      span = 43.4;
    const valley = (t) => 21 - 7.6 * Math.abs(t) ** 1.5;
    const ridge = (t) => {
      const a = Math.abs(t);
      const keys = [
        [0, 25.2],
        [0.22, 28.6],
        [0.46, 23.6],
        [0.74, 20.2],
        [1, 18],
      ];
      for (let i = 0; i + 1 < keys.length; i++)
        if (a <= keys[i + 1][0] + 1e-9) return lerp(keys[i][1], keys[i + 1][1], (a - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
      return 18;
    };
    const ts = detail === 0 ? [-1, -0.22, 0.22, 1] : [-1, -0.74, -0.46, -0.22, 0, 0.22, 0.46, 0.74, 1];
    const ss = detail === 0 ? [-1, 0, 1] : detail === 1 ? [-1, -0.4, 0, 0.4, 1] : [-1, -0.62, -0.26, 0, 0.26, 0.62, 1];
    const put = (u, w, y) => {
      const [x, z] = W(u, w);
      return [x, y, z];
    };
    for (let i = 0; i < 5; i++) {
      const c = (FINS[i] + FINS[i + 1]) / 2;
      const P = (t, s) => {
        const pull = Math.abs(t) > 0.99 ? 4.4 * (1 - s * s) * Math.sign(t) : 0;
        return put(c + (s * PITCH) / 2, mid + t * span + (Math.abs(t) > 0.99 ? Math.sign(t) * 1.6 : 0) - pull, lerp(valley(t), ridge(t), (1 - Math.abs(s)) ** 1.55));
      };
      for (let j = 0; j + 1 < ts.length; j++)
        for (let k = 0; k + 1 < ss.length; k++) {
          const [a, b, d, e] = [P(ts[j], ss[k]), P(ts[j + 1], ss[k]), P(ts[j + 1], ss[k + 1]), P(ts[j], ss[k + 1])];
          tri(out, 'membrane', a, b, d, sail);
          tri(out, 'membrane', a, d, e, sail);
        }
      // Glass under the arched edge on both sides.
      for (const t of [-1, 1])
        for (let k = 0; k + 1 < ss.length; k++) {
          const [a, b] = [P(t, ss[k]), P(t, ss[k + 1])];
          const [a0, b0] = [
            [a[0], TERRACE - 0.1, a[2]],
            [b[0], TERRACE - 0.1, b[2]],
          ];
          const q = t > 0 ? [a0, b0, b, a] : [b0, a0, a, b];
          tri(out, 'glass', q[0], q[1], q[2], greens[(k + i) % 4]);
          tri(out, 'glass', q[0], q[2], q[3], greens[(k + i) % 4]);
        }
      if (fine)
        // Caps of the raised points.
        for (const t of [-0.22, 0.22]) {
          const [x, z] = W(c, mid + t * span);
          box('trim', x - 0.6, 28.2, z - 0.6, x + 0.6, 29.4, z + 0.6, white);
        }
    }
    // The fabric reaches past the first and the last fin and rests on arched end walls.
    for (const [u, s] of [
      [FINS[0], -1],
      [FINS[5], 1],
    ]) {
      const out1 = (t) => put(u + s * (0.4 + 7.4 * (1 - t * t)), mid + t * span * 0.99, valley(t) - 1.6 * (1 - t * t));
      const in1 = (t) => put(u, mid + t * span + (Math.abs(t) > 0.99 ? Math.sign(t) * 1.6 : 0), valley(t));
      const wall = (t) => put(u + s * 0.9, mid + t * span, valley(t) - 0.5);
      for (let j = 0; j + 1 < ts.length; j++) {
        const [a, b, d, e] = [in1(ts[j]), in1(ts[j + 1]), out1(ts[j + 1]), out1(ts[j])];
        const q = s > 0 ? [a, b, d, e] : [b, a, e, d];
        tri(out, 'membrane', q[0], q[1], q[2], sail);
        tri(out, 'membrane', q[0], q[2], q[3], sail);
        const r = q.map(([x, y, z]) => [x, y - 0.12, z]);
        tri(out, 'membrane', r[2], r[1], r[0], sail);
        tri(out, 'membrane', r[3], r[2], r[0], sail);
        const [g, h] = [wall(ts[j]), wall(ts[j + 1])];
        const v = s > 0 ? [h, g] : [g, h];
        const [p0, p1] = v.map(([x, , z]) => [x, TERRACE - 0.1, z]);
        tri(out, 'wall', p0, p1, v[1], stone);
        tri(out, 'wall', p0, v[1], v[0], stone);
      }
    }
  }
  // White canopy on the terrace over the stair.
  if (detail > 0) {
    const tip = [157, 13.6, -96];
    const feet = [
      [148, 9, -92],
      [166, 9, -92],
      [161, 9.4, -104],
      [153, 9.4, -104],
    ];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [feet[i], feet[(i + 1) % 4]];
      tri(out, 'membrane', a, b, tip, sail);
      tri(out, 'membrane', b, a, [157, 13.4, -96], sail);
      box('trim', a[0] - 0.15, FASCIA - 0.1, a[2] - 0.15, a[0] + 0.15, a[1] + 0.05, a[2] + 0.15, white);
    }
  }
}
export const buildMaster = layered((out) => make(out, 2), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
