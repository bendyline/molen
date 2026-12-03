import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.94 },
  screen: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
};
const ash = rgb('b4ae9e');
const lime = rgb('e0d6c2');
const shell = rgb('c9bda7');
const pink = rgb('ae688d');
const orange = rgb('b65e37');
const ochre = rgb('baa16a');
const tile = rgb('966d53');
const frame = rgb('726b60');
const panel = rgb('7a746b');
const glass = rgb('829297');
const door = rgb('5b5045');
const pool = rgb('657d74');

const {
  floor,
  frame: { origin, along, length },
} = site;
const street = facade(origin, along);
const at = (u, d) => {
  const [x, , z] = street.P(u, 0, d);
  return [x, z];
};
const toFrame = ([x, z]) => {
  const dx = x - origin[0],
    dz = z - origin[1];
  return [dx * along[0] + dz * along[1], dx * street.normal[0] + dz * street.normal[1]];
};
const outline = site.outline.map(toFrame);
const facadeStripes = [
  { range: [0, 6.32], wall: 8.0, deck: 6.53 },
  { range: [6.32, 20.12], wall: 10.14, deck: 7.36 },
  { range: [20.12, length], wall: 6.91, deck: 5.63 },
];

function clipWidth(ring, u, keep) {
  const next = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const insideA = (a[0] - u) * keep >= -0.00001;
    const insideB = (b[0] - u) * keep >= -0.00001;
    if (insideA) next.push(a);
    if (insideA !== insideB) next.push([u, a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])]);
  }
  return next;
}

function flat(out, slot, f, left, right, bottom, top, depth, color) {
  if (right - left < 0.0001 || top - bottom < 0.0001) return;
  quad4(
    out,
    slot,
    f.P(left, bottom, depth),
    f.P(right, bottom, depth),
    f.P(right, top, depth),
    f.P(left, top, depth),
    color,
  );
}

const windowAt = (u0, u1, y0, y1, columns = 1, rows = 1, slot = 'glass', projecting = false) => ({
  u0,
  u1,
  y0,
  y1,
  columns,
  rows,
  slot,
  projecting,
});
const streetOpenings = [
  [windowAt(0.25, 6.31, 0.38, 3.05, 8, 2, 'wood'), windowAt(3.75, 5.07, 4.66, 6.1, 5, 3)],
  [
    windowAt(7.22, 8.74, 0.34, 3.03, 1, 1, 'wood'),
    windowAt(7.25, 8.65, 4.67, 6.1, 5, 4),
    windowAt(9.52, 10.12, 4.02, 4.58, 2, 2),
    windowAt(12.84, 16.11, 2.96, 5.97, 11, 10, 'glass', true),
  ],
  [
    windowAt(20.32, 21.16, 1.31, 2.27, 4, 1),
    windowAt(21.44, 22.57, 0.13, 2.21, 1, 1, 'wood'),
    windowAt(20.7, 22.06, 4, 5.46, 5, 4),
    windowAt(24.87, 26.06, 1.4, 2.66, 6, 1),
    windowAt(29.1, 30.36, 1.4, 2.66, 6, 1),
  ],
];

function inset(out, f, item, level) {
  const { u0, u1, y0, y1, columns, rows, slot, projecting } = item;
  const lower = floor + y0,
    upper = floor + y1;
  const back = projecting ? -0.08 : -0.21;
  const depth = projecting ? 0.22 : 0.021;
  const trim = projecting ? 0.11 : 0.045;
  flat(
    out,
    slot === 'glass' ? 'screen' : slot,
    f,
    u0,
    u1,
    lower,
    upper,
    back,
    slot === 'glass' ? glass : door,
  );
  for (const u of [u0, u1])
    fbox(out, 'screen', f, u - trim, u + trim, lower, upper, back, depth, frame);
  for (const y of [lower, upper])
    fbox(out, 'screen', f, u0, u1, y - trim, y + trim, back, depth, frame);
  if (level < 2) return;
  const cols = Math.min(columns, level === 3 ? 12 : 5),
    bands = Math.min(rows, level === 3 ? 12 : 4);
  for (let c = 1; c < cols; c++) {
    const u = u0 + ((u1 - u0) * c) / cols;
    fbox(out, 'screen', f, u - 0.021, u + 0.021, lower, upper, back, depth - 0.015, frame);
  }
  for (let r = 1; r < bands; r++) {
    const y = lower + ((upper - lower) * r) / bands;
    fbox(out, 'screen', f, u0, u1, y - 0.021, y + 0.021, back, depth - 0.015, frame);
  }
  if (slot === 'wood' && u1 - u0 < 2)
    fbox(out, 'screen', f, u1 - 0.32, u1 - 0.1, lower + 1, lower + 1.035, back, depth, frame);
}

