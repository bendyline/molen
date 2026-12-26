/** Central Strip landmarks. Coordinates place the principal mass and geometry is in meters. */
import earcut from 'earcut';
import { beam, loft, normalFor } from './authored-structure-mesh.mjs';
import { block, color, pavilion, ringTower } from './las-vegas-geometry.mjs';
import { quad, tube } from './structure-mesh.mjs';

const east = Math.PI / 2;
const west = -east;
const limestone = '#e1d4b6';
const capstone = '#eee1c4';
const roofTile = '#976352';
const blueGlass = '#71868b';
const aqua = '#4e8a92';

function reference(url, facts, license = 'Copyrighted reference page. Observed facts only.') {
  return { url, license, facts, accessed: '2026-11-30' };
}

const vegasHeights = 'https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Las_Vegas';

function plane(out, surface, points, hex) {
  quad(out, surface, points, normalFor(...points.slice(0, 3)), color(hex));
}

function frontPanel(out, x, y, z, width, height, hex, surface = 'glass') {
  plane(
    out,
    surface,
    [
      [x - width / 2, y, z],
      [x + width / 2, y, z],
      [x + width / 2, y + height, z],
      [x - width / 2, y + height, z],
    ],
    hex,
  );
}

/** A masonry arcade with actual gaps, bounded by continuous rails and solid piers. */
function arcade(out, x, y, z, bays, pitch, height, { detail, tint = limestone, depth = 1.25 }) {
  const width = bays * pitch;
  const spring = height * 0.62;
  const outerTop = y + height;
  block(
    out,
    x,
    z - depth / 2,
    width + 0.7,
    depth + 0.15,
    outerTop - 0.55,
    outerTop + 0.4,
    capstone,
    {
      slot: 'stone',
    },
  );
  for (let i = 0; i <= bays; i++) {
    const px = x - width / 2 + pitch * i;
    if (detail) {
      block(out, px, z - depth / 2, pitch * 0.16, depth, y, outerTop, tint, { slot: 'stone' });
      block(out, px, z - depth / 2, pitch * 0.24, depth + 0.22, y, y + 0.38, capstone, {
        slot: 'stone',
      });
      block(
        out,
        px,
        z - depth / 2,
        pitch * 0.24,
        depth + 0.2,
        y + spring - 0.45,
        y + spring + 0.15,
        capstone,
        {
          slot: 'stone',
        },
      );
    } else frontPanel(out, px, y, z, pitch * 0.16, height, tint, 'stone');
  }
  for (let i = 0; i < bays; i++) {
    const cx = x + (i + 0.5 - bays / 2) * pitch;
    const steps = detail ? 8 : 2;
    const radius = pitch * 0.43;
    const rise = height * 0.26;
    for (let j = 0; j < steps; j++) {
      const a = Math.PI * (1 - j / steps);
      const b = Math.PI * (1 - (j + 1) / steps);
      const xa = cx + radius * Math.cos(a);
      const xb = cx + radius * Math.cos(b);
      const ya = y + spring + rise * Math.sin(a);
      const yb = y + spring + rise * Math.sin(b);
      plane(
        out,
        'stone',
        [
          [xa, ya, z],
          [xb, yb, z],
          [xb, outerTop, z],
          [xa, outerTop, z],
        ],
        tint,
      );
      if (detail) {
        plane(
          out,
          'stone',
          [
            [xb, yb, z - depth],
            [xa, ya, z - depth],
            [xa, outerTop, z - depth],
            [xb, outerTop, z - depth],
          ],
          tint,
        );
        plane(
          out,
          'stone',
          [
            [xa, ya, z - depth],
            [xb, yb, z - depth],
            [xb, yb, z],
            [xa, ya, z],
          ],
          capstone,
        );
      }
    }
  }
}

function cornice(out, x, z, width, depth, y, height = 1.2, angle = 0) {
  block(out, x, z, width + 1.2, depth + 1.2, y, y + height, capstone, { slot: 'stone', angle });
}

/** A cream hotel wing with full-height window channels and real stone strips. */
function stoneWing(out, x, z, width, depth, bottom, top, bays, detail, angle = 0) {
  const at = (u, v) => [
    x + u * Math.cos(angle) + v * Math.sin(angle),
    z - u * Math.sin(angle) + v * Math.cos(angle),
  ];
  block(out, x, z, width, depth, bottom, top, limestone, { slot: 'stone', angle });
  for (const face of [-1, 1]) {
    const strip = (center, span, outset, lower, upper, hex, slot) => {
      const [ax, az] = at(center - span / 2, face * (depth / 2 + outset));
      const [bx, bz] = at(center + span / 2, face * (depth / 2 + outset));
      const points = [
        [ax, lower, az],
        [bx, lower, bz],
        [bx, upper, bz],
        [ax, upper, az],
      ];
      plane(out, slot, face > 0 ? points : points.reverse(), hex);
    };
    if (detail) {
      const [cx, cz] = at(0, (face * depth) / 2);
      block(out, cx, cz, width * 0.91, 0.22, bottom + 3, top - 2.6, blueGlass, {
        slot: 'glass',
        angle,
        floors: Math.floor((top - bottom) / 4.2),
        trim: '#bfb5a2',
      });
    } else strip(0, width * 0.9, 0.12, bottom + 3, top - 2.6, blueGlass, 'glass');
    const columns = detail ? bays : 3;
    for (let i = 1; i < columns; i++) {
      const u = ((i / columns) * 2 - 1) * width * 0.465;
      const sillWidth = Math.max(0.8, (width / columns) * 0.24);
      if (!detail) {
        strip(u, sillWidth, 0.18, bottom + 2, top - 1.15, capstone, 'stone');
        continue;
      }
      const [px, pz] = at(u, (face * (depth + 0.36)) / 2);
      block(out, px, pz, sillWidth, 0.6, bottom + 2, top - 1.15, capstone, {
        slot: 'stone',
        angle,
      });
    }
  }
  cornice(out, x, z, width, depth, top - 0.2, 1.45, angle);
}

function exosphere(out, detail) {
  const segments = detail ? 48 : 24;
  const rows = detail ? 18 : 10;
  const radius = 78.64;
  const centerY = 32.92;
  const minLatitude = Math.asin((2 - centerY) / radius);
  const point = (j, i) => {
    const latitude = minLatitude + ((Math.PI / 2 - minLatitude) * j) / rows;
    const azimuth = (-2 * Math.PI * (i + (j % 2) * 0.5)) / segments;
    return [
      radius * Math.cos(latitude) * Math.cos(azimuth),
      centerY + radius * Math.sin(latitude),
      radius * Math.cos(latitude) * Math.sin(azimuth),
    ];
  };
  const a = color(detail ? '#323a45' : '#36404b');
  const b = color(detail ? '#37404c' : '#36404b');
  const ref = 'palette:#ffffff';
  const triangle = (points, tint) =>
    out.addTriangle(
      'trim',
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tint,
    );
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < segments; i++) {
      const lowLeft = point(j, i);
      const lowRight = point(j, i + 1);
      const highLeft = point(j + 1, i);
      const highRight = point(j + 1, i + 1);
      if (j % 2 === 0) {
        triangle([lowLeft, lowRight, highLeft], a);
        triangle([lowRight, highRight, highLeft], b);
      } else {
        triangle([lowLeft, lowRight, highRight], a);
        triangle([lowLeft, highRight, highLeft], b);
      }
    }
  }
  const apex = [0, centerY + radius, 0];
  for (let i = 0; i < segments; i++)
    triangle([point(rows - 1, i), point(rows - 1, i + 1), apex], i % 2 ? a : b);
}

// Measured grade controls and the northwest bridge terminal, in metres east and south.
const sphereFooting = [
  [74, 0, -2.053],
  [73.0889, 11.5762, -1.94],
  [70.3782, 22.8673, -1.862],
  [65.9345, 33.5953, -1.796],
  [59.8673, 43.4961, -1.63],
  [52.3259, 52.3259, -1.544],
  [43.4961, 59.8673, -1.446],
  [33.5953, 65.9345, -1.328],
  [22.8673, 70.3782, -1.252],
  [11.5762, 73.0889, -1.12],
  [0, 74, -1.023],
  [-11.5762, 73.0889, -0.947],
  [-22.8673, 70.3782, -0.87],
  [-33.5953, 65.9345, -0.87],
  [-43.4961, 59.8673, -0.794],
  [-52.3259, 52.3259, -0.784],
  [-59.8673, 43.4961, -0.776],
  [-65.9345, 33.5953, -0.718],
  [-70.3782, 22.8673, -0.732],
  [-73.0889, 11.5762, -0.794],
  [-74, 0, -0.794],
  [-73.0889, -11.5762, -0.794],
  [-70.3782, -22.8673, -0.87],
  [-65.9345, -33.5953, -0.961],
  [-59.8673, -43.4961, -1.023],
  [-52.3259, -52.3259, -1.099],
  [-43.4961, -59.8673, -1.176],
  [-33.5953, -65.9345, -1.336],
  [-22.8673, -70.3782, -1.489],
  [-11.5762, -73.0889, -1.634],
  [0, -74, -1.745],
  [11.5762, -73.0889, -1.862],
  [22.8673, -70.3782, -1.811],
  [33.5953, -65.9345, -1.861],
  [43.4961, -59.8673, -1.904],
  [52.3259, -52.3259, -2.002],
  [59.8673, -43.4961, -2.075],
  [65.9345, -33.5953, -2.118],
  [70.3782, -22.8673, -2.167],
  [73.0889, -11.5762, -2.167],
];
const sphereLobby = [
  [-58.8991, -23.4287, -0.959],
  [-75.6987, -31.2402, -0.87],
  [-68.1794, -45.3632, -0.947],
  [-52.3196, -35.7863, -1.099],
];
const sphereEntrance = [
  [-59.3118, -24.7813],
  [-78.707, -37.3735],
  [-74.9474, -44.435],
  [-53.6723, -35.3736],
];
const sphereBridgeDeck = 3.46;
const sphereLocal = ([east, south], y) => [south, y, -east];

function sphereShellRing(out, slot, ring, bottom, top, tint, cap = true) {
  const outline = ring.toReversed();
  loft(
    out,
    slot,
    [outline.map((p) => sphereLocal(p, bottom(p))), outline.map((p) => sphereLocal(p, top))],
    color(tint),
    { cap },
  );
}

function sphereVenue(out, detail) {
  const ground = detail ? sphereFooting : sphereFooting.filter((_, i) => i % 2 === 0);
  sphereShellRing(out, 'foundation', ground, (p) => p[2], 5, '#5d6265', false);
  ringTower(
    out,
    0,
    0,
    [
      [5, 74, 74],
      [8, 70, 70, 'trim', '#4a5358'],
    ],
    detail ? 40 : 20,
  );
  exosphere(out, detail);

  // Fit the raised public approach to the native Venetian footway at OSM N11110423531.
  // The interior beyond the exterior vestibule is outside the model's scope.
  const deck = sphereBridgeDeck + 3.311;
  const sill = deck - 0.46;
  const ceiling = deck + 3.2;
  const roof = ceiling + 0.7;
  const outer = -0.22;
  const inner = 12.4;
  const innerSkin = 0.08;
  const openingHalfWidth = 1.65;
  const halfWidth =
    Math.hypot(
      sphereEntrance[1][0] - sphereEntrance[2][0],
      sphereEntrance[1][1] - sphereEntrance[2][1],
    ) /
      2 -
    0.65;
  const endpoint = [-41.1693, 77.2282];
  const [u, v] = [0.865581, -0.500769];
  const point = ([along, across], y) => [
    endpoint[0] + along * u - across * v,
    y,
    endpoint[1] + along * v + across * u,
  ];
  const routeFrame = ([east, south]) => {
    const x = south - endpoint[0];
    const z = -east - endpoint[1];
    return [x * u + z * v, -x * v + z * u];
  };
  const corridor = [
    [outer, -halfWidth],
    [inner, -halfWidth],
    [inner, halfWidth],
    [outer, halfWidth],
  ];
  const boundaries = [
    ([along]) => along - outer,
    ([, across]) => across + halfWidth,
    ([along]) => inner - along,
    ([, across]) => halfWidth - across,
  ];
  const interpolate = (a, b, t) => a.map((value, i) => value + t * (b[i] - value));
  const clip = (polygon, distance, sign) => {
    const result = [];
    for (const [i, a] of polygon.entries()) {
      const b = polygon[(i + 1) % polygon.length];
      const da = distance(a);
      const db = distance(b);
      if (sign * da >= -1e-8) result.push(a);
      if ((da < -1e-8 && db > 1e-8) || (da > 1e-8 && db < -1e-8)) {
        result.push(interpolate(a, b, da / (da - db)));
      }
    }
    return result;
  };
  const horizontal = (slot, polygon, y, direction, tint) => {
    const indices = earcut(polygon.flat());
    for (let i = 0; i < indices.length; i += 3) {
      const pts = indices.slice(i, i + 3).map((j) => point(polygon[j], y));
      if (normalFor(...pts)[1] * direction < 0) pts.reverse();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        pts,
        [0, direction, 0],
        pts.map(([x, , z]) => [x, z]),
        color(tint),
      );
    }
  };
  const edge = (slot, a, b, lo, hi, tint) =>
    plane(out, slot, [point(b, lo), point(a, lo), point(a, hi), point(b, hi)], tint);
  const slab = (slot, polygon, lo, hi, tint) => {
    horizontal(slot, polygon, lo, -1, tint);
    horizontal(slot, polygon, hi, 1, tint);
    for (const [i, a] of polygon.entries()) {
      edge(slot, a, polygon[(i + 1) % polygon.length], lo, hi, tint);
    }
  };

  // Cut the old lobby cap and upper walls only where the raised sleeve passes through them.
  sphereShellRing(out, 'foundation', sphereLobby, (p) => p[2], 0.9, '#909694', false);
  const lobby = sphereLobby.toReversed().map(routeFrame);
  sphereShellRing(out, 'glass', sphereLobby, () => 0.9, sill, '#637d87', false);
  let remainder = lobby;
  for (const boundary of boundaries) {
    const outside = clip(remainder, boundary, -1);
    if (outside.length >= 3) {
      horizontal('wall', outside, 7.8, -1, '#a0a8a9');
      horizontal('wall', outside, 8.5, 1, '#a0a8a9');
    }
    remainder = clip(remainder, boundary, 1);
  }
  for (const [i, a] of lobby.entries()) {
    const b = lobby[(i + 1) % lobby.length];
    const stations = [0, 1];
    for (const boundary of boundaries) {
      const da = boundary(a);
      const db = boundary(b);
      if (da * db < 0) stations.push(da / (da - db));
    }
    stations.sort((a, b) => a - b);
    for (let j = 1; j < stations.length; j++) {
      const lo = stations[j - 1];
      const hi = stations[j];
      const middle = interpolate(a, b, (lo + hi) / 2);
      if (hi - lo < 1e-8 || boundaries.every((distance) => distance(middle) >= 0)) continue;
      const from = interpolate(a, b, lo);
      const to = interpolate(a, b, hi);
      edge('glass', from, to, sill, 7.8, '#637d87');
      edge('wall', from, to, 7.8, 8.5, '#a0a8a9');
    }
  }

  slab('trim', corridor, sill, deck, '#818b92');
  slab('roof', corridor, ceiling, roof, '#959fa2');
  for (const [a, b] of [
    [corridor[0], corridor[1]],
    [corridor[1], corridor[2]],
    [corridor[2], corridor[3]],
  ]) {
    edge('glass', a, b, deck, ceiling, '#526b77');
  }
  // Paired wall faces keep the interior legible with stock front-face rendering.
  const inset = halfWidth - innerSkin;
  const vestibule = inner - innerSkin;
  edge('glass', [vestibule, -inset], [outer, -inset], deck, ceiling, '#637d87');
  edge('glass', [vestibule, inset], [vestibule, -inset], deck, ceiling, '#637d87');
  edge('glass', [outer, inset], [vestibule, inset], deck, ceiling, '#637d87');
  for (const across of [-1, 1]) {
    const side = across * halfWidth;
    const opening = across * openingHalfWidth;
    const limits = [side, opening].sort((a, b) => a - b);
    slab(
      'trim',
      [
        [outer, limits[0]],
        [outer + 0.18, limits[0]],
        [outer + 0.18, limits[1]],
        [outer, limits[1]],
      ],
      deck,
      deck + 0.94,
      '#818b92',
    );
  }
  if (detail) {
    for (const across of [-halfWidth, halfWidth]) {
      for (const t of [0.4, 3.5, 6.5, 9.5, 12]) {
        const [x, , z] = point([t, across], 0);
        block(out, x, z, 0.21, 0.21, deck, ceiling, '#afb7b8', { slot: 'trim' });
      }
    }
  }
}

// Independently mapped Palazzo tower, in metres east and south of its site anchor.
const palazzoFooting = [
  [-63.287, 54.804, 0.244],
  [-13.847, 22.571, -0.728],
  [-16.291, 21.213, -0.739],
  [1.128, -11.741, -1.504],
  [4.036, -10.155, -1.529],
  [5.248, -68.816, -1.858],
  [15.61, -68.575, -1.858],
  [15.838, -74.488, -1.858],
  [24.92, -68.585, -1.858],
  [36.159, -68.585, -1.858],
  [34.247, -3.084, -1.464],
  [30.468, 3.971, -1.325],
  [34.287, 6.119, -1.282],
  [32.356, 9.015, -1.225],
  [71.948, 30.984, -0.791],
  [57.435, 57.904, -0.258],
  [18.392, 35.491, -0.763],
  [16.686, 38.173, -0.717],
  [12.552, 36.227, -0.694],
  [9.025, 43.029, -0.584],
  [-45.493, 80.331, 0.397],
  [-52.26, 70.663, 0.299],
  [-56.332, 73.777, 0.406],
  [-59.486, 68.521, 0.386],
  [-55.846, 65.366, 0.306],
];
const palazzoLocal = ([east, south], y) => [south, y, -east];

