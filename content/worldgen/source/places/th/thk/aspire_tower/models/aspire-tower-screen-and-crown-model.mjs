import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.91 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.38, metallic: 0.15 },
  screen: {
    slot: 'wall',
    graph: 'metal_expanded_diamond',
    roughness: 0.53,
    metallic: 0.32,
    doubleSided: true,
  },
  steel: { slot: 'trim', graph: 'metal_stainless', roughness: 0.54, metallic: 0.38 },
  shell: { slot: 'roof', graph: 'metal_painted', roughness: 0.65, metallic: 0.18 },
};

const g = site.grade;
const c = site.center;
const lobby = rgb('7c969a');
const glass = rgb('49646d');
const steel = rgb('938d7b');
const screen = rgb('969283');
const shell = rgb('b0a18b');
const core = rgb('b4a68c');
const tau = Math.PI * 2;

function radiusAt(h) {
  const upper = site.profile.findIndex(([y]) => y >= h);
  if (upper <= 0) return site.profile[upper < 0 ? site.profile.length - 1 : 0][1];
  const [a, r] = site.profile[upper - 1];
  const [b, R] = site.profile[upper];
  return r + ((h - a) * (R - r)) / (b - a);
}

function circular(out, slot, layers, sides, color, capTop = true) {
  lathe(
    out,
    slot,
    c,
    layers.map(([h, r]) => [g + h, r, r]),
    sides,
    color,
    { capTop },
  );
}

function point(a, h, radius) {
  return [c[0] + Math.cos(a) * radius, g + h, c[1] + Math.sin(a) * radius];
}

function rail(out, h, radius, sides, thickness, color) {
  const ring = Array.from({ length: sides }, (_, i) => point((tau * i) / sides, h, radius));
  beamPath(out, 'steel', ring, thickness, thickness, color, true);
}

function envelope(out, sides, level) {
  const outline =
    level < 2 ? site.profile.filter((_, i) => i === 0 || i === 16 || i % 2 === 1) : site.profile;
  circular(out, 'screen', outline, sides, screen, false);
  if (!level) return;
  const rings =
    level < 2
      ? [10, 39, 69, 102, 124, 152, 179, 201, 220, 237]
      : [
          10, 20, 30, 39, 49, 59, 69, 80, 91, 102, 114, 124, 137, 151, 165, 179, 191, 201, 211, 220,
          228, 237, 244,
        ];
  for (const h of rings) {
    if (level === 1) {
      const r = radiusAt(h) + 0.035;
      circular(
        out,
        'steel',
        [
          [h - 0.22, r],
          [h + 0.22, r],
        ],
        sides,
        steel,
        false,
      );
    } else {
      rail(out, h, radiusAt(h) + 0.08, sides, level === 3 ? 0.34 : 0.3, steel);
    }
  }
  if (level < 2) return;
  const seams = level === 3 ? 48 : 24;
  const heights = outline.slice(1).map(([h]) => h);
  for (let i = 0; i < seams; i++) {
    const a = (tau * i) / seams;
    const seam = heights.map((h) => point(a, h, radiusAt(h) + 0.12));
    beamPath(out, 'steel', seam, 0.14, 0.19, steel);
  }
}

function decks(out, sides, level) {
  circular(
    out,
    'concrete',
    [
      [5, 8.7],
      [122, 8.15],
      [245, 6.36],
    ],
    Math.min(24, sides),
    core,
  );
  for (const [i, [low, high]] of site.decks.entries()) {
    const inset = i < 2 ? 1.47 : 1.18;
    const floor = radiusAt(low) - inset;
    const ceiling = radiusAt(high) - inset;
    const shape = [
      [low, floor],
      [high, ceiling],
    ];
    const mid = (low + high) * 0.5;
    if (i === 1 && level) shape.splice(1, 0, [mid, radiusAt(mid) - inset]);
    circular(out, 'glazing', shape, sides, i === 0 ? lobby : glass, false);
    if (level) {
      circular(
        out,
        'shell',
        [
          [low, floor - 0.42],
          [low + 0.37, floor + 0.14],
        ],
        sides,
        shell,
        i > 1,
      );
      circular(
        out,
        'shell',
        [
          [high - 0.48, ceiling + 0.11],
          [high, ceiling - 0.17],
        ],
        sides,
        shell,
      );
    }
  }
}

