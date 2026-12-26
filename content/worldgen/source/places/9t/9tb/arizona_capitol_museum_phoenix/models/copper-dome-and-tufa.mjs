import {
  beam,
  normalize,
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
  wallBand(out, -0.42, 0.82, 0.12, 'granite', granite);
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

/** Three open arches deep enough to read in shade beneath the projected portico. */
function porticoBase(out, detail) {
  const edge = 7.79;
  const top = 4.35;
  const spring = 2.03;
  const halfSpan = 1.35;
  const rise = 1.20;
  const front = halfDepth;
  const back = frontWall + 0.07;
  const steps = detail === 0 ? 3 : 8;
  let pierStart = -edge;
  const frontFace = (left, right) => quad(out, 'granite', [
    [left, 0, front], [right, 0, front], [right, top, front], [left, top, front],
  ], [0, 0, 1], granite);
  for (const center of [-4.55, 0, 4.55]) {
    const left = center - halfSpan;
    const right = center + halfSpan;
    frontFace(pierStart, left);
    pierStart = right;
    const head = Array.from({ length: steps + 1 }, (_, i) => {
      const angle = Math.PI * (steps - i) / steps;
      return [center + Math.cos(angle) * halfSpan, spring + Math.sin(angle) * rise];
    });
    for (let i = 0; i < steps; i++) {
      const [ax, ay] = head[i];
      const [bx, by] = head[i + 1];
      quad(out, 'granite', [
        [ax, ay, front], [bx, by, front], [bx, top, front], [ax, top, front],
      ], [0, 0, 1], granite);
      quad(out, 'granite', [
        [ax, ay, front], [ax, ay, back], [bx, by, back], [bx, by, front],
      ], normalize([by - ay, ax - bx, 0]), granite);
    }
    quad(out, 'granite', [[left, 0, back], [left, spring, back], [left, spring, front], [left, 0, front]], [1, 0, 0], granite);
    quad(out, 'granite', [[right, 0, front], [right, spring, front], [right, spring, back], [right, 0, back]], [-1, 0, 0], granite);
    out.addConvexPolygon('glazing', pin, [[left, 0, back], [right, 0, back], ...head.toReversed().map(([x, y]) => [x, y, back])], [0, 0, 1], ([x, y]) => [x, y], entryGlass);
  }
  frontFace(pierStart, edge);
  quad(out, 'granite', [[-edge, 0, 10.18], [-edge, 0, front], [-edge, top, front], [-edge, top, 10.18]], [-1, 0, 0], granite);
  quad(out, 'granite', [[edge, 0, front], [edge, 0, 10.18], [edge, top, 10.18], [edge, top, front]], [1, 0, 0], granite);
}

function entryTread(out, step, detail) {
  const width = 2.18;
  const back = 11.2;
  const front = 14.43 - step * 0.46;
  const low = 0.14 * step;
  const high = 0.14 * (step + 1);
  if (!step || !detail) {
    box(out, 'granite', [-width, low, back], [width, high, front], granite);
    return;
  }
  // Ease each exposed leading edge just enough for the stock walk capsule to
  // follow the risers. The tread stations and heights remain those of the steps.
  const nose = front - 0.15;
  quad(out, 'granite', [
    [-width,low,front],[width,low,front],[width,high,nose],[-width,high,nose],
  ],normalize([0,front-nose,high-low]),granite);
  quad(out, 'granite', [
    [-width,high,nose],[width,high,nose],[width,high,back],[-width,high,back],
  ],[0,1,0],granite);
  for (const sign of [-1,1]) {
    const x = width * sign;
    const side = [[x,low,back],[x,low,front],[x,high,nose],[x,high,back]];
    quad(out,'granite',sign < 0 ? side : side.reverse(),[sign,0,0],granite);
  }
}

function portico(out, detail) {
  porticoBase(out, detail);
  for (let step = 0; step < 4; step++) entryTread(out, step, detail);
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
      'bronze',
      [x - width / 2 + 0.11, 4.82, 10.92],
      [x + width / 2 - 0.11, 7.31, 10.99],
      [0.24, 0.16, 0.10],
    );
    box(out, 'glazing', [x - width / 2 + 0.11, 7.35, 10.93], [x + width / 2 - 0.11, 8.02, 10.99], glass);
    if (detail > 0) windowPane(out, x, 9.11, 2.35, 2.60, 10.86, true, false, detail === 2);
  }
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
    const sillRadius = 5.19;
    const headRadius = 4.97;
    const sill = 16.44;
    const head = 17.65;
    const tilt = (sillRadius - headRadius) / (head - sill);
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const sin = Math.sin(angle),
        cos = Math.cos(angle);
      const low = [sillRadius * sin, sill, z + sillRadius * cos];
      const high = [headRadius * sin, head, z + headRadius * cos];
      quad(
        out,
        'glazing',
        [
          [low[0] - 0.3 * cos, low[1], low[2] + 0.3 * sin],
          [low[0] + 0.3 * cos, low[1], low[2] - 0.3 * sin],
          [high[0] + 0.3 * cos, high[1], high[2] - 0.3 * sin],
          [high[0] - 0.3 * cos, high[1], high[2] + 0.3 * sin],
        ],
        normalize([sin, tilt, cos]),
        glass,
      );
    }
  }
  victory(out, detail, z);
}

