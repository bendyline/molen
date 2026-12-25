/** The former customs house on the Royal Wharf as the Brunei Energy Hub: wings, street lobby, wharf entrance. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url))),
  B = P.basis,
  H = P.building;
export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.91, metallic: 0 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.18 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.48, metallic: 0 },
  door: { slot: 'door', graph: 'metal_painted', roughness: 0.8, metallic: 0.15 },
};
const colors = {
  wall: rgb('e6e0cf'),
  foundation: rgb('b9b7a9'),
  roof: rgb('cfcbbf'),
  trim: rgb('d3d0c4'),
  window: rgb('3d4d52'),
  door: rgb('6d6b61'),
};
/** Underside of the footings: open terrain falls to 5 m below the model datum on the river side. */
const footing = -6.1;
const panelTone = rgb('cfcbbc'),
  bandTone = rgb('d8d5c7'),
  grooveTone = rgb('a9a698'),
  canopyTone = rgb('d9d4c6'),
  bronze = rgb('a08b69'),
  turquoise = rgb('35abb0'),
  glassTone = rgb('42696a'),
  doorTone = rgb('26393a'),
  screenTone = rgb('1b2023'),
  signTone = rgb('3a4a4d');
function face(o, k, p, n, tint = colors[k]) {
  let a = normalFor(...p);
  if (n && a.reduce((s, v, i) => s + v * n[i], 0) < 0) {
    p = [...p].reverse();
    a = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, a, (q) => [q[0], q[1]], tint);
}
const at = (u, v, y) => [
    B.center[0] + B.U[0] * u + B.V[0] * v,
    y,
    B.center[1] + B.U[1] * u + B.V[1] * v,
  ];
const glyph = {
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [0, 0.5],
      [1, 0.5],
    ],
  ],
  C: [
    [
      [1, 1],
      [0, 1],
    ],
    [
      [0, 1],
      [0, 0],
    ],
    [
      [0, 0],
      [1, 0],
    ],
  ],
  U: [
    [
      [0, 1],
      [0, 0],
    ],
    [
      [0, 0],
      [1, 0],
    ],
    [
      [1, 0],
      [1, 1],
    ],
  ],
  S: [
    [
      [1, 1],
      [0, 1],
    ],
    [
      [0, 1],
      [0, 0.5],
    ],
    [
      [0, 0.5],
      [1, 0.5],
    ],
    [
      [1, 0.5],
      [1, 0],
    ],
    [
      [1, 0],
      [0, 0],
    ],
  ],
  T: [
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
  ],
  O: [
    [
      [0, 0],
      [1, 0],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [1, 1],
      [0, 1],
    ],
    [
      [0, 1],
      [0, 0],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 1],
      [0.5, 0.45],
    ],
    [
      [0.5, 0.45],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 0],
    ],
  ],
  E: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0, 0.5],
      [0.8, 0.5],
    ],
    [
      [0, 0],
      [1, 0],
    ],
  ],
  '.': [
    [
      [0.4, 0],
      [0.6, 0],
    ],
  ],
};
/** Half length and half depth of the mapped block in its own axes: u along it, v toward the river. */
const halfL = B.length / 2,
  halfD = B.depth / 2;
const W = P.wings,
  E = P.lobby,
  Q = P.wharfEntrance;
