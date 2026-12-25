/** Gorai's octagonal pagoda: gabled canopy on red pillars, stepped terraces, bell, ringed spire. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import ground from '../map-frame.json' with { type: 'json' };

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.86, metallic: 0 },
  gold: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'warm gilt dome',
    roughness: 0.52,
    metallic: 0.14,
  },
  rim: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'gold collar moulding',
    roughness: 0.46,
    metallic: 0.2,
  },
  recess: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'shadowed openings',
    roughness: 0.86,
    metallic: 0,
  },
  red: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'red canopy and pillars',
    roughness: 0.82,
    metallic: 0,
  },
};

const gilt = [0.8, 0.62, 0.25];
const goldLight = [0.88, 0.72, 0.35];
const darkGold = [0.6, 0.43, 0.15];
const umbrella = [0.47, 0.36, 0.17];
const red = [0.63, 0.1, 0.085];
const soffitColor = [0.3, 0.26, 0.2];
const wallStone = [0.52, 0.38, 0.34];
const scroll = [0.56, 0.3, 0.12];
const tablet = [0.34, 0.1, 0.09];
const shadow = [0.085, 0.056, 0.046];
const pavement = [0.68, 0.65, 0.59];
const pinkStone = [0.67, 0.47, 0.39];
const octagonOffset = Math.PI / 8;
const stairAngle = (5 * Math.PI) / 4;
const modelDatum = ground.modelDatumElevationMeters;

function polarPoint(angle, along, height, outward, center = [0, 0]) {
  return [
    center[0] + Math.cos(angle) * outward + Math.sin(angle) * along,
    height,
    center[1] + Math.sin(angle) * outward - Math.cos(angle) * along,
  ];
}

function radialBlock(out, slot, angle, [left, right, inside, outside], y0, y1, color, center) {
  const ring = (y) =>
    [
      [left, inside],
      [left, outside],
      [right, outside],
      [right, inside],
    ].map(([x, r]) => polarPoint(angle, x, y, r, center));
  loft(out, slot, [ring(y0), ring(y1)], color);
}

function lathe(out, slot, profile, sides, color, center = [0, 0], offset = 0) {
  loft(
    out,
    slot,
    profile.map(([y, radius]) => radialRing(y, radius, radius, sides, center, offset)),
    color,
  );
}

function plinth(out, detail) {
  lathe(
    out,
    'footing',
    [
      [-10.5, 59.0],
      [-0.1, 59.0],
      [0.15, 58.8],
    ],
    8,
    pavement,
    [0, 0],
    octagonOffset,
  );
}

// Heights and radii below follow the photograph from the paved court. The published 96.12 m and
// the canopy corner fix its scale: bell foot 45 m, neck 58 m, bud 74 m, umbrella 84 m.
const rim = 57;
const eaves = 4.6;
const fasciaTop = 9.4;
const wallRadius = 48.5;
const faceOf = (radius) => radius * Math.cos(octagonOffset);

function canopy(out, detail) {
  const ring = (slot, profile, color) =>
    loft(
      out,
      slot,
      profile.map(([y, radius]) => radialRing(y, radius, radius, 8, [0, 0], octagonOffset)),
      color,
      { cap: false },
    );
  ring(
    'stone',
    [
      [0.1, wallRadius],
      [6.3, wallRadius],
    ],
    wallStone,
  );
  ring(
    'recess',
    [
      [6.3, wallRadius - 0.1],
      [eaves, rim],
    ],
    soffitColor,
  );
  if (detail === 'skyline') {
    ring(
      'rim',
      [
        [eaves, rim],
        [fasciaTop, rim],
      ],
      gilt,
    );
  } else {
    // A deep gilt band between narrow red and gold mouldings.
    for (const [low, high, slot, color] of [
      [eaves, 4.95, 'red', red],
      [4.95, 7.75, 'rim', gilt],
      [7.75, 8.15, 'red', red],
      [8.15, 8.5, 'rim', goldLight],
      [8.5, 9, 'red', red],
      [9, fasciaTop, 'rim', goldLight],
    ])
      ring(
        slot,
        [
          [low, rim],
          [high, rim],
        ],
        color,
      );
  }
  ring(
    'gold',
    [
      [fasciaTop, rim],
      [10.6, 46.9],
    ],
    gilt,
  );
  const sideHalf = rim * Math.sin(octagonOffset);
  for (let side = 0; side < 8; side++) {
    const angle = (side * Math.PI) / 4;
    const corner = angle + octagonOffset;
    gable(out, corner, 0, rim - 1.1, [detail === 'skyline' ? 11 : 10.4, 8.2], detail);
    const places = detail === 'skyline' ? [0] : [-12.3, -4.1, 4.1, 12.3];
    for (const along of places)
      gable(out, angle, along, faceOf(rim) - 0.6, [detail === 'skyline' ? 20 : 7.5, 5.6], detail);
    if (detail === 'skyline') continue;
    for (const [at, along, r] of [
      [corner, 0, rim - 2.6],
      [angle, -7.4, faceOf(rim - 2.6)],
      [angle, 7.4, faceOf(rim - 2.6)],
    ])
      pillar(out, polarPoint(at, along, 0, r), detail);
    openings(out, angle, detail);
    if (detail !== 'master') continue;
    // The scrollwork on the band shows its red ground through in a regular rhythm.
    const count = 21;
    for (let i = 0; i < count; i++) {
      const mid = ((i + 0.5) / count - 0.5) * 2 * (sideHalf - 0.6);
      const tilt = i % 2 ? 0.55 : -0.55;
      const points = [
        [mid - 0.62, 6.35 - tilt],
        [mid + tilt * 0.4, 7.4],
        [mid + 0.62, 6.35 + tilt],
        [mid - tilt * 0.4, 5.3],
      ].map(([along, y]) => polarPoint(angle, along, y, faceOf(rim) + 0.05));
      flat(out, 'red', points, angle, scroll);
    }
  }
}

/** A flat panel whose seen side faces outward along `angle`. */
function flat(out, slot, points, angle, color, back = false) {
  const towards = [Math.cos(angle), Math.sin(angle)];
  const n = normalFor(...points.slice(0, 3));
  const outward = n[0] * towards[0] + n[2] * towards[1] > 0;
  const p = outward === back ? [...points].reverse() : points;
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
  ];
  for (let i = 1; i + 1 < p.length; i++) {
    const triangle = [p[0], p[i], p[i + 1]];
    out.addTriangle(slot, 'palette:#ffffff', triangle, normalFor(...triangle), uv, color);
  }
}

