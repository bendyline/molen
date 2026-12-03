import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = require('earcut');

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  dressed: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  bastion: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
};
const weather = ['8b8879', '928c7b', '96907e', 'a09983', 'a49c87', '858477', '8d9277'].map(rgb);
const pale = ['a69e8a', 'a09581', 'b6aa93', 'adab9a', '9e998b'].map(rgb);
const stone = rgb('918d7f'),
  mortar = rgb('858275'),
  moss = rgb('7f8462'),
  dark = rgb('4a493d'),
  trim = rgb('aaa18c');
const ground = (z) => Math.max(0, Math.min(30, -z)) * site.walk.rate;
const smooth = (t) => {
  const v = Math.min(1, Math.max(0, t));
  return v * v * (3 - 2 * v);
};
const getTop = ([x, z]) =>
  3.72 + ground(z) + 5.95 * smooth((-x - 6.9) / 13.2) + 0.49 * smooth((-z - 17) / 9);
const base = -2.67;
const v = (p, y) => [p[0], y, p[1]];
const mix = (a, b, t) => a + (b - a) * t;

function dressedCourse(out, F, len, ya, yb, seed, tier) {
  const cols = Math.max(1, Math.ceil(len / (tier > 2 ? 0.84 : 1.35)));
  for (let i = 0; i < cols; i++) {
    const a = i / cols,
      b = (i + 1) / cols;
    const inset = (i + seed) % 3 === 0 ? 0.023 : 0.014;
    const yy = ((seed * 13 + i * 23) % 7) * 0.009;
    const color = weather[(i * 5 + seed * 9) % weather.length];
    quad4(
      out,
      'stone',
      F.P(len * a + 0.012, ya + yy + 0.022, inset),
      F.P(len * b - 0.013, ya + yy + 0.022, inset),
      F.P(len * b - 0.013, yb - 0.022, inset),
      F.P(len * a + 0.012, yb - 0.022, inset),
      color,
    );
  }
}

function fortressWalls(out, tier) {
  for (const { outline } of site.wallParts) {
    const ring = outwardRing(outline);
    for (let i = 0; i < ring.length; i++) {
      const next = (i + 1) % ring.length,
        a = ring[i],
        b = ring[next],
        F = wallFace(a, b);
      if (F.length < 0.038) continue;
      const ha = getTop(a),
        hb = getTop(b),
        lower = Math.min(ha, hb),
        high = Math.max(ha, hb);
      const color = weather[(i + 3) % weather.length];
      quad4(out, 'stone', F.P(0, base), F.P(F.length, base), F.P(F.length, hb), F.P(0, ha), color);
      if ((a[0] + b[0]) / 2 < -8.2) {
        quad4(
          out,
          'bastion',
          F.P(0, base - 0.08, 0.222),
          F.P(F.length, base - 0.08, 0.222),
          F.P(F.length, 1.1, 0.009),
          F.P(0, 1.1, 0.009),
          weather[(i + 2) % weather.length],
        );
        quad4(
          out,
          'dressed',
          F.P(0, 1.11, 0.065),
          F.P(F.length, 1.11, 0.065),
          F.P(F.length, 1.25, 0.065),
          F.P(0, 1.25, 0.065),
          trim,
        );
      }
      // Sloping, slightly projecting weather cap continues across the rounded face.
      quad4(
        out,
        'dressed',
        F.P(0, ha - 0.18, 0.075),
        F.P(F.length, hb - 0.18, 0.075),
        F.P(F.length, hb + 0.015, 0.075),
        F.P(0, ha + 0.015, 0.075),
        trim,
      );
      quad4(
        out,
        'dressed',
        F.P(0, ha + 0.015, 0.075),
        F.P(F.length, hb + 0.015, 0.075),
        F.P(F.length, hb + 0.036, -0.075),
        F.P(0, ha + 0.036, -0.075),
        trim,
      );
      if (tier > 1 && F.length > 0.49) {
        const yStart =
          a[0] < -9.5 || b[0] < -9.5 ? 1.29 : Math.max(0.12, Math.min(ground(a[1]), ground(b[1])));
        const courses = Math.ceil((lower - yStart) / 0.53);
        for (let row = 0; row < courses; row++) {
          const ya = mix(yStart, lower - 0.18, row / courses),
            yb = mix(yStart, lower - 0.18, (row + 1) / courses);
          dressedCourse(out, F, F.length, ya, yb, i + row, tier);
        }
      }
      if (tier > 0 && lower > 6.0 && F.length > 2.7) {
        const slotY = lower - 1.87;
        const u = F.length * 0.44;
        fbox(out, 'bastion', F, u - 0.16, u + 0.16, slotY - 0.42, slotY + 0.39, 0.017, 0.03, dark);
        fbox(out, 'dressed', F, u - 0.18, u + 0.18, slotY - 0.45, slotY - 0.34, 0.015, 0.057, trim);
        if (tier > 1) {
          for (const s of [-1, 1])
            fbox(
              out,
              'dressed',
              F,
              u + s * 0.183 - 0.034,
              u + s * 0.183 + 0.034,
              slotY - 0.35,
              slotY + 0.35,
              0.016,
              0.063,
              trim,
            );
        }
      }
      if (tier > 2 && high > 1.4 && F.length > 1.5) {
        const u = F.length * (0.23 + (i % 5) * 0.12);
        tri(
          out,
          'stone',
          F.P(u, 0.13, 0.031),
          F.P(Math.min(u + 0.43, F.length - 0.04), 0.2, 0.031),
          F.P(u + 0.07, 0.83 + (i % 4) * 0.11, 0.031),
          moss,
        );
      }
    }
    const triangles = earcut(ring.flat());
    for (let i = 0; i < triangles.length; i += 3) {
      const [a, b, c] = triangles.slice(i, i + 3).map((index) => ring[index]);
      const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(cross) < 0.00001) continue;
      const face = (cross < 0 ? [a, b, c] : [a, c, b]).map((p) => v(p, getTop(p)));
      tri(out, 'bastion', ...face, mortar);
    }
  }
}