function palazzoWall(out, a, b, lowA, lowB, top, slot, tint) {
  const points = [
    palazzoLocal(a, lowA),
    palazzoLocal(b, lowB),
    palazzoLocal(b, top),
    palazzoLocal(a, top),
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(tint));
  return normal;
}

function palazzoRibs(out, a, b, normal, detail) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (length < 4.25) return;
  const bays = Math.max(1, Math.round(length / 5.35));
  const at = (u, y, offset) => {
    const [x, , z] = palazzoLocal([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], y);
    return [x + normal[0] * offset, y, z + normal[2] * offset];
  };
  const panel = (left, right, low, high, offset, slot, tint) =>
    quad(
      out,
      slot,
      [
        at(left, low, offset),
        at(right, low, offset),
        at(right, high, offset),
        at(left, high, offset),
      ],
      normal,
      color(tint),
    );
  // The mapped terminal edges and the visible end piers are solid masonry.
  const east = (a[0] + b[0]) / 2;
  const south = (a[1] + b[1]) / 2;
  const terminal = south < -66 || east > 55 || south > 64;
  const jamb = Math.min(0.35, (terminal ? 8.2 : 2.6) / length);
  if (!terminal || length > 26) {
    panel(jamb, 1 - jamb, 22.3, 186.1, 0.031, 'glass', '#617d92');
  }
  for (const [low, high, tint] of [
    [43.8, 47.2, '#d5c0a3'],
    [55.6, 57.1, '#e0cdb0'],
    [61.8, 65.1, '#e4d1b1'],
    [174.8, 176.4, '#d4bda3'],
    [186.6, 188.0, '#e4d0b1'],
  ])
    panel(0.001, 0.999, low, high, 0.19, 'stone', tint);
  if (terminal && length <= 26) return;
  for (let i = 1; i < bays; i += detail ? 1 : 2) {
    const t = jamb + ((1 - 2 * jamb) * i) / bays;
    const width = (i % 3 === 0 ? 1.04 : 0.68) / length;
    panel(t - width, t + width, 22.1, 186.25, 0.124, 'stone', '#d7bfa0');
  }
  if (detail) {
    for (let i = 1; i <= 40; i++) {
      const y = 22.3 + 3.99 * i;
      panel(jamb, 1 - jamb, y, y + 0.22, 0.065, 'trim', '#a7a2a0');
    }
  }
}

function palazzo(out, detail) {
  const ring = palazzoFooting.toReversed();
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    palazzoWall(out, a, b, a[2], b[2], 4.5, 'foundation', '#a59b8a');
    palazzoWall(out, a, b, 4.5, 4.5, 20.9, 'stone', '#d9c4a5');
    const n = palazzoWall(out, a, b, 20.9, 20.9, 188.35, 'stone', '#cdb89a');
    palazzoRibs(out, a, b, n, detail);
    palazzoWall(out, a, b, 188.35, 188.35, 191.3, 'trim', '#cbb198');
  }
  const roof = earcut(ring.flatMap(([e, s]) => [e, s]));
  for (let i = 0; i < roof.length; i += 3) {
    const points = roof.slice(i, i + 3).map((j) => palazzoLocal(ring[j], 191.3));
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      points.map(([x, , z]) => [x, z]),
      color('#b3a38c'),
    );
  }
  // Short terminal crowns distinguish the three wings at their established 195.7 m height.
  block(out, -2, -13.7, 23.5, 15.2, 191.3, 194.0, '#ceb99a', { slot: 'stone', chamfer: 1.8 });
  for (const [x, z, width, depth, height] of [
    [66.8, 49, 10.0, 12.0, 195.7],
    [-63.0, -21.4, 9.4, 22.0, 195.0],
    [41.2, -55, 9.4, 11.5, 194.3],
  ]) {
    block(out, x, z, width, depth, 191.3, height - 0.52, '#cfb99b', {
      slot: 'stone',
      chamfer: 1.1,
    });
    block(out, x, z, width, depth, height - 0.52, height, '#dfc7a7', {
      slot: 'trim',
      chamfer: 1.1,
    });
  }
}

const resortTowers = {
  wynn: {
    height: 187.2,
    sweep: 10.5,
    glass: '#82645a',
    band: '#c7a387',
    roof: '#bb9d7f',
  },
  encore: {
    height: 192,
    sweep: 16.5,
    glass: '#856255',
    band: '#d1aa8b',
    podium: '#e4cca7',
    roof: '#c2a086',
  },
};

// Retained W205501268 shell and fitted corridor voids, in metres east and south.
const wynnGround = [
  [
    [-27.17, -122.987, -1.098],
    [-22.379, -126.34, -1.152],
    [-23.825, -129.231, -1.123],
    [-19.329, -132.314, -1.145],
    [-3.194, -127.341, -1.215],
    [4.214, -115.893, -1.388],
    [9.998, -105.048, -1.48],
    [16.263, -94.445, -1.534],
    [20.862, -84.717, -1.556],
    [17.892, -72.808, -1.632],
    [11.703, -70.341, -1.632],
    [11.483, -70.677, -1.632],
    [9.827, -69.593, -1.632],
    [7.989, -68.86, -1.6],
    [8.137, -68.487, -1.603],
    [7.801, -68.268, -1.596],
    [8.885, -66.611, -1.617],
    [9.618, -64.773, -1.632],
    [9.991, -64.922, -1.632],
    [21.708, -47.013, -1.632],
    [27.37, -35.218, -1.632],
    [30.673, -25.074, -1.554],
    [32.56, -17.056, -1.472],
    [33.743, -8.971, -1.388],
    [33.305, -8.794, -1.385],
    [34.031, -7, -1.349],
    [34.311, -5.085, -1.327],
    [34.779, -5.153, -1.327],
    [34.956, -4.715, -1.327],
    [36.75, -5.441, -1.327],
    [38.665, -5.722, -1.327],
    [38.597, -6.189, -1.333],
    [39.469, -6.542, -1.34],
    [39.851, -2.725, -1.327],
    [41.054, 20.629, -1.175],
    [38.406, 50.731, -1.098],
    [35.517, 68.304, -1.022],
    [33.356, 76.947, -1.022],
    [28.204, 90.997, -0.869],
    [23.169, 89.079, -0.869],
    [21.895, 91.881, -0.869],
    [20.481, 92.083, -0.869],
    [17.694, 91.851, -0.869],
    [14.663, 90.685, -0.869],
    [12.63, 89.262, -0.869],
    [14.158, 86.97, -0.869],
    [7.26, 84.753, -0.822],
    [13.185, 63.422, -0.869],
    [15.119, 53.749, -0.901],
    [16.811, 42.39, -0.935],
    [18.502, 20.895, -1.098],
    [18.502, 9.775, -1.175],
    [17.536, -11.721, -1.404],
    [15.843, -22.846, -1.51],
    [13.668, -33.718, -1.632],
    [11.01, -44.351, -1.632],
    [4.729, -64.645, -1.556],
    [-4.454, -84.943, -1.456],
    [-15.08, -104.022, -1.22],
  ],
  [
    [14.161, -66.584, -1.632],
    [20.019, -68.919, -1.632],
    [21.372, -68.582, -1.632],
    [21.615, -69.556, -1.632],
    [26, -71.304, -1.632],
    [32.387, -50.161, -1.632],
    [34.792, -39.336, -1.632],
    [38.647, -14.762, -1.404],
    [39.013, -11.104, -1.404],
    [37.941, -10.67, -1.404],
    [37.192, -15.789, -1.404],
    [37.368, -15.83, -1.404],
    [36.886, -17.88, -1.404],
    [36.581, -19.963, -1.405],
    [36.402, -19.937, -1.408],
    [35.398, -24.202, -1.485],
    [35.566, -24.257, -1.483],
    [34.914, -26.261, -1.526],
    [34.431, -28.313, -1.55],
    [34.259, -28.273, -1.55],
    [32.105, -34.888, -1.632],
    [32.352, -35.007, -1.632],
    [31.464, -36.858, -1.632],
    [30.828, -38.811, -1.632],
    [30.567, -38.726, -1.632],
    [26.446, -47.311, -1.632],
    [26.674, -47.46, -1.632],
    [25.549, -49.179, -1.632],
    [24.66, -51.032, -1.632],
    [24.414, -50.914, -1.632],
  ],
  [
    [22.927, -74.815, -1.632],
    [23.707, -77.944, -1.632],
    [24.602, -75.483, -1.632],
  ],
];
const wynnShell = [
  [-27.17, -122.987],
  [-22.379, -126.34],
  [-23.825, -129.231],
  [-19.329, -132.314],
  [-3.194, -127.341],
  [4.214, -115.893],
  [9.998, -105.048],
  [16.263, -94.445],
  [22.517, -81.216],
  [25.401, -73.287],
  [32.387, -50.161],
  [34.792, -39.336],
  [38.647, -14.762],
  [39.851, -2.725],
  [41.054, 20.629],
  [38.406, 50.731],
  [35.517, 68.304],
  [33.356, 76.947],
  [28.204, 90.997],
  [23.169, 89.079],
  [21.895, 91.881],
  [20.481, 92.083],
  [17.694, 91.851],
  [14.663, 90.685],
  [12.63, 89.262],
  [14.158, 86.97],
  [7.26, 84.753],
  [13.185, 63.422],
  [15.119, 53.749],
  [16.811, 42.39],
  [18.502, 20.895],
  [18.502, 9.775],
  [17.536, -11.721],
  [15.843, -22.846],
  [13.668, -33.718],
  [11.01, -44.351],
  [4.729, -64.645],
  [-4.454, -84.943],
  [-15.08, -104.022],
];
const wynnLocal = ([east, south], y) => [south, y, -east];

function wynn(out, detail) {
  const design = resortTowers.wynn;
  const outline = wynnShell.toReversed();
  const along = outline.map(([, south]) => south);
  const north = Math.min(...along);
  const span = Math.max(...along) - north;
  const top = ([, south]) =>
    design.height - design.sweep * Math.sin((Math.PI * (south - north)) / (2 * span));
  const soffit = 4.9;
  const face = (a, b, lowA, lowB, highA, highB, slot, tint) => {
    const points = [
      wynnLocal(a, lowA),
      wynnLocal(b, lowB),
      wynnLocal(b, highB),
      wynnLocal(a, highA),
    ];
    const normal = normalFor(...points);
    quad(out, slot, points, normal, color(tint));
    return normal;
  };
  for (const part of wynnGround) {
    const ring = part.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      if (detail) {
        face(a, b, a[2], b[2], 1, 1, 'foundation', '#9f8f7e');
        face(a, b, 1, 1, soffit, soffit, 'stone', '#d5c1a5');
      } else face(a, b, a[2], b[2], soffit, soffit, 'foundation', '#ad9f8b');
    }
  }
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    face(a, b, soffit, soffit, 18.2, 18.2, 'stone', '#d5c0a2');
    const ta = top(a),
      tb = top(b);
    const n = face(a, b, 18.2, 18.2, ta - 1.82, tb - 1.82, 'glass', design.glass);
    face(a, b, ta - 1.82, tb - 1.82, ta, tb, 'trim', design.roof);
    const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (length < 0.45) continue;
    const at = (u, y, offset) => {
      const [x, , z] = wynnLocal([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], y);
      return [x + n[0] * offset, y, z + n[2] * offset];
    };
    const panel = (u, v, y, high, offset, tint) =>
      quad(
        out,
        'trim',
        [at(u, y, offset), at(v, y, offset), at(v, high, offset), at(u, high, offset)],
        n,
        color(tint),
      );
    for (let row = 0; row < 40; row += detail ? 1 : 8) {
      const y = 23 + 3.68 * row;
      panel(0, 1, y, y + (detail ? 0.3 : 0.92), 0.069, design.band);
    }
    if (detail) {
      const bays = Math.round(length / 4.6);
      for (let bay = 1; bay < bays; bay++) {
        const t = bay / bays;
        panel(t - 0.052 / length, t + 0.052 / length, 19.4, 172, 0.043, '#a88774');
      }
    }
  }
  const indices = earcut(outline.flatMap(([e, s]) => [e, s]));
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3).map((j) => outline[j]);
    const roof = triangle.map((p) => wynnLocal(p, top(p)));
    if (normalFor(...roof)[1] < 0) roof.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      roof,
      normalFor(...roof),
      roof.map(([x, , z]) => [x, z]),
      color(design.roof),
    );
    if (detail) {
      const underside = triangle.map((p) => wynnLocal(p, soffit));
      if (normalFor(...underside)[1] > 0) underside.reverse();
      out.addTriangle(
        'stone',
        'palette:#ffffff',
        underside,
        [0, -1, 0],
        underside.map(([x, , z]) => [x, z]),
        color('#b3a18a'),
      );
    }
  }
}

// Retained W27910891 shell in metres east and south of the Encore hotel anchor.
const encoreGround = [
  [-76.225, -34.38, -0.892],
  [-69.516, -38.453, -0.951],
  [-71.467, -41.867, -0.951],
  [-64.17, -47.395, -1.027],
  [-60.282, -43.022, -1.027],
  [-54.042, -48.783, -1.075],
  [-36.006, -24.815, -1.153],
  [-18.128, -5.245, -1.305],
  [-0.969, 9.739, -1.449],
  [12.566, 19.407, -1.637],
  [29.717, 30.035, -1.919],
  [43.264, 37.051, -2.095],
  [53.914, 40.923, -2.171],
  [70.183, 45.875, -2.337],
  [69.247, 51.725, -2.395],
  [71.454, 54.178, -2.439],
  [71.681, 58.943, -2.443],
  [68.284, 64.832, -2.438],
  [64.333, 64.338, -2.35],
  [62.431, 71.235, -2.373],
  [24.585, 57.429, -1.894],
  [1.015, 44.923, -1.65],
  [-16.549, 31.209, -1.485],
  [-32.931, 16.995, -1.332],
  [-46.889, 3.759, -1.179],
  [-63.261, -16.466, -1.027],
];
const encoreLocal = ([east, south], y) => [south, y, -east];

function encore(out, detail) {
  const design = resortTowers.encore;
  const outline = encoreGround.toReversed();
  const axis = ([e, s]) => 0.75 * e + 0.66 * s;
  const along = outline.map(axis);
  const start = Math.min(...along);
  const span = Math.max(...along) - start;
  const top = (point) =>
    design.height - design.sweep * Math.sin((Math.PI * (axis(point) - start)) / (2 * span));
  const face = (a, b, bottomA, bottomB, highA, highB, slot, tint) => {
    const points = [
      encoreLocal(a, bottomA),
      encoreLocal(b, bottomB),
      encoreLocal(b, highB),
      encoreLocal(a, highA),
    ];
    plane(out, slot, points, tint);
    return normalFor(...points);
  };

  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    face(a, b, a[2], b[2], 3.5, 3.5, 'foundation', '#9e8f83');
    face(a, b, 3.5, 3.5, 13.5, 13.5, 'wall', design.podium);
    const ta = top(a);
    const tb = top(b);
    const n = face(a, b, 13.5, 13.5, ta - 2.1, tb - 2.1, 'glass', design.glass);
    face(a, b, ta - 2.1, tb - 2.1, ta, tb, 'trim', design.roof);
    const edgeLength = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const at = (t, y, offset) => {
      const [x, , z] = encoreLocal([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], y);
      return [x + n[0] * offset, y, z + n[2] * offset];
    };
    const panel = (u, v, y, high, offset, tint) =>
      plane(
        out,
        'trim',
        [at(u, y, offset), at(v, y, offset), at(v, high, offset), at(u, high, offset)],
        tint,
      );
    for (let row = 0; row < 43; row += detail ? 1 : 6) {
      const y = 17 + row * 3.58;
      panel(0, 1, y, y + (detail ? 0.32 : 0.75), 0.073, design.band);
    }
    if (detail) {
      const bays = Math.round(edgeLength / 4.1);
      for (let bay = 1; bay < bays; bay++) {
        const t = bay / bays;
        panel(t - 0.06 / edgeLength, t + 0.06 / edgeLength, 14.3, 171.5, 0.043, '#9d7b68');
      }
    }
  }
  const indices = earcut(outline.flatMap(([e, s]) => [e, s]));
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => encoreLocal(outline[j], top(outline[j])));
    if (normalFor(...p)[1] < 0) p.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      p,
      normalFor(...p),
      p.map(([x, , z]) => [x, z]),
      color(design.roof),
    );
  }
}

