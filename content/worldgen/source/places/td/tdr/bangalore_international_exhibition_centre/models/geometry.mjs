/** Five halls, conference centre and open entry canopy at their mapped site frames. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import controls from './geometry-controls.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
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
  cream: rgb('dccba4'),
  sunned: rgb('eae1ce'),
  sand: rgb('b7afa3'),
  silver: rgb('c4c5c1'),
  pale: rgb('e1e3de'),
  green: rgb('a9b58d'),
  ochre: rgb('cd924d'),
  glass: rgb('627f87'),
  smoke: rgb('3d484d'),
  dark: rgb('34383a'),
  white: rgb('ece8db'),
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
  let arc = 0;
  for (let i = 0; i < slices; i++) {
    const x0 = start + ((end - start) * i) / slices;
    const x1 = start + ((end - start) * (i + 1)) / slices;
    const y0 = height(x0);
    const y1 = height(x1);
    // Metric coordinates keep the seams running from eave to eave, over the flat crown as well.
    const corners = [
      [x0, y0, front],
      [x1, y1, front],
      [x1, y1, back],
      [x0, y0, back],
    ];
    const next = arc + Math.hypot(x1 - x0, y1 - y0);
    out.addQuad(
      'roof',
      'metric:uv',
      corners,
      normalFor(...corners),
      [
        [front, arc],
        [front, next],
        [back, next],
        [back, arc],
      ],
      roof,
    );
    arc = next;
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
  // The long roof edges close down to the soffit line.
  for (const [x, right] of [
    [start, false],
    [end, true],
  ]) {
    const y = height(x);
    const a = [x, eave - 0.12, back];
    const b = [x, eave - 0.12, front];
    const c = [x, y, front];
    const d = [x, y, back];
    if (right) panel(out, 'steel', b, a, d, c, trim);
    else panel(out, 'steel', a, b, c, d, trim);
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
  3: { eave: 15.1, rise: 7.8, roof: 'sand', wall: 'silver', trim: 'silver', monitors: 17 },
  4: { eave: 18, rise: 6.8, roof: 'ivory', wall: 'pale', trim: 'silver', monitors: 0 },
  5: { eave: 18.3, rise: 6.8, roof: 'pale', wall: 'pale', trim: 'silver', monitors: 0 },
};

/**
 * Halls 1 and 2 climb the slope in two parts, A in front and B behind. Heights, the step and the
 * west side of Hall 1 follow the solved aerial photograph; the front follows the one of Hall 2.
 */
const stepped = {
  1: {
    split: -12,
    step: 6.75,
    eave: 15,
    rise: 7.8,
    roof: 'sunned',
    side: -1,
    louvre: 1,
    monitors: [0, 0],
    bays: [
      [58, 68, 0],
      [-11.8, -2, 0],
      [-45, -35, 1],
      [-84, -73, 1],
    ],
    annexes: [
      [17, 48, 22.7],
      [-61, -46, 19.2],
    ],
  },
  2: {
    split: 3,
    step: 4.8,
    eave: 15.3,
    rise: 8.2,
    roof: 'sand',
    side: 1,
    louvre: -1,
    rounds: true,
    monitors: [5, 5],
    bays: [
      [56, 66, 0],
      [6, 16, 0],
      [-30, -20, 1],
      [-80, -70, 1],
    ],
    annexes: [],
  },
};

function disc(out, slot, x, y, z, radius, sides, tint) {
  const at = (i) => {
    const a = (2 * Math.PI * i) / sides;
    return [x + radius * Math.cos(a), y + radius * Math.sin(a), z];
  };
  for (let i = 0; i < sides; i++) triangle(out, slot, [[x, y, z], at(i), at(i + 1)], tint);
}

function numeral(out, number, x, y, z, detail) {
  // Strokes on a grid 2.5 m wide and 3.8 m high.
  const strokes = {
    1: [
      [0.1, 1.9, 0.1, -1.9],
      [0.1, 1.55, -0.75, 1.05],
    ],
    2: [
      [-1.25, 1.52, 1.25, 1.52],
      [0.87, 1.6, 0.87, 0.2],
      [0.95, 0.35, -0.9, -0.95],
      [-0.87, -0.7, -0.87, -1.6],
      [-1.25, -1.52, 1.25, -1.52],
    ],
  }[number];
  for (const [i, [x0, y0, x1, y1]] of strokes.entries()) {
    const length = Math.hypot(x1 - x0, y1 - y0);
    const [nx, ny] = [((y0 - y1) / length) * 0.38, ((x1 - x0) / length) * 0.38];
    const at = (px, py) => [x + px, y + py, z + 0.08 + i * 0.01];
    panel(
      out,
      'steel',
      at(x0 - nx, y0 - ny),
      at(x1 - nx, y1 - ny),
      at(x1 + nx, y1 + ny),
      at(x0 + nx, y0 + ny),
      palette.dark,
    );
  }
  if (detail > 2 && stepped[number].rounds)
    for (const side of [-1, 1]) {
      box(
        out,
        'steel',
        [x + side * 3.65 - 1.55, y + 0.35, z + 0.2],
        [x + side * 3.65 + 1.55, y + 0.45, z + 0.24],
        palette.dark,
      );
      box(
        out,
        'steel',
        [x + side * 3.65 - 0.05, y - 1.15, z + 0.2],
        [x + side * 3.65 + 0.05, y + 1.95, z + 0.24],
        palette.dark,
      );
    }
}

