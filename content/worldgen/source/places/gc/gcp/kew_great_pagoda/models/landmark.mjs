/** The 2018 restored exterior of the Great Pagoda at Kew Gardens. */
import {
  beam,
  cross,
  loft,
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  palette,
  face as polygon,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: surface('wall', 'brick_flemish', 0.89),
  stone: surface('foundation', 'stone_limestone_raw', 0.94),
  slate: surface('roof', 'slate', 0.81),
  timber: surface('trim', 'wood_plain', 0.74),
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.47 },
  glaze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const color = palette({
  stockBrick: '93836d',
  recess: '766655',
  header: 'a99a82',
  paving: 'b5ab9a',
  rail: 'e7dac6',
  cream: 'd6c8ac',
  red: '8c4638',
  soffit: '244b42',
  lip: '31574f',
  slate: '626e75',
  blueLead: '6b757b',
  glass: '344856',
  doorway: '49362e',
  jade: '21735b',
  emerald: '155648',
  blue: '3766a0',
  gold: 'd3a34e',
  darkGold: 'a87f41',
  tongue: 'a9423c',
});
const { outline, pavingY } = site;
const roofEaves = [5.54, 11.0, 16.13, 21.1, 25.6, 29.95, 34.0, 37.8, 41.4, 44.78];
const roofWidths = [1, 0.69, 0.646, 0.607, 0.57, 0.534, 0.5, 0.463, 0.429, 0.399];
const towerWidths = [0.655, 0.467, 0.435, 0.404, 0.377, 0.35, 0.324, 0.3, 0.274, 0.251];
const ring = (scale, y) => outline.map(([x, z]) => [x * scale, y, z * scale]);
const morph = (a, b, t) => a + (b - a) * t;
const project = (a, b, t) => a.map((x, i) => morph(x, b[i], t));
const exterior = (a, b) => normalize([a[2] - b[2], 0, b[0] - a[0]]);
const pointAt = (a, b, u, y, depth = 0) => {
  const p = project(a, b, u);
  const n = exterior(a, b);
  return [p[0] + n[0] * depth, y, p[2] + n[2] * depth];
};
const loftProfile = (out, slot, profile, tint, cap = false) =>
  loft(
    out,
    slot,
    profile.map(([w, y]) => ring(w, y)),
    color[tint],
    { cap },
  );
const face = (out, slot, tint, points, normal) => polygon(out, slot, points, normal, tint);

function panel(out, slot, tint, a, b, u0, u1, floor, lintel, normal, depth = 0) {
  face(
    out,
    slot,
    color[tint],
    [
      pointAt(a, b, u0, floor, depth),
      pointAt(a, b, u1, floor, depth),
      pointAt(a, b, u1, lintel, depth),
      pointAt(a, b, u0, lintel, depth),
    ],
    normal,
  );
}

function archBay(out, floor, ceil, a, b, segmentCount, glazed, entry) {
  const normal = exterior(a, b);
  const span = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const radius = Math.min(span * 0.245, (ceil - floor) * 0.265);
  const half = radius / span;
  const sill = floor + (entry ? 0.045 : (ceil - floor) * 0.128);
  const spring = ceil - radius - (ceil - floor) * 0.095;
  const setback = -0.16 * Math.min(1, span / 4.5);
  const u0 = 0.5 - half,
    u1 = 0.5 + half;
  panel(out, 'masonry', 'stockBrick', a, b, 0, u0, floor, ceil, normal);
  panel(out, 'masonry', 'stockBrick', a, b, u1, 1, floor, ceil, normal);
  panel(out, 'masonry', 'stockBrick', a, b, u0, u1, floor, sill, normal);
  panel(
    out,
    glazed ? 'glass' : 'masonry',
    glazed ? (entry ? 'doorway' : 'glass') : 'recess',
    a,
    b,
    u0,
    u1,
    sill,
    spring,
    normal,
    setback,
  );
  const at = (u, y, depth = 0) => pointAt(a, b, u, y, depth);
  for (const [u, sign] of [
    [u0, 1],
    [u1, -1],
  ]) {
    const tangent = normalize(b.map((q, i) => (q - a[i]) * sign));
    face(
      out,
      'masonry',
      color.header,
      [at(u, sill), at(u, spring), at(u, spring, setback), at(u, sill, setback)],
      tangent,
    );
  }
  face(
    out,
    'masonry',
    color.header,
    [at(u0, sill), at(u1, sill), at(u1, sill, setback), at(u0, sill, setback)],
    [0, 1, 0],
  );
  for (let j = 0; j < segmentCount; j++) {
    const p = (Math.PI * j) / segmentCount,
      q = (Math.PI * (j + 1)) / segmentCount;
    const u = 0.5 - Math.cos(p) * half,
      v = 0.5 - Math.cos(q) * half;
    const y = spring + Math.sin(p) * radius,
      z = spring + Math.sin(q) * radius;
    face(out, 'masonry', color.stockBrick, [at(u, y), at(v, z), at(v, ceil), at(u, ceil)], normal);
    const revealNormal = normalFor(at(u, y), at(u, y, setback), at(v, z));
    face(
      out,
      'masonry',
      color.header,
      [at(u, y, setback), at(v, z, setback), at(v, z), at(u, y)],
      revealNormal,
    );
    face(
      out,
      glazed ? 'glass' : 'masonry',
      color[glazed ? (entry ? 'doorway' : 'glass') : 'recess'],
      [at(0.5, spring, setback), at(u, y, setback), at(v, z, setback)],
      normal,
    );
  }
  if (glazed && segmentCount >= 6) {
    const d = setback + 0.027;
    const t = Math.max(0.035, span * 0.016);
    beam(out, 'timber', at(u0, spring, d), at(u1, spring, d), t, t, color.cream);
    beam(out, 'timber', at(0.5, sill, d), at(0.5, spring + radius - 0.05, d), t, t, color.red);
    for (const u of [u0, u1])
      beam(out, 'timber', at(u, sill, d), at(u, spring, d), t, t, color.cream);
    if (segmentCount >= 8) {
      const to = spring + radius * 0.76;
      for (const side of [-1, 1])
        beam(
          out,
          'timber',
          at(0.5, spring, d),
          at(0.5 + half * 0.6 * side, to, d),
          t * 0.62,
          t * 0.62,
          color.red,
        );
    }
  }
}

