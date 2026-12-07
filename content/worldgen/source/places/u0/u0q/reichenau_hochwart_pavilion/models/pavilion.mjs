import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  shingle: { slot: 'wall', graph: 'shingle_cedar', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  shutters: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.18 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'blue-gray-window-glass',
    roughness: 0.24,
    metallic: 0.12,
  },
};
const color = Object.fromEntries(
  Object.entries({
    shingle: '887b6d',
    roof: '8d7c6a',
    eaves: '3d342e',
    shutters: '62806a',
    frame: 'deddd7',
    surround: '945442',
    pane: '51707c',
    metal: '5a695e',
    stone: 'aca69a',
    door: '514b43',
    finial: '7c8470',
  }).map(([k, v]) => [k, rgb(v)]),
);
const width = site.width,
  depth = site.depth,
  wx = width / 2,
  dz = depth / 2;
const eave = 6.34,
  roofHeight = 8.03,
  cupola = 10.14;
const plinth = -0.22;
const sides = [
  { name: 'north', x: 0, z: -dz, ux: 1, uz: 0, nx: 0, nz: -1, w: width },
  { name: 'east', x: wx, z: 0, ux: 0, uz: 1, nx: 1, nz: 0, w: depth },
  { name: 'south', x: 0, z: dz, ux: -1, uz: 0, nx: 0, nz: 1, w: width },
  { name: 'west', x: -wx, z: 0, ux: 0, uz: -1, nx: -1, nz: 0, w: depth },
];
function point(face, u, y, offset) {
  return [face.x + face.ux * u + face.nx * offset, y, face.z + face.uz * u + face.nz * offset];
}
function rect(out, face, slot, [u, y], w, h, offset, tint) {
  const p = [
    point(face, u - w / 2, y, offset),
    point(face, u - w / 2, y + h, offset),
    point(face, u + w / 2, y + h, offset),
    point(face, u + w / 2, y, offset),
  ];
  quad(out, slot, p, [face.nx, 0, face.nz], tint);
}
function block(out, face, slot, u, y, w, h, start, end, tint) {
  const a = point(face, u - w / 2, y, start),
    b = point(face, u + w / 2, y + h, end);
  box(
    out,
    slot,
    a.map((v, i) => Math.min(v, b[i])),
    a.map((v, i) => Math.max(v, b[i])),
    tint,
  );
}
function window(
  out,
  face,
  u,
  y,
  { w = 0.88, h = 1.19, detail = 0, withShutters = true, sill = true } = {},
) {
  rect(out, face, 'wood', [u, y - 0.075], w + 0.18, h + 0.155, 0.017, color.surround);
  rect(out, face, 'wood', [u, y], w, h, 0.026, color.frame);
  rect(out, face, 'glass', [u, y + 0.07], w - 0.15, h - 0.14, 0.035, color.pane);
  if (withShutters)
    for (const side of [-1, 1]) {
      const shutter = u + side * (w / 2 + 0.257);
      block(
        out,
        face,
        'shutters',
        shutter,
        y - 0.015,
        0.435,
        h + 0.04,
        0.012,
        0.076,
        color.shutters,
      );
      if (detail === 3)
        for (const at of [y + 0.13, y + h - 0.17]) {
          block(
            out,
            face,
            'metal',
            shutter - side * 0.07,
            at,
            0.22,
            0.034,
            0.076,
            0.087,
            color.eaves,
          );
        }
    }
  if (detail >= 1) {
    block(out, face, 'wood', u, y + 0.06, 0.048, h - 0.12, 0.035, 0.056, color.frame);
    block(out, face, 'wood', u, y + h * 0.58, w - 0.11, 0.043, 0.035, 0.056, color.frame);
  }
  if (detail >= 2) {
    block(out, face, 'wood', u, y + h * 0.33, w - 0.11, 0.03, 0.037, 0.057, color.frame);
    if (sill) block(out, face, 'wood', u, y - 0.094, w + 0.2, 0.075, 0.004, 0.124, color.eaves);
  }
}
const ring = ([x, z, y]) => [
  [-x, y, -z],
  [-x, y, z],
  [x, y, z],
  [x, y, -z],
];
function hips(out, slot, bands, tone) {
  loft(out, slot, bands.map(ring), tone);
}
function shingleBox(out, lo, hi) {
  box(
    {
      addQuad(slot, _ref, p, normal, _uv, tint) {
        const uv = p.map(([x, y, z]) => [
          2.7 * (normal[0] ? -normal[0] * z : x),
          3.0 * (normal[1] ? z : y),
        ]);
        out.addQuad(slot, 'metric:uv', p, normal, uv, tint);
      },
    },
    'shingle',
    lo,
    hi,
    color.shingle,
  );
}
function roof(out, detail) {
  box(
    out,
    'wood',
    [-wx - 0.16, eave - 0.055, -dz - 0.16],
    [wx + 0.16, eave + 0.11, dz + 0.16],
    color.eaves,
  );
  hips(
    out,
    'roof',
    [
      [wx + 0.26, dz + 0.26, eave + 0.1],
      [wx - 0.12, dz - 0.37, eave + 0.39],
      [1.19, 1.34, roofHeight],
    ],
    color.roof,
  );
  shingleBox(out, [-1.19, roofHeight - 0.01, -1.34], [1.19, cupola, 1.34]);
  box(out, 'wood', [-1.32, cupola - 0.15, -1.47], [1.32, cupola + 0.05, 1.47], color.eaves);
  hips(
    out,
    'metal',
    [
      [1.37, 1.51, cupola + 0.04],
      [1.26, 1.37, cupola + 0.19],
      [0.34, 0.37, cupola + 0.28],
    ],
    color.metal,
  );
  for (const face of sides) {
    const x = Math.sign(face.x) * 1.19,
      z = Math.sign(face.z) * 1.34;
    window(out, { ...face, x, z }, 0, 8.93, {
      w: 0.83,
      h: 0.88,
      detail,
      withShutters: face.name === 'south',
      sill: false,
    });
  }
  if (detail >= 1) {
    beam(out, 'metal', [0, cupola + 0.27, 0], [0, cupola + 0.76, 0], 0.049, 0.049, color.finial);
    if (detail >= 2) {
      const points = Array.from({ length: 9 }, (_, i) => [
        -0.095 * Math.cos((Math.PI * i) / 4),
        cupola + 0.47 + 0.09 * Math.sin((Math.PI * i) / 4),
        0,
      ]);
      points
        .slice(1)
        .forEach((p, i) => beam(out, 'metal', points[i], p, 0.024, 0.024, color.finial));
    }
  }
}
function balcony(out, face, detail) {
  const y = 3.5;
  block(out, face, 'wood', 0, y - 0.14, 2.18, 0.19, 0.005, 0.86, color.eaves);
  block(out, face, 'wood', 0, y + 0.81, 2.22, 0.105, 0.82, 0.899, color.shutters);
  for (const side of [-1, 1]) {
    block(out, face, 'wood', side * 1.04, y + 0.81, 0.087, 0.105, 0.015, 0.89, color.shutters);
    if (detail >= 1) {
      const a = point(face, side * 0.78, y - 0.12, 0.7),
        b = point(face, side * 0.78, y - 0.59, 0.03);
      beam(out, 'wood', a, b, 0.11, 0.105, color.eaves);
      for (const offset of [0.079, 0.495, 0.858]) {
        block(
          out,
          face,
          'wood',
          side * 1.04,
          y,
          0.067,
          0.87,
          offset,
          offset + 0.07,
          color.shutters,
        );
      }
    }
  }
  const count = detail >= 2 ? 8 : 4;
  for (let i = 0; i <= count; i++) {
    block(
      out,
      face,
      'wood',
      -1.02 + (i * 2.04) / count,
      y,
      0.064,
      0.87,
      0.82,
      0.89,
      color.shutters,
    );
  }
  if (detail >= 2)
    for (const h of [0.3, 0.54]) {
      block(out, face, 'wood', 0, y + h, 2.07, 0.063, 0.83, 0.89, color.shutters);
    }
}
function build(out, detail) {
  box(out, 'stone', [-wx - 0.015, -0.54, -dz - 0.015], [wx + 0.015, 0.15, dz + 0.015], color.stone);
  shingleBox(out, [-wx, plinth, -dz], [wx, eave, dz]);
  for (const face of sides) {
    const front = face.name === 'south',
      wing = ['west', 'east'].includes(face.name);
    const step = wing ? 2.2 : 1.73;
    for (const i of [-1, 0, 1])
      window(out, face, i * step, 3.92, {
        detail,
        withShutters: wing || i !== 0,
        h: front && i === 0 ? 1.58 : 1.16,
      });
    if (front) {
      rect(out, face, 'wood', [0, 0.18], 1.2, 2.26, 0.023, color.surround);
      rect(out, face, 'wood', [0, 0.22], 0.88, 2.04, 0.038, color.door);
      rect(out, face, 'glass', [0, 1.43], 0.56, 0.68, 0.048, color.pane);
      block(out, face, 'stone', 0, 0.02, 1.72, 0.16, 0.01, 0.56, color.stone);
      if (detail >= 1) block(out, face, 'stone', 0, -0.1, 1.9, 0.12, 0.02, 0.74, color.stone);
      balcony(out, face, detail);
    } else if (wing || face.name === 'north') {
      window(out, face, 0, 1.25, { detail, w: 0.92, h: 1.21 });
    }
  }
  roof(out, detail);
  if (detail >= 2) {
    for (const side of [-1, 1])
      for (const z of [-dz + 0.1, dz - 0.1]) {
        beam(
          out,
          'metal',
          [side * (wx + 0.02), 0.22, z],
          [side * (wx + 0.02), eave - 0.01, z],
          0.042,
          0.042,
          color.eaves,
        );
      }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
