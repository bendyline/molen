import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  block: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  sill: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  exposed: { slot: 'foundation', graph: 'brick', roughness: 0.97 },
};

const { axis, front, observed } = site;
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const face = (a, b) => wallFace(xz(a), xz(b));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const interpolate = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const noise = (i) => ((i * 31 + (i % 11) * 17) % 53) / 52;
const wallRed = rgb('ac7554');
const stratum = rgb('967455');
const ochre = rgb('c28b62');
const mortar = rgb('8a6251');
const worn = rgb('665747');
const pierGray = rgb('50423a');
const sillGray = rgb('77614d');

function wallSection(out, slot, f, a, b, base0, base1, top0, top1, depth, color, ends = false) {
  const d = depth * 0.5;
  const low = [f.P(a, base0, d), f.P(b, base1, d), f.P(b, base1, -d), f.P(a, base0, -d)];
  const top = [f.P(a, top0, d), f.P(b, top1, d), f.P(b, top1, -d), f.P(a, top0, -d)];
  quad4(out, slot, low[0], low[1], top[1], top[0], color);
  quad4(out, slot, low[2], low[3], top[3], top[2], mix(color, worn, 0.11));
  quad4(out, slot, top[0], top[1], top[2], top[3], mix(worn, stratum, 0.56));
  if (ends) {
    quad4(out, slot, low[3], low[0], top[0], top[3], color);
    quad4(out, slot, low[1], low[2], top[2], top[1], color);
  }
}

function courses(out, f, base, top, depth, width, level, seed, side = 1) {
  if (level < 2) return;
  const layers = level === 2 ? 5 : 8,
    gap = level === 2 ? 1.26 : 0.98;
  const op = side * (depth + 0.012);
  for (let row = 0; row < layers; row++) {
    const y = base + ((top - base) * (row + 1)) / (layers + 1);
    for (let x = 0.13 + (row % 2) * 0.35, i = 0; x < width - 0.22; x += gap, i++) {
      const q = noise(seed + row * 23 + i);
      if (q < 0.62) continue;
      const x1 = Math.min(width - 0.08, x + (0.45 + q * 0.45) * gap);
      const y1 = y + 0.09 + 0.18 * q;
      const p = [f.P(x, y, op), f.P(x1, y, op), f.P(x1, y1, op), f.P(x, y1, op)];
      quad4(
        out,
        'ashlar',
        ...(side === 1 ? p : p.toReversed()),
        mix(q > 0.82 ? worn : mortar, ochre, 0.21 + q * 0.31),
      );
    }
  }
}

function panel(out, slot, f, points, d, color) {
  fan(
    out,
    slot,
    points.map(([x, y]) => f.P(x, y, d)),
    color,
  );
}

// The distinct three-lobed heads stay cut through on all levels.
const outline = [
  [-1, 0],
  [-0.977, 0.215],
  [-0.902, 0.392],
  [-0.793, 0.52],
  [-0.681, 0.567],
  [-0.568, 0.559],
  [-0.47, 0.527],
  [-0.412, 0.691],
  [-0.314, 0.851],
  [-0.197, 0.977],
  [-0.084, 1.029],
  [0, 1.044],
];
function trefoil(half, rise, steps) {
  const left = steps === 0 ? outline.filter((_, i) => [0, 3, 6, 8, 11].includes(i)) : outline;
  return [
    ...left,
    ...left
      .slice(0, -1)
      .toReversed()
      .map(([x, y]) => [-x, y]),
  ].map(([x, y]) => [x * half, y * rise]);
}
function rim(out, f, path, outer, depth, color, side = 1) {
  for (let i = 1; i < path.length; i++) {
    const ps = [path[i - 1], path[i], outer[i], outer[i - 1]];
    panel(
      out,
      'sill',
      f,
      side > 0 ? ps : ps.toReversed(),
      depth,
      mix(color, ochre, 0.17 + noise(i) * 0.39),
    );
  }
}
function archSlice(out, f, a, b, y0, y1, depth, color) {
  const [x0, h0] = a,
    [x1, h1] = b;
  wallSection(out, 'block', f, x0, x1, h0, h1, y0, y1, depth, color);
  const d = depth / 2;
  quad4(out, 'ashlar', f.P(x1, h1, d), f.P(x0, h0, d), f.P(x0, h0, -d), f.P(x1, h1, -d), worn);
}

