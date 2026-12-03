import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: 0.9 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
};

const plaster = rgb('cfc4aa');
const shade = rgb('9c8d72');
const molding = rgb('aa9b81');
const roof = rgb('6e5849');
const timber = rgb('68513b');
const iron = rgb('454541');

// Square lower stages and octagonal lantern stages measured in metres above the entrance.
const stages = [
  { floor: 0, top: 5.85, scale: 1, sides: 4, sill: 0.04, rise: 3.28, opening: 0.39 },
  { floor: 5.85, top: 12.8, scale: 0.96, sides: 4, sill: 0.78, rise: 4.92, opening: 0.49 },
  { floor: 12.8, top: 19.95, scale: 0.91, sides: 4, sill: 0.62, rise: 5.55, opening: 0.54 },
  {
    floor: 19.95,
    top: 24.7,
    scale: 0.68,
    sides: 8,
    sill: 0.58,
    rise: 2.65,
    opening: 0.63,
    flat: true,
  },
  { floor: 24.7, top: 32.05, scale: 0.66, sides: 8, sill: 0.47, rise: 5.9, opening: 0.66 },
  { floor: 32.05, top: 36.4, scale: 0.59, sides: 8, sill: 1.4, rise: 0.83, opening: 0.38 },
  { floor: 36.4, top: 40.32, scale: 0.5, sides: 8, sill: 0.43, rise: 2.85, opening: 0.62 },
];

function ring(scale, sides) {
  const { half, u, v } = site.frame;
  const units =
    sides === 4
      ? [
          [-1, -1],
          [-1, 1],
          [1, 1],
          [1, -1],
        ]
      : Array.from({ length: 8 }, (_, i) => {
          const angle = (i + 0.5) * (-Math.PI / 4);
          return [Math.cos(angle), Math.sin(angle)];
        });
  return outwardRing(
    units.map(([a, b]) => [
      scale * (u[0] * half[0] * a + v[0] * half[1] * b),
      scale * (u[1] * half[0] * a + v[1] * half[1] * b),
    ]),
  );
}

function perforatedFace(out, face, stage, level, entrance) {
  const { floor, top } = stage;
  const center = face.length / 2;
  const half = (face.length * stage.opening) / 2;
  const sill = floor + (entrance ? 0.04 : stage.sill || 0.55);
  const archRise = stage.flat ? 0 : Math.min(half, stage.rise * 0.53);
  const spring = sill + stage.rise - archRise;
  const head = stage.flat
    ? [
        [-half, 0],
        [half, 0],
      ]
    : roundArch(half, [3, 5, 8, 12][level]);
  const shape = head.map(([x, y]) => [center + x, spring + (half ? (y * archRise) / half : 0)]);
  const left = center - half;
  const right = center + half;
  const depth = level === 0 ? 0 : Math.min(0.53, face.length * 0.23);
  const panel = (loop) => {
    quad4(out, 'wall', ...loop.map(([x, y]) => face.P(x, y)), plaster);
    if (depth)
      quad4(out, 'wall', ...loop.toReversed().map(([x, y]) => face.P(x, y, -depth)), shade);
  };
  panel([
    [0, floor],
    [left, floor],
    [left, top],
    [0, top],
  ]);
  panel([
    [right, floor],
    [face.length, floor],
    [face.length, top],
    [right, top],
  ]);
  panel([
    [left, floor],
    [right, floor],
    [right, sill],
    [left, sill],
  ]);
  for (let i = 1; i < shape.length; i++) {
    const a = shape[i - 1];
    const b = shape[i];
    panel([a, b, [b[0], top], [a[0], top]]);
  }
  const reveal = [[left, sill], ...shape, [right, sill], [left, sill]];
  if (depth) {
    for (let i = 1; i < reveal.length; i++) {
      const [xa, ya] = reveal[i - 1];
      const [xb, yb] = reveal[i];
      quad4(
        out,
        'wall',
        face.P(xa, ya),
        face.P(xa, ya, -depth),
        face.P(xb, yb, -depth),
        face.P(xb, yb),
        shade,
      );
    }
  }
  if (level >= 2) {
    const border = reveal.slice(0, -1).map(([x, y]) => [center + (x - center) * 1.09, y + 0.06]);
    for (let i = 1; i < border.length; i++) {
      const [xa, ya] = border[i - 1];
      const [xb, yb] = border[i];
      const [xi, yi] = reveal[i - 1];
      const [xj, yj] = reveal[i];
      quad4(
        out,
        'stone',
        face.P(xa, ya, 0.021),
        face.P(xi, yi, 0.021),
        face.P(xj, yj, 0.021),
        face.P(xb, yb, 0.021),
        molding,
      );
    }
  }
}

