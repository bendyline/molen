import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  lathe,
  opening,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  red: { slot: 'wall', graph: 'brick_flemish', roughness: 0.94 },
  white: { slot: 'trim', graph: 'plaster_lime', roughness: 0.94 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.85 },
  court: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'lal-masjid-recess',
    roughness: 0.63,
  },
};

const C = {
  stone: rgb('bda98e'),
  tan: rgb('ae9980'),
  nearStone: rgb('cab8a0'),
  rough: rgb('9b8a72'),
  rose: rgb('a65853'),
  red: rgb('965355'),
  brick: rgb('a26c53'),
  edging: rgb('a86c63'),
  white: rgb('e3ddc9'),
  cream: rgb('d3cab8'),
  pattern: rgb('bba375'),
  dark: rgb('5d6662'),
  pane: rgb('6d7976'),
  teal: rgb('6d9188'),
  blue: rgb('688981'),
  paleBlue: rgb('87a296'),
  shade: rgb('c1beb0'),
  shadeEdge: rgb('a39e8d'),
  paving: rgb('bbb29a'),
  step: rgb('c7bca5'),
};

const F = facade(site.frame.origin, site.frame.axis);
const P = F.P;
const ground = site.hall.ground;
const xz = ([x, , z]) => [x, z];
const xface = (u, z) =>
  facade(
    xz(P(u, 0, z)),
    F.normal.map((x) => -x),
  );
const face = (u, z) => facade(xz(P(u, 0, z)), F.along);
const slab = (out, slot, box, y0, y1, c) =>
  fbox(out, slot, F, box[0], box[1], y0, y1, box[2], box[3], c);
const mix = (a, b, t) => a + (b - a) * t;
const panel = (out, slot, f, a, b, y0, y1, d, c) =>
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), c);

function hallWall(out, f, y, level, { stone = C.stone, clear, road = false } = {}) {
  const L = f.length;
  const box = (slot, a, b, low, high, d0, d1, c) => fbox(out, slot, f, a, b, low, high, d0, d1, c);
  const window = (u, h, w, r) => {
    opening(out, f, u, ground + 0.91, w, h, {
      head: 'pointed',
      rise: r,
      frameWidth: level >= 2 ? 0.115 : 0,
      frameDepth: 0.112,
      sill: level >= 2,
      glassSlot: 'glazing',
      frameSlot: 'red',
      glass: C.dark,
      frame: C.rose,
      d: 0.026,
      mullions: level >= 2 ? 2 : 0,
      transoms: level === 3 ? 2 : 0,
      mullionColor: C.brick,
    });
  };
  if (clear) {
    const [a, b] = clear;
    for (const [l, r] of [
      [0, a],
      [b, L],
    ])
      box('masonry', l, r, ground - 2.42, y, -0.65, 0.0, stone);
  } else box('masonry', 0, L, ground - 2.42, y, -0.65, 0.0, stone);
  box('red', -0.11, L + 0.11, y - 0.16, y + 0.13, -0.69, 0.199, C.red);
  if (level === 0) return;
  if (road || clear) {
    const height = y - 0.46;
    panel(out, 'glazing', f, 0.015, L - 0.015, height - 0.44, height, 0.103, C.dark);
    if (level >= 2) {
      const n = Math.round(L / 0.78),
        s = L / n;
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) * s,
          a = f.P(k - 0.24, height - 0.224, 0.125),
          b = f.P(k, height - 0.072, 0.125),
          c = f.P(k + 0.24, height - 0.224, 0.125),
          d = f.P(k, height - 0.377, 0.125);
        quad4(out, 'white', a, d, c, b, C.pattern);
      }
    }
  }
  const n = Math.round(L / (clear ? 3.73 : 4.53));
  for (let i = 0; i < n; i++) {
    const u = (L * (i + 0.5)) / n;
    if (clear && u > clear[0] - 1 && u < clear[1] + 1) continue;
    window(u, Math.min(3.77, y - ground - 1.63), road ? 1.49 : 1.44, road ? 1.05 : 0.82);
  }
}

