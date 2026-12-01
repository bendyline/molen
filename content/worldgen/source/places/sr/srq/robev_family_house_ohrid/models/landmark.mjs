import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.64 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
};
const { axis, front, shape } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const white = rgb('f0ebdf'),
  warm = rgb('e3d9c9'),
  stone = rgb('a49782'),
  mortar = rgb('8e806b'),
  dark = rgb('4b3b2f'),
  black = rgb('43342a'),
  glass = rgb('657678'),
  gray = rgb('766651'),
  iron = rgb('51534f');
const tone = (c, v) => c.map((x) => Math.max(0, Math.min(1, x + v)));
const poly = (out, s, p, y0, y1, c, o) => extrude(out, s, outwardRing(p.map(X)), y0, y1, c, o);
const block = (out, s, a, b, c, d, y0, y1, col, o) =>
  poly(
    out,
    s,
    [
      [a, c],
      [b, c],
      [b, d],
      [a, d],
    ],
    y0,
    y1,
    col,
    o,
  );
const q = (out, s, p, c) => quad4(out, s, ...p.map((t) => P(...t)), c);
const slab = (out, s, f, x0, x1, y0, y1, d, c) =>
  quad4(out, s, f.P(x0, y0, d), f.P(x1, y0, d), f.P(x1, y1, d), f.P(x0, y1, d), c);

const street = shape.topFootprint.slice(5).concat([shape.topFootprint[0]]);
function frontAt(u, shift) {
  for (let j = 0; j < street.length - 1; j++) {
    const [a, b] = street[j],
      [c, d] = street[j + 1];
    if (u <= a && u >= c) return b + ((d - b) * (u - a)) / (c - a) + shift;
  }
  return (u > street[0][0] ? street[0][1] : street.at(-1)[1]) + shift;
}
const facade = (u, width, shift) => {
  const l = u - width * 0.5,
    r = u + width * 0.5;
  return F([r, frontAt(r, shift)], [l, frontAt(l, shift)]);
};
const band = (out, f, a, b, y0, y1, d, tier, col = dark) => {
  if (tier < 2) slab(out, 'wood', f, a, b, y0, y1, d, col);
  else fbox(out, 'wood', f, a, b, y0, y1, d - 0.049, d, col, { bottom: true });
};

function window(out, f, c, w, y0, y1, tier, columns = 3, rows = 4) {
  const a = c - w * 0.5,
    b = c + w * 0.5,
    d = 0.068,
    inner = Math.min(0.093, w * 0.137);
  band(out, f, a - 0.074, b + 0.074, y0 - 0.071, y1 + 0.064, d, tier, black);
  const glazing = [-0.045, 0.007, 0.038, -0.013, 0.023];
  if (tier < 2)
    slab(out, 'glass', f, a + inner, b - inner, y0 + inner, y1 - inner, d + 0.008, glass);
  else
    for (let row = 0; row < rows; row++) {
      for (let i = 0; i < columns; i++) {
        const l = a + inner + ((b - a - 2 * inner) * i) / columns,
          r = a + inner + ((b - a - 2 * inner) * (i + 1)) / columns;
        const p = y0 + inner + ((y1 - y0 - 2 * inner) * row) / rows,
          q = y0 + inner + ((y1 - y0 - 2 * inner) * (row + 1)) / rows;
        slab(
          out,
          'glass',
          f,
          l + 0.015,
          r - 0.015,
          p + 0.018,
          q - 0.018,
          d + 0.013,
          tone(glass, glazing[(i * 2 + row * 3) % 5]),
        );
      }
    }
  if (tier === 0) return;
  for (let i = 1; i < columns; i++) {
    const u = a + inner + ((b - a - 2 * inner) * i) / columns;
    band(out, f, u - 0.031, u + 0.031, y0 + inner, y1 - inner, d + 0.021, tier);
  }
  for (let i = 1; i < rows; i++) {
    const y = y0 + inner + ((y1 - y0 - 2 * inner) * i) / rows;
    band(out, f, a + inner, b - inner, y - 0.025, y + 0.025, d + 0.021, tier);
  }
  if (tier > 1)
    fbox(out, 'plaster', f, a - 0.119, b + 0.119, y0 - 0.158, y0 - 0.063, -0.012, 0.136, warm, {
      bottom: true,
    });
}

