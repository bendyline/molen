import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const plan = JSON.parse(readFileSync(new URL('../assisi-layout.json', import.meta.url)));
const { outline, east, south } = plan;
const nave = plan.parts.find((part) => part.kind === 'yes').ring;
const belfry = plan.parts.find((part) => part.kind === 'tower').ring;
const white = rgb('eef0ef'),
  pale = rgb('f3f0e8'),
  old = rgb('c4c3b9'),
  stoneTrim = rgb('d7d0bd');
const warm = rgb('b6a284'),
  tanCut = rgb('d3bf9c'),
  inner = rgb('726b60');
const roof = rgb('9d8370'),
  canopy = rgb('5c5856'),
  glass = rgb('4d5151'),
  oak = rgb('5b4939');
const plain = 'palette:#ffffff';
export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.89 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.61 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.94 },
};
const rotate = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];

function face(out, slot, points, color) {
  out[points.length === 3 ? 'addTriangle' : 'addQuad'](
    slot,
    plain,
    points,
    normalFor(...points),
    [],
    color,
  );
}

function top(out, slot, points, color) {
  if (normalFor(...points)[1] < 0) points.reverse();
  face(out, slot, points, color);
}

function frame(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  return {
    length,
    at: (s, y, d = 0) => [a[0] + (s * dx + d * dz) / length, y, a[1] + (s * dz - d * dx) / length],
  };
}

function pane(out, slot, at, left, right, bottom, high, depth, color) {
  if (left >= right || bottom >= high) return;
  face(
    out,
    slot,
    [
      at(left, bottom, depth),
      at(left, high, depth),
      at(right, high, depth),
      at(right, bottom, depth),
    ],
    color,
  );
}

function arch(
  out,
  at,
  {
    u,
    r,
    sill,
    spring,
    top: peak,
    steps,
    pointed = false,
    color = stoneTrim,
    slot = 'limestone',
    depth = 0.47,
    window,
    inset = 0.08,
    tint = window === 'timber' ? oak : glass,
  },
) {
  const radii = (i) => {
    if (pointed) {
      const t = (2 * i) / steps - 1,
        f = 1 - Math.abs(t);
      return [u + r * t, spring + (peak - spring) * f * (1 + 0.66 * (1 - f))];
    }
    const q = (Math.PI * i) / steps;
    return [u - r * Math.cos(q), spring + (peak - spring) * Math.sin(q)];
  };
  for (let i = 0; i < steps; i++) {
    const [l, y] = radii(i),
      [a, b] = radii(i + 1);
    if (!window)
      face(out, slot, [at(l, y), at(l, peak + 0.53), at(a, peak + 0.53), at(a, b)], color);
    if (depth) face(out, 'trim', [at(l, y), at(a, b), at(a, b, -depth), at(l, y, -depth)], inner);
    if (window) {
      const p = [at(l, spring, inset), at(l, y, inset), at(a, b, inset), at(a, spring, inset)];
      if (i === 0) p.splice(1, 1);
      if (i === steps - 1) p.pop();
      face(out, window, p, tint);
      const ridge = inset + 0.037;
      face(
        out,
        'trim',
        [at(l, y, ridge), at(l, y + 0.18, ridge), at(a, b + 0.18, ridge), at(a, b, ridge)],
        color,
      );
    }
  }
  if (window) pane(out, window, at, u - r, u + r, sill, spring, inset, tint);
  else if (depth)
    for (const side of [-1, 1]) {
      const edge = u + side * r,
        v = [at(edge, sill), at(edge, spring), at(edge, spring, -depth), at(edge, sill, -depth)];
      face(out, 'trim', side === -1 ? v : v.reverse(), inner);
    }
}

function ringCap(out, slot, list, y, color) {
  const indices = earcut(list.flat());
  for (let i = 0; i < indices.length; i += 3)
    top(
      out,
      slot,
      indices.slice(i, i + 3).map((k) => [list[k][0], y, list[k][1]]),
      color,
    );
}