/** A flame gable: stepped golden wings over a red arch, standing on the edge of the canopy. */
function gable(out, angle, along, r, [width, height], detail) {
  const place = ([u, v], sign, depth) =>
    polarPoint(angle, along + sign * u * width, fasciaTop - 0.25 + v * height, r + depth);
  if (detail === 'skyline') {
    const points = [
      [0.5, 0, 1],
      [0, 1, 1],
      [0.5, 0, -1],
    ].map(([u, v, sign]) => place([u, v], sign, 0));
    flat(out, 'rim', points, angle, gilt);
    flat(out, 'rim', points, angle, darkGold, true);
    return;
  }
  const outer = [
    [0, 1],
    [0.04, 0.8],
    [0.08, 0.66],
    [0.23, 0.5],
    [0.4, 0.34],
    [0.43, 0],
  ];
  const arch = [
    [0, 0.45],
    [0.02, 0.43],
    [0.05, 0.39],
    [0.12, 0.27],
    [0.21, 0.13],
    [0.23, 0],
  ];
  const fine = detail === 'master';
  const keep = fine ? [0, 1, 2, 3, 4, 5] : [0, 2, 4, 5];
  const thick = 0.22;
  const horn = [
    [0.41, 0],
    [0.47, 0.03],
    [0.5, 0.58],
    [0.44, 0.27],
  ];
  for (const sign of [-1, 1]) {
    for (let k = 1; k < keep.length; k++) {
      const [i, j] = [keep[k - 1], keep[k]];
      const piece = (depth) =>
        [outer[i], outer[j], arch[j], arch[i]].map((q) => place(q, sign, depth));
      flat(out, 'rim', piece(thick), angle, k % 2 ? goldLight : gilt);
      flat(out, 'rim', piece(-thick), angle, darkGold, true);
      if (!fine) continue;
      // The arch has a red edge.
      const inner = ([u, v]) => [Math.max(0, u - 0.045), v === 0 ? 0 : v - 0.075];
      const lining = [arch[i], arch[j], inner(arch[j])];
      // At the crown three of the four corners stand on the centre line.
      if (inner(arch[j])[0] > 0) lining.push(inner(arch[i]));
      flat(
        out,
        'red',
        lining.map((q) => place(q, sign, thick + 0.06)),
        angle,
        red,
      );
    }
    if (!fine) continue;
    // The upswept horn at each end.
    flat(
      out,
      'red',
      horn.map((q) => place(q, sign, thick + 0.08)),
      angle,
      red,
    );
    flat(
      out,
      'red',
      horn.map((q) => place(q, sign, -thick - 0.08)),
      angle,
      red,
      true,
    );
  }
}

