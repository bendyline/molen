import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  cast: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', repeatMeters: 2.4, roughness: 0.79 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  windows: { slot: 'window', localRef: 'palette:#dce9ed', roughness: 0.35, metallic: 0.12 },
  display: { slot: 'window', localRef: 'palette:#f1f0ef', roughness: 0.66 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  lines: { slot: 'trim', localRef: 'palette:#f8f7ed', roughness: 0.96 },
};

const concrete = rgb('a6a7a5'),
  darkConcrete = rgb('777b7c'),
  pale = rgb('bcbdba');
const painted = rgb('c0c5c4'),
  trim = rgb('8d9496'),
  roof = rgb('a8afb0');
const red = rgb('ad363e'),
  fadedRed = rgb('a33136'),
  wine = rgb('6f2930'),
  charcoal = rgb('424b51');
const darkGlass = rgb('3d525f'),
  blueGlass = rgb('587480'),
  screen = rgb('21333d');
const grass = rgb('558447'),
  freshGrass = rgb('648e51'),
  chalk = rgb('ece9d6');
const { center, across, long, fieldY } = site;
const H = (h) => h + fieldY;
const xz = (u, v) => [
  center[0] + across[0] * u + long[0] * v,
  center[1] + across[1] * u + long[1] * v,
];
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, H(y), z];
};
const axes = {
  east: long.map((n) => -n),
  west: long,
  south: across,
  north: across.map((n) => -n),
};
const frame = (side) => facade(center, axes[side]);
const box = (out, slot, u0, u1, low, high, v0, v1, color) =>
  fbox(out, slot, frame('south'), u0, u1, H(low), H(high), v0, v1, color);
const faceBox = (out, slot, f, x0, x1, lo, hi, d0, d1, color) =>
  fbox(out, slot, f, x0, x1, H(lo), H(hi), d0, d1, color);
const between = (a, b, t) => a + (b - a) * t;
const mix = (c, factor) => c.map((x) => Math.min(1, x * factor));

function surface(out, slot, u0, u1, v0, v1, y, color) {
  quad4(out, slot, P(u0, y, v1), P(u1, y, v1), P(u1, y, v0), P(u0, y, v0), color);
}

function markedField(out, mesh, level) {
  extrude(mesh, 'cast', site.fieldDeck, H(-3.35), H(-0.018), darkConcrete);
  const stripCount = [7, 11, 15, 17][level];
  const width = 70.35 / stripCount;
  for (let i = 0; i < stripCount; i++)
    surface(
      out,
      'turf',
      -35.175 + i * width,
      -35.175 + (i + 1) * width,
      -64.24,
      64.24,
      0.007,
      i % 2 ? grass : freshGrass,
    );
  const chalkLine = (u0, u1, v0, v1) => surface(out, 'lines', u0, u1, v0, v1, 0.023, chalk);
  const lineWidth = 0.105;
  for (const u of [-34, 34]) chalkLine(u - lineWidth / 2, u + lineWidth / 2, -52.53, 52.53);
  for (const v of [-52.5, 0, 52.5]) chalkLine(-34, 34, v - lineWidth / 2, v + lineWidth / 2);
  const arc = (u, v, r, a, b, steps) => {
    const point = (radius, angle) =>
      P(u + radius * Math.cos(angle), 0.024, v + radius * Math.sin(angle));
    for (let i = 0; i < steps; i++) {
      const x = between(a, b, i / steps),
        y = between(a, b, (i + 1) / steps);
      quad4(
        out,
        'lines',
        point(r, x),
        point(r, y),
        point(r + lineWidth, y),
        point(r + lineWidth, x),
        chalk,
      );
    }
  };
  arc(0, 0, 9.11, 0, 2 * Math.PI, [12, 24, 32, 48][level]);
  chalkLine(-0.09, 0.09, -0.089, 0.089);
  for (const end of [-1, 1]) {
    for (const [w, d] of [
      [20.16, 16.5],
      [9.16, 5.5],
    ]) {
      const [a, b] = [end * (52.5 - d), end * 52.5].sort((a, b) => a - b);
      chalkLine(-w, -w + lineWidth, a, b);
      chalkLine(w - lineWidth, w, a, b);
      const v = end * (52.5 - d);
      chalkLine(-w, w, v - lineWidth / 2, v + lineWidth / 2);
    }
    const mark = end * 41.5;
    chalkLine(-0.081, 0.081, mark - 0.08, mark + 0.08);
    if (level > 0) {
      const [a, b] = end > 0 ? [Math.PI + 0.65, 2 * Math.PI - 0.65] : [0.65, Math.PI - 0.65];
      arc(0, mark, 9.11, a, b, 16);
      const z = end * 52.56;
      for (const u of [-3.72, 3.72])
        beam(out, 'lines', P(u, 0.02, z), P(u, 2.47, z), 0.117, 0.118, chalk);
      beam(out, 'lines', P(-3.74, 2.47, z), P(3.74, 2.47, z), 0.106, 0.106, chalk);
      if (level > 1) {
        const back = z + end * 1.72;
        for (const u of [-3.73, 3.73]) {
          beam(out, 'steel', P(u, 0.05, z), P(u, 0.05, back), 0.071, 0.07, painted);
          beam(out, 'steel', P(u, 0.05, back), P(u, 2.43, z), 0.049, 0.049, painted);
        }
        beam(out, 'steel', P(-3.7, 0.07, back), P(3.7, 0.07, back), 0.069, 0.069, painted);
      }
    }
  }
}

