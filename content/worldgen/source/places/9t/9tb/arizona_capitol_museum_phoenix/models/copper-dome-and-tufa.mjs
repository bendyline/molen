import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  granite: { graph: 'stone_granite', slot: 'foundation', roughness: 0.86, metallic: 0 },
  tufa: { graph: 'stone_limestone', slot: 'wall', roughness: 0.89, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.81, metallic: 0 },
  roofing: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.68, metallic: 0.18 },
  roof: { graph: 'metal_copper', slot: 'roof', roughness: 0.52, metallic: 0.38 },
  bronze: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.65, metallic: 0.18 },
  zinc: { graph: 'metal_painted', slot: 'trim', roughness: 0.48, metallic: 0.24 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.13 },
};

const pin = 'palette:#ffffff';
const granite = [0.53, 0.49, 0.43];
const tufa = [0.82, 0.71, 0.54];
const trim = [0.92, 0.81, 0.64];
const roofing = [0.38, 0.33, 0.26];
const copper = [0.81, 0.48, 0.25];
const copperDark = [0.63, 0.36, 0.19];
const bronze = [0.32, 0.23, 0.17];
const zinc = [0.88, 0.88, 0.8];
const glass = [0.1, 0.17, 0.16];
const entryGlass = [0.085, 0.12, 0.105];
const halfWidth = (184 * 0.3048) / 2;
const halfDepth = (84 * 0.3048) / 2;
const frontWall = 10.3;
const domeTop = 76 * 0.3048;
const statueTop = (76 + 16) * 0.3048;

function wallBand(out, y, height, inset, slot, color) {
  box(
    out,
    slot,
    [-halfWidth - inset, y, -halfDepth - inset],
    [halfWidth + inset, y + height, frontWall + inset],
    color,
  );
}

function windowPane(out, center, y, width, height, z, front, arched, divided) {
  const sign = front ? 1 : -1;
  const normal = [0, 0, sign];
  const face = (slot, points, color) =>
    quad(out, slot, front ? points : [...points].reverse(), normal, color);
  const left = center - width / 2;
  const right = center + width / 2;
  const edge = z + sign * 0.035;
  face(
    'glazing',
    [
      [left, y, edge],
      [right, y, edge],
      [right, y + height, edge],
      [left, y + height, edge],
    ],
    glass,
  );
  if (arched) {
    const points = Array.from({ length: 9 }, (_, i) => {
      const angle = (i * Math.PI) / 8;
      return [
        center + (Math.cos(angle) * width) / 2,
        y + height + Math.sin(angle) * width * 0.41,
        edge,
      ];
    });
    out.addConvexPolygon(
      'glazing',
      pin,
      front ? points : [...points].reverse(),
      normal,
      (p) => [p[0], p[1]],
      glass,
    );
    for (let i = 1; i < points.length; i++)
      beam(out, 'trim', points[i - 1], points[i], 0.16, 0.15, trim);
  }
  if (!divided) return;
  const frame = z + sign * 0.065;
  beam(
    out,
    'trim',
    [left - 0.1, y - 0.08, frame],
    [right + 0.1, y - 0.08, frame],
    0.14,
    0.16,
    trim,
  );
  beam(out, 'bronze', [center, y, frame], [center, y + height, frame], 0.045, 0.035, bronze);
  const cross = y + height * 0.57;
  beam(out, 'bronze', [left, cross, frame], [right, cross, frame], 0.045, 0.035, bronze);
}

function endOpenings(out, detail) {
  for (const sign of [-1, 1]) {
    const x = sign * (halfWidth + 0.045);
    const normal = [sign, 0, 0];
    for (const z of [-9.2, -2.2, 4.78]) {
      for (const [y, w, h] of [
        [1.23, 1.48, 1.9],
        [5.07, 1.68, 2.74],
        [9.47, 1.65, 2.85],
      ]) {
        const vertices = [
          [x, y, z + w / 2],
          [x, y, z - w / 2],
          [x, y + h, z - w / 2],
          [x, y + h, z + w / 2],
        ];
        quad(out, 'glazing', sign > 0 ? vertices : vertices.reverse(), normal, glass);
        if (detail === 2)
          beam(
            out,
            'trim',
            [x, y - 0.07, z - w / 2 - 0.1],
            [x, y - 0.07, z + w / 2 + 0.1],
            0.14,
            0.17,
            trim,
          );
      }
    }
  }
}

