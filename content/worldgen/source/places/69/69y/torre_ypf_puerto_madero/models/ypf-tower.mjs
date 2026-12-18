/** Torre YPF's mapped folds, twin crowns, glazed winter garden and open approach. */
import { ShapeUtils, Vector2 } from 'three';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, profile, quad, tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import fit from './fit-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.19 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.29, metallic: 0.16 },
  winter: {
    localRef: 'palette:#fffffa', slot: 'window', roughness: 0.27, metallic: 0.11,
    alphaMode: 'BLEND', baseColorFactor: [1, 1, 1, 0.86],
  },
  foliage: { localRef: 'palette:#efffee', slot: 'wall', roughness: 0.91, metallic: 0 },
};

const ref = 'palette:#ffffff';
const cityGlass = [0.215, 0.305, 0.44];
const riverGlass = [0.147, 0.244, 0.411];
const citySteel = [0.57, 0.60, 0.63];
const riverRail = [0.25, 0.36, 0.50];
const darkGlass = [0.065, 0.094, 0.15];
const darkFrame = [0.111, 0.144, 0.187];
const canopyWhite = [0.77, 0.744, 0.698];
const sandstone = [0.555, 0.443, 0.336];
const roofMetal = [0.298, 0.322, 0.35];
const grayStone = [0.49, 0.484, 0.458];
const leaves = [0.20, 0.30, 0.169];
const tint = (color, amount) => color.map((component) => component * amount);
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const horizontalDistance = ([x, z], [u, v]) => Math.hypot(x - u, z - v);
const direction = ([x, z]) => Math.atan2(z, x);

const outline = fit.authoredBoundary;
const upper = fit.mappedUpperPart;
// Both mapped bodies meet along this interior chain. The outer walls use the same edges below.
const sharedBoundary = upper.slice(7);
const riverOutline = [...outline.slice(0, 11), ...sharedBoundary.toReversed()];
const citySlope = ([x, z]) => -0.105 * x - 0.062 * z;
const citySlopeMax = Math.max(...upper.map(citySlope));
const cityTop = (p) => 160 + citySlope(p) - citySlopeMax;
const riverTop = ([x, z]) => 147 + 0.173 * (z + 6.5) - 0.045 * x;
const low = 10.4;
const gardenStart = 109;
const gardenEnd = 130;
const crownBand = 145;

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function triangle(out, slot, points, rgb) {
  const normal = normalFor(...points);
  out.addTriangle(slot, ref, points, normal, [[0, 0], [1, 0], [1, 1]], rgb);
}

function above(out, slot, points, rgb) {
  triangle(out, slot, normalFor(...points)[1] < 0 ? points.toReversed() : points, rgb);
}

function roof(out, shell, height) {
  const vertices = shell.map(([x, z]) => new Vector2(x, z));
  const points = shell.map((p) => [p[0], height(p), p[1]]);
  for (const indices of ShapeUtils.triangulateShape(vertices, [])) {
    above(out, 'roof', indices.map((index) => points[index]), roofMetal);
  }
}

function face(out, slot, a, b, lowA, lowB, topA, topB, rgb) {
  panel(out, slot, [[a[0], lowA, a[1]], [b[0], lowB, b[1]],
    [b[0], topB, b[1]], [a[0], topA, a[1]]], rgb);
}

function windows(out, a, b, bands, city, garden, tier, index) {
  const gridWidth = city ? 0.23 : tier === 'master' ? 0.095 : 0;
  const inset = gridWidth ? mix(a, b, 1 - Math.min(0.22, gridWidth / horizontalDistance(a, b))) : b;
  const steel = city ? citySteel : riverRail;
  for (let floor = 0; floor < bands.length - 1; floor++) {
    const bottom = bands[floor];
    const top = bands[floor + 1];
    const gardenFloor = garden && bottom >= gardenStart && top <= gardenEnd;
    const sill = top - (gardenFloor ? 0.10 : city ? 0.60 : 0.27);
    const base = gardenFloor ? darkGlass : city ? cityGlass : riverGlass;
    const glass = tint(base, 0.93 + ((index * 13 + floor * 7) % 13) * 0.013);
    const trim = gardenFloor ? darkFrame : steel;
    face(out, gardenFloor && tier !== 'skyline' ? 'winter' : 'glass', a, inset, bottom, bottom, sill, sill, glass);
    if (gridWidth) face(out, 'frame', inset, b, bottom, bottom, sill, sill, trim);
    face(out, 'frame', a, b, sill, sill, top, top, trim);
  }
}

