import {
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'stone_ashlar', roughness: 0.92 },
};
const {
  axis,
  front,
  shape: { halfWidth: w, halfDepth: d, shaftBase: base, top, clock, entrance, northWindow },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const pale = rgb('dbd3c0');
const tan = rgb('c9bca7');
const stone = rgb('a29581');
const edge = rgb('baae99');
const blue = rgb('335e69');
const darkBlue = rgb('27474e');
const teal = rgb('446869');
const ivory = rgb('e1d4a0');
const shade = rgb('584d40');
const wood = rgb('af9c84');
const soot = rgb('7c6d5b');
const patches = ['d3cab7', 'cec0aa', 'cfc4af', 'c1b59f', 'c9b9a4', 'd7cab4'].map(rgb);
const trim = ['a39782', '9e8f7e', 'b0a28c', 'a79881', 'a1947f', 'b2a38d'].map(rgb);
const walls = [
  { space: (u, y, z) => P(u, y, d + z), half: w, clock: true, balcony: true },
  { space: (u, y, z) => P(w + z, y, -u), half: d, clock: true },
  { space: (u, y, z) => P(-u, y, -d - z), half: w, clock: true },
  { space: (u, y, z) => P(-w - z, y, u), half: d, clock: true },
];

function quad(out, slot, frame, points, color) {
  quad4(out, slot, ...points.map((point) => frame.space(...point)), color);
}
function face(out, slot, frame, lo, hi, y0, y1, z, color) {
  if (hi - lo < 1e-6 || y1 - y0 < 1e-6) return;
  quad(
    out,
    slot,
    frame,
    [
      [lo, y0, z],
      [hi, y0, z],
      [hi, y1, z],
      [lo, y1, z],
    ],
    color,
  );
}
function box(out, slot, frame, lo, hi, y0, y1, z0, z1, color, bottom = true) {
  fbox(out, slot, { P: frame.space }, lo, hi, y0, y1, z0, z1, color, { bottom });
}
function stripe(out, slot, frame, a, b, thickness, z, color) {
  const [u, y] = a,
    [v, h] = b,
    dx = v - u,
    dy = h - y;
  const length = Math.hypot(dx, dy);
  const x = (dy * thickness) / (2 * length),
    t = (-dx * thickness) / (2 * length);
  quad(
    out,
    slot,
    frame,
    [
      [u + x, y + t, z],
      [v + x, h + t, z],
      [v - x, h - t, z],
      [u - x, y - t, z],
    ],
    color,
  );
}
function rectangle(a, lo, hi, half, recess) {
  return {
    center: a,
    size: half,
    recess,
    ys: [lo, hi],
    profile: [
      [lo, half],
      [hi, half],
    ],
  };
}
const upperLow = 10.87,
  upperHigh = 11.416;
function openings(frame, level, frameIndex) {
  const span = frame.balcony ? northWindow.halfWidth : 0.252;
  const window = rectangle(
    frame.balcony ? northWindow.u : frameIndex % 2 === 0 ? -0.351 : 0.29,
    northWindow.lowerY,
    northWindow.height,
    span,
    0.289,
  );
  const list = [
    window,
    ...[-1.45, 0.02, 1.43].map((u, i) =>
      rectangle(
        u,
        upperLow + (i === 1 ? 0.063 : 0),
        upperHigh + (i === 1 ? 0.063 : 0),
        0.133,
        0.222,
      ),
    ),
  ];
  if (frame.balcony) {
    const { center, base, spring, radius, recess } = entrance;
    const n = [6, 8, 12, 16][level];
    const half = roundArch(radius, n)
      .slice(0, n / 2 + 1)
      .map(([u, y], i) => [spring + (i === 0 ? 0 : y), -u]);
    half.at(-1)[1] = 0;
    list.push({
      center,
      size: radius,
      recess,
      ys: [base, spring + radius],
      profile: [[base, radius], ...half],
    });
  }
  return list.toSorted((a, b) => a.center - b.center);
}
function openingWidth(profile, y) {
  const j = profile.findIndex(([h]) => h >= y - 1e-8);
  if (j < 0) return 0;
  if (j === 0) return profile[0][1];
  const [h0, w0] = profile[j - 1],
    [h1, w1] = profile[j];
  return w0 + ((w1 - w0) * (y - h0)) / (h1 - h0);
}
function carvedFace(out, frame, holes, color) {
  const heights = [
    ...new Set([base, top, ...holes.flatMap((p) => p.profile.map(([y]) => y))]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < heights.length; i++) {
    const y0 = heights[i - 1],
      y1 = heights[i],
      y = (y0 + y1) * 0.5;
    let startA = -frame.half,
      startB = -frame.half;
    for (const h of holes) {
      if (y <= h.ys[0] || y >= h.ys[1]) continue;
      const a = openingWidth(h.profile, y0),
        b = openingWidth(h.profile, y1);
      quad(
        out,
        'wall',
        frame,
        [
          [startA, y0, 0],
          [h.center - a, y0, 0],
          [h.center - b, y1, 0],
          [startB, y1, 0],
        ],
        color,
      );
      startA = h.center + a;
      startB = h.center + b;
    }
    quad(
      out,
      'wall',
      frame,
      [
        [startA, y0, 0],
        [frame.half, y0, 0],
        [frame.half, y1, 0],
        [startB, y1, 0],
      ],
      color,
    );
  }
}
function cutout(out, frame, h, level) {
  const { center: u, recess, profile } = h;
  const [[y, topWidth]] = profile;
  const n = profile.length - 1,
    back = -recess;
  for (let i = 0; i < n; i++) {
    const [a, x] = profile[i],
      [b, z] = profile[i + 1];
    const plaster = [
      [u - x, a, back],
      [u + x, a, back],
      [u + z, b, back],
      [u - z, b, back],
    ];
    if (z > 0) quad(out, 'shadow', frame, plaster, shade);
    else tri(out, 'shadow', ...plaster.slice(0, 3).map((point) => frame.space(...point)), shade);
    quad(
      out,
      'stone',
      frame,
      [
        [u - x, a, 0],
        [u - x, a, back],
        [u - z, b, back],
        [u - z, b, 0],
      ],
      soot,
    );
    quad(
      out,
      'stone',
      frame,
      [
        [u + x, a, back],
        [u + x, a, 0],
        [u + z, b, 0],
        [u + z, b, back],
      ],
      soot,
    );
  }
  quad(
    out,
    'stone',
    frame,
    [
      [u - topWidth, y, 0],
      [u + topWidth, y, 0],
      [u + topWidth, y, back],
      [u - topWidth, y, back],
    ],
    stone,
  );
  const [last, lip] = profile[n];
  if (lip > 0)
    quad(
      out,
      'stone',
      frame,
      [
        [u - lip, last, back],
        [u + lip, last, back],
        [u + lip, last, 0],
        [u - lip, last, 0],
      ],
      shade,
    );
  if (n !== 1 || level < 1) return;
  const trimW = h.size > 0.21 ? 0.097 : 0.074;
  face(out, 'stone', frame, u - topWidth - trimW, u - topWidth, y, last, 0.014, edge);
  face(out, 'stone', frame, u + topWidth, u + topWidth + trimW, y, last, 0.014, edge);
  face(out, 'stone', frame, u - topWidth - trimW, u + topWidth + trimW, y - 0.079, y, 0.014, edge);
  face(
    out,
    'stone',
    frame,
    u - topWidth - trimW,
    u + topWidth + trimW,
    last,
    last + 0.098,
    0.014,
    edge,
  );
  if (level > 1 && h.size > 0.21) {
    for (const off of [-0.11, 0, 0.11])
      face(
        out,
        'iron',
        frame,
        u + off - 0.017,
        u + off + 0.017,
        y + 0.041,
        last - 0.039,
        back + 0.083,
        darkBlue,
      );
    for (let z = 0; z < 4; z++) {
      const y0 = y + 0.11 + ((last - y - 0.22) * z) / 3;
      face(
        out,
        'iron',
        frame,
        u - topWidth + 0.041,
        u + topWidth - 0.041,
        y0 - 0.018,
        y0 + 0.018,
        back + 0.087,
        darkBlue,
      );
    }
  }
}
function dial(out, frame, level) {
  const n = [12, 24, 36, 48][level],
    { radius: r, height: y } = clock;
  const angle = (i) => (Math.PI / n) * 2 * i;
  const point = (t, rad, z) => [Math.cos(t) * rad, y + Math.sin(t) * rad, z];
  const circle = (rad, z) =>
    Array.from({ length: n }, (_, i) => frame.space(...point(angle(i), rad, z)));
  fan(out, 'stone', circle(r + 0.055, 0.025), edge);
  fan(out, 'iron', circle(r, 0.049), darkBlue);
  if (level === 0) return;
  for (let i = 0; i < n; i++) {
    const a = angle(i),
      b = angle(i + 1);
    quad(
      out,
      'iron',
      frame,
      [
        point(a, r, 0.061),
        point(b, r, 0.061),
        point(b, r - 0.064, 0.062),
        point(a, r - 0.064, 0.062),
      ],
      teal,
    );
  }
  for (let i = 0; i < 12; i++) {
    const t = (Math.PI / 6) * i;
    stripe(
      out,
      'iron',
      frame,
      point(t, r - 0.105, 0).slice(0, 2),
      point(t, r - (i % 3 === 0 ? 0.26 : 0.205), 0).slice(0, 2),
      i % 3 === 0 ? 0.046 : 0.025,
      0.078,
      ivory,
    );
  }
  if (level > 1)
    for (let i = 0; i < 60; i++) {
      if (i % 5 === 0) continue;
      const t = (Math.PI * i) / 30;
      stripe(
        out,
        'iron',
        frame,
        point(t, r - 0.091, 0).slice(0, 2),
        point(t, r - 0.128, 0).slice(0, 2),
        0.014,
        0.078,
        ivory,
      );
    }
  stripe(out, 'iron', frame, [0, y], point(2.61, 0.412, 0).slice(0, 2), 0.059, 0.087, ivory);
  stripe(out, 'iron', frame, [0, y], point(0.913, 0.51, 0).slice(0, 2), 0.043, 0.091, ivory);
  fan(out, 'iron', circle(0.063, 0.104), ivory);
}
function balcony(out, frame, level) {
  const u = entrance.center,
    y = entrance.base,
    half = entrance.radius + 0.177;
  box(out, 'stone', frame, u - half, u + half, y - 0.225, y, 0, 0.62, edge);
  for (const side of [-1, 1]) {
    const l = u + side * 0.446;
    box(out, 'wood', frame, l - 0.042, l + 0.042, y, y + 0.79, 0.563, 0.626, wood);
    box(out, 'wood', frame, l - 0.042, l + 0.042, y + 0.72, y + 0.79, 0.016, 0.62, wood);
    box(out, 'wood', frame, l - 0.074, l + 0.074, y - 0.39, y - 0.204, 0.028, 0.61, wood);
  }
  for (const h of [0.126, 0.752])
    box(out, 'wood', frame, u - half, u + half, y + h - 0.029, y + h + 0.029, 0.568, 0.632, wood);
  if (level > 0) {
    for (const n of [-1, 1])
      stripe(
        out,
        'wood',
        frame,
        [u - n * 0.435, y + 0.158],
        [u + n * 0.435, y + 0.724],
        0.063,
        0.643,
        wood,
      );
  }
}
function trimBands(out, frame, level) {
  const w = frame.half;
  const bands =
    level === 0
      ? [
          [13.805, 14.427, 0.078, stone],
          [14.441, 14.573, 0.148, edge],
        ]
      : [
          [13.805, 13.924, 0.077, stone],
          [13.924, 14.29, 0.077, edge],
          [14.29, 14.427, 0.114, stone],
          [14.441, 14.573, 0.148, edge],
        ];
  for (const [a, b, e, color] of bands)
    box(out, 'stone', frame, -w - e, w + e, a, b, -0.01, e, color);
  if (level < 1) return;
  const columns = level > 1 ? 20 : 13;
  for (let i = 0; i < columns; i++) {
    const p = -w + (w * 2 * i) / columns + 0.018;
    const q = -w + (w * 2 * (i + 1)) / columns - 0.014;
    box(out, 'stone', frame, p, q, 13.969, 14.227, 0.076, 0.119, trim[i % trim.length], false);
    face(
      out,
      'stone',
      frame,
      p + 0.014,
      q - 0.014,
      14.039,
      14.161,
      0.125,
      trim[(i + 2) % trim.length],
    );
  }
}
function limeWeather(out, frame, level, frameIndex) {
  if (level < 2) return;
  const n = level === 2 ? 47 : 78;
  for (let i = 0; i < n; i++) {
    const u =
      -frame.half + 0.21 + ((frame.half * 2 - 0.69) * ((37 * i + 5 * frameIndex) % 101)) / 101;
    const y = 0.18 + (6 * ((i * 39 + frameIndex * 47) % 109)) / 109;
    if (frame.balcony && u > 1.16 && y > 3.56) continue;
    const a = 0.119 + (0.242 * ((i * 17) % 35)) / 35,
      b = 0.055 + (0.171 * ((i * 41) % 53)) / 53;
    quad(
      out,
      'wall',
      frame,
      [
        [u, y, 0.013],
        [u + a, y - 0.022, 0.013],
        [u + a * 0.77, y + b, 0.013],
        [u - a * 0.11, y + b * 0.8, 0.013],
      ],
      patches[i % patches.length],
    );
  }
}
function rail(out, frame, level) {
  const half = frame.half - 0.04,
    start = 14.576,
    height = 15.215,
    n = [4, 10, 12, 12][level];
  for (const y of [start + 0.087, height - 0.021])
    box(out, 'iron', frame, -half, half, y - 0.026, y + 0.026, -0.096, -0.044, blue);
  for (let j = 0; j <= n; j++) {
    const u = -half + (j * 2 * half) / n;
    box(out, 'iron', frame, u - 0.023, u + 0.023, start, height, -0.103, -0.04, blue);
  }
  if (level === 0) return;
  for (let j = 0; j < n; j++) {
    const u = -half + (j * 2 * half) / n,
      v = -half + ((j + 1) * 2 * half) / n;
    stripe(out, 'iron', frame, [u, start + 0.113], [v, height - 0.05], 0.043, -0.032, blue);
    stripe(out, 'iron', frame, [u, height - 0.05], [v, start + 0.113], 0.043, -0.031, blue);
  }
}
function build(out, level) {
  for (const [i, frame] of walls.entries()) {
    const apertures = openings(frame, level, i);
    carvedFace(out, frame, apertures, i < 2 ? pale : tan);
    for (const h of apertures) cutout(out, frame, h, level);
    dial(out, frame, level);
    trimBands(out, frame, level);
    rail(out, frame, level);
    if (frame.balcony) balcony(out, frame, level);
    limeWeather(out, frame, level, i);
  }
  fbox(out, 'roof', { P }, -w - 0.145, w + 0.145, 14.448, 14.585, -d - 0.145, d + 0.145, edge, {
    bottom: true,
  });
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
