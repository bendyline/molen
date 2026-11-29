import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.64, metallic: 0.04 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.39, metallic: 0.13 },
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.61, metallic: 0.29 },
  slab: { slot: 'roof', graph: 'concrete_panel', roughness: 0.87 },
};

const C = {
  stone: rgb('c7c5bc'),
  glass: rgb('52626d'),
  chamfer: rgb('536978'),
  lobby: rgb('5e6e73'),
  shadow: rgb('72797a'),
  silver: rgb('a4aaa6'),
  roof: rgb('717371'),
};
const y = (h) => site.grade + h;
const floor = (site.roofLine - 1.21) / site.floors;
const faceStrip = (out, slot, W, u0, u1, h0, h1, d, color) =>
  quad4(
    out,
    slot,
    W.P(u0, y(h0), d),
    W.P(u1, y(h0), d),
    W.P(u1, y(h1), d),
    W.P(u0, y(h1), d),
    color,
  );

function glazing(
  out,
  W,
  u0,
  u1,
  h0,
  h1,
  cols,
  rows,
  color,
  { depth = -0.029, phase = [0, 0] } = {},
) {
  const [u, v] = phase;
  out.addQuad(
    'glass',
    'metric:uv',
    [W.P(u0, y(h0), depth), W.P(u1, y(h0), depth), W.P(u1, y(h1), depth), W.P(u0, y(h1), depth)],
    [W.normal[0], 0, W.normal[1]],
    [
      [u, v],
      [u + cols, v],
      [u + cols, v + rows],
      [u, v + rows],
    ],
    color,
  );
}

function graniteFacade(out, W, detail) {
  const L = W.length;
  if (L < 8) {
    faceStrip(out, 'granite', W, 0, L, 0.19, site.height, 0, C.stone);
    return;
  }
  const cols = Math.max(1, Math.round((L - 1.4) / 3.63));
  const bay = (L - 1.4) / cols;
  glazing(
    out,
    W,
    0,
    L,
    0.19,
    site.roofLine,
    L / (2 * bay),
    (site.roofLine - 0.19) / floor,
    C.glass,
    { phase: [-0.7 / (2 * bay), (0.19 - 1.21) / floor] },
  );
  for (let i = 0; i <= cols; i++) {
    const u = 0.7 + bay * i;
    const left = i ? u - 0.522 : 0;
    const right = i < cols ? u + 0.522 : L;
    faceStrip(out, 'granite', W, left, right, 0.189, site.height, 0.012, C.stone);
    if (detail > 1 && i > 0 && i < cols) {
      faceStrip(out, 'steel', W, u - 0.62, u - 0.525, 0.192, site.roofLine, 0.007, C.shadow);
      faceStrip(out, 'steel', W, u + 0.525, u + 0.62, 0.192, site.roofLine, 0.007, C.shadow);
    }
  }
  for (let i = 1; i < site.floors; i++) {
    const h = 1.21 + i * floor;
    faceStrip(out, 'granite', W, 0, L, h - 0.61, h + 0.57, 0.008, C.stone);
  }
  faceStrip(out, 'granite', W, 0, L, 0.19, 1.31, 0.024, C.stone);
  faceStrip(out, 'granite', W, 0, L, site.roofLine - 0.43, site.height, 0.018, C.stone);
}

function plazaFacade(out, W, detail) {
  const L = W.length;
  const a = (L - site.glassWidth) * 0.5;
  const b = L - a;
  const h = site.lobbyTop;
  for (const [u, v] of [
    [0, a],
    [b, L],
  ])
    faceStrip(out, 'granite', W, u, v, 0.19, site.height, 0, C.stone);
  glazing(out, W, a, b, h, site.roofLine, 8, (site.roofLine - h) / floor, C.chamfer, {
    phase: [0, (h - 1.21) / floor],
  });
  glazing(out, W, a, b, 0.19, h, 6, 5, C.lobby, { depth: -0.068 });
  faceStrip(out, 'granite', W, a, b, site.roofLine, site.height, 0, C.stone);
  faceStrip(out, 'steel', W, a, b, h - 0.28, h + 0.21, 0.039, C.silver);
  for (let i = 6; i < site.floors; i += detail ? 1 : 2) {
    const h = 1.21 + i * floor;
    faceStrip(out, 'steel', W, a, b, h - 0.28, h + 0.21, 0.031, C.silver);
  }
  if (!detail) return;
  for (let i = 0; i <= 12; i++) {
    const u = a + ((b - a) * i) / 12;
    faceStrip(out, 'steel', W, u - 0.046, u + 0.046, 0.19, h, -0.02, C.silver);
  }
  for (const row of [4.41, 8.16, 12.03, 15.78]) {
    faceStrip(out, 'steel', W, a, b, row - 0.056, row + 0.056, -0.012, C.silver);
  }
  const u = L * 0.5;
  fbox(out, 'steel', W, u - 3.95, u + 3.95, y(3.47), y(3.64), -0.035, 1.77, C.silver, {
    bottom: true,
  });
  for (const offset of [-3.9, -1.92, 0, 1.92, 3.9]) {
    fbox(
      out,
      'steel',
      W,
      u + offset - 0.061,
      u + offset + 0.061,
      y(0.18),
      y(3.54),
      0.044,
      0.164,
      C.shadow,
    );
  }
  if (detail > 1) {
    for (const offset of [-3.29, -2.54, -1.39, -0.67, 0.67, 1.39, 2.54, 3.29]) {
      fbox(
        out,
        'steel',
        W,
        u + offset - 0.022,
        u + offset + 0.022,
        y(1.16),
        y(1.45),
        0.094,
        0.19,
        C.silver,
      );
    }
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'granite', site.outline, site.foundation, y(0.188), C.stone);
  mesh.addCap(
    'slab',
    'palette:#ffffff',
    site.outline,
    [],
    () => y(site.roofLine),
    [0, 1, 0],
    (p) => p,
    C.roof,
  );
  for (const W of courtyardWalls(site.outline)) {
    const onPlaza =
      site.face.some((p) => p[0] === W.origin[0] && p[1] === W.origin[1]) &&
      site.face.some((p) => Math.hypot(...p.map((v, i) => v - W.P(W.length, 0)[2 * i])) < 0.002);
    if (onPlaza) plazaFacade(out, W, detail);
    else graniteFacade(out, W, detail);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
