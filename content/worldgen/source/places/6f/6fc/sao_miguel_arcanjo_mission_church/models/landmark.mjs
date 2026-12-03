import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.96 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
};
const { axis, front, plan } = site;
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(xz(a), xz(b));
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const det = (i) => ((i * 37 + 11 + (i % 7) * 17) % 59) / 58;
const cut = rgb('ae7b55'),
  warm = rgb('a87455'),
  pale = rgb('b7946c');
const gray = rgb('776855'),
  dark = rgb('695747'),
  bright = rgb('bd9067');
const weather = rgb('887457'),
  red = rgb('9a694e');
const brick = rgb('986950'),
  umber = rgb('795846');

function panel(out, slot, f, points, d, color) {
  fan(
    out,
    slot,
    points.map(([x, y]) => f.P(x, y, d)),
    color,
  );
}
function section(out, slot, f, a, b, y0, y1, h0, h1, width, c, ends = false) {
  const d = width * 0.5;
  const l = [f.P(a, y0, d), f.P(b, y1, d), f.P(b, y1, -d), f.P(a, y0, -d)];
  const h = [f.P(a, h0, d), f.P(b, h1, d), f.P(b, h1, -d), f.P(a, h0, -d)];
  quad4(out, slot, l[0], l[1], h[1], h[0], c);
  quad4(out, slot, l[2], l[3], h[3], h[2], mix(c, dark, 0.13));
  quad4(out, slot, h[0], h[1], h[2], h[3], mix(c, gray, 0.43));
  if (ends) {
    quad4(out, slot, l[3], l[0], h[0], h[3], c);
    quad4(out, slot, l[1], l[2], h[2], h[1], c);
  }
}
function plank(out, f, a, b, y, h, d, slot = 'sandstone', color = cut) {
  fbox(out, slot, f, a, b, y, y + h, d - 0.049, d + 0.145, color, { bottom: true });
}
function upright(out, f, x, y, top, depth, level, w = 0.31) {
  fbox(out, 'sandstone', f, x - w, x + w, y, top, depth - 0.04, depth + 0.17, warm);
  if (level < 2) return;
  fbox(
    out,
    'ashlar',
    f,
    x - w - 0.09,
    x + w + 0.09,
    y,
    y + 0.34,
    depth - 0.06,
    depth + 0.28,
    weather,
  );
  fbox(
    out,
    'sandstone',
    f,
    x - w - 0.08,
    x + w + 0.08,
    top - 0.36,
    top,
    depth - 0.06,
    depth + 0.22,
    cut,
  );
  if (level > 1) {
    plank(out, f, x - w - 0.025, x + w + 0.025, top - 0.59, 0.11, depth + 0.04, 'sandstone', pale);
    plank(out, f, x - w - 0.03, x + w + 0.03, y + 0.38, 0.13, depth + 0.07, 'ashlar', weather);
  }
}

function wornBlocks(out, f, width, bottom, top, depth, level, seed, front = 1) {
  if (level < 2) return;
  const rows = level === 2 ? 5 : 9,
    step = level === 2 ? 1.45 : 1.05;
  for (let row = 0; row < rows; row++)
    for (let x = 0.15 + (row % 2) * 0.35, i = 0; x < width - 0.3; x += step, i++) {
      const k = det(i * 11 + row * 5 + seed);
      if (k < 0.38) continue;
      const y = bottom + ((top - bottom) * (row + 0.33)) / rows;
      const x1 = Math.min(width - 0.06, x + step * (0.44 + k * 0.31));
      const d = front * (depth + 0.012 + 0.011 * k),
        h = 0.1 + 0.14 * k;
      const ring = [
        [x, y],
        [x1, y + 0.013],
        [x1, y + h],
        [x + 0.02, y + h * 0.94],
      ];
      panel(
        out,
        'ashlar',
        f,
        front > 0 ? ring : ring.toReversed(),
        d,
        mix(k > 0.88 ? weather : dark, k > 0.79 ? pale : cut, 0.33 + 0.39 * k),
      );
    }
}

