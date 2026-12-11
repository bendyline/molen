/** Exterior composition of Kahn's National Assembly Building in Dhaka. */
import {
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';

import plan from '../model-footprints.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.86 },
  marble: { slot: 'trim', graph: 'stone_marble', metallic: 0, roughness: 0.56 },
  foundation: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  paving: { slot: 'foundation', graph: 'brick_longformat', metallic: 0, roughness: 0.89 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.63 },
};

const grey = rgb('b4b2a4');
const warm = rgb('bab7a9');
const marble = rgb('e0ddd2');
const floor = rgb('b2ad9f');
const brick = rgb('a57965');
const plazaBrick = rgb('967166');
const stairStone = rgb('d2cbb9');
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
    detail.everyBand || i === 4 ? [h, h + 0.14] : [],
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
  const radial = [41.6, 46.9, 55.3, 46.1, 58.8, 46.1, 55.2, 46.85][i];
  const frame = blockFrame(angle, radial);
  const half = [13.4, 13.3, 14.3, 13.25, 13.7, 13.3, 12.6, 13.2][i];
  const depth = [16.5, 16, 18, 16.6, 18.5, 16.6, 15.8, 16.2][i];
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
    [-half - 2, -Math.max(12.4, radial - 28.5)],
    [half + 2, -Math.max(12.4, radial - 28.5)],
    [half + 1.7, depth - 3.8],
    [half, depth],
  ];
  const stripeLevels = detail.everyBand ? [4.45, 8.9, 13.35, 17.8, 22.25, 26.7, 31.15] : [];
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
  if (i !== 4) facade(out, frame, half, depth, mode, detail, tint);
}