function vestibule(out, level) {
  const {
    bounds: [a, b, c, d],
    eave: y,
  } = site.vestibule;
  const {
    bounds: [ha, hb, hc, hd],
    eave,
  } = site.hall;
  const ah = wallFace(xz(P(ha, 0, hd)), xz(P(hb, 0, hd)));
  const bh = wallFace(xz(P(hb, 0, hc)), xz(P(ha, 0, hc)));
  const west = wallFace(xz(P(ha, 0, hc)), xz(P(ha, 0, hd)));
  hallWall(out, ah, eave, level);
  hallWall(out, bh, eave, level, { road: true });
  hallWall(out, west, eave, level, { stone: C.tan });
  slab(out, 'masonry', [hb - 0.38, hb, hc, hd], y - 0.18, eave - 0.36, C.stone);
  for (const [start, end] of [
    [hc, c],
    [d, hd],
  ])
    slab(out, 'masonry', [hb - 0.42, hb, start, end], ground - 2.42, y - 0.15, C.stone);
  slab(out, 'masonry', [ha, hb, hc, hd], eave - 0.41, eave, C.stone);
  slab(out, 'masonry', [a, b, c, d], y - 0.33, y, C.tan);
  const north = wallFace(xz(P(b, 0, c)), xz(P(a, 0, c)));
  const south = wallFace(xz(P(a, 0, d)), xz(P(b, 0, d)));
  hallWall(out, north, y, level, { road: true });
  hallWall(out, south, y, level);
  const apron = xface(b, d);
  const approach = { ...apron, length: d - c };
  const off = d - site.portal.center,
    w = site.portal.width;
  hallWall(out, approach, y, level, { clear: [off - w / 2, off + w / 2], stone: C.nearStone });
  entry(out, level);
}

