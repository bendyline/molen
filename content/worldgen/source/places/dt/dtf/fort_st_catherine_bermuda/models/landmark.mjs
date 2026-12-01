import { createRequire } from 'node:module';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../catherine-plan.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  scarp: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
  timber: { slot: 'door', graph: 'wood_board_batten', roughness: 0.93 },
  recess: { slot: 'window', localRef: 'catherine-masonry-recess', roughness: 0.97 },
};
const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default;
const limestone = rgb('aaa498'),
  weathered = rgb('858174'),
  ledge = rgb('beb8aa');
const roof = rgb('929084'),
  earth = rgb('837d67'),
  grass = rgb('65724b');
const iron = rgb('5d605b'),
  timber = rgb('776b54'),
  dark = rgb('373731');
const tint = (c, f) => c.map((v) => v * f);
const shade = (i, j = 1) => ((((i * 509 + j * 379 + 297) % 997) + 997) % 997) / 996;
const mix = (x, y, t) => x + (y - x) * t;
const flat = (x, z, y) => [x, y, z];
const heightOf = (x, z) => {
  const dx = (x + 34) / 27.4,
    dz = (z - 10.0) / 27.0;
  const west = 5.11 * Math.exp(-(dx * dx + dz * dz));
  const east = Math.max(0, Math.min(1, (x - 20) / 47));
  return (
    0.46 +
    0.5 * Math.exp(-(((x - 7) * (x - 7)) / 630 + ((z - 19) * (z - 19)) / 1300)) +
    west -
    0.54 * east
  );
};
const native = (x, z) => {
  const d = plan.outline
    .map(([x0, z0], i) => ({ distance: Math.hypot(x - x0, z - z0), y: plan.rimGrade[i] }))
    .sort((a, b) => a.distance - b.distance);
  const [a, b] = d;
  return mix(a.y, b.y, a.distance / (a.distance + b.distance));
};
const gateFrame = facade(plan.bridge[0], plan.cross);
const bridgePoint = (u, v) =>
  plan.bridge[1].map((q, i) => q + u * plan.approach[i] + v * plan.cross[i]);
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const bridgeCoordinates = (p) => {
  const d = p.map((v, i) => v - plan.bridge[1][i]);
  return [dot(d, plan.approach), dot(d, plan.cross)];
};
const deck = outwardRing(plan.deck);
function inside(x, z, ring) {
  let covered = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [A, B] = ring[j];
    if (b > z !== B > z && x < ((A - a) * (z - b)) / (B - b) + a) covered = !covered;
  }
  return covered;
}

function cap(out, slot, poly, y, c) {
  const rings = Array.isArray(poly[0][0]) ? poly : [poly];
  const points = rings.flat();
  let next = rings[0].length;
  const holes = rings.slice(1).map((ring) => {
    const index = next;
    next += ring.length;
    return index;
  });
  const ids = earcut(points.flat(), holes);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids
      .slice(i, i + 3)
      .map((id) => flat(...points[id], typeof y === 'function' ? y(...points[id]) : y));
    tri(
      out,
      slot,
      p[2],
      p[1],
      p[0],
      tint(c, 0.91 + 0.14 * shade(i, Math.floor(points.length / 2))),
    );
  }
}
function facadeFront(out, slot, F, poly, d, color) {
  const ids = earcut(poly.flat());
  for (let j = 0; j < ids.length; j += 3) {
    const [a, b, c] = ids.slice(j, j + 3).map((i) => F.P(...poly[i], d));
    tri(out, slot, a, b, c, color);
  }
}
function wallPanel(out, slot, F, a, b, lo, LO, hi, HI, d, D, c) {
  quad4(out, slot, F.P(a, lo, d), F.P(b, LO, d), F.P(b, HI, D), F.P(a, hi, D), c);
}

