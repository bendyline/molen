import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import plan from '../stoa-plan.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.94),
  ancient: surface('wall', 'stone_limestone_weathered', 0.97),
  screen: surface('wall', 'stone_sandstone_raw', 0.96),
  timber: surface('trim', 'wood_plain', 0.96),
  path: surface('trim', 'gravel', 0.98),
};

const colors = palette({
  cream: 'd7cdbc',
  white: 'ddd3be',
  beige: 'c5b397',
  ochre: 'b8a780',
  patina: 'cec0b8',
  shadow: '9d8f84',
  wood: '574131',
  sandy: '9e8c6c',
  dry: '8d8969',
});
const [axis, across] = plan.axes;
const p = (x, y, z) => [x * axis[0] + z * across[0], y, x * axis[1] + z * across[1]];
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function stock(x, z) {
  const grid = plan.stock;
  const index = (samples, value) => Math.max(0, samples.findIndex((k) => k > value) - 1);
  const i = index(grid.x, x);
  const j = index(grid.z, z);
  const u = (x - grid.x[i]) / (grid.x[i + 1] - grid.x[i]);
  const v = (z - grid.z[j]) / (grid.z[j + 1] - grid.z[j]);
  return mix(
    mix(grid.heights[j][i], grid.heights[j][i + 1], u),
    mix(grid.heights[j + 1][i], grid.heights[j + 1][i + 1], u),
    v,
  );
}

function box(out, slot, a, b, low, high, c, d, color, bevel = 0) {
  const bottom = [p(a, low, c), p(a, low, d), p(b, low, d), p(b, low, c)];
  const top = (y, offset) => [
    p(a + offset, y, c + offset),
    p(a + offset, y, d - offset),
    p(b - offset, y, d - offset),
    p(b - offset, y, c + offset),
  ];
  loft(
    out,
    slot,
    bevel ? [bottom, top(high - bevel, 0), top(high, bevel)] : [bottom, top(high, 0)],
    color,
  );
}

// A footing reaches into the retained grade and leaves the measured terrace edge level.
function footing(out, slot, a, b, c, d, high, color, skirt = 0.27) {
  const corners = [
    [a, c],
    [a, d],
    [b, d],
    [b, c],
  ];
  const ring = (height) => corners.map(([x, z]) => p(x, height(x, z), z));
  loft(
    out,
    slot,
    [ring((x, z) => Math.min(high - 0.07, stock(x, z) - skirt)), ring(() => high)],
    color,
  );
}

function courses(out, a, b, c, d, detail, y, rise, slot = 'ancient') {
  const along = b - a >= d - c;
  const length = along ? b - a : d - c;
  const segments = Math.ceil(length / [10, 4.5, 2.0, 1.35][detail]);
  const levels = detail < 2 ? 1 : 2;
  const at = (u, v) => [mix(a, b, u), mix(c, d, v)];
  for (let j = 0; j < levels; j++) {
    for (let i = 0; i < segments; i++) {
      const nudge = (k) => (k === 0 || k === segments ? 0 : Math.sin((k + j * 0.52) * 2.37) * 0.23);
      const from = (i + nudge(i)) / segments;
      const to = (i + 1 + nudge(i + 1)) / segments;
      const gap = detail > 1 ? 0.017 / length : 0.006 / length;
      const [x0, z0] = along ? at(from + gap, 0) : at(0, from + gap);
      const [x1, z1] = along ? at(to - gap, 1) : at(1, to - gap);
      const height = y((x0 + x1) / 2, (z0 + z1) / 2) + 0.022 * Math.sin(i * 2.27 + j);
      const tint = blend(
        slot === 'ancient' ? colors.patina : colors.cream,
        slot === 'ancient' ? colors.shadow : colors.beige,
        0.42 + 0.28 * Math.sin(i * 3.191 + j),
      );
      const bottom = height + (rise * j) / levels - (j === 0 ? 0.19 : 0);
      const top = height + (rise * (j + 1)) / levels;
      box(out, slot, x0, x1, bottom, top, z0, z1, tint, detail > 1 ? 0.017 : 0);
    }
  }
}

function slab(out, detail, a, b, c, d, y, tint) {
  const count = detail < 2 ? 1 : Math.ceil((b - a) / 4.8);
  for (let i = 0; i < count; i++) {
    const x0 = mix(a, b, i / count);
    const x1 = mix(a, b, (i + 1) / count);
    box(out, 'dressed', x0 + 0.004, x1 - 0.004, y - 0.19, y, c, d, tint, detail > 1 ? 0.012 : 0);
  }
}

