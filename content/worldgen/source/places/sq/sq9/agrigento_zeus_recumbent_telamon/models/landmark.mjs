/** The present recumbent outdoor cast, traced fragment by fragment from a published near-vertical display photograph. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../cast-plan.json' with { type: 'json' };
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  cast: surface('trim', 'stone_limestone_weathered', 0.98),
  bedding: surface('wall', 'stone_limestone_raw', 0.98),
};
const tint = palette({
  goldBuff: 'c5ae8a',
  warmGray: 'baaa95',
  cream: 'cebda4',
  mottled: 'b6a88f',
  sand: 'cab18b',
  smoothBed: 'b8a081',
  patch: 'ae9473',
});
const colors = [tint.goldBuff, tint.warmGray, tint.cream, tint.mottled, tint.sand, tint.cream];
const positions = ([x, z], y) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const scale = site.castLength / plan.lengthPixels;
const meters = ([x, z]) => [(x - plan.centerPixels[0]) * scale, (z - plan.centerPixels[1]) * scale];

function grade(x, z) {
  const s = x + 5,
    t = z + 3,
    i = Math.floor(s),
    j = Math.floor(t);
  const a = site.grade[j],
    b = site.grade[j + 1];
  return mix(mix(a[i], a[i + 1], s - i), mix(b[i], b[i + 1], s - i), t - j);
}

const centerOf = (outline) =>
  [0, 1].map((j) => outline.reduce((sum, p) => sum + p[j], 0) / outline.length);
function oriented(outline) {
  const area = outline.reduce((sum, [x, z], i) => {
    const [nx, nz] = outline[(i + 1) % outline.length];
    return sum + x * nz - nx * z;
  }, 0);
  return area > 0 ? outline.toReversed() : outline;
}

function fan(out, slot, ring, center, color, reverse = false) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const points = reverse ? [center, b, a] : [center, a, b];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      normalFor(...points),
      points.map((p) => [p[0], p[2]]),
      color,
    );
  }
}

function rock(out, tier, slot, polygon, low, high, color, seed) {
  const outline = oriented(
    tier === 0 && polygon.length > 5
      ? Array.from({ length: 5 }, (_, i) => polygon[Math.floor((i * polygon.length) / 5)])
      : polygon,
  );
  const center = centerOf(outline),
    h = high - low;
  const intervals = tier === 3 && slot === 'cast' ? 2 : 1;
  const edges = outline.flatMap((p, i) => {
    const q = outline[(i + 1) % outline.length];
    return intervals === 1
      ? [p]
      : [p.map((v, j) => mix(v, q[j], 0.19)), p.map((v, j) => mix(v, q[j], 0.81))];
  });
  const ring = (radius, height) =>
    edges.map(([x, z], i) => {
      const chip = (((seed * 7 + i * 13) % 17) / 17 - 0.5) * (tier >= 2 ? 0.042 : 0.022);
      const y = low + h * height + (height > 0.1 ? chip : 0);
      return positions(
        [center[0] + (x - center[0]) * radius, center[1] + (z - center[1]) * radius],
        y,
      );
    });
  const profiles =
    slot === 'bedding'
      ? [
          [0.94, 0],
          [1, 0.76],
          [0.89, 1],
        ]
      : tier === 0
        ? [
            [0.86, 0],
            [1, 0.54],
            [0.86, 0.89],
          ]
        : tier === 1
          ? [
              [0.86, 0],
              [1, 0.39],
              [0.96, 0.73],
              [0.81, 0.92],
            ]
          : [
              [0.81, 0],
              [0.96, 0.19],
              [1, 0.4],
              [0.97, 0.64],
              [0.86, 0.84],
              [0.66, 0.965],
            ];
  const rings = profiles.map(([r, y]) => ring(r, y));
  const first = rings[0],
    last = rings.at(-1);
  loft(out, slot, rings, color, { cap: false });
  fan(out, slot, first, positions(center, low), color, true);
  const offset = tier === 3 && slot === 'cast' ? 0.052 : 0;
  fan(out, slot, last, positions([center[0] + offset, center[1] - offset * 0.5], high), color);
}

function supportBed(out, tier) {
  const bands = [
    [
      [-3.85, -0.93],
      [-2.4, -1.02],
      [-1.05, -0.87],
      [0.46, -0.92],
      [1.57, -0.73],
      [2.82, -0.65],
      [3.93, -0.51],
      [3.94, -0.11],
      [3.17, -0.02],
      [1.62, -0.08],
      [0.56, -0.04],
      [-0.81, -0.02],
      [-2.43, -0.1],
      [-3.82, -0.12],
    ],
    [
      [-3.68, 0.13],
      [-2.52, 0.08],
      [-0.87, 0.16],
      [0.48, 0.11],
      [1.56, 0.18],
      [2.96, 0.17],
      [3.94, 0.16],
      [3.96, 0.57],
      [3.06, 0.64],
      [1.63, 0.69],
      [0.39, 0.89],
      [-0.91, 0.86],
      [-2.58, 0.92],
      [-3.67, 1.07],
    ],
    [
      [-3.77, -0.43],
      [-2.79, -0.33],
      [-2.62, 0.44],
      [-3.68, 0.47],
    ],
  ];
  for (const [i, polygon] of bands.entries()) {
    const outline = oriented(polygon),
      center = centerOf(outline);
    const top = outline.map(([x, z]) => [
      x * 0.987 + center[0] * 0.013,
      z * 0.925 + center[1] * 0.075,
    ]);
    const rings = [
      outline.map((p) => positions(p, grade(...p) - 0.19)),
      top.map((p) => positions(p, grade(...p) + 0.3 - (Math.abs(p[0]) > 2 ? 0.06 : 0))),
    ];
    loft(out, 'bedding', rings, i === 1 ? tint.patch : tint.smoothBed, { cap: false });
    // The long outline of each bedding band is shallow and monotone, with a dense top strip.
    const beddingTop = rings[1];
    const first = i === 2 ? 2 : 7;
    for (let j = 0; j < first - 1; j++) {
      const opposite = beddingTop.length - 1 - j;
      const points = [
        beddingTop[j],
        beddingTop[j + 1],
        beddingTop[opposite - 1],
        beddingTop[opposite],
      ];
      for (const triangle of [
        [points[0], points[1], points[2]],
        [points[0], points[2], points[3]],
      ])
        out.addTriangle(
          'bedding',
          'palette:#ffffff',
          triangle,
          normalFor(...triangle),
          triangle.map((p) => [p[0], p[2]]),
          tint.smoothBed,
        );
    }
    if (tier >= 2 && i === 2) {
      for (const z of [-0.83, 0.79]) {
        const block = [
          [-3.72, z - 0.18],
          [-3.43, z - 0.18],
          [-3.36, z + 0.17],
          [-3.66, z + 0.18],
        ];
        rock(
          out,
          tier,
          'bedding',
          block,
          grade(-3.57, z) - 0.09,
          grade(-3.57, z) + 0.54,
          tint.smoothBed,
          4,
        );
      }
    }
  }
}

function build(out, tier) {
  supportBed(out, tier);
  // A shallow run of exposed connective cast fabric follows the chest photographs.
  // It stops above the open split between the independently cast legs.
  const seam = [
    [356, 382],
    [381, 379],
    [410, 385],
    [437, 386],
    [468, 387],
    [483, 401],
    [466, 410],
    [438, 410],
    [409, 407],
    [377, 413],
    [357, 408],
  ].map(meters);
  rock(out, tier, 'cast', seam, 0.26, 0.91, tint.warmGray, 34);
  for (const [i, fragment] of plan.pieces.entries()) {
    const outline = fragment.outline.map(meters),
      center = centerOf(outline);
    const y = grade(...center);
    const color = colors[(i * 7 + Math.floor(i / 3)) % colors.length];
    // The body rests low in its bedding. Tilted terminal fragments keep their full relief.
    const maximum = i > 7 && i < 25 ? fragment.height * 0.89 : fragment.height;
    rock(out, tier, 'cast', outline, y + 0.18, y + maximum, color, i + 3);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
