import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { east, south } = site.axes;
const { plan, base, front } = site;
const wall = 'wall',
  masonry = 'masonry',
  roof = 'roof',
  wood = 'wood',
  iron = 'iron';
const c = palette({
  lime: 'dfd9c5',
  light: 'ebe6d5',
  shade: 'c9c0a9',
  base: 'b1aa99',
  rib: 'ddd5ba',
  wash: 'd5c9ad',
  stone: 'b1aa98',
  stonePale: 'c5bda7',
  stoneDark: '978f7d',
  deck: 'b6aa90',
  rubble: 'afa493',
  red: '9f584d',
  brightRed: 'ab604e',
  darkRed: '794038',
  agedRed: 'a16253',
  glass: '454239',
  iron: '49463a',
  tile: '996d57',
  tileLit: 'a67a63',
  tileWest: 'a4775c',
  tileEast: '8d6956',
  eave: '514739',
});
export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.97),
  masonry: surface('trim', 'stone_sandstone_raw', 0.93),
  roof: surface('roof', 'tile_ceramic', 0.9),
  wood: surface('trim', 'wood_plain', 0.88),
  iron: surface('trim', 'metal_painted', 0.64, 0.12),
};

const eave = 7.02,
  crest = 7.11;
const up = [0, 1, 0],
  down = [0, -1, 0];
const world = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const block = (out, slot, x, X, z, Z, y, Y, color) => box(out, slot, [x, y, z], [X, Y, Z], color);
const w = (a, b) => edge(a, b, areaSign(plan));
const panel = (out, slot, faceAxis, l, r, y, Y, d, color) =>
  face(
    out,
    slot,
    [faceAxis.p(l, y, d), faceAxis.p(r, y, d), faceAxis.p(r, Y, d), faceAxis.p(l, Y, d)],
    faceAxis.normal,
    color,
  );
const garden = w(plan[0], plan[1]);
const along = (z) => z - plan[0][1];
const rect = (x, X, y, Y) => [
  [x, y],
  [X, y],
  [X, Y],
  [x, Y],
];

function filled(out, slot, f, outer, holes, d, color) {
  const verts = [...outer, ...holes.flat()];
  const starts = holes.map(
    (_, i) => outer.length + holes.slice(0, i).reduce((s, p) => s + p.length, 0),
  );
  const triangles = earcut(verts.flat(), starts);
  for (let i = 0; i < triangles.length; i += 3)
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((j) => f.p(...verts[j], d)),
      f.normal,
      color,
    );
}

function arch(u, h, y, spring, cap, segments) {
  return [
    [u - h, y],
    [u + h, y],
    ...Array.from({ length: segments + 1 }, (_, i) => {
      const t = (i * Math.PI) / segments;
      return [u + h * Math.cos(t), spring + cap * Math.sin(t)];
    }),
  ];
}

function thickness(out, f, outline, d0, d1, color, towardInterior) {
  const s = towardInterior ? 1 : -1;
  const origin = f.p(0, 0);
  for (const [a, b] of pairs(closed(outline))) {
    const guide = f.p(s * (a[1] - b[1]), s * (b[0] - a[0]));
    const normal = guide.map((value, i) => value - origin[i]);
    face(out, masonry, [f.p(...a, d0), f.p(...b, d0), f.p(...b, d1), f.p(...a, d1)], normal, color);
  }
}

