import {
  fbox,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.95 },
  vault: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.96 },
  glaze: { slot: 'roof', graph: 'tile_glazed', roughness: 0.48 },
  mosaic: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.62 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
};
const { axis, front, outer, inner, domes } = site;
const K = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const W = ([u, v], y) => K(u, y, v);
const X = (p) => {
  const q = W(p, 0);
  return [q[0], q[2]];
};
const F = (a, b) => wallFace(X(a), X(b));
const E = (u, v) => F([u, v], [u + 1, v]);
const brick = rgb('d2ae7e'),
  dusty = rgb('bb9771'),
  light = rgb('d9c5a4'),
  roofColor = rgb('c9b791'),
  blue = rgb('3e6684'),
  cobalt = rgb('465b80'),
  pale = rgb('a9b7ae'),
  cream = rgb('e1d1ae'),
  aqua = rgb('5c9ca4'),
  vivid = rgb('55abb8'),
  turquoise = rgb('63bbc8'),
  shadow = rgb('9a795c'),
  oak = rgb('72503d'),
  bronze = rgb('917058');
const height = 11.82,
  base = 0.62,
  entranceV = 35.44,
  portalWidth = 19.1;
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const r = (n) => ((n * 31 + 30 + (n % 9) * 13) % 103) / 102;

function boxes(out, slot, f, u, v, a, b, d0, d1, c, cap = false) {
  if (v - u > 0.016 && b - a > 0.014) fbox(out, slot, f, u, v, a, b, d0, d1, c, { bottom: cap });
}
function shellWall(out, f, y0, y1, c = brick) {
  quad4(out, 'brick', f.P(0, y0), f.P(f.length, y0), f.P(f.length, y1), f.P(0, y1), c);
}

function ceiling(out, polygon, holes, y, slot, color) {
  const cap = withFootprintCaps(out);
  if (
    !cap.addCap(
      slot,
      'palette:#ffffff',
      polygon.map(X),
      holes.map((x) => x.map(X)),
      () => y,
      [0, 1, 0],
      (p) => p,
      color,
    )
  )
    throw new Error('Could not triangulate the surveyed madrasa roof.');
}

function courtyardShell(out, level) {
  const n = outer.length;
  const g = 0.46;
  for (let i = 0; i < n; i++) {
    if (i >= 18 && i <= 24) continue;
    const a = outer[(i + 1) % n],
      b = outer[i],
      f = F(a, b);
    shellWall(out, f, -2.25, g, shadow);
    shellWall(out, f, g, height, mix(brick, light, 0.19 + r(73 + i) * 0.23));
    if (level > 0 && f.length > 2.24)
      boxes(
        out,
        'roof',
        f,
        0.035,
        f.length - 0.035,
        height - 0.235,
        height,
        -0.102,
        0.045,
        mix(roofColor, cream, 0.26),
      );
  }
  const notch = [
    [6.15, 35.55],
    [6.15, 26.45],
    [-6.15, 26.45],
    [-6.15, 35.76],
  ];
  const roof = [...outer.slice(0, 21), ...notch, ...outer.slice(22)];
  ceiling(out, roof, [inner], height, 'roof', roofColor);
}

function archProfile(center, spring, half, rise, steps) {
  return pointedArch(half, rise, steps).map(([x, y]) => [center + x, spring + y]);
}

function archRim(out, f, points, lower, width, depth, tone, slot = 'mosaic') {
  const path = [[points[0][0], lower], ...points, [points.at(-1)[0], lower]];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d = [((a[1] - b[1]) / length) * width, ((b[0] - a[0]) / length) * width];
    const c = [b[0] + d[0], b[1] + d[1]],
      e = [a[0] + d[0], a[1] + d[1]];
    quad4(out, slot, f.P(...a, depth), f.P(...b, depth), f.P(...c, depth), f.P(...e, depth), tone);
  }
}

