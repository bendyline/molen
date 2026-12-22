import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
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
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['roof', 'trim'];

export const surfaces = {
  white: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.83 },
  gold: { slot: 'roof', graph: 'metal_bronze_cast', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
  paving: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.92 },
};
const C = {
  white: rgb('e3e0d1'),
  trim: rgb('e7e3d6'),
  gold: rgb('c2a055'),
  shade: rgb('4d5656'),
  glass: rgb('637674'),
  paving: rgb('c9c4b0'),
  roof: rgb('9c9b8d'),
  emphasis: rgb('88796a'),
};
const y = (h) => site.grade + h;
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const rect = (u0, v0, u1, v1) =>
  [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map((p) => P(...p));
const profile = (a) => a.map(([h, r]) => [y(h), r, r]);
const ref = 'palette:#ffffff';
const cap = (mesh, slot, outer, holes, y0, color) => {
  if (
    !mesh.addCap(
      slot,
      ref,
      outer,
      holes,
      () => y(y0),
      [0, 1, 0],
      (p) => p,
      color,
    )
  )
    throw Error('Nur-Astana roof or plaza cap could not be triangulated');
};

function walls(out, mesh, d) {
  const ring = outwardRing(site.outline),
    frontSet = new Set(site.outline.slice(0, 2));
  const eave = 12.7;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (frontSet.has(a) && frontSet.has(b)) continue;
    const W = wallFace(a, b);
    quad4(
      out,
      'white',
      W.P(0, site.foundation),
      W.P(W.length, site.foundation),
      W.P(W.length, y(eave)),
      W.P(0, y(eave)),
      C.white,
    );
    if (d && W.length > 5.5) {
      const n = Math.round(W.length / 5.05);
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) * W.length) / n;
        opening(out, W, u, y(2.37), Math.min(2.12, (W.length / n) * 0.57), 6.5, {
          head: 'round',
          glass: C.glass,
          frame: C.trim,
          frameWidth: d > 1 ? 0.154 : 0,
          frameDepth: 0.141,
          mullions: d > 1 ? 1 : 0,
          transoms: d === 3 ? 3 : 0,
          sill: d > 1,
        });
      }
      fbox(out, 'trim', W, 0, W.length, y(10.67), y(11.02), -0.026, 0.149, C.trim);
    }
  }
  cap(mesh, 'paving', ring, [], 0.045, C.paving);
  const inner = outwardRing(site.court).reverse();
  cap(mesh, 'roof', ring, [inner], eave, C.roof);
  const front = wallFace(site.outline[1], site.outline[0]),
    m = front.length * 0.5;
  for (const [start, end] of [
    [0, m - 4.82],
    [m + 4.82, front.length],
  ]) {
    // A recessed wall gives the two outer rows the depth of the photographed arcade.
    fbox(out, 'white', front, start, end, y(0.04), y(eave - 0.08), -3.25, -3.08, C.white);
    if (d)
      for (let bay = 0; bay < 5; bay++) {
        const u = start + ((bay + 0.5) * (end - start)) / 5;
        opening(out, front, u, y(0.48), 2.86, 7.72, {
          head: 'round',
          glass: C.shade,
          frameWidth: 0,
          sill: false,
          d: -3.063,
        });
      }
    openArcade(out, front, {
      count: d === 0 ? 3 : 5,
      start,
      end,
      bottom: y(0.045),
      top: y(eave),
      spring: y(7.23),
      depth: 1.12,
      slot: 'white',
      color: C.trim,
      steps: d > 1 ? 9 : 3,
      shallow: d === 0,
      openRatio: 0.376,
    });
  }
  openArcade(out, front, {
    count: 1,
    start: m - 4.82,
    end: m + 4.82,
    bottom: y(0.045),
    top: y(14.53),
    spring: y(7.18),
    depth: 1.26,
    slot: 'white',
    color: C.white,
    steps: d > 1 ? 10 : 4,
    openRatio: 0.413,
  });
  for (let i = 0; i < inner.length; i++) {
    const W = wallFace(inner[i], inner[(i + 1) % inner.length]);
    const n = Math.max(3, Math.round(W.length / (d ? 6.2 : 10.1))),
      short = d < 2;
    openArcade(out, W, {
      count: n,
      bottom: y(0.045),
      top: y(eave),
      spring: y(6.98),
      depth: 0.72,
      slot: 'white',
      color: C.white,
      steps: d > 1 ? 8 : 3,
      shallow: short,
      openRatio: 0.406,
    });
    if (d) fbox(out, 'trim', W, 0.07, W.length - 0.07, y(11.51), y(11.89), -0.022, 0.121, C.trim);
    // The two side galleries end at the outer wall, whose back is as pale as the arcade: shaded bays
    // on it, as behind the two outer rows, let the arches show.
    if (Math.abs(W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1]) < 0.7) continue;
    for (let bay = 0; bay < n; bay++) {
      opening(out, W, ((bay + 0.5) * W.length) / n, y(0.48), (0.66 * W.length) / n, 8.4, {
        head: 'round',
        glass: C.shade,
        frameWidth: 0,
        sill: false,
        d: -4,
      });
    }
  }
  if (d > 1) {
    for (const x of [m - 4.92, m + 4.92])
      fbox(out, 'trim', front, x - 0.34, x + 0.34, y(0.09), y(14.38), -0.035, 0.251, C.trim);
    fbox(out, 'trim', front, m - 4.85, m + 4.85, y(13.89), y(14.53), -0.045, 0.24, C.trim);
    for (const d0 of [-18, -12, -6, 0, 6, 12, 18]) {
      const W = facade(P(47.61, d0), site.axis);
      fbox(out, 'paving', W, 0.422, 26.19, y(0.048), y(0.063), -0.076, 0.076, C.emphasis);
    }
  }
}