function entry(out, level) {
  const { wall, center, width: w, depth, base, top } = site.portal;
  const F = xface(wall, center),
    p = F.P;
  const rad = 1.565,
    spring = base + 2.63,
    rise = 1.61,
    outline = pointedArch(rad, rise, level === 0 ? 2 : level === 1 ? 4 : 8);
  const stone = (a, b, lo, hi, d0, d1) => fbox(out, 'masonry', F, a, b, lo, hi, d0, d1, C.tan);
  for (const [a, b] of [
    [-w / 2, -rad],
    [rad, w / 2],
  ])
    stone(a, b, base - 0.73, top - 0.1, -depth, 0.05);
  panel(out, 'glazing', F, -rad, rad, base, spring, -depth, C.dark);
  quad4(
    out,
    'masonry',
    p(-rad, base, 0.05),
    p(-rad, base, -depth),
    p(-rad, spring, -depth),
    p(-rad, spring, 0.05),
    C.rough,
  );
  quad4(
    out,
    'masonry',
    p(rad, base, -depth),
    p(rad, base, 0.05),
    p(rad, spring, 0.05),
    p(rad, spring, -depth),
    C.rough,
  );
  const trim = 0.18;
  for (const sign of [-1, 1]) {
    const k = sign * rad;
    fbox(
      out,
      'red',
      F,
      k + (sign === -1 ? -trim : 0),
      k + (sign === 1 ? trim : 0),
      base,
      spring,
      -0.018,
      0.175,
      C.rose,
    );
  }
  for (let i = 0; i < outline.length - 1; i++) {
    const [a, lo] = outline[i],
      [b, hi] = outline[i + 1];
    const x = spring + lo,
      y = spring + hi;
    const oa = a * (1 + trim / rad),
      ob = b * (1 + trim / rad),
      oy = (k) => k + trim * 0.62;
    quad4(
      out,
      'masonry',
      p(a, x, 0.048),
      p(b, y, 0.048),
      p(b, top - 0.1, 0.048),
      p(a, top - 0.1, 0.048),
      C.tan,
    );
    quad4(
      out,
      'red',
      p(a, x, 0.154),
      p(b, y, 0.154),
      p(ob, oy(y), 0.172),
      p(oa, oy(x), 0.172),
      C.rose,
    );
    quad4(
      out,
      'masonry',
      p(a, x, -depth),
      p(b, y, -depth),
      p(b, y, 0.043),
      p(a, x, 0.043),
      C.rough,
    );
    tri(out, 'glazing', p(0, spring, -depth), p(b, y, -depth), p(a, x, -depth), C.dark);
  }
  fbox(
    out,
    'red',
    F,
    -w * 0.5 - 0.19,
    w * 0.5 + 0.19,
    top - 0.27,
    top + 0.082,
    -depth,
    0.26,
    C.red,
  );
  if (level === 0) return;
  fbox(out, 'white', F, -2.83, 2.83, base - 0.53, base - 0.16, -0.1, 0.41, C.cream);
  fbox(out, 'white', F, -2.23, 2.23, top - 1.14, top - 0.82, 0.044, 0.094, C.cream);
  for (const sign of [-1, 1]) {
    const u = sign * 2.53;
    for (let i = 0; i < 5; i++) {
      const y = base + 0.77 + i * 1.07;
      fbox(out, 'white', F, u - 0.41, u + 0.41, y, y + 0.55, 0.052, 0.131, C.cream);
      if (level > 1) {
        const s = 0.099,
          o = (f) => p(f, y + 0.26, 0.136);
        quad4(
          out,
          'red',
          o(u - s),
          p(u, y + 0.099, 0.136),
          o(u + s),
          p(u, y + 0.411, 0.136),
          C.edging,
        );
      }
    }
  }
  if (level >= 2) {
    fbox(
      out,
      'glazing',
      F,
      -rad + 0.09,
      rad - 0.09,
      base + 0.12,
      base + 2.1,
      -depth - 0.02,
      -depth + 0.063,
      C.pane,
    );
    fbox(
      out,
      'metal',
      F,
      -0.045,
      0.045,
      base + 0.04,
      base + 2.31,
      -depth + 0.042,
      -depth + 0.09,
      C.dark,
    );
  }
}