function pillar(out, [x, , z], detail) {
  const fine = detail === 'master';
  const sides = fine ? 8 : 4;
  const part = (slot, profile, color) =>
    loft(
      out,
      slot,
      profile.map(([y, radius]) => radialRing(y, radius, radius, sides, [x, z])),
      color,
      { cap: false },
    );
  if (!fine) {
    part(
      'rim',
      [
        [0.1, 1],
        [2.4, 0.9],
      ],
      gilt,
    );
    part(
      'red',
      [
        [2.4, 0.9],
        [5.35, 1],
      ],
      red,
    );
    return;
  }
  part(
    'red',
    [
      [0.1, 1.2],
      [0.85, 0.85],
    ],
    red,
  );
  part(
    'rim',
    [
      [0.85, 0.88],
      [2.6, 0.85],
    ],
    gilt,
  );
  part(
    'red',
    [
      [2.6, 0.82],
      [4.1, 0.8],
    ],
    red,
  );
  part(
    'rim',
    [
      [4.1, 0.85],
      [5.35, 1.15],
    ],
    goldLight,
  );
}

function openings(out, angle, detail) {
  const r = faceOf(wallRadius) + 0.06;
  for (const along of [-4.4, 0, 4.4]) {
    const half = 1.45;
    const arched = [
      [-half, 0.16],
      [half, 0.16],
      [half, 2.9],
      [half * 0.6, 3.9],
      [0, 4.25],
      [-half * 0.6, 3.9],
      [-half, 2.9],
    ];
    const plain = [arched[0], arched[1], [half, 3.7], [-half, 3.7]];
    const points = (detail === 'master' ? arched : plain).map(([u, y]) => polarPoint(angle, along + u, y, r));
    flat(out, 'recess', points, angle, shadow);
  }
  if (detail !== 'master') return;
  for (const along of [-15.2, -11.6, -8, 8, 11.6, 15.2]) {
    const panel = (half, low, high, depth) =>
      [
        [-half, low],
        [half, low],
        [half, high],
        [-half, high],
      ].map(([u, y]) => polarPoint(angle, along + u, y, r + depth));
    flat(out, 'rim', panel(1.25, 1.05, 3.5, 0), angle, gilt);
    flat(out, 'recess', panel(0.85, 1.4, 3.1, 0.05), angle, tablet);
  }
}

/** An octagon with cut corners whose sides step forward in the middle. */
function terraceRing(y, radius, stepped) {
  if (!stepped) return radialRing(y, radius, radius, 8, [0, 0], octagonOffset);
  const points = [];
  const face = faceOf(radius);
  const half = radius * Math.sin(octagonOffset);
  for (let side = 0; side < 8; side++) {
    const angle = (-side * Math.PI) / 4;
    // Runs the same way round as radialRing.
    for (const [t, out] of [
      [-0.94, 0],
      [-0.66, 0],
      [-0.66, 1],
      [0.66, 1],
      [0.66, 0],
      [0.94, 0],
    ])
      points.push(polarPoint(angle, t * half, y, face + out * Math.min(1, radius / 26)));
  }
  return points;
}

