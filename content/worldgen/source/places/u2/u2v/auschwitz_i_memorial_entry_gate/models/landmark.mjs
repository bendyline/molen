import {
  beam,
  beamPath,
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

// Present museum gate, seen from the public approach (+Z). The camp lies at -Z.
// Proportions are photo estimates calibrated to the documented approximately five-metre sign.
export const surfaces = {
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.83, metallic: 0.2 },
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
};
const dark = rgb('414643'),
  pale = rgb('d0cec0'),
  worn = rgb('62635b'),
  pad = rgb('a29e91');
const span = 5.04,
  post = span / 2;
const curve = (x) => 3.27 + 0.29 * Math.exp(-Math.pow(x / 0.62, 2)) + 0.035 * Math.sin(x * 3.4);

function verticalPost(out, x, tier) {
  box(out, 'footing', [x - 0.17, -0.18, -0.16], [x + 0.17, 0.045, 0.16], pad);
  box(out, 'iron', [x - 0.07, -0.1, -0.07], [x + 0.07, 3.57, 0.07], dark);
  // The existing gate posts have diagonal pale paint, not applied stone or brick courses.
  if (tier > 0)
    for (let y = 0.25; y < 3.35; y += 0.52) {
      const s = 0.071;
      for (const sign of [-1, 1]) {
        const z = sign * s;
        const points = [
          [x - s, y, z],
          [x + s, y + 0.14, z],
          [x + s, y + 0.36, z],
          [x - s, y + 0.22, z],
        ];
        if (sign < 0) points.reverse();
        quad4(out, 'iron', ...points, pale);
      }
    }
  const sides = tier > 1 ? 12 : 6;
  beam(out, 'iron', [x, 3.54, 0], [x, 3.7, 0], 0.055, 0.055, dark);
  sphere(
    out,
    'iron',
    [x, 3.77, 0],
    [0.12, 0.14, 0.12],
    tier > 1 ? worn : dark,
    sides,
    tier > 1 ? 6 : 3,
  );
  beam(out, 'iron', [x, 3.88, 0], [x, 3.98, 0], 0.045, 0.045, dark);
  box(out, 'iron', [x - 0.055, 3.91, -0.055], [x + 0.055, 3.94, 0.055], dark);
}

const strokes = {
  A: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.22, 0.42],
      [0.78, 0.42],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.69, 1],
      [1, 0.87],
      [1, 0.66],
      [0.7, 0.53],
      [0, 0.53],
    ],
    [
      [0.55, 0.53],
      [1, 0],
    ],
  ],
  // The larger upper bowl is the inverted B preserved in the memorial inscription.
  B: [
    [
      [0, 0],
      [0, 1],
      [0.7, 1],
      [1, 0.88],
      [1, 0.66],
      [0.73, 0.48],
      [0, 0.48],
    ],
    [
      [0.73, 0.48],
      [0.91, 0.34],
      [0.91, 0.13],
      [0.65, 0],
      [0, 0],
    ],
  ],
  E: [
    [
      [1, 0],
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    [
      [0, 0.51],
      [0.83, 0.51],
    ],
  ],
  I: [
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  T: [
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.43],
      [1, 1],
      [1, 0],
    ],
  ],
  C: [
    [
      [1, 0.86],
      [0.82, 1],
      [0.25, 1],
      [0, 0.75],
      [0, 0.25],
      [0.25, 0],
      [0.82, 0],
      [1, 0.14],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [0, 0.5],
      [1, 0.5],
    ],
  ],
  F: [
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    [
      [0, 0.52],
      [0.85, 0.52],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [1, 0],
    ],
  ],
};
function letter(out, ch, x, y, z, width, height, color, curveY = false, reduced = false) {
  const paths = strokes[ch];
  if (!paths) return;
  for (const path of paths) {
    const p = path.map(([u, v]) => {
      const xx = x + (u - 0.5) * width;
      return [xx, y + v * height + (curveY ? curve(xx) - curve(x) : 0), z];
    });
    if (reduced)
      for (let i = 1; i < p.length; i++) {
        // Preserve the photographed flat iron stroke width without distant end caps.
        const a = p[i - 1],
          b = p[i],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          d = Math.hypot(dx, dy);
        const s = 0.0225 / d,
          ox = dy * s,
          oy = -dx * s;
        const q = [
          [a[0] + ox, a[1] + oy, z],
          [b[0] + ox, b[1] + oy, z],
          [b[0] - ox, b[1] - oy, z],
          [a[0] - ox, a[1] - oy, z],
        ];
        quad4(out, 'iron', ...q, color);
        quad4(out, 'iron', ...[...q].reverse(), color);
      }
    else beamPath(out, 'iron', p, 0.012, curveY ? 0.045 : 0.014, color);
  }
}