function portal(out, control, tier, segments) {
  const { point, dir, depth, width, spring, rise, height, kind } = control;
  const along = [-dir[1], dir[0]];
  const front = facade(point, along);
  const back = facade(
    [point[0] + dir[0] * depth, point[1] + dir[1] * depth],
    along.map((n) => -n),
  );
  const floor = ground(point[1]);
  const r = width / 2,
    wing = kind === 'outer' ? 2.02 : 1.74;
  const path = (a, b = 0) => [(r + b) * Math.cos(a), floor + spring + (rise + b) * Math.sin(a)];
  const top = floor + height;
  const core = kind === 'outer' ? rgb('95917e') : stone;
  for (const F of [front, back]) {
    for (const s of [-1, 1]) {
      const [u0, u1] = s < 0 ? [-wing, -r] : [r, wing];
      fbox(out, 'stone', F, u0, u1, floor - 0.85, top, -0.09, 0.035, core);
      if (tier === 0) continue;
      fbox(out, 'dressed', F, u0, u1, floor - 0.142, floor + 0.13, 0.028, 0.113, trim);
      fbox(
        out,
        'dressed',
        F,
        u0,
        u1,
        floor + spring - 0.105,
        floor + spring + 0.035,
        0.031,
        0.106,
        trim,
      );
    }
    for (let i = 0; i < segments; i++) {
      const a = Math.PI * (1 - i / segments),
        b = Math.PI * (1 - (i + 1) / segments);
      const [u, y] = path(a),
        [v, yy] = path(b);
      quad4(
        out,
        'stone',
        F.P(u, y, 0.031),
        F.P(v, yy, 0.031),
        F.P(v, top, 0.031),
        F.P(u, top, 0.031),
        core,
      );
      quad4(
        out,
        'bastion',
        F.P(u, y, 0.094),
        F.P(u, y, -0.018),
        F.P(v, yy, -0.018),
        F.P(v, yy, 0.094),
        pale[(i + 2) % pale.length],
      );
      const joint = tier > 0 ? 0.011 : 0;
      const thickness = kind === 'outer' ? 0.29 : 0.22;
      const face = [
        path(a - joint),
        path(b + joint),
        path(b + joint, thickness),
        path(a - joint, thickness),
      ].map((p) => F.P(...p, 0.093));
      quad4(out, 'dressed', ...face, pale[(i * 7) % pale.length]);
    }
    fbox(
      out,
      'dressed',
      F,
      -wing - 0.045,
      wing + 0.045,
      top - 0.15,
      top + 0.009,
      0.041,
      0.14,
      trim,
    );
    if (kind === 'outer') {
      fbox(out, 'bastion', F, -0.34, 0.34, top - 0.57, top - 0.275, 0.034, 0.046, dark);
      if (tier > 1)
        fbox(out, 'dressed', F, -0.39, 0.39, top - 0.604, top - 0.527, 0.041, 0.089, trim);
    }
  }
  for (const s of [-1, 1]) {
    const coords = (d) => front.P(s * r, d, -depth);
    const arr = [
      front.P(s * r, floor - 0.55),
      coords(floor - 0.55),
      coords(floor + spring),
      front.P(s * r, floor + spring),
    ];
    quad4(out, 'bastion', ...(s === 1 ? arr.slice().reverse() : arr), mortar);
  }
  for (let i = 0; i < segments; i++) {
    const a = path(Math.PI * (1 - i / segments)),
      b = path(Math.PI * (1 - (i + 1) / segments));
    quad4(
      out,
      'bastion',
      front.P(...a, 0),
      front.P(...a, -depth),
      front.P(...b, -depth),
      front.P(...b, 0),
      weather[(i + 2) % weather.length],
    );
  }
  fbox(out, 'stone', front, -wing, wing, top - 0.29, top, -depth, 0.045, trim);
  for (const s of [-1, 1]) {
    const a = s * wing;
    const side = [
      front.P(a, floor - 0.85, 0),
      front.P(a, top, 0),
      front.P(a, top, -depth),
      front.P(a, floor - 0.85, -depth),
    ];
    quad4(out, 'stone', ...(s === 1 ? side.slice().reverse() : side), core);
  }
  if (kind === 'outer' || kind === 'middle') {
    const slots = kind === 'outer' ? 5 : 4,
      gap = (wing * 2) / slots;
    for (let i = 0; i < slots; i++) {
      const s = -wing + i * gap;
      fbox(
        out,
        'stone',
        front,
        s,
        s + gap * 0.56,
        top - 0.015,
        top + (kind === 'outer' ? 0.59 : 0.35),
        -depth * 0.39,
        0.031,
        weather[(i + 2) % weather.length],
      );
      fbox(
        out,
        'dressed',
        front,
        s - 0.028,
        s + gap * 0.56 + 0.028,
        top + (kind === 'outer' ? 0.53 : 0.29),
        top + (kind === 'outer' ? 0.63 : 0.39),
        -depth * 0.42,
        0.07,
        trim,
      );
    }
  }
  if (tier < 2 || kind !== 'outer') return;
  for (const s of [-1.56, 1.56]) {
    // The dark chain guides and paired iron plates are visible around the existing threshold.
    fbox(out, 'iron', front, s - 0.078, s + 0.078, floor + 2.89, floor + 3.09, 0.047, 0.118, dark);
    fbox(out, 'iron', front, s - 0.027, s + 0.027, floor + 0.29, floor + 1.86, 0.054, 0.143, dark);
    for (let n = 0; n < 5; n++) {
      const dy = floor + 0.3 + n * 0.26;
      fbox(out, 'iron', front, s - 0.069, s + 0.069, dy, dy + 0.041, 0.133, 0.167, dark);
    }
  }
}