function eastTerrace(out, detail) {
  const t = plan.terrace;
  const y = t.deckLevel;
  footing(out, 'ancient', t.west, t.east, t.north, t.north + 0.67, y + 0.14, colors.patina);
  const count = [1, 6, 12, 17][detail];
  for (let i = 0; i < count; i++) {
    const a = mix(t.west, t.east, i / count);
    const b = mix(t.west, t.east, (i + 1) / count);
    const tint = blend(colors.beige, colors.patina, 0.34 + 0.3 * Math.sin(i * 2.27));
    footing(out, 'dressed', a, b - 0.009, t.south - 0.61, t.south, y - 0.18, tint);
  }
  footing(out, 'ancient', t.east - 0.46, t.east, t.north + 0.63, t.south - 0.56, y, colors.patina);
  box(
    out,
    'path',
    t.west,
    t.east - 0.37,
    y - 0.21,
    y - 0.025,
    t.north + 0.55,
    t.south - 0.56,
    colors.dry,
  );
  slab(out, detail, t.west, t.east - 1.2, 2.18, 3.39, y + 0.076, colors.cream);
  slab(out, detail, t.west, t.east, t.south - 0.52, t.south, y + 0.01, colors.white);
  for (const [i, [a, b, h]] of [
    [-13.5, 2.0, 0.26],
    [2.0, 14, 0.13],
    [14, 28, 0.24],
    [28, 35.75, 0.18],
  ].entries()) {
    // The weathered north edge has low projecting courses and irregular setbacks.
    courses(out, a, b, t.north + 0.02, t.north + 0.65, detail, () => y + 0.05, h + (i % 2) * 0.03);
  }
  if (detail > 0) {
    for (let i = 0; i < 3; i++) {
      box(
        out,
        'dressed',
        33.2 + 0.73 * i,
        35.76,
        y - 0.54,
        y - 0.12 * i,
        1.0 + 0.09 * i,
        4.39 - 0.11 * i,
        i % 2 ? colors.beige : colors.cream,
        0.018,
      );
    }
  }
}

function pier(out, x, z, width, low, top, detail, color) {
  const w = width / 2;
  box(out, 'ancient', x - w, x + w, low, top, z - w, z + w, color, detail > 1 ? 0.052 : 0);
  if (detail > 0) {
    const capital = w + 0.105;
    box(
      out,
      'dressed',
      x - capital,
      x + capital,
      top - 0.22,
      top - 0.06,
      z - capital,
      z + capital,
      colors.beige,
      0.034,
    );
  }
}