function shell(out, ring, bottom, height, color, cap = true) {
  for (let i = 0; i < ring.length; i++) {
    const { at, length } = frame(ring[i], ring[(i + 1) % ring.length]);
    pane(out, 'limestone', at, 0, length, bottom, height, 0, color);
  }
  if (cap) ringCap(out, 'tile', ring, height, roof);
}

function trimRing(loop, tolerance) {
  const ring = loop.slice(0, -1);
  for (let i = 1; i < ring.length - 1; i++) {
    const [a, b] = ring[i - 1],
      [x, z] = ring[i],
      [c, d] = ring[i + 1];
    if (Math.abs((x - a) * (d - b) - (z - b) * (c - a)) < tolerance * Math.hypot(c - a, d - b)) {
      ring.splice(i, 1);
      i--;
    }
  }
  return ring;
}

function footing(out, tier) {
  const ring = trimRing(outline, [1.1, 0.49, 0.14, 0.055][tier]);
  // This survey ring runs opposite to the two archive body-part rings.
  ring.reverse();
  shell(out, ring, -8.63, 5.7, white);
  if (!tier) return;
  const aisle = [
    [-30.71, 5.74, -18.1],
    [20.85, 5.74, -19.41],
    [21.01, 8.92, -10.82],
    [-30.68, 8.92, -10.53],
  ];
  top(out, 'tile', aisle, roof);
  const chapel = [
    [-30.32, -18.1],
    [-31.0, -23.03],
    [-27.02, -27.14],
    [-22.3, -27.64],
    [-18.05, -23.75],
    [-17.93, -19.15],
  ];
  shell(out, chapel, 5.64, 10.08, white, false);
  for (let i = 0; i < chapel.length; i++) {
    const a = chapel[i],
      b = chapel[(i + 1) % chapel.length];
    top(
      out,
      'tile',
      [
        [a[0], 10.08, a[1]],
        [b[0], 10.08, b[1]],
        [-24.64, 13.05, -20.8],
      ],
      roof,
    );
  }
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      { at, length } = frame(a, b);
    if (length > 1.62) pane(out, 'trim', at, 0, length, 5.39, 5.66, 0.09, stoneTrim);
    if (tier >= 2 && a[1] < -16.5 && b[1] < -16.5 && length > 4.2) {
      arch(out, at, {
        u: length * 0.5,
        r: 0.7,
        sill: -0.75,
        spring: 2.9,
        top: 4.06,
        steps: 6,
        window: 'dark',
        depth: 0,
      });
    }
  }
}

function roofGable(out, x1, x2, z1, z2, y, ridge, color) {
  const z = (z1 + z2) * 0.5;
  top(
    out,
    'tile',
    [
      [x1, y, z1],
      [x2, y, z1],
      [x2, ridge, z],
      [x1, ridge, z],
    ],
    color,
  );
  top(
    out,
    'tile',
    [
      [x1, ridge, z],
      [x2, ridge, z],
      [x2, y, z2],
      [x1, y, z2],
    ],
    color,
  );
  face(
    out,
    'limestone',
    [
      [x1, y, z2],
      [x1, ridge, z],
      [x1, y, z1],
    ],
    white,
  );
  face(
    out,
    'limestone',
    [
      [x2, y, z1],
      [x2, ridge, z],
      [x2, y, z2],
    ],
    white,
  );
}

