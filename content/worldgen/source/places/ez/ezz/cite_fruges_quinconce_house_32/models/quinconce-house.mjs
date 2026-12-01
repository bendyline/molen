import {
  abox,
  fbox,
  quad4,
  rgb,
  tower,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  window: { slot: 'window', graph: 'window_sliding', roughness: 0.71 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
};
const colors = {
  salmon: rgb('bd755e'),
  ironRed: rgb('9e5142'),
  darkRed: rgb('9d6250'),
  edge: rgb('c68871'),
  lime: rgb('d5c5ae'),
  porch: rgb('a09c86'),
  roof: rgb('aba698'),
  blue: rgb('7795ab'),
  glazing: rgb('727d7f'),
  shutter: rgb('a19e92'),
  metal: rgb('444c4b'),
};
const { u, v } = site.axes;
const toWorld = ([x, y, z]) => [u[0] * z - v[0] * x, y, u[1] * z - v[1] * x];
const orient = (buffer) => ({
  addQuad(slot, mode, points, normal, uv, color) {
    buffer.addQuad(slot, mode, points.map(toWorld), toWorld(normal), uv, color);
  },
  addTriangle(slot, mode, points, normal, uv, color) {
    buffer.addTriangle(slot, mode, points.map(toWorld), toWorld(normal), uv, color);
  },
});
const left = -2.6;
const right = 2.6;
const front = 6.33;
const rear = -6.32;
const split = -0.63;
const floor = -0.37;
const terrace = 2.69;
const roof = 5.57;

function punchedWall(out, start, end, low, high, color, rows, detail) {
  const face = wallFace(start, end);
  const point = face.P;
  const patch = (a, b, y, top, depth, tint) =>
    quad4(
      out,
      'wall',
      point(a, y, depth),
      point(b, y, depth),
      point(b, top, depth),
      point(a, top, depth),
      tint,
    );
  let base = low;
  for (const [sill, lintel, bays] of rows) {
    patch(0, face.length, base, sill, 0, color);
    let edge = 0;
    for (const [a, b, kind] of bays) {
      patch(edge, a, sill, lintel, 0, color);
      const corners = [
        point(a, sill, 0),
        point(b, sill, 0),
        point(b, lintel, 0),
        point(a, lintel, 0),
      ];
      const depth = kind === 'door' ? -0.36 : -0.145;
      const inner = [
        point(a, sill, depth),
        point(b, sill, depth),
        point(b, lintel, depth),
        point(a, lintel, depth),
      ];
      for (let i = 0; i < 4; i++)
        quad4(
          out,
          'wall',
          corners[i],
          corners[(i + 1) % 4],
          inner[(i + 1) % 4],
          inner[i],
          colors.edge,
        );
      out.addQuad(
        'window',
        'metric:uv',
        inner,
        [face.normal[0], 0, face.normal[1]],
        [
          [0.12, 0.15],
          [0.82, 0.15],
          [0.82, 0.85],
          [0.12, 0.85],
        ],
        kind === 'blind' ? colors.shutter : colors.glazing,
      );
      const trim = (x0, x1, y0, y1) =>
        fbox(out, 'trim', face, x0, x1, y0, y1, depth, depth + 0.035, colors.metal);
      trim(a, b, lintel - 0.076, lintel - 0.025);
      if (detail > 0) {
        trim(a, b, sill + 0.023, sill + 0.065);
        if (kind !== 'door') {
          const center = (a + b) * 0.5;
          trim(center - 0.019, center + 0.019, sill + 0.061, lintel - 0.061);
        }
      }
      if (detail > 1) {
        trim(a + 0.02, a + 0.063, sill + 0.065, lintel - 0.076);
        trim(b - 0.063, b - 0.02, sill + 0.065, lintel - 0.076);
        if (kind !== 'door')
          fbox(
            out,
            'wall',
            face,
            a - 0.049,
            b + 0.049,
            sill - 0.042,
            sill - 0.003,
            -0.149,
            0.028,
            colors.edge,
          );
      }
      if (detail === 3 && kind === 'blind')
        for (let slat = 1; slat <= 11; slat++) {
          const y = sill + ((lintel - sill) * slat) / 12;
          fbox(
            out,
            'trim',
            face,
            a + 0.064,
            b - 0.064,
            y,
            y + 0.006,
            depth + 0.004,
            depth + 0.011,
            colors.shutter,
          );
        }
      if (detail === 3 && kind === 'door')
        trim(a + 0.065, b - 0.065, lintel - 0.35, lintel - 0.302);
      edge = b;
    }
    patch(edge, face.length, sill, lintel, 0, color);
    base = lintel;
  }
  patch(0, face.length, base, high, 0, color);
}

function streetBlock(out, detail) {
  punchedWall(
    out,
    [left, front],
    [right, front],
    floor,
    roof,
    colors.salmon,
    [
      [
        0.195,
        2.11,
        [
          [0.55, 3.07, 'window'],
          [3.36, 4.73, 'door'],
        ],
      ],
      [3.64, 4.61, [[0.56, 4.78, 'blind']]],
    ],
    detail,
  );
  punchedWall(
    out,
    [right, split],
    [left, split],
    terrace,
    roof - 0.29,
    colors.lime,
    [[3.43, 4.56, [[1.06, 4.26, 'window']]]],
    detail,
  );
  abox(
    out,
    'wall',
    [left, floor, split],
    [left + 0.16, roof - 0.22, front - 0.012],
    colors.darkRed,
  );
  abox(
    out,
    'wall',
    [right - 0.15, floor, split],
    [right, roof - 0.22, front - 0.012],
    colors.darkRed,
  );
  abox(out, 'deck', [left, roof - 0.3, split], [right, roof - 0.16, front - 0.015], colors.roof);
  abox(out, 'wall', [left, roof - 0.23, split], [left + 0.14, roof, front - 0.014], colors.salmon);
  abox(
    out,
    'wall',
    [right - 0.14, roof - 0.23, split],
    [right, roof, front - 0.014],
    colors.salmon,
  );
  abox(
    out,
    'wall',
    [left + 0.14, roof - 0.24, split],
    [right - 0.14, roof, split + 0.14],
    colors.lime,
  );
  abox(
    out,
    'wall',
    [left + 0.141, roof - 0.24, front - 0.131],
    [right - 0.141, roof, front - 0.002],
    colors.salmon,
  );
  abox(out, 'deck', [0.755, -0.21, front - 0.35], [2.32, 0.105, front + 0.061], colors.porch);
  if (detail > 0) {
    abox(out, 'wall', [1.56, roof - 0.16, -0.31], [1.79, roof + 0.18, -0.105], colors.darkRed);
    abox(out, 'deck', [1.526, roof + 0.18, -0.334], [1.824, roof + 0.221, -0.081], colors.roof);
  }
}

function gardenTerrace(out, detail) {
  const recess = -3.13;
  punchedWall(
    out,
    [right, recess],
    [left, recess],
    floor,
    terrace - 0.18,
    colors.lime,
    [
      [
        0.08,
        2.008,
        [
          [0.7, 1.71, 'door'],
          [2.83, 4.53, 'window'],
        ],
      ],
    ],
    detail,
  );
  abox(
    out,
    'wall',
    [left, floor, rear],
    [left + 0.177, terrace - 0.015, split + 0.09],
    colors.lime,
  );
  abox(
    out,
    'wall',
    [right - 0.177, floor, rear],
    [right, terrace - 0.015, split + 0.09],
    colors.lime,
  );
  abox(
    out,
    'deck',
    [left + 0.041, -0.2, rear + 0.105],
    [right - 0.041, 0.07, recess],
    colors.porch,
  );
  abox(out, 'deck', [left, terrace - 0.24, rear], [right, terrace, split], colors.roof);
  abox(
    out,
    'wall',
    [left + 0.001, terrace - 0.247, rear - 0.016],
    [right - 0.001, terrace + 0.975, rear + 0.119],
    colors.salmon,
  );
  abox(
    out,
    'wall',
    [left, terrace - 0.041, rear + 0.118],
    [left + 0.171, roof - 0.367, split],
    colors.lime,
  );
  abox(
    out,
    'wall',
    [right - 0.171, terrace - 0.041, rear + 0.118],
    [right, roof - 0.367, split],
    colors.lime,
  );
  tower(
    out,
    'wall',
    [0.335, -5.24],
    0.347,
    detail > 0 ? 12 : 9,
    floor,
    terrace - 0.24,
    colors.blue,
    { top: false },
  );
  const beamTop = 5.292;
  abox(
    out,
    'deck',
    [left - 0.002, beamTop - 0.138, rear + 0.005],
    [right + 0.002, beamTop, rear + 0.159],
    colors.ironRed,
  );
  abox(
    out,
    'deck',
    [left + 0.1, beamTop - 0.103, split - 0.14],
    [right - 0.1, beamTop, split],
    colors.ironRed,
  );
  for (let i = 1; i < 7; i++) {
    const x = left + ((right - left) * i) / 7;
    abox(
      out,
      'deck',
      [x - 0.037, beamTop - 0.095, rear + 0.159],
      [x + 0.037, beamTop - 0.002, split - 0.14],
      colors.ironRed,
    );
  }
  for (let i = 1; i < (detail > 0 ? 8 : 6); i++) {
    const count = detail > 0 ? 8 : 6;
    const z = rear + ((split - rear) * i) / count;
    abox(
      out,
      'deck',
      [left + 0.145, beamTop - 0.097, z - 0.036],
      [right - 0.145, beamTop - 0.008, z + 0.036],
      colors.ironRed,
    );
  }
}

function build(buffer, detail) {
  const out = orient(buffer);
  streetBlock(out, detail);
  gardenTerrace(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
