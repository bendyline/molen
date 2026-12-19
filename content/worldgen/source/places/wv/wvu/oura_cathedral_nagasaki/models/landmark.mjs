import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  trace: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  // The available shared glass graph depicts white frit. Keep the blue-grey leaded panes vertex tinted.
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-grey leaded glass',
    roughness: 0.58,
  },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.83, metallic: 0.14 },
};
const lime = rgb('e3e0d3'),
  warm = rgb('d6d2c5'),
  bone = rgb('ece7d4');
const stone = rgb('827f73'),
  weathered = rgb('6a6c62'),
  step = rgb('969382');
const slate = ['4d4e4c', '53524d', '515357', '4c5151', '55564f', '494b4d'].map(rgb);
const glass = rgb('4c656b'),
  dark = rgb('314345'),
  tracer = rgb('6d878c'),
  timber = rgb('393936');
const oxidized = rgb('657868'),
  lip = rgb('81907c'),
  copper = rgb('4b6356'),
  gild = rgb('ac8b4c');
const y0 = site.floor,
  zFront = site.stair.top,
  zPorchBack = -12.54,
  facadeHalf = 6.906;
const eave = 10.24,
  crest = 13.45,
  naveHalf = 5.5;
const front = facade([0, zFront], [-1, 0]);
const rect = (a, b, c, d) => [
  [a, c],
  [a, d],
  [b, d],
  [b, c],
];
const thickBox = (o, s, f, u, v, y, z, d, e, c) =>
  fbox(o, s, f, u, v, y, z, d, e, c, { bottom: true });
const shell = (o, s, ring, y, z, c) =>
  extrude(withFootprintCaps(o), s, ring, y, z, c, { bottom: true });
const next = (arr, i) => arr[(i + 1) % arr.length];
const mix = (a, b, t) => a + (b - a) * t;

function steps(out, level) {
  const { x, half, top, toe, toeElevation, risers } = site.stair;
  const floor = toeElevation - site.terrainDatum;
  const stages = [4, 14, 28, risers][level],
    run = (top - toe) / stages;
  for (let i = 0; i < stages; i++) {
    const a = toe + i * run,
      b = i === stages - 1 ? top + 0.039 : a + run;
    const h = mix(floor, y0, (i + 1) / stages);
    abox(out, 'stone', [x - half, h - 0.84, a], [x + half, h, b], i % 5 === 1 ? step : stone);
    if (level >= 2)
      abox(
        out,
        'stone',
        [x - half - 0.025, h - 0.055, a - 0.023],
        [x + half + 0.025, h + 0.006, a + 0.075],
        step,
      );
  }
  if (level < 1) return;
  for (const sign of [-1, 1]) {
    const railX = x + sign * (half + 0.035);
    const station = (i) => {
      const k = i / 6;
      return [railX, mix(floor, y0, k), mix(toe, top, k)];
    };
    const lift = ([u, v, z], h) => [u, v + h, z];
    beam(out, 'trace', lift(station(0), 0.76), lift(station(6), 0.76), 0.054, 0.067, tracer);
    if (level >= 2)
      beam(out, 'trace', lift(station(0), 0.41), lift(station(6), 0.41), 0.047, 0.056, tracer);
    for (let i = 0; i <= 6; i++)
      beam(out, 'trace', station(i), lift(station(i), 0.78), 0.051, 0.052, tracer);
  }
}

function lancet(out, f, u, base, w, h, level, stained = false, tint = glass) {
  const rise = w * 0.64,
    d = 0.018;
  opening(out, f, u, base, w, h, {
    head: 'pointed',
    rise,
    glassSlot: 'glass',
    frameSlot: 'trace',
    glass: tint,
    frame: tracer,
    frameWidth: level < 2 ? 0 : 0.045,
    frameDepth: 0.065,
    sill: false,
    mullions: level >= 2 ? (w > 1.45 ? 2 : 1) : 0,
    mullionColor: tracer,
    d,
  });
  if (level < 2 || !stained) return;
  const half = w * 0.5;
  const n = w > 1.45 ? 4 : 3;
  const panelHeight = h - rise,
    count = Math.ceil(panelHeight / (level === 3 ? 0.26 : 0.52));
  const diamond = (centerU, centerY, du, dy, color) => {
    const a = f.P(centerU - du, centerY, 0.037),
      b = f.P(centerU, centerY - dy, 0.037);
    const c = f.P(centerU + du, centerY, 0.037),
      d = f.P(centerU, centerY + dy, 0.037);
    quad4(out, 'glass', a, b, c, d, color);
  };
  const colors = [rgb('657e81'), rgb('5a6d69'), rgb('6a7b83'), rgb('6d7b77'), rgb('52666a')];
  for (let j = 1; j < count; j++) {
    for (let i = 0; i < n; i++) {
      const u0 = u - half + ((i + 0.5) / n) * w;
      diamond(
        u0,
        base + (j * panelHeight) / count,
        (w / n) * 0.42,
        (panelHeight / count) * 0.43,
        colors[(j + i * 2) % 5],
      );
    }
  }
}

