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
const pierGray = rgb('655248');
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
      if (q < 0.43) continue;
      const x1 = Math.min(width - 0.08, x + (0.45 + q * 0.45) * gap);
      const y1 = y + 0.09 + 0.18 * q;
      const p = [f.P(x, y, op), f.P(x1, y, op), f.P(x1, y1, op), f.P(x, y1, op)];
      quad4(
        out,
        'ashlar',
        ...(side === 1 ? p : p.toReversed()),
        mix(q > 0.82 ? worn : mortar, ochre, 0.33 + q * 0.39),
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
    base = 2.19,
    top = 10.79;
  const m = f.length * 0.49;
  const head = level === 0 ? 0 : 1;
  const openings = [
    [4.72, 0.86, 6.05, 0.86],
    [m, 1.27, 6.22, 1.3],
    [f.length - 4.92, 0.94, 6.06, 0.9],
  ];
  const towerWidths = [3.44, f.length - 3.95];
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
    const outer = trefoil(half + 0.2, rise + 0.19, head).map(([x, y]) => [c + x, y + spring]);
    rim(out, f, path, outer, d + 0.035, sillGray);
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
  // Strong cornice and frieze run across the five central bays.
  fbox(out, 'sill', f, 3.14, f.length - 3.72, 10.13, 10.31, d - 0.077, d + 0.245, sillGray, {
    bottom: true,
  });
  fbox(out, 'ashlar', f, 3.04, f.length - 3.62, 10.33, 10.54, d - 0.064, d + 0.248, ochre, {
    bottom: true,
  });
  if (level > 0) {
    fbox(out, 'ashlar', f, 3.09, f.length - 3.68, 9.94, 10.074, d - 0.036, d + 0.128, sillGray);
    for (const x of [3.61, 6.84, 10.25, 14.25, 17.49]) {
      fbox(out, 'ashlar', f, x - 0.135, x + 0.135, 4.92, 9.92, d - 0.016, d + 0.098, stratum);
      fbox(out, 'sill', f, x - 0.238, x + 0.238, 9.48, 9.76, d - 0.004, d + 0.182, sillGray);
    }
    for (let i = 0; i < 10; i++) {
      if (noise(i + 6) < 0.4) continue;
      const x = 3.49 + i * 1.72,
        z = Math.min(x + 0.72 + noise(i) * 0.27, f.length - 3.69);
      if (z > x)
        wallSection(
          out,
          'exposed',
          f,
          x,
          z,
          10.755,
          10.755,
          10.895 + noise(i) * 0.25,
          10.86 + noise(i + 8) * 0.25,
          0.78,
          stratum,
          true,
        );
    }
  }
  // Heavy front towers survive as roofless blocks with a vertical slit in the west stub.
  for (const [a, b, h, seed] of [
    [0, 3.44, 12.56, 6],
    [f.length - 3.95, f.length, 13.37, 12],
  ]) {
    const left = seed === 6;
    const opening = (a + b) * 0.5;
    const baseTower = left ? 1.97 : 3.59;
    if (left) {
      wallSection(out, 'block', f, a, b, baseTower, baseTower, h, h - 0.76, depth, wallRed, true);
      continue;
    }
    const bottom = 9.47,
      top = 11.76;
    fbox(out, 'block', f, a, opening - 0.55, baseTower, h, -d, d, wallRed);
    fbox(
      out,
      'block',
      f,
      opening + 0.55,
      b,
      baseTower,
      h - 0.1,
      -d,
      d,
      mix(wallRed, stratum, 0.22),
    );
    fbox(out, 'block', f, opening - 0.55, opening + 0.55, 5.57, bottom, -d, d, wallRed, {
      bottom: true,
    });
    fbox(out, 'block', f, opening - 0.55, opening + 0.55, top, h - 0.17, -d, d, wallRed, {
      bottom: true,
    });
    fbox(
      out,
      'sill',
      f,
      a + 0.03,
      b - 0.03,
      baseTower + 2.92,
      baseTower + 3.1,
      d - 0.022,
      d + 0.12,
      sillGray,
      { bottom: true },
    );
    const ends = [a + 0.11, b - 0.11];
    for (const u of level > 0 ? ends : [])
      fbox(
        out,
        'ashlar',
        f,
        Math.max(a, u - 0.17),
        Math.min(b, u + 0.17),
        baseTower + 0.32,
        h - 0.24,
        d - 0.015,
        d + 0.089,
        stratum,
      );
    const strip = face(
      interpolate(east, west, a / f.length),
      interpolate(east, west, b / f.length),
    );
    courses(out, strip, baseTower + 0.1, bottom - 0.2, d, b - a, level, seed);
  }
  // Cap the fronts of the side return walls behind both unfinished towers.
  for (const [u, v, baseY, crest] of [
    [11.14, -38.5, 1.98, 12.48],
    [-12.46, -38.5, 3.56, 13.15],
  ]) {
    const g = face([u, v], [u + 0.11, v + 6.27]);
    wallSection(
      out,
      'block',
      g,
      0,
      g.length,
      baseY,
      baseY - 0.48,
      crest,
      crest - 1.77,
      0.95,
      wallRed,
      true,
    );
  }
}

