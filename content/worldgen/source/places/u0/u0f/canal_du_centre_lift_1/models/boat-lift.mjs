import {
  abox,
  fbox,
  facade,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  coping: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  apron: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  caissonWater: {
    slot: 'trim',
    localRef: 'palette:#466769',
    name: 'open-caisson-water',
    roughness: 0.34,
  },
};

const palette = Object.fromEntries(
  Object.entries({
    steel: 'e1e2e3',
    shadowSteel: 'b0b4b6',
    tread: 'a2a6a7',
    gate: 'aab0b1',
    cab: 'bec4c4',
    glazing: '414950',
    ram: '424343',
    worn: '73796f',
    brick: 'cf9684',
    brickShade: 'a08071',
    cutStone: 'b6b7b3',
    apron: 'aaa69c',
    damp: '747b73',
    water: '496565',
    signal: 'a52b30',
    hall: 'cb8c75',
    hallTrim: 'b8775f',
    zinc: '9fa19e',
    gutter: '53635a',
    pane: '5d666a',
    paneLight: '9aa3a4',
  }).map(([name, hex]) => [name, rgb(hex)]),
);

const { caissons, frameStations, upperRise } = controls;
const centerX = -0.35;
const downstream = frameStations.at(-1).z;
const upstream = frameStations[0].z;
const lowerApron = 0.47;
const mainDeck = 15.42;

function box(out, slot, x0, x1, y0, y1, z0, z1, shade, bottom = true) {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], palette[shade], { bottom });
}

function extrudedSlope(out, slot, x0, x1, base0, base1, top0, top1, z0, z1, shade) {
  const a = [x0, base0, z1],
    b = [x1, base1, z1],
    c = [x1, top1, z1],
    d = [x0, top0, z1];
  const e = [x0, base0, z0],
    f = [x1, base1, z0],
    g = [x1, top1, z0],
    h = [x0, top0, z0];
  const color = palette[shade];
  for (const points of [
    [a, b, c, d],
    [f, e, h, g],
    [e, a, d, h],
    [b, f, g, c],
    [d, c, g, h],
    [e, f, b, a],
  ])
    quad4(out, slot, ...points, color);
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

// Square-profile girders with orthogonal metric faces, including inclining struts.
function member(out, a, b, width, depth = width, shade = 'steel', squareEnds = true) {
  const axis = b.map((k, i) => k - a[i]);
  const guide = Math.abs(axis[1]) > 0.85 * Math.hypot(...axis) ? [0, 0, 1] : [0, 1, 0];
  const u = cross(guide, axis);
  const v = cross(axis, u);
  const ul = Math.hypot(...u),
    vl = Math.hypot(...v);
  function profile(p) {
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([s, t]) =>
      p.map((e, i) => e + (((s * u[i]) / ul) * width) / 2 + (((t * v[i]) / vl) * depth) / 2),
    );
  }
  const front = profile(a),
    end = profile(b),
    color = palette[shade];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'steel', front[i], front[j], end[j], end[i], color);
  }
  if (squareEnds) {
    quad4(out, 'steel', front[3], front[2], front[1], front[0], color);
    quad4(out, 'steel', end[0], end[1], end[2], end[3], color);
  }
}

function flatMember(out, a, b, width, normal) {
  const span = cross(
    normal,
    b.map((value, i) => value - a[i]),
  );
  const half = width / (2 * Math.hypot(...span));
  const edge = (p, sign) => p.map((value, i) => value + sign * half * span[i]);
  const points = [edge(a, -1), edge(b, -1), edge(b, 1), edge(a, 1)];
  quad4(out, 'steel', ...points, palette.steel);
  quad4(out, 'steel', ...points.toReversed(), palette.steel);
}