function lowerLobby(out, a, b, city, gradeA, gradeB, tier, index) {
  const innerScale = city ? 0.91 : 0.982;
  const innerA = mix([0, 0], a, innerScale);
  const innerB = mix([0, 0], b, innerScale);
  const glassTop = low - 0.52;
  const glass = tint(darkGlass, 0.91 + (index % 5) * 0.06);
  const stile = city && tier === 'master' ? mix(innerA, innerB, 0.962) : innerB;
  face(out, 'glass', innerA, stile, gradeA, gradeB, low, low, glass);
  if (stile !== innerB) {
    face(out, 'frame', stile, innerB, gradeB, gradeB, low, low, tint(citySteel, 0.53));
  }
  face(out, 'frame', a, b, glassTop, glassTop, low, low, city ? citySteel : riverRail);
  if (tier !== 'skyline' && city) {
    const p = (point) => [point[0], glassTop, point[1]];
    const soffit = [p(a), p(b), p(innerB), p(innerA)];
    panel(out, 'frame', normalFor(soffit[0],soffit[1],soffit[2])[1] > 0 ? soffit.toReversed() : soffit, tint(citySteel, 0.65));
  }
}

function officeEnvelope(out, tier) {
  const floors = tier === 'master' ? 24 : tier === 'district' ? 7 : 5;
  const crownRows = tier === 'master' ? 3 : tier === 'district' ? 2 : 1;
  const bands = [
    ...Array.from({ length: floors }, (_, i) => low + ((gardenStart - low) * i) / floors),
    gardenStart, ...((tier === 'skyline' ? [] : [113.2, 117.4, 121.6, 125.8])), gardenEnd,
    ...((tier === 'master' ? [134.1, 138.25, 142.4] : [137.5])), crownBand,
  ];
  const points = fit.footingControls;
  const groundAtVertex = (p) => points.find(({ x, z }) => x === p[0] && z === p[1]).groundY;
  for (let edge = 0; edge < outline.length; edge++) {
    const start = outline[(edge + 1) % outline.length];
    const end = outline[edge];
    const city = edge >= 10;
    const length = horizontalDistance(start, end);
    const spacing = tier === 'master' ? (city ? 2.85 : 4.0) : city ? 6.2 : 9.1;
    const bays = tier === 'skyline' ? 1 : Math.max(1, Math.ceil(length / spacing));
    const high = city ? cityTop : riverTop;
    const grade = [groundAtVertex(start), groundAtVertex(end)];
    for (let index = 0; index < bays; index++) {
      const a = mix(start, end, index / bays);
      const b = mix(start, end, (index + 1) / bays);
      const bearing = direction(mix(a, b, 0.5));
      const garden = city && bearing > -2.12 && bearing < -0.87;
      const [gradeA, gradeB] = [index, index + 1].map((i) => grade[0] + ((grade[1] - grade[0]) * i) / bays);
      lowerLobby(out, a, b, city, gradeA, gradeB, tier, edge * 43 + index);
      windows(out, a, b, bands, city, garden, tier, edge * 43 + index);
      const topA = high(a), topB = high(b);
      const color = tint(city ? cityGlass : riverGlass, 0.94 + (index % 5) * 0.028);
      const crownTrim = city && tier !== 'skyline' ? mix(a,b,0.93) : b;
      const crownTop = high(crownTrim);
      for (let row = 0; row < crownRows; row++) {
        const slice = row / crownRows;
        const next = (row + 1) / crownRows;
        const yA = crownBand + (topA - crownBand) * slice;
        const yB = crownBand + (topB - crownBand) * slice;
        const yTrim = crownBand + (crownTop - crownBand) * slice;
        const sillA = crownBand + (topA - crownBand) * next;
        const sillB = crownBand + (topB - crownBand) * next;
        const sillTrim = crownBand + (crownTop - crownBand) * next;
        const seam = city ? 0.42 : 0.13;
        face(out, 'glass', a, crownTrim, yA, yTrim, sillA - seam, sillTrim - seam, color);
        if (crownTrim !== b) {
          face(out, 'frame', crownTrim, b, yTrim, yB, sillTrim - seam, sillB - seam, citySteel);
        }
        face(out, 'frame', a, b, sillA - seam, sillB - seam, sillA, sillB, city ? citySteel : riverRail);
      }
    }
  }
  const join = [upper[6], ...sharedBoundary, upper[0]];
  for (let i = 1; i < join.length; i++) {
    const a = join[i], b = join[i - 1];
    face(out, 'glass', a, b, riverTop(a), riverTop(b), cityTop(a), cityTop(b), tint(cityGlass, 0.91));
  }
  roof(out, upper, cityTop);
  roof(out, riverOutline, riverTop);
}

