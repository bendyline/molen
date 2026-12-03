import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  face: { slot: 'trim', graph: 'stone_marble', roughness: 0.89 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.57 },
};
const ivory = rgb('c5c0af'),
  green = rgb('617166'),
  moss = rgb('80897b'),
  mauve = rgb('a4897b');
const sandstone = rgb('ab9880'),
  ash = rgb('a9a392'),
  tile = rgb('a47357'),
  timber = rgb('675e51'),
  window = rgb('5c7275');
const edge = rgb('aaa490'),
  dark = rgb('60594c'),
  tileLight = rgb('ad815f');
const F = wallFace(...site.facade),
  p = F.P,
  w = site.width,
  mid = w / 2;
const h = (y) => site.floor + y,
  xz = ([x, , z]) => [x, z];
const rect = (a, b, c, d) =>
  [
    [a, c],
    [a, d],
    [b, d],
    [b, c],
  ].map(([x, z]) => xz(p(x, 0, z)));
const stripe = (out, u, v, y, Y, color, d = 0.26) =>
  fbox(out, 'face', F, u, v, h(y), h(Y), d - 0.06, d, color);

function oculus(out, pos, u, y, r, d, level, tint = window) {
  const n = [10, 14, 22, 28][level];
  const P = (a, scale = 1, depth = d) =>
    pos(u + r * scale * Math.cos(a), y + r * scale * Math.sin(a), depth);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    tri(out, 'glass', pos(u, y, d), P(a, 0.79), P(b, 0.79), tint);
    quad4(
      out,
      'face',
      P(a, 0.77, d + 0.07),
      P(a, 1.03, d + 0.07),
      P(b, 1.03, d + 0.07),
      P(b, 0.77, d + 0.07),
      tint === window ? green : i % 3 === 0 ? ivory : moss,
    );
    if (level >= 2)
      beam(out, 'face', P(a, 0.21, d + 0.08), P(a, 0.77, d + 0.08), 0.041, 0.052, edge);
  }
  if (level >= 1)
    for (const t of [-0.45, 0, 0.45]) {
      const span = r * Math.sqrt(0.76 ** 2 - t * t);
      beam(
        out,
        'face',
        pos(u + r * t, y - span, d + 0.04),
        pos(u + r * t, y + span, d + 0.04),
        0.054,
        0.07,
        edge,
      );
      beam(
        out,
        'face',
        pos(u - span, y + r * t, d + 0.04),
        pos(u + span, y + r * t, d + 0.04),
        0.054,
        0.07,
        edge,
      );
    }
}

function scrolls(out, level) {
  const n = [4, 8, 13, 16][level];
  for (const sign of [-1, 1]) {
    const side = (t, y, d) => p(mid + sign * (8.04 + 7.45 * t), h(y), d);
    const profile = (t) => 17.78 + 6.33 * (1 - t) ** 2 + 0.92 * (1 - t) * Math.sin(t * Math.PI);
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n;
      const A = side(a, 17.6, 0.26),
        B = side(b, 17.6, 0.26),
        C = side(b, profile(b), 0.26),
        D = side(a, profile(a), 0.26);
      if (sign === 1) quad4(out, 'face', A, B, C, D, ivory);
      else quad4(out, 'face', B, A, D, C, ivory);
      const crest = (t, d) => side(t, profile(t), d);
      beam(out, 'face', crest(a, 0.26), crest(b, 0.26), 0.17, 0.26, green);
      if (level >= 2)
        beam(
          out,
          'face',
          side(a, profile(a) - 0.31, 0.36),
          side(b, profile(b) - 0.31, 0.36),
          0.07,
          0.12,
          moss,
        );
    }
    if (level >= 2) oculus(out, p, mid + sign * 10.88, h(19.63), 1.43, 0.32, level, ivory);
  }
}