function deckRoof(out, level, tier) {
  const y = roofEaves[level],
    w = roofWidths[level];
  const top = level === 0 ? 7.02 : level === 9 ? 45.65 : y + 0.64;
  const balcony = level === 9 ? w * 0.27 : towerWidths[level + 1] + (level === 0 ? 0.106 : 0.086);
  const inside = towerWidths[level] - 0.002;
  const depth = level === 0 ? 0.29 : 0.39 - level * 0.015;
  const shades =
    tier >= 2
      ? [
          [inside, y - depth * 0.82],
          [morph(inside, w, 0.32), y - depth * 0.68],
          [morph(inside, w, 0.48), y - depth * 0.52],
          [morph(inside, w, 0.68), y - depth * 0.36],
          [morph(inside, w, 0.81), y - depth * 0.23],
          [w, y - depth * 0.13],
          [w, y],
        ]
      : tier === 1
        ? [
            [inside, y - depth * 0.9],
            [w, y - depth * 0.12],
            [w, y],
          ]
        : [
            [inside, y - depth],
            [w, y],
          ];
  for (let i = 1; i < shades.length; i++) {
    const tint = tier >= 2 && [2, 4].includes(i) ? 'cream' : 'soffit';
    loftProfile(out, 'timber', [shades[i - 1], shades[i]], tint);
  }
  loftProfile(
    out,
    'slate',
    [
      [w, y],
      [balcony, top],
    ],
    level === 9 ? 'blueLead' : 'slate',
  );
  if (tier >= 1)
    loftProfile(
      out,
      'timber',
      [
        [balcony, top],
        [balcony, top + 0.055],
      ],
      'red',
    );
  if (level >= 9) return;
  loftProfile(
    out,
    'stone',
    [
      [balcony, top],
      [towerWidths[level + 1] - 0.001, top],
    ],
    'paving',
  );
  const railH = 0.89 - level * 0.037;
  const railRing = ring(balcony - 0.004, top);
  if (tier === 0) {
    loftProfile(
      out,
      'timber',
      [
        [balcony - 0.004, top + railH - 0.16],
        [balcony - 0.004, top + railH],
      ],
      'rail',
    );
    return;
  }
  const railDetail =
    tier === 3 ? [0, 0.2, 0.38, 0.62, 0.8] : tier === 2 ? [0, 0.33, 0.67] : [0, 0.5];
  if (tier === 1) {
    const radius = balcony - 0.004,
      thickness = 0.005;
    loftProfile(
      out,
      'timber',
      [
        [radius - thickness, top + railH - 0.07],
        [radius + thickness, top + railH - 0.07],
        [radius + thickness, top + railH + 0.025],
        [radius - thickness, top + railH + 0.025],
      ],
      'rail',
    );
  }
  for (let side = 0; side < 8; side++) {
    const a = railRing[side],
      b = railRing[(side + 1) % 8];
    const at = (u, h) => pointAt(a, b, u, top + h);
    const thickness = tier === 1 ? 0.083 : 0.058;
    if (tier >= 2)
      beam(out, 'timber', at(0, railH), at(1, railH), thickness * 1.14, thickness, color.rail);
    if (tier >= 2)
      beam(out, 'timber', at(0, 0.12), at(1, 0.12), thickness * 0.84, thickness, color.rail);
    for (const u of railDetail)
      beam(out, 'timber', at(u, 0.075), at(u, railH), thickness, thickness, color.rail);
    if (tier === 3) {
      for (const h of [0.35, 0.55])
        beam(
          out,
          'timber',
          at(0.19, (h * railH) / 0.88),
          at(0.81, (h * railH) / 0.88),
          0.039,
          0.044,
          color.cream,
        );
    }
  }
}