function outerWalls(out, detail) {
  const edgeAt = (p) => Math.max(heightOf(...p), native(...p) + 0.28);
  const deckY = (x, z) => {
    const closest = Math.min(...plan.outline.map((p) => Math.hypot(p[0] - x, p[1] - z)));
    return closest < 6.1 ? edgeAt([x, z]) : heightOf(x, z);
  };
  for (let i = 0; i < deck.length; i++) {
    const a = deck[i],
      b = deck[(i + 1) % deck.length],
      F = wallFace(a, b),
      L = F.length;
    if (L < 0.08) continue;
    const bridge = bridgeCoordinates(a.map((v, k) => (v + b[k]) * 0.5));
    const ditch =
      bridge[0] > -0.2 && bridge[0] < plan.bridgeLength - 0.12 && Math.abs(bridge[1]) < 3.56;
    const shoreline = (a[1] + b[1]) * 0.5 < -9 || (a[0] + b[0]) * 0.5 > 14;
    const yA = deckY(...a),
      yB = deckY(...b);
    const floorA = ditch ? 1.51 : Math.max(-8.57, native(...a) - 1.35);
    const floorB = ditch ? 1.51 : Math.max(-8.57, native(...b) - 1.35);
    const low = (u) => mix(floorA, floorB, u / L),
      hi = (u) => mix(yA, yB, u / L);
    const subdivision = detail === 0 ? 1 : Math.max(1, Math.ceil(L / [0, 13, 8.4, 4.8][detail]));
    for (let j = 0; j < subdivision; j++) {
      const u = (L * j) / subdivision,
        v = (L * (j + 1)) / subdivision;
      const alpha = 0.85 + 0.19 * shade(i + j, i * 13);
      wallPanel(
        out,
        'scarp',
        F,
        u,
        v,
        low(u),
        low(v),
        hi(u),
        hi(v),
        0,
        0,
        tint(shoreline ? weathered : limestone, alpha),
      );
      if (detail > 1 && shoreline) {
        const width = 0.25 + shade(i, j * 23) * 0.59,
          start = mix(u, v, 0.18 + 0.25 * shade(j, i));
        if (v - start > width) {
          const h = Math.max(0.1, (hi(start) - low(start)) * 0.72);
          wallPanel(
            out,
            'scarp',
            F,
            start,
            start + width,
            hi(start) - h,
            hi(start + width) - h * 0.86,
            hi(start) - 0.39,
            hi(start + width) - 0.16,
            0.005,
            0.006,
            tint(weathered, 0.72 + 0.16 * shade(i, j)),
          );
        }
        for (let row = 1; row < 7; row++) {
          const t = row / 7,
            a = mix(low(u), hi(u), t),
            b = mix(low(v), hi(v), t);
          const s = mix(u, v, 0.12 * shade(i, row)),
            e = mix(u, v, 0.88 + 0.12 * shade(row, j));
          wallPanel(
            out,
            'limestone',
            F,
            s,
            e,
            a,
            b,
            a + 0.021,
            b + 0.022,
            0.009,
            0.009,
            tint(ledge, 0.74 + 0.18 * shade(row, i + j)),
          );
        }
      }
    }
    const edge = 0.024;
    const height = ditch && bridge[0] > plan.bridgeLength - 1.1 ? 0 : shoreline ? 0.97 : 0.8;
    if (L <= 0.4 || height === 0) continue;
    const y = (u, y) => hi(u) + y;
    const depth = (u, d) => {
      const pointIn = (value) => {
        const [x, , z] = F.P(u, 0, value);
        return inside(x, z, deck);
      };
      if (pointIn(d)) return d;
      let a = 0,
        b = d;
      for (let k = 0; k < 9; k++) {
        const m = (a + b) * 0.5;
        if (pointIn(m)) a = m;
        else b = m;
      }
      return a;
    };
    const insetA = depth(edge, -0.82),
      insetB = depth(L - edge, -0.82);
    const top = (u, H, d) => F.P(u, y(u, H), d === 0 ? 0 : u === edge ? insetA : insetB);
    // Parapets follow open deck edges and join the fort's thicker limestone masonry.
    quad4(
      out,
      'limestone',
      top(edge, 0, 0),
      top(L - edge, 0, 0),
      top(L - edge, height, 0),
      top(edge, height, 0),
      tint(limestone, 0.91 + 0.12 * shade(i)),
    );
    if (insetA + insetB > -0.007) continue;
    quad4(
      out,
      'limestone',
      top(L - edge, 0, -0.82),
      top(edge, 0, -0.82),
      top(edge, height, -0.82),
      top(L - edge, height, -0.82),
      limestone,
    );
    if (insetB < -0.002)
      tri(
        out,
        'roof',
        top(edge, height, 0),
        top(L - edge, height, 0),
        top(L - edge, height, -0.82),
        ledge,
      );
    if (insetA < -0.002)
      tri(
        out,
        'roof',
        top(edge, height, 0),
        top(L - edge, height, -0.82),
        top(edge, height, -0.82),
        ledge,
      );
    if (detail > 0) {
      for (const u of [edge, L - edge]) {
        if ((u === edge ? insetA : insetB) > -0.002) continue;
        const side = [top(u, 0, 0), top(u, height, 0), top(u, height, -0.82), top(u, 0, -0.82)];
        quad4(out, 'limestone', ...(u === edge ? side : side.reverse()), weathered);
      }
    }
  }
  cap(out, 'roof', deck, deckY, roof);
}

