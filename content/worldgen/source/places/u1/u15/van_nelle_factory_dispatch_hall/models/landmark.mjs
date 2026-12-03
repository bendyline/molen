import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  block,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { outline, roof, canopyPlan, baseElevation, eaveMetres } = site;
const sign = areaSign(outline);

export const surfaces = {
  concrete: surface('wall', 'concrete_plain', 0.84),
  glass: surface('window', 'window_grid', 0.42, 0.02),
  frame: surface('trim', 'metal_painted', 0.63, 0.12),
  roofing: surface('roof', 'gravel', 0.96),
  plinth: surface('foundation', 'brick_glazed', 0.86),
};

const C = palette({
  warmWhite: 'eae7dd',
  white: 'eeeee6',
  blueGlass: '74878e',
  blueShade: '556971',
  roofGlass: '71848b',
  silverGray: 'c4ccca',
  edgeGray: '878f8d',
  gravel: 'a7a39a',
  gravelShade: '93938b',
  darkBrick: '43505a',
  dockGray: '7d8382',
  shade: 'a3afb0',
  canopyGlass: 'aabac0',
});

const shellEdges = outline.map((a, i) => edge(a, outline[(i + 1) % outline.length], sign));
const front = shellEdges[0];
const back = shellEdges[4];

function facadeBands(out, wall, l, r, lod, glazedFront) {
  const bands = glazedFront
    ? [
        [1.19, 3.16],
        [4.58, 7.29],
        [8.62, 11.86],
      ]
    : [
        [1.01, 3.14],
        [4.51, 7.26],
        [8.74, 11.84],
      ];
  const frameCount = Math.round((r - l) / (lod === 0 ? 6.8 : lod === 1 ? 2.94 : 1.43));
  for (const [floor, [lower, upper]] of bands.entries()) {
    panel(out, 'glass', wall, l, r, lower, upper, 0.013, floor === 0 ? C.blueShade : C.blueGlass);
    panel(out, 'frame', wall, l - 0.04, r + 0.04, lower - 0.06, lower + 0.025, 0.038, C.silverGray);
    panel(
      out,
      'frame',
      wall,
      l - 0.04,
      r + 0.04,
      upper - 0.015,
      upper + 0.073,
      0.038,
      C.silverGray,
    );
    for (let i = 0; i <= frameCount; i++) {
      const x = mix(l, r, i / frameCount);
      const w = i % (lod < 2 ? 2 : 4) === 0 ? 0.047 : 0.027;
      panel(out, 'frame', wall, x - w, x + w, lower, upper, 0.041, C.silverGray);
      if (lod < 3 || i === frameCount) continue;
      const next = mix(l, r, (i + 1) / frameCount);
      if ((i + floor) % 5 === 0) {
        panel(
          out,
          'glass',
          wall,
          x + w,
          next - 0.03,
          lower + 0.05,
          upper - 0.05,
          0.028,
          C.blueShade,
        );
      }
    }
    if (lod > 0) {
      const rail = mix(lower, upper, floor === 0 ? 0.6 : 0.58);
      panel(out, 'frame', wall, l, r, rail - 0.027, rail + 0.027, 0.047, C.silverGray);
    }
  }
  if (!glazedFront) return;
  for (const y of [4.34, 8.36]) {
    panel(out, 'concrete', wall, 0, wall.length, y, y + 0.095, 0.018, C.white);
  }
}

function ends(out, lod) {
  for (const i of [3, 5]) {
    const wall = shellEdges[i];
    for (const [l, r] of [
      [2.35, 7.85],
      [12.05, 16.85],
    ]) {
      panel(out, 'glass', wall, l, r, 8.35, 9.23, 0.017, C.blueShade);
      for (let x = l; x < r - 0.2; x += lod === 0 ? 2.4 : 0.82) {
        panel(out, 'frame', wall, x, x + 0.053, 8.35, 9.23, 0.038, C.silverGray);
      }
    }
    if (lod < 1) continue;
    panel(out, 'glass', wall, 1.14, wall.length - 1.18, 1.1, 2.76, 0.022, C.blueShade);
    for (let x = 1.1; x < wall.length - 1.13; x += lod === 1 ? 2.9 : 1.42) {
      panel(out, 'frame', wall, x, x + 0.049, 1.1, 2.76, 0.047, C.silverGray);
    }
  }
}