/** Ochre entrance block with its windows, glass doors, shallow canopy and two white masts. */
function ochreFront(out, number, grade, face, gable, half, detail) {
  const at = (h) => grade + h;
  box(out, 'concrete', [-13.7, -5.6, face - 0.5], [13.7, at(11.4), face + 1.2], palette.ochre);
  box(out, 'glass', [-7, at(0.1), face + 1], [7.6, at(4.5), face + 1.32], palette.smoke);
  if (detail === 0) return;
  const plane = face + 1.2;
  for (const side of [-1, 1]) {
    // Low ochre wing, corner pier and tall sliding cargo gate.
    const [a, b] = [side * 13.7, side * 22.4].sort((p, q) => p - q);
    box(out, 'concrete', [a, -5.6, face - 0.4], [b, at(5.1), face + 0.75], palette.ochre);
    const [c, d] = [side * 28.6, side * (half - 0.28)].sort((p, q) => p - q);
    box(out, 'concrete', [c, -5.6, face - 0.4], [d, at(9.6), face + 0.32], palette.ochre);
    const [e, f] = [side * 22.7, side * 28.5].sort((p, q) => p - q);
    box(out, 'steel', [e, at(0), face - 0.3], [f, at(9.4), face + 0.24], palette.pale);
    const [g, h] = [side * 8.6, side * 13.2].sort((p, q) => p - q);
    box(out, 'glass', [g, at(0.1), plane - 0.2], [h, at(3.4), plane + 0.1], palette.smoke);
    beam(
      out,
      'concrete',
      [side * 10.9, at(-1.5), plane + 3.6],
      [side * 10.9, at(15.6), plane + 3.6],
      0.75,
      0.75,
      palette.white,
    );
  }
  box(
    out,
    'steel',
    [-11.6, at(5.6), plane - 0.2],
    [11.6, at(5.95), plane + 4.2],
    detail > 1 ? palette.dark : palette.smoke,
  );
  numeral(out, number, 0, at(13.6), gable, detail);
  if (detail < 2) return;
  if (stepped[number].rounds)
    for (const side of [-1, 1]) {
      disc(out, 'steel', side * 3.65, at(14), gable + 0.06, 1.75, 20, palette.dark);
      disc(out, 'glass', side * 3.65, at(14), gable + 0.12, 1.42, 20, palette.silver);
    }
  for (const [x0, x1, low] of [
    [-10.6, -7.6, 6.3],
    [-6.7, -5.1, 7],
    [-3.2, -2.65, 7],
    [-1, -0.5, 7],
    [1.2, 1.7, 7],
    [3.4, 3.9, 7],
    [6, 7.5, 7],
    [8.4, 11.5, 6.3],
  ]) {
    box(
      out,
      'steel',
      [x0 - 0.1, at(low) - 0.1, plane - 0.1],
      [x1 + 0.1, at(9.4), plane + 0.05],
      palette.white,
    );
    box(out, 'glass', [x0, at(low), plane - 0.1], [x1, at(9.3), plane + 0.1], palette.smoke);
  }
  for (const x of [-7, -4.6, -2.2, 0.3, 2.7, 5.2, 7.6])
    box(
      out,
      'steel',
      [x - 0.06, at(0.1), face + 1.25],
      [x + 0.06, at(4.5), face + 1.4],
      palette.silver,
    );
  if (detail > 2)
    for (const side of [-1, 1])
      for (const [x, y, z] of [
        [3.5, 5.9, plane + 4.1],
        [6.6, 5.9, plane + 4.1],
        [22, 11.2, face + 0.2],
      ])
        beam(
          out,
          'steel',
          [side * 10.9, at(15.4), plane + 3.6],
          [side * x, at(y), z],
          0.07,
          0.07,
          palette.dark,
        );
}

