/** Exterior composition of Kahn's National Assembly Building in Dhaka. */
import {
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.86 },
  marble: { slot: 'trim', graph: 'stone_marble', metallic: 0, roughness: 0.56 },
  foundation: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.63 },
};

const grey = rgb('b4b2a4');
const warm = rgb('bab7a9');
const marble = rgb('e0ddd2');
const floor = rgb('b2ad9f');
const shade = rgb('6f7168');
const voidTint = rgb('39454a');
const roof = rgb('9da39e');
const aw = 34.1376;
const core = 47.244;

function surface(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}
function blockFrame(angle, radial) {
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  return (x, y, z) => [c * x + s * (z + radial), y, -s * x + c * (z + radial)];
}
function opening(type, levels) {
  const radius = type === 'ellipse' ? 8.65 : 9.5;
  const y = type === 'ellipse' ? 17.7 : type === 'triangle' ? 19.25 : 15.3;
  const halfHeight = type === 'ellipse' ? 9.3 : type === 'triangle' ? 9.9 : 8.05;
  const breaks =
    type === 'ellipse'
      ? Array.from(
          { length: levels + 1 },
          (_, i) => y - halfHeight * Math.cos((i * Math.PI) / levels),
        )
      : type === 'triangle'
        ? [y - halfHeight, y + halfHeight]
        : [y - halfHeight, y + halfHeight];
  const gap = (h) => {
    const t = (h - y) / halfHeight;
    if (type === 'ellipse') return radius * Math.sqrt(Math.max(0, 1 - t * t));
    if (type === 'triangle') return (radius * (1 - t)) / 2;
    return radius * 0.52;
  };
  return { breaks, gap };
}
function facade(out, frame, half, depth, type, detail, tint) {
  const { breaks, gap } = opening(type, detail.curveSteps);
  const first = breaks[0];
  const last = breaks.at(-1);
  const bandYs = Array.from({ length: 7 }, (_, i) => 4.45 * (i + 1));
  const bands = bandYs.flatMap((h, i) =>
    detail.everyBand || i === 1 || i === 5 ? [h, h + 0.14] : [],
  );
  const ys = [...new Set([0, aw, ...breaks, ...bands])].sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) {
    const y0 = ys[i - 1];
    const y1 = ys[i];
    const striped = bands.includes(y0) && bandYs.includes(y0) && y1 - y0 < 0.16;
    const slot = striped ? 'marble' : 'concrete';
    const face = striped ? marble : tint;
    const a = y0 >= first && y1 <= last ? gap(y0) : 0;
    const b = y0 >= first && y1 <= last ? gap(y1) : 0;
    const f = (x, y) => frame(x, y, depth);
    if (a + b > 1e-7) {
      surface(out, slot, [f(-half, y0), f(-a, y0), f(-b, y1), f(-half, y1)], face);
      surface(out, slot, [f(a, y0), f(half, y0), f(half, y1), f(b, y1)], face);
      const behind = (x, y) => frame(x, y, depth - 5.3);
      surface(out, 'concrete', [f(-a, y0), behind(-a, y0), behind(-b, y1), f(-b, y1)], shade);
      surface(out, 'concrete', [behind(a, y0), f(a, y0), f(b, y1), behind(b, y1)], shade);
    } else {
      surface(out, slot, [f(-half, y0), f(half, y0), f(half, y1), f(-half, y1)], face);
    }
  }
  for (const y of [first, last]) {
    const g = gap(y);
    if (g <= 0.001) continue;
    const q = [
      frame(-g, y, depth),
      frame(g, y, depth),
      frame(g, y, depth - 5.3),
      frame(-g, y, depth - 5.3),
    ];
    surface(out, 'concrete', y === first ? q : q.reverse(), shade);
  }
  surface(
    out,
    'glass',
    [
      frame(-half + 0.1, first - 0.01, depth - 5.38),
      frame(half - 0.1, first - 0.01, depth - 5.38),
      frame(half - 0.1, last + 0.01, depth - 5.38),
      frame(-half + 0.1, last + 0.01, depth - 5.38),
    ],
    voidTint,
  );
}

function surround(out, i, detail) {
  const angle = i === 0 ? -Math.PI / 17 : (i * Math.PI) / 4;
  const radial = [41.6, 36.8, 43.0, 37.2, 40.3, 37.2, 43.0, 36.8][i];
  const frame = blockFrame(angle, radial);
  const half = i % 2 === 0 ? 13.5 : 13.0;
  const depth = [16.3, 13.1, 13.9, 10.4, 13.2, 11.8, 14.3, 13.1][i];
  const mode = [
    'ellipse',
    'triangle',
    'ellipse',
    'vertical',
    'vertical',
    'triangle',
    'ellipse',
    'triangle',
  ][i];
  const tint = i % 3 === 1 ? grey : warm;
  const contour = [
    [-half, depth],
    [-half - 1.7, depth - 3.8],
    [-half - 2, -12.4],
    [half + 2, -12.4],
    [half + 1.7, depth - 3.8],
    [half, depth],
  ];
  const stripeLevels = detail.everyBand ? [4.45, 8.9, 13.35, 17.8, 22.25, 26.7, 31.15] : [17.8];
  const levels = [0, ...stripeLevels.flatMap((y) => [y, y + 0.14]), aw];
  for (let slice = 1; slice < levels.length; slice++) {
    const low = levels[slice - 1];
    const high = levels[slice];
    const slot = high - low < 0.16 ? 'marble' : 'concrete';
    const col = slot === 'marble' ? marble : tint;
    for (let k = 1; k < contour.length; k++) {
      const [a, b] = [contour[k - 1], contour[k]];
      surface(
        out,
        slot,
        [
          frame(b[0], low, b[1]),
          frame(a[0], low, a[1]),
          frame(a[0], high, a[1]),
          frame(b[0], high, b[1]),
        ],
        col,
      );
    }
  }
  const cap = contour.map(([x, z]) => frame(x, aw, z));
  out.addConvexPolygon('concrete', 'palette:#ffffff', cap, [0, 1, 0], ([x, , z]) => [x, z], tint);
  facade(out, frame, half, depth, mode, detail, tint);
}

