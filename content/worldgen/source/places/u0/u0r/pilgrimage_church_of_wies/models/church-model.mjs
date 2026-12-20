import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  centroid,
  gableOverQuad,
  loft,
  pane,
} from '../../../../../structure-catalog/surveyed-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.78, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#edf4e8', roughness: 0.67 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
};

const plaster = rgb('e6dfce'),
  ivory = rgb('e4d0b4'),
  trim = rgb('d4c4ad'),
  edge = rgb('f0e9d8');
const lowStone = rgb('aba598'),
  glass = rgb('3e4e4b'),
  wood = rgb('585345');
const tile = rgb('a46446'),
  darkTile = rgb('91583f'),
  copper = rgb('6f9184'),
  brass = rgb('c3aa66');
const { axis, floor } = site,
  side = [-axis[1], axis[0]];
const y = (h) => floor + h;
const p = (u, v) => [u * axis[0] + v * side[0], u * axis[1] + v * side[1]];
const coords = ([x, z]) => [x * axis[0] + z * axis[1], x * side[0] + z * side[1]];
const ringRect = (u0, u1, v0, v1) => [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)];
const at = (q, h) => [q[0], y(h), q[1]];

function arch(out, f, u, b, w, h, level, door = false) {
  const slot = door ? 'oak' : 'glass',
    tone = door ? wood : glass;
  if (level < 3)
    pane(out, f, u, y(b), w, h, {
      head: 'round',
      level: Math.max(level, 1),
      panel: slot,
      frame: 'trim',
      field: tone,
      surround: ivory,
      depth: 0.05,
    });
  else
    opening(out, f, u, y(b), w, h, {
      head: 'round',
      glassSlot: slot,
      frameSlot: 'trim',
      glass: tone,
      frame: ivory,
      frameWidth: 0.144,
      frameDepth: 0.14,
      d: 0.049,
      sill: !door,
      mullions: door ? 0 : 1,
      mullionColor: trim,
    });
}
function band(out, f, a, b, level, reach = 0.16) {
  fbox(out, 'trim', f, a, b, y(level - 0.13), y(level + 0.11), -0.13, reach, ivory);
}
function oval(out, f, u, h, width, high, level) {
  const n = level > 2 ? 20 : 12;
  const sample = (i, s, d) => {
    const a = (2 * Math.PI * i) / n;
    return f.P(u + width * 0.5 * s * Math.cos(a), y(h + high * 0.5 * s * Math.sin(a)), d);
  };
  for (let i = 0; i < n; i++) {
    tri(out, 'glass', f.P(u, y(h), 0.038), sample(i, 1, 0.038), sample(i + 1, 1, 0.038), glass);
    quad4(
      out,
      'trim',
      sample(i, 1, 0.064),
      sample(i, 1.19, 0.083),
      sample(i + 1, 1.19, 0.083),
      sample(i + 1, 1, 0.064),
      trim,
    );
  }
}

function naveRoof(out, ring) {
  const source = outwardRing(ring),
    center = centroid(ring);
  const expanded = (a, s) => [
    center[0] + (a[0] - center[0]) * s,
    center[1] + (a[1] - center[1]) * s,
  ];
  const ledge = source.map((q) => expanded(q, 0.924));
  loft(
    out,
    'tile',
    source,
    [
      [y(18.92), 1.028],
      [y(22.72), 0.924],
    ],
    darkTile,
  );
  const ridge = ledge.map((q) => {
    const [u] = coords(q);
    return p(Math.max(23.95, Math.min(35.93, u)), 8.62);
  });
  for (const [i, a] of ledge.entries()) {
    const j = (i + 1) % ledge.length;
    tri(out, 'tile', at(a, 22.72), at(ledge[j], 22.72), at(ridge[j], site.naveHeight), tile);
    if (Math.hypot(ridge[j][0] - ridge[i][0], ridge[j][1] - ridge[i][1]) > 0.00001)
      tri(
        out,
        'tile',
        at(a, 22.72),
        at(ridge[j], site.naveHeight),
        at(ridge[i], site.naveHeight),
        tile,
      );
  }
}

