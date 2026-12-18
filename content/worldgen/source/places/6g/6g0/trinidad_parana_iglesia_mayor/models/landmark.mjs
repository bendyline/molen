import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  relief: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.96 },
  clay: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
};
const { axis, front, traces } = site;
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const face = (a, b) => wallFace(xz(a), xz(b));
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const prism = (out, slot, poly, base, top, color) =>
  extrude(out, slot, poly.map(xz), base, top, color);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((c, i) => lerp(c, b[i], t));
const variation = (i) => ((i * 29 + (i % 7) * 13) % 37) / 36;

const dark = rgb('5f554a');
const brown = rgb('836854');
const stone = rgb('988f82');
const dust = rgb('a78b70');
const ochre = rgb('b7906b');
const rust = rgb('a36a51');
const faded = rgb('ae795e');
const brickDark = rgb('79503c');
const moss = rgb('666951');
const clay = rgb('9e5543');

// Face dimensions follow the generic aisle lines; six local grades follow the review DEM.
const aisles = [
  {
    line: traces.eastNaveWall,
    base: [-2.26, -1.83, -1.73, -1.61, -1.6, -2.32],
    profile: [0.28, 0.83, 2.28, 2.78, 3.68, 4.29],
    interior: -1,
  },
  {
    line: traces.westNaveWall,
    base: [-1.41, -0.62, -0.53, -0.71, -1.09, -1.94],
    profile: [0.95, 2.35, 3.52, 4.18, 4.73, 5.13],
    interior: 1,
  },
];
const piers = [
  [
    traces.eastPiers,
    [-1.45, -1.12, -1.14, -1.08, -0.95, -0.91, -1.09],
    [0.84, 1.26, 0.85, 0.94, 1.22, 1.29, 1.54],
  ],
  [
    traces.westPiers,
    [-0.63, -0.35, -0.33, -0.37, -0.23, -0.32, -0.77],
    [1.49, 1.16, 1.34, 1.05, 1.29, 1.56, 1.93],
  ],
];

// A full-depth section through a broken wall, sealed across its irregular upper edge.
function wallSection(out, slot, f, x0, x1, y0, y1, top0, top1, depth, color, ends = true) {
  const d = depth / 2;
  const low = [f.P(x0, y0, d), f.P(x1, y1, d), f.P(x1, y1, -d), f.P(x0, y0, -d)];
  const high = [f.P(x0, top0, d), f.P(x1, top1, d), f.P(x1, top1, -d), f.P(x0, top0, -d)];
  quad4(out, slot, low[0], low[1], high[1], high[0], color);
  quad4(out, slot, low[2], low[3], high[3], high[2], color);
  quad4(out, slot, high[0], high[1], high[2], high[3], mix(color, dust, 0.18));
  if (ends) {
    quad4(out, slot, low[3], low[0], high[0], high[3], color);
    quad4(out, slot, low[1], low[2], high[2], high[1], color);
  }
}

function wornCourse(out, f, span, h, depth, seed, interior, level, slot = 'stone') {
  if (!level) return;
  const rows = level === 1 ? 2 : level === 2 ? 5 : 7;
  for (let row = 0; row < rows; row++) {
    const step = level === 1 ? 2.9 : level === 2 ? 1.5 : 1.22;
    for (let x = 0.4 + (row % 2) * 0.41, i = 0; x < span - 0.42; x += step, i++) {
      const q = variation(i + row * 11 + seed);
      if (q < 0.25) continue;
      const width = Math.min((0.36 + q * 0.46) * step, span - x - 0.09);
      const y = h(x + width / 2, (row + 0.53) / rows);
      const height = 0.13 + 0.12 * variation(i * 3 + row + seed + 4);
      const d0 = interior > 0 ? depth - 0.013 : -depth - 0.044;
      const d1 = interior > 0 ? depth + 0.027 + q * 0.029 : -depth + 0.013;
      fbox(
        out,
        slot,
        f,
        x,
        x + width,
        y,
        y + height,
        d0,
        d1,
        mix(q > 0.86 ? moss : dark, q > 0.78 ? dust : stone, 0.22 + q * 0.66),
      );
    }
  }
}

