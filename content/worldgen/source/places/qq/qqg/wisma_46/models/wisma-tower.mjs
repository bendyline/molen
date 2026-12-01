/** Exterior of Jakarta's Wisma 46, from the lower podium to the fountain-pen crown. */
import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_stainless', roughness: 0.38, metallic: 0.34 },
  aluminum: { slot: 'trim', graph: 'metal_painted', roughness: 0.51, metallic: 0.22 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86, metallic: 0 },
  sky: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.22 },
};

export const heightMeters = 261.9;
const pale = rgb('d9d9d3');
const stone = rgb('b8b4aa');
const steel = rgb('d8e2e7');
const seamColor = rgb('9aaeb9');
const roof = rgb('77878e');
const terrace = rgb('bab7ae');
const glass = [rgb('527c92'), rgb('507b97'), rgb('466e87'), rgb('5e879b')];
const shadowGlass = rgb('36546a');
const pane = rgb('647d83');
const layout = [-1, -0.84, -0.66, -0.46, -0.23, 0, 0.23, 0.46, 0.66, 0.84, 1];

function tierAt(y, width, depth, bow, drift = 0) {
  const front = layout.map((x) => [drift + (x * width) / 2, y, depth / 2 + bow * (1 - x * x)]);
  const rear = [...front].reverse().map(([x, u, z]) => [x, u, -z]);
  return [...front, ...rear];
}

const interpolate = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function panel(out, slot, bottom, top, edge, u0, u1, v0, v1, color, offset = 0) {
  const next = (edge + 1) % bottom.length;
  const at = (u, v) =>
    interpolate(
      interpolate(bottom[edge], bottom[next], u),
      interpolate(top[edge], top[next], u),
      v,
    );
  const points = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
  const normal = normalFor(...points.slice(0, 3));
  quad(
    out,
    slot,
    points.map((p) => p.map((value, i) => value + normal[i] * offset)),
    normal,
    color,
  );
}

function edgeType(i) {
  const segment = i % layout.length;
  if (segment === layout.length - 1) return 'side';
  if (segment === 0 || segment === layout.length - 2) return 'pier';
  return segment < 3 || segment > layout.length - 5 ? 'masonry' : 'curtain';
}

function podium(out, tier) {
  loft(
    out,
    'base',
    [chamferedRectangle(0, 0, 2.5, 74, 60, 5.5), chamferedRectangle(0, 1.15, 2.5, 74, 60, 5.5)],
    terrace,
  );
  for (const x of [-22, 20]) {
    loft(
      out,
      'concrete',
      [chamferedRectangle(x, 1.15, 1, 24, 47, 3), chamferedRectangle(x, 13.04, 1, 24, 47, 3)],
      pale,
    );
    box(out, 'aluminum', [x - 11.7, 12.86, -21.8], [x + 11.7, 13.28, 24], roof);
    box(out, 'sky', [x - 8.95, 2.4, 23.9], [x + 8.95, 8.75, 24.57], shadowGlass);
    if (tier !== 'skyline') {
      for (let i = -3; i <= 3; i++) {
        const xi = x + i * 2.65;
        box(out, 'steel', [xi - 0.075, 2.4, 24.54], [xi + 0.075, 8.76, 24.63], seamColor);
      }
    }
  }
  box(out, 'sky', [-13.9, 1.14, -18.3], [13.9, 15.55, 23.87], pane);
  box(out, 'aluminum', [-11, 5.7, 23.42], [11, 6.04, 30.85], steel);
  for (const x of [-9.6, 9.6])
    box(out, 'base', [x - 0.34, 1.15, 29.4], [x + 0.34, 5.7, 30.12], pale);
  for (let step = 0; step < 3; step++) {
    box(
      out,
      'base',
      [-10.7 + 0.26 * step, 1.15, 28.5],
      [10.7 - 0.26 * step, 1.31 + 0.16 * step, 32.7 - step * 0.72],
      stone,
    );
  }
}

