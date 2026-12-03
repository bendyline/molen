import { readFileSync } from 'node:fs';
import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  band: { slot: 'trim', graph: 'brick_stack', roughness: 0.94 },
  tile: { slot: 'trim', graph: 'brick_longformat', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.93 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
};
const C = palette({
  brick: 'bc987f',
  buff: 'bea188',
  warm: 'c7a789',
  deep: 'a6816c',
  joint: 'af8e78',
  sand: 'cdb296',
  bright: 'd5bda2',
  dark: '8b6956',
  clay: 'ae8268',
  rim: 'a2775e',
  foot: '9c7f6f',
  ground: 'b39a82',
  step: 'c3ad95',
  wood: '77583f',
  oak: '98775a',
  shadow: '5e4f42',
  iron: '637177',
  cap: 'c3a993',
  brick2: 'c19c82',
});
const { shell, walls, turrets, gate } = JSON.parse(
  readFileSync(new URL('../hulbuk-plan.json', import.meta.url), 'utf8'),
);
const UP = [0, 1, 0];
const sign = areaSign(shell);
const H = 6.46;
const GH = 9.9;
const G = gate.threshold;
const center = gate.center;
const [tx, tz] = gate.axis;
const [nx, nz] = gate.normal;
const n = [nx, 0, nz];
const p = (u, y, d = 0) => [center[0] + u * tx + d * nx, y, center[1] + u * tz + d * nz];
const portal = { p, normal: n };
const shade = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const fraction = (a, b) => ((a * 177 + b * 337 + a * b * 67 + 198) % 2357) / 2357;
const mirrored = (u) => u.map((v) => -v);
const W = 5.18;
const OPEN = gate.opening * 0.5;
const portalBase = G - 1.37;
const spring = G + 3.12;
const crest = G + 5.34;
const reveal = 3.38;

function plane(out, slot, wall, corners, target, color) {
  face(
    out,
    slot,
    corners.map((v) => wall.p(...v)),
    target,
    color,
  );
}
function wrap(out, slot, w, a, b, bottom, top, inboard, outboard, color) {
  panel(out, slot, w, a, b, bottom, top, outboard, color);
  plane(
    out,
    slot,
    w,
    [
      [a, bottom, inboard],
      [b, bottom, inboard],
      [b, top, inboard],
      [a, top, inboard],
    ],
    mirrored(w.normal),
    color,
  );
  plane(
    out,
    slot,
    w,
    [
      [a, top, inboard],
      [b, top, inboard],
      [b, top, outboard],
      [a, top, outboard],
    ],
    UP,
    color,
  );
  const left = [w.normal[2], 0, -w.normal[0]];
  for (const [x, d] of [
    [a, left],
    [b, mirrored(left)],
  ])
    plane(
      out,
      slot,
      w,
      [
        [x, bottom, inboard],
        [x, bottom, outboard],
        [x, top, outboard],
        [x, top, inboard],
      ],
      d,
      color,
    );
}

function merlon(out, w, x, y, width, depth, lod, color) {
  const h = 0.59;
  const end = lod === 0 ? 0.54 : 0.38;
  const q = (s, k, d) => w.p(s + x, y + k, d);
  const d = depth;
  const l = -width / 2;
  const r = width / 2;
  const a = l * end;
  const b = r * end;
  face(out, 'band', [q(l, 0, 0), q(r, 0, 0), q(b, h, 0), q(a, h, 0)], w.normal, color);
  face(out, 'band', [q(r, 0, d), q(l, 0, d), q(a, h, d), q(b, h, d)], mirrored(w.normal), color);
  face(out, 'band', [q(a, h, 0), q(b, h, 0), q(b, h, d), q(a, h, d)], UP, C.cap);
  const side = [w.normal[2], 0, -w.normal[0]];
  face(out, 'band', [q(l, 0, d), q(l, 0, 0), q(a, h, 0), q(a, h, d)], side, color);
  face(out, 'band', [q(r, 0, 0), q(r, 0, d), q(b, h, d), q(b, h, 0)], mirrored(side), color);
  if (lod < 2) return;
  for (const level of lod === 2 ? [0.25] : [0.185, 0.37, 0.55]) {
    const t = 1 - (level / h) * (1 - end),
      s = width * t * 0.51;
    panel(
      out,
      'tile',
      w,
      x - s,
      x + s,
      y + level - 0.032,
      y + level + 0.022,
      0.027,
      shade(C.rim, C.clay, level),
    );
  }
}