function nave(out, mesh, level) {
  const ring = site.naveRing;
  extrude(mesh, 'plaster', ring, y(-2.51), y(18.95), plaster, { top: false });
  extrude(mesh, 'base', ring, y(-2.56), y(0.62), lowStone, { top: false });
  naveRoof(out, ring);
  if (level === 0) return;
  const r = outwardRing(ring);
  for (const [i, a] of r.entries()) {
    const f = wallFace(a, r[(i + 1) % r.length]);
    if (f.length < 2.2 || f.normal[0] * axis[0] + f.normal[1] * axis[1] > 0.77) continue;
    band(out, f, 0, f.length, 18.49, 0.23);
    band(out, f, 0, f.length, 0.61, 0.18);
    if (f.length < 6.2) continue;
    const count = f.length > 10.7 ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const at = (f.length * (j + 0.5)) / count;
      arch(out, f, at, 5.55, 1.98, 7.63, level);
      if (level > 1) oval(out, f, at, 15.12, 1.36, 2.21, level);
    }
    if (level > 1)
      for (const x of [0.24, f.length - 0.24]) {
        fbox(out, 'trim', f, x - 0.215, x + 0.215, y(0.62), y(18.4), -0.04, 0.24, ivory);
        fbox(out, 'trim', f, x - 0.335, x + 0.335, y(17.75), y(18.41), -0.04, 0.35, edge);
      }
  }
}

function front(out, level) {
  const f = facade(p(9.27, 0), side),
    c = 8.73;
  fbox(out, 'plaster', f, c - 4.27, c + 4.27, y(-1.7), y(19.09), -0.81, 0.19, plaster);
  const curve = [
    [0, 24.1],
    [0.65, 23.86],
    [1.16, 22.83],
    [1.52, 22.48],
    [2.28, 22.09],
    [2.83, 21.08],
    [3.02, 19.55],
    [4.24, 19.15],
  ];
  const crest = [
    ...curve
      .slice(1)
      .reverse()
      .map(([u, h]) => [-u, h]),
    ...curve,
  ];
  for (let i = 0; i < crest.length - 1; i++) {
    const [a, h] = crest[i],
      [b, k] = crest[i + 1];
    quad4(
      out,
      'plaster',
      f.P(c + a, y(18.82), 0.2),
      f.P(c + b, y(18.82), 0.2),
      f.P(c + b, y(k), 0.2),
      f.P(c + a, y(h), 0.2),
      plaster,
    );
    quad4(
      out,
      'trim',
      f.P(c + a, y(h - 0.17), 0.231),
      f.P(c + b, y(k - 0.17), 0.231),
      f.P(c + b, y(k + 0.04), 0.235),
      f.P(c + a, y(h + 0.04), 0.235),
      ivory,
    );
  }
  const slot = f.P(c, y(24.09), 0.12);
  const crown = facade([slot[0], slot[2]], side);
  fbox(out, 'copper', crown, -0.065, 0.065, y(24.11), y(25.75), -0.063, 0.063, brass);
  fbox(out, 'copper', crown, -0.39, 0.39, y(25.17), y(25.27), -0.055, 0.055, brass);
  if (level < 1) return;
  const entrance = { ...f, P: (u, h, d = 0) => f.P(u, h, d + 0.205) };
  arch(out, entrance, c, 0.09, 2.26, 4.57, level, true);
  arch(out, entrance, c, 8.21, 2.18, 6.92, level);
  oval(out, entrance, c, 20.15, 1.18, 1.83, Math.max(2, level));
  for (const h of [4.91, 16.56, 18.91]) band(out, f, c - 4.28, c + 4.28, h, 0.41);
  for (const du of [-3.76, -1.86, 1.86, 3.76]) {
    const u = c + du;
    fbox(out, 'trim', f, u - 0.21, u + 0.21, y(0.43), y(18.72), 0.176, 0.413, ivory);
    for (const h of [0.52, 16.46]) {
      fbox(out, 'trim', f, u - 0.325, u + 0.325, y(h), y(h + 0.42), 0.166, 0.49, edge);
    }
  }
  for (let step = 0; step < 3; step++)
    fbox(
      out,
      'base',
      f,
      c - 1.84,
      c + 1.84,
      y(-0.51),
      y(-0.3 + step * 0.185),
      0.23 + (2 - step) * 0.28,
      0.49 + (2 - step) * 0.3,
      lowStone,
    );
}

function choir(out, mesh, level) {
  const ring = ringRect(44.8, 61.46, 1.42, 16.13);
  extrude(mesh, 'plaster', ring, y(-2.52), y(17.45), plaster, { top: false });
  gableOverQuad(out, 'tile', ring, y(17.42), y(26.94), tile, {
    overhang: 0.19,
    endSlot: 'plaster',
    endColor: plaster,
  });
  if (level === 0) return;
  for (const sign of [-1, 1]) {
    const f = facade(
      p(0, sign > 0 ? 16.13 : 1.42),
      axis.map((a) => a * sign),
    );
    for (const u of [49.52, 55.98]) {
      arch(out, f, sign * u, 5.31, 2.04, 7.92, level);
      if (level > 1) oval(out, f, sign * u, 15.01, 1.09, 1.79, level);
    }
    [17.18, 1.12].forEach((h) => {
      band(
        out,
        f,
        Math.min(44.78 * sign, 61.5 * sign),
        Math.max(44.78 * sign, 61.5 * sign),
        h,
        0.22,
      );
    });
  }
}

