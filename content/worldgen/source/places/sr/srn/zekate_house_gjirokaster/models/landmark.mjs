import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.98 },
  foot: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  dress: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.97 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.87 },
};

const { shape, axis, front } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const p3 = ([x, z], y) => [x, y, z];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const ordered = (p) => outwardRing(p.map(X));
const stone = rgb('b5aa96'),
  earth = rgb('aaa08e'),
  trim = rgb('bcaf98'),
  lime = rgb('e0d9c7'),
  wood = rgb('594333'),
  dark = rgb('3b3530'),
  slate = rgb('74726b');
const shade = (c, t) => c.map((x) => Math.max(0, Math.min(1, x + t)));
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
function panel(out, slot, f, x, y, w, h, d, c) {
  if (w < 0.001 || h < 0.001) return;
  quad4(out, slot, f.P(x, y, d), f.P(x + w, y, d), f.P(x + w, y + h, d), f.P(x, y + h, d), c);
}
function prism(out, slot, q, y, h, c, opts) {
  extrude(out, slot, ordered(q), y, h, c, opts);
}

function frame(out, f, m, y, w, h, tier, arched) {
  const a = m - w / 2,
    b = m + w / 2;
  if (arched) {
    const n = [5, 8, 11, 14][tier],
      r = w / 2,
      spring = y + h - r * 0.86;
    const q = roundArch(r, n).map(([x, h]) => [m + x, spring + h * 0.86]);
    fan(
      out,
      'recess',
      [[a, y], [b, y], ...q.toReversed()].map((p) => f.P(...p, 0.014)),
      dark,
    );
    if (tier > 0) {
      const s = roundArch(r + 0.091, n).map(([x, h]) => [m + x, spring + h * 0.87]);
      for (const [i, p] of q.slice(0, -1).entries())
        quad4(
          out,
          'dress',
          f.P(...p, 0.045),
          f.P(...q[i + 1], 0.045),
          f.P(...s[i + 1], 0.045),
          f.P(...s[i], 0.045),
          shade(trim, ((i % 3) - 1) * 0.039),
        );
      for (const x of [a, b]) panel(out, 'dress', f, x - 0.039, y, 0.076, spring - y, 0.051, trim);
    }
  } else {
    panel(out, 'recess', f, a, y, w, h, 0.019, dark);
    if (tier > 0) {
      for (const s of [a - 0.057, b - 0.029])
        fbox(out, 'wood', f, s, s + 0.086, y - 0.067, y + h + 0.063, 0.012, 0.057, wood);
      for (const s of [y - 0.061, y + h - 0.012])
        fbox(out, 'wood', f, a - 0.053, b + 0.055, s, s + 0.074, 0.012, 0.057, wood);
    }
  }
  if (tier > 1) {
    for (const x of [-0.23, 0.2])
      panel(
        out,
        'wood',
        f,
        m + w * x - 0.018,
        y + 0.021,
        0.041,
        h * 0.71,
        0.029,
        shade(wood, 0.13),
      );
    panel(out, 'wood', f, a, y + h * 0.48, w, 0.037, 0.037, shade(wood, 0.08));
  }
}
function course(out, f, y0, y1, tier) {
  if (tier < 2 || f.length < 1.09) return;
  const color = shade(stone, -0.039);
  for (let k = 0, y = y0 + 0.14; y < y1 - 0.16; y += 0.413, k++) {
    for (let j = 0, x = 0.13 + (k % 2) * 0.173; x < f.length - 0.16; x += 0.537, j++) {
      const n = (j * 31 + k * 7 + j * j * 3) % 23;
      if (n > 11) continue;
      const w = Math.min(0.25 + n * 0.018, f.length - x - 0.028),
        h = 0.076 + n * 0.005;
      panel(
        out,
        'foot',
        f,
        x,
        y + (n % 3) * 0.041,
        w,
        h,
        0.011 + (n % 2) * 0.008,
        shade(color, ((n % 8) - 4) * 0.021),
      );
    }
  }
}
function hip(out, q, y, top, center, vSpan, over, tier) {
  const raw = q.map((p) => lerp(center, p, 1 + over)),
    base = ordered(raw);
  const soffit = ordered(q.map((p) => lerp(center, p, 0.93)));
  const [u, v] = center,
    inside = raw.map((p) => [u + (p[0] - u) * 0.067, v + (p[1] - v) * 0.24]),
    core = ordered(inside);
  const ridge = [P(u, top, v - vSpan), P(u, top, v + vSpan)];
  for (const [i, a] of base.entries()) {
    const j = (i + 1) % base.length,
      b = base[j],
      c = core[j],
      d = core[i],
      f = wallFace(a, b);
    quad4(
      out,
      'slate',
      p3(a, y),
      p3(b, y),
      p3(c, top - 0.13),
      p3(d, top - 0.13),
      shade(slate, (((i * 7) % 9) - 4) * 0.015),
    );
    quad4(
      out,
      'wood',
      p3(b, y - 0.018),
      p3(a, y - 0.018),
      p3(soffit[i], y - 0.022),
      p3(soffit[j], y - 0.022),
      shade(wood, -0.059),
    );
    if (tier > 0)
      fbox(out, 'wood', f, 0, f.length, y - 0.15, y + 0.029, -0.108, 0.002, shade(wood, -0.034));
    else panel(out, 'wood', f, 0, y - 0.15, f.length, 0.18, 0.002, shade(wood, -0.034));
    if (tier > 1) {
      for (let k = 1; k < 5; k++) {
        const s = k * 0.17,
          t = s + 0.021,
          hh = top - y - 0.13;
        const A = p3(lerp(a, d, s), y + hh * s + 0.019),
          B = p3(lerp(b, c, s), y + hh * s + 0.019);
        const C = p3(lerp(b, c, t), y + hh * t + 0.023),
          D = p3(lerp(a, d, t), y + hh * t + 0.023);
        quad4(out, 'slate', A, B, C, D, shade(slate, (((i + k) % 8) - 4) * 0.027));
      }
    }
  }
  prism(out, 'slate', inside, top - 0.156, top - 0.126, shade(slate, -0.018));
  beam(out, 'slate', ridge[0], ridge[1], 0.092, 0.112, shade(slate, -0.053));
}