function brokenWall(out, f, base, top, width, level, seed, side, slot = 'rubble') {
  const size = f.length;
  const n = level === 0 ? 1 : level === 1 ? 4 : level === 2 ? 8 : 13;
  const profile = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [
      size * t,
      lerp(...top, t) + (i === 0 || i === n ? 0 : (variation(seed + i) - 0.44) * 0.73),
    ];
  });
  const mainColor = slot === 'brick' ? faded : brown;
  for (let i = 0; i < n; i++) {
    const [x0, h0] = profile[i],
      [x1, h1] = profile[i + 1],
      q = variation(seed + i);
    wallSection(
      out,
      slot,
      f,
      x0,
      x1,
      lerp(...base, x0 / size),
      lerp(...base, x1 / size),
      h0,
      h1,
      width,
      mix(slot === 'brick' ? brickDark : dark, mainColor, 0.58 + q * 0.38),
      i === 0 || i === n - 1,
    );
  }
  const trim = (x, t) => lerp(lerp(...base, x / size) + 0.24, lerp(...top, x / size) - 0.39, t);
  wornCourse(
    out,
    f,
    size,
    trim,
    width / 2,
    seed,
    side,
    level,
    slot === 'brick' ? 'brick' : 'stone',
  );
}

function panel(out, slot, f, ring, depth, color) {
  const coords = ring.map(([x, y]) => f.P(x, y, depth));
  fan(out, slot, coords, color);
}

function archedBay(out, f, span, level) {
  const { middle, half, spring, top, base, width, archColor, surround, blind = false } = span;
  const d = width / 2;
  const points = roundArch(half, [4, 7, 11, 15][level]).map(([x, y]) => [middle + x, spring + y]);
  const lo = middle - half,
    hi = middle + half;
  fbox(out, 'rubble', f, 0, lo, base, top, -d, d, surround);
  fbox(out, 'rubble', f, hi, f.length, base, top, -d, d, surround);
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1],
      [x1, y1] = points[i];
    wallSection(out, 'brick', f, x0, x1, y0, y1, top, top, width, archColor, false);
    quad4(
      out,
      'brick',
      f.P(x1, y1, d),
      f.P(x0, y0, d),
      f.P(x0, y0, -d),
      f.P(x1, y1, -d),
      brickDark,
    );
  }
  if (blind) {
    const closed = [[lo, base], [hi, base], ...points.toReversed()];
    panel(out, 'relief', f, closed, d * 0.49, ochre);
    panel(out, 'relief', f, closed.toReversed(), -d * 0.49, mix(ochre, brickDark, 0.42));
    fbox(out, 'stone', f, lo - 0.14, hi + 0.11, base, base + 0.34, -d, d, dust);
  }
  if (!level) return;
  const rim = 0.24 + (blind ? 0.22 : 0);
  const outer = roundArch(half + rim, points.length - 1).map(([x, y]) => [middle + x, spring + y]);
  for (const s of [-1, 1]) {
    const frontD = s * (d + 0.1);
    const archPanel = (slot, points, color) =>
      panel(out, slot, f, s > 0 ? points : points.toReversed(), frontD, color);
    for (let i = 1; i < points.length; i++)
      archPanel(
        'brick',
        [points[i - 1], points[i], outer[i], outer[i - 1]],
        mix(brickDark, faded, 0.4 + 0.49 * variation(i)),
      );
    archPanel('brick', [[lo - rim, base], [lo, base], points[0], [lo - rim, spring]], faded);
    archPanel('brick', [[hi, base], [hi + rim, base], [hi + rim, spring], points.at(-1)], faded);
  }
}

