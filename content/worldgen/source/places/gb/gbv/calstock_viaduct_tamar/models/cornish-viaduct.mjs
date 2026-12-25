import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { cornishViaductGeometry } from '../../../../../structure-catalog/cornish-viaduct-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

const { bridge } = site;
const { start, opening, bases, crownBelowDeck } = bridge.northAbutment;

// The twelve large arches come from the shared recipe, over the mapped line up to their abutment.
const marks = [0];
for (let i = 1; i < bridge.path.length; i++) {
  const [a, b] = [bridge.path[i - 1], bridge.path[i]];
  marks.push(marks[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
}
const [from, to] = bridge.path.slice(-2);
const [before, length] = marks.slice(-2);
const share = (start - before) / (length - before);
const joint = from.map((v, i) => v + (to[i] - v) * share);
const grade = (s) => bridge.grade[0] + ((bridge.grade[1] - bridge.grade[0]) * s) / length;
const arches = cornishViaductGeometry({
  ...bridge,
  path: [...bridge.path.slice(0, -1), joint],
  grade: [bridge.grade[0], grade(start)],
});

const granite = rgb('a69f8d');
const cut = rgb('b8ad9c');
const rail = rgb('817e74');
const wood = rgb('6d5d49');

/** The Calstock abutment, with a small arch over Sand Lane. */
function northAbutment(out, level) {
  const f = facade(joint, [to[0] - from[0], to[1] - from[1]]);
  const end = length - start;
  const [u0, u1] = opening.map((s) => s - start);
  const deck = grade((start + length) / 2);
  const w = bridge.width / 2;
  const slab = deck - bridge.crownDepth - 0.1;
  const box = (slot, a, b, y0, y1, d0, d1, tint, bottom = false) =>
    fbox(out, slot, f, a, b, y0, y1, d0, d1, tint, { bottom });
  box('stone', 0, end, slab, deck - 0.035, -w, w, granite, true);
  for (const side of [-1, 1]) {
    const [d0, d1] = side < 0 ? [-w, -w + 0.4] : [w - 0.4, w];
    box('stone', 0, end, deck - 0.035, deck + 0.735, d0, d1, cut);
  }
  box('stone', 0, u0, bases[0], slab, -w, w, granite);
  box('stone', u1, end, bases[1], slab, -w, w, granite);
  const half = (u1 - u0) / 2;
  const spring = deck - crownBelowDeck - half;
  const arch = roundArch(half, [6, 8, 12, 18][level]).map(([x, y]) => [
    (u0 + u1) / 2 + x,
    spring + y,
  ]);
  for (let i = 1; i < arch.length; i++) {
    const [[a, y0], [b, y1]] = [arch[i - 1], arch[i]];
    quad4(out, 'stone', f.P(a, y0, w), f.P(b, y1, w), f.P(b, slab, w), f.P(a, slab, w), granite);
    quad4(
      out,
      'stone',
      f.P(b, y1, -w),
      f.P(a, y0, -w),
      f.P(a, slab, -w),
      f.P(b, slab, -w),
      granite,
    );
    quad4(out, 'stone', f.P(b, y1, w), f.P(a, y0, w), f.P(a, y0, -w), f.P(b, y1, -w), granite);
    if (level < 2) continue;
    // Ring of cut blocks around the opening, on both faces.
    const c = (u0 + u1) / 2;
    const out45 = ([x, y]) => [c + (x - c) * 1.14, spring + (y - spring) * 1.14];
    const [p, q] = [out45(arch[i - 1]), out45(arch[i])];
    const d = w + 0.035;
    const tint = i % 4 ? cut : granite;
    quad4(out, 'stone', f.P(a, y0, d), f.P(b, y1, d), f.P(...q, d), f.P(...p, d), tint);
    quad4(out, 'stone', f.P(b, y1, -d), f.P(a, y0, -d), f.P(...p, -d), f.P(...q, -d), tint);
  }
  if (level === 0) return;
  for (const z of bridge.railways) {
    for (const side of [-1, 1])
      beamPath(
        out,
        'metal',
        [f.P(0, deck + 0.145, z + side * 0.718), f.P(end, deck + 0.145, z + side * 0.718)],
        0.09,
        0.12,
        rail,
      );
    if (level < 2) continue;
    for (let u = 0.6; u < end - 0.4; u += level === 2 ? 2.12 : 1.08)
      box('sleeper', u - 0.12, u + 0.12, deck - 0.01, deck + 0.06, z - 1.08, z + 1.08, wood);
  }
}

const frameAt = (s) => {
  const at = (q) => {
    const i = Math.max(
      1,
      marks.findIndex((mark) => mark >= q),
    );
    const t = (q - marks[i - 1]) / (marks[i] - marks[i - 1]);
    return bridge.path[i - 1].map((v, k) => v + (bridge.path[i][k] - v) * t);
  };
  const [a, b] = [at(s - 0.65), at(s + 0.65)];
  return facade(at(s), [b[0] - a[0], b[1] - a[1]]);
};

/** A block with a sloped top edge around a pier. */
function plinth(out, f, u, d, y0, y1, tint) {
  const slope = 0.28;
  fbox(out, 'stone', f, -u, u, y0, y1 - slope, -d, d, tint);
  const ring = (p, q, y) => [f.P(-p, y, q), f.P(p, y, q), f.P(p, y, -q), f.P(-p, y, -q)];
  const [low, high] = [ring(u, d, y1 - slope), ring(u - slope, d - slope, y1)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'stone', low[i], low[j], high[j], high[i], tint);
  }
}

/** Stepped rectangular bases, and a corbelled refuge in the parapet of every second pier. */
function pierDetails(out, level) {
  if (level === 0) return;
  const { river, baseTop, refuges } = bridge.piers;
  const w = bridge.width / 2;
  bridge.pierMarks.slice(1, -1).forEach((s, i) => {
    const f = frameAt(s);
    const low = bridge.pierBases[i + 1];
    const top = grade(s) - bridge.arcRise - bridge.crownDepth;
    const grow = Math.min((top - low) * 0.048, 1.22);
    // Half length and half width of the tapered pier at height y, as in the shared recipe.
    const shaft = (y) => {
      const k = (grow * (top - y)) / (top - low);
      return [bridge.pier / 2 + k * 0.68, w + 0.17 + k];
    };
    if (river.includes(s)) {
      const [u, d] = shaft(baseTop);
      plinth(out, f, u + 0.32, d + 0.32, baseTop - 1.7, baseTop, cut);
      plinth(out, f, u + 0.55, d + 0.55, low, baseTop - 1.4, granite);
    } else {
      const [u, d] = shaft(low + 1.9);
      plinth(out, f, u + 0.32, d + 0.32, low, low + 1.9, granite);
    }
    if (!refuges.includes(s)) return;
    const deck = grade(s);
    for (const side of [-1, 1]) {
      const box = (u, y0, y1, reach) => {
        const [d0, d1] = [side * (w - 0.05), side * (w + reach)].sort((a, b) => a - b);
        fbox(out, 'stone', f, -u, u, y0, y1, d0, d1, cut, { bottom: true });
      };
      box(0.95, deck - 0.35, deck + 0.8, 0.55);
      if (level < 2) continue;
      box(0.75, deck - 0.8, deck - 0.35, 0.4);
      box(0.55, deck - 1.25, deck - 0.8, 0.22);
    }
  });
}

/** The line bends inside the pier before Lower Kelly's arch: a core closes the slit at the bend. */
function bendCore(out) {
  const at = bridge.path.at(-2);
  const f = facade(at, [to[0] - bridge.path.at(-3)[0], to[1] - bridge.path.at(-3)[1]]);
  const deck = grade(before);
  const w = bridge.width / 2 - 0.05;
  const low = deck - bridge.arcRise - bridge.crownDepth;
  fbox(out, 'stone', f, -0.42, 0.7, low, deck - bridge.crownDepth, -w, w, granite);
}

const withAbutment = (build, level) => (out) => {
  build(out);
  bendCore(out);
  pierDetails(out, level);
  northAbutment(out, level);
};
export const { surfaces } = arches;
export const buildSkyline = withAbutment(arches.buildSkyline, 0);
export const buildDistrict = withAbutment(arches.buildDistrict, 1);
export const buildStreet = withAbutment(arches.buildStreet, 2);
export const buildCloseup = withAbutment(arches.buildCloseup, 3);
export const buildMaster = buildCloseup;
