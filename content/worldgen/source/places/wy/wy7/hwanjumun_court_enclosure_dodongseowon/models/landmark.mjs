import { readFileSync } from 'node:fs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const { axis, front, arms, bodyWidth, copingWidth, innerCheekTip } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url)),
);
export const surfaces = {
  earth: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  foundation: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  fragments: { slot: 'trim', graph: 'slate', roughness: 0.98 },
};

const earth = ['b5a587', 'b8a88b', 'b4a484', 'b6a386'].map(rgb);
const base = ['797468', '83796c', '928674', '867d6e', '8c8272', '81786b', '8a806d'].map(rgb);
const tile = ['485160', '58606a', '5e6570', '525c67', '525865'].map(rgb);
const fragment = ['5f615d', '626360', '666760', '5d5e5a', '656762'].map(rgb);
const incised = rgb('50524f');
const mark = rgb('747772');
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const palette = (colors, i) => colors[Math.abs(i) % colors.length];
const range = (a, b, t) => a + (b - a) * t;
const clamp = (v) => Math.min(1, Math.max(0, v));

function quad(out, slot, [a, b, c, d], outward, color) {
  const e = b.map((v, i) => v - a[i]);
  const f = c.map((v, i) => v - a[i]);
  const cross = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  if (cross.reduce((s, v, i) => s + v * outward[i], 0) > 0) quad4(out, slot, a, b, c, d, color);
  else quad4(out, slot, d, c, b, a, color);
}

function frame(arm) {
  const at = (t) => {
    const at = clamp(t) * (arm.stations.length - 1);
    const i = Math.min(Math.floor(at), arm.stations.length - 2);
    const fraction = at - i;
    const a = arm.stations[i],
      b = arm.stations[i + 1];
    const toe = range(a.toe, b.toe, fraction);
    const crest = range(a.crest, b.crest, fraction);
    return {
      buried: Math.min(range(a.base, b.base, fraction) - 0.21, toe - 0.084),
      stoneTop: range(toe, crest, 0.36),
      earthTop: crest - 0.101,
      crest,
      taper: clamp((t * arm.length) / 0.76),
    };
  };
  const point = (t, y, d) =>
    P(
      range(arm.start[0], arm.outside[0], t) + arm.normal[0] * d,
      y,
      range(arm.start[1], arm.outside[1], t) + arm.normal[1] * d,
    );
  const front = P(arm.normal[0], 0, arm.normal[1]);
  const outer = P(arm.along[0], 0, arm.along[1]);
  const bodyHalf = (state) => range(0.095, bodyWidth * 0.5, state.taper);
  const tileHalf = (state) => range(0.101, copingWidth * 0.5, state.taper);
  return { at, point, front, outer, bodyHalf, tileHalf };
}

function solidWall(out, f, arm, level) {
  const n = Math.ceil(arm.length / [1.91, 1.08, 0.61, 0.43][level]);
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const aa = f.at(a),
      bb = f.at(b);
    for (const s of [-1, 1]) {
      const face = f.front.map((v) => v * s);
      const d = s * f.bodyHalf(aa),
        e = s * f.bodyHalf(bb);
      const p = (t, y, x) => f.point(t, y, x);
      quad(
        out,
        'foundation',
        [p(a, aa.buried, d), p(b, bb.buried, e), p(b, bb.stoneTop, e), p(a, aa.stoneTop, d)],
        face,
        palette(base, i + 2),
      );
      quad(
        out,
        'earth',
        [p(a, aa.stoneTop, d), p(b, bb.stoneTop, e), p(b, bb.earthTop, e), p(a, aa.earthTop, d)],
        face,
        palette(earth, Math.floor(i / 4) + 2),
      );
    }
  }
  for (const t of [0, 1]) {
    const s = f.at(t),
      d = f.bodyHalf(s),
      p = (y, v) => f.point(t, y, v);
    const outward = f.outer.map((v) => v * (t ? 1 : -1));
    quad(
      out,
      'foundation',
      [p(s.buried, -d), p(s.buried, d), p(s.stoneTop, d), p(s.stoneTop, -d)],
      outward,
      base[2],
    );
    quad(
      out,
      'earth',
      [p(s.stoneTop, -d), p(s.stoneTop, d), p(s.earthTop, d), p(s.earthTop, -d)],
      outward,
      earth[2],
    );
  }
}