function seats(out, tier, level) {
  const f = frame(tier.side);
  const flip = tier.side === 'east';
  const [near, far] = tier.depth;
  const [low, top] = tier.height;
  const spans = tier.spans.map(([a, b]) => (flip ? [-b, -a] : [a, b])).sort((a, b) => a[0] - b[0]);
  const start = spans[0][0],
    end = spans.at(-1)[1];
  const RP = (x, y, d) => f.P(x, H(y), d);
  const base = tier.type === 'upper' ? low - 2.15 : -2.25;
  quad4(
    out,
    'cast',
    RP(start, top, far),
    RP(end, top, far),
    RP(end, low, near),
    RP(start, low, near),
    concrete,
  );
  quad4(
    out,
    'panel',
    RP(start, base, far),
    RP(end, base, far),
    RP(end, top, far),
    RP(start, top, far),
    darkConcrete,
  );
  quad4(
    out,
    'cast',
    RP(start, base, near),
    RP(start, base, far),
    RP(start, top, far),
    RP(start, low, near),
    concrete,
  );
  quad4(
    out,
    'cast',
    RP(end, base, far),
    RP(end, base, near),
    RP(end, low, near),
    RP(end, top, far),
    concrete,
  );
  const rowCount = level === 3 ? tier.rows : [3, 5, Math.ceil(tier.rows * 0.66)][level];
  const sections =
    level === 0
      ? [
          [start + 0.42, (start + end) / 2 - 0.71],
          [(start + end) / 2 + 0.71, end - 0.42],
        ]
      : spans;
  for (let i = 0; i < rowCount; i++) {
    const a = i / rowCount,
      b = (i + 1) / rowCount;
    const d0 = between(near, far, a + 0.16 / rowCount),
      d1 = between(near, far, b - 0.2 / rowCount);
    const y0 = between(low, top, b) - 0.13,
      y1 = y0 + 0.29;
    for (const [j, [x0, x1]] of sections.entries()) {
      const color = (i + j * 2) % 9 === 0 ? fadedRed : red;
      quad4(out, 'seats', RP(x0, y1, d1), RP(x1, y1, d1), RP(x1, y1, d0), RP(x0, y1, d0), color);
      quad4(
        out,
        'seats',
        RP(x1, y0, d0),
        RP(x0, y0, d0),
        RP(x0, y1, d0),
        RP(x1, y1, d0),
        mix(color, 0.82),
      );
      if (level === 3 && i % 3 === 0)
        for (let x = x0 + 0.43; x < x1 - 0.24; x += 0.92) {
          quad4(
            out,
            'seats',
            RP(x + 0.022, y1 + 0.018, d1),
            RP(x + 0.081, y1 + 0.018, d1),
            RP(x + 0.081, y1 + 0.018, d0 + 0.13),
            RP(x + 0.022, y1 + 0.018, d0 + 0.13),
            wine,
          );
        }
    }
  }
  faceBox(out, 'steel', f, start, end, top + 0.44, top + 0.58, far - 0.34, far + 0.11, trim);
  if (level > 1) {
    for (const [, b] of spans.slice(0, -1))
      beam(
        out,
        'steel',
        RP(b + 0.34, low + 0.9, near),
        RP(b + 0.34, top + 0.9, far),
        0.057,
        0.05,
        painted,
      );
    for (let x = start + 0.33; x < end; x += 4.9)
      faceBox(
        out,
        'steel',
        f,
        x - 0.042,
        x + 0.042,
        top + 0.03,
        top + 0.6,
        far - 0.265,
        far - 0.17,
        painted,
      );
  }
}