function portals(out, level) {
  const [west, east] = observed.facade;
  // Facade plane faces the former square to the north.
  const f = face(east, west),
    depth = 0.94,
    d = depth / 2,
    base = 1.93,
    top = 10.79;
  const m = 10.72;
  const head = level === 0 ? 0 : 1;
  const openings = [
    [3.04, 0.91, 6.61, 1.03],
    [m, 1.22, 6.93, 1.27],
    [16.0, 0.94, 7.0, 0.97],
  ];
  const towerWidths = [1.02, 18.07];
  let from = towerWidths[0];
  for (const [i, [c, half, spring, rise]] of openings.entries()) {
    const path = trefoil(half, rise, head).map(([x, y]) => [c + x, y + spring]);
    fbox(out, 'block', f, from, c - half, base, top, -d, d, mix(wallRed, mortar, i * 0.1));
    for (let k = 1; k < path.length; k++)
      archSlice(
        out,
        f,
        path[k - 1],
        path[k],
        top,
        top,
        depth,
        mix(wallRed, stratum, 0.21 + noise(k) * 0.22),
      );
    const outer = trefoil(half + 0.5, rise + 0.52, head).map(([x, y]) => [c + x, y + spring]);
    rim(out, f, path, outer, d + 0.035, mix(sillGray, ochre, 0.35));
    const band = trefoil(half + 0.135, rise + 0.13, head).map(([x, y]) => [c + x, y + spring]);
    if (level > 0) rim(out, f, path, band, d + 0.057, worn);
    if (level > 1) rim(out, f, path, outer, -d - 0.028, sillGray, -1);
    for (const sign of level === 0 ? [] : [-1, 1]) {
      const x = c + sign * half;
      fbox(
        out,
        'ashlar',
        f,
        x + Math.min(0, sign * 0.19),
        x + Math.max(0, sign * 0.19),
        base,
        spring,
        d - 0.011,
        d + 0.074,
        sillGray,
      );
    }
    from = c + half;
  }
  fbox(out, 'block', f, from, towerWidths[1], base, top, -d, d, wallRed);
  if (level > 1) {
    // The original moulded plinth survives between the passage openings. Follow the coarse grade.
    for (const [a, b, y] of [
      [1.05, 2.13, 2.86],
      [3.95, 9.5, 3.46],
      [11.94, 15.06, 4.11],
      [16.94, 18.06, 4.38],
    ]) {
      fbox(out, 'ashlar', f, a, b, y, y + 0.135, d - 0.035, d + 0.16, sillGray);
      fbox(out, 'sill', f, a, b, y + 0.14, y + 0.205, d - 0.035, d + 0.19, worn);
    }
  }
  for (const x of [(openings[0][0] + m) / 2, (openings[2][0] + m) / 2]) {
    const half = 0.71,
      spring = 6.03,
      bottom = 4.76;
    const arch = roundArch(half, level === 0 ? 4 : 9).map(([u, y]) => [x + u, spring + y * 0.98]);
    panel(
      out,
      'exposed',
      f,
      [[x - half, bottom], [x + half, bottom], ...arch.toReversed()],
      d + 0.014,
      mortar,
    );
    if (level > 0) {
      const cage = roundArch(half + 0.2, 9).map(([u, y]) => [x + u, spring + y * 0.98]);
      rim(out, f, arch, cage, d + 0.078, sillGray);
      fbox(
        out,
        'sill',
        f,
        x - 0.91,
        x + 0.91,
        bottom - 0.24,
        bottom - 0.08,
        d - 0.019,
        d + 0.143,
        sillGray,
      );
      for (const sign of [-1, 1]) {
        const j = x + sign * 0.78;
        fbox(
          out,
          'ashlar',
          f,
          j - 0.105,
          j + 0.105,
          bottom - 0.03,
          spring,
          d + 0.007,
          d + 0.149,
          sillGray,
        );
      }
    }
  }
  // Dark drip moulding, a projecting sandstone cornice and the broken upper course.
  fbox(out, 'sill', f, 0.94, 18.39, 10.13, 10.31, d - 0.077, d + 0.245, worn, {
    bottom: true,
  });
  fbox(out, 'ashlar', f, 0.91, 18.45, 10.31, 10.54, d - 0.064, d + 0.248, ochre, {
    bottom: true,
  });
  if (level > 0) {
    fbox(out, 'ashlar', f, 0.98, 18.2, 9.94, 10.074, d - 0.036, d + 0.128, sillGray);
    for (const x of [1.34, 4.54, 8.22, 12.02, 14.74, 17.54]) {
      fbox(out, 'ashlar', f, x - 0.135, x + 0.135, 4.35, 9.92, d - 0.016, d + 0.12, stratum);
      fbox(out, 'sill', f, x - 0.238, x + 0.238, 9.48, 9.76, d - 0.004, d + 0.182, sillGray);
      fbox(out, 'sill', f, x - 0.215, x + 0.215, 4.48, 4.66, d - 0.01, d + 0.19, sillGray);
    }
    for (let i = 0; i < 10; i++) {
      if (noise(i + 6) < 0.4) continue;
      const x = 1.03 + i * 1.72,
        z = Math.min(x + 0.72 + noise(i) * 0.43, 18.1);
      if (z > x)
        wallSection(
          out,
          'exposed',
          f,
          x,
          z,
          10.755,
          10.755,
          11.01 + noise(i) * 0.42,
          10.97 + noise(i + 8) * 0.42,
          0.78,
          mix(stratum, worn, 0.43 + noise(i) * 0.26),
          true,
        );
    }
  }
  // One exposed wall end and one deep, unfinished tower define this asymmetric ruin.
  wallSection(out, 'block', f, 0, 1.04, 1.88, 1.88, 12.72, 12.56, depth, wallRed, true);
  const endStart = face([10.63, -37.66], [10.75, -32.39]);
  wallSection(out, 'block', endStart, 0, 4.0, 1.88, 1.61, 12.68, 11.39, 0.98, wallRed, true);
  const frontTower = face(interpolate(east, west, 18.07 / f.length), west);
  towerFace(out, frontTower, level, 3.82, 2.44, true, 14);
  const returnTower = face(west, observed.westWall[1]);
  towerFace(out, returnTower, level, 3.5, 2.81, false, 21);
  const towerInner = face([-7.49, -37.71], [-7.42, -31.07]);
  wallSection(
    out,
    'block',
    towerInner,
    0,
    towerInner.length,
    3.2,
    2.7,
    13.34,
    12.24,
    0.83,
    wallRed,
    true,
  );
}

