import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const color = palette({
  plaster: 'dacda8',
  shade: 'c7ba95',
  reveal: 'bbb08e',
  trim: 'eee4cb',
  stone: '9a9385',
  carved: 'b2a48e',
  roof: '43464d',
  seam: '4c4d52',
  onion: '343237',
  dark: '221f20',
  glass: '48525a',
  brown: '604036',
  timber: '705040',
  cloth: 'd8d9cb',
  blue: '7aa9b9',
  face: 'c5ae94',
});
export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.93),
  details: surface('trim', 'plaster_lime', 0.92),
  base: surface('foundation', 'stone_limestone_weathered', 0.98),
  roof: surface('roof', 'metal_standing_seam', 0.76, 0.22),
  cupola: surface('roof', 'metal_copper', 0.73, 0.29),
  wood: surface('trim', 'wood_plain', 0.86),
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.57 },
};

const transform = ([x, y, z]) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const point = ([x, y, z]) => transform([x, y + site.threshold, z]);
const draw = (out, slot, points, normal, tint) =>
  face(out, slot, points.map(point), transform(normal), tint);
const link = (out, slot, a, b, width, depth, tint) =>
  beam(out, slot, point(a), point(b), width, depth, tint);
const rectangle = (l, r, n, s, y) => [
  [l, y, s],
  [r, y, s],
  [r, y, n],
  [l, y, n],
];
const prism = (out, slot, l, r, n, s, lo, hi, tint) =>
  loft(
    out,
    slot,
    [rectangle(l, r, n, s, lo), rectangle(l, r, n, s, hi)].map((row) => row.map(point)),
    tint,
  );
const roofPoint = ([x, z], y) => [x, y, z];
const skin = site.plan.map((a, i) => {
  const b = site.plan[(i + 1) % site.plan.length];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / length;
  const dz = (b[1] - a[1]) / length;
  return {
    length,
    normal: [dz, 0, -dx],
    at: (u, y, d = 0) => [a[0] + dx * u + dz * d, y, a[1] + dz * u - dx * d],
  };
});
const band = (out, slot, edge, from, to, low, high, depth, tint) =>
  draw(
    out,
    slot,
    [
      edge.at(from, low, depth),
      edge.at(to, low, depth),
      edge.at(to, high, depth),
      edge.at(from, high, depth),
    ],
    edge.normal,
    tint,
  );

function openings(out, edge, bottom, top, cuts, tier, wallTint = color.plaster) {
  const emitWall = (lo, hi, y0, y1) => {
    if (hi - lo > 0.0001 && y1 - y0 > 0.0001) band(out, 'wall', edge, lo, hi, y0, y1, 0, wallTint);
  };
  let next = 0;
  for (const { u, low, spring, half, arch, depth, fill, slot, trim } of cuts) {
    const l = u - half;
    const r = u + half;
    emitWall(next, l, bottom, top);
    emitWall(l, r, bottom, low);
    const divisions = [5, 8, 12, 18][tier];
    const shape = [
      [l, low],
      [r, low],
    ];
    for (let j = 0; j <= divisions; j++) {
      const a = (j * Math.PI) / divisions;
      shape.push([u + Math.cos(a) * half, spring + Math.sin(a) * arch]);
    }
    for (let j = 2; j < shape.length - 1; j++) {
      const [a, y] = shape[j];
      const [b, Y] = shape[j + 1];
      draw(
        out,
        'wall',
        [edge.at(a, y), edge.at(b, Y), edge.at(b, top), edge.at(a, top)],
        edge.normal,
        wallTint,
      );
    }
    draw(
      out,
      slot,
      shape.map(([u, y]) => edge.at(u, y, -depth)),
      edge.normal,
      fill,
    );
    for (let j = 0; j < shape.length; j++) {
      const [a, y] = shape[j];
      const [b, Y] = shape[(j + 1) % shape.length];
      draw(
        out,
        trim ? 'base' : 'details',
        [edge.at(a, y), edge.at(b, Y), edge.at(b, Y, -depth), edge.at(a, y, -depth)],
        [edge.normal[2] * (Y - y), b - a, -edge.normal[0] * (Y - y)],
        trim ? color.stone : color.reveal,
      );
    }
    if (trim && tier > 0) {
      for (let j = 1; j < shape.length; j++) {
        const [a, y] = shape[j],
          [b, Y] = shape[(j + 1) % shape.length];
        link(
          out,
          'base',
          edge.at(a, y, 0.01),
          edge.at(b, Y, 0.01),
          0.14,
          0.11,
          j % 3 === 0 ? color.carved : color.stone,
        );
      }
      band(out, 'base', edge, l - 0.15, r + 0.15, low - 0.12, low, 0.1, color.carved);
    }
    next = r;
  }
  emitWall(next, edge.length, bottom, top);
}

