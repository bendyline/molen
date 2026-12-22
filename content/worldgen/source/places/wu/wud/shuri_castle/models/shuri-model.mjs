import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.89 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  relief: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.58 },
};

const red = rgb('9a4b40'),
  vermilion = rgb('a04e43'),
  dark = rgb('633a35'),
  tile = rgb('ae7a63');
const gray = rgb('a7a294'),
  pale = rgb('b4b1a2'),
  shadow = rgb('4b443b'),
  gold = rgb('ab925d');
const teal = rgb('687c72'),
  courtColor = rgb('9e8d78');
const { center, axis, long, floor } = site;
const xy = (u, v) => center.map((p, i) => p + u * axis[i] + v * long[i]);
const h = (y) => floor + y;
const at = (u, y, v) => {
  const [x, z] = xy(u, v);
  return [x, h(y), z];
};
const mix = (a, b, t) => a + (b - a) * t;
const square = (a, b, c, d) =>
  [
    [a, c],
    [a, d],
    [b, d],
    [b, c],
  ].map((p) => xy(...p));

function perimeter(out, { path, height, width }, level) {
  const stride = [17, 5, 2, 1][level];
  const edge = path.filter((_, i) => i === path.length - 1 || i % stride === 0);
  for (const [i, a] of edge.slice(0, -1).entries()) {
    const b = edge[i + 1],
      f = wallFace(a.slice(0, 2), b.slice(0, 2));
    if (f.length < 0.16) continue;
    const lo = a[2] - 0.86,
      low = b[2] - 0.86,
      hi = a[2] + height,
      high = b[2] + height;
    quad4(
      out,
      'stone',
      f.P(0, lo, width * 0.54),
      f.P(f.length, low, width * 0.54),
      f.P(f.length, high, width * 0.35),
      f.P(0, hi, width * 0.35),
      gray,
    );
    quad4(
      out,
      'stone',
      f.P(f.length, low, -width * 0.54),
      f.P(0, lo, -width * 0.54),
      f.P(0, hi, -width * 0.35),
      f.P(f.length, high, -width * 0.35),
      gray,
    );
    quad4(
      out,
      'paving',
      f.P(0, hi, width * 0.35),
      f.P(f.length, high, width * 0.35),
      f.P(f.length, high, -width * 0.35),
      f.P(0, hi, -width * 0.35),
      pale,
    );
    if (level > 1 && f.length > 2.5)
      beam(
        out,
        'paving',
        f.P(0, hi - 0.12, width * 0.32),
        f.P(f.length, high - 0.12, width * 0.32),
        0.18,
        0.21,
        gray,
      );
  }
}

function roof(out, point, depth, span, eave, rise, segments, curved) {
  const profile = curved
    ? [
        [1, 1, 0],
        [0.76, 0.93, 0.18],
        [0.44, 0.84, 0.51],
        [0.035, 0.75, 1],
      ]
    : [
        [1, 1, 0],
        [0.03, 0.69, 1],
      ];
  const ring = (a, b, height) => {
    const corners = [
      [-a, -b],
      [-a, b],
      [a, b],
      [a, -b],
    ];
    return corners.flatMap((p, i) =>
      Array.from({ length: segments }, (_, j) => {
        const t = j / segments,
          q = corners[(i + 1) % 4];
        const u = mix(p[0], q[0], t),
          v = mix(p[1], q[1], t);
        const edge = (Math.abs(u / a) * Math.abs(v / b)) ** 2;
        return point(u, height + (curved ? 0.51 * edge : 0), v);
      }),
    );
  };
  const loops = profile.map(([x, z, y]) => ring(depth * x, span * z, eave + y * rise));
  for (let j = 1; j < loops.length; j++) {
    const a = loops[j - 1],
      b = loops[j];
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length;
      quad4(out, 'roof', a[i], a[k], b[k], b[i], tile);
    }
  }
  const c = loops.at(-1);
  quad4(out, 'roof', c[0], c[segments], c[2 * segments], c[3 * segments], tile);
  return loops[0];
}