/** Upper loading bay: ribbed metal walls under a curved roof, on a cream slab. */
function sideBay(out, side, half, z0, z1, eave, detail) {
  const inner = half - 3.2;
  const outer = half + 5.2;
  const steps = detail > 1 ? 5 : 2;
  const top = (t) => eave + 3.9 - 4.5 * t * t;
  const x = (t) => side * (inner + (outer - inner) * t);
  const low = eave - 5.4;
  const down = ([a, b, c]) => [a, b - 0.14, c];
  const emit = (slot, points, tint) =>
    panel(out, slot, ...(side > 0 ? points : [...points].reverse()), tint);
  for (let i = 0; i < steps; i++) {
    const [t0, t1] = [i / steps, (i + 1) / steps];
    // The end walls stop at the outer wall; the roof runs a little farther.
    const w = Math.min(t1, 0.958);
    const quad = (z) => [
      [x(t0), low, z],
      [x(w), low, z],
      [x(w), top(w), z],
      [x(t0), top(t0), z],
    ];
    const south = quad(z1);
    const north = quad(z0);
    const roof = [
      [x(t0), top(t0) + 0.12, z1 + 0.35],
      [x(t1), top(t1) + 0.12, z1 + 0.35],
      [x(t1), top(t1) + 0.12, z0 - 0.35],
      [x(t0), top(t0) + 0.12, z0 - 0.35],
    ];
    const under = roof.map(down).reverse();
    const faces = [
      ['steel', south, palette.silver],
      ['steel', [...north].reverse(), palette.silver],
      ['roof', roof, palette.sunned],
      ['steel', under, palette.silver],
    ];
    for (const [slot, points, tint] of faces) emit(slot, points, tint);
    for (const [a, b] of [
      [0, 1],
      [2, 3],
    ])
      emit('steel', [roof[b], roof[a], down(roof[a]), down(roof[b])], palette.silver);
    if (i === 0) emit('steel', [roof[0], roof[3], down(roof[3]), down(roof[0])], palette.silver);
    if (i === steps - 1)
      emit('steel', [roof[2], roof[1], down(roof[1]), down(roof[2])], palette.silver);
  }
  // The bay's back wall shows above the hall roof.
  emit('steel', [[x(0), low, z1], [x(0), top(0), z1], [x(0), top(0), z0], [x(0), low, z0]], palette.silver);
  const faceX = side * (outer - 0.35);
  const spanX = (a, b) => [Math.min(a, b), Math.max(a, b)];
  const wall = spanX(side * (outer - 0.65), faceX);
  box(out, 'steel', [wall[0], low, z0], [wall[1], top(0.96), z1], palette.silver);
  const slab = spanX(side * (half - 0.6), side * (outer + 0.1));
  box(out, 'concrete', [slab[0], low - 0.8, z0 - 0.2], [slab[1], low, z1 + 0.2], palette.cream);
  if (detail < 2) return;
  const louvre = spanX(side * (outer - 0.5), side * (outer - 0.27));
  for (const [a, b] of [
    [z0 + 1.2, z0 + 3.2],
    [z1 - 4.8, z1 - 1.4],
  ])
    box(
      out,
      'steel',
      [louvre[0], low + 0.7, a],
      [louvre[1], low + (b - a > 3 ? 4 : 2.6), b],
      palette.dark,
    );
  for (const z of [z0 + 0.9, z1 - 0.9])
    beam(
      out,
      'concrete',
      [side * (half - 0.7), low - 4.6, z],
      [side * (outer - 0.5), low - 0.6, z],
      0.5,
      0.5,
      palette.cream,
    );
}

/** Raised roof strip whose glazed ends look along the hall. */
function monitor(out, height, side, z, detail) {
  const steps = detail > 1 ? 4 : 2;
  const point = (t, offset, zz) => {
    const x = side * (0.6 + 11.6 * t);
    return [x, height(x) + offset * t, zz];
  };
  const z0 = z - 2.6;
  const z1 = z + 2.6;
  const lift = 3.2;
  const emit = (slot, points, tint) =>
    panel(out, slot, ...(side > 0 ? points : [...points].reverse()), tint);
  for (let i = 0; i < steps; i++) {
    const [a, b] = [i / steps, (i + 1) / steps];
    emit(
      'roof',
      [point(a, lift, z1), point(b, lift, z1), point(b, lift, z0), point(a, lift, z0)],
      palette.sand,
    );
    const glazed = i < steps - 1 ? ['glass', palette.smoke] : ['steel', palette.silver];
    // The strip starts at the ridge without height, so its first face is a triangle.
    const south = [point(b, 0, z1), point(b, lift, z1), point(a, lift, z1), point(a, 0, z1)];
    const north = [point(b, lift, z0), point(b, 0, z0), point(a, 0, z0), point(a, lift, z0)];
    if (i > 0) {
      emit(glazed[0], south, glazed[1]);
      emit(glazed[0], north, glazed[1]);
    } else
      for (const points of [south, north])
        triangle(
          out,
          glazed[0],
          side > 0 ? points.slice(0, 3) : points.slice(0, 3).reverse(),
          glazed[1],
        );
  }
  emit(
    'steel',
    [point(1, 0, z1), point(1, 0, z0), point(1, lift, z0), point(1, lift, z1)],
    palette.silver,
  );
}