/** Fit the two horizontal depths to the survey without altering the vertical details. */
function fitDepth(out, back, front, mappedBack, mappedFront) {
  const scale = (mappedFront - mappedBack) / (front - back);
  const pointsAtDepth = (points) =>
    points.map(([x, y, z]) => [x, y, mappedBack + (z - back) * scale]);
  const normalAtDepth = ([x, y, z]) => normalize([x, y, z / scale]);
  return {
    addQuad(slot, ref, points, normal, uv, color) {
      out.addQuad(slot, ref, pointsAtDepth(points), normalAtDepth(normal), uv, color);
    },
    addTriangle(slot, ref, points, normal, uv, color) {
      out.addTriangle(slot, ref, pointsAtDepth(points), normalAtDepth(normal), uv, color);
    },
    addConvexPolygon(slot, ref, points, normal, uv, color) {
      out.addConvexPolygon(slot, ref, pointsAtDepth(points), normalAtDepth(normal), uv, color);
    },
  };
}

function entryPavingJoin(out) {
  const width = 2.18;
  const step = 12.94 + ((14.43 - frontWall) * (17.19 - 12.94)) / (halfDepth - frontWall);
  const plaza = 21.24;
  const foot = -0.37;
  const top = 0.14;
  const toe = 0.054;
  quad(out, 'granite', [
    [-width, toe, plaza], [width, toe, plaza], [width, top, step], [-width, top, step],
  ], normalize([0, plaza - step, top - toe]), granite);
  quad(out, 'granite', [
    [-width, foot, step], [-width, foot, plaza], [-width, toe, plaza], [-width, top, step],
  ], [-1, 0, 0], granite);
  quad(out, 'granite', [
    [width, foot, plaza], [width, foot, step], [width, top, step], [width, toe, plaza],
  ], [1, 0, 0], granite);
  quad(out, 'granite', [
    [-width, foot, plaza], [width, foot, plaza], [width, toe, plaza], [-width, toe, plaza],
  ], [0, 0, 1], granite);
  quad(out, 'granite', [
    [-width, foot, step], [width, foot, step], [width, foot, plaza], [-width, foot, plaza],
  ], [0, -1, 0], granite);
}

function build(out, detail) {
  // OpenStreetMap way 30694422 v18 and September 2023 USDA NAIP. Separate the
  // early block from the west additions. Keep the independently seated rotunda.
  block(fitDepth(out, -halfDepth, frontWall, -7.31, 12.94), detail);
  portico(fitDepth(out, frontWall, halfDepth, 12.94, 17.19), detail);
  if (detail > 0) entryPavingJoin(out);
  rotunda(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