const cut = (u, low, spring, half, arch, depth, fill, slot = 'glass', trim = false) => ({
  u,
  low,
  spring,
  half,
  arch,
  depth,
  fill,
  slot,
  trim,
});
const sideWindow = (u) => cut(u, 2.08, 4.75, 0.435, 0.4, 0.22, color.glass);
const towerCenter = 1.088;
const eaves = 6.22;
const bellFloor = 7.06;
const bellCap = 10.41;
const sacristyEaves = 4.63;

function envelope(out, tier) {
  for (const [i, edge] of skin.entries()) {
    const j = (i + 1) % skin.length;
    const baseA = site.foundationBottom[i] - site.threshold;
    const baseB = site.foundationBottom[j] - site.threshold;
    const stoneA = site.groundAtCorners[i] - site.threshold + 0.31;
    const stoneB = site.groundAtCorners[j] - site.threshold + 0.31;
    const annex = i >= 8 && i <= 12;
    const front = i === 0;
    const top = annex ? sacristyEaves : front ? bellFloor : eaves;
    const tint = annex ? color.shade : color.plaster;
    draw(
      out,
      'base',
      [
        edge.at(0, baseA, 0.025),
        edge.at(edge.length, baseB, 0.025),
        edge.at(edge.length, stoneB, 0.025),
        edge.at(0, stoneA, 0.025),
      ],
      edge.normal,
      color.stone,
    );
    if (front) {
      // Separate lower and upper registers keep both visible openings recessed.
      openings(
        out,
        edge,
        -0.09,
        3.07,
        [cut(edge.length * 0.49, 0.02, 1.95, 0.66, 0.67, 0.39, color.brown, 'wood')],
        tier,
      );
      openings(
        out,
        edge,
        3.07,
        top,
        [cut(edge.length * 0.49, 3.58, 5.26, 0.37, 0.41, 0.33, color.dark)],
        tier,
      );
      const u = edge.length * 0.49;
      band(out, 'wood', edge, u - 0.026, u + 0.026, 0.04, 1.97, -0.375, color.dark);
      if (tier >= 2)
        for (const offset of [-0.46, -0.28, 0.28, 0.46])
          band(
            out,
            'wood',
            edge,
            u + offset - 0.014,
            u + offset + 0.014,
            0.08,
            1.88,
            -0.374,
            color.timber,
          );
    } else {
      let cuts = [];
      if (i === 2)
        cuts = [cut(edge.length * 0.52, 0.83, 2.71, 0.59, 0.49, 0.41, color.stone, 'base', true)];
      if (i === 5 || i === 18)
        cuts = [sideWindow(edge.length * 0.31), sideWindow(edge.length * 0.72)];
      if (i === 8) {
        const low =
          Math.max(site.groundAtCorners[i], site.groundAtCorners[j]) - site.threshold + 0.06;
        cuts = [cut(edge.length * 0.5, low, low + 1.48, 0.36, 0.31, 0.23, color.brown, 'wood')];
      }
      if (i === 15) cuts = [sideWindow(edge.length * 0.49)];
      openings(out, edge, Math.min(stoneA, stoneB) - 0.18, top, cuts, tier, tint);
    }
    if (!annex) {
      band(out, 'details', edge, 0, edge.length, eaves - 0.185, eaves - 0.05, 0.06, color.trim);
      if (tier > 1)
        band(out, 'details', edge, 0, edge.length, eaves - 0.048, eaves, 0.075, color.trim);
    }
  }
  // The north annex sits against the tall east chancel wall.
  const [a, b] = [site.plan[8], site.plan[13]];
  draw(
    out,
    'wall',
    [roofPoint(a, 3.47), roofPoint(b, 3.47), roofPoint(b, eaves), roofPoint(a, eaves)],
    [0, 0, -1],
    color.plaster,
  );
}