// Retained casino W33959894, three-wing hotel W27727145 and Sirens’ Cove.
const tiSite = {
  casino: [
    [
      [
        [-66.53997428994626, -92.87028042599559],
        [26.312233606819063, -89.97618563473225],
        [26.312233606819063, -81.05272669531405],
        [40.05918386625126, -80.57037756405771],
        [40.05918386625126, -70.44104579091072],
        [42.71210409235209, -49.458858551457524],
        [40.5415329975076, 68.23432963527739],
        [39.33566016703844, 93.07530993036926],
        [38.129787338431925, 95.9694047216326],
        [38.129787338431925, 103.44581626728177],
        [36.92391450656578, 121.53390871547163],
        [32.82394688623026, 149.51015836559236],
        [32.34159775497392, 162.29241036251187],
        [22.93578968103975, 171.69821843504906],
        [4.847697236109525, 162.05123579874635],
        [10.153537687845528, 159.39831557124853],
        [10.394712253473699, 158.67479187250137],
        [11.841759648639709, 142.75727051869035],
        [17.871123796794564, 143.72196878306568],
        [19.559345760382712, 126.83974916301668],
        [16.906425533350557, 123.70447980798781],
        [7.741792027372867, 121.77508327923715],
        [-1.905190612655133, 121.29273414798081],
        [-8.175729325506836, 114.5398463010788],
        [-7.693380195647478, 111.40457694232464],
        [-12.51687151286751, 106.33991105854511],
        [-18.54623566288501, 106.09873649477959],
        [-21.199155889451504, 88.49299317784607],
        [-38.804899202194065, 85.59889838658273],
        [-61.957657537423074, 90.6635642722249],
        [-46.28131074877456, 93.5576590616256],
        [-48.45188184361905, 109.23400584980845],
        [-55.687118822243065, 110.68105324544013],
        [-64.12822863087058, 110.19870411418378],
        [-74.25756040029228, 114.5398463010788],
        [-84.38689216971397, 122.25743241235614],
        [-92.58682741364464, 131.42206591926515],
        [-114.05136378388852, 119.60451218858361],
        [-123.69834642205387, 113.57514803670347],
        [-134.3100273264572, 108.51048215478659],
        [-137.20412211678922, 106.09873649477959],
        [-130.45123426942155, 94.76353189349174],
        [-113.08666552091017, 95.9694047216326],
        [-102.23381005087867, 84.6342001222074],
        [-119.35720423376188, 84.39302555657923],
        [-119.11602966906503, 78.6048359721899],
        [-126.59244121378288, 77.88131227530539],
        [-125.62774294987321, 50.869760885834694],
        [-119.35720423376188, 51.110935455188155],
        [-118.8748551029712, 44.35804760828614],
        [-99.33971526054665, 45.081571305170655],
        [-99.0985406958498, 40.258079985156655],
        [-106.57495223823935, 27.958177119493484],
        [-116.94545857561752, 17.58767078258097],
        [-106.57495223823935, 7.940688148140907],
        [-104.16320657962933, 10.593608371913433],
        [-96.68679503537714, 3.5995459612458944],
        [-93.06917654536664, 2.3936731293797493],
        [-91.62212914973497, 2.8760222606360912],
        [-90.17508175363764, 3.5995459612458944],
        [-73.05168757075444, 21.928812969475985],
        [-72.81051300512627, -83.46447235532105],
        [-67.26349798729643, -82.98212322033942],
      ],
    ],
  ],
  lower: [
    [
      [
        [-66.53997428994626, -92.87028042599559],
        [26.312233606819063, -89.97618563473225],
        [26.312233606819063, -81.05272669531405],
        [40.05918386625126, -80.57037756405771],
        [40.05918386625126, -70.44104579091072],
        [42.71210409235209, -49.458858551457524],
        [40.5415329975076, 68.23432963527739],
        [39.33566016703844, 93.07530993036926],
        [38.129787338431925, 95.9694047216326],
        [38.129787338431925, 103.44581626728177],
        [36.92391450656578, 121.53390871547163],
        [32.82394688623026, 149.51015836559236],
        [32.34159775497392, 162.29241036251187],
        [22.93578968103975, 171.69821843504906],
        [4.847697236109525, 162.05123579874635],
        [10.153537687845528, 159.39831557124853],
        [10.394712253473699, 158.67479187250137],
        [11.841759648639709, 142.75727051869035],
        [17.871123796794564, 143.72196878306568],
        [19.559345760382712, 126.83974916301668],
        [16.906425533350557, 123.70447980798781],
        [7.741792027372867, 121.77508327923715],
        [-1.905190612655133, 121.29273414798081],
        [-8.175729325506836, 114.5398463010788],
        [-7.693380195647478, 111.40457694232464],
        [-12.51687151286751, 106.33991105854511],
        [-18.54623566288501, 106.09873649477959],
        [-21.199155889451504, 88.49299317784607],
        [-38.804899202194065, 85.59889838658273],
        [-61.957657537423074, 90.6635642722249],
        [-46.28131074877456, 93.5576590616256],
        [-48.45188184361905, 109.23400584980845],
        [-55.687118822243065, 110.68105324544013],
        [-64.12822863087058, 110.19870411418378],
        [-74.25756040029228, 114.5398463010788],
        [-84.38689216971397, 122.25743241235614],
        [-92.58682741364464, 131.42206591926515],
        [-114.05136378388852, 119.60451218858361],
        [-123.69834642205387, 113.57514803670347],
        [-134.3100273264572, 108.51048215478659],
        [-137.20412211678922, 106.09873649477959],
        [-130.45123426942155, 94.76353189349174],
        [-113.08666552091017, 95.9694047216326],
        [-104.9214370467879, 87.44127720617794],
        [-104.69911456608993, 87.53502764983249],
        [-104.4534794325028, 86.95252147581483],
        [-103.60245940674497, 86.06367833800557],
        [-103.38464838839953, 86.13628201078738],
        [-103.23515984331354, 85.68781637552942],
        [-102.8914830694376, 85.36323275576794],
        [-102.91151366171187, 85.34202389335923],
        [-102.23381005087867, 84.6342001222074],
        [-102.88091636771813, 84.62508594874319],
        [-101.77138714945391, 81.29649829395056],
        [-101.57078312273256, 81.30286667574187],
        [-101.54944345743549, 80.63066721789525],
        [-101.33676823733587, 79.9926415575964],
        [-101.52717380091298, 79.92917303640404],
        [-101.08558082504888, 66.01899427622153],
        [-101.04226025228795, 66.01829555730555],
        [-101.05684741084414, 65.11389172744099],
        [-101.02814690257875, 64.20982571575134],
        [-101.07145129398756, 64.20845097316895],
        [-101.29196599088297, 50.5365397750213],
        [-101.09990585980188, 50.475429733348925],
        [-101.30325990637188, 49.8363170151889],
        [-101.31407599436747, 49.1657195599218],
        [-101.5155976219327, 49.16896990875572],
        [-102.85758997647117, 44.951279649202334],
        [-99.33971526054665, 45.081571305170655],
        [-99.0985406958498, 40.258079985156655],
        [-106.57495223823935, 27.958177119493484],
        [-116.94545857561752, 17.58767078258097],
        [-106.57495223823935, 7.940688148140907],
        [-104.16320657962933, 10.593608371913433],
        [-96.68679503537714, 3.5995459612458944],
        [-93.06917654536664, 2.3936731293797493],
        [-91.62212914973497, 2.8760222606360912],
        [-90.17508175363764, 3.5995459612458944],
        [-73.05168757075444, 21.928812969475985],
        [-72.81051300512627, -83.46447235532105],
        [-67.26349798729643, -82.98212322033942],
      ],
    ],
    [
      [
        [-105.90773940003484, 47.8979261037051],
        [-105.09375672599879, 50.4561573664367],
        [-104.85782008933884, 65.08422882933046],
        [-105.32992230526017, 79.95544865272949],
        [-105.81802975620658, 81.41977100556873],
        [-110.96527963750408, 79.24924394749756],
        [-110.33353348639974, 78.74384702651652],
        [-110.65992610478463, 78.3358562536142],
        [-107.70076049739933, 70.82412817441033],
        [-107.21088166287161, 70.81217991014624],
        [-107.23916907296174, 69.65239609716062],
        [-106.81395344884243, 68.57300258993625],
        [-107.26987637809476, 68.39339658747764],
        [-107.46505606642495, 60.39102937083917],
        [-107.23092922965041, 60.35200823138679],
        [-107.50630698532667, 58.69974169690384],
        [-107.51512461629095, 58.33821882758991],
        [-107.16164967383814, 58.0391246456033],
        [-107.53312737944196, 57.60010553885019],
        [-107.54714989959699, 57.02518221284624],
        [-107.78443565635045, 57.03096967033157],
        [-109.13425308365959, 48.93206510439177],
      ],
    ],
    [
      [
        [-125.65204607737321, 51.55024845583469],
        [-125.63384887643471, 51.57009994776388],
        [-125.70947360732765, 53.158219294559],
      ],
    ],
    [
      [
        [-121.68220955599115, 52.95384602316311],
        [-115.26375973613341, 60.53928672161185],
        [-115.07536891042596, 68.2633105708885],
        [-117.54026726504104, 74.52036023939485],
        [-119.1415767406694, 75.80140782014487],
        [-122.90778799873046, 74.21324644648854],
        [-121.89874040171264, 53.023246935221444],
      ],
    ],
    [
      [
        [-115.5846511344372, 82.94474114575758],
        [-111.9011116087626, 84.49804094552094],
        [-117.42895470268657, 84.42018400064195],
        [-116.9557738369092, 84.04163930794698],
        [-115.55012171624712, 83.28474970586254],
        [-115.6884778807246, 83.02780254280354],
      ],
    ],
  ],
  tower: [
    [
      [
        [-34.22258245246485, -88.2879636734724],
        [-29.157916565891355, -88.04678910598159],
        [-29.157916565891355, -82.74094865657389],
        [-21.199155889451504, -82.49977408908308],
        [-23.36972698289901, -5.8062621131539345],
        [29.447502962779254, 48.699189795181155],
        [23.41813881509006, 54.48737937770784],
        [28.482804699335247, 57.86382330209017],
        [24.141662511974573, 62.20496548898518],
        [20.041694891639054, 57.86382330209017],
        [14.012330741155893, 63.410838317126036],
        [-24.575599811039865, 22.169987538829446],
        [-42.663692257832736, 22.652336670085788],
        [-85.11041586706415, 61.24026722274721],
        [-90.6574308858253, 55.21090307459235],
        [-94.75739850709215, 59.06969613023102],
        [-98.13384243054315, 55.45207764208317],
        [-94.03387480834499, 51.5932845864445],
        [-99.33971526054665, 45.081571305170655],
        [-44.11073965439573, -6.7709603775292635],
        [-42.422517692204565, -82.98212322033942],
        [-34.22258245246485, -82.74094865657389],
      ],
    ],
  ],
  crown: [
    [
      [
        [-26.1, -10.7],
        [-26.1, 19.5],
        [-42.300000000000004, 19.5],
        [-42.300000000000004, -10.7],
      ],
    ],
  ],
  cove: [
    [
      [
        [-64.12822863087058, 110.19870411418378],
        [-55.687118822243065, 110.68105324544013],
        [-49.17540553957224, 114.05749716982245],
        [-45.0754379183054, 119.60451218858361],
        [-39.76959746843204, 131.18089135363698],
        [-32.77553505497053, 135.03968440927565],
        [-25.781472640577704, 135.76320810616016],
        [-22.16385415289551, 141.31022312305868],
        [-18.78741022758186, 144.20431791432202],
        [-19.752108491491526, 154.33364968560636],
        [-16.616839135065675, 163.49828319065273],
        [-12.758046080358326, 169.0452982094139],
        [-17.099188267719, 175.3158369231969],
        [-25.781472640577704, 171.21586930379272],
        [-32.77553505497053, 165.91002885252237],
        [-49.657754672225565, 156.5042207799852],
        [-55.92829338600859, 153.61012598872185],
        [-63.645879498682916, 150.4748566299677],
        [-78.35752802202478, 142.03374682180583],
        [-81.2516228123568, 133.8338115774095],
        [-85.83393956860527, 123.94565437547863],
        [-84.38689216971397, 122.25743241235614],
        [-74.25756040029228, 114.5398463010788],
      ],
    ],
  ],
  ship: { centre: [-40, 155], angle: -2.6107963267948966, length: 16, beam: 3.15 },
  ground: -3.45,
  plan: 9.8,
};

function treasureIsland(out, detail) {
  const podium = color('#c7a38c');
  const stucco = color('#bf806e');
  const cream = color('#ebd8c2');
  const reveal = color('#704d49');
  const darkGlass = color('#7895a0');
  const roof = color('#a19385');
  const decking = color('#856b50');
  const wallWater = color('#5c8885');
  const concrete = color('#958578');

  function face(slot, points, direction, tint) {
    if (normalFor(...points.slice(0, 3)).reduce((sum, v, i) => sum + v * direction[i], 0) < 0)
      points.reverse();
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }

  function cap(rings, y, slot, tint, sign = 1) {
    const points = rings.flat(1);
    const holes = [];
    let index = 0;
    for (const ring of rings.slice(0, -1)) {
      index += ring.length;
      holes.push(index);
    }
    const faces = earcut(points.flat(), holes, 2);
    for (let i = 0; i < faces.length; i += 3) {
      const triangle = faces.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
      if (normalFor(...triangle)[1] * sign < 0) triangle.reverse();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        triangle,
        [0, sign, 0],
        triangle.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }

  function walls(rings, base, high, tint, frontage) {
    for (const ring of rings) {
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          span = Math.hypot(dx, dz);
        if (span < 0.001) continue;
        const n = [dz / span, 0, -dx / span];
        const point = (t, y, offset = 0) => [
          a[0] + t * dx + n[0] * offset,
          y,
          a[1] + t * dz + n[2] * offset,
        ];
        const panel = (slot, lo, hi, low, top, offset, coating) =>
          face(
            slot,
            [
              point(lo, low, offset),
              point(hi, low, offset),
              point(hi, top, offset),
              point(lo, top, offset),
            ],
            n,
            coating,
          );
        panel('wall', 0, 1, base, high, 0, tint);
        if (!frontage || span < 2.8) continue;
        const tall = frontage === 'hotel';
        const bays = Math.round(span / (detail ? (tall ? 3.2 : 4.3) : 17));
        if (!bays) continue;
        if (tall || (a[1] + b[1]) * 0.5 > 29) {
          panel('stone', 0.005, 0.995, high - 0.94, high - 0.28, 0.03, cream);
        }
        if (tall && detail) {
          // Pale surrounds divide the tall window stacks at the cove.
          for (let bay = 0; bay < bays; bay++) {
            panel(
              'stone',
              (bay + 0.129) / bays,
              (bay + 0.871) / bays,
              base + 1.8,
              high - 1.25,
              0.012,
              cream,
            );
          }
        }
        const rows = tall ? (detail ? 27 : 1) : detail ? 2 : 1;
        for (let row = 0; row < rows; row++) {
          const bottom = base + (tall ? (detail ? 2.5 : 43.0) + row * 3.09 : 1.0 + row * 2.35);
          if (bottom > high - 2.1) continue;
          const rise = tall ? 2.42 : 1.62;
          if (detail) panel('stone', 0.006, 0.994, bottom - 0.18, bottom + 0.04, 0.018, cream);
          for (let bay = 0; bay < bays; bay++) {
            panel(
              'glass',
              (bay + (tall ? 0.18 : 0.27)) / bays,
              (bay + (tall ? 0.82 : 0.73)) / bays,
              bottom,
              bottom + rise,
              0.031,
              (bay + row) % 7 === 0 ? reveal : darkGlass,
            );
          }
        }
      }
    }
  }

  for (const rings of tiSite.lower) {
    if (detail) {
      walls(rings, tiSite.ground, 3.1, concrete);
      walls(rings, 3.1, tiSite.plan, podium, 'casino');
    } else walls(rings, tiSite.ground, tiSite.plan, podium);
  }
  for (const rings of tiSite.casino) {
    walls(rings, tiSite.plan, 18.2, podium, 'casino');
    cap(rings, tiSite.plan, 'roof', concrete, -1);
    cap(rings, 18.2, 'roof', roof);
  }
  for (const rings of tiSite.tower) {
    walls(rings, 18.1, 107.8, stucco, 'hotel');
    cap(rings, 107.8, 'roof', roof);
  }
  for (const rings of tiSite.crown) {
    walls(rings, 107.8, 115, stucco, 'casino');
    cap(rings, 115, 'roof', roof);
  }
  // The authored low surface appears in the standalone scene. In World Explorer,
  // the retained water surface sits above it and shares the same shoreline.
  for (const rings of tiSite.cove) cap(rings, 0.055, 'glass', wallWater);

  const vessel = tiSite.ship;
  const cos = Math.cos(vessel.angle),
    sin = Math.sin(vessel.angle);
  const shipPoint = (x, y, z) => [
    vessel.centre[0] + x * cos - z * sin,
    y,
    vessel.centre[1] + x * sin + z * cos,
  ];
  const ring = (y, width, length) =>
    [
      [-0.87, 1],
      [0.53, 1],
      [1, 0],
      [0.53, -1],
      [-0.87, -1],
      [-0.98, 0],
    ].map(([x, z]) => shipPoint(x * length, y, z * width));
  const keel = ring(0.09, 1.46, 13.3);
  const hull = ring(2.75, vessel.beam, vessel.length);
  const rail = ring(3.6, vessel.beam, vessel.length);
  loft(out, 'wall', [keel, hull], color('#69503d'));
  loft(out, 'trim', [hull, rail], color('#c1a071'));
  const shipDeck = rail.map(([x, , z]) => [x, z]);
  cap([shipDeck], 3.58, 'roof', decking);
  for (const [along, height] of [
    [-8.2, 13.7],
    [-0.7, 18.0],
    [7.2, 14.7],
  ]) {
    const mastY = height * 0.78;
    tube(
      out,
      'trim',
      shipPoint(along, 3.55, 0),
      shipPoint(along, height, 0),
      0.28,
      decking,
      detail ? 7 : 5,
    );
    tube(
      out,
      'trim',
      shipPoint(along, mastY, -2.8),
      shipPoint(along, mastY, 2.8),
      0.12,
      decking,
      4,
    );
    if (detail) {
      for (const side of [-1, 1]) {
        beam(
          out,
          'trim',
          shipPoint(along, mastY, 0),
          shipPoint(along - 2.1, 3.6, side * 2.81),
          0.095,
          0.095,
          color('#594a3d'),
        );
      }
    }
  }
}

