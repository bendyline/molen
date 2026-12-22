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

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.87 },
  dome: { slot: 'roof', graph: 'plaster_lime', roughness: 0.75 },
  paving: { slot: 'foundation', graph: 'stone_marble', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.74 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.62 },
};
const ivory = rgb('eadfc6');
const buff = rgb('dcceb1');
const rose = rgb('bd9780');
const white = rgb('e1dcd0');
const brass = rgb('bca56d');
const shadow = rgb('655952');
const glazing = rgb('544943');
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const y = (h) => h + site.grade;
const rect = (u0, v0, u1, v1) =>
  [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map((p) => P(...p));
const capRef = 'palette:#ffffff';

function dome(out, center, radius, spring, rise, d, detail) {
  const layers = [
    [y(spring - 1.6), radius, radius],
    [y(spring), radius, radius],
  ];
  const rings = [4, 7, 12, 20][d],
    sides = [9, 24, 32, 48][d];
  for (let i = 1; i <= rings; i++) {
    const a = (Math.PI * i) / (2 * rings);
    const r = i === rings ? 0 : radius * Math.cos(a);
    layers.push([y(spring + rise * Math.sin(a)), r, r]);
  }
  lathe(out, 'trim', center, layers.slice(0, 2), sides, ivory, { capTop: false });
  lathe(out, 'dome', center, layers.slice(1), sides, white);
  if (d > 1 && detail) {
    const n = d === 3 ? 24 : 12;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / n;
      const p = (layer, sign) => {
        const t = a + sign * 0.007;
        const r = layer[1] * 1.004 + 0.025;
        return [center[0] + r * Math.cos(t), layer[0] + 0.035, center[1] + r * Math.sin(t)];
      };
      for (let j = 1; j < layers.length - 2; j++)
        quad4(
          out,
          'dome',
          p(layers[j], -1),
          p(layers[j + 1], -1),
          p(layers[j + 1], 1),
          p(layers[j], 1),
          ivory,
        );
    }
  }
  const top = spring + rise;
  lathe(
    out,
    'metal',
    center,
    [
      [y(top - 0.16), 0.3, 0.3],
      [y(top + 0.75), 0.3, 0.3],
      [y(top + 1.03), 0.48, 0.48],
      [y(top + 1.3), 0.24, 0.24],
      [y(top + 2.29), 0, 0],
    ],
    6,
    brass,
  );
}

function minaret(out, center, d) {
  const shaft = [
    [8.4, 3.6],
    [15, 3.4],
    [19.1, 2.25],
    [46.8, 1.98],
    [48, 2.26],
  ];
  const gallery = [
    [48, 2.26],
    [49.4, 3.29],
    [51.5, 3.48],
    [52.1, 2.93],
  ];
  const cap = [
    [51.9, 2.75],
    [54.5, 2.73],
    [55.5, 1.97],
    [56.8, 2.08],
    [59.4, 1.61],
    [61.15, 0.58],
    [62.8, 0],
  ];
  const sides = [6, 8, 16, 20][d];
  const profile = (a) => a.map(([h, r]) => [y(h), r, r]);
  lathe(out, 'limestone', center, profile(shaft), sides, buff, { capTop: false });
  lathe(out, 'trim', center, profile(gallery), sides, ivory, { capTop: false });
  lathe(out, 'dome', center, profile(cap), sides, white);
  if (d)
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * (i + 0.5)) / 4;
      const N = [Math.cos(a), Math.sin(a)];
      const W = facade(
        center.map((x, j) => x + N[j] * 2.67),
        [N[1], -N[0]],
      );
      opening(out, W, 0, y(52.23), 0.9, 2.3, {
        head: 'round',
        glass: shadow,
        frameWidth: d > 1 ? 0.12 : 0,
        frame: buff,
        sill: false,
      });
      if (d > 1) {
        const shaftFace = facade(
          center.map((x, j) => x + N[j] * 2.22),
          W.along,
        );
        opening(out, shaftFace, 0, y(20.4), 0.52, 25.5, {
          head: 'round',
          glass: shadow,
          frameWidth: d === 3 ? 0.085 : 0,
          frame: ivory,
          sill: false,
        });
      }
    }
}