function cell(out, f, a, b, y0, y1, level, kind = 'front') {
  const width = b - a,
    x = (a + b) * 0.5,
    half = width * (kind === 'front' ? 0.345 : 0.32);
  const spring = y0 + (y1 - y0) * 0.625,
    rise = Math.min(half * 0.71, (y1 - y0) * 0.266);
  const depth = kind === 'front' ? 1.36 : 0.91;
  const tones =
    kind === 'front' ? [light, mix(dusty, light, 0.39)] : [brick, mix(shadow, brick, 0.35)];
  const [face, inside] = tones;
  const points = archProfile(x, spring, half, rise, [1, 2, 4, 5][level]);
  const l = x - half,
    q = x + half;
  const side = (u, v, c) => quad4(out, 'brick', f.P(u, y0), f.P(v, y0), f.P(v, y1), f.P(u, y1), c);
  side(a, l, face);
  side(q, b, face);
  for (let i = 1; i < points.length; i++) {
    const [u, ya] = points[i - 1],
      [v, yb] = points[i];
    quad4(out, 'brick', f.P(u, ya), f.P(v, yb), f.P(v, y1), f.P(u, y1), face);
    if (level > 0)
      quad4(out, 'vault', f.P(v, yb), f.P(u, ya), f.P(u, ya, -depth), f.P(v, yb, -depth), inside);
  }
  quad4(
    out,
    'vault',
    f.P(l, y0, -depth),
    f.P(q, y0, -depth),
    f.P(q, spring + rise, -depth),
    f.P(l, spring + rise, -depth),
    inside,
  );
  if (level > 0) {
    quad4(
      out,
      'vault',
      f.P(l, y0),
      f.P(l, y0, -depth),
      f.P(l, spring, -depth),
      f.P(l, spring),
      mix(inside, light, 0.19),
    );
    quad4(
      out,
      'vault',
      f.P(q, y0, -depth),
      f.P(q, y0),
      f.P(q, spring),
      f.P(q, spring, -depth),
      inside,
    );
    archRim(out, f, points, y0, 0.113, 0.022, mix(cobalt, cream, 0.26), 'mosaic');
    if (kind === 'front' && width > 2.35) {
      quad4(
        out,
        'mosaic',
        f.P(a + 0.11, y1 - 0.31, 0.024),
        f.P(b - 0.11, y1 - 0.31, 0.024),
        f.P(b - 0.11, y1 - 0.086, 0.024),
        f.P(a + 0.11, y1 - 0.086, 0.024),
        mix(blue, pale, 0.35),
      );
      const d = half * 0.31;
      boxes(
        out,
        'wood',
        f,
        x - d,
        x + d,
        y0 + 0.073,
        y0 + 1.78,
        -depth - 0.01,
        -depth + 0.041,
        oak,
      );
    }
  } else {
    const d = half * 0.31;
    quad4(
      out,
      'wood',
      f.P(x - d, y0 + 0.12, -depth + 0.02),
      f.P(x + d, y0 + 0.12, -depth + 0.02),
      f.P(x + d, y0 + 1.51, -depth + 0.02),
      f.P(x - d, y0 + 1.51, -depth + 0.02),
      oak,
    );
  }
}

function frontArcades(out, level) {
  const edges = [
    [
      [-23.11, 34.4],
      [-9.77, 34.14],
    ],
    [
      [9.49, 33.72],
      [24.32, 33.43],
    ],
  ];
  for (const [a, b] of edges) {
    const f = F(a, b);
    shellWall(out, f, -2.12, base, shadow);
    for (let i = 0; i < 3; i++) {
      const lo = (f.length * i) / 3,
        hi = (f.length * (i + 1)) / 3;
      cell(out, f, lo, hi, base, base + 5.34, level);
      cell(out, f, lo, hi, base + 5.34, height, level);
    }
    if (level > 0)
      boxes(out, 'roof', f, 0.018, f.length - 0.024, base + 5.29, base + 5.45, -0.21, 0.14, cream);
  }
}

function innerArcades(out, level) {
  const n = inner.length;
  const center = inner.reduce((p, q) => p.map((v, i) => v + q[i] / n), [0, 0]);
  for (let i = 0; i < n; i++) {
    const a = inner[i],
      b = inner[(i + 1) % n];
    let f = F(a, b);
    const m = X(center),
      o = X(a);
    if (f.normal[0] * (m[0] - o[0]) + f.normal[1] * (m[1] - o[1]) < 0) f = F(b, a);
    if (level === 0 || f.length < 3.22) {
      shellWall(out, f, -1.93, height, mix(brick, shadow, 0.19));
      continue;
    }
    const bays = Math.max(1, Math.round(f.length / 3.9));
    shellWall(out, f, -1.93, base, shadow);
    for (let j = 0; j < bays; j++) {
      const u = (f.length * j) / bays,
        v = (f.length * (j + 1)) / bays;
      cell(out, f, u, v, base, base + 5.26, level, 'court');
      if (level > 1) cell(out, f, u, v, base + 5.26, height, level, 'court');
      else {
        quad4(
          out,
          'brick',
          f.P(u, base + 5.26),
          f.P(v, base + 5.26),
          f.P(v, height),
          f.P(u, height),
          brick,
        );
      }
    }
  }
}