function westernLevel(out, detail) {
  const m = plan.lowerChamber;
  const at = (x, z) => stock(x, z) + 0.03;
  courses(out, -36.01, m.west + 0.04, -4.36, -3.72, detail, at, 0.68);
  courses(out, -36.04, -35.31, -3.72, 4.36, detail, at, 0.62);
  courses(out, -35.4, -21.1, 3.82, 4.45, detail, at, 0.24, 'dressed');
  for (const x of [-31.9, -26.92, -22.45]) {
    courses(out, x, x + 0.57, -3.66, -0.73, detail, at, 0.35);
  }
  for (const [i, x] of plan.lowPiers.entries()) {
    const z = -0.96;
    const base = stock(x, z);
    if (detail > 0)
      box(
        out,
        'dressed',
        x - 0.39,
        x + 0.39,
        base - 0.15,
        base + 0.11,
        z - 0.39,
        z + 0.39,
        colors.beige,
      );
    pier(
      out,
      x,
      z,
      0.53 + 0.03 * Math.sin(i),
      base - 0.1,
      Math.min(m.deckLevel - 0.14, base + (i === 0 ? 2.18 : 1.92)),
      detail,
      colors.patina,
    );
  }
  for (const [x, z, length, width, height] of plan.innerFragments) {
    if (detail === 0 && length < 0.85) continue;
    const g = stock(x, z);
    box(
      out,
      'ancient',
      x - length / 2,
      x + length / 2,
      g - 0.14,
      g + height,
      z - width / 2,
      z + width / 2,
      colors.patina,
      detail > 0 ? 0.052 : 0,
    );
  }
  const deck = m.deckLevel;
  footing(out, 'ancient', m.west, m.east, m.north, m.north + 0.66, deck - 0.14, colors.patina);
  footing(
    out,
    'ancient',
    m.east - 0.63,
    m.east,
    m.north + 0.62,
    m.south,
    deck - 0.14,
    colors.patina,
  );
  for (const z of [-2.53, 0.76]) {
    pier(out, m.west + 0.07, z, 0.73, stock(m.west, z) - 0.14, deck - 0.19, detail, colors.beige);
  }
  box(
    out,
    'timber',
    m.west - 0.13,
    m.east,
    deck - 0.25,
    deck - 0.085,
    m.north + 0.53,
    m.south,
    colors.wood,
  );
  box(
    out,
    'dressed',
    m.west - 0.1,
    m.east,
    deck - 0.08,
    deck + 0.066,
    m.north + 0.19,
    m.south,
    colors.cream,
  );
  if (detail > 0) {
    const lintels = detail > 1 ? 10 : 5;
    for (let i = 0; i < lintels; i++) {
      const x = mix(m.west + 0.27, m.east - 0.3, i / (lintels - 1));
      box(
        out,
        'timber',
        x - 0.076,
        x + 0.076,
        deck - 0.375,
        deck - 0.22,
        m.north + 0.42,
        m.south - 0.07,
        colors.wood,
      );
    }
    for (const [a, b, c, d] of [
      [m.west + 0.7, m.east - 0.63, -3.41, -2.96],
      [m.east - 1.2, m.east - 0.52, -2.93, 0.89],
    ]) {
      courses(out, a, b, c, d, detail, at, 0.34, 'dressed');
    }
  }
  const s = plan.westStair;
  const base = stock(s.west, (s.north + s.south) / 2) + 0.02;
  const wall = [
    [s.west, s.south],
    [s.west, 4.42],
    [s.east, 4.42],
    [s.east, s.south],
  ];
  const height = (x) => mix(base + 0.36, s.deckLevel + 0.17, (x - s.west) / (s.east - s.west));
  loft(
    out,
    'ancient',
    [wall.map(([x, z]) => p(x, stock(x, z) - 0.22, z)), wall.map(([x, z]) => p(x, height(x), z))],
    colors.patina,
  );
  const steps = [5, 9, 13, 13][detail];
  for (let i = 0; i < steps; i++) {
    const x = mix(s.west, s.east, i / steps);
    const y = mix(base, s.deckLevel, (i + 1) / steps);
    const xEnd = mix(s.west, s.east, (i + 1) / steps);
    footing(
      out,
      'dressed',
      x,
      xEnd,
      s.north,
      s.south,
      y,
      i % 3 === 1 ? colors.beige : colors.cream,
      0.2,
    );
  }
  slab(
    out,
    detail,
    s.east,
    plan.terrace.west + 0.07,
    s.north - 0.3,
    s.south,
    s.deckLevel,
    colors.cream,
  );
}

function shaftSection(out, slot, x, z, low, high, a, b, detail, flutes, color) {
  const count = [7, 10, 24, 60][detail];
  const ring = (y, r) =>
    Array.from({ length: count }, (_, i) => {
      const angle = (-2 * Math.PI * i) / count;
      const ridge = flutes && detail >= 2 && i % (detail === 3 ? 3 : 2) !== 0 ? 0.91 : 1;
      return p(x + r * ridge * Math.cos(angle), y, z + r * ridge * Math.sin(angle));
    });
  const bottom = ring(low, a);
  const top = ring(high, b);
  const center = p(x, high, z);
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    const vertices = [bottom[i], bottom[next], top[next], top[i]];
    quad(out, slot, vertices, normalFor(vertices[0], vertices[1], vertices[2]), color);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      [center, top[i], top[next]],
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  }
}

