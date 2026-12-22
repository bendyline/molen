import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { footing, inner, outer, track } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.93 },
  seat: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.69 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.65 },
  track: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
};
const palette = Object.fromEntries(
  Object.entries({
    plinth: 'a5a39e',
    concourse: 'c5c3b9',
    wall: 'dddcd2',
    riser: 'a4a69f',
    bright: 'e4e6e5',
    roof: 'cbd0d1',
    panel: 'd9dddc',
    shadow: 'a6adb0',
    steel: '87979c',
    stained: '68828b',
    dark: '4f6770',
    blue: '506f95',
    lightBlue: '6685ab',
    red: '9e4c4c',
    lightRed: 'b45c5a',
    track: 'a14f40',
    trackEdge: '8c453b',
  }).map(([key, color]) => [key, rgb(color)]),
);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((value, i) => lerp(value, b[i], t));
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const position = ([x, z], y) => [x, y, z];

function intersectRay(direction, ring) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const side = b.map((value, j) => value - a[j]);
    const denom = cross(direction, side);
    if (Math.abs(denom) < 1e-9) continue;
    const distance = cross(a, side) / denom;
    const index = cross(a, direction) / denom;
    if (distance > 0 && index >= -1e-9 && index <= 1 + 1e-9) {
      return direction.map((value) => value * distance);
    }
  }
  throw new Error('The concentric mapped rings must surround the pitch center');
}
function shellBand(out, slot, a, b, t0, y0, t1, y1, tint, toward) {
  const points = [
    position(mix(a.o, a.i, t0), y0),
    position(mix(b.o, b.i, t0), y0),
    position(mix(b.o, b.i, t1), y1),
    position(mix(a.o, a.i, t1), y1),
  ];
  const metric = Math.hypot(points[0][0] - points[1][0], points[0][2] - points[1][2]);
  const normal = normalFor(points[0], points[1], points[2]);
  const desired =
    toward === 'up' ? [0, 1, 0] : [(a.o[0] + b.o[0]) * toward, 0, (a.o[1] + b.o[1]) * toward];
  const dot = normal.reduce((sum, component, i) => sum + component * desired[i], 0);
  const flipped = dot < 0 ? normal.map((n) => -n) : normal;
  out.addQuad(
    slot,
    'metric:uv',
    points,
    flipped,
    [
      [a.u, y0],
      [a.u + metric, y0],
      [a.u + metric, y1],
      [a.u, y1],
    ],
    tint,
  );
}
function bowl(out, tier) {
  const splits = [1, 2, 3, 4][tier];
  const ring = outer.flatMap((a, i) =>
    Array.from({ length: splits }, (_, j) => mix(a, outer[(i + 1) % outer.length], j / splits)),
  );
  let perimeter = 0;
  const samples = ring.map((point, i) => {
    const next = ring[(i + 1) % ring.length];
    const sample = { o: point, i: intersectRay(point, inner), u: perimeter };
    perimeter += Math.hypot(point[0] - next[0], point[1] - next[1]);
    return sample;
  });
  const seatColors = [palette.blue, palette.lightBlue, palette.red, palette.lightRed];
  for (const [i, a] of samples.entries()) {
    const b = samples[(i + 1) % samples.length];
    const gate = Math.abs((a.o[0] + b.o[0]) / 2) < 24;
    const section = Math.floor(i / (splits * 2));
    const tint = seatColors[section % seatColors.length];
    shellBand(out, 'base', a, b, 0.08, footing, 0.08, 4, palette.plinth, 1);
    shellBand(out, 'glazing', a, b, 0.09, 4, 0.09, 9, gate ? palette.stained : palette.dark, 1);
    shellBand(out, 'base', a, b, 0.08, 9, 0, 11.15, palette.concourse, 1);
    shellBand(out, 'base', a, b, 0, 11.15, 0, 13.1, palette.wall, 1);
    shellBand(out, 'base', a, b, 0, 13.1, 0.095, 13.1, palette.concourse, 'up');
    shellBand(out, 'base', a, b, 1, footing, 1, 2.1, palette.plinth, -1);
    shellBand(out, 'seat', a, b, 1, 2.1, 0.54, 10.8, tint, 'up');
    shellBand(out, 'base', a, b, 0.54, 10.8, 0.46, 10.8, palette.concourse, 'up');
    shellBand(out, 'base', a, b, 0.46, 10.8, 0.46, 12.8, palette.plinth, -1);
    shellBand(out, 'seat', a, b, 0.46, 12.8, 0.12, 22.75, gate ? palette.lightBlue : tint, 'up');
    shellBand(out, 'base', a, b, 0.12, 22.75, 0.075, 22.75, palette.concourse, 'up');
    shellBand(out, 'base', a, b, 0.075, 13.1, 0.075, 22.75, palette.wall, 1);
    if (tier >= 2) {
      for (const [start, end, lower, upper] of [
        [1, 0.54, 2.1, 10.8],
        [0.46, 0.12, 12.8, 22.75],
      ]) {
        for (let row = 1; row <= [0, 0, 6, 10][tier]; row++) {
          const spacing = [0, 0, 7, 11][tier];
          const next = row / spacing;
          const t = lerp(start, end, next);
          const y = lerp(lower, upper, next) + 0.026;
          shellBand(out, 'seat', a, b, t, y, t - 0.009, y + 0.026, palette.riser, 'up');
        }
      }
    }
  }
}
function sampleWing(angle, phase, crest, depth, outward) {
  const ray = [Math.cos(angle), Math.sin(angle)];
  const o = intersectRay(ray, outer),
    i = intersectRay(ray, inner);
  const bump = Math.pow(Math.max(0, Math.sin(phase * Math.PI)), 0.64);
  const start = mix(o, i, 0.045);
  const end = mix(o, i, 0.09 + depth * bump);
  const eave = 22.8 + outward * bump;
  const peak = eave + (crest - 22.8 - outward) * bump;
  return (profile, rise = 0) =>
    position(mix(start, end, profile), lerp(eave, peak, Math.sin((profile * Math.PI) / 2)) + rise);
}
function skin(out, slot, a, b, c, d, tint, direction = 1) {
  const n = normalFor(a, b, c);
  const facing = n[1] * direction < 0 ? n.map((value) => -value) : n;
  quad(out, slot, [a, b, c, d], facing, tint);
}
function spar(out, from, to, width) {
  const dx = to[0] - from[0],
    dz = to[2] - from[2];
  const length = Math.hypot(dx, dz);
  const across = length > 1e-6 ? [(-dz / length) * width, 0, (dx / length) * width] : [width, 0, 0];
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const along = (p) =>
    corners.map(([side, up]) =>
      p.map((value, i) => value + across[i] * side + (i === 1 ? up * width : 0)),
    );
  const a = along(from),
    b = along(to);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad(out, 'frame', [a[i], b[i], b[j], a[j]], normalFor(a[i], b[i], b[j]), palette.steel);
  }
}
function wings(out, tier) {
  const count = [12, 20, 32, 48][tier];
  const bands = [2, 4, 6, 8][tier];
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const profiles = Array.from({ length: bands + 1 }, (_, i) => i / bands);
  for (const [first, last, crest, depth, outward] of [
    [-70, 69, 52.826, 0.955, 4.3],
    [111, 252, 46.65, 0.86, 3.25],
  ]) {
    const curve = Array.from({ length: count + 1 }, (_, i) =>
      sampleWing(rad(lerp(first, last, i / count)), i / count, crest, depth, outward),
    );
    for (let i = 0; i < count; i++) {
      const a = curve[i],
        b = curve[i + 1];
      for (let j = 0; j < bands; j++) {
        const low = profiles[j],
          high = profiles[j + 1];
        const tint = i % 4 === 0 ? palette.panel : palette.roof;
        skin(out, 'roof', a(low), b(low), b(high), a(high), tint);
        if (tier >= 1)
          skin(
            out,
            'roof',
            a(low, -0.36),
            b(low, -0.36),
            b(high, -0.36),
            a(high, -0.36),
            palette.shadow,
            -1,
          );
      }
      skin(out, 'frame', a(1, -0.36), b(1, -0.36), b(1), a(1), palette.bright);
      if (tier >= 2 && i > 0 && i % [1, 1, 4, 4][tier] === 0) {
        const root = a(0, -0.22),
          mid = a(0.55, -1.28),
          tip = a(0.96, -0.44);
        spar(out, root, mid, 0.32);
        spar(out, mid, tip, 0.26);
        spar(
          out,
          root.map((v, j) => (j === 1 ? 18.6 : v)),
          mid,
          0.26,
        );
        spar(out, mid, a(0.53, -0.35), 0.19);
      }
    }
  }
}
function sectionPoint(section, fraction, lift) {
  const t = fraction * 4;
  const i = Math.min(Math.floor(t), 3);
  const result = mix(section[i], section[i + 1], t - i);
  result[1] += lift;
  return result;
}
function athletics(out, tier) {
  const step = [6, 3, 2, 1][tier];
  const subdivide = [1, 2, 4, 4][tier];
  const clearance = [0.31, 0.245, 0.195, 0.155][tier];
  for (let i = 0; i < track.length; i += step) {
    const a = track[i],
      b = track[(i + step) % track.length];
    for (let j = 0; j < subdivide; j++) {
      const r = j / subdivide,
        s = (j + 1) / subdivide;
      skin(
        out,
        'track',
        sectionPoint(a, r, clearance),
        sectionPoint(b, r, clearance),
        sectionPoint(b, s, clearance),
        sectionPoint(a, s, clearance),
        palette.track,
      );
    }
    const lineCount = [1, 2, 8, 8][tier];
    for (let lane = 0; tier > 0 && lane <= lineCount; lane++) {
      const t = lane / lineCount,
        u = Math.max(0, t - 0.003),
        v = Math.min(1, t + 0.003);
      skin(
        out,
        'track',
        sectionPoint(a, u, clearance + 0.018),
        sectionPoint(b, u, clearance + 0.018),
        sectionPoint(b, v, clearance + 0.018),
        sectionPoint(a, v, clearance + 0.018),
        palette.bright,
      );
    }
    if (tier >= 2) {
      for (const edge of [0, 1])
        skin(
          out,
          'track',
          sectionPoint(a, edge, -0.25),
          sectionPoint(b, edge, -0.25),
          sectionPoint(b, edge, clearance),
          sectionPoint(a, edge, clearance),
          palette.trackEdge,
        );
    }
  }
}
function draw(out, tier) {
  bowl(out, tier);
  wings(out, tier);
  athletics(out, tier);
}
export const buildSkyline = outward((out) => draw(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => draw(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => draw(out, 2));
export const buildCloseup = outward((out) => draw(out, 3));
