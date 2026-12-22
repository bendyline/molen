import {
  beam,
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  edge,
  face,
  floorSampler,
  mix,
  palette,
  panel,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.94),
  ashlar: surface('foundation', 'stone_sandstone_raw', 0.98),
  brick: surface('foundation', 'brick', 0.98),
  roof: surface('roof', 'tile_ceramic', 0.94),
  window: surface('window', 'window_grid', 0.71),
  wood: surface('door', 'wood_plain', 0.89),
  iron: surface('trim', 'metal_painted', 0.86),
};
const c = palette({
  ivory: 'e6e0cf',
  warm: 'dfd3b9',
  stone: 'a2a59f',
  darkStone: '777d78',
  paleStone: 'b9b7a6',
  brick: 'b58a76',
  brickWeathered: '9e8372',
  rail: '8d8f83',
  roof: 'af805f',
  roofWeathered: 'a87357',
  roofShade: '96654a',
  shadow: '535951',
  window: '6c7370',
  wood: '775041',
  amber: '945f4c',
  iron: '51534e',
  lawn: '728e59',
});
const grade = floorSampler(site.gradeGrid);
const deck = site.terraceY;
const w = site.halfWidth - 0.15,
  d = site.halfDepth - 0.16;
const podium = site.courtFront;
const up = [0, 1, 0];
const blend = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const world = ([x, y, z]) => [
  x * site.lateral[0] + z * site.front[0],
  y,
  x * site.lateral[1] + z * site.front[1],
];
const point = (p, y) => [p[0], y, p[1]];

function rotated(out) {
  return Object.fromEntries(
    ['addConvexPolygon', 'addTriangle', 'addQuad'].map((method) => [
      method,
      (slot, mat, vertices, normal, uv, tint) =>
        out[method](slot, mat, vertices.map(world), world(normal), uv, tint),
    ]),
  );
}

function block(out, slot, a, b, color) {
  box(out, slot, a, b, color);
}

function archShape(out, slot, wall, x, base, top, half, depth, tint, n) {
  panel(out, slot, wall, x - half, x + half, base, top, depth, tint);
  const points = Array.from({ length: n + 1 }, (_, i) =>
    wall.p(x + half * Math.cos((Math.PI * i) / n), top + half * Math.sin((Math.PI * i) / n), depth),
  );
  face(out, slot, points, wall.normal, tint);
}

function window(out, wall, x, y, width, height, lod) {
  const a = x - width / 2,
    b = x + width / 2;
  panel(out, 'window', wall, a, b, y, y + height, 0.045, c.window);
  if (lod === 0) return;
  if (lod === 1) {
    panel(out, 'ashlar', wall, a - 0.09, b + 0.09, y - 0.09, y + height + 0.11, 0.024, c.stone);
    return;
  }
  for (const [l, r] of [
    [a - 0.13, a],
    [b, b + 0.13],
  ])
    trimBlock(out, 'ashlar', wall, l, r, y - 0.1, y + height + 0.1, 0.014, 0.092, c.stone);
  trimBlock(out, 'ashlar', wall, a - 0.19, b + 0.19, y - 0.13, y, 0.002, 0.18, c.darkStone);
  trimBlock(
    out,
    'ashlar',
    wall,
    a - 0.18,
    b + 0.18,
    y + height,
    y + height + 0.16,
    0.0,
    0.16,
    c.stone,
  );
  panel(out, 'wood', wall, x - 0.049, x + 0.049, y + 0.035, y + height - 0.035, 0.07, c.wood);
  if (lod === 3) {
    for (const p of [0.25, 0.51, 0.77])
      panel(
        out,
        'wood',
        wall,
        a + 0.04,
        b - 0.04,
        y + height * p - 0.024,
        y + height * p + 0.024,
        0.067,
        c.wood,
      );
  }
}