function panelTruss(out, plane, min, max, low, high, panels, level, width = 0.19) {
  if (!level) {
    const normal = plane(min, low)[0] === plane(max, low)[0] ? [1, 0, 0] : [0, 0, 1];
    for (const y of [low, high]) flatMember(out, plane(min, y), plane(max, y), width, normal);
    for (let i = 0; i < panels; i++) {
      const a = min + ((max - min) * i) / panels,
        b = min + ((max - min) * (i + 1)) / panels;
      flatMember(out, plane(a, low), plane(b, high), width * 0.7, normal);
      flatMember(out, plane(b, low), plane(a, high), width * 0.7, normal);
    }
    return;
  }
  for (const y of [low, high]) member(out, plane(min, y), plane(max, y), width, width * 1.32);
  for (let i = 0; i < panels; i++) {
    const a = min + ((max - min) * i) / panels,
      b = min + ((max - min) * (i + 1)) / panels;
    member(out, plane(a, low), plane(b, high), width * 0.64, width * 0.75, 'steel', false);
    if (level >= 1)
      member(out, plane(b, low), plane(a, high), width * 0.64, width * 0.75, 'steel', false);
    if (level >= 2)
      member(out, plane(a, low), plane(a, high), width * 0.73, width * 0.8, 'shadowSteel', false);
  }
}

function cylinder(out, x, z, bottom, top, lowerRadius, upperRadius, sides, shade) {
  const vertices = (y, r) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = (2 * Math.PI * i) / sides;
      return [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
    });
  const a = vertices(bottom, lowerRadius),
    b = vertices(top, upperRadius),
    color = palette[shade];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, 'steel', a[i], b[i], b[j], a[j], color);
    tri(out, 'steel', [x, top, z], b[j], b[i], color);
  }
}

function column(out, x, z, bottom, top, side, level) {
  const width = side ? 2.45 : 1.36;
  const depth = side ? 1.94 : 1.56;
  const flare = side ? 0.89 : 0.05;
  const bays = [2, 3, 6, 6, 6][level];
  const point = (a, b, t) => [
    x + a * (width / 2 - t * flare),
    bottom + (top - bottom) * t,
    z + b * (depth / 2 - t * 0.34),
  ];
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  if (!level) {
    const ribs = [-1, 1].map((a) => (t) => [
      x + a * (width / 2 - t * flare),
      bottom + (top - bottom) * t,
      z,
    ]);
    for (const p of ribs) member(out, p(0), p(1), 0.24, 0.31, 'steel', false);
    for (const [a, b] of [
      [0, 0.5],
      [0.5, 1],
    ]) {
      flatMember(out, ribs[0](a), ribs[1](b), 0.19, [0, 0, 1]);
      flatMember(out, ribs[1](a), ribs[0](b), 0.19, [0, 0, 1]);
    }
    return;
  }
  for (const [a, b] of corners)
    member(out, point(a, b, 0), point(a, b, 1), 0.22, 0.22, 'steel', level >= 2);
  const faceCount = level >= 2 ? 4 : 2;
  for (let k = 0; k < faceCount; k++) {
    const i = faceCount === 2 ? k * 2 : k;
    const [a, b] = corners[i],
      [c, d] = corners[(i + 1) % 4];
    for (let j = 0; j < bays; j++) {
      const f = j / bays,
        g = (j + 1) / bays;
      member(out, point(a, b, f), point(c, d, f), 0.175, 0.16, 'steel', false);
      member(out, point(a, b, f), point(c, d, g), 0.127, 0.13, 'steel', false);
      if (level >= 1) member(out, point(c, d, f), point(a, b, g), 0.127, 0.13, 'steel', false);
    }
  }
}

function railing(out, min, max, at, y, alongX, level) {
  const pos = (u, h) => (alongX ? [u, h, at] : [at, h, u]);
  const tip = y + 0.97;
  member(out, pos(min, tip), pos(max, tip), 0.056, 0.064, 'steel');
  member(out, pos(min, y + 0.48), pos(max, y + 0.48), 0.037, 0.048, 'shadowSteel');
  const n = Math.ceil((max - min) / (level === 3 ? 1.45 : 2.8));
  for (let i = 0; i <= n; i++) {
    const u = min + ((max - min) * i) / n;
    member(out, pos(u, y), pos(u, tip), 0.059, 0.066, 'steel', false);
  }
}