function frontArch(out, u, half, spring, rise, depth, level) {
  const pts = pointedArch(half, rise, [2, 4, 8, 11][level]).map(([x, y]) => [u + x, spring + y]);
  const lipY = 4.63;
  for (let i = 0; i < pts.length - 1; i++) {
    const [s, y] = pts[i],
      [t, h] = pts[i + 1],
      a = front.P(s, y, 0),
      b = front.P(t, h, 0);
    const c = front.P(t, h, -0.47),
      d = front.P(s, y, -0.47);
    quad4(out, 'plaster', a, b, front.P(t, lipY, 0), front.P(s, lipY, 0), lime);
    quad4(out, 'plaster', b, a, d, c, warm);
    if (level > 1) {
      const a0 = front.P(s, y + 0.1, 0.023),
        b0 = front.P(t, h + 0.1, 0.023);
      quad4(out, 'plaster', a, b, b0, a0, bone);
      // Continue the arch profile for the full depth of the portico ceiling.
      quad4(out, 'plaster', c, d, front.P(s, y, -depth), front.P(t, h, -depth), warm);
    }
  }
  // The recessed opening is framed by two limestone springers.
  thickBox(out, 'plaster', front, u - half - 0.15, u - half, y0, spring, -0.47, 0.025, warm);
  thickBox(out, 'plaster', front, u + half, u + half + 0.15, y0, spring, -0.47, 0.025, warm);
  if (level > 1) {
    for (const flip of [false, true]) {
      const path = pts.map(([x, y], i) => {
        const t = i / (pts.length - 1);
        return front.P(x, y - 0.032, -depth * (0.02 + 0.96 * (flip ? 1 - t : t)));
      });
      beamPath(out, 'trace', path, 0.041, 0.054, timber);
    }
  }
}

function bellStage(out, level) {
  const center = [0, -12.02],
    radius = 1.28;
  const oct = outwardRing(
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) * Math.PI) / 4;
      return [center[0] + radius * Math.cos(a), center[1] + radius * Math.sin(a)];
    }),
  );
  const stoneBase = [
    [12.37, 1.37],
    [12.61, 1.37],
    [12.76, 1.22],
    [13.25, 1.16],
    [13.41, 1.28],
  ];
  lathe(
    out,
    'copper',
    center,
    stoneBase.map(([y, r]) => [y, r, r]),
    8,
    copper,
    { rotation: Math.PI / 8 },
  );
  shell(out, 'copper', oct, 13.35, 16.31, oxidized);
  for (const [i, a] of oct.entries()) {
    const f = wallFace(a, next(oct, i));
    const u = f.length / 2;
    if (level === 0) continue;
    lancet(out, f, u, 13.66, 0.62, 2.32, level, false, dark);
    thickBox(out, 'copper', f, -0.04, 0.08, 13.36, 16.37, -0.04, 0.06, lip);
    if (level > 1) {
      for (let j = 0; j < (level === 3 ? 9 : 5); j++) {
        const y = 13.87 + j * (level === 3 ? 0.202 : 0.395);
        thickBox(out, 'trace', f, u - 0.29, u + 0.29, y, y + 0.041, 0.021, 0.059, tracer);
      }
    }
  }
  const layers = [
    [16.23, 1.38],
    [16.55, 1.42],
    [16.68, 1.3],
    [19.4, 0.48],
    [20.7, 0.098],
  ];
  lathe(
    out,
    'copper',
    center,
    layers.map(([y, r]) => [y, r, r]),
    8,
    oxidized,
    { rotation: Math.PI / 8 },
  );
  if (level >= 2) {
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) * Math.PI) / 4;
      beamPath(
        out,
        'copper',
        layers.map(([y, r]) => [
          center[0] + (r + 0.021) * Math.cos(a),
          y,
          center[1] + (r + 0.021) * Math.sin(a),
        ]),
        0.034,
        0.039,
        lip,
      );
    }
  }
  lathe(
    out,
    'copper',
    center,
    [
      [20.6, 0.079, 0.079],
      [20.84, 0.13, 0.13],
      [20.98, 0.092, 0.092],
      [21.06, 0.063, 0.063],
    ],
    6,
    copper,
  );
  beam(out, 'copper', [0, 20.97, center[1]], [0, 22.24, center[1]], 0.066, 0.074, copper);
  beam(out, 'copper', [-0.4, 21.83, center[1]], [0.4, 21.83, center[1]], 0.056, 0.068, copper);
  if (level < 2) return;
  const cross = [
    [0, 22.24],
    [0.16, 22.1],
    [0, 21.98],
    [-0.16, 22.1],
  ];
  beamPath(
    out,
    'copper',
    cross.map(([x, y]) => [x, y, center[1]]),
    0.042,
    0.043,
    gild,
    true,
  );
}

