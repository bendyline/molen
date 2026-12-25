/**
 * BD Bacatá, Bogotá. Two towers that step back floor by floor toward the rear: the South Tower of
 * stacked pale glass cubes with dark recessed floors between them and a full-height concrete wall end
 * on Calle 19, the lower North Tower, a slim volume between them and the shared podium.
 *
 * Plans and floor counts: city building layer of Bogotá (IDECA / UAECD, CC BY 4.0), moved by
 * [4.1, 3.0] m onto the OpenStreetMap outline. Heights: published tower heights and the rhythm of nine
 * floors a cube. +X looks toward Calle 19, -Z faces Carrera 5.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.81, metallic: 0 },
  frame: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.58, metallic: 0.17 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'pale printed tower glazing',
    roughness: 0.3,
    metallic: 0.15,
  },
  entry: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'shaded floors and shop fronts',
    roughness: 0.45,
    metallic: 0.08,
  },
};

const concrete = rgb('b9aea0'),
  joint = rgb('9f9486'),
  stone = rgb('c3bfb6'),
  band = rgb('e6e8e6'),
  rim = rgb('dedfdb'),
  deck = rgb('a8a49b'),
  tar = rgb('77766f');
const pale = [rgb('b9c6cc'), rgb('c4d0d5'), rgb('aebdc4'), rgb('bccad0')],
  clear = [rgb('6f8791'), rgb('7b929b'), rgb('657d88')],
  shade = rgb('38424a'),
  slot = rgb('2d353b');

export const footing = -4.2;
/** Roof level of the first cube and the step from cube to cube, meters. */
const first = 36.6,
  step = 28.6;
const south = { x: [10.6, 30.3], front: -33.4, wallEnd: -28.1, rears: [18.7, 8, -1.4, -7.6, -13.6, -19.1, -25.6] };
const northX = [-36.4, -13.9];
const wholeBase = [
  [-36.4, -26.17], [32.5, -36.24], [32.41, -24.65], [28.45, -24.65],
  [28.39, -14.0], [32.34, -14.0], [32.07, 19.3], [23.9, 19.6],
  [23.85, 26.8], [8.01, 27.1], [8.16, -7.26], [-12.78, -7.02],
  [-12.74, 28.36], [-36.63, 28.45],
];
const box4 = ([x0, x1], z0, z1) => outwardRing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
/** The four walls of a rectangle: front (-Z), rear (+Z), Calle 19 side (+X), north side (-X). */
function sides([x0, x1], z0, z1) {
  return {
    front: wallFace([x1, z0], [x0, z0]),
    rear: wallFace([x0, z1], [x1, z1]),
    street: wallFace([x1, z1], [x1, z0]),
    north: wallFace([x0, z0], [x0, z1]),
  };
}
const plane = (out, name, F, a, b, lo, hi, d, color) =>
  quad4(out, name, F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d), color);