function hipRoof(out, lod) {
  const y = deck + 13.18;
  const over = 0.7;
  const a = [-w - over, y, -d - over],
    b = [w + over, y, -d - over],
    p = [w + over, y, d + over],
    q = [-w - over, y, d + over];
  const l = [-w + 7.84, y + 3.73, 0],
    r = [w - 7.84, y + 3.73, 0];
  for (const [polygon, tint] of [
    [[a, b, r, l], c.roof],
    [[b, p, r], c.roofWeathered],
    [[p, q, l, r], c.roof],
    [[q, a, l], c.roofShade],
  ])
    face(out, 'roof', polygon, up, tint);
  face(out, 'wood', [q, p, b, a], [0, -1, 0], c.wood);
  if (lod === 0) return;
  beamPath(out, 'wood', [a, b, p, q], 0.21, 0.2, c.wood, true);
  beam(out, 'roof', l, r, 0.24, 0.16, c.roofShade);
  for (const [i, [x, z]] of [
    [-16, -6],
    [-12, 0.26],
    [-7.5, 5.1],
    [-4, -3],
    [0.9, 4.8],
    [5, -2.6],
    [9, 5.4],
    [12.8, -4.5],
    [16.1, 2.4],
  ].entries()) {
    const roofY =
      y +
      3.73 *
        Math.min(
          (w + over - Math.abs(x)) / (7.84 + over),
          (d + over - Math.abs(z)) / (d + over),
          1,
        );
    const top = roofY + 1.33 + (i % 3) * 0.32;
    block(
      out,
      'brick',
      [x - 0.43, roofY - 0.48, z - 0.37],
      [x + 0.43, top, z + 0.37],
      c.brickWeathered,
    );
    block(
      out,
      'ashlar',
      [x - 0.5, top - 0.04, z - 0.43],
      [x + 0.5, top + 0.14, z + 0.43],
      c.paleStone,
    );
    if (lod > 1)
      block(
        out,
        'brick',
        [x - 0.57, top + 0.13, z - 0.48],
        [x + 0.57, top + 0.33, z + 0.48],
        c.brick,
      );
  }
  if (lod < 2) return;
  for (const z of [-d - 0.62, d + 0.62])
    for (let i = 0; i < 58; i++) {
      const x = mix(-w - 0.2, w + 0.2, (i + 0.5) / 58);
      beam(out, 'wood', [x, y - 0.09, z], [x, y - 0.11, z * 0.955], 0.105, 0.11, c.wood);
    }
}

function estate(out, lod) {
  const walls = [
    edge([-w, d], [w, d], -1),
    edge([w, -d], [-w, -d], -1),
    edge([-w, -d], [-w, d], -1),
    edge([w, d], [w, -d], -1),
  ];
  block(out, 'brick', [-w, -3.4, -d], [w, deck + 0.03, d], c.brickWeathered);
  block(out, 'wall', [-w, deck, -d], [w, deck + 13.39, d], c.ivory);
  hipRoof(out, lod);
  for (const [index, wall] of walls.entries()) {
    const n = index < 2 ? 6 : 3;
    const columns = index < 2 ? [-16.8, -11.2, -5.6, 5.6, 11.2, 16.8] : [-6.93, 0, 6.93];
    for (let i = 0; i < n; i++) {
      const x = wall.length / 2 + columns[i];
      window(out, wall, x, deck + 2.0, 1.45, 2.39, lod);
      window(out, wall, x, deck + 7.46, 1.4, 2.73, lod);
    }
    if (lod > 1)
      for (let i = 0; i < 2; i++) {
        const x = i === 0 ? 0.0 : wall.length - 0.34;
        for (let j = 0; j < 12; j++)
          panel(
            out,
            'ashlar',
            wall,
            x,
            x + 0.34,
            deck + 0.32 + j * 1.04,
            deck + 0.61 + j * 1.04,
            0.025,
            c.paleStone,
          );
      }
  }
  const wall = walls[0];
  const center = wall.length / 2;
  archShape(out, 'wood', wall, center, deck + 0.13, deck + 3.03, 1.32, 0.073, c.shadow, 8);
  if (lod > 0) {
    for (const side of [-1, 1]) {
      const x = center + side * 1.41;
      trimBlock(
        out,
        'ashlar',
        wall,
        x - 0.18,
        x + 0.18,
        deck + 0.17,
        deck + 4.35,
        0.008,
        0.18,
        c.stone,
      );
    }
    trimBlock(
      out,
      'ashlar',
      wall,
      center - 1.79,
      center + 1.79,
      deck + 4.32,
      deck + 4.61,
      0.022,
      0.24,
      c.stone,
    );
    for (let row = 0; row < 5; row++)
      for (const s of [-1, 1]) {
        const x = center + s * (1.4 + (row % 2) * 0.05);
        trimBlock(
          out,
          'ashlar',
          wall,
          x - 0.195,
          x + 0.195,
          deck + 0.21 + row * 0.81,
          deck + 0.36 + row * 0.81,
          0.023,
          0.219,
          c.paleStone,
        );
      }
    const crest = wall.p(center, deck + 6.43, 0.09);
    sphere(out, 'ashlar', crest, [0.74, 0.99, 0.18], c.paleStone, 7, 5);
    if (lod > 1)
      for (const [x, y] of [
        [-0.26, 0.42],
        [0.26, 0.42],
        [-0.25, -0.04],
        [0.25, -0.04],
        [0, -0.33],
        [0, 0.62],
      ]) {
        sphere(
          out,
          'ashlar',
          wall.p(center + x, deck + 6.43 + y, 0.293),
          [0.12, 0.127, 0.048],
          c.stone,
          6,
          4,
        );
      }
  }
}