function plaque(out, level) {
  const y = 10.1;
  lancet(out, front, 0, y - 0.41, 0.87, 1.38, level, false, rgb('8e8b76'));
  if (level <= 1) return;
  const marks = [
    [
      [-0.24, 0.82],
      [0.24, 0.82],
    ],
    [
      [-0.27, 0.72],
      [0.27, 0.72],
    ],
    [
      [0.01, 0.86],
      [0.0, 0.68],
      [-0.22, 0.57],
    ],
    [
      [0.01, 0.68],
      [0.22, 0.57],
    ],
    [
      [-0.02, 0.52],
      [0.076, 0.48],
    ],
    [
      [-0.25, 0.43],
      [0.25, 0.43],
    ],
    [
      [-0.18, 0.32],
      [0.18, 0.32],
    ],
    [
      [0, 0.43],
      [0, 0.23],
    ],
    [
      [-0.26, 0.22],
      [0.26, 0.22],
    ],
    [
      [0, 0.16],
      [0, 0.1],
    ],
    [
      [-0.24, 0.08],
      [0.23, 0.08],
    ],
    [
      [-0.18, 0.025],
      [0.18, 0.025],
    ],
    [
      [0, 0.02],
      [0, -0.125],
    ],
    [
      [-0.21, -0.12],
      [0.21, -0.12],
    ],
  ];
  for (const path of marks)
    beamPath(
      out,
      'copper',
      path.map(([u, v]) => front.P(u * 0.8, y + v * 0.92, 0.075)),
      0.027,
      0.023,
      gild,
    );
}

function rose(out, level) {
  const cy = 12.01,
    count = level === 0 ? 8 : 18;
  const point = (i, r, d) =>
    front.P(
      r * Math.cos((i * 2 * Math.PI) / count),
      cy + r * Math.sin((i * 2 * Math.PI) / count),
      d,
    );
  fan(
    out,
    'glass',
    Array.from({ length: count }, (_, i) => point(i, 0.38, 0.061)),
    rgb('aaa28a'),
  );
  for (let i = 0; i < count; i++) {
    quad4(
      out,
      'trace',
      point(i, 0.36, 0.066),
      point(i, 0.43, 0.074),
      point(i + 1, 0.43, 0.074),
      point(i + 1, 0.36, 0.066),
      dark,
    );
  }
  if (level < 2) return;
  for (let i = 0; i < count; i += 3)
    beam(out, 'trace', front.P(0, cy, 0.073), point(i, 0.345, 0.073), 0.023, 0.021, tracer);
}

function sculpture(out, level) {
  const z = zFront + 0.26;
  abox(out, 'stone', [-0.47, y0 - 0.02, z - 0.31], [0.47, 0.67, z + 0.37], stone);
  abox(out, 'stone', [-0.33, 0.67, z - 0.225], [0.33, 1.18, z + 0.32], warm);
  const robe = [
    [1.17, 0.23, 0.178],
    [1.32, 0.247, 0.181],
    [1.62, 0.192, 0.15],
    [1.87, 0.133, 0.12],
    [2.08, 0.157, 0.138],
    [2.22, 0.16, 0.12],
    [2.34, 0.075, 0.077],
    [2.48, 0.096, 0.085],
    [2.54, 0.052, 0.051],
    [2.57, 0, 0],
  ];
  lathe(out, 'plaster', [0, z + 0.035], robe, level === 3 ? 14 : level === 2 ? 10 : 6, bone);
  if (level > 1)
    for (const k of [-1, 1])
      beamPath(
        out,
        'plaster',
        [
          [k * 0.13, 2.17, z + 0.013],
          [k * 0.076, 1.96, z - 0.09],
          [k * 0.034, 2.05, z - 0.138],
        ],
        0.095,
        0.075,
        lime,
      );
}

