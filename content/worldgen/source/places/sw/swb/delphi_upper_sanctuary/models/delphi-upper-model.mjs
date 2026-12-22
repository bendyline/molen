import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  doric,
  foundation,
  gradeCap,
  mix,
  pale,
  ruinWall,
  shadow,
  soil,
  tints,
} from '../../../../../structure-catalog/delphi-ruin-geometry.mjs';

export { surfaces } from '../../../../../structure-catalog/delphi-ruin-geometry.mjs';

import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { theatre, treasury, stoa, path } = site;
const approachPaving = rgb('ac9f88');

function auditorium(out, mesh, level) {
  const [x, z] = theatre.center,
    { floor, top } = theatre;
  const a0 = theatre.arc[0][0],
    a1 = theatre.arc.at(-1)[0];
  const axis = (a0 + a1) / 2,
    side = axis - Math.PI / 2;
  const stage = facade([x, z], [Math.cos(side), Math.sin(side)]);
  const p = (r, a, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  const count = [8, 16, 24, 48][level],
    steps = count === 16 ? 3 : 48 / count;
  const arc = Array.from({ length: count + 1 }, (_, i) => theatre.arc[i * steps]);
  const front = 9.1,
    rows = [1, 8, 20, 35][level];
  const surface = (dir, t, y) => {
    const [a, r] = dir;
    return p(mix(front, r, t), a, y);
  };
  const terrainBase = Math.min(...theatre.edge.map((e) => e[2])) - 1.05;
  extrude(mesh, 'soil', theatre.outline, terrainBase, floor - 0.31, soil);
  const stagePlan = [
    [-14.7, -9.1],
    [14.7, -9.1],
    [14.7, -4.85],
    [-14.7, -4.85],
  ].map(([u, v]) => {
    const [x, , z] = stage.P(u, 0, v);
    return [x, z];
  });
  const orchestra = Array.from({ length: count }, (_, i) => {
    const [x, , z] = p(front + 0.21, (2 * Math.PI * i) / count, floor);
    return [x, z];
  });
  extrude(mesh, 'paving', orchestra, floor - 1.05, floor, tints[1]);
  extrude(mesh, 'paving', stagePlan, floor - 1.11, floor + 0.38, tints[3]);
  const stageFragments = level === 0 ? 1 : level === 1 ? 3 : 9;
  for (let i = 0; i < stageFragments; i++) {
    const a = mix(-14.4, 14.4, i / stageFragments),
      b = mix(-14.4, 14.4, (i + 1) / stageFragments);
    fbox(
      out,
      'stone',
      stage,
      a + 0.12,
      b - 0.19,
      floor + 0.38,
      floor + 0.89 + (i % 3) * 0.21,
      -9.1,
      -7.91,
      tints[(i + 2) % tints.length],
    );
  }
  for (let j = 0; j < count; j++) {
    const a = arc[j],
      b = arc[j + 1];
    const yA = top - Math.max(0, 28 - a[1]) * 0.72,
      yB = top - Math.max(0, 28 - b[1]) * 0.72;
    const aSeat = surface(a, 1, yA),
      bSeat = surface(b, 1, yB);
    const rimA = p(a[2], a[0], a[3] + 0.08),
      rimB = p(b[2], b[0], b[3] + 0.08);
    const rimTint = tints[(j + 2) % tints.length];
    tri(out, 'paving', aSeat, rimA, rimB, rimTint);
    tri(out, 'paving', aSeat, rimB, bSeat, rimTint);
    if (j === 0 || j === count - 1) {
      const endpoints =
        j === 0 ? [aSeat, surface(a, 0, floor + 0.35)] : [surface(b, 0, floor + 0.35), bSeat];
      const [first, last] = endpoints;
      quad4(
        out,
        'stone',
        [first[0], floor - 0.33, first[2]],
        [last[0], floor - 0.33, last[2]],
        last,
        first,
        tints[2],
      );
    }
    if (level === 0) {
      quad4(
        out,
        'paving',
        surface(a, 0, floor + 0.35),
        surface(a, 1, yA),
        surface(b, 1, yB),
        surface(b, 0, floor + 0.35),
        tints[2],
      );
      continue;
    }
    for (let i = 0; i < rows; i++) {
      const s = i / rows,
        t = (i + 1) / rows;
      const cut = j > 0 && j % Math.ceil(count / 7) === 0;
      const y0 = mix(floor + 0.35, yA, t) - (cut ? 0.15 : 0),
        y1 = mix(floor + 0.35, yB, t) - (cut ? 0.15 : 0);
      const u = surface(a, s, y0),
        v = surface(b, s, y1),
        U = surface(a, t, y0),
        V = surface(b, t, y1);
      const tint = tints[(3 * j + Math.floor(i / 2)) % tints.length];
      quad4(out, 'paving', u, U, V, v, cut ? tints[4] : tint);
      const last = i === 0 ? 0.29 : Math.max(0.21, (top - floor) / rows);
      quad4(
        out,
        'stone',
        v.map((x, k) => (k === 1 ? x - last : x)),
        u.map((x, k) => (k === 1 ? x - last : x)),
        u,
        v,
        shadow,
      );
    }
  }
}

function athenianTreasury(out, mesh, level) {
  const [a, b, , d] = treasury.outline,
    g = treasury.grade;
  const F = wallFace(a, b);
  const depth = Math.hypot(a[0] - d[0], a[1] - d[1]),
    w = F.length;
  const p = (u, y, v) => F.P(u, g + y, v);
  const xy = (u, v) => {
    const [x, , z] = p(u, 0, v);
    return [x, z];
  };
  const sign = (d[0] - a[0]) * F.normal[0] + (d[1] - a[1]) * F.normal[1] < 0 ? -1 : 1;
  const [v0, v1] = sign === 1 ? [0, depth] : [-depth, 0];
  const mid = (v0 + v1) / 2;
  const porch = w - 2.5,
    end = w - 0.35;
  const roofY = 5.04,
    ridge = 6.17;
  const base = Math.min(...treasury.edge.map((e) => e[2])) - 0.45;
  extrude(mesh, 'paving', treasury.outline, base, g - 0.3, tints[2]);
  for (const [lo, hi, inset] of [
    [-0.3, -0.08, 0.12],
    [-0.08, 0.2, 0.3],
    [0.2, 0.48, 0.45],
  ])
    fbox(out, 'paving', F, inset, w - inset, g + lo, g + hi, v0 + inset, v1 - inset, pale);
  fbox(out, 'stone', F, 0.43, porch, g + 0.48, g + roofY - 0.15, v0 + 0.43, v1 - 0.43, pale);
  for (const v of [v0 + 0.61, v1 - 0.61])
    fbox(
      out,
      'marble',
      F,
      porch - 0.03,
      end,
      g + 0.48,
      g + roofY - 0.16,
      v - 0.17,
      v + 0.17,
      tints[1],
    );
  const door = wallFace(xy(porch + 0.018, v1 - 0.52), xy(porch + 0.018, v0 + 0.52));
  fbox(
    out,
    'stone',
    door,
    door.length * 0.38,
    door.length * 0.62,
    g + 0.48,
    g + 3.43,
    0.013,
    0.041,
    shadow,
  );
  for (const v of [mid - 1.09, mid + 1.09])
    doric(out, xy(end - 0.48, v), g + 0.49, 3.94, 0.36, level, true);
  fbox(out, 'marble', F, 0.32, end + 0.12, g + 4.44, g + 4.72, v0 + 0.33, v1 - 0.33, pale);
  fbox(out, 'stone', F, 0.29, end + 0.19, g + 4.72, g + 5.05, v0 + 0.31, v1 - 0.31, tints[3]);
  gableRoof(
    out,
    'marble',
    xy(0.31, mid),
    xy(end + 0.16, mid),
    depth - 0.52,
    g + roofY,
    g + ridge,
    pale,
    { overhang: 0.04, endSlot: 'stone', endColor: tints[1] },
  );
  if (level < 2) return;
  const count = level === 3 ? 13 : 7;
  for (let i = 0; i < count; i++) {
    const u = mix(0.37, end + 0.04, i / count);
    for (const v of [v0 + 0.288, v1 - 0.288])
      fbox(out, 'marble', F, u, u + 0.2, g + 4.75, g + 5.0, v - 0.04, v + 0.04, pale);
  }
}

function athenianStoa(out, mesh, level) {
  const g = stoa.grade;
  extrude(
    mesh,
    'paving',
    stoa.outline,
    Math.min(...stoa.edge.map((e) => e[2])) - 1,
    g + 0.07,
    tints[2],
  );
  const [a, b, c, d] = stoa.edge;
  ruinWall(
    out,
    [
      [a[0], a[1], g],
      [d[0], d[1], g],
    ],
    1.55,
    0.53,
    level,
    3,
  );
  const line = wallFace(b, c);
  for (let i = 0; i < 7; i++) {
    const [x, , z] = line.P((line.length * (i + 0.47)) / 7, 0, -0.4);
    const height = [0.43, 1.55, 0.62, 2.48, 1.32, 0.66, 0.48][i];
    doric(out, [x, z], g + 0.09, height, 0.29, level);
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  auditorium(out, mesh, level);
  athenianTreasury(out, mesh, level);
  athenianStoa(out, mesh, level);
  gradeCap(mesh, 'paving', path.edge, approachPaving, 0.23);
  for (const ruin of site.ruins) {
    if (level === 0) {
      gradeCap(mesh, 'paving', ruin.edge, tints[ruin.id % tints.length], 0.31);
      continue;
    }
    foundation(out, mesh, ruin, level === 1 ? 0 : level, {
      height: 0.42 + (ruin.id % 5) * 0.145,
      width: 0.52 + (ruin.id % 4) * 0.12,
    });
  }
  for (const wall of site.walls) {
    if (level === 0 && wall.id > 145690091) continue;
    ruinWall(
      out,
      wall.line,
      wall.id === 145690089 ? 1.33 : 0.88,
      0.88,
      level === 1 ? 0 : level,
      wall.id % 6,
    );
  }
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['paving'], grade: -7, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['paving'], grade: -7, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['paving'], grade: -7 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['paving'], grade: -7 });
export const buildMaster = buildCloseup;
