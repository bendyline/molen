import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../native-map.json' with { type: 'json' };
import { buildBays, point, railwayFront, shade, surfaces } from './railway-range.mjs';

export { surfaces };

const { across, toward, volumes } = plan;
const uv = ([x, z]) => [x * across[0] + z * across[1], x * toward[0] + z * toward[1]];
const world = (p, y) => {
  const [x, z] = point(p);
  return [x, y, z];
};
const stripe = rgb('aa9b7d'),
  light = rgb('617680'),
  ridgeColor = rgb('675f57');
const routeFloor = -8.35;

const windowCourses = {
  rail: [
    [0.98, 4.22, 0.72, 1.54],
    [6.25, 3.66, 0.2, 1.42],
    [11.29, 3.54, 0.21, 1.41],
    [16.42, 3.48, 0.2, 1.4],
  ],
  'canal-head': [
    [-5.9, 4.57, 0.98, 3.36],
    [0.27, 3.8, 0.1, 1.66],
    [5.11, 3.82, 0.12, 1.6],
    [10.12, 3.71, 0.12, 1.56],
    [15.25, 3.82, 0.12, 1.58],
  ],
  'canal-west': [
    [-5.66, 4.09, 0.71, 1.51],
    [-0.24, 3.55, 0.15, 1.4],
    [4.14, 3.47, 0.13, 1.39],
    [8.67, 3.26, 0.11, 1.35],
  ],
  warehouse: [
    [0.65, 3.17, 0.44, 1.36],
    [4.91, 2.97, 0.08, 1.34],
    [9.01, 3.03, 0.1, 1.3],
    [13.21, 2.82, 0.08, 1.29],
    [16.8, 2.26, 0.08, 1.26],
  ],
  combing: [
    [-4.31, 3.39, 0.42, 1.53],
    [0.83, 3.21, 0.41, 1.6],
  ],
  weaving: [
    [-4.34, 3.37, 0.43, 1.52],
    [0.74, 3.15, 0.39, 1.68],
  ],
  connector: [[0.92, 3.73, 0.49, 1.43]],
};

function inside([x, z], ring) {
  let yes = false;
  for (let j = ring.length - 1, i = 0; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) yes = !yes;
  }
  return yes;
}

function centers(length, count) {
  const pad = length * 0.025;
  return Array.from({ length: count }, (_, i) => pad + ((i + 0.5) * (length - 2 * pad)) / count);
}
function sideWalls(out, volume, lod) {
  const { outline, eave, window } = volume;
  const walls = outwardRing(outline.map(point));
  for (let i = 0; i < walls.length; i++) {
    const a = walls[i],
      b = walls[(i + 1) % walls.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.025) continue;
    const F = wallFace(a, b),
      aUv = uv(a),
      bUv = uv(b);
    if (window === 'rail' && Math.min(aUv[1], bUv[1]) > 66.8) continue;
    const front = uv(F.P(F.length * 0.5, 0, 0.1).filter((_, i) => i !== 1));
    const neighbor = volumes.find((p) => p !== volume && inside(front, p.outline));
    const maxCovered = (neighbor?.ridge ?? routeFloor) + 0.18;
    const canalFace = Math.abs(front[1] + 37.84) < 0.38;
    let courses = windowCourses[window].filter(
      ([sill, height, ,]) => sill >= maxCovered && sill + height + 0.072 < eave,
    );
    if (window === 'rail' && F.length > 48 && lod < 3)
      courses = courses.filter((_, i) => lod > 0 || i % 2 === 0);
    let rows = courses.map(([sill, height, head, width], i) => {
      const bow = window === 'canal-head' && i === 0 && canalFace && F.length > 30;
      const count = bow
        ? 7
        : window === 'canal-head' && canalFace && F.length > 30
          ? 12
          : Math.max(1, Math.round(F.length / 2.84));
      const bays =
        F.length > 1.65
          ? centers(F.length, count).filter(
              (p) => p > width * 0.5 + 0.095 && p < F.length - width * 0.5 - 0.095,
            )
          : [];
      return { sill, height, head, width: bow ? 3.53 : width, centers: bays };
    });
    if (lod === 1 && !canalFace)
      rows = rows.map((row) => ({ ...row, centers: row.centers.filter((_, i) => i % 2 === 0) }));
    const wallLod = lod === 2 && !canalFace ? 1 : lod;
    buildBays(out, F, [], wallLod, {
      base: routeFloor,
      eave,
      rows,
      sparse: true,
      divided: canalFace,
    });
    if (!neighbor && lod > 0 && F.length > 1.25) {
      fbox(out, 'ashlar', F, 0, F.length, eave - 0.39, eave + 0.03, 0.002, 0.29, shade.trim);
      if (canalFace) fbox(out, 'ashlar', F, 0, F.length, -6.57, -5.95, 0.004, 0.086, shade.shadow);
      if (lod > 1 && eave > 12)
        for (const { sill } of rows)
          fbox(
            out,
            'ashlar',
            F,
            0.014,
            F.length - 0.014,
            sill - 0.143,
            sill - 0.048,
            0.002,
            0.112,
            stripe,
          );
    }
  }
}