const curtainHeight = (i) => H + (i === 6 ? -0.37 : i === 12 ? 0.21 : 0);
const curtainDepth = (i) => (i === 0 ? -2.1 : -1.65);
function segmentCurtain(out, record, lod) {
  const points = record.division;
  const long = [0, 1, 2, 3, 4, 5, 6, 12, 13, 14].includes(record.i);
  const height = curtainHeight(record.i);
  const depth = curtainDepth(record.i);
  const view = [6, 7, 8, 9, 10, 12, 13, 14].includes(record.i);
  const baseColor = shade(view ? C.brick : C.buff, C.brick2, fraction(record.i, 6) * 0.35);
  const intervals =
    lod === 0 ? [[points[0], points.at(-1)]] : points.slice(1).map((r, i) => [points[i], r]);
  for (const [a, b] of intervals) {
    const w = edge(a.p, b.p, sign);
    const m = w.length;
    const lowA = a.y - 0.48,
      lowB = b.y - 0.48,
      highA = a.y + height,
      highB = b.y + height;
    const base = (x) => mix(a.y, b.y, x / m);
    const front = [
      [0, lowA, 0],
      [m, lowB, 0],
      [m, highB, 0],
      [0, highA, 0],
    ];
    const back = front.map(([u, y]) => [u, y, depth]);
    plane(out, 'brick', w, front, w.normal, baseColor);
    plane(out, 'brick', w, back, mirrored(w.normal), shade(baseColor, C.deep, 0.34));
    plane(
      out,
      'tile',
      w,
      [
        [0, highA, 0],
        [m, highB, 0],
        [m, highB, depth],
        [0, highA, depth],
      ],
      UP,
      C.cap,
    );
    if (lod > 0) {
      plane(
        out,
        'base',
        w,
        [
          [0, lowA, 0.019],
          [m, lowB, 0.019],
          [m, lowB + 0.91, 0.019],
          [0, lowA + 0.91, 0.019],
        ],
        w.normal,
        C.foot,
      );
      plane(
        out,
        'band',
        w,
        [
          [0, highA - 0.23, 0.02],
          [m, highB - 0.23, 0.02],
          [m, highB - 0.095, 0.02],
          [0, highA - 0.095, 0.02],
        ],
        w.normal,
        C.clay,
      );
    }
    const crenels =
      lod === 0
        ? Math.ceil(m / (view ? 10.5 : 19))
        : Math.floor(m / (lod === 1 ? 4.35 : lod === 2 ? 2.44 : 1.59));
    for (let j = 0; j < crenels; j++) {
      const x = (m * (j + 0.5)) / crenels;
      merlon(
        out,
        w,
        x,
        base(x) + height,
        lod === 0 ? 1.16 : lod === 1 ? 1.01 : 0.74,
        -0.76,
        lod,
        shade(C.rim, C.clay, fraction(j, record.i) * 0.65),
      );
    }
    if (!view || lod < 1 || m < 3.8) continue;
    const slots = Math.floor(m / (lod === 1 ? 4 : 2.12));
    for (let j = 0; j < slots; j++) {
      const x = (m * (j + 0.6)) / (slots + 0.13);
      for (const level of [1.7, 3.82]) {
        const y = base(x) + level;
        const u = 0.129;
        panel(out, 'band', w, x - u - 0.024, x + u + 0.024, y - 0.021, y + 0.805, 0.025, C.dark);
        plane(
          out,
          'timber',
          w,
          [
            [x - u, y, 0.031],
            [x + u, y, 0.031],
            [x + u, y + 0.72, 0.031],
            [x, y + 0.89, 0.031],
            [x - u, y + 0.72, 0.031],
          ],
          w.normal,
          C.shadow,
        );
        if (lod < 3 || !long) continue;
        panel(out, 'tile', w, x - u - 0.045, x - u - 0.02, y - 0.04, y + 0.76, 0.033, C.sand);
        panel(out, 'tile', w, x + u + 0.02, x + u + 0.046, y - 0.04, y + 0.76, 0.033, C.deep);
      }
    }
  }
}

