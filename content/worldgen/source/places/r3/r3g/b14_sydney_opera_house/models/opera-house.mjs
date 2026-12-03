import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ceramic: { slot: 'roof', graph: 'tile_flat', roughness: 0.57 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.65 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.31, metallic: 0.17 },
};

const ivory = rgb('f6efda');
const tileBand = rgb('eee5ce');
const coping = rgb('ddd4bc');
const soffit = rgb('cbbda5');
const wall = rgb('af9582');
const paving = rgb('ba9c87');
const seawall = rgb('726557');
const bronze = rgb('544a37');
const glass = ['56606a', '485260', '5b6161', '4b5259'].map(rgb);
const angle = (site.planAngleDegrees * Math.PI) / 180;
const cos = Math.cos(angle);
const sin = Math.sin(angle);
const point = (u, y, v) => [u * cos + v * sin, y, u * sin - v * cos];
const ground = 0.15;
const podium = 8.2;

// Each pair of sails shares a curved ridge. Rim positions and eaves follow the
// north glazing outlines and the roof ridges visible in the orthophoto.
const shells = [
  {
    name: 'Concert Hall crown',
    u: -36.5,
    spring: 1,
    rim: 55,
    width: 27,
    top: 61.5,
    sweep: 9.6,
    lobby: 11,
  },
  { name: 'Concert Hall middle', u: -34.7, spring: -17, rim: 31, width: 23, top: 51, sweep: 8 },
  { name: 'Concert Hall south', u: -32.8, spring: -46, rim: 4, width: 20, top: 39, sweep: 7 },
  {
    name: 'Concert Hall reverse',
    u: -32.4,
    spring: -12,
    rim: -48,
    width: 18.8,
    top: 32,
    sweep: 7,
    lobby: 4.5,
  },
  {
    name: 'Joan Sutherland crown',
    u: 27.2,
    spring: 2,
    rim: 49,
    width: 20.5,
    top: 52,
    sweep: 6.9,
    lobby: 10.5,
  },
  {
    name: 'Joan Sutherland middle',
    u: 25.4,
    spring: -15,
    rim: 25,
    width: 18.2,
    top: 43,
    sweep: 6.2,
  },
  { name: 'Joan Sutherland south', u: 23.3, spring: -39, rim: 1, width: 16, top: 34, sweep: 5.8 },
  {
    name: 'Joan Sutherland reverse',
    u: 23.5,
    spring: -12,
    rim: -39,
    width: 16.7,
    top: 27.5,
    sweep: 5.2,
    lobby: 3.8,
  },
  {
    name: 'Bennelong north',
    u: -37.5,
    spring: -72,
    rim: -50,
    width: 12.5,
    top: 26.4,
    sweep: 4,
    lobby: 3,
  },
  {
    name: 'Bennelong south',
    u: -37.5,
    spring: -66,
    rim: -85.3,
    width: 9.4,
    top: 21.7,
    sweep: 3.6,
    lobby: 2.4,
  },
];

function patch(out, material, points, uv, color, reversed = false) {
  const p = reversed ? points.toReversed() : points;
  out.addQuad(
    material,
    'metric:uv',
    p,
    normalFor(p[0], p[1], p[2]),
    reversed ? uv.toReversed() : uv,
    color,
  );
}

