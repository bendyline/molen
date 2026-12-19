import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.94 },
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.9 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  shutters: { slot: 'trim', graph: 'wood_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
};

const rubble = rgb('726e65');
const basalt = rgb('67635c');
const ashlar = rgb('85817a');
const shadow = rgb('4f4c46');
const sill = rgb('938b79');
const lime = rgb('bbb099');
const roof = rgb('74716b');
const red = rgb('9b5742');
const redEdge = rgb('80503b');
const white = rgb('e2e1d5');
const stone = rgb('8a8373');
const strongStone = rgb('575550');
const ground = rgb('a39a85');
const hp = facade(controls.plan.hospitalFront, controls.plan.hospitalAlong);
const p2 = (F, u, d = 0) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const bounds = (F, u0, u1, d0, d1) => [p2(F, u0, d0), p2(F, u1, d0), p2(F, u1, d1), p2(F, u0, d1)];

function openingShape(bay, segments = 8) {
  const { center, width, low, high, rise = 0 } = bay;
  const half = width / 2;
  const arch =
    rise > 0
      ? roundArch(half, segments).map(([x, y]) => [center + x, high - rise + (y * rise) / half])
      : [
          [center - half, high],
          [center + half, high],
        ];
  return [[center - half, low], ...arch, [center + half, low]];
}

function wall(out, F, length, thickness, y0, y1, bays = [], color = rubble, slot = 'rubble') {
  let cursor = 0;
  const surface = (u0, u1, h0, h1) => {
    if (u1 - u0 > 1e-5 && h1 - h0 > 1e-5) fbox(out, slot, F, u0, u1, h0, h1, -thickness, 0, color);
  };
  for (const bay of bays) {
    const shape = openingShape(bay);
    const a = bay.center - bay.width / 2;
    const b = bay.center + bay.width / 2;
    surface(cursor, a, y0, y1);
    surface(a, b, y0, bay.low);
    if (!bay.rise) surface(a, b, bay.high, y1);
    else {
      surface(a, b, bay.high, y1);
      for (let i = 2; i < shape.length - 1; i++) {
        const [u, lo] = shape[i - 1];
        const [v, hi] = shape[i];
        const A = F.P(u, lo),
          B = F.P(v, hi),
          C = F.P(v, bay.high),
          D = F.P(u, bay.high);
        const a0 = F.P(u, lo, -thickness),
          b0 = F.P(v, hi, -thickness);
        const c0 = F.P(v, bay.high, -thickness),
          d0 = F.P(u, bay.high, -thickness);
        if (hi === bay.high) {
          out.addTriangle(
            slot,
            'palette:#ffffff',
            [A, B, D],
            [F.normal[0], 0, F.normal[1]],
            [
              [0, 0],
              [1, 0],
              [0, 1],
            ],
            color,
          );
          out.addTriangle(
            slot,
            'palette:#ffffff',
            [d0, b0, a0],
            [-F.normal[0], 0, -F.normal[1]],
            [
              [0, 1],
              [1, 0],
              [0, 0],
            ],
            color,
          );
        } else if (lo === bay.high) {
          out.addTriangle(
            slot,
            'palette:#ffffff',
            [A, B, C],
            [F.normal[0], 0, F.normal[1]],
            [
              [0, 0],
              [1, 0],
              [1, 1],
            ],
            color,
          );
          out.addTriangle(
            slot,
            'palette:#ffffff',
            [c0, b0, a0],
            [-F.normal[0], 0, -F.normal[1]],
            [
              [1, 1],
              [1, 0],
              [0, 0],
            ],
            color,
          );
        } else {
          quad4(out, slot, A, B, C, D, color);
          quad4(out, slot, d0, c0, b0, a0, color);
        }
        quad4(out, 'basalt', A, a0, b0, B, basalt);
      }
    }
    cursor = b;
  }
  surface(cursor, length, y0, y1);
}