function returnJoin(out, wall, next) {
  const a = wall.division[0].p;
  const b = wall.division.at(-1);
  const [c, d] = [next.division[0].p, next.division.at(-1).p];
  if (Math.hypot(b.p[0] - c[0], b.p[1] - c[1]) > 0.018) return;
  const tangent = [b.p[0] - a[0], b.p[1] - a[1]];
  const onward = [d[0] - c[0], d[1] - c[1]];
  if ((tangent[0] * onward[1] - tangent[1] * onward[0]) * sign >= -0.001) return;
  const front = edge(a, b.p, sign),
    back = edge(c, d, sign);
  const level = b.y + curtainHeight(wall.i);
  const nextLevel = b.y + curtainHeight(next.i);
  const u = front.p(front.length, level, curtainDepth(wall.i));
  const v = back.p(0, nextLevel, curtainDepth(next.i));
  const x = [b.p[0], Math.max(level, nextLevel), b.p[1]];
  const bottom = b.y - 0.49;
  const wallInside = mirrored(front.normal.map((n, i) => n + back.normal[i]));
  face(out, 'tile', [x, u, v], UP, C.cap);
  face(out, 'brick', [u, [u[0], bottom, u[2]], [v[0], bottom, v[2]], v], wallInside, C.deep);
}

function attachedTurretCenter(tower) {
  const [x, z] = tower.p;
  const joins = shell.map((a, i) => {
    const b = shell[(i + 1) % shell.length];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    const point = [a[0] + t * dx, a[1] + t * dz];
    return { point, distance: Math.hypot(x - point[0], z - point[1]) };
  });
  const { point, distance } = joins.reduce((a, b) => (a.distance <= b.distance ? a : b));
  const radius = tower.radius * (tower.round ? 0.92 : 0.58);
  const maxDistance = radius - 0.13;
  if (distance <= maxDistance) return tower.p;
  return point.map((p, i) => mix(p, tower.p[i], maxDistance / distance));
}

function turret(out, tower, lod, i) {
  if (lod === 0 && i >= 5) return;
  const r = tower.radius;
  const c = attachedTurretCenter(tower);
  const height = H + tower.crest;
  const radius = tower.round ? r : r * 0.84;
  const count = tower.round ? [8, 12, 18, 24][lod] : 4;
  const points = Array.from({ length: count }, (_, j) => {
    const a = (2 * Math.PI * j) / count + (tower.round ? 0 : Math.PI * 0.25);
    return [c[0] + radius * Math.cos(a), c[1] + radius * Math.sin(a)];
  });
  for (let j = 0; j < count; j++) {
    const w = edge(points[j], points[(j + 1) % count], 1),
      m = w.length;
    const color = shade(C.brick, C.deep, ((j + i) % 4) * 0.09);
    panel(out, 'brick', w, 0, m, tower.y - 0.48, tower.y + height, 0, color);
    if (lod > 0) panel(out, 'base', w, 0, m, tower.y - 0.5, tower.y + 0.35, 0.013, C.foot);
    if (lod > 1)
      panel(out, 'band', w, 0, m, tower.y + height - 0.14, tower.y + height - 0.028, 0.019, C.clay);
    if ((tower.round && j % (lod > 1 ? 2 : 4) === 0) || (!tower.round && lod > 1))
      merlon(
        out,
        w,
        m * 0.5,
        tower.y + height,
        tower.round ? m * 0.79 : 0.61,
        -0.56,
        lod,
        shade(C.rim, C.clay, 0.53),
      );
  }
  cap(out, 'tile', points, tower.y + height, C.cap);
}

