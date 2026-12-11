import {
  beam,
  loft,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  cornice: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_marble', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.94 },
  glazing: { slot: 'window', graph: 'window_punched', roughness: 0.52 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metallic: 0.1 },
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
};
const tone = {
  ochre: rgb('e2c8a6'),
  red: rgb('b05747'),
  redLight: rgb('ba6050'),
  redShadow: rgb('974638'),
  side: rgb('ac6654'),
  plaster: rgb('ddcab3'),
  ivory: rgb('dbd8cb'),
  white: rgb('e6e0d4'),
  slate: rgb('625e5c'),
  shutter: rgb('304b48'),
  glass: rgb('617b8b'),
  dark: rgb('524139'),
  wrought: rgb('363b3a'),
  courtPaving: rgb('999188'),
  lion: rgb('cdc3ab'),
};
const [x0, x1, z0, z1] = site.bbox,
  [cx0, cx1, cz0, cz1] = site.courtBox;
const eave = 19.7,
  foot = Math.min(...site.terrain.outer) - site.datum - 0.44;
const top = 23.7,
  bayCenters = [-10.6, -7.07, -3.535, 0, 3.535, 7.07, 10.6];
const courtSpans = Math.min(cx1 - cx0, cz1 - cz0);
const tiers = [
  { bottom: 4.54, top: 8.06, width: 1.61, tall: true },
  { bottom: 8.8, top: 10.18, width: 1.32, tall: false },
  { bottom: 11.78, top: 15.3, width: 1.61, tall: true },
  { bottom: 16.31, top: 17.91, width: 1.29, tall: false },
];

function face(out, material, vertices, color, target) {
  const n = normalFor(...vertices);
  if (n.reduce((total, v, i) => total + v * target[i], 0) < 0) vertices.reverse();
  quad(out, material, vertices, normalFor(...vertices), color);
}
function wallAt(origin, axis, normal) {
  const pos = (u, y, d = 0) => [
    origin[0] + axis[0] * u + normal[0] * d,
    y,
    origin[1] + axis[1] * u + normal[1] * d,
  ];
  return { pos, normal: [normal[0], 0, normal[1]] };
}
function wallPanel(out, wall, material, u0, u1, low, high, depth, color) {
  const p = wall.pos;
  face(
    out,
    material,
    [p(u0, low, depth), p(u1, low, depth), p(u1, high, depth), p(u0, high, depth)],
    color,
    wall.normal,
  );
}
function horizontal(out, wall, material, u0, u1, y, depth, width, height, color) {
  beam(out, material, wall.pos(u0, y, depth), wall.pos(u1, y, depth), height, width, color);
}
function vertical(out, wall, material, x, lo, hi, depth, width, thickness, color) {
  const p = wall.pos;
  beam(out, material, p(x, lo, depth), p(x, hi, depth), width, thickness, color);
}
function pediment(out, wall, x, y, width, rise, detail) {
  const p = wall.pos,
    half = width / 2;
  const sections = detail >= 2 ? 7 : 3;
  for (let i = 0; i < sections; i++) {
    const a = i / sections,
      b = (i + 1) / sections;
    const pt = (t) => p(x + (t - 0.5) * width, y + rise * Math.sin(Math.PI * t), 0.16);
    beam(out, 'cornice', pt(a), pt(b), 0.13, 0.15, tone.redLight);
  }
  if (detail === 3) {
    for (const dir of [-1, 1])
      sphere(
        out,
        'cornice',
        p(x + dir * (half - 0.17), y - 0.04, 0.18),
        [0.17, 0.185, 0.11],
        tone.red,
        7,
        4,
      );
    sphere(out, 'cornice', p(x, y + 0.12, 0.18), [0.21, 0.25, 0.11], tone.redLight, 8, 4);
  }
}