function moatAndBridge(out, detail) {
  const [A, B, C, D] = plan.moat;
  const floorY = 1.46,
    high = plan.bridgeDeckY;
  cap(out, 'earth', plan.moat, floorY, earth);
  for (const [a, b] of [
    [A, B],
    [B, C],
    [D, A],
  ]) {
    const F = wallFace(a, b);
    wallPanel(
      out,
      'scarp',
      F,
      0,
      F.length,
      floorY,
      floorY,
      high - 0.09,
      high - 0.09,
      0,
      0,
      weathered,
    );
  }
  const f = facade(plan.bridge[1], plan.approach);
  // The host supplies the walkable bridge deck. The rail geometry follows that mapped span.
  if (detail === 0) return;
  const L = plan.bridgeLength;
  for (const sign of [-1, 1]) {
    const z = sign * 0.99;
    fbox(
      out,
      'timber',
      f,
      0.055,
      L - 0.07,
      high + 0.965,
      high + 1.105,
      z - 0.062,
      z + 0.062,
      timber,
    );
    fbox(
      out,
      'timber',
      f,
      0.063,
      L - 0.09,
      high + 0.54,
      high + 0.605,
      z - 0.038,
      z + 0.038,
      timber,
    );
    for (let j = 0; j <= 4; j++) {
      const u = 0.14 + ((L - 0.28) * j) / 4;
      fbox(
        out,
        'timber',
        f,
        u - 0.063,
        u + 0.063,
        high + 0.1,
        high + 1.19,
        z - 0.081,
        z + 0.081,
        tint(timber, 0.88 + 0.13 * shade(j)),
      );
    }
  }
}

const archProfile = (base, half, spring, rise, n) => [
  [-half, base],
  ...Array.from({ length: n + 1 }, (_, j) => {
    const a = (1 - j / n) * Math.PI;
    return [half * Math.cos(a), spring + rise * Math.sin(a)];
  }),
  [half, base],
];
function entranceBay(out, detail) {
  const F = gateFrame,
    base = plan.bridgeDeckY + 0.038,
    spring = base + 1.45,
    rise = 1.13,
    r = 1.11;
  const outline = archProfile(base, r, spring, rise, detail > 1 ? 18 : 8);
  const margin = archProfile(base, r + 0.28, spring, rise + 0.25, outline.length - 3);
  facadeFront(
    out,
    'limestone',
    F,
    [
      [-2.72, base - 0.54],
      ...outline,
      [2.72, base - 0.54],
      [2.72, base + 3.55],
      [-2.72, base + 3.55],
    ],
    0,
    limestone,
  );
  for (let i = 1; i < outline.length; i++) {
    const a = outline[i - 1],
      b = outline[i],
      A = margin[i - 1],
      B = margin[i];
    quad4(
      out,
      'limestone',
      F.P(...a, 0.013),
      F.P(...A, 0.013),
      F.P(...B, 0.013),
      F.P(...b, 0.013),
      tint(ledge, 0.92 + 0.18 * shade(i)),
    );
    quad4(
      out,
      'scarp',
      F.P(...a, 0),
      F.P(...a, -4.27),
      F.P(...b, -4.27),
      F.P(...b, 0),
      tint(weathered, 0.87 + 0.17 * shade(i)),
    );
  }
  fbox(out, 'roof', F, -2.83, 2.83, base + 3.46, base + 3.66, -4.38, 0.052, ledge);
  fbox(out, 'scarp', F, -2.68, -1.9, base - 0.61, base + 3.51, -4.32, 0, limestone);
  fbox(out, 'scarp', F, 1.9, 2.68, base - 0.61, base + 3.51, -4.32, 0, limestone);
  fbox(out, 'roof', F, -1.7, 1.7, base - 0.173, base, -5.86, 0.006, ledge);
  if (detail > 0) {
    for (const side of [-1, 1]) {
      fbox(
        out,
        'limestone',
        F,
        side * 1.86 - 0.151,
        side * 1.86 + 0.151,
        base - 0.32,
        base + 3.38,
        -0.18,
        0.176,
        weathered,
      );
      fbox(
        out,
        'limestone',
        F,
        side * 1.86 - 0.24,
        side * 1.86 + 0.24,
        spring - 0.08,
        spring + 0.06,
        -0.27,
        0.2,
        ledge,
      );
      fbox(
        out,
        'iron',
        F,
        side * 2.44 - 0.1,
        side * 2.44 + 0.1,
        base + 1.32,
        base + 1.72,
        0.006,
        0.12,
        iron,
      );
    }
  }
}