function facadeWithInsets(out, f, left, right, height, entries, color, level) {
  if (!entries.length || level === 0) {
    fbox(out, 'stucco', f, left, right, floor - 1.18, floor + height, -0.23, 0, color);
    return;
  }
  const grades = [
    -1.18,
    ...new Set(entries.flatMap((o) => [o.y0, o.y1]).sort((a, b) => a - b)),
    height,
  ];
  for (let i = 1; i < grades.length; i++) {
    const lo = grades[i - 1],
      hi = grades[i];
    const present = entries.filter((o) => o.y0 <= lo && o.y1 >= hi).sort((a, b) => a.u0 - b.u0);
    let x = left;
    for (const hole of present) {
      if (hole.u0 - x > 0.001)
        fbox(out, 'stucco', f, x, hole.u0, floor + lo, floor + hi, -0.23, 0, color);
      x = hole.u1;
    }
    if (right - x > 0.001)
      fbox(out, 'stucco', f, x, right, floor + lo, floor + hi, -0.23, 0, color);
  }
  for (const opening of entries) inset(out, f, opening, level);
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const [
    i,
    {
      range: [lo, hi],
      wall,
      deck,
    },
  ] of facadeStripes.entries()) {
    const ring = clipWidth(clipWidth(outline, lo, 1), hi, -1).map(([u, d]) =>
      at(u, d * 0.984 - 0.12),
    );
    extrude(mesh, 'concrete', ring, floor + deck - 0.2, floor + deck, shell, {
      topSlot: 'tile',
      topColor: tile,
    });
    facadeWithInsets(out, street, lo, hi, wall, streetOpenings[i], ash, level);
  }
  // The garden elevation follows the measured returns, with its main opening in the deep bay.
  const ring = outwardRing(site.outline);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const f = wallFace(a, b),
      [u0, d0] = toFrame(a),
      [u1, d1] = toFrame(b);
    if (Math.abs(d0) < 0.03 && Math.abs(d1) < 0.03) continue;
    const depth = (d0 + d1) * 0.5,
      u = (u0 + u1) * 0.5;
    const garden = f.normal[0] * street.normal[0] + f.normal[1] * street.normal[1] < -0.85;
    const rooms = [];
    let h = u < 6.32 ? 8.02 : u < 20.12 ? 10.51 : 6.91;
    if (garden && depth < -17 && f.length > 6.5) {
      rooms.push(windowAt(0.66, f.length - 0.58, 3.38, 8.52, 2, 2));
      h = 10.55;
    } else if (garden && u > 20 && f.length > 10) {
      rooms.push(
        windowAt(1.19, 4.52, 3.21, 4.73, 3, 2),
        windowAt(5.17, 8.37, 3.23, 4.68, 3, 2),
        windowAt(1.33, 4.56, 5.06, 6.41, 3, 2),
        windowAt(7.3, 9.48, 5.03, 6.39, 3, 2),
      );
    } else if (garden && f.length > 4.3) {
      rooms.push(windowAt(0.82, f.length - 0.79, 3.44, 5.41, 3, 2));
    }
    facadeWithInsets(out, f, 0, f.length, h, rooms, lime, level);
  }
  for (const [u, a, b] of [
    [6.32, 6.53, 7.36],
    [20.12, 5.63, 7.36],
  ]) {
    const cross = facade(at(u, 0), street.normal);
    fbox(
      out,
      'stucco',
      cross,
      -13.15,
      -0.025,
      floor + a - 0.05,
      floor + b + 0.08,
      -0.12,
      0.12,
      lime,
    );
  }
  const planes = [
    [7.1, 19.72, 7.36, 10.39, -14.1, -13.87, pink],
    [7.16, 7.42, 7.36, 10.1, -14.1, -3.43, pink],
    [19.54, 19.83, 7.36, 10.27, -14.1, -7.0, lime],
    [11.5, 19.83, 7.36, 9.91, -6.99, -6.76, orange],
    [10.97, 11.45, 7.36, 10.61, -6.99, -5.86, lime],
    [0.53, 2.39, 6.52, 15.12, -5.64, -4.52, lime],
    [0.14, 4.0, 7.02, 8.91, -2.35, -2.15, ochre],
    [4.0, 4.22, 7.02, 8.91, -2.35, -0.25, orange],
  ];
  for (const [u0, u1, y0, y1, d0, d1, color] of planes)
    fbox(out, 'stucco', street, u0, u1, floor + y0, floor + y1, d0, d1, color);
  if (level > 0) {
    fbox(out, 'concrete', street, 23, 29.75, floor + 2.05, floor + 2.37, -19.7, -16.1, shell);
    const poolRing = [
      [26.02, -19.31],
      [29.56, -19.31],
      [29.56, -17.65],
      [26.02, -17.65],
    ].map(([u, d]) => at(u, d));
    const inner = [
      [26.18, -19.15],
      [29.4, -19.15],
      [29.4, -17.81],
      [26.18, -17.81],
    ].map(([u, d]) => at(u, d));
    extrude(mesh, 'concrete', poolRing, floor + 2.35, floor + 2.63, shell, { holes: [inner] });
    extrude(mesh, 'concrete', inner, floor + 2.37, floor + 2.42, pool);
  }
  if (level > 1) {
    fbox(out, 'screen', street, 7.1, 8.88, floor + 3.2, floor + 3.29, -0.05, 0.2, panel);
    fbox(out, 'screen', street, 21.34, 22.63, floor + 2.33, floor + 2.44, -0.06, 0.19, panel);
    for (let i = 0; i < 5; i++)
      fbox(
        out,
        'tile',
        street,
        8.15,
        9.16,
        floor + 6.9,
        floor + 7.38 - 0.085 * i,
        -3.7 - 0.27 * i,
        -3.43 - 0.27 * i,
        tile,
      );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