function inscription(out, tier) {
  const n = tier === 0 ? 12 : 40;
  for (const delta of [0, 0.34]) {
    const p = Array.from({ length: n + 1 }, (_, i) => {
      const x = -post + (i * span) / n;
      return [x, curve(x) + delta, 0];
    });
    beamPath(out, 'iron', p, tier === 0 ? 0.035 : 0.025, 0.024, dark);
  }
  const words = [
    ['ARBEIT', -1.57, 0.27],
    ['MACHT', 0, 0.29],
    ['FREI', 1.63, 0.32],
  ];
  if (tier === 0) return; // Retain the curved sign frame; individual strokes are subpixel at skyline range.
  for (const [word, center, step] of words)
    for (let i = 0; i < word.length; i++) {
      const x = center + (i - (word.length - 1) / 2) * step;
      letter(out, word[i], x, curve(x) + 0.012, 0, 0.205, 0.31, dark, true, tier === 1);
    }
}

function leaf(out, side, tier) {
  const x = side * post,
    depth = 2.43,
    angle = side * 0.07;
  const P = (u, y, z = 0) => [
    x + Math.sin(angle) * u + Math.cos(angle) * z,
    y,
    -Math.cos(angle) * u + Math.sin(angle) * z,
  ];
  const bar = (a, b, w = 0.045, d = 0.04, color = dark) =>
    beam(out, 'iron', P(...a), P(...b), w, d, color);
  for (const y of [0.12, 0.28, 1.99, 2.18]) bar([0, y], [depth, y]);
  for (const u of [0, depth]) bar([u, 0.12], [u, 2.55], 0.075, 0.065);
  bar([0, 2.55], [depth, 2.55], 0.06, 0.05);
  bar([0, 0.28], [depth, 1.99], 0.035, 0.022);
  bar([0, 1.99], [depth, 0.28], 0.035, 0.022);
  if (tier > 0) for (let u = 0.15; u < depth; u += 0.18) bar([u, 1.99], [u, 2.18], 0.02, 0.02);
  if (tier > 0) {
    const u0 = 0.075,
      u1 = depth - 0.075;
    const spacing = tier === 1 ? 0.42 : tier === 2 ? 0.18 : 0.085;
    for (const [y0, y1] of [
      [0.3, 1.96],
      [2.2, 2.51],
    ])
      for (const direction of [-1, 1])
        for (let offset = y0 - u1; offset < y1 + u1; offset += spacing) {
          const candidates = [];
          for (const u of [u0, u1]) {
            const y = direction * u + offset;
            if (y >= y0 && y <= y1) candidates.push([u, y]);
          }
          for (const y of [y0, y1]) {
            const u = (y - offset) / direction;
            if (u > u0 && u < u1) candidates.push([u, y]);
          }
          if (candidates.length === 2)
            bar(candidates[0], candidates[1], tier === 1 ? 0.012 : 0.007, 0.007, worn);
        }
    for (const y of [0.28, 1.3, 2.4]) bar([0, y, -0.11], [0.12, y, -0.11], 0.09, 0.08);
  }
}

function raisedBarrier(out, tier) {
  const a = [-post - 0.2, 0.8, 0.4],
    b = [0.13, 6.18, 0.4];
  const axis = b.map((v, i) => v - a[i]),
    length = Math.hypot(...axis),
    unit = axis.map((v) => v / length);
  const across = [0, 0, 1],
    other = [unit[1], -unit[0], 0];
  const sides = tier > 1 ? 8 : 4,
    parts = tier > 0 ? 10 : 2;
  for (let k = 0; k < parts; k++) {
    const ring = (t) =>
      Array.from({ length: sides }, (_, i) => {
        const q = (-i / sides) * Math.PI * 2;
        return a.map(
          (v, j) => v + axis[j] * t + 0.045 * (across[j] * Math.cos(q) + other[j] * Math.sin(q)),
        );
      });
    loft(out, 'iron', [ring(k / parts), ring((k + 1) / parts)], k % 2 ? pale : dark);
  }
  beam(out, 'iron', [-post - 0.2, -0.12, 0.4], a, 0.12, 0.12, dark);
  if (tier > 1) {
    beam(out, 'iron', [-1.35, 4.04, 0.39], [-1.0, 4.04, 0.4], 0.025, 0.025, dark);
    box(out, 'iron', [-1.48, 3.9, 0.35], [-1.08, 4.18, 0.39], dark);
    const text = 'HALT';
    for (let i = 0; i < text.length; i++)
      letter(out, text[i], -1.43 + i * 0.1, 3.94, 0.4, 0.065, 0.16, pale);
  }
}

function build(out, tier) {
  for (const side of [-1, 1]) {
    verticalPost(out, side * post, tier);
    leaf(out, side, tier);
  }
  inscription(out, tier);
  raisedBarrier(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