function goldDome(out, mesh, d) {
  const { center, radius } = site.features[0];
  extrude(mesh, 'white', rect(1.65, -14.2, 28.6, 14.15), y(12.6), y(20.29), C.white);
  extrude(mesh, 'trim', rect(2.32, -13.65, 27.89, 13.55), y(20.24), y(22.1), C.trim);
  const sides = [8, 20, 32, 48][d];
  lathe(
    out,
    'white',
    center,
    profile([
      [21.92, radius * 0.98],
      [24.55, radius * 0.98],
      [25.21, radius * 1.025],
      [27.59, radius * 0.89],
    ]),
    sides,
    C.white,
  );
  const R = radius;
  lathe(
    out,
    'gold',
    center,
    profile([
      [27.5, R * 0.85],
      [28.1, R * 0.938],
      [31.51, R],
      [34.04, R * 0.958],
      [36.55, R * 0.823],
      [38.51, R * 0.644],
      [39.98, R * 0.412],
      [41.24, R * 0.205],
      [41.75, R * 0.047],
    ]),
    sides,
    C.gold,
  );
  lathe(
    out,
    'gold',
    center,
    profile([
      [41.67, 0.196],
      [42.36, 0.196],
      [42.47, 0.3],
      [42.61, 0.187],
      [43, 0],
    ]),
    6,
    C.gold,
  );
  if (d)
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * (i + 0.5)) / 6,
        N = [Math.cos(a), Math.sin(a)];
      const W = facade(
        center.map((x, j) => x + N[j] * radius * 0.97),
        [N[1], -N[0]],
      );
      opening(out, W, 0, y(22.57), 1.16, 2.78, {
        head: 'round',
        glass: C.shade,
        frame: C.trim,
        frameWidth: d > 1 ? 0.085 : 0,
        sill: false,
      });
    }
}

function minaret(out, mesh, feature, d) {
  const { center, ring } = feature,
    n = [5, 8, 16, 20][d];
  if (d < 2) {
    lathe(
      out,
      'white',
      center,
      profile([
        [0.01, 1.65],
        [16.94, 1.52],
        [51.48, 1.04],
        [52.36, 1.84],
        [53.07, 1.02],
        [59.31, 1.03],
      ]),
      n,
      C.white,
      { capTop: false },
    );
    lathe(
      out,
      'gold',
      center,
      profile([
        [59.3, 1.02],
        [61.57, 1.03],
        [63, 0],
      ]),
      n,
      C.gold,
    );
    return;
  }
  extrude(mesh, 'white', ring, site.foundation, y(8.72), C.white);
  const shaft = [
    [8.5, 1.65],
    [12.52, 1.82],
    [17.09, 1.52],
    [28.06, 1.18],
    [38.61, 1.11],
    [50.76, 1.05],
  ];
  lathe(out, 'white', center, profile(shaft), n, C.white, { capTop: false, capBottom: true });
  lathe(
    out,
    'trim',
    center,
    profile([
      [50.69, 1.05],
      [51.15, 1.17],
      [51.83, 1.84],
      [52.84, 1.84],
      [53.11, 1.47],
    ]),
    n,
    C.trim,
    { capBottom: true },
  );
  lathe(
    out,
    'white',
    center,
    profile([
      [52.99, 1.01],
      [58.53, 0.99],
      [59.52, 1.11],
    ]),
    n,
    C.white,
  );
  lathe(
    out,
    'gold',
    center,
    profile([
      [59.25, 1.13],
      [60.39, 1.24],
      [61.55, 1.08],
      [62.34, 0.55],
      [62.68, 0.17],
      [63, 0],
    ]),
    n,
    C.gold,
  );
  if (d > 1) {
    lathe(
      out,
      'trim',
      center,
      profile([
        [24.31, 1.45],
        [24.67, 1.55],
        [25.24, 1.45],
        [25.51, 1.28],
      ]),
      n,
      C.trim,
      { capBottom: true },
    );
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI * i) / 2,
        N = [Math.cos(a), Math.sin(a)];
      const W = facade(
        center.map((x, j) => x + N[j] * 0.988),
        [N[1], -N[0]],
      );
      opening(out, W, 0, y(54.1), 0.38, 2.58, {
        head: 'round',
        glass: C.glass,
        frame: C.trim,
        frameWidth: 0.043,
        sill: false,
      });
    }
  }
}

function caps(out, d) {
  for (const { center, radius: r } of site.courtyardRoofCaps) {
    const n = d === 1 ? 6 : d === 2 ? 12 : 16;
    const shape =
      d === 1
        ? [
            [12.62, r],
            [13.42, r],
            [14.46, 0],
          ]
        : [
            [12.61, r],
            [13.22, r],
            [13.81, r * 0.83],
            [14.24, r * 0.43],
            [14.46, 0],
          ];
    lathe(out, 'roof', center, profile(shape), n, C.roof, { capBottom: true });
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  walls(out, mesh, d);
  goldDome(out, mesh, d);
  for (const x of site.features.slice(1)) minaret(out, mesh, x, d);
  if (d) caps(out, d);
}
export const buildSkyline = layered(outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 }), { over: LAYERS });
export const buildDistrict = layered(outward((out) => build(out, 1), { grade: -4 }), { over: LAYERS });
export const buildStreet = layered(outward((out) => build(out, 2), { grade: -4, maxTriangles: 16000 }), { over: LAYERS });
export const buildCloseup = layered(outward((out) => build(out, 3), { grade: -4 }), { over: LAYERS });
export const buildMaster = buildCloseup;
