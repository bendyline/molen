/** Stacked projecting cornices above the transparent Largo Lumeji base. */
import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.24, roughness: 0.31 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.5 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
};

const white = rgb('e5e3d8');
const cream = rgb('d2cdbd');
const blue = rgb('49616b');
const publicGlass = rgb('69878c');
const dark = rgb('6d7674');
const shade = rgb('bab9ac');
const base = rgb('b5ac9c');

function mass(out, slot, width, depth, y0, y1, tint, x = 0, z = 0) {
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, y0, z, width, depth, 1.5),
      chamferedRectangle(x, y1, z, width, depth, 1.5),
    ],
    tint,
  );
}
function course(out, detail, level, y) {
  const cut = 1.55;
  const radius = 14.45;
  const k = detail.corners;
  const phase = 0.52 * level;
  const inner = [],
    outer = [];
  const signs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];
  for (const [nx, nz] of signs) {
    const px = nz,
      pz = -nx;
    for (let j = 0; j < k; j++) {
      const t = j / (k - 1);
      const a = (t - 0.5) * 2 * (radius - cut);
      const bulge =
        Math.sin(Math.PI * t) ** 2 *
        (0.82 +
          0.52 * Math.cos(phase + (nx + nz) * t * 3.8) +
          0.69 * Math.sin(0.8 * phase + 4.6 * t));
      const r = radius + 0.59 + bulge;
      outer.push([nx * r + px * a, y, nz * r + pz * a]);
      inner.push([nx * (radius - 1.49) + px * a, y, nz * (radius - 1.49) + pz * a]);
    }
  }
  if (detail.simple) {
    loft(out, 'concrete', [outer, outer.map(([x, y, z]) => [x, y + 0.92, z])], white, {
      cap: false,
    });
    return;
  }
  const high = outer.map(([x, y, z]) => [x, y + 0.84, z]);
  loft(out, 'concrete', [outer, high], white, { cap: false });
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const top = [
      high[i],
      high[j],
      [inner[j][0], y + 0.84, inner[j][2]],
      [inner[i][0], y + 0.84, inner[i][2]],
    ];
    const bottom = [outer[j], outer[i], inner[i], inner[j]];
    quad(out, 'concrete', top, normalFor(...top.slice(0, 3)), cream);
    quad(out, 'concrete', bottom, normalFor(...bottom.slice(0, 3)), shade);
  }
}
function entrance(out, detail) {
  mass(out, 'base', 38.3, 38.5, 0, 0.42, base, 0, 1.15);
  mass(out, 'glass', 24.15, 21.5, 0.41, 13.2, publicGlass, 0, -1.55);
  mass(out, 'trim', 25.1, 22.1, 4.43, 4.67, dark, 0, -1.55);
  mass(out, 'trim', 25.1, 22.1, 8.66, 8.9, dark, 0, -1.55);
  for (const x of [-11.2, 11.2]) {
    for (const z of [-11.85, 12.2])
      tube(out, 'concrete', [x, 0.39, z], [x, 13.35, z], 1.08, cream, detail.columns);
  }
  if (detail.stories < 8) return;
  for (let i = 0; i < detail.fins; i++) {
    const x = -10.17 + (20.34 * i) / (detail.fins - 1);
    box(out, 'trim', [x - 0.07, 0.43, 9.17], [x + 0.07, 12.92, 9.31], dark);
  }
}
function build(out, detail) {
  entrance(out, detail);
  mass(out, 'glass', 27.75, 27.75, 13.0, 108.45, blue);
  for (let i = 0; i < detail.stories; i++) {
    const id = Math.round((i * 23) / (detail.stories - 1));
    const y = 13.1 + 4.134 * id;
    course(out, detail, id, y);
  }
  mass(out, 'roof', 27.45, 27.45, 108.06, 108.66, dark);
  mass(out, 'concrete', 13.48, 17.14, 108.62, 110, cream, -0.44, -2.12);
  if (detail.stories < 8) return;
  for (const side of [-1, 1]) {
    for (let i = 0; i < detail.fins; i++) {
      const a = -12.39 + (24.78 * i) / (detail.fins - 1);
      const b = side * 13.89;
      box(out, 'trim', [a - 0.043, 13.87, b - 0.06], [a + 0.043, 107.85, b + 0.06], dark);
      box(out, 'trim', [b - 0.06, 13.87, a - 0.043], [b + 0.06, 107.85, a + 0.043], dark);
    }
  }
}

export const buildSkyline = (out) =>
  build(out, { stories: 12, corners: 4, columns: 6, fins: 0, simple: true });
export const buildDistrict = (out) => build(out, { stories: 12, corners: 6, columns: 8, fins: 8 });
export const buildStreet = (out) => build(out, { stories: 19, corners: 7, columns: 12, fins: 12 });
export const buildCloseup = (out) => build(out, { stories: 24, corners: 9, columns: 16, fins: 17 });