function borderPanel(out, f, u0, u1, y0, y1, depth = 0.032) {
  quad4(
    out,
    'mosaic',
    f.P(u0, y0, depth),
    f.P(u1, y0, depth),
    f.P(u1, y1, depth),
    f.P(u0, y1, depth),
    mix(cobalt, aqua, 0.29),
  );
  const rim = 0.105,
    c = cream,
    z = depth + 0.009;
  for (const [a, b, x, y] of [
    [u0, u1, y0, y0 + rim],
    [u0, u1, y1 - rim, y1],
    [u0, u0 + rim, y0 + rim, y1 - rim],
    [u1 - rim, u1, y0 + rim, y1 - rim],
  ])
    quad4(out, 'mosaic', f.P(a, x, z), f.P(b, x, z), f.P(b, y, z), f.P(a, y, z), c);
}

function medallion(out, f, x, y, radius, depth, angle = 0) {
  const vrt = Array.from({ length: 16 }, (_, i) => {
    const a = angle + (i * Math.PI) / 8,
      r = radius * (i % 2 ? 0.54 : 1);
    return f.P(x + Math.cos(a) * r, y + Math.sin(a) * r, depth);
  });
  for (let i = 0; i < vrt.length; i++)
    tri(
      out,
      'mosaic',
      f.P(x, y, depth),
      vrt[i],
      vrt[(i + 1) % vrt.length],
      i % 4 >= 2 ? cream : pale,
    );
}

function iwan(out, level) {
  const f = E(-9.73, entranceV),
    w = portalWidth,
    middle = w * 0.5;
  const p = archProfile(middle, base + 11.04, 6.15, 6.44, [2, 4, 8, 12][level]);
  const openingLo = p[0][0],
    openingHi = p.at(-1)[0],
    top = 22.36,
    depth = 9.28;
  for (const [a, b] of [
    [0, openingLo],
    [openingHi, w],
  ]) {
    boxes(out, 'brick', f, a, b, -2.15, top, -depth, 0, brick);
  }
  for (let i = 1; i < p.length; i++) {
    const [a, y] = p[i - 1],
      [b, z] = p[i];
    quad4(out, 'mosaic', f.P(a, y), f.P(b, z), f.P(b, top), f.P(a, top), mix(cobalt, aqua, 0.23));
    quad4(
      out,
      'vault',
      f.P(b, z),
      f.P(a, y),
      f.P(a, y, -depth),
      f.P(b, z, -depth),
      mix(cream, shadow, r(i) * 0.26),
    );
    if (level > 1) {
      const mid = (a + b) * 0.5,
        zy = (y + z) * 0.5 - 0.032;
      const c = (j) => f.P(mid, zy, -j);
      const q = level === 2 ? 0.043 : 0.084;
      quad4(
        out,
        'mosaic',
        f.P(mid - q, zy, 0.017),
        f.P(mid + q, zy, 0.017),
        c(3.1),
        c(7.2),
        mix(blue, cream, 0.4),
      );
    }
  }
  quad4(
    out,
    'roof',
    f.P(openingLo, top),
    f.P(openingHi, top),
    f.P(openingHi, top, -depth),
    f.P(openingLo, top, -depth),
    roofColor,
  );
  for (const [a, b] of [
    [0.16, 2.02],
    [w - 2.02, w - 0.16],
  ]) {
    borderPanel(out, f, a, b, base + 0.105, top - 0.12, 0.028);
    if (level > 0) {
      for (let j = 0; j < 6; j++) {
        const y = base + 3.55 * j + 0.47;
        borderPanel(out, f, a + 0.13, b - 0.13, y, y + 2.73, 0.043);
        if (level > 1) {
          medallion(out, f, (a + b) * 0.5, y + 1.36, 0.47, 0.062, (j % 2) * 0.1);
          for (const v of [y + 0.39, y + 2.31]) medallion(out, f, (a + b) * 0.5, v, 0.22, 0.062);
        }
      }
    }
  }
  borderPanel(out, f, 2.18, w - 2.18, 19.64, 21.82, 0.041);
  archRim(out, f, p, base, 0.56, 0.033, mix(blue, aqua, 0.42));
  if (level > 0) {
    archRim(out, f, p, base, 0.137, 0.052, mix(cream, aqua, 0.31));
    for (const [lo, hi] of [
      [0.075, openingLo - 0.058],
      [openingHi + 0.059, w - 0.07],
    ])
      boxes(out, 'roof', f, lo, hi, -0.28, base + 0.057, -0.23, 0.18, mix(brick, light, 0.28));
    for (let j = 0, n = level === 1 ? 5 : 12; j < n; j++) {
      const u = lerp(2.72, w - 2.73, (j + 0.5) / n);
      medallion(out, f, u, 20.71, level === 1 ? 0.42 : 0.35, 0.063, Math.PI / 16);
    }
  }
  const rear = F([9.32, entranceV - depth - 0.047], [-9.66, entranceV - depth - 0.047]);
  shellWall(out, rear, height - 0.025, top, mix(brick, dusty, 0.28));
  if (level > 0) {
    boxes(out, 'roof', rear, 0, rear.length, top - 0.21, top + 0.046, -0.18, 0.056, light);
    for (const side of [-1, 1]) {
      const u = middle + side * 4.75,
        y = 16.87;
      medallion(out, f, u, y, level === 1 ? 0.63 : 0.72, 0.064);
      if (level > 1) {
        for (const [du, dy] of [
          [-0.67, 1.2],
          [0.67, 1.2],
          [0, -1.08],
        ]) {
          const h = u + du;
          const k = y + dy;
          if (k > 18.1 || Math.abs(h - middle) > 4.74) continue;
          medallion(out, f, h, k, 0.27, 0.067, Math.PI / 8);
        }
      }
    }
  }
  const vault = E(-6.11, entranceV - depth + 0.003),
    l = 12.3;
  for (let i = 0; i < 3; i++) {
    const a = (l * i) / 3,
      b = (l * (i + 1)) / 3;
    cell(out, vault, a, b, base, base + 4.76, level);
    if (level > 0) cell(out, vault, a, b, base + 4.76, base + 9.42, level);
    const t = level > 0 ? base + 9.42 : base + 4.76;
    quad4(
      out,
      'vault',
      vault.P(a, t),
      vault.P(b, t),
      vault.P(b, top),
      vault.P(a, top),
      mix(brick, shadow, 0.22),
    );
  }
  if (level > 0) {
    const f2 = E(-2.24, entranceV + 0.104);
    for (let i = 0, n = level > 1 ? 7 : 4; i < n; i++) {
      const hi = (base * i) / n,
        d = -(0.104 + 0.61) * (i / n);
      boxes(
        out,
        'roof',
        f2,
        0.012,
        4.47,
        hi - 0.16,
        (base * (i + 1)) / n,
        d - 0.216,
        d - 0.015,
        mix(brick, light, 0.27),
      );
    }
  }
}