function windowAssembly(
  out,
  wall,
  center,
  low,
  high,
  width,
  detail,
  { tall = false, doorlight = false, facade = false } = {},
) {
  const left = center - width / 2,
    right = center + width / 2;
  const shutterWidth = tall ? 0.58 : 0.43;
  if (facade)
    wallPanel(
      out,
      wall,
      'cornice',
      left - 0.25,
      right + 0.25,
      low - 0.17,
      high + 0.22,
      0.036,
      tone.red,
    );
  wallPanel(out, wall, 'glazing', left, right, low, high, 0.066, tone.glass);
  const shutterColor = doorlight ? tone.white : tone.shutter;
  const margin = doorlight ? shutterWidth : 0.045;
  for (const direction of [-1, 1]) {
    const near = center + direction * (doorlight ? width / 2 : margin);
    const far = near + direction * shutterWidth;
    const a = Math.min(near, far),
      b = Math.max(near, far);
    if (tall || !doorlight)
      wallPanel(out, wall, 'wood', a, b, low + 0.035, high - 0.055, 0.102, shutterColor);
    if (detail >= 2 && (tall || !doorlight)) {
      horizontal(
        out,
        wall,
        'wood',
        a + 0.03,
        b - 0.03,
        (low + high) / 2,
        0.142,
        0.03,
        0.065,
        shutterColor,
      );
      if (detail >= 3)
        for (const fraction of [0.21, 0.34, 0.68, 0.81])
          horizontal(
            out,
            wall,
            'wood',
            a + 0.035,
            b - 0.035,
            low + (high - low) * fraction,
            0.122,
            0.032,
            0.038,
            shutterColor,
          );
    }
  }
  if (detail >= 2) {
    for (const x of [left, right])
      vertical(
        out,
        wall,
        'cornice',
        x,
        low - 0.11,
        high + 0.08,
        0.108,
        0.106,
        0.084,
        facade ? tone.redLight : tone.plaster,
      );
    horizontal(
      out,
      wall,
      'stone',
      left - 0.13,
      right + 0.13,
      low - 0.075,
      0.165,
      0.18,
      0.11,
      tone.ivory,
    );
    if (doorlight || detail >= 2) {
      vertical(out, wall, 'wood', center, low, high, 0.105, 0.055, 0.054, tone.white);
      for (const f of [0.29, 0.58, 0.81])
        horizontal(
          out,
          wall,
          'wood',
          left,
          right,
          low + (high - low) * f,
          0.104,
          0.075,
          0.045,
          tone.white,
        );
    }
  }
  if (facade && tall && detail >= 1)
    pediment(out, wall, center, high + 0.19, width + 0.48, 0.35, detail);
}

function balcony(out, wall, left, right, y, projection, detail) {
  const p = wall.pos;
  const trim = wall === frontWall ? 'stone' : 'paving';
  horizontal(out, wall, trim, left, right, y, projection * 0.46, projection, 0.2, tone.ivory);
  const railDepth = projection - 0.045,
    railY = y + 0.87;
  horizontal(out, wall, 'stone', left, right, railY, railDepth, 0.19, 0.14, tone.ivory);
  for (const x of [left + 0.08, right - 0.08]) {
    vertical(out, wall, 'stone', x, y + 0.08, railY + 0.07, railDepth, 0.24, 0.215, tone.ivory);
    beam(out, 'stone', p(x, railY, 0.03), p(x, railY, railDepth), 0.136, 0.125, tone.ivory);
  }
  const count = Math.max(
    2,
    Math.round((right - left) / (detail === 0 ? 2.8 : detail <= 2 ? 0.7 : 0.52)),
  );
  for (let i = 1; i < count; i++) {
    const x = left + ((right - left) * i) / count;
    if (detail <= 2)
      vertical(out, wall, 'stone', x, y + 0.1, railY - 0.03, railDepth, 0.104, 0.104, tone.ivory);
    else {
      const base = p(x, 0, railDepth);
      lathe(
        out,
        'stone',
        [base[0], base[2]],
        [
          [y + 0.1, 0.072, 0.072],
          [y + 0.29, 0.094, 0.094],
          [y + 0.52, 0.057, 0.057],
          [railY - 0.036, 0.081, 0.081],
        ],
        detail === 3 ? 8 : 6,
        tone.ivory,
      );
    }
  }
  if (detail >= 1 && projection > 0.42) {
    const supports = Math.max(2, Math.round((right - left) / 1.56));
    for (let i = 0; i < supports; i++) {
      const x = left + 0.24 + ((right - left - 0.48) * i) / (supports - 1);
      beam(
        out,
        'stone',
        p(x, y - 0.49, 0.065),
        p(x, y - 0.12, railDepth * 0.8),
        0.19,
        0.19,
        tone.lion,
      );
    }
  }
}