function curvedHousing(out, f, c, w, y0, y1, tier) {
  const a = c - w * 0.5,
    b = c + w * 0.5,
    r = w * 0.5;
  const shoulder = y1 - r * 0.72;
  window(out, f, c, w, y0, shoulder, tier, 3, 4);
  const n = tier > 1 ? 10 : 6;
  const top = (k, d, t = 0.0) =>
    f.P(c + (r + t) * Math.cos(k), shoulder + (r * 0.72 + t) * Math.sin(k), d);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    tri(out, 'glass', f.P(c, shoulder, 0.078), top(a, 0.078), top(b, 0.078), glass);
    quad4(
      out,
      'wood',
      top(b, 0.109),
      top(a, 0.109),
      top(a, 0.109, 0.071),
      top(b, 0.109, 0.071),
      black,
    );
  }
  if (tier > 1) {
    for (const x of [-0.483, 0, 0.483]) {
      const dx = x * r,
        h = shoulder + r * 0.72 * Math.sqrt(1 - x * x);
      beam(
        out,
        'iron',
        f.P(c + dx, y0 + 0.04, 0.128),
        f.P(c + dx, h - 0.034, 0.128),
        0.023,
        0.021,
        iron,
      );
    }
    beam(
      out,
      'iron',
      f.P(a, shoulder + 0.017, 0.135),
      f.P(b, shoulder + 0.017, 0.135),
      0.027,
      0.024,
      iron,
    );
  }
  if (tier === 3) {
    for (const level of [0.13, 0.33, 0.55, 0.74]) {
      const y = y0 + (shoulder - y0) * level;
      beam(out, 'iron', f.P(a + 0.068, y, 0.144), f.P(b - 0.068, y, 0.144), 0.019, 0.02, iron);
    }
  }
}

function entrance(out, tier) {
  const { entryU, sill, width: r, spring: s, top } = shape.base;
  const f = facade(entryU, 3.229, -0.657),
    center = f.length * 0.5;
  const steps = [
    { d: 0.139, h: sill - 0.077, w: 1.189 },
    { d: 0.269, h: sill - 0.163, w: 1.249 },
  ];
  for (const a of steps)
    fbox(out, 'stone', f, center - a.w, center + a.w, a.h - 0.321, a.h, -0.033, a.d, stone, {
      bottom: true,
    });
  const p = f.P,
    d = 0.018;
  slab(out, 'wood', f, center - r, center + r, sill, s, d, black);
  for (let i = 0; i < 13; i++) {
    const a = (Math.PI * i) / 13,
      b = (Math.PI * (i + 1)) / 13;
    const point = (t, rr, yy, z) =>
      p(center + (r + rr) * Math.cos(t), s + (r + rr) * Math.sin(t) + yy, z);
    tri(out, 'wood', p(center, s, d), point(a, 0, 0, d), point(b, 0, 0, d), dark);
    if (tier > 0)
      quad4(
        out,
        'stone',
        point(b, 0, 0, 0.146),
        point(a, 0, 0, 0.146),
        point(a, 0.192, 0, 0.146),
        point(b, 0.192, 0, 0.146),
        tone(stone, (((i * 7) % 11) - 5) * 0.009),
      );
  }
  if (tier > 0) {
    for (const x of [center - r - 0.189, center + r])
      fbox(out, 'stone', f, x, x + 0.189, sill, s, -0.011, 0.143, stone, { bottom: true });
    band(out, f, center - 0.029, center + 0.029, sill + 0.069, s + 0.82, 0.044, tier);
  }
  const frontane = (u, w) => facade(u, w, -0.644);
  for (const u of [-8.239, 0.994, 4.377, 7.369]) {
    const h = top - 0.984,
      g = frontane(u, 0.998);
    slab(out, 'glass', g, 0.142, g.length - 0.142, h - 0.469, h + 0.121, 0.029, black);
    if (tier > 1)
      for (const t of [0.247, 0.419, 0.571, 0.735])
        band(out, g, t - 0.013, t + 0.013, h - 0.439, h + 0.111, 0.047, tier, iron);
  }
}

