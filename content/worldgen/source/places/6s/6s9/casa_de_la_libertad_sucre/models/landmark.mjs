import { createRequire } from 'node:module';
import {
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const worldgenRequire = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = worldgenRequire('earcut');
export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const {
  axis,
  front,
  shape: {
    outlineUv,
    courtUv,
    foundation,
    cloisterTop,
    frontEaves,
    plaza,
    entry,
    frontGrade,
    courtyardGround,
    fountain,
    galleryGrade,
  },
} = site;
const [west, east] = [plaza.left, plaza.right];
const F = { P: (u, y, d) => P(u, y, plaza.v + d) };
const [entryLeft, entryRight] = [entry.u - entry.r, entry.u + entry.r];
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
function P(u, y, v) {
  const [x, z] = X([u, v]);
  return [x, y, z];
}
const white = rgb('e6dfce'),
  blueLime = rgb('c6d1d0'),
  shaded = rgb('d6cab3'),
  matte = rgb('b6a38b');
const stone = rgb('b69674'),
  ochre = rgb('a5815e'),
  pale = rgb('c9ac88'),
  gray = rgb('a49177');
const tile = rgb('ad7557'),
  clay = rgb('ab674f'),
  brick = rgb('9e6351'),
  wood = rgb('977151');
const trim = rgb('72553d'),
  dark = rgb('322b26'),
  glass = rgb('41494e'),
  brass = rgb('6e6150');
const pavingTones = ['af9c7f', 'a79377', 'b3a183', 'b6a385', 'a79477', 'bca98b'].map(rgb);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
function quad(out, slot, points, c) {
  quad4(out, slot, ...points, c);
}
function plane(out, slot, f, l, r, y0, y1, d, c) {
  if (r - l > 1e-5 && y1 - y0 > 1e-5)
    quad(out, slot, [f.P(l, y0, d), f.P(r, y0, d), f.P(r, y1, d), f.P(l, y1, d)], c);
}
function box(out, slot, f, l, r, a, b, d0, d1, c, bottom = true) {
  fbox(out, slot, f, l, r, a, b, d0, d1, c, { bottom });
}
function prism(out, slot, u0, u1, y0, y1, v0, v1, c, bottom = true) {
  box(out, slot, { P }, u0, u1, y0, y1, v0, v1, c, bottom);
}
function grade(u) {
  const s = (u + 24) / 4,
    k = Math.floor(s);
  return frontGrade[k] + (frontGrade[k + 1] - frontGrade[k]) * (s - k);
}
function stoneBand(out, f, a, b, y, h, d, c) {
  box(out, 'stone', f, a, b, y, y + h, -0.04, d, c);
}
function reliefLine(out, a, b, width, z, c) {
  const du = b[0] - a[0],
    dy = b[1] - a[1],
    d = Math.hypot(du, dy);
  const x = (dy / d) * width * 0.5,
    y = (-du / d) * width * 0.5;
  quad(
    out,
    'stone',
    [
      F.P(a[0] + x, a[1] + y, z),
      F.P(b[0] + x, b[1] + y, z),
      F.P(b[0] - x, b[1] - y, z),
      F.P(a[0] - x, a[1] - y, z),
    ],
    c,
  );
}

function arch(
  out,
  frame,
  left,
  right,
  center,
  r,
  baseY,
  spring,
  ceiling,
  thickness,
  steps,
  mass,
  paint = true,
) {
  const mouth = roundArch(r, steps).map(([u, y], i) => [
    center + u,
    i === 0 || i === steps ? spring : spring + y,
  ]);
  if (paint) {
    plane(out, mass, frame, left, center - r, baseY, ceiling, 0, white);
    plane(out, mass, frame, center + r, right, baseY, ceiling, 0, white);
  }
  if (!paint) {
    plane(out, mass, frame, left, center - r, spring, ceiling, 0, white);
    plane(out, mass, frame, center + r, right, spring, ceiling, 0, white);
  }
  for (let i = 0; i < steps; i++) {
    const [[a, ay], [b, by]] = mouth.slice(i, i + 2);
    quad(
      out,
      mass,
      [frame.P(a, ay, 0), frame.P(b, by, 0), frame.P(b, ceiling, 0), frame.P(a, ceiling, 0)],
      white,
    );
    if (thickness > 0) {
      quad(
        out,
        'stone',
        [
          frame.P(a, ay, 0),
          frame.P(a, ay, -thickness),
          frame.P(b, by, -thickness),
          frame.P(b, by, 0),
        ],
        matte,
      );
      quad(
        out,
        mass,
        [
          frame.P(b, by, -thickness),
          frame.P(a, ay, -thickness),
          frame.P(a, ceiling, -thickness),
          frame.P(b, ceiling, -thickness),
        ],
        shaded,
      );
    }
  }
  if (paint) {
    quad(
      out,
      'stone',
      [
        frame.P(center - r, baseY, 0),
        frame.P(center - r, baseY, -thickness),
        frame.P(center - r, spring, -thickness),
        frame.P(center - r, spring, 0),
      ],
      matte,
    );
    quad(
      out,
      'stone',
      [
        frame.P(center + r, baseY, -thickness),
        frame.P(center + r, baseY, 0),
        frame.P(center + r, spring, 0),
        frame.P(center + r, spring, -thickness),
      ],
      matte,
    );
  }
}
function archRing(out, f, u, spring, r, weight, d, steps, tint) {
  const inn = roundArch(r, steps),
    ext = roundArch(r + weight, steps);
  for (let i = 0; i < steps; i++) {
    const [a, b] = inn.slice(i, i + 2),
      [c, e] = ext.slice(i, i + 2).reverse();
    quad(
      out,
      'stone',
      [a, b, c, e].map(([x, y]) => f.P(u + x, spring + y, d)),
      tint,
    );
  }
}
function column(out, f, u, z, baseY, capY, r, level) {
  const [x, , w] = f.P(u, 0, z),
    h = capY - baseY;
  if (level < 2) {
    const layers = [
      [baseY, r, r],
      [capY, r * 0.94, r * 0.94],
    ];
    if (level === 1) layers.splice(1, 0, [baseY + 0.128, r * 0.94, r * 0.94]);
    lathe(out, 'stone', [x, w], layers, level === 0 ? 4 : 6, stone, { capTop: level === 1 });
    return;
  }
  const profile = [
    [baseY, r * 1.21, r * 1.21],
    [baseY + 0.145, r * 1.21, r * 1.21],
    [baseY + 0.185, r, r],
    [baseY + h * 0.37, r * 0.879, r * 0.879],
    [capY - 0.12, r * 0.789, r * 0.789],
    [capY - 0.062, r * 1.17, r * 1.17],
    [capY, r * 1.17, r * 1.17],
  ];
  lathe(out, 'stone', [x, w], profile, level < 2 ? 6 : 12, stone);
}

function palaceFront(out, level) {
  const steps = [4, 8, 12, 16][level];
  const H = frontEaves,
    mid = entry.u,
    swing = entry.spring;
  arch(out, F, mid - 3.812, mid + 3.812, mid, entry.r, foundation, swing, H, 0.435, steps, 'lime');
  for (const [l, r] of [
    [west, mid - 3.812],
    [mid + 3.812, east],
  ]) {
    plane(out, 'lime', F, l, r, foundation, H, 0, blueLime);
    const n = level === 0 ? 3 : 8;
    for (let i = 0; i < n; i++) {
      const a = l + ((r - l) * i) / n,
        b = l + ((r - l) * (i + 1)) / n;
      const y0 = Math.min(grade(a), grade(b)) - 0.482;
      quad(
        out,
        'base',
        [
          F.P(a, y0, 0.031),
          F.P(b, y0, 0.031),
          F.P(b, grade(b) + 0.493, 0.031),
          F.P(a, grade(a) + 0.493, 0.031),
        ],
        gray,
      );
      quad(
        out,
        'stone',
        [
          F.P(a, grade(a) + 0.424, 0.038),
          F.P(b, grade(b) + 0.424, 0.038),
          F.P(b, grade(b) + 0.555, 0.038),
          F.P(a, grade(a) + 0.555, 0.038),
        ],
        pale,
      );
    }
    stoneBand(out, F, l, r, H - 0.297, 0.264, 0.162, stone);
    const balcony = (l + r) * 0.5;
    for (const [o, w] of [
      [-3.42, 1.342],
      [3.32, 1.296],
    ]) {
      const u = balcony + o,
        g = grade(u);
      if (level === 0) {
        plane(out, 'recess', F, u - w / 2, u + w / 2, g + 0.845, g + 2.796, 0.033, glass);
        plane(out, 'recess', F, u - w / 2, u + w / 2, 6.64, 8.272, 0.033, glass);
      } else {
        const win = {
          glassSlot: 'recess',
          glass,
          frameSlot: 'stone',
          frame: stone,
          frameWidth: 0.151,
          frameDepth: 0.087,
          d: 0.039,
          mullions: level > 1 ? 1 : 0,
          transoms: level > 1 ? 2 : 0,
          mullionColor: trim,
        };
        opening(out, F, u, g + 0.846, w, 2.113, { ...win, head: 'round', rise: 0.174 });
        opening(out, F, u, 6.661, w, 1.53, win);
      }
    }
    balconyEnvelope(out, balcony, level);
  }
  const top = 10.325,
    left = mid - 3.578,
    right = mid + 3.578;
  tri(out, 'stone', F.P(left, H, 0.094), F.P(right, H, 0.094), F.P(mid, top, 0.094), pale);
  tri(out, 'lime', F.P(right, H, -0.355), F.P(left, H, -0.355), F.P(mid, top, -0.355), shaded);
  quad(
    out,
    'tile',
    [
      F.P(mid, top + 0.054, 0.277),
      F.P(mid, top + 0.054, -0.429),
      F.P(left - 0.134, H - 0.024, -0.429),
      F.P(left - 0.134, H - 0.024, 0.277),
    ],
    clay,
  );
  quad(
    out,
    'tile',
    [
      F.P(right + 0.134, H - 0.024, 0.277),
      F.P(right + 0.134, H - 0.024, -0.429),
      F.P(mid, top + 0.054, -0.429),
      F.P(mid, top + 0.054, 0.277),
    ],
    clay,
  );
  plane(
    out,
    'stone',
    F,
    left,
    entryLeft - 0.035,
    entry.threshold,
    entry.threshold + 0.339,
    0.101,
    pale,
  );
  plane(
    out,
    'stone',
    F,
    entryRight + 0.035,
    right,
    entry.threshold,
    entry.threshold + 0.339,
    0.101,
    pale,
  );
  // The full through-arch is kept clear of projecting decorative stonework.
  const saddle = entry.r + 0.095;
  for (const s of [-1, 1]) {
    const a = mid + s * 1.989,
      b = mid + s * 2.878;
    const [lo, hi] = [a, b].sort((x, y) => x - y);
    stoneBand(out, F, lo - 0.169, hi + 0.151, entry.threshold - 0.199, 0.286, 0.352, pale);
    stoneBand(out, F, lo, hi, entry.threshold + 0.089, 0.398, 0.267, stone);
    if (level === 0) {
      plane(out, 'stone', F, lo, hi, entry.threshold + 0.491, 8.564, 0.14, stone);
    } else
      for (const u of [lo + 0.206, hi - 0.206]) {
        column(out, F, u, 0.205, entry.threshold + 0.461, swing + 0.423, 0.178, level);
        if (level > 1) column(out, F, u, 0.177, swing + 0.973, 8.561, 0.121, level);
      }
  }
  archRing(out, F, mid, swing, saddle, 0.251, 0.183, steps, pale);
  if (level > 0) archRing(out, F, mid, swing, saddle + 0.296, 0.091, 0.238, steps, ochre);
  stoneBand(out, F, left, right, swing + 1.492, 0.246, 0.311, ochre);
  stoneBand(out, F, left + 0.123, right - 0.123, swing + 1.754, 0.114, 0.255, pale);
  stoneBand(out, F, left + 0.22, right - 0.22, 8.581, 0.191, 0.331, ochre);
  if (level > 0) {
    opening(out, F, mid, 6.215, 1.619, 2.111, {
      head: 'pointed',
      rise: 0.32,
      d: 0.108,
      frameSlot: 'stone',
      frame: pale,
      frameWidth: 0.18,
      frameDepth: 0.115,
      glassSlot: 'recess',
      glass: dark,
      mullions: 2,
      transoms: 3,
      mullionColor: brass,
    });
    for (const s of [-1, 1]) {
      const u = mid + s * 2.18;
      opening(out, F, u, 6.325, 0.505, 1.48, {
        head: 'round',
        d: 0.09,
        frameSlot: 'stone',
        frame: stone,
        frameWidth: 0.117,
        frameDepth: 0.085,
        glassSlot: 'recess',
        glass: ochre,
      });
      const a = F.P(u - 0.47, 8.837, 0.158),
        b = F.P(u + 0.47, 8.837, 0.158),
        c = F.P(u, 9.477, 0.219);
      tri(out, 'stone', a, b, c, pale);
      box(out, 'stone', F, u - 0.139, u + 0.139, 9.061, 9.376, 0.09, 0.194, ochre);
    }
  }
  if (level > 1) {
    const bottom = 8.912,
      upper = 9.919;
    for (const s of [-1, 1]) {
      reliefLine(out, [mid, bottom + 0.812], [mid + s * 1.028, bottom + 0.479], 0.138, 0.118, pale);
      reliefLine(
        out,
        [mid + s * 1.028, bottom + 0.479],
        [mid + s * 2.258, bottom + 0.041],
        0.093,
        0.118,
        ochre,
      );
      reliefLine(out, [mid + s * 2.95, 8.92], [mid, 10.247], 0.101, 0.126, stone);
      const u = mid + s * 1.449;
      for (let i = 0; i < 4; i++) {
        const drift = i * 0.083 * s,
          y = bottom + i * 0.143;
        plane(
          out,
          'stone',
          F,
          u + drift - 0.082,
          u + drift + 0.082,
          y,
          y + 0.126,
          0.147,
          i % 2 === 0 ? pale : stone,
        );
      }
    }
    box(out, 'stone', F, mid - 0.224, mid + 0.224, bottom + 0.322, upper, 0.109, 0.182, stone);
    for (const u of [-0.461, -0.227, 0, 0.221, 0.449])
      plane(out, 'iron', F, mid + u - 0.013, mid + u + 0.013, 6.453, 8.112, 0.145, dark);
    for (const y of [6.728, 7.109, 7.502, 7.902])
      plane(out, 'iron', F, mid - 0.579, mid + 0.579, y - 0.016, y + 0.016, 0.146, dark);
  }
  prism(
    out,
    'base',
    entryLeft - 0.053,
    entryRight + 0.05,
    entry.threshold - 0.231,
    entry.threshold,
    plaza.v - 0.051,
    plaza.v + 0.32,
    stone,
  );
  // Curved doorway and portal are followed by an independently open vaulted entrance passage.
  const vf = entry.innerCourtV;
  prism(
    out,
    'lime',
    entryLeft - 0.243,
    entryLeft,
    foundation,
    entry.corridorCeiling,
    vf,
    plaza.v - 0.317,
    white,
  );
  prism(
    out,
    'lime',
    entryRight,
    entryRight + 0.243,
    foundation,
    entry.corridorCeiling,
    vf,
    plaza.v - 0.317,
    white,
  );
  prism(
    out,
    'lime',
    entryLeft - 0.05,
    entryRight + 0.05,
    entry.corridorCeiling - 0.028,
    entry.corridorCeiling + 0.117,
    vf,
    plaza.v - 0.322,
    shaded,
  );
}

function balconyEnvelope(out, u, level) {
  const lo = u - 4.916,
    hi = u + 4.841,
    y = 6.413,
    h = 0.694,
    canopy = 8.371;
  box(out, 'wood', F, lo, hi, y - 0.185, y, 0.009, 1.116, wood);
  box(out, 'wood', F, lo, hi, y + h - 0.079, y + h, 1.049, 1.112, trim);
  if (level > 0) box(out, 'wood', F, lo, hi, canopy - 0.128, canopy, 0.003, 1.119, trim);
  quad(
    out,
    'tile',
    [
      F.P(lo - 0.122, canopy + 0.08, 1.225),
      F.P(hi + 0.123, canopy + 0.08, 1.225),
      F.P(hi + 0.123, canopy + 0.343, 0.002),
      F.P(lo - 0.122, canopy + 0.343, 0.002),
    ],
    tile,
  );
  for (const t of level === 0 ? [0, 1] : [0, 0.33, 0.67, 1]) {
    const x = lo + 0.059 + (hi - lo - 0.118) * t;
    box(out, 'wood', F, x - 0.06, x + 0.06, y - 0.046, canopy - 0.076, 1.012, 1.1, wood);
  }
  if (level === 0) return;
  const count = level === 1 ? 12 : 34;
  for (let i = 0; i < count; i++) {
    const x = lo + 0.18 + ((hi - lo - 0.36) * i) / (count - 1);
    box(out, 'wood', F, x - 0.016, x + 0.016, y + 0.043, y + h - 0.074, 1.058, 1.084, wood, false);
    if (level > 1 && i % 3 === 0)
      box(out, 'wood', F, x - 0.052, x + 0.052, y - 0.378, y - 0.173, 0.132, 1.042, trim, false);
  }
}

function roofCap(out, outline, y, c) {
  const ring = outline.map(X),
    ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((id) => ring[id]);
    const positive = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) < 0;
    tri(out, 'tile', ...[a, ...(positive ? [b, d] : [d, b])].map(([x, z]) => [x, y, z]), c);
  }
}
function surrounding(out, level) {
  const world = outwardRing(outlineUv.map(X));
  const toUV = ([x, z]) => [x * axis[0] + z * axis[1], x * front[0] + z * front[1]];
  for (let i = 0; i < world.length; i++) {
    const a = world[i],
      b = world[(i + 1) % world.length],
      frame = wallFace(a, b);
    const [uvA, uvB] = [a, b].map(toUV);
    if (uvA[1] > 24.15 && uvB[1] > 24.15) continue;
    plane(out, 'lime', frame, 0, frame.length, foundation, cloisterTop + 0.042, 0, white);
    if (level > 1 && frame.length > 7.11 && Math.max(uvA[1], uvB[1]) < 20.1) {
      const count = Math.floor(frame.length / 6.325);
      for (let j = 0; j < count; j++) {
        const x = (frame.length * (j + 0.5)) / count;
        opening(out, frame, x, 0.964, 0.718, 1.92, {
          d: 0.019,
          glassSlot: 'recess',
          glass,
          frameSlot: 'stone',
          frame: ochre,
          frameWidth: 0.104,
        });
      }
    }
  }
  const [a, b, c, d] = courtUv;
  const p = outlineUv;
  roofCap(
    out,
    [[p[2][0], b[1]], b, a, [a[0], -16.419], p[6], p[5], p[4], p[3], p[2]],
    cloisterTop + 0.052,
    clay,
  );
  roofCap(
    out,
    [c, [p[18][0], c[1]], p[18], p[17], p[16], [d[0], p[16][1]], d],
    cloisterTop + 0.052,
    tile,
  );
  roofCap(
    out,
    [
      a,
      d,
      [d[0], p[16][1]],
      p[15],
      p[14],
      p[13],
      p[12],
      p[11],
      p[10],
      p[9],
      p[8],
      p[7],
      [a[0], p[7][1]],
    ],
    cloisterTop + 0.052,
    brick,
  );
  const frontRoof = (u0, u1, v0, v1, y0, y1, color) => {
    quad(out, 'tile', [P(u0, y0, v0), P(u1, y0, v0), P(u1, y1, v1), P(u0, y1, v1)], color);
  };
  frontRoof(west, east, plaza.v + 0.093, 18.582, frontEaves - 0.019, 9.473, tile);
  frontRoof(east, west, 12.158, 18.582, cloisterTop + 0.08, 9.473, clay);
  for (const sign of [-1, 1]) {
    const u = sign < 0 ? west : east,
      q = [
        P(u, cloisterTop, 12.158),
        P(u, cloisterTop, plaza.v),
        P(u, frontEaves, plaza.v),
        P(u, 9.473, 18.582),
      ];
    quad(out, 'lime', sign > 0 ? q.toReversed() : q, white);
  }
  const wing = (u0, u1, v0, v1, h0, h1, c) => {
    const mid = (u0 + u1) * 0.5;
    const [a, b] = [v0 + 0.267, v1 - 0.267];
    prism(out, 'lime', u0, u1, cloisterTop - 0.019, h0 + 0.021, a, b, white, false);
    gableRoof(out, 'tile', X([mid, b]), X([mid, a]), u1 - u0, h0, h1, c, {
      overhang: 0.116,
      endSlot: 'lime',
      endColor: white,
    });
  };
  wing(-22.972, -10.499, -4.784, 11.899, 4.735, 6.106, tile);
  wing(6.11, 22.59, -8.401, 11.995, 4.748, 6.062, tile);
  wing(-7.472, 3.234, -18.999, -3.631, 6.454, 9.214, brick);
  wing(-6.331, 0.113, -34.954, -17.222, 4.629, 6.183, tile);
  wing(0.398, 11.549, -37.466, -28.379, 4.635, 6.392, tile);
  const porchRear = { P: (u, y, s) => P(u, y, -3.63 + s) };
  if (level > 0)
    opening(out, porchRear, -2.125, 7.107, 0.81, 1.032, {
      d: 0.006,
      glassSlot: 'recess',
      glass: dark,
      frameSlot: 'wood',
      frame: trim,
      frameWidth: 0.087,
    });
}