function towerFace(out, f, level, base, center, main, seed) {
  const depth = 1.13;
  const half = 0.59;
  const lower = 10.88;
  const upper = 12.76;
  const yTop = (u) => (main ? 14.02 + u * 0.112 : 14.53 - u * 0.22);
  const block = (a, b, y, z, color = wallRed) =>
    fbox(out, 'block', f, a, b, y, z, -depth / 2, depth / 2, color, { bottom: true });
  wallSection(
    out,
    'block',
    f,
    0,
    center - half,
    base,
    base,
    yTop(0),
    yTop(center - half),
    depth,
    wallRed,
    true,
  );
  wallSection(
    out,
    'block',
    f,
    center + half,
    f.length,
    base,
    base,
    yTop(center + half),
    yTop(f.length),
    depth,
    wallRed,
    true,
  );
  block(center - half, center + half, main ? 5.96 : base, lower);
  wallSection(
    out,
    'block',
    f,
    center - half,
    center + half,
    upper,
    upper,
    yTop(center - half),
    yTop(center + half),
    depth,
    wallRed,
    true,
  );
  if (main) {
    // The low rectangular doorway on the photographed front has an inset dark timber closure.
    fbox(
      out,
      'exposed',
      f,
      center - half + 0.014,
      center + half - 0.014,
      base - 0.03,
      5.96,
      -0.34,
      -0.24,
      pierGray,
    );
  }
  const bands =
    level > 0
      ? [
          [6.53, 6.7, 0.74, worn],
          [6.7, 6.91, 0.71, sillGray],
        ]
      : [[6.53, 6.91, 0.73, worn]];
  for (const [low, high, projection, color] of bands) {
    fbox(out, 'sill', f, 0.01, f.length - 0.01, low, high, 0.51, projection, color, {
      bottom: true,
    });
  }
  if (level === 0) return;
  for (const u of [0.18, f.length * (main ? 0.3 : 0.59), f.length - 0.22]) {
    fbox(out, 'ashlar', f, u - 0.14, u + 0.14, base, yTop(u) - 0.19, 0.53, 0.65, stratum);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * f.length) / 6;
    const b = a + f.length * (0.08 + noise(seed + i) * 0.08);
    wallSection(
      out,
      'exposed',
      f,
      a,
      b,
      yTop(a) - 0.28,
      yTop(b) - 0.28,
      yTop(a) + 0.11 + noise(seed + i) * 0.31,
      yTop(b) + 0.09,
      depth + 0.028,
      mix(worn, stratum, noise(seed + i)),
      true,
    );
  }
  courses(out, f, 6.91, 10.44, depth / 2, f.length, level, seed);
}