function transverse(out, z, y, width, low, level, cabin = false) {
  const left = centerX - width / 2,
    right = centerX + width / 2;
  const depth = 0.83;
  if (!level) {
    panelTruss(out, (x, h) => [x, h, z], left, right, low, y, 3, level, 0.24);
  } else if (level === 1) {
    panelTruss(out, (x, h) => [x, h, z + 0.3], left, right, low, y, 5, level);
  } else {
    for (const side of [-1, 1])
      panelTruss(
        out,
        (x, h) => [x, h, z + (side * depth) / 2],
        left,
        right,
        low,
        y,
        level >= 2 ? 8 : 5,
        level,
      );
  }
  // No solid deck through the tall upstream gate truss. The lower spans carry narrow walks.
  if (level && y <= mainDeck + 1.2) {
    box(out, 'steel', left, right, y - 0.15, y, z - 0.51, z + 0.51, 'tread');
    if (level >= 2)
      for (const side of [-1, 1]) railing(out, left, right, z + 0.47 * side, y, true, level);
  }
  if (cabin) {
    box(
      out,
      'steel',
      centerX - 1.32,
      centerX + 1.32,
      low + 0.08,
      y + 0.17,
      z - 0.61,
      z + 0.67,
      'cab',
    );
    box(
      out,
      'steel',
      centerX - 0.66,
      centerX + 0.66,
      y - 0.81,
      y - 0.3,
      z + 0.67,
      z + 0.715,
      'glazing',
    );
    if (level >= 2)
      box(
        out,
        'steel',
        centerX - 0.037,
        centerX + 0.037,
        y - 0.81,
        y - 0.3,
        z + 0.716,
        z + 0.738,
        'steel',
      );
  }
}

function frames(out, level) {
  for (const frame of frameStations) {
    const { z, top, trussDepth, width } = frame;
    for (const side of [-1, 0, 1]) {
      const x = centerX + side * width * 0.5;
      if (level)
        box(out, 'apron', x - 1.58, x + 1.58, 0.02, 0.72, z - 1.32, z + 1.32, 'apron', false);
      column(out, x, z, level ? 0.72 : lowerApron, top, side !== 0, level);
    }
    transverse(out, z, top, width + 1.25, top - trussDepth, level, frame.cabin);
    if (z === downstream) transverse(out, z + 0.26, 7.87, width + 0.63, 7.48, level);
  }
  for (const x of [centerX - 9.57, centerX, centerX + 9.57]) {
    panelTruss(
      out,
      (z, y) => [x, y, z],
      upstream + 0.35,
      downstream - 0.28,
      mainDeck - 1.6,
      mainDeck,
      [1, 4, 10, 13, 13][level],
      level,
      0.23,
    );
    if (level >= 1) {
      box(
        out,
        'steel',
        x - 0.42,
        x + 0.42,
        mainDeck - 0.11,
        mainDeck,
        upstream + 0.34,
        downstream - 0.26,
        'tread',
      );
      if (level >= 2)
        railing(out, upstream + 0.7, downstream - 0.6, x + 0.39, mainDeck, false, level);
    }
  }
}

function movingTanks(out, level) {
  for (const tank of caissons) {
    const { center, waterY, z0, z1, width } = tank;
    const left = center - width / 2,
      right = center + width / 2;
    const top = waterY + 0.65,
      bottom = waterY - 2.5;
    box(out, 'steel', left, right, bottom, bottom + 0.22, z0, z1, 'gate');
    waterSurface(out, left + 0.19, right - 0.19, waterY, z0 + 0.19, z1 - 0.19);
    for (const x of [left, right]) {
      box(out, 'steel', x - 0.12, x + 0.12, bottom + 0.2, top, z0, z1, 'gate');
      if (level) box(out, 'steel', x - 0.38, x + 0.38, top - 0.14, top, z0, z1, 'steel');
      if (level >= 1)
        panelTruss(
          out,
          (z, y) => [x + (x - center) * 0.043, y, z],
          z0 + 0.35,
          z1 - 0.35,
          bottom + 0.25,
          top - 0.2,
          [0, 3, 8, 12, 12][level],
          level,
          0.14,
        );
      if (level >= 2)
        railing(out, z0 + 0.12, z1 - 0.12, x + (x - center) * 0.11, top, false, level);
    }
    for (const z of [z0, z1]) {
      box(out, 'steel', left + 0.08, right - 0.08, bottom + 0.16, top, z - 0.1, z + 0.1, 'gate');
      if (level >= 1)
        box(
          out,
          'steel',
          left + 0.08,
          right - 0.08,
          top - 0.26,
          top - 0.07,
          z - 0.17,
          z + 0.17,
          'shadowSteel',
        );
      if (level >= 2)
        for (let i = 1; i < 7; i++) {
          const x = left + (width * i) / 7;
          box(
            out,
            'steel',
            x - 0.033,
            x + 0.033,
            bottom + 0.27,
            top - 0.23,
            z - 0.118,
            z + 0.118,
            'shadowSteel',
          );
        }
    }
    const z = (z0 + z1) * 0.5;
    if (bottom > lowerApron) {
      const sides = [5, 8, 12, 16, 20][level];
      cylinder(out, center, z, -2.25, bottom - 0.8, 0.57, 0.57, sides, 'ram');
      cylinder(out, center, z, bottom - 1.62, bottom + 0.01, 0.58, 2.12, sides, 'shadowSteel');
    }
  }
}