function canopy(out, mesh, definition, level) {
  const { side, top, rise } = definition;
  const f = frame(side);
  const ring = outwardRing(definition.ring);
  const depth = ([x, z]) => (x - center[0]) * f.normal[0] + (z - center[1]) * f.normal[1];
  const along = ([x, z]) => (x - center[0]) * f.along[0] + (z - center[1]) * f.along[1];
  const inner = Math.min(...ring.map(depth)),
    outer = Math.max(...ring.map(depth));
  const height = (p) => H(top - 0.7 - rise * (depth(p) - inner));
  const point = (p, sink) => [p[0], height(p) - sink, p[1]];
  mesh.addCap('roof', 'palette:#ffffff', ring, [], height, [0, 1, 0], (p) => p, roof);
  mesh.addCap(
    'roof',
    'palette:#ffffff',
    ring,
    [],
    (p) => height(p) - 0.46,
    [0, -1, 0],
    (p) => p,
    trim,
  );
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    quad4(out, 'steel', point(a, 0.46), point(b, 0.46), point(b, 0), point(a, 0), painted);
  }
  const ds = inner + 0.91;
  const spine = (x, h, d = ds) => f.P(x, H(top - 0.7 - rise * (d - inner) + h), d);
  const ext = ring.map(along);
  const a = Math.min(...ext) + 3.26,
    b = Math.max(...ext) - 3.26;
  const columns = side === 'south' ? [-49, 46] : [a + 6.9, b - 6.9];
  for (const x of columns) {
    beam(
      out,
      'steel',
      f.P(x, H(-2.1), outer - 3.4),
      spine(x, -0.12, outer - 3.4),
      1.03,
      1.18,
      painted,
    );
    if (level > 0)
      beam(
        out,
        'steel',
        f.P(x, H(top - 10.55), outer - 3.4),
        spine(x, -0.11, inner + 10.9),
        0.59,
        0.68,
        painted,
      );
  }
  if (level === 0) return;
  const count = level === 1 ? 9 : level === 2 ? 16 : 23;
  for (const h of [-0.55, 2.14]) beam(out, 'steel', spine(a, h), spine(b, h), 0.25, 0.28, painted);
  for (let i = 0; i < count; i++) {
    const x = between(a, b, i / count),
      y = between(a, b, (i + 1) / count);
    beam(
      out,
      'steel',
      spine(x, i % 2 ? 2.12 : -0.56),
      spine(y, i % 2 ? -0.56 : 2.12),
      0.19,
      0.2,
      painted,
    );
    if (level > 1) {
      beam(
        out,
        'steel',
        spine(x, -0.7, inner + 1.65),
        spine(x, -0.7, outer - 1.79),
        0.26,
        0.28,
        painted,
      );
      if (i % 2 === 0)
        faceBox(
          out,
          'display',
          f,
          x - 0.34,
          x + 0.34,
          top - 1.52,
          top - 1.1,
          inner + 0.37,
          inner + 0.85,
          chalk,
        );
    }
  }
}

function windows(out, f, span, floors, depth, level) {
  const [a, b] = span;
  for (const [bottom, top] of floors) {
    faceBox(out, 'windows', f, a, b, bottom, top, depth, depth + 0.13, darkGlass);
    faceBox(out, 'panel', f, a - 0.28, b + 0.28, top, top + 0.48, depth - 0.33, depth + 0.44, pale);
    if (level < 1) continue;
    const count = Math.ceil((b - a) / (level === 1 ? 7.2 : 3.45));
    for (let i = 1; i < count; i++) {
      const x = between(a, b, i / count);
      faceBox(
        out,
        'steel',
        f,
        x - 0.11,
        x + 0.11,
        bottom,
        top,
        depth - 0.25,
        depth + 0.26,
        painted,
      );
      if (level > 1 && i % 4 === 0)
        faceBox(
          out,
          'windows',
          f,
          x + 0.14,
          x + Math.min(1.41, ((b - a) / count) * 0.37),
          bottom + 0.2,
          top - 0.22,
          depth + 0.13,
          depth + 0.168,
          blueGlass,
        );
    }
  }
}

