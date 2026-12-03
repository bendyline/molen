import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { loft } from '../../../../../structure-catalog/surveyed-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'brick_longformat', roughness: 0.89 },
  mold: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.86 },
  cap: { slot: 'roof', graph: 'plaster_lime', roughness: 0.9 },
  shadow: { slot: 'door', graph: 'wood_plain', roughness: 0.95 },
};

const burnt = rgb('a2664b');
const aged = rgb('925b42');
const terracotta = rgb('aa644b');
const eaves = rgb('94604a');
const jamb = rgb('bd9173');
const dark = rgb('42372e');
const domeTints = ['a36148', 'a86850', 'a56048', 'b07056', 'a0674c'].map(rgb);
const [halfWidth, halfDepth] = site.frame.half;
const hallSize = [halfWidth - 1.05, halfDepth - 0.95];
const roofY = 6.92;

function planPoint(u, v) {
  const { u: along, v: across } = site.frame;
  return [u * along[0] + v * across[0], u * along[1] + v * across[1]];
}

function rectangle(u, v, width, depth) {
  return outwardRing([
    planPoint(u - width, v - depth),
    planPoint(u + width, v - depth),
    planPoint(u + width, v + depth),
    planPoint(u - width, v + depth),
  ]);
}

function dome(out, center, radius, y, height, level, tone) {
  const [segments, rings] = [
    [8, 1],
    [8, 2],
    [14, 5],
    [20, 8],
  ][level];
  const layers = Array.from({ length: rings + 1 }, (_, i) => {
    if (i === rings) return [y + height, 0, 0];
    const angle = (i * Math.PI) / (2 * rings);
    const r = radius * Math.cos(angle);
    return [y + height * Math.sin(angle), r, r];
  });
  lathe(out, 'cap', center, layers, segments, tone, { capTop: false });
}

function roof(out, level) {
  const [width, depth] = hallSize;
  const stepU = (width * 2 - 1.1) / 11;
  const stepV = (depth * 2 - 0.78) / 7;
  for (let v = -3; v <= 3; v++) {
    for (let u = -5; u <= 5; u++) {
      const x = u * stepU;
      const z = v * stepV;
      if (u === 0) {
        // The central aisle is roofed by seven curved four-sided chauchala vaults.
        const cell = rectangle(x, z, stepU * 0.47, stepV * 0.47);
        const profile =
          level === 0
            ? [
                [roofY, 1],
                [roofY + 1.73, 0],
              ]
            : [
                [roofY, 1],
                [roofY + 0.86, 0.7],
                [roofY + 1.38, 0.39],
                [roofY + 1.73, 0],
              ];
        loft(out, 'cap', cell, profile, terracotta);
      } else {
        const tint = domeTints[(Math.abs(u) * 11 + (v + 3) * 3) % domeTints.length];
        dome(out, planPoint(x, z), Math.min(stepU, stepV) * 0.435, roofY, 1.64, level, tint);
      }
    }
  }
}