function tower(out, t, tier) {
  const q = ordered(t.outline);
  const inset = ordered(t.outline.map((p) => lerp(t.center, p, 0.951)));
  const upper = ordered(t.outline.map((p) => lerp(t.center, p, 1.003)));
  const skirt = shape.base,
    eave = t.upper;
  for (const [i, p] of q.entries()) {
    const j = (i + 1) % q.length,
      f = wallFace(p, q[j]),
      s = wallFace(inset[i], inset[j]),
      g = wallFace(upper[i], upper[j]);
    const m = f.length / 2;
    const frontFace = dot(f.normal, axis) > 0.81,
      publicWing = frontFace || dot(f.normal, front) * t.side > 0.82;
    quad4(
      out,
      'foot',
      f.P(0, skirt),
      f.P(f.length, skirt),
      s.P(s.length, 0.51),
      s.P(0, 0.51),
      shade(earth, (((i * 3) % 8) - 4) * 0.017),
    );
    quad4(
      out,
      'stone',
      s.P(0, 0.51),
      s.P(s.length, 0.51),
      s.P(s.length, t.stone),
      s.P(0, t.stone),
      shade(stone, (((i * 3) % 8) - 4) * 0.014),
    );
    quad4(
      out,
      publicWing ? 'lime' : 'stone',
      g.P(0, t.stone),
      g.P(g.length, t.stone),
      g.P(g.length, eave),
      g.P(0, eave),
      publicWing ? lime : stone,
    );
    quad4(
      out,
      'wood',
      g.P(g.length, t.stone - 0.025),
      g.P(0, t.stone - 0.025),
      s.P(0, t.stone - 0.031, -0.021),
      s.P(s.length, t.stone - 0.031, -0.021),
      shade(wood, -0.053),
    );
    if (tier > 0)
      fbox(out, 'wood', g, 0, g.length, t.stone - 0.138, t.stone + 0.035, -0.14, 0.079, wood);
    else if (publicWing) panel(out, 'wood', g, 0, t.stone - 0.138, g.length, 0.173, 0.079, wood);
    if (frontFace && f.length > 1.63) {
      for (const a of f.length > 4.25 ? [0.28, 0.72] : [0.5]) {
        frame(out, s, s.length * a, t.stone - 2.04, 0.75, 1.02, tier, true);
        if (tier > 0) frame(out, s, s.length * a, t.stone - 0.7, 0.44, 0.43, tier, true);
      }
      if (tier > 0) frame(out, s, s.length * 0.52, t.stone - 4.72, 0.48, 0.74, tier, true);
      if (tier > 1) {
        frame(out, s, s.length * 0.31, t.stone - 6.94, 0.28, 0.42, tier, true);
        frame(out, s, s.length * 0.78, t.stone - 7.71, 0.26, 0.38, tier, true);
      }
    } else if (tier > 0 && f.length > 2.35)
      frame(out, s, s.length * 0.52, t.stone - 2.42, 0.48, 0.81, tier, true);
    if (tier > 0 && publicWing && f.length > 0.9) {
      const windows = Math.max(1, Math.round(g.length / 1.63)),
        cell = g.length / windows;
      for (let k = 0; k < windows; k++) {
        const x = (k + 0.5) * cell;
        frame(out, g, x, t.stone + 0.65, Math.min(0.81, cell * 0.58), 1.3, tier, false);
        if (tier > 1 && t.stackedWindows && frontFace)
          frame(out, g, x, t.stone + 2.17, Math.min(0.73, cell * 0.51), 0.66, tier, false);
        const post = (k + 0.087) * cell;
        panel(
          out,
          'wood',
          g,
          post - 0.046,
          t.stone + 0.02,
          0.106,
          eave - t.stone - 0.027,
          0.038,
          wood,
        );
        if (tier > 1) {
          beam(
            out,
            'wood',
            g.P(post, t.stone + 1.7, -0.045),
            g.P(post, eave - 0.092, 0.384),
            0.089,
            0.075,
            wood,
          );
          beam(
            out,
            'wood',
            g.P(post, eave - 0.146, 0),
            g.P(post, eave - 0.056, 0.375),
            0.077,
            0.071,
            wood,
          );
        }
      }
    } else if (tier > 1 && m > 1.48)
      frame(out, g, g.length * 0.48, t.stone + 0.91, 0.81, 1.08, tier, true);
    if (tier > 1) course(out, s, 0.61, t.stone - 0.15, tier);
  }
  hip(out, t.outline, eave, t.ridge, t.center, t.ridgeHalf, 0.071, tier);
}