const at = (a, b, t) => a.map((c, i) => mix(c, b[i], t));
const tangent = (a, b) => b.map((n, i) => n - a[i]);
const yFloor = (p) => grade(p) - 0.35;

function rail(out, a, b, ya, yb, lod, solid) {
  const v = tangent(a, b);
  const n = [v[1], 0, -v[0]];
  const lower = solid ? yFloor(a) : ya - 0.27;
  const lowNext = solid ? yFloor(b) : yb - 0.27;
  const material = solid ? 'brick' : 'ashlar';
  const aBreak = mix(lower, ya + 0.7, 0.38),
    bBreak = mix(lowNext, yb + 0.7, 0.38);
  if (solid && lod > 0) {
    face(
      out,
      'brick',
      [point(a, lower), point(b, lowNext), point(b, bBreak), point(a, aBreak)],
      n,
      blend(c.brickWeathered, c.darkStone, 0.29),
    );
    face(
      out,
      'brick',
      [point(a, aBreak), point(b, bBreak), point(b, yb + 0.7), point(a, ya + 0.7)],
      n,
      c.brick,
    );
  } else
    face(
      out,
      material,
      [point(a, lower), point(b, lowNext), point(b, yb + 0.7), point(a, ya + 0.7)],
      n,
      solid ? c.brick : c.rail,
    );
  if (lod > 0)
    beam(out, 'ashlar', point(a, ya + 0.76), point(b, yb + 0.76), 0.33, 0.115, c.paleStone);
}

function flight(out, a, b, y0, y1, width, lod) {
  const count = [5, 9, 18, 29][lod];
  const direction = tangent(a, b);
  const length = Math.hypot(...direction);
  const normal = [-direction[1] / length, direction[0] / length];
  const inner = (p, t) => p.map((value, i) => value + normal[i] * t);
  for (let i = 0; i < count; i++) {
    const p0 = at(a, b, i / count),
      p1 = at(a, b, (i + 1) / count);
    const corners = [
      inner(p0, -width / 2),
      inner(p1, -width / 2),
      inner(p1, width / 2),
      inner(p0, width / 2),
    ];
    const h = mix(y0, y1, (i + 1) / count),
      bottom = mix(y0, y1, i / count);
    const stone = blend(c.stone, c.darkStone, (i % 4) * 0.085);
    face(
      out,
      'ashlar',
      corners.map((p) => point(p, h)),
      up,
      stone,
    );
    face(
      out,
      'ashlar',
      [
        point(corners[0], bottom),
        point(corners[3], bottom),
        point(corners[3], h),
        point(corners[0], h),
      ],
      [-direction[0], 0, -direction[1]],
      c.darkStone,
    );
  }
  for (const sign of [-1, 1]) {
    const sideA = inner(a, sign * (width / 2 + 0.13)),
      sideB = inner(b, sign * (width / 2 + 0.13));
    rail(out, sideA, sideB, y0, y1, lod, true);
    const faceStart = inner(a, (sign * width) / 2),
      faceEnd = inner(b, (sign * width) / 2);
    face(
      out,
      'brick',
      [
        point(faceStart, y0),
        point(faceEnd, y1),
        point(faceEnd, y1 + 0.69),
        point(faceStart, y0 + 0.69),
      ],
      [-sign * normal[0], 0, -sign * normal[1]],
      c.brickWeathered,
    );
    face(
      out,
      'ashlar',
      [
        point(sideA, y0 + 0.71),
        point(sideB, y1 + 0.71),
        point(faceEnd, y1 + 0.71),
        point(faceStart, y0 + 0.71),
      ],
      up,
      c.rail,
    );
  }
}