function main(out, mesh, level) {
  extrude(mesh, 'stone', site.hall, floor - 0.88, h(0.99), pale);
  extrude(mesh, 'wood', site.hall, h(0.93), h(7.05), red);
  extrude(mesh, 'wood', square(-8.93, 9.43, -12.25, 12.25), h(7.01), h(11.1), red);
  const layers = [
    [12.59, 19.31, 6.98, 4.44],
    [10.94, 16.49, 10.66, 5.13],
  ];
  for (const [depth, span, eave, rise] of layers) {
    const edges = roof(out, at, depth, span, eave, rise, [2, 3, 5, 8][level], true);
    if (level >= 1) {
      const soffit = ([x, y, z]) => [mix(x, center[0], 0.19), y - 0.36, mix(z, center[1], 0.14)];
      for (const [i, a] of edges.entries()) {
        const b = edges[(i + 1) % edges.length];
        beam(out, 'roof', a, b, 0.14, 0.23, pale);
        quad4(out, 'wood', b, a, soffit(a), soffit(b), dark);
      }
      for (const sign of [-1, 1]) {
        const a = at(0.11, eave + rise + 0.23, span * 0.745 * sign),
          b = at(0.09, eave + rise + 0.33, span * 0.8 * sign);
        beam(out, 'relief', a, b, 0.27, 0.33, teal);
      }
    }
  }
  const front = wallFace(xy(-12.18, -15.78), xy(-12.18, 15.78));
  const w = front.length,
    mid = w * 0.5;
  const count = [3, 4, 6, 7][level];
  for (let i = 0; i < count; i++) {
    const s = i / count;
    fbox(
      out,
      'paving',
      front,
      mid - 4.15,
      mid + 4.15,
      h(-0.12),
      h(mix(0.11, 1.13, (i + 1) / count)),
      0.07,
      mix(5.07, 1.42, s),
      pale,
    );
  }
  const portico = wallFace(xy(-15.06, -5.01), xy(-15.06, 5.01)),
    d = portico.length;
  const hallDoor = wallFace(xy(-12.31, -4.44), xy(-12.31, 4.44));
  const m = hallDoor.length * 0.5;
  fbox(out, 'wood', hallDoor, m - 2.09, m + 2.09, h(1.05), h(5.67), -0.11, 0.098, dark);
  if (level >= 1) {
    for (const x of [-1.48, 0, 1.48])
      fbox(out, 'wood', hallDoor, m + x - 0.043, m + x + 0.043, h(1.05), h(5.66), 0.1, 0.16, red);
    fbox(out, 'relief', hallDoor, m - 2.09, m + 2.09, h(5.61), h(5.92), 0.06, 0.18, gold);
  }
  for (const u of [0.47, d - 0.47])
    fbox(out, 'wood', portico, u - 0.26, u + 0.26, h(1.0), h(6.23), -0.18, 0.35, vermilion);
  fbox(out, 'wood', portico, 0, d, h(5.92), h(6.44), -3.03, 0.3, vermilion);
  const crest = (u) => h(6.38 + 2.48 * Math.sin((Math.PI * u) / d) ** 2);
  const steps = [6, 9, 13, 17][level];
  for (let i = 0; i < steps; i++) {
    const a = (d * i) / steps,
      b = (d * (i + 1)) / steps;
    const A = portico.P(a, crest(a), 0.39),
      B = portico.P(b, crest(b), 0.39);
    quad4(out, 'wood', portico.P(a, h(6.28), 0.21), portico.P(b, h(6.28), 0.21), B, A, dark);
    quad4(
      out,
      'roof',
      A,
      B,
      portico.P(b, crest(b) + 0.19, -2.75),
      portico.P(a, crest(a) + 0.19, -2.75),
      tile,
    );
    if (level >= 1) beam(out, 'roof', A, B, 0.132, 0.195, pale);
  }
  for (const v of [-4.3, 4.3]) {
    const [x, z] = xy(-17.06, v),
      n = level < 2 ? 5 : 9;
    if (level === 0) beam(out, 'stone', at(-17.06, 0.01, v), at(-17.06, 2.67, v), 0.47, 0.47, pale);
    else
      lathe(
        out,
        'stone',
        [x, z],
        [
          [h(0.01), 0.41, 0.41],
          [h(2.09), 0.22, 0.23],
          [h(2.65), 0.28, 0.25],
          [h(2.88), 0.13, 0.16],
        ],
        n,
        pale,
      );
    if (level >= 1) beam(out, 'stone', at(-17.11, 2.51, v), at(-17.64, 2.66, v), 0.39, 0.42, pale);
  }
  if (level === 0) return;
  for (const [i, f] of outwardRing(site.hall)
    .map((a, i, ring) => wallFace(a, ring[(i + 1) % ring.length]))
    .entries()) {
    if (f.length < 3.1) continue;
    const n = Math.max(1, Math.round(f.length / (level === 1 ? 4.56 : 2.53)));
    for (let j = 0; j < n; j++) {
      const u = (f.length * (j + 0.5)) / n,
        w = Math.min(1.63, (f.length / n) * 0.69);
      opening(out, f, u, h(3.71), w, 1.63, {
        head: 'flat',
        glass: shadow,
        frame: red,
        frameSlot: 'wood',
        frameWidth: level > 1 ? 0.11 : 0,
        sill: false,
        mullions: level > 1 ? 2 : 0,
      });
      if (level >= 2 && i % 2 === 0)
        fbox(out, 'wood', f, u - 0.1, u + 0.1, h(1.18), h(6.24), -0.049, 0.075, vermilion);
    }
  }
  for (const x of [0.96, 2.28, 3.58, 5.01, 6.45, 7.78, 9.08]) {
    const y = crest(x) - 0.45;
    beam(
      out,
      'relief',
      portico.P(x - 0.26, y - 0.25, 0.433),
      portico.P(x + 0.27, y, 0.441),
      0.21,
      0.21,
      gold,
    );
  }
  for (const u of [d * 0.31, d * 0.69])
    fbox(out, 'relief', portico, u - 0.1, u + 0.1, h(1.45), h(5.76), -0.06, 0.105, gold);
}

