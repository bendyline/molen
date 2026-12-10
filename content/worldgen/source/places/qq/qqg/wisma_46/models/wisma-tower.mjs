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
export const footingBottom = -2.25;
export const parkingFootingBottom = -3.75;
export const wismaSite = {
  anchor: [106.82005913817743, -6.2037572446808555],
  heading: 1.6186022585791293,
  elevation: 9,
};
const pale = rgb('d9d9d3');
const stone = rgb('b8b4aa');
const steel = rgb('d8e2e7');
const seamColor = rgb('9aaeb9');
const roof = rgb('77878e');
const terrace = rgb('bab7ae');
const glass = [rgb('527c92'), rgb('507b97'), rgb('466e87'), rgb('5e879b')];
const shadowGlass = rgb('36546a');
const pane = rgb('647d83');
// Stations give northing and the west and east edges of each mapped shaft plate.
const lowerPlate = [
  [-20.82, 3.68, 22.6], [-17.48, -12.15, 30.08], [-13.72, -21.58, 30.1],
  [-9.54, -21.53, 30.12], [-4.73, -24.8, 30.15], [0.07, -25.77, 30.17],
  [4.88, -24.61, 30.2], [9.69, -21.33, 30.22], [13.86, -21.29, 30.25],
  [17.63, -16.29, 30.27], [20.97, -1.53, 21.76],
];
const upperPlate = [
  [-20.82, 12.25, 18.15], [-17.48, -2.36, 18.15], [-13.72, -11.94, 18.15],
  [-9.54, -19.56, 18.15], [-4.73, -24.8, 18.15], [0.07, -25.77, 18.15],
  [4.88, -24.61, 18.15], [9.69, -19.14, 18.15], [13.86, -11.51, 18.15],
  [17.63, -1.85, 18.15], [20.97, 12.84, 18.15],
];

function plateRing(y, plate, widthFactor = 1, depthFactor = 1, drift = 0) {
  const front = plate.map(([x, , z]) => [x * widthFactor + drift, y, z * depthFactor]);
  const rear = [...plate].reverse().map(([x, z]) => [x * widthFactor + drift, y, z * depthFactor]);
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
  const segment = i % upperPlate.length;
  if (segment === upperPlate.length - 1) return 'side';
  if (segment === 0 || segment === upperPlate.length - 2) return 'pier';
  return segment < 3 || segment > upperPlate.length - 5 ? 'masonry' : 'curtain';
}

function podium(out) {
  const at = (points, y) => points.map(([x, z]) => [x, y, z]);
  const mainBase = [
    [-20.5, 29.5], [21, 29.5], [20.5, -2.4], [13, -31.5], [-10.4, -32], [-19.6, -5],
  ];
  loft(
    out,
    'base',
    [at(mainBase, footingBottom), at(mainBase, 1.15)],
    terrace,
  );
  loft(out, 'concrete', [plateRing(footingBottom, lowerPlate), plateRing(13.04, lowerPlate)], pale, {
    cap: false,
  });
  const annex = [
    [-20.5, 30], [-21.75, 52], [-14, 70.4], [-3, 74.4], [12.3, 77.2], [20.7, 44], [20.7, 30],
  ];
  loft(out, 'concrete', [at(annex, footingBottom), at(annex, 12.6)], stone);
  loft(out, 'concrete', [at(annex, 12.6), at(annex, 13.05)], terrace);
  const podiumLink = [[17.55, 54], [24.1, 54], [17.55, 75], [12.1, 75]];
  loft(out, 'concrete', [at(podiumLink, parkingFootingBottom), at(podiumLink, 11.2)], stone);
  const parking = [[15.65, 80.6], [55.65, 90.9], [63.1, 60.6], [23.3, 50.1]];
  const parkingWalls = parking.map(([x, z]) => [39.4 + (x - 39.4) * 0.965, 70.55 + (z - 70.55) * 0.965]);
  loft(
    out,
    'concrete',
    [at(parkingWalls, parkingFootingBottom), at(parkingWalls, 31.55)],
    [0.23, 0.22, 0.2],
  );
  for (let floor = 0; floor < 9; floor++) {
    const y = floor * 3.5;
    loft(out, 'concrete', [at(parking, y), at(parking, y + 0.54)], pale, { cap: false });
  }
  loft(out, 'concrete', [at(parking, 31.55), at(parking, 32.15)], terrace);
  box(out, 'sky', [-21.25, 1.15, 8.2], [-20.48, 5.34, 25.4], pane);
  box(out, 'aluminum', [-26.4, 5.35, 7.8], [-20.4, 5.69, 25.8], steel);
  for (const z of [9.2, 24.4])
    box(out, 'base', [-25.55, footingBottom, z - 0.32], [-24.91, 5.35, z + 0.32], pale);
}

function shaft(out, tier) {
  shaftBand(out, tier, plateRing(13.0, lowerPlate), plateRing(169.6, lowerPlate), 0.88);
  shaftBand(out, tier, plateRing(169.6, lowerPlate), plateRing(188.4, upperPlate), 0.12);
}

function shaftBand(out, tier, foot, roof, share) {
  for (let edge = 0; edge < foot.length; edge++) {
    const type = edgeType(edge);
    const slot = type === 'curtain' ? 'sky' : type === 'pier' ? 'steel' : 'concrete';
    const tint = type === 'curtain' ? glass[edge % glass.length] : type === 'side' ? stone : pale;
    panel(out, slot, foot, roof, edge, 0, 1, 0, 1, tint);
    if (tier === 'skyline') continue;
    const rows = Math.round(({ district: 22, street: 33 }[tier] ?? 44) * share);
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
  const rings = selected.map(([y, width, depth, bow, drift]) =>
    plateRing(y, upperPlate, width / 47, (depth + 2 * bow) / 43.4, drift),
  );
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
  podium(out);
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
