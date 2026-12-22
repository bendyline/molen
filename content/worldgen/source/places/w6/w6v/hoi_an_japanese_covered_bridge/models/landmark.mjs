import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  planks: { slot: 'foundation', graph: 'wood_plain', roughness: 0.83 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  frame: { slot: 'trim', graph: 'wood_plain', roughness: 0.84 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  enamel: { slot: 'roof', graph: 'tile_glazed', roughness: 0.54 },
  white: { slot: 'trim', graph: 'plaster_lime', roughness: 0.75 },
};

const {
  axis,
  south,
  bridge: { halfLength, deckNorth, deckSouth, startY, endY, crest, floor, archOpenings },
} = site;
const stone = rgb('a39d89'),
  shadowStone = rgb('817d70'),
  mortar = rgb('c0b8a1');
const wood = rgb('552d24'),
  rail = rgb('664338'),
  floorWood = rgb('695746');
const red = rgb('a24536'),
  redFrame = rgb('8e3328'),
  redShade = rgb('78362d');
const tile = rgb('be7152'),
  terracotta = rgb('b26247'),
  yellowRim = rgb('dfcfac');
const porcelain = rgb('eaddc1'),
  blue = rgb('5576a2'),
  blueShadow = rgb('2f4c78');
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, k) => c.map((v) => v * k);
const W = (u, y, v) => [u * axis[0] + v * south[0], y, u * axis[1] + v * south[1]];
const floorY = (u) => {
  const t = Math.max(0, Math.min(1, (u + halfLength) / (halfLength * 2)));
  return mix(startY, endY, t) + crest * Math.sin(Math.PI * t);
};
const along = (v) => facade([v * south[0], v * south[1]], axis);
function box(out, slot, x0, x1, y0, y1, z0, z1, c) {
  fbox(out, slot, along(z1), x0, x1, y0, y1, z0 - z1, 0, c, { bottom: true });
}
function q(out, slot, a, b, c, d, color) {
  quad4(out, slot, W(...a), W(...b), W(...c), W(...d), color);
}

function ribbon(out, slot, x0, x1, y0, y1, z0, z1, thickness, c) {
  q(out, slot, [x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], c);
  q(
    out,
    slot,
    [x0, y0 - thickness, z0],
    [x1, y1 - thickness, z0],
    [x1, y1 - thickness, z1],
    [x0, y0 - thickness, z1],
    tint(c, 0.83),
  );
  q(
    out,
    slot,
    [x0, y0 - thickness, z1],
    [x1, y1 - thickness, z1],
    [x1, y1, z1],
    [x0, y0, z1],
    tint(c, 0.92),
  );
  q(
    out,
    slot,
    [x1, y1 - thickness, z0],
    [x0, y0 - thickness, z0],
    [x0, y0, z0],
    [x1, y1, z0],
    tint(c, 0.92),
  );
}