function frame(out, F, bay, close = false) {
  const thickness = bay.trim ?? 0.17;
  const a = bay.center - bay.width / 2;
  const b = bay.center + bay.width / 2;
  const spring = bay.high - (bay.rise ?? 0);
  if (close) {
    const n = Math.ceil((spring - bay.low) / 0.38);
    const step = (spring - bay.low) / n;
    for (const [u, v] of [
      [a - thickness, a],
      [b, b + thickness],
    ]) {
      for (let i = 0; i < n; i++)
        fbox(
          out,
          'basalt',
          F,
          u - (i % 2) * 0.022,
          v + (i % 2) * 0.015,
          bay.low + i * step + 0.009,
          bay.low + (i + 1) * step - 0.009,
          -0.018,
          0.032,
          i % 3 === 1 ? ashlar : basalt,
        );
    }
  } else {
    fbox(out, 'basalt', F, a - thickness, a, bay.low, spring, -0.018, 0.027, ashlar);
    fbox(out, 'basalt', F, b, b + thickness, bay.low, spring, -0.018, 0.027, ashlar);
  }
  if (!bay.rise) {
    fbox(
      out,
      'basalt',
      F,
      a - thickness,
      b + thickness,
      bay.high,
      bay.high + thickness,
      -0.025,
      0.033,
      ashlar,
    );
  } else {
    const inner = openingShape(bay, close ? 12 : 8).slice(1, -1);
    const outer = openingShape(
      {
        ...bay,
        width: bay.width + 2 * thickness,
        high: bay.high + thickness,
        rise: bay.rise + thickness,
      },
      close ? 12 : 8,
    ).slice(1, -1);
    for (let i = 1; i < inner.length; i++) {
      const [u, y] = inner[i - 1],
        [v, z] = inner[i],
        [s, h] = outer[i],
        [r, g] = outer[i - 1];
      quad4(
        out,
        'basalt',
        F.P(u, y, 0.037),
        F.P(v, z, 0.037),
        F.P(s, h, 0.037),
        F.P(r, g, 0.037),
        close && i % 2 ? basalt : ashlar,
      );
    }
  }
  if (bay.low > 0.68)
    fbox(out, 'basalt', F, a - 0.11, b + 0.11, bay.low - 0.113, bay.low, -0.025, 0.11, sill);
}

function shutter(out, F, bay, side, lod) {
  const u = bay.center + side * bay.width * 0.5;
  const [x, z] = p2(F, u, 0.09);
  const turn = 0.27 * side;
  const leaf = facade([x, z], [F.along[0] + F.normal[0] * turn, F.along[1] + F.normal[1] * turn]);
  const lower = bay.low - 0.047,
    upper = bay.high + 0.052,
    width = bay.width * 0.48;
  const a = side < 0 ? -width : 0,
    b = side < 0 ? 0 : width;
  fbox(out, 'shutters', leaf, a, b, lower, upper, -0.057, 0.033, red);
  if (lod < 2) return;
  for (const frac of [0.14, 0.51, 0.86]) {
    const y = lower + (upper - lower) * frac;
    fbox(out, 'shutters', leaf, a + 0.045, b - 0.043, y, y + 0.065, 0.034, 0.073, redEdge);
  }
  if (lod >= 3)
    beam(
      out,
      'shutters',
      leaf.P(a + 0.05, lower + 0.24, 0.056),
      leaf.P(b - 0.06, upper - 0.25, 0.056),
      0.087,
      0.039,
      redEdge,
    );
  for (const frac of [0.16, 0.86]) {
    const y = lower + (upper - lower) * frac;
    fbox(out, 'iron', leaf, -0.052, 0.057, y, y + 0.033, 0.036, 0.069, strongStone);
  }
}

function barred(out, F, u0, u1, bottom, top, lod, { open = false } = {}) {
  if (open) {
    const leaf = facade(p2(F, u0, 0.055), [
      F.along[0] + F.normal[0] * 0.9,
      F.along[1] + F.normal[1] * 0.9,
    ]);
    barred(out, leaf, -0.62 * (u1 - u0), 0, bottom, top, lod);
    return;
  }
  const bars =
    lod >= 2 ? Math.max(3, Math.round((u1 - u0) / 0.12)) : Math.max(2, Math.ceil((u1 - u0) / 0.31));
  for (let i = 0; i <= bars; i++) {
    const u = u0 + ((u1 - u0) * i) / bars;
    fbox(out, 'iron', F, u - 0.014, u + 0.014, bottom, top, -0.022, 0.022, white);
  }
  for (const y of [bottom, top - 0.039, bottom + (top - bottom) * 0.46])
    fbox(out, 'iron', F, u0 - 0.02, u1 + 0.02, y, y + 0.037, -0.026, 0.026, white);
}