function coping(out, f, arm, level) {
  const tight = [0.83, 0.42, 0.284, 0.268][level];
  const begin = (innerCheekTip - Math.abs(arm.start[0])) / Math.abs(arm.outside[0] - arm.start[0]);
  const panels = Math.ceil(arm.length / tight);
  const cheekPanels = Math.ceil((-begin * arm.length) / tight);
  const ends = [
    ...Array.from({ length: cheekPanels }, (_, i) => range(begin, 0, i / cheekPanels)),
    ...Array.from({ length: panels + 1 }, (_, i) => i / panels),
  ];
  const deck = [
    [-1, -0.097],
    [-0.72, -0.063],
    [-0.36, -0.004],
    [0, 0.042],
    [0.36, -0.004],
    [0.72, -0.063],
    [1, -0.097],
  ];
  const waves =
    level === 0
      ? [
          [0, 0.02],
          [1, 0.02],
        ]
      : level === 1
        ? [
            [0, 0.018],
            [0.47, -0.004],
            [1, 0.018],
          ]
        : [
            [0, 0.026],
            [0.16, 0.013],
            [0.48, -0.016],
            [0.76, -0.006],
            [1, 0.026],
          ];
  const top = (t, [v, y], wave) => {
    const state = f.at(t);
    const varied = range(0.54, 1, state.taper) * wave * (0.71 + Math.abs(v) * 0.29);
    return f.point(t, state.crest + y + varied, v * f.tileHalf(state));
  };
  for (let i = 0; i < ends.length - 1; i++) {
    const from = ends[i];
    const to = ends[i + 1];
    for (let h = 1; h < waves.length; h++) {
      const [p, va] = waves[h - 1],
        [q, vb] = waves[h];
      const a = range(from, to, p),
        b = range(from, to, q);
      for (let j = 1; j < deck.length; j++) {
        const shade = palette(tile, i + Math.floor(j / 2) + Number(h === 1));
        quad(
          out,
          'tile',
          [
            top(a, deck[j - 1], va),
            top(b, deck[j - 1], vb),
            top(b, deck[j], vb),
            top(a, deck[j], va),
          ],
          [0, 1, 0],
          shade,
        );
      }
      for (const v of [-1, 1]) {
        const fa = top(a, [v, -0.097], va),
          fb = top(b, [v, -0.097], vb);
        const sa = f.at(a),
          sb = f.at(b);
        const ba = f.point(a, sa.earthTop - 0.054, v * f.bodyHalf(sa));
        const bb = f.point(b, sb.earthTop - 0.054, v * f.bodyHalf(sb));
        quad(
          out,
          'tile',
          [ba, bb, fb, fa],
          f.front.map((x) => x * v),
          palette(tile, i + 2),
        );
      }
    }
    if (level > 0 && (level > 1 || i % 2 === 0)) {
      const t = range(from, to, 0.1);
      const s = f.at(t);
      const radius = level === 3 ? 0.048 : 0.039;
      const segments = level === 3 ? 12 : level === 2 ? 8 : 6;
      for (const side of [-1, 1]) {
        const face = side * (f.tileHalf(s) + 0.008);
        const y = s.crest - 0.089;
        const center = f.point(t, y, face);
        const round = (a) =>
          f.point(t + (Math.cos(a) * radius) / arm.length, y + Math.sin(a) * radius, face);
        for (let j = 0; j < segments; j++) {
          const a = round((j * 2 * Math.PI) / segments);
          const b = round(((j + 1) * 2 * Math.PI) / segments);
          const flip = side * Math.sign(arm.start[0]) < 0;
          if (flip) tri(out, 'tile', center, b, a, tile[2]);
          else tri(out, 'tile', center, a, b, tile[2]);
        }
      }
    }
  }
  for (const t of [begin, 1]) {
    const state = f.at(t);
    const outward = f.outer.map((v) => v * (t === 1 ? 1 : -1));
    for (let j = 1; j < deck.length; j++) {
      const a = deck[j - 1],
        b = deck[j];
      quad(
        out,
        'tile',
        [
          f.point(t, state.earthTop - 0.025, a[0] * f.bodyHalf(state)),
          f.point(t, state.earthTop - 0.025, b[0] * f.bodyHalf(state)),
          top(t, b, 0.024),
          top(t, a, 0.024),
        ],
        outward,
        tile[1],
      );
    }
  }
}