function gallery(out, level) {
  const points = outwardRing(courtUv.map(X)).reverse();
  for (let i = 0; i < points.length; i++) {
    const start = points[i],
      end = points[(i + 1) % points.length],
      f = wallFace(start, end);
    const count = 5,
      pitch = f.length / count,
      steps = [3, 5, 8, 12][level];
    const index = courtUv.findIndex((p) => Math.hypot(...X(p).map((x, j) => x - start[j])) < 0.001);
    const endIndex = courtUv.findIndex(
      (p) => Math.hypot(...X(p).map((x, j) => x - end[j])) < 0.001,
    );
    const ground = (u) =>
      galleryGrade[index] + ((galleryGrade[endIndex] - galleryGrade[index]) * u) / f.length + 0.056;
    const uV = [start, end].map((p) => p[0] * front[0] + p[1] * front[1]);
    const plazaSide = uV.every((v) => v > 11.98);
    for (let j = 0; j < count; j++) {
      const l = j * pitch,
        r = (j + 1) * pitch,
        u = (l + r) * 0.5,
        radius = pitch * 0.43;
      const spring = 3.019,
        y = ground(l);
      arch(
        out,
        f,
        l,
        r,
        u,
        radius,
        y,
        spring,
        cloisterTop,
        level === 0 ? 0 : 0.327,
        steps,
        'lime',
        false,
      );
      if (level > 0) archRing(out, f, u, spring, radius, 0.081, 0.022, steps, white);
      column(out, f, l + 0.066, 0.005, y, spring + 0.048, 0.223, level);
    }
    column(out, f, f.length - 0.045, 0.006, ground(f.length), 3.062, 0.218, level);
    if (plazaSide) {
      const half = f.length / 2;
      plane(out, 'lime', f, 0, half - 1.449, foundation, cloisterTop, -2.214, shaded);
      plane(out, 'lime', f, half + 1.449, f.length, foundation, cloisterTop, -2.214, shaded);
    } else {
      plane(out, 'lime', f, 0, f.length, foundation, cloisterTop, -2.314, shaded);
      if (level > 0) {
        const u = f.length * 0.5;
        opening(out, f, u, ground(u) + 0.065, 1.441, 2.937, {
          head: 'round',
          d: -2.293,
          glassSlot: 'recess',
          glass: dark,
          frameSlot: 'stone',
          frame: pale,
          frameWidth: 0.218,
        });
      }
    }
  }
}

