import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ground: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'wall', roughness: 0.85, metallic: 0.15 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.79, metallic: 0.13 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.16 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.28, metallic: 0.14 },
  solar: { localRef: 'palette:#ffffff', name: 'solar', slot: 'roof', roughness: 0.37, metallic: 0.19 },
};

const concrete = [0.50, 0.50, 0.47];
const paving = [0.42, 0.42, 0.40];
const umber = [0.26, 0.112, 0.061];
const rust = [0.34, 0.16, 0.085];
const dark = [0.072, 0.076, 0.075];
const roof = [0.165, 0.177, 0.172];
const soffit = [0.107, 0.094, 0.077];
const glass = [0.225, 0.287, 0.275];
const lights = [0.64, 0.62, 0.54];
const solar = [0.050, 0.071, 0.099];
const scaleColor = (color, multiplier) => color.map((value) => value * multiplier);

const peakHeight = 18.15;
const slope = Math.tan((5 * Math.PI) / 180);
const roofHeight = (z) => peakHeight - slope * Math.abs(z);
const roofBottom = (z) => roofHeight(z) - 0.57;
const plazaWest = -13;
const plazaEast = 13;

function face(out, slot, points, color) {
  const normal = normalFor(...points.slice(0, 3));
  if (points.length === 3) {
    out.addTriangle(slot, 'palette:#ffffff', points, normal, [[0, 0], [1, 0], [1, 1]], color);
  } else {
    quad(out, slot, points, normal, color);
  }
}

function horizontal(x0, x1, z0, z1, height) {
  return [[x0, height(z0), z0], [x0, height(z1), z1], [x1, height(z1), z1], [x1, height(z0), z0]];
}

function deck(out, control) {
  for (const triangle of control.pavingTriangles) {
    face(out, 'ground', triangle.map(([x, z]) => [x, 0, z]), paving);
  }
  const [left, start, right, end] = site.centralApproach;
  face(out, 'ground', horizontal(left, right, start, end, () => 0.008), paving);
}

function canopy(out, tier, control) {
  for (const triangle of control.roofTriangles) {
    face(out, 'roof', triangle.map(([x, z]) => [x, roofHeight(z), z]), roof);
    face(out, 'trim', triangle.toReversed().map(([x, z]) => [x, roofBottom(z), z]), soffit);
  }
  for (const [index, [x, z]] of control.roofRim.entries()) {
    const [right, far] = control.roofRim[(index + 1) % control.roofRim.length];
    const lower = 0.4;
    face(out, 'steel', [[x, roofBottom(z) - lower, z], [right, roofBottom(far) - lower, far],
      [right, roofHeight(far), far], [x, roofHeight(z), z]], scaleColor(umber, 0.90 + 0.025 * (index % 7)));
  }
  const primarySupports = [[-70, 17.7], [-49, 19.1], [-27, 19.1], [-13.7, 19.1], [13.7, 19.1], [32, 19.0], [52, 18.8], [71, 16.9],
    [-68, -17.9], [-40, -17.9], [-13.7, -16], [13.7, -16], [40, -17.8], [72, -16.8]];
  for (const [x, z] of primarySupports) {
    const width = Math.abs(x) > 68 ? 0.48 : 0.57;
    box(out, 'ground', [x - width, 0.002, z - width], [x + width, roofBottom(z), z + width], concrete);
  }
  if (tier === 'skyline') return;

  for (const x of [-64, -55, -46, -37, -28, -19, -10, -1, 8, 17, 26, 35, 44, 53, 62, 70]) {
    for (const z of [-16.8, 17.4]) {
      const y = roofBottom(z);
      box(out, 'trim', [x - 3.9, y - 0.42, z - 0.11], [x + 3.9, y + 0.24, z + 0.11], dark);
    }
  }
  for (const x of [-8.1, 6.1]) {
    for (const z of [-3.3, 5.2]) {
      face(out, 'trim', horizontal(x - 1.22, x + 1.22, z - 1.2, z + 1.2, (depth) => roofBottom(depth) - 0.027).toReversed(), lights);
    }
  }
}