const portalSpecs = [
  { z: -20.48, r: 1.04, bottom: 2.345, spring: 4.37, cap: 0.49 },
  { z: 0.4, r: 2.24, bottom: 0.015, spring: 4.0, cap: 1.09 },
  { z: 15.23, r: 1.5, bottom: -1.82, spring: 1.77, cap: 0.67 },
];
function door(out, f, lod, fitting) {
  const { u, r, bottom, spring, cap, outline } = fitting;
  const depth = -0.4;
  filled(out, wood, f, outline, [], depth, c.red);
  thickness(out, f, outline, 0, depth, c.stoneDark, true);
  if (lod === 0) return;
  const outer = arch(u, r + 0.24, bottom - 0.045, spring, cap + 0.21, lod > 1 ? 14 : 8);
  filled(out, masonry, f, outer, [outline], 0.028, c.stone);
  if (lod > 1) {
    const shaped = (a, rad) =>
      f.p(u + (r + rad) * Math.cos(a), spring + (cap + rad) * Math.sin(a), 0.055);
    for (let i = 0; i < 14; i++) {
      const a = ((i + 0.04) * Math.PI) / 14,
        b = ((i + 0.96) * Math.PI) / 14;
      face(
        out,
        masonry,
        [shaped(a, 0.018), shaped(b, 0.018), shaped(b, 0.157), shaped(a, 0.157)],
        f.normal,
        i % 5 === 0 ? c.stoneDark : c.stonePale,
      );
    }
  }
  panel(
    out,
    wood,
    f,
    u - 0.036,
    u + 0.036,
    bottom + 0.06,
    spring + cap - 0.06,
    depth + 0.037,
    c.darkRed,
  );
  for (const y of [bottom + 0.12, mix(bottom, spring, 0.4), mix(bottom, spring, 0.81)])
    panel(out, wood, f, u - r + 0.03, u + r - 0.03, y, y + 0.074, depth + 0.032, c.brightRed);
  if (lod > 1) {
    for (const fraction of [-0.72, -0.38, 0.38, 0.72]) {
      const x = u + fraction * r;
      panel(
        out,
        wood,
        f,
        x,
        x + 0.025,
        bottom + 0.17,
        spring + cap * 0.38,
        depth + 0.056,
        c.darkRed,
      );
    }
    for (const x of [u - 0.14, u + 0.14])
      panel(
        out,
        iron,
        f,
        x - 0.022,
        x + 0.022,
        bottom + 0.94,
        bottom + 1.15,
        depth + 0.126,
        c.iron,
      );
  }
  if (lod === 3)
    for (const y of [bottom + 0.54, bottom + 1.14, mix(bottom, spring, 0.69)]) {
      panel(out, iron, f, u - r + 0.09, u - r + 0.35, y, y + 0.054, depth + 0.09, c.iron);
      panel(out, iron, f, u + r - 0.37, u + r - 0.11, y, y + 0.05, depth + 0.09, c.iron);
    }
}

function framedWindow(out, f, u, y, h, width, lod, red = true) {
  const l = u - width * 0.5,
    r = u + width * 0.5,
    Y = y + h;
  const sill = red ? c.stonePale : c.stoneDark;
  panel(out, red ? wood : iron, f, l, r, y, Y, 0.041, red ? c.agedRed : c.glass);
  if (!lod) return;
  for (const [a, b] of [
    [l - 0.1, l + 0.055],
    [r - 0.055, r + 0.1],
  ])
    panel(out, masonry, f, a, b, y - 0.066, Y + 0.1, 0.078, sill);
  panel(out, masonry, f, l - 0.143, r + 0.143, Y - 0.022, Y + 0.1, 0.08, sill);
  panel(out, masonry, f, l - 0.21, r + 0.21, y - 0.09, y + 0.015, 0.125, c.stone);
  if (red) {
    for (const [a, b] of [
      [l + 0.108, u - 0.039],
      [u + 0.041, r - 0.104],
    ]) {
      panel(out, iron, f, a + 0.046, b - 0.046, y + h * 0.18, Y - 0.103, 0.061, c.glass);
      panel(out, wood, f, a, b, Y - 0.108, Y + 0.01, 0.111, c.brightRed);
      if (lod > 1)
        for (const fract of [0.25, 0.5, 0.74]) {
          const z = mix(y, Y, fract);
          panel(out, wood, f, a, b, z, z + 0.037, 0.105, c.brightRed);
        }
    }
  }
  if (lod === 3) {
    panel(out, wood, f, u - 0.037, u + 0.038, y + 0.041, Y - 0.011, 0.091, c.darkRed);
    for (const z of [y + 0.12, Y - 0.18])
      panel(out, iron, f, l + 0.057, l + 0.117, z, z + 0.09, 0.139, c.iron);
  }
}

function decoratedBay(out, f, center, y, Y, r, lod) {
  const a = center - r,
    b = center + r;
  panel(out, wall, f, a, b, y, Y, 0.022, c.wash);
  panel(out, wall, f, a - 0.054, a + 0.055, y - 0.14, Y + 0.058, 0.036, c.light);
  panel(out, wall, f, b - 0.055, b + 0.054, y - 0.14, Y + 0.058, 0.036, c.light);
  const endcap = arch(center, r + 0.032, y - 0.18, Y - 0.31, 0.33, lod > 1 ? 8 : 5).slice(2);
  filled(out, wall, f, [[a - 0.054, Y - 0.3], [b + 0.055, Y - 0.3], ...endcap], [], 0.043, c.light);
  if (lod > 1) panel(out, masonry, f, a - 0.072, b + 0.072, y - 0.2, y - 0.106, 0.045, c.rib);
}

