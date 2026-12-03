import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  timber: surface('trim', 'wood_plain', 0.77),
  paint: surface('foundation', 'wood_plain', 0.72),
  plaster: surface('wall', 'plaster_lime', 0.93),
  iron: surface('trim', 'metal_painted', 0.77, 0.24),
  brass: surface('trim', 'metal_bronze_cast', 0.54, 0.47),
  rope: surface('trim', 'fabric_canvas', 0.88),
};

const C = palette({
  disk: '775239',
  rim: '5a3f2c',
  wheel: '91684a',
  timber: '644733',
  beam: '4f392a',
  platform: '8a6046',
  nail: '453f34',
  pine: 'ad8761',
  red: '9f4932',
  bracket: 'a96847',
  plaster: 'ddd8c7',
  rope: 'd9c28b',
  brass: 'a58953',
  weight: '82786a',
  dark: '433f38',
  shaft: '675049',
  cap: 'ada796',
  rail: 'bbb5a8',
});
const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1];
const tau = Math.PI * 2;

// The museum corridor is east of the rear living room. The wooden hoops are
// above its blue ceiling, in the documented half-metre space beneath the joists.
export const controls = {
  rear: -13.35,
  south: -7.55,
  west: -2.94,
  bayEdge: 1.13,
  corridorEdge: 2.89,
  ceiling: 3.42,
  boardTop: 3.511,
  walkFloor: 2.74,
  beamSoffit: 3.92,
  corridorCeiling: 4.99,
  orrery: [-0.86, -10.74],
  diskEnd: -8.4,
};
const {
  rear,
  south,
  west,
  bayEdge,
  corridorEdge,
  boardTop,
  walkFloor,
  beamSoffit,
  corridorCeiling,
  orrery,
} = controls;

function radial(center, axis, angle, radius, height) {
  const c = Math.cos(angle) * radius,
    s = Math.sin(angle) * radius;
  if (axis === 'y') return [center[0] + c, center[1] + height, center[2] + s];
  return [center[0] + height, center[1] + c, center[2] + s];
}

function radialShell(out, slot, center, axis, outer, inner, depth, segments, side, top = side) {
  const roof = axis === 'y' ? Y : X;
  const floor = roof.map((v) => -v);
  const point = (a, r, h) => radial(center, axis, a, r, h);
  for (let i = 0; i < segments; i++) {
    const a = (tau * i) / segments,
      b = (tau * (i + 1)) / segments;
    const nearA = point(a, outer, 0),
      nearB = point(b, outer, 0),
      farA = point(a, outer, depth),
      farB = point(b, outer, depth);
    const offset = point((a + b) / 2, 1, 0).map((v, j) => v - center[j]);
    face(out, slot, [nearA, nearB, farB, farA], offset, side);
    for (const [height, normal] of [
      [0, floor],
      [depth, roof],
    ]) {
      const ring =
        inner > 0 ? [point(a, inner, height), point(b, inner, height)] : [point(0, 0, height)];
      face(out, slot, [...ring, point(b, outer, height), point(a, outer, height)], normal, top);
    }
    if (inner > 0)
      face(
        out,
        slot,
        [point(a, inner, 0), point(b, inner, 0), point(b, inner, depth), point(a, inner, depth)],
        offset.map((v) => -v),
        side,
      );
  }
}

function pins(out, center, axis, r, base, count, length, phase, bright = false) {
  const tint = bright ? C.bracket : C.nail;
  const size = Math.min(0.012, Math.max(0.0035, ((tau * r) / count) * 0.3));
  for (let i = 0; i < count; i++) {
    const a = phase + (tau * i) / count;
    beam(
      out,
      'iron',
      radial(center, axis, a, r, base - 0.002),
      radial(center, axis, a, r, base + length),
      size,
      size * 0.93,
      tint,
    );
  }
}

const tracks = [
  [0.116, 0.02, 0.012, 38],
  [0.232, 0.028, 0.019, 68],
  [0.316, 0.025, 0.015, 96],
  [0.405, 0.031, 0.028, 122],
  [0.79, 0.039, 0.014, 220],
  [1.524, 0.053, 0.037, 408],
  [1.8288, 0.058, 0.02, 504],
];