function terraces(out, detail) {
  const steps = [
    [10.55, 47],
    [14.1, 41.3],
    [17.7, 36.9],
    [21.3, 32.7],
    [24.9, 28.4],
    [28.5, 24.4],
    [32, 20.9],
    [35.2, 18.5],
    [38.2, 16.9],
    [41, 15.7],
    [43.4, 14],
    [45.2, 12.1],
  ];
  const stepped = detail === 'master';
  const kept = detail === 'skyline' ? steps.filter((_, i) => i % 2 === 0 || i === 11) : steps;
  const rings = [terraceRing(kept[0][0], kept[0][1], stepped)];
  for (let i = 1; i < kept.length; i++) {
    const [top, radius] = kept[i];
    const below = kept[i - 1][1];
    if (detail === 'skyline') {
      rings.push(terraceRing(top - 0.8, below - 0.6, false));
    } else {
      // Riser, projecting lip, then the walk in front of the next riser.
      rings.push(terraceRing(top - 0.75, below - 0.5, stepped));
      rings.push(terraceRing(top - 0.2, below - 0.05, stepped));
    }
    rings.push(terraceRing(top, radius, stepped));
  }
  loft(out, 'gold', rings, gilt, { cap: false });
  // The top walk is a fan about the centre, because the stepped ring is not convex.
  const last = rings.at(-1);
  const centre = [0, last[0][1], 0];
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
  ];
  for (let i = 0; i < last.length; i++) {
    const triangle = [last[i], last[(i + 1) % last.length], centre];
    out.addTriangle('gold', 'palette:#ffffff', triangle, normalFor(...triangle), uv, gilt);
  }
}

function dome(out, detail) {
  const sides = { master: 36, district: 12, skyline: 8 }[detail];
  const part = (slot, profile, color, count = sides) =>
    loft(
      out,
      slot,
      profile.map(([y, radius]) => radialRing(y, radius, radius, count)),
      color,
      { cap: false },
    );
  if (detail === 'skyline') {
    part(
      'gold',
      [
        [44.8, 12.2],
        [51.6, 10.3],
        [57.6, 6.4],
        [66, 4],
        [74.2, 3.2],
        [79.9, 1.5],
      ],
      gilt,
    );
    part(
      'rim',
      [
        [79.9, 1.5],
        [83.8, 2.1],
        [88.8, 0.4],
        [96.12, 0.05],
      ],
      umbrella,
      5,
    );
    return;
  }
  const fine = detail === 'master';
  part(
    'gold',
    [
      [44.9, 11.9],
      [45.5, 11.35],
      [46.8, 11.2],
      [49.3, 10.75],
      [51.5, 10.25],
    ],
    gilt,
  );
  part(
    'rim',
    [
      [51.5, 10.25],
      [51.55, 10.45],
      [51.95, 10.4],
      [52, 10.1],
    ],
    goldLight,
  );
  part(
    'gold',
    [
      [52, 10.1],
      [54, 9.35],
      [55.6, 8.45],
      [56.8, 7.35],
      [57.5, 6.3],
    ],
    gilt,
  );
  // Seven rings narrow the neck.
  const rings = fine ? 7 : 2;
  const neck = [];
  for (let i = 0; i < rings; i++) {
    const y = 57.5 + (i * 8) / rings;
    const step = 8 / rings;
    const radius = 6.25 - 2.35 * ((i + 0.5) / rings) ** 0.8;
    neck.push([y + step * 0.08, radius + 0.28], [y + step * 0.6, radius + 0.24]);
    neck.push([y + step * 0.7, radius - 0.1], [y + step, radius - 0.18]);
  }
  part('gold', [[57.5, 6.3], ...neck], gilt);
  // Two lotus bands with a beaded waist, then the smooth banana bud.
  part(
    'rim',
    [
      [65.5, 3.75],
      [65.8, 4.25],
      [67, 3.7],
      [68.3, 3.45],
      [68.6, 3.75],
      [69.1, 3.7],
      [69.4, 3.35],
      [71.2, 3.45],
      [71.9, 3.65],
      [72.1, 3.05],
    ],
    goldLight,
  );
  part(
    'gold',
    [
      [72.1, 3.05],
      [74.2, 3.15],
      [76.1, 2.8],
      [78, 2.1],
      [79.6, 1.5],
      [80.6, 1.2],
    ],
    gilt,
  );
  // The umbrella and its mast.
  part(
    'rim',
    [
      [80, 1.3],
      [80.3, 1.75],
      [82.4, 2.1],
      [84.4, 2.1],
      [86.1, 1.5],
      [87.3, 0.8],
      [88.8, 0.36],
      [90.2, 0.24],
      [90.4, 0.5],
      [90.9, 0.5],
      [91.2, 0.17],
      [96.12, 0.05],
    ],
    umbrella,
    fine ? 12 : 6,
  );
  if (!fine) return;
  for (let i = 0; i < 16; i++) {
    // Leaf pendants hang over the shoulder of the bell.
    const angle = (i / 16) * 2 * Math.PI;
    const points = [
      polarPoint(angle, -1, 56.65, 7.65),
      polarPoint(angle, 1, 56.65, 7.65),
      polarPoint(angle, 0, 54.1, 9.5),
    ];
    flat(out, 'rim', points, angle, darkGold);
  }
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * 2 * Math.PI;
    const points = [
      polarPoint(angle, -0.16, 80.4, 1.85),
      polarPoint(angle, 0.16, 80.4, 1.85),
      polarPoint(angle, 0.16, 84.3, 2.16),
      polarPoint(angle, -0.16, 84.3, 2.16),
    ];
    flat(out, 'rim', points, angle, goldLight);
  }
}