function dome(out, u, v, i, level) {
  const n = [9, 16, 25, 36][level],
    R = i === 0 ? 5.08 : 4.91;
  const y0 = height - 0.037;
  const rows = [
    [0, 1, 'brick', brick],
    [0.38, 1.015, 'roof', light],
    [0.57, 1.009, 'mosaic', cobalt],
    [3.01, 0.995, 'mosaic', mix(cobalt, aqua, 0.37)],
    [3.38, 1.014, 'mosaic', mix(blue, cream, 0.21)],
    [3.53, 1.023, 'glaze', aqua],
    [4.11, 1.041, 'glaze', vivid],
    [5.21, 1.012, 'glaze', turquoise],
    [6.61, 0.889, 'glaze', turquoise],
    [7.64, 0.724, 'glaze', vivid],
    [8.47, 0.516, 'glaze', aqua],
    [9.01, 0.304, 'glaze', turquoise],
    [9.29, 0.084, 'glaze', vivid],
    [9.38, 0.025, 'glaze', aqua],
  ];
  const keep =
    level === 0
      ? [0, 2, 4, 6, 8, 10, 12, 13]
      : level === 1
        ? [0, 2, 3, 4, 6, 8, 10, 11, 13]
        : rows.map((_, j) => j);
  const at = (a, y, mag) => K(u + R * mag * Math.cos(a), y0 + y, v + R * mag * Math.sin(a));
  for (let j = 1; j < keep.length; j++) {
    const [lo, p] = rows[keep[j - 1]],
      [hi, q, slot, color] = rows[keep[j]];
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        b = ((i + 1) * 2 * Math.PI) / n;
      quad4(
        out,
        slot,
        at(b, lo, p),
        at(a, lo, p),
        at(a, hi, q),
        at(b, hi, q),
        mix(color, blue, r(i + 17 * j) * 0.16),
      );
      if (level > 1 && j === 4 && i % 2 === 0) {
        const m = (a + b) * 0.5,
          r = 1.025,
          c = mix(cream, pale, 0.31);
        tri(out, 'mosaic', at(a + 0.024, 1.69, r), at(m, 2.54, r), at(b - 0.022, 1.69, r), c);
        tri(out, 'mosaic', at(b - 0.022, 1.69, r), at(m, 1.18, r), at(a + 0.024, 1.69, r), c);
      }
    }
  }
  const h = y0 + 9.38;
  const f = E(u, v);
  boxes(out, 'wood', f, -0.087, 0.083, h - 0.009, h + 0.76, -0.083, 0.084, bronze);
  if (level > 0) boxes(out, 'wood', f, -0.135, 0.136, h + 0.53, h + 0.69, -0.129, 0.129, bronze);
}

function build(out, level) {
  courtyardShell(out, level);
  frontArcades(out, level);
  innerArcades(out, level);
  iwan(out, level);
  for (const [i, [u, v]] of domes.entries()) dome(out, u, v, i, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