function canopy(out, lod) {
  const [[l, z], [r, wallZ]] = canopyPlan;
  const leadingY = 3.97,
    innerY = 3.42;
  const frameTop = [
    [l, leadingY, z],
    [r, leadingY, z],
    [r, innerY, wallZ],
    [l, innerY, wallZ],
  ];
  // The glass is a muted cool reflection over a dark steel underside.
  face(out, 'frame', frameTop, [0, 1, 0], C.canopyGlass);
  face(
    out,
    'frame',
    frameTop.map(([x, y, d]) => [x, y - 0.061, d]),
    [0, -1, 0],
    C.edgeGray,
  );
  beam(out, 'frame', frameTop[0], frameTop[1], 0.115, 0.115, C.silverGray);
  beam(out, 'frame', frameTop[2], frameTop[3], 0.096, 0.135, C.edgeGray);
  const n = lod === 0 ? 8 : lod === 1 ? 17 : 35;
  for (let i = 0; i <= n; i++) {
    const x = mix(l, r, i / n);
    beam(
      out,
      'frame',
      [x, leadingY - 0.044, z],
      [x, innerY - 0.044, wallZ],
      0.081,
      0.115,
      C.silverGray,
    );
  }
  if (lod > 0) {
    for (const p of [0.25, 0.5, 0.75]) {
      const y = mix(leadingY, innerY, p),
        d = mix(z, wallZ, p);
      beam(out, 'frame', [l, y - 0.043, d], [r, y - 0.043, d], 0.067, 0.115, C.silverGray);
    }
  }

  // Loading edge and stairs fit the apron immediately under the canopy.
  const dockZ = wallZ - 2.07;
  block(
    out,
    'plinth',
    l + 0.38,
    baseElevation + 0.03,
    dockZ,
    r - l - 0.72,
    0.77 - baseElevation,
    2.12,
    C.darkBrick,
  );
  block(out, 'concrete', l + 0.38, 0.8, dockZ, r - l - 0.72, 0.097, 2.12, C.dockGray);
  for (const x of [l + 0.73, r - 4.88]) {
    for (let i = 0; i < 4; i++) {
      block(
        out,
        'concrete',
        x,
        0.1 + i * 0.18,
        dockZ - 1.14 + i * 0.28,
        4.11,
        0.18,
        0.29,
        C.dockGray,
      );
    }
    if (lod === 0) continue;
    for (const at of [x + 0.12, x + 3.99]) {
      beam(
        out,
        'frame',
        [at, 1.15, dockZ - 1.1],
        [at, 1.79, dockZ + 0.24],
        0.055,
        0.062,
        C.darkBrick,
      );
      for (const [y, d] of [
        [1.15, dockZ - 1.1],
        [1.79, dockZ + 0.24],
      ]) {
        beam(out, 'frame', [at, y, d], [at, y - 0.88, d], 0.044, 0.056, C.darkBrick);
      }
    }
  }
}

function rooflight(out, lod) {
  const [[l, f], [r, b]] = roof.ridge;
  const [a, z] = roof.glazedX;
  const y = eaveMetres + 0.25,
    top = y + 0.87,
    mid = (f + b) / 2;
  block(out, 'concrete', l, eaveMetres, f, r - l, 0.25, b - f, C.warmWhite);
  for (const [near, far] of [
    [l, a],
    [z, r],
  ]) {
    block(out, 'frame', near, y, f, far - near, 0.78, b - f, C.white);
  }
  face(
    out,
    'glass',
    [
      [a, y, f],
      [z, y, f],
      [z, top, mid],
      [a, top, mid],
    ],
    [0, 1, 0],
    C.roofGlass,
  );
  face(
    out,
    'glass',
    [
      [a, top, mid],
      [z, top, mid],
      [z, y, b],
      [a, y, b],
    ],
    [0, 1, 0],
    C.roofGlass,
  );
  const n = lod === 0 ? 8 : lod === 1 ? 16 : 31;
  for (let i = 0; i <= n; i++) {
    const x = mix(a, z, i / n);
    beam(out, 'frame', [x, y + 0.017, f], [x, top + 0.027, mid], 0.063, 0.071, C.silverGray);
    beam(out, 'frame', [x, top + 0.027, mid], [x, y + 0.017, b], 0.063, 0.071, C.silverGray);
  }
  if (lod >= 1) {
    beam(out, 'frame', [l, top + 0.027, mid], [r, top + 0.027, mid], 0.084, 0.084, C.white);
  }
  for (const [[x, p], [x2, p2]] of roof.serviceBoxes) {
    block(out, 'concrete', x, eaveMetres, p, x2 - x, 1.75, p2 - p, C.warmWhite);
    block(
      out,
      'roofing',
      x - 0.07,
      eaveMetres + 1.75,
      p - 0.07,
      x2 - x + 0.14,
      0.12,
      p2 - p + 0.14,
      C.gravelShade,
    );
    panel(
      out,
      'frame',
      edge([x2, p], [x2, p2]),
      0.51,
      1.34,
      eaveMetres + 0.71,
      eaveMetres + 1.45,
      0.021,
      C.edgeGray,
    );
  }
}

function build(out, lod) {
  cap(out, 'roofing', outline, eaveMetres, C.gravel);
  for (const [i, w] of shellEdges.entries()) {
    panel(out, 'plinth', w, 0, w.length, baseElevation, 0.93, 0, C.darkBrick);
    panel(out, 'concrete', w, 0, w.length, 0.93, eaveMetres, 0, i === 0 ? C.white : C.warmWhite);
    panel(out, 'frame', w, 0, w.length, eaveMetres - 0.123, eaveMetres, 0.022, C.edgeGray);
    if (lod < 2 || i === 0 || i === 4) continue;
    for (let x = 2.88; x < w.length - 0.26; x += 2.88) {
      panel(out, 'concrete', w, x - 0.012, x + 0.012, 1.02, eaveMetres - 0.27, 0.014, C.shade);
    }
  }
  facadeBands(out, front, 1.12, front.length - 1.11, lod, true);
  facadeBands(out, back, 0.73, back.length - 0.72, lod, false);
  ends(out, lod);
  canopy(out, lod);
  rooflight(out, lod);
  if (lod >= 2) {
    for (const [x, [f, b]] of [
      [0.66, [outline[0][1] + 0.1, roof.ridge[0][1] - 0.03]],
      [0.66, [roof.ridge[1][1] + 0.03, outline[4][1] - 0.14]],
    ]) {
      block(out, 'roofing', x - 0.064, eaveMetres + 0.003, f, 0.128, 0.031, b - f, C.gravelShade);
    }
    for (const x of [-20.3, -12.4, -4.6, 3.35, 11.29, 19.2]) {
      panel(
        out,
        'frame',
        front,
        x + front.length / 2 - 0.088,
        x + front.length / 2 + 0.088,
        1.03,
        3.27,
        0.057,
        C.white,
      );
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