function rectangle(x, X, z, Z) {
  return [
    [x, z],
    [x, Z],
    [X, Z],
    [X, z],
  ];
}
function mass(out, slot, ring, y, Y, c) {
  extrude(out, slot, ring, y, Y, c, { top: false });
  cap(out, slot, ring, Y, c);
}
function range(out, detail, { x, X, z, Z, base, top, doors = 3, shadeIndex = 1, glazing = true }) {
  const ring = rectangle(x, X, z, Z);
  extrude(
    out,
    'limestone',
    ring,
    base - 0.63,
    top,
    tint(limestone, 0.86 + 0.15 * shade(shadeIndex)),
    { top: false },
  );
  cap(
    out,
    'roof',
    ring,
    (u, v) => top + 0.032 * (v - z),
    tint(roof, 0.92 + 0.11 * shade(shadeIndex)),
  );
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const a = F.length;
    if (detail > 0) {
      fbox(
        out,
        'limestone',
        F,
        0.008,
        a - 0.008,
        top + 0.03,
        top + 0.42,
        0.0,
        0.14,
        tint(ledge, 0.93 + 0.12 * shade(i)),
      );
      if (i === 0 || i === 2)
        fbox(out, 'scarp', F, 0.42, a - 0.41, base - 0.34, base - 0.22, 0, 0.046, weathered);
    }
    if ((i !== 1 && i !== 3) || !glazing) continue;
    for (let k = 0; k < doors; k++) {
      const u = (a * (k + 1)) / (doors + 1),
        h = k % 3 === 1 ? 2.46 : 1.68,
        y = top - h - 0.72;
      opening(out, F, u, y, k % 3 === 1 ? 1.41 : 1.3, h, {
        glassSlot: 'recess',
        frameSlot: 'limestone',
        glass: dark,
        frame: tint(ledge, 0.86 + 0.16 * shade(k)),
        frameWidth: detail > 0 ? 0.12 : 0,
        frameDepth: detail > 0 ? 0.093 : 0.02,
        d: 0.012,
        head: k % 3 === 1 && detail > 0 ? 'round' : 'flat',
        mullions: detail > 1 && k % 3 !== 1 ? 1 : 0,
        transoms: detail > 1 && k % 3 !== 1 ? 1 : 0,
      });
      if (detail > 1 && k % 3 === 1)
        fbox(out, 'timber', F, u - 0.54, u + 0.54, y + 0.03, y + 0.695, 0.025, 0.047, timber);
    }
  }
  if (detail > 1) {
    for (let i = 0; i < 10; i++) {
      const a = x + 1 + (i * (X - x - 2)) / 10;
      const q = rectangle(a, a + 0.06, z + 0.24, Z - 0.21);
      cap(
        out,
        'roof',
        q,
        (u, v) => top + 0.032 * (v - z) + 0.011,
        tint(roof, 0.74 + 0.18 * shade(i, shadeIndex)),
      );
    }
    const xMid = (x + X) * 0.5;
    mass(
      out,
      'scarp',
      rectangle(xMid - 0.51, xMid + 0.51, z + 1.85, z + 2.75),
      top + 0.001,
      top + 0.57,
      weathered,
    );
  }
}

