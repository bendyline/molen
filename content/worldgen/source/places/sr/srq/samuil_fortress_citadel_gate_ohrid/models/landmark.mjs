import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.96 },
  brick: { slot: 'trim', graph: 'brick_stack', roughness: 0.97 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  iron: { slot: 'door', graph: 'metal_painted', roughness: 0.89 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.97 },
  path: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
};

const {
  axis,
  front,
  shape: { passage, relievingArch, wall, towers },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const limestone = rgb('9e9583'),
  warm = rgb('b8aa8f'),
  cap = rgb('b2a898'),
  red = rgb('93624c');
const wood = rgb('594738'),
  metal = rgb('3c3b37'),
  shade = rgb('3b3932'),
  path = rgb('a39d8a');
const tone = (color, n) => color.map((v) => Math.max(0, Math.min(1, v + n)));
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const solid = (out, slot, polygon, lo, hi, color, opts) =>
  extrude(out, slot, outwardRing(polygon.map(X)), lo, hi, color, opts);
const block = (out, slot, u0, u1, v0, v1, lo, hi, color, opts) =>
  solid(out, slot, rect(u0, u1, v0, v1), lo, hi, color, opts);
const q = (out, slot, corners, color) => quad4(out, slot, ...corners.map((p) => P(...p)), color);
const t = (out, slot, corners, color) => tri(out, slot, ...corners.map((p) => P(...p)), color);
const rod = (out, slot, a, b, width, d, color) =>
  beam(out, slot, P(...a), P(...b), width, d, color);
function wallBetween(out, slot, [a, b], [c, d], y0, y1, color) {
  q(
    out,
    slot,
    [
      [a, y0, b],
      [c, y0, d],
      [c, y1, d],
      [a, y1, b],
    ],
    color,
  );
}

function towerGeometry(out, tower, tier) {
  const { center, width, forward, arcDepth, bow, back, deckY, parapetY, top, slitAngle } = tower;
  const arc = (theta, inset = 0) => [
    center + (width - inset) * Math.cos(theta),
    forward + bow * Math.cos(theta) + (arcDepth - inset * 0.43) * Math.sin(theta),
  ];
  const detailSegments = [9, 14, 22, 30][tier];
  const hasSlit = tier > 0;
  const slitSize = 0.086;
  const angles = Array.from(
    { length: detailSegments + 1 },
    (_, i) => (Math.PI * i) / detailSegments,
  ).filter((a) => !hasSlit || Math.abs(a - slitAngle) >= slitSize);
  if (hasSlit) angles.push(slitAngle - slitSize, slitAngle + slitSize);
  angles.sort((a, b) => a - b);
  const loop = (inset = 0) => [
    [center + width - inset, back + inset],
    ...angles.map((a) => arc(a, inset)),
    [center - width + inset, back + inset],
  ];
  const ring = loop();
  const curveThreshold = [-0.62, 8.418, 9.146, deckY];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      hue = (((i * 11 + (center > 0 ? 2 : 6)) % 13) - 6) * 0.005;
    if (hasSlit && angles[i - 1] === slitAngle - slitSize) {
      const [low, bot, head, high] = curveThreshold;
      wallBetween(out, 'rubble', a, b, low, bot, tone(limestone, hue));
      wallBetween(out, 'rubble', a, b, head, high, tone(limestone, hue));
      const c = arc(angles[i - 1], 0.29),
        d = arc(angles[i], 0.29);
      wallBetween(out, 'recess', c, d, bot, head, shade);
      wallBetween(out, 'ashlar', a, c, bot, head, tone(warm, -0.084));
      wallBetween(out, 'ashlar', d, b, bot, head, tone(warm, -0.082));
      q(
        out,
        'ashlar',
        [
          [a[0], bot, a[1]],
          [b[0], bot, b[1]],
          [d[0], bot, d[1]],
          [c[0], bot, c[1]],
        ],
        tone(warm, -0.095),
      );
      q(
        out,
        'ashlar',
        [
          [b[0], head, b[1]],
          [a[0], head, a[1]],
          [c[0], head, c[1]],
          [d[0], head, d[1]],
        ],
        tone(warm, -0.18),
      );
    } else wallBetween(out, 'rubble', a, b, -0.62, deckY, tone(limestone, hue));
  }
  solid(out, 'path', ring, deckY - 0.11, deckY, path);
  solid(out, 'rubble', ring, deckY, parapetY, limestone, {
    holes: [loop(0.647).map(X)],
    topSlot: 'ashlar',
    topColor: cap,
  });
  const turn = tier === 0 ? 5 : 6;
  for (let i = 0; i < turn; i++) {
    const a = Math.PI * (0.016 + i / turn),
      b = Math.min(Math.PI, a + (Math.PI * 0.61) / turn);
    const mid = (a + b) * 0.5;
    const segment = tier > 1 ? [a, mid, b] : [a, b];
    const merlon = [
      ...segment.map((p) => arc(p, 0.014)),
      ...segment.reverse().map((p) => arc(p, 0.632)),
    ];
    const height = top - [0, 0.096, 0.002, 0.062, 0.045, 0.13][i];
    solid(
      out,
      'rubble',
      merlon,
      parapetY - 0.013,
      height,
      tone(limestone, -0.014 + (i % 3) * 0.02),
      { topSlot: 'ashlar', topColor: cap },
    );
  }
  for (const [i, u] of [center - width + 0.07, center - 0.54, center + width - 1.107].entries()) {
    block(
      out,
      'rubble',
      u,
      u + 1.039,
      back + 0.024,
      back + 0.642,
      parapetY - 0.021,
      top - i * 0.042,
      limestone,
      { topSlot: 'ashlar', topColor: cap },
    );
  }
}