function crown(out, level) {
  const rim = site.crown;
  const phase = Math.atan2(site.tiltAxis[1], site.tiltAxis[0]);
  const sides = [12, 16, 24, 36][level];
  const top = (a) => rim.rimMean + rim.rimTilt * Math.cos(a - phase);
  const frame = (a, t) =>
    point(
      a,
      rim.base + (top(a) - rim.base) * t,
      rim.lowerRadius + (rim.upperRadius - rim.lowerRadius) * t,
    );
  const rings = [
    [0, 1],
    [0, 0.47, 1],
    [0, 0.26, 0.49, 0.71, 1],
    [0, 0.26, 0.49, 0.71, 1],
  ][level];
  for (const t of rings) {
    const points = Array.from({ length: sides }, (_, i) => frame(phase + (tau * i) / sides, t));
    beamPath(out, 'steel', points, t === 1 ? 0.66 : 0.44, t === 1 ? 0.58 : 0.36, steel, true);
  }
  for (let i = 0; i < sides; i += level ? 1 : 2) {
    const a = phase + (tau * i) / sides;
    const b = a + (tau * (level ? 1 : 2)) / sides;
    if (!level) {
      beam(out, 'steel', frame(a, 0), frame(b, 1), 0.52, 0.38, steel);
      continue;
    }
    beam(out, 'steel', frame(a, 0), frame(a, 1), 0.48, 0.4, steel);
    for (let j = 1; j < rings.length; j++) {
      const low = rings[j - 1],
        high = rings[j];
      if ((i + j) % 2) beam(out, 'steel', frame(a, low), frame(b, high), 0.26, 0.24, steel);
      else beam(out, 'steel', frame(b, low), frame(a, high), 0.26, 0.24, steel);
    }
  }
  const dishSides = level ? sides : 8;
  circular(
    out,
    'shell',
    [
      [250, 4.52],
      [268, 4.72],
      [rim.core, 7.18],
    ],
    dishSides,
    shell,
  );
  if (level) {
    for (const [h, r] of [
      [271.9, 5.46],
      [277, 6.24],
      [282, 6.97],
      [284.5, 7.25],
    ]) {
      circular(
        out,
        'steel',
        [
          [h - 0.27, r],
          [h + 0.27, r],
        ],
        dishSides,
        steel,
        false,
      );
    }
  }
}

function pool(out, level) {
  const p = site.pool;
  const F = facade(c, p.axis);
  const attachment = radiusAt(p.rim) - 1.35;
  const center = attachment + p.reach * 0.41;
  const n = level ? 18 : 8;
  const points = (h, across, along) =>
    Array.from({ length: n }, (_, i) => {
      const a = (tau * i) / n;
      return F.P(center + along * Math.cos(a), g + h, across * Math.sin(a));
    });
  const deck = points(p.rim, p.width * 0.5, p.reach * 0.6);
  const foot = points(p.base, p.width * 0.24, p.reach * 0.42);
  const shoulders = points(p.rim + 3.7, p.width * 0.42, p.reach * 0.55);
  const top = points(p.rim + 6.7, p.width * 0.27, p.reach * 0.41);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, 'shell', foot[i], deck[i], deck[j], foot[j], shell);
    quad4(out, 'glazing', deck[i], shoulders[i], shoulders[j], deck[j], lobby);
    if (level) quad4(out, 'glazing', shoulders[i], top[i], top[j], shoulders[j], lobby);
  }
  fan(out, 'glazing', (level ? top : shoulders).slice().reverse(), lobby);
  fan(out, 'shell', foot, shell);
  if (!level) return;
  beamPath(out, 'steel', deck, 0.4, 0.35, steel, true);
  beamPath(out, 'steel', shoulders, 0.26, 0.23, steel, true);
  fbox(
    out,
    'shell',
    F,
    attachment - 2.8,
    attachment + 4.2,
    g + p.base - 2.1,
    g + p.base + 1.2,
    -2.72,
    2.72,
    shell,
    { bottom: true },
  );
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  const sides = [14, 24, 36, 48][level];
  extrude(mesh, 'concrete', site.outline, site.foundation, g + 0.37, core);
  decks(mesh, sides, level);
  envelope(mesh, sides, level);
  crown(mesh, level);
  pool(mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
