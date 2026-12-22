import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93, metallic: 0 },
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.87, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.13 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.78, metallic: 0.12 },
  tile: { graph: 'clay_fired', slot: 'foundation', roughness: 0.87, metallic: 0 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'Art Nouveau stained glazing',
    slot: 'window',
    roughness: 0.55,
    metallic: 0.04,
  },
};

const base = [0.62, 0.61, 0.55];
const gold = [0.82, 0.73, 0.53];
const chalk = [0.89, 0.86, 0.76];
const mint = [0.49, 0.59, 0.49];
const moss = [0.36, 0.48, 0.41];
const white = [0.81, 0.83, 0.76];
const darkGlass = [0.26, 0.34, 0.33];
const slate = [0.42, 0.48, 0.47];
const rust = [0.6, 0.41, 0.31];
const paving = [0.69, 0.53, 0.45];
const tint = [
  [0.55, 0.32, 0.23],
  [0.64, 0.53, 0.26],
  [0.32, 0.44, 0.49],
  [0.45, 0.53, 0.34],
];

function jamb(out, x, z, y0, y1, width, material, color) {
  box(out, material, [x - width / 2, y0, z - 0.3], [x + width / 2, y1, z + 0.3], color);
}

function paneArch(out, slot, x, z, baseY, sill, w, rise, color, count = 8, facing = 1) {
  const edge = [
    [x - w, baseY, z],
    [x + w, baseY, z],
  ];
  for (let i = 0; i <= count; i++) {
    const a = (Math.PI * i) / count;
    edge.push([x + Math.cos(a) * w, sill + Math.sin(a) * rise, z]);
  }
  if (facing < 0) edge.reverse();
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    edge,
    [0, 0, facing],
    (p) => [p[0] * 0.19, p[1] * 0.19],
    color,
  );
}

function facadeOpening(out, x, y, spring, w, cap, z, detail, exterior) {
  paneArch(
    out,
    exterior ? 'stone' : 'iron',
    x,
    z,
    y - 0.1,
    spring + 0.04,
    w + 0.15,
    cap + 0.11,
    exterior ? chalk : mint,
    detail === 2 ? 12 : 7,
  );
  paneArch(out, 'glazing', x, z + 0.027, y, spring, w, cap, darkGlass, detail === 2 ? 12 : 7);
  if (detail) {
    jamb(
      out,
      x,
      z - 0.24,
      y,
      spring + cap * 0.76,
      0.06,
      exterior ? 'stone' : 'iron',
      exterior ? chalk : mint,
    );
    if (detail === 2)
      box(
        out,
        exterior ? 'stone' : 'iron',
        [x - w, y + (spring - y) * 0.73, z + 0.033],
        [x + w, y + (spring - y) * 0.73 + 0.075, z + 0.085],
        exterior ? chalk : mint,
      );
  }
}