function naveWalls(out, level) {
  for (const { line, base, profile, interior } of aisles) {
    for (let i = 1; i < line.length; i++) {
      const f = face(line[i - 1], line[i]);
      if (interior === 1 && i === 4) {
        // Generic 4 m side gate centred between the last two west piers.
        const left = face(line[i - 1], [8.417, 18.651]);
        const gate = face([8.417, 18.651], [12.417, 18.667]);
        const right = face([12.417, 18.667], line[i]);
        brokenWall(
          out,
          left,
          [base[i - 1], -0.94],
          [profile[i - 1], 3.95],
          1.18,
          level,
          57,
          -interior,
        );
        archedBay(
          out,
          gate,
          {
            middle: 3.09,
            half: 0.97,
            spring: 2.09,
            top: 4.04,
            base: -1.06,
            width: 1.22,
            archColor: faded,
            surround: brown,
          },
          level,
        );
        brokenWall(out, right, [-1.09, base[i]], [4.03, profile[i]], 1.2, level, 70, -interior);
      } else {
        brokenWall(
          out,
          f,
          base.slice(i - 1, i + 1),
          profile.slice(i - 1, i + 1),
          1.18,
          level,
          i * 7 + interior + 13,
          -interior,
        );
      }
    }
  }
  for (const [row, base, height] of piers) {
    for (let i = 0; i < row.length; i++) {
      const [u, v] = row[i];
      const top = height[i] - 0.22,
        b = base[i],
        a = 1.56 + variation(i) * 0.21;
      if (level === 0) {
        prism(out, 'stone', rect(u - a, u + a, v - 1.06, v + 1.07), b, top, mix(dark, stone, 0.28));
        continue;
      }
      prism(
        out,
        'stone',
        rect(u - a, u + a, v - 1.06, v + 1.07),
        b,
        b + 0.55,
        mix(dark, stone, 0.28),
      );
      prism(
        out,
        'rubble',
        [
          [u - 1.3, v - 0.91],
          [u + 1.29, v - 0.94],
          [u + 1.17, v + 0.79],
          [u + 0.48, v + 0.99],
          [u - 1.33, v + 0.85],
        ],
        b + 0.53,
        top,
        mix(dark, brown, 0.42 + variation(i) * 0.47),
      );
      if (level > 0) {
        const cap = face([u - 0.8, v + 0.18], [u + 0.17, v + 0.18]);
        wallSection(
          out,
          'rubble',
          cap,
          0,
          cap.length,
          top - 0.11,
          top - 0.11,
          top + 0.21 + variation(i + 5) * 0.52,
          top + 0.15,
          1.06,
          mix(dark, dust, 0.24),
        );
      }
    }
  }
  // Low side foundations back onto taller fragments on both sides of the open entrance.
  for (const [a, b, grade, inner, seed] of [
    [-16.49, -4.1, -1.61, -4.1, 41],
    [2.09, 17.46, -1.14, 2.09, 53],
  ]) {
    const f = face([-39.5, b], [-39.1, a]);
    brokenWall(
      out,
      f,
      [grade - 0.18, grade - 0.42],
      [grade + 0.51, grade + 0.7],
      1.61,
      level,
      seed,
      1,
    );
    if (level > 0)
      fbox(out, 'stone', f, 0.1, f.length - 0.03, grade + 0.05, grade + 0.23, -0.92, -0.64, dust);
    const outer = lerp(inner, inner === a ? b : a, 0.64);
    const fragment = face([-37.55, inner], [-37.28, outer]);
    const exterior = -Math.sign(fragment.normal[0] * axis[0] + fragment.normal[1] * axis[1]);
    brokenWall(out, fragment, [grade - 0.43, grade - 0.38], [grade + 3.42, grade + 2.8],
      1.55, level, seed + 4, exterior, 'brick');
    if (level > 1) {
      const center = fragment.length * 0.59;
      const lip = 1.08;
      for (let step = 0; step < 8; step++) {
        const p = Math.PI * (1.15 + 0.70 * step / 8);
        const q = Math.PI * (1.15 + 0.70 * (step + 1) / 8);
        const rim = (theta, radius) => [center + radius * Math.cos(theta), grade + 3.35 + radius * Math.sin(theta)];
        const ring = [rim(p, lip), rim(q, lip), rim(q, lip + 0.12), rim(p, lip + 0.12)];
        panel(out, 'relief', fragment, exterior < 0 ? ring : ring.toReversed(), exterior * 0.79, stone);
      }
    }
  }
}

