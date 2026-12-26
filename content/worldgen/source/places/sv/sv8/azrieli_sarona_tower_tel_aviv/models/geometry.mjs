/**
 * Azrieli Sarona Tower: two glazed halves that turn together as they rise and slide apart along a
 * diagonal, so that a dark slit opens from the ground to the roof on the north and the south side.
 * +X is east (Begin Road), +Z is south, as in the OpenStreetMap building parts the plan follows.
 */
import {
  abox,
  extrude,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.34, metallic: 0.14 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
};

const GLASS = ['66829a', '6c88a0', '617d96', '748fa3', '6a869f'].map(rgb);
const silver = rgb('b7c3cb');
const slit = rgb('3c4c57');
const rim = rgb('a9b4ba');
const screen = rgb('8b989e');
const line = rgb('6d7a81');
const greenGlass = rgb('9dbbad');
const shop = rgb('4b5a62');
const column = rgb('b9bcba');
const deck = rgb('b79c70');
const paver = rgb('8d8f8c');
const lawn = rgb('66803f');
const parapet = rgb('d3d2ca');
const base = rgb('9d9c95');
const plant = rgb('8f9799');

const CENTER = [-7.9, 1.9];
const FOOT = -3.2;
const TOP = { east: 238.5, west: 234 };
const FLOOR = 3.9;
const HALF = { u: 22, v: 26.4 };
/** A half is 28.9 m wide on one narrow side of the tower and 15.1 m on the other. */
const SHORT = 6.9;
const LEAN = (2 * SHORT) / (2 * HALF.v);

/** Turn, slide and slit of the two halves at one height, read from the mapped building parts. */
function pose(y) {
  const t = Math.max(0, Math.min(1, (y - 34) / (TOP.east - 34)));
  return {
    angle: (32.5 * t * Math.PI) / 180,
    slide: 3.1 * t,
    gap: 0.12 + 1.3 * t,
    depth: 1.6 + 9.6 * t,
  };
}

function place(u, v, y) {
  const { angle } = pose(y);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [CENTER[0] + u * c + v * s, y, CENTER[1] - u * s + v * c];
}

/** Corners of a half at height y: the two ends of the slit side, then round the outside. */
function corners(half, y) {
  const { slide, gap } = pose(y);
  const east = [
    [-SHORT + gap, -HALF.v - slide],
    [HALF.u, -HALF.v - slide],
    [HALF.u, HALF.v - slide],
    [SHORT + gap, HALF.v - slide],
  ];
  return half === 'east' ? east : east.map(([u, v]) => [-u, -v]);
}

const mix = (a, b, t) => a + (b - a) * t;
const along = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

/** One panel of the ruled wall between corner i and i + 1, seen from outside. */
function wall(out, slot, half, i, f, g, y0, y1, color, lift = 0) {
  const at = (t, y) => {
    const ring = corners(half, y);
    const a = ring[i];
    const b = ring[(i + 1) % 4];
    const [u, v] = along(a, b, t);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // The rings run clockwise in (u east, v south), so the outside is on this side of the edge.
    return place(u + ((b[1] - a[1]) / length) * lift, v - ((b[0] - a[0]) / length) * lift, y);
  };
  quad4(out, slot, at(g, y0), at(f, y0), at(f, y1), at(g, y1), color);
}

const SPECS = {
  skyline: { group: 6, chunk: 60, mullion: 0, steps: 1, ribs: 0, detail: 0 },
  district: { group: 2, chunk: 30, mullion: 4.4, steps: 7, ribs: 0, detail: 1 },
  street: { group: 1, chunk: 13.5, mullion: 1.47, steps: 14, ribs: 3, detail: 2 },
};