function rectangle(out, slot, f, a, b, x, w, y, lintel, top, depth, c) {
  const d = depth * 0.5;
  fbox(out, slot, f, a, x - w, y, top, -d, d, c);
  fbox(out, slot, f, x + w, b, y, top, -d, d, c);
  fbox(out, slot, f, x - w, x + w, lintel, top, -d, d, c, { bottom: true });
}
function archBay(out, f, span, level) {
  const { a, b, center, half, base, spring, top, depth, color } = span;
  const d = depth * 0.5;
  if (level === 0) {
    // Silhouette and shaded soffits stay open while the near detail omits its relief.
    const l = center - half,
      r = center + half;
    for (const [p, q, k] of [
      [a, l, l],
      [r, b, r],
    ]) {
      const x = [f.P(p, base, d), f.P(q, base, d), f.P(q, top, d), f.P(p, top, d)];
      const y = [f.P(q, base, -d), f.P(p, base, -d), f.P(p, top, -d), f.P(q, top, -d)];
      quad4(out, 'brick', ...x, color);
      quad4(out, 'brick', ...y, color);
      const j = [f.P(k, base, -d), f.P(k, base, d), f.P(k, spring, d), f.P(k, spring, -d)];
      quad4(out, 'brick', ...(k === l ? j.toReversed() : j), color);
    }
    const crest = roundArch(half, 2).map(([x, y]) => [center + x, y + spring]);
    for (let i = 1; i < crest.length; i++) {
      const [a, y] = crest[i - 1],
        [b, z] = crest[i];
      quad4(out, 'brick', f.P(a, y, d), f.P(b, z, d), f.P(b, top, d), f.P(a, top, d), color);
      quad4(out, 'brick', f.P(b, z, -d), f.P(a, y, -d), f.P(a, top, -d), f.P(b, top, -d), color);
      quad4(out, 'ashlar', f.P(b, z, d), f.P(a, y, d), f.P(a, y, -d), f.P(b, z, -d), dark);
    }
    quad4(out, 'brick', f.P(a, top, d), f.P(b, top, d), f.P(b, top, -d), f.P(a, top, -d), color);
    return;
  }
  const steps = [0, 6, 10, 14][level];
  const arch = roundArch(half, steps).map(([x, y]) => [center + x, y + spring]);
  fbox(out, 'brick', f, a, center - half, base, top, -d, d, color);
  fbox(out, 'brick', f, center + half, b, base, top, -d, d, color);
  for (let i = 1; i < arch.length; i++) {
    const [x0, y0] = arch[i - 1],
      [x1, y1] = arch[i];
    section(out, 'brick', f, x0, x1, y0, y1, top, top, depth, color);
    quad4(out, 'ashlar', f.P(x1, y1, d), f.P(x0, y0, d), f.P(x0, y0, -d), f.P(x1, y1, -d), dark);
  }
  if (level > 0) {
    const edge = roundArch(half + 0.24, steps).map(([x, y]) => [center + x, y + spring]);
    for (let i = 1; i < arch.length; i++)
      panel(
        out,
        'sandstone',
        f,
        [arch[i - 1], arch[i], edge[i], edge[i - 1]],
        d + 0.07,
        mix(umber, bright, 0.35 + 0.33 * det(i)),
      );
  }
}