function waterSurface(out, left, right, y, z0, z1) {
  quad4(
    out,
    'caissonWater',
    [left, y, z1],
    [right, y, z1],
    [right, y, z0],
    [left, y, z0],
    palette.water,
  );
}

function headworks(out, level) {
  const headZ = -32.8;
  const top = upperRise + 0.69;
  for (const [left, right, topLeft, topRight] of [
    [-27.0, -7.9, 8.35, top],
    [8.1, 28.8, top, 5.66],
  ]) {
    box(out, 'coping', left, right, -1.0, 1.05, headZ - 1.32, headZ + 0.62, 'cutStone', false);
    extrudedSlope(
      out,
      'brick',
      left,
      right,
      1.05,
      1.05,
      topLeft,
      topRight,
      headZ - 2.15,
      headZ + 0.25,
      'brick',
    );
    extrudedSlope(
      out,
      'coping',
      left - 0.07,
      right + 0.07,
      topLeft,
      topRight,
      topLeft + 0.27,
      topRight + 0.27,
      headZ - 2.25,
      headZ + 0.4,
      'cutStone',
    );
    const pier = left < 0 ? right - 2.5 : left + 2.5;
    box(
      out,
      'brick',
      pier - 1.05,
      pier + 1.05,
      0.95,
      top + 1.2,
      headZ + 0.2,
      headZ + 1.15,
      'brick',
    );
    box(
      out,
      'coping',
      pier - 1.2,
      pier + 1.2,
      top + 1.2,
      top + 1.57,
      headZ + 0.13,
      headZ + 1.27,
      'cutStone',
    );
    if (level >= 2) {
      const facadeAt = facade([pier, headZ + 1.15], [1, 0]);
      opening(out, facadeAt, 0, 2.1, 1.13, 3.08, {
        head: 'round',
        glassSlot: 'steel',
        frameSlot: 'coping',
        glass: palette.glazing,
        frame: palette.cutStone,
        frameWidth: 0.13,
        d: 0.035,
        mullions: 2,
      });
      for (const y of [5.51, 11.1, 15.55])
        box(
          out,
          'coping',
          pier - 1.09,
          pier + 1.09,
          y,
          y + 0.15,
          headZ + 1.14,
          headZ + 1.31,
          'cutStone',
        );
    }
  }
  // The short overhead aqueduct is distinct from the lower apron and the existing canal.
  // The mapped head of the upper reach slopes across the two channels from z -50 to -47.
  const intake = -50.25;
  for (const center of caissons.map((tank) => tank.center)) {
    const left = center - 2.9,
      right = center + 2.9;
    box(
      out,
      'steel',
      left,
      right,
      upperRise - 2.63,
      upperRise - 2.37,
      intake,
      upstream + 0.34,
      'gate',
    );
    waterSurface(out, left + 0.14, right - 0.14, upperRise, intake, upstream + 0.34);
    for (const x of [left, right]) {
      box(
        out,
        'steel',
        x - 0.13,
        x + 0.13,
        upperRise - 2.37,
        upperRise + 0.49,
        intake,
        upstream + 0.35,
        'gate',
      );
      if (level)
        panelTruss(
          out,
          (z, y) => [x + (x - center) * 0.043, y, z],
          intake,
          upstream + 0.35,
          upperRise - 2.35,
          upperRise + 0.46,
          level >= 3 ? 7 : level === 2 ? 6 : 3,
          level,
          0.19,
        );
      if (level >= 2) railing(out, intake + 0.08, upstream + 0.29, x, upperRise + 0.49, false, level);
    }
    if (level) {
      for (const x of [left, right])
        box(
          out,
          'steel',
          x - 0.19,
          x + 0.19,
          upperRise - 1.7,
          upperRise + 0.37,
          upstream + 0.35,
          -22.4,
          'shadowSteel',
        );
      box(
        out,
        'steel',
        left,
        right,
        upperRise - 1.9,
        upperRise - 1.72,
        upstream + 0.35,
        -22.4,
        'gate',
      );
    }
  }
  if (level >= 2) {
    // The inlet shed (OpenStreetMap way 1202087355) sits above the centre divider.
    // Use a simple light cabin on a short platform over the gate.
    box(out, 'steel', -2.2, 7.32, upperRise + 0.48, upperRise + 0.7, -49, -44.15, 'tread');
    box(out, 'steel', 0, 4.1, upperRise + 0.7, upperRise + 3.05, -48.8, -44.35, 'cab', false);
    box(out, 'steel', -0.12, 4.22, upperRise + 3.05, upperRise + 3.22, -48.95, -44.2, 'zinc');
    for (const z of [-48.83, -44.36])
      box(out, 'steel', 0.48, 3.62, upperRise + 1.74, upperRise + 2.69, z, z + 0.04, 'glazing');
  }
}

