import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.91 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'membrane', roughness: 0.83 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.66 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.89 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
};
const C = {
  brick: rgb('a56450'),
  brickShade: rgb('855646'),
  lime: rgb('e1dbcc'),
  panels: rgb('bfbfb4'),
  frieze: rgb('b5ac9b'),
  cornice: rgb('e2d9c4'),
  stone: rgb('d4c8b2'),
  ceiling: rgb('dedbd0'),
  slate: rgb('575450'),
  shallowRoof: rgb('92918a'),
  porch: rgb('ac7760'),
  wood: rgb('4c5b46'),
  brown: rgb('684e3f'),
  archShade: rgb('d5d1c6'),
  glass: rgb('54616b'),
};
const axis = site.axes;
const orient = ([x, h, z]) => [x * axis.u[0] + z * axis.v[0], h, x * axis.u[1] + z * axis.v[1]];
const wrapped = (out) => ({
  addQuad(s, m, p, n, uv, c) {
    out.addQuad(s, m, p.map(orient), orient(n), uv, c);
  },
  addTriangle(s, m, p, n, uv, c) {
    out.addTriangle(s, m, p.map(orient), orient(n), uv, c);
  },
});
const box = (out, m, a, b, low, high, l, r, c, base) =>
  abox(out, m, [a, low, l], [b, high, r], c, { bottom: base ?? false });
const trim = (out, F, left, right, low, high, d0, d1) =>
  fbox(out, 'plaster', F, left, right, low, high, d0, d1, C.lime);

function face(out, F, u0, u1, y0, y1, c, depth = 0, slot = 'brick') {
  if (u1 - u0 > 0.001 && y1 - y0 > 0.001)
    quad4(
      out,
      slot,
      F.P(u0, y0, depth),
      F.P(u1, y0, depth),
      F.P(u1, y1, depth),
      F.P(u0, y1, depth),
      c,
    );
}
function pane(out, F, a, b, lo, hi, lod, shutters, pediment = false) {
  const depth = -0.1;
  const points = [F.P(a, lo, depth), F.P(b, lo, depth), F.P(b, hi, depth), F.P(a, hi, depth)];
  out.addQuad(
    'glass',
    'metric:uv',
    points,
    [F.normal[0], 0, F.normal[1]],
    [
      [0.11, 0.15],
      [0.89, 0.15],
      [0.89, 0.85],
      [0.11, 0.85],
    ],
    C.glass,
  );
  trim(out, F, a - 0.065, a + 0.025, lo, hi, -0.105, 0.035);
  trim(out, F, b - 0.025, b + 0.065, lo, hi, -0.105, 0.035);
  trim(out, F, a - 0.085, b + 0.085, lo - 0.065, lo + 0.035, -0.105, 0.105);
  trim(out, F, a - 0.075, b + 0.075, hi - 0.035, hi + 0.06, -0.105, 0.048);
  if (lod >= 2) {
    for (const fraction of [0.33, 0.67])
      trim(
        out,
        F,
        a,
        b,
        lo + (hi - lo) * fraction,
        lo + (hi - lo) * fraction + 0.032,
        depth + 0.004,
        depth + 0.017,
      );
    trim(
      out,
      F,
      (a + b) * 0.5 - 0.014,
      (a + b) * 0.5 + 0.014,
      lo,
      hi,
      depth + 0.007,
      depth + 0.019,
    );
  }
  if (shutters) {
    fbox(out, 'wood', F, a - 0.39, a - 0.1, lo + 0.01, hi, 0.014, 0.071, C.wood);
    fbox(out, 'wood', F, b + 0.1, b + 0.39, lo + 0.01, hi, 0.014, 0.071, C.wood);
  }
  if (pediment) {
    trim(out, F, a - 0.17, b + 0.17, hi + 0.075, hi + 0.159, -0.01, 0.135);
    tri(
      out,
      'plaster',
      F.P(a - 0.15, hi + 0.16, 0.105),
      F.P(b + 0.15, hi + 0.16, 0.105),
      F.P((a + b) / 2, hi + 0.37, 0.105),
      C.lime,
    );
  }
}
function brickWall(out, F, bottom, top, rows, lod, c = C.brick) {
  let bottomBand = bottom;
  for (const row of lod === 0 ? [] : rows) {
    const { lo, hi, centres, width, shutters = true, pediment = false } = row;
    face(out, F, 0, F.length, bottomBand, lo, c);
    let edge = 0;
    for (const centre of centres) {
      const [a, b] = [centre - width / 2, centre + width / 2];
      face(out, F, edge, a, lo, hi, c);
      pane(out, F, a, b, lo, hi, lod, shutters, pediment);
      edge = b;
    }
    face(out, F, edge, F.length, lo, hi, c);
    bottomBand = hi;
  }
  face(out, F, 0, F.length, bottomBand, top, c);
}
function door(out, F, a, b, lo, hi, lod, hasGlass = false) {
  fbox(out, 'wood', F, a, b, lo, hi, -0.13, -0.105, C.wood);
  trim(out, F, a - 0.078, a + 0.045, lo, hi + 0.021, -0.133, 0.061);
  trim(out, F, b - 0.045, b + 0.078, lo, hi + 0.021, -0.133, 0.061);
  trim(out, F, a - 0.09, b + 0.09, hi - 0.035, hi + 0.094, -0.133, 0.074);
  if (lod > 1) {
    const middle = (a + b) * 0.5;
    fbox(
      out,
      'wood',
      F,
      middle - 0.012,
      middle + 0.01,
      lo + 0.02,
      hi - 0.029,
      -0.114,
      -0.094,
      C.wood,
    );
    for (const center of [(a + middle) / 2, (middle + b) / 2]) {
      for (const factor of [0.13, 0.43, 0.78]) {
        const h = lo + (hi - lo) * factor;
        if (hasGlass && factor > 0.7)
          pane(out, F, center - 0.17, center + 0.17, h - 0.22, h + 0.35, 1, false);
        else
          fbox(
            out,
            'wood',
            F,
            center - 0.204,
            center + 0.204,
            h - 0.16,
            h + 0.2,
            -0.105,
            -0.083,
            C.wood,
          );
      }
    }
  }
}