function shaft(out, tier) {
  const foot = tierAt(13.0, 48, 33.2, 5.8);
  const roof = tierAt(188.4, 47, 32, 5.7);
  for (let edge = 0; edge < foot.length; edge++) {
    const type = edgeType(edge);
    const slot = type === 'curtain' ? 'sky' : type === 'pier' ? 'steel' : 'concrete';
    const tint = type === 'curtain' ? glass[edge % glass.length] : type === 'side' ? stone : pale;
    panel(out, slot, foot, roof, edge, 0, 1, 0, 1, tint);
    if (tier === 'skyline') continue;
    const rows = { district: 22, street: 33 }[tier] ?? 44;
    for (let row = 0; row < rows; row++) {
      const bottom = (row + 0.12) / rows;
      const top = (row + 0.82) / rows;
      if (type === 'masonry') {
        panel(out, 'sky', foot, roof, edge, 0.16, 0.84, bottom, top, shadowGlass, 0.06);
      } else if (type === 'side') {
        for (const [a, b] of [
          [0.08, 0.22],
          [0.29, 0.43],
          [0.55, 0.69],
          [0.76, 0.9],
        ]) {
          panel(out, 'sky', foot, roof, edge, a, b, bottom, top, shadowGlass, 0.06);
        }
      } else if (type === 'curtain') {
        panel(
          out,
          'aluminum',
          foot,
          roof,
          edge,
          0.005,
          0.995,
          bottom,
          bottom + 0.065 / rows,
          seamColor,
          0.055,
        );
      }
    }
    if (type === 'curtain') {
      panel(out, 'aluminum', foot, roof, edge, 0, 0.023, 0, 1, seamColor, 0.07);
    }
  }
}

function crown(out, tier) {
  // Independently shaped latitude rings keep the blue taper broad at its shoulder
  // and lean the narrow sail toward one of the framing piers.
  const stations = [
    [188.4, 47, 32, 5.7, 0],
    [198, 45.6, 30.7, 5.9, 0.2],
    [207.5, 41.1, 27.1, 6.1, 0.7],
    [216, 34.8, 22.6, 5.3, 1.8],
    [223, 27.5, 18.2, 4.7, 2.6],
    [228.9, 21.9, 14.3, 3.8, 3.2],
    [234.3, 15.7, 10.25, 3.45, 4.1],
    [239, 9.9, 7.3, 2.15, 4.9],
  ];
  const selected =
    tier === 'skyline'
      ? stations.filter((_, i) => i % 2 === 0 || i === stations.length - 1)
      : stations;
  const rings = selected.map((band) => tierAt(...band));
  for (let row = 0; row < rings.length - 1; row++) {
    const [bottom, top] = [rings[row], rings[row + 1]];
    for (let edge = 0; edge < bottom.length; edge++) {
      const type = edgeType(edge);
      const trim = type === 'pier';
      const color = trim ? steel : glass[edge % glass.length];
      panel(out, trim ? 'steel' : 'sky', bottom, top, edge, 0, 1, 0, 1, color);
      if (tier !== 'skyline' && !trim) {
        panel(out, 'aluminum', bottom, top, edge, 0.004, 0.025, 0, 1, seamColor, 0.16);
        panel(out, 'aluminum', bottom, top, edge, 0.004, 0.996, 0.03, 0.052, seamColor, 0.16);
      }
    }
  }

  const tip = [
    [218, 2.5, 25.5, 13, 1.2],
    [229, 3.8, 18.9, 10.4, 1.1],
    [239, 4.8, 13.3, 7.1, 1.0],
    [248.6, 5.3, 8.7, 4.5, 0.69],
    [256.2, 5.9, 4.0, 2.3, 0.4],
    [heightMeters, 6.2, 0.46, 0.8, 0.13],
  ];
  // The solid tapered nib sits between two narrow, bright, longitudinal edges.
  const blade = tip.map(([y, x, width, depth]) =>
    chamferedRectangle(x, y, 0, width, depth, Math.min(0.8, width * 0.21)),
  );
  loft(out, 'steel', blade, steel);
  for (const sign of [-1, 1]) {
    const rib = tip.map(([y, x, width, depth, ribWidth]) =>
      chamferedRectangle(
        x + sign * width * 0.43,
        y,
        sign * depth * 0.38,
        ribWidth,
        ribWidth * 0.8,
        ribWidth * 0.15,
      ),
    );
    loft(out, 'aluminum', rib, seamColor);
  }
}

export function buildWisma46(out, tier = 'master') {
  podium(out, tier);
  shaft(out, tier);
  crown(out, tier);
}

export function buildSkyline(out) {
  buildWisma46(out, 'skyline');
}

export function buildDistrict(out) {
  buildWisma46(out, 'district');
}

export function buildStreet(out) {
  buildWisma46(out, 'street');
}

export function buildCloseup(out) {
  buildWisma46(out);
}