function baroqueFront(out, level) {
  const { wallV } = plan.front,
    f = F([8.92, wallV], [-9.03, wallV]);
  const w = f.length,
    m = w * 0.49,
    d = 0.77,
    base = -0.96;
  const mainHeight = 7.45,
    upperBase = 8.34,
    upperTop = 13.83;
  const extents = [
    [0, 3.97, 2.1, 0.77, 3.28],
    [3.97, 13.31, m, 1.42, 4.02],
    [13.31, w, w - 2.9, 0.83, 3.43],
  ];
  for (const [a, b, c, half, lintel] of extents)
    rectangle(
      out,
      'rubble',
      f,
      a,
      b,
      c,
      half,
      base,
      lintel,
      mainHeight,
      d * 2,
      mix(warm, gray, 0.15),
    );
  fbox(out, 'rubble', f, 0, w, mainHeight, upperBase, -d, d, warm);
  const l = 2.44,
    r = w - 2.45,
    aperture = 1.08,
    sill = 9.03,
    head = 11.96;
  fbox(out, 'brick', f, l, m - aperture, upperBase, upperTop, -d, d, red);
  fbox(out, 'brick', f, m + aperture, r, upperBase, upperTop, -d, d, red);
  fbox(out, 'brick', f, m - aperture, m + aperture, upperBase, sill, -d, d, red);
  fbox(out, 'brick', f, m - aperture, m + aperture, head, upperTop, -d, d, red, { bottom: true });
  for (const [a, b, sgn] of [
    [0, l, 1],
    [r, w, -1],
  ]) {
    const steps = level === 0 ? 1 : 8;
    for (let i = 0; i < steps; i++) {
      const p = i / steps,
        q = (i + 1) / steps;
      const h0 =
        sgn > 0 ? upperBase + 0.4 + p * p * 4.38 : upperBase + 0.4 + (1 - p) * (1 - p) * 4.38;
      const h1 =
        sgn > 0 ? upperBase + 0.4 + q * q * 4.38 : upperBase + 0.4 + (1 - q) * (1 - q) * 4.38;
      section(
        out,
        'rubble',
        f,
        a + (b - a) * p,
        a + (b - a) * q,
        upperBase,
        upperBase,
        h0,
        h1,
        d * 1.7,
        mix(red, weather, 0.32),
        i === 0 || i === steps - 1,
      );
    }
  }
  const pediment = [l - 0.14, r + 0.14, upperTop, 16.04];
  const [p, q, y, cap] = pediment;
  section(out, 'brick', f, p, m, y, y, y + 0.03, cap, d * 1.84, red, true);
  section(out, 'brick', f, m, q, y, y, cap, y + 0.03, d * 1.84, red, true);
  for (const [a, b, h] of [
    [p, m, 1],
    [m, q, -1],
  ]) {
    const z0 = h > 0 ? y : cap,
      z1 = h > 0 ? cap : y;
    panel(
      out,
      'sandstone',
      f,
      [
        [a, z0 - 0.07],
        [b, z1 - 0.07],
        [b, z1 + 0.2],
        [a, z0 + 0.2],
      ],
      d - 0.021,
      gray,
    );
    if (level > 0)
      panel(
        out,
        'ashlar',
        f,
        [
          [a, z0 + 0.2],
          [b, z1 + 0.2],
          [b, z1 + 0.31],
          [a, z0 + 0.31],
        ],
        d + 0.024,
        warm,
      );
  }
  plank(out, f, 0, w, 7.44, 0.22, d, 'sandstone', dark);
  plank(out, f, 0.035, w - 0.04, 7.88, 0.17, d + 0.15, 'sandstone', gray);
  plank(out, f, p - 0.19, q + 0.18, 13.59, 0.27, d + 0.15, 'sandstone', dark);
  for (const x of [l + 0.68, r - 0.67, m - 2.69, m + 2.74]) {
    if (level > 0) upright(out, f, x, upperBase + 0.06, 13.4, d, level, 0.28);
  }
  if (level > 0) {
    for (const x of [m - 2.22, m + 2.24, 3.81, w - 3.99])
      upright(out, f, x, base + 0.36, 7.44, d, level, 0.32);
    plank(out, f, m - 1.36, m + 1.36, sill - 0.23, 0.16, d + 0.072, 'sandstone', pale);
    plank(out, f, m - 1.43, m + 1.43, head + 0.05, 0.15, d + 0.09, 'sandstone', weather);
    plank(out, f, m - 1.68, m + 1.68, lintelAt(4.02), 0.27, d + 0.08, 'sandstone', cut);
    const headOutline = roundArch(1.41, 9).map(([x, y]) => [m + x, y * 0.49 + 4.36]);
    const rim = roundArch(1.59, 9).map(([x, y]) => [m + x, y * 0.54 + 4.36]);
    for (let i = 1; i < headOutline.length; i++)
      panel(
        out,
        'sandstone',
        f,
        [headOutline[i - 1], headOutline[i], rim[i], rim[i - 1]],
        d + 0.06,
        cut,
      );
    if (level > 1) {
      const crest = [
        [m - 0.37, 14.52],
        [m, 14.41],
        [m + 0.37, 14.52],
        [m + 0.24, 15.1],
        [m, 15.36],
        [m - 0.24, 15.1],
      ];
      panel(out, 'ashlar', f, crest, d - 0.021, mix(warm, pale, 0.52));
      for (const x of [p + 0.62, q - 0.62, m]) {
        const top = x === m ? cap + 0.31 : 14.48;
        plank(out, f, x - 0.21, x + 0.21, top - 0.23, 0.23, d, 'sandstone', pale);
      }
    }
  }
}
const lintelAt = (y) => y + 0.035;