function ramps(out, lod) {
  const q = site.courtHalfWidth;
  const hall = Math.min(...site.gradeControls.upperCourt) - site.terrainDatum - 0.55;
  block(out, 'brick', [-q, hall, d - 0.08], [q, deck - 0.12, podium], c.brick);
  block(out, 'ashlar', [-q, deck - 0.13, d - 0.08], [q, deck, podium], c.stone);
  for (const [x0, x1] of [
    [-q + 0.61, -3.37],
    [4.31, q - 0.56],
  ]) {
    block(out, 'wall', [x0, deck + 0.007, d + 0.86], [x1, deck + 0.054, podium - 0.63], c.lawn);
    block(
      out,
      'brick',
      [x0 - 0.06, deck, podium - 0.04],
      [x1 + 0.06, deck + 0.74, podium + 0.33],
      c.brick,
    );
    block(
      out,
      'ashlar',
      [x0 - 0.11, deck + 0.73, podium - 0.07],
      [x1 + 0.11, deck + 0.86, podium + 0.37],
      c.paleStone,
    );
  }
  const buildingZ = d + 0.17;
  for (let i = 0; i < 4; i++)
    block(
      out,
      'ashlar',
      [-2.48, deck - 0.01, buildingZ + i * 0.34],
      [2.48, deck + 0.36 - i * 0.082, buildingZ + (i + 1) * 0.34],
      c.stone,
    );
  const highEnds = site.ramps.map(({ outline }) => outline[0]);
  const bridgeStart = Math.min(...highEnds.map((p) => p[0])) - 1.64;
  const bridgeEnd = Math.max(...highEnds.map((p) => p[0])) + 1.64;
  const bridgeZ = Math.max(...highEnds.map((p) => p[1])) + 0.58;
  block(
    out,
    'brick',
    [bridgeStart, -3.6, podium - 0.05],
    [bridgeEnd, deck - 0.16, bridgeZ],
    c.brickWeathered,
  );
  block(
    out,
    'ashlar',
    [bridgeStart, deck - 0.17, podium - 0.05],
    [bridgeEnd, deck, bridgeZ],
    c.stone,
  );
  for (const [
    r,
    {
      outline: [upper, highTurn, lowTurn, toe],
    },
  ] of site.ramps.entries()) {
    const lowY = grade(toe) + 0.035;
    const turnY = mix(lowY, deck, 0.49);
    flight(out, toe, lowTurn, lowY, turnY, 3.18, lod);
    flight(out, highTurn, upper, turnY, deck, 3.58, lod);
    const xs = [highTurn[0], lowTurn[0]],
      zs = [highTurn[1], lowTurn[1]];
    const x = Math.min(...xs) - 0.93,
      e = Math.max(...xs) + 0.93;
    block(
      out,
      'brick',
      [x, -4.25, Math.min(...zs) - 1.55],
      [e, turnY - 0.14, Math.max(...zs) + 1.55],
      c.brick,
    );
    block(
      out,
      'ashlar',
      [x, turnY - 0.14, Math.min(...zs) - 1.55],
      [e, turnY, Math.max(...zs) + 1.55],
      c.stone,
    );
    const support = edge([x, Math.max(...zs) + 1.56], [e, Math.max(...zs) + 1.56], -1);
    const floor = grade(support.p(support.length * 0.5, 0, 0).filter((_, i) => i !== 1));
    archShape(
      out,
      'wood',
      support,
      support.length * 0.5,
      floor + 0.06,
      Math.max(floor + 0.71, turnY - 1.04),
      0.7,
      0.032,
      c.amber,
      6,
    );
    if (lod > 1) {
      const start = [r === 0 ? 1.32 : -1.77, bridgeZ + 0.031];
      const [x, z] = start;
      const faceWall = edge([x - 1.34, z], [x + 1.34, z], -1);
      window(out, faceWall, 1.34, deck - 2.11, 0.57, 0.67, lod);
    }
  }
  const bridge = edge([bridgeStart, bridgeZ + 0.004], [bridgeEnd, bridgeZ + 0.004], -1);
  archShape(out, 'wood', bridge, bridge.length / 2, -1.87, 0.21, 0.75, 0.025, c.amber, 7);
  if (lod > 1)
    for (const x of [1.71, bridge.length - 1.71]) {
      window(out, bridge, x, deck - 3.4, 0.56, 0.6, lod);
      for (const d of [-0.16, 0, 0.16])
        panel(
          out,
          'iron',
          bridge,
          x + d - 0.014,
          x + d + 0.014,
          deck - 3.38,
          deck - 2.82,
          0.105,
          c.iron,
        );
    }
}

function build(mesh, lod) {
  const out = rotated(mesh);
  estate(out, lod);
  ramps(out, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