function orreryTracks(out, lod) {
  const segments = [13, 16, 34, 86][lod];
  const stride = [Infinity, 46, 10, 1][lod];
  for (const [index, [radius, width, offset, pinCount]] of tracks.entries()) {
    if (lod === 0 && index < 5) continue;
    const center = [orrery[0] + offset, boardTop + 0.055 + index * 0.019, orrery[1] - offset * 0.7];
    const depth = 0.038,
      r = radius + width * 0.5;
    radialShell(
      out,
      'timber',
      center,
      'y',
      r,
      radius - width * 0.5,
      depth,
      segments,
      C.rim,
      index > 4 ? C.wheel : C.disk,
    );
    if (lod > 1 || (lod === 1 && index > 3))
      pins(
        out,
        center,
        'y',
        radius,
        depth,
        Math.max(6, Math.round(pinCount / stride)),
        0.032,
        index * 0.19,
        index === 6,
      );
    if (lod < 2) continue;
    for (const angle of [0.82, 2.68, 4.73]) {
      const x = center[0] + radius * Math.cos(angle),
        z = center[2] + radius * Math.sin(angle);
      block(
        out,
        'timber',
        x - 0.066,
        boardTop + 0.008,
        z - 0.051,
        0.132,
        center[1] - boardTop + 0.014,
        0.102,
        C.beam,
      );
      radialShell(out, 'iron', [x - 0.033, center[1] - 0.025, z], 'x', 0.028, 0, 0.068, 10, C.dark);
    }
  }
}

function wheels(out, lod) {
  const count = [12, 14, 28, 66][lod];
  const diskTrain = [
    { x: 1.42, y: 3.1, z: -8.18, r: 0.305, w: 0.086, p: 110 },
    { x: 0.98, y: 4.3, z: -8.68, r: 0.325, w: 0.108, p: 148 },
    { x: 0.84, y: 4.14, z: -9.63, r: 0.262, w: 0.087, p: 104 },
    { x: 1.05, y: 3.64, z: -10.49, r: 0.183, w: 0.069, p: 86 },
    { x: 1.12, y: 4.04, z: -11.35, r: 0.218, w: 0.078, p: 94 },
    { x: 1.45, y: 3.72, z: -12.68, r: 0.235, w: 0.078, p: 96 },
  ];
  for (const [i, part] of diskTrain.entries()) {
    if (lod === 0 && i > 1) continue;
    const { x, y, z, r, w, p } = part;
    radialShell(out, 'timber', [x, y, z], 'x', r, 0, w, count, C.rim, i === 1 ? C.wheel : C.disk);
    if (lod > 1) {
      radialShell(
        out,
        'timber',
        [x + w, y, z],
        'x',
        r * 0.89,
        r * 0.84,
        0.009,
        count,
        C.rim,
        C.rim,
      );
      pins(
        out,
        [x, y, z],
        'x',
        r - 0.013,
        w,
        Math.round(p / [1, 10, 5, 1][lod]),
        0.043 + 0.014 * (i % 2),
        0.13 * i,
        i % 2 === 1,
      );
      radialShell(
        out,
        'brass',
        [x + w + 0.011, y, z],
        'x',
        r < 0.2 ? 0.058 : 0.076,
        0,
        0.029,
        14,
        C.brass,
      );
    }
    const end = 1.84;
    const start = i === 0 ? bayEdge + 0.057 : Math.min(x - 0.3, bayEdge - 0.27);
    beam(out, 'timber', [start, y, z], [end, y, z], 0.072, 0.074, C.beam);
    if (lod > 1) radialShell(out, 'iron', [end - 0.024, y, z], 'x', 0.031, 0, 0.047, 10, C.cap);
  }
  if (lod < 2) return;
  const smallGears = [
    [-8.91, 3.48, 0.173],
    [-9.82, 3.68, 0.216],
    [-10.42, 3.63, 0.143],
    [-11.12, 3.7, 0.191],
    [-12.0, 3.65, 0.226],
  ];
  for (const [index, [z, y, r]] of smallGears.entries()) {
    const center = [bayEdge - 0.21, y, z];
    radialShell(out, 'timber', center, 'y', r, 0, 0.055, count, C.rim, C.disk);
    pins(
      out,
      center,
      'y',
      r - 0.016,
      0.055,
      Math.round(r * [0, 75, 156, 345][lod]),
      0.033,
      0.08 * index,
      index === 0,
    );
    beam(
      out,
      'timber',
      [center[0], boardTop - 0.025, z],
      [center[0], y + 0.3, z],
      0.046,
      0.046,
      C.beam,
    );
    radialShell(out, 'brass', [center[0], y + 0.065, z], 'y', 0.054, 0, 0.024, 14, C.brass);
    if (lod > 1)
      for (let i = 0; i < 8; i++) {
        const a = (tau * i) / 8,
          x = center[0] + 0.042 * Math.cos(a),
          zz = z + 0.042 * Math.sin(a);
        beam(out, 'iron', [x, y + 0.135, zz], [x, y + 0.244, zz], 0.007, 0.007, C.nail);
      }
  }
}

