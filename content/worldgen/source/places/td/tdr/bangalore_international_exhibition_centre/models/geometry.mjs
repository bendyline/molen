/** Five original halls, conference centre and open entry canopy at their measured site frames. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import controls from './geometry-controls.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.83 },
  canvas: { slot: 'roof', graph: 'fabric_canvas', roughness: 0.83, doubleSided: true },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.28, roughness: 0.53 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque exhibit frontage glazing',
    metallic: 0.09,
    roughness: 0.41,
  },
};

const palette = {
  ivory: rgb('e7e3d5'),
  limestone: rgb('d8ccba'),
  sand: rgb('a39d8d'),
  warm: rgb('aea79a'),
  cream: rgb('c5bd9f'),
  grey: rgb('707d78'),
  sage: rgb('939c90'),
  silver: rgb('c7cbc6'),
  pale: rgb('e1e3de'),
  green: rgb('788c46'),
  terracotta: rgb('bc895e'),
  glass: rgb('627f87'),
  dark: rgb('464d4b'),
  white: rgb('ece8db'),
  foundation: rgb('aaa699'),
};

function triangle(out, slot, points, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}

function panel(out, slot, a, b, c, d, tint) {
  triangle(out, slot, [a, b, c], tint);
  triangle(out, slot, [a, c, d], tint);
}

function buildingLocal(out, { centre, heading }) {
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);
  const position = ([x, y, z]) => [centre[0] + x * cos + z * sin, y, centre[1] - x * sin + z * cos];
  const normal = ([x, y, z]) => [x * cos + z * sin, y, -x * sin + z * cos];
  return {
    addTriangle(slot, ref, points, n, uvs, tint) {
      return out.addTriangle(slot, ref, points.map(position), normal(n), uvs, tint);
    },
    addQuad(slot, ref, points, n, uvs, tint) {
      return out.addQuad(slot, ref, points.map(position), normal(n), uvs, tint);
    },
    addConvexPolygon(slot, ref, points, n, uv, tint) {
      return out.addConvexPolygon(slot, ref, points.map(position), normal(n), uv, tint);
    },
  };
}

function barrel(
  out,
  { left, right, back, front, eave, rise, slices, start = left, end = right, roof, trim },
) {
  const height = (x) => {
    const t = (2 * (x - left)) / (right - left) - 1;
    return eave + rise * (1 - t * t);
  };
  for (let i = 0; i < slices; i++) {
    const x0 = start + ((end - start) * i) / slices;
    const x1 = start + ((end - start) * (i + 1)) / slices;
    const y0 = height(x0);
    const y1 = height(x1);
    panel(out, 'roof', [x0, y0, front], [x1, y1, front], [x1, y1, back], [x0, y0, back], roof);
    for (const [face, invert] of [
      [front, false],
      [back, true],
    ]) {
      const a = [x0, y0, face];
      const b = [x1, y1, face];
      const c = [x1, eave - 0.1, face];
      const d = [x0, eave - 0.1, face];
      if (invert) panel(out, 'steel', a, b, c, d, trim);
      else panel(out, 'steel', d, c, b, a, trim);
    }
  }
  return height;
}

function glazedArrival(out, { width, floor, face, sign, height, detail, newer }) {
  // A dark, continuous glazed bay sits under a shallow metal shelter, on the reachable side.
  const front = face + sign * 0.18;
  const extension = face + sign * (newer ? 3.2 : 1.8);
  const z = [front, extension].sort((a, b) => a - b);
  const w = width / 2;
  box(out, 'glass', [-w, floor, front - 0.13], [w, floor + height, front + 0.13], palette.glass);
  box(
    out,
    'steel',
    [-w - 0.9, floor + height, z[0]],
    [w + 0.9, floor + height + 0.28, z[1]],
    palette.silver,
  );
  if (detail > 0) {
    const bays = newer ? 9 : 7;
    for (let i = 0; i <= bays; i++) {
      const x = -w + (width * i) / bays;
      box(
        out,
        'steel',
        [x - 0.1, floor, front - 0.2],
        [x + 0.1, floor + height, front + 0.2],
        palette.ivory,
      );
    }
    const transom = newer ? 0.46 : 0.12;
    box(
      out,
      'steel',
      [-w, floor + height * 0.59, front - 0.22],
      [w, floor + height * 0.59 + transom, front + 0.22],
      palette.ivory,
    );
    if (newer && sign > 0) {
      for (const side of [-1, 1]) {
        const x = side * (w + 1.05);
        const posts = [face + 0.08, face + 2.5];
        box(
          out,
          'concrete',
          [x - 0.34, floor - 0.3, posts[0]],
          [x + 0.34, floor + height, posts[1]],
          palette.ivory,
        );
      }
    }
  }
}

const hallStyle = {
  1: { eave: 16.5, rise: 5.15, roof: 'pale', wall: 'sage', trim: 'silver', monitors: 7 },
  2: { eave: 13.8, rise: 6.4, roof: 'sand', wall: 'limestone', trim: 'sage', monitors: 10 },
  3: { eave: 15.1, rise: 6.17, roof: 'warm', wall: 'sage', trim: 'cream', monitors: 17 },
  4: { eave: 18, rise: 6.8, roof: 'ivory', wall: 'pale', trim: 'silver', monitors: 0 },
  5: { eave: 18.3, rise: 6.8, roof: 'pale', wall: 'pale', trim: 'silver', monitors: 0 },
};

function hall(out, frame, detail) {
  const { number, hull, width, length, doors, sideDoors } = frame;
  const { eave, rise, roof, wall, trim, monitors } = hallStyle[number];
  const newer = number >= 4;
  const local = buildingLocal(out, frame);
  const half = width / 2;
  const depth = length / 2;
  const skin = newer ? half - 5.5 : half - 0.4;
  const front = depth - (newer ? 2.8 : 0.62);
  const rear = -front;
  const footing = -5.6;
  const slices = [6, 10, 16, 22][detail];
  const segments =
    number === 3
      ? [
          [rear, -97.25, -13.2],
          [-97.25, -53.25, -21.9],
          [-53.25, front, -skin],
        ]
      : [[rear, front, -skin]];
  for (const [back, end, start] of segments) {
    box(local, 'concrete', [start, footing, back], [skin, eave - 0.1, end], palette[wall]);
    const roofLeft = number === 3 ? start : -half;
    const roofBack = back === rear ? -depth : back;
    const roofFront = end === front ? depth : end;
    barrel(local, {
      left: -half,
      right: half,
      back: roofBack,
      front: roofFront,
      start: roofLeft,
      end: half,
      eave,
      rise,
      slices,
      roof: palette[roof],
      trim: palette[trim],
    });
    const soffit = eave - 0.11;
    panel(
      local,
      'steel',
      [roofLeft, soffit, roofBack],
      [half, soffit, roofBack],
      [half, soffit, roofFront],
      [roofLeft, soffit, roofFront],
      palette[trim],
    );
  }
  for (const [z, sign, grade] of [
    [front, 1, doors[0]],
    [rear, -1, doors[1]],
  ]) {
    if (!newer && sign === 1) {
      for (const side of [-1, 1]) {
        const x = side * width * 0.3;
        const h = Math.min(eave - 0.6, grade + 9.5);
        box(
          local,
          'concrete',
          [x - width * 0.175, grade - 0.6, z - 0.24],
          [x + width * 0.175, h, z + 0.09],
          palette.terracotta,
        );
      }
    }
    const floor = grade + 0.12;
    const extent = width * (sign === 1 ? (newer ? 0.59 : 0.68) : 0.42);
    glazedArrival(local, {
      width: extent,
      floor,
      face: z,
      sign,
      height: Math.min(newer ? 5.8 : 4.35, eave - floor - 0.6),
      detail,
      newer,
    });
  }
  if (number === 4 && detail > 0) {
    for (const [x0, y0, x1, y1] of [
      [0.67, 1, 0, 0.33],
      [0, 0.33, 1, 0.33],
      [0.67, 1, 0.67, 0],
    ]) {
      beam(
        local,
        'steel',
        [x0 * 2 - 0.9, 18.7 + y0 * 2.65, depth + 0.05],
        [x1 * 2 - 0.9, 18.7 + y1 * 2.65, depth + 0.05],
        0.28,
        0.15,
        palette.dark,
      );
    }
  }
  if (detail > 0 && number !== 3) {
    const edge = skin - 0.12;
    for (const [side, samples] of [
      [-1, sideDoors.slice(0, 3)],
      [1, sideDoors.slice(3)],
    ]) {
      for (const [index, grade] of samples.entries()) {
        const z = (-0.36 + index * 0.36) * length;
        const a = side * edge;
        const b = side * (edge + (newer ? 0.66 : 0.39));
        box(
          local,
          'steel',
          [Math.min(a, b), grade + 0.08, z - 2.9],
          [Math.max(a, b), grade + 3.8, z + 2.9],
          palette.dark,
        );
      }
    }
  }
  if (monitors && detail > 0) {
    const total = detail < 2 ? Math.ceil(monitors / 2) : monitors;
    const s = detail < 2 ? 4.5 : 6.0;
    for (let i = 0; i < total; i++) {
      const frontBack = (i + 0.5) / total;
      const z = (frontBack - 0.5) * (length - 21);
      const x = number === 3 && z < -95 ? -1.3 : -half * 0.26;
      const h = eave + rise * (1 - (x / half) * (x / half));
      box(
        local,
        'steel',
        [x - 4.2, h - 0.65, z - s / 2],
        [x + 4.2, h + 0.73, z + s / 2],
        palette.cream,
      );
      if (detail > 1)
        box(
          local,
          'glass',
          [x - 3.83, h - 0.1, z + s / 2 - 0.1],
          [x + 3.83, h + 0.56, z + s / 2 + 0.16],
          palette.dark,
        );
    }
  }
  if (number === 3 && detail > 1) {
    for (const [a, b] of [
      [hull[1], hull[2]],
      [hull[3], hull[4]],
    ]) {
      beam(
        local,
        'steel',
        [a[0], eave + 0.2, a[1]],
        [b[0], eave + 0.2, b[1]],
        0.36,
        0.28,
        palette.cream,
      );
    }
  }
}

function conference(out, frame, detail) {
  const local = buildingLocal(out, frame);
  const w = frame.width / 2;
  const d = frame.length / 2;
  const eave = 8.55;
  box(local, 'concrete', [-w + 0.4, -2.9, -d + 0.4], [w - 0.4, eave, d - 0.35], palette.terracotta);
  box(local, 'steel', [-w + 0.3, 8.5, -d + 0.2], [w - 0.3, 9.02, -d + 12], palette.limestone);
  for (const side of [-1, 1]) {
    const x = side * w * 0.48;
    const span = w * 0.45;
    barrel(local, {
      left: x - span,
      right: x + span,
      back: -d + 11,
      front: d - 2.9,
      eave,
      rise: 4.42,
      slices: [5, 9, 14, 20][detail],
      roof: palette.green,
      trim: palette.terracotta,
    });
  }
  glazedArrival(local, {
    width: 51,
    floor: 0.2,
    face: d - 0.32,
    sign: 1,
    height: 3.5,
    detail,
    newer: true,
  });
  if (detail > 0) {
    box(local, 'glass', [-w - 0.02, 1.49, -d + 8], [-w + 0.45, 4.21, d - 6], palette.glass);
    box(local, 'steel', [-w - 0.75, 4.18, -d + 6], [-w + 0.5, 4.44, d - 4], palette.limestone);
  }
}

// Structural rows follow the paved entrance's curved band instead of a solid room.
const innerEdge = [
  [242.8, 150.3],
  [249.6, 143.7],
  [257.9, 139.4],
  [265.5, 133.0],
  [270.9, 124.9],
  [276.7, 120.2],
];
const outerEdge = [
  [244.5, 179.7],
  [255.9, 172.6],
  [268.4, 164.2],
  [280.1, 154.9],
  [288.2, 143.1],
  [294.4, 126.5],
];
function lerp(a, b, t) {
  return a + (b - a) * t;
}

function entranceCanopy(out, detail) {
  const rowCount = 3;
  const steps = [2, 3, 4, 5][detail];
  const base = 5.0;
  for (let bay = 0; bay < innerEdge.length - 1; bay++) {
    const corner = (u, v) =>
      [0, 1].map((axis) =>
        lerp(
          lerp(innerEdge[bay][axis], innerEdge[bay + 1][axis], u),
          lerp(outerEdge[bay][axis], outerEdge[bay + 1][axis], u),
          v,
        ),
      );
    const roof = (u, v, row) => {
      const [x, z] = corner(u, (row + v) / rowCount);
      const t = 2 * u - 1;
      const y = base + 2.12 * (1 - t * t) + 0.37 * Math.sin(Math.PI * v);
      return [x, y, z];
    };
    for (let row = 0; row < rowCount; row++) {
      for (let u = 0; u < steps; u++) {
        const u0 = u / steps;
        const u1 = (u + 1) / steps;
        for (let v = 0; v < steps; v++) {
          const v0 = v / steps;
          const v1 = (v + 1) / steps;
          const a = roof(u0, v0, row),
            b = roof(u1, v0, row),
            c = roof(u1, v1, row),
            d = roof(u0, v1, row);
          panel(out, 'canvas', d, c, b, a, palette.white);
        }
      }
    }
    for (const offset of detail > 0 ? [0.06, 0.94] : [0.06]) {
      const [x, z] = corner(offset, 0.88);
      beam(out, 'steel', [x, -2.2, z], [x, base + 0.3, z], 0.27, 0.27, palette.ivory);
    }
    if (detail > 0) {
      const [x, z] = corner(0.1, 0.12);
      beam(out, 'steel', [x, -2.2, z], [x, base + 0.4, z], 0.28, 0.28, palette.ivory);
    }
  }
}

function buildBiec(out, detail) {
  for (const frame of controls.halls) {
    if (frame.number === 0) conference(out, frame, detail);
    else hall(out, frame, detail);
  }
  entranceCanopy(out, detail);
}

export const buildSkyline = (out) => buildBiec(out, 0);
export const buildDistrict = (out) => buildBiec(out, 1);
export const buildStreet = (out) => buildBiec(out, 2);
export const buildCloseup = (out) => buildBiec(out, 3);