function court(out, tier) {
  const { core, corridor } = shape;
  const { u0, u1, v0, v1, eave, foot } = core;
  const planes = [F([u0, v0], [u0, v1]), F([u1, v0], [u0, v0]), F([u0, v1], [u1, v1])];
  for (const f of planes) {
    panel(out, 'stone', f, 0, shape.base, f.length, eave - shape.base, 0, stone);
    if (tier > 0 && f.length > 2.8)
      for (const t of [0.29, 0.71])
        frame(out, f, t * f.length, eave - 2.01, 0.51, 0.71, tier, true);
  }
  const f = F([u1, v1], [u1, v0]);
  const y = corridor.floor,
    h = corridor.archSpring,
    n = [6, 9, 13, 17][tier];
  let at = 0;
  for (const v of corridor.centers.toReversed()) {
    const m = v1 - v,
      half = corridor.span * 0.5,
      l = m - half,
      r = m + half;
    panel(out, 'stone', f, at, shape.base, l - at, foot - shape.base, 0, stone);
    const ring = roundArch(half, n).map(([u, y]) => [m + u, h + y * 0.81]);
    const far = ring.map(([u, y]) => f.P(u, y, -0.925));
    const back = [[m - half, shape.base], [m + half, shape.base], ...ring.toReversed()];
    fan(
      out,
      'stone',
      back.map((p) => f.P(...p, -0.926)),
      shade(stone, -0.12),
    );
    for (const [i, p] of ring.slice(0, -1).entries()) {
      const q = ring[i + 1];
      quad4(out, 'stone', f.P(...p), f.P(...q), f.P(q[0], foot), f.P(p[0], foot), stone);
      quad4(out, 'foot', f.P(...q), f.P(...p), far[i], far[i + 1], shade(earth, -0.068));
    }
    for (const [i, x] of [l, r].entries()) {
      const p = [
        f.P(x, shape.base, 0),
        f.P(x, h, 0),
        f.P(x, h, -0.925),
        f.P(x, shape.base, -0.925),
      ];
      quad4(out, 'stone', ...(i === 0 ? p.toReversed() : p), shade(stone, -0.045));
    }
    const bold = roundArch(half + 0.147, n).map(([x, y]) => [m + x, h + y * 0.81]);
    for (const [i, p] of ring.slice(0, -1).entries())
      quad4(
        out,
        'dress',
        f.P(...p, 0.027),
        f.P(...ring[i + 1], 0.027),
        f.P(...bold[i + 1], 0.027),
        f.P(...bold[i], 0.027),
        trim,
      );
    const backing = { ...f, P: (x, y, d = 0) => f.P(x, y, d - 0.921) };
    frame(out, backing, m, h - 1.42, 0.62, 0.93, tier, true);
    if (tier > 0) frame(out, backing, m, h - 3.48, 0.48, 0.62, tier, true);
    at = r;
  }
  panel(out, 'stone', f, at, shape.base, f.length - at, foot - shape.base, 0, stone);
  const g = [v0 + 0.035, v1 - 0.032];
  prism(out, 'stone', rect(u0, u1, ...g), foot - 0.23, foot + 0.082, stone, {
    topSlot: 'wood',
    topColor: wood,
  });
  const rear = F([u1 - 1.95, v1], [u1 - 1.95, v0]);
  panel(out, 'recess', rear, 0, y + 0.037, rear.length, eave - y - 0.075, 0.012, dark);
  const gallery = F([u1 - 0.09, v1 - 0.52], [u1 - 0.09, v0 + 0.52]);
  fbox(out, 'wood', gallery, 0, gallery.length, y + 0.887, y + 0.976, -0.067, 0.063, wood);
  fbox(out, 'wood', gallery, 0, gallery.length, y + 0.212, y + 0.3, -0.058, 0.046, wood);
  const nPost = tier === 0 ? 2 : tier === 1 ? 5 : 7;
  for (let i = 0; i <= nPost; i++) {
    const x = (i * gallery.length) / nPost;
    fbox(out, 'wood', gallery, x - 0.048, x + 0.055, y + 0.086, eave - 0.12, -0.063, 0.067, wood);
  }
  if (tier > 1)
    for (let x = 0.091; x < gallery.length - 0.06; x += 0.133)
      panel(out, 'wood', gallery, x, y + 0.275, 0.036, 0.617, 0.037, wood);
  hip(
    out,
    rect(u0, u1, v0, v1),
    eave,
    core.ridge,
    [(u0 + u1) / 2, (v0 + v1) / 2],
    1.25,
    0.042,
    tier,
  );
  const v = corridor.threshold.v,
    f0 = corridor.threshold.u;
  for (const [i, t] of corridor.threshold.steps.entries()) {
    const u = i === 0 ? f0 : f0 + corridor.threshold.steps[i - 1].reach;
    prism(out, 'dress', rect(u, f0 + t.reach, v - t.half, v + t.half), t.base, t.top, trim, {
      topSlot: 'foot',
      topColor: earth,
    });
  }
}
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  for (const t of shape.towers) tower(out, t, tier);
  court(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