function storyWalls(out, tier, story) {
  const p = shape.topFootprint.map(([u, v]) => [u, v > 0 ? v + story.frontShift : v]);
  poly(out, 'plaster', p, story.bottom, story.top, white, { top: false, bottom: true });
  const y = story.bottom,
    top = story.top;
  const rim = p.map(([u, v]) => [u, v + (v > 0 ? 0.04 : -0.012)]);
  poly(out, 'wood', rim, y - 0.024, y + 0.079, dark, { top: false });
  if (tier > 0) {
    poly(
      out,
      'plaster',
      p.map(([u, v]) => [u, v + (v > 0 ? 0.07 : -0.019)]),
      top - 0.357,
      top - 0.305,
      warm,
      { top: false },
    );
    poly(
      out,
      'plaster',
      p.map(([u, v]) => [u, v + (v > 0 ? 0.09 : -0.023)]),
      top - 0.219,
      top - 0.141,
      warm,
      { top: false },
    );
  }
}

function capitalBracket(out, u, v, floor, back, tier) {
  const size = tier > 0 ? 0.207 : 0.161,
    n = [3, 6, 9, 12][tier];
  const floorProfile = Array.from({ length: n + 1 }, (_, i) => {
    const x = i / n;
    return [floor + 0.019 - (1 - Math.sqrt(x)) * 0.912, back + (v - back) * x];
  });
  for (let i = 0; i < n; i++) {
    const [ay, av] = floorProfile[i],
      [by, bv] = floorProfile[i + 1],
      y = floor + 0.028;
    const c = tone(warm, (i % 3) * 0.016);
    q(
      out,
      'plaster',
      [
        [u - size, ay, av],
        [u - size, by, bv],
        [u - size, y, bv],
        [u - size, y, av],
      ].reverse(),
      c,
    );
    q(
      out,
      'plaster',
      [
        [u + size, by, bv],
        [u + size, ay, av],
        [u + size, y, av],
        [u + size, y, bv],
      ].reverse(),
      c,
    );
    q(
      out,
      'plaster',
      [
        [u - size, ay, av],
        [u + size, ay, av],
        [u + size, by, bv],
        [u - size, by, bv],
      ].reverse(),
      c,
    );
  }
}

function projections(out, tier) {
  const backShift = shape.floorTwo.frontShift;
  for (const b of shape.balconies) {
    const { left: l, right: r, back, v, base, top, bays } = b;
    block(out, 'plaster', l, r, back, v, base, top, white, { bottom: true });
    block(out, 'wood', l - 0.017, r + 0.018, back, v + 0.047, base - 0.072, base + 0.027, dark);
    block(out, 'plaster', l - 0.035, r + 0.033, back, v + 0.076, top - 0.247, top - 0.169, warm);
    const f = F([r, v], [l, v]);
    for (const u of bays) window(out, f, r - u, 1.395, base + 0.537, top - 0.449, tier, 3, 4);
    if (tier > 0) {
      for (const [a, b] of [
        [
          [l, v],
          [l, back],
        ],
        [
          [r, back],
          [r, v],
        ],
      ]) {
        const side = F(a, b);
        window(
          out,
          side,
          side.length * 0.48,
          side.length * 0.62,
          base + 0.56,
          top - 0.512,
          tier,
          2,
          4,
        );
      }
    }
    for (const t of [0.128, 0.492, 0.863]) {
      const u = l + (r - l) * t;
      capitalBracket(out, u, v - 0.051, base - 0.072, frontAt(u, backShift) - 0.153, tier);
    }
  }
}