function northFacade(out, level) {
  const portals = [
    { u: -4.28, half: 1.24, spring: 2.68, rise: 1.45 },
    { u: 0, half: 1.43, spring: 2.78, rise: 1.59 },
    { u: 4.28, half: 1.24, spring: 2.68, rise: 1.45 },
  ];
  const pilasters = [-5.93, -2.18, 2.18, 5.93];
  let start = -facadeHalf;
  for (const { u, half, spring, rise } of portals) {
    thickBox(out, 'plaster', front, start, u - half, y0, 4.63, -0.48, 0, lime);
    frontArch(out, u, half, spring, rise, zPorchBack - zFront, level);
    start = u + half;
  }
  thickBox(out, 'plaster', front, start, facadeHalf, y0, 4.63, -0.48, 0, lime);
  thickBox(out, 'plaster', front, -facadeHalf, facadeHalf, 4.63, eave, -0.39, 0, lime);
  const ends = [front.P(-facadeHalf, eave, 0), front.P(facadeHalf, eave, 0), front.P(0, crest, 0)];
  tri(out, 'plaster', ...ends, lime);
  if (level >= 1) {
    beamPath(
      out,
      'plaster',
      [ends[0], ends[2], ends[1]].map(([x, y, z]) => [x, y, z - 0.11]),
      0.235,
      0.26,
      bone,
    );
    for (const u of pilasters) {
      thickBox(out, 'plaster', front, u - 0.235, u + 0.235, y0, 9.95, -0.016, 0.21, bone);
      thickBox(out, 'stone', front, u - 0.28, u + 0.28, y0, y0 + 0.62, -0.015, 0.259, stone);
    }
  }
  for (const u of [-4.28, 0, 4.28])
    lancet(
      out,
      front,
      u,
      u === 0 ? 5.13 : 4.92,
      u === 0 ? 2.12 : 1.53,
      u === 0 ? 4.65 : 3.65,
      level,
      true,
    );
  for (const u of [-4.28, 4.28]) lancet(out, front, u, 9.27, 0.9, 1.34, level);
  plaque(out, level);
  rose(out, level);
  if (level > 0) sculpture(out, level);
}

function roofBands(out, a, b, inward, yE, yR, level, tint = 0) {
  const [x, z] = a,
    last = b[1];
  const grid = (t, y, depth) => [mix(x, inward, t), mix(yE, yR, t) + y, mix(z, last, depth)];
  const pieces = level <= 1 ? 1 : level === 2 ? 9 : 18;
  for (let k = 0; k < pieces; k++) {
    const p = grid(0, 0, k / pieces),
      q = grid(0, 0, (k + 1) / pieces);
    const r = grid(1, 0, (k + 1) / pieces),
      s = grid(1, 0, k / pieces);
    const points = inward > x ? [p, q, r, s] : [q, p, s, r];
    quad4(out, 'tile', ...points, slate[(tint + k) % slate.length]);
    quad4(out, 'plaster', ...points.map(([x, y, z]) => [x, y - 0.1, z]).reverse(), warm);
  }
  if (level < 2) return;
  const count = Math.ceil(Math.abs(last - z) / (level === 3 ? 0.23 : 0.64));
  for (let i = 0; i <= count; i++) {
    const f = i / count;
    beam(
      out,
      'tile',
      grid(0.015, 0.033, f),
      grid(0.988, 0.033, f),
      0.077,
      0.059,
      slate[(i + tint) % slate.length],
    );
  }
}