function streetFoyer(out, detail) {
  box(out, 'foundation', [-16.55, 0, 17.6], [16.55, 0.65, 35.18], base);
  box(out, 'plaster', [-16.23, 0.55, 18], [16.23, 12.9, 34.76], gold);
  box(out, 'stone', [-16.55, 5.42, 17.9], [16.55, 6.03, 35.04], chalk);
  box(out, 'stone', [-16.71, 11.62, 17.75], [16.71, 12.22, 35.07], chalk);
  box(out, 'stone', [-16.36, 12.22, 18.06], [16.36, 13.45, 34.95], gold);
  box(out, 'stone', [-16.49, 13.38, 18], [16.49, 13.73, 35.02], chalk);
  box(out, 'stone', [-5.85, 13.22, 33.7], [5.85, 14.3, 35.02], chalk);
  const top = [
    [-5.8, 14.25, 35],
    [5.8, 14.25, 35],
    [0, 16.04, 35],
  ];
  out.addTriangle(
    'stone',
    'palette:#ffffff',
    top,
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    chalk,
  );
  for (const x of [-10.75, 0, 10.75]) {
    facadeOpening(
      out,
      x,
      0.65,
      3.63,
      x === 0 ? 2.15 : 1.43,
      x === 0 ? 1.73 : 1.32,
      34.84,
      detail,
      true,
    );
    facadeOpening(out, x, 6.63, 9.68, 1.56, 1.26, 34.85, detail, true);
  }
  for (const x of [-16, -5.55, 5.55, 16]) {
    jamb(out, x, 34.6, 0.55, 5.48, 0.74, 'stone', chalk);
    jamb(out, x, 34.6, 6.03, 11.81, 0.6, 'stone', chalk);
  }
  if (detail) {
    for (const x of [-13.8, -7.5, -3.4, 3.4, 7.5, 13.8]) {
      facadeOpening(out, x, 7.15, 9.73, 0.69, 0.76, 34.84, detail, true);
    }
    for (const x of [-12.9, -5.6, 5.6, 12.9]) {
      box(out, 'stone', [x - 0.53, 12.86, 34.45], [x + 0.53, 14.1, 34.98], chalk);
    }
    box(out, 'iron', [-2.6, 6.32, 35.05], [2.6, 6.53, 36.15], mint);
    for (let n = -4; n <= 4; n++)
      box(out, 'iron', [n * 0.53 - 0.037, 6.54, 36.07], [n * 0.53 + 0.037, 7.58, 36.145], moss);
    tube(out, 'iron', [-2.44, 7.59, 36.11], [2.44, 7.59, 36.11], 0.055, mint, 4);
  }
  const rear = 17.98;
  for (const x of [-10.6, 0, 10.6]) {
    box(out, 'glazing', [x - 1.67, 0.65, rear - 0.052], [x + 1.67, 4.6, rear - 0.015], darkGlass);
    if (detail)
      box(out, 'stone', [x - 2.02, 4.42, rear - 0.19], [x + 2.02, 4.82, rear + 0.04], chalk);
  }
}

function vault(out, detail) {
  const strips = [5, 8, 14][detail];
  const y = 12.75;
  const width = 13.8;
  const front = 0.24;
  const back = -25.92;
  const ring = (i, z) => {
    const a = (Math.PI * i) / strips;
    return [width * Math.cos(a), y + 6.25 * Math.sin(a), z];
  };
  for (let i = 0; i < strips; i++) {
    const points = [ring(i, front), ring(i + 1, front), ring(i + 1, back), ring(i, back)];
    const n = normalFor(...points.slice(0, 3));
    if (n[1] < 0) points.reverse();
    quad(out, 'roof', points, normalFor(...points.slice(0, 3)), slate);
  }
  paneArch(out, 'plaster', 0, back - 0.025, y - 0.07, y, width, 6.18, rust, 8, -1);
  // The courtyard end is closed the same way, behind the three stained-glass lunettes.
  paneArch(out, 'plaster', 0, front - 0.025, y - 0.07, y, width, 6.25, rust, strips);
}