function roof(out, tier) {
  const z = towerCenter,
    north = -3.56,
    south = 5.61,
    h = 8.83;
  const west = -6.64,
    hips = 1.94;
  const ridgeA = [west, h, z],
    ridgeB = [hips, h, z];
  const flank = [
    [north, [0, 0, -1]],
    [south, [0, 0, 1]],
  ];
  for (const [side, normal] of flank) {
    const a = [west, eaves, side],
      b = [hips, eaves, side];
    draw(out, 'roof', [a, b, ridgeB, ridgeA], normal, color.roof);
    if (tier >= 2) {
      const count = tier === 2 ? 12 : 20;
      for (let i = 0; i <= count; i++) {
        const x = mix(west, hips, i / count);
        link(out, 'roof', [x, eaves + 0.024, side], [x, h + 0.024, z], 0.021, 0.018, color.seam);
      }
    }
  }
  const eastern = [
    [hips, north],
    [3.87, -3.1],
    [6.98, -1.0],
    [7.78, 0.55],
    [6.79, 2.51],
    [4.49, 4.54],
    [hips, south],
  ];
  for (let i = 1; i < eastern.length; i++) {
    draw(
      out,
      'roof',
      [roofPoint(eastern[i - 1], eaves), roofPoint(eastern[i], eaves), ridgeB],
      [0, 1, 0],
      color.roof,
    );
    if (tier >= 2)
      link(
        out,
        'roof',
        roofPoint(eastern[i], eaves + 0.025),
        [hips, h + 0.033, z],
        0.024,
        0.018,
        color.seam,
      );
  }
  const port = [site.plan[3], site.plan[21]];
  draw(
    out,
    'wall',
    [roofPoint(port[0], eaves), roofPoint(port[1], eaves), ridgeA],
    [-1, 0, 0],
    color.plaster,
  );
  const annex = site.plan.slice(8, 14);
  const ridge = [6.1, 5.19, -2.99];
  for (let i = 0; i < annex.length; i++) {
    const a = annex[i],
      b = annex[(i + 1) % annex.length];
    draw(
      out,
      'roof',
      [roofPoint(a, sacristyEaves), roofPoint(b, sacristyEaves), ridge],
      [0, 1, 0],
      color.roof,
    );
  }
  link(out, 'roof', ridgeA, ridgeB, 0.05, 0.04, color.seam);
}

function bell(out, tier) {
  const l = -7.75,
    r = -4.46,
    n = -0.77,
    s = 2.96;
  const loop = [
    [l, s],
    [r, s],
    [r, n],
    [l, n],
  ];
  const bottom = bellFloor - 0.23;
  prism(out, 'wall', l + 0.085, r, n, s, eaves - 0.08, bottom, color.plaster);
  prism(out, 'details', l - 0.1, r + 0.1, n - 0.11, s + 0.11, bottom, bellFloor, color.trim);
  prism(
    out,
    'glass',
    l + 0.47,
    r - 0.47,
    n + 0.47,
    s - 0.47,
    bellFloor,
    bellCap - 0.38,
    color.dark,
  );
  for (let i = 0; i < loop.length; i++) {
    const [x, z] = loop[i],
      [X, Z] = loop[(i + 1) % loop.length];
    const length = Math.hypot(X - x, Z - z);
    const dx = (X - x) / length,
      dz = (Z - z) / length;
    const edge = {
      length,
      normal: [-dz, 0, dx],
      at: (u, y, d = 0) => [x + u * dx - d * dz, y, z + u * dz + d * dx],
    };
    const u = length / 2;
    openings(
      out,
      edge,
      bellFloor,
      bellCap - 0.35,
      [cut(u, bellFloor + 0.42, bellFloor + 2.07, 0.41, 0.42, 0.36, color.dark)],
      tier,
    );
    if (tier > 0) {
      const rows = tier === 1 ? 5 : 10;
      for (let j = 0; j < rows; j++) {
        const y = bellFloor + 0.49 + (j * 1.48) / rows;
        band(out, 'wood', edge, u - 0.395, u + 0.395, y, y + 0.079, -0.265, color.dark);
      }
    }
  }
  prism(
    out,
    'details',
    l - 0.15,
    r + 0.15,
    n - 0.15,
    s + 0.15,
    bellCap - 0.37,
    bellCap - 0.11,
    color.trim,
  );
  prism(
    out,
    'roof',
    l - 0.2,
    r + 0.2,
    n - 0.19,
    s + 0.19,
    bellCap - 0.103,
    bellCap + 0.015,
    color.roof,
  );
  const cx = (l + r) / 2,
    cz = (n + s) / 2;
  const sections =
    tier === 0
      ? [
          [0, 1.2],
          [0.48, 1.61],
          [1.14, 1.45],
          [1.92, 0.69],
          [2.26, 0.62],
        ]
      : [
          [0, 1.2],
          [0.16, 1.43],
          [0.43, 1.62],
          [0.75, 1.65],
          [1.07, 1.52],
          [1.49, 1.17],
          [1.84, 0.77],
          [2.14, 0.64],
          [2.26, 0.6],
        ];
  const count = [12, 20, 28, 40][tier];
  const onion = ([y, radius]) =>
    Array.from({ length: count }, (_, i) => {
      const a = (-i / count) * Math.PI * 2 + Math.PI / 4;
      return point([cx + radius * Math.cos(a), bellCap + y, cz + radius * Math.sin(a)]);
    });
  loft(out, 'cupola', sections.map(onion), color.onion);
  const lantern = bellCap + 2.26,
    top = lantern + 1.12;
  prism(out, 'cupola', cx - 0.57, cx + 0.57, cz - 0.57, cz + 0.57, lantern, top, color.onion);
  for (const sign of [-1, 1]) {
    const z = cz + sign * 0.575,
      x = cx + sign * 0.575;
    draw(
      out,
      'glass',
      [
        [cx - 0.15, lantern + 0.25, z],
        [cx + 0.15, lantern + 0.25, z],
        [cx + 0.15, top - 0.2, z],
        [cx - 0.15, top - 0.2, z],
      ],
      [0, 0, sign],
      color.dark,
    );
    draw(
      out,
      'glass',
      [
        [x, lantern + 0.25, cz - 0.15],
        [x, lantern + 0.25, cz + 0.15],
        [x, top - 0.2, cz + 0.15],
        [x, top - 0.2, cz - 0.15],
      ],
      [sign, 0, 0],
      color.dark,
    );
  }
  const lower = rectangle(cx - 0.69, cx + 0.69, cz - 0.69, cz + 0.69, top);
  loft(
    out,
    'cupola',
    [lower, rectangle(cx - 0.25, cx + 0.25, cz - 0.25, cz + 0.25, top + 0.48)].map((ring) =>
      ring.map(point),
    ),
    color.onion,
  );
  const orb = top + 0.48;
  const orbSides = tier === 0 ? 8 : count;
  loft(
    out,
    'cupola',
    [
      [orb, 0.13],
      [orb + 0.145, 0.235],
      [orb + 0.3, 0.13],
      [orb + 0.365, 0.025],
    ].map(([y, rad]) =>
      Array.from({ length: orbSides }, (_, i) => {
        const a = (-2 * Math.PI * i) / orbSides;
        return point([cx + rad * Math.cos(a), y, cz + rad * Math.sin(a)]);
      }),
    ),
    color.seam,
  );
  link(out, 'cupola', [cx, orb + 0.295, cz], [cx, orb + 1.015, cz], 0.048, 0.043, color.seam);
  link(
    out,
    'cupola',
    [cx - 0.24, orb + 0.76, cz],
    [cx + 0.24, orb + 0.76, cz],
    0.045,
    0.041,
    color.seam,
  );
}