function carvedPortal(out, f, level) {
  const m = 3.14,
    base = -1.28,
    top = 3.36,
    left = m - 0.9,
    right = m + 0.9;
  // This doorway passes through the stone bay. The inner soffit has a full depth.
  fbox(out, 'brick', f, 0, left, base, top, -0.77, 0.77, brickDark);
  fbox(out, 'brick', f, right, f.length, base, top, -0.77, 0.77, brickDark);
  fbox(out, 'brick', f, left, right, 1.17, top, -0.77, 0.77, rust, { bottom: true });
  for (const s of [-1, 1]) {
    const x = s < 0 ? left : right;
    fbox(out, 'relief', f, x - 0.13, x + 0.13, base, 1.34, 0.73, 0.99, ochre);
    fbox(out, 'relief', f, x - 0.29, x + 0.29, base, base + 0.53, 0.77, 1.09, dust);
  }
  fbox(out, 'relief', f, left - 0.26, right + 0.26, 1.21, 1.46, 0.75, 1.11, ochre, {
    bottom: true,
  });
  fbox(out, 'relief', f, 0.1, f.length - 0.07, 2.43, 2.65, 0.69, 1.06, rust, { bottom: true });
  fbox(out, 'relief', f, 0.07, f.length - 0.03, 2.65, 2.79, 0.66, 1.22, dust, { bottom: true });
  fbox(out, 'brick', f, 0.17, f.length - 0.11, 2.78, 2.93, 0.66, 1.08, rust);
  if (level < 2) return;
  // Surviving carved bands are represented by stylized projecting lozenges and corbels.
  for (let i = 0; i < 11; i++) {
    const x = m + (i - 5) * 0.42;
    fbox(
      out,
      'relief',
      f,
      x - 0.12,
      x + 0.13,
      2.24,
      2.46,
      0.74,
      1.08,
      mix(ochre, dust, variation(i)),
    );
  }
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 5; i++) {
      const x = m + (i - 2) * 0.41 + (r % 2) * 0.09,
        y = 1.61 + r * 0.21,
        w = 0.147;
      panel(
        out,
        'relief',
        f,
        [
          [x - w, y],
          [x, y - 0.11],
          [x + w, y],
          [x, y + 0.13],
        ],
        0.95 + variation(i + r * 5) * 0.11,
        mix(rust, ochre, 0.68),
      );
    }
}