const { join, deckSections, passage } = site;
const inner = (z) => 2.505 + (z - join.frontNorth) * 0.00672;
const apronInner = (z) => Math.max(inner(z), z < -13.252 ? 3.67 : 0);
const outer = (z) => 5.602 + (z - join.zNorth) * 0.00865;
const back = (z) => -2.686 + (z - join.frontNorth) * 0.00691;
const roofAt = (z) =>
  join.northRoof +
  ((join.southRoof - join.northRoof) * (z - join.zNorth)) / (join.zSouth - join.zNorth);
const yOffset = (z) => roofAt(z) - floorAt(z);
function floorAt(z) {
  const i = deckSections.findIndex((p) => p[0] > z);
  if (i < 0) return deckSections.at(-1)[1];
  if (!i) return deckSections[0][1];
  const [z0, y0] = deckSections[i - 1],
    [z1, y1] = deckSections[i];
  return y0 + ((y1 - y0) * (z - z0)) / (z1 - z0);
}
const stackColor = rgb('925c46'),
  walkColor = rgb('a1755f'),
  deckColor = rgb('a59b8c'),
  panel = rgb('707b60');

function band(out, slot, left, right, z0, z1, y0, y1, c, underside = false) {
  const a = [left(z0), y0, z0],
    b = [left(z1), y1, z1],
    d = [right(z0), y0, z0],
    e = [right(z1), y1, z1];
  quad4(out, slot, ...(underside ? [d, e, b, a] : [a, b, e, d]), c);
}
function edge(out, slot, x0, x1, z0, z1, low0, low1, high0, high1, tint) {
  quad4(out, slot, [x1, low1, z1], [x0, low0, z0], [x0, high0, z0], [x1, high1, z1], tint);
}
function floorTrim(out, F, u0, u1, base0, base1, min, max) {
  quad4(
    out,
    'plaster',
    F.P(u0, base0 + min, 0.101),
    F.P(u1, base1 + min, 0.101),
    F.P(u1, base1 + max, 0.101),
    F.P(u0, base0 + max, 0.101),
    C.lime,
  );
}
function rails(out, F, y0, y1, lod) {
  const sections = Math.max(1, Math.round(F.length / 1.61)),
    local = (u) => y0 + ((y1 - y0) * u) / F.length;
  floorTrim(out, F, 0, F.length, y0, y1, 0.05, 0.109);
  floorTrim(out, F, 0, F.length, y0, y1, 0.783, 0.842);
  for (let i = 0; i <= sections; i++) {
    const u = (F.length * i) / sections,
      h = local(u);
    trim(out, F, u - 0.035, u + 0.035, h + 0.018, h + 0.842, 0.026, 0.132);
    if (lod < 2 || i === sections) continue;
    const v = (F.length * (i + 1)) / sections,
      ya = local(u + 0.055),
      yb = local(v - 0.053);
    for (const s of [-1, 1]) {
      const a = ya + (s < 0 ? 0.151 : 0.738),
        b = yb + (s < 0 ? 0.738 : 0.151);
      const points = [
        F.P(u + 0.039, a - 0.024, 0.079),
        F.P(v - 0.039, b - 0.024, 0.079),
        F.P(v - 0.039, b + 0.024, 0.079),
        F.P(u + 0.039, a + 0.024, 0.079),
      ];
      quad4(out, 'plaster', ...points, C.lime);
      quad4(
        out,
        'plaster',
        ...points
          .toReversed()
          .map((p) => [p[0] - F.normal[0] * 0.049, p[1], p[2] - F.normal[1] * 0.049]),
        C.stone,
      );
    }
  }
}
function row(out, lod) {
  const first = join.frontNorth;
  const last = join.frontSouth;
  const leftEdge = passage.centerZ - passage.width / 2;
  const high = passage.centerZ + passage.width / 2;
  const lengths = [(leftEdge - first) / 3, (last - high) / 3];
  for (let i = 0; i < 6; i++) {
    const j = i < 3 ? 0 : 1;
    const width = lengths[j];
    const a = (j ? high : first) + (i % 3) * width;
    const b = a + width;
    const mid = (a + b) / 2;
    const top = Math.min(roofAt(a), roofAt(b)) + 0.065;
    const low = -0.845;
    const fw = wallFace([inner(b), b], [inner(a), a]),
      fe = wallFace([back(a), a], [back(b), b]);
    const tint = i % 3 === 1 ? C.brickShade : C.brick;
    const seal = (F, z0, z1) =>
      quad4(
        out,
        'brick',
        F.P(0, top, 0),
        F.P(F.length, top, 0),
        F.P(F.length, roofAt(z1) + 0.131, 0),
        F.P(0, roofAt(z0) + 0.131, 0),
        tint,
      );
    seal(fw, b, a);
    seal(fe, a, b);
    const g = floorAt(mid);
    if (lod === 0) face(out, fw, 0, fw.length, low, top, tint);
    else {
      const a = fw.length * 0.269 - 0.441,
        b = a + 0.882,
        c = fw.length * 0.706 - 0.508,
        d = c + 1.016;
      const doorZ = fw.P((a + b) * 0.5, 0, 0)[2],
        sill = floorAt(doorZ) + (site.landingRooms.includes(9 + i * 2) ? 0.006 : 0.091);
      const topGlass = g + 2.235,
        bottomGlass = g + 0.786;
      for (const [u, v, y0, y1] of [
        [0, a, low, top],
        [a, b, low, sill],
        [a, b, topGlass, top],
        [b, c, low, top],
        [c, d, low, bottomGlass],
        [c, d, topGlass, top],
        [d, fw.length, low, top],
      ]) {
        face(out, fw, u, v, y0, y1, tint);
      }
      const recessed = { ...fw, P: (u, h, depth = 0) => fw.P(u, h, depth - 0.018) };
      door(out, recessed, a, b, sill, topGlass, lod);
      pane(out, fw, c, d, bottomGlass, topGlass, lod, true);
      fbox(out, 'paving', fw, a - 0.06, b + 0.06, sill - 0.038, sill, -0.123, 0.027, walkColor);
    }
    const rows =
      lod < 2
        ? []
        : [
            {
              lo: g + 0.775,
              hi: g + 2.215,
              centres: [0.495 * fe.length],
              width: 0.892,
              shutters: i % 2 === 0,
            },
          ];
    brickWall(out, fe, low, top, rows, lod, C.brickShade);
  }
  band(
    out,
    'slate',
    back,
    inner,
    first,
    last,
    roofAt(first) + 0.133,
    roofAt(last) + 0.133,
    C.slate,
  );
  for (const [z, north] of [
    [first, true],
    [last, false],
  ]) {
    const F = north ? wallFace([inner(z), z], [back(z), z]) : wallFace([back(z), z], [inner(z), z]);
    face(out, F, 0, F.length, -0.74, roofAt(z) + 0.127, C.brickShade);
  }
  for (const [i, z] of [-11.02, -6.98, -2.88, 2.9, 7.13, 11.19].entries()) {
    const x = 0.086 + (i % 2) * 0.17,
      y = roofAt(z) + 0.122,
      h = y + 1.013 + (i % 2) * 0.13;
    box(out, 'brick', x - 0.387, x + 0.387, y, h, z - 0.362, z + 0.362, stackColor);
    if (lod > 0)
      box(
        out,
        'brick',
        x - 0.433,
        x + 0.433,
        h - 0.127,
        h + 0.023,
        z - 0.408,
        z + 0.408,
        C.brickShade,
      );
  }
}
function supports(out, lod) {
  const posts = lod === 0 ? 8 : 15;
  for (let i = 0; i < posts; i++) {
    const middle = Math.floor(posts / 2);
    const z =
      i <= middle
        ? join.zNorth + 0.59 + ((passage.centerZ - join.zNorth - 0.59) * i) / middle
        : passage.centerZ +
          ((join.zSouth - 0.59 - passage.centerZ) * (i - middle)) / (posts - 1 - middle);
    const y = floorAt(z);
    const x = outer(z) - 0.23,
      hi = y + yOffset(z) - 0.32;
    const r = 0.164;
    box(out, 'plaster', x - 0.219, x + 0.219, y, y + 0.07, z - 0.219, z + 0.219, C.stone);
    const ring =
      lod > 1
        ? [
            [y + 0.055, r * 1.2, r * 1.2],
            [y + 0.121, r * 1.19, r * 1.19],
            [y + 0.174, r, r],
            [y + 1.22, r * 0.95, r * 0.95],
            [hi - 0.118, r * 0.825, r * 0.825],
            [hi - 0.056, r * 1.21, r * 1.21],
          ]
        : [
            [y + 0.065, r, r],
            [hi - 0.056, r * 0.84, r * 0.84],
          ];
    lathe(out, 'plaster', [x, z], ring, [5, 7, 10, 14][lod], C.lime, { capTop: false });
    box(out, 'plaster', x - 0.217, x + 0.217, hi - 0.063, hi, z - 0.217, z + 0.217, C.lime);
    if (lod > 1)
      box(
        out,
        'plaster',
        inner(z) + 0.013,
        outer(z) - 0.093,
        hi - 0.041,
        hi + 0.058,
        z - 0.041,
        z + 0.041,
        C.stone,
      );
  }
}
function poePassage(out, lod) {
  const { centerZ, width, bottom, top, head, porchX, stairTopX, stairBottomX, treadCount, ramp } =
    passage;
  const z0 = centerZ - width / 2;
  const z1 = centerZ + width / 2;
  const wall = rgb('d9d2c1');
  const stone = rgb('9a9689');
  const paving = rgb('9c745e');
  const iron = rgb('494740');
  const small = 0.009;
  const step = (stairTopX - stairBottomX) / treadCount;
  const brick = (x0, x1, lo, hi, zmin, zmax) =>
    box(out, 'paving', x0, x1, lo, hi, zmin, zmax, paving, false);
  brick(stairTopX - small, porchX, top - 0.08, top, z0, z1);
  for (let i = 0; i < treadCount; i++) {
    const x = stairBottomX + i * step;
    const h = bottom + ((top - bottom) * (i + 1)) / treadCount;
    box(out, 'stone', x, x + step + small, bottom - 0.215, h, z0, z1, stone, false);
  }
  const right = wallFace([back(z0), z0], [porchX, z0]);
  const left = wallFace([porchX, z1], [back(z1), z1]);
  face(out, right, 0, right.length, bottom - 0.16, head, wall, 0, 'plaster');
  face(out, left, 0, left.length, bottom - 0.16, head, wall, 0, 'plaster');
  const backRoof = roofAt(centerZ) + 0.024;
  box(out, 'plaster', back(centerZ), porchX, head - 0.003, backRoof, z0, z1, wall, true);
  const R = wallFace(
    [back(join.frontNorth), join.frontNorth],
    [back(join.frontSouth), join.frontSouth],
  );
  floorTrim(out, R, 0, R.length, roofAt(join.frontNorth), roofAt(join.frontSouth), -0.124, 0.025);
  if (lod > 0)
    floorTrim(out, R, 0, R.length, roofAt(join.frontNorth), roofAt(join.frontSouth), 0.025, 0.116);
  for (let i = 1; i < ramp.length; i++) {
    const [a, y0] = ramp[i - 1],
      [b, y1] = ramp[i];
    const border = width / 2 - 0.018;
    quad4(
      out,
      'stone',
      [a, y0, centerZ - border],
      [b, y1, centerZ - border],
      [b, y1, centerZ + border],
      [a, y0, centerZ + border],
      stone,
    );
    for (const side of [-1, 1]) {
      const z = centerZ + side * border;
      const high0 = y0 + 0.14,
        high1 = y1 + 0.14;
      const toward = z + side * 0.13;
      const q = [
        [a, high0, z],
        [a, high0, toward],
        [b, high1, toward],
        [b, high1, z],
      ];
      quad4(out, 'stone', ...(side < 0 ? q : q.toReversed()), stone);
    }
  }
  // Close the edge of the small terrain opening with existing-height masonry shoulders.
  for (const [side, outer, index] of [
    [-1, -1.193, 2],
    [1, 1.352, 3],
  ]) {
    const inside = centerZ + (side * width) / 2;
    for (let i = 1; i < passage.approachEdges.length; i++) {
      const a = passage.approachEdges[i - 1],
        b = passage.approachEdges[i];
      const [x, lo] = a,
        [nx, nlo] = b;
      const hi = Math.max(a[index] + 0.026, lo + 0.07),
        nhi = Math.max(b[index] + 0.026, nlo + 0.07);
      const cap = [
        [x, hi, inside],
        [nx, nhi, inside],
        [nx, nhi, outer],
        [x, hi, outer],
      ];
      if (side > 0) cap.reverse();
      quad4(out, 'stone', ...cap, stone);
      const curb = [
        [x, lo - 0.063, inside],
        [nx, nlo - 0.063, inside],
        [nx, nhi, inside],
        [x, hi, inside],
      ];
      if (side > 0) curb.reverse();
      quad4(out, 'paving', ...curb, paving);
    }
  }
  const [toe, toeGrade] = ramp.at(-1);
  // Connect the toe and the retaining caps to the unmodified garden grade.
  for (const [a, b, lift] of [
    [-1.235, z0, 0.072],
    [z0, z1, 0.002],
    [z1, 1.407, 0.072],
  ]) {
    const far = toe - 0.29;
    const near = toe + 0.116;
    const y = toeGrade + lift;
    const h = toeGrade + 0.017;
    quad4(out, 'stone', [far, h, a], [far, h, b], [near, y, b], [near, y, a], stone);
    if (lift < 0.01) continue;
    quad4(
      out,
      'stone',
      [near, toeGrade - 0.19, a],
      [near, toeGrade - 0.19, b],
      [near, y, b],
      [near, y, a],
      stone,
    );
  }
  if (lod === 0) return;
  for (const z of [z0 + 0.08, z1 - 0.08]) {
    const a = stairBottomX - 0.17,
      b = stairTopX + 0.06;
    for (const [x, y] of [
      [a, bottom],
      [b, top],
    ]) {
      box(out, 'iron', x - 0.019, x + 0.019, y, y + 0.83, z - 0.019, z + 0.019, iron, false);
    }
    const corners = [
      [a, bottom + 0.8, z],
      [b, top + 0.8, z],
      [b, top + 0.847, z],
      [a, bottom + 0.847, z],
    ];
    quad4(out, 'iron', ...corners, iron);
    quad4(out, 'iron', ...corners.toReversed(), iron);
  }
}

