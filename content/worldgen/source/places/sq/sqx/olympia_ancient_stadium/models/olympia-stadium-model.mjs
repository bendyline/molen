import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  foundation,
  gradeCap,
  mix,
  surfaces as ruinSurfaces,
  ruinWall,
  tints,
} from '../../../../../structure-catalog/delphi-ruin-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ...ruinSurfaces,
  sand: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const sand = rgb('c5b797'),
  pathway = rgb('b8ab91'),
  line = rgb('c7c3b0');
const grass = ['8f9469', '93976b', '898f63', '959a70'].map(rgb);
const { axis, cross, entry, length, cryptFloor, crossSection } = site;
const width = Math.hypot(...site.crypt.outline[0].map((p, i) => p - site.crypt.outline[1][i])) / 2;
const half = crossSection / 2;
const at = (u, y, v) => [
  entry[0] + u * axis[0] + v * cross[0],
  y,
  entry[1] + u * axis[1] + v * cross[1],
];
const floorAt = (u) => {
  const t = Math.max(0, Math.min(cryptFloor.length - 1, (u * (cryptFloor.length - 1)) / length));
  const j = Math.min(Math.floor(t), cryptFloor.length - 2);
  return mix(cryptFloor[j], cryptFloor[j + 1], t - j);
};

function chamber(out, level) {
  const { portal } = site,
    floor = floorAt(portal);
  const height = (u) => 2.59 + 0.66 * Math.sin((Math.PI * u) / length);
  const divisions = [6, 12, 18, 28][level],
    courses = [1, 2, 4, 6][level];
  for (let i = 0; i < divisions; i++) {
    const a = (length * i) / divisions,
      b = (length * (i + 1)) / divisions;
    const af = floorAt(a),
      bf = floorAt(b);
    const aTop = af + height(a),
      bTop = bf + height(b);
    quad4(
      out,
      'paving',
      at(a, af, width),
      at(b, bf, width),
      at(b, bf, -width),
      at(a, af, -width),
      pathway,
    );
    for (const v of [-1, 1]) {
      const aNear = at(a, af - 0.28, v * half),
        bNear = at(b, bf - 0.28, v * half);
      const aFar = at(a, af - 0.3, v * width),
        bFar = at(b, bf - 0.3, v * width);
      const topping = [
        at(a, aTop, v * half),
        at(b, bTop, v * half),
        at(b, bTop, v * width),
        at(a, aTop, v * width),
      ];
      const wall = [aFar, bFar, topping[2], topping[3]],
        inner = [bNear, aNear, topping[0], topping[1]];
      const finish = (points) => (v >= 0 ? points : points.slice().reverse());
      const [A, B, C, D] = finish(topping);
      tri(out, 'paving', A, B, C, tints[(i + 2) % 7]);
      tri(out, 'paving', A, C, D, tints[(i + 2) % 7]);
      quad4(out, 'stone', ...finish(wall), tints[i % 7]);
      quad4(out, 'stone', ...finish(inner), tints[i % 7]);
      if (i === 0) quad4(out, 'stone', ...finish([aFar, aNear, topping[0], topping[3]]), tints[2]);
      if (i === divisions - 1)
        quad4(out, 'stone', ...finish([bNear, bFar, topping[2], topping[1]]), tints[2]);
      if (level === 0) continue;
      for (let j = 0; j < courses; j++) {
        const start = j / courses + 0.011,
          end = (j + 1) / courses - 0.011;
        const aY = mix(af, aTop, start),
          bY = mix(bf, bTop, start),
          aH = mix(af, aTop, end),
          bH = mix(bf, bTop, end);
        const p = [
          at(b - 0.034, bY, v * (half - 0.024)),
          at(a + 0.034, aY, v * (half - 0.024)),
          at(a + 0.034, aH, v * (half - 0.024)),
          at(b - 0.034, bH, v * (half - 0.024)),
        ];
        const [A, B, C, D] = finish(p);
        tri(out, 'stone', A, B, C, tints[(i + 2 * j) % 7]);
        tri(out, 'stone', A, C, D, tints[(i + 2 * j) % 7]);
      }
    }
  }
  const radius = half,
    spring = floor + 1.57,
    thickness = 0.51;
  const pieces = [6, 9, 13, 15][level];
  const arcPoint = (u, theta, r) => at(u, spring + r * Math.sin(theta), r * Math.cos(theta));
  const front = portal + 0.42,
    back = portal - 0.41;
  for (let i = 0; i < pieces; i++) {
    const low = (Math.PI * i) / pieces,
      high = (Math.PI * (i + 1)) / pieces;
    const inset = level < 2 ? 0 : 0.011;
    const a = low + inset,
      b = high - inset;
    const [af, bf, cf, df] = [
      arcPoint(front, a, radius),
      arcPoint(front, b, radius),
      arcPoint(front, b, radius + thickness),
      arcPoint(front, a, radius + thickness),
    ];
    const [ab, bb, cb, db] = [
      arcPoint(back, a, radius),
      arcPoint(back, b, radius),
      arcPoint(back, b, radius + thickness),
      arcPoint(back, a, radius + thickness),
    ];
    const tint = tints[(3 * i + 1) % 7];
    quad4(out, 'paving', af, bf, cf, df, tint);
    quad4(out, 'paving', bb, ab, db, cb, tint);
    quad4(out, 'stone', ab, bb, bf, af, tint);
    quad4(out, 'stone', df, cf, cb, db, tint);
    if (level >= 2) {
      quad4(out, 'stone', af, df, db, ab, tint);
      quad4(out, 'stone', bf, bb, cb, cf, tint);
    }
  }
}