function roofVolume(out, { left: l, right: r, front: f, back: b, top, ridge }, col = gray) {
  gableRoof(out, 'roof', X([l, (b + f) * 0.5]), X([r, (b + f) * 0.5]), f - b, top, ridge, col, {
    overhang: 0.103,
    endSlot: 'plaster',
    endColor: white,
    ends: [true, true],
  });
}
function attic(out, tier) {
  const r = shape.upperRoom;
  const roofBase = shape.topFootprint.map(([u, v]) => [
    u,
    v > 0 ? v + shape.floorTwo.frontShift : v,
  ]);
  poly(out, 'roof', roofBase, shape.floorTwo.top - 0.043, shape.floorTwo.top - 0.008, gray);
  for (const e of [
    {
      left: -10.219,
      right: -1.613,
      front: 6.018,
      back: -4.561,
      top: shape.floorTwo.top - 0.016,
      ridge: 9.512,
    },
    {
      left: -1.624,
      right: 9.954,
      front: 5.458,
      back: -7.476,
      top: shape.floorTwo.top - 0.018,
      ridge: 9.362,
    },
  ])
    roofVolume(out, e, tone(gray, -0.058));
  block(out, 'plaster', r.left, r.right, r.back, r.front, r.base, r.top, white, { top: false });
  roofVolume(out, r);
  for (const b of shape.upperProjections) {
    block(out, 'plaster', b.left, b.right, b.back, b.front, b.base, b.top, white, { bottom: true });
    block(
      out,
      'wood',
      b.left - 0.027,
      b.right + 0.027,
      b.back,
      b.front + 0.023,
      b.base - 0.052,
      b.base + 0.05,
      black,
    );
    const f = F([b.right, b.front], [b.left, b.front]);
    for (const u of b.bays)
      window(out, f, b.right - u, 1.517, b.base + 0.472, b.top - 0.479, tier, 3, 4);
    if (tier > 0) {
      for (const [a, c] of [
        [
          [b.left, b.front],
          [b.left, b.back],
        ],
        [
          [b.right, b.back],
          [b.right, b.front],
        ],
      ]) {
        const f = F(a, c);
        window(out, f, f.length * 0.5, f.length * 0.49, b.base + 0.471, b.top - 0.517, tier, 2, 4);
      }
    }
    roofVolume(out, b, tone(gray, -0.026));
  }
  const f = F([r.right, r.front], [r.left, r.front]);
  window(out, f, r.right - 0.648, 1.101, r.base + 0.547, r.top - 0.503, tier, 2, 4);
  window(out, f, r.right - 2.438, 1.165, r.base + 0.547, r.top - 0.503, tier, 2, 4);
}

function fenestration(out, tier) {
  const { floorOne: a, floorTwo: b } = shape;
  for (const u of [-8.688, -6.524]) {
    const f = facade(u, 1.793, a.frontShift);
    window(out, f, f.length * 0.5, 1.621, a.bottom + 0.531, a.top - 0.491, tier, 4, 5);
  }
  for (const u of [-3.804, -1.932]) {
    const f = facade(u, 1.425, a.frontShift);
    curvedHousing(out, f, f.length * 0.5, 1.167, a.bottom + 0.568, a.top - 0.468, tier);
  }
  for (const u of [0.594, 2.077, 5.342, 7.199]) {
    const f = facade(u, 1.082, a.frontShift);
    if (u < 3.1)
      window(out, f, f.length * 0.5, 0.671, a.bottom + 1.027, a.bottom + 1.729, tier, 2, 2);
    else window(out, f, f.length * 0.5, 1.077, a.bottom + 0.787, a.top - 0.553, tier, 3, 4);
  }
  for (const u of [-9.167, -7.535, -5.973, 0.875, 2.691, 9.249]) {
    const f = facade(u, 1.45, b.frontShift);
    window(out, f, f.length * 0.5, 1.21, b.bottom + 0.617, b.top - 0.559, tier, 3, 4);
  }
  if (tier > 0) {
    const rear = shape.topFootprint.slice(1, 5);
    for (let i = 1; i < rear.length; i++) {
      const f = F(rear[i - 1], rear[i]);
      if (f.length < 2) continue;
      const num = Math.max(1, Math.floor(f.length / 2.65));
      for (let j = 0; j < num; j++) {
        const x = ((j + 0.5) * f.length) / num;
        for (const s of [a, b])
          window(out, f, x, 0.961, s.bottom + 0.598, s.top - 0.551, tier, 2, 3);
      }
    }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  poly(out, 'rubble', shape.baseFootprint, shape.base.bottom, shape.base.top, mortar, {
    top: false,
  });
  entrance(out, tier);
  storyWalls(out, tier, shape.floorOne);
  storyWalls(out, tier, shape.floorTwo);
  fenestration(out, tier);
  projections(out, tier);
  attic(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