function circularWindow(out, at, u, y, r, tier, decor) {
  const steps = decor ? [10, 12, 24, 32][tier] : [7, 10, 14, 18][tier];
  const on = (r, i, d) => {
    const a = (-Math.PI * 2 * i) / steps;
    return at(u + r * Math.cos(a), y + r * Math.sin(a), d);
  };
  const center = at(u, y, 0.096);
  for (let i = 0; i < steps; i++) {
    face(out, 'dark', [center, on(r, i, 0.096), on(r, i + 1, 0.096)], glass);
    face(
      out,
      'trim',
      [on(r, i, 0.114), on(r + 0.24, i, 0.16), on(r + 0.24, i + 1, 0.16), on(r, i + 1, 0.114)],
      stoneTrim,
    );
    if (!decor || tier === 0) continue;
    const a = on(r * 0.35, i, 0.152),
      b = on(r, i, 0.174);
    if (tier >= 2 || i % 2 === 0)
      beam(out, 'trim', a, b, tier >= 2 ? 0.088 : 0.1, 0.069, i % 3 ? tanCut : stoneTrim);
    if (tier >= 2) {
      face(
        out,
        'trim',
        [
          on(r * 0.36, i, 0.15),
          on(r * 0.29, i, 0.151),
          on(r * 0.29, i + 1, 0.151),
          on(r * 0.36, i + 1, 0.15),
        ],
        tanCut,
      );
      if (tier >= 3)
        face(
          out,
          'trim',
          [
            on(r * 0.78, i, 0.151),
            on(r * 0.735, i, 0.152),
            on(r * 0.735, i + 1, 0.152),
            on(r * 0.78, i + 1, 0.151),
          ],
          stoneTrim,
        );
    }
  }
  if (decor && tier)
    loft(
      out,
      'trim',
      [
        [y - 0.26, 0.16],
        [y + 0.17, 0.17],
        [y + 0.29, 0.048],
      ].map(([h, sz]) => radialRing(h, sz, sz, 6, [center[0], center[2]])),
      tanCut,
    );
}

function upperChurch(out, tier) {
  const y = 21.34,
    x = 39.1,
    a = -11.61,
    b = 8.22,
    mid = (a + b) * 0.5;
  shell(out, nave, 5.66, y, white, false);
  roofGable(out, -31.18, x + 0.058, a - 0.12, b + 0.11, y, 27.82, roof);
  const front = frame([x, a], [x, b]);
  for (const h of [12.17, 21.16])
    pane(out, 'trim', front.at, -0.12, front.length + 0.12, h - 0.3, h, 0.17, stoneTrim);
  circularWindow(out, front.at, front.length * 0.5, 16.66, 2.78, tier, true);
  circularWindow(out, front.at, front.length * 0.5, 23.68, 1.32, tier, false);
  arch(out, front.at, {
    u: front.length * 0.5,
    r: 3.02,
    sill: 3.16,
    spring: 8.18,
    top: 11.86,
    steps: tier >= 2 ? 10 : 6,
    pointed: true,
    window: 'trim',
    depth: 0,
    color: tanCut,
    tint: warm,
  });
  for (const s of [-1, 1]) {
    arch(out, front.at, {
      u: front.length * 0.5 + s * 1.3,
      r: 1.1,
      sill: 3.14,
      spring: 6.87,
      top: 8.44,
      steps: tier >= 2 ? 8 : 4,
      pointed: true,
      window: 'timber',
      depth: 0,
      color: tanCut,
      inset: 0.115,
    });
    if (tier >= 2) {
      const door = front.length * 0.5 + s * 1.3;
      pane(out, 'trim', front.at, door - 1.15, door - 1.01, 3.32, 7.02, 0.2, tanCut);
      pane(out, 'trim', front.at, door + 1.01, door + 1.15, 3.32, 7.02, 0.2, tanCut);
    }
  }
  if (tier) {
    const crossY = 28.26;
    beam(out, 'dark', [x + 0.03, 27.76, mid], [x + 0.03, 28.79, mid], 0.062, 0.092, inner);
    beam(
      out,
      'dark',
      [x + 0.02, crossY, mid - 0.24],
      [x + 0.02, crossY, mid + 0.24],
      0.079,
      0.064,
      inner,
    );
    for (const z of [a + 0.88, b - 0.83]) {
      const c = [35.71, z],
        points = tier >= 2 ? 14 : 8;
      loft(
        out,
        'limestone',
        [
          [18.15, 1.28],
          [22.99, 1.25],
          [23.27, 1.36],
        ].map(([h, r]) => radialRing(h, r, r, points, c)),
        pale,
      );
      loft(
        out,
        'tile',
        [
          [23.25, 1.4],
          [23.77, 0.26],
          [23.88, 0.065],
        ].map(([h, r]) => radialRing(h, r, r, points, c)),
        roof,
      );
    }
    const ornament = [front.at(front.length * 0.5, 9.44, 0.21)[0], mid];
    loft(
      out,
      'trim',
      [
        [9.16, 0.28],
        [9.55, 0.28],
        [9.83, 0.045],
      ].map(([h, r]) => radialRing(h, r, r, 6, ornament)),
      tanCut,
    );
    for (const [p, q] of [
      [nave[1], nave[2]],
      [nave[3], nave[0]],
    ]) {
      const side = frame(p, q),
        count = 6;
      for (let i = 0; i < count; i++) {
        if (q[1] > 0 && i >= 2 && i <= 3) continue;
        arch(out, side.at, {
          u: (side.length * (i + 0.52)) / count,
          r: 1.03,
          sill: 10.5,
          spring: 16.87,
          top: 18.92,
          steps: tier >= 2 ? 8 : 4,
          pointed: true,
          window: 'dark',
          depth: 0,
        });
      }
    }
  }
  const westTip = -39.25,
    westX = -29.92;
  const apse = [
    [westX, 6.62],
    [-35.7, 5.58],
    [westTip, 2.4],
    [westTip, -3.2],
    [-35.94, -6.25],
    [westX, -7.35],
  ];
  shell(out, apse, 4.95, 20.61, white, false);
  for (let i = 0; i < apse.length - 1; i++) {
    const a = apse[i],
      b = apse[i + 1];
    top(
      out,
      'tile',
      [
        [a[0], 20.59, a[1]],
        [b[0], 20.59, b[1]],
        [westX, 25.38, -0.45],
      ],
      roof,
    );
    if (tier && i !== 0) {
      const side = frame(a, b);
      arch(out, side.at, {
        u: side.length * 0.5,
        r: 0.77,
        sill: 10.73,
        spring: 16.01,
        top: 18.58,
        steps: tier >= 2 ? 8 : 4,
        window: 'dark',
        depth: 0,
      });
    }
  }
}