function front(out, level) {
  fbox(out, 'face', F, 0, w, h(-0.46), h(15.98), -0.63, 0.18, ivory);
  for (const [y, Y] of [
    [1.0, 1.3],
    [10.74, 10.97],
    [12.31, 12.59],
    [13.46, 13.73],
    [15.13, 15.39],
    [15.93, 16.16],
    [17.48, 17.76],
  ])
    stripe(out, -0.05, w + 0.05, y, Y, y > 13 ? green : moss, 0.392);
  stripe(out, -0.17, w + 0.17, 15.18, 17.74, ivory, 0.206);
  stripe(out, mid - 8.12, mid + 8.12, 17.72, 27.18, ivory, 0.222);
  scrolls(out, level);
  const gable = (u, y, d) => p(u, h(y), d);
  tri(
    out,
    'face',
    gable(mid - 8.83, 27.23, 0.245),
    gable(mid + 8.83, 27.23, 0.245),
    gable(mid, 32.16, 0.245),
    ivory,
  );
  for (const [side, other] of [
    [-1, 1],
    [1, -1],
  ]) {
    beam(
      out,
      'face',
      gable(mid + side * 8.83, 27.23, 0.31),
      gable(mid, 32.16, 0.31),
      0.27,
      0.29,
      green,
    );
    if (level >= 1)
      beam(
        out,
        'face',
        gable(mid + other * 7.53, 27.59, 0.355),
        gable(mid, 31.5, 0.355),
        0.11,
        0.13,
        moss,
      );
  }
  stripe(out, mid - 8.82, mid + 8.82, 26.93, 27.31, ivory, 0.53);
  stripe(out, mid - 8.62, mid + 8.62, 27.02, 27.18, green, 0.586);
  if (level >= 1) oculus(out, p, mid, h(29.22), 1.09, 0.335, level, moss);
  for (const x of [mid - 7.37, mid - 4.89, mid + 4.89, mid + 7.37]) {
    stripe(out, x - 0.22, x + 0.22, 17.81, 26.85, green, 0.394);
    if (level >= 2)
      for (const y of [19.13, 21.5, 23.85, 25.82]) {
        stripe(out, x + 0.34, x + 0.52, y - 0.32, y + 0.32, moss, 0.381);
        stripe(out, x + 0.2, x + 0.67, y - 0.062, y + 0.062, moss, 0.397);
      }
  }
  stripe(out, mid - 8.04, mid + 8.04, 26.22, 26.51, green, 0.33);
  oculus(out, p, mid, h(21.63), 3.09, 0.428, level);
  const doors = [
    [mid, 5.2, 8.62],
    [mid - 10.37, 2.45, 5.67],
    [mid + 10.37, 2.45, 5.67],
  ];
  for (const [u, width, height] of doors) {
    opening(out, F, u, h(0.42), width, height, {
      head: 'round',
      glassSlot: 'wood',
      frameSlot: 'face',
      glass: timber,
      frame: ash,
      d: 0.291,
      frameDepth: 0.56,
      frameWidth: level === 0 ? 0 : 0.37,
      mullions: level >= 1 ? 1 : 0,
      transoms: level >= 1 ? 1 : 0,
    });
    if (level >= 1) {
      stripe(out, u - width * 0.66, u + width * 0.66, 0.37, 0.67, ivory, 0.79);
      stripe(out, u - width * 0.72, u + width * 0.72, 0.12, 0.33, ash, 0.97);
    }
  }
  for (const x of [0.36, w - 0.63])
    for (let i = 0; i < 14; i++) {
      const y = 1.4 + i * 0.89;
      stripe(out, x - 0.29, x + 0.28, y, y + 0.38, i % 2 === 0 ? green : ivory, 0.36);
    }
  if (level === 0) return;
  const panels = level === 1 ? 8 : 13;
  for (let i = 0; i < panels; i++) {
    const u = ((i + 0.5) * w) / panels;
    stripe(out, u - 0.69, u + 0.69, 15.43, 16.88, green, 0.396);
    stripe(out, u - 0.51, u + 0.51, 15.59, 16.72, ivory, 0.425);
    if (level >= 2) stripe(out, u - 0.25, u + 0.25, 15.87, 16.42, moss, 0.448);
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const u = mid + s * (4.7 + i * 2.23),
        y = 6.4;
      opening(out, F, u, h(y), 1.53, 4.03, {
        head: 'round',
        glassSlot: 'face',
        frameSlot: 'face',
        glass: ivory,
        frame: green,
        d: 0.257,
        frameDepth: 0.34,
        frameWidth: level === 1 ? 0 : 0.116,
        sill: false,
        transoms: 1,
        mullions: level >= 2 ? 1 : 0,
      });
    }
  if (level >= 2)
    for (let i = 0; i < 31; i++) {
      const u = ((i + 0.5) * w) / 31;
      stripe(out, u - 0.33, u + 0.33, 12.53, 12.75, ivory, 0.48);
      stripe(out, u - 0.3, u + 0.3, 12.77, 12.98, green, 0.378);
    }
}

function gable(out, a, b, c, d, eave, peak) {
  const u = (a + b) / 2;
  const A = p(a, h(eave), c),
    B = p(a, h(eave), d),
    C = p(u, h(peak), d),
    D = p(u, h(peak), c);
  const E = p(b, h(eave), c),
    G = p(b, h(eave), d);
  quad4(out, 'tile', A, B, C, D, tile);
  quad4(out, 'tile', D, C, G, E, tileLight);
  tri(out, 'stone', B, G, C, sandstone);
  tri(out, 'stone', E, A, D, sandstone);
}

