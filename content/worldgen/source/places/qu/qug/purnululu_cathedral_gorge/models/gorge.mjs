import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import survey from '../gorge-controls.json' with { type: 'json' };
import fit from '../gorge-fit.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  streak: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.95 },
  floor: { slot: 'wall', graph: 'earth_rammed', roughness: 0.96 },
  water: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.31, metallic: 0.04 },
};
const colors = ['a36345', 'af744e', 'b47b54', '9e684c', 'a87255', 'a0694c', 'ac7355', 'ac7956'].map(
  rgb,
);
const dark = ['77604d', '856950', '8d6a51'].map(rgb);
const lerp = (a, b, t) => a + (b - a) * t;
const wave = (x, y) =>
  Math.sin(x * 0.62 + y * 0.41) * 0.22 +
  Math.sin(x * 0.19 - y * 0.31) * 0.55 +
  Math.sin(x * 0.084 + y * 0.13) * 0.32;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const crestAt = (side, x) => {
  let index = side.findIndex(({ xz }) => xz[0] >= x);
  if (index < 1) index = index === 0 ? 1 : side.length - 1;
  const a = side[index - 1],
    b = side[index];
  const p = clamp((x - a.xz[0]) / (b.xz[0] - a.xz[0]), 0, 1);
  return [lerp(a.xz[1], b.xz[1], p), lerp(a.rasterElevationM, b.rasterElevationM, p)];
};
const originY = fit.floorControls.modeledFloorM;
const west = -81,
  east = 129;