function chancel(out, level) {
  const [westFront, eastFront, eastRear, westRear] = traces.sanctuaryCorners;
  const [westBack, eastBack] = traces.chancelRear;
  // The wide central reveal is closed masonry, flanked by two decayed tower stubs.
  const f = face(westBack, eastBack);
  const m = f.length * 0.5,
    l = m - 2.55,
    r = m + 2.63,
    base = -2.35,
    d = 1.65;
  const [a, b, c, e] = [0.08, l - 0.11, r + 0.11, f.length - 0.07];
  const parts = [
    [0.0, a + 2.79, 9.23, 8.51],
    [a + 2.79, a + 5.88, 8.51, 8.69],
    [a + 5.88, l, 8.69, 6.66],
    [r, e - 5.78, 6.64, 9.08],
    [e - 5.78, e - 2.87, 9.08, 9.2],
    [e - 2.87, f.length, 9.2, 9.68],
  ];
  for (const [p, q, h0, h1] of parts) {
    wallSection(
      out,
      'brick',
      f,
      p,
      q,
      base,
      base,
      h0,
      h1,
      d,
      mix(brickDark, faded, 0.61 + variation(Math.round(q)) * 0.3),
      false,
    );
    const k = q - p;
    if (level > 0) {
      const ledge = h0 - 0.36;
      fbox(out, 'brick', f, p + 0.025, q - 0.025, ledge - 0.2, ledge, 0.792, 1.01, rust);
      fbox(
        out,
        'stone',
        f,
        p + 0.1,
        q - 0.11,
        base + 0.58,
        base + 0.79,
        0.81,
        1.06,
        mix(dark, stone, 0.42),
      );
      if (level > 1) {
        const local = face(
          [
            lerp(westBack[0], eastBack[0], p / f.length),
            lerp(westBack[1], eastBack[1], p / f.length),
          ],
          [
            lerp(westBack[0], eastBack[0], q / f.length),
            lerp(westBack[1], eastBack[1], q / f.length),
          ],
        );
        const yMap = (x, t) => lerp(base + 0.64, lerp(h0, h1, x / k) - 0.55, t);
        wornCourse(out, local, k, yMap, d / 2, Math.round(q) + 17, 1, level, 'brick');
        wornCourse(out, local, k, yMap, d / 2, Math.round(p) + 64, -1, level, 'rubble');
      }
    }
  }
  const blind = face(
    [lerp(westBack[0], eastBack[0], l / f.length), lerp(westBack[1], eastBack[1], l / f.length)],
    [lerp(westBack[0], eastBack[0], r / f.length), lerp(westBack[1], eastBack[1], r / f.length)],
  );
  archedBay(
    out,
    blind,
    {
      middle: blind.length * 0.5,
      half: 2.34,
      spring: 5.04,
      top: 8.22,
      base,
      width: d,
      archColor: rust,
      surround: faded,
      blind: true,
    },
    level,
  );
  for (const [p, q, heights, seed] of [
    [westRear, westBack, [5.86, 8.59], 40],
    [eastRear, eastBack, [6.31, 8.97], 49],
  ]) {
    brokenWall(out, face(p, q), [-2.05, -2.43], heights, 1.35, level, seed, 1, 'brick');
  }
  const westSide = face(westRear, westFront),
    eastSide = face(eastFront, eastRear);
  const gateU = (t) => [lerp(westRear[0], westFront[0], t), lerp(westRear[1], westFront[1], t)];
  const door = face(gateU(0.33), gateU(0.81));
  if (level === 0) {
    archedBay(
      out,
      westSide,
      {
        middle: westSide.length * 0.57,
        half: 0.91,
        spring: 1.15,
        top: 3.63,
        base: -2.22,
        width: 1.55,
        archColor: faded,
        surround: brown,
      },
      level,
    );
  } else {
    brokenWall(
      out,
      face(westRear, gateU(0.332)),
      [-2.23, -1.77],
      [5.87, 3.42],
      1.55,
      level,
      35,
      1,
      'brick',
    );
    brokenWall(
      out,
      face(gateU(0.807), westFront),
      [-1.69, -1.07],
      [3.43, 3.68],
      1.55,
      level,
      45,
      1,
      'brick',
    );
    carvedPortal(out, door, level);
  }
  archedBay(
    out,
    eastSide,
    {
      middle: eastSide.length * 0.51,
      half: 1.43,
      spring: 1.28,
      top: 4.93,
      base: -2.21,
      width: 1.5,
      archColor: faded,
      surround: brown,
    },
    level,
  );
  // Wall returns attach the surviving sanctuary to both exterior aisle remnants.
  const n = traces.eastNaveWall.at(-1),
    w = traces.westNaveWall.at(-1);
  brokenWall(out, face(n, eastBack), [-2.31, -2.55], [4.28, 7.96], 1.53, level, 62, 1, 'brick');
  brokenWall(
    out,
    face(w, traces.tiledRoom[3]),
    [-1.99, -2.25],
    [4.86, 4.31],
    1.38,
    level,
    72,
    -1,
    'brick',
  );
  for (const [u, v] of [westFront, eastFront, westRear, eastRear]) {
    const color = mix(dark, ochre, 0.57);
    prism(out, 'stone', rect(u - 0.71, u + 0.72, v - 0.83, v + 0.83), -2.4, -0.3, color);
    prism(out, 'brick', rect(u - 0.53, u + 0.52, v - 0.57, v + 0.59), -0.32, 2.92, rust);
    if (level > 0)
      prism(out, 'relief', rect(u - 0.61, u + 0.61, v - 0.66, v + 0.67), 2.76, 3.04, dust);
  }
  const eastEdge = [eastBack[0] + 0.012, eastBack[1] - 0.008];
  brokenWall(out, face([38.367, -18.836], eastEdge), [-2.64, -2.49], [1.75, 2.65], 1.24, level, 57, 1);

  // The exterior rear wall retains its pitched stone outline and a high open window.
  const rear = 39.5;
  const wall = face([rear, westBack[1]], [rear, eastBack[1]]);
  const peak = wall.length / 2;
  const halfWindow = 0.76;
  const lowWindow = 6.38;
  const highWindow = 8.59;
  const bottom = -2.43;
  const depth = 1.22;
  const eave = 6.26;
  const ridge = 9.65;
  const elevationAt = (x) => ridge - (ridge - eave) * Math.abs(x - peak) / peak;
  const outerTop = elevationAt(peak - halfWindow);
  const entryLeft = 4.05;
  const entryRight = 5.12;
  const entryHead = 0.32;
  for (const [start, end, y0, y1, a0, a1] of [
    [0, entryLeft, bottom, bottom, eave, elevationAt(entryLeft)],
    [entryLeft, entryRight, entryHead, entryHead, elevationAt(entryLeft), elevationAt(entryRight)],
    [entryRight, peak - halfWindow, bottom, bottom, elevationAt(entryRight), outerTop],
    [peak + halfWindow, wall.length, bottom, bottom, outerTop, eave],
    [peak - halfWindow, peak + halfWindow, bottom, bottom, lowWindow, lowWindow],
    [peak - halfWindow, peak, highWindow, highWindow, outerTop, ridge],
    [peak, peak + halfWindow, highWindow, highWindow, ridge, outerTop],
  ]) {
    wallSection(out, 'brick', wall, start, end, y0, y1, a0, a1, depth, faded);
  }
  for (const [left, right, head] of [
    [entryLeft, entryRight, entryHead],
    [peak - halfWindow, peak + halfWindow, highWindow],
  ]) {
    quad4(out, 'stone',
      wall.P(left, head, -depth / 2),
      wall.P(right, head, -depth / 2),
      wall.P(right, head, depth / 2),
      wall.P(left, head, depth / 2),
      stone);
  }
  if (level) {
    const sideDepth = depth / 2 + 0.035;
    for (let i = 0; i < 10; i++) {
      const start = (i * wall.length) / 10;
      const end = ((i + 1) * wall.length) / 10;
      panel(out, 'stone', wall, [
        [start, elevationAt(start)], [end, elevationAt(end)],
        [end, elevationAt(end) - 0.18], [start, elevationAt(start) - 0.21],
      ].toReversed(), sideDepth, mix(dark, stone, 0.27 + variation(i) * 0.32));
    }
  }
  if (level > 1) {
    for (const x of [1.95, 5.94, 9.80]) {
      const inner = roundArch(1.10, 8).map(([u,y]) => [x + u, 0.61 + y]);
      const outer = roundArch(1.23, 8).map(([u,y]) => [x + u, 0.61 + y]);
      for (let i = 1; i < inner.length; i++) {
        panel(out, 'relief', wall, [inner[i-1], inner[i], outer[i], outer[i-1]], depth / 2 + 0.025,
          mix(dark, stone, 0.39 + 0.41 * variation(i)));
      }
    }
  }
  for (const [u, v] of [westBack, eastBack]) {
    const join = face([u - 0.11, v], [rear + 0.03, v]);
    wallSection(out, 'brick', join, 0, join.length, bottom, bottom, eave, eave, 1.18, rust);
  }
}