function ward(out, start, length, depth, floor, rise, high, bays, lod) {
  const p = facade(p2(hp, start), hp.along);
  const end = high ? floor + 3.84 : floor + 2.98;
  const wallDepth = 0.53;
  const shown = lod === 0 ? [] : bays;
  wall(out, p, length, wallDepth, -1.33, end, shown);
  const back = facade(
    p2(p, length, -depth),
    p.along.map((n) => -n),
  );
  wall(out, back, length, 0.51, -1.33, end, []);
  const sideA = wallFace(p2(p, 0, -depth), p2(p, 0, 0));
  const sideB = wallFace(p2(p, length, 0), p2(p, length, -depth));
  const sideBays =
    high && lod
      ? [{ center: depth * 0.48, width: 0.73, low: floor + 1.24, high: floor + 2.13 }]
      : [];
  wall(out, sideA, depth, 0.47, -1.33, end, sideBays);
  wall(out, sideB, depth, 0.47, -1.33, end);
  for (const f of [p, back]) {
    fbox(out, 'basalt', f, 0, length, floor - 0.19, floor + 0.095, -0.02, 0.09, basalt);
    fbox(out, 'basalt', f, 0, length, end - 0.14, end + 0.025, -0.08, 0.092, sill);
  }
  extrude(out, 'paving', bounds(p, 0, length, -depth, 0), -1.35, floor - 0.045, shadow);
  gableRoof(
    out,
    'roof',
    p2(p, 0, -depth / 2),
    p2(p, length, -depth / 2),
    depth,
    end,
    end + rise,
    roof,
    { overhang: 0.16, endSlot: 'rubble', endColor: rubble },
  );
  if (lod)
    beam(
      out,
      'roof',
      p.P(-0.18, end + rise + 0.01, -depth / 2),
      p.P(length + 0.18, end + rise + 0.01, -depth / 2),
      0.15,
      0.13,
      roof,
    );
  for (const bay of shown) {
    frame(out, p, bay, lod >= 3);
    if (bay.shutter) for (const side of [-1, 1]) shutter(out, p, bay, side, lod);
    if (!bay.shutter)
      barred(
        out,
        p,
        bay.center - bay.width / 2 + 0.04,
        bay.center + bay.width / 2 - 0.04,
        bay.low + 0.02,
        bay.high - (bay.rise ?? 0) - 0.035,
        lod,
      );
    if (lod >= 2 && bay.low <= floor + 0.13)
      fbox(
        out,
        'paving',
        p,
        bay.center - bay.width / 2 - 0.18,
        bay.center + bay.width / 2 + 0.18,
        floor - 0.15,
        floor + 0.044,
        -0.025,
        0.31,
        stone,
      );
  }
  if (lod < 2) return;
  for (const bay of sideBays) frame(out, sideA, bay, lod >= 3);
  for (const [from, to, low, top] of [
    [0.31, 1.19, 0.43, 2.68],
    [length - 0.81, length - 0.19, 0.65, 2.54],
  ]) {
    fbox(out, 'stucco', p, from, to, floor + low, floor + top, -0.009, 0.011, lime);
  }
  for (const [u, v] of [
    [0, 0.27],
    [length - 0.25, length],
  ]) {
    for (let i = 0; i < 8; i++) {
      const y = floor + i * 0.365;
      fbox(
        out,
        'basalt',
        p,
        u - 0.023 * (i % 2),
        v + 0.093 * (i % 2),
        y + 0.015,
        Math.min(end, y + 0.349),
        -0.012,
        0.056,
        i % 3 === 0 ? ashlar : basalt,
      );
    }
  }
}