function steppedHall(out, frame, detail) {
  const { number, width, length, doors } = frame;
  const style = stepped[number];
  const local = buildingLocal(out, frame);
  const half = width / 2;
  const depth = length / 2;
  const skin = half - 0.4;
  const front = depth - 0.62;
  const slices = [5, 10, 16, 22][detail];
  const parts = [
    { back: style.split, end: front, roofBack: style.split, roofFront: depth, lift: 0 },
    { back: -front, end: style.split, roofBack: -depth, roofFront: style.split, lift: style.step },
  ];
  for (const [index, { back, end, roofBack, roofFront, lift }] of parts.entries()) {
    const eave = style.eave + lift;
    const base = eave - 5.6;
    box(local, 'concrete', [-skin, -5.6, back], [skin, base, end], palette.cream);
    box(local, 'steel', [-skin, base, back], [skin, eave - 0.1, end], palette.silver);
    const height = barrel(local, {
      left: -half,
      right: half,
      back: roofBack,
      front: roofFront,
      eave,
      rise: style.rise,
      slices,
      roof: palette[style.roof],
      trim: palette.silver,
    });
    panel(
      local,
      'steel',
      [-half, eave - 0.11, roofBack],
      [half, eave - 0.11, roofBack],
      [half, eave - 0.11, roofFront],
      [-half, eave - 0.11, roofFront],
      palette.silver,
    );
    if (detail === 0) continue;
    const count = detail < 2 ? Math.ceil(style.monitors[index] / 2) : style.monitors[index];
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      monitor(local, height, style.louvre, roofFront - 4 - t * (roofFront - roofBack - 8), detail);
    }
  }
  // Plain grey metal closes the front gable down to the ochre entrance.
  box(
    local,
    'steel',
    [-skin, doors[0] + 9.2, front - 0.3],
    [skin, style.eave - 0.12, front + 0.12],
    palette.silver,
  );
  ochreFront(local, number, doors[0], front + 0.12, depth, half, detail);
  if (detail > 0)
    for (const [z0, z1, part] of style.bays)
      sideBay(local, style.side, half, z0, z1, style.eave + part * style.step, detail);
  for (const [z0, z1, top] of style.annexes) {
    const [a, b] = [style.side * (half - 2), style.side * (half + 4.8)].sort((p, q) => p - q);
    box(local, 'concrete', [a, -5.6, z0], [b, top, z1], palette.ochre);
    if (detail > 1)
      for (let z = z0 + 3; z < z1 - 2; z += 5.4) {
        const [c, d] = [style.side * (half + 4.7), style.side * (half + 4.88)].sort(
          (p, q) => p - q,
        );
        box(local, 'glass', [c, top - 4.6, z], [d, top - 3.4, z + 1.2], palette.smoke);
      }
  }
  if (detail > 0)
    glazedArrival(local, {
      width: width * 0.42,
      floor: doors[1] + 0.12,
      face: -front,
      sign: -1,
      height: 4.35,
      detail,
      newer: false,
    });
}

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
  const slices = [5, 10, 16, 22][detail];
  const segments =
    number === 3
      ? [
          [rear, -97.25, -13.2],
          [-97.25, -53.25, -21.9],
          [-53.25, front, -skin],
        ]
      : [[rear, front, -skin]];
  for (const [back, end, start] of segments) {
    const base = newer ? footing : eave - 5.6;
    if (!newer) box(local, 'concrete', [start, footing, back], [skin, base, end], palette.cream);
    box(local, 'concrete', [start, base, back], [skin, eave - 0.1, end], palette[wall]);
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
          palette.ochre,
        );
      }
    }
    if (sign < 0 && detail === 0) continue;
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
        palette.sand,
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
        palette.silver,
      );
    }
  }
}

function conference(out, frame, detail) {
  const local = buildingLocal(out, frame);
  const w = frame.width / 2;
  const d = frame.length / 2;
  const eave = 8.55;
  box(local, 'concrete', [-w + 0.4, -2.9, -d + 0.4], [w - 0.4, eave, d - 0.35], palette.ochre);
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
      trim: palette.ochre,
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
    for (const offset of detail > 0 ? [0.06, 0.94] : bay % 2 ? [] : [0.06]) {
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
    else if (stepped[frame.number]) steppedHall(out, frame, detail);
    else hall(out, frame, detail);
  }
  entranceCanopy(out, detail);
}

export const buildSkyline = (out) => buildBiec(out, 0);
export const buildDistrict = (out) => buildBiec(out, 1);
export const buildStreet = (out) => buildBiec(out, 2);
export const buildCloseup = (out) => buildBiec(out, 3);