function body(out, mesh, level) {
  extrude(mesh, 'stone', site.outline, h(-1.25), h(11.64), sandstone, {
    topSlot: 'tile',
    topColor: tile,
  });
  extrude(mesh, 'stone', rect(8.4, w - 8.41, -76.85, -0.7), h(10.82), h(24.13), sandstone);
  gable(out, 7.81, w - 7.9, -77.4, -0.55, 24.1, 30.73);
  gable(out, -0.25, 8.8, -59.31, -0.63, 11.61, 14.75);
  gable(out, w - 8.75, w + 0.51, -65.41, -0.35, 11.61, 14.84);
  for (const [a, b, c, d, high] of [
    [-9.12, 8.79, -76.77, -60.38, 16.5],
    [24.36, 49.45, -86.42, -66.6, 17.76],
    [-2.72, 10.33, -90.81, -77.1, 16.82],
    [9.51, 25.47, -102.8, -76.7, 22.35],
  ]) {
    extrude(mesh, 'stone', rect(a, b, c, d), h(10.61), h(high - 4.19), sandstone);
    gable(out, a - 0.24, b + 0.24, c - 0.18, d + 0.18, high - 4.21, high);
  }
  if (level === 0) return;
  for (const s of [-1, 1]) {
    const side = s === 1 ? w - 0.03 : -0.025;
    const a = xz(p(side, 0, s === 1 ? -62.3 : -1.53)),
      b = xz(p(side, 0, s === 1 ? -1.53 : -58.3));
    const f = wallFace(a, b);
    for (let i = 0; i < 7; i++) {
      const u = ((i + 0.5) * f.length) / 7;
      opening(out, f, u, h(4.3), 1.42, 5.16, {
        head: 'pointed',
        frameSlot: 'stone',
        glassSlot: 'glass',
        glass: window,
        frame: ash,
        d: 0.13,
        frameDepth: 0.29,
        frameWidth: level === 1 ? 0 : 0.13,
        mullions: level >= 2 ? 1 : 0,
      });
    }
    const c = s === 1 ? w - 8.39 : 8.37;
    const upper = wallFace(
      xz(p(c, 0, s === 1 ? -75.3 : -1.33)),
      xz(p(c, 0, s === 1 ? -1.33 : -75.3)),
    );
    const upperCount = level === 1 ? 5 : 9;
    for (let i = 0; i < upperCount; i++)
      opening(out, upper, ((i + 0.52) * upper.length) / upperCount, h(17.7), 1.28, 4.53, {
        head: 'pointed',
        frameSlot: 'stone',
        glassSlot: 'glass',
        frame: ash,
        glass: window,
        d: 0.06,
        frameDepth: 0.16,
        frameWidth: level === 1 ? 0 : 0.11,
      });
  }
}

function arcade(out, f, lo, hi, y, top, level, slot = 'stone') {
  const r = (hi - lo) / 2,
    center = (hi + lo) / 2,
    spring = y + r * 0.19;
  const height = Math.min(r, top - spring - 0.21);
  const path = roundArch(r, [2, 2, 7, 9][level]);
  for (const [i, a] of path.slice(0, -1).entries()) {
    const b = path[i + 1],
      u = center + a[0],
      v = center + b[0],
      Y = spring + (a[1] * height) / r,
      Z = spring + (b[1] * height) / r;
    quad4(
      out,
      slot,
      f.P(u, Y, 0.19),
      f.P(v, Z, 0.19),
      f.P(v, top, 0.19),
      f.P(u, top, 0.19),
      sandstone,
    );
    quad4(
      out,
      slot,
      f.P(v, Z, -0.43),
      f.P(u, Y, -0.43),
      f.P(u, top, -0.43),
      f.P(v, top, -0.43),
      sandstone,
    );
    quad4(out, slot, f.P(v, Z, 0.19), f.P(u, Y, 0.19), f.P(u, Y, -0.43), f.P(v, Z, -0.43), ash);
  }
}