function cornice(out, stage, level, hasStair) {
  const profiles =
    level >= 2
      ? [
          [0.24, 1.013],
          [0.11, 1.045],
          [0.1, 1.069],
        ]
      : [[0.22, 1.046]];
  const stairWell = hasStair && level >= 2 ? [ring(stage.scale * 0.66, stage.sides)] : [];
  let y = stage.top - 0.29;
  for (const [i, [height, scale]] of profiles.entries()) {
    extrude(out, 'stone', ring(stage.scale * scale, stage.sides), y, y + height, molding, {
      top: level > 0 && i === profiles.length - 1,
      bottom: true,
      holes: stairWell,
    });
    y += height;
  }
}

function lanternRoof(out, level) {
  const profile = [
    [40.32, 0.54],
    [40.63, 0.46],
    [41.5, 0.33],
    [42.7, 0.13],
    [43.42, 0.03],
    [43.5, 0.018],
  ];
  for (let i = 1; i < profile.length; i++) {
    const [y0, s0] = profile[i - 1];
    const [y1, s1] = profile[i];
    const lower = ring(s0, 8);
    const upper = ring(s1, 8);
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8;
      const point = ([x, z], y) => [x, y, z];
      quad4(
        out,
        'roof',
        point(lower[j], y0),
        point(lower[k], y0),
        point(upper[k], y1),
        point(upper[j], y1),
        roof,
      );
    }
  }
  if (level >= 2) extrude(out, 'iron', ring(0.009, 8), 43.5, 43.84, iron);
}

function upperRail(out, stage, level) {
  const plan = ring(stage.scale * 1.015, stage.sides);
  const railY = stage.top + 0.1;
  for (const delta of [0.38, 0.82]) {
    beamPath(
      out,
      'iron',
      plan.map(([x, z]) => [x, railY + delta, z]),
      0.035,
      0.038,
      iron,
      true,
    );
  }
  for (const [i, point] of plan.entries()) {
    const face = wallFace(point, plan[(i + 1) % plan.length]);
    const count = level === 2 ? 4 : 11;
    for (let k = 0; k < count; k++) {
      const at = (face.length * (k + 0.5)) / count;
      fbox(out, 'iron', face, at - 0.018, at + 0.018, railY, railY + 0.83, -0.021, 0.021, iron);
    }
  }
}

function interiorStairs(out, stage, level, index) {
  const { u, v } = site.frame;
  const height = stage.top - stage.floor;
  const steps = level === 3 ? Math.ceil(height / 0.25) : 10;
  const radius = Math.min(...site.frame.half) * stage.scale * 0.55;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps + index * 0.5) * Math.PI * 2;
    const b = a + (Math.PI * 2) / steps;
    const point = (r, angle) => [
      r * (u[0] * Math.cos(angle) + v[0] * Math.sin(angle)),
      r * (u[1] * Math.cos(angle) + v[1] * Math.sin(angle)),
    ];
    const step = [point(0.23, a), point(radius, a), point(radius, b), point(0.23, b)];
    const y = stage.floor + (i * height) / steps;
    extrude(out, 'wood', step, y, y + 0.18, timber, { bottom: true });
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  extrude(out, 'stone', site.outline, -1.1, 0.04, molding, { bottom: true });
  for (const [i, stage] of stages.entries()) {
    const plan = ring(stage.scale, stage.sides);
    for (const [j, point] of plan.entries()) {
      const face = wallFace(point, plan[(j + 1) % plan.length]);
      const front = face.normal[0] * site.frame.u[0] + face.normal[1] * site.frame.u[1] < -0.8;
      const adjusted =
        i === 0 && !front ? { ...stage, sill: 2.8, rise: 1.55, opening: 0.19 } : stage;
      perforatedFace(out, face, adjusted, level, i === 0 && front);
      if (level >= 2 && i > 0 && i !== 5) {
        fbox(
          out,
          'stone',
          face,
          0.08,
          0.23,
          stage.floor + 0.11,
          stage.top - 0.28,
          -0.035,
          0.065,
          molding,
        );
      }
    }
    cornice(out, stage, level, i < 6);
    if (i === 2 && level >= 2) upperRail(out, stage, level);
    if (level >= 2 && i < 6) interiorStairs(out, stage, level, i);
  }
  if (level >= 2) extrude(out, 'wood', ring(0.085, 8), 0.05, stages[6].floor, timber);
  lanternRoof(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
