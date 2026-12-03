import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  castle: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_travertine', roughness: 0.97 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.72 },
};
const C = {
  lime: rgb('e8ddc8'),
  ash: rgb('bdb29b'),
  roof: rgb('a96049'),
  trim: rgb('ddd1b8'),
  glass: rgb('565c53'),
};
function rampart(out, wall, detail) {
  const closed = wall.points[0].every((v, i) => v === wall.points.at(-1)[i]);
  let points = closed ? wall.points.slice(0, -1) : wall.points;
  let grades = closed ? wall.grades.slice(0, -1) : wall.grades;
  if (closed) {
    const ordered = outwardRing(points);
    if (ordered[0] !== points[0]) grades = grades.slice().reverse();
    points = ordered;
  }
  const count = points.length;
  const segmentCount = closed ? count : count - 1;
  const faces = points.slice(0, segmentCount).map((p, i) => wallFace(p, points[(i + 1) % count]));
  const offsets = points.map((_, i) => {
    const incoming = faces[closed ? (i + count - 1) % count : Math.max(i - 1, 0)].normal;
    const outgoing = faces[Math.min(i, segmentCount - 1)].normal;
    const dot = incoming[0] * outgoing[0] + incoming[1] * outgoing[1];
    return incoming.map((v, axis) => (v + outgoing[axis]) / Math.max(0.52, 1 + dot));
  });
  const point = (i, y, d) => [
    points[i][0] + offsets[i][0] * d,
    grades[i] + y,
    points[i][1] + offsets[i][1] * d,
  ];
  // Mitered offsets share vertices between courses at each surveyed corner.
  // Two triangles carry independent normals as the ground slopes.
  const panel = (slot, a, b, c, d, color) => {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  };
  const { height, width } = wall;
  for (const [i, face] of faces.entries()) {
    if (face.length < 0.16) continue;
    const j = (i + 1) % count;
    const batter = width * 0.42;
    panel(
      'castle',
      point(i, -2.34, batter),
      point(j, -2.34, batter),
      point(j, height, 0),
      point(i, height, 0),
      C.lime,
    );
    panel(
      'stone',
      point(i, height, 0),
      point(j, height, 0),
      point(j, height, -width),
      point(i, height, -width),
      C.trim,
    );
    panel(
      'base',
      point(j, -1.58, -width),
      point(i, -1.58, -width),
      point(i, height, -width),
      point(j, height, -width),
      C.ash,
    );
    if (!detail) continue;
    const crest = height + 0.42;
    panel(
      'castle',
      point(i, height, 0),
      point(j, height, 0),
      point(j, crest, 0),
      point(i, crest, 0),
      C.lime,
    );
    panel(
      'stone',
      point(i, crest, 0),
      point(j, crest, 0),
      point(j, crest, -0.28),
      point(i, crest, -0.28),
      C.trim,
    );
    panel(
      'castle',
      point(j, height, -0.28),
      point(i, height, -0.28),
      point(i, crest, -0.28),
      point(j, crest, -0.28),
      C.lime,
    );
  }
  if (!closed) {
    const last = count - 1;
    panel(
      'castle',
      point(0, -1.58, -width),
      point(0, -2.34, width * 0.42),
      point(0, height, 0),
      point(0, height, -width),
      C.lime,
    );
    panel(
      'castle',
      point(last, -2.34, width * 0.42),
      point(last, -1.58, -width),
      point(last, height, -width),
      point(last, height, 0),
      C.lime,
    );
  }
}
function building(out, raw, detail) {
  const ring = outwardRing(raw.ring),
    g = raw.grade,
    height = raw.wallHeight ?? raw.height,
    rise = raw.peak ?? raw.rise,
    top = g + height;
  extrude(out, 'castle', ring, raw.base ?? g - 0.58, top, C.lime, {
    topSlot: 'stone',
    topColor: C.trim,
  });
  const c = raw.center ?? ring.reduce((a, p) => a.map((x, i) => x + p[i] / ring.length), [0, 0]);
  if (raw.roof) {
    const { axis, mid, lo, hi, cuts } = raw.roof;
    const dir = axis ? raw.cross : raw.axis;
    const roof = ([x, z]) =>
      top +
      rise *
        Math.max(
          0,
          1 - Math.abs((x - c[0]) * dir[0] + (z - c[1]) * dir[1] - mid) / ((hi - lo) * 0.5),
        );
    for (const [foot, ...holes] of cuts) {
      if (!out.addCap('roof', 'metric:uv', foot, holes, roof, [0, 1, 0], (p) => p, C.roof))
        throw new Error('The São Miguel native roof failed to triangulate');
    }
  }
  const a = raw.axis,
    cross = [-a[1], a[0]];
  const L = ring.map((p) => (p[0] - c[0]) * a[0] + (p[1] - c[1]) * a[1]),
    width = Math.max(...L) - Math.min(...L);
  const roofTop = (p) => {
    const u = (p[0] - c[0]) * a[0] + (p[1] - c[1]) * a[1],
      v = (p[0] - c[0]) * cross[0] + (p[1] - c[1]) * cross[1];
    return [
      c[0] + u * a[0] * 0.72 + v * cross[0] * 0.03,
      top + rise,
      c[1] + u * a[1] * 0.72 + v * cross[1] * 0.03,
    ];
  };
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      W = wallFace(p, q);
    if (!raw.roof)
      quad4(out, 'roof', [p[0], top, p[1]], [q[0], top, q[1]], roofTop(q), roofTop(p), C.roof);
    if (detail && W.length > 7) {
      for (let u = 2.19; u < W.length - 1.0; u += 4.66) {
        if (detail === 1)
          quad4(
            out,
            'glass',
            W.P(u - 0.52, g + 1.23, 0.025),
            W.P(u + 0.52, g + 1.23, 0.025),
            W.P(u + 0.52, g + 2.89, 0.025),
            W.P(u - 0.52, g + 2.89, 0.025),
            C.glass,
          );
        else
          opening(out, W, u, g + 1.17, 1.14, 1.76, {
            d: 0.04,
            glassSlot: 'glass',
            glass: C.glass,
            frameSlot: 'stone',
            frame: C.trim,
            frameWidth: 0.115,
            frameDepth: 0.12,
            sill: detail > 1,
          });
      }
    }
  }
  if (!raw.roof && width > 1) {
    const topRing = ring.map(roofTop).map(([x, , z]) => [x, z]);
    if (
      !out.addCap(
        'roof',
        'metric:uv',
        topRing,
        [],
        () => top + rise,
        [0, 1, 0],
        (p) => p,
        C.roof,
      )
    )
      throw new Error('The São Miguel roof failed to triangulate');
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const w of site.levels) rampart(out, w, detail);
  for (const p of [...site.houses, ...site.inner]) building(out, p, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