function architecture(out, mesh, level) {
  const north = site.boxes.find((b) => b.id === site.northWay);
  extrude(mesh, 'panel', north.ring, H(-1.66), H(13.34), concrete);
  const suite = facade(xz(0, -69.72), across);
  windows(
    out,
    suite,
    [-33.81, 32.36],
    [
      [1.52, 4.03],
      [5.14, 8.06],
      [9.0, 12.42],
    ],
    0.52,
    level,
  );
  box(out, 'roof', -36.16, 34.32, 13.04, 13.54, -77.92, -68.76, roof);
  box(out, 'cast', -38.31, 35.32, -0.87, 1.61, -68.38, -65.09, pale);
  if (level > 0) {
    for (const [a, b] of [
      [-32.1, -6.1],
      [4.6, 30.4],
    ])
      box(out, 'seats', a, b, 1.38, 1.66, -66.91, -65.48, red);
  }
  const west = frame('west');
  faceBox(out, 'panel', west, -66.89, 71.71, -1.68, 7.91, 79.25, 92.1, concrete);
  faceBox(out, 'panel', west, -16.42, 33.36, -1.51, 33.91, 80.21, 96.52, darkConcrete);
  windows(
    out,
    west,
    [-15.61, 32.58],
    [
      [26.8, 30.1],
      [30.84, 33.66],
    ],
    96.56,
    level,
  );
  // Press box glass visible from the seating bowl.
  windows(out, frame('east'), [-32.61, 15.51], [[28.71, 32.77]], -80.15, level);
  faceBox(out, 'panel', west, -53.45, 68.03, 8.89, 12.21, 59.54, 80.63, darkConcrete);
  if (level > 0)
    windows(out, frame('east'), [-67.9, 53.34], [[9.52, 11.68]], -59.52, level === 1 ? 0 : level);
  faceBox(out, 'roof', west, -18.15, 34.99, 33.92, 35.23, 78.47, 97.34, roof);
  if (level > 0) windows(out, west, [-65.86, 71.07], [[3.11, 6.32]], 92.16, level);
  const east = frame('east');
  faceBox(out, 'panel', east, -72.42, 55.18, -1.67, 11.2, 86.58, 102.57, concrete);
  faceBox(out, 'steel', east, -71.25, 53.93, 13.07, 17.68, 100.93, 102.72, wine);
  faceBox(out, 'panel', east, -71.62, 55.19, 15.83, 18.46, 71.34, 102.58, darkConcrete);
  if (level > 0)
    windows(out, west, [-54.96, 71.1], [[16.32, 17.94]], -71.32, level === 1 ? 0 : level);
  windows(
    out,
    east,
    [-70.73, 53.62],
    [
      [7.41, 10.18],
      [18.43, 23.17],
      [26.91, 31.26],
    ],
    102.61,
    level,
  );
  if (level > 0)
    for (let x = -67; x < 54; x += 12.32) {
      faceBox(out, 'steel', east, x - 1.02, x + 1.02, -0.9, 34.3, 101.39, 103.02, trim);
      faceBox(out, 'seats', east, x - 0.45, x + 0.45, 7.79, 25.93, 102.73, 103.15, wine);
    }
  const end = frame('south');
  faceBox(out, 'panel', end, -49.4, 49.3, -1.75, 7.87, 86.88, 95.86, concrete);
  if (level > 0) windows(out, end, [-45.92, 46.91], [[3.88, 6.66]], 95.88, level);
}

function videoBoard(out, board, level) {
  const { u, v, width, h, angle } = board;
  const a = Math.cos(angle),
    b = Math.sin(angle);
  const f = facade(xz(u, v), [across[0] * a + long[0] * b, across[1] * a + long[1] * b]);
  const w = width * 0.5;
  for (const x of [-w * 0.73, w * 0.73]) {
    faceBox(out, 'steel', f, x - 0.54, x + 0.54, -1.81, h + 0.33, -1.03, 0.04, painted);
    if (level > 1) faceBox(out, 'cast', f, x - 1.15, x + 1.15, -2.09, 1.07, -1.71, 0.71, concrete);
  }
  faceBox(out, 'steel', f, -w, w, h, h + w * 0.98, -0.72, 0.24, charcoal);
  faceBox(
    out,
    'display',
    f,
    -w + 0.37,
    w - 0.37,
    h + 0.36,
    h + w * 0.98 - 0.37,
    0.247,
    0.325,
    screen,
  );
  if (level > 1)
    for (let i = 1; i < 7; i++) {
      const yy = h + 0.77 + w * 0.103 * i;
      quad4(
        out,
        'display',
        f.P(-w + 0.45, H(yy), 0.333),
        f.P(w - 0.45, H(yy), 0.333),
        f.P(w - 0.45, H(yy + 0.022), 0.333),
        f.P(-w + 0.45, H(yy + 0.022), 0.333),
        mix(blueGlass, 0.44),
      );
    }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedField(out, mesh, level);
  for (const tier of site.tiers) seats(out, tier, level);
  architecture(out, mesh, level);
  for (const roof of site.roofs) canopy(out, mesh, roof, level);
  for (const board of site.boards) videoBoard(out, board, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
