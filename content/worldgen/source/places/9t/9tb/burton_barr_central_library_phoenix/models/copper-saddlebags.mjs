import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_panel', slot: 'wall', roughness: 0.86, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.75, metallic: 0.11 },
  copper: { graph: 'metal_copper', slot: 'wall', roughness: 0.69, metallic: 0.34 },
  corrugation: { graph: 'metal_corrugated', slot: 'wall', roughness: 0.72, metallic: 0.28 },
  steel: { graph: 'metal_stainless', slot: 'trim', roughness: 0.45, metallic: 0.34 },
  sail: { graph: 'fabric_canvas', slot: 'trim', roughness: 0.83, metallic: 0, doubleSided: true },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.29, metallic: 0.2 },
};

const concrete = [0.62, 0.51, 0.42];
const paleConcrete = [0.79, 0.71, 0.61];
const paleRoof = [0.86, 0.86, 0.82];
const copper = [0.6, 0.33, 0.19];
const copperDark = [0.5, 0.27, 0.16];
const steel = [0.7, 0.73, 0.71];
const darkSteel = [0.25, 0.27, 0.23];
const sail = [0.89, 0.89, 0.81];
const glass = [0.24, 0.4, 0.43];
const shadowGlass = [0.12, 0.26, 0.29];
const halfX = 23.5;
const halfZ = (300 * 0.3048) / 2;
const wallTop = 25.05;
const atriumTop = 100 * 0.3048;
const footing = -0.22;