/** Curtain wall: a white floor edge under a row of panes on every floor, all in one plane. */
function curtain(out, F, u0, u1, y0, y1, d, detail, { floor = 3.2, bay = 1.7, panes = pale, edge = 0.62 } = {}) {
  if (u1 - u0 < 0.4) return;
  if (detail === 'skyline') return plane(out, 'glass', F, u0, u1, y0, y1, d, panes[0]);
  const far = detail === 'district',
    rows = Math.max(1, Math.round((y1 - y0) / (far ? floor * 2 : floor))),
    h = (y1 - y0) / rows,
    line = far ? edge * 1.5 : edge,
    n = far ? 1 : Math.max(1, Math.round((u1 - u0) / bay));
  for (let j = 0; j < rows; j++) {
    const y = y0 + j * h;
    plane(out, 'frame', F, u0, u1, y, y + line, d, band);
    for (let i = 0; i < n; i++) {
      const a = u0 + ((u1 - u0) * i) / n,
        b = u0 + ((u1 - u0) * (i + 1)) / n;
      plane(out, 'glass', F, a, b, y + line, y + h, d, panes[(i * 3 + j * 2 + ((i * j) % 3)) % panes.length]);
    }
  }
}
/** Pale glass skin hung in front of the dark core, closed at its edges. */
function skin(out, F, u0, u1, y0, y1, detail, options = {}) {
  const d = options.d ?? 0.45;
  curtain(out, F, u0, u1, y0, y1, d, detail, options);
  quad4(out, 'frame', F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, d), F.P(u0, y0, d), rim);
  quad4(out, 'frame', F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), rim);
  if (detail === 'skyline') return;
  quad4(out, 'frame', F.P(u0, y0, 0), F.P(u0, y0, d), F.P(u0, y1, d), F.P(u0, y1, 0), rim);
  quad4(out, 'frame', F.P(u1, y0, d), F.P(u1, y0, 0), F.P(u1, y1, 0), F.P(u1, y1, d), rim);
}
/** White rim round an open terrace between two tiers. */
function terrace(out, [x0, x1], z0, z1, y, detail, high = 1.05) {
  if (detail === 'skyline') return;
  for (const [a, b] of [[[x0, z0], [x0, z1]], [[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]]]) {
    const F = wallFace(a, b);
    fbox(out, 'frame', F, 0, F.length, y - 0.5, y + high, -0.35, 0.06, rim);
  }
}

function southTower(out, detail) {
  const { x, front, wallEnd, rears } = south,
    [x0, x1] = x;
  let floorY = 0;
  rears.forEach((rear, i) => {
    const top = first + step * i;
    extrude(out, 'entry', box4(x, front, rear), i ? floorY - 0.02 : footing, top, shade, {
      topSlot: 'roof',
      topColor: deck,
    });
    const S = sides(x, front, rear),
      depth = rear - front,
      lo = first - step + step * i,
      hi = lo + 25.6;
    // Calle 19: the glass begins behind the concrete wall end and a narrow clear strip.
    skin(out, S.street, 0.3, rear - wallEnd - 1.9, lo, hi, detail);
    skin(out, S.front, 0.75, x1 - x0 - 0.75, lo, hi, detail);
    if (i > 0) skin(out, S.north, wallEnd - front + 1.9, depth - 0.3, lo, hi, detail);
    skin(out, S.rear, 0.6, x1 - x0 - 0.6, lo, hi, detail);
    if (detail !== 'skyline')
      for (const F of [S.street, S.north]) {
        const [a, b] = F === S.street ? [rear - wallEnd - 1.9, rear - wallEnd] : [wallEnd - front, wallEnd - front + 1.9];
        if (F === S.street || i > 0) curtain(out, F, a, b, lo, top, 0.05, detail, { panes: clear, bay: 1.9, edge: 0.3 });
      }
    if (i < rears.length - 1) terrace(out, x, rears[i + 1], rear, top, detail);
    floorY = top;
  });
  // Raw concrete wall ends, full height, with the roof slab between them.
  const crown = 216;
  for (const [a, b] of [[x1 - 0.7, x1 + 0.45], [x0 - 0.45, x0 + 0.7]]) {
    const ring = box4([a, b], front - 0.2, wallEnd);
    extrude(out, 'wall', ring, footing, crown, concrete);
    if (detail !== 'master') continue;
    const F = a > x0 + 1 ? wallFace([b, wallEnd], [b, front - 0.2]) : wallFace([a, front - 0.2], [a, wallEnd]);
    for (let y = 5; y < crown - 2; y += 3.18) plane(out, 'wall', F, 0, F.length, y, y + 0.16, 0.035, joint);
  }
  extrude(out, 'entry', box4([x0 + 0.7, x1 - 0.7], front + 0.3, wallEnd - 0.2), floorY - 0.05, crown - 1.3, slot);
  extrude(out, 'wall', box4([x0 + 0.7, x1 - 0.7], front - 0.2, wallEnd), crown - 1.3, crown, concrete, {
    bottom: true,
    topSlot: 'roof',
    topColor: deck,
  });
  // Lift and stair block behind the tower.
  extrude(out, 'wall', box4([9.6, 24.2], south.rears[0], 24.4), footing, 30, stone, { topSlot: 'roof', topColor: deck });
}