function shaft(out, half, spec) {
  const top = TOP[half];
  const floors = Math.round(top / FLOOR);
  const height = top / floors;
  const levels = [];
  for (let f = 0; f < floors; f += spec.group)
    levels.push([f ? f * height : FOOT, Math.min(floors, f + spec.group) * height, f]);
  for (const [y0, y1, f] of levels) {
    const band = Math.min(0.62 * spec.group, 1.3);
    for (let i = 0; i < 3; i++) {
      const ring = corners(half, y0);
      const length = Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]);
      const parts = Math.max(1, Math.round(length / spec.chunk));
      for (let k = 0; k < parts; k++) {
        const tone = GLASS[(f * 7 + i * 5 + k * 3 + ((f * k) % 4)) % GLASS.length];
        wall(out, 'glass', half, i, k / parts, (k + 1) / parts, y0, y1 - band, tone);
      }
      wall(out, 'frame', half, i, 0, 1, y1 - band, y1, silver);
    }
    // The side along the slit shows only near its two ends.
    const reach = (pose(y1).depth + 2 * pose(y1).slide + 3) / (2 * HALF.v);
    if (spec.group < 6 && y1 < TOP.west - 9) {
      wall(out, 'glass', half, 3, 0, reach, y0, y1 - band, GLASS[2]);
      wall(out, 'glass', half, 3, 1 - reach, 1, y0, y1 - band, GLASS[2]);
      wall(out, 'frame', half, 3, 0, reach, y1 - band, y1, silver);
      wall(out, 'frame', half, 3, 1 - reach, 1, y1 - band, y1, silver);
    } else {
      wall(out, 'glass', half, 3, 0, 1, y0, y1 - band, GLASS[2]);
      wall(out, 'frame', half, 3, 0, 1, y1 - band, y1, silver);
    }
  }
  if (spec.mullion)
    for (let i = 0; i < 3; i++) {
      const ring = corners(half, 0);
      const length = Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]);
      const count = Math.round(length / spec.mullion);
      const width = (spec.detail > 1 ? 0.2 : 0.5) / length;
      for (let k = 0; k <= count; k++) {
        const edge = width / 2 + 0.25 / length;
        const t = Math.max(edge, Math.min(1 - edge, k / count));
        for (let s = 0; s < spec.steps; s++)
          wall(
            out,
            'frame',
            half,
            i,
            t - width / 2,
            t + width / 2,
            mix(FOOT, top, s / spec.steps),
            mix(FOOT, top, (s + 1) / spec.steps),
            silver,
            0.07,
          );
      }
    }
  // The glazed screen stands above the roof as a parapet.
  const outer = corners(half, top);
  const mid = [0, 1].map((k) => outer.reduce((sum, p) => sum + p[k] / 4, 0));
  const inner = outer.map((p) => along(p, mid, 0.05));
  const low = top - 3;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const p = (q, y) => place(q[0], q[1], top).with(1, y);
    quad4(
      out,
      'frame',
      p(outer[i], top),
      p(inner[i], top),
      p(inner[j], top),
      p(outer[j], top),
      rim,
    );
    quad4(
      out,
      'panel',
      p(inner[i], low),
      p(inner[j], low),
      p(inner[j], top),
      p(inner[i], top),
      rim,
    );
  }
  const floor = inner.map((q) => place(q[0], q[1], top).with(1, low));
  quad4(out, 'roof', floor[3], floor[2], floor[1], floor[0], plant);
  if (spec.detail) {
    const q = [0.3, 0.7].flatMap((a) => [along(mid, outer[1], a), along(mid, outer[2], a)]);
    const box = [q[0], q[2], q[3], q[1]].map(([u, v]) => place(u, v, top));
    extrude(
      out,
      'panel',
      box.map((p) => [p[0], p[2]]),
      low,
      top - 0.8,
      plant,
    );
  }
}

