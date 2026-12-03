import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  paint: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.72 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const { u, v } = site.axes;
const align = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const orient = (out) => ({
  addQuad(slot, material, pts, normal, uv, tint) {
    out.addQuad(slot, material, pts.map(align), align(normal), uv, tint);
  },
  addTriangle(slot, material, pts, normal, uv, tint) {
    out.addTriangle(slot, material, pts.map(align), align(normal), uv, tint);
  },
});
const C = {
  brick: rgb('946749'),
  darkBrick: rgb('7c5340'),
  cap: rgb('a97450'),
  filled: rgb('8b624a'),
  roof: rgb('c2c5c4'),
  roofEdge: rgb('a8aaa3'),
  trim: rgb('edece4'),
  shadedTrim: rgb('c4c5bf'),
  solidDoor: rgb('dadcd9'),
  glass: rgb('726552'),
  screen: rgb('969691'),
  dark: rgb('353636'),
  pipe: rgb('a1a19b'),
  sill: rgb('aaa18d'),
};
const [wn, en, es, ws] = site.plan;
const east = wallFace(es, en),
  west = wallFace(wn, ws);
const north = wallFace(en, wn),
  south = wallFace(ws, es);
const base = -0.52,
  corbel = 2.69,
  eave = 2.87,
  ridge = 4.19,
  top = 5.05;
const northRidge = [(wn[0] + en[0]) * 0.5, ridge, (wn[1] + en[1]) * 0.5 - 0.137];
const southRidge = [(ws[0] + es[0]) * 0.5, ridge, (ws[1] + es[1]) * 0.5 + 0.137];
const rim = ([x, z], xOffset, zOffset) => [x + xOffset, eave, z + zOffset];
const nw = rim(wn, -0.18, -0.16),
  ne = rim(en, 0.18, -0.16),
  se = rim(es, 0.18, 0.16),
  sw = rim(ws, -0.18, 0.16);