function block(out, detail) {
  wallBand(out, 0, 0.4, 0.12, 'granite', granite);
  wallBand(out, 0.37, 3.93, 0, 'granite', granite);
  wallBand(out, 4.3, 9.5, 0, 'tufa', tufa);
  wallBand(out, 4.18, 0.35, 0.22, 'trim', trim);
  wallBand(out, 8.37, 0.18, 0.12, 'trim', trim);
  wallBand(out, 13.61, 0.52, 0.26, 'trim', trim);
  wallBand(out, 14.13, 0.2, 0.4, 'trim', trim);
  wallBand(out, 14.33, 0.3, 0.12, 'roofing', roofing);
  for (const sign of [-1, 1]) {
    const [x0, x1] = sign < 0 ? [-halfWidth, -7.6] : [7.6, halfWidth];
    box(out, 'tufa', [x0 + 0.47, 14.62, -8.8], [x1 - 0.47, 14.91, 6.4], tufa);
    box(out, 'roofing', [x0 + 0.36, 14.9, -8.93], [x1 - 0.36, 15.02, 6.53], roofing);
  }
  if (detail === 0) return;
  for (const sign of [-1, 1]) {
    for (let bay = 0; bay < 5; bay++) {
      const x = sign * (9.7 + bay * 3.79);
      for (const front of [true, false]) {
        const z = front ? frontWall : -halfDepth;
        windowPane(out, x, 1.12, 1.67, 1.65, z, front, detail === 2, detail === 2);
        windowPane(out, x, 5.12, 1.72, 2.55, z, front, false, detail === 2);
        windowPane(out, x, 9.17, 1.87, 2.78, z, front, false, detail === 2);
      }
      if (detail === 2) {
        const p = x - sign * 1.69;
        box(out, 'trim', [p - 0.15, 8.65, frontWall], [p + 0.15, 13.32, frontWall + 0.19], trim);
      }
    }
  }
  endOpenings(out, detail);
}

function column(out, x, detail) {
  const z = 12.37;
  if (detail === 0) {
    box(out, 'trim', [x - 0.34, 4.37, z - 0.34], [x + 0.34, 12.26, z + 0.34], trim);
    return;
  }
  box(out, 'trim', [x - 0.51, 4.46, z - 0.44], [x + 0.51, 4.76, z + 0.43], trim);
  const r = detail === 2 ? 12 : 6;
  profile(
    out,
    [
      [4.76, 0.4, 0.4],
      [4.99, 0.36, 0.36, 'trim', trim],
      [11.82, 0.3, 0.3, 'trim', trim],
      [12.06, 0.42, 0.38, 'trim', trim],
    ],
    r,
    [x, z],
  );
  box(out, 'trim', [x - 0.48, 12.06, z - 0.4], [x + 0.48, 12.27, z + 0.4], trim);
  if (detail === 2)
    for (const sign of [-1, 1])
      tube(
        out,
        'trim',
        [x + sign * 0.34, 11.92, z - 0.29],
        [x + sign * 0.34, 11.92, z + 0.38],
        0.14,
        trim,
        8,
      );
}

function portico(out, detail) {
  box(out, 'granite', [-7.79, 0.0, 10.18], [-2.1, 4.35, halfDepth], granite);
  box(out, 'granite', [2.1, 0.0, 10.18], [7.79, 4.35, halfDepth], granite);
  box(out, 'granite', [-2.1, 3.43, 10.18], [2.1, 4.35, halfDepth], granite);
  for (let step = 0; step < 4; step++) {
    box(
      out,
      'granite',
      [-2.18, 0.14 * step, 11.2],
      [2.18, 0.14 * (step + 1), 14.43 - step * 0.46],
      granite,
    );
  }
  box(out, 'trim', [-7.96, 4.35, 10.13], [7.96, 4.62, halfDepth + 0.23], trim);
  box(out, 'tufa', [-7.22, 4.63, 10.26], [7.22, 12.26, 10.86], tufa);
  for (const x of [-6.27, -3.77, -1.26, 1.26, 3.77, 6.27]) column(out, x, detail);
  for (const x of [-3.7, 0, 3.7]) {
    const width = x === 0 ? 2.51 : 1.83;
    box(
      out,
      'bronze',
      [x - width / 2 - 0.11, 4.63, 10.84],
      [x + width / 2 + 0.11, 8.31, 10.96],
      bronze,
    );
    box(
      out,
      'glazing',
      [x - width / 2 + 0.11, 4.82, 10.92],
      [x + width / 2 - 0.11, 8.02, 10.99],
      entryGlass,
    );
  }
  box(out, 'glazing', [-1.4, 0.52, frontWall], [1.4, 3.28, frontWall + 0.05], entryGlass);
  box(out, 'trim', [-7.82, 12.25, 10.24], [7.82, 12.51, halfDepth + 0.29], trim);
  box(out, 'tufa', [-7.69, 12.51, 10.25], [7.69, 13.69, halfDepth + 0.15], tufa);
  box(out, 'trim', [-7.99, 13.69, 10.21], [7.99, 13.96, halfDepth + 0.36], trim);
  const a = [-7.79, 13.94, halfDepth + 0.17];
  const b = [7.79, 13.94, halfDepth + 0.17];
  const peak = [0, 16.32, halfDepth + 0.17];
  out.addTriangle(
    'tufa',
    pin,
    [a, b, peak],
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tufa,
  );
  beam(out, 'trim', a, peak, 0.2, 0.35, trim);
  beam(out, 'trim', peak, b, 0.2, 0.35, trim);
  for (const sign of [-1, 1]) {
    const slope = [
      [0, 16.37, halfDepth + 0.18],
      [sign * 7.8, 14.02, halfDepth + 0.18],
      [sign * 7.8, 14.02, 9.82],
      [0, 16.37, 9.82],
    ];
    quad(out, 'roofing', sign > 0 ? slope : slope.reverse(), [sign * 0.3, 0.95, 0], roofing);
  }
  if (detail === 2) {
    for (const sign of [-1, 1]) {
      beam(
        out,
        'bronze',
        [sign * 0.41, 14.59, halfDepth + 0.23],
        [sign * 4.1, 14.47, halfDepth + 0.23],
        0.18,
        0.12,
        bronze,
      );
      beam(
        out,
        'bronze',
        [sign * 0.52, 14.61, halfDepth + 0.23],
        [sign * 1.45, 15.21, halfDepth + 0.23],
        0.18,
        0.12,
        bronze,
      );
    }
    sphere(out, 'bronze', [0, 14.88, halfDepth + 0.22], [0.46, 0.45, 0.1], bronze, 8, 4);
  }
}