function hospital(out, lod) {
  const floor = 0.79;
  const entryFloor = -0.31;
  const bayAt = (y, center, width, low, high, extra = {}) => ({
    center,
    width,
    low: y + low,
    high: y + high,
    ...extra,
  });
  const bay = (center, width, low, high, extra) => bayAt(floor, center, width, low, high, extra);
  ward(
    out,
    0,
    6.2,
    5.0,
    entryFloor,
    2.19,
    true,
    [
      bayAt(entryFloor, 2.08, 1.03, 0.05, 2.36, { rise: 0.33 }),
      bayAt(entryFloor, 4.67, 0.82, 0.08, 2.08),
    ],
    lod,
  );
  ward(
    out,
    6.23,
    18.74,
    5.3,
    floor,
    1.39,
    false,
    [
      bay(1.17, 0.82, 0.08, 2.17, { shutter: true }),
      bay(3.33, 0.99, 0.83, 2.14, { shutter: true }),
      bay(5.69, 1.22, 0.08, 2.39, { rise: 0.37, shutter: true }),
      bay(8.03, 0.97, 0.84, 2.13, { shutter: true }),
      bay(10.55, 0.98, 0.74, 2.12, { shutter: true }),
      bay(13.01, 1.15, 0.08, 2.18, { shutter: true }),
      bay(15.41, 0.98, 0.86, 2.11, { shutter: true }),
      bay(17.49, 0.88, 0.78, 2.04, { shutter: true }),
    ],
    lod,
  );
  const gate = facade(p2(hp, -0.99, 1.02), hp.along);
  const opening = {
    center: 1.51,
    width: 1.3,
    low: entryFloor - 0.01,
    high: entryFloor + 2.28,
    rise: 0.37,
  };
  wall(out, gate, 2.8, 0.58, -1.26, entryFloor + 2.73, [opening], basalt, 'basalt');
  wall(
    out,
    wallFace(p2(gate, 0, -1.07), p2(gate, 0, 0)),
    1.07,
    0.41,
    -1.26,
    entryFloor + 2.73,
    [],
    basalt,
    'basalt',
  );
  fbox(out, 'basalt', gate, -0.08, 2.94, entryFloor + 2.71, entryFloor + 2.86, -0.68, 0.13, sill);
  if (lod) {
    frame(out, gate, opening, lod >= 3);
    barred(out, gate, 0.89, 2.1, entryFloor + 0.035, entryFloor + 1.91, lod, { open: true });
  }
  for (const [u0, u1, y] of [
    [-1.02, 6.15, -0.36],
    [6.15, 9.5, 0.17],
    [9.5, 15.0, 0.44],
    [15.0, 20.6, 0.86],
    [20.6, 25.2, 1.37],
  ])
    fbox(out, 'paving', hp, u0, u1, -1.13, y, -0.28, 1.13, stone);
  if (lod) {
    const fence = facade(p2(hp, 3.28, 2.78), hp.along);
    const fenceLength = 20.2;
    for (const [seg, y] of [-0.01, 0.4, 0.9, 1.4].entries()) {
      const start = (seg * fenceLength) / 4,
        end = ((seg + 1) * fenceLength) / 4;
      fbox(out, 'rubble', fence, start, end, -1.2, y + 0.3, -0.41, 0, rubble);
      fbox(
        out,
        'basalt',
        fence,
        start - 0.015,
        end + 0.015,
        y + 0.29,
        y + 0.39,
        -0.45,
        0.055,
        sill,
      );
      for (let u = start + 0.079; u < end - 0.07; u += lod >= 2 ? 0.157 : 0.392)
        fbox(out, 'iron', fence, u - 0.017, u + 0.017, y + 0.38, y + 1.42, -0.244, -0.215, white);
      for (const z of [y + 0.48, y + 1.27])
        fbox(out, 'iron', fence, start + 0.025, end - 0.03, z, z + 0.041, -0.256, -0.203, white);
    }
  }
}

function arrivalSteps(out, run, lod) {
  const F = wallFace(run.start, run.end);
  const [bottom, top] = run.grade;
  const delta = (top - bottom) / run.steps;
  const runLength = F.length / run.steps;
  const half = run.width * 0.5;
  const high = run.steps === 14;
  const stride = lod ? 1 : high ? 2 : 1;
  for (let i = 0; i < run.steps; i += stride) {
    const k = Math.min(i + stride, run.steps);
    const y = bottom + delta * (delta > 0 ? k : i);
    fbox(
      out,
      'basalt',
      F,
      i * runLength,
      k * runLength + 0.018,
      Math.min(bottom, top) - 0.88,
      y,
      -half,
      half,
      i % 3 === 0 ? strongStone : basalt,
      { bottom: true },
    );
    if (lod >= 2)
      fbox(
        out,
        'basalt',
        F,
        i * runLength - 0.047,
        i * runLength + 0.06,
        y - 0.073,
        y + 0.013,
        -half - 0.018,
        half + 0.018,
        sill,
      );
  }
  for (const side of [-1, 1]) {
    const u = side * (half + 0.29);
    const A = F.P(-0.17, bottom + (high ? 2.43 : 0.71), u);
    const B = F.P(F.length + 0.18, top + (high ? 0.53 : 0.64), u);
    const right = [A[0], Math.min(bottom, top) - 1.18, A[2]],
      far = [B[0], Math.min(bottom, top) - 1.18, B[2]];
    const t = [F.normal[0] * side * 0.42, 0, F.normal[1] * side * 0.42];
    const add = ([x, y, z]) => [x + t[0], y, z + t[2]];
    const surface = (points) =>
      quad4(out, 'rubble', ...(side > 0 ? points : [...points].reverse()), rubble);
    surface([right, far, B, A]);
    surface([add(far), add(right), add(A), add(B)]);
    surface([A, B, add(B), add(A)]);
    surface([far, add(far), add(B), B]);
    surface([add(right), right, A, add(A)]);
    if (lod >= 2) beam(out, 'basalt', A, B, 0.11, 0.1, sill);
  }
  if (!high) return;
  const portal = facade(
    p2(F, -0.11),
    F.normal.map((n) => -n),
  );
  fbox(
    out,
    'basalt',
    portal,
    -half - 0.82,
    half + 0.82,
    bottom + 2.39,
    bottom + 2.7,
    -0.29,
    0.21,
    basalt,
  );
  for (const side of [-1, 1]) {
    const u = side * (half + 0.39);
    fbox(
      out,
      'basalt',
      portal,
      u - 0.36,
      u + 0.36,
      bottom - 0.72,
      bottom + 2.43,
      -0.26,
      0.21,
      basalt,
    );
  }
  if (lod)
    barred(out, portal, -half + 0.017, half - 0.017, bottom + 0.047, bottom + 2.34, lod, {
      open: true,
    });
}