function belfry(out, level) {
  const [left, right, near, back] = plan.front.tower;
  const ring = [
    [left, near],
    [left, back],
    [right, back],
    [right, near],
  ];
  const heights = [-0.99, 7.22, 14.04, 19.75],
    t = 1.1,
    d = t * 0.5;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length],
      f = F(p, q),
      m = f.length * 0.51;
    if (i === 3)
      rectangle(out, 'rubble', f, 0, f.length, m, 0.54, heights[0], 2.77, heights[1], t, warm);
    else fbox(out, 'rubble', f, 0, f.length, heights[0], heights[1], -d, d, mix(warm, gray, 0.12));
    if (level === 0) {
      const y = heights[1],
        h = heights[2],
        tip = heights[3] - 0.14 * i;
      if (i === 3) {
        fbox(out, 'brick', f, 0, m - 0.56, y, h, -d, d, red);
        fbox(out, 'brick', f, m + 0.56, f.length, y, h, -d, d, red);
        fbox(out, 'brick', f, m - 0.56, m + 0.56, y, 9.04, -d, d, red);
        fbox(out, 'brick', f, m - 0.56, m + 0.56, 11.26, h, -d, d, red, { bottom: true });
      } else section(out, 'brick', f, 0, f.length, y, y, h, h, t, red);
      if (i % 2 === 1) {
        fbox(out, 'rubble', f, 0, 1.12, h, tip, -d, d, red);
        fbox(out, 'rubble', f, f.length - 1.12, f.length, h, tip - 0.11, -d, d, red);
      }
      continue;
    }
    const y = heights[1],
      h = heights[2];
    fbox(out, 'brick', f, 0, m - 0.56, y, h, -d, d, red);
    fbox(out, 'brick', f, m + 0.56, f.length, y, h, -d, d, red);
    fbox(out, 'brick', f, m - 0.56, m + 0.56, y, 9.04, -d, d, red);
    fbox(out, 'brick', f, m - 0.56, m + 0.56, 11.26, h, -d, d, red, { bottom: true });
    // Above the belfry cornice, the remaining masonry stays open to the sky.
    const prong = Math.min(1.14, f.length * 0.3);
    const tip = heights[3] - (i % 2) * 0.2;
    fbox(out, 'rubble', f, 0, prong, h, tip, -d, d, mix(red, weather, 0.13));
    fbox(out, 'rubble', f, f.length - prong, f.length, h, tip - 0.14, -d, d, mix(warm, gray, 0.07));
    plank(out, f, 0.02, f.length - 0.02, 7.05, 0.22, d + 0.06, 'sandstone', gray);
    plank(out, f, 0.01, f.length - 0.01, 13.8, 0.2, d + 0.094, 'sandstone', dark);
    plank(out, f, 0, prong, tip - 0.23, 0.27, d + 0.04, 'sandstone', weather);
    plank(out, f, f.length - prong, f.length, tip - 0.34, 0.24, d + 0.04, 'sandstone', weather);
    if (level > 0) {
      for (const x of [0.3, f.length - 0.32]) {
        upright(out, f, x, heights[0] + 0.18, 7.04, d, level, 0.2);
        upright(out, f, x, 7.4, 13.73, d, level, 0.21);
        upright(out, f, x, 14.16, tip - 0.34, d, level, 0.22);
      }
      if (level > 1) wornBlocks(out, f, f.length, -0.45, 6.82, d, level, 41 + i);
    }
  }
}

