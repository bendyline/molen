import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.99 },
  ashlar: { slot: 'trim', graph: 'stone_limestone', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'stone_sandstone_raw', roughness: 0.98 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.98 },
};
const C = {
  stone: rgb('b7a188'),
  arch: rgb('cfb89a'),
  drum: rgb('b09e85'),
  roof: rgb('b5a48a'),
  shadow: rgb('453629'),
  floor: rgb('b2a182'),
};
const Y = site.grade,
  center = site.dome.center;
const rotation = Math.atan2(site.axis[1], site.axis[0]) + Math.PI / 8;
const radius = site.outline.reduce(
  (sum, [x, z]) => sum + Math.hypot(x - center[0], z - center[1]) / site.outline.length,
  0,
);
const octagon = outwardRing(
  Array.from({ length: 8 }, (_, i) => {
    const theta = rotation + (i * Math.PI) / 4;
    return [center[0] + radius * Math.cos(theta), center[1] + radius * Math.sin(theta)];
  }),
);
const at = ([x, , z]) => [x, z];

function chapel(out, detail) {
  const top = Y + 4.88,
    low = Y + 0.42;
  extrude(out, 'stone', site.outline, site.foundation, low, C.stone);
  const walls = octagon.map((a, i) => wallFace(a, octagon[(i + 1) % octagon.length]));
  const front = walls.reduce((a, b) =>
    dot(a.normal, site.axis) > dot(b.normal, site.axis) ? a : b,
  );
  for (const W of walls) {
    const center = W.length * 0.5,
      half = W.length * 0.392;
    const spring = Y + 2.68,
      depth = 0.26;
    openArcade(out, W, {
      count: 1,
      openRatio: 0.392,
      bottom: low,
      top,
      depth,
      spring,
      steps: detail > 1 ? 12 : 6,
      slot: 'ashlar',
      color: C.arch,
    });
    if (W === front) {
      fbox(
        out,
        'stone',
        W,
        center - half,
        center - 0.67,
        low,
        spring + half,
        -0.69,
        -depth + 0.01,
        C.stone,
      );
      fbox(
        out,
        'stone',
        W,
        center + 0.67,
        center + half,
        low,
        spring + half,
        -0.69,
        -depth + 0.01,
        C.stone,
      );
      fbox(
        out,
        'stone',
        W,
        center - 0.67,
        center + 0.67,
        Y + 2.51,
        spring + half,
        -0.68,
        -depth + 0.01,
        C.stone,
      );
      opening(out, W, center, low, 1.34, 2.51 - low + Y, {
        head: 'flat',
        d: -0.61,
        glassSlot: 'door',
        glass: C.shadow,
        frameSlot: 'ashlar',
        frameWidth: detail > 0 ? 0.1 : 0,
        frame: C.arch,
        frameDepth: 0.1,
        sill: false,
      });
      fbox(out, 'ashlar', W, center - 0.83, center + 0.83, Y - 0.12, low, -0.42, 0.43, C.floor);
    } else
      fbox(
        out,
        'stone',
        W,
        center - half,
        center + half,
        low,
        spring + half,
        -0.41,
        -depth + 0.02,
        C.stone,
      );
    if (detail > 1)
      for (const u of [center - half - 0.045, center + half + 0.045]) {
        const p = at(W.P(u, 0, 0.089));
        lathe(
          out,
          'ashlar',
          p,
          [
            [low, 0.123, 0.123],
            [low + 0.16, 0.114, 0.114],
            [spring - 0.12, 0.086, 0.086],
            [spring + 0.15, 0.152, 0.152],
          ],
          detail === 3 ? 10 : 6,
          C.arch,
        );
      }
  }
  extrude(out, 'ashlar', octagon, top - 0.13, top + 0.19, C.arch);
  const r = radius * 0.88,
    sides = [10, 16, 28, 40][detail];
  const form = (shape) => shape.map(([h, w]) => [Y + h, r * w, r * w]);
  lathe(
    out,
    'stone',
    site.dome.center,
    form([
      [4.97, 1],
      [6.28, 0.984],
      [6.43, 0.99],
    ]),
    sides,
    C.drum,
  );
  lathe(
    out,
    'roof',
    site.dome.center,
    form([
      [6.41, 0.983],
      [6.69, 0.96],
      [7.14, 0.85],
      [7.65, 0.681],
      [8.09, 0.462],
      [8.39, 0.22],
      [8.51, 0.037],
    ]),
    sides,
    C.roof,
  );
  lathe(
    out,
    'ashlar',
    site.dome.center,
    form([
      [8.49, 0.043],
      [8.69, 0.018],
    ]),
    6,
    C.arch,
  );
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1];
}

function court(out, detail) {
  const ring = outwardRing(site.court);
  const proximity = (W) => {
    const u = dot(
      site.approach.map((x, i) => x - W.origin[i]),
      W.along,
    );
    const point = at(W.P(Math.min(W.length, Math.max(u, 0)), 0));
    return Math.hypot(point[0] - site.approach[0], point[1] - site.approach[1]);
  };
  const walls = ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
  const approach = walls.reduce((a, b) => (proximity(a) < proximity(b) ? a : b));
  for (const W of walls) {
    if (W.length < 0.18) continue;
    const top = Y + 2.38;
    if (W === approach && W.length > 1.89) {
      const u = dot(
        site.approach.map((x, i) => x - W.origin[i]),
        W.along,
      );
      const a = Math.min(W.length - 1.81, Math.max(0, u - 0.905));
      if (a > 0.012) fbox(out, 'stone', W, 0, a, Y - 1.73, top, -0.47, 0.025, C.stone);
      if (a + 1.81 < W.length - 0.011)
        fbox(out, 'stone', W, a + 1.81, W.length, Y - 1.73, top, -0.47, 0.025, C.stone);
      openArcade(out, W, {
        count: 1,
        start: a,
        end: a + 1.81,
        bottom: Y - 1.73,
        top,
        spring: Y + 1.28,
        depth: 0.49,
        openRatio: 0.423,
        steps: detail > 1 ? 8 : 5,
        slot: 'stone',
        color: C.stone,
      });
    } else fbox(out, 'stone', W, 0, W.length, Y - 1.73, top, -0.47, 0.025, C.stone);
    if (detail) fbox(out, 'ashlar', W, 0, W.length, top - 0.12, top + 0.124, -0.48, 0.048, C.arch);
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  court(out, detail);
  if (detail) chapel(out, detail);
  else {
    extrude(out, 'stone', site.outline, site.foundation, Y + 4.89, C.stone);
    lathe(
      out,
      'roof',
      center,
      [
        [Y + 4.87, radius * 0.89, radius * 0.89],
        [Y + 6.46, radius * 0.87, radius * 0.87],
        [Y + 7.58, radius * 0.64, radius * 0.64],
        [Y + 8.4, radius * 0.18, radius * 0.18],
        [Y + 8.69, 0.06, 0.06],
      ],
      12,
      C.roof,
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