function courtyard(out, level) {
  const rows = courtyardGround;
  const stride = level === 0 ? 3 : level === 1 ? 2 : 1;
  for (let j = 0; j < 6; j += stride)
    for (let i = 0; i < 6; i += stride) {
      const verts = [
        rows[j][i],
        rows[j][i + stride],
        rows[j + stride][i + stride],
        rows[j + stride][i],
      ].map((p) => P(...p));
      const c = pavingTones[(2 * i + 3 * j + 1) % 6];
      const orient = (pts) => {
        const [a, b, d] = pts;
        return (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]) > 0
          ? pts
          : pts.toReversed();
      };
      tri(out, 'base', ...orient(verts.slice(0, 3)), c);
      tri(out, 'base', ...orient([verts[0], verts[2], verts[3]]), c);
    }
  const { u, v, y } = fountain,
    center = X([u, v]),
    n = 8;
  if (level < 2) {
    lathe(
      out,
      'base',
      center,
      [
        [y, 1.58, 1.58],
        [y + 0.22, 1.36, 1.36],
        [y + 0.69, 1.36, 1.36],
      ],
      6,
      gray,
    );
    lathe(
      out,
      'stone',
      center,
      [
        [y + 0.62, 0.263, 0.263],
        [y + 1.372, 0.211, 0.211],
        [y + 1.639, 0.448, 0.448],
      ],
      6,
      stone,
    );
    return;
  }
  lathe(
    out,
    'base',
    center,
    [
      [y - 0.09, 1.662, 1.662],
      [y + 0.083, 1.662, 1.662],
      [y + 0.23, 1.399, 1.399],
      [y + 0.668, 1.342, 1.342],
      [y + 0.712, 1.387, 1.387],
    ],
    n,
    gray,
    { capTop: false },
  );
  lathe(
    out,
    'stone',
    center,
    [
      [y + 0.712, 1.387, 1.387],
      [y + 0.716, 1.195, 1.195],
      [y + 0.358, 1.14, 1.14],
    ],
    n,
    stone,
  );
  lathe(
    out,
    'recess',
    center,
    [
      [y + 0.381, 1.12, 1.12],
      [y + 0.386, 1.155, 1.155],
    ],
    n,
    rgb('66716a'),
  );
  lathe(
    out,
    'stone',
    center,
    [
      [y + 0.36, 0.414, 0.414],
      [y + 0.62, 0.413, 0.413],
      [y + 0.825, 0.302, 0.302],
      [y + 1.295, 0.239, 0.239],
      [y + 1.422, 0.432, 0.432],
      [y + 1.619, 0.495, 0.495],
      [y + 1.69, 0.43, 0.43],
      [y + 1.698, 0.263, 0.263],
    ],
    level > 1 ? 12 : n,
    stone,
  );
}

function build(out, level) {
  surrounding(out, level);
  palaceFront(out, level);
  gallery(out, level);
  courtyard(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