/** A cutout-style dark arch panel on a cylindrical or elliptical stone wall. */
// Retained resort and hotel footprints in the Strip placement frame (+X north, +Z east).
const caesarsResort = {
  foundation: -3.25,
  ceiling: 11.2,
  floors: [
    {
      name: 'casino',
      upper: [
        [
          [
            [-307.666373, 48.308129],
            [-307.425175, 35.765853],
            [-295.606492, 36.007051],
            [-295.365295, 27.565134],
            [-298.742061, 27.323937],
            [-297.777271, -5.23774],
            [-302.601223, -5.478938],
            [-301.154037, -51.306483],
            [-296.330085, -51.065285],
            [-295.124097, -89.8981],
            [-291.506133, -89.656902],
            [-291.023738, -104.852351],
            [-277.75787, -104.611154],
            [-276.551882, -120.771393],
            [-286.923379, -121.253789],
            [-285.958588, -160.086603],
            [-287.888169, -160.086603],
            [-287.164576, -197.231034],
            [-284.270205, -196.989837],
            [-283.064217, -236.063849],
            [-251.708528, -235.340256],
            [-252.914516, -196.266244],
            [-250.261342, -196.025046],
            [-251.46733, -159.121813],
            [-254.120504, -159.121813],
            [-255.326492, -117.394627],
            [-220.835235, -115.947441],
            [-220.594037, -123.424567],
            [-211.18733, -123.424567],
            [-210.946133, -125.836543],
            [-194.303498, -125.836543],
            [-194.303498, -122.700974],
            [-184.896791, -122.459777],
            [-185.137989, -114.741453],
            [-175.731282, -114.982651],
            [-176.93727, -96.89283],
            [-185.137989, -89.415705],
            [-170.90733, -80.973788],
            [-166.806971, -87.968519],
            [-167.771761, -88.692112],
            [-163.430204, -96.89283],
            [-167.530564, -101.716782],
            [-162.947809, -106.540735],
            [-167.771761, -111.364687],
            [-162.224216, -116.188639],
            [-162.465414, -121.736184],
            [-170.183737, -128.972112],
            [-159.81224, -139.584807],
            [-152.81751, -131.14289],
            [-146.787569, -130.419298],
            [-141.963617, -135.484447],
            [-139.069246, -132.348878],
            [-138.828048, -145.855944],
            [-134.968887, -145.855944],
            [-128.938947, -293.710077],
            [-129.180144, -285.991753],
            [-90.831043, -284.993821],
            [-92.518108, -242.576184],
            [-53.685294, -241.611394],
            [-54.167689, -233.169478],
            [-58.02685, -110.882291],
            [35.316623, -107.98792],
            [31.939857, -93.998459],
            [34.351833, -78.561812],
            [47.135306, -36.352231],
            [40.62297, -32.010674],
            [27.839497, -40.45259],
            [15.227421, -33],
            [12, -33],
            [0, -38],
            [-27, -39],
            [-27, 28.995409],
            [-27.394754, 29.253518],
            [-21.606012, 38.177829],
            [-27.394754, 44.931362],
            [-27.394754, 49.514117],
            [-23.535593, 49.996512],
            [-24.500383, 91.4825],
            [-43.796192, 90.276512],
            [-44.037389, 96.306452],
            [-52.479306, 95.582859],
            [-52.720503, 91.241302],
            [-59.232838, 90.51771],
            [-59.474036, 103.301183],
            [-83.111401, 103.059985],
            [-83.111401, 98.236033],
            [-97.100863, 97.753638],
            [-105.783976, 75.32226],
            [-127.250563, 84.005374],
            [-134.727689, 63.744775],
            [-138.828048, 65.191961],
            [-144.616791, 55.785254],
            [-150.646731, 50.237709],
            [-154.74709, 47.343338],
            [-151.611522, 41.554596],
            [-160.777031, 35.765853],
            [-172.354516, 32.389087],
            [-180.314037, 31.906691],
            [-189.961941, 31.906691],
            [-199.12745, 34.07747],
            [-209.981342, 38.901422],
            [-206.604576, 45.654955],
            [-218.905654, 53.614476],
            [-219.388049, 60.850404],
            [-259.185654, 59.162021],
            [-259.185654, 50.961302],
          ],
        ],
        [
          [
            [-247.849366, -295.880855],
            [-244.954995, -387.05355],
            [-247.608169, -295.880855],
            [-128.938947, -293.710077],
          ],
        ],
      ],
      lower: [
        [
          [
            [-307.666373, 48.308129],
            [-307.648442, 47.375727],
            [-304.285943, 48.327378],
            [-301.617183, 38.897759],
            [-305.267221, 37.864729],
            [-304.947758, 35.816413],
            [-295.606492, 36.007051],
            [-295.365295, 27.565134],
            [-298.742061, 27.323937],
            [-297.777271, -5.23774],
            [-301.194431, -5.408598],
            [-300.361861, -33.854734],
            [-299.177788, -45.188005],
            [-298.947947, -45.17512],
            [-298.680292, -49.949755],
            [-298.552136, -51.176388],
            [-296.330085, -51.065285],
            [-295.124097, -89.8981],
            [-291.506133, -89.656902],
            [-291.023738, -104.852351],
            [-277.75787, -104.611154],
            [-277.410493, -109.266],
            [-275.206658, -109.187291],
            [-274.856881, -118.981047],
            [-276.680629, -119.046181],
            [-276.551882, -120.771393],
            [-286.923379, -121.253789],
            [-286.439567, -140.727195],
            [-284.810467, -143.541096],
            [-286.347548, -144.430985],
            [-285.980933, -159.187241],
            [-284.254166, -160.294142],
            [-286.089025, -163.156523],
            [-286.007122, -166.555526],
            [-287.761328, -166.597796],
            [-287.164576, -197.231034],
            [-284.270205, -196.989837],
            [-283.307725, -228.174179],
            [-280.726546, -236.009903],
            [-251.708528, -235.340256],
            [-252.914516, -196.266244],
            [-250.261342, -196.025046],
            [-251.46733, -159.121813],
            [-254.120504, -159.121813],
            [-255.326492, -117.394627],
            [-220.835235, -115.947441],
            [-220.594037, -123.424567],
            [-211.18733, -123.424567],
            [-210.946133, -125.836543],
            [-194.303498, -125.836543],
            [-194.303498, -122.700974],
            [-184.896791, -122.459777],
            [-185.137989, -114.741453],
            [-175.731282, -114.982651],
            [-176.93727, -96.89283],
            [-185.137989, -89.415705],
            [-170.90733, -80.973788],
            [-166.806971, -87.968519],
            [-167.771761, -88.692112],
            [-163.430204, -96.89283],
            [-167.530564, -101.716782],
            [-162.947809, -106.540735],
            [-167.771761, -111.364687],
            [-162.224216, -116.188639],
            [-162.465414, -121.736184],
            [-170.183737, -128.972112],
            [-159.81224, -139.584807],
            [-152.81751, -131.14289],
            [-146.787569, -130.419298],
            [-141.963617, -135.484447],
            [-139.069246, -132.348878],
            [-138.828048, -145.855944],
            [-134.968887, -145.855944],
            [-128.938947, -293.710077],
            [-129.180144, -285.991753],
            [-90.831043, -284.993821],
            [-92.518108, -242.576184],
            [-53.685294, -241.611394],
            [-54.167689, -233.169478],
            [-58.02685, -110.882291],
            [35.316623, -107.98792],
            [31.939857, -93.998459],
            [34.351833, -78.561812],
            [36.936425, -70.02778],
            [34.671402, -69.338425],
            [35.75305, -65.78444],
            [35.65539, -65.755956],
            [37.02739, -61.051956],
            [39.441566, -61.756091],
            [47.135306, -36.352231],
            [40.62297, -32.010674],
            [27.839497, -40.45259],
            [26.201291, -39.484559],
            [23.355819, -41.44869],
            [20.57226, -37.416098],
            [21.554003, -36.738435],
            [15.227421, -33],
            [12, -33],
            [0, -38],
            [-27, -39],
            [-27, 28.995409],
            [-27.394754, 29.253518],
            [-21.606012, 38.177829],
            [-27.394754, 44.931362],
            [-27.394754, 49.514117],
            [-23.535593, 49.996512],
            [-24.459193, 89.71131],
            [-26.699737, 91.34504],
            [-43.796192, 90.276512],
            [-44.037389, 96.306452],
            [-52.479306, 95.582859],
            [-52.720503, 91.241302],
            [-59.232838, 90.51771],
            [-59.45354, 102.214914],
            [-60.303033, 102.297123],
            [-82.396935, 102.064556],
            [-83.111401, 101.618014],
            [-83.111401, 98.236033],
            [-88.838552, 98.038545],
            [-89.679242, 97.513113],
            [-89.982973, 97.999082],
            [-93.540221, 97.876419],
            [-97.220958, 97.443391],
            [-105.783976, 75.32226],
            [-127.012269, 83.908985],
            [-127.972072, 82.050319],
            [-134.727689, 63.744775],
            [-136.989914, 64.543208],
            [-137.264622, 63.16967],
            [-136.747017, 62.910868],
            [-137.695959, 61.012982],
            [-138.112098, 58.932287],
            [-138.679561, 59.04578],
            [-140.459431, 55.486038],
            [-139.948241, 54.936509],
            [-141.417636, 53.56963],
            [-142.31513, 51.774642],
            [-142.986426, 52.11029],
            [-150.836203, 44.808172],
            [-150.551116, 44.162976],
            [-152.415253, 43.339288],
            [-152.523624, 43.238477],
            [-151.611522, 41.554596],
            [-160.777031, 35.765853],
            [-172.354516, 32.389087],
            [-177.867927, 32.05494],
            [-177.771686, 29.552663],
            [-182.668065, 29.36434],
            [-182.765848, 31.906691],
            [-189.961941, 31.906691],
            [-199.12745, 34.07747],
            [-209.981342, 38.901422],
            [-206.807247, 45.249612],
            [-207.336718, 45.812701],
            [-208.806384, 47.079655],
            [-218.905654, 53.614476],
            [-219.228668, 58.459695],
            [-221.396527, 60.765196],
            [-225.137406, 60.606492],
            [-225.06105, 58.239471],
            [-229.958503, 58.081489],
            [-230.033254, 60.398789],
            [-259.185654, 59.162021],
            [-259.185654, 50.961302],
          ],
        ],
        [
          [
            [-247.849366, -295.880855],
            [-244.989997, -385.950989],
            [-244.987061, -385.951635],
            [-247.608169, -295.880855],
            [-128.938947, -293.710077],
          ],
        ],
      ],
      roof: [
        [
          [
            [-307.666373, 48.308129],
            [-307.425175, 35.765853],
            [-295.606492, 36.007051],
            [-268.833558, 36.971841],
            [-268.351163, 27.806332],
            [-265.456792, 27.806332],
            [-264.492001, -10.785285],
            [-259.668049, -10.785285],
            [-258.462061, -49.376902],
            [-263.286013, -49.376902],
            [-262.080025, -87.727321],
            [-265.215594, -87.968519],
            [-264.733199, -104.128758],
            [-291.023738, -104.852351],
            [-277.75787, -104.611154],
            [-276.551882, -120.771393],
            [-286.923379, -121.253789],
            [-255.326492, -119.806603],
            [-254.120504, -159.121813],
            [-255.326492, -117.394627],
            [-220.835235, -115.947441],
            [-220.594037, -123.424567],
            [-211.18733, -123.424567],
            [-210.946133, -125.836543],
            [-194.303498, -125.836543],
            [-194.303498, -122.700974],
            [-184.896791, -122.459777],
            [-185.137989, -114.741453],
            [-175.731282, -114.982651],
            [-176.93727, -96.89283],
            [-185.137989, -89.415705],
            [-170.90733, -80.973788],
            [-166.806971, -87.968519],
            [-167.771761, -88.692112],
            [-163.430204, -96.89283],
            [-167.530564, -101.716782],
            [-162.947809, -106.540735],
            [-167.771761, -111.364687],
            [-162.224216, -116.188639],
            [-162.465414, -121.736184],
            [-170.183737, -128.972112],
            [-159.81224, -139.584807],
            [-152.81751, -131.14289],
            [-146.787569, -130.419298],
            [-141.963617, -135.484447],
            [-139.069246, -132.348878],
            [-138.828048, -145.855944],
            [-134.968887, -145.855944],
            [-128.938947, -293.710077],
            [-129.180144, -285.991753],
            [-90.831043, -284.993821],
            [-92.518108, -242.576184],
            [-53.685294, -241.611394],
            [-54.167689, -233.169478],
            [-58.02685, -110.882291],
            [35.316623, -107.98792],
            [31.939857, -93.998459],
            [34.351833, -78.561812],
            [47.135306, -36.352231],
            [40.62297, -32.010674],
            [27.839497, -40.45259],
            [15.227421, -33],
            [12, -33],
            [0, -38],
            [-27, -39],
            [-27, 28.995409],
            [-27.394754, 29.253518],
            [-21.606012, 38.177829],
            [-27.394754, 44.931362],
            [-27.394754, 49.514117],
            [-23.535593, 49.996512],
            [-24.500383, 91.4825],
            [-43.796192, 90.276512],
            [-44.037389, 96.306452],
            [-52.479306, 95.582859],
            [-52.720503, 91.241302],
            [-59.232838, 90.51771],
            [-59.474036, 103.301183],
            [-83.111401, 103.059985],
            [-83.111401, 98.236033],
            [-97.100863, 97.753638],
            [-105.783976, 75.32226],
            [-127.250563, 84.005374],
            [-134.727689, 63.744775],
            [-138.828048, 65.191961],
            [-144.616791, 55.785254],
            [-150.646731, 50.237709],
            [-154.74709, 47.343338],
            [-151.611522, 41.554596],
            [-160.777031, 35.765853],
            [-172.354516, 32.389087],
            [-180.314037, 31.906691],
            [-189.961941, 31.906691],
            [-199.12745, 34.07747],
            [-209.981342, 38.901422],
            [-206.604576, 45.654955],
            [-218.905654, 53.614476],
            [-219.388049, 60.850404],
            [-259.185654, 59.162021],
            [-259.185654, 50.961302],
          ],
          [
            [-213.116911, -60.471992],
            [-203.951402, -48.894507],
            [-193.09751, -42.864567],
            [-193.338707, -38.52301],
            [-163.189007, -37.799417],
            [-162.947809, -41.899776],
            [-139.792839, -54.442052],
            [-132.074516, -58.542411],
            [-127.732959, -60.230794],
            [-122.909006, -61.436782],
            [-117.843857, -61.919177],
            [-112.055114, -61.436782],
            [-106.748767, -60.471992],
            [-100.960024, -58.301213],
            [-79.975833, -45.276543],
            [-75.634276, -42.623369],
            [-76.357869, -7.649716],
            [-52.720503, -6.926123],
            [-51.99691, -39.4878],
            [-48.620144, -39.970195],
            [-46.690563, -43.588159],
            [-47.655353, -46.964926],
            [-19.194036, -61.919177],
            [-30.047928, -83.144567],
            [-52.238108, -71.567082],
            [-62.850803, -78.079417],
            [-66.951162, -72.049477],
            [-64.539186, -70.361094],
            [-67.770796, -65.109727],
            [-100.960024, -84.109357],
            [-129.180144, -84.591752],
            [-150.646731, -73.979058],
            [-169.94254, -63.848758],
            [-184.896791, -64.089956],
            [-202.745414, -76.149836],
          ],
          [
            [-133.762899, 13.575673],
            [-106.025174, 14.299266],
            [-104.577988, -47.688519],
            [-132.315713, -48.412111],
          ],
          [
            [-132.074516, -93.274866],
            [-102.40721, -92.068878],
            [-95.653677, -255.11846],
            [-125.320983, -256.324448],
          ],
        ],
        [
          [
            [-247.849366, -295.880855],
            [-244.954995, -387.05355],
            [-247.608169, -295.880855],
            [-128.938947, -293.710077],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-307.66637267544866, 48.30812852084639],
            [-307.4251750689, 35.76585300639274],
            [-295.60649237502366, 36.00705061480405],
            [-295.36529476894066, 27.56513440236451],
            [-298.74206125130877, 27.32393679767849],
            [-297.7772708297707, -5.237740011885744],
            [-302.60122294770554, -5.4789376184344105],
            [-301.1540373126045, -51.306482758373],
            [-296.3300851904787, -51.065285155549624],
            [-295.124097162392, -89.89809972047804],
            [-291.50613307300955, -89.65690211579202],
            [-291.0237378603779, -104.85235129296778],
            [-277.7578695314005, -104.61115368828176],
            [-276.55188150005415, -120.77139328978954],
            [-286.9233785578981, -121.25378850102423],
            [-287.16457616491243, -197.2310343943536],
            [-284.2702048928477, -196.98983678966758],
            [-283.0642168628983, -236.0638489630073],
            [-251.70852808048951, -235.3402561433613],
            [-252.91451611183584, -196.26624397188422],
            [-250.2613424458541, -196.0250463634729],
            [-251.46733047580346, -159.12181264720854],
            [-254.12050414085388, -159.12181264720854],
            [-255.3264921712689, -117.39462680369614],
            [-220.83523451257497, -115.94744117185472],
            [-220.5940369074233, -123.4245669543743],
            [-211.1873302711174, -123.4245669543743],
            [-210.9461326659657, -125.83654301613568],
            [-194.30349785275757, -125.83654301613568],
            [-194.30349785275757, -122.70097413659094],
            [-184.89679121691734, -122.45977653190492],
            [-185.13798882393166, -114.74145313911139],
            [-175.7312821894884, -114.98265074566005],
            [-176.93727021757513, -96.89283029548822],
            [-185.13798882393166, -89.41570450924335],
            [-170.90733006922528, -80.97378830052911],
            [-163.4302042829804, -96.89283029548822],
            [-167.53056358499452, -101.71678241714834],
            [-162.9478090708144, -106.54073453508316],
            [-167.77176119200885, -111.36468665674327],
            [-162.2242162534967, -116.1886387746781],
            [-162.46541385911405, -121.73618371412157],
            [-170.18373725237325, -128.97211189381778],
            [-159.812240190804, -139.5848065596074],
            [-152.81750962045044, -131.14289034716785],
            [-146.78756946790963, -130.4192975293845],
            [-141.9636173490435, -135.48444725573063],
            [-139.06924607604742, -132.34887837991118],
            [-138.82804847043008, -145.85594431310892],
            [-134.96888677356765, -145.85594431310892],
            [-129.18014422897252, -285.99175340496004],
            [-90.83104300574843, -284.993821402836],
            [-92.51810811739416, -242.57618432305753],
            [-53.68529354780914, -241.61139390058815],
            [-58.026850457768894, -110.88229144364595],
            [35.316623066551976, -107.98792017064989],
            [31.93985658232122, -93.99845902249217],
            [47.13530576042831, -36.352231185883284],
            [40.6229703980498, -32.01067427918315],
            [27.839497281704094, -40.45259048976004],
            [15.227421068391733, -33],
            [0, -38],
            [-27, -39],
            [-27.394754493609067, 29.25351764447987],
            [-21.606011949479576, 38.1778290681541],
            [-27.394754493609067, 49.51411654986441],
            [-23.535592799074944, 49.9965117610991],
            [-24.50038322154432, 91.4824999962002],
            [-43.7961917030625, 90.27651196531951],
            [-44.03738930867984, 96.30645211599767],
            [-52.47930551832541, 95.58285929821432],
            [-52.72050312533974, 91.24130238965154],
            [-59.2328384858556, 90.51770957186818],
            [-59.47403609333559, 103.30118269100785],
            [-83.11140148201957, 103.05998508445919],
            [-83.11140148201957, 98.23603296466172],
            [-97.10086262971163, 97.75363775156438],
            [-105.78397644776851, 75.32226039469242],
            [-127.25056338077411, 84.00537420995535],
            [-134.72768916701898, 63.7447753045708],
            [-138.82804847043008, 65.19196094200016],
            [-154.74709046632051, 47.34333809651435],
            [-151.61152158677578, 41.55459555238486],
            [-172.35451570525765, 32.38908652402461],
            [-189.9619409427978, 31.906691310927283],
            [-209.98134224116802, 38.90142188593747],
            [-206.60457575693727, 45.65495485439898],
            [-218.90565366484225, 53.61447585374118],
            [-219.38804887561128, 60.850404033437385],
            [-259.1856538676657, 59.16202079132201],
            [-259.1856538676657, 50.96130218729378],
          ],
        ],
      ],
      top: 17,
    },
    {
      name: 'forum',
      upper: [
        [
          [
            [31.939857, -93.998459],
            [43.517342, -97.857621],
            [44.964527, -117.153429],
            [92.480456, -132.590076],
            [103.816743, -154.056663],
            [104.057941, -160.810196],
            [91.03327, -160.810196],
            [93.686444, -239.681813],
            [95.616025, -338.572832],
            [137.584408, -338.331634],
            [162.668959, -337.849239],
            [206.566923, -336.160855],
            [205.119738, -279.961813],
            [218.385606, -279.479418],
            [216.456025, -209.290915],
            [184.859139, -210.014508],
            [184.859139, -203.260975],
            [187.994708, -203.019777],
            [187.029917, -171.664088],
            [193.059857, -171.664088],
            [192.336265, -149.473908],
            [187.029917, -141.031992],
            [203.431354, -90.380495],
            [193.78345, -72.049477],
            [203.672552, -44.070555],
            [201.501774, 12.128488],
            [208.255307, 12.369685],
            [208.014109, 25.635554],
            [222.00357, 25.876751],
            [220.315187, 90.035314],
            [217.179618, 91.000105],
            [216.93842, 103.54238],
            [214.044049, 104.507171],
            [213.802852, 114.155075],
            [217.179618, 114.878668],
            [215.250037, 175.901662],
            [208.014109, 179.760824],
            [209.220097, 182.1728],
            [205.360935, 184.102381],
            [204.154947, 181.931602],
            [193.78345, 187.720345],
            [195.230636, 190.132321],
            [191.612672, 192.061902],
            [187.994708, 185.790764],
            [179.793989, 186.996752],
            [179.793989, 184.825974],
            [171.834468, 186.514357],
            [170.62848, 182.413997],
            [168.940097, 179.278429],
            [166.528121, 176.14286],
            [162.910157, 173.007291],
            [160.015785, 172.0425],
            [160.980576, 170.11292],
            [149.403091, 167.942141],
            [148.920695, 169.871722],
            [145.061534, 170.11292],
            [141.44357, 171.801303],
            [136.37842, 172.766093],
            [129.624887, 179.760824],
            [122.388959, 174.695674],
            [124.800935, 171.07771],
            [123.594947, 168.906932],
            [119.25339, 171.318908],
            [114.429438, 172.766093],
            [112.741055, 174.454476],
            [108.640695, 166.494955],
            [102.369558, 170.354117],
            [101.887162, 169.630524],
            [103.09315, 166.01256],
            [96.339617, 153.470285],
            [100.681174, 150.334716],
            [98.269198, 146.716752],
            [102.610755, 144.304776],
            [102.851953, 142.375195],
            [101.645965, 142.133997],
            [101.645965, 141.8928],
            [96.339617, 142.133997],
            [96.580815, 137.068848],
            [96.339617, 136.82765],
            [96.339617, 135.86286],
            [103.575546, 135.86286],
            [103.575546, 132.003698],
            [99.233989, 132.003698],
            [99.716384, 116.325853],
            [103.334348, 116.325853],
            [103.334348, 113.67268],
            [96.580815, 113.431482],
            [96.580815, 112.466692],
            [97.06321, 112.225494],
            [97.304408, 108.60753],
            [96.822013, 108.60753],
            [96.822013, 107.160344],
            [98.028001, 107.160344],
            [98.028001, 107.401542],
            [103.575546, 107.401542],
            [103.575546, 103.783578],
            [105.746324, 103.783578],
            [117.565007, 93.170883],
            [130.107282, 78.940224],
            [108.640695, 56.26765],
            [118.2886, 47.825733],
            [119.976983, 2.239386],
            [110.087881, 1.998188],
            [102.369558, -5.720135],
            [103.334348, -25.015944],
            [49.788479, -27.186722],
            [34.351833, -78.561812],
          ],
          [
            [136.137222, 152.264297],
            [178.346803, 159.01783],
            [180.758779, 145.751961],
            [165.56333, 142.85759],
            [164.357342, 144.063578],
            [162.668959, 145.028369],
            [157.845007, 145.269566],
            [155.915426, 144.545973],
            [154.227043, 143.098788],
            [153.262252, 140.928009],
            [138.549198, 138.274836],
          ],
        ],
      ],
      lower: [
        [
          [
            [31.939857, -93.998459],
            [40.27434, -96.77662],
            [40.969024, -93.56513],
            [42.042976, -87.937621],
            [42.18064, -87.963892],
            [46.822985, -66.502558],
            [46.148132, -68.816339],
            [46.024579, -68.780303],
            [44.906649, -72.4535],
            [36.917756, -70.022098],
            [34.351833, -78.561812],
          ],
        ],
        [
          [
            [39.404672, -61.74533],
            [47.350707, -64.062924],
            [55.376478, -26.960182],
            [49.788479, -27.186722],
          ],
        ],
        [
          [
            [48.083419, -118.166673],
            [48.564887, -118.323089],
            [49.802102, -112.151402],
            [49.313242, -111.722403],
          ],
        ],
        [
          [
            [49.396169, -111.287862],
            [50.146651, -110.432662],
            [52.027345, -101.05106],
            [51.379433, -100.895562],
          ],
        ],
        [
          [
            [53.330419, -91.285509],
            [53.95496, -91.435399],
            [62.266229, -49.975696],
          ],
        ],
        [
          [
            [60.218809, -119.205356],
            [60.87933, -119.261571],
            [60.625733, -122.241334],
            [83.25508, -129.593],
            [87.314379, -129.448855],
            [87.366933, -130.92883],
            [92.480456, -132.590076],
            [103.816743, -154.056663],
            [104.057941, -160.810196],
            [91.03327, -160.810196],
            [93.686444, -239.681813],
            [95.616025, -338.572832],
            [137.584408, -338.331634],
            [162.668959, -337.849239],
            [206.566923, -336.160855],
            [205.119738, -279.961813],
            [218.385606, -279.479418],
            [216.456025, -209.290915],
            [184.859139, -210.014508],
            [184.859139, -203.260975],
            [187.994708, -203.019777],
            [187.029917, -171.664088],
            [193.042514, -171.664088],
            [192.912264, -167.137885],
            [192.336265, -149.473908],
            [191.149279, -147.585522],
            [190.971777, -147.526965],
            [191.020203, -147.380174],
            [187.029917, -141.031992],
            [203.431354, -90.380495],
            [193.78345, -72.049477],
            [203.672552, -44.070555],
            [201.501774, 12.128488],
            [208.255307, 12.369685],
            [208.014109, 25.635554],
            [222.00357, 25.876751],
            [220.315187, 90.035314],
            [217.179618, 91.000105],
            [216.93842, 103.54238],
            [214.044049, 104.507171],
            [213.867479, 111.569966],
            [206.065804, 110.083933],
            [205.148955, 114.897392],
            [215.027564, 116.779032],
            [215.459737, 114.510122],
            [217.179618, 114.878668],
            [215.250037, 175.901662],
            [208.014109, 179.760824],
            [209.220097, 182.1728],
            [205.360935, 184.102381],
            [204.154947, 181.931602],
            [193.78345, 187.720345],
            [195.230636, 190.132321],
            [194.19296, 190.685748],
            [192.316524, 191.623966],
            [191.183075, 191.317268],
            [187.994708, 185.790764],
            [179.793989, 186.996752],
            [179.793989, 184.825974],
            [172.741391, 186.321979],
            [171.666284, 185.94253],
            [170.62848, 182.413997],
            [168.940097, 179.278429],
            [166.528121, 176.14286],
            [162.910157, 173.007291],
            [160.015785, 172.0425],
            [160.980576, 170.11292],
            [157.343998, 169.431061],
            [157.852808, 167.01421],
            [153.057914, 166.004759],
            [152.526742, 168.527826],
            [149.403091, 167.942141],
            [148.920695, 169.871722],
            [145.061534, 170.11292],
            [141.44357, 171.801303],
            [136.37842, 172.766093],
            [130.319991, 179.040895],
            [128.832523, 179.206169],
            [122.388959, 174.695674],
            [124.800935, 171.07771],
            [123.594947, 168.906932],
            [119.25339, 171.318908],
            [114.429438, 172.766093],
            [112.741055, 174.454476],
            [108.640695, 166.494955],
            [102.369558, 170.354117],
            [101.887162, 169.630524],
            [103.09315, 166.01256],
            [96.339617, 153.470285],
            [100.681174, 150.334716],
            [98.269198, 146.716752],
            [102.531608, 144.348746],
            [102.203289, 146.318663],
            [108.771896, 147.413431],
            [110.913804, 148.127401],
            [111.026536, 147.789205],
            [111.378176, 147.847811],
            [111.749351, 145.620761],
            [114.392901, 137.69011],
            [109.744353, 136.140594],
            [107.70204, 142.267532],
            [103.008844, 141.485333],
            [102.826211, 142.581128],
            [102.851953, 142.375195],
            [101.645965, 142.133997],
            [101.645965, 141.8928],
            [96.339617, 142.133997],
            [96.580815, 137.068848],
            [96.339617, 136.82765],
            [96.339617, 135.86286],
            [103.575546, 135.86286],
            [103.575546, 132.003698],
            [99.233989, 132.003698],
            [99.716384, 116.325853],
            [103.334348, 116.325853],
            [103.334348, 113.67268],
            [99.51321, 113.536211],
            [99.51321, 108.810704],
            [97.290863, 108.810704],
            [97.304408, 108.60753],
            [96.822013, 108.60753],
            [96.822013, 107.160344],
            [98.028001, 107.160344],
            [98.028001, 107.401542],
            [103.575546, 107.401542],
            [103.575546, 103.783578],
            [105.746324, 103.783578],
            [117.565007, 93.170883],
            [130.107282, 78.940224],
            [108.640695, 56.26765],
            [118.2886, 47.825733],
            [119.976983, 2.239386],
            [110.087881, 1.998188],
            [102.369558, -5.720135],
            [103.334348, -25.015944],
            // Continue the covered W1522615455 walk to the Forum edge.
            // Recess only the lower return, about 2.3 m off the centreline.
            [87.95, -25.64],
            [80.95, -50.861539],
            [81.390515, -51.364222],
            [80.730429, -54.543059],
            [82.131213, -57.47197],
            [79.900728, -58.538724],
            [72.289877, -95.190982],
            [73.61317, -98.198467],
            [72.937858, -98.495604],
            [73.346071, -98.853831],
            [70.966133, -101.565853],
            [70.232537, -105.098699],
            [70.181868, -105.088177],
            [70.17081, -105.138731],
            [68.207614, -104.709282],
            [61.619896, -112.216216],
          ],
          [
            [136.137222, 152.264297],
            [178.346803, 159.01783],
            [180.758779, 145.751961],
            [165.56333, 142.85759],
            [165.230272, 143.190648],
            [165.068275, 142.650656],
            [167.198979, 138.744365],
            [163.055493, 136.484281],
            [167.077813, 136.819475],
            [167.436219, 132.518604],
            [168.528563, 131.624868],
            [167.604786, 130.495806],
            [167.725934, 129.042029],
            [166.319434, 128.924821],
            [165.606155, 128.053036],
            [165.918466, 126.907898],
            [164.310399, 126.469334],
            [163.254919, 125.179303],
            [162.336261, 125.930933],
            [162.213056, 125.897331],
            [161.899655, 124.852662],
            [160.224867, 125.355098],
            [158.537949, 124.895029],
            [158.250976, 125.947266],
            [158.120468, 125.986418],
            [156.86735, 125.302899],
            [156.176402, 126.569638],
            [154.79433, 126.984259],
            [155.204494, 128.35147],
            [153.073789, 132.257761],
            [157.375478, 134.604137],
            [159.513611, 130.684225],
            [160.289099, 130.451579],
            [161.509914, 130.784529],
            [162.557085, 132.064404],
            [162.194739, 136.412552],
            [162.859147, 136.467919],
            [160.759157, 140.317901],
            [159.98367, 140.550547],
            [158.701967, 140.200992],
            [157.721312, 139.111376],
            [158.078029, 134.830772],
            [153.194955, 134.423849],
            [152.830953, 138.791873],
            [151.731799, 139.781112],
            [152.662354, 140.815062],
            [152.661963, 140.81976],
            [138.549198, 138.274836],
          ],
          [
            [155.525275, 123.911309],
            [160.365313, 124.675526],
            [161.853123, 115.252733],
            [157.013084, 114.488516],
          ],
          [
            [164.049838, 125.467542],
            [168.916276, 126.040064],
            [169.971194, 117.073267],
            [165.104756, 116.500745],
          ],
          [
            [185.517864, -315.258869],
            [195.148431, -307.63467],
            [198.189875, -311.476494],
            [198.046396, -311.590082],
            [199.88584, -313.816777],
            [190.560582, -321.520251],
            [188.560825, -319.099492],
            [188.559308, -319.100693],
            [188.501593, -319.027791],
            [187.439863, -317.742538],
            [187.46661, -317.720443],
          ],
          [
            [190.200314, 111.233755],
            [191.82692, 119.90899],
            [194.385572, 119.429243],
            [194.412789, 119.538112],
            [196.236356, 119.082221],
            [196.642994, 119.005976],
            [196.638442, 118.981699],
            [199.166488, 118.349688],
            [197.013273, 109.736828],
            [193.501323, 110.614815],
          ],
          [
            [210.077891, 169.597577],
            [214.975893, 169.73752],
            [215.357033, 156.397603],
            [210.459032, 156.25766],
          ],
        ],
        [
          [
            [153.877439, 142.312178],
            [154.020487, 142.324099],
            [154.647164, 143.020406],
            [154.550235, 143.37581],
            [154.227043, 143.098788],
          ],
        ],
        [
          [
            [155.870965, 144.507864],
            [156.023256, 144.549398],
            [156.073537, 144.605265],
            [155.915426, 144.545973],
          ],
        ],
        [
          [
            [157.819604, 145.26004],
            [158.007822, 145.090643],
            [158.059712, 145.104795],
            [158.10524, 145.256554],
            [157.845007, 145.269566],
          ],
        ],
        [
          [
            [162.020171, 145.060808],
            [162.021793, 145.054861],
            [162.152301, 145.015708],
            [162.216946, 145.050969],
          ],
        ],
      ],
      roof: [
        [
          [
            [31.939857, -93.998459],
            [43.517342, -97.857621],
            [44.964527, -117.153429],
            [92.480456, -132.590076],
            [103.816743, -154.056663],
            [104.057941, -160.810196],
            [91.03327, -160.810196],
            [93.686444, -239.681813],
            [95.616025, -338.572832],
            [137.584408, -338.331634],
            [162.668959, -337.849239],
            [206.566923, -336.160855],
            [205.119738, -279.961813],
            [218.385606, -279.479418],
            [216.456025, -209.290915],
            [184.859139, -210.014508],
            [184.859139, -203.260975],
            [187.994708, -203.019777],
            [187.029917, -171.664088],
            [193.059857, -171.664088],
            [192.336265, -149.473908],
            [187.029917, -141.031992],
            [203.431354, -90.380495],
            [193.78345, -72.049477],
            [203.672552, -44.070555],
            [201.501774, 12.128488],
            [208.255307, 12.369685],
            [208.014109, 25.635554],
            [222.00357, 25.876751],
            [220.315187, 90.035314],
            [217.179618, 91.000105],
            [216.93842, 103.54238],
            [214.044049, 104.507171],
            [213.802852, 114.155075],
            [217.179618, 114.878668],
            [216.290406, 143],
            [166.310982, 143],
            [165.56333, 142.85759],
            [165.42092, 143],
            [154.183137, 143],
            [153.262252, 140.928009],
            [138.549198, 138.274836],
            [137.734515, 143],
            [114, 143],
            [114, 173.195531],
            [112.741055, 174.454476],
            [108.640695, 166.494955],
            [102.369558, 170.354117],
            [101.887162, 169.630524],
            [103.09315, 166.01256],
            [96.339617, 153.470285],
            [100.681174, 150.334716],
            [98.269198, 146.716752],
            [102.610755, 144.304776],
            [102.851953, 142.375195],
            [101.645965, 142.133997],
            [101.645965, 141.8928],
            [96.339617, 142.133997],
            [96.580815, 137.068848],
            [96.339617, 136.82765],
            [96.339617, 135.86286],
            [103.575546, 135.86286],
            [103.575546, 132.003698],
            [99.233989, 132.003698],
            [99.716384, 116.325853],
            [103.334348, 116.325853],
            [103.334348, 113.67268],
            [96.580815, 113.431482],
            [96.580815, 112.466692],
            [97.06321, 112.225494],
            [97.304408, 108.60753],
            [96.822013, 108.60753],
            [96.822013, 107.160344],
            [98.028001, 107.160344],
            [98.028001, 107.401542],
            [103.575546, 107.401542],
            [103.575546, 103.783578],
            [105.746324, 103.783578],
            [117.565007, 93.170883],
            [130.107282, 78.940224],
            [108.640695, 56.26765],
            [118.2886, 47.825733],
            [119.976983, 2.239386],
            [110.087881, 1.998188],
            [102.369558, -5.720135],
            [103.334348, -25.015944],
            [49.788479, -27.186722],
            [34.351833, -78.561812],
          ],
        ],
      ],
      skyline: [
        [
          [
            [31.93985658232122, -93.99845902249217],
            [43.51734167104586, -97.85762071982026],
            [44.964527307078235, -117.15342920087278],
            [92.48045569099484, -132.5900759845972],
            [103.81674317270516, -154.0566629189998],
            [104.05794077925383, -160.8101958874613],
            [91.03327005403115, -160.8101958874613],
            [95.61602456821127, -338.57283151336014],
            [206.56692333053795, -336.1608554534614],
            [205.11973769450557, -279.9618132561445],
            [218.38560602674258, -279.47941804118454],
            [216.45602517714724, -209.2909146938473],
            [184.85913879284635, -210.01450751163065],
            [184.85913879284635, -203.2609745450318],
            [187.99470766820014, -203.01977693662047],
            [187.02991724479944, -171.66408815793693],
            [193.05985739501193, -171.66408815793693],
            [192.33626457722858, -149.473908405751],
            [187.02991724479944, -141.0319921951741],
            [203.43135445425287, -90.3804949335754],
            [193.7834502127953, -72.04947687499227],
            [203.6725520589389, -44.070554578676834],
            [201.50177360605448, 12.128487618640053],
            [208.25530657311901, 12.36968522518872],
            [208.01410896889865, 25.635553555563078],
            [222.0035701165907, 25.876751162111745],
            [220.315186874941, 90.03531436063348],
            [217.17961799772456, 91.00010478310286],
            [216.9384203911759, 103.54238029569386],
            [214.04404911817983, 104.50717072002588],
            [213.80285151256248, 114.15507495962082],
            [217.17961799772456, 114.87866777740417],
            [215.2500371481292, 175.90166209824383],
            [208.01410896889865, 179.76082379370928],
            [209.22009699698538, 182.17279985547066],
            [193.7834502127953, 187.72034479118884],
            [195.23063585115597, 190.13232085295022],
            [191.61267175991088, 192.06190169975162],
            [187.99470766820014, 185.79076394438744],
            [171.83446806762367, 186.5143567621708],
            [160.9805757966824, 170.11291955411434],
            [149.4030907098204, 167.94214110076427],
            [136.37841998413205, 172.7660932186991],
            [129.6248870161362, 179.76082379370928],
            [122.38895883597435, 174.6956740692258],
            [123.59494686638938, 168.90693152323365],
            [112.74105459451677, 174.45447646267712],
            [108.64069529389964, 166.49495546519756],
            [102.36955753667281, 170.354117160663],
            [96.33961738646032, 153.47028473950922],
            [100.68117429316045, 150.3347158599645],
            [98.2691982346587, 146.7167517710477],
            [102.85195275023581, 142.37519486248493],
            [96.33961738646032, 142.1339972577989],
            [96.33961738646032, 135.86285950057209],
            [103.57554556708784, 135.86285950057209],
            [103.57554556708784, 132.00369780510664],
            [99.23398865899073, 132.00369780510664],
            [99.7163838716224, 116.32585341483355],
            [103.33434796240182, 113.67267974838614],
            [96.58081499347465, 113.43148214183748],
            [96.82201259862632, 107.16034438461065],
            [103.57554556708784, 107.40154199115932],
            [103.57554556708784, 103.78357790410519],
            [130.10728222783655, 78.94022448174654],
            [108.64069529389964, 56.26764951832592],
            [118.28859953442588, 47.825733307749026],
            [119.97698277654126, 2.2393857743590995],
            [110.08788092900068, 1.9981881678104334],
            [102.36955753667281, -5.720135224983102],
            [103.33434796240182, -25.01594370603562],
            [49.788479428272694, -27.186722159385685],
          ],
          [
            [136.13722237758338, 152.2642967104912],
            [178.34680342813954, 159.0178296789527],
            [180.75877948943526, 145.75196134857833],
            [165.56333031132817, 142.85759007371962],
            [157.84500691853464, 145.269566135481],
            [153.26225240482015, 140.92800922691822],
            [138.54919843701646, 138.27483556233346],
          ],
        ],
      ],
      top: 15,
    },
    {
      name: 'convention',
      upper: [
        [
          [
            [-247.608169, -295.880855],
            [-244.954995, -387.05355],
            [-184.655594, -400.560616],
            [-65.262779, -394.771874],
            [-66.468767, -357.86864],
            [-61.644815, -357.86864],
            [-64.297988, -284.30337],
            [-129.180144, -285.991753],
            [-128.938947, -293.710077],
          ],
        ],
      ],
      lower: [
        [
          [
            [-247.608169, -295.880855],
            [-244.987061, -385.951635],
            [-179.695044, -400.320105],
            [-159.539212, -399.342852],
            [-159.05211, -398.600022],
            [-158.030823, -399.269718],
            [-82.096081, -395.588034],
            [-85.651599, -284.85904],
            [-129.180144, -285.991753],
            [-128.938947, -293.710077],
          ],
        ],
        [
          [
            [-75.854734, -284.604103],
            [-72.306272, -395.113376],
            [-65.262779, -394.771874],
            [-66.468767, -357.86864],
            [-61.644815, -357.86864],
            [-64.297988, -284.30337],
          ],
        ],
      ],
      roof: [
        [
          [
            [-247.608169, -295.880855],
            [-244.954995, -387.05355],
            [-184.655594, -400.560616],
            [-65.262779, -394.771874],
            [-66.468767, -357.86864],
            [-61.644815, -357.86864],
            [-64.297988, -284.30337],
            [-129.180144, -285.991753],
            [-128.938947, -293.710077],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-247.6081687784754, -295.88085525110364],
            [-244.95499511342499, -387.0535503216088],
            [-184.65559361176568, -400.5606162585318],
            [-65.26277863746512, -394.7718737144023],
            [-66.46876666741449, -357.86863999441266],
            [-61.644814549013994, -357.86863999441266],
            [-64.29798821266742, -284.30337016284466],
            [-129.18014422897252, -285.99175340496004],
            [-128.93894662475216, -293.7100767958909],
          ],
        ],
      ],
      top: 18.5,
    },
    {
      name: 'canopy',
      upper: [
        [
          [
            [-209.981342, 38.901422],
            [-199.12745, 34.07747],
            [-189.961941, 31.906691],
            [-180.314037, 31.906691],
            [-172.354516, 32.389087],
            [-160.777031, 35.765853],
            [-151.611522, 41.554596],
            [-154.74709, 47.343338],
            [-164.87739, 63.744775],
            [-173.560504, 58.920823],
            [-177.660863, 57.956033],
            [-181.520025, 57.714835],
            [-185.620384, 57.956033],
            [-190.444336, 58.920823],
            [-196.956672, 62.538787],
            [-206.604576, 45.654955],
          ],
        ],
      ],
      lower: [
        [
          [
            [-209.981342, 38.901422],
            [-199.12745, 34.07747],
            [-189.961941, 31.906691],
            [-182.765848, 31.906691],
            [-182.912815, 35.727829],
            [-185.987555, 35.727829],
            [-186.179576, 35.110617],
            [-188.163473, 35.727829],
            [-190.241162, 35.727829],
            [-190.241162, 36.374221],
            [-197.838568, 38.737859],
            [-198.389102, 38.099239],
            [-199.859082, 39.366463],
            [-201.712267, 39.94301],
            [-201.461792, 40.748109],
            [-205.568613, 44.288472],
            [-205.746345, 44.121351],
            [-206.807247, 45.249612],
          ],
        ],
        [
          [
            [-196.26635, 62.155275],
            [-194.403056, 59.605505],
            [-189.641942, 57.136779],
            [-182.733965, 56.1209],
            [-174.835085, 56.525971],
            [-169.342556, 59.272235],
            [-168.496216, 61.734317],
            [-173.560504, 58.920823],
            [-177.660863, 57.956033],
            [-181.520025, 57.714835],
            [-185.620384, 57.956033],
            [-190.444336, 58.920823],
          ],
        ],
        [
          [
            [-178.009192, 35.727829],
            [-177.867927, 32.05494],
            [-172.354516, 32.389087],
            [-160.777031, 35.765853],
            [-151.611522, 41.554596],
            [-152.523624, 43.238477],
            [-153.907453, 41.951195],
            [-154.387885, 42.46766],
            [-161.142646, 39.482998],
            [-161.068598, 39.254123],
            [-163.279292, 38.538899],
            [-165.404578, 37.599819],
            [-165.501802, 37.819852],
            [-169.904516, 36.395444],
            [-169.904516, 35.727829],
            [-171.968053, 35.727829],
            [-173.931395, 35.09263],
            [-174.136901, 35.727829],
          ],
        ],
        [
          [
            [-159.356698, 54.735813],
            [-159.164663, 54.351744],
            [-159.094469, 54.373745],
            [-159.091148, 54.376574],
            [-159.329204, 54.761998],
          ],
        ],
      ],
      roof: [
        [
          [
            [-209.981342, 38.901422],
            [-199.12745, 34.07747],
            [-189.961941, 31.906691],
            [-180.314037, 31.906691],
            [-172.354516, 32.389087],
            [-160.777031, 35.765853],
            [-151.611522, 41.554596],
            [-154.74709, 47.343338],
            [-164.87739, 63.744775],
            [-173.560504, 58.920823],
            [-177.660863, 57.956033],
            [-181.520025, 57.714835],
            [-185.620384, 57.956033],
            [-190.444336, 58.920823],
            [-196.956672, 62.538787],
            [-206.604576, 45.654955],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-209.98134224116802, 38.90142188593747],
            [-189.9619409427978, 31.906691310927283],
            [-172.35451570525765, 32.38908652402461],
            [-151.61152158677578, 41.55459555238486],
            [-164.87738991854712, 63.7447753045708],
            [-177.6608630362898, 57.95603276230396],
            [-196.95667151687667, 62.538787275552764],
          ],
        ],
      ],
      top: 12.9,
    },
  ],
  theatre: [
    [
      [
        [-27, -39],
        [0, -38],
        [12, -33],
        [15.227421, -33],
        [6.614108, -27.910315],
        [17.950395, -28.151513],
        [30.733869, -24.051153],
        [37.246204, -19.950794],
        [43.034946, -13.679656],
        [47.376503, -6.684926],
        [49.788479, 0.309805],
        [50.994467, 9.234116],
        [50.029677, 18.158428],
        [46.894108, 26.359146],
        [39.65818, 36.248248],
        [32.663449, 41.795793],
        [24.462731, 45.413757],
        [14.573629, 47.10214],
        [2.996144, 45.654955],
        [-7.134156, 41.313398],
        [-16.058467, 33.112679],
        [-21.123617, 25.153158],
        [-27, 28.995409],
      ],
    ],
  ],
  forumGates: [
    [
      [
        [114, 143],
        [137.734515, 143],
        [136.137222, 152.264297],
        [178.346803, 159.01783],
        [180.758779, 145.751961],
        [166.310982, 143],
        [216.290406, 143],
        [215.250037, 175.901662],
        [208.014109, 179.760824],
        [209.220097, 182.1728],
        [205.360935, 184.102381],
        [204.154947, 181.931602],
        [193.78345, 187.720345],
        [195.230636, 190.132321],
        [191.612672, 192.061902],
        [187.994708, 185.790764],
        [179.793989, 186.996752],
        [179.793989, 184.825974],
        [171.834468, 186.514357],
        [170.62848, 182.413997],
        [168.940097, 179.278429],
        [166.528121, 176.14286],
        [162.910157, 173.007291],
        [160.015785, 172.0425],
        [160.980576, 170.11292],
        [149.403091, 167.942141],
        [148.920695, 169.871722],
        [145.061534, 170.11292],
        [141.44357, 171.801303],
        [136.37842, 172.766093],
        [129.624887, 179.760824],
        [122.388959, 174.695674],
        [124.800935, 171.07771],
        [123.594947, 168.906932],
        [119.25339, 171.318908],
        [114.429438, 172.766093],
        [114, 173.195531],
      ],
    ],
    [
      [
        [154.183137, 143],
        [165.42092, 143],
        [164.357342, 144.063578],
        [162.668959, 145.028369],
        [157.845007, 145.269566],
        [155.915426, 144.545973],
        [154.227043, 143.098788],
      ],
    ],
  ],
  skylineTheatre: [
    [
      [
        [-27, -39],
        [0, -38],
        [15.227421068391733, -33],
        [6.614107952918856, -27.910314977169037],
        [17.95039543369785, -28.151512583717704],
        [37.24620391475037, -19.950793979689482],
        [47.376503366511315, -6.684925647452476],
        [50.99446745868772, 9.234116347506639],
        [46.894108155276626, 26.359146373346444],
        [39.65817997697741, 36.248248221352696],
        [24.462730797007683, 45.4137572478503],
        [2.9961438621394363, 45.654954854398966],
        [-7.13415558915585, 41.313397945836186],
        [-21.12361673731357, 25.153158344328403],
        [-27, 28.99540893724862],
      ],
    ],
  ],
  skylineForumGates: [
    [
      [
        [114, 143],
        [137.73451491348152, 143],
        [136.13722237758338, 152.2642967104912],
        [178.34680342813954, 159.0178296789527],
        [180.75877948943526, 145.75196134857833],
        [166.310982423567, 143],
        [216.29040591094076, 143],
        [215.2500371481292, 175.90166209824383],
        [208.01410896889865, 179.76082379370928],
        [209.22009699698538, 182.17279985547066],
        [205.36093530105427, 184.1023807041347],
        [204.1549472725019, 181.931602248922],
        [193.7834502127953, 187.72034479118884],
        [195.23063585115597, 190.13232085295022],
        [191.61267175991088, 192.06190169975162],
        [187.99470766820014, 185.79076394438744],
        [179.79398906510323, 186.99675197340548],
        [179.79398906510323, 184.8259735200554],
        [171.83446806762367, 186.5143567621708],
        [166.52812073379755, 176.1428597047925],
        [160.0157853718847, 172.04250040091574],
        [160.9805757966824, 170.11291955411434],
        [149.4030907098204, 167.94214110076427],
        [136.37841998413205, 172.7660932186991],
        [129.6248870161362, 179.76082379370928],
        [122.38895883597435, 174.6956740692258],
        [123.59494686638938, 168.90693152323365],
        [114, 173.1955310554578],
      ],
    ],
    [
      [
        [154.18313719300468, 143],
        [165.4209203849928, 143],
        [162.66895903879774, 145.02836852706972],
        [157.84500691853464, 145.269566135481],
      ],
    ],
  ],
  towers: [
    {
      name: 'Augustus',
      top: 111,
      bottom: 17,
      floors: 26,
      shape: [
        [
          [
            [-302.601223, -5.478938],
            [-301.154037, -51.306483],
            [-296.330085, -51.065285],
            [-295.124097, -89.8981],
            [-291.506133, -89.656902],
            [-291.023738, -104.852351],
            [-264.733199, -104.128758],
            [-265.215594, -87.968519],
            [-262.080025, -87.727321],
            [-263.286013, -49.376902],
            [-258.462061, -49.376902],
            [-259.668049, -10.785285],
            [-264.492001, -10.785285],
            [-265.456792, 27.806332],
            [-268.351163, 27.806332],
            [-268.833558, 36.971841],
            [-295.606492, 36.007051],
            [-295.365295, 27.565134],
            [-298.742061, 27.323937],
            [-297.777271, -5.23774],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-302.60122294770554, -5.4789376184344105],
            [-301.1540373126045, -51.306482758373],
            [-296.3300851904787, -51.065285155549624],
            [-295.124097162392, -89.89809972047804],
            [-291.50613307300955, -89.65690211579202],
            [-291.0237378603779, -104.85235129296778],
            [-264.73319880571216, -104.12875847518443],
            [-265.21559401927516, -87.968518871814],
            [-262.08002514066175, -87.72732126899062],
            [-263.28601316874847, -49.37690191157161],
            [-258.4620610498823, -49.37690191157161],
            [-259.66804907890037, -10.785284951329215],
            [-264.4920012000948, -10.785284951329215],
            [-265.4567916248925, 27.806332012638467],
            [-268.35116289462894, 27.806332012638467],
            [-268.8335581072606, 36.971841039136066],
            [-295.60649237502366, 36.00705061480405],
            [-295.36529476894066, 27.56513440236451],
            [-298.74206125130877, 27.32393679767849],
            [-297.7772708297707, -5.237740011885744],
          ],
        ],
      ],
    },
    {
      name: 'Octavius',
      top: 107,
      bottom: 17,
      floors: 26,
      shape: [
        [
          [
            [-287.888169, -160.086603],
            [-287.164576, -197.231034],
            [-284.270205, -196.989837],
            [-283.064217, -236.063849],
            [-251.708528, -235.340256],
            [-252.914516, -196.266244],
            [-250.261342, -196.025046],
            [-251.46733, -159.121813],
            [-254.120504, -159.121813],
            [-255.326492, -119.806603],
            [-286.923379, -121.253789],
            [-285.958588, -160.086603],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-287.8881689826958, -160.08660306781528],
            [-287.16457616491243, -197.2310343943536],
            [-284.2702048928477, -196.98983678966758],
            [-283.0642168628983, -236.0638489630073],
            [-251.70852808048951, -235.3402561433613],
            [-252.91451611183584, -196.26624397188422],
            [-250.2613424458541, -196.0250463634729],
            [-251.46733047580346, -159.12181264720854],
            [-254.12050414085388, -159.12181264720854],
            [-255.3264921712689, -119.80660286732017],
            [-286.9233785578981, -121.25378850102423],
            [-285.9585881344974, -160.08660306781528],
          ],
        ],
      ],
    },
    {
      name: 'Palace Tower',
      top: 132.6,
      bottom: 17,
      floors: 29,
      shape: [
        [
          [
            [-132.074516, -93.274866],
            [-125.320983, -256.324448],
            [-95.653677, -255.11846],
            [-102.40721, -92.068878],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-132.07451550196856, -93.2748662047088],
            [-125.32098253211008, -256.3244478665292],
            [-95.65367699507625, -255.11845983751118],
            [-102.40720996353775, -92.06887817569077],
          ],
        ],
      ],
    },
    {
      name: 'Colosseum Tower',
      top: 71,
      bottom: 17,
      floors: 17,
      shape: [
        [
          [
            [-79.975833, -45.276543],
            [-64.539186, -70.361094],
            [-66.951162, -72.049477],
            [-62.850803, -78.079417],
            [-52.238108, -71.567082],
            [-30.047928, -83.144567],
            [-19.194036, -61.919177],
            [-47.655353, -46.964926],
            [-46.690563, -43.588159],
            [-48.620144, -39.970195],
            [-51.99691, -39.4878],
            [-52.720503, -6.926123],
            [-76.357869, -7.649716],
            [-75.634276, -42.623369],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-79.97583260433748, -45.27654261142015],
            [-64.53918581921607, -70.36109363473952],
            [-66.95116188097745, -72.04947687499225],
            [-62.85080257663504, -78.07941702753305],
            [-52.23810791317374, -71.56708166375756],
            [-30.047928160522137, -83.14456675201654],
            [-19.194035891443495, -61.919177424162626],
            [-47.655353399924934, -46.96492585167289],
            [-48.62014382425696, -39.97019527666271],
            [-51.99691030848771, -39.487800067290664],
            [-52.72050312533975, -6.926123254001137],
            [-76.3578685130924, -7.649716071784492],
            [-75.63427569437772, -42.6233689431101],
          ],
        ],
      ],
    },
    {
      name: 'Julius',
      top: 52,
      bottom: 17,
      floors: 11,
      shape: [
        [
          [
            [-213.116911, -60.471992],
            [-202.745414, -76.149836],
            [-184.896791, -64.089956],
            [-169.94254, -63.848758],
            [-150.646731, -73.979058],
            [-139.792839, -54.442052],
            [-162.947809, -41.899776],
            [-163.189007, -37.799417],
            [-193.338707, -38.52301],
            [-193.09751, -42.864567],
            [-203.951402, -48.894507],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-213.1169111188501, -60.4719917885959],
            [-202.7454140605405, -76.14983618073164],
            [-184.89679121691734, -64.08995587751268],
            [-169.94253964582458, -63.848758272826664],
            [-150.6467311643064, -73.97905772551893],
            [-139.7928388947621, -54.44205163791775],
            [-162.9478090708144, -41.899776125326746],
            [-163.1890066782944, -37.79941682517528],
            [-193.33870742609724, -38.52300964295863],
            [-193.09750982234254, -42.86456654965876],
            [-203.95140209188685, -48.89450670033692],
          ],
        ],
      ],
    },
    {
      name: 'Julius extension',
      top: 45,
      bottom: 17,
      floors: 10,
      shape: [
        [
          [
            [-150.646731, -73.979058],
            [-129.180144, -84.591752],
            [-100.960024, -84.109357],
            [-67.674755, -65.054746],
            [-79.975833, -45.276543],
            [-100.960024, -58.301213],
            [-106.748767, -60.471992],
            [-112.055114, -61.436782],
            [-117.843857, -61.919177],
            [-122.909006, -61.436782],
            [-127.732959, -60.230794],
            [-132.074516, -58.542411],
            [-139.792839, -54.442052],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-150.6467311643064, -73.97905772551893],
            [-129.1801442289725, -84.59175238758324],
            [-100.9600243261084, -84.10935717634857],
            [-67.67475469829515, -65.05474630184472],
            [-79.97583260433748, -45.27654261142015],
            [-100.9600243261084, -58.301213333383195],
            [-117.8438567458652, -61.91917742416262],
            [-139.7928388947621, -54.44205163791775],
          ],
        ],
      ],
    },
    {
      name: 'Nobu',
      top: 40,
      bottom: 17,
      floors: 8,
      shape: [
        [
          [
            [-133.762899, 13.575673],
            [-132.315713, -48.412111],
            [-104.577988, -47.688519],
            [-106.025174, 14.299266],
          ],
        ],
      ],
      skyline: [
        [
          [
            [-133.76289874548092, 13.575673257932076],
            [-132.31571310712025, -48.41211148723959],
            [-104.5779884182848, -47.68851867131888],
            [-106.02517405338585, 14.29926607571543],
          ],
        ],
      ],
    },
  ],
};