function foundations(out, level) {
  const top = (x) => floorY(x) - 0.095;
  const end0 = -halfLength,
    end1 = halfLength;
  const z0 = deckNorth + 0.23,
    z1 = deckSouth - 0.17;
  const steps = [2, 8, 14, 20][level];
  const n = halfLength * 2;
  const abutments = [end0, ...archOpenings.flatMap(({ edges }) => edges), end1];
  const openingCap = (y, h, f) => y + h * Math.pow(Math.sin(Math.PI * f), 0.53);
  for (let i = 1; i < abutments.length; i++) {
    const x0 = abutments[i - 1],
      x1 = abutments[i];
    const opening = i % 2 === 0 ? archOpenings[i / 2 - 1] : undefined;
    const cuts = opening ? steps : Math.max(1, Math.round((x1 - x0) / 1.4));
    for (let j = 0; j < cuts; j++) {
      const a = mix(x0, x1, j / cuts),
        b = mix(x0, x1, (j + 1) / cuts);
      const lowA = opening ? openingCap(opening.spring, opening.rise, j / cuts) : floor;
      const lowB = opening ? openingCap(opening.spring, opening.rise, (j + 1) / cuts) : floor;
      const c = tint(stone, 0.96 + 0.067 * Math.sin(i * 2.38 + j * 1.6));
      q(out, 'stone', [a, lowA, z1], [b, lowB, z1], [b, top(b), z1], [a, top(a), z1], c);
      q(
        out,
        'stone',
        [b, lowB, z0],
        [a, lowA, z0],
        [a, top(a), z0],
        [b, top(b), z0],
        tint(c, 0.95),
      );
      if (opening) {
        q(out, 'stone', [b, lowB, z1], [a, lowA, z1], [a, lowA, z0], [b, lowB, z0], shadowStone);
        if (level >= 2)
          for (const [z, s] of [
            [z1, 1],
            [z0, -1],
          ]) {
            const aa = top(a) - lowA,
              bb = top(b) - lowB;
            const qa = [a, lowA, z + 0.023 * s],
              qb = [b, lowB, z + 0.023 * s];
            const qc = [b, lowB + Math.min(0.23, bb * 0.77), z + 0.023 * s],
              qd = [a, lowA + Math.min(0.23, aa * 0.77), z + 0.023 * s];
            q(
              out,
              'stone',
              ...(s > 0 ? [qa, qb, qc, qd] : [qb, qa, qd, qc]),
              tint(mortar, 0.93 + 0.062 * Math.cos(j * 2.13 + i)),
            );
          }
      }
    }
    if (opening) {
      q(
        out,
        'stone',
        [x0, floor, z1],
        [x0, opening.spring, z1],
        [x0, opening.spring, z0],
        [x0, floor, z0],
        shadowStone,
      );
      q(
        out,
        'stone',
        [x1, floor, z0],
        [x1, opening.spring, z0],
        [x1, opening.spring, z1],
        [x1, floor, z1],
        shadowStone,
      );
    }
  }
  const stepsDeck = [6, 13, 24, 36][level];
  for (let i = 0; i < stepsDeck; i++) {
    const a = -halfLength + (n * i) / stepsDeck,
      b = -halfLength + (n * (i + 1)) / stepsDeck;
    const y0 = floorY(a),
      y1 = floorY(b);
    ribbon(
      out,
      'planks',
      a,
      b,
      y0,
      y1,
      deckNorth + 0.33,
      deckSouth - 0.3,
      0.16,
      tint(floorWood, 0.91 + 0.088 * Math.sin(i * 2.73)),
    );
    ribbon(
      out,
      'stone',
      a,
      b,
      y0 + 0.025,
      y1 + 0.025,
      deckSouth - 0.37,
      deckSouth - 0.09,
      0.18,
      mortar,
    );
    if (level > 0)
      ribbon(
        out,
        'stone',
        a,
        b,
        y0 + 0.018,
        y1 + 0.018,
        deckNorth + 0.14,
        deckNorth + 0.39,
        0.17,
        mortar,
      );
  }
  for (const [a, b] of [
    [end0, end0 + 0.34],
    [end1 - 0.34, end1],
  ]) {
    box(out, 'stone', a, b, floor, Math.min(floorY(a), floorY(b)) - 0.035, z0, z1, shadowStone);
  }
  if (level >= 2) {
    for (const [l, r] of [
      [-5.52, -4.85],
      [-4.0, -3.64],
      [-2.38, -1.99],
      [2.2, 2.56],
      [3.68, 4.09],
      [5.27, 5.87],
    ]) {
      for (const sign of [-1, 1]) {
        const z = sign > 0 ? z1 : z0;
        for (let i = 0; i < 7; i++) {
          const y = floor + i * 0.43;
          box(
            out,
            'stone',
            l + 0.021 * (i % 2),
            r - 0.043 * (i % 2),
            y,
            y + 0.38,
            z - 0.14,
            z + 0.15,
            tint(stone, 0.91 + 0.069 * Math.sin(i * 2.73 + l * 4.19)),
          );
        }
      }
    }
  }
}