function colonnade(out, lod) {
  for (let i = 1; i < deckSections.length; i++) {
    const [z0, y0] = deckSections[i - 1],
      [z1, y1] = deckSections[i];
    if (z0 === z1) {
      const F = wallFace([outer(z0), z0], [apronInner(z0), z0]);
      face(out, F, 0, F.length, y0 - 0.013, y1, walkColor, 0, 'paving');
      face(out, F, 0, F.length, y0 + yOffset(z0) - 0.12, y1 + yOffset(z1), C.lime, 0, 'plaster');
      continue;
    }
    band(out, 'paving', apronInner, outer, z0, z1, y0, y1, walkColor);
    edge(out, 'paving', outer(z0), outer(z1), z0, z1, y0 - 0.242, y1 - 0.242, y0, y1, stackColor);
    const a = y0 + yOffset(z0),
      b = y1 + yOffset(z1);
    band(out, 'wood', apronInner, outer, z0, z1, a, b, deckColor);
    band(out, 'plaster', apronInner, outer, z0, z1, a - 0.326, b - 0.326, C.stone, true);
    const F = wallFace([outer(z1), z1], [outer(z0), z0]);
    edge(
      out,
      'plaster',
      outer(z0),
      outer(z1),
      z0,
      z1,
      a - 0.322,
      b - 0.322,
      a + 0.021,
      b + 0.021,
      C.lime,
    );
    if (lod > 0) {
      floorTrim(out, F, 0, F.length, b, a, -0.258, -0.19);
      floorTrim(out, F, 0, F.length, b, a, -0.107, -0.05);
      rails(out, F, b, a, lod);
    }
  }
  supports(out, lod);
}
function build(out, lod) {
  const target = wrapped(out);
  row(target, lod);
  colonnade(target, lod);
  poePassage(target, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['paving'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['paving'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['paving'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['paving'] });
export const buildMaster = buildCloseup;