function gardenFacade(out, lod) {
  const n = lod > 1 ? 14 : 8;
  const openings = portalSpecs.map(({ z, r, bottom, spring, cap }) => ({
    u: along(z),
    r,
    bottom,
    spring,
    cap,
    outline: arch(along(z), r, bottom, spring, cap, n),
  }));
  filled(
    out,
    wall,
    garden,
    rect(0, garden.length, base, eave),
    openings.map((v) => v.outline),
    0,
    c.lime,
  );
  for (const frame of openings) door(out, garden, lod, frame);
  for (const [z, y, height, width] of [
    [-15.04, 2.28, 2.25, 1.45],
    [-8.3, 1.31, 2.35, 1.55],
    [7.77, -0.28, 2.5, 1.53],
    [12.72, -1.02, 2.48, 1.49],
    [21.96, -1.7, 2.72, 1.43],
  ])
    framedWindow(out, garden, along(z), y, height, width, lod);
  for (const [y, h, d, color] of [
    [6.36, 0.15, 0.061, c.rib],
    [6.52, 0.23, 0.093, c.light],
    [6.76, 0.19, 0.14, c.stone],
  ])
    panel(out, masonry, garden, 0, garden.length, y, y + h, d, color);
  if (lod > 0) {
    // The late-eighteenth-century garden face has a pale painted register and tall blind fields.
    for (const [z, y] of [
      [-23.02, 2.95],
      [-17.84, 2.49],
      [-11.68, 2.06],
      [-3.99, 1.23],
      [3.78, 1.03],
      [10.08, 0.21],
      [17.96, -0.62],
      [24.12, -1.46],
    ])
      decoratedBay(out, garden, along(z), y, 5.78, 0.62, lod);
    for (const z of [
      -23.71, -20.6, -17.38, -14.53, -11.55, -8.39, -5.33, -2.52, 0.4, 3.43, 6.61, 9.68, 12.64,
      15.59, 18.51, 21.55, 24.01,
    ]) {
      const u = along(z);
      panel(out, wall, garden, u - 0.98, u + 0.98, 5.91, 6.23, 0.013, c.wash);
    }
    for (const offset of [0.14, garden.length - 0.25])
      panel(
        out,
        masonry,
        garden,
        offset - 0.12,
        offset + 0.12,
        base,
        eave - 0.16,
        0.112,
        c.stonePale,
      );
  }
}

function outwardWalls(out, lod) {
  for (const [i, [a, b]] of pairs(closed(plan)).entries()) {
    if (i === 0) continue;
    const f = w(a, b);
    panel(
      out,
      i === 2 ? masonry : wall,
      f,
      0,
      f.length,
      base,
      eave,
      0,
      i === 2 ? c.rubble : c.shade,
    );
    panel(out, masonry, f, 0, f.length, eave - 0.25, eave - 0.03, 0.072, c.stone);
    if (i === 1) {
      framedWindow(out, f, f.length * 0.53, -1.85, 1.62, 1.54, lod);
      framedWindow(out, f, f.length * 0.54, 3.07, 1.34, 0.89, lod);
    }
    if (i === 2)
      for (const [fraction, y] of [
        [0.19, 0.57],
        [0.38, 1.67],
        [0.68, 2.44],
        [0.85, 2.72],
      ])
        framedWindow(out, f, f.length * fraction, y, 1.16, 0.94, lod, false);
    if (i === 3) framedWindow(out, f, f.length * 0.59, 4.61, 0.86, 1.02, lod, false);
  }
}

function roofscape(out, lod) {
  const x = front - 0.29,
    X = plan[2][0] + 0.36,
    z = plan[0][1] - 0.38,
    Z = plan[1][1] + 0.37;
  const rim = [
    [x, eave + 0.1, z],
    [x, eave + 0.1, Z],
    [X, eave + 0.1, Z],
    [X, eave + 0.1, z],
  ];
  const [A, B, C, D] = rim;
  const P = [0.17, 8.14, z + 3.2],
    Q = [0.17, 8.14, Z - 3.35];
  for (const [p, color] of [
    [[A, B, Q, P], c.tileWest],
    [[B, C, Q], c.tileLit],
    [[C, D, P, Q], c.tileEast],
    [[D, A, P], c.tile],
  ])
    face(out, roof, p, up, color);
  face(
    out,
    wood,
    rim.map(([x, , z]) => [x, eave - 0.016, z]),
    down,
    c.eave,
  );
  for (const [a, b] of pairs(closed(rim))) {
    const [x, , z] = a,
      [X, , Z] = b;
    face(
      out,
      masonry,
      [[x, eave - 0.023, z], [X, eave - 0.023, Z], b, a],
      [z - Z, 0, X - x],
      c.stoneDark,
    );
  }
  if (lod > 0) beam(out, roof, P, Q, 0.16, 0.12, c.tile);
  // The decorated garden parapet is independent from the inclined tile and disguises the eave.
  block(out, masonry, x - 0.028, x + 0.24, z + 0.12, Z - 0.15, 6.97, crest + 0.24, c.stone);
  block(
    out,
    masonry,
    x - 0.055,
    x + 0.264,
    z + 0.114,
    Z - 0.14,
    crest + 0.22,
    crest + 0.36,
    c.stonePale,
  );
}