function sacristy(out, level) {
  const [a, b, c, d] = traces.tiledRoom;
  const side = face(a, d),
    end = face(d, c);
  const ridge = [
    [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5],
    [(d[0] + c[0]) * 0.5, (d[1] + c[1]) * 0.5],
  ];
  const h = 3.49,
    y = 4.24,
    tileColor = clay;
  const rearMid = end.length * 0.65;
  fbox(out, 'brick', side, 0, side.length, -2.27, h, -0.72, 0, brickDark);
  // The chancel's carved portal already pierces the shared room wall.
  const continuation = face(traces.sanctuaryCorners[3], c);
  fbox(out, 'brick', continuation, 0, continuation.length, -2.35, h, -0.72, 0, faded);
  fbox(out, 'brick', end, 0, rearMid - 0.58, -2.4, h, -0.72, 0, brickDark);
  fbox(out, 'brick', end, rearMid + 0.58, end.length, -2.4, h, -0.72, 0, brickDark);
  fbox(out, 'brick', end, rearMid - 0.58, rearMid + 0.58, 0.91, h, -0.72, 0, brickDark, {
    bottom: true,
  });
  fbox(out, 'brick', face(a, b), 0, face(a, b).length, -2.14, h, -0.59, 0, rust);
  fbox(out, 'stone', side, 0, side.length, h - 0.035, h + 0.22, -0.79, 0.075, brown);
  fbox(out, 'stone', end, 0, end.length, h - 0.035, h + 0.20, -0.79, 0.075, brown);
  const at = (uv, i) => W(uv[0], i, uv[1]);
  function roof(a, b, peakA, peakB) {
    const P = at(a, h),
      Q = at(b, h),
      R = at(peakB, y),
      S = at(peakA, y);
    const clockwise = (Q[2] - P[2]) * (R[0] - P[0]) - (Q[0] - P[0]) * (R[2] - P[2]);
    const ring = clockwise > 0 ? [P, Q, R, S] : [S, R, Q, P];
    quad4(out, 'clay', ...ring, tileColor);
    if (level > 1) {
      const stripe = level === 2 ? 9 : 14;
      const sample = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
      for (let i = 1; i < stripe; i++) {
        const t = i / stripe,
          a0 = sample(P, Q, t),
          b0 = sample(S, R, t),
          a1 = sample(P, Q, t + 0.022),
          b1 = sample(S, R, t + 0.022);
        for (const p of [a0, a1, b0, b1]) p[1] += 0.024;
        quad4(
          out,
          'clay',
          ...(clockwise > 0 ? [a0, a1, b1, b0] : [b0, b1, a1, a0]),
          mix(tileColor, rust, variation(i) * 0.44),
        );
      }
    }
  }
  roof(a, d, ridge[0], ridge[1]);
  roof(c, b, ridge[1], ridge[0]);
  tri(out, 'brick', at(b, h), at(a, h), at(ridge[0], y), rust);
  tri(out, 'brick', at(d, h), at(c, h), at(ridge[1], y), brickDark);
}