function decksAndFrames(out, level) {
  const z0 = deckNorth + 0.14,
    z1 = deckSouth - 0.15;
  for (const [a, b] of [
    [-halfLength, -5.68],
    [5.53, halfLength],
  ]) {
    for (const [north, south] of [
      [z0, z0 + 0.21],
      [z1 - 0.22, z1],
    ]) {
      box(out, 'lime', a, b, Math.min(floorY(a), floorY(b)) + 0.008, 2.9, north, south, red);
      box(out, 'frame', a, b, 2.83, 3.04, north - 0.072, south + 0.071, redShade);
    }
  }
  const poles = [-5.66, -3.41, -1.15, 1.13, 3.43, 5.51];
  for (const [i, u] of poles.entries()) {
    const y = floorY(u);
    for (const v of level === 0 ? [z1 - 0.22] : [z0 + 0.25, z1 - 0.22]) {
      box(
        out,
        'frame',
        u - 0.097,
        u + 0.097,
        y,
        3.17,
        v - 0.087,
        v + 0.087,
        tint(wood, 0.94 + 0.12 * Math.sin(i * 2.44)),
      );
      if (level > 1)
        box(out, 'frame', u - 0.16, u + 0.16, 2.92, 3.15, v - 0.17, v + 0.17, redShade);
    }
  }
  for (let i = 1; i < poles.length; i++) {
    const a = poles[i - 1] + 0.11,
      b = poles[i] - 0.11,
      z = z1 - 0.235;
    const y0 = floorY(a),
      y1 = floorY(b);
    ribbon(out, 'frame', a, b, y0 + 0.865, y1 + 0.865, z - 0.071, z + 0.069, 0.096, rail);
    ribbon(out, 'frame', a, b, y0 + 0.179, y1 + 0.179, z - 0.049, z + 0.049, 0.074, rail);
    const count = level === 0 ? 0 : level === 1 ? 6 : level === 2 ? 10 : 14;
    for (let j = 0; j < count; j++) {
      const x = mix(a + 0.075, b - 0.075, (j + 0.5) / count);
      const y = floorY(x);
      box(
        out,
        'frame',
        x - 0.028,
        x + 0.028,
        y + 0.16,
        y + 0.8,
        z - 0.041,
        z + 0.043,
        tint(rail, 0.91 + 0.065 * Math.sin(j * 2.63 + i)),
      );
    }
  }
  if (level >= 2) {
    for (let i = 0; i < 17; i++) {
      const u = -halfLength + 0.23 + i * 1.08;
      box(
        out,
        'frame',
        u - 0.076,
        u + 0.075,
        2.89,
        3.02,
        deckNorth - 0.045,
        deckSouth + 0.025,
        wood,
      );
    }
  }
}