function plane(out, slot, wall, a, b, low, high, color, d = 0) {
  if (b <= a || high <= low) return;
  quad4(
    out,
    slot,
    wall.P(a, low, d),
    wall.P(b, low, d),
    wall.P(b, high, d),
    wall.P(a, high, d),
    color,
  );
}
function openings(out, wall, cuts, lod) {
  if (lod === 0) {
    plane(out, 'brick', wall, 0, wall.length, base, eave, C.brick);
    return;
  }
  const bands = [...new Set([base, eave, ...cuts.flatMap(({ y, h }) => [y, y + h])])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < bands.length; i++) {
    const low = bands[i - 1],
      high = bands[i];
    const holes = cuts.filter(({ y, h }) => (low + high) * 0.5 > y && (low + high) * 0.5 < y + h);
    let start = 0;
    for (const cut of holes) {
      plane(out, 'brick', wall, start, cut.u - cut.w * 0.5, low, high, C.brick);
      start = cut.u + cut.w * 0.5;
    }
    plane(out, 'brick', wall, start, wall.length, low, high, C.brick);
  }
  for (const cut of cuts) opening(out, wall, cut, lod);
}
function opening(out, F, { u, y, w, h, kind }, lod) {
  const a = u - w * 0.5,
    b = u + w * 0.5,
    end = y + h,
    depth = -0.08;
  const isDoor = kind === 'entry' || kind === 'vestige';
  let tone = C.glass;
  if (kind === 'entry') tone = C.screen;
  if (kind === 'vestige') tone = C.solidDoor;
  if (kind === 'unit') tone = C.shadedTrim;
  if (isDoor || kind === 'unit') plane(out, 'paint', F, a, b, y, end, tone, depth);
  else {
    // One field of the shared window texture sits behind the actual modeled sash bars.
    out.addQuad(
      'glass',
      'metric:uv',
      [F.P(a, y, depth), F.P(b, y, depth), F.P(b, end, depth), F.P(a, end, depth)],
      [F.normal[0], 0, F.normal[1]],
      [
        [0.164, 0.19],
        [0.337, 0.19],
        [0.337, 0.81],
        [0.164, 0.81],
      ],
      C.glass,
    );
  }
  quad4(
    out,
    'brick',
    F.P(b, y, 0),
    F.P(b, end, 0),
    F.P(b, end, depth),
    F.P(b, y, depth),
    C.darkBrick,
  );
  quad4(
    out,
    'brick',
    F.P(a, y, depth),
    F.P(a, end, depth),
    F.P(a, end, 0),
    F.P(a, y, 0),
    C.darkBrick,
  );
  quad4(
    out,
    'brick',
    F.P(a, end, depth),
    F.P(b, end, depth),
    F.P(b, end, 0),
    F.P(a, end, 0),
    C.darkBrick,
  );
  const strip = isDoor ? 0.057 : 0.048;
  for (const [lo, hi] of [
    [a - strip, a + strip * 0.54],
    [b - strip * 0.54, b + strip],
  ])
    fbox(out, 'paint', F, lo, hi, y, end, -0.043, 0.037, C.trim);
  fbox(out, 'paint', F, a - strip, b + strip, end - 0.022, end + strip, -0.043, 0.037, C.trim);
  if (!isDoor)
    fbox(
      out,
      'paint',
      F,
      a - strip - 0.023,
      b + strip + 0.023,
      y - 0.062,
      y,
      -0.065,
      0.075,
      C.trim,
    );
  if (kind === 'entry') {
    fbox(
      out,
      'paint',
      F,
      a,
      b,
      y + h * 0.48 - 0.024,
      y + h * 0.48 + 0.024,
      depth + 0.008,
      0.019,
      C.trim,
    );
    fbox(out, 'paint', F, a, b, y - 0.019, y + 0.055, depth + 0.008, 0.019, C.trim);
    if (lod >= 2) {
      const d = depth + 0.02,
        inset = 0.04;
      const points = [
        F.P(a + inset, y + 0.13, d),
        F.P(b - inset, y + h * 0.46, d),
        F.P(b - inset, y + h * 0.46 + 0.031, d),
        F.P(a + inset, y + 0.161, d),
      ];
      quad4(out, 'paint', ...points, C.shadedTrim);
      fbox(
        out,
        'metal',
        F,
        a + 0.041,
        a + 0.073,
        y + h * 0.48 - 0.082,
        y + h * 0.48 - 0.029,
        -0.053,
        -0.016,
        C.pipe,
      );
    }
  } else if (kind === 'vestige') {
    if (lod >= 2)
      fbox(
        out,
        'paint',
        F,
        a,
        b,
        y + h * 0.37 - 0.017,
        y + h * 0.37 + 0.017,
        depth + 0.004,
        depth + 0.026,
        C.shadedTrim,
      );
  } else if (kind === 'unit') {
    fbox(
      out,
      'metal',
      F,
      a + 0.034,
      b - 0.034,
      y + 0.045,
      end - 0.044,
      -0.059,
      0.151,
      C.shadedTrim,
    );
    if (lod >= 2)
      for (let i = 0; i < 5; i++) {
        const mid = y + 0.115 + i * 0.048;
        fbox(out, 'metal', F, a + 0.069, b - 0.069, mid, mid + 0.011, 0.15, 0.159, C.dark);
      }
  } else {
    fbox(
      out,
      'paint',
      F,
      a,
      b,
      y + h * 0.48 - 0.025,
      y + h * 0.48 + 0.025,
      depth + 0.018,
      -0.02,
      C.trim,
    );
    if (lod >= 2) {
      const mullions = kind === 'narrow' ? [0.5] : [1 / 3, 2 / 3];
      for (const t of mullions) {
        const mid = a + t * w;
        fbox(
          out,
          'paint',
          F,
          mid - 0.012,
          mid + 0.012,
          y,
          end,
          depth + 0.013,
          -0.025,
          C.shadedTrim,
        );
      }
      for (const t of lod === 3 ? [0.24, 0.75] : []) {
        const mid = y + h * t;
        fbox(out, 'paint', F, a, b, mid - 0.01, mid + 0.01, depth + 0.013, -0.025, C.shadedTrim);
      }
    }
  }
  if (lod >= 2)
    fbox(out, 'brick', F, a - 0.081, b + 0.081, end + 0.06, end + 0.177, -0.018, 0.022, C.cap);
}
function gable(out, face, a, b, peak, lod) {
  const pa = [a[0], eave - 0.006, a[1]],
    pb = [b[0], eave - 0.006, b[1]];
  tri(out, 'brick', pa, pb, [peak[0], peak[1] - 0.054, (a[1] + b[1]) * 0.5], C.brick);
  if (!lod) return;
  const c = face.length * 0.5;
  fbox(out, 'paint', face, c - 0.201, c + 0.201, 3.24, 3.54, 0, 0.035, C.trim);
  plane(out, 'paint', face, c - 0.147, c + 0.147, 3.282, 3.494, C.dark, 0.04);
  if (lod >= 2)
    for (let i = 0; i < 7; i += lod === 3 ? 1 : 2) {
      const h = 3.286 + 0.028 * i;
      fbox(out, 'paint', face, c - 0.147, c + 0.147, h, h + 0.016, 0.041, 0.052, C.shadedTrim);
    }
}
function pitchedPanel(out, a, b, c, d, lod) {
  const ab = b.map((q, i) => q - a[i]),
    ad = d.map((q, i) => q - a[i]);
  const axis = [
    ab[1] * ad[2] - ab[2] * ad[1],
    ab[2] * ad[0] - ab[0] * ad[2],
    ab[0] * ad[1] - ab[1] * ad[0],
  ];
  const norm = Math.hypot(...axis),
    textureLength = lod === 0 ? 1.65 : 4.35;
  const coords = [
    [0, 0],
    [textureLength, 0],
    [textureLength, 1],
    [0, 1],
  ];
  out.addQuad(
    'roof',
    'metric:uv',
    [a, b, c, d],
    axis.map((q) => q / norm),
    coords,
    C.roof,
  );
  quad4(out, 'roof', b, a, [a[0], a[1] - 0.086, a[2]], [b[0], b[1] - 0.086, b[2]], C.roofEdge);
  if (lod >= 2)
    for (const [p, q] of [
      [b, c],
      [d, a],
    ]) {
      quad4(
        out,
        'paint',
        q,
        p,
        [p[0], p[1] - 0.096, p[2]],
        [q[0], q[1] - 0.096, q[2]],
        C.shadedTrim,
      );
    }
}
function build(buffer, lod) {
  const out = orient(buffer);
  const entry = { u: 0.82, y: 0.177, w: 0.76, h: 1.98, kind: 'entry' };
  const entryWidth = 0.91;
  openings(
    out,
    east,
    [
      entry,
      { u: 2.78, y: 0.81, w: 0.9, h: 1.362, kind: 'sash' },
      { u: 5.06, y: 0.908, w: 0.67, h: 1.225, kind: 'narrow' },
      { u: 6.92, y: 0.26, w: 0.68, h: 1.764, kind: 'vestige' },
    ],
    lod,
  );
  openings(
    out,
    west,
    [
      { u: 2.12, y: 0.94, w: 0.78, h: 0.63, kind: 'narrow' },
      { u: 5.64, y: 0.91, w: 0.83, h: 0.57, kind: 'unit' },
    ],
    lod,
  );
  openings(out, north, [], lod);
  openings(out, south, [], lod);
  gable(out, north, en, wn, northRidge, lod);
  gable(out, south, ws, es, southRidge, lod);
  if (lod >= 2) {
    const ctr = south.length * 0.5;
    plane(out, 'brick', south, ctr - 0.474, ctr + 0.474, 0.015, 2.03, C.filled, 0.003);
  }
  for (const wall of [east, west]) {
    fbox(out, 'brick', wall, 0, wall.length, corbel - 0.084, corbel, -0.024, 0.038, C.cap);
    fbox(
      out,
      'brick',
      wall,
      -0.014,
      wall.length + 0.014,
      corbel,
      corbel + 0.074,
      -0.026,
      0.061,
      C.brick,
    );
    if (lod)
      fbox(out, 'metal', wall, -0.13, wall.length + 0.13, 2.764, 2.831, 0.083, 0.159, C.pipe);
    if (lod >= 2)
      for (const ctr of [0.13, wall.length - 0.17]) {
        fbox(out, 'metal', wall, ctr - 0.033, ctr + 0.033, base, 2.764, 0.022, 0.09, C.pipe);
      }
  }
  pitchedPanel(out, nw, sw, southRidge, northRidge, lod);
  pitchedPanel(out, se, ne, northRidge, southRidge, lod);
  if (lod >= 1) {
    // Follow the sloping surfaces at both ends of the skewed footprint.
    const raised = ([x, y, z]) => [x, y + 0.023, z];
    const capToe = (p, q) => p.map((n, i) => n + (q[i] - n) * 0.043 + (i === 1 ? 0.011 : 0));
    quad4(
      out,
      'roof',
      capToe(northRidge, nw),
      capToe(southRidge, sw),
      raised(southRidge),
      raised(northRidge),
      C.roofEdge,
    );
    quad4(
      out,
      'roof',
      capToe(southRidge, se),
      capToe(northRidge, ne),
      raised(northRidge),
      raised(southRidge),
      C.roofEdge,
    );
  }
  const [x, z] = [0.039, -1.27];
  abox(
    out,
    'brick',
    [x - 0.298, ridge - 0.26, z - 0.344],
    [x + 0.298, top - 0.096, z + 0.344],
    C.brick,
  );
  abox(
    out,
    'brick',
    [x - 0.331, top - 0.122, z - 0.373],
    [x + 0.331, top - 0.046, z + 0.373],
    C.cap,
  );
  abox(out, 'brick', [x - 0.35, top - 0.053, z - 0.391], [x + 0.35, top, z + 0.391], C.darkBrick);
  if (lod)
    abox(
      out,
      'metal',
      [x - 0.326, ridge - 0.25, z - 0.367],
      [x + 0.326, ridge + 0.055, z + 0.367],
      C.roofEdge,
    );
  fbox(
    out,
    'stone',
    east,
    entry.u - entryWidth * 0.5,
    entry.u + entryWidth * 0.5,
    -0.097,
    entry.y,
    -0.052,
    0.288,
    C.sill,
  );
  if (lod >= 2) {
    const l = 1.19;
    fbox(out, 'metal', east, l - 0.081, l + 0.081, 2.273, 2.434, 0.012, 0.118, C.dark);
    fbox(out, 'paint', east, l - 0.061, l + 0.061, 2.305, 2.375, 0.115, 0.129, C.shadedTrim);
    fbox(out, 'metal', east, l - 0.099, l + 0.099, 2.432, 2.466, 0.018, 0.126, C.dark);
    fbox(out, 'metal', east, 1.7, 1.95, 1.229, 1.429, 0.011, 0.12, C.dark);
    fbox(out, 'metal', east, 1.685, 1.966, 1.418, 1.451, 0.012, 0.13, C.dark);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