function shell(out, tier) {
  loftProfile(
    out,
    'stone',
    [
      [0.996, site.foundationBottom],
      [1, pavingY],
    ],
    'paving',
  );
  loftProfile(
    out,
    'stone',
    [
      [1, pavingY],
      [towerWidths[0] - 0.008, pavingY],
    ],
    'paving',
  );
  const feet = ring(0.916, pavingY);
  for (let i = 0; i < 8; i++) {
    const a = feet[i],
      b = feet[(i + 1) % 8];
    for (const u of tier === 0 ? [0] : [0, 0.5]) {
      const at = (y) => pointAt(a, b, u, y);
      beam(out, 'timber', at(pavingY), at(roofEaves[0] - 0.045), 0.19, 0.19, color.cream);
      if (tier >= 2) beam(out, 'stone', at(pavingY), at(pavingY + 0.19), 0.25, 0.25, color.paving);
    }
  }
  for (let j = 0; j < 10; j++) {
    const top = roofEaves[j] - 0.045;
    const bottom = j === 0 ? pavingY : j === 1 ? 6.99 : roofEaves[j - 1] + 0.6;
    const walls = ring(towerWidths[j], bottom);
    if (tier <= 1) {
      loftProfile(
        out,
        'masonry',
        [
          [towerWidths[j], bottom],
          [towerWidths[j], top],
        ],
        'stockBrick',
      );
      if (tier === 1) {
        for (let side = 0; side < 8; side++) {
          const a = walls[side],
            b = walls[(side + 1) % 8],
            step = top - bottom;
          const sill = bottom + (j === 0 && side === site.entrance ? 0.07 : 0.53),
            spring = bottom + step * 0.63;
          const trim = pointAt(a, b, 0.5, spring + step * 0.19, 0.013);
          const n = exterior(a, b);
          const tint = (side - site.entrance) % 2 === 0 ? 'glass' : 'recess';
          panel(
            out,
            tint === 'glass' ? 'glass' : 'masonry',
            tint,
            a,
            b,
            0.286,
            0.714,
            sill,
            spring,
            n,
            0.013,
          );
          face(
            out,
            tint === 'glass' ? 'glass' : 'masonry',
            color[tint],
            [
              pointAt(a, b, 0.286, spring, 0.013),
              pointAt(a, b, 0.714, spring, 0.013),
              pointAt(a, b, 0.647, spring + step * 0.13, 0.013),
              trim,
              pointAt(a, b, 0.353, spring + step * 0.13, 0.013),
            ],
            n,
          );
        }
      }
    } else {
      for (let side = 0; side < 8; side++) {
        const a = walls[side],
          b = walls[(side + 1) % 8];
        const entry = j === 0 && side === site.entrance;
        archBay(
          out,
          bottom,
          top,
          a,
          b,
          [0, 0, 5, 9][tier],
          entry || (side - site.entrance) % 2 === 0,
          entry,
        );
      }
    }
    deckRoof(out, j, tier);
  }
  const finialY = pavingY + site.height;
  loftProfile(
    out,
    'timber',
    [
      [0.105, 45.55],
      [0.078, 45.98],
      [0.059, 46.1],
    ],
    'soffit',
  );
  loftProfile(
    out,
    'glaze',
    [
      [0.058, 46.03],
      [0.042, 47.03],
      [0.031, 48.0],
      [0.007, finialY],
    ],
    'gold',
    true,
  );
  if (tier >= 2) {
    for (const r of [0.11, 0.22, 0.33, 0.44, 0.55, 0.66, 0.77]) {
      const w = morph(0.061, 0.011, r);
      const y = morph(46.1, finialY, r);
      loftProfile(
        out,
        'timber',
        [
          [w, y],
          [w * 0.89, y + 0.082],
        ],
        'cream',
      );
    }
  }
}