function bellTower(out, mesh, level) {
  const t = site.tower,
    y = t.grade,
    ring = outwardRing(t.ring);
  extrude(mesh, 'stone', ring, y - 1.5, y + (level === 0 ? 49.65 : 24.25), sandstone);
  const c = ring.reduce((a, q) => a.map((v, i) => v + q[i] / ring.length), [0, 0]);
  for (const [i, a] of ring.entries()) {
    if (level === 0) break;
    const f = wallFace(a, ring[(i + 1) % ring.length]),
      l = f.length;
    if (l < 2.0) {
      fbox(out, 'stone', f, 0, l, y + 23.93, y + 49.65, -0.35, 0.12, sandstone);
      continue;
    }
    for (const [base, top] of [
      [24.05, 32.81],
      [32.8, 41.14],
      [41.13, 49.67],
    ]) {
      const m = level === 1 ? 1 : 2,
        step = l / m;
      for (let j = 0; j < m; j++) {
        const a = j * step,
          b = (j + 1) * step;
        fbox(out, 'stone', f, a, a + 0.41, y + base, y + top, -0.45, 0.18, sandstone);
        fbox(out, 'stone', f, b - 0.41, b, y + base, y + top, -0.45, 0.18, sandstone);
        arcade(out, f, a + 0.4, b - 0.4, y + base + 2.1, y + top - 0.35, level);
      }
      fbox(out, 'stone', f, 0, l, y + base - 0.36, y + base + 1.83, -0.45, 0.18, sandstone);
      fbox(out, 'face', f, -0.07, l + 0.07, y + top - 0.45, y + top + 0.14, -0.48, 0.28, ash);
    }
  }
  const shoulder = ring.map((q) => q.map((v, i) => c[i] + (v - c[i]) * 1.065));
  extrude(mesh, 'stone', shoulder, y + 49.44, y + 50.52, edge);
  for (const [i, a] of shoulder.entries()) {
    const b = shoulder[(i + 1) % shoulder.length];
    tri(
      out,
      'tile',
      [a[0], y + 50.51, a[1]],
      [b[0], y + 50.51, b[1]],
      [c[0], y + t.height, c[1]],
      i % 2 ? tile : tileLight,
    );
  }
  if (level >= 1)
    beam(
      out,
      'wood',
      [c[0], y + t.height - 0.19, c[1]],
      [c[0], y + t.height + 1.18, c[1]],
      0.077,
      0.077,
      dark,
    );
}

function court(out, mesh, level) {
  const c = site.cloister,
    y = c.grade;
  if (level === 0) {
    extrude(mesh, 'stone', c.outer, y - 1.44, y + 8.26, sandstone, {
      holes: c.holes,
      topSlot: 'tile',
      topColor: tile,
    });
    return;
  }
  extrude(mesh, 'paving', c.outer, y - 1.44, y + 0.16, ash, { holes: c.holes });
  extrude(mesh, 'stone', c.outer, y + 4.91, y + 8.26, sandstone, {
    holes: c.holes,
    topSlot: 'tile',
    topColor: tile,
  });
  const outer = outwardRing(c.outer);
  for (const [i, a] of outer.entries()) {
    const f = wallFace(a, outer[(i + 1) % outer.length]);
    if (f.length > 0.35)
      fbox(out, 'stone', f, 0, f.length, y + 0.15, y + 5.03, -0.52, 0.07, sandstone);
  }
  for (const ring of c.holes) {
    const inside = outwardRing(ring).reverse();
    for (const [i, a] of inside.entries()) {
      const b = inside[(i + 1) % inside.length],
        f = wallFace(a, b),
        count = Math.max(1, Math.round(f.length / (level === 1 ? 6.9 : 3.62)));
      const l = f.length / count;
      for (let j = 0; j < count; j++) {
        fbox(out, 'stone', f, j * l - 0.08, j * l + 0.38, y + 0.15, y + 4.89, -0.58, 0.28, ash);
        arcade(out, f, j * l + 0.37, (j + 1) * l - 0.083, y + 2.09, y + 4.96, level);
      }
      fbox(out, 'stone', f, f.length - 0.15, f.length + 0.08, y + 0.15, y + 4.96, -0.55, 0.22, ash);
      fbox(out, 'tile', f, -0.073, f.length + 0.073, y + 8.23, y + 8.45, -1.1, 0.07, tile);
      if (level >= 2) {
        const a = f.P(0, y + 8.43, 0.09),
          b = f.P(f.length, y + 8.43, 0.09);
        const c = f.P(f.length, y + 9.76, -2.16),
          d = f.P(0, y + 9.76, -2.16);
        quad4(out, 'tile', a, b, c, d, tileLight);
        quad4(out, 'tile', d, c, f.P(f.length, y + 8.32, -3.86), f.P(0, y + 8.32, -3.86), tile);
      }
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  body(out, mesh, level);
  front(out, level);
  bellTower(out, mesh, level);
  court(out, mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