function hip(out, outline, eave, ridge, axis, lod) {
  let which = axis === 'u' ? 0 : 1;
  const cross = 1 - which,
    lo = Math.min(...outline.map((p) => p[which])),
    hi = Math.max(...outline.map((p) => p[which]));
  const low = Math.min(...outline.map((p) => p[cross])),
    high = Math.max(...outline.map((p) => p[cross]));
  const inset = Math.min((hi - lo) * 0.246, (high - low) * 0.49),
    half = (low + high) * 0.5;
  const f = (p) => {
    const v = [];
    v[which] = Math.max(lo + inset, Math.min(hi - inset, p[which]));
    v[cross] = half;
    return v;
  };
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.017) continue;
    const c = f(a),
      d = f(b),
      one = world(a, eave),
      two = world(c, ridge),
      three = world(d, ridge),
      four = world(b, eave);
    if (Math.hypot(c[0] - d[0], c[1] - d[1]) < 0.002) tri(out, 'roof', one, two, four, shade.slate);
    else quad4(out, 'roof', one, two, three, four, shade.slate);
  }
  if (lod > 0 && hi - lo > 2.9) {
    const a = [],
      b = [];
    a[which] = lo + inset;
    b[which] = hi - inset;
    a[cross] = b[cross] = half;
    beamPath(
      out,
      'roof',
      [world(a, ridge + 0.044), world(b, ridge + 0.044)],
      0.137,
      0.103,
      ridgeColor,
    );
  }
}

function northLights(out, part, lod) {
  const caps = withFootprintCaps(out);
  if (lod === 0) {
    caps.addCap(
      'roof',
      'palette:#ffffff',
      part.outline.map(point),
      [],
      () => part.eave,
      [0, 1, 0],
      (p) => p,
      shade.slate,
    );
    return;
  }
  for (const lane of part.slices) {
    const low = lane.glass ? part.eave : part.ridge,
      high = lane.glass ? part.ridge : part.eave;
    const roofAt = (p) => low + ((high - low) * (p[1] - lane.a)) / (lane.b - lane.a);
    for (const shape of lane.faces) {
      const [ring, ...holes] = shape;
      const outline = ring.slice(0, -1).map(point);
      caps.addCap(
        lane.glass ? 'window' : 'roof',
        'palette:#ffffff',
        outline,
        holes.map((r) => r.slice(0, -1).map(point)),
        (p) => roofAt(uv(p)),
        [0, 1, 0],
        (p) => p,
        lane.glass ? light : shade.slate,
      );
      for (let i = 0; i + 1 < ring.length; i++) {
        const a = ring[i],
          b = ring[i + 1],
          ya = roofAt(a),
          yb = roofAt(b);
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.025 || Math.max(ya, yb) < part.eave + 0.03)
          continue;
        const corners = [
          world(a, part.eave - 0.002),
          world(b, part.eave - 0.002),
          world(b, yb),
          world(a, ya),
        ];
        if (lod > 1) quad4(out, 'wall', corners[1], corners[0], corners[3], corners[2], shade.wall);
      }
    }
  }
}

