import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { markedAmericanFootballField } from '../../../../../structure-catalog/american-football-geometry.mjs';
import {
  footballFrame,
  mix,
  roundedStand,
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import { standFrame, straightTier } from '../../../../../structure-catalog/grandstand-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#e4edf4', roughness: 0.38 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  mark: { slot: 'trim', localRef: 'palette:#fffef3', roughness: 0.93 },
};

const pale = rgb('d4d9d6'),
  silver = rgb('b9c3c6'),
  steel = rgb('9facb3'),
  pearl = rgb('e4e5dc');
const steelBlue = rgb('8194a3'),
  slate = rgb('667581'),
  plinth = rgb('879493');
const shaded = rgb('4d646e'),
  glass = rgb('6488a6'),
  glassDark = rgb('516d8b');
const red = rgb('a03442'),
  black = rgb('2b383e'),
  charcoal = rgb('3d474c');
const seatColors = ['a63f49', '913f48', 'ad4c52', '54535b', 'a74652'].map(rgb);
const frame = footballFrame(site);
const { p, xy } = frame;
const deck = site.externalGrade - site.fieldY;
const top = site.roofHeight;
const TAU = Math.PI * 2;
const apron = site.apron;
const shell = apron.map(([u, v]) => [u * 0.956, v * 0.956]);
const at = ([u, v], h) => p(u, h, v);
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const towards = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function cladding(out, level) {
  stadiumBand(out, 'concrete', frame, apron, -5.6, apron, deck + 1.44, plinth);
  stadiumBand(out, 'concrete', frame, apron, deck + 1.44, shell, deck + 1.44, plinth);
  stadiumBand(out, 'glass', frame, shell, deck + 1.44, shell, deck + 9.65, shaded);
  stadiumBand(out, 'frame', frame, shell, deck + 9.4, shell, deck + 10.02, slate);
  for (const [i, base] of shell.entries()) {
    const j = (i + 1) % shell.length,
      end = shell[j];
    const from = at(base, deck + 9.66),
      to = at(end, deck + 9.66);
    const cap = at(apron[i], site.eaves[i]),
      capNext = at(apron[j], site.eaves[j]);
    const window = (base[0] + end[0]) * 0.5 > 63;
    const accent = i % 5 === 1 ? pearl : i % 3 === 0 ? steel : silver;
    const x = i % 2 === 0 ? [from, to, capNext] : [from, to, cap];
    const y = i % 2 === 0 ? [from, capNext, cap] : [to, capNext, cap];
    tri(out, window ? 'glass' : 'wall', ...x, window ? glass : accent);
    tri(
      out,
      window && i % 3 === 1 ? 'glass' : 'frame',
      ...y,
      window && i % 3 === 1 ? glassDark : i % 3 === 0 ? pale : steelBlue,
    );
    if (level === 0) continue;
    const interior = (t) => [
      mix(site.center[0], t[0], 0.995),
      t[1],
      mix(site.center[1], t[2], 0.995),
    ];
    tri(out, window ? 'glass' : 'wall', ...x.map(interior).reverse(), window ? glassDark : plinth);
    tri(out, 'wall', ...y.map(interior).reverse(), steelBlue);
    const diagonal = i % 2 === 0 ? [from, capNext] : [to, cap];
    beam(out, 'frame', ...diagonal, level === 1 ? 0.36 : 0.51, 0.33, accent);
    if (!window || level < 2) continue;
    // Interpolate within each triangle so the glazing bars stay on its sloped face.
    const count = level === 2 ? 5 : 9;
    const lattice = (vertices) => {
      const [a, b, c] = vertices;
      const nudge = (pt) => [pt[0] + 0.16, pt[1], pt[2]];
      for (let k = 1; k < count; k++) {
        const t = k / count;
        beam(out, 'frame', nudge(towards(a, c, t)), nudge(towards(b, c, t)), 0.145, 0.16, silver);
        if (level === 3)
          beam(out, 'frame', nudge(towards(a, b, t)), nudge(towards(a, c, t)), 0.132, 0.14, silver);
      }
    };
    lattice(x);
    if (i % 3 === 1) lattice(y);
  }
  if (level < 2) return;
  for (const [i, a] of shell.entries()) {
    const b = shell[(i + 1) % shell.length],
      f = wallFace(xy(...a), xy(...b)),
      stride = level === 3 ? 6.14 : 9.29;
    const count = Math.max(1, Math.round(f.length / stride));
    const h = (y) => site.fieldY + y;
    for (let j = 0; j < count; j++) {
      const x = ((j + 0.5) * f.length) / count;
      fbox(
        out,
        'frame',
        f,
        x - 0.29,
        x + 0.29,
        h(deck + 0.77),
        h(deck + 9.44),
        -0.09,
        0.36,
        steelBlue,
      );
      if (level === 3 && j % 2 === 0)
        fbox(out, 'glass', f, x + 0.7, x + 2.7, h(deck + 1.51), h(deck + 4.68), 0.035, 0.16, glass);
    }
  }
}