function ruins(out, lod) {
  const quay = wallFace(...controls.plan.seaWall);
  const [up] = controls.plan.stairs;
  const stairStation = up.start.reduce(
    (sum, v, i) => sum + (v - quay.origin[i]) * quay.along[i],
    0,
  );
  const entry = { center: stairStation, width: 2.98, low: up.grade[0] - 0.03, high: 2.41 };
  const windows = Array.from({ length: 7 }, (_, i) => ({
    center: 4.8 + i * 5.22,
    width: 1.31,
    low: 1.76,
    high: 2.49,
  })).filter((bay) => Math.abs(bay.center - stairStation) > 2.52);
  const bays = lod ? [...windows, entry].sort((a, b) => a.center - b.center) : [entry];
  wall(out, quay, quay.length, 0.62, -1.33, 2.77, bays);
  if (lod) {
    fbox(out, 'basalt', quay, 0.01, quay.length, 2.75, 2.87, -0.66, 0.035, sill);
    for (const pane of windows) frame(out, quay, pane, lod >= 3);
  }
  const road = controls.plan.roadWall;
  for (let i = 1; i < road.length; i++) {
    const F = wallFace(road[i - 1], road[i]);
    wall(out, F, F.length, 0.59, -1.52, 1.03 + i * 0.13);
    if (lod)
      fbox(
        out,
        'basalt',
        F,
        -0.029,
        F.length + 0.027,
        1.02 + i * 0.13,
        1.14 + i * 0.13,
        -0.64,
        0.055,
        stone,
      );
  }
  const court = wallFace(...controls.plan.courtyardWing);
  const door = { center: 4.25, width: 1.42, low: 1.22, high: 3.13, trim: 0.22 };
  wall(out, court, court.length, 0.52, -0.78, 3.54, lod ? [door] : []);
  if (lod) {
    frame(out, court, door, lod >= 3);
    fbox(out, 'basalt', court, -0.05, court.length + 0.06, 3.52, 3.68, -0.58, 0.052, sill);
  }
  if (lod >= 2)
    fbox(out, 'stucco', court, 0.97 + door.center, 7.35, 1.34, 3.43, -0.022, 0.012, lime);
  const [, b, c] = controls.plan.wharfRuin;
  for (const [k, end] of [b, c].entries()) {
    const a = controls.plan.wharfRuin[k];
    const F = wallFace(a, end);
    wall(out, F, F.length, 0.53, -1.42, 0.46 + k * 0.17);
    if (lod)
      fbox(out, 'basalt', F, 0, F.length, 0.438 + k * 0.17, 0.53 + k * 0.17, -0.58, 0.057, stone);
  }
  const pool = facade(p2(quay, 21.2, 3.71), quay.along);
  extrude(out, 'paving', bounds(pool, 0, 6.32, -3.46, 0.02), -0.41, 0.11, ground);
  for (const [a, b] of [
    [0, 0.51],
    [5.82, 6.32],
  ])
    fbox(out, 'basalt', pool, a, b, 0.11, 0.51, -3.4, 0.012, basalt);
  for (const d of [-3.42, -0.52])
    fbox(out, 'basalt', pool, 0.5, 5.83, 0.11, 0.51, d, d + 0.5, basalt);
}

function build(out, lod) {
  const mesh = withFootprintCaps(out);
  hospital(mesh, lod);
  ruins(mesh, lod);
  const [up, down] = controls.plan.stairs;
  const landing = wallFace(up.end, down.start);
  fbox(
    mesh,
    'basalt',
    landing,
    -0.039,
    landing.length + 0.035,
    -0.8,
    up.grade[1],
    -0.93,
    0.93,
    basalt,
  );
  for (const run of controls.plan.stairs) arrivalSteps(mesh, run, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