function groundworks(out, level) {
  for (const [left, right] of [
    [-11.94, -8.17],
    [-1.45, 1.11],
    [8.1, 11.54],
  ]) {
    box(out, 'apron', left, right, -1.34, lowerApron, upstream - 0.4, 24.52, 'apron', false);
    if (level)
      box(out, 'coping', left - 0.03, right + 0.03, -0.39, 0.18, 24.48, 25.15, 'cutStone', false);
  }
  for (const x of [-7.92, 7.57]) {
    box(out, 'brick', x - 0.22, x + 0.22, -2.8, 0.17, upstream - 0.2, 24.35, 'brickShade', false);
    box(out, 'coping', x - 0.27, x + 0.27, 0.17, 0.43, upstream - 0.2, 24.35, 'cutStone', false);
  }
  const x = centerX;
  box(
    out,
    'steel',
    x - 0.86,
    x + 0.86,
    0.54,
    2.29,
    downstream + 0.56,
    downstream + 2.17,
    'cab',
    false,
  );
  box(out, 'steel', x - 0.56, x + 0.56, 1.44, 2.04, downstream + 2.17, downstream + 2.2, 'glazing');
  if (level >= 2) {
    box(out, 'steel', x - 0.03, x + 0.03, 1.44, 2.04, downstream + 2.2, downstream + 2.23, 'steel');
    const signals = [x - 3.1, x + 3.19];
    for (const offset of signals) {
      member(out, [offset, 0.17, 24.44], [offset, 1.42, 24.44], 0.065, 0.065, 'shadowSteel');
      box(out, 'steel', offset - 0.14, offset + 0.14, 1.27, 1.57, 24.462, 24.52, 'signal');
    }
    for (const edge of [-11.13, 10.3])
      member(
        out,
        [edge, mainDeck, downstream],
        [edge, mainDeck + 7.5, downstream],
        0.055,
        0.055,
        'steel',
      );
  }
}

/**
 * Machine hall east of the lift: two tall storeys of arched windows under a steep zinc roof, with
 * the slim accumulator tower at its downstream end. Plan from the mapped outline.
 */