function fieldstone(out, f, arm, level) {
  if (level === 0) return;
  const count = Math.ceil(arm.length / [0, 0.63, 0.42, 0.32][level]);
  const rows = level === 1 ? 2 : 3;
  for (const side of [-1, 1])
    for (let row = 0; row < rows; row++)
      for (let i = 0; i < count; i++) {
        const a = clamp((i + 0.077 + (row % 2) * 0.21) / count);
        const b = clamp((i + 0.943 + (row % 2) * 0.21) / count);
        if (b - a < 0.005 || a < 0.006) continue;
        const first = f.at(a),
          last = f.at(b);
        const low = row / rows,
          high = (row + 0.82) / rows;
        const stoneY = (s, t) => range(s.buried + 0.19, s.stoneTop, t);
        const bump = 0.011 + ((i * 5 + row * 7) % 9) * 0.0022;
        const from = side * (f.bodyHalf(first) + bump),
          to = side * (f.bodyHalf(last) + bump);
        const bumpTop = bump * (row % 2 ? 0.64 : 0.81);
        const back = (i % 3) * 0.016;
        const n = f.front.map((x) => x * side);
        quad(
          out,
          'foundation',
          [
            f.point(a, stoneY(first, low) + back, from),
            f.point(b, stoneY(last, low) + 0.009, to),
            f.point(b, stoneY(last, high) - back, side * (f.bodyHalf(last) + bumpTop)),
            f.point(a, stoneY(first, high) + 0.017, side * (f.bodyHalf(first) + bumpTop)),
          ],
          n,
          palette(base, i + row * 2),
        );
      }
}

function fragments(out, f, arm, level) {
  if (level === 0) return;
  const count = Math.ceil(arm.length / [0, 0.77, 0.57, 0.44][level]);
  const bands = level === 1 ? 3 : 5;
  for (const side of [-1, 1])
    for (let row = 0; row < bands; row++)
      for (let i = 0; i < count; i++) {
        const offset = (row % 3) * 0.17;
        const width = 0.65 + ((i * 7 + row * 3) % 5) * 0.052;
        const a = clamp((i + offset + 0.05) / count),
          b = clamp((i + offset + width) / count);
        if (b - a < 0.008 || a < 0.008) continue;
        const first = f.at(a),
          last = f.at(b);
        const low = (row + 0.58) / (bands + 0.39);
        const y = range(first.stoneTop, first.earthTop, low);
        const z = range(last.stoneTop, last.earthTop, low) + (((i + row) % 3) - 1) * 0.008;
        const off = 0.013 + ((row * 7 + i) % 6) * 0.0019;
        const start = side * (f.bodyHalf(first) + off),
          end = side * (f.bodyHalf(last) + off);
        const thick = [0, 0.031, 0.024, 0.027][level];
        const face = f.front.map((v) => side * v);
        quad(
          out,
          'fragments',
          [
            f.point(a, y, start),
            f.point(b, z, end),
            f.point(b, z + thick, end),
            f.point(a, y + thick * 0.88, start),
          ],
          face,
          palette(fragment, i + row),
        );
        if (level === 3)
          quad(
            out,
            'fragments',
            [
              f.point(a, y + thick * 0.88, start),
              f.point(b, z + thick, end),
              f.point(b, z + thick, side * f.bodyHalf(last)),
              f.point(a, y + thick * 0.88, side * f.bodyHalf(first)),
            ],
            [0, 1, 0],
            fragment[2],
          );
      }
}

function rosettes(out, f, arm, level) {
  if (level < 2) return;
  const steps = level === 2 ? 9 : 15;
  const count = Math.round(arm.length / 1.37);
  for (const side of [-1, 1])
    for (let i = 0; i < count; i++) {
      const t = (i + 0.73) / count;
      const state = f.at(t);
      const y = range(state.stoneTop, state.earthTop, i % 3 === 0 ? 0.37 : 0.46);
      const radius = 0.061 + ((i * 3) % 5) * 0.0047;
      const surface = side * (f.bodyHalf(state) + 0.026);
      const center = f.point(t, y, surface);
      const make = (angle, r, d = surface) =>
        f.point(t + (Math.cos(angle) * r) / arm.length, y + Math.sin(angle) * r, d);
      for (let n = 0; n < steps; n++) {
        const a = (n / steps) * Math.PI * 2,
          b = ((n + 1) / steps) * Math.PI * 2;
        const p = make(a, radius),
          q = make(b, radius);
        const flip = side * Math.sign(arm.start[0]) < 0;
        if (flip) tri(out, 'fragments', center, q, p, palette(fragment, n));
        else tri(out, 'fragments', center, p, q, palette(fragment, n));
        if (level !== 3) continue;
        const inner = radius * 0.35,
          outer = radius * (n % 3 === 0 ? 0.77 : 0.69),
          depth = surface + side * 0.0017;
        const rr = make((a + b) * 0.5, outer, depth),
          r0 = make(a + 0.05, inner, depth),
          r1 = make(b - 0.05, inner, depth);
        if (flip) tri(out, 'fragments', rr, r0, r1, n % 2 ? mark : incised);
        else tri(out, 'fragments', rr, r1, r0, n % 2 ? mark : incised);
      }
    }
}

function build(out, level) {
  for (const arm of arms) {
    const oriented = frame(arm);
    solidWall(out, oriented, arm, level);
    coping(out, oriented, arm, level);
    fieldstone(out, oriented, arm, level);
    fragments(out, oriented, arm, level);
    rosettes(out, oriented, arm, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