function chamber(out, detail) {
  for (const [low, high, radius, tint] of [
    [0, 35.3, 31.3, grey],
    [35.3, 39.9, 30.2, warm],
    [39.9, core, 27.6, grey],
  ]) {
    loft(
      out,
      'concrete',
      [
        radialRing(low, radius, radius, 8, [0, 0], Math.PI / 8),
        radialRing(high, radius, radius, 8, [0, 0], Math.PI / 8),
      ],
      tint,
    );
  }
  const cover = radialRing(core + 0.01, 24.6, 24.6, 8, [0, 0], Math.PI / 8);
  out.addConvexPolygon('roof', 'palette:#ffffff', cover, [0, 1, 0], ([x, , z]) => [x, z], roof);
  const casings = radialRing(core + 0.03, 22, 22, 8, [0, 0], Math.PI / 8);
  const inner = radialRing(core + 0.01, 20.7, 20.7, 8, [0, 0], Math.PI / 8);
  for (let j = 0; j < 8; j++) {
    const i = (j + 1) % 8;
    surface(out, 'concrete', [casings[j], casings[i], inner[i], inner[j]], warm);
    const f = blockFrame(((j + 1) * Math.PI) / 4, 0);
    const r = 27.6 * Math.cos(Math.PI / 8) + 0.036;
    for (let division = 0; division < detail.skylight; division++) {
      const x = ((division + 1) * 16) / (detail.skylight + 1) - 8;
      surface(
        out,
        'glass',
        [f(x - 0.44, 41.1, r), f(x + 0.44, 41.1, r), f(x + 0.44, 45.3, r), f(x - 0.44, 45.3, r)],
        voidTint,
      );
    }
  }
}

function platform(out, detail) {
  const apron = [
    chamferedRectangle(0, 0, 1, 112.8, 111, 12.7),
    chamferedRectangle(0, 0.7, 1, 112.8, 111, 12.7),
  ];
  loft(out, 'foundation', apron, floor);
  loft(
    out,
    'concrete',
    [
      chamferedRectangle(0, 0.12, 58, 57, 27.4, 5.2),
      chamferedRectangle(0, 5.91, 58, 53.5, 25.6, 4.4),
    ],
    grey,
  );
  for (let j = 0; j < detail.steps; j++) {
    const f = j / detail.steps;
    box(
      out,
      'foundation',
      [-18.2, 0.005, 65.2],
      [18.2, 0.12 + (5.72 * (j + 1)) / detail.steps, 84.8 - f * 13],
      j % 2 ? floor : warm,
    );
  }
  loft(
    out,
    'foundation',
    [
      chamferedRectangle(0, 0, -59.0, 38, 23, 5.4),
      chamferedRectangle(0, 3.4, -57.4, 36, 18.8, 3.1),
    ],
    grey,
  );
}

function entranceTowers(out, detail) {
  const frame = blockFrame(-Math.PI / 17, 42);
  for (const side of [-1, 1]) {
    const [x, , z] = frame(side * 11.1, 0, 15.5);
    const radius = side === -1 ? 4.0 : 4.3;
    const height = side === -1 ? 30.8 : 32.2;
    const vertices = detail.everyBand ? detail.curveSteps : 6;
    loft(
      out,
      'concrete',
      [
        radialRing(0, radius, radius, vertices, [x, z]),
        radialRing(height, radius, radius, vertices, [x, z]),
      ],
      side === -1 ? warm : grey,
    );
    if (!detail.everyBand) continue;
    for (let y = 4.45; y < height - 1; y += 4.45) {
      const lower = radialRing(y, radius + 0.017, radius + 0.017, vertices, [x, z]);
      const upper = lower.map(([x, z0, z]) => [x, z0 + 0.14, z]);
      loft(out, 'marble', [lower, upper], marble, { cap: false });
    }
  }
}

function build(out, detail) {
  platform(out, detail);
  chamber(out, detail);
  for (let i = 0; i < 8; i++) surround(out, i, detail);
  entranceTowers(out, detail);
}

export function buildSkyline(out) {
  build(out, { curveSteps: 4, everyBand: false, skylight: 1, steps: 2 });
}
export function buildDistrict(out) {
  build(out, { curveSteps: 12, everyBand: true, skylight: 3, steps: 6 });
}
export function buildStreet(out) {
  build(out, { curveSteps: 18, everyBand: true, skylight: 4, steps: 12 });
}
export function buildCloseup(out) {
  build(out, { curveSteps: 26, everyBand: true, skylight: 5, steps: 18 });
}