function tower(out, tier) {
  const bands = [
    [-0.5, 13.75],
    [13.75, 27.2],
    [27.2, 36.81],
  ];
  for (const [lo, hi] of bands) shell(out, belfry, lo, hi, white, false);
  for (let i = 0; i < 4; i++) {
    const a = belfry[i],
      b = belfry[(i + 1) % 4],
      { at, length } = frame(a, b);
    if (tier)
      for (const y of [13.67, 27.11, 36.55, 43.89])
        pane(out, 'trim', at, -0.14, length + 0.14, y, y + 0.26, 0.18, stoneTrim);
    const span = length / 3;
    for (let j = 0; j < 3; j++) {
      const center = span * (j + 0.5),
        r = span * 0.34,
        steps = tier >= 2 ? 8 : 4;
      pane(out, 'limestone', at, j * span, center - r, 36.7, 44.13, 0, white);
      pane(out, 'limestone', at, center + r, (j + 1) * span, 36.7, 44.13, 0, white);
      pane(out, 'limestone', at, center - r, center + r, 36.7, 37.3, 0, white);
      pane(out, 'limestone', at, center - r, center + r, 43.65, 44.13, 0, white);
      arch(out, at, {
        u: center,
        r,
        sill: 37.3,
        spring: 41.36,
        top: 43.12,
        steps,
        depth: 0.83,
        color: white,
      });
    }
    if (tier)
      for (let j = 0; j < 5; j++)
        arch(out, at, {
          u: (length * (j + 1.17)) / 7,
          r: 0.44,
          sill: 32.18,
          spring: 34.52,
          top: 35.07,
          steps: tier >= 2 ? 6 : 4,
          window: 'dark',
          depth: 0,
          color: stoneTrim,
        });
  }
  ringCap(out, 'trim', belfry, 37.28, old);
  const roofFrame = belfry.map((p) => [p[0], 44.14, p[1]]),
    c = belfry.reduce((s, p) => [s[0] + p[0] * 0.25, s[1] + p[1] * 0.25], [0, 0]);
  for (let i = 0; i < 4; i++)
    top(out, 'tile', [roofFrame[i], roofFrame[(i + 1) % 4], [c[0], 45.31, c[1]]], roof);
  if (tier >= 2) {
    for (let i = 0; i < 4; i++) {
      const { at, length } = frame(belfry[i], belfry[(i + 1) % 4]);
      for (const y of [13.36, 26.83, 36.28])
        for (let j = 0; j < 15; j++) {
          const u = (length * (j + 0.5)) / 15;
          pane(out, 'trim', at, u - 0.082, u + 0.082, y, y + 0.24, 0.2, old);
        }
    }
    const place = radialRing(36.96, 1.31, 1.31, 10, c);
    for (let i = 0; i < place.length; i++) {
      const p = place[i];
      if (i % 3 === 0)
        loft(
          out,
          'dark',
          [
            [40.08, 0.53],
            [40.31, 0.5],
            [41.22, 0.24],
            [41.43, 0.11],
          ].map(([y, d]) => radialRing(y, d, d, 8, [p[0], p[2]])),
          warm,
        );
    }
  }
}