function northTower(out, detail) {
  // [x range, front, rear, roof, base of the tier]; floor counts 17, 24, 38 and 55.
  const [x0, x1] = northX;
  const tiers = [
    [[x0, x1], -25.9, 24.4, 50.5, footing],
    [[x0, -22.9], -25.9, 17.4, 71.5, 50.4],
    [[-22.9, x1], -25.9, 9.1, 71.5, 50.4],
    [[x0, -27.4], -8.3, 0.6, 113.5, 71.4],
    [[x0, x1], -25.9, -8.2, 164.5, 71.4],
  ];
  for (const [x, front, rear, top, low] of tiers) {
    extrude(out, 'entry', box4(x, front, rear), low, top, shade, { topSlot: 'roof', topColor: top === 71.5 ? tar : deck });
    const S = sides(x, front, rear),
      w = x[1] - x[0],
      lo = Math.max(low, 15.6) + 0.6;
    const o = { panes: pale, floor: 3.02, d: 0.35 };
    if (x[0] === x0) skin(out, S.north, 0.3, rear - front - 0.3, lo, top - 0.9, detail, o);
    if (x[1] === x1) skin(out, S.street, 0.3, rear - front - 0.3, lo, top - 0.9, detail, o);
    skin(out, S.rear, 0.4, w - 0.4, lo, top - 0.9, detail, o);
    if (detail !== 'skyline' && top !== 164.5) terrace(out, x, Math.min(rear - 3, 9), rear, top, detail);
  }
  // Carrera 5: glass boxes three cubes high under open balconies.
  const F = sides(northX, -25.9, 0).front,
    w = x1 - x0;
  const boxes = [[16.4, 41], [44, 68.6], [71.6, 96.2]];
  for (const [lo, hi] of boxes) skin(out, F, 0.6, w - 0.6, lo, hi, detail, { d: 1.5 });
  balconies(out, F, 0.4, w - 0.4, 99.2, 162, detail);
  extrude(out, 'frame', box4([x0 - 0.3, x1 + 0.3], -26.2, -7.9), 164.5, 167, rim, { topSlot: 'roof', topColor: stone });
}
/** Open floors: dark glass behind projecting slabs. */
function balconies(out, F, u0, u1, y0, y1, detail) {
  if (detail === 'skyline') return;
  const n = Math.round((y1 - y0) / (detail === 'district' ? 9.06 : 3.02)),
    h = (y1 - y0) / n;
  for (let i = 0; i <= n; i++) fbox(out, 'frame', F, u0, u1, y0 + i * h - 0.14, y0 + i * h + 0.14, 0, 1.3, rim, { bottom: true });
  if (detail !== 'master') return;
  for (let i = 0; i < n; i++) plane(out, 'glass', F, u0, u1, y0 + i * h + 0.14, y0 + i * h + 1.15, 1.25, clear[i % 3]);
}

function middle(out, detail) {
  const x = [-13.9, -5.4],
    [front, rear, top] = [-29.3, -7, 138];
  extrude(out, 'entry', box4(x, front, rear), footing, top, shade, { topSlot: 'roof', topColor: deck });
  const S = sides(x, front, rear);
  skin(out, S.front, 0.3, 8.2, 16.4, 68.6, detail, { d: 0.9 });
  balconies(out, S.front, 0.1, 8.4, 71.6, 135.6, detail);
  skin(out, S.street, 0.3, rear - front - 0.3, 16.4, top - 1, detail, { d: 0.35, floor: 3.02 });
  skin(out, S.rear, 0.3, 8.2, 16.4, top - 1, detail, { d: 0.35, floor: 3.02 });
  if (detail !== 'skyline') curtain(out, S.north, 0.2, -25.9 - front, 16.4, top - 1, 0.05, detail, { panes: clear, bay: 1.7 });
}