function caesarsPalace(out, detail) {
  const tier = detail === true ? 3 : Number(detail);
  const rock = color('#d5c0a1');
  const pale = color(capstone);
  const goldTrim = color('#b79e7a');
  const grayRoof = color('#9c978c');
  const glass = color('#53636a');
  const redRoof = color(roofTile);

  function cap(rings, y, surface, tint, direction) {
    const points = rings.flat(1).map(([x, z]) => [Math.fround(x), Math.fround(z)]);
    const holes = [];
    let i = 0;
    for (const ring of rings.slice(0, -1)) {
      i += ring.length;
      holes.push(i);
    }
    const tri = earcut(points.flat(), holes);
    for (let j = 0; j < tri.length; j += 3) {
      const face = tri.slice(j, j + 3).map((k) => [points[k][0], y, points[k][1]]);
      const normal = normalFor(...face)[1];
      if (Math.abs(normal) < 0.01) continue;
      if (normal * direction < 0) face.reverse();
      out.addTriangle(
        surface,
        'palette:#ffffff',
        face,
        [0, direction, 0],
        face.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }

  function roof(polygons, y, tint = grayRoof, direction = 1) {
    for (const rings of polygons) cap(rings, y, 'roof', tint, direction);
  }

  function envelope(polygons, bottom, top, tint, mode, body) {
    for (const rings of polygons)
      for (const chain of rings)
        for (let i = 0; i < chain.length; i++) {
          const [x, z] = chain[i],
            [u, v] = chain[(i + 1) % chain.length];
          const dx = u - x,
            dz = v - z,
            length = Math.hypot(dx, dz);
          if (length < 0.012) continue;
          const normal = [dz / length, 0, -dx / length];
          const at = (t, h, d = 0) => [x + t * dx + d * normal[0], h, z + t * dz + d * normal[2]];
          const panel = (surface, l, r, a, b, d, shade) =>
            quad(out, surface, [at(r, a, d), at(l, a, d), at(l, b, d), at(r, b, d)], normal, shade);
          panel('stone', 0, 1, bottom, top, 0, tint);
          if (!mode || length < 3.2 || (tier === 1 && mode !== 'hotel')) continue;
          if (mode === 'hotel') {
            const stride = [0, 5, 2, 1][tier];
            const bays = Math.max(1, Math.round(length / 11.5));
            for (let j = 0; j < bays; j += tier === 1 ? 3 : 1) {
              const l = (j + 0.15) / bays,
                r = (j + 0.84) / bays;
              const pitch = (top - bottom - 4) / body.floors;
              for (let floor = 0; floor < body.floors; floor += stride) {
                const y = bottom + 1.75 + floor * pitch;
                panel('glass', l, r, y, y + Math.min(1.55, pitch * 0.55), 0.049, glass);
              }
            }
            if (tier >= 2)
              for (const y of [bottom + 0.8, top - 0.85])
                panel('trim', 0, 1, y, y + 0.3, 0.077, pale);
          } else if (mode === 'theatre' || mode === 'forum-entry') {
            const arcades = mode === 'theatre' ? [3.8, 14.2, 24.4] : [16.2, 23.0];
            const cells = Math.max(1, Math.round(length / 5.4));
            for (const y of arcades)
              for (let j = 0; j < cells; j += tier === 1 ? 2 : 1) {
                const l = (j + 0.15) / cells,
                  r = (j + 0.85) / cells;
                panel(
                  'glass',
                  l,
                  r,
                  y,
                  y + (mode === 'theatre' ? 4.2 : 3.1),
                  0.055,
                  mode === 'theatre' ? color('#947e67') : glass,
                );
                if (tier < 2) continue;
                if (mode === 'theatre') {
                  // A low round head over each bay follows the Colosseum arcade.
                  const spring = y + 4.18;
                  const edge = (k) =>
                    at(
                      (r + l) / 2 + (r - l) * 0.5 * Math.cos((k * Math.PI) / 4),
                      spring + 1.71 * Math.sin((k * Math.PI) / 4),
                      0.066,
                    );
                  for (let k = 1; k < 4; k++)
                    out.addTriangle(
                      'glass',
                      'palette:#ffffff',
                      [edge(0), edge(k + 1), edge(k)],
                      normal,
                      [
                        [0, 0],
                        [1, 0],
                        [0.5, 1],
                      ],
                      glass,
                    );
                }
              }
            for (const y of mode === 'theatre' ? [10.1, 20.3, 31.2] : [20.2, 27.5]) {
              panel('trim', 0, 1, y, y + 0.58, 0.078, pale);
            }
          } else if (top - bottom > 3.3) {
            panel('trim', 0, 1, top - 1.2, top - 0.8, 0.055, pale);
            const cells = Math.max(1, Math.round(length / 7.2));
            for (let j = 0; j < cells; j += tier === 1 ? 2 : 1) {
              panel(
                'glass',
                (j + 0.22) / cells,
                (j + 0.78) / cells,
                bottom + 1.35,
                bottom + 2.32,
                0.044,
                glass,
              );
            }
          }
        }
  }

  function building(polygons, bottom, top, tint, material, mode) {
    envelope(polygons, bottom, top, tint, mode);
    roof(polygons, top, material);
  }

  const {
    floors,
    foundation,
    ceiling,
    theatre,
    forumGates,
    skylineTheatre,
    skylineForumGates,
    towers,
  } = caesarsResort;
  for (const hall of floors) {
    if (tier === 0) {
      building(hall.skyline, 0, hall.top, rock, grayRoof);
      continue;
    }
    const tone = hall.name === 'forum' ? pale : rock;
    envelope(hall.lower, foundation, ceiling, tone, tier >= 2 ? 'base' : undefined);
    envelope(hall.upper, ceiling, hall.top, tone, 'base');
    roof(hall.upper, ceiling, grayRoof, -1);
    roof(hall.roof, hall.top);
    if (hall.name === 'canopy' && tier >= 2) {
      // Engaged columns sit on the existing curved entrance wall. Keep
      // the through drive behind it open across its full width.
      for (const [x, z] of [
        [-195.14, 61.53],
        [-190.44, 58.92],
        [-185.62, 57.96],
        [-181.52, 57.71],
        [-177.66, 57.96],
        [-173.56, 58.92],
        [-169.43, 61.22],
      ]) {
        tube(out, 'stone', [x, foundation, z], [x, 10.58, z], 0.52, pale, 6);
        tube(out, 'trim', [x, 10.5, z], [x, 11.25, z], 0.77, pale, 6);
      }
    }
  }
  building(
    tier ? theatre : skylineTheatre,
    tier ? foundation : 0,
    36.58,
    color('#cfb690'),
    redRoof,
    tier ? 'theatre' : undefined,
  );
  building(
    tier ? forumGates : skylineForumGates,
    14.97,
    30.5,
    pale,
    redRoof,
    tier ? 'forum-entry' : undefined,
  );

  for (const tower of towers) {
    const { shape, skyline, bottom, top } = tower;
    if (tier === 0) {
      building(skyline, bottom - 0.06, top, rock, redRoof);
      continue;
    }
    const cornice = top - 3.3;
    envelope(
      shape,
      bottom - 0.06,
      cornice,
      tower.name === 'Nobu' ? color('#d8c9ad') : rock,
      'hotel',
      tower,
    );
    envelope(shape, cornice, top - 0.95, pale);
    envelope(shape, top - 0.95, top, goldTrim);
    roof(shape, top, redRoof);
  }
}
function guitarRing(height, left, right, depth, z = 0) {
  const bevel = Math.min((right - left) * 0.18, 5);
  return [
    [left + bevel, height, z + depth],
    [right - bevel, height, z + depth],
    [right, height, z + depth - 5],
    [right, height, z - depth + 5],
    [right - bevel, height, z - depth],
    [left + bevel, height, z - depth],
    [left, height, z - depth + 5],
    [left, height, z + depth - 5],
  ];
}

const guitarHotelSite = {
  podium: [
    [-12.51518240896985, -50.431657603010535],
    [25.592340603936464, -49.46691018342972],
    [25.592340603936464, -46.81385478191078],
    [33.55150680150837, -46.81385478191078],
    [33.55150680150837, -46.09029421955347],
    [35.26996929678198, -46.001023440600605],
    [38, 45],
    [19, 59],
    [-19, 55],
    [-48, 44],
    [-49.78475552183004, -38.09875400418187],
    [-45.316594620700926, -38.37231487594545],
    [-44.5930340574123, -47.05504163727164],
    [-12.75636926246807, -46.81385478191078],
  ],
  formerMirage: [
    [10.879942478146404, -314.5312632769346],
    [16.66842698585242, -314.2900764234364],
    [16.66842698585242, -308.5015919134021],
    [24.38640632852912, -308.2604050617665],
    [23.180472056381404, -241.45164636522532],
    [24.145219474565238, -213.23278438858688],
    [26.798274875152856, -205.75599189847708],
    [66.83529272349551, -163.5482923630625],
    [70.21190868411213, -166.68372147157788],
    [83.71837253915146, -152.69488390907645],
    [80.34175657387823, -149.31826794706285],
    [93.60703357076272, -135.32943038642406],
    [87.81854906398803, -130.26450644247234],
    [91.43635188043118, -125.92314305901527],
    [87.09498850023374, -121.82296653278172],
    [83.23599882656708, -126.16432991437614],
    [77.20632746489719, -120.61703225970268],
    [13.291811021510512, -188.39053837396204],
    [7.262139661703259, -188.87291208282113],
    [-60.270179599523544, -124.2348350789398],
    [-66.29985096212476, -130.02331958524883],
    [-69.67646692506969, -125.68195620365441],
    [-73.77664345223457, -130.02331958524883],
    [-69.67646692506969, -133.88230925612152],
    [-74.9825777253136, -139.67079376615584],
    [-5.279576773755252, -207.68548673577607],
    [-1.9029608108103275, -216.85058720596135],
    [0.02653402555733919, -220.46839002333581],
    [-0.2146528302691877, -230.83942476660013],
    [2.4384025712497532, -308.98396562598646],
    [10.638755622319877, -308.7427787706256],
  ],
  support: [
    [29.674435686362735, -29.144945817344077],
    [7.969343003850607, 36.35229803034434],
    [-0.5627042864231857, 39.84574461452616],
    [-26.192060574649087, 31.352447477890983],
    [-28.42170518013235, 22.18573133015087],
    [-7.34574561885246, -41.41304168137267],
    [0.24260198957297874, -42.058782011307166],
    [23.973487441634, -34.194617995904224],
  ],
  lowerY: -2.1,
  upperPlinth: 20.7,
};

function guitarHotel(out, detail) {
  const tier = detail === true ? 3 : Number(detail);
  const skin = color('#568dab');
  const metal = color('#55646b');
  const concrete = color('#a5a7a1');
  const c = Math.cos(-0.32);
  const s = Math.sin(-0.32);
  const onAxis = ([x, y, z]) => [s * x - c * z, y, c * x + s * z];

  function cap(ring, y, surface, tint, up) {
    const points = ring.map(([x, z]) => [Math.fround(x), Math.fround(z)]);
    const indices = earcut(points.flat());
    for (let i = 0; i < indices.length; i += 3) {
      const triangle = indices.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
      const direction = normalFor(...triangle)[1];
      if (Math.abs(direction) < 0.01) continue;
      if (direction * up < 0) triangle.reverse();
      out.addTriangle(
        surface,
        'palette:#ffffff',
        triangle,
        [0, up, 0],
        triangle.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }

  function tracedVolume(ring, bottom, top, surface, tint, roof, bands) {
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i];
      const [ex, ez] = ring[(i + 1) % ring.length];
      const dx = ex - x,
        dz = ez - z;
      const length = Math.hypot(dx, dz);
      if (length < 0.01) continue;
      const outward = [dz / length, 0, -dx / length];
      const at = (t, h, face = 0) => [
        x + dx * t + outward[0] * face,
        h,
        z + dz * t + outward[2] * face,
      ];
      const wall = (slot, l, r, a, b, offset, color) =>
        quad(
          out,
          slot,
          [at(r, a, offset), at(l, a, offset), at(l, b, offset), at(r, b, offset)],
          outward,
          color,
        );
      wall(surface, 0, 1, bottom, top, 0, tint);
      if (!detail || !bands || length < 4) continue;
      const stride = [0, 4, 2, 1][tier];
      for (let band = 0; band < bands.count; band += stride) {
        const y = bands.start + bands.pitch * band;
        wall(
          'glass',
          0.03,
          0.97,
          y,
          y + bands.height,
          0.036,
          band % 5 === 0 ? color('#7096af') : color('#406980'),
        );
      }
      if (tier < 2) continue;
      const bays = Math.max(2, Math.round(length / 5.25));
      for (let j = 1; j < bays; j += tier === 2 ? 2 : 1) {
        const t = j / bays;
        wall('trim', t - 0.07 / length, t + 0.07 / length, bands.start, top - 0.6, 0.062, metal);
      }
    }
    cap(ring, bottom, 'foundation', concrete, -1);
    cap(ring, top, 'roof', roof, 1);
  }

  const { podium, formerMirage, support, lowerY, upperPlinth } = guitarHotelSite;
  tracedVolume(podium, lowerY, 14.2, 'wall', color('#b2b0a5'), color('#8c9290'), {
    start: 5.25,
    pitch: 4.15,
    height: 1.2,
    count: 2,
  });
  tracedVolume(support, 11.8, upperPlinth, 'foundation', concrete, color('#818b8d'));
  tracedVolume(formerMirage, lowerY, 102, 'glass', color('#6c8b9d'), color('#a1aaa8'), {
    start: 9.6,
    pitch: 3.65,
    height: 1.8,
    count: 25,
  });

  // South and north façades rise above the podium in the November 2026 construction state.
  const body = [
    [20.65, -30, 29, 15],
    [28, -42, 41, 17],
    [38, -50, 49, 19],
    [51, -53, 54, 22],
    [64, -53, 53, 23],
    [78, -46, 44, 22],
    [91, -41, 39, 22],
    [104, -44, 43, 21],
    [117, -48, 47, 19],
    [130, -50, 46, 18],
    [141, -46, 43, 16],
    [149, -41, 33, 15],
    [155, -35, 20, 14],
    [160, -30, 11, 13],
    [165.2, -28, -11, 12.5],
  ];
  loft(
    out,
    'glass',
    body.map(([y, left, right, depth]) => guitarRing(y, left, right, depth).map(onAxis)),
    skin,
  );
  if (tier >= 2) {
    for (let i = 1; i < body.length; i++) {
      const [ay, al, ar, ad] = body[i - 1];
      const [by, bl, br, bd] = body[i];
      const floors = Math.max(1, Math.round((by - ay) / 3.8));
      const at = (t, side, section) => {
        const left = al + t * (bl - al) + 5.5;
        const right = ar + t * (br - ar) - 5.5;
        return onAxis([
          left + (right - left) * section,
          ay + t * (by - ay),
          side * (ad + t * (bd - ad) + 0.06),
        ]);
      };
      for (const side of [-1, 1]) {
        // Continue six narrow string lines down from the exposed neck.
        // Follow the changing depth of each glass panel at its seams.
        if (by > 51 && ay < 160) {
          const stringPoint = (y, d, u) =>
            onAxis([-16 + (160 - y) * 0.15 + u, y, side * (d + 0.19)]);
          for (let k = 0; k < 6; k++) {
            const u = (k - 2.5) * 1.42;
            const strip = [
              stringPoint(ay, ad, u - 0.26),
              stringPoint(ay, ad, u + 0.26),
              stringPoint(by, bd, u + 0.26),
              stringPoint(by, bd, u - 0.26),
            ];
            if (side < 0) strip.reverse();
            plane(out, 'trim', strip, '#d6d5be');
          }
        }
        for (let j = 0; j < floors; j += tier === 2 ? 2 : 1) {
          const low = (j + 0.2) / floors;
          const high = (j + 0.54) / floors;
          const face = [at(low, side, 0), at(low, side, 1), at(high, side, 1), at(high, side, 0)];
          if (side < 0) face.reverse();
          plane(out, 'glass', face, j % 2 === 0 ? '#769cb1' : '#537d9b');
        }
      }
    }
  }
  for (const [x, z] of [
    [-20, -5],
    [-12, -5],
    [-20, 5],
    [-12, 5],
  ]) {
    beam(out, 'trim', onAxis([x, 158, z]), onAxis([x, 177, z]), 0.82, 0.82, metal);
  }
  for (const y of [164.5, 170.5, 176.5]) {
    for (const z of [-5, 5])
      beam(out, 'trim', onAxis([-20, y, z]), onAxis([-12, y, z]), 0.6, 0.6, metal);
    for (const x of [-20, -12])
      beam(out, 'trim', onAxis([x, y, -5]), onAxis([x, y, 5]), 0.6, 0.6, metal);
    if (tier === 3) {
      for (const z of [-5, 5])
        beam(out, 'trim', onAxis([-20, y - 5.25, z]), onAxis([-12, y, z]), 0.38, 0.38, metal);
    }
  }
}

export const venueModels = [
  {
    id: 'sphere_las_vegas',
    title: 'Sphere',
    anchor: [-115.16207, 36.12124],
    heading: west,
    identity: [
      'A broad, low-cut spherical Exosphere measuring roughly 157 m across and 112 m high',
      'Dark steel and subdued triangular facets with the display switched off',
      'Low glazed entrance projecting from the globe with a raised pedestrian connection',
    ],
    references: [
      reference(
        'https://populous.com/showcases/sphere',
        'Architect description gives the 366 ft height and 516 ft width, independent LED diagrid, plaza entries and an elevated pedestrian connection.',
      ),
      reference(
        'https://mapcarta.com/W976405284',
        'Building center cross-reference, OSM way 976405284.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      reference(
        'https://commons.wikimedia.org/wiki/File:View_of_Sphere_from_High_Roller_on_Jan_31_2024.jpg',
        'Zenm’s daylight photograph shows the Exosphere with the display dark.',
        'CC BY 2.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/976405284',
        'Retained circular venue outline. Globe width remains the architect’s dimension.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/111380640',
        'Independent retained Venetian Bridge centerline and northwest terminal.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.thesphere.com/plan-your-visit/transportation-and-parking',
        'Venue operator confirms pedestrian entry from the Venetian Bridge, Sands Avenue and the east plaza.',
      ),
    ],
    mappedFootprint:
      'Independent W976405284 venue envelope with the northwest connection aligned to W111380640. The bridge, parking structure and perimeter access stay native.',
    terrainElevation: 632.37,
    terrainBasis:
      'Standard World Explorer grade uses original effective zoom-13 Mapzen relief under the venue. The wider fixture includes original zoom-14 relief south of the venue.',
    limitations:
      'The Exosphere has a dark static finish. The upper bridge sleeve heights and glazing approximate the exterior.',
    build: sphereVenue,
  },
  {
    id: 'the_palazzo_las_vegas',
    title: 'The Palazzo at The Venetian Resort',
    anchor: [-115.167875, 36.124081],
    heading: west,
    identity: [
      'Pale tan tower with three independently fitted wings',
      'Heavy uninterrupted vertical ribs along the blue-gray glass',
      'Stepped crown and continuous pale tower ribs',
    ],
    references: [
      reference(
        vegasHeights,
        'Published anchor and 196 m architectural height.',
        'CC BY-SA for article text.',
      ),
      reference(
        'https://commons.wikimedia.org/wiki/File:Exterior_of_the_Palazzo_Building_in_Las_Vegas.jpg',
        'Lchung9779, 2025-12-29. Pale ribs and blue-gray glazing, substantial solid end piers, grouped lower cornices and a stepped crown.',
        'CC BY 4.0',
      ),
      reference(
        'https://commons.wikimedia.org/wiki/File:Palazzo_and_Venetian_Hotels_and_Casinos,_Las_Vegas,_NV_-_panoramio.jpg',
        'Jim Gateley, 2008-06-22. The south-side view confirms the wing ribs and strong projecting masonry bands above the independently mapped casino.',
        'CC BY 3.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/30424125',
        'Retained three-wing tower, independently mapped from the casino.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/180584269',
        'Separate Palazzo casino and entry envelope remains native.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.skyscrapercenter.com/building/the-palazzo/1827',
        'CVU lists the Palazzo at 195.7 m and 53 floors.',
      ),
    ],
    mappedFootprint:
      'Retained Palazzo tower W30424125 only. The separately mapped casino W180584269, arrival structures and the adjacent Venetian remain native.',
    terrainElevation: 633.51,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-13 elevation.',
    limitations:
      'Stone ribs, rooftop enclosure positions and glazing approximate the exterior. The low casino and neighboring Venetian structures retain native geometry.',
    build: palazzo,
  },
  {
    id: 'wynn_las_vegas',
    title: 'Wynn Las Vegas',
    anchor: [-115.165708, 36.126453],
    heading: west,
    identity: [
      'Wide sweeping bronze-glass tower',
      'Fine champagne-colored bands across the facades and a shallow falling crown',
      'Pale tower footing beside the independent casino and lake',
    ],
    references: [
      reference(
        vegasHeights,
        'Published anchor and 187 m architectural height.',
        'CC BY-SA for article text.',
      ),
      reference(
        'https://www.sec.gov/Archives/edgar/data/1174922/000119312524072696/d812056dars.pdf#page=1',
        'Operator’s view of the broader bronze tower, spandrel rhythm and low foreground buildings.',
      ),
      reference(
        'https://www.openstreetmap.org/way/205501268',
        'Independent retained Wynn tower, distinct from the casino and other structures.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/111322055',
        'Separate Wynn casino mass retained in the native base map.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.skyscrapercenter.com/las-vegas/wynn-las-vegas/2074',
        'CVU records the main hotel at 187.2 m.',
      ),
      reference(
        'https://cdn.wynnresorts.com/image/upload/v1745942086/visitwynn_pdfs_files/f1-race-week-guide.pdf#page=2',
        'Operator plan identifies Lake of Dreams, distinct casino structures and Sands Avenue approaches.',
      ),
    ],
    mappedFootprint:
      'Wynn tower W205501268 only, with the independent casino, shoreline and esplanade records preserved.',
    terrainElevation: 631.53,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-13 elevation.',
    limitations:
      'Glazing rhythm and crown profile are medium-fi exterior approximations. The low casino, mapped lake and separate amenities stay native.',
    build: wynn,
  },
  {
    id: 'encore_las_vegas',
    title: 'Encore Las Vegas',
    anchor: [-115.1647, 36.129556],
    heading: west,
    identity: [
      'Narrower, deeper-bowed bronze slab with a higher crown',
      'Cream horizontal lines and the sloping high end',
      'Cream footing beneath the bronze glazing',
    ],
    references: [
      reference(
        vegasHeights,
        'Published anchor and 192 m architectural height.',
        'CC BY-SA for article text.',
      ),
      reference(
        'https://www.dfinsolutions.com/sites/default/files/documents/2020-07/882700%20Wynn%20Resorts%20Limited.PDF#page=2',
        'Encore exterior photograph showing the swept crown and cream entrance wing.',
      ),
      reference(
        'https://www.sec.gov/Archives/edgar/data/1174922/000119312524072696/d812056dars.pdf#page=1',
        'Relative shape and bronze material of both resort towers.',
      ),
      reference(
        'https://www.openstreetmap.org/way/27910891',
        'Named, retained curved hotel tower outline and 192 m architectural height.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/135291730',
        'Separately mapped low casino on layer -1, connected to the tower and preserved.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
    ],
    mappedFootprint:
      'Retained W27910891 tower only. The larger W135291730 gaming levels, forecourt and service drives remain native.',
    terrainElevation: 631.84,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-13 elevation.',
    limitations:
      'The glazing rhythm and swept rooftop are medium-fi exterior approximations. The low casino and its distinct connected amenities remain native.',
    build: encore,
  },
  {
    id: 'treasure_island_las_vegas',
    title: 'Treasure Island Hotel & Casino',
    anchor: [-115.171944, 36.125],
    heading: east,
    identity: [
      'Rose-terracotta hotel tower with an embracing curve and a plainer rear wing',
      'Pale vertical window framing and taller central crown',
      'Low waterfront frontage with the masted ship in Sirens’ Cove',
    ],
    references: [
      reference(
        'https://www.openstreetmap.org/way/33959894',
        'Retained casino footprint.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://www.openstreetmap.org/way/27727145',
        'Retained three-wing guestroom footprint.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://www.openstreetmap.org/way/34009342',
        'Retained pedestrian bridge crossing the cove.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://treasureisland.com/hotel/property-map',
        'Operator identifies Sirens’ Cove, the waterfront venues and the separate guest pool.',
      ),
      reference(
        'https://cdn.craft.cloud/e5c2b9ea-b8f1-4463-86d9-face683786c7/assets/102025_Ceremonies.pdf#page=1',
        'Operator identifies the in-place Song Ship.',
      ),
      reference(
        'https://www.pexels.com/photo/treasure-island-hotel-and-pirate-ship-in-las-vegas-36567833/',
        'March 2026 photograph confirms the retained masted waterfront ship.',
        'Pexels License',
      ),

      reference(
        'https://www.skyscrapercenter.com/building/treasure-island-hotel-casino/14139',
        'Published architectural height 112.2 m.',
      ),
      reference(
        'https://commons.wikimedia.org/wiki/Category:Exterior_of_Treasure_Island_Hotel_and_Casino',
        'Published resort point and exterior photo comparisons.',
        'Creative Commons licensing varies by photograph.',
      ),
      reference(
        'https://www.cityfeet.com/cont/listing/3300-s-las-vegas-blvd-las-vegas-nv-89109/cs33842513',
        'Exterior marketing photograph shows the terracotta curve, framed openings, lagoon and masts.',
      ),
    ],
    mappedFootprint:
      'W33959894 casino and W27727145 guest tower, retained Sirens’ Cove water polygon and its independently mapped pedestrian bridge.',
    terrainElevation: 633.2,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-13 elevation.',
    limitations:
      'The waterfront ship is represented within the retained shoreline. Façade bays, dock scenery and the arrival canopy are medium-fi exterior approximations.',
    build: treasureIsland,
  },
  {
    id: 'caesars_palace_las_vegas',
    title: 'Caesars Palace Las Vegas',
    anchor: [-115.175, 36.117778],
    heading: east,
    identity: [
      'Cream hotel tower ensemble with layered classical cornices',
      'Broad, low oval Colosseum with stone belts and arched openings',
      'Columned Roman entrance courts, fountain basin and rounded Forum Shops frontage',
    ],
    mappedFootprint:
      'Retained W115672893 casino, W34068416 Forum Shops, W134949715 convention center, exact seven mapped hotel footprints and the east arrival canopy.',
    terrainElevation: 642.8,
    terrainBasis:
      'Retained World Explorer basemap and effective zoom-13 elevation. Road and sidewalk corridors remain open.',
    limitations:
      'Upper podium heights, classical ornament and roof profiles are representative. Pool gardens, exterior fountains and adjacent parking garages retain their native geometry.',
    runtimeDetailLevels: {
      district: { detail: 1, errorMeters: 3.6 },
      street: { detail: 2, errorMeters: 1.15 },
    },
    references: [
      reference(
        'https://newsroom.caesars.com/files/doc_downloads/2024/Caesars-Palace-Fact-Sheet_Nov-2024_Final.pdf',
        'Operator identifies the six hotel towers, gardens, casino, theatre and porte-cochère.',
      ),
      reference(
        'https://giecdn.blob.core.windows.net/fileuploads/upload/2025/07/07/caesars%20property%20map%20082924.pdf',
        'Operator ground-level property map distinguishes the casino, Forum Shops, hotel towers, roads and arrivals.',
      ),
      reference(
        'https://scenoplus.com/workspace/uploads/realisations/fichiers/sceno-plus_en_2023_colosseum.pdf',
        'Architect documents the attached 120 ft tall, 256 ft diameter theatre and arcade façade.',
      ),
      reference(
        'https://www.lochsa.com/projects/caesars-forum-shops',
        'Structural designer describes the Forum Shops addition and 100 ft east entrance.',
      ),
      reference(
        'https://www.openstreetmap.org/way/115672893',
        'Retained casino footprint.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      reference(
        'https://www.openstreetmap.org/way/34068416',
        'Retained Forum Shops footprint.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),

      reference(
        'https://www.skyscrapercenter.com/complex/581',
        'Palace Tower 133 m, Augustus Tower 111 m and Octavius Tower 107 m.',
      ),
      reference(
        'https://www.openstreetmap.org/way/1176928048',
        'Augustus Tower shaft outline retained in the Bellagio Protomaps extract.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      reference(
        'https://www.openstreetmap.org/way/126267789',
        'Octavius Tower shaft outline retained in the Bellagio Protomaps extract.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      reference(
        'https://giecdn.blob.core.windows.net/fileuploads/upload/2025/07/07/caesars%20property%20map%20082924.pdf',
        'Resort map gives relative positions of hotel towers, Colosseum and Forum Shops.',
      ),
      reference(
        'https://en.wikipedia.org/wiki/Caesars_Palace',
        'Published resort reference point used as the central coordinate.',
        'CC BY-SA for article text.',
      ),
      reference(
        'https://reisecenter-neuenstadt.de/hoteltipps/51/caesars-palace-las-vegas-usa/',
        'Exterior overview shows the tower ensemble, colorful roof accents and formal foreground.',
      ),
    ],
    streetCamera: { position: [-152, 24, 180], lookAt: [-129, 25, 39], fov: 53 },
    build: caesarsPalace,
  },
  {
    id: 'hard_rock_guitar_hotel_las_vegas',
    title: 'Hard Rock Las Vegas Guitar Hotel Construction',
    anchor: [-115.17299, 36.12115],
    heading: east,
    placementStatus: 'draft',
    identity: [
      'Broad blue-glass solid-body guitar tower forming two lobes and an inset waist',
      'A partial exposed steel neck above the body as of November 2026',
      'The former Mirage’s Y-shaped hotel wings undergoing blue-glass recladding behind the new tower',
    ],
    mappedFootprint:
      'Retained W27727143 former Mirage tower and independently located W1468774558 construction anchor.',
    terrainElevation: 641.35,
    runtimeDetailLevels: {
      district: { detail: 1, errorMeters: 3 },
      street: { detail: 2, errorMeters: 1.25 },
    },
    terrainBasis: 'Retained World Explorer terrain and Protomaps vector grade controls.',
    limitations:
      'The new construction podium and guitar width are representative. The former Mirage tower follows its separate retained outline. This exterior study represents November 2026.',
    references: [
      reference(
        'https://klaijubawald.com/projects/hard-rock-hotel-casino-las-vegas',
        'Architect confirms the guitar tower and its separate resort arrival.',
      ),
      reference(
        'https://www.fox5vegas.com/2023/08/14/hard-rock-hotels-guitar-shaped-design-take-form-for-las-vegas-strip/',
        'Entitlement plan A0.50 and south elevation A2.02 show the guitar tower, east frontage and retained Mirage structures.',
      ),
      reference(
        'https://www.openstreetmap.org/way/27727143',
        'Retained Y-shaped former Mirage tower plan and 102 m mapped height.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      reference(
        'https://www.theb1m.com/video/why-is-vegas-building-a-massive-guitar',
        'Construction photography shows the concrete podium and independent retained hotel.',
      ),

      reference(
        'https://www.casino.org/news/video-hard-rock-las-vegas-construction-update/',
        'November 14, 2026 site photographs and description show the glass-clad 542 ft body, around one-third of the future neck installed and replacement glazing on the old Mirage.',
      ),
      reference(
        'https://mapcarta.com/W1468774558',
        'Guitar Tower construction anchor, OSM way 1468774558.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
    ],
    build: guitarHotel,
  },
];