function bellTower(out, mesh, level) {
  const {
    center: [u, v],
    height,
  } = site.spire;
  const base = ringRect(u - 2.3, u + 3.24, v - 3.33, v + 3.28);
  extrude(mesh, 'plaster', base, y(-2.27), y(20.98), plaster);
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI * 0.125 + i * Math.PI * 0.25;
    return p(u + 2.77 * Math.cos(a), v + 2.77 * Math.sin(a));
  });
  const r = outwardRing(ring);
  const lower = 21.03,
    high = 29.97;
  for (const [i, a] of r.entries()) {
    const f = wallFace(a, r[(i + 1) % r.length]);
    const w = f.length * 0.46,
      half = w * 0.5,
      x = f.length * 0.5;
    if (level === 0 || i % 2 === 0)
      fbox(out, 'plaster', f, 0, f.length, y(lower), y(high), -0.46, 0, plaster);
    else {
      for (const [a, b] of [
        [0, x - half],
        [x + half, f.length],
      ])
        fbox(out, 'plaster', f, a, b, y(lower), y(high), -0.48, 0, plaster);
      const spring = high - 3.38;
      const path = roundArch(half, level > 1 ? 7 : 4);
      for (let j = 0; j < path.length - 1; j++) {
        const [u, h] = path[j],
          [v, k] = path[j + 1];
        quad4(
          out,
          'plaster',
          f.P(x + u, y(spring + h)),
          f.P(x + v, y(spring + k)),
          f.P(x + v, y(high)),
          f.P(x + u, y(high)),
          plaster,
        );
      }
      band(out, f, 0, f.length, lower, 0.22);
    }
  }
  loft(
    out,
    'copper',
    ring,
    [
      [y(29.93), 1.04],
      [y(30.34), 1.14],
      [y(31.42), 1.08],
      [y(32.72), 0.89],
      [y(33.59), 0.58],
      [y(34.06), 0.32],
      [y(34.29), 0.23],
    ],
    copper,
    true,
  );
  if (level > 0) {
    for (const y0 of [20.83, 29.71]) {
      for (const [i, a] of r.entries()) {
        const f = wallFace(a, r[(i + 1) % r.length]);
        band(out, f, 0, f.length, y0, 0.13);
      }
    }
  }
  loft(
    out,
    'copper',
    ring,
    [
      [y(34.24), 0.105],
      [y(34.41), 0.156],
      [y(34.64), 0.128],
      [y(34.74), 0.077],
    ],
    brass,
    true,
  );
  const f = facade(p(u, v), axis);
  fbox(out, 'copper', f, -0.042, 0.042, y(34.64), y(height), -0.044, 0.044, brass);
  fbox(out, 'copper', f, -0.34, 0.34, y(35.41), y(35.53), -0.049, 0.049, brass);
}

function house(out, mesh, level) {
  for (const [i, { ring }] of site.annex.entries()) {
    const eave = 12.19 + i * 0.52;
    extrude(mesh, 'plaster', ring, y(-1.2), y(eave), plaster, { top: false });
    loft(
      out,
      'tile',
      ring,
      [
        [y(eave), 1.022],
        [y(eave + 0.42), 1],
        [y(16.93 + i * 0.22), 0.38],
      ],
      tile,
      true,
    );
    if (level === 0) continue;
    const r = outwardRing(ring);
    for (const [j, a] of r.entries()) {
      const f = wallFace(a, r[(j + 1) % r.length]);
      if (f.length < 4.71) continue;
      const count = Math.max(1, Math.round(f.length / 4.05));
      for (let k = 0; k < count; k++) {
        const at = (f.length * (k + 0.5)) / count;
        for (const h of [3.22, 6.24, 9.19]) {
          const p = (u, y, d) => f.P(u, y, d + 0.03);
          pane(out, { ...f, P: p }, at, y(h), 1.21, 1.84, {
            head: 'flat',
            level: Math.min(level, 2),
            panel: 'glass',
            frame: 'trim',
            field: glass,
            surround: ivory,
          });
        }
      }
      if (level > 1) band(out, f, 0, f.length, eave - 0.22, 0.2);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'base', site.outline, y(-2.7), y(0.04), lowStone, { top: false });
  nave(out, mesh, level);
  choir(out, mesh, level);
  front(out, level);
  bellTower(out, mesh, level);
  house(out, mesh, level);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
