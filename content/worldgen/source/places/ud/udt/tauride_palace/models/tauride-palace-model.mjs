import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.69 },
  lantern: { slot: 'roof', graph: 'glass_frit_triangular', roughness: 0.68 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
};
const C = {
  plaster: rgb('ceaf76'),
  trim: rgb('d8d2bd'),
  gold: rgb('b99a65'),
  copper: rgb('789784'),
  glass: rgb('606c63'),
  paving: rgb('aaa28f'),
  ash: rgb('879e94'),
};
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const y = (h) => site.grade + h;
const rect = (u0, v0, u1, v1) =>
  [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map((p) => P(...p));
const p3 = ([x, z], h) => [x, y(h), z];
const profile = (xs) => xs.map(([h, r]) => [y(h), r, r]);

function window(out, W, u, b, w, h, d, street = false) {
  opening(out, W, u, y(b), w, h, {
    head: 'flat',
    glass: C.glass,
    frame: C.trim,
    frameSlot: 'stone',
    frameWidth: d === 3 ? 0.106 : 0,
    frameDepth: 0.106,
    mullions: d > 1 ? 1 : 0,
    transoms: d === 3 ? 2 : 0,
    sill: d > 1,
  });
  if (street && d > 1)
    fbox(
      out,
      'stone',
      W,
      u - w * 0.58,
      u + w * 0.58,
      y(b + h + 0.064),
      y(b + h + 0.184),
      -0.025,
      0.12,
      C.trim,
    );
}

function elevation(out, ring, height, bottom, d) {
  if (!d) return;
  for (const W of courtyardWalls(ring)) {
    if (W.length < 6.08) continue;
    const n = Math.max(1, Math.round(W.length / 4.7));
    const north = W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] < -0.88;
    const top = height - 2.71,
      low = bottom + 0.63;
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * W.length) / n;
      if (low < top - 1.15) window(out, W, u, low, 1.42, Math.min(2.92, top - low - 0.3), d, north);
      if (top > bottom - 0.16)
        window(out, W, u, top, height > 10 ? 1.27 : 1.09, height > 10 ? 1.71 : 1.43, d, north);
    }
    if (d > 1)
      fbox(
        out,
        'stone',
        W,
        0.03,
        W.length - 0.03,
        y(height - 0.51),
        y(height - 0.251),
        -0.023,
        0.135,
        C.trim,
      );
  }
}

function portico(out, mesh, d) {
  const p = rect(-12.75, 0.01, 12.74, 5.59),
    front = wallFace(P(12.732, 0.105), P(-12.732, 0.105));
  extrude(mesh, 'paving', p, y(-0.4), y(0.27), C.paving);
  extrude(mesh, 'stone', rect(-13.07, -0.12, 13.06, 5.81), y(10.34), y(10.92), C.trim);
  gableRoof(out, 'copper', P(0, -0.161), P(0, 5.76), 25.99, y(10.89), y(14.31), C.copper, {
    overhang: 0.17,
    endSlot: 'plaster',
    endColor: C.plaster,
  });
  const n = [5, 9, 14, 18][d];
  for (let i = 0; i < 6; i++) {
    const u = -10.94 + 4.38 * i;
    const rows = d
      ? [
          [0.28, 0.71],
          [0.51, 0.73],
          [0.73, 0.566],
          [9.82, 0.49],
          [10.12, 0.661],
          [10.39, 0.77],
        ]
      : [
          [0.27, 0.67],
          [0.74, 0.562],
          [10.38, 0.61],
        ];
    lathe(out, 'stone', P(u, 0.71), profile(rows), n, C.trim);
  }
  if (d) {
    for (let j = 0; j < 5; j++) {
      const q = j * 0.39;
      fbox(
        out,
        'paving',
        front,
        5.63 - q,
        front.length - 5.63 + q,
        y(-0.461),
        y(0.27 - j * 0.123),
        q,
        q + 0.39,
        C.paving,
      );
    }
    const rear = facade(
      P(12.812, 5.733),
      site.axis.map((n) => -n),
    );
    for (const k of [4.11, 8.56, 12.81, 17.04, 21.51]) {
      opening(out, rear, k, y(0.36), 1.52, 3.25, {
        head: 'flat',
        glass: C.glass,
        frame: C.trim,
        frameSlot: 'stone',
        frameWidth: d > 1 ? 0.125 : 0,
        frameDepth: 0.152,
        d: 0.083,
        sill: false,
      });
      window(out, rear, k, 6.2, 1.32, 1.67, d);
    }
    fbox(out, 'stone', front, -0.15, 25.64, y(10.5), y(10.91), -0.112, 0.233, C.trim);
    if (d > 1)
      for (let j = 0; j < 24; j++) {
        const u = ((j + 0.5) * 25.44) / 24;
        fbox(out, 'stone', front, u - 0.123, u + 0.123, y(9.96), y(10.48), -0.12, 0.151, C.trim);
      }
  }
}