function track(out, mesh, level) {
  const { pitch, trackStart, trackEnd, trackAxis, trackCenter, trackY, trackSlope } = site;
  gradeCap(mesh, 'sand', pitch.edge, sand, 0.026);
  const at = ([x, z]) =>
    trackY +
    ((x - trackCenter[0]) * trackAxis[0] + (z - trackCenter[1]) * trackAxis[1]) * trackSlope;
  for (const origin of [trackStart, trackEnd]) {
    const f = facade(origin, trackAxis),
      y = at(origin);
    for (const [i, [a, b]] of [
      [-10.5, -4.1],
      [-4.08, 2.1],
      [2.12, 8.72],
    ].entries()) {
      fbox(out, 'paving', f, -0.2, 0.22, y - 0.075, y + 0.12, a, b, i === 1 ? line : tints[2]);
      if (level >= 2)
        for (const u of [-0.098, 0.076])
          fbox(out, 'stone', f, u, u + 0.021, y + 0.11, y + 0.126, a + 0.035, b - 0.029, tints[4]);
    }
  }
  const [a, b, c, d] = site.officials.edge,
    f = wallFace(a.slice(0, 2), d.slice(0, 2));
  const H = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const y = site.officials.grade;
  gradeCap(mesh, 'soil', site.officials.edge, pathway, 0.125);
  const rows = level === 0 ? 2 : 5;
  for (let i = 0; i < rows; i++) {
    fbox(
      out,
      'paving',
      f,
      0.88,
      f.length - 0.88,
      y - 0.28,
      y + 0.16 + i * 0.255,
      -H * 0.78 + i * ((H * 0.62) / rows),
      -H * 0.78 + (i + 1) * ((H * 0.62) / rows),
      tints[(i + 3) % 7],
    );
  }
  if (level >= 1) ruinWall(out, [b, c], 0.73, 0.67, level, 5);
  foundation(out, mesh, site.altar, level, { height: 0.48, width: 0.37 });
}

function grassBanks(out) {
  for (const [i, ring] of site.banks.entries()) {
    const next = site.banks[(i + 1) % site.banks.length];
    const at = ([x, z, y]) => [x, y, z];
    for (let j = 0; j < 2; j++) {
      const a = at(ring[j]),
        b = at(next[j]),
        c = at(next[j + 1]),
        d = at(ring[j + 1]);
      tri(out, 'grass', a, b, c, grass[(Math.floor(i / 3) + j) % grass.length]);
      tri(out, 'grass', a, c, d, grass[(Math.floor(i / 3) + j) % grass.length]);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  grassBanks(out);
  track(out, mesh, level);
  chamber(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['grass', 'sand'], grade: -7, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['grass', 'sand'], grade: -7 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['grass', 'sand'], grade: -7 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['grass', 'sand'], grade: -7 });
export const buildMaster = buildCloseup;
