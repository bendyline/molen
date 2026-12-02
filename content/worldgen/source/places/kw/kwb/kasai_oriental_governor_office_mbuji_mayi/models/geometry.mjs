import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  walls: { graph: 'plaster_lime', slot: 'wall', roughness: 0.91, metallic: 0 },
  limestone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.87, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.83, metallic: 0.06 },
  glazing: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.51,
    metallic: 0.1,
    name: 'Tinted governorate window glazing',
  },
};

const ivory = [0.84, 0.82, 0.75];
const paint = [0.78, 0.77, 0.7];
const tan = [0.69, 0.64, 0.53];
const gray = [0.62, 0.61, 0.55];
const dark = [0.27, 0.34, 0.33];
const lip = [0.88, 0.85, 0.74];
const tin = [0.59, 0.59, 0.54];

function face(out, material, points, tint) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), tint);
}

function hippedRoof(out, x0, x1, z0, z1, eave, peak) {
  const a = [x0, eave, z1];
  const b = [x1, eave, z1];
  const c = [x1, eave, z0];
  const d = [x0, eave, z0];
  const e = [x0 + 3.2, peak, (z0 + z1) / 2];
  const f = [x1 - 3.2, peak, (z0 + z1) / 2];
  face(out, 'roof', [a, b, f, e], tin);
  face(out, 'roof', [c, d, e, f], tin);
  for (const p of [
    [d, a, e],
    [b, c, f],
  ]) {
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tin,
    );
  }
}

function fenestration(out, x, y, z, w, h, detail, faceSign) {
  const f = (a, b, c) => [a * faceSign, b, c * faceSign];
  const attr = (slot, lo, hi, tint) => {
    let [p, q] = [f(...lo), f(...hi)];
    box(
      out,
      slot,
      p.map((v, k) => Math.min(v, q[k])),
      p.map((v, k) => Math.max(v, q[k])),
      tint,
    );
  };
  attr(
    'limestone',
    [x - w / 2 - 0.07, y - 0.11, z - 0.035],
    [x + w / 2 + 0.07, y + h + 0.114, z + 0.06],
    lip,
  );
  attr('glazing', [x - w / 2, y, z + 0.047], [x + w / 2, y + h, z + 0.092], dark);
  if (detail) {
    attr('limestone', [x - 0.044, y, z + 0.086], [x + 0.044, y + h, z + 0.153], gray);
    attr(
      'limestone',
      [x - w / 2 - 0.16, y - 0.11, z + 0.027],
      [x + w / 2 + 0.16, y - 0.015, z + 0.22],
      tan,
    );
    if (detail === 2)
      attr(
        'limestone',
        [x - w / 2, y + h * 0.56 - 0.02, z + 0.089],
        [x + w / 2, y + h * 0.56 + 0.02, z + 0.159],
        gray,
      );
  }
}

function office(out, detail) {
  box(out, 'concrete', [-25.55, 0, -16.4], [25.55, 0.18, 17.8], gray);
  box(out, 'walls', [-24.1, 0.17, -14.7], [24.1, 6.02, 10.3], ivory);
  box(out, 'walls', [-23.1, 5.91, -13.8], [23.1, 6.54, 9.48], paint);
  box(out, 'limestone', [-24.31, 5.51, -14.9], [24.31, 5.87, 10.62], lip);
  box(out, 'walls', [-23.89, 6.35, -14.43], [23.89, 6.84, 10.06], ivory);
  hippedRoof(out, -23.73, 23.73, -14.23, 9.92, 6.65, 7.73);

  box(out, 'walls', [-19.65, 0.202, 9.94], [-7.23, 5.02, 11.36], paint);
  box(out, 'walls', [7.23, 0.202, 9.94], [19.65, 5.02, 11.36], paint);
  box(out, 'limestone', [-8.37, 5.37, 9.84], [8.37, 6.92, 15.73], tan);
  box(out, 'limestone', [-8.69, 6.61, 9.75], [8.69, 7.12, 16.09], lip);
  box(out, 'walls', [-6.85, 6.45, 10.23], [6.85, 7.64, 14.68], ivory);
  box(out, 'concrete', [-8.12, 0.18, 9.82], [8.12, 0.79, 15.62], gray);
  for (const x of [-7.17, 7.17]) {
    box(out, 'limestone', [x - 0.49, 0.73, 14.03], [x + 0.49, 5.6, 14.98], tan);
    if (detail) {
      box(out, 'limestone', [x - 0.64, 0.75, 13.88], [x + 0.64, 1.03, 15.13], lip);
      box(out, 'limestone', [x - 0.66, 5.14, 13.86], [x + 0.66, 5.54, 15.13], lip);
    }
  }

  for (const x of [-5.05, -2.55, 0, 2.55, 5.05]) {
    fenestration(out, x, 0.82, 10.312, 2.18, 3.77, detail, 1);
  }
  for (const side of [-1, 1]) {
    for (const x of [8.98, 12.12, 15.24, 18.36])
      fenestration(out, side * x, 1.85, 11.371, 1.76, 2.34, detail, 1);
    fenestration(out, side * 21.72, 1.9, 10.32, 2.17, 2.56, detail, 1);
  }
  for (const x of detail
    ? [-20, -15.55, -11.15, -6.8, -2.25, 2.25, 6.8, 11.15, 15.55, 20]
    : [-18.6, -11.15, -3.7, 3.7, 11.15, 18.6]) {
    fenestration(out, x, 1.86, 14.711, 2.12, 2.3, detail, -1);
  }
  const stairs = detail ? 6 : 3;
  for (let i = 0; i < stairs; i++) {
    box(out, 'concrete', [-6.4, 0.171, 15.57], [6.4, 0.28 + 0.086 * i, 17.68 - i * 0.31], gray);
  }
  if (detail) {
    const faceZ = 16.12;
    face(
      out,
      'limestone',
      [
        [-5.8, 5.89, faceZ],
        [5.8, 5.89, faceZ],
        [5.8, 6.31, faceZ],
        [-5.8, 6.31, faceZ],
      ],
      gray,
    );
    box(out, 'limestone', [-0.66, 6.76, 15.87], [0.66, 7.2, 16.125], tan);
  }
}

export const buildSkyline = (out) => office(out, 0);
export const buildDistrict = (out) => office(out, 1);
export const buildMaster = (out) => office(out, 2);