const frontWall = wallAt([0, z0], [1, 0], [0, -1]);
const southWall = wallAt([0, z1], [1, 0], [0, 1]);
const westWall = wallAt([x0, 0], [0, 1], [-1, 0]);
const eastWall = wallAt([x1, 0], [0, 1], [1, 0]);
function frontage(out, detail) {
  const portalWidth = 1.52,
    portalTop = 3.47,
    p = frontWall.pos;
  for (const [a, b] of [
    [x0, -portalWidth],
    [portalWidth, x1],
  ])
    wallPanel(out, frontWall, 'wall', a, b, foot, 4.26, 0, tone.redShadow);
  wallPanel(out, frontWall, 'wall', -portalWidth, portalWidth, portalTop, 4.26, 0, tone.redShadow);
  wallPanel(out, frontWall, 'wall', x0, x1, 4.26, eave, 0, tone.ochre);
  for (const dir of [-1, 1])
    vertical(
      out,
      frontWall,
      'stone',
      dir * (portalWidth + 0.13),
      0.11,
      portalTop,
      0.14,
      0.23,
      0.24,
      tone.ivory,
    );
  horizontal(
    out,
    frontWall,
    'stone',
    -1.86,
    1.86,
    portalTop + 0.02,
    0.157,
    0.292,
    0.23,
    tone.ivory,
  );
  for (const dir of [-1, 1]) {
    const edge = dir * portalWidth;
    face(
      out,
      'paving',
      [p(edge, 0.03), [edge, 0.03, cz0], [edge, portalTop, cz0], p(edge, portalTop)],
      tone.plaster,
      [-dir, 0, 0],
    );
  }
  face(
    out,
    'paving',
    [
      [-portalWidth, portalTop, z0],
      [portalWidth, portalTop, z0],
      [portalWidth, portalTop, cz0],
      [-portalWidth, portalTop, cz0],
    ],
    tone.plaster,
    [0, -1, 0],
  );
  face(
    out,
    'paving',
    [
      [-portalWidth, 0.025, z0],
      [portalWidth, 0.025, z0],
      [portalWidth, -0.16, cz0],
      [-portalWidth, -0.16, cz0],
    ],
    tone.courtPaving,
    [0, 1, 0],
  );
  for (const y of [4.3, 10.64, 11.38, 15.93, 18.62, 19.65]) {
    horizontal(
      out,
      frontWall,
      'cornice',
      x0 - 0.12,
      x1 + 0.12,
      y,
      0.108,
      y > 18 ? 0.58 : 0.41,
      y > 18 ? 0.25 : 0.155,
      tone.red,
    );
  }
  const divisions = [x0 + 0.2, -8.83, -5.3, -1.767, 1.767, 5.3, 8.83, x1 - 0.2];
  for (const x of divisions) {
    vertical(out, frontWall, 'cornice', x, 4.27, 19.56, 0.039, 0.42, 0.16, tone.red);
    if (detail >= 2)
      for (let y = 4.57; y < 19.42; y += 0.85)
        vertical(out, frontWall, 'cornice', x, y, y + 0.59, 0.116, 0.53, 0.087, tone.redLight);
  }
  for (const [i, center] of bayCenters.entries()) {
    for (const tier of tiers) {
      const doorlight = i >= 2 && i <= 4;
      windowAssembly(out, frontWall, center, tier.bottom, tier.top, tier.width, detail, {
        tall: tier.tall,
        doorlight,
        facade: true,
      });
    }
    if (i !== 3) windowAssembly(out, frontWall, center, 0.96, 2.74, 1.14, detail, { tall: false });
    if (i < 2 || i > 4)
      for (const y of [4.42, 11.65]) {
        if (detail >= 2) balcony(out, frontWall, center - 1.15, center + 1.15, y, 0.24, 1);
        else
          horizontal(
            out,
            frontWall,
            'stone',
            center - 1.1,
            center + 1.1,
            y + 0.15,
            0.1,
            0.16,
            0.24,
            tone.ivory,
          );
      }
  }
  for (const y of [4.39, 11.62]) balcony(out, frontWall, -5.17, 5.17, y, 1.03, detail);
  if (detail >= 2) {
    const [x, y, z] = p(0, 3.925, 0.26);
    sphere(
      out,
      'stone',
      [x, y, z],
      [0.36, 0.47, 0.128],
      tone.lion,
      detail >= 2 ? 12 : 8,
      detail >= 2 ? 7 : 5,
    );
    for (const dir of [-1, 1]) {
      sphere(
        out,
        'stone',
        p(dir * 0.58, 3.88, 0.22),
        [0.23, 0.33, 0.18],
        tone.lion,
        detail >= 2 ? 10 : 7,
        5,
      );
      sphere(out, 'stone', p(dir * 0.58, 4.17, 0.23), [0.155, 0.16, 0.15], tone.lion, 8, 5);
    }
  }
  if (detail >= 2) {
    beam(out, 'iron', p(0, 12.51, 1.06), p(0, 12.08, 2.18), 0.046, 0.047, tone.wrought);
    const colors = [rgb('398157'), rgb('ece9dd'), rgb('ad4043')];
    for (const [i, color] of colors.entries()) {
      const a = -0.54 + i * 0.36,
        b = a + 0.36;
      const points = [p(a, 12.38, 1.71), p(b, 12.38, 1.74), p(b, 11.58, 1.81), p(a, 11.54, 1.78)];
      quad(out, 'wood', points, normalFor(...points), color);
      points.reverse();
      quad(out, 'wood', points, normalFor(...points), color);
    }
  }
}