function roof(out, mesh, level) {
  const angles = apron.map(([u, v]) => Math.atan2(v, u));
  const aperture = angles.map((a) => polar(45.8 + 2.02 * Math.cos(8 * (a + 0.21)), a));
  const shoulder = apron.map(([u, v], i) => {
    const inner = polar(69.8 + (i % 3) * 2.82, angles[i] - 0.11);
    return [mix(u, inner[0], 0.43), mix(v, inner[1], 0.43)];
  });
  for (let i = 0; i < apron.length; i++) {
    const j = (i + 1) % apron.length;
    const a = at(apron[i], site.eaves[i]),
      b = at(apron[j], site.eaves[j]);
    const c = at(shoulder[j], 75.8 + site.eaves[j] * 0.12),
      d = at(shoulder[i], 75.8 + site.eaves[i] * 0.12);
    const f = at(aperture[j], 86.21),
      e = at(aperture[i], 86.21);
    tri(out, 'roof', a, b, c, i % 3 === 1 ? steel : pearl);
    tri(out, 'roof', a, c, d, i % 2 === 1 ? silver : pale);
    tri(out, 'roof', d, c, f, i % 2 === 1 ? pale : silver);
    tri(out, 'roof', d, f, e, i % 3 === 0 ? pearl : pale);
    if (level > 0) {
      const drop = (pt) => [pt[0], pt[1] - 1.37, pt[2]];
      tri(out, 'roof', drop(c), drop(b), drop(a), slate);
      tri(out, 'roof', drop(d), drop(c), drop(a), slate);
      tri(out, 'roof', drop(f), drop(c), drop(d), steelBlue);
      tri(out, 'roof', drop(e), drop(f), drop(d), steelBlue);
    }
    if (level >= 2) {
      beam(out, 'frame', at(shoulder[i], 83.76), at(aperture[i], 85.47), 0.17, 0.16, steel);
      beam(out, 'frame', at(shoulder[i], 81.26), at(aperture[i], 83.49), 0.21, 0.24, steel);
    }
  }
  stadiumBand(out, 'frame', frame, aperture, 86.22, aperture, 84.31, steel);
  const height = (y) => site.fieldY + y;
  for (let i = 0; i < 8; i++) {
    const a = (-TAU * (i + 0.11)) / 8;
    const inner = polar(46.35, a),
      trailing = polar(58.8, a - 0.73);
    const broad = polar(79.5, a - 0.785),
      tip = polar(112.7, a - 0.468),
      heel = polar(86.25, a + 0.037);
    const plan = [inner, trailing, broad, tip, heel];
    const cap = top - 0.46 - (i % 4) * 0.38;
    extrude(
      mesh,
      'membrane',
      plan.map((x) => xy(...x)),
      height(cap - 1.57),
      height(cap),
      i % 3 === 0 ? pearl : lightMembrane,
    );
    if (level < 2) continue;
    const ribs = level === 3 ? 10 : 5;
    for (let j = 0; j < ribs; j++) {
      const t = (j + 0.32) / ribs;
      const start = towards(inner, trailing, t),
        end = towards(heel, tip, t);
      beam(out, 'frame', at(start, cap + 0.035), at(end, cap + 0.035), 0.107, 0.102, silver);
    }
    if (level === 3) {
      for (const k of [0.22, 0.67]) {
        const line = towards(heel, tip, k);
        beam(
          out,
          'frame',
          at(line, cap - 2.16),
          at(towards(inner, trailing, k), cap - 2.16),
          0.21,
          0.2,
          steel,
        );
      }
    }
  }
}

const lightMembrane = rgb('dde1dc');
function seating(out, level) {
  for (const tier of [
    { front: [67.1, 36.7, 11.5], back: [86.9, 59.8, 21.1], height: [1.3, 21.2], rows: 33 },
    { front: [89.0, 62.0, 21.8], back: [104.59, 80.67, 24.1], height: [26.3, 39.05], rows: 23 },
  ])
    spectatorTier(out, frame, tier, seatColors, level);
  for (const side of ['v-', 'v+', 'u-']) {
    const stand = standFrame(site, side);
    const end = side === 'u-';
    const span = end ? [-39, 45] : side === 'v-' ? [-64, 63] : [-72, 73];
    const depth = end ? [108.6, 127.3] : side === 'v-' ? [82.5, 95.7] : [82.7, 105.5];
    straightTier(out, stand, { span, depth, height: [44.1, 59.55], rows: 27 }, seatColors, level);
    if (level > 0) {
      const [a, b] = span;
      fbox(
        out,
        'concrete',
        stand.face,
        a,
        b,
        site.fieldY + 39.64,
        site.fieldY + 44.09,
        depth[0],
        depth[1],
        plinth,
        { bottom: true },
      );
      fbox(
        out,
        'concrete',
        stand.face,
        a,
        b,
        site.fieldY + 43.9,
        site.fieldY + 59.53,
        depth[1] - 0.48,
        depth[1] + 0.11,
        plinth,
      );
    }
  }
  if (level > 0) {
    const fascia = roundedStand([88.2, 61.4, 21.7], 3, 2);
    const upper = roundedStand([104.81, 81.05, 24.38], 3, 2);
    stadiumBand(out, 'concrete', frame, upper, 39.16, upper, 24.71, plinth);
    stadiumBand(out, 'concrete', frame, upper, 25.13, fascia, 25.13, plinth);
    stadiumBand(out, 'glass', frame, fascia, 25.3, fascia, 21.33, shaded);
    stadiumBand(out, 'glass', frame, fascia, 23.55, fascia, 22.64, red);
  }
  const hoop = Array.from({ length: [20, 32, 48, 64][level] }, (_, i) =>
    polar(56.9, (-i * TAU) / [20, 32, 48, 64][level]),
  );
  const outer = hoop.map(([u, v]) => [u * 1.068, v * 1.068]);
  stadiumBand(out, 'frame', frame, outer, 74.14, outer, 81.73, slate);
  stadiumBand(out, 'glass', frame, hoop, 81.73, hoop, 74.14, black);
  stadiumBand(out, 'frame', frame, outer, 74.15, hoop, 74.15, charcoal);
  if (level > 0) {
    const led = hoop.map(([u, v]) => [u * 0.998, v * 0.998]);
    stadiumBand(out, 'glass', frame, led, 76.44, led, 75.26, red);
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedAmericanFootballField(out, mesh, frame, site, level, red);
  seating(out, level);
  cladding(out, level);
  roof(out, mesh, level);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