function flank(out, line, level, side) {
  const [start, end] = line;
  const y0 = side === 'east' ? 1.72 : 3.36;
  const y1 = -1.92;
  const f = face(...(side === 'east' ? [start, end] : [end, start]));
  const h = (i, n) => 10.06 - (2.48 * i) / n;
  const n = 10,
    band = f.length / n,
    d = 0.47;
  for (let i = 0; i < n; i++) {
    const a = i * band,
      b = (i + 1) * band;
    const towardsFront = side === 'east' ? i : n - 1 - i;
    const t = (towardsFront + 0.5) / n;
    const base = y0 + (y1 - y0) * t + (t > 0.64 ? -0.48 : 0);
    const top = h(towardsFront, n) + 0.1 * (noise(i + 15) - 0.5);
    const opening = i === 2 || i === 4 || i === 7 ? 1.2 : 0;
    const middle = (a + b) * 0.5;
    if (opening > 0) {
      fbox(out, 'block', f, a, middle - opening * 0.5, base - 0.49, top, -d, d, wallRed);
      fbox(
        out,
        'block',
        f,
        middle + opening * 0.5,
        b,
        base - 0.49,
        top,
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
        base + 2.17,
        top,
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
        base - 0.81,
        base - 0.82,
        top,
        top - 0.05,
        0.94,
        mix(wallRed, mortar, 0.13 + noise(i + 5) * 0.21),
        true,
      );
    }
    if (level > 0) {
      // Blind relieving arches are readable from within the grass nave.
      const half = (band - 0.43) * 0.5,
        spring = top - 1.41,
        low = top - 1.69;
      const arc = roundArch(half, level === 1 ? 5 : 11).map(([u, v]) => [
        middle + u,
        spring + v * 0.39,
      ]);
      panel(
        out,
        'exposed',
        f,
        [[middle - half, low], [middle + half, low], ...arc.toReversed()],
        d + 0.014,
        mix(wallRed, worn, 0.29),
      );
      const edge = roundArch(half + 0.14, arc.length - 1).map(([u, v]) => [
        middle + u,
        spring + 0.05 + v * 0.4,
      ]);
      rim(out, f, arc, edge, d + 0.062, sillGray);
      fbox(
        out,
        'sill',
        f,
        a + 0.012,
        b - 0.012,
        top - 1.777,
        top - 1.679,
        d - 0.054,
        d + 0.123,
        sillGray,
      );
      fbox(
        out,
        'ashlar',
        f,
        a + 0.17,
        a + 0.37,
        base - 0.09,
        top - 1.84,
        d - 0.052,
        d + 0.069,
        mix(ochre, sillGray, 0.42),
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
        if (!opening) courses(out, g, base + 0.15, top - 1.73, d, g.length, level, 29 + i);
        courses(out, g, base + 2.29, top, d, g.length, level, 38 + i, -1);
      }
    }
  }
}