function flank(out, line, level, side) {
  const [start, end] = line;
  const y0 = side === 'east' ? 1.72 : 3.36;
  const y1 = -1.92;
  const f = face(...(side === 'east' ? [start, end] : [end, start]));
  const h = (i, count) => 11.95 - (3.38 * i) / count;
  const n = 10,
    band = f.length / n,
    d = 0.47;
  for (let i = 0; i < n; i++) {
    const a = i * band,
      b = (i + 1) * band;
    const towardsFront = side === 'east' ? i : n - 1 - i;
    const t = (towardsFront + 0.5) / n;
    const base = y0 + (y1 - y0) * t + (t > 0.64 ? -0.48 : 0);
    const top = h(towardsFront, n) + 0.14 * (noise(i + 15) - 0.5);
    const opening = i === 2 || i === 4 || i === 7 ? 1.2 : 0;
    const middle = (a + b) * 0.5;
    const bandY = top - 1.82;
    const bodyTop = level > 0 ? bandY : top;
    if (opening > 0) {
      fbox(out, 'block', f, a, middle - opening * 0.5, base - 1.03, bodyTop, -d, d, wallRed);
      fbox(
        out,
        'block',
        f,
        middle + opening * 0.5,
        b,
        base - 1.03,
        bodyTop,
        -d,
        d,
        mix(wallRed, mortar, 0.09),
      );
      fbox(
        out,
        'block',
        f,
        middle - opening * 0.5,
        middle + opening * 0.5,
        base + 2.23,
        bodyTop,
        -d,
        d,
        mix(wallRed, stratum, 0.12),
        { bottom: true },
      );
    } else {
      wallSection(
        out,
        'block',
        f,
        a,
        b,
        base - 1.09,
        base - 1.11,
        bodyTop,
        bodyTop,
        0.94,
        mix(wallRed, mortar, 0.13 + noise(i + 5) * 0.21),
        true,
      );
    }
    if (level > 0) {
      // Form the blind relieving arches as actual recesses above the continuous cornice.
      const half = (band - 0.41) * 0.5;
      const spring = bandY + 0.04;
      const recess = 0.185;
      const arc = roundArch(half, level === 1 ? 5 : 11).map(([u, v]) => [
        middle + u,
        spring + v * 0.424,
      ]);
      const cap = mix(wallRed, worn, 0.32 + 0.16 * noise(i + 2));
      fbox(out, 'block', f, a, b, bandY, top, -d, recess, cap);
      fbox(out, 'block', f, a, middle - half, bandY, top, recess, d, cap);
      fbox(out, 'block', f, middle + half, b, bandY, top, recess, d, cap);
      for (let k = 1; k < arc.length; k++) {
        const [[x0, y0], [x1, y1]] = arc.slice(k - 1, k + 1);
        quad4(out, 'block', f.P(x0, y0, d), f.P(x1, y1, d), f.P(x1, top, d), f.P(x0, top, d), cap);
        quad4(
          out,
          'sill',
          f.P(x1, y1, d),
          f.P(x0, y0, d),
          f.P(x0, y0, recess),
          f.P(x1, y1, recess),
          worn,
        );
      }
      if (level > 1) {
        const edge = roundArch(half + 0.13, arc.length - 1).map(([u, v]) => [
          middle + u,
          spring + 0.05 + v * 0.449,
        ]);
        rim(out, f, arc, edge, d + 0.057, sillGray);
        fbox(
          out,
          'sill',
          f,
          a,
          b,
          bandY - 1.93,
          bandY - 1.82,
          -d - 0.064,
          -d + 0.014,
          mix(worn, stratum, 0.3),
        );
      }
      fbox(
        out,
        'sill',
        f,
        a + 0.012,
        b - 0.012,
        bandY - 0.11,
        bandY + 0.039,
        d - 0.06,
        d + 0.18,
        worn,
      );
      fbox(
        out,
        'ashlar',
        f,
        a + 0.17,
        a + 0.37,
        base - 0.18,
        bandY - 0.1,
        d - 0.045,
        d + 0.094,
        mix(ochre, rgb('d6bda4'), 0.44),
      );
      if (level > 1) {
        const p = interpolate(
          f.origin,
          [f.origin[0] + f.along[0] * f.length, f.origin[1] + f.along[1] * f.length],
          i / n,
        );
        const q = interpolate(
          f.origin,
          [f.origin[0] + f.along[0] * f.length, f.origin[1] + f.along[1] * f.length],
          (i + 1) / n,
        );
        const g = wallFace(p, q);
        if (!opening) courses(out, g, base + 0.15, bandY, d, g.length, level, 29 + i);
        courses(out, g, base + 2.29, top, d, g.length, level, 38 + i, -1);
      }
    }
  }
}