function mainStairs(out, detail) {
  const { upperRadius, lowerRadius, toeElevation } = ground.entrance;
  const top = 0.15;
  const toe = toeElevation - modelDatum;
  const count = { master: 40, district: 10, skyline: 2 }[detail];
  radialBlock(out, 'footing', stairAngle, [-7.9, 7.9, 53.6, upperRadius], -10.5, top, pavement);
  for (let i = 0; i < count; i++) {
    const start = upperRadius + ((lowerRadius - upperRadius) * i) / count;
    const end = upperRadius + ((lowerRadius - upperRadius) * (i + 1)) / count;
    const tread = top + ((toe - top) * (i + 0.5)) / count;
    radialBlock(out, 'footing', stairAngle, [-7.9, 7.9, start, end], -10.5, tread, pavement);
  }
  if (detail === 'skyline') return;
  for (const [left, right] of [
    [-20.3, -9.7],
    [9.7, 20.3],
  ]) {
    radialBlock(out, 'recess', stairAngle, [left, right, 54.48, 54.66], -2.55, -0.48, shadow);
    radialBlock(out, 'recess', stairAngle, [left, right, 54.48, 54.66], -5.15, -3.2, shadow);
  }
}

function companion(out, { position: center, floor }, detail) {
  const sides = { master: 24, district: 10, skyline: 8 }[detail];
  const rise = floor - modelDatum;
  const shifted = (profile) => profile.map(([y, radius]) => [y + rise, radius]);
  const base = [
    [-2.1, 11.7],
    [0.44, 11.7],
    [0.72, 10.8],
    [3.0, 10.8],
    [3.4, 10.0],
  ];
  lathe(
    out,
    'stone',
    shifted(detail === 'skyline' ? [base[0], base[4]] : base),
    8,
    pinkStone,
    center,
    octagonOffset,
  );
  const profile = [
    [3.21, 10.15],
    [4.05, 10.15],
    [4.72, 8.5],
    [6.05, 7.65],
    [8.07, 6.35],
    [10.1, 4.7],
    [11.3, 3.3],
    [12.2, 3.5],
    [13.05, 2.45],
    [15, 1.42],
    [17.26, 0.75],
    [18.28, 0.17],
  ];
  lathe(
    out,
    'gold',
    shifted(
      detail === 'skyline' ? profile.filter((_, i) => [0, 2, 5, 7, 9, 11].includes(i)) : profile,
    ),
    sides,
    gilt,
    center,
  );
  if (detail !== 'skyline')
    lathe(
      out,
      'rim',
      shifted([
        [11.7, 3.47],
        [11.95, 3.62],
        [12.11, 3.46],
      ]),
      sides,
      goldLight,
      center,
    );
  if (detail === 'master') {
    const portalDirection = Math.atan2(-center[1], -center[0]);
    for (const offset of [-2.3, 2.3])
      radialBlock(
        out,
        'recess',
        portalDirection,
        [offset - 1.15, offset + 1.15, 10.1, 10.72],
        0.5 + rise,
        2.95 + rise,
        shadow,
        center,
      );
  }
}

function pagoda(out, detail) {
  plinth(out, detail);
  canopy(out, detail);
  terraces(out, detail);
  dome(out, detail);
  mainStairs(out, detail);
  for (const site of ground.companions) companion(out, site, detail);
}

export const buildModel = (out) => pagoda(out, 'master');
export const buildDistrict = (out) => pagoda(out, 'district');
export const buildSkyline = (out) => pagoda(out, 'skyline');