/** The recessed glazing at the bottom of the slit, one tall face at each end. */
function core(out, spec) {
  const top = TOP.west - 5;
  const steps = spec.detail > 1 ? 24 : spec.detail ? 10 : 4;
  const at = (side, edge, y) => {
    const { slide, gap, depth } = pose(y);
    const v = -HALF.v + slide + depth;
    const u = -SHORT + LEAN * (v + HALF.v) + (edge ? gap + 0.9 : -gap - 0.9);
    return place(side * u, side * v, y);
  };
  for (const side of [1, -1])
    for (let s = 0; s < steps; s++) {
      const y0 = mix(FOOT, top, s / steps);
      const y1 = mix(FOOT, top, (s + 1) / steps);
      const band = spec.detail > 1 ? 0.7 : 0;
      quad4(
        out,
        'glass',
        at(side, true, y0),
        at(side, false, y0),
        at(side, false, y1 - band),
        at(side, true, y1 - band),
        slit,
      );
      if (band)
        quad4(
          out,
          'frame',
          at(side, true, y1 - band),
          at(side, false, y1 - band),
          at(side, false, y1),
          at(side, true, y1),
          line,
        );
    }
  const lid = [at(1, true, top), at(1, false, top), at(-1, true, top), at(-1, false, top)];
  quad4(out, 'roof', lid[0], lid[3], lid[2], lid[1], plant);
}

/** A retail block: glazed screens with a fine grid, a pale parapet and a planted deck. */
function block(
  out,
  ring,
  y0,
  y1,
  spec,
  { color = screen, faces = {}, top = deck, soffit = false } = {},
) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    quad4(
      out,
      'panel',
      F.P(0, y0),
      F.P(F.length, y0),
      F.P(F.length, y1),
      F.P(0, y1),
      faces[i] ?? color,
    );
    if (!spec.ribs || F.length < 4 || F.length > 200) continue;
    const low = Math.max(y0, 0.2);
    const count = Math.round(F.length / spec.ribs);
    for (let k = 1; k < count; k++) {
      const u = (F.length * k) / count;
      const p = (du, y) => F.P(u + du, y, 0.05);
      quad4(out, 'frame', p(-0.07, low), p(0.07, low), p(0.07, y1 - 0.5), p(-0.07, y1 - 0.5), line);
    }
    for (let y = y0 + 4.1; y < y1 - 2; y += 4.1) {
      const p = (u, h) => F.P(u, h, 0.09);
      quad4(out, 'frame', p(0, y), p(F.length, y), p(F.length, y + 0.16), p(0, y + 0.16), line);
    }
  }
  if (soffit) {
    const turn = r.map(([x, z]) => [x, z]);
    out.addCap(
      'stone',
      'palette:#ffffff',
      turn,
      [],
      () => y0,
      [0, -1, 0],
      (p) => p,
      column,
    );
  }
  out.addCap(
    'roof',
    'palette:#ffffff',
    r,
    [],
    () => y1 - 0.9,
    [0, 1, 0],
    (p) => p,
    top,
  );
  if (spec.detail)
    for (let i = 0; i < r.length; i++) {
      const F = wallFace(r[i], r[(i + 1) % r.length]);
      const p = (u, y, d) => F.P(u, y, d);
      quad4(
        out,
        'stone',
        p(0, y1, 0),
        p(F.length, y1, 0),
        p(F.length, y1, -0.5),
        p(0, y1, -0.5),
        parapet,
      );
      quad4(
        out,
        'stone',
        p(F.length, y1 - 0.9, -0.5),
        p(0, y1 - 0.9, -0.5),
        p(0, y1, -0.5),
        p(F.length, y1, -0.5),
        parapet,
      );
    }
}