function southEntry(out, tier) {
  const x = 27.36,
    z = 21.85,
    w = 5.93,
    l = 4.72;
  const [a, b] = [
      [x + w * 0.5, z],
      [x - w * 0.5, z],
    ],
    front = frame(a, b);
  const entry = frame([17.56, 17.58], [10.62, 17.58]);
  arch(out, entry.at, {
    u: entry.length * 0.5,
    r: 2.13,
    sill: 2.68,
    spring: 6.36,
    top: 8.63,
    steps: tier >= 2 ? 10 : 6,
    pointed: true,
    window: 'timber',
    depth: 0,
    color: tanCut,
  });
  const ring = [[x - w * 0.5, z - l], [x + w * 0.5, z - l], a, b];
  shell(out, ring, 4.95, 8.85, white, false);
  for (let i = 0; i < 4; i++) {
    const s = frame(ring[i], ring[(i + 1) % 4]),
      r = s.length * 0.32,
      u = s.length * 0.5;
    pane(out, 'trim', s.at, 0, u - r, 8.82, 14.1, 0, tanCut);
    pane(out, 'trim', s.at, u + r, s.length, 8.82, 14.1, 0, tanCut);
    pane(out, 'trim', s.at, u - r, u + r, 8.82, 9.53, 0, stoneTrim);
    pane(out, 'trim', s.at, u - r, u + r, 13.59, 14.1, 0, tanCut);
    arch(out, s.at, {
      u,
      r,
      sill: 9.53,
      spring: 11.95,
      top: 13.06,
      steps: tier >= 2 ? 8 : 4,
      color: tanCut,
      slot: 'trim',
    });
    if (tier) pane(out, 'trim', s.at, -0.08, s.length + 0.08, 13.78, 14.15, 0.16, stoneTrim);
  }
  const c = [x, z - l * 0.5],
    rx = w * 0.5,
    rz = l * 0.5,
    sections = [
      [14.1, 1],
      [14.77, 0.94],
      [15.37, 0.77],
      [15.96, 0.43],
      [16.12, 0.22],
      [17.18, 0.085],
    ];
  loft(
    out,
    'slate',
    sections.map(([y, s]) => radialRing(y, s * rx, s * rz, tier >= 2 ? 16 : 10, c)),
    canopy,
  );
  if (tier) pane(out, 'trim', front.at, 0, front.length, 9.14, 9.4, 0.17, old);
}

function build(raw, tier) {
  const wrap = (method) => (slot, ref, points, n, uv, color) =>
    raw[method](slot, ref, points.map(rotate), rotate(n), uv, color);
  const out = {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
  footing(out, tier);
  upperChurch(out, tier);
  tower(out, tier);
  southEntry(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