function pointOn(a, b, fraction, y) {
  return [a[0] + (b[0] - a[0]) * fraction, y, a[1] + (b[1] - a[1]) * fraction];
}

function pane(out, slot, a, b, u, v, bottom, top, tone) {
  face(out, slot, [pointOn(a, b, u, bottom), pointOn(a, b, v, bottom), pointOn(a, b, v, top), pointOn(a, b, u, top)], tone);
}

function diagonal(out, slot, a, b, u, v, low, high, width, tone) {
  face(out, slot, [pointOn(a, b, u, low - width), pointOn(a, b, v, high - width), pointOn(a, b, v, high + width), pointOn(a, b, u, low + width)], tone);
}

function glazedWall(out, a, b, start, tier, braced) {
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const bays = tier === 'skyline' ? 4 : Math.max(5, Math.round(span / (tier === 'district' ? 5.8 : 3.65)));
  const upper = 16.08;
  for (let bay = 0; bay < bays; bay++) {
    const left = bay / bays;
    const right = (bay + 1) / bays;
    const tint = scaleColor(glass, 0.84 + ((start + bay * 3) % 7) * 0.047);
    pane(out, 'glass', a, b, left, right, 0.085, upper, tint);
    if (tier === 'skyline') continue;
    const inward = [-(b[1] - a[1]) / span * 0.055, (b[0] - a[0]) / span * 0.055];
    const startTrim = [a[0] + inward[0], a[1] + inward[1]];
    const endTrim = [b[0] + inward[0], b[1] + inward[1]];
    pane(out, 'trim', startTrim, endTrim, left, left + 0.14 / span, 0.08, upper, dark);
    if (braced && bay % 3 === 1) {
      diagonal(out, 'trim', startTrim, endTrim, left, right, 1.5, 9.8, 0.12, dark);
      diagonal(out, 'trim', startTrim, endTrim, left, right, 9.8, 1.5, 0.12, dark);
    }
  }
  if (tier === 'skyline') return;
  const offset = [-(b[1] - a[1]) / span * 0.074, (b[0] - a[0]) / span * 0.074];
  const startTrim = [a[0] + offset[0], a[1] + offset[1]];
  const endTrim = [b[0] + offset[0], b[1] + offset[1]];
  for (const y of [4.3, 8.1, 11.7, 15.2]) pane(out, 'trim', startTrim, endTrim, 0, 1, y - 0.06, y + 0.06, dark);
}

function perforatedWall(out, a, b, bottom, top, tier, shift) {
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const bays = Math.max(2, Math.round(span / (tier === 'skyline' ? 10 : tier === 'district' ? 5.4 : 2.1)));
  const rows = tier === 'skyline' ? 2 : tier === 'district' ? 3 : 6;
  for (let i = 0; i < bays; i++) {
    const left = i / bays;
    const right = (i + 1) / bays;
    for (let j = 0; j < rows; j++) {
      const low = bottom + (top - bottom) * j / rows;
      const high = bottom + (top - bottom) * (j + 1) / rows;
      const pattern = (i * 5 + j * 7 + shift) % 13;
      const tint = scaleColor(pattern < 8 ? umber : rust, 0.92 + 0.034 * (pattern % 7));
      if (tier === 'skyline' || pattern < 2) {
        pane(out, 'steel', a, b, left, right, low, high, tint);
        continue;
      }
      const mid = (left + right) * 0.5;
      const du = (right - left) * (pattern < 7 ? 0.27 : 0.15);
      const dy = (high - low) * (pattern < 8 ? 0.18 : 0.29);
      const y = (low + high) * 0.5;
      pane(out, 'steel', a, b, left, right, low, y - dy, tint);
      pane(out, 'steel', a, b, left, right, y + dy, high, tint);
      pane(out, 'steel', a, b, left, mid - du, y - dy, y + dy, tint);
      pane(out, 'steel', a, b, mid + du, right, y - dy, y + dy, tint);
    }
  }
}

