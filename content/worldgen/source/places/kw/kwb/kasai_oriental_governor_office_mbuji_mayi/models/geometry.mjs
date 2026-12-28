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

// The official one-storey way is a stepped cross inside the service loop.
// Use a shallow hip over each range and a small canopy on the approach axis.
function office(out, detail) {
  function range(a, b, c, d, y) {
    box(out, 'concrete', [a, 0, b], [c, 2.95, d], gray);
    box(out, 'walls', [a + 0.04, 2.92, b + 0.04], [c - 0.04, y, d - 0.04], ivory);
    box(out, 'limestone', [a - 0.12, y - 0.25, b - 0.12], [c + 0.12, y + 0.01, d + 0.12], lip);
    box(out, 'roof', [a - 0.25, y, b - 0.25], [c + 0.25, y + 0.11, d + 0.25], tin);
    hippedRoof(
      out,
      a - 0.24,
      c + 0.24,
      b - 0.24,
      d + 0.24,
      y + 0.09,
      y + 0.09 + Math.min(1.58, (d - b) * 0.132),
    );
  }
  range(-18.6, -3.82, 20.38, 7.5, 6.83);
  range(-7.48, -11.14, 6.85, -3.73, 6.61);
  range(6.81, -8.1, 17.23, -3.78, 6.49);
  range(-11, -17.37, 6.83, -11.03, 6.37);
  range(-12.25, 7.48, 11.19, 13.36, 6.55);
  range(-6.9, 13.26, 4.64, 18.48, 6.72);
  box(out, 'concrete', [-6.85, 2.11, 18.42], [4.58, 2.93, 20.13], gray);
  box(out, 'walls', [-7, 6.03, 18.41], [4.7, 6.68, 21.4], paint);
  for (const x of [-6.22, -3.38, 1.09, 3.96]) {
    box(out, 'limestone', [x - 0.26, 2.91, 19.46], [x + 0.26, 6.11, 20], lip);
    if (detail) box(out, 'concrete', [x - 0.36, 2.92, 19.34], [x + 0.36, 3.31, 20.08], tan);
  }
  for (let j = 0; j < 4; j++)
    box(
      out,
      'concrete',
      [-5.89 - 0.13 * j, 2.09, 20.1 + j * 0.34],
      [3.58 + 0.13 * j, 2.84 - 0.17 * j, 20.5 + j * 0.34],
      gray,
    );
  fenestration(out, -1.12, 3.05, 18.46, 2.9, 2.81, detail, 1);
  if (!detail) return;
  for (const [z, centers] of [
    [18.46, [-4.7, 2.54]],
    [13.34, [-9.57, 7.93]],
    [7.48, [-15.37, 13.76, 17.63]],
    [-17.35, [-8.08, -4.25, -0.36, 3.64]],
    [-8.08, [9.27, 13.85]],
    [-3.8, [-15.81, -11.32]],
  ]) {
    const sign = Math.sign(z);
    for (const x of centers)
      fenestration(out, sign * x, 3.87, Math.abs(z), 1.78, 1.75, detail, sign);
  }
  for (const x of [-18.58, 20.36]) {
    for (const z of [-1.12, 2.06, 5.36]) {
      box(out, 'glazing', [x - 0.05, 3.9, z - 0.92], [x + 0.05, 5.67, z + 0.92], dark);
      if (detail === 2)
        box(out, 'limestone', [x - 0.09, 3.77, z - 1], [x + 0.09, 3.91, z + 1], lip);
    }
  }
}
export const buildSkyline = (out) => office(out, 0);
export const buildDistrict = (out) => office(out, 1);
export const buildMaster = (out) => office(out, 2);