function portal(out, side, level) {
  const x = side * (halfLength - 0.12),
    y = floorY(x);
  const [u0, u1] = [x - 0.18, x + 0.18];
  // Entrance stiles and crest frame the clear through-passage.
  const openings = [
    [-3.88, -1.45],
    [1.38, 2.22],
  ];
  for (const [a, b] of openings) {
    box(out, 'lime', u0, u1, y, 2.8, a, b, red);
    if (level < 1) continue;
    box(out, 'frame', u0 - 0.034, u1 + 0.034, y + 0.05, 2.71, a - 0.028, a + 0.13, redFrame);
    box(out, 'frame', u0 - 0.034, u1 + 0.034, y + 0.05, 2.71, b - 0.13, b + 0.026, redFrame);
    const mid = mix(a, b, 0.54),
      width = Math.min(0.43, (b - a) * 0.28);
    const reliefX = x + side * 0.19;
    box(
      out,
      'lime',
      reliefX - 0.034,
      reliefX + 0.034,
      y + 0.42,
      2.02,
      mid - width,
      mid + width,
      redShade,
    );
    box(
      out,
      'frame',
      reliefX - 0.057,
      reliefX + 0.057,
      y + 0.46,
      y + 0.57,
      mid - width - 0.05,
      mid + width + 0.05,
      redFrame,
    );
    const r = level > 1 ? 7 : 5;
    // Rounded visual mass of the surviving portal relief, with a curled base and shoulders.
    const center = W(reliefX + side * 0.09, y + 1.13, mid),
      pts = Array.from({ length: r }, (_, i) => {
        const t = (side * i * 2 * Math.PI) / r;
        return W(reliefX, y + 1.13 + 0.43 * Math.cos(t), mid + width * 0.61 * Math.sin(t));
      });
    for (let i = 0; i < r; i++)
      tri(
        out,
        'lime',
        center,
        pts[i],
        pts[(i + 1) % r],
        tint(red, 1.02 - 0.06 * Math.sin(i * 3.3)),
      );
  }
  box(
    out,
    'frame',
    u0 - 0.025,
    u1 + 0.025,
    2.63,
    3.08,
    deckNorth + 0.061,
    deckSouth - 0.031,
    redShade,
  );
  box(out, 'white', u0 - 0.078, u1 + 0.078, y + 0.034, y + 0.112, -1.43, 1.4, yellowRim);
}

function shrine(out, level) {
  const x0 = site.bridge.shrineWest + 0.11,
    x1 = site.bridge.shrineEast - 0.08;
  const z0 = site.bridge.shrineNorth + 0.13,
    z1 = deckNorth + 0.41;
  const y = 0.67;
  // A projecting stone-footed side shrine accompanies the bridge, leaving the creek under it open.
  for (const x of [x0, x1 - 0.37])
    box(out, 'stone', x, x + 0.37, floor, y - 0.14, z0, z1, shadowStone);
  box(out, 'stone', x0 - 0.04, x1 + 0.04, y - 0.4, y - 0.02, z0 - 0.15, z1, mortar);
  box(out, 'lime', x0, x1, y, 3.39, z0, z0 + 0.22, red);
  box(out, 'lime', x0, x0 + 0.23, y, 3.36, z0, z1, red);
  box(out, 'lime', x1 - 0.21, x1, y, 3.36, z0, z1, red);
  for (const [a, b] of [
    [x0, -1.16],
    [1.18, x1],
  ])
    box(out, 'lime', a, b, y, 3.24, z1 - 0.16, z1 + 0.12, redShade);
  box(out, 'frame', x0, x1, 2.91, 3.24, z1 - 0.23, z1 + 0.16, redFrame);
  if (level > 0) {
    for (const u of [-3.29, -1.27, 1.23, 3.37]) {
      box(out, 'frame', u - 0.071, u + 0.071, y, 3.3, z0 - 0.023, z0 + 0.095, redFrame);
      box(out, 'frame', u - 0.083, u + 0.083, y, 2.97, z1 - 0.11, z1 + 0.19, wood);
    }
    box(out, 'planks', -1.14, 1.17, y - 0.07, y + 0.04, z0 + 0.25, z1 + 0.15, floorWood);
  }
}

function strip(out, slot, P, points, width, color) {
  for (let i = 1; i < points.length; i++) {
    const [a, y, u] = points[i - 1],
      [b, z, v] = points[i];
    quad4(
      out,
      slot,
      P(a, y, u - width),
      P(a, y, u + width),
      P(b, z, v + width),
      P(b, z, v - width),
      color,
    );
  }
}