function wing(out, tier, west) {
  const left = west ? -66.5 : plazaEast;
  const right = west ? plazaWest : 72.8;
  const back = west ? -17.4 : -18.3;
  const front = west ? 14.4 : 14.8;
  const ring = [[left, front], [right, front], [right, back], [left, back]];
  for (const [index, start] of ring.entries()) glazedWall(out, start, ring[(index + 1) % 4], tier === 'skyline' ? index : index + (west ? 1 : 4), tier, !west && (index === 0 || index === 1));

  const screenZ = west ? 19.25 : 19.5;
  const screenStart = west ? left - 0.6 : left + 1;
  const screenEnd = west ? right - 1 : right - 1.4;
  const underside = west ? 6.15 : 5.5;
  perforatedWall(out, [screenStart, screenZ], [screenEnd, screenZ], underside, 15.85, tier, west ? 3 : 8);
  box(out, 'steel', [screenStart, underside - 0.39, screenZ - 0.18], [screenEnd, underside + 0.09, screenZ + 0.12], umber);
  const returnX = west ? screenEnd : screenStart;
  const entryEdge = west ? [[returnX, screenZ], [returnX, 1.5]] : [[returnX, 1.5], [returnX, screenZ]];
  perforatedWall(out, ...entryEdge, 7.15, 15.67, tier, west ? 5 : 7);
  if (tier !== 'skyline') {
    for (let i = 0; i < 9; i++) {
      const x = screenStart + 1 + (screenEnd - screenStart - 2) * i / 9;
      const a = [x, screenZ - 0.05];
      const b = [x + 4.1, screenZ - 0.05];
      diagonal(out, 'trim', a, b, 0, 1, 14.47, 15.72, 0.055, dark);
    }
  }
}

function solarArrays(out, tier) {
  // The documented installation has 324 modules. Bank geometry is a generic substitute.
  for (const [startX, startZ] of [[-64, -20.5], [24, -20.5], [29, -9.8]]) {
    const pitchX = 1.99;
    const pitchZ = 1.24;
    const northOnRoof = (z) => roofHeight(z) + 0.30;
    if (tier !== 'master') {
      for (let row = 0; row < 6; row++) {
        const z = startZ + pitchZ * row;
        face(out, 'solar', horizontal(startX, startX + 18 * pitchX - 0.07, z, z + 0.96, northOnRoof), solar);
      }
      continue;
    }
    for (let row = 0; row < 6; row++) {
      for (let column = 0; column < 18; column++) {
        const x = startX + pitchX * column;
        const z = startZ + pitchZ * row;
        const modulePitch = (depth) => northOnRoof(depth) + (depth - z) * 0.26;
        face(out, 'solar', horizontal(x, x + 1.93, z, z + 0.96, modulePitch), scaleColor(solar, 0.93 + 0.026 * ((row + column) % 5)));
      }
    }
  }
  if (tier === 'skyline') return;
  for (const [x, z] of [[-62, 7.6], [-35, 11.1], [30, 8.3], [58, 10.2]]) {
    const y = roofHeight(z);
    box(out, 'trim', [x - 1.5, y - 0.1, z - 1.1], [x + 1.5, y + 0.79, z + 1.1], roof);
  }
}

function gam(out, tier) {
  const control = tier === 'skyline' ? site.skyline : site.full;
  deck(out, control);
  canopy(out, tier, control);
  wing(out, tier, true);
  wing(out, tier, false);
  solarArrays(out, tier);
}

export const buildSkyline = outward((out) => gam(out, 'skyline'));
export const buildDistrict = outward((out) => gam(out, 'district'));
export const buildMaster = outward((out) => gam(out, 'master'));