function columns(out, detail) {
  const { start, spacing, z, heights } = plan.upperColumns;
  const upper = 1.746;
  const exits = plan.endDoorColumns.positions.map((x, i) => [x, plan.endDoorColumns.heights[i]]);
  const row = [...heights.map((height, i) => [start + spacing * i, height]), ...exits];
  for (const [i, [x, height]] of row.entries()) {
    const full = height > 4;
    if (detail === 0 && !full && i % 2 !== 0) continue;
    const radius = 0.3 + 0.019 * Math.sin(i * 3.41);
    const tint = blend(colors.white, colors.beige, 0.17 + 0.13 * Math.cos(i * 2.61));
    if (full || detail > 0) {
      box(
        out,
        'dressed',
        x - 0.39,
        x + 0.39,
        upper - 0.033,
        upper + 0.08,
        z - 0.35,
        z + 0.35,
        tint,
        detail > 1 ? 0.019 : 0,
      );
    }
    if (detail < 2) {
      shaftSection(
        out,
        'dressed',
        x,
        z,
        upper + 0.039,
        upper + height,
        radius,
        radius * 0.79,
        detail,
        false,
        tint,
      );
    } else {
      const fractions = full ? [0, 0.22, 0.53, 0.79, 1] : [0, 0.56, 1];
      for (let k = 1; k < fractions.length; k++) {
        const a = fractions[k - 1];
        const b = fractions[k];
        const old = (k + i) % 3 === 0 || (!full && k === 2);
        const flutes = full || i % 3 === 1 || i % 4 === 2;
        shaftSection(
          out,
          old ? 'ancient' : 'dressed',
          x,
          z,
          upper + height * a + 0.007,
          upper + height * b,
          radius * (1 - 0.18 * a),
          radius * (1 - 0.18 * b),
          detail,
          flutes && (old || (full && i % 2 === 0)),
          old ? colors.patina : tint,
        );
      }
    }
    if (!full) continue;
    const top = upper + height;
    if (detail > 0)
      shaftSection(
        out,
        'dressed',
        x,
        z,
        top - 0.076,
        top + 0.105,
        radius * 0.81,
        radius * 1.17,
        detail < 2 ? 1 : 2,
        false,
        colors.beige,
      );
    box(
      out,
      'dressed',
      x - 0.43,
      x + 0.43,
      top + 0.075,
      top + 0.18,
      z - 0.35,
      z + 0.35,
      colors.cream,
      detail >= 2 ? 0.032 : 0,
    );
  }
  const beams = [
    [start, start + spacing * 2, 4.32],
    [exits[0][0], exits[1][0], 4.56],
  ];
  for (const [a, b, h] of beams) {
    box(
      out,
      'timber',
      a - 0.43,
      b + 0.43,
      upper + h + 0.15,
      upper + h + 0.51,
      z - 0.22,
      z + 0.22,
      colors.wood,
      detail > 1 ? 0.029 : 0,
    );
  }
}

function lattice(out, a, b, y, z, detail) {
  const top = y + 1.32;
  if (detail === 0) {
    box(out, 'screen', a, b, y, top, z - 0.09, z + 0.09, colors.ochre);
    return;
  }
  const sill = y + 0.082;
  box(out, 'screen', a, b, y, sill + 0.01, z - 0.11, z + 0.11, colors.ochre);
  box(out, 'screen', a, b, top - 0.09, top, z - 0.11, z + 0.11, colors.beige);
  box(out, 'screen', a, a + 0.11, sill, top, z - 0.11, z + 0.11, colors.beige);
  box(out, 'screen', b - 0.11, b, sill, top, z - 0.11, z + 0.11, colors.beige);
  if (detail <= 1) {
    box(out, 'screen', a + 0.1, b - 0.1, sill, top - 0.09, z - 0.068, z + 0.068, colors.ochre);
    return;
  }
  const lo = a + 0.11;
  const hi = b - 0.11;
  const bottom = sill + 0.012;
  const yEnd = top - 0.11;
  const height = yEnd - bottom;
  const spacing = detail === 2 ? 0.277 : 0.157;
  for (const direction of [-1, 1]) {
    const run = 0.79 * direction;
    for (let x = lo - 0.81; x < hi + 0.81; x += spacing) {
      const left = (lo - x) / run;
      const right = (hi - x) / run;
      const from = Math.max(0, Math.min(left, right));
      const to = Math.min(1, Math.max(left, right));
      if (to - from < 0.055) continue;
      beam(
        out,
        'screen',
        p(x + from * run, bottom + from * height, z),
        p(x + to * run, bottom + to * height, z),
        0.043,
        0.063,
        colors.beige,
      );
    }
  }
}

function screens(out, detail) {
  const { start, z, spacing } = plan.upperColumns;
  const y = plan.terrace.deckLevel + 0.071;
  const at = (i) => start + i * spacing;
  for (let i = 0; i < 4; i++) {
    const a = at(i) + 0.34;
    const b = at(i + 1) - 0.34;
    box(
      out,
      'screen',
      a,
      b,
      y,
      y + 1.42,
      z - 0.115,
      z + 0.115,
      colors.ochre,
      detail > 1 ? 0.028 : 0,
    );
    if (detail > 1) {
      box(
        out,
        'dressed',
        a + 0.02,
        b - 0.02,
        y + 1.35,
        y + 1.45,
        z - 0.156,
        z + 0.135,
        colors.beige,
        0.012,
      );
      box(out, 'dressed', a, a + 0.1, y + 0.19, y + 1.36, z + 0.086, z + 0.164, colors.cream);
    }
  }
  const eastScreens = [at(12), at(13), at(14), at(15), ...plan.endDoorColumns.positions];
  for (const [i, a] of eastScreens.slice(0, -1).entries()) {
    lattice(out, a + 0.34, eastScreens[i + 1] - 0.34, y, z, detail);
  }
}

function build(out, detail) {
  eastTerrace(out, detail);
  westernLevel(out, detail);
  columns(out, detail);
  screens(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