function arcade(out, face, count, level) {
  const P = face.P;
  const width = face.length / count;
  for (let bay = 0; bay < count; bay++) {
    const center = (bay + 0.5) * width;
    const main = bay === (count - 1) / 2;
    const top = main ? 3.73 : 2.85;
    const half = width * (main ? 0.292 : 0.242);
    const left = center - half;
    const right = center + half;
    const sill = 0.17;
    const spring = top - half * 0.99;
    const head = pointedArch(half, half * 0.99, [2, 3, 4, 6][level]);
    const arch = [[left, sill], ...head.map(([x, y]) => [center + x, spring + y]), [right, sill]];
    const panel = (a, b, low) =>
      quad4(out, 'wall', P(a, low), P(b, low), P(b, roofY), P(a, roofY), burnt);
    panel(bay * width, left, sill);
    panel(right, (bay + 1) * width, sill);
    quad4(out, 'wall', P(left, 0), P(right, 0), P(right, sill), P(left, sill), aged);
    for (let i = 1; i < arch.length - 1; i++) {
      const [a, ya] = arch[i - 1];
      const [b, yb] = arch[i];
      if (b - a > 1e-5) quad4(out, 'wall', P(a, ya), P(b, yb), P(b, roofY), P(a, roofY), burnt);
    }
    // The arches read as thick masonry recesses, with the entrance kept dark beyond the jambs.
    const depth = level === 1 ? -0.23 : -0.82;
    fan(
      out,
      'shadow',
      arch.toReversed().map(([x, y]) => P(x, y, depth)),
      dark,
    );
    for (let i = 1; i < arch.length; i++) {
      const [a, ya] = arch[i - 1];
      const [b, yb] = arch[i];
      quad4(out, 'mold', P(a, ya), P(a, ya, depth), P(b, yb, depth), P(b, yb), jamb);
    }
    if (level >= 2) {
      const archMargin = Math.max(half * 0.18, 0.16);
      fbox(
        out,
        'wall',
        face,
        left - archMargin,
        right + archMargin,
        top + 0.16,
        top + 0.78,
        0.008,
        0.04,
        aged,
      );
      fbox(
        out,
        'mold',
        face,
        left - archMargin - 0.04,
        right + archMargin + 0.04,
        top + 0.77,
        top + 0.86,
        0.015,
        0.105,
        eaves,
      );
      if (bay !== 0)
        fbox(
          out,
          'wall',
          face,
          bay * width - 0.065,
          bay * width + 0.065,
          0.16,
          roofY - 0.32,
          0,
          0.15,
          aged,
        );
    }
  }
}

function tower(out, center, tall, level) {
  const collar = tall ? 8.97 : 8.03;
  const radius = tall ? 1.79 : 1.55;
  const bands =
    level === 0
      ? [
          [-0.15, radius],
          [collar, radius * 0.84],
        ]
      : [
          [-0.15, radius * 1.16],
          [0.24, radius * 1.16],
          [0.32, radius * 1.03],
          [6.27, radius * 0.86],
          [6.37, radius * 0.95],
          [6.56, radius * 0.95],
          [6.68, radius * 0.82],
          [collar - 0.24, radius * 0.82],
          [collar - 0.18, radius * 0.91],
          [collar, radius * 0.91],
        ];
  lathe(
    out,
    'wall',
    center,
    bands.map(([y, r]) => [y, r, r]),
    [8, 12, 20, 28][level],
    aged,
    { capBottom: true },
  );
  dome(out, center, radius * 0.89, collar - 0.02, 1.3, level, terracotta);
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  const [width, depth] = hallSize;
  const hall = rectangle(0, 0, width, depth);
  extrude(out, 'mold', rectangle(0, 0, width + 0.22, depth + 0.22), -1.35, 0.175, eaves, {
    bottom: true,
  });
  for (const [i, point] of hall.entries()) {
    const face = wallFace(point, hall[(i + 1) % hall.length]);
    const east = face.normal[0] * site.frame.v[0] + face.normal[1] * site.frame.v[1];
    if (level && east > -0.85) arcade(out, face, east > 0.85 ? 11 : 7, level);
    else fbox(out, 'wall', face, 0, face.length, 0.15, roofY, -0.15, 0, burnt);
    if (level >= 2 && east < -0.85)
      fbox(
        out,
        'wall',
        face,
        face.length / 2 - 1.3,
        face.length / 2 + 1.3,
        0.15,
        4.2,
        0.015,
        0.51,
        aged,
      );
  }
  extrude(
    out,
    'wall',
    rectangle(0, 0, width + 0.13, depth + 0.13),
    roofY - 0.38,
    roofY - 0.09,
    aged,
    { bottom: true },
  );
  extrude(out, 'mold', rectangle(0, 0, width + 0.25, depth + 0.25), roofY - 0.09, roofY, eaves, {
    bottom: true,
  });
  roof(out, level);
  for (const u of [-1, 1])
    for (const v of [-1, 1])
      tower(out, planPoint(u * (width - 0.27), v * (depth - 0.45)), v > 0, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