function archFace(out, F, lod, y0, y1, number) {
  const step = (F.length * 0.9) / number,
    half = step * 0.397,
    spring = y1 - half - 0.18,
    depth = 0.245;
  const steps = lod === 0 ? 4 : lod === 1 ? 6 : 8;
  const body = (a, b, bottom, top) => {
    if (b - a <= 0.004) return;
    if (lod < 2)
      quad4(out, 'ashlar', F.P(a, bottom), F.P(b, bottom), F.P(b, top), F.P(a, top), shade.trim);
    else fbox(out, 'ashlar', F, a, b, bottom, top, -depth, 0.012, shade.trim);
  };
  let previous = 0;
  for (let k = 0; k < number; k++) {
    const center = F.length * 0.05 + (k + 0.5) * step,
      l = center - half,
      r = center + half;
    body(previous, l, y0, y1);
    const line = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps,
        r = 2 * t - 1;
      return [center + half * r, spring + half * Math.sqrt(Math.max(0, 1 - r * r))];
    });
    for (let i = 0; i < steps; i++) {
      const [a, u] = line[i],
        [b, v] = line[i + 1];
      quad4(out, 'ashlar', F.P(a, u), F.P(b, v), F.P(b, y1), F.P(a, y1), shade.trim);
      if (lod > 0)
        quad4(
          out,
          'ashlar',
          F.P(a, u),
          F.P(b, v),
          F.P(b, v, -depth),
          F.P(a, u, -depth),
          shade.shadow,
        );
      if (lod > 1)
        quad4(
          out,
          'ashlar',
          F.P(a, u, 0.036),
          F.P(b, v, 0.036),
          F.P(b, v + 0.15, 0.058),
          F.P(a, u + 0.15, 0.058),
          stripe,
        );
    }
    previous = r;
  }
  body(previous, F.length, y0, y1);
}
function bellTowers(out, lod) {
  const caps = withFootprintCaps(out);
  for (const [i, [l, r]] of plan.railwayElevation.towerSpans.entries()) {
    const mid = (l + r) * 0.5,
      w = 3.22,
      north = 60.1,
      south = 69.18;
    const base = [
      [mid - w, north],
      [mid + w, north],
      [mid + w, south],
      [mid - w, south],
    ];
    const c = ([x, z], k) => [
      mid + (x - mid) * k,
      (north + south) * 0.5 + (z - (north + south) * 0.5) * k,
    ];
    const baseBands =
      lod === 0
        ? [
            [21.4, 24.72, 1.015],
            [29.15, 29.95, 1.116],
          ]
        : [
            [21.4, 22.34, 1.043],
            [22.34, 24.31, 0.952],
            [24.23, 24.72, 1.015],
            [29.15, 29.65, 1.08],
            [29.6, 29.95, 1.116],
          ];
    for (const [lo, hi, q] of baseBands) {
      extrude(
        caps,
        'ashlar',
        base.map((p) => point(c(p, q))),
        lo,
        hi,
        stripe,
      );
    }
    const ring = outwardRing(base.map((p) => point(c(p, 0.942))));
    for (let j = 0; j < 4; j++)
      archFace(out, wallFace(ring[j], ring[(j + 1) % 4]), lod, 24.71, 29.17, 2);
    hip(
      out,
      base.map((p) => c(p, 1.12)),
      29.93,
      31.64,
      'v',
      lod,
    );
    if (lod > 0 && i === 0) {
      const tip = [mid, (north + south) * 0.5];
      beamPath(out, 'sash', [world(tip, 31.62), world(tip, 32.43)], 0.062, 0.063, shade.sash);
      const [x, z] = tip;
      beamPath(
        out,
        'sash',
        [world([x - 0.51, z], 32.1), world([x + 0.49, z], 32.1)],
        0.052,
        0.046,
        shade.sash,
      );
    }
  }
}

function build(out, lod) {
  railwayFront(out, lod);
  for (const part of volumes) {
    sideWalls(out, part, lod);
    if (part.roof === 'lights') northLights(out, part, lod);
    else hip(out, part.outline, part.eave, part.ridge, part.axis, lod);
  }
  bellTowers(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