function podium(out, detail) {
  extrude(out, 'podium', outwardRing(wholeBase), footing, 0.1, stone);
  // Street floor under the whole front, with shop windows.
  const line = [[-36.4, -26.17], [32.5, -36.24]],
    at = (x) => -26.17 - ((x + 36.4) * 10.07) / 68.9;
  extrude(out, 'wall', outwardRing([...line.slice(1), [32.41, -24.65], [30.4, -24.65], [30.4, -8], [-36.6, -8], [-36.6, at(-36.6)]]), 0.05, 4.84, stone);
  // Five floors between and in front of the towers, up to the South Tower.
  extrude(out, 'wall', outwardRing([[-36.6, at(-36.6)], [10.2, at(10.2)], [10.2, -7.3], [-13.4, -7.3], [-13.4, 28.4], [-36.6, 28.4]]), 4.8, 15.4, stone, {
    topSlot: 'roof',
    topColor: tar,
  });
  extrude(out, 'wall', box4([-36.6, -13.4], -8.2, 28.4), 0.05, 4.84, stone, { top: false });
  // Two low floors beside Calle 19.
  extrude(out, 'wall', box4([30.3, 32.1], -14, 19.2), footing, 7.2, stone, { topSlot: 'roof', topColor: deck });
  const F = wallFace(line[1], line[0]),
    L = F.length;
  if (detail === 'skyline') {
    plane(out, 'entry', F, 0.5, L - 0.5, 0.3, 4.2, 0.05, slot);
    plane(out, 'glass', F, 22.8, L - 0.6, 6, 14.4, 0.05, pale[0]);
  } else {
    const n = detail === 'master' ? 24 : 12;
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((k) => 0.6 + ((L - 1.2) * k) / n);
      plane(out, 'entry', F, a + 0.35, b - 0.35, 0.15, 3.7, 0.05, i % 4 === 1 ? clear[0] : slot);
    }
    fbox(out, 'frame', F, 0.2, L - 0.2, 4.1, 4.5, 0, 1.1, rim, { bottom: true });
    curtain(out, F, 22.9, L - 0.6, 5.4, 14.9, 0.06, detail, { floor: 3.17, bay: 2.3, panes: clear, edge: 0.5 });
    // Glass guard over the street floor in front of the South Tower.
    fbox(out, 'glass', F, 0.3, 22, 4.84, 5.9, -0.4, -0.32, clear[1]);
  }
  const C = wallFace([32.41, -24.65], [32.5, -36.24]);
  plane(out, 'entry', C, 0.5, C.length - 0.5, 0.15, 3.7, 0.05, clear[0]);
  const G = wallFace([32.1, 19.2], [32.1, -14]);
  plane(out, 'entry', G, 0.6, G.length - 0.6, 0.15, 3.4, 0.05, slot);
  plane(out, 'glass', G, 0.6, G.length - 0.6, 4.1, 6.7, 0.05, clear[1]);
  // Glass roof over the court between the towers.
  const [a, b, c, d] = [-13.9, 10.6, -7.3, 17.2],
    n = detail === 'master' ? 6 : detail === 'district' ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const [z0, z1] = [i, i + 1].map((k) => c + ((d - c) * k) / n);
    fbox(out, 'frame', wallFace([a, z1], [b, z1]), 0, b - a, 14.6, 15.25, -0.35, 0, tar, { bottom: true });
    quad4(out, 'glass', [a, 15, z1 - 0.35], [b, 15, z1 - 0.35], [b, 15, z0], [a, 15, z0], clear[1 + (i % 2)]);
  }
}

function build(out, detail) {
  podium(out, detail);
  southTower(out, detail);
  middle(out, detail);
  northTower(out, detail);
}
const options = (maxTriangles) => ({ grade: 0, maxTriangles });
export const buildModel = outward((out) => build(out, 'master'), options(16000));
export const buildDistrict = outward((out) => build(out, 'district'), options(4000));
export const buildSkyline = outward((out) => build(out, 'skyline'), options(1000));