function collarPoint(x, side, index) {
  const interval = clamp((x - west) / (east - west), 0, 1) * (survey.sections.length - 1);
  const i = Math.min(survey.sections.length - 2, Math.floor(interval));
  const key = side === 0 ? 'north' : 'south';
  const a = survey.sections[i][key][index],
    b = survey.sections[i + 1][key][index];
  return [lerp(a[0], b[0], interval - i), lerp(a[1], b[1], interval - i)];
}
function mouthY(z) {
  const c = survey.mouth;
  let i = c.findIndex((q) => q.z >= z);
  if (i < 1) i = i === 0 ? 1 : c.length - 1;
  return (
    lerp(
      c[i - 1].absoluteHeightM,
      c[i].absoluteHeightM,
      clamp((z - c[i - 1].z) / (c[i].z - c[i - 1].z), 0, 1),
    ) - originY
  );
}
const floorY = (x) => {
  const t = clamp((x - 31) / (east - 31), 0, 1);
  return 0.45 + 34 * t * t;
};
const section = (x) => {
  const [north] = crestAt(fit.northCrest, x);
  const [south] = crestAt(fit.southCrest, x);
  const [, ny] = collarPoint(x, 0, 0);
  const [, sy] = collarPoint(x, 1, 0);
  const centre = (north + south) * 0.5;
  const w = clamp((x - west) / 37, 0, 1);
  const closure = Math.sqrt(1 - (1 - w) * (1 - w));
  return {
    x,
    centre,
    north: centre + (north - centre) * closure,
    south: centre + (south - centre) * closure,
    ny,
    sy,
    closure,
  };
};
const layers = [
  0, 0.018, 0.04, 0.075, 0.115, 0.158, 0.205, 0.27, 0.35, 0.44, 0.5, 0.55, 0.61, 0.66, 0.71, 0.76,
  0.82, 0.89, 0.95, 1,
];
const shellPoint = (s, side, f) => {
  const crest = side === 0 ? s.north : s.south;
  const base = lerp(
    floorY(s.x),
    mouthY(crest) - 0.12,
    Math.pow(clamp((s.x - east + 32) / 32, 0, 1), 2),
  );
  const height = Math.max(base + 0.65, side === 0 ? s.ny : s.sy);
  const toe = Math.max(0, 1 - Math.abs(f - 0.47) * 2.04);
  const bandTilt = (side === 0 ? 0.9 : 1.38) * Math.sin(s.x * 0.059 + f * 1.57) * toe * s.closure;
  const y = lerp(base, height, f) + bandTilt;
  const shallow = Math.sin(Math.PI * f);
  const ledge = side === 0 ? 0.22 : 0.15;
  const bend = Math.exp(-Math.pow((s.x + 13 + side * 24) / 38, 2));
  const curve =
    1 +
    0.16 * Math.exp(-Math.pow((f - 0.25) / 0.11, 2)) -
    ledge * Math.exp(-Math.pow((f - 0.67) / 0.12, 2)) * (0.57 + 0.43 * bend);
  const wallRibs =
    (side === 0 ? 1 : -1) * (2.8 * wave(s.x, y) + 0.94 * Math.sin(s.x * 0.48) * Math.sin(y * 0.17));
  const z = s.centre + (crest - s.centre) * curve + s.closure * shallow * wallRibs;
  const x = s.x + shallow * wave(y, s.x) * 1.3 * clamp((east - s.x) / 5, 0, 1);
  return [x, y, z];
};
export function buildRelief(out, split) {
  const panel = (slot, a, b, c, d, color) => {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  };
  const subdivisions = split >= 4 ? 2 : 1;
  const activeLayers =
    split === 1
      ? layers.filter((_, index) => index % 2 === 0 || index === layers.length - 1)
      : layers;
  const ridge = (s, side, k) => {
    if (k === 0) return shellPoint(s, side, 1);
    const [z, y] = collarPoint(s.x, side, k);
    return [s.x, y + [0, 1.03, 0.21, -0.24][k], z];
  };
  const stations = split === 2 ? 40 : 26 * split;
  const fractions =
    split === 1
      ? [0, 0.017, 0.045, 0.083, 0.135, 0.211, 0.29, 0.4, 0.52, 0.65, 0.78, 0.9, 1]
      : Array.from({ length: stations + 1 }, (_, index) => index / stations);
  const sections = fractions.map((fraction) => section(lerp(west, east, fraction)));
  const flatEnd = sections.findIndex(({ x }) => x > 31) - 1;
  const beach = rgb('aa9477');
  for (let i = 0; i < fractions.length - 1; i++) {
    const a = sections[i];
    const b = sections[i + 1];
    for (let j = 0; j < activeLayers.length - 1; j++)
      for (let side = 0; side < 2; side++)
        for (let step = 0; step < subdivisions; step++) {
          const f = lerp(activeLayers[j], activeLayers[j + 1], step / subdivisions),
            g = lerp(activeLayers[j], activeLayers[j + 1], (step + 1) / subdivisions);
          const A = shellPoint(a, side, f),
            B = shellPoint(b, side, f);
          const C = shellPoint(b, side, g),
            D = shellPoint(a, side, g);
          const seep = side === 0 ? Math.abs(a.x - 18) < 13 : Math.abs(a.x - 48) < 15;
          const isDark =
            f < 0.035 ||
            (f >= 0.158 && f < 0.184) ||
            (f >= 0.5 && f < 0.53) ||
            (f >= 0.89 && f < 0.92) ||
            (seep && f > 0.55 && f < 0.65);
          const tone = isDark
            ? dark[(j + Math.floor(i / 13)) % dark.length]
            : colors[(3 * j + Math.floor(i / 22)) % colors.length];
          const color = tone.map((channel) => channel * (1 + 0.046 * wave(a.x, j * 4 + step * 2)));
          if (side === 0) panel(isDark ? 'streak' : 'rock', A, B, C, D, color);
          else panel(isDark ? 'streak' : 'rock', B, A, D, C, color);
        }
    for (let side = 0; side < 2; side++) {
      for (let k = 0; k < 3; k++) {
        const A = ridge(a, side, k),
          B = ridge(b, side, k),
          C = ridge(b, side, k + 1),
          D = ridge(a, side, k + 1);
        if (side === 0) panel('rock', A, B, C, D, colors[2]);
        else panel('rock', B, A, D, C, colors[2]);
      }
    }
    const surface = (side) => shellPoint(a, side, 0),
      next = (side) => shellPoint(b, side, 0);
    if (i >= flatEnd) panel('floor', surface(0), surface(1), next(1), next(0), beach);
  }
  const head = section(west);
  const shoulder = [
    ridge(head, 0, 3),
    ridge(head, 0, 2),
    ridge(head, 0, 1),
    ridge(head, 0, 0),
    ridge(head, 1, 1),
    ridge(head, 1, 2),
    ridge(head, 1, 3),
  ];
  const shoulderRows = [shoulder, ...survey.westCollar];
  for (let i = 0; i < shoulderRows.length - 1; i++)
    for (let j = 0; j < shoulder.length - 1; j++) {
      const a = shoulderRows[i],
        b = shoulderRows[i + 1];
      panel('rock', a[j], b[j], b[j + 1], a[j + 1], colors[2]);
    }
  const waterCentre = [-26.6, 0.33, -10.4];
  const edge = [];
  const points = 24 * split;
  for (let k = 0; k < points; k++) {
    const a = (k / points) * Math.PI * 2;
    const factor = 1 + 0.085 * Math.sin(3 * a + 0.8) + 0.046 * Math.sin(7 * a);
    edge.push([
      waterCentre[0] + 25 * factor * Math.cos(a),
      waterCentre[1],
      waterCentre[2] + 16 * factor * Math.sin(a),
    ]);
  }
  const xz = ([x, , z]) => [x, z];
  const flat = sections.slice(0, flatEnd + 1);
  const bank = [
    ...flat.map((s) => xz(shellPoint(s, 0, 0))),
    ...flat
      .slice(1)
      .reverse()
      .map((s) => xz(shellPoint(s, 1, 0))),
  ];
  const shoreline = bank.filter(([x, z], index) => {
    const [ax, az] = bank[(index + bank.length - 1) % bank.length];
    const [bx, bz] = bank[(index + 1) % bank.length];
    return Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) > 0.001;
  });
  const capped = withFootprintCaps(out).addCap(
    'floor',
    'palette:#ffffff',
    shoreline,
    [edge.map(xz)],
    () => 0.45,
    [0, 1, 0],
    (p) => p,
    beach,
  );
  if (!capped) throw new Error('Invalid Cathedral Gorge pool opening');
  const water = rgb('656352');
  for (let k = 0; k < points; k++) {
    const a = edge[k],
      b = edge[(k + 1) % points];
    tri(out, 'water', waterCentre, b, a, water);
    if (split >= 3) panel('floor', a, b, [b[0], 0.45, b[2]], [a[0], 0.45, a[2]], beach);
  }

  // Small slabs collect at the base of the walls and beside the pool. Keep the centre of
  // the downstream approach open and use the same sandstone graph as the wall.
  function boulder(x, z, width, depth, height, tone) {
    const lower = [],
      upper = [];
    const y = floorY(x);
    for (let k = 0; k < 7; k++) {
      const a = (k * Math.PI * 2) / 7;
      const skew = 1 + 0.17 * wave(x + k * 3, z);
      const u = Math.cos(a) * width * skew,
        v = Math.sin(a) * depth * skew;
      lower.push([x + u, y - 0.17, z + v]);
      upper.push([x + 0.54 * u, y + height * (0.48 + 0.28 * wave(k * 7, x)), z + 0.58 * v]);
    }
    const top = [x + width * 0.21, y + height, z - depth * 0.1];
    for (let j = 0; j < 7; j++) {
      const k = (j + 1) % 7;
      panel('rock', lower[j], upper[j], upper[k], lower[k], tone);
      tri(out, 'rock', top, upper[k], upper[j], tone);
    }
  }
  for (let k = 0; k < 27; k += split < 3 ? 4 : 1) {
    const x = -49 + k * 4.1;
    const s = section(x);
    const edge = k % 2 === 0 ? s.north : s.south;
    const z = lerp(edge, s.centre, 0.09 + 0.15 * Math.sin(k * 22));
    boulder(
      x,
      z,
      1.4 + 0.81 * Math.sin(k * 2.17),
      1.05 + 0.61 * Math.sin(k * 3.8),
      0.46 + 0.37 * Math.sin(k * 1.88),
      colors[k % colors.length],
    );
  }
  for (const [x, z, w, d, h] of [
    [-22, 15, 2.7, 1.3, 1.15],
    [-31, 11, 1.5, 1.8, 0.81],
    [-14, 14, 2.3, 1.3, 0.69],
    [1, 14, 2, 1.25, 0.56],
  ])
    boulder(x, z, w, d, h, dark[2]);
}

export const buildSkyline = outward((out) => buildRelief(out, 1), { ground: ['floor', 'rock'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildRelief(out, 2), { ground: ['floor', 'rock'], maxTriangles: 4000 });
export const buildStreet = outward((out) => buildRelief(out, 3), { ground: ['floor', 'rock'] });
export const buildCloseup = outward((out) => buildRelief(out, 4), { ground: ['floor', 'rock'] });
export const buildMaster = buildCloseup;