function curvedTower(out, detail) {
  const ring = [
    [-32.42, 13.15],
    [-31.9, 11.6],
    [-16.1, 11.62],
    [-13.71, 15.47],
    [-15.09, 19.97],
    [-18.42, 24.46],
    [-24.42, 26.22],
    [-29.5, 23.27],
    [-33.2, 19.87],
  ];
  const F = facade([-24.05, 11.62], [-1, 0]);
  const foot = 4.68,
    y = 9.45;
  extrude(out, 'limestone', outwardRing(ring), foot - 0.37, y, limestone, { top: false });
  cap(out, 'roof', ring, y, roof);
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const f = wallFace(b, a),
      L = f.length;
    fbox(
      out,
      'limestone',
      f,
      0.07,
      L - 0.06,
      y - 0.13,
      y + 0.82,
      -0.79,
      0.0,
      tint(ledge, 0.86 + 0.2 * shade(i)),
    );
    if (i > 1 && detail > 0) {
      opening(out, f, L * 0.51, foot + 1.14, 1.08, 1.46, {
        head: 'round',
        glassSlot: 'recess',
        frameSlot: 'limestone',
        glass: dark,
        frame: weathered,
        frameWidth: 0.09,
        frameDepth: 0.061,
        d: 0.018,
        transoms: detail > 1 ? 1 : 0,
      });
    }
  }
  for (let j = -2; j < 3; j++) {
    const u = j * 2.53;
    opening(out, F, u, foot + 0.98, 1.28, 1.91, {
      head: j === 0 ? 'round' : 'flat',
      glassSlot: 'recess',
      frameSlot: 'limestone',
      glass: dark,
      frame: tint(ledge, 0.95),
      frameWidth: detail > 0 ? 0.14 : 0,
      frameDepth: 0.1,
      d: 0.016,
      mullions: detail > 1 ? 1 : 0,
    });
  }
  if (detail > 0) {
    mass(out, 'scarp', rectangle(-27.52, -25.01, 15.2, 17.58), y - 0.024, y + 0.68, weathered);
    mass(out, 'scarp', rectangle(-22.59, -20.2, 14.88, 16.86), y - 0.028, y + 0.65, limestone);
  }
}

function courtAndOutworks(out, detail) {
  const grassRing = [
    [-14.6, 4.11],
    [-9.7, 13.78],
    [6.36, 13.18],
    [5.38, 4.84],
    [-4.2, 3.31],
  ];
  cap(out, 'earth', grassRing, (x, z) => heightOf(x, z) + 0.24, grass);
  if (detail === 0) return;
  for (let i = 0; i < grassRing.length; i++) {
    const a = grassRing[i],
      b = grassRing[(i + 1) % grassRing.length],
      f = wallFace(a, b);
    const low = heightOf(...a) + 0.2,
      LOW = heightOf(...b) + 0.2;
    wallPanel(
      out,
      'scarp',
      f,
      0,
      f.length,
      low,
      LOW,
      low + 0.17,
      LOW + 0.17,
      0,
      0,
      tint(ledge, 0.92),
    );
  }
  for (const [ring, y] of [
    [
      [
        [32, -14],
        [39, -16],
        [51, -11.4],
        [54, -7.68],
        [48, -5.8],
        [40, -9.0],
      ],
      1.35,
    ],
    [
      [
        [7.78, 23.14],
        [15.4, 22.3],
        [14.4, 28.1],
        [10.2, 33.3],
        [4.7, 28.1],
      ],
      2.31,
    ],
    [
      [
        [-51, -19],
        [-39.4, -14.1],
        [-42.1, -8.4],
        [-49.8, -11.97],
      ],
      0.94,
    ],
  ]) {
    const r = outwardRing(ring);
    for (let k = 0; k < r.length - 1; k++) {
      const f = wallFace(r[k], r[k + 1]);
      if (k === 2) continue;
      fbox(
        out,
        'limestone',
        f,
        0.03,
        f.length - 0.03,
        y - 0.3,
        y + 1.1,
        -0.86,
        0,
        tint(limestone, 0.9 + 0.14 * shade(k)),
      );
    }
    cap(out, 'roof', r, y, tint(roof, 0.87));
  }
  if (detail > 1) {
    for (let i = 0; i < 7; i++) {
      const x = -17.8 + i * 0.363,
        z = 7.18;
      const f = facade([x, z], [0, -1]);
      const h = heightOf(x, z) + 0.19 + 0.085 * (7 - i);
      fbox(out, 'limestone', f, -1.25, 1.25, h - 0.15, h, -0.298, 0.02, ledge);
    }
  }
}

function build(out, detail) {
  outerWalls(out, detail);
  moatAndBridge(out, detail);
  entranceBay(out, detail);
  range(out, detail, {
    x: -5.5,
    X: 25.6,
    z: -9.28,
    Z: 1.26,
    base: 1.31,
    top: 5.93,
    doors: 4,
    shadeIndex: 7,
  });
  range(out, detail, {
    x: -32.91,
    X: -20.91,
    z: -2.22,
    Z: 3.48,
    base: 4.39,
    top: 8.67,
    doors: 2,
    shadeIndex: 9,
  });
  if (detail > 0)
    range(out, detail, {
      x: 8.92,
      X: 17.49,
      z: 17.02,
      Z: 24.66,
      base: 1.67,
      top: 4.98,
      doors: 1,
      shadeIndex: 4,
    });
  curvedTower(out, detail);
  courtAndOutworks(out, detail);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