const patch = (out, x0, z0, x1, z1, y, color) =>
  quad4(out, 'roof', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

function podium(out, spec) {
  // North wing and the box on columns at the corner of Begin Road.
  block(
    out,
    [
      [-24.5, -50.4],
      [17, -50.4],
      [17, -19.4],
      [12.5, -19.4],
      [12.5, -23],
      [-24.5, -23],
    ],
    FOOT,
    22.2,
    spec,
  );
  block(
    out,
    [
      [17, -50.4],
      [34.3, -50.3],
      [27.5, -19.4],
      [17, -19.4],
    ],
    7.6,
    23,
    spec,
    { soffit: true },
  );
  block(
    out,
    [
      [16.5, -44],
      [25, -44],
      [22, -20],
      [16.5, -20],
    ],
    FOOT,
    7.7,
    { ...spec, detail: 0, ribs: 0 },
    { color: shop },
  );
  // The lower link with a metal roof between the two street blocks.
  block(
    out,
    [
      [12.5, -19.6],
      [24.1, -19.6],
      [24.2, -2.5],
      [12.5, -2.5],
    ],
    FOOT,
    18.6,
    spec,
    { color: greenGlass, top: rim },
  );
  // The street block: its screens hang over a glazed ground floor behind a row of columns.
  block(
    out,
    [
      [12.5, -2.7],
      [42.5, -2.8],
      [42.5, -0.6],
      [33.2, 27.9],
      [24.2, 28.1],
      [24.2, 25.4],
      [12.5, 25.4],
    ],
    5.6,
    22.2,
    spec,
    { soffit: true },
  );
  block(
    out,
    [
      [12.4, -2.4],
      [37.6, -2.4],
      [28.4, 25],
      [12.4, 25],
    ],
    FOOT,
    5.7,
    { ...spec, detail: 0, ribs: 0 },
    { color: shop },
  );
  // The south wing with its green glass end toward the road.
  block(
    out,
    [
      [-42.1, 50.8],
      [10.5, 50.8],
      [10.5, 37.5],
      [4.8, 37.5],
      [4.8, 27],
      [-29, 27],
      [-29, -13.2],
      [-37.3, -13.2],
      [-37.3, 37.4],
      [-42.1, 37.4],
    ],
    FOOT,
    22.2,
    spec,
    { faces: {} },
  );
  const green = (y0, y1) => {
    const F = wallFace([10.5, 50.8], [10.5, 37.5]);
    quad4(
      out,
      'glass',
      F.P(0.2, y0, 0.13),
      F.P(13.1, y0, 0.13),
      F.P(13.1, y1, 0.13),
      F.P(0.2, y1, 0.13),
      greenGlass,
    );
  };
  green(1.5, 21.2);
  if (!spec.detail) return;
  const street = wallFace([33.2, 27.9], [42.5, -0.6]);
  for (let k = 0; k < 6; k++) {
    const [x, , z] = street.P(1.2 + (k * (street.length - 2.4)) / 5, 0, -0.9);
    abox(out, 'stone', [x - 0.4, FOOT, z - 0.4], [x + 0.4, 5.65, z + 0.4], column);
  }
  for (const [x, z] of [
    [33, -49],
    [30.6, -38],
    [28.4, -28],
    [27, -21],
    [25, -49],
  ])
    abox(out, 'stone', [x - 0.35, FOOT, z - 0.35], [x + 0.35, 7.65, z + 0.35], column);
  if (spec.detail < 2) return;
  const y = 21.36;
  patch(out, 15.5, 2, 24, 23, y, paver);
  for (let k = 0; k < 6; k++)
    patch(
      out,
      26 + (k % 2) * 4.2,
      1 + k * 3.6,
      29.6 + (k % 2) * 4.2,
      3 + k * 3.6,
      y,
      k % 2 ? lawn : paver,
    );
  for (let k = 0; k < 7; k++)
    patch(
      out,
      -36 + k * 6.3,
      43 - (k % 3) * 1.6,
      -32 + k * 6.3,
      45 - (k % 3) * 1.6,
      y,
      k % 2 ? lawn : paver,
    );
  for (let k = 0; k < 6; k++)
    patch(
      out,
      -21 + k * 6,
      -44 + (k % 2) * 5,
      -17 + k * 6,
      -41.5 + (k % 2) * 5,
      y,
      k % 2 ? paver : lawn,
    );
}

function build(out, spec) {
  shaft(out, 'east', spec);
  shaft(out, 'west', spec);
  core(out, spec);
  podium(out, spec);
}

export const buildSkyline = outward((out) => build(out, SPECS.skyline), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, SPECS.district), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, SPECS.street), { maxTriangles: 16000 });