function frame(out, lod) {
  block(
    out,
    'paint',
    bayEdge + 0.035,
    walkFloor - 0.075,
    rear,
    corridorEdge - bayEdge - 0.035,
    0.075,
    south - rear,
    C.red,
  );
  block(
    out,
    'timber',
    west,
    boardTop - 0.035,
    rear,
    bayEdge - west,
    0.035,
    south - rear,
    C.platform,
  );
  block(out, 'timber', west - 0.06, boardTop - 0.035, rear, 0.06, 1.59, south - rear, C.beam);
  block(
    out,
    'timber',
    west,
    corridorCeiling - 0.035,
    rear,
    bayEdge - west,
    0.057,
    south - rear,
    C.beam,
  );
  block(
    out,
    'plaster',
    corridorEdge,
    walkFloor,
    rear,
    0.073,
    corridorCeiling - walkFloor,
    south - rear,
    C.plaster,
  );
  const span = corridorEdge - west + 0.073;
  block(out, 'timber', west, walkFloor, south, span, corridorCeiling - walkFloor, 0.076, C.timber);
  block(
    out,
    'timber',
    west,
    walkFloor,
    rear - 0.075,
    span,
    corridorCeiling - walkFloor,
    0.075,
    C.timber,
  );
  block(
    out,
    'timber',
    bayEdge + 0.035,
    walkFloor,
    rear,
    0.085,
    boardTop - walkFloor,
    south - rear,
    C.timber,
  );
  block(out, 'timber', bayEdge + 0.038, walkFloor + 0.29, rear, 0.112, 0.49, south - rear, C.beam);
  block(out, 'timber', bayEdge - 0.19, boardTop - 0.045, rear, 0.269, 0.09, south - rear, C.timber);
  block(
    out,
    'timber',
    bayEdge - 0.045,
    corridorCeiling - 0.018,
    rear,
    corridorEdge - bayEdge + 0.12,
    0.05,
    south - rear,
    C.beam,
  );
  const zCount = [3, 5, 6, 7][lod];
  for (let i = 0; i < zCount; i++) {
    const z = rear + 0.32 + (i * 4.84) / (zCount - 1);
    block(out, 'timber', west, beamSoffit, z, bayEdge - west, 0.14, 0.15, C.beam);
    block(
      out,
      'timber',
      bayEdge,
      corridorCeiling - 0.13,
      z,
      corridorEdge - bayEdge,
      0.14,
      0.17,
      C.beam,
    );
    if (lod > 0) {
      block(
        out,
        'timber',
        bayEdge + 0.19,
        walkFloor,
        z,
        0.077,
        corridorCeiling - walkFloor,
        0.084,
        C.timber,
      );
      block(out, 'timber', bayEdge + 0.11, walkFloor, z - 0.055, 0.24, 0.064, 0.19, C.rim);
    }
  }
  if (lod > 1) {
    for (let x = bayEdge + 0.05; x < corridorEdge; x += 0.22) {
      face(
        out,
        'paint',
        [
          [x, walkFloor + 0.003, rear],
          [x + 0.004, walkFloor + 0.003, rear],
          [x + 0.004, walkFloor + 0.003, south],
          [x, walkFloor + 0.003, south],
        ],
        Y,
        C.rim,
      );
    }
    for (let x = west + 0.05; x < bayEdge; x += 0.31)
      block(out, 'timber', x, boardTop + 0.002, rear, 0.005, 0.002, south - rear, C.beam);
  }
  // The public side of the museum's partition is narrow. Slim bars mark the
  // later protective screen without the reflections that hide the mechanism in photos.
  if (lod > 0)
    for (const z of [-12.8, -11.8, -10.8, -9.8, -8.8]) {
      beam(out, 'iron', [2.65, walkFloor + 0.015, z], [2.65, 4.35, z], 0.018, 0.018, C.rail);
      block(out, 'iron', 2.622, walkFloor, z - 0.028, 0.056, 0.019, 0.056, C.rail);
    }
  if (lod > 0) {
    block(out, 'iron', 2.64, 4.337, rear + 0.21, 0.021, 0.023, south - rear - 0.44, C.rail);
    block(out, 'timber', 1.97, walkFloor, south - 0.049, 0.75, 2.06, 0.051, C.beam);
    block(out, 'timber', 2.02, walkFloor + 0.048, south - 0.062, 0.65, 1.95, 0.035, C.timber);
    for (const low of [0.19, 1.11])
      block(out, 'timber', 2.075, walkFloor + low, south - 0.071, 0.54, 0.72, 0.013, C.wheel);
    block(out, 'brass', 2.61, walkFloor + 1.02, south - 0.091, 0.025, 0.07, 0.032, C.brass);
  }
}