function winterGarden(out, tier) {
  if (tier === 'skyline') return;
  box(out, 'stone', [-8.6, 108, -19.2], [13, 109, -10.9], grayStone);
  for (const [x, z, height] of [[0.2, -17.1, 18], [8.35, -16, 15.5]]) {
    box(out, 'stone', [x - 1.2, 109, z - 1.25], [x + 1.2, 109.5, z + 1.55], grayStone);
    profile(out, [[109.5, 0.23, 0.23, 'stone', sandstone], [109.5 + height * 0.82, 0.10, 0.11, 'stone', sandstone]], 6, [x, z]);
    for (const [dx, dz, portion, spread] of [[0.34, 0.40, 0.59, 1.33], [-0.85, 0.05, 0.74, 1.42], [0.46, -0.3, 0.89, 1.25]]) {
      const y = 109.5 + height * portion;
      profile(out, [[y - 2.35, 0.2, 0.21, 'foliage', leaves], [y, spread, spread * 0.81, 'foliage', leaves],
        [y + 1.92, 0.24, 0.16, 'foliage', tint(leaves, 1.07)]], tier === 'master' ? 7 : 5, [x + dx, z + dz]);
    }
  }
}

function closestOnRing(point, ring) {
  let best;
  let closest = Infinity;
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index], b = ring[(index + 1) % ring.length];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const fraction = ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / (dx * dx + dz * dz);
    const candidate = mix(a, b, Math.min(1, Math.max(0, fraction)));
    const distance = horizontalDistance(point, candidate);
    if (distance < closest) { best = candidate; closest = distance; }
  }
  return { point: best, distance: closest };
}

function slat(out, a, b, width, bottom, top) {
  const distance = horizontalDistance(a, b);
  const sideX = ((b[1] - a[1]) / distance) * width * 0.5;
  const sideZ = ((a[0] - b[0]) / distance) * width * 0.5;
  const ring = [a, b].flatMap(([x, z], i) => (i ? [1, -1] : [-1, 1])
    .map((side) => [x + side * sideX, z + side * sideZ])).toReversed();
  const points = (y) => ring.map(([x, z]) => [x, y, z]);
  const lower = points(bottom), upper = points(top);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    panel(out, 'frame', [lower[i], lower[j], upper[j], upper[i]], canopyWhite);
  }
  panel(out, 'frame', upper, canopyWhite);
  panel(out, 'frame', lower.toReversed(), tint(canopyWhite, 0.89));
}

function approachPergola(out, tier) {
  if (tier === 'skyline') return;
  const { outer, pool, supports } = fit.pergola;
  const elev = (ring) => ring.map(([x, z]) => [x, 4.53, z]);
  tubePath(out, 'frame', elev(outer), 0.215, canopyWhite, 4, true);
  tubePath(out, 'frame', elev(pool), 0.18, canopyWhite, 4, true);
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i], b = outer[(i + 1) % outer.length];
    const beams = Math.max(1, Math.round(horizontalDistance(a, b) / (tier === 'master' ? 2.2 : 4.8)));
    for (let band = 0; band < beams; band++) {
      const start = mix(a, b, (band + 0.5) / beams);
      const { point, distance } = closestOnRing(start, pool);
      if (distance > 0.85) slat(out, mix(start, point, 0.02), point, 0.32, 4.53, 4.87);
    }
  }
  for (const { x, z, groundY, bottomY = groundY - 0.25 } of supports) {
    profile(out, [[bottomY, 0.39, 0.39, 'stone', sandstone], [4.53, 0.37, 0.37, 'stone', sandstone]],
      tier === 'master' ? 10 : 6, [x, z]);
  }
}

function footingAndColumns(out, tier) {
  const footing = fit.footingControls;
  for (let i = 0; i < footing.length; i++) {
    const a = footing[i], b = footing[(i + 1) % footing.length];
    const upperA = [a.x, a.groundY + 0.08, a.z];
    const upperB = [b.x, b.groundY + 0.08, b.z];
    panel(out, 'stone', [[a.x, a.bottomY ?? a.groundY - 0.4, a.z], upperA, upperB,
      [b.x, b.bottomY ?? b.groundY - 0.4, b.z]], grayStone);
    triangle(out, 'stone', [[0, 0.08, 0], upperB, upperA], grayStone);
  }
  if (tier !== 'skyline') {
    for (const index of [10, 11, 13, 15, 0]) {
      const [x, z] = outline[index];
      const { groundY } = footing.find((point) => point.x === x && point.z === z);
      profile(out, [[groundY, 0.61, 0.61, 'frame', citySteel], [low - 0.5, 0.56, 0.56, 'frame', citySteel]],
        tier === 'master' ? 12 : 7, [x * 0.965, z * 0.965]);
    }
  }
}

function tower(out, tier) {
  footingAndColumns(out, tier);
  officeEnvelope(out, tier);
  winterGarden(out, tier);
  approachPergola(out, tier);
}

export const buildMaster = (out) => tower(out, 'master');
export const buildDistrict = (out) => tower(out, 'district');
export const buildSkyline = (out) => tower(out, 'skyline');