function polygonFace(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function sideShell(out, sign, detail) {
  const eastNudge = sign > 0 ? 0.9 : 0;
  const segments = [5, 11, 17, 24][detail];
  const slotHalf = 4.57;
  const curve = (z) => {
    const u = z / halfZ;
    return sign * (halfX + 2.7 + eastNudge + 3.3 * (1 - u * u));
  };
  for (const side of [-1, 1]) {
    const a = side < 0 ? -halfZ + 1.1 : slotHalf;
    const b = side < 0 ? -slotHalf : halfZ - 1.1;
    const lerp = (i) => a + ((b - a) * i) / segments;
    const points = Array.from({ length: segments + 1 }, (_, i) => [curve(lerp(i)), lerp(i)]);
    let footprint = [[sign * (halfX - 0.12), a], ...points, [sign * (halfX - 0.12), b]];
    if (sign < 0) footprint = footprint.reverse();
    prism(out, 'concrete', footprint, footing, 0.56, concrete);
    prism(out, 'copper', footprint, 0.56, wallTop - 0.37, copper);
    prism(out, 'copper', footprint, wallTop - 0.37, wallTop + 0.19, copperDark);
    if (detail > 0) {
      for (let i = 0; i < segments; i++) {
        const p = points[i],
          q = points[i + 1];
        const inset = sign * 0.045;
        const x0 = p[0] + inset,
          z0 = p[1] + 0.071;
        const x1 = q[0] + inset,
          z1 = q[1] - 0.071;
        const panel = [
          [x0, 1.2, z0],
          [x1, 1.2, z1],
          [x1, 20.85, z1],
          [x0, 20.85, z0],
        ];
        polygonFace(
          out,
          i % 3 === 0 ? 'corrugation' : 'copper',
          sign > 0 ? panel.reverse() : panel,
          i % 3 === 0 ? copperDark : copper,
        );
        if (detail === 3)
          for (const y of [4.02, 8.38, 12.7, 17.02, 21.25]) {
            beam(out, 'copper', [x0, y, z0], [x1, y, z1], 0.11, 0.03, copperDark);
          }
      }
    }
  }
  const outer = curve(0);
  const left = Math.min(sign * (halfX - 0.2), outer);
  const right = Math.max(sign * (halfX - 0.2), outer);
  box(out, 'steel', [left, 5.1, -slotHalf - 0.2], [right, 24.72, slotHalf + 0.2], steel);
  const entry = sign * (Math.abs(outer) + 0.14);
  if (detail > 0) {
    for (const z of [-2.85, -1.41, 0, 1.41, 2.85]) {
      const x = sign * (halfX + 0.38);
      const inner = Math.min(x, sign * (halfX - 0.16)),
        outerEdge = Math.max(x, sign * (halfX - 0.16));
      box(out, 'glass', [inner, 0.09, z - 0.62], [outerEdge, 4.71, z + 0.62], shadowGlass);
    }
  }
  box(
    out,
    'steel',
    [Math.min(entry + sign * 2.9, sign * halfX), 4.68, -3.47],
    [Math.max(entry + sign * 2.9, sign * halfX), 5.12, 3.47],
    darkSteel,
  );
}

function shadeSails(out, detail) {
  const z = -halfZ - 0.34;
  const columns = detail === 0 ? 4 : 8;
  for (let i = 0; i < columns; i++) {
    const center = ((i + 0.5) / columns - 0.5) * 40.9;
    for (const y of detail === 0 ? [16.3] : [8.3, 14.4, 20.35]) {
      const width = detail === 0 ? 3.45 : 2.24;
      const left = [center - width, y + 2.81, z - 0.1];
      const right = [center + width, y - 1.16, z - 0.21];
      const bottom = [center - width * 0.66, y - 2.6, z - 1.55];
      const top = [center + width * 0.56, y + 2.88, z - 2.42];
      const fold = [center - 0.22, y + 0.48, z - 1.25];
      const perimeter = [left, top, right, bottom];
      for (let i = 0; i < perimeter.length; i++) {
        const p = [perimeter[i], perimeter[(i + 1) % perimeter.length], fold];
        out.addTriangle(
          'sail',
          'palette:#ffffff',
          p,
          normalFor(...p),
          [
            [0, 0],
            [1, 0],
            [0.5, 1],
          ],
          sail,
        );
      }
      if (detail === 3) {
        beam(out, 'steel', left, top, 0.06, 0.08, steel);
        beam(out, 'steel', right, bottom, 0.06, 0.08, steel);
      }
    }
  }
}

function facades(out, detail) {
  const x = [-21.59, 21.59];
  for (const sign of [-1, 1]) {
    const z = sign * halfZ;
    const low = Math.min(z, z + sign * 0.065),
      high = Math.max(z, z + sign * 0.065);
    box(out, 'glass', [x[0], 0.65, low], [x[1], wallTop - 0.38, high], glass);
    box(out, 'concrete', [-halfX, 0, low - 0.08], [halfX, 0.67, high + 0.08], concrete);
    for (const y of detail === 0 ? [5.32, 14.14, 21.03] : [5.32, 9.62, 13.96, 18.2, 21.03]) {
      box(out, 'steel', [x[0], y, low - 0.14], [x[1], y + 0.13, high + 0.14], darkSteel);
    }
    const bays = [7, 14, 18, 21][detail];
    for (let i = 0; i <= bays; i++) {
      const t = x[0] + ((x[1] - x[0]) * i) / bays;
      box(out, 'steel', [t - 0.045, 0.72, low - 0.1], [t + 0.045, wallTop, high + 0.1], darkSteel);
    }
  }
  shadeSails(out, detail);
  const z = halfZ + 0.31;
  for (const y of detail === 0
    ? [9.1, 13.5, 18.0, 21.9]
    : [7.7, 9.3, 10.9, 12.5, 14.1, 15.7, 17.3, 18.9, 20.5, 22.1, 23.7]) {
    const drop = detail > 0 ? 0.2 : 0.28;
    polygonFace(
      out,
      'steel',
      [
        [-21.48, y, z],
        [21.48, y, z],
        [21.48, y - drop, z + 0.71],
        [-21.48, y - drop, z + 0.71],
      ].reverse(),
      steel,
    );
  }
  if (detail === 3)
    for (const x of [-20.7, -10.35, 0, 10.35, 20.7])
      beam(out, 'steel', [x, 7.4, z + 0.49], [x, 24.56, z + 0.51], 0.16, 0.17, darkSteel);
}

function rooftop(out, detail) {
  box(
    out,
    'roof',
    [-23.58, wallTop - 0.07, -halfZ - 0.18],
    [23.58, wallTop + 0.32, halfZ + 0.18],
    paleRoof,
  );
  for (const x of [-22.6, 22.6]) {
    box(
      out,
      'roof',
      [x - 0.22, wallTop + 0.28, -halfZ + 0.32],
      [x + 0.22, wallTop + 0.7, halfZ - 0.32],
      paleRoof,
    );
  }
  const reveal = 3.72;
  const high = [
    [-reveal, 26.18, -9.75],
    [reveal, 26.18, -9.75],
    [reveal, atriumTop, 9.75],
    [-reveal, atriumTop, 9.75],
  ];
  polygonFace(out, 'glass', [...high].reverse(), shadowGlass);
  polygonFace(
    out,
    'glass',
    [[-reveal, wallTop + 0.28, 9.75], [reveal, wallTop + 0.28, 9.75], high[2], high[3]],
    glass,
  );
  for (const sign of [-1, 1]) {
    const x = sign * reveal;
    const side = [
      [x, wallTop + 0.28, 9.75],
      [x, wallTop + 0.28, -9.75],
      [x, 26.18, -9.75],
      [x, atriumTop, 9.75],
    ];
    polygonFace(out, 'roof', sign > 0 ? side : side.reverse(), paleRoof);
  }
  if (detail > 0)
    for (const z of [-33, -22, -11, 0, 11, 22, 33]) {
      const positions = Math.abs(z) < 11 ? [-10, 10] : [-13, 0, 13];
      for (const x of positions) {
        tube(
          out,
          'roof',
          [x, wallTop + 0.3, z],
          [x, wallTop + 0.64, z],
          0.84,
          paleRoof,
          detail === 3 ? 12 : 8,
        );
        tube(
          out,
          'glass',
          [x, wallTop + 0.63, z],
          [x, wallTop + 0.7, z],
          0.67,
          glass,
          detail === 3 ? 12 : 8,
        );
      }
    }
}

function build(out, detail) {
  box(out, 'concrete', [-halfX, footing, -halfZ + 0.11], [halfX, wallTop, halfZ - 0.11], concrete);
  for (const x of [-22.75, 22.75])
    box(
      out,
      'concrete',
      [x - 0.78, footing, -halfZ - 0.14],
      [x + 0.78, wallTop + 0.08, halfZ + 0.14],
      paleConcrete,
    );
  sideShell(out, -1, detail);
  sideShell(out, 1, detail);
  facades(out, detail);
  rooftop(out, detail);
}

export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
