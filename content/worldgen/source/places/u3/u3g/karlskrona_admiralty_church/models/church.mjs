import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
  edge,
  cap,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_vertical', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
  white: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'metal_copper', roughness: 0.66, metallic: 0.3 },
  foundation: { slot: 'foundation', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:church-glazing', roughness: 0.29, metallic: 0.18 },
  iron: { slot: 'door', graph: 'metal_painted', roughness: 0.78, metallic: 0.4 },
};
const C = palette({
  red: 'b85b52',
  trim: 'ae5148',
  white: 'ece9dd',
  copper: 'b3d0c3',
  seam: '7da396',
  base: 'e0dbd1',
  stone: 'b2b4ac',
  glass: '63736e',
  iron: '4e5552',
  door: 'dedfd6',
  louver: '78867e',
});
const outline = [
  [-5.40433, -19.12306],
  [5.90319, -18.95677],
  [5.7369, -11.64014],
  [12.55467, -11.64014],
  [12.55467, -5.82009],
  [18.87358, -5.82009],
  [18.87358, 3.15941],
  [12.88725, 2.99312],
  [12.72096, 10.14347],
  [5.57062, 9.97718],
  [5.40433, 19.12297],
  [-4.73918, 18.95668],
  [-4.57289, 8.81317],
  [-11.72324, 8.81317],
  [-11.72324, 1.33025],
  [-18.87358, 1.33025],
  [-18.7073, -6.48524],
  [-11.72324, -6.31895],
  [-11.55695, -12.80415],
  [-5.57062, -12.80415],
];
const high = new Set([2, 3, 7, 8, 12, 13, 17, 18]);
const block = (o, a, b, slot = 'timber', color = C.red) => box(o, slot, a, b, color);
const rod = (o, a, b, w, d = w, slot = 'trim', color = C.trim) => beam(o, slot, a, b, w, d, color);
function panel(o, wall, slot, u0, u1, y0, y1, offset, color) {
  face(
    o,
    slot,
    [
      wall.p(u0, y0, offset),
      wall.p(u1, y0, offset),
      wall.p(u1, y1, offset),
      wall.p(u0, y1, offset),
    ],
    wall.normal,
    color,
  );
}
function strip(o, wall, u0, u1, y, depth, height, slot = 'trim', color = C.trim) {
  const lo = y - height / 2,
    hi = y + height / 2,
    a = wall.p(u0, lo, 0),
    b = wall.p(u1, lo, 0),
    c = wall.p(u1, hi, 0),
    d = wall.p(u0, hi, 0),
    aa = wall.p(u0, lo, depth),
    bb = wall.p(u1, lo, depth),
    cc = wall.p(u1, hi, depth),
    dd = wall.p(u0, hi, depth),
    along = [wall.p(1, 0)[0] - wall.p(0, 0)[0], 0, wall.p(1, 0)[2] - wall.p(0, 0)[2]];
  face(o, slot, [aa, bb, cc, dd], wall.normal, color);
  face(
    o,
    slot,
    [a, d, c, b],
    wall.normal.map((v) => -v),
    color,
  );
  face(o, slot, [d, dd, cc, c], [0, 1, 0], color);
  face(o, slot, [a, b, bb, aa], [0, -1, 0], color);
  face(
    o,
    slot,
    [a, aa, dd, d],
    along.map((v) => -v),
    color,
  );
  face(o, slot, [b, c, cc, bb], along, color);
}
function window(o, w, u, width = 1.65, bottom = 3.55, top = 7.8, tier = 2, louver = false) {
  const line = (a, b, width = 0.075, color = C.white) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy),
      px = ((-dy / len) * width) / 2,
      py = ((dx / len) * width) / 2;
    face(
      o,
      'white',
      [
        [a[0] + px, a[1] + py],
        [b[0] + px, b[1] + py],
        [b[0] - px, b[1] - py],
        [a[0] - px, a[1] - py],
      ].map(([x, y]) => w.p(x, y, 0.115)),
      w.normal,
      color,
    );
  };
  const r = width / 2,
    spring = top - r,
    n = [3, 5, 8, 12][tier],
    shape = [
      [u - r, bottom],
      [u + r, bottom],
      [u + r, spring],
    ];
  for (let k = 1; k <= n; k++) {
    const a = (k / n) * Math.PI;
    shape.push([u + r * Math.cos(a), spring + r * Math.sin(a)]);
  }
  panel(o, w, 'trim', u - r - 0.16, u + r + 0.16, bottom - 0.16, top + 0.15, 0.022, C.red);
  face(
    o,
    louver ? 'iron' : 'glass',
    shape.map(([v, y]) => w.p(v, y, 0.055)),
    w.normal,
    louver ? C.louver : C.glass,
  );
  if (!tier) {
    panel(o, w, 'white', u - r - 0.07, u - r + 0.03, bottom, top, 0.065, C.white);
    panel(o, w, 'white', u + r - 0.03, u + r + 0.07, bottom, top, 0.065, C.white);
    panel(o, w, 'white', u - r, u + r, bottom - 0.07, bottom + 0.04, 0.065, C.white);
    return;
  }
  for (const v of [u - r - 0.07, u + r + 0.07]) line([v, bottom - 0.12], [v, top + 0.05], 0.11);
  for (const y of [bottom - 0.1, top + 0.08]) line([u - r - 0.16, y], [u + r + 0.16, y], 0.11);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI,
      b = ((k + 1) / n) * Math.PI;
    line(
      [u + r * Math.cos(a), spring + r * Math.sin(a)],
      [u + r * Math.cos(b), spring + r * Math.sin(b)],
    );
  }
  if (louver) {
    if (tier > 1)
      for (let y = bottom + 0.13; y < top - 0.1; y += 0.19) {
        const half = y > spring ? Math.sqrt(Math.max(0, r * r - (y - spring) * (y - spring))) : r;
        line([u - half + 0.07, y], [u + half - 0.07, y], 0.045);
      }
    else line([u - r, (bottom + spring) / 2], [u + r, (bottom + spring) / 2]);
    return;
  }
  line([u, bottom], [u, top], 0.07);
  for (const y of [bottom + (spring - bottom) * 0.36, bottom + (spring - bottom) * 0.69, spring])
    line([u - r, y], [u + r, y]);
  if (tier > 1) {
    for (const v of [u - r * 0.5, u + r * 0.5]) line([v, bottom], [v, spring], 0.026);
    for (let y = bottom + 0.35; y < spring; y += 0.36) line([u - r, y], [u + r, y], 0.025);
    for (const a of [Math.PI / 4, (Math.PI * 3) / 4])
      line([u, spring], [u + r * Math.cos(a), spring + r * Math.sin(a)], 0.035);
  }
}
function door(o, w, u, tier, width = 2.45, base = 2.0) {
  panel(o, w, 'white', u - width / 2 - 0.14, u + width / 2 + 0.14, base, base + 3.1, 0.035, C.door);
  panel(
    o,
    w,
    'glass',
    u - width / 2 + 0.1,
    u + width / 2 - 0.1,
    base + 2.55,
    base + 2.95,
    0.06,
    C.glass,
  );
  if (tier === 1) {
    panel(o, w, 'white', u - 0.04, u + 0.04, base, base + 2.5, 0.07, C.white);
    for (const y of [0.7, 1.3, 1.95, 2.5])
      panel(
        o,
        w,
        'white',
        u - width / 2,
        u + width / 2,
        base + y - 0.03,
        base + y + 0.03,
        0.075,
        C.white,
      );
  }
  if (tier > 1) {
    for (const v of [u - width / 2, u, u + width / 2])
      rod(o, w.p(v, base, 0.09), w.p(v, base + 2.5, 0.09), 0.09, 0.08, 'white', C.door);
    for (const y of [0.12, 0.7, 1.3, 1.95, 2.5, 3.08])
      strip(o, w, u - width / 2, u + width / 2, base + y, 0.1, 0.065, 'white', C.white);
    for (let v = u - width / 2 + 0.25; v < u + width / 2; v += 0.2)
      rod(o, w.p(v, base + 2.55, 0.1), w.p(v, base + 2.95, 0.1), 0.035, 0.04, 'white', C.white);
  }
  if (tier > 1) {
    for (const v of [u - 0.15, u + 0.15])
      rod(o, w.p(v, base + 1.1, 0.16), w.p(v, base + 1.35, 0.16), 0.035, 0.05, 'iron', C.iron);
  }
}
function hip(o, bounds, base, height, tier, upper = [0, 0], center) {
  const [x0, z0, x1, z1] = bounds,
    cx = center?.[0] ?? (x0 + x1) / 2,
    cz = center?.[1] ?? (z0 + z1) / 2;
  const ring = (y, w, d) => [
    [cx - w / 2, y, cz - d / 2],
    [cx - w / 2, y, cz + d / 2],
    [cx + w / 2, y, cz + d / 2],
    [cx + w / 2, y, cz - d / 2],
  ];
  const profiles =
    tier === 0
      ? [
          [0, 0],
          [1, 1],
        ]
      : upper[0]
        ? [
            [0, 0],
            [0.25, 0.23],
            [0.57, 0.5],
            [0.83, 0.84],
            [1, 1],
          ]
        : [
            [0, 0],
            [0.42, 0.28],
            [0.75, 0.7],
            [1, 1],
          ];
  const rings = profiles.map(([t, h]) =>
    ring(base + h * height, (x1 - x0) * (1 - t) + upper[0] * t, (z1 - z0) * (1 - t) + upper[1] * t),
  );
  if (!upper[0]) {
    rings.pop();
    const last = rings.at(-1);
    for (let i = 0; i < 4; i++)
      face(
        o,
        'roof',
        [last[i], last[(i + 1) % 4], [cx, base + height, cz]],
        [last[i][0] - cx, height, last[i][2] - cz],
        C.copper,
      );
  }
  loft(o, 'roof', rings, C.copper, { capBottom: false, capTop: upper[0] > 0 });
  for (let i = 0; i < 4; i++)
    if (tier > 0) rod(o, rings[0][i], rings[0][(i + 1) % 4], 0.1, 0.11, 'roof', C.seam);
}
function steps(o, wall, u, width, ground, tier, run = 3) {
  const top = 2,
    steps = tier ? Math.ceil((top - ground) / 0.17) : 1;
  const prism = (left, right, d0, d1, y0, y1) => {
    const a = wall.p(left, y0, d0),
      b = wall.p(right, y0, d0),
      c = wall.p(right, y0, d1),
      d = wall.p(left, y0, d1);
    loft(o, 'stone', [[a, b, c, d], [a, b, c, d].map((p) => [p[0], y1, p[2]])], C.stone);
  };
  for (let k = 0; k < steps; k++)
    prism(
      u - width / 2,
      u + width / 2,
      0,
      run * (1 - k / steps),
      ground - 0.2,
      ground + ((top - ground) * (k + 1)) / steps,
    );
  if (tier > 1)
    for (const side of [-1, 1]) {
      const v = u + side * (width / 2 - 0.12),
        a = wall.p(v, top + 1, 0.18),
        b = wall.p(v, ground + 1, run - 0.1);
      rod(o, a, b, 0.045, 0.045, 'iron', C.iron);
      for (let j = 0; j <= 4; j++) {
        const t = j / 4,
          p = a.map((v, i) => v * (1 - t) + b[i] * t);
        rod(o, [p[0], p[1] - 1, p[2]], p, 0.05, 0.05, 'iron', C.iron);
      }
    }
}
function build(o, tier) {
  for (let i = 0; i < outline.length; i++) {
    const w = edge(outline[i], outline[(i + 1) % outline.length]),
      h = high.has(i) ? 13.6 : 10.4;
    panel(o, w, 'foundation', 0, w.length, -2, 2, 0, C.base);
    panel(o, w, 'timber', 0, w.length, 2, h, 0, C.red);
    if (tier) {
      strip(o, w, 0, w.length, 2.06, 0.12, 0.13);
      strip(o, w, 0, w.length, h - 0.28, 0.22, 0.2);
      strip(o, w, 0, w.length, h - 0.04, 0.38, 0.13);
    }
    if (tier > 1) {
      for (const y of [h - 1.38, h - 1.08, h - 0.79]) strip(o, w, 0, w.length, y, 0.11, 0.08);
    }
    if ([0, 10, 15].includes(i)) {
      door(o, w, w.length / 2, tier);
      if (i === 0) steps(o, w, w.length / 2, 7.2, 1.08, tier, 3.1);
      if (i === 10) steps(o, w, w.length / 2, 3.3, -0.8, tier, 4.5);
      if (i === 15) steps(o, w, w.length / 2, 3.2, 0.35, tier, 3.3);
    } else if (i === 5) {
      door(o, w, w.length * 0.63, tier, 1.6, -0.1);
    } else {
      const count = w.length > 6.4 ? 2 : 1;
      for (let k = 0; k < count; k++)
        window(o, w, (w.length * (k + 0.5)) / count, 1.65, 3.55, 7.65, tier);
    }
    if (tier > 1 && [1, 4, 6, 9, 11, 14, 16, 19].includes(i))
      for (const t of [0.27, 0.73]) {
        const u = w.length * t;
        panel(o, w, 'glass', u - 0.27, u + 0.27, 9.0, 9.56, 0.028, C.glass);
        for (const v of [u - 0.28, u, u + 0.28])
          panel(o, w, 'trim', v - 0.025, v + 0.025, 8.98, 9.58, 0.04, C.trim);
        for (const y of [9.0, 9.28, 9.56])
          panel(o, w, 'trim', u - 0.29, u + 0.29, y - 0.025, y + 0.025, 0.045, C.trim);
      }
    if (tier > 0) {
      const count = [0, 5, 10, 15].includes(i) ? 4 : Math.max(2, Math.round(w.length / 4) + 1);
      for (let k = 0; k < count; k++) {
        const u = 0.22 + ((w.length - 0.44) * k) / (count - 1);
        if (tier === 1) {
          panel(o, w, 'trim', u - 0.22, u + 0.22, 2, h - 1.25, 0.06, C.trim);
          panel(o, w, 'trim', u - 0.37, u + 0.37, h - 1.3, h - 1.13, 0.07, C.trim);
        } else {
          strip(o, w, u - 0.22, u + 0.22, (2 + h - 1.25) / 2, 0.16, h - 3.25);
          strip(o, w, u - 0.37, u + 0.37, h - 1.2, 0.25, 0.17);
          strip(o, w, u - 0.32, u + 0.32, h - 1.38, 0.2, 0.13);
          strip(o, w, u - 0.4, u + 0.4, h - 1.06, 0.3, 0.12);
        }
      }
    }
  }
  cap(o, 'foundation', outline, -2, C.base);
  // Raised central square above the four lower arms, preserving the distinctive roof hierarchy.
  const central = [
    [-11.56, -12.8],
    [12.55, -11.64],
    [12.72, 10.14],
    [-11.72, 8.81],
  ];
  for (let i = 0; i < 4; i++) {
    const w = edge(central[i], central[(i + 1) % 4]);
    panel(o, w, 'timber', 0, w.length, 10.4, 13.6, 0, C.red);
    if (tier) {
      strip(o, w, 0, w.length, 13.3, 0.22, 0.2);
      strip(o, w, 0, w.length, 13.58, 0.4, 0.16);
    }
  }
  hip(o, [-12.05, -13.13, 13.09, 10.48], 13.68, 3.45, tier, [13.1, 11.2], [0.48, -1.32]);
  const capRing = (y, w, d) => [
    [0.48 - w / 2, y, -1.32 - d / 2],
    [0.48 - w / 2, y, -1.32 + d / 2],
    [0.48 + w / 2, y, -1.32 + d / 2],
    [0.48 + w / 2, y, -1.32 - d / 2],
  ];
  loft(o, 'roof', [capRing(17.13, 13.1, 11.2), capRing(18.02, 13.45, 11.55)], C.seam);
  hip(o, [-5.83, -19.5, 6.26, -11.85], 10.52, 2.45, tier, [0.02, 0.02]);
  hip(o, [-5.1, 8.8, 5.95, 19.5], 10.52, 2.5, tier, [0.02, 0.02]);
  hip(o, [12.2, -6.2, 19.25, 3.55], 10.52, 2.2, tier, [0.02, 0.02]);
  hip(o, [-19.25, -6.85, -11.35, 1.72], 10.52, 2.2, tier, [0.02, 0.02]);
  const cx = 0.48,
    cz = -1.32,
    ring = (y, r) =>
      Array.from({ length: 8 }, (_, k) => {
        const a = (-k * Math.PI) / 4 + Math.PI / 8;
        return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
      });
  const low = ring(18.02, 2.25),
    top = ring(20.92, 2.25);
  loft(o, 'timber', [low, top], C.red);
  if (tier)
    for (let i = 0; i < 8; i++) {
      const w = edge([low[(i + 1) % 8][0], low[(i + 1) % 8][2]], [low[i][0], low[i][2]]);
      window(o, w, w.length / 2, 1.13, 18.45, 20.62, tier, true);
    }
  loft(
    o,
    'roof',
    [ring(20.92, 2.43), ring(21.25, 2.3), ring(21.8, 1.32), ring(22.35, 0.65), ring(23.65, 0.14)],
    C.copper,
  );
  tube(o, 'iron', [cx, 23.6, cz], [cx, 26.2, cz], tier ? 0.035 : 0.07, C.iron, tier > 1 ? 8 : 4);
  if (tier > 1) {
    for (const y of [24.3, 25.4]) {
      tube(o, 'iron', [cx - 0.12, y, cz], [cx + 0.12, y, cz], 0.055, C.iron, 8);
    }
    rod(o, [cx, 25.65, cz], [cx + 0.7, 25.65, cz], 0.035, 0.035, 'iron', C.iron);
  }
  // Small side vestibule shown in the east photograph, independently outside the main arm.
  if (tier > 0) {
    block(o, [15.2, -0.65, 3.15], [17.5, 3.8, 4.7]);
    hip(o, [15, 2.95, 17.7, 4.9], 3.85, 1, tier, [0.02, 0.02]);
    const w = edge([17.5, 4.7], [15.2, 4.7]);
    door(o, w, 1.15, tier, 1.25, -0.25);
  }
  if (tier > 1) {
    for (const [x, z] of [
      [-11.7, -12.9],
      [12.65, -11.7],
      [12.8, 10.1],
      [-11.8, 8.8],
    ]) {
      tube(o, 'roof', [x, 13.5, z], [x, 0.3, z], 0.065, C.seam, 8);
    }
  }
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