function silhouetteCrest(out, lod) {
  const u = along(0.4);
  const top = crest + 0.37;
  const central = [
    [-3.62, 0],
    [-3.51, 0.24],
    [-2.96, 0.26],
    [-2.73, 0.48],
    [-2.17, 0.4],
    [-1.99, 0.72],
    [-1.61, 0.95],
    [-1.29, 0.71],
    [-0.87, 0.72],
    [-0.72, 1.31],
    [-0.48, 1.42],
    [-0.04, 1.35],
    [0.32, 1.43],
    [0.61, 1.35],
    [0.74, 0.74],
    [1.19, 0.71],
    [1.53, 0.91],
    [1.96, 0.76],
    [2.15, 0.49],
    [2.75, 0.51],
    [2.99, 0.26],
    [3.52, 0.21],
    [3.67, 0],
  ];
  const pts = [
    [u - 3.62, top - 0.085],
    [u + 3.67, top - 0.085],
    ...central
      .slice()
      .reverse()
      .map(([x, y]) => [u + x, top + y]),
  ];
  const d = 0.36;
  filled(out, masonry, garden, pts, [], d, c.stonePale);
  const fromInside = {
    ...garden,
    p: (u, y, d) => garden.p(u, y, d),
    normal: garden.normal.map((x) => -x),
  };
  filled(out, masonry, fromInside, pts, [], d - 0.29, c.stoneDark);
  thickness(out, garden, pts, d, d - 0.29, c.stone, false);
  if (lod > 0) {
    const crestFrame = [
      [u - 0.55, top + 0.26],
      [u + 0.57, top + 0.26],
      [u + 0.63, top + 0.93],
      [u + 0.09, top + 1.14],
      [u - 0.56, top + 0.94],
    ];
    filled(out, masonry, garden, crestFrame, [], d + 0.058, c.stone);
    const field = [
      [u - 0.36, top + 0.42],
      [u + 0.39, top + 0.42],
      [u + 0.39, top + 0.89],
      [u + 0.06, top + 1.02],
      [u - 0.34, top + 0.89],
    ];
    filled(out, masonry, garden, field, [], d + 0.083, c.wash);
    for (const part of [-2.6, -1.79, 1.79, 2.61]) {
      const at = u + part;
      panel(
        out,
        masonry,
        garden,
        at - 0.13,
        at + 0.14,
        top + 0.1,
        top + 0.28,
        d + 0.041,
        c.stoneDark,
      );
    }
  }
  if (lod > 1) {
    for (const [y, positions] of [
      [0.83, [-0.21, 0.22]],
      [0.62, [-0.29, 0, 0.29]],
      [0.47, [0]],
    ])
      for (const dx of positions) {
        const topY = top + y,
          r = 0.065;
        filled(
          out,
          masonry,
          garden,
          Array.from({ length: 8 }, (_, i) => {
            const theta = (i * Math.PI) / 4;
            return [u + dx + Math.cos(theta) * r, topY + Math.sin(theta) * r];
          }),
          [],
          d + 0.12,
          c.stoneDark,
        );
      }
  }
}

function urns(out, lod) {
  const positions = [-23.95, -17.15, -10.46, -4.87, 5.62, 11.34, 17.03, 23.94];
  const profile =
    lod === 0
      ? [
          [0, 0.2],
          [0.3, 0.2],
          [0.68, 0.26],
          [0.94, 0.08],
        ]
      : [
          [0, 0.23],
          [0.16, 0.23],
          [0.22, 0.12],
          [0.39, 0.1],
          [0.47, 0.21],
          [0.66, 0.26],
          [0.78, 0.18],
          [0.86, 0.12],
          [0.92, 0.16],
          [0.98, 0.14],
          [1.06, 0.035],
        ];
  const n = lod === 3 ? 12 : lod === 2 ? 8 : 4;
  for (const z of positions) {
    const x = front - 0.14;
    const rings = profile.map(([y, r]) =>
      Array.from({ length: n }, (_, i) => {
        const t = (i * Math.PI * 2) / n;
        return [x + r * Math.cos(t), crest + 0.36 + y * 0.64, z - r * Math.sin(t)];
      }),
    );
    loft(out, masonry, rings, c.stonePale, { cap: true });
  }
}

function build(out, lod) {
  const local = {
    addConvexPolygon: (s, r, p, n, uv, c) =>
      out.addConvexPolygon(s, r, p.map(world), world(n), uv, c),
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(world), world(n), uv, c),
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(world), world(n), uv, c),
  };
  gardenFacade(local, lod);
  outwardWalls(local, lod);
  roofscape(local, lod);
  silhouetteCrest(local, lod);
  urns(local, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