function machineHall(out, level) {
  const [x0, x1, z0, z1] = [11.25, 20.05, -25.45, -8.7],
    [t0, t1, s0, s1] = [13.05, 17.2, -11.25, -7.1];
  const low = -1.3,
    plinth = 2.75,
    middle = 7.4,
    eaves = 12.95,
    roof = 14.65,
    cornice = 15.95,
    crest = 18.05;
  box(out, 'brick', x0, x1, low, eaves, z0, z1, 'hall', false);
  box(out, 'brick', t0, t1, low, crest, s0, s1, 'hall', false);
  // Steep roof with a flat top.
  const ring = (y, d) => [
    [x0 + d, y, z1 - d],
    [x1 - d, y, z1 - d],
    [x1 - d, y, z0 + d],
    [x0 + d, y, z0 + d],
  ];
  const [a, b] = [ring(eaves + 0.05, level ? -0.3 : 0), ring(roof, 1.15)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'apron', a[i], a[j], b[j], b[i], palette.zinc);
  }
  quad4(out, 'apron', b[0], b[1], b[2], b[3], palette.zinc);

  const south = facade([x0, z1], [1, 0]),
    east = facade([x1, z1], [0, -1]),
    west = facade([x0, z0], [0, 1]),
    tower = [facade([t0, s1], [1, 0]), facade([t1, s1], [0, -1]), facade([t0, s0], [0, 1])];
  const length = z1 - z0,
    wide = t1 - t0,
    walls = [
      [south, 0, t0 - x0],
      [south, t1 - x0, x1 - x0],
      [east, 0, length],
      ...(level ? [[west, 0, length]] : []),
      [tower[0], 0, wide],
      [tower[1], 0, s1 - z1],
      [tower[2], wide - s1 + z1, wide],
    ];
  const band = (F, u, v, y, top, d, slot, shade) => {
    if (level) fbox(out, slot, F, u - d, v + d, y, top, -0.02, d, palette[shade], { bottom: true });
    else
      quad4(
        out,
        slot,
        F.P(u, y, 0.05),
        F.P(v, y, 0.05),
        F.P(v, top, 0.05),
        F.P(u, top, 0.05),
        palette[shade],
      );
  };
  for (const [F, u, v] of walls) {
    band(F, u, v, low, plinth, 0.12, 'coping', 'cutStone');
    if (level) band(F, u, v, middle, middle + 0.22, 0.13, 'coping', 'cutStone');
    if (level >= 2) band(F, u, v, middle - 1.35, middle - 1.18, 0.08, 'coping', 'cutStone');
  }
  // Windows, two storeys, five bays on the long sides.
  const bays = Array.from({ length: 5 }, (_, i) => (length * (i + 0.5)) / 5);
  const glazed = [
    [south, t1 - x0 + 1.45, 1.3],
    ...(level >= 2 ? [[south, 0.88, 0.8]] : []),
    ...bays.map((u) => [east, u, 1.4]),
    ...(level ? bays.map((u) => [west, u, 1.4]) : []),
  ];
  for (const [F, u, w] of glazed)
    for (const [y, h, shade] of [
      [plinth + 0.15, 3.05, 'pane'],
      [middle + 1, 3.05, 'paneLight'],
    ]) {
      if (level < 2) {
        const [l, r] = [u - w / 2, u + w / 2];
        quad4(
          out,
          'steel',
          F.P(l, y, 0.06),
          F.P(r, y, 0.06),
          F.P(r, y + h - 0.2, 0.06),
          F.P(l, y + h - 0.2, 0.06),
          palette[shade],
        );
        continue;
      }
      opening(out, F, u, y, w, h, {
        head: 'round',
        glassSlot: 'steel',
        frameSlot: 'brick',
        glass: palette[shade],
        frame: palette.hallTrim,
        frameWidth: level >= 3 ? 0.24 : 0,
        frameDepth: 0.1,
        d: 0.03,
        sill: false,
        mullions: 1,
        transoms: level >= 3 ? 3 : 1,
        mullionColor: palette.paneLight,
      });
      fbox(
        out,
        'coping',
        F,
        u - w / 2 - 0.15,
        u + w / 2 + 0.15,
        y - 0.18,
        y,
        0,
        0.16,
        palette.cutStone,
        { bottom: true },
      );
      fbox(
        out,
        'coping',
        F,
        u - 0.15,
        u + 0.15,
        y + h - 0.02,
        y + h + 0.42,
        0,
        0.17,
        palette.cutStone,
        { bottom: true },
      );
    }
  if (!level) return;
  // Gutter of the hall, corbelled crown of the tower.
  box(
    out,
    'steel',
    x0 - 0.32,
    x1 + 0.32,
    eaves - 0.14,
    eaves + 0.06,
    z0 - 0.32,
    z1 + 0.32,
    'gutter',
  );
  box(
    out,
    'coping',
    t0 - 0.36,
    t1 + 0.36,
    cornice,
    cornice + 0.42,
    s0 - 0.36,
    s1 + 0.36,
    'cutStone',
  );
  box(
    out,
    'brick',
    t0 - 0.22,
    t1 + 0.22,
    cornice + 0.42,
    crest + 0.02,
    s0 - 0.22,
    s1 + 0.22,
    'hall',
    false,
  );
  if (level < 2) return;
  box(
    out,
    'coping',
    t0 - 0.27,
    t1 + 0.27,
    crest + 0.02,
    crest + 0.14,
    s0 - 0.27,
    s1 + 0.27,
    'cutStone',
  );
  for (const [k, F] of tower.entries()) {
    // Flat brick strips part three rows of loopholes with stone heads and sills.
    const from = k ? roof - 0.6 : plinth;
    for (const u of [0.18, 1.45, 2.7, wide - 0.18])
      fbox(out, 'brick', F, u - 0.17, u + 0.17, from, cornice - 0.55, 0, 0.07, palette.hall);
    fbox(out, 'brick', F, 0, wide, cornice - 0.55, cornice, 0, 0.1, palette.hallTrim, {
      bottom: true,
    });
    if (level >= 3)
      for (let u = 0.2; u < wide; u += 0.47)
        fbox(
          out,
          'coping',
          F,
          u - 0.1,
          u + 0.1,
          cornice - 0.24,
          cornice,
          0.1,
          0.32,
          palette.cutStone,
          { bottom: true },
        );
    for (const y of [3.35, 5.05, 8.1, 9.95, 11.8, 13.75]) {
      if (k && y < roof - 1) continue;
      for (const u of [0.82, 2.08, 3.33]) {
        fbox(out, 'steel', F, u - 0.09, u + 0.09, y, y + 1.02, 0, 0.03, palette.glazing);
        if (level < 3) continue;
        for (const [q, t] of [
          [y - 0.15, y],
          [y + 1.02, y + 1.2],
        ])
          fbox(out, 'coping', F, u - 0.2, u + 0.2, q, t, 0, 0.06, palette.cutStone, {
            bottom: true,
          });
      }
    }
  }
}