function chamber(out, detail) {
  for (const [low, high, radius, tint] of [
    [0, 35.3, 31.3, grey],
    [35.3, 39.9, 30.2, warm],
    [39.9, core, 24.7, grey],
  ]) {
    loft(
      out,
      'concrete',
      [
        radialRing(low, radius, radius, 8, [0, 0], Math.PI / 8),
        radialRing(high, radius, radius, 8, [0, 0], Math.PI / 8),
      ],
      tint,
      { cap: high !== core },
    );
  }
  const rim = radialRing(core - .45, 22.55, 22.55, 8, [0, 0], Math.PI / 8);
  const summit = radialRing(core + .03, 8.35, 8.35, 8, [0, 0], Math.PI / 8);
  loft(out, 'roof', [rim, summit], roof);
  const casings = radialRing(core + 0.03, 23.85, 23.85, 8, [0, 0], Math.PI / 8);
  const inner = radialRing(core + 0.01, 22.4, 22.4, 8, [0, 0], Math.PI / 8);
  loft(out, 'concrete', [rim, inner], warm, { cap: false });
  for (let j = 0; j < 8; j++) {
    const i = (j + 1) % 8;
    surface(out, 'concrete', [casings[j], casings[i], inner[i], inner[j]], warm);
    const f = blockFrame(((j + 1) * Math.PI) / 4, 0);
    const r = 24.7 * Math.cos(Math.PI / 8) + 0.036;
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

function simplifiedOutline(ring, target, threshold) {
  let outline = [...ring];
  while (outline.length > target) {
    const deviations = outline.map((point, i) => {
      const a = outline.at(i - 1), b = outline[(i + 1) % outline.length];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      return Math.abs(dx * (point[1] - a[1]) - dz * (point[0] - a[0])) / Math.hypot(dx, dz);
    });
    const minimum = Math.min(...deviations);
    if (minimum > threshold) break;
    outline = outline.filter((_, i) => i !== deviations.indexOf(minimum));
  }
  return outline;
}

function stairFlight(out, xMin, xMax, begin, end, low, high, count, material, tint, swap = false) {
  const direction = Math.sign(end - begin);
  const point = (x, y, z) => (swap ? [z, y, -x] : [x, y, z]);
  for (let i = 0; i < count; i++) {
    const tread = begin + (end - begin) * i / count;
    const far = begin + (end - begin) * (i + 1) / count;
    const previous = low + (high - low) * i / count;
    const y = low + (high - low) * (i + 1) / count;
    const top = [point(xMin, y, tread), point(xMin, y, far), point(xMax, y, far), point(xMax, y, tread)];
    const riser = [point(xMin, previous, tread), point(xMin, y, tread), point(xMax, y, tread), point(xMax, previous, tread)];
    surface(out, material, direction > 0 ? top : top.reverse(), tint);
    surface(out, material, direction > 0 ? riser : riser.reverse(), tint);
  }
}

function northPlaza(out, detail) {
  prism(out, 'foundation', plan.presidentialPlaza, -8, 2.15, stairStone, { bottom: false });
  if (detail.everyBand) {
    const brickDeck = [[-23, -138.1], [24, -138.1], [25, -124], [25, -86], [-24.5, -86], [-24.5, -124]];
    prism(out, 'paving', brickDeck, 2.15, 2.24, plazaBrick, { bottom: false });
    const northPanels = [[-38, -105, -25, -86], [25.5, -104, 41, -87]];
    for (const [x0, z0, x1, z1] of northPanels) {
      box(out, 'paving', [x0, 2.15, z0], [x1, 2.24, z1], plazaBrick);
    }
    const count = Math.min(detail.steps, 8);
    stairFlight(out, 106, 124, -24.5, -39, 2.18, 3.73, count, 'marble', stairStone, true);
    stairFlight(out, 105, 123, 24.5, 41.2, 2.18, 3.73, count, 'marble', stairStone, true);
    stairFlight(out, -22.5, 23.5, -139, -153.25, 2.18, 4.02, count, 'marble', stairStone);
    for (const z of [-130, -118, -106, -94]) {
      box(out, 'marble', [-23.0, 2.23, z], [24.0, 2.258, z + 0.18], marble);
    }
    box(out, 'marble', [-0.13, 2.23, -138.0], [0.13, 2.261, -86], marble);
  }
  prism(out, 'paving', plan.northEntranceWalk, -1.6, 2.24, plazaBrick, { bottom: false });
}

function southPlaza(out, detail) {
  const upperLevel = 8.05;
  const courtToe = 4.65;
  prism(out, 'paving', plan.southBrickCourt, -6.3, courtToe, plazaBrick, { bottom: false });
  if (detail.everyBand) {
    prism(out, 'paving', plan.southPlaza, -11.8, 1.77, plazaBrick, { bottom: false });
    const podium = [plan.southPlaza[0], ...plan.southPlaza.slice(1, 6),
      [-82.4, 125.3], [-23.1, 125.58], [-23.1, 136.7], [23.1, 136.7], [23.1, 125.79],
      [81.35, 126.13], ...plan.southPlaza.slice(8)];
    prism(out, 'paving', podium, 1.75, upperLevel, plazaBrick, { bottom: false });
    const treads = detail.steps * 2;
    stairFlight(out, -59.8, 61.0, 231.3, 183.1, courtToe, upperLevel - .18, treads, 'paving', plazaBrick);
    stairFlight(out, -59.8, 61.0, 183.1, 176.8, upperLevel - .18, upperLevel, 2, 'paving', plazaBrick);
    stairFlight(out, -22.8, 22.8, 125.6, 136.85, 1.77, upperLevel, Math.ceil(treads / 2), 'paving', plazaBrick);
    stairFlight(out, -22.0, 11.0, 84.7, 68.9, 1.78, 4.2, detail.steps, 'paving', brick);
  } else {
    prism(out, 'paving', plan.southPlaza, -11.8, upperLevel, plazaBrick, { bottom: false });
    stairFlight(out, -59.8, 61.0, 231.3, 176.8, courtToe, upperLevel, 2, 'paving', plazaBrick);
  }
  for (const walk of plan.southEntranceWalks) {
    prism(out, 'paving', walk, -1.5, 1.78, brick, { bottom: false });
  }
  box(out, 'paving', [-82.1, -.5, 112.5], [82.1, 1.77, 125.5], brick);
}

function platform(out, detail) {
  const traced = simplifiedOutline(plan.assembly, detail.everyBand ? 58 : 34, detail.everyBand ? 1.5 : 4.3);
  prism(out, 'foundation', traced, -2.65, .42, floor, { bottom: false });
  northPlaza(out, detail);
  southPlaza(out, detail);
}

function northPortal(out, detail) {
  const face = -79.8;
  const portal = [[-16.45, -4.1], [4.1, 16.45]];
  for (const [lo, hi] of portal) {
    box(out, 'concrete', [lo, .42, face], [hi, aw, -68.45], warm);
    if (!detail.everyBand) continue;
    for (let y = 4.45; y < aw; y += 4.45) {
      surface(out, 'marble', [[hi, y, face - .02], [lo, y, face - .02], [lo, y + .14, face - .02], [hi, y + .14, face - .02]], marble);
    }
    const x = (lo + hi) / 2;
    surface(out, 'marble', [[x + .06, .42, face - .02], [x - .06, .42, face - .02], [x - .06, aw, face - .02], [x + .06, aw, face - .02]], marble);
  }
  box(out, 'concrete', [-4.1, 30.1, -74.65], [4.1, 32.4, -68.6], grey);
  box(out, 'glass', [-4.15, 2.24, -73], [4.15, 30.1, -72.95], voidTint);
}

function entranceTowers(out, detail) {
  const frame = blockFrame(-Math.PI / 17, 42.6);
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
  const frontVolumes = [[-14.6, 66.15, 5.5, 25.2], [10.4, 67.85, 5.48, 25.6],
    [-14.2, 86.04, 5.2, 23.1], [9.0, 88.3, 5.85, 24.4]];
  for (const [x, z, radius, height] of frontVolumes) {
    const count = detail.everyBand ? Math.min(detail.curveSteps, 16) : 4;
    const feet = radialRing(.42, radius, radius, count, [x, z], Math.PI / 6);
    const midpoint = radialRing(height - 2.15, radius, radius, count, [x, z], Math.PI / 6);
    const rim = radialRing(height, radius * .9, radius * .9, count, [x, z], Math.PI / 6);
    loft(out, 'concrete', [feet, midpoint, rim], warm);
    if (!detail.everyBand) continue;
    const striped = [0.31, 0.68];
    for (let faceIndex = 0; faceIndex < count; faceIndex++) {
      const [a, , az] = feet[faceIndex];
      const [b, , bz] = feet[(faceIndex + 1) % count];
      const shift = (u, y) => [x + ((1 - u) * a + u * b - x) * 1.004, y,
        z + ((1 - u) * az + u * bz - z) * 1.004];
      if (faceIndex % 3 === 0) {
        surface(out, 'marble', [shift(.48, .42), shift(.52, .42), shift(.52, height - 2.16), shift(.48, height - 2.16)], marble);
      }
      if (detail.curveSteps <= 12) continue;
      for (const fraction of striped) {
        const y = fraction * (height - 2.15);
        surface(out, 'marble', [shift(0, y), shift(1, y), shift(1, y + .14), shift(0, y + .14)], marble);
      }
    }
  }
  const mosque = [
    chamferedRectangle(-2.0, 1.75, 72.8, 26.7, 32.4, 5.1),
    chamferedRectangle(-2.0, 19.2, 72.8, 26.7, 32.4, 5.1),
  ];
  loft(out, 'concrete', mosque, grey);
}

function build(out, detail) {
  platform(out, detail);
  chamber(out, detail);
  for (let i = 0; i < 8; i++) surround(out, i, detail);
  entranceTowers(out, detail);
  northPortal(out, detail);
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