function approach(out, tier) {
  prism(out, 'base', -8.15, -7.66, 0.3, 1.93, -0.34, 0.025, color.carved);
  prism(out, 'base', -8.34, -7.84, 0.23, 2.0, -0.39, -0.1, color.stone);
  link(out, 'wood', [-6.76, 0.12, 4.64], [-6.76, 3.41, 4.64], 0.13, 0.14, color.timber);
  link(out, 'wood', [-6.76, 2.73, 4.12], [-6.76, 2.73, 5.16], 0.13, 0.12, color.timber);
  if (tier === 0) return;
  const edge = skin[2],
    u = edge.length * 0.52;
  const centered = (y, w, d) => [
    edge.at(u - w, y, d),
    edge.at(u + w, y, d),
    edge.at(u + w, y, d + 0.091),
    edge.at(u - w, y, d + 0.091),
  ];
  loft(
    out,
    'details',
    [
      [1.03, 0.22, -0.18],
      [1.53, 0.165, -0.172],
      [2.14, 0.168, -0.16],
      [2.4, 0.124, -0.15],
    ].map(([y, w, d]) => centered(y, w, d).map(point)),
    color.cloth,
  );
  const mantle = [
    edge.at(u - 0.13, 1.15, -0.03),
    edge.at(u - 0.045, 1.15, -0.025),
    edge.at(u + 0.085, 2.31, -0.06),
    edge.at(u + 0.045, 2.43, -0.082),
  ];
  draw(out, 'details', mantle, edge.normal, color.blue);
  loft(
    out,
    'details',
    [
      [2.36, 0.074, -0.131],
      [2.48, 0.086, -0.126],
      [2.58, 0.049, -0.12],
    ].map(([y, w, d]) => centered(y, w, d).map(point)),
    color.face,
  );
  if (tier < 2) return;
  for (const side of [-1, 1]) {
    const z = 1.09 + side * 0.95;
    for (let j = 0; j < 3; j++) {
      const x = -8.23 + j * 0.3;
      link(out, 'cupola', [x, -0.22, z], [x, 0.67, z], 0.045, 0.045, color.roof);
    }
    link(out, 'cupola', [-8.3, 0.67, z], [-7.63, 0.67, z], 0.06, 0.045, color.roof);
  }
}

function build(out, tier) {
  envelope(out, tier);
  roof(out, tier);
  bell(out, tier);
  approach(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