function sideDetail(out, side, level) {
  const west = side < 0;
  const x = west ? -8.9193 : 9.4156,
    zStart = west ? -12.54 : -13.0856,
    zEnd = west ? 3.0112 : 12.8407;
  const end = 6.83,
    inner = side * naveHalf;
  const outer = facade([x, west ? zStart : zEnd], [0, -side]);
  const length = zEnd - zStart;
  const sections = west ? 4 : 6;
  const lower = west ? -8.9193 : naveHalf,
    upper = west ? -naveHalf : 9.4156;
  shell(out, 'plaster', rect(lower, upper, zStart, zEnd), y0, end, lime);
  roofBands(
    out,
    [x + side * 0.15, zStart - 0.18],
    [x, zEnd + 0.18],
    inner,
    end + 0.08,
    end + 1.39,
    level,
    west ? 2 : 0,
  );
  const aisleF = facade([(x + inner) / 2, zStart], [-1, 0]);
  lancet(out, aisleF, 0, y0 + 1.59, 1.48, 3.62, level, true);
  for (let j = 0; j < sections; j++) {
    const u = ((j + 0.5) * length) / sections;
    lancet(out, outer, u, y0 + 1.68, 1.45, 3.74, level, true);
    if (level > 0) {
      const s = (j * length) / sections;
      thickBox(out, 'plaster', outer, s - 0.11, s + 0.11, y0, end - 0.31, -0.02, 0.2, bone);
    }
  }
  const high = facade([inner, west ? -12.5 : 15.18], [0, -side]);
  for (const z of level === 0 ? [8.58] : [5.65, 8.58, 11.5]) {
    const u = west ? z + 12.5 : 15.18 - z;
    lancet(out, high, u, west ? 7.58 : 8.25, 1.34, west ? 2.14 : 1.75, level, true);
  }
}

function build(out, level) {
  shell(out, 'stone', site.outline, -1.91, y0, stone);
  shell(out, 'plaster', rect(-naveHalf, naveHalf, zPorchBack, 12.8407), y0, eave, lime);
  shell(out, 'plaster', rect(-naveHalf, naveHalf, zFront + 0.08, zPorchBack), 4.55, eave, lime);
  if (level === 0) {
    gableRoof(out, 'tile', [0, zFront + 0.052], [0, 12.8407], naveHalf * 2, eave, crest, slate[0], {
      overhang: 0.17,
      endSlot: 'plaster',
      endColor: lime,
      ends: [false, true],
    });
  } else {
    // Upper tile courses fit the same roof pitch with a narrow ridge cap.
    roofBands(
      out,
      [-naveHalf - 0.16, zFront + 0.055],
      [-naveHalf, 13],
      0,
      eave - 0.076,
      crest + 0.046,
      level,
      2,
    );
    roofBands(
      out,
      [naveHalf + 0.16, zFront + 0.055],
      [naveHalf, 13],
      0,
      eave - 0.076,
      crest + 0.046,
      level,
      3,
    );
    beam(
      out,
      'tile',
      [0, crest + 0.064, zFront - 0.15],
      [0, crest + 0.064, 13.12],
      0.23,
      0.17,
      slate[3],
    );
    tri(
      out,
      'plaster',
      [-naveHalf, eave, 12.8407],
      [naveHalf, eave, 12.8407],
      [0, crest, 12.8407],
      lime,
    );
  }
  for (const side of [-1, 1]) sideDetail(out, side, level);
  const sacristy = rect(-13.2174, -5.5, 9.2562, 13.798);
  shell(out, 'plaster', sacristy, y0, 5.28, lime);
  gableRoof(out, 'tile', [-13.2174, 11.52], [-5.5, 11.52], 4.54, 5.28, 6.45, slate[4], {
    overhang: 0.12,
    endSlot: 'plaster',
    endColor: lime,
  });
  shell(out, 'plaster', rect(-12.1873, -5.5, 3.0112, 9.2562), y0, 6.47, lime);
  roofBands(out, [-12.1873, 2.89], [-12.1873, 9.35], -5.5, 6.51, 8, level, 4);
  const apse = rect(-2.6173, 3.6286, 12.8407, 16.0912);
  shell(out, 'plaster', apse, y0, 8.63, lime);
  gableRoof(out, 'tile', [0.5057, 12.8407], [0.5057, 16.0912], 6.2459, 8.63, 11.04, slate[1], {
    overhang: 0.11,
    endSlot: 'plaster',
    endColor: lime,
  });
  lancet(out, facade([0.5057, 16.0912], [1, 0]), 0, 4.06, 2.38, 4.37, level, true);
  for (const u of [-4.28, 0, 4.28]) {
    lancet(out, facade([0, zPorchBack], [-1, 0]), u, y0, 1.01, 3.18, level, false, timber);
    if (level > 0)
      abox(out, 'plaster', [u - 0.88, y0, zFront + 0.61], [u + 0.88, y0 + 0.06, zPorchBack], bone);
  }
  northFacade(out, level);
  bellStage(out, level);
  steps(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