function roof(out, level) {
  const d = site.dome,
    { radius: r, drum } = d;
  const center = xz(P(...[d.center[0], 0, d.center[1]]));
  const sides = [8, 18, 28, 44][level],
    n = [4, 7, 11, 16][level];
  lathe(
    out,
    'white',
    center,
    [
      [d.base, r * 1.04, r * 1.04],
      [drum, r * 1.065, r * 1.065],
      [drum + 0.045, r, r],
    ],
    sides,
    C.cream,
  );
  const profile = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / 2 / n,
      k = Math.cos(a);
    return [drum + d.rise * Math.sin(a), k * r, k * r];
  });
  lathe(out, 'metal', center, profile, sides, C.teal, { capTop: false });
  lathe(
    out,
    'white',
    center,
    [
      [drum + d.rise - 0.01, 0.23, 0.23],
      [drum + d.rise + 0.14, 0.215, 0.215],
      [drum + d.rise + 0.21, 0.13, 0.13],
      [drum + d.rise + 0.48, 0.056, 0.056],
    ],
    8,
    C.pattern,
  );
  if (level >= 2) {
    const count = level === 3 ? 22 : 14;
    for (let i = 0; i < count; i++) {
      const a = (2 * Math.PI * i) / count + Math.atan2(F.along[1], F.along[0]);
      const R = r * 1.063,
        f = facade(
          [center[0] + R * Math.cos(a), center[1] + R * Math.sin(a)],
          [Math.sin(a), -Math.cos(a)],
        );
      panel(out, 'metal', f, -0.23, 0.23, d.base + 0.091, drum - 0.075, 0.014, C.blue);
    }
  }
}
function minaret(out, part, level) {
  const [x, z] = part.position,
    y = part.base,
    h = part.height,
    r = part.radius;
  const center = xz(P(x, 0, z)),
    sides = [6, 8, 12, 18][level],
    baseY = Math.min(part.grade - 0.44, y - 0.42);
  const a = [
    [baseY - y, 1.67],
    [0.24, 1.56],
    [0.42, 1.18],
    [0.55, 1.0],
    [6.1, 0.75],
    [6.29, 1.24],
    [6.51, 1.27],
    [6.71, 0.84],
    [8.98, 0.72],
    [9.21, 1.22],
    [9.47, 1.26],
    [9.67, 0.77],
    [11.75, 0.61],
    [11.93, 0.66],
    [h * 0.742, 0.57],
  ];
  const slots = level === 0 ? [0, 3, 4, 5, 7, 8, 9, 11, 14] : a.map((_, i) => i);
  const ring = (entries) => entries.map(([z, k]) => [y + z, k * r, k * r]);
  lathe(out, 'white', center, ring(slots.map((i) => a[i])), sides, C.white);
  lathe(
    out,
    'metal',
    center,
    ring([
      [h * 0.74, 0.57],
      [h * 0.795, 0.51],
      [h * 0.974, 0.073],
      [h, 0.017],
    ]),
    level > 0 ? 10 : 6,
    C.teal,
  );
  if (level >= 2) {
    for (const height of [6.36, 9.35]) {
      for (let j = 0; j < 8; j++) {
        const d = (j * Math.PI) / 4,
          q = r * 1.21;
        const f = facade(
          [center[0] + q * Math.cos(d), center[1] + q * Math.sin(d)],
          [Math.sin(d), -Math.cos(d)],
        );
        panel(
          out,
          'court',
          f,
          -0.089,
          0.089,
          y + height - 0.073,
          y + height + 0.095,
          0.002,
          C.cream,
        );
      }
    }
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2 + 0.41,
        p = (h) => [center[0] + h * Math.cos(a), y + 8.53, center[1] + h * Math.sin(a)];
      beam(out, 'white', p(r * 0.75), p(r * 1.51), 0.144, 0.144, C.cream);
      beam(out, 'white', p(r * 1.48), p(r * 1.74), 0.24, 0.245, C.white);
    }
  }
}
function courtyard(out, level) {
  const {
    bounds: [a, b, c, d],
  } = site.pad;
  // Leave the small shed on the north side of the approach in place.
  const seam = () => 0;
  const q = (x, z, h) => P(x, h, z);
  const cut = -2.2;
  const edge = 31.5;
  slab(out, 'court', [a, edge, c, cut], -0.4, 0.032, C.paving);
  slab(out, 'court', [a, b, cut, d], -0.4, 0.032, C.paving);
  if (level >= 2) {
    for (let z = c + 1.15; z < d - 1; z += 2.36)
      quad4(
        out,
        'court',
        q(a + 0.14, z + 0.035, 0.046),
          q((z < cut ? edge : b) - 0.14, z + 0.035, 0.046),
          q((z < cut ? edge : b) - 0.14, z - 0.035, 0.046),
        q(a + 0.14, z - 0.035, 0.046),
        C.step,
      );
  }
  const {
    bounds: [x, X, z, Z],
    lo,
    hi,
  } = site.stairs;
  for (let i = 0; i < 5; i++)
    slab(
      out,
      'court',
      [mix(X, x, (i + 1) / 5), mix(X, x, i / 5) + 0.015, z, Z],
      lo - 0.48,
      mix(lo, hi, (i + 1) / 5),
      C.step,
    );
  for (const {
    bounds: [a, b, c, d],
    top,
    divisions: n,
  } of site.shade) {
    slab(out, 'metal', [a, b, c, d], top - 0.145, top, C.shade);
    const posts = level === 0 ? 1 : n;
    for (const side of [c + 0.26, d - 0.26]) {
      for (let i = 0; i <= posts; i++) {
        const x = mix(a + 0.33, b - 0.33, i / posts);
        slab(
          out,
          'metal',
          [x - 0.086, x + 0.086, side - 0.086, side + 0.086],
          seam(side) - 0.55,
          top - 0.095,
          C.shadeEdge,
        );
      }
    }
    if (level >= 1) {
      for (let i = 0; i <= n; i++) {
        const x = mix(a + 0.035, b - 0.035, i / n);
        slab(
          out,
          'metal',
          [x - 0.07, x + 0.07, c + 0.072, d - 0.072],
          top - 0.022,
          top + 0.086,
          C.shadeEdge,
        );
        if (level >= 2)
          beam(
            out,
            'metal',
            P(x, top - 0.285, c + 0.15),
            P(x, top - 0.285, d - 0.15),
            0.112,
            0.114,
            C.shadeEdge,
          );
      }
    }
  }
}