function otherWall(out, wall, left, right, spacing, detail) {
  wallPanel(out, wall, 'wall', left, right, foot, eave, 0, tone.side);
  for (const y of [4.28, 11.44, 19.56])
    horizontal(out, wall, 'cornice', left, right, y, 0.11, 0.23, 0.14, tone.red);
  for (const center of spacing)
    for (const tier of tiers) {
      windowAssembly(out, wall, center, tier.bottom, tier.top, 1.29, Math.max(0, detail - 1), {
        tall: tier.tall,
      });
    }
}

function archBay(out, wall, left, right, base, spring, rise, detail, columns) {
  const p = wall.pos,
    width = right - left,
    half = width / 2,
    center = (left + right) / 2;
  const steps = [5, 6, 12, 16][detail],
    top = spring + rise + 0.19;
  const curve = (i, d) =>
    p(
      center + half * Math.cos((i * Math.PI) / steps),
      spring + rise * Math.sin((i * Math.PI) / steps),
      d,
    );
  for (let i = 0; i < steps; i++) {
    const a = curve(i, 0),
      b = curve(i + 1, 0);
    const highA = [a[0], top, a[2]],
      highB = [b[0], top, b[2]];
    face(out, 'wall', [a, b, highB, highA], tone.plaster, wall.normal);
    if (detail >= 2) {
      const ar = curve(i, -0.55),
        br = curve(i + 1, -0.55);
      face(out, 'stone', [a, b, br, ar], tone.ivory, [0, -1, 0]);
    }
  }
  for (const x of columns) {
    const [xx, _, zz] = p(x, 0, 0),
      radius = 0.205;
    if (detail <= 2) vertical(out, wall, 'stone', x, base, spring, 0.025, 0.34, 0.34, tone.ivory);
    else
      lathe(
        out,
        'stone',
        [xx, zz],
        [
          [base, radius + 0.09, radius + 0.09],
          [base + 0.18, radius + 0.03, radius + 0.03],
          [base + 0.24, radius, radius],
          [spring - 0.17, radius * 0.85, radius * 0.85],
          [spring, radius + 0.077, radius + 0.077],
        ],
        detail === 3 ? 10 : 7,
        tone.ivory,
      );
  }
  return top;
}

function courtyard(out, detail) {
  box(out, 'paving', [cx0, -0.29, cz0], [cx1, -0.16, cz1], tone.courtPaving);
  const corners = [
    [wallAt([0, cz0], [1, 0], [0, 1]), cx0, cx1],
    [wallAt([0, cz1], [1, 0], [0, -1]), cx0, cx1],
    [wallAt([cx0, 0], [0, 1], [1, 0]), cz0, cz1],
    [wallAt([cx1, 0], [0, 1], [-1, 0]), cz0, cz1],
  ];
  for (const [side, [wall, left, right]] of corners.entries()) {
    let topY;
    const span = (right - left) / 3;
    for (const base of [-0.16, 5.05]) {
      for (let i = 0; i < 3; i++) {
        const a = left + i * span,
          b = a + span;
        const columns = [];
        if (i > 0 || side < 2) columns.push(a);
        if (i === 2 && side < 2) columns.push(b);
        topY = archBay(out, wall, a, b, base, base + 2.38, 1.36, detail, columns);
        const exteriorFrontPassage = side === 0 && i === 1 && base < 0;
        if (!exteriorFrontPassage)
          wallPanel(out, wall, 'wall', a + 0.02, b - 0.02, base - 0.06, topY, -1.18, tone.plaster);
      }
      horizontal(out, wall, 'cornice', left, right, topY + 0.22, 0.165, 0.27, 0.29, tone.red);
      if (base > 0)
        balcony(out, wall, left + 0.07, right - 0.07, base + 0.15, 0.24, detail === 1 ? 0 : detail);
    }
    wallPanel(out, wall, 'wall', left, right, topY, eave, 0, tone.ochre);
    for (let i = 0; i < 3; i++)
      for (const y of [11, 15.2]) {
        windowAssembly(
          out,
          wall,
          left + (i + 0.5) * span,
          y,
          y + 1.85,
          1.15,
          Math.max(0, detail - 1),
          {},
        );
      }
  }
  if (detail >= 2)
    for (let i = 1; i < 7; i++) {
      const x = cx0 + (courtSpans * i) / 7;
      face(
        out,
        'paving',
        [
          [x, -0.153, cz0],
          [x + 0.038, -0.153, cz0],
          [x + 0.038, -0.153, cz1],
          [x, -0.153, cz1],
        ],
        tone.ivory,
        [0, 1, 0],
      );
    }
}