function tube(out, tint, coords, radii, sides) {
  const rings = coords.map((p, i) => {
    const a = coords[Math.max(0, i - 1)],
      b = coords[Math.min(coords.length - 1, i + 1)];
    const tangent = normalize(b.map((v, j) => v - a[j]));
    const u = normalize(cross([0, 1, 0], tangent));
    const v = cross(tangent, u);
    return Array.from({ length: sides }, (_, j) => {
      const a = (-Math.PI * 2 * j) / sides;
      return p.map((n, k) => n + radii[i] * (u[k] * Math.cos(a) + v[k] * Math.sin(a)));
    });
  });
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i],
      centre = project(coords[i - 1], coords[i], 0.5);
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      for (const points of [
        [a[j], a[k], b[j]],
        [a[k], b[k], b[j]],
      ]) {
        const midpoint = points.reduce((sum, p) => sum.map((v, n) => v + p[n] / 3), [0, 0, 0]);
        face(
          out,
          'glaze',
          color[tint],
          points,
          midpoint.map((p, n) => p - centre[n]),
        );
      }
    }
  }
  const ends = [rings[0], rings.at(-1)];
  for (const [i, end] of ends.entries()) {
    const start = i === 0 ? coords[0] : coords.at(-1),
      next = i === 0 ? coords[1] : coords.at(-2);
    face(
      out,
      'glaze',
      color[tint],
      end,
      start.map((v, n) => v - next[n]),
    );
  }
}

function dragon(out, corner, level, tier) {
  const eave = roofWidths[level],
    y = roofEaves[level];
  const [x, z] = normalize([corner[0], corner[1]]);
  const k = level === 0 ? 1.14 : 1.04 - level * 0.064;
  const at = (along, h, across = 0) => [
    corner[0] * eave + (x * along - z * across) * k,
    y + h * k,
    corner[1] * eave + (z * along + x * across) * k,
  ];
  const shape = [
    [-1.23, 0.52],
    [-1.07, 0.94],
    [-0.82, 1.11],
    [-0.67, 0.89],
    [-0.86, 0.7],
    [-0.91, 0.49],
    [-0.63, 0.39],
    [-0.32, 0.47],
    [-0.08, 0.55],
    [0.14, 0.38],
    [0.32, 0.22],
  ];
  if (tier === 2) {
    const ids = [0, 2, 5, 7, 8, 10];
    tube(
      out,
      'jade',
      ids.map((i) => at(...shape[i])),
      [0.06, 0.1, 0.12, 0.21, 0.16, 0.07].map((r) => r * k),
      4,
    );
  } else {
    tube(
      out,
      'jade',
      shape.map((p) => at(...p)),
      [0.036, 0.066, 0.09, 0.093, 0.083, 0.13, 0.17, 0.22, 0.19, 0.136, 0.08].map((r) => r * k),
      6,
    );
    for (const s of [-1, 1]) {
      tube(
        out,
        'darkGold',
        [at(-0.48, 0.37, 0.16 * s), at(-0.38, 0.19, 0.22 * s), at(-0.26, 0.115, 0.25 * s)],
        [0.09 * k, 0.059 * k, 0.037 * k],
        4,
      );
      tube(
        out,
        'gold',
        [at(0.035, 0.49, 0.098 * s), at(-0.075, 0.69, 0.17 * s), at(-0.15, 0.73, 0.185 * s)],
        [0.066 * k, 0.04 * k, 0.018 * k],
        4,
      );
      tube(
        out,
        'tongue',
        [at(0.23, 0.24, 0.042 * s), at(0.3, 0.1, 0.05 * s)],
        [0.035 * k, 0.013 * k],
        4,
      );
    }
  }
  for (const side of [-1, 1]) {
    const wing = [
      at(-0.54, 0.39, 0.116 * side),
      at(-0.3, 0.68, 0.18 * side),
      at(-0.68, 1.17, 0.58 * side),
      at(-0.8, 0.89, 0.51 * side),
      at(-0.78, 0.62, 0.36 * side),
    ];
    const rib = at(-0.58, 0.72, 0.34 * side);
    for (let i = 1; i < wing.length - 1; i++) {
      const points = [rib, wing[i], wing[i + 1]];
      const normal = normalFor(...points);
      face(out, 'glaze', color[i === 2 ? 'gold' : 'blue'], points, normal);
      face(
        out,
        'glaze',
        color.gold,
        points.toReversed(),
        normal.map((x) => -x),
      );
    }
  }
  tube(
    out,
    'gold',
    [at(0.16, 0.31), at(0.28, 0.27), at(0.4, 0.239)],
    [0.11 * k, 0.087 * k, 0.017 * k],
    4,
  );
}

function build(out, tier) {
  shell(out, tier);
  if (tier >= 2) {
    for (let j = 0; j < 10; j++) {
      for (const corner of outline) dragon(out, corner, j, tier);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