function piers(out, level) {
  // Terrarium centre samples at the existing generic pier stations, rounded to a centimetre.
  const [eastBase, westBase] = [
    [2.5, 1.63, 0.87, 0.33, -0.03, -0.44, -0.96],
    [3.28, 2.21, 1.22, 0.49, 0.03, -0.4, -0.94],
  ];
  for (const [side, line, base] of [
    [0, observed.eastPiers, eastBase],
    [1, observed.westPiers, westBase],
  ]) {
    for (const [i, [u, v]] of line.entries()) {
      const b = base[i];
      const box = (slot, w, a, h, color) => {
        const corners =
          level < 2
            ? [
                [u - w, v - w],
                [u + w, v - w],
                [u + w, v + w],
                [u - w, v + w],
              ]
            : [
                [u - w + 0.13, v - w],
                [u + w - 0.13, v - w],
                [u + w, v - w + 0.13],
                [u + w, v + w - 0.13],
                [u + w - 0.13, v + w],
                [u - w + 0.13, v + w],
                [u - w, v + w - 0.13],
                [u - w, v - w + 0.13],
              ];
        extrude(out, slot, corners.map(xz), a, h, color);
      };
      const top = b + 1.78 + noise(i + side * 8) * 0.48;
      const darkStone = mix(pierGray, mortar, 0.19 + noise(i + side * 3) * 0.12);
      if (level > 0) box('sill', 0.73, b - 0.28, b + 0.19, darkStone);
      box('ashlar', 0.52, level > 0 ? b + 0.15 : b - 0.24, top, darkStone);
      if (level > 0) box('sill', 0.64, b + 0.18, b + 0.32, mix(darkStone, sillGray, 0.34));
      if (level > 1) {
        for (let row = 1; row < 6; row++) {
          const height = b + 0.33 + (row * (top - b - 0.49)) / 6;
          box(
            'ashlar',
            0.522 + noise(i + row) * 0.01,
            height,
            height + 0.034,
            mix(darkStone, sillGray, 0.2 + 0.43 * noise(row + i * 3)),
          );
        }
        box('block', 0.5, top - 0.05, top + 0.061, mix(darkStone, worn, 0.34));
      }
    }
  }
}

function chancel(out, level) {
  const [west, east] = observed.rear;
  const f = face(west, east),
    base = -1.96,
    depth = 1.15;
  const spans = [
    [0, 4.74, 7.31, 8.26],
    [4.74, 7.02, 8.26, 8.2],
    [7.02, 9.22, 7.64, 8.12],
    [9.22, 13.51, 8.37, 8.45],
    [13.51, 15.48, 8.02, 7.82],
    [15.48, 18.44, 8.16, 8.11],
    [18.44, f.length, 8.11, 7.34],
  ];
  for (const [a, b, h, k] of spans) {
    wallSection(
      out,
      'block',
      f,
      a,
      b,
      base,
      base,
      h,
      k,
      depth,
      mix(wallRed, mortar, 0.2 + noise(Math.round(a)) * 0.15),
      a === 0 || b === f.length,
    );
  }
  if (level > 0) {
    const front = face(east, west);
    const span = front.length;
    for (const [m, half, spring, rise] of [
      [3.77, 3.43, 5.44, 0.63],
      [11.18, 3.51, 5.57, 0.51],
      [18.85, 3.45, 5.44, 0.63],
    ]) {
      const arch = roundArch(half, level === 1 ? 6 : 12).map(([x, y]) => [
        m + x,
        spring + y * rise,
      ]);
      const upper = arch.map(([x, y]) => [m + (x - m) * 1.035, y + 0.16]);
      rim(out, front, arch, upper, 0.635, sillGray);
    }
    for (const x of [7.74, 15.1]) {
      fbox(
        out,
        'ashlar',
        front,
        x - 0.37,
        x + 0.37,
        base,
        7.87,
        0.553,
        1.22,
        mix(wallRed, stratum, 0.41),
      );
      fbox(out, 'sill', front, x - 0.45, x + 0.45, 4.98, 5.2, 0.548, 1.32, sillGray);
    }
    for (const [a, b] of [
      [0.08, 7.19],
      [15.58, span - 0.08],
    ]) {
      fbox(out, 'sill', front, a, b, 4.99, 5.18, 0.54, 0.71, worn);
    }
    courses(out, front, -0.74, 4.88, 0.575, span, level, 32);
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  portals(mesh, level);
  flank(mesh, observed.eastWall, level, 'east');
  // The west flank starts at the tower return, leaving the tower side opening clear.
  flank(mesh, observed.westWall.slice(1), level, 'west');
  piers(mesh, level);
  chancel(mesh, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