function piers(out, level) {
  // Ground under each pier, re-interpolated along the nave at the generic pier stations.
  const [eastBase, westBase] = [
    [1.92, 1.28, 0.62, 0.02, -0.45, -0.88, -1.32],
    [3, 2, 0.99, 0.17, -0.46, -0.88, -1.4],
  ];
  for (const [side, line, base] of [
    [0, observed.eastPiers, eastBase],
    [1, observed.westPiers, westBase],
  ]) {
    for (const [i, [u, v]] of line.entries()) {
      const b = base[i],
        g = level === 0 ? 1 : 1.05;
      const box = (slot, w, d, a, h, color) =>
        extrude(
          out,
          slot,
          [
            [u - w, v - d],
            [u + w, v - d],
            [u + w, v + d],
            [u - w, v + d],
          ].map(xz),
          a,
          h,
          color,
        );
      const top = b + 1.37 + noise(i + side * 8) * 0.57;
      if (level > 0) box('sill', 0.95, 0.99, b, b + 0.3, sillGray);
      box('ashlar', 0.7 * g, 0.67 * g, b + 0.26, top, mix(pierGray, mortar, 0.36));
      if (level > 1) {
        box('ashlar', 0.76, 0.75, b + 0.31, b + 0.42, worn);
        box('block', 0.68, 0.65, top - 0.06, top + 0.13, noise(i + 1) > 0.6 ? stratum : mortar);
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
    [0, 5.28, 6.88, 6.3],
    [5.28, 10.67, 6.3, 7.02],
    [10.67, 13.92, 7.02, 7.26],
    [13.92, 18.63, 7.26, 6.65],
    [18.63, 24.02, 6.65, 6.95],
    [24.02, f.length, 6.95, 7.03],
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
    if (level > 0) fbox(out, 'sill', f, a + 0.02, b - 0.02, 4.104, 4.257, -0.718, -0.548, sillGray);
  }
  const [wf, ef, er, wr] = observed.chancelCorners;
  for (const [front, rear, seed] of [
    [wf, wr, 12],
    [ef, er, 16],
  ]) {
    const s = face(front, rear),
      l = s.length;
    wallSection(out, 'block', s, 0, l, -1.31, -1.9, 3.05, 5.72, 0.95, wallRed, true);
    if (level > 0) {
      for (const x of [1.25, l * 0.58, l - 1.36])
        fbox(out, 'ashlar', s, x - 0.27, x + 0.27, -1.82, 3.09, -0.49, 0.66, stratum);
      courses(out, s, -1.14, 2.76, 0.473, l, level, seed);
    }
  }
  if (level > 0) {
    const front = face(east, west);
    const span = front.length;
    for (const m of [3.17, span * 0.48, span - 3.69]) {
      const half = m > 4 && m < span - 4 ? 1.64 : 1.04,
        spring = 4.12;
      const arch = roundArch(half, level === 1 ? 6 : 12).map(([x, y]) => [
        m + x,
        spring + y * 0.76,
      ]);
      panel(
        out,
        'exposed',
        front,
        [[m - half, 0.81], [m + half, 0.81], ...arch.toReversed()],
        0.592,
        mix(wallRed, worn, 0.42),
      );
      const upper = arch.map(([x, y]) => [m + (x - m) * 1.13, y + 0.16]);
      rim(out, front, arch, upper, 0.635, sillGray);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  portals(mesh, level);
  flank(mesh, observed.eastWall, level, 'east');
  // The slightly splayed north return is inside the independent adjacent ruins boundary.
  const [w, , e] = observed.westWall;
  flank(mesh, [w, e], level, 'west');
  piers(mesh, level);
  chancel(mesh, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