function forecourt(out, level) {
  const v = plan.front.forecourtV;
  // The portico is ruined. Its free-standing piers leave the central plaza approach open.
  for (const [u, height, w] of [
    [-11.97, 4.23, 1.2],
    [-6.67, 3.62, 0.91],
    [5.67, 6.33, 1.45],
  ]) {
    const f = F([u + w / 2, v], [u - w / 2, v]);
    fbox(out, 'rubble', f, 0, w, -1.02, height, -0.73, 0.53, mix(warm, gray, 0.17));
    if (level > 0) {
      plank(out, f, 0.03, w - 0.027, height - 0.38, 0.21, 0.55, 'sandstone', pale);
      upright(out, f, w * 0.53, -0.66, height - 0.43, 0.54, level, 0.26);
    }
  }
  for (const room of [plan.shortRooms.west, plan.shortRooms.east]) {
    const [a, b, x, z] = room,
      east = a > 0;
    const y = east ? -0.58 : -0.52;
    for (const [p, q, h] of [
      [[a, x], [b, x], east ? 4.41 : 5.33],
      [[east ? b : a, x], [east ? b : a, z], east ? 3.08 : 4.29],
      [[a, z], [b, z], east ? 2.85 : 2.96],
    ]) {
      const f = F(p, q);
      if (level > 0 && f.length > 6.1 && h > 4) {
        archBay(
          out,
          f,
          {
            a: 0,
            b: f.length,
            center: f.length * 0.52,
            half: 0.85,
            base: y,
            spring: 1.55,
            top: h,
            depth: 0.93,
            color: warm,
          },
          level,
        );
      } else
        section(
          out,
          'rubble',
          f,
          0,
          f.length,
          y,
          y,
          h,
          h - 0.32,
          0.91,
          mix(gray, warm, 0.65),
          true,
        );
    }
  }
}

function arcade(out, u, start, end, side, level) {
  const f = F(
    ...(side > 0
      ? [
          [u, start],
          [u, end],
        ]
      : [
          [u, end],
          [u, start],
        ]),
  );
  const n = 7,
    bay = f.length / n,
    d = 0.62;
  for (let i = 0; i < n; i++) {
    const a = i * bay,
      b = (i + 1) * bay,
      middle = (a + b) * 0.5;
    const h = 8.32 + (side < 0 ? 0.21 : 0);
    const base = side < 0 ? -0.3 : -1.05;
    const half = 1.41 + (i % 3) * 0.15,
      spring = 3.53 + (i % 2) * 0.19;
    const color = mix(brick, warm, 0.17 + 0.11 * det(i + side + 5));
    archBay(
      out,
      f,
      { a, b, center: middle, half, base, spring, top: h, depth: d * 2, color },
      level,
    );
    if (level > 0) {
      const x = a + 0.21;
      upright(out, f, x, base + 0.17, h - 0.38, d, level, 0.24);
      plank(out, f, a + 0.02, b - 0.016, h - 0.34, 0.16, d, 'sandstone', gray);
      if (level > 1) {
        plank(out, f, a + 0.04, middle - half - 0.024, spring - 0.16, 0.18, d, 'sandstone', red);
        plank(out, f, middle + half + 0.024, b - 0.029, spring - 0.16, 0.18, d, 'sandstone', red);
      }
      if (level > 1) {
        const l = a + bay * 0.028;
        const hi = h - 0.59,
          y = spring + half + 0.36;
        const n = level === 2 ? 3 : 5;
        for (let j = 0; j < n; j++) {
          const x = l + (j / n) * bay * 0.84;
          plank(
            out,
            f,
            x,
            x + 0.46 + det(i + j + 3) * 0.21,
            y + 0.17 * det(j),
            0.085,
            d - 0.13,
            'ashlar',
            gray,
          );
        }
        if (i % 2 === 0)
          fbox(
            out,
            'rubble',
            f,
            a + 0.05,
            a + 0.43,
            h - 0.13,
            h + 0.25 + det(i) * 0.7,
            -0.57,
            0.61,
            warm,
          );
      }
    }
  }
}