const curve = (u) => spring + (crest - spring) * Math.sqrt(1 - u * u) * (1 - 0.257 * Math.abs(u));
function passage(out, lod) {
  const pts = [6, 10, 18, 26][lod];
  const width = OPEN + 0.49;
  const at = (j) => (j * 2) / pts - 1;
  for (const d of [0, -reveal]) {
    const faceDirection = d === 0 ? n : mirrored(n);
    for (const [l, r] of [
      [-W, -width],
      [width, W],
    ]) {
      plane(
        out,
        'brick',
        portal,
        [
          [l, portalBase, d],
          [r, portalBase, d],
          [r, G + GH, d],
          [l, G + GH, d],
        ],
        faceDirection,
        C.buff,
      );
    }
    for (const s of [-1, 1]) {
      const r = [s * OPEN, s * width].sort((a, b) => a - b);
      plane(
        out,
        'tile',
        portal,
        [
          [r[0], portalBase, d],
          [r[1], portalBase, d],
          [r[1], spring, d],
          [r[0], spring, d],
        ],
        faceDirection,
        C.bright,
      );
    }
    for (let j = 0; j < pts; j++) {
      const a = at(j),
        b = at(j + 1),
        y = curve(a),
        z = curve(b);
      const capY = G + GH;
      const Y = y + 0.48 * Math.sqrt(1 - a * a),
        Z = z + 0.48 * Math.sqrt(1 - b * b);
      plane(
        out,
        'brick',
        portal,
        [
          [a * width, Y, d],
          [b * width, Z, d],
          [b * width, capY, d],
          [a * width, capY, d],
        ],
        faceDirection,
        C.buff,
      );
      plane(
        out,
        'tile',
        portal,
        [
          [a * OPEN, y, d],
          [b * OPEN, z, d],
          [b * width, Z, d],
          [a * width, Y, d],
        ],
        faceDirection,
        shade(C.bright, C.sand, fraction(j, 9) * 0.37),
      );
      if (d === 0)
        plane(
          out,
          'band',
          portal,
          [
            [a * OPEN, y, 0],
            [b * OPEN, z, 0],
            [b * OPEN, z, -reveal],
            [a * OPEN, y, -reveal],
          ],
          [0, -1, 0],
          shade(C.ground, C.deep, (j % 3) * 0.12),
        );
    }
  }
  for (const s of [-1, 1]) {
    const side = [-s * tx, 0, -s * tz];
    for (const [u, target] of [
      [s * OPEN, side],
      [s * W, mirrored(side)],
    ]) {
      plane(
        out,
        'brick',
        portal,
        [
          [u, portalBase, 0],
          [u, portalBase, -reveal],
          [u, u === s * W ? G + GH : spring, -reveal],
          [u, u === s * W ? G + GH : spring, 0],
        ],
        target,
        C.deep,
      );
    }
  }
  plane(
    out,
    'paving',
    portal,
    [
      [-OPEN, G, 0],
      [OPEN, G, 0],
      [OPEN, G, -reveal],
      [-OPEN, G, -reveal],
    ],
    UP,
    C.step,
  );
  plane(
    out,
    'tile',
    portal,
    [
      [-W, G + GH, 0],
      [W, G + GH, 0],
      [W, G + GH, -reveal],
      [-W, G + GH, -reveal],
    ],
    UP,
    C.cap,
  );
  for (const step of [
    [G + GH - 0.11, G + GH + 0.02, 0, 0.19],
    [G + GH - 0.26, G + GH - 0.155, 0, 0.12],
    [G + GH - 0.41, G + GH - 0.35, 0, 0.055],
  ])
    trimBlock(out, 'band', portal, -W - 0.06, W + 0.06, ...step, C.sand);
}

function ornamentBeam(out, w, slot, a, b, thickness, d, c) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.018) return;
  const u = ((b[1] - a[1]) * thickness) / (2 * L),
    v = (-(b[0] - a[0]) * thickness) / (2 * L);
  plane(
    out,
    slot,
    w,
    [
      [a[0] + u, a[1] + v, d],
      [b[0] + u, b[1] + v, d],
      [b[0] - u, b[1] - v, d],
      [a[0] - u, a[1] - v, d],
    ],
    w.normal,
    c,
  );
}