export const componentEvidence = [];
export const facadeEvidence = [];
/** A closed box in the axes of the building, without the sides named in `skip`. */
function block(o, k, [u0, u1], [v0, v1], [y0, y1], tint = colors[k], skip = '') {
  const c = (u, v, y) => at(u, v, y);
  const { U, V } = B;
  const sides = {
    w: [[c(u0, v0, y0), c(u0, v1, y0), c(u0, v1, y1), c(u0, v0, y1)], [-U[0], 0, -U[1]]],
    e: [[c(u1, v0, y0), c(u1, v1, y0), c(u1, v1, y1), c(u1, v0, y1)], [U[0], 0, U[1]]],
    n: [[c(u0, v0, y0), c(u1, v0, y0), c(u1, v0, y1), c(u0, v0, y1)], [-V[0], 0, -V[1]]],
    s: [[c(u0, v1, y0), c(u1, v1, y0), c(u1, v1, y1), c(u0, v1, y1)], [V[0], 0, V[1]]],
    b: [[c(u0, v0, y0), c(u1, v0, y0), c(u1, v1, y0), c(u0, v1, y0)], [0, -1, 0]],
    t: [[c(u0, v0, y1), c(u1, v0, y1), c(u1, v1, y1), c(u0, v1, y1)], [0, 1, 0]],
  };
  for (const [name, [points, normal]] of Object.entries(sides))
    if (!skip.includes(name)) face(o, k, points, normal, tint);
}
/** One long or short front as a plane: `a` runs along it, `y` up and `d` out of the wall. */
function front(side) {
  const long = side === 'street' || side === 'wharf';
  const sign = side === 'street' || side === 'west' ? -1 : 1;
  const point = (a, y, d) =>
    long ? at(a, sign * (halfD + d), y) : at(sign * (halfL + d), a, y);
  const axis = long ? B.V : B.U;
  return { point, normal: [axis[0] * sign, 0, axis[1] * sign] };
}
function pane(o, wall, slot, [a0, a1], [y0, y1], d, tint = colors[slot]) {
  const { point, normal } = wall;
  face(o, slot, [point(a0, y0, d), point(a1, y0, d), point(a1, y1, d), point(a0, y1, d)], normal, tint);
}
/** A part that stands out from a front; from far away only its face is drawn. */
function raised(o, wall, slot, [a0, a1], [y0, y1], d, lod, tint = colors[slot], back = 0) {
  pane(o, wall, slot, [a0, a1], [y0, y1], d, tint);
  if (lod < 2) return;
  const { point, normal } = wall;
  const along = [point(1, 0, 0), point(0, 0, 0)];
  const right = along[0].map((v, i) => v - along[1][i]);
  const quad = (points, n) => face(o, slot, points, n, tint);
  quad([point(a0, y1, d), point(a1, y1, d), point(a1, y1, back), point(a0, y1, back)], [0, 1, 0]);
  quad([point(a0, y0, d), point(a1, y0, d), point(a1, y0, back), point(a0, y0, back)], [0, -1, 0]);
  quad(
    [point(a1, y0, d), point(a1, y0, back), point(a1, y1, back), point(a1, y1, d)],
    right.map((v) => v + normal[0] * 0),
  );
  quad(
    [point(a0, y0, d), point(a0, y0, back), point(a0, y1, back), point(a0, y1, d)],
    right.map((v) => -v),
  );
}
/** The window that fills an upper bay: four panes wide, with a short row on top. */
function upperWindow(o, wall, center, half, lod) {
  const [low, high] = W.window;
  pane(o, wall, 'window', [center - half, center + half], [low, high], 0.03);
  if (lod === 0) return;
  const bar = lod === 1 ? 0.05 : 0.035;
  for (let i = 0; i <= 4; i++) {
    const a = center - half + (i * half) / 2;
    raised(o, wall, 'trim', [a - bar, a + bar], [low, high], 0.09, lod);
  }
  const rows = lod === 1 ? [W.windowRow] : [low + bar, W.windowRow, high - bar];
  for (const y of rows)
    raised(o, wall, 'trim', [center - half, center + half], [y - bar, y + bar], 0.075, lod);
}
/** A closed ground-floor bay: a strip window over boards and louvres, or a hooded door with slits. */
function lowerBay(o, wall, center, half, kind, lod) {
  const { strip, louvre, hood, slits } = W;
  if (kind === 'strip') {
    pane(o, wall, 'window', [center - half, center + half], strip, 0.03);
    if (lod > 0)
      for (const i of lod === 1 ? [2] : [1, 2, 3]) {
        const a = center - half + (i * half) / 2;
        raised(o, wall, 'trim', [a - 0.035, a + 0.035], strip, 0.08, lod);
      }
    raised(o, wall, 'wall', [center - half, center + half], [strip[1] + 0.05, strip[1] + 0.19], 0.13, lod);
    pane(o, wall, 'door', [center - half, center + half], louvre, 0.03);
    if (lod > 1)
      for (let i = 0; i < 4; i++) {
        const y = louvre[0] + ((i + 0.5) * (louvre[1] - louvre[0])) / 4;
        raised(o, wall, 'wall', [center - half, center + half], [y - 0.028, y + 0.028], 0.08, lod, panelTone);
      }
  } else {
    raised(o, wall, 'wall', [center - half, center + half], hood, 0.27, lod);
    for (const share of slits.places) {
      const a = center + (share - 0.5) * 2 * half;
      pane(o, wall, 'window', [a - slits.width / 2, a + slits.width / 2], slits.y, 0.03);
    }
  }
  if (lod < 3) return;
  const [low, high] = kind === 'strip' ? [louvre[1] + 0.03, strip[0] - 0.05] : [P.floor + 0.1, slits.y[0] - 0.1];
  for (let i = 1; i < 6; i++) {
    const a = center - half + (i * half) / 3;
    pane(o, wall, 'wall', [a - 0.012, a + 0.012], [low, high], 0.025, grooveTone);
  }
}
/** The bays of one front between pilasters, without the ones an entrance stands before. */
function wing(o, side, span, count, clear, kinds, lod) {
  const wall = front(side);
  const pitch = (2 * span) / count;
  const half = pitch / 2 - W.pilasterWidth / 2 - 0.07;
  for (let i = 0; i <= count; i++) {
    const a = -span + i * pitch;
    if (Math.abs(a) < clear) continue;
    const inset = i === 0 ? W.pilasterWidth / 2 : i === count ? -W.pilasterWidth / 2 : 0;
    if (lod > 0)
      raised(
        o,
        wall,
        'wall',
        [a + inset - W.pilasterWidth / 2, a + inset + W.pilasterWidth / 2],
        [-0.6, W.soffit],
        W.pilasterDepth,
        lod,
      );
  }
  if (lod === 0) {
    // From far away the windows of one wing join into one dark band under the roof.
    for (const [a0, a1] of clear ? [[-span, -clear], [clear, span]] : [[-span, span]]) {
      pane(o, wall, 'window', [a0 + 0.3, a1 - 0.3], W.window, 0.04);
      pane(o, wall, 'window', [a0 + 0.3, a1 - 0.3], [W.strip[0], W.strip[1]], 0.04);
    }
    return;
  }
  for (const [a0, a1] of clear ? [[-span, -clear], [clear, span]] : [[-span, span]])
    raised(o, wall, 'wall', [a0, a1], W.band, 0.15, lod, bandTone);
  for (let i = 0; i < count; i++) {
    const center = -span + (i + 0.5) * pitch;
    if (Math.abs(center) + half < clear) continue;
    upperWindow(o, wall, center, half, lod);
    // The bays are counted from the entrance outward, alike on both sides of it.
    const outward = Math.floor((Math.abs(center) - clear + pitch * 0.5) / pitch);
    lowerBay(o, wall, center, half, kinds[outward % kinds.length] === 'B' ? 'door' : 'strip', lod);
    facadeEvidence.push({ side, bay: i, center });
  }
}
/** An entrance box stands higher than the main roof: its plain rear wall shows from the other side. */
function rearWall(o, half, v, top, sign) {
  const low = W.soffit;
  face(
    o,
    'wall',
    [at(-half, v, low), at(half, v, low), at(half, v, top), at(-half, v, top)],
    [sign * B.V[0], 0, sign * B.V[1]],
  );
}
/** The glass street lobby with its bronze portal, dark screen and four turquoise panels. */
function streetLobby(o, lod) {
  const wall = front('street');
  const { half, depth, top } = E;
  const v = [-halfD - depth, -halfD + 0.4];
  const ground = P.floor + 0.03;
  block(o, 'foundation', [-half - 0.1, half + 0.1], [v[0] - 0.3, v[1]], [footing, ground]);
  block(o, 'window', [-half, half], v, [ground, top], glassTone, 'sbt');
  block(o, 'trim', [-half - 0.04, half + 0.04], [v[0] - 0.04, v[1]], [top, top + 0.1], bronze);
  rearWall(o, half, v[1], top, 1);
  const bar = (a, y, d = 0.07, tint = bronze) => raised(o, wall, 'trim', a, y, depth + d, lod, tint, depth);
  for (const [a0, a1] of E.panels) bar([a0, a1], [P.floor + 0.3, top + 0.02], 0.16, turquoise);
  pane(o, wall, 'window', E.screen.a, E.screen.y, depth + 0.24, screenTone);
  if (lod > 0) {
    const thin = lod === 1 ? 0.06 : 0.04;
    for (const y of E.rails)
      for (const s of [-1, 1]) {
        const ends = [s * E.portal[0], s * half].sort((a, b) => a - b);
        bar(ends, [y - thin, y + thin], 0.06);
        const inner = [s * E.frame[1], s * E.portal[0]].sort((a, b) => a - b);
        bar(inner, [y - thin, y + thin], 0.06);
      }
    for (const a of E.posts) for (const s of [-1, 1]) bar([s * a - thin, s * a + thin], [ground, top], 0.08);
  }
  for (const s of [-1, 1]) {
    const pair = ([a, b]) => [s * a, s * b].sort((p, q) => p - q);
    bar(pair(E.portal), [ground, E.canopy.y[0]], 0.5);
    bar(pair(E.frame), [ground, E.canopy.y[0]], 0.34);
    bar(pair(E.door), [ground, E.doorTop], 0.3);
  }
  bar([-E.portal[1], E.portal[1]], [E.canopy.y[0] - 0.34, E.canopy.y[0]], 0.46);
  bar([-E.frame[1], E.frame[1]], [E.screen.y[0] - 0.36, E.screen.y[0]], 0.36);
  bar([-E.door[1], E.door[1]], [E.doorTop - 0.3, E.doorTop], 0.32);
  pane(o, wall, 'window', [-E.door[0], E.door[0]], [ground, E.doorTop - 0.3], depth + 0.03, doorTone);
  if (lod > 1) bar([-0.03, 0.03], [ground, E.doorTop - 0.3], 0.09);
  block(
    o,
    'roof',
    [-E.canopy.half, E.canopy.half],
    [-halfD - depth - E.canopy.reach, -halfD + 1.2],
    E.canopy.y,
    canopyTone,
  );
  componentEvidence.push('street lobby: glass, bronze portal, screen, four panels, canopy');
}
/** The entrance on the wharf: a deep box of two storeys under two wide flat canopies. */
function wharfEntrance(o, lod) {
  const wall = front('wharf');
  const { half, depth, lower, upper, canopyHalf, reach } = Q;
  const ground = P.floor + 0.03;
  const v = [halfD - 0.2, halfD + depth];
  block(o, 'foundation', [-half - 0.3, half + 0.3], [v[0], v[1] + 0.3], [footing, ground]);
  block(o, 'window', [-half + 0.12, half - 0.12], [v[0], v[1] - 0.12], [ground, upper[0]], glassTone, 'nbt');
  block(o, 'wall', [-half, half], v, [lower[1], upper[0]], colors.wall, 'nbt');
  rearWall(o, half, v[0], upper[0], -1);
  block(o, 'roof', [-canopyHalf, canopyHalf], [halfD - 0.2, halfD + reach], lower, canopyTone);
  block(o, 'roof', [-canopyHalf, canopyHalf], [halfD - 1.2, halfD + reach], upper, canopyTone);
  for (const s of [-1, 1]) {
    const sides = (a, b) => [s * a, s * b].sort((p, q) => p - q);
    // The wall beside the wing and the pier at the outer corner of the open ground floor.
    block(o, 'wall', sides(half - 0.3, half), [v[0], halfD + 1], [ground, lower[0]], colors.wall, 'nt');
    block(o, 'wall', sides(half - 0.75, half), [v[1] - 0.95, v[1]], [ground, lower[0]], colors.wall, 't');
    const edge = s * (half + 0.03);
    const [a, b] = [halfD + 2.3, v[1] - 0.35];
    const y = Q.glass;
    face(o, 'window', [at(edge, a, y[0]), at(edge, b, y[0]), at(edge, b, y[1]), at(edge, a, y[1])], [
      s * B.U[0],
      0,
      s * B.U[1],
    ]);
    if (lod > 1)
      for (const t of [0, 1 / 3, 2 / 3, 1]) {
        const c = a + (b - a) * t;
        block(o, 'trim', sides(half, half + 0.08), [c - 0.035, c + 0.035], y, bronze, 'bt');
      }
  }
  pane(o, wall, 'window', [-half + 0.4, half - 0.4], Q.glass, depth + 0.03);
  const thin = lod === 1 ? 0.06 : 0.04;
  if (lod > 0) {
    const steps = [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75];
    for (const t of steps) {
      const a = t * (half - 0.4);
      raised(o, wall, 'trim', [a - thin, a + thin], Q.glass, depth + 0.09, lod, bronze, depth);
      raised(o, wall, 'trim', [a - thin, a + thin], [ground, lower[0]], depth, lod, bronze, depth - 0.12);
    }
    const mid = (Q.glass[0] + Q.glass[1]) / 2;
    raised(o, wall, 'trim', [-half + 0.4, half - 0.4], [mid - thin, mid + thin], depth + 0.08, lod, bronze, depth);
    raised(o, wall, 'trim', [-half + 0.75, half - 0.75], [E.doorTop, E.doorTop + 0.12], depth, lod, bronze, depth - 0.12);
  }
  pane(o, wall, 'window', [-1.4, 1.4], [ground, E.doorTop], depth - 0.08, doorTone);
  componentEvidence.push('wharf entrance: deep two-storey box, corner piers, two canopies');
}
/** Plain letters of the old customs sign, on the wall above the lower wharf canopy. */
function sign(o, lod) {
  if (lod < 2) return;
  const h = P.signs.letterHeight,
    w = h * 0.62,
    advance = w * 1.35,
    { text } = P.signs,
    start = (-(text.length - 1) * advance - w) / 2;
  const stroke = 0.055;
  const depth = halfD + Q.depth + 0.07;
  for (let i = 0; i < text.length; i++)
    for (const [a, b] of glyph[text[i]] ?? []) {
      const point = (p) => at(start + i * advance + p[0] * w, depth, Q.signBase + p[1] * h);
      beam(o, 'door', point(a), point(b), stroke, 0.05, signTone);
    }
}
export function buildHouse(o, _f, lod = 3) {
  componentEvidence.length = 0;
  facadeEvidence.length = 0;
  const u = [-halfL, halfL],
    v = [-halfD, halfD];
  block(o, 'foundation', u, v, [footing, P.floor], colors.foundation, 't');
  block(o, 'wall', u, v, [P.floor, W.soffit], colors.wall, 'bt');
  block(
    o,
    'roof',
    [-halfL - W.endReach, halfL + W.endReach],
    [-halfD - W.reach, halfD + W.reach],
    [W.soffit, W.roofTop],
  );
  componentEvidence.push('mapped block of two storeys under a wide flat roof');
  wing(o, 'street', halfL, H.longFacadeBays, E.half, W.streetBays, lod);
  wing(o, 'wharf', halfL, H.longFacadeBays, Q.half, W.wharfBays, lod);
  for (const side of ['west', 'east']) wing(o, side, halfD, 3, 0, 'ABA', lod);
  streetLobby(o, lod);
  wharfEntrance(o, lod);
  sign(o, lod);
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/w8/w8c/brunei_energy_hub',
  camera = [120, 65, 115],
  look = [0, 4, 0];
export const houseModel = {
  key: P.model,
  id: P.model,
  title: 'Brunei Energy Hub — former Royal Customs House',
  wikidataId: 'Q115946015',
  cell: 'w8/w8c',
  category: 'museum',
  recipe: 'house-model.mjs',
  surfaces,
  build: buildHouse,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  progressLedger: 'qualla-002.PROGRESS.md',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  groundContactBasis: P.sectionBasis,
  brief:
    'The former Royal Customs and Excise building on the Royal Wharf as the Brunei Energy Hub of 2022 and 2023: a long cream block of two storeys with pilasters, bay-wide windows upstairs, closed panels below and a wide flat roof; a street lobby of glass in bronze frames with a dark screen and four turquoise panels; and a deep entrance box under two canopies on the wharf.',
  camera,
  lookAt: look,
  portableGroundY: P.floor - 0.36,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    far: 5000,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['stucco', 'concrete_plain', 'metal_painted'],
  qaCameras: [
    { name: 'long-river-front-and-wharf-entrance', position: camera, lookAt: look },
    { name: 'wharf-entrance-under-two-canopies', position: [21, 6.5, 33], lookAt: [0, 4.4, 9] },
    { name: 'street-front-with-lobby-and-panels', position: [-14, 5, -42], lookAt: [0, 4.6, -6] },
    { name: 'wing-bays-along-the-wharf-walk', position: [-36, 2.6, 16], lookAt: [-16, 4.1, 5.5] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `whole-brunei-customs-${reviewLod}`,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `${root}/models/house-model.mjs`,
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.35,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.14, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.06, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    'Original procedural geometry under the repository license. Mapped outline from OpenStreetMap under ODbL. The photographs of Pangalau (Wikimedia Commons, CC BY-SA 4.0) were read for form and color; no photograph, logo or lettering of the panels is copied.',
};