function clockAndCords(out, lod) {
  if (lod === 0) return;
  const x = 1.42,
    z = -12.79;
  for (const dx of [-0.24, 0.25])
    block(out, 'timber', x + dx, walkFloor, z - 0.22, 0.078, 1.69, 0.093, C.beam);
  for (const y of [walkFloor + 0.13, 3.68, 4.41])
    block(out, 'timber', x - 0.24, y, z - 0.23, 0.568, 0.075, 0.11, C.beam);
  for (const [index, [y, d, r]] of [
    [4.1, 0.0, 0.125],
    [3.95, 0.095, 0.075],
    [3.81, -0.074, 0.059],
    [3.67, 0.071, 0.046],
  ].entries()) {
    const center = [x - 0.13, y, z + d];
    radialShell(out, 'brass', center, 'x', r, 0, 0.027, [1, 13, 23, 35][lod], C.brass);
    if (lod > 1)
      pins(out, center, 'x', r - 0.006, 0.027, [1, 12, 26, 46][lod], 0.018, 0.13 * index, true);
  }
  beam(out, 'iron', [x - 0.19, 4.02, z + 0.085], [x - 0.19, 3.32, z + 0.091], 0.014, 0.014, C.dark);
  radialShell(out, 'brass', [x - 0.225, 3.32, z + 0.091], 'x', 0.061, 0, 0.034, 18, C.brass);
  for (let i = 0; i < 9; i += lod === 1 ? 2 : 1) {
    const cordZ = south - 0.43 - i * 0.511,
      cordX = bayEdge + 0.089 + (i % 3) * 0.055;
    const y = walkFloor + 0.29 + (i % 4) * 0.113;
    const pulleyY = i % 2 === 0 ? 4.72 : 4.43;
    beam(out, 'rope', [cordX, y, cordZ], [cordX, pulleyY, cordZ], 0.006, 0.006, C.rope);
    beam(
      out,
      'rope',
      [cordX, pulleyY, cordZ],
      [bayEdge - 0.18, pulleyY - 0.35, cordZ - 0.115],
      0.006,
      0.006,
      C.rope,
    );
    radialShell(out, 'brass', [cordX - 0.025, pulleyY, cordZ], 'x', 0.036, 0, 0.051, 12, C.brass);
    radialShell(out, 'iron', [cordX, y - 0.075, cordZ], 'y', 0.038, 0, 0.092, 10, C.weight);
    if (lod > 1) {
      beam(
        out,
        'iron',
        [bayEdge + 0.05, 3.3 + 0.1 * (i % 4), cordZ],
        [cordX - 0.03, 3.29 + 0.1 * (i % 4), cordZ],
        0.016,
        0.016,
        C.red,
      );
      block(
        out,
        'iron',
        bayEdge + 0.043,
        3.26 + 0.1 * (i % 4),
        cordZ - 0.018,
        0.019,
        0.086,
        0.046,
        C.bracket,
      );
    }
  }
}

function build(out, lod) {
  frame(out, lod);
  orreryTracks(out, lod);
  wheels(out, lod);
  clockAndCords(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
export const buildTier = (out, lod) => build(out, lod);