function banner(out, lod) {
  const b = G - 0.1,
    t = G + GH - 0.62;
  for (const s of [-1, 1]) {
    const [x, y] = [s * 3.56, s * 4.58].sort((a, b) => a - b);
    panel(out, 'band', portal, x, y, b, t, 0.026, C.clay);
    for (const f of [0.06, 0.18, 0.83, 0.95]) {
      const u = mix(x, y, f);
      panel(out, 'tile', portal, u - 0.035, u + 0.035, b - 0.038, t + 0.018, 0.035, C.bright);
    }
    if (lod === 0) continue;
    const count = lod === 1 ? 9 : lod === 2 ? 18 : 26;
    for (let j = 0; j < count; j++) {
      const m = mix(b + 0.16, t - 0.18, (j + 0.5) / count),
        u = mix(x, y, 0.29),
        v = mix(x, y, 0.68);
      const d = shade(C.sand, C.bright, fraction(j, 6) * 0.5);
      const ring = [
        [u, m - 0.12],
        [v, m - 0.068],
        [v + 0.025, m + 0.079],
        [u + 0.11, m + 0.13],
      ];
      for (let i = 1; i < ring.length; i++)
        ornamentBeam(out, portal, 'tile', ring[i - 1], ring[i], lod > 1 ? 0.044 : 0.065, 0.053, d);
      if (lod === 3)
        ornamentBeam(
          out,
          portal,
          'tile',
          [x + 0.52, m - 0.13],
          [x + 0.52, m + 0.11],
          0.054,
          0.051,
          d,
        );
    }
  }
  panel(out, 'band', portal, -4.56, 4.56, t - 0.8, t, 0.042, C.clay);
  for (const h of [t - 0.81, t - 0.66, t - 0.127, t - 0.015])
    panel(out, 'tile', portal, -4.59, 4.59, h - 0.026, h + 0.025, 0.054, C.bright);
  if (lod === 0) return;
  const cols = lod === 1 ? 19 : lod === 2 ? 31 : 40;
  for (let k = 0; k < cols; k++) {
    const x = mix(-4.36, 4.37, (k + 0.5) / cols);
    ornamentBeam(
      out,
      portal,
      'tile',
      [x - 0.044, t - 0.63],
      [x + 0.016, t - 0.19],
      0.045,
      0.063,
      C.bright,
    );
    ornamentBeam(
      out,
      portal,
      'tile',
      [x + 0.012, t - 0.24],
      [x + 0.101, t - 0.31],
      0.042,
      0.063,
      C.sand,
    );
    ornamentBeam(
      out,
      portal,
      'tile',
      [x - 0.047, t - 0.5],
      [x + 0.076, t - 0.48],
      0.045,
      0.064,
      C.bright,
    );
  }
  const top = t - 0.9;
  const cells = lod === 1 ? 7 : lod === 2 ? 10 : 15;
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < cells; col++) {
      const x = mix(-3.29, 3.29, (col + 0.5) / cells),
        y = top - 0.19 - row * (lod === 3 ? 0.3 : 0.34);
      const w = 5.8 / cells;
      if (
        Math.abs(x) < OPEN + 0.38 &&
        y < curve(Math.max(-1, Math.min(1, x / (OPEN + 0.49)))) + 0.67
      )
        continue;
      const color = shade(C.sand, C.clay, ((row + col) % 3) / 4);
      ornamentBeam(out, portal, 'band', [x - w * 0.5, y], [x, y + w * 0.45], 0.075, 0.049, color);
      ornamentBeam(out, portal, 'band', [x, y + w * 0.45], [x + w * 0.5, y], 0.075, 0.049, color);
      ornamentBeam(
        out,
        portal,
        'tile',
        [x + w * 0.5, y],
        [x, y - w * 0.45],
        0.075,
        0.049,
        C.bright,
      );
      ornamentBeam(
        out,
        portal,
        'tile',
        [x, y - w * 0.45],
        [x - w * 0.5, y],
        0.075,
        0.049,
        C.bright,
      );
    }
}