function navePaving(out, level) {
  if (!level) return;
  // The two floor sections leave a clear channel for the documented visitor route.
  // Each row gives its longitudinal station, the west paving edge beside
  // the route, and open terrain samples at the four floor edges.
  const rows = [
    [-38, -0.75, -1.505, -1.362, -0.942, -0.432],
    [-30.1, -0.85, -1.089, -0.853, -0.405, -0.031],
    [-28.7, -3.8, -1.053, -0.81, -0.488, 0.015],
    [-21, -4.45, -0.961, -0.715, -0.427, 0.094],
    [-10, -4.72, -0.94, -0.68, -0.39, 0.039],
    [-5.6, -4.8, -0.875, -0.609, -0.32, 0.045],
    [-4, -3.38, -0.847, -0.58, -0.211, 0.053],
    [4.8, -3.38, -0.714, -0.488, -0.172, 0.027],
    [6.4, -4.65, -0.71, -0.502, -0.262, -0.002],
    [12, -5, -0.759, -0.625, -0.477, -0.226],
    [19, -5.3, -1.011, -0.968, -0.915, -0.627],
    [22, -5.5, -1.173, -1.166, -1.145, -0.824],
    [29, -5.5, -1.617, -1.656, -1.669, -1.285],
  ];
  for (let s = 0; s < 2; s++) {
    for (let band = 1; band < rows.length; band++) {
      const row0 = rows[band - 1],
        row1 = rows[band];
      const from = row0[0],
        to = row1[0];
      const n = level === 1 ? 1 : Math.ceil((to - from) / 1.32);
      const strip = s === 0 ? [[-13, -9.1], [-13, -9.1]] : [[row0[1], 14], [row1[1], 14]];
      const courses = level === 1 ? 1 : Math.ceil((strip[0][1] - strip[0][0]) / (level > 2 ? 0.92 : 1.55));
      const slab = (i, j) => {
        const t = i / n,
          q = j / courses;
        return W(
          lerp(from, to, t),
          lerp(
            lerp(row0[2 + 2 * s], row0[3 + 2 * s], q),
            lerp(row1[2 + 2 * s], row1[3 + 2 * s], q),
            t,
          ) + 0.075,
          lerp(lerp(...strip[0], q), lerp(...strip[1], q), t),
        );
      };
      for (let i = 0; i < n; i++)
        for (let j = 0; j < courses; j++) {
          const phase = (j % 2) * 0.18;
          const min = Math.min(n - 0.1, i + phase) + 0.003,
            max = Math.min(n, i + 1 + phase) - 0.003;
          const b = j + 0.007,
            a = j + 1 - 0.007;
          const p = slab(min, b),
            q = slab(max, b),
            r = slab(max, a),
            t = slab(min, a);
          const stoneColor = mix(
            brown,
            dust,
            0.42 + variation(band * 17 + i * 3 + j * 25 + s * 9) * 0.49,
          );
          tri(out, 'rubble', p, r, q, stoneColor);
          tri(out, 'rubble', p, t, r, stoneColor);
        }
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  navePaving(mesh, level);
  naveWalls(mesh, level);
  chancel(mesh, level);
  sacristy(mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