function pavilions(out, mesh, level) {
  for (const p of site.pavilions) {
    const [u, v] = p.major,
      narrow = [v, -u];
    const point = (x, y, z) => [
      p.center[0] + x * narrow[0] + z * u,
      y,
      p.center[1] + x * narrow[1] + z * v,
    ];
    const [x, z] = p.center;
    const base = p.grade + 0.32,
      eave = base + p.height * 0.68;
    const a = p.span * 0.42,
      b = p.depth * 0.44;
    const fronts = [facade([x, z], p.major), facade([x, z], [-u, -v])];
    if (level === 0) {
      const opening = p.kind === 'hall' ? 0 : p.kind === 'entry' ? 2.59 : Math.min(1.42, a * 0.63);
      const lintel = base + p.height * 0.35;
      const blocks =
        opening > 0
          ? [
              [-a, -opening],
              [opening, a],
            ]
          : [[-a, a]];
      for (const f of fronts) {
        for (const [start, end] of blocks) {
          quad4(
            out,
            'stone',
            f.P(start, p.foot, b),
            f.P(end, p.foot, b),
            f.P(end, lintel, b),
            f.P(start, lintel, b),
            gray,
          );
        }
        quad4(
          out,
          'wood',
          f.P(-a, lintel, b),
          f.P(a, lintel, b),
          f.P(a, eave, b),
          f.P(-a, eave, b),
          red,
        );
      }
      roof(out, point, b + 0.58, a + 0.71, eave - 0.025, p.height * 0.49, 1, false);
      continue;
    }
    if (p.kind === 'hall') {
      extrude(mesh, 'stone', p.ring, p.foot, base, gray);
      extrude(mesh, 'wood', p.ring, base, eave, red);
    } else {
      const f = fronts[0],
        opening = p.kind === 'entry' ? 2.59 : Math.min(1.42, a * 0.63);
      const lintel = base + Math.min(eave - base - 0.52, p.kind === 'entry' ? 2.95 : 2.25);
      for (const [start, end] of [
        [-a, -opening],
        [opening, a],
      ])
        fbox(out, 'stone', f, start, end, p.foot, lintel + 0.02, -b, b, gray);
      fbox(out, 'wood', f, -a, a, lintel, eave, -b, b, vermilion);
      if (level >= 1 && p.kind === 'entry') {
        const bays = 12;
        for (let i = 1; i < bays; i++) {
          const q = mix(-a, a, i / bays);
          if (Math.abs(q) > opening)
            fbox(out, 'wood', f, q - 0.08, q + 0.08, base + 1.49, eave - 0.12, b, b + 0.047, dark);
        }
      }
    }
    roof(
      out,
      point,
      b + 0.64,
      a + 0.81,
      eave - 0.025,
      p.height * 0.49,
      level >= 2 ? 2 : 1,
      level >= 1,
    );
    if (level >= 1) {
      for (const f of fronts) {
        const n = Math.max(2, Math.round(p.span / (level === 1 ? 6.3 : 3.35)));
        for (let i = 0; i < n; i++) {
          const s = mix(-a, a, (i + 0.5) / n);
          fbox(out, 'wood', f, s - 0.084, s + 0.084, eave - 0.81, eave - 0.11, b, b + 0.07, dark);
        }
      }
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'paving', site.court, floor - 1.24, floor, courtColor);
  for (const w of site.walls) perimeter(out, w, level);
  main(out, mesh, level);
  pavilions(out, mesh, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -19, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -19, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -19 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -19 });
export const buildMaster = buildCloseup;