function roof(out, profile, level) {
  const { u0, u1, v0, v1, eave, rise, hip, rotate } = profile;
  const center = (v0 + v1) / 2,
    length = u1 - u0,
    depth = v1 - v0;
  const P = rotate ? (u, y, v) => W(v, y, -u) : (u, y, v) => W(u, y, v);
  const top = (u, t, side) => {
    const peak = Math.min(1, (u - u0) / hip, (u1 - u) / hip);
    const curve = 0.7 * t + 0.3 * t * t;
    const upturned =
      0.19 *
      Math.pow(Math.max(0, 1 - (u - u0) / (length * 0.14), 1 - (u1 - u) / (length * 0.14)), 2) *
      (1 - 0.55 * t);
    return [u, eave + upturned + rise * peak * curve, center + (side * (1 - t) * depth) / 2];
  };
  const panels = level === 0 ? 2 : level === 1 ? 7 : level === 2 ? 12 : 16;
  const widths = [
    u0,
    u0 + hip,
    ...Array.from({ length: panels - 1 }, (_, i) => mix(u0 + hip, u1 - hip, (i + 1) / panels)),
    u1 - hip,
    u1,
  ];
  const tRows = level < 2 ? [0, 0.49, 1] : [0, 0.24, 0.49, 0.73, 1];
  for (const side of [-1, 1])
    for (let i = 1; i < widths.length; i++)
      for (let j = 1; j < tRows.length; j++) {
        const a = P(...top(widths[i - 1], tRows[j - 1], side)),
          b = P(...top(widths[i], tRows[j - 1], side));
        const c = P(...top(widths[i], tRows[j], side)),
          d = P(...top(widths[i - 1], tRows[j], side));
        quad4(
          out,
          'tiles',
          ...(side > 0 ? [a, b, c, d] : [b, a, d, c]),
          tint(tile, 0.92 + 0.13 * Math.sin(i * 3.55 + j * 1.88 + side * 2.81)),
        );
      }
  const lip = 0.145;
  quad4(
    out,
    'frame',
    P(u0, eave - lip, v0),
    P(u1, eave - lip, v0),
    P(u1, eave - lip, v1),
    P(u0, eave - lip, v1),
    wood,
  );
  for (const side of [-1, 1]) {
    const edge = side > 0 ? v1 : v0;
    const marks = [u0, u0 + hip, u1 - hip, u1];
    const a = P(u0, top(u0, 0, side)[1], edge),
      b = P(u1, top(u1, 0, side)[1], edge);
    const c = P(u1, eave - lip, edge),
      d = P(u0, eave - lip, edge);
    quad4(out, 'white', ...(side > 0 ? [d, c, b, a] : [c, d, a, b]), porcelain);
    strip(
      out,
      'white',
      P,
      marks.map((u) => [u, top(u, 0, side)[1] + 0.018, edge]),
      0.081,
      porcelain,
    );
    if (level > 0)
      strip(
        out,
        'enamel',
        P,
        marks.map((u) => [u, top(u, 0, side)[1] + 0.04, edge]),
        0.024,
        blue,
      );
  }
  const spine = [
    u0 + hip * 0.69,
    u0 + hip,
    u0 + hip * 0.4 + length * 0.27,
    u1 - hip * 0.4 - length * 0.27,
    u1 - hip,
    u1 - hip * 0.69,
  ];
  const ridge = spine.map((u, i) => [
    u,
    eave + rise + (i === 0 || i === spine.length - 1 ? 0.19 : 0),
    center,
  ]);
  strip(out, 'white', P, ridge, 0.092, porcelain);
  strip(
    out,
    'enamel',
    P,
    ridge.map(([u, y, v]) => [u, y + 0.042, v]),
    0.061,
    blue,
  );
  if (level === 0) return;
  if (level >= 2)
    for (const side of [-1, 1]) {
      for (let i = 1; i < ridge.length; i++) {
        const [u, y, v] = ridge[i - 1],
          [b, h, w] = ridge[i];
        const a0 = P(u, y - 0.11, v + side * 0.061),
          a1 = P(b, h - 0.11, w + side * 0.061);
        const b1 = P(b, h + 0.047, w + side * 0.061),
          b0 = P(u, y + 0.047, v + side * 0.061);
        quad4(out, 'enamel', ...(side > 0 ? [a0, a1, b1, b0] : [a1, a0, b0, b1]), blueShadow);
      }
    }
  const rows = Math.floor(length / (level === 1 ? 0.54 : level === 2 ? 0.3 : 0.216));
  const tiles = level === 1 ? 3 : level === 2 ? 5 : 7;
  for (const side of [-1, 1])
    for (let i = 0; i < rows; i++) {
      const u = mix(u0 + 0.12, u1 - 0.12, (i + 0.5) / rows),
        width = level === 1 ? 0.054 : 0.038;
      for (let j = 0; j < tiles; j++) {
        const a = j / tiles,
          b = (j + 1) / tiles - 0.006;
        const p = (x, t, h) => {
          const [s, y, v] = top(x, t, side);
          return P(s, y + h, v);
        };
        const a0 = p(u - width, a, 0.008),
          a1 = p(u, a, 0.065),
          a2 = p(u + width, a, 0.009);
        const b0 = p(u - width, b, 0.008),
          b1 = p(u, b, 0.065),
          b2 = p(u + width, b, 0.009);
        const c = tint(terracotta, 0.89 + 0.14 * Math.cos(i * 3.15 + j * 2.67 + side));
        quad4(out, 'tiles', ...(side > 0 ? [a0, a1, b1, b0] : [a1, a0, b0, b1]), c);
        quad4(out, 'tiles', ...(side > 0 ? [a1, a2, b2, b1] : [a2, a1, b1, b2]), tint(c, 1.07));
      }
    }
  if (level < 2) return;
  for (const side of [-1, 1]) {
    const end = side < 0 ? u0 + hip * 0.71 : u1 - hip * 0.71;
    const n = level === 2 ? 8 : 12;
    const steps = Array.from({ length: n + 1 }, (_, i) => {
      const f = i / n,
        x = end + side * (0.17 * f + 0.15 * Math.sin(Math.PI * f));
      const h = eave + rise + 0.12 + f * 0.37 + 0.11 * Math.sin(f * Math.PI * 1.35);
      return [x, h, center + side * (0.03 + 0.15 * Math.sin(f * Math.PI * 1.11))];
    });
    strip(out, 'enamel', P, steps, 0.05, blueShadow);
    strip(
      out,
      'white',
      P,
      steps.map(([u, y, v]) => [u, y - 0.037, v]),
      0.058,
      porcelain,
    );
    for (let i = 1; i < steps.length; i++) {
      const [u, y, v] = steps[i];
      const a = P(u - side * 0.07, y - 0.04, v - 0.029),
        b = P(u + side * 0.05, y + 0.09, v),
        d = P(u + side * 0.09, y - 0.023, v + 0.035);
      tri(out, 'enamel', a, b, d, blue);
      tri(out, 'enamel', a, d, b, blue);
    }
  }
}