function victory(out, detail, z) {
  const hem = domeTop + 0.18;
  const torso = domeTop + 2.77;
  const top = statueTop;
  const r = detail === 2 ? 12 : 5;
  profile(
    out,
    [
      [domeTop, 0.37, 0.37],
      [hem, 0.53, 0.42, 'zinc', zinc],
      [domeTop + 1.95, 0.48, 0.3, 'zinc', zinc],
      [torso, 0.36, 0.35, 'zinc', zinc],
      [torso + 0.29, 0.23, 0.23, 'zinc', zinc],
    ],
    r,
    [0, z],
  );
  sphere(out, 'zinc', [0, torso + 0.59, z], [0.26, 0.3, 0.24], zinc, 6, 4);
  for (const sign of [-1, 1]) {
    const wings = [
      [sign * 0.29, domeTop + 1.72, z - 0.38],
      [sign * 1.65, domeTop + 3.23, z - 0.57],
      [sign * 2.05, domeTop + 3.9, z - 0.64],
      [sign * 0.38, domeTop + 2.83, z - 0.33],
    ];
    const face = sign > 0 ? wings : [...wings].reverse();
    quad(out, 'zinc', face, [0, 0.1, 1], zinc);
    quad(out, 'zinc', [...face].reverse(), [0, -0.1, -1], zinc);
  }
  tube(out, 'zinc', [-0.17, torso, z + 0.11], [-0.75, top - 0.49, z + 0.19], 0.13, zinc, 5);
  tube(out, 'zinc', [-0.75, top - 0.57, z + 0.19], [-0.75, top - 0.09, z + 0.19], 0.1, zinc, 5);
  profile(
    out,
    [
      [top - 0.18, 0.16, 0.16],
      [top, 0.065, 0.065, 'zinc', zinc],
    ],
    6,
    [-0.75, z + 0.19],
  );
  tube(out, 'zinc', [0.19, torso, z + 0.06], [0.98, torso - 0.57, z + 0.22], 0.12, zinc, 5);
}

function rotunda(out, detail) {
  const z = -1.5;
  const sides = [12, 20, 36][detail];
  box(out, 'tufa', [-7.14, 14.5, z - 6.98], [7.14, 15.41, z + 6.98], tufa);
  box(out, 'trim', [-7.3, 15.27, z - 7.14], [7.3, 15.54, z + 7.14], trim);
  profile(
    out,
    [
      [15.49, 5.55, 5.55],
      [15.86, 5.47, 5.47, 'trim', trim],
      [17.93, 4.79, 4.79, 'tufa', tufa],
      [18.18, 4.92, 4.92, 'trim', trim],
      [18.38, 4.97, 4.97, 'roof', copperDark],
      [19.25, 4.86, 4.86, 'roof', copper],
      [20.2, 4.47, 4.47, 'roof', copper],
      [21.13, 3.74, 3.74, 'roof', copper],
      [21.96, 2.79, 2.79, 'roof', copper],
      [22.49, 1.74, 1.74, 'roof', copper],
      [22.83, 0.73, 0.73, 'roof', copperDark],
      [domeTop, 0.4, 0.4, 'roof', copperDark],
    ],
    sides,
    [0, z],
  );
  if (detail > 0) {
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const sin = Math.sin(angle),
        cos = Math.cos(angle);
      const low = [5.19 * sin, 16.44, z + 5.19 * cos];
      const high = [4.97 * sin, 17.65, z + 4.97 * cos];
      quad(
        out,
        'glazing',
        [
          [low[0] - 0.3 * cos, low[1], low[2] + 0.3 * sin],
          [low[0] + 0.3 * cos, low[1], low[2] - 0.3 * sin],
          [high[0] + 0.3 * cos, high[1], high[2] - 0.3 * sin],
          [high[0] - 0.3 * cos, high[1], high[2] + 0.3 * sin],
        ],
        [sin, 0.2, cos],
        glass,
      );
    }
  }
  victory(out, detail, z);
}

function build(out, detail) {
  block(out, detail);
  portico(out, detail);
  rotunda(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