function gateDetail(out, lod) {
  const planeDepth = -1.16;
  const beamY = G + 2.55;
  wrap(
    out,
    'timber',
    portal,
    -OPEN,
    OPEN,
    beamY - 0.105,
    beamY + 0.145,
    planeDepth - 0.19,
    planeDepth + 0.04,
    C.wood,
  );
  for (const x of [-OPEN, OPEN - 0.13])
    wrap(
      out,
      'timber',
      portal,
      x,
      x + 0.131,
      G,
      beamY,
      planeDepth - 0.14,
      planeDepth + 0.034,
      C.wood,
    );
  wrap(
    out,
    'timber',
    portal,
    0.04,
    OPEN - 0.105,
    G + 0.03,
    beamY - 0.12,
    planeDepth - 0.2,
    planeDepth + 0.03,
    C.wood,
  );
  if (lod > 0)
    for (const x of [OPEN - 0.24, 0.84, 0.17])
      panel(
        out,
        'timber',
        portal,
        x - 0.022,
        x + 0.023,
        G + 0.15,
        beamY - 0.26,
        planeDepth + 0.049,
        C.oak,
      );
  if (lod > 0)
    for (const y of [G + 0.23, G + 0.96, G + 1.68, beamY - 0.24])
      panel(
        out,
        'timber',
        portal,
        0.155,
        OPEN - 0.22,
        y - 0.023,
        y + 0.025,
        planeDepth + 0.048,
        C.oak,
      );
  const s = lod === 0 ? 0.69 : lod === 1 ? 0.47 : lod === 2 ? 0.34 : 0.26;
  const top = (x) => curve(x / OPEN) - 0.1;
  for (let j = 1; j < Math.ceil((2 * OPEN) / s); j++) {
    const x = j * s - OPEN;
    if (x > OPEN - 0.1) continue;
    ornamentBeam(out, portal, 'timber', [x, beamY + 0.09], [x, top(x)], 0.048, planeDepth, C.wood);
  }
  for (const d of [-1, 1])
    for (let row = 0; row < Math.ceil((crest - beamY) / s); row++)
      for (let col = 0; col < Math.floor((OPEN * 2) / s); col++) {
        const x = -OPEN + 0.07 + col * s,
          y = beamY + 0.1 + row * s,
          u = x + d * s * 0.94,
          v = y + s * 0.92;
        if (Math.abs(x) >= OPEN - 0.04 || Math.abs(u) >= OPEN - 0.04 || y >= top(x) || v >= top(u))
          continue;
        ornamentBeam(out, portal, 'timber', [x, y], [u, v], 0.044, planeDepth + 0.012, C.wood);
      }
  if (lod === 0) return;
  const y = G + 1.04;
  panel(out, 'metal', portal, 0.247, 0.353, y - 0.035, y + 0.087, planeDepth + 0.053, C.iron);
  for (const side of [-1, 1]) {
    const x = side * (OPEN + 0.199),
      segments = lod === 1 ? 6 : lod === 2 ? 10 : 14;
    for (let i = 0; i < segments; i++) {
      const a = (i * Math.PI) / segments,
        b = ((i + 1) * Math.PI) / segments;
      const q = (u, h) => p(x + 0.23 * Math.cos(u), h, 0.173 * Math.sin(u));
      face(
        out,
        'tile',
        [q(a, G + 0.035), q(b, G + 0.035), q(b, beamY + 0.09), q(a, beamY + 0.09)],
        n,
        shade(C.sand, C.bright, (i / segments) * 0.4),
      );
    }
  }
}

function entranceSteps(out, lod) {
  const count = lod === 0 ? 4 : 7;
  const bottom = Math.min(...gate.stepGrades) - 0.27;
  const ys = gate.stepGrades.at(-1) + 0.06;
  for (let k = 0; k < count; k++) {
    const u = k / count,
      v = (k + 1) / count;
    const hi = mix(ys, G, u + 1 / count);
    const a = 5.4 * (1 - v),
      b = 5.4 * (1 - u);
    const width = k < count * 0.43 ? 1.76 : 2.17;
    wrap(out, 'paving', portal, -width, width, bottom, hi, a, b, C.step);
  }
}

function build(out, lod) {
  for (const [i, wall] of walls.entries()) {
    segmentCurtain(out, wall, lod);
    returnJoin(out, wall, walls[(i + 1) % walls.length]);
  }
  turrets.forEach((t, i) => {
    turret(out, t, lod, i);
  });
  passage(out, lod);
  banner(out, lod);
  gateDetail(out, lod);
  entranceSteps(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