function rampartDetails(out, tier) {
  const [a, b] = site.outline.slice(6, 8),
    F = wallFace(a, b);
  const ring = outwardRing(site.wallParts[0].outline);
  const crest = getTop(a);
  const width = F.length;
  for (const [i, node] of ring.entries()) {
    if (node[0] > -18.3 || node[1] > -10.85) continue;
    const next = ring[(i + 1) % ring.length],
      G = wallFace(node, next);
    if (G.length < 1.5 || tier === 0) continue;
    const y = Math.min(getTop(node), getTop(next));
    const cuts = Math.max(1, Math.floor(G.length / 1.4));
    for (let j = 0; j < cuts; j++) {
      const x = (G.length * j) / cuts;
      fbox(
        out,
        'dressed',
        G,
        x + 0.035,
        x + (G.length / cuts) * 0.53,
        y - 0.11,
        y + 0.34,
        -0.26,
        0.053,
        trim,
      );
    }
  }
  if (tier > 1) {
    for (const d of [-1.5, -2.05]) {
      const origin = F.P(width * 0.56, crest, d);
      lathe(
        out,
        'dressed',
        [origin[0], origin[2]],
        [
          [crest, 0.3, 0.3],
          [crest + 0.34, 0.29, 0.29],
          [crest + 0.46, 0.21, 0.21],
          [crest + 0.51, 0.05, 0.05],
        ],
        8,
        trim,
      );
    }
  }
}

function build(out, tier, segments) {
  fortressWalls(out, tier);
  for (const control of site.portals) portal(out, control, tier, segments);
  rampartDetails(out, tier);
}
export const buildSkyline = (out) => build(out, 0, 7);
export const buildDistrict = (out) => build(out, 1, 11);
export const buildStreet = (out) => build(out, 2, 18);
export const buildCloseup = (out) => build(out, 3, 26);
export const buildMaster = buildCloseup;