function hip(out, left, right, near, far, crest) {
  const mid = (near + far) / 2,
    cut = Math.min((far - near) * 0.43, (right - left) * 0.23);
  const ring = (a, b, c, d, y) => [
    [a, y, c],
    [a, y, d],
    [b, y, d],
    [b, y, c],
  ];
  loft(
    out,
    'roof',
    [
      ring(left, right, near, far, eave - 0.025),
      ring(left + cut, right - cut, mid - 0.097, mid + 0.097, crest),
    ],
    tone.slate,
  );
}
function roofs(out, detail) {
  hip(out, x0 - 0.16, x1 + 0.16, z0 - 0.2, cz0 - 0.01, top);
  hip(out, x0 - 0.16, x1 + 0.16, cz1 + 0.01, z1 + 0.2, 22.6);
  hip(out, x0 - 0.17, cx0 - 0.02, cz0, cz1, 21.96);
  hip(out, cx1 + 0.02, x1 + 0.17, cz0, cz1, 21.96);
  if (detail >= 1) {
    for (const x of [-7.1, -3.55, 0, 3.55, 7.1]) {
      box(out, 'wall', [x - 0.69, 20.71, z0 + 2.58], [x + 0.69, 22.74, z0 + 3.93], tone.plaster);
      const w = wallAt([0, z0 + 2.57], [1, 0], [0, -1]);
      windowAssembly(out, w, x, 21.73, 22.53, 0.7, detail >= 2 ? 1 : 0, { doorlight: true });
      box(out, 'roof', [x - 0.82, 22.68, z0 + 2.48], [x + 0.82, 22.85, z0 + 4.04], tone.slate);
    }
    for (const [x, z] of [
      [-5.6, -7.1],
      [6.4, -6.16],
      [9.3, 11.8],
    ]) {
      box(out, 'wall', [x - 0.38, 21.6, z - 0.34], [x + 0.38, 24.01, z + 0.34], tone.side);
      box(out, 'stone', [x - 0.48, 23.95, z - 0.43], [x + 0.48, 24.14, z + 0.43], tone.ivory);
    }
  }
}

function build(out, detail) {
  frontage(out, detail);
  otherWall(out, southWall, x0, x1, [-10.2, -6.75, -3.4, 0, 3.4, 6.75, 10.2], detail);
  for (const wall of [westWall, eastWall])
    otherWall(out, wall, z0, z1, [-10.5, -6.2, -1.9, 2.4, 6.7, 10.9], detail);
  courtyard(out, detail);
  roofs(out, detail);
}

export function buildSkyline(out) {
  for (const [wall, left, right] of [
    [frontWall, x0, x1],
    [southWall, x0, x1],
    [eastWall, z0, z1],
    [westWall, z0, z1],
  ]) {
    wallPanel(out, wall, 'wall', left, right, foot, eave, 0, tone.side);
    const spacing = wall === frontWall || wall === southWall ? bayCenters : [-10, -6, -2, 2, 6, 10];
    for (const center of spacing)
      for (const tier of tiers.filter((tier) => tier.tall)) {
        wallPanel(
          out,
          wall,
          'glazing',
          center - 0.69,
          center + 0.69,
          tier.bottom,
          tier.top,
          0.035,
          tone.glass,
        );
      }
  }
  for (const y of [4.39, 11.62]) {
    horizontal(out, frontWall, 'stone', -5.17, 5.17, y, 0.41, 1.01, 0.23, tone.ivory);
    horizontal(out, frontWall, 'cornice', x0, x1, y - 0.22, 0.075, 0.19, 0.21, tone.redShadow);
  }
  for (const center of bayCenters) {
    vertical(out, frontWall, 'cornice', center - 1.5, 4.36, 19.36, 0.06, 0.19, 0.18, tone.redLight);
  }
  for (const [wall, left, right] of [
    [wallAt([0, cz0], [1, 0], [0, 1]), cx0, cx1],
    [wallAt([0, cz1], [1, 0], [0, -1]), cx0, cx1],
    [wallAt([cx0, 0], [0, 1], [1, 0]), cz0, cz1],
    [wallAt([cx1, 0], [0, 1], [-1, 0]), cz0, cz1],
  ])
    wallPanel(out, wall, 'wall', left, right, -0.2, eave, 0, tone.plaster);
  roofs(out, 0);
}
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