function outerWall(out, a, b, base, top, level) {
  const f = F(a, b),
    n = level === 0 ? 1 : 5;
  for (let i = 0; i < n; i++) {
    const x = (i / n) * f.length,
      z = ((i + 1) / n) * f.length;
    const y0 = top + (i === 0 ? 0 : det(i) - 0.5) * 0.44,
      y1 = top + (i === n - 1 ? 0 : det(i + 1) - 0.5) * 0.44;
    section(
      out,
      'rubble',
      f,
      x,
      z,
      base,
      base,
      y0,
      y1,
      1.03,
      mix(gray, warm, 0.62 + det(i) * 0.23),
      i === 0 || i === n - 1,
    );
  }
  if (level > 1) wornBlocks(out, f, f.length, base + 0.26, top - 0.21, 0.515, level, 51);
}

function rear(out, level) {
  const p = plan.sacristy,
    n = plan.nave;
  const [l, r] = p.outside;
  const f = F([r, (p.from + n.to) / 2], [l, (p.from + n.to) / 2]);
  const h = 8.33,
    m = f.length * 0.51,
    base = -1.38;
  archBay(
    out,
    f,
    {
      a: 0,
      b: f.length,
      center: m,
      half: 2.61,
      base,
      spring: 4.35,
      top: h,
      depth: 1.38,
      color: warm,
    },
    level,
  );
  if (level > 0) {
    for (const x of [m - 3.04, m + 3.03]) upright(out, f, x, base + 0.16, 7.93, 0.69, level, 0.32);
    plank(out, f, 0.02, f.length - 0.02, 7.93, 0.2, 0.71, 'sandstone', gray);
  }
  outerWall(out, [l, p.from], [l, p.back], -0.86, 4.72, level);
  outerWall(out, [r, p.back], [r, p.from], -2.61, 5.51, level);
  const back = F([l, p.back], [r, p.back]),
    middle = back.length * 0.5,
    e = 1.02;
  const roofBase = 5.37,
    peak = 7.47;
  fbox(out, 'rubble', back, 0, middle - e, -2.79, roofBase, -0.48, 0.48, warm);
  fbox(out, 'rubble', back, middle + e, back.length, -2.79, roofBase, -0.48, 0.48, warm);
  fbox(out, 'brick', back, middle - e, middle + e, -0.19, 1.04, -0.48, 0.48, red, { bottom: true });
  fbox(out, 'brick', back, middle - e, middle + e, 3.13, roofBase, -0.48, 0.48, warm, {
    bottom: true,
  });
  section(
    out,
    'rubble',
    back,
    0,
    middle,
    roofBase,
    roofBase,
    roofBase + 0.032,
    peak,
    0.93,
    warm,
    true,
  );
  section(
    out,
    'rubble',
    back,
    middle,
    back.length,
    roofBase,
    roofBase,
    peak,
    roofBase + 0.032,
    0.93,
    warm,
    true,
  );
}

function build(out, level) {
  const m = withFootprintCaps(out),
    n = plan.nave;
  baroqueFront(m, level);
  belfry(m, level);
  forecourt(m, level);
  arcade(m, n.inside[0], n.from, n.to, -1, level);
  arcade(m, n.inside[1], n.from, n.to, 1, level);
  outerWall(m, [n.outside[0], n.from], [n.outside[0], n.to], -0.67, 3.48, level);
  outerWall(m, [n.outside[1], n.to], [n.outside[1], n.from], -1.21, 2.61, level);
  rear(m, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
