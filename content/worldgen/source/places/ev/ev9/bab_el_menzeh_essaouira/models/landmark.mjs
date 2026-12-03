import {
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.65 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.87 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
};
const {
  axis,
  front,
  shape: { halfWidth: width, halfDepth: depth, foundation: base, eaves, ridge, ports, window },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const plasterRear = rgb('c1ac97');
const plasterFront = rgb('c6a280');
const stone = rgb('a59176');
const pale = rgb('b9a183');
const dark = rgb('3d3531');
const moss = rgb('4e6242');
const grove = rgb('5f7251');
const cinder = rgb('434f3b');
const shadow = rgb('858073');
const brick = rgb('aa795e');
const windowBlue = rgb('33455a');
const stoneColors = ['a89579', 'a68e71', 'ae9b7f', '93836f', 'b39e81', '9b896e'].map(rgb);
const roofColors = ['536747', '5b704b', '566b49', '637550', '4b6043', '586a4e', '627251'].map(rgb);
const flakes = ['ba977b', 'ac856a', 'b28a71', 'bf9a78', 'caa78a', 'bd9983'].map(rgb);

function poly(out, slot, points, color, reverse = false) {
  const p = (reverse ? points.toReversed() : points).map(([u, y, v]) => P(u, y, v));
  if (p.length === 3) tri(out, slot, ...p, color);
  else quad4(out, slot, ...p, color);
}

function box(out, slot, a, b, y0, y1, v0, v1, tone, bottom = true) {
  if (b - a > 0.0001 && y1 - y0 > 0.0001 && v1 - v0 > 0.0001)
    fbox(out, slot, { P }, a, b, y0, y1, v0, v1, tone, { bottom });
}

function face(out, slot, u0, u1, y0, y1, v, direction, color) {
  poly(
    out,
    slot,
    [
      [u0, y0, v],
      [u1, y0, v],
      [u1, y1, v],
      [u0, y1, v],
    ],
    color,
    direction < 0,
  );
}

function profiles(port, steps) {
  return roundArch(port.radius, steps).map(([u, y], i) => [
    port.center + u,
    i === 0 || i === steps ? port.spring : port.spring + y,
  ]);
}

function portal(out, port, level) {
  const steps = [8, 10, 18, 26][level];
  const arc = profiles(port, steps);
  const reversed = arc.toReversed();
  for (let i = 0; i < steps; i++) {
    const [a, b] = reversed.slice(i, i + 2);
    poly(
      out,
      'stone',
      [
        [a[0], a[1], -depth],
        [b[0], b[1], -depth],
        [b[0], b[1], depth],
        [a[0], a[1], depth],
      ],
      shadow,
      true,
    );
  }
  const left = port.center - port.radius;
  const right = port.center + port.radius;
  poly(
    out,
    'stone',
    [
      [left, base, depth],
      [left, port.spring, depth],
      [left, port.spring, -depth],
      [left, base, -depth],
    ],
    shadow,
    true,
  );
  poly(
    out,
    'stone',
    [
      [right, base, -depth],
      [right, port.spring, -depth],
      [right, port.spring, depth],
      [right, base, depth],
    ],
    shadow,
    true,
  );

  const lip = 0.209;
  for (const direction of [-1, 1]) {
    const v = direction * (depth + 0.037);
    const outer = profiles({ ...port, radius: port.radius + lip }, steps);
    for (let i = 0; i < steps; i++) {
      const [a, b] = arc.slice(i, i + 2);
      const [c, d] = outer.slice(i, i + 2);
      const mortar = level > 1 ? 0.024 : 0;
      const step = (p, q, t) => p.map((x, j) => x + (q[j] - x) * t);
      const ring = [step(a, b, mortar), step(b, a, mortar), step(d, c, mortar), step(c, d, mortar)];
      poly(
        out,
        'stone',
        ring.map(([u, y]) => [u, y, v]),
        stoneColors[(i + steps + direction) % stoneColors.length],
        direction < 0,
      );
      if (level > 0) {
        poly(
          out,
          'stone',
          [
            [a[0], a[1], v],
            [a[0], a[1], direction * depth],
            [b[0], b[1], direction * depth],
            [b[0], b[1], v],
          ],
          stone,
          direction < 0,
        );
      }
    }
    const rows = level < 2 ? 1 : 8;
    for (const side of [-1, 1]) {
      const inboard = port.center + port.radius * side;
      const outboard = inboard + lip * side;
      const [a, b] = [inboard, outboard].sort((x, z) => x - z);
      for (let i = 0; i < rows; i++) {
        const top = (port.spring * (i + 1)) / rows;
        const low = (port.spring * i) / rows + (level > 1 ? 0.012 : 0);
        face(
          out,
          'stone',
          a,
          b,
          low,
          top,
          v,
          direction,
          stoneColors[(i + 2 + side + direction) % stoneColors.length],
        );
      }
    }
  }
}

function lowerFacade(out, level, direction, color) {
  const v = direction * depth;
  const steps = [8, 10, 18, 26][level];
  let left = -width;
  for (const port of ports) {
    const arc = profiles(port, steps);
    const u0 = port.center - port.radius;
    const u1 = port.center + port.radius;
    face(out, 'plaster', left, u0, base, 3.72, v, direction, color);
    for (let i = 0; i < steps; i++) {
      const [a, b] = arc.slice(i, i + 2);
      poly(
        out,
        'plaster',
        [
          [a[0], a[1], v],
          [b[0], b[1], v],
          [b[0], 3.72, v],
          [a[0], 3.72, v],
        ],
        color,
        direction < 0,
      );
    }
    left = u1;
  }
  face(out, 'plaster', left, width, base, 3.72, v, direction, color);
}

function upperWindow(out, direction, level, color) {
  const { center, low, high, halfWidth } = window;
  const a = center - halfWidth;
  const b = center + halfWidth;
  const v = direction * depth;
  const recess = v - direction * 0.263;
  face(out, 'plaster', -width, width, 3.72, low, v, direction, color);
  face(out, 'plaster', -width, width, high, eaves, v, direction, color);
  face(out, 'plaster', -width, a, low, high, v, direction, color);
  face(out, 'plaster', b, width, low, high, v, direction, color);
  face(out, 'window', a, b, low, high, recess, direction, dark);
  const positive = direction > 0;
  poly(
    out,
    'stone',
    [
      [a, low, recess],
      [b, low, recess],
      [b, low, v],
      [a, low, v],
    ],
    shadow,
    positive,
  );
  poly(
    out,
    'stone',
    [
      [a, high, v],
      [b, high, v],
      [b, high, recess],
      [a, high, recess],
    ],
    shadow,
    positive,
  );
  poly(
    out,
    'stone',
    [
      [a, low, v],
      [a, high, v],
      [a, high, recess],
      [a, low, recess],
    ],
    shadow,
    positive,
  );
  poly(
    out,
    'stone',
    [
      [b, low, recess],
      [b, high, recess],
      [b, high, v],
      [b, low, v],
    ],
    shadow,
    positive,
  );
  const proud = v + direction * 0.033;
  const jamb = 0.156;
  for (const [lo, hi] of [
    [a - jamb, a],
    [b, b + jamb],
  ]) {
    face(out, 'stone', lo, hi, low, high, proud, direction, stone);
    if (level > 1)
      for (let i = 1; i < 6; i++) {
        const y = low + ((high - low) * i) / 6;
        face(out, 'stone', lo, hi, y, y + 0.023, proud + direction * 0.002, direction, shadow);
      }
  }
  face(out, 'stone', a - jamb, b + jamb, low - 0.16, low, proud, direction, pale);
  face(out, 'stone', a - jamb, b + jamb, high, high + 0.148, proud, direction, stone);
  if (level > 0) {
    const inner = recess + direction * 0.012;
    const elev = [
      [a + 0.12, center - 0.035],
      [center + 0.035, b - 0.12],
    ];
    for (const [l, r] of elev)
      face(out, 'window', l, r, low + 0.13, high - 0.13, inner, direction, windowBlue);
    const near = recess + direction * 0.091;
    const [v0, v1] = [recess + direction * 0.038, near].sort((a, b) => a - b);
    const cols = level > 1 ? 6 : 3;
    for (let i = 0; i < cols; i++) {
      const u = a + 0.116 + ((b - a - 0.232) * i) / (cols - 1);
      box(out, 'metal', u - 0.014, u + 0.014, low + 0.115, high - 0.115, v0, v1, dark, false);
    }
    const count = level > 1 ? 8 : 3;
    for (let i = 0; i < count; i++) {
      const y = low + 0.127 + ((high - low - 0.254) * i) / (count - 1);
      box(out, 'metal', a + 0.115, b - 0.115, y - 0.017, y + 0.017, v0, v1, dark, false);
    }
  }
}

function facadeTrim(out, level, direction) {
  const v = direction * (depth + 0.028);
  const belt = [3.72, 4.073];
  face(out, 'stone', -width, width, ...belt, v, direction, stone);
  for (const [a, b] of [
    [-width, -width + 0.3],
    [width - 0.3, width],
  ]) {
    const rows = level < 2 ? 1 : 18;
    for (let i = 0; i < rows; i++) {
      const y0 = (eaves * i) / rows;
      const y1 = (eaves * (i + 1)) / rows;
      face(
        out,
        'stone',
        a,
        b,
        y0,
        y1 - 0.023,
        v + direction * 0.005,
        direction,
        stoneColors[i % stoneColors.length],
      );
    }
  }
  if (level === 0) return;
  face(
    out,
    'stone',
    -width,
    width,
    belt[0] - 0.026,
    belt[0] + 0.012,
    v + direction * 0.011,
    direction,
    pale,
  );
  face(
    out,
    'stone',
    -width,
    width,
    belt[1] - 0.012,
    belt[1] + 0.026,
    v + direction * 0.011,
    direction,
    pale,
  );
  const stones = level > 1 ? 66 : 30;
  for (let i = 0; i < stones; i++) {
    const u = -0.5 + (15 * i) / stones;
    const start = u - width + 0.62;
    const step = 14.48 / stones;
    const skew = 0.135 * (i < stones / 2 ? -1 : 1);
    const shift = v + direction * 0.016;
    const y0 = belt[0] + 0.024;
    const y1 = belt[1] - 0.024;
    poly(
      out,
      'stone',
      [
        [start, y0, shift],
        [start + step, y0, shift],
        [start + step + skew, y1, shift],
        [start + skew, y1, shift],
      ],
      stoneColors[i % 6],
      direction < 0,
    );
  }

  if (level > 1) {
    const wearZones = [
      [-7.26, -5.38],
      [-2.14, -1.65],
      [1.65, 2.29],
      [5.13, 7.21],
    ];
    for (const [i, [a, b]] of wearZones.entries()) {
      const chips = level === 2 ? 13 : 20;
      for (let j = 0; j < chips; j++) {
        const u = a + ((b - a - 0.2) * ((j * 29 + i * 11) % 53)) / 53;
        const y = 0.153 + (2.1 * ((j * 17 + i * 7) % 79)) / 79;
        const w = 0.077 + (0.11 * ((j * 11) % 13)) / 13;
        const q = v + 0.012 * direction;
        poly(
          out,
          'plaster',
          [
            [u, y, q],
            [u + w, y + 0.017, q],
            [u + w * 0.76, y + 0.09, q],
            [u + w * 0.15, y + 0.12, q],
          ],
          flakes[(i + j) % 6],
          direction < 0,
        );
      }
    }
  }
}

function gateEnds(out) {
  for (const sign of [-1, 1]) {
    const u = sign * width;
    poly(
      out,
      'plaster',
      [
        [u, base, depth],
        [u, base, -depth],
        [u, eaves, -depth],
        [u, eaves, depth],
      ],
      plasterRear,
      sign < 0,
    );
    poly(
      out,
      'plaster',
      [
        [u, eaves, depth],
        [u, eaves, -depth],
        [u, ridge, 0],
      ],
      plasterRear,
      sign < 0,
    );
  }
}

function roof(out, level) {
  const roofU = 8.12;
  const roofV = 2.055;
  const ridgeU = 7.73;
  const capping = 0.115;
  const height = (v) => ridge - (Math.abs(v) / roofV) * (ridge - eaves);
  for (const direction of [-1, 1]) {
    const v = direction * roofV;
    poly(
      out,
      'roof',
      [
        [-roofU, eaves, v],
        [roofU, eaves, v],
        [ridgeU, ridge, 0],
        [-ridgeU, ridge, 0],
      ],
      moss,
      direction < 0,
    );
    poly(
      out,
      'wood',
      [
        [-roofU, eaves - 0.135, v],
        [roofU, eaves - 0.135, v],
        [roofU, eaves, v],
        [-roofU, eaves, v],
      ],
      brick,
      direction < 0,
    );
    poly(
      out,
      'wood',
      [
        [-roofU, eaves - 0.135, v],
        [roofU, eaves - 0.135, v],
        [roofU, eaves - 0.135, 0],
        [-roofU, eaves - 0.135, 0],
      ],
      dark,
      direction > 0,
    );
    if (level < 1) continue;
    const rows = level === 1 ? 2 : level === 2 ? 4 : 6;
    const flutes = level === 1 ? 36 : level === 2 ? 69 : 94;
    for (let f = 0; f < flutes; f++) {
      const u = -ridgeU + 0.085 + ((ridgeU * 2 - 0.17) * f) / (flutes - 1);
      const fluteWidth = level === 1 ? 0.077 : level === 2 ? 0.068 : 0.059;
      for (let l = 0; l < rows; l++) {
        const v0 = direction * (0.053 + ((roofV - 0.061) * l) / rows);
        const v1 = direction * (0.053 + ((roofV - 0.061) * (l + 0.94)) / rows);
        const a = height(v0);
        const b = height(v1);
        const color = roofColors[(f + 3 * l + direction + 7) % 7];
        poly(
          out,
          'roof',
          [
            [u - fluteWidth, a + 0.008, v0],
            [u, a + 0.089, v0],
            [u, b + 0.073, v1],
            [u - fluteWidth, b + 0.008, v1],
          ],
          color,
          direction > 0,
        );
        poly(
          out,
          'roof',
          [
            [u, a + 0.089, v0],
            [u + fluteWidth, a + 0.008, v0],
            [u + fluteWidth, b + 0.008, v1],
            [u, b + 0.073, v1],
          ],
          grove,
          direction > 0,
        );
        if (level > 1)
          poly(
            out,
            'roof',
            [
              [u - fluteWidth, b + 0.008, v1],
              [u, b + 0.073, v1],
              [u + fluteWidth, b + 0.008, v1],
            ],
            cinder,
            direction < 0,
          );
      }
    }
  }
  for (const sign of [-1, 1]) {
    const u = sign * roofU;
    poly(
      out,
      'stone',
      [
        [u, eaves, roofV],
        [u, eaves, -roofV],
        [sign * ridgeU, ridge, 0],
      ],
      pale,
      sign < 0,
    );
    poly(
      out,
      'wood',
      [
        [u, eaves - 0.135, roofV],
        [u, eaves - 0.135, -roofV],
        [u, eaves, -roofV],
        [u, eaves, roofV],
      ],
      brick,
      sign < 0,
    );
  }
  box(out, 'roof', -ridgeU, ridgeU, ridge - 0.022, ridge + capping, -0.094, 0.094, moss);
}

function build(out, level) {
  for (const direction of [-1, 1]) {
    const paint = direction > 0 ? plasterRear : plasterFront;
    lowerFacade(out, level, direction, paint);
    upperWindow(out, direction, level, paint);
    facadeTrim(out, level, direction);
  }
  for (const port of ports) portal(out, port, level);
  gateEnds(out);
  roof(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