function exterior(out, top, d) {
  const gate = new Set(site.outline.slice(12, 15));
  const ring = outwardRing(site.outline);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (gate.has(a) && gate.has(b)) continue;
    const W = wallFace(a, b);
    quad4(
      out,
      'limestone',
      W.P(0, site.foundation),
      W.P(W.length, site.foundation),
      W.P(W.length, y(top)),
      W.P(0, y(top)),
      buff,
    );
    if (!d || W.length < 2.52) continue;
    fbox(out, 'trim', W, 0, W.length, y(top - 0.72), y(top - 0.35), -0.03, 0.19, ivory);
    if (W.length > 5) {
      const count = Math.max(1, Math.round(W.length / 4.95));
      for (let i = 0; i < count; i++) {
        const u = ((i + 0.5) * W.length) / count;
        opening(out, W, u, y(2.7), Math.min(2.45, (W.length / count) * 0.61), 7.3, {
          head: 'round',
          glass: glazing,
          frame: ivory,
          frameWidth: d > 1 ? 0.19 : 0,
          transoms: d === 3 ? 3 : 0,
          mullions: d > 1 ? 1 : 0,
          sill: d > 1,
        });
      }
    }
    if (d > 1 && W.length > 4) {
      fbox(out, 'trim', W, 0, W.length, y(1.38), y(1.73), -0.02, 0.13, rose);
      const n = Math.round(W.length / 1.14);
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) * W.length) / n;
        fbox(out, 'trim', W, u - 0.25, u + 0.25, y(top - 0.13), y(top + 0.27), -0.11, 0.26, ivory);
      }
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  const top = 12.35;
  exterior(out, top, d);
  const court = outwardRing(site.court).reverse();
  const roof = mesh.addCap(
    'limestone',
    capRef,
    site.outline,
    [court],
    () => y(top),
    [0, 1, 0],
    (p) => p,
    buff,
  );
  const floor = mesh.addCap(
    'paving',
    capRef,
    site.outline,
    [],
    () => y(0.07),
    [0, 1, 0],
    (p) => p,
    ivory,
  );
  if (!roof || !floor) throw Error('Al Fateh compound cap could not be triangulated');
  const gate = wallFace(site.outline[14], site.outline[12]);
  openArcade(out, gate, {
    count: 1,
    bottom: y(0.06),
    top: y(top),
    spring: y(6.04),
    depth: 1.27,
    slot: 'limestone',
    color: ivory,
    steps: d > 1 ? 9 : 4,
    openRatio: 0.383,
  });
  // The recessed courtyard screen has one continuous void under each vaulted bay.
  for (let i = 0; i < court.length; i++) {
    const W = wallFace(court[i], court[(i + 1) % court.length]);
    const count = W.length > 27 ? 6 : 4;
    openArcade(out, W, {
      count,
      bottom: y(0.08),
      top: y(top - 0.02),
      spring: y(6.85),
      depth: 0.83,
      slot: 'limestone',
      color: ivory,
      steps: d > 1 ? 8 : 3,
      shallow: d === 0,
      openRatio: 0.42,
    });
    if (d) fbox(out, 'trim', W, 0, W.length, y(10.78), y(11.28), -0.04, 0.16, rose);
    if (d > 1)
      for (let j = 1; j < count; j++) {
        const u = (j * W.length) / count;
        fbox(out, 'trim', W, u - 0.24, u + 0.24, y(0.17), y(8.09), -0.04, 0.16, buff);
      }
  }
  const [entranceU, entranceV] = site.entranceUV;
  extrude(mesh, 'limestone', rect(1, -22, 33, 21), y(top - 0.1), y(16.76), ivory);
  extrude(
    mesh,
    'limestone',
    rect(entranceU - 12.25, entranceV - 5.8, entranceU - 1, entranceV + 5.8),
    y(top - 0.1),
    y(14.87),
    buff,
  );
  dome(out, site.hallDome, 13.45, 18.18, 11.16, d, true);
  dome(out, site.gateDome, 5.2, 16.35, 4.93, d, false);
  for (const center of site.minarets) minaret(out, center, d);
  if (d)
    for (const [u, v] of [
      [11, 30],
      [10, -30],
      [37, 29],
      [37, -28],
    ]) {
      dome(out, P(u, v), 2.02, 13.91, 1.94, 0, false);
    }
  if (d > 1)
    for (const V of [-11.8, -5.8, 0.2, 6.2, 12.2]) {
      fbox(
        out,
        'trim',
        facade(P(46, V), site.axis),
        0.24,
        22.76,
        y(0.074),
        y(0.096),
        -0.075,
        0.075,
        rose,
      );
    }
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