function ancillary(out, level) {
  for (const {
    bounds: [a, b, c, d],
    top,
    grade,
    tint,
  } of site.wings) {
    slab(out, 'red', [a, b, c, d], grade - 1.29, top - 0.26, tint ? C.brick : C.stone);
    slab(
      out,
      'metal',
      [a - 0.16, b + 0.16, c - 0.16, d + 0.16],
      top - 0.26,
      top,
      tint ? C.edging : C.shade,
    );
    if (level >= 1) {
      const f = face(a, d),
        L = b - a,
        n = Math.min(6, Math.ceil(L / 3.2));
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) * L) / n,
          w = Math.min(1.7, (L / n) * 0.6);
        panel(out, 'glazing', f, u - w / 2, u + w / 2, grade + 0.76, top - 0.95, 0.028, C.dark);
        if (level >= 2)
          fbox(
            out,
            'white',
            f,
            u - w * 0.61,
            u + w * 0.61,
            grade + 0.6,
            grade + 0.76,
            -0.038,
            0.13,
            C.cream,
          );
      }
    }
  }
}
function rail(out, level) {
  for (const {
    points: [[x, z, g], [X, Z, G]],
  } of site.border) {
    const f = wallFace([x, z], [X, Z]),
      p = f.P,
      L = f.length;
    const q = (u, y, d) => p(u, y + mix(g, G, u / L), d);
    const strip = (slot, low, high, d0, d1, c) => {
      quad4(out, slot, q(0, low, d1), q(L, low, d1), q(L, high, d1), q(0, high, d1), c);
      quad4(out, slot, q(L, low, d0), q(0, low, d0), q(0, high, d0), q(L, high, d0), c);
      quad4(out, slot, q(0, high, d1), q(L, high, d1), q(L, high, d0), q(0, high, d0), c);
    };
    strip('red', -0.81, 0.63, -0.24, 0.24, C.red);
    if (level === 0) continue;
    strip('court', 0.59, 0.699, -0.27, 0.27, C.step);
    strip('metal', 1.42, 1.49, -0.028, 0.028, C.shadeEdge);
    const count = level === 1 ? Math.round(L / 1.43) : Math.round(L / 0.26);
    for (let j = 0; j <= count; j++) {
      const u = (j * L) / count,
        G = q(u, 0, 0)[1];
      if (level === 2)
        panel(out, 'metal', f, u - 0.021, u + 0.021, G + 0.63, G + 1.49, 0.032, C.dark);
      else fbox(out, 'metal', f, u - 0.018, u + 0.018, G + 0.64, G + 1.52, -0.022, 0.024, C.dark);
    }
  }
}

function build(out, level) {
  vestibule(out, level);
  roof(out, level);
  for (const t of site.towers) minaret(out, t, level);
  courtyard(out, level);
  ancillary(out, level);
  rail(out, level);
}

export const buildMaster = layered((out) => build(out, 3));
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