function access(out, level) {
  const x = centerX + 1.33;
  const flights = [
    [-0.28, 7.87, 18.99, 15.42],
    [7.87, 15.42, 15.42, 11.45],
  ];
  for (const [y0, y1, z0, z1] of flights) {
    for (const dx of [-0.43, 0.43])
      member(out, [x + dx, y0, z0], [x + dx, y1, z1], 0.12, 0.15, 'shadowSteel');
    if (level >= 2) {
      const n = Math.ceil((y1 - y0) / 0.25);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          y = y0 + (y1 - y0) * t,
          z = z0 + (z1 - z0) * t;
        box(out, 'steel', x - 0.43, x + 0.43, y - 0.045, y + 0.045, z - 0.129, z + 0.129, 'tread');
      }
    }
  }
}

function braces(out, level) {
  for (const { z, top, width } of frameStations) {
    for (const x of [centerX - width / 2, centerX, centerX + width / 2]) {
      for (const orientation of [-1, 1]) {
        const face = z + orientation * 1.02;
        for (const y of [2.72, 5.72, 8.72, 11.72, 14.72, 17.72, 20.72].filter(
          (y) => y < top - 0.32,
        )) {
          box(
            out,
            'steel',
            x - 0.18,
            x + 0.18,
            y - 0.135,
            y + 0.135,
            face - 0.055,
            face + 0.055,
            'shadowSteel',
          );
          if (level === 4)
            for (const xoff of [-0.105, 0.105]) {
              box(
                out,
                'steel',
                x + xoff - 0.023,
                x + xoff + 0.023,
                y - 0.041,
                y + 0.041,
                face - 0.065,
                face + 0.065,
                'steel',
              );
            }
        }
      }
    }
  }
}

export function buildBoatLift(out, level) {
  groundworks(out, level);
  headworks(out, level);
  machineHall(out, level);
  frames(out, level);
  movingTanks(out, level);
  if (level >= 1) access(out, level);
  if (level >= 3) braces(out, level);
}

function tier(level, maxTriangles) {
  return layered(outward((out) => buildBoatLift(out, level), { maxTriangles }));
}

export const buildSkyline = tier(0, 1000);
export const buildDistrict = tier(1, 4000);
export const buildStreet = tier(2, 16000);
export const buildCloseup = tier(3, 64000);
export const buildMaster = tier(4, Infinity);
