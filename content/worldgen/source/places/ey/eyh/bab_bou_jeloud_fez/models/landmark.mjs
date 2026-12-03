import {
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  cut: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  tile: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.69 },
  glaze: { slot: 'wall', graph: 'tile_glazed', roughness: 0.72 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'stone_limestone', roughness: 0.95 },
};
const {
  axis,
  front,
  shape: {
    mainHalfWidth: w,
    lowerWingHalfWidth: wing,
    halfDepth: h,
    crestHeight,
    sidePortalOffset,
    routeUV,
  },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const tan = rgb('c5a984'),
  cream = rgb('e0caa6'),
  pale = rgb('dbc6a3'),
  muted = rgb('aa8d70'),
  sand = rgb('c6ac80'),
  shade = rgb('b6996f'),
  gold = rgb('9f7350'),
  oak = rgb('866646'),
  blue = rgb('435477'),
  blueInk = rgb('3d4565'),
  blueLeaf = rgb('71949c'),
  green = rgb('536850'),
  greenInk = rgb('374d3e'),
  greenLeaf = rgb('8c9b6d'),
  white = rgb('d7cbb0'),
  soft = rgb('9ba9ad'),
  warm = rgb('b3824f');
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const lerp = (a, b, t) => a + (b - a) * t;
const foundation = -1.13,
  faceTop = 9.67,
  panelTop = 8.75,
  panelR = 5.26,
  wallTrim = 5.71;
const main = [
  [foundation, 1.594],
  [2.78, 1.594],
  [3.11, 1.744],
  [3.47, 1.983],
  [3.92, 2.167],
  [4.33, 2.215],
  [4.71, 2.174],
  [5.15, 1.986],
  [5.59, 1.687],
  [6.06, 1.296],
  [6.47, 0.795],
  [6.77, 0.355],
  [6.92, 0],
];
const smaller = [
  [foundation, 0.581],
  [2.06, 0.581],
  [2.37, 0.666],
  [2.67, 0.805],
  [2.95, 0.882],
  [3.22, 0.861],
  [3.52, 0.75],
  [3.81, 0.52],
  [4.04, 0.29],
  [4.2, 0],
];
const mainCoarse = [0, 1, 3, 5, 8, 10, 12].map((i) => main[i]);
const smallerCoarse = [0, 1, 3, 4, 7, 9].map((i) => smaller[i]);
const portals = (level) =>
  [-1, 0, 1].map((k) => ({
    offset: k * sidePortalOffset,
    shape: k === 0 ? (level === 0 ? mainCoarse : main) : level === 0 ? smallerCoarse : smaller,
  }));
const centerAt = (v) => lerp(routeUV[0][0], routeUV[1][0], (v + h) / (2 * h));
function halfAt(profile, y) {
  const k = profile.findIndex(([q]) => q >= y);
  if (k < 0) return 0;
  if (k === 0) return profile[0][1];
  const [a, x] = profile[k - 1],
    [b, z] = profile[k];
  return lerp(x, z, (y - a) / (b - a));
}
function edges(which, y, v) {
  const c = centerAt(v) + which.offset,
    p = halfAt(which.shape, y);
  return [c - p, c + p];
}
function strip(out, slot, a, b, c, d, y0, y1, v, s, tone) {
  const lo = b - a,
    hi = d - c;
  if (lo < 0.001 && hi < 0.001) return;
  const q = [P(a, y0, v), P(b, y0, v), P(d, y1, v), P(c, y1, v)];
  if (lo < 0.001) {
    const p = [q[0], q[2], q[3]];
    tri(out, slot, ...(s > 0 ? p : p.toReversed()), tone);
  } else if (hi < 0.001) {
    const p = q.slice(0, 3);
    tri(out, slot, ...(s > 0 ? p : p.toReversed()), tone);
  } else quad4(out, slot, ...(s > 0 ? q : q.toReversed()), tone);
}
function face(out, slot, a, b, y0, y1, v, s, tone) {
  if (b - a < 0.001 || y1 - y0 < 0.001) return;
  strip(out, slot, a, b, a, b, y0, y1, v, s, tone);
}
function signQuad(out, slot, a, b, c, d, s, tone) {
  const q = [a, b, c, d];
  quad4(out, slot, ...(s > 0 ? q : q.toReversed()), tone);
}
function box(out, slot, a, b, y0, y1, v0, v1, tone, bottom = false) {
  fbox(out, slot, { P }, a, b, y0, y1, v0, v1, tone, { bottom });
}
function trace(out, slot, uv, yv, s, v, tone, width = 0.038) {
  const u0 = uv[0],
    y0 = uv[1],
    u1 = yv[0],
    y1 = yv[1];
  const dx = u1 - u0,
    dy = y1 - y0;
  const d = width / Math.hypot(dx, dy),
    x = -dy * d,
    y = dx * d;
  signQuad(
    out,
    slot,
    P(u0 - x, y0 - y, v),
    P(u1 - x, y1 - y, v),
    P(u1 + x, y1 + y, v),
    P(u0 + x, y0 + y, v),
    s,
    tone,
  );
}
function panels(out, level, s, list) {
  const v = s * h;
  const field = s > 0 ? blue : green;
  const ys = [
    ...new Set([
      foundation,
      0,
      1.5,
      1.54,
      panelTop,
      faceTop,
      ...list.flatMap((p) => p.shape.map((q) => q[0])),
    ]),
  ].sort((a, b) => a - b);
  const bounds = (y) => [-w, ...list.flatMap((p) => edges(p, y, v)), w];
  for (let i = 1; i < ys.length; i++) {
    const a = ys[i - 1],
      b = ys[i],
      left = bounds(a),
      right = bounds(b);
    const slot = a >= 0 && b <= 1.5 ? 'wood' : 'stone',
      color = a < 0 ? muted : slot === 'wood' ? warm : cream;
    const clip = (x) => Math.min(panelR, Math.max(-panelR, x));
    for (let j = 0; j < left.length; j += 2) {
      strip(out, slot, left[j], left[j + 1], right[j], right[j + 1], a, b, v, s, color);
      if (a >= 1.54 && b <= panelTop)
        strip(
          out,
          'tile',
          clip(left[j]),
          clip(left[j + 1]),
          clip(right[j]),
          clip(right[j + 1]),
          a,
          b,
          v + s * 0.016,
          s,
          field,
        );
    }
  }
}
function vault(out, list, level) {
  for (const p of list)
    for (const side of [-1, 1]) {
      const rows = p.shape.map(([y, x]) => [y, side * x]);
      const calc = (row, v) => P(centerAt(v) + p.offset + row[1], row[0], v);
      for (let i = 1; i < rows.length; i++) {
        const a = rows[i - 1],
          b = rows[i],
          q = [calc(a, h), calc(a, -h), calc(b, -h), calc(b, h)];
        quad4(
          out,
          'cut',
          ...(side > 0 ? q.toReversed() : q),
          mix(tan, shade, 0.12 + (i % 6) * 0.05),
        );
      }
    }
  if (level <= 0) return;
  for (const side of [-1, 1]) {
    const p = list[side > 0 ? 2 : 0],
      x = centerAt(0) + p.offset + side * 0.511;
    box(out, 'wood', x - 0.047, x + 0.047, 0, 2.02, -1.86, 1.88, oak);
    if (level >= 2)
      for (const z of [-1.28, -0.74, -0.06, 0.61, 1.24])
        box(out, 'wood', x - 0.063, x + 0.065, 0.06, 1.95, z, z + 0.057, gold);
  }
}
function archMoulding(out, p, s, level) {
  const v = s * h,
    c = centerAt(v) + p.offset;
  const prof = p.shape.filter((q) => q[0] > 1.1);
  const rows = [[1.03, p.shape[0][1]], ...prof];
  const thick = p.offset === 0 ? 0.38 : 0.21;
  const lifted = (y, x) => [c + x, y];
  for (const side of [-1, 1]) {
    const inPos = ([y, x]) => lifted(y, side * x);
    const outPos = ([y, x]) =>
      lifted(
        y + (y > 3.35 ? thick * 0.61 : thick * 0.1),
        side * Math.max(0, x + thick * (x < 0.4 ? 0.65 : 1)),
      );
    for (let j = 1; j < rows.length; j++) {
      const a = rows[j - 1],
        b = rows[j],
        p0 = inPos(a),
        p1 = inPos(b),
        q0 = outPos(a),
        q1 = outPos(b);
      const zz = v + s * 0.049;
      const pts = [P(...p0, zz), P(...p1, zz), P(...q1, zz), P(...q0, zz)];
      quad4(
        out,
        'cut',
        ...(s === -side ? pts : pts.toReversed()),
        mix(pale, tan, 0.13 + (j % 4) * 0.077),
      );
      if (level > 1) {
        const edge = [P(...p0, zz), P(...p0, v), P(...p1, v), P(...p1, zz)];
        quad4(out, 'cut', ...(s === side ? edge : edge.toReversed()), shade);
      }
      if (level > 0)
        trace(out, 'tile', q0, q1, s, v + s * 0.052, s > 0 ? blueInk : greenInk, 0.032);
      if (level >= 2 && j > 1) {
        const m = [lerp(q0[0], q1[0], 0.5), lerp(q0[1], q1[1], 0.5)];
        const pad = s * thick * 0.032;
        const r = 0.052,
          L = P(m[0] - r, m[1], zz + pad),
          R = P(m[0] + r, m[1], zz + pad);
        signQuad(
          out,
          'cut',
          L,
          P(m[0], m[1] - r, zz + pad),
          R,
          P(m[0], m[1] + r, zz + pad),
          s,
          white,
        );
      }
    }
  }
  if (level >= 1) {
    const [top] = p.shape.at(-1),
      v0 = v + s * 0.071;
    const corners = [
      P(c - 0.16, top + 0.2, v0),
      P(c, top + 0.385, v0),
      P(c + 0.16, top + 0.2, v0),
      P(c, top + 0.046, v0),
    ];
    quad4(out, 'cut', ...(s > 0 ? corners.toReversed() : corners), white);
  }
}
function tileBorder(out, s, level) {
  const v = s * (h + 0.035),
    accent = s > 0 ? blueInk : greenInk;
  for (const side of [-1, 1]) {
    const a = side > 0 ? panelR + 0.09 : -wallTrim,
      b = side > 0 ? wallTrim : -panelR - 0.09;
    face(out, 'cut', a - 0.053, b + 0.052, 1.49, 9.24, v, s, pale);
    face(out, 'tile', a, b, 1.54, 9.17, v + s * 0.013, s, accent);
    if (level > 0) {
      const count = level === 1 ? 14 : 23,
        delta = (9.15 - 1.62) / count;
      for (let j = 0; j < count; j++) {
        const y = 1.62 + j * delta,
          x = (a + b) * 0.5;
        if (level >= 2 || j % 2 === 0) {
          trace(out, 'tile', [a + 0.018, y], [x, y + delta * 0.51], s, v + s * 0.026, white, 0.025);
          trace(
            out,
            'tile',
            [x, y + delta * 0.51],
            [b - 0.024, y + delta],
            s,
            v + s * 0.026,
            white,
            0.025,
          );
          trace(out, 'tile', [b - 0.018, y], [x, y + delta * 0.51], s, v + s * 0.027, white, 0.025);
          trace(
            out,
            'tile',
            [x, y + delta * 0.51],
            [a + 0.024, y + delta],
            s,
            v + s * 0.027,
            white,
            0.025,
          );
        }
      }
    }
  }
  face(out, 'cut', -wallTrim - 0.057, wallTrim + 0.056, panelTop, 9.27, v, s, pale);
  face(out, 'tile', -wallTrim, wallTrim, panelTop + 0.13, 9.17, v + s * 0.013, s, accent);
  if (level > 0) {
    const n = level === 1 ? 25 : 38,
      t = (2 * wallTrim) / n,
      y = panelTop + 0.298,
      z = v + s * 0.024;
    for (let j = 0; j < n; j++) {
      const x = -wallTrim + (j + 0.5) * t;
      signQuad(
        out,
        'tile',
        P(x - t * 0.482, y, z),
        P(x, y - 0.128, z),
        P(x + t * 0.482, y, z),
        P(x, y + 0.128, z),
        s,
        white,
      );
    }
  }
}
function zellij(out, s, list, level) {
  if (level < 1) return;
  const v = s * (h + 0.027),
    pattern = s > 0 ? blueLeaf : greenLeaf;
  const spacing = level === 1 ? 0.87 : level === 2 ? 0.59 : 0.46;
  for (let j = 0; j < Math.floor(7.0 / spacing); j++) {
    const y = 1.74 + j * spacing;
    for (let i = 0; i < Math.floor((2 * panelR) / spacing); i++) {
      const u = -panelR + 0.25 + i * spacing + (j % 2) * spacing * 0.36;
      if (
        u > panelR - 0.21 ||
        list.some(
          (p) =>
            y < p.shape.at(-1)[0] + 0.27 &&
            Math.abs(u - centerAt(s * h) - p.offset) < halfAt(p.shape, y) + 0.47,
        )
      )
        continue;
      const small = level === 1 ? 0.063 : 0.091;
      const points = [
        P(u - small, y, v),
        P(u, y - small, v),
        P(u + small, y, v),
        P(u, y + small, v),
      ];
      signQuad(out, 'tile', ...points, s, (i + j) % 3 === 0 ? white : pattern);
      if (level === 3) {
        const r = small * 0.52,
          x = small * 1.32;
        signQuad(
          out,
          'tile',
          P(u - x, y, v + s * 0.003),
          P(u, y - r, v + s * 0.003),
          P(u + x, y, v + s * 0.003),
          P(u, y + r, v + s * 0.003),
          s,
          pattern,
        );
      }
    }
  }
}
function blindPanels(out, s, level) {
  const v = s * (h + 0.055),
    color = s > 0 ? mix(soft, blueLeaf, 0.22) : mix(white, greenLeaf, 0.57);
  for (const x of [-3.97, 3.97]) {
    const r = 0.376,
      start = 6.49,
      spring = 7.48;
    face(out, 'cut', x - r - 0.062, x + r + 0.064, start - 0.05, spring + 0.02, v, s, white);
    face(out, 'glaze', x - r, x + r, start, spring, v + s * 0.029, s, color);
    const arc = roundArch(r + 0.06, level > 1 ? 10 : 5);
    const q = [
      [x - r - 0.06, spring],
      ...arc.map(([u, y]) => [x + u, spring + y]),
      [x + r + 0.06, spring],
    ];
    for (let j = 2; j < q.length - 1; j++) {
      const p = [P(x, spring, v), P(...q[j], v), P(...q[j - 1], v)];
      tri(out, 'cut', ...(s > 0 ? p : p.toReversed()), white);
    }
    if (level > 0)
      for (let k = 0; k < 5; k++) {
        const y = start + 0.105 + k * 0.173;
        trace(
          out,
          'tile',
          [x - r + 0.03, y],
          [x + r - 0.03, y + 0.045],
          s,
          v + s * 0.047,
          patternFor(s),
          0.021,
        );
      }
  }
}
const patternFor = (s) => (s > 0 ? blueInk : greenInk);
function lowWings(out) {
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const h0 = 6.96 - i * 0.79,
        a = w + (i * (wing - w)) / 3,
        b = w + ((i + 1) * (wing - w)) / 3;
      const [l, r] = s > 0 ? [a, b] : [-b, -a];
      box(out, 'stone', l, r, foundation, h0, -h + 0.037, h - 0.031, cream);
      box(out, 'wood', l, r, 0, 1.5, -h + 0.029, h - 0.025, warm);
    }
}
function crown(out, level) {
  const z = h + 0.09;
  box(out, 'roof', -w, w, faceTop - 0.09, 9.88, -z, z, pale, true);
  box(out, 'cut', -w - 0.04, w + 0.04, 9.62, 9.82, -z - 0.061, z + 0.061, cream, true);
  box(out, 'cut', -w - 0.018, w + 0.018, 9.31, 9.46, -z - 0.017, z + 0.017, tan, true);
  if (level > 0) {
    const n = level === 1 ? 27 : 47;
    for (let i = 0; i < n; i++) {
      const x = lerp(-w + 0.18, w - 0.18, (i + 0.5) / n),
        d = level === 1 ? 0.069 : 0.051;
      for (const s of [-1, 1]) {
        const [a, b] = s > 0 ? [h - 0.017, h + 0.21] : [-h - 0.21, -h + 0.017];
        box(out, 'cut', x - d, x + d, 9.46, 9.64, a, b, mix(cream, shade, 0.13 + (i % 4) * 0.09));
      }
    }
  }
  const n = level === 0 ? 15 : 19;
  for (let i = 0; i < n; i++) {
    const x = lerp(-w + 0.212, w - 0.212, (i + 0.5) / n),
      r = level === 0 ? 0.187 : 0.162,
      top = crestHeight - 0.115;
    for (const s of level === 0 ? [0] : [-1, 1]) {
      const [a, b] = s === 0 ? [-h, h] : s > 0 ? [h - 0.3, h + 0.028] : [-h - 0.028, -h + 0.3];
      box(out, 'cut', x - r, x + r, 9.83, top, a, b, pale);
      const v = (a + b) * 0.5,
        y = crestHeight;
      const q = [P(x - r, top, a), P(x + r, top, a), P(x + r, top, b), P(x - r, top, b)];
      for (let j = 0; j < 4; j++) tri(out, 'cut', q[j], P(x, y, v), q[(j + 1) % 4], cream);
    }
  }
  const y = faceTop;
  quad4(out, 'stone', P(-w, foundation, -h), P(-w, foundation, h), P(-w, y, h), P(-w, y, -h), tan);
  quad4(out, 'stone', P(w, foundation, h), P(w, foundation, -h), P(w, y, -h), P(w, y, h), tan);
}
function build(out, level) {
  const list = portals(level);
  vault(out, list, level);
  for (const side of [-1, 1]) {
    panels(out, level, side, list);
    tileBorder(out, side, level);
    zellij(out, side, list, level);
    blindPanels(out, side, level);
    for (const p of list) if (level !== 0 || p.offset === 0) archMoulding(out, p, side, level);
  }
  lowWings(out);
  crown(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