function connectingWall(out, tier) {
  const { halfWidth: w, front: f, back: b, base, lintel, frontSill, backSill } = passage;
  const { left, right, crownBase, crownTop, depth } = wall;
  for (const [u0, u1] of [
    [left, -w],
    [w, right],
  ]) {
    block(out, 'rubble', u0, u1, b, f, base, lintel + 0.014, limestone, { top: false });
  }
  block(out, 'rubble', left, right, b, f, lintel, crownBase - 0.823, tone(limestone, -0.019), {
    bottom: true,
  });
  block(out, 'path', left, right, b, f, crownBase - 0.83, crownBase - 0.81, path);
  q(
    out,
    'path',
    [
      [-w, backSill, b],
      [w, backSill, b],
      [w, frontSill, f],
      [-w, frontSill, f],
    ],
    path,
  );
  for (const [i, v0, v1] of [
    [0, b, b + depth],
    [1, f - depth, f],
  ]) {
    block(out, 'rubble', left, right, v0, v1, crownBase - 0.834, crownBase, limestone, {
      topSlot: 'ashlar',
      topColor: cap,
    });
    for (let j = 0; j < 5; j++) {
      const p = left + 0.119 + j * 1.309;
      block(
        out,
        'rubble',
        p,
        p + 0.814,
        v0 + 0.014,
        v1 - 0.018,
        crownBase - 0.01,
        crownTop - ((j * 7 + i) % 5) * 0.028,
        tone(limestone, (((j + i) % 3) - 1) * 0.013),
        { topSlot: 'ashlar', topColor: cap },
      );
    }
  }
  const rows = tier === 0 ? 3 : 8;
  for (const [v, side] of [
    [f, 1],
    [b, -1],
  ]) {
    for (const [u0, u1] of [
      [-w - 0.342, -w],
      [w, w + 0.342],
    ]) {
      for (let i = 0; i < rows; i++) {
        const at = i / rows,
          lean = ((i % 4) - 1.5) * 0.013;
        block(
          out,
          'ashlar',
          u0,
          u1,
          Math.min(v - side * 0.036, v + side * (0.134 + lean)),
          Math.max(v - side * 0.036, v + side * (0.134 + lean)),
          -0.075 + (lintel + 0.071) * at,
          -0.08 + ((lintel + 0.071) * (i + 1)) / rows,
          tone(warm, (((i * 7 + side + 9) % 9) - 4) * 0.013),
        );
      }
    }
    block(
      out,
      'wood',
      -w - 0.371,
      w + 0.371,
      v - 0.156,
      v + 0.173,
      lintel - 0.041,
      lintel + 0.163,
      wood,
    );
  }
}

function relievingArchGeometry(out, tier) {
  const { halfWidth: rx, spring, rise, band, recess } = relievingArch;
  const segments = [9, 15, 23, 33][tier];
  const face = passage.front + recess + 0.101;
  const p = (a, d, v) => [(rx + d) * Math.cos(a), spring + (rise + d) * Math.sin(a), v];
  for (let i = 0; i < segments; i++) {
    const a = (Math.PI * i) / segments,
      b = (Math.PI * (i + 1)) / segments,
      offset = tier === 0 ? 0 : 0.0074;
    const color = tone(red, (((i * 11 + 2) % 17) - 8) * 0.009);
    const c = a + offset,
      d = b - offset;
    q(out, 'brick', [p(d, 0, face), p(d, band, face), p(c, band, face), p(c, 0, face)], color);
    q(
      out,
      'brick',
      [p(c, 0, face), p(c, 0, passage.front), p(d, 0, passage.front), p(d, 0, face)],
      tone(color, -0.133),
    );
    q(
      out,
      'brick',
      [p(d, band, face), p(d, band, passage.front), p(c, band, passage.front), p(c, band, face)],
      color,
    );
    t(
      out,
      'rubble',
      [
        [0, spring - 0.092, passage.front + 0.012],
        p(a, 0, passage.front + 0.012),
        p(b, 0, passage.front + 0.012),
      ].reverse(),
      tone(limestone, -0.057),
    );
  }
  block(
    out,
    'ashlar',
    -rx - 0.291,
    rx + 0.283,
    passage.front - 0.022,
    passage.front + 0.141,
    spring - 0.132,
    spring + 0.018,
    tone(warm, -0.08),
  );
}

function ironLeaves(out, tier) {
  for (const side of [-1, 1]) {
    const p = (t, h) => [side * (1.604 + t * 1.442), -0.07 + h - t * 0.028, 2.503 + t * 1.244];
    for (const y of tier === 0 ? [0.096, 2.199] : [0.096, 0.419, 1.922, 2.199])
      rod(out, 'iron', p(0, y), p(1, y), 0.061, 0.059, metal);
    const num = [4, 10, 12, 15][tier];
    for (let i = 0; i <= num; i++) {
      const pos = i / num,
        d = i === 0 || i === num ? 0.069 : 0.026;
      rod(out, 'iron', p(pos, 0.059), p(pos, 2.31 + (i % 2) * 0.09), d, d, metal);
      if (tier > 1 && i !== num)
        rod(
          out,
          'iron',
          p(pos, 0.119),
          p((i + 0.67) / num, 0.396),
          0.026,
          0.023,
          tone(metal, -0.034),
        );
    }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  for (const tower of towers) towerGeometry(out, tower, tier);
  connectingWall(out, tier);
  relievingArchGeometry(out, tier);
  ironLeaves(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