function dome(out, d) {
  const area = site.dome,
    n = [12, 22, 30, 42][d];
  lathe(
    out,
    'plaster',
    area,
    profile([
      [12.78, 14.09],
      [15.31, 14.09],
      [16.78, 14.23],
      [17.68, 14.03],
      [18.25, 13.92],
    ]),
    n,
    C.plaster,
    { capTop: false },
  );
  lathe(
    out,
    'stone',
    area,
    profile([
      [16.82, 14.24],
      [17.03, 14.43],
      [17.23, 14.3],
    ]),
    n,
    C.trim,
    { capTop: false },
  );
  const steps = [4, 6, 11, 16][d];
  const layers = [[y(18.11), 14.11, 14.11]];
  for (let i = 1; i <= steps; i++) {
    const a = (i * Math.PI) / (2 * steps),
      r = i === steps ? 0 : 14.11 * Math.cos(a);
    layers.push([y(18.11 + 8.61 * Math.sin(a)), r, r]);
  }
  lathe(out, 'copper', area, layers, n, C.copper);
  lathe(
    out,
    'copper',
    area,
    profile([
      [26.55, 0.28],
      [27.03, 0.26],
      [27.29, 0.43],
      [27.7, 0.24],
      [28.36, 0],
    ]),
    6,
    C.copper,
  );
  if (d)
    for (let j = 0; j < 18; j++) {
      const a = (j * Math.PI) / 9,
        N = [Math.cos(a), Math.sin(a)];
      const W = facade(
        area.map((p, i) => p + N[i] * 14.11),
        [N[1], -N[0]],
      );
      window(out, W, 0, 14.81, 1.07, 1.74, d);
    }
}

function lantern(out, ring, base, rise, d) {
  const r = outwardRing(ring),
    center = r.reduce((p, x) => p.map((y, i) => y + x[i] / r.length), [0, 0]);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    tri(out, 'lantern', p3(a, base), p3(b, base), p3(center, base + rise), C.ash);
    if (d > 1) {
      const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
      for (let j = 1; j < 8; j++) {
        const t = j / 8,
          A = mix(a, b, t - 0.008),
          B = mix(a, b, t + 0.008);
        const x = mix(A, center, 0.94),
          z = mix(B, center, 0.94);
        quad4(
          out,
          'copper',
          p3(A, base + 0.019),
          p3(B, base + 0.019),
          p3(z, base + 0.019 + rise * 0.94),
          p3(x, base + 0.019 + rise * 0.94),
          C.copper,
        );
      }
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'plaster', site.shell, site.foundation, y(6.32), C.plaster, {
    holes: [site.court],
    topSlot: 'copper',
    topColor: C.copper,
  });
  for (const { height, polygons } of site.roofAreas) {
    for (const [ring, ...holes] of polygons) {
      extrude(mesh, 'plaster', ring, y(6.21), y(height), C.plaster, {
        holes,
        topSlot: 'copper',
        topColor: C.copper,
      });
      elevation(out, ring, height, 6.35, d);
    }
  }
  elevation(out, site.shell, 6.32, 0.0, d);
  for (const [u, v0, v1, w, b, k] of [
    [-88.9, -51.2, -42.1, 34.5, 10.36, 13.09],
    [-90.21, -23.1, 31.57, 24.24, 10.36, 13.01],
    [92.56, -49.3, 31.1, 27.46, 10.1, 13.87],
    [0, 21.4, 64.42, 46.8, 12.77, 15.77],
    [51.6, 88.92, 99.76, 14.01, 6.29, 9.34],
  ])
    gableRoof(out, 'copper', P(u, v0), P(u, v1), w, y(b), y(k), C.copper, {
      overhang: 0.18,
      endSlot: 'plaster',
      endColor: C.plaster,
    });
  lantern(out, site.court, 10.43, 2.74, d);
  lantern(out, rect(-15.4, 75.71, 15.4, 94.27), 11.03, 5.91, d);
  portico(out, mesh, d);
  dome(out, d);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