function sail(out, shell, rows, ribs, detail) {
  const { u, spring, rim, width, top, sweep, lobby } = shell;
  const sign = Math.sign(rim - spring);
  const base = spring < -60 ? 5.5 : podium;
  const angle = 1.19;
  const length = Math.abs(rim - spring);
  const arc = (t) => Math.sin(angle * t) / Math.sin(angle);
  const rise = (t) => (1 - Math.cos(angle * t)) / (1 - Math.cos(angle));
  const cross = (s) => Math.sin((s * Math.PI) / 2);
  const edge = (s) => 1 - Math.cos((s * Math.PI) / 2);
  const ridge = (s) => 1 - 0.989 * (0.8 * Math.abs(cross(s)) + 0.2 * edge(s));
  const roof = (t, s) =>
    point(
      u + cross(s) * width * (0.024 + 0.976 * arc(t)),
      base + 0.32 + (top - base - 0.32) * rise(t) * ridge(s),
      spring + sign * arc(t) * (length - sweep * edge(s)),
    );
  const roofUv = (t, s) => [s * width, t * Math.hypot(length, top - base) + Math.abs(s) * 3.2];
  for (let row = 0; row < rows; row++) {
    const t0 = row / rows;
    const t1 = (row + 1) / rows;
    for (let col = 0; col < ribs; col++) {
      const s0 = (2 * col) / ribs - 1;
      const s1 = (2 * (col + 1)) / ribs - 1;
      const corners = [
        [t0, s0],
        [t0, s1],
        [t1, s1],
        [t1, s0],
      ];
      const color =
        detail >= 2 && (col % 4 === 0 || (row + Math.abs(col - ribs / 2)) % 11 === 0)
          ? tileBand
          : ivory;
      patch(
        out,
        'ceramic',
        corners.map(([t, s]) => roof(t, s)),
        corners.map(([t, s]) => roofUv(t, s)),
        color,
        sign < 0,
      );
    }
  }

  // The glazed ends lean out towards the promenade. Dark backing inside the
  // interleaved shells closes the gaps where a neighbouring sail overlaps.
  const front = (s, t) => {
    const e = edge(s);
    const p = roof(1, s);
    const floor = point(
      u + cross(s) * width,
      base - 0.03,
      rim + sign * ((lobby ?? 0.6) * (1 - 0.96 * e) - sweep * e),
    );
    return floor.map((value, i) => value + (p[i] - value) * t);
  };
  const columns = detail ? ribs : 4;
  const tiers = lobby ? [1, 2, 4, 7][detail] : 1;
  const surface = lobby ? 'glazing' : 'concrete';
  for (let i = 0; i < columns; i++) {
    const s0 = (2 * i) / columns - 1;
    const s1 = (2 * (i + 1)) / columns - 1;
    for (let tier = 0; tier < tiers; tier++) {
      const y0 = tier / tiers;
      const y1 = (tier + 1) / tiers;
      const p = [front(s0, y0), front(s1, y0), front(s1, y1), front(s0, y1)];
      if (sign > 0) p.reverse();
      quad4(out, surface, ...p, lobby ? glass[(i + 2 * tier) % glass.length] : soffit);
    }
    if (detail >= 2 && lobby) {
      beam(out, 'bronze', front(s0, 0), front(s0, 1), 0.15, 0.18, bronze);
      for (let tier = 1; tier < tiers; tier++) {
        const t = tier / tiers;
        beam(out, 'bronze', front(s0, t), front(s1, t), 0.095, 0.14, bronze);
      }
    }
    if (detail >= 1) beam(out, 'ceramic', roof(1, s0), roof(1, s1), 0.24, 0.24, coping);
  }

  if (detail >= 2) {
    for (const s of [-1, 0, 1]) {
      for (let row = 0; row < rows; row++) {
        const a = roof(row / rows, s);
        const b = roof((row + 1) / rows, s);
        beam(out, 'ceramic', a, b, 0.12, 0.14, coping);
      }
    }
  }
}

const rectangle = (left, right, south, north) =>
  [
    [left, south],
    [right, south],
    [right, north],
    [left, north],
  ].map(([u, v]) => {
    const p = point(u, 0, v);
    return [p[0], p[2]];
  });

function terraces(out, detail) {
  extrude(out, 'granite', site.quay, -0.55, ground, paving, {
    topSlot: 'granite',
    topColor: paving,
  });
  extrude(out, 'granite', site.quay, -5.12, -0.55, seawall, { top: false });
  extrude(out, 'concrete', site.podium, ground, podium, wall, {
    topSlot: 'granite',
    topColor: paving,
  });
  // The monumental steps rise independently of the Bennelong terrace.
  const stepCount = [3, 8, 22, 44][detail];
  for (let i = 0; i < stepCount; i++) {
    const v = -98 + (37 * i) / stepCount;
    const end = -98 + (37 * (i + 1)) / stepCount;
    const elevation = ground + ((podium - ground) * (i + 1)) / stepCount;
    const span = end <= -73 ? 32 : 41;
    extrude(out, 'granite', rectangle(-54, span, v, end), ground, elevation, paving);
  }
  // The west side lower concourse and exposed glazed bar underneath its canopy.
  const annex = rectangle(-60.4, -54.4, -46.2, -2);
  extrude(out, 'concrete', annex, 0.3, 3.1, wall, { top: false });
  extrude(out, 'granite', annex, 3.1, 3.53, paving);
  const bays = detail >= 2 ? 14 : 4;
  for (let i = 0; i < bays; i++) {
    const v = -46 + (44 * i) / bays;
    const w = -46 + (44 * (i + 1)) / bays;
    const edge = -60.44;
    quad4(
      out,
      'glazing',
      point(edge, 0.51, w - 0.14),
      point(edge, 0.51, v + 0.14),
      point(edge, 2.82, v + 0.14),
      point(edge, 2.82, w - 0.14),
      glass[i % glass.length],
    );
  }
}

function build(sink, detail) {
  const out = withFootprintCaps(sink);
  terraces(out, detail);
  const [rows, ribs] = [
    [6, 6],
    [9, 10],
    [14, 16],
    [38, 38],
  ][detail];
  for (const shell of shells) {
    const small = shell.name.includes('Bennelong');
    sail(
      out,
      shell,
      small ? Math.max(4, rows / 2) : rows,
      small ? Math.max(4, ribs / 2) : ribs,
      detail,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
