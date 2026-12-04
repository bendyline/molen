import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  pavement: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.42 },
};
const white = rgb('e0dbd0'),
  rim = rgb('e9e4d8'),
  grey = rgb('aaa59a');
const shade = rgb('bfc0b8'),
  glazing = rgb('53625c'),
  stage = rgb('a09e90');

function vaultedShell(out, config, segments, ribs) {
  const { x, z, rx, y, h, depth } = config;
  const edge = (i, j, skin) => {
    const u = i / segments,
      a = Math.PI * u,
      v = j / ribs;
    const bump = Math.pow(Math.sin(a), 0.89);
    return [
      x + Math.cos(a) * (rx + skin) + (v - 0.5) * 0.9,
      y + (h + skin) * (0.9 + 0.1 * v) * bump,
      z - depth * v + 0.52 * bump * (1 - v),
    ];
  };
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < ribs; j++) {
      const f = edge(i, j, 0.18),
        g = edge(i + 1, j, 0.18),
        q = edge(i + 1, j + 1, 0.18),
        r = edge(i, j + 1, 0.18);
      const a = edge(i, j, 0),
        b = edge(i + 1, j, 0),
        c = edge(i + 1, j + 1, 0),
        d = edge(i, j + 1, 0);
      quad4(out, 'shell', r, q, g, f, white);
      quad4(out, 'trim', a, b, c, d, shade);
      if (j === 0) quad4(out, 'trim', f, g, b, a, rim);
      if (j === ribs - 1) quad4(out, 'trim', c, q, r, d, rim);
      if (i === 0) quad4(out, 'trim', a, d, r, f, white);
      if (i === segments - 1) quad4(out, 'trim', g, q, c, b, white);
    }
  }
}

function build(out, tier) {
  box(out, 'pavement', [-22.6, 0, -9.7], [15.8, 0.34, 8.44], grey);
  box(out, 'wall', [-21.7, 2.7, -8.42], [14.54, 7.23, 6.86], white);
  box(out, 'shell', [-22.2, 6.92, -8.84], [15.1, 7.61, 7.76], white);
  box(out, 'trim', [-21.7, 2.44, -8.55], [14.51, 2.77, 7.04], rim);
  box(out, 'wall', [-17.31, 0.34, -7.9], [-9.8, 2.45, 5.79], white);
  const count = tier ? 9 : 6;
  for (let i = 0; i < count; i++) {
    const x = -20.55 + (i * 33.1) / (count - 1);
    box(out, 'trim', [x - 0.26, 0.34, 6.04], [x + 0.26, 2.47, 6.57], rim);
  }
  const segments = tier === 2 ? 42 : tier === 1 ? 22 : 12;
  const rows = tier === 2 ? 6 : tier === 1 ? 3 : 2;
  vaultedShell(
    out,
    { x: 15.17, z: 19.58, rx: 12.75, y: 0.36, h: 9.0, depth: 12.92 },
    segments,
    rows,
  );
  vaultedShell(
    out,
    { x: -12.33, z: 12.66, rx: 7.24, y: 0.34, h: 5.85, depth: 7.24 },
    segments,
    rows,
  );
  vaultedShell(out, { x: 3.91, z: 13.71, rx: 5.7, y: 0.35, h: 4.0, depth: 6.91 }, segments, rows);
  box(out, 'pavement', [2.05, -1.33, 8.02], [27.63, -1.12, 19.46], stage);
  box(out, 'pavement', [2.05, -1.13, 8.02], [27.63, 0.35, 8.45], grey);
  box(out, 'pavement', [2.05, -1.13, 8.03], [2.61, 0.35, 19.32], grey);
  box(out, 'pavement', [27.05, -1.13, 8.03], [27.63, 0.35, 19.32], grey);
  if (tier) {
    for (const z of [-8.44, 6.884]) {
      box(out, 'glass', [-20.55, 3.16, z - 0.012], [13.1, 5.87, z + 0.012], glazing);
      const n = tier === 2 ? 19 : 10;
      for (let i = 0; i < n; i++) {
        const x = -20.44 + (i * 33.35) / (n - 1);
        box(out, 'trim', [x - 0.049, 3.14, z - 0.04], [x + 0.049, 5.89, z + 0.04], rim);
      }
    }
    const stair = tier === 2 ? 8 : 4;
    for (let i = 0; i < stair; i++) {
      box(
        out,
        'pavement',
        [8.61, -1.12, 16.47],
        [21.34, -1.12 + ((i + 1) * 1.45) / stair, 20.45 - (i * 2.24) / stair],
        grey,
      );
    }
  }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