function courtFacade(out, detail) {
  box(out, 'foundation', [-14.3, 0, -26.3], [14.3, 0.41, 1.4], base);
  box(out, 'plaster', [-13.3, 0.36, -26], [13.3, 12.72, -0.81], rust);
  box(out, 'plaster', [-11.4, 0.28, -34.3], [11.4, 14.82, -25.4], gold);
  box(out, 'roof', [-11.7, 14.78, -34.55], [11.7, 15.51, -25.22], slate);
  vault(out, detail);
  const z = 0.29;
  for (const x of [-9.1, 0, 9.1]) {
    const mid = x === 0;
    const w = mid ? 4.77 : 3.82;
    const rise = mid ? 4.68 : 2.63;
    paneArch(out, 'iron', x, z, 12.2, 12.75, w + 0.23, rise + 0.22, mint);
    paneArch(out, 'glazing', x, z + 0.026, 12.3, 12.75, w, rise, darkGlass);
    if (detail)
      for (let n = -2; n <= 2; n++) {
        const dx = ((n + 0.5) * w) / 3;
        const height = rise * Math.sqrt(1 - Math.pow(dx / w, 2));
        const color = tint[(n + 2 + (mid ? 1 : 0)) % tint.length];
        paneArch(
          out,
          'glazing',
          x + dx,
          z + 0.035,
          13.0,
          13.08,
          w / 8,
          height * 0.74,
          color,
          detail === 2 ? 7 : 4,
        );
      }
  }
  for (const y of [0.58, 6.25, 12.28]) {
    box(out, 'iron', [-14.09, y - 0.18, -0.54], [14.09, y + 0.12, 1.08], mint);
  }
  for (const x of [-13.77, -9.25, -4.6, 0, 4.6, 9.25, 13.77]) {
    jamb(out, x, z, 0.5, 12.81, 0.225, 'iron', mint);
    if (detail) {
      jamb(out, x, z, 0.63, 1.36, 0.355, 'iron', moss);
      jamb(out, x, z, 5.4, 6.15, 0.326, 'iron', mint);
      jamb(out, x, z, 11.51, 12.34, 0.326, 'iron', mint);
    }
  }
  for (let bay = 0; bay < 6; bay++) {
    const x = (bay - 2.5) * 4.61;
    for (const start of [0.74, 6.52]) {
      box(out, 'glazing', [x - 2.13, start, -0.74], [x + 2.13, start + 4.88, -0.65], darkGlass);
      if (detail) facadeOpening(out, x, start, start + 3.17, 1.8, 1.45, z + 0.018, detail, false);
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 13.55;
    const steps = detail ? 23 : 2;
    for (let i = 0; i < steps; i++) {
      const y = 0.28 + (5.96 * (i + 1)) / steps;
      const d = ((steps - i) * 6.7) / steps;
      box(out, 'iron', [x - 1.06, Math.max(0.26, y - 3.3), 1.07], [x + 1.06, y, 1.09 + d], moss);
    }
  }
  if (!detail) return;
  const posts = detail === 2 ? 37 : 19;
  for (let i = 0; i < posts; i++) {
    const x = -13.5 + (27 * i) / (posts - 1);
    const varying = i % 2 ? 6.9 : 7.2;
    box(out, 'iron', [x - 0.036, 6.35, 1.1], [x + 0.036, varying, 1.16], moss);
  }
  tube(out, 'iron', [-13.73, 7.22, 1.13], [13.73, 7.22, 1.13], 0.065, mint, 4);
  for (const zside of [-21, -15, -9, -3]) {
    for (const side of [-1, 1]) {
      const x = side * 13.34;
      const min = Math.min(x, x + side * 0.17),
        max = Math.max(x, x + side * 0.17);
      box(out, 'stone', [min, 0.45, zside], [max, 12.6, zside + 0.21], chalk);
      box(out, 'glazing', [min, 7.24, zside - 2.4], [max, 11.51, zside - 0.23], darkGlass);
    }
  }
}

function courtyard(out, detail) {
  box(out, 'foundation', [-16.0, 0, 1], [16.0, 0.26, 18.1], base);
  quad(
    out,
    'tile',
    [
      [-15.95, 0.265, 18],
      [15.95, 0.265, 18],
      [15.95, 0.265, 1.03],
      [-15.95, 0.265, 1.03],
    ],
    [0, 1, 0],
    paving,
  );
  if (!detail) return;
  const stride = detail === 2 ? 2.6 : 4.4;
  for (let ix = -13.8; ix < 14; ix += stride) {
    box(out, 'stone', [ix, 0.264, 1.1], [ix + 0.09, 0.281, 17.92], white);
  }
  for (let z = 3; z < 17; z += stride) {
    box(out, 'stone', [-15.85, 0.264, z], [15.85, 0.281, z + 0.09], white);
  }
  for (const x of [-11.3, 11.3]) {
    for (const z of [7.8, 13.8]) {
      box(out, 'iron', [x - 1, 0.57, z - 0.27], [x + 1, 0.71, z + 0.27], moss);
      for (const dx of [-0.77, 0.77])
        box(out, 'iron', [x + dx - 0.059, 0.26, z - 0.17], [x + dx + 0.059, 0.62, z + 0.18], mint);
    }
  }
}

function scene(out, detail) {
  courtFacade(out, detail);
  streetFoyer(out, detail);
  courtyard(out, detail);
}

export const buildSkyline = outward((out) => scene(out, 0));
export const buildDistrict = outward((out) => scene(out, 1));
export const buildMaster = outward((out) => scene(out, 2));