function build(out, level) {
  foundations(out, level);
  decksAndFrames(out, level);
  shrine(out, level);
  for (const side of [-1, 1]) portal(out, side, level);
  roof(
    out,
    {
      u0: -7.06,
      u1: 7.12,
      v0: deckNorth - 0.16,
      v1: deckSouth + 0.16,
      eave: 3.11,
      rise: 1.08,
      hip: 1.55,
    },
    level,
  );
  roof(
    out,
    {
      u0: -deckSouth - 0.2,
      u1: -deckNorth + 0.23,
      v0: -halfLength - 0.18,
      v1: -6.42,
      eave: 3.105,
      rise: 0.71,
      hip: 1.1,
      rotate: true,
    },
    level,
  );
  roof(
    out,
    {
      u0: -deckSouth - 0.22,
      u1: -deckNorth + 0.26,
      v0: 6.42,
      v1: halfLength + 0.19,
      eave: 3.105,
      rise: 0.75,
      hip: 1.14,
      rotate: true,
    },
    level,
  );
  roof(
    out,
    {
      u0: site.bridge.shrineWest - 0.12,
      u1: site.bridge.shrineEast + 0.14,
      v0: site.bridge.shrineNorth - 0.19,
      v1: deckNorth + 0.57,
      eave: 3.35,
      rise: 1.02,
      hip: 1.68,
    },
    level,
  );
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
