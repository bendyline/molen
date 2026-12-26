/** Convention hall at Pragati Maidan. Dimensions are in metres; y 0 is the plaza level. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fan,
  quad4,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { hall, rear, terrace } from './mapped-outlines.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.8, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'warm white roof deck',
    roughness: 0.83,
    metallic: 0,
  },
  skin: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'red cladding panels',
    roughness: 0.78,
    metallic: 0,
  },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.45, metallic: 0.3 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'opaque green-gray architectural glazing',
    roughness: 0.28,
    metallic: 0.24,
  },
};

const TINT = {
  bevel: rgb('c9745c'),
  fascia: rgb('b75a44'),
  seam: rgb('ab523e'),
  louvre: rgb('a14c39'),
  soffit: rgb('6d362b'),
  sand: rgb('cbb190'),
  sandDark: rgb('bda282'),
  paving: rgb('b3a999'),
  column: rgb('b9b2a4'),
  charcoal: rgb('4c4f51'),
  underside: rgb('3c3d3d'),
  letters: rgb('e6ddd0'),
  metal: rgb('5d6a68'),
  glass: rgb('56706c'),
  glassLight: rgb('6a857d'),
  glassDark: rgb('3b4d4c'),
  recess: rgb('2f3a3b'),
  roof: rgb('d9d3c6'),
};
const TAU = 2 * Math.PI;
const DECK = 5.1; // the raised terrace round the hall, as high as the mapped platform
const FOOT = -7;
const TOP = 31.5; // mapped height of the hall
const REAR = 24.5; // mapped height of the part behind it
const EDGE = 28.8; // widest line of the shell
const BELT = 16; // lower edge of the red belt
const CEILING = 14.2; // dark ceiling over the columns
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (x) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

// The hall's plan is the ellipse through the extents of the mapped part, way 1248079204.
const PLAN = {
  x: (hall.maxX + hall.minX) / 2,
  z: (hall.maxZ + hall.minZ) / 2,
  rx: (hall.maxX - hall.minX) / 2,
  rz: (hall.maxZ - hall.minZ) / 2,
};
/** Point `inset` metres inside the hall's edge, at the angle `t` from the front (+Z). */
const at = (t, y, inset) => [
  PLAN.x + (PLAN.rx - inset) * Math.sin(t),
  y,
  PLAN.z + (PLAN.rz - inset) * Math.cos(t),
];
/** The shell leans in below its widest line and folds back above it. */
const lean = (y) => (y > EDGE ? (y - EDGE) * 0.95 : ((EDGE - y) * 2.8) / (EDGE - BELT));
const fromFront = (t) => Math.abs(Math.atan2(Math.sin(t), Math.cos(t)));

// Glass bands: tall over the front, narrower towards the back, closed where the rear part joins.
const CLOSED = 2.42;
function bands(t) {
  const a = fromFront(t);
  const back = smooth((a - 0.7) / 1.6);
  const high = [mix(22.3, 21.7, back), mix(27.3, 24.1, back)];
  const strip = mix(0.9, 0.7, back);
  const shut = smooth((a - 0.9) / 0.95);
  const low = [mix(18.7, high[0] - strip - 0.02, shut), high[0] - strip];
  return { a, high, low };
}

function band(out, slot, t0, t1, lower, upper, tint) {
  quad4(out, slot, lower(t0), lower(t1), upper(t1), upper(t0), tint);
}

function shell(out, detail) {
  const n = [18, 36, 72, 96][detail];
  const surface = (y) => (t) => at(t, typeof y === 'function' ? y(t) : y, lean(typeof y === 'function' ? y(t) : y));
  const recessed = (y, depth) => (t) => at(t, y(t), lean(y(t)) + depth);
  for (let i = 0; i < n; i++) {
    const t0 = (TAU * (i - 0.5)) / n;
    const t1 = (TAU * (i + 0.5)) / n;
    const middle = (t0 + t1) / 2;
    const { a } = bands(middle);
    const glazed = a < CLOSED;
    const highTop = (t) => bands(t).high[1];
    const highLow = (t) => bands(t).high[0];
    const lowTop = (t) => bands(t).low[1];
    const lowLow = (t) => bands(t).low[0];
    const tint = detail > 1 && i % 2 ? TINT.seam : TINT.fascia;
    band(out, 'skin', t0, t1, surface(EDGE), surface(TOP), TINT.bevel);
    if (!glazed) {
      band(out, 'skin', t0, t1, surface(BELT), surface(EDGE), tint);
    } else {
      band(out, 'skin', t0, t1, surface(highTop), surface(EDGE), tint);
      const pane = detail > 1 ? [TINT.glass, TINT.glassLight, TINT.glass, TINT.glassDark][i % 4] : TINT.glass;
      const recess = 0.55;
      band(out, 'glass', t0, t1, recessed(highLow, recess), recessed(highTop, recess), pane);
      if (detail > 0) {
        band(out, 'skin', t0, t1, recessed(highTop, recess), surface(highTop), TINT.soffit);
        band(out, 'skin', t0, t1, surface(highLow), recessed(highLow, recess), TINT.bevel);
      }
      const second = bands(middle).low[1] - bands(middle).low[0] > 0.25;
      if (second) {
        band(out, 'skin', t0, t1, surface(lowTop), surface(highLow), TINT.louvre);
        band(out, 'glass', t0, t1, recessed(lowLow, 0.9), recessed(lowTop, 0.9), TINT.glassDark);
        if (detail > 0) {
          band(out, 'skin', t0, t1, recessed(lowTop, 0.9), surface(lowTop), TINT.soffit);
          band(out, 'skin', t0, t1, surface(lowLow), recessed(lowLow, 0.9), TINT.bevel);
        }
        band(out, 'skin', t0, t1, surface(BELT), surface(lowLow), tint);
      } else band(out, 'skin', t0, t1, surface(BELT), surface(highLow), tint);
      if (detail > 0 && a > 0.72)
        // Two thin louvres run through the glass from the sides to the back.
        for (const share of [0.34, 0.68]) {
          const y = (t) => mix(highLow(t), highTop(t), share);
          const low = (t) => y(t) - 0.17;
          const high = (t) => y(t) + 0.17;
          band(out, 'skin', t0, t1, surface(low), surface(high), TINT.fascia);
          band(out, 'skin', t0, t1, surface(high), recessed(high, 0.55), TINT.bevel);
          band(out, 'skin', t0, t1, recessed(low, 0.55), surface(low), TINT.soffit);
        }
      if (detail > 1) {
        beam(out, 'metal', recessed(highLow, 0.5)(t0), recessed(highTop, 0.5)(t0), 0.12, 0.1, TINT.metal);
        if (a < 0.72 && detail > 2)
          for (const share of [0.33, 0.67]) {
            const y = (t) => mix(highLow(t), highTop(t), share);
            beam(out, 'metal', recessed(y, 0.5)(t0), recessed(y, 0.5)(t1), 0.08, 0.08, TINT.metal);
          }
      }
    }
    // Under the belt the shell curls in as a flight of red louvres to the dark ceiling.
    const steps = [2, 3, 6, 6][detail];
    const inset = (k) => mix(2.8, 12, k / steps);
    const height = (k) => mix(BELT, CEILING, k / steps);
    for (let k = 0; k < steps; k++) {
      const y = height(k);
      const next = height(k + 1);
      const p = (h, d) => (t) => at(t, h, d);
      band(out, 'skin', t0, t1, p(y, inset(k + 1)), p(y, inset(k)), TINT.soffit);
      band(out, 'skin', t0, t1, p(next, inset(k + 1)), p(y, inset(k + 1)), TINT.louvre);
    }
    band(out, 'skin', t0, t1, (t) => at(t, CEILING, 21), (t) => at(t, CEILING, 12), TINT.soffit);
    // Roof deck behind the folded edge.
    fan(out, 'roof', [at(t0, TOP - 0.25, 3.1), at(t1, TOP - 0.25, 3.1), [PLAN.x, TOP - 0.25, PLAN.z]], TINT.roof);
    band(out, 'skin', t0, t1, surface(TOP), (t) => at(t, TOP - 0.25, 3.1), TINT.bevel);
  }
}

function entranceLevel(out, detail) {
  // Recessed glass drum under the shell with the edge of an upper floor.
  const n = [16, 28, 48, 64][detail];
  const wall = (y) => (t) => at(t, y, 19);
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [(TAU * i) / n, (TAU * (i + 1)) / n];
    band(out, 'glass', t0, t1, wall(DECK - 0.2), wall(10), detail > 1 && i % 3 === 0 ? TINT.glassDark : TINT.recess);
    band(out, 'skin', t0, t1, wall(10), wall(11.1), TINT.louvre);
    band(out, 'glass', t0, t1, wall(11.1), wall(CEILING), TINT.recess);
    if (detail > 2) beam(out, 'metal', at(t0, DECK, 18.95), at(t0, 10, 18.95), 0.14, 0.12, TINT.metal);
  }
  // Raked columns in pairs that open upwards.
  const pairs = [14, 28, 28, 28][detail];
  for (let i = 0; i < pairs; i++) {
    const t = (TAU * (i + 0.5)) / pairs;
    if (fromFront(t) > 2.55) continue; // the rear part stands there
    const step = 1 / (PLAN.rx * 0.5 + PLAN.rz * 0.5 - 13);
    for (const side of [-1, 1])
      beam(
        out,
        'concrete',
        at(t + side * 1.0 * step, DECK - 0.4, 13.5),
        at(t + side * 2.6 * step, CEILING + 0.4, 10.6),
        1.15,
        0.75,
        TINT.column,
      );
  }
}

/** Charcoal canopy along the terrace, the ring that is mapped round the hall. */
const turn = ([x, z]) => Math.atan2(x - PLAN.x, z - PLAN.z);
function ringCanopy(out, detail) {
  const [low, high] = [8.9, 10.1];
  // Over the arrival it stands alone; gaps on both sides leave the raked columns in the open.
  const ends = [
    [-29, 72.8],
    [29, 74.63],
  ];
  const line = [...terrace, ...ends].sort((a, b) => turn(a) - turn(b));
  const outer = line.filter(
    (q, i) => detail > 0 || i % 3 === 0 || i === line.length - 1 || ends.includes(q),
  );
  const open = (i) =>
    outer[i][1] + outer[i + 1][1] > 118 && Math.abs(outer[i][0] + outer[i + 1][0]) > 58;
  const inner = outer.map(([x, z]) => {
    const t = Math.atan2((x - PLAN.x) / PLAN.rx, (z - PLAN.z) / PLAN.rz);
    const [px, , pz] = at(t, 0, 6.5);
    return [px, pz];
  });
  for (let i = 0; i + 1 < outer.length; i++) {
    if (open(i)) continue;
    const [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]];
    const p = ([x, z], y) => [x, y, z];
    quad4(out, 'metal', p(a, high), p(b, high), p(c, high), p(d, high), TINT.charcoal);
    quad4(out, 'metal', p(d, low), p(c, low), p(b, low + 0.5), p(a, low + 0.5), TINT.underside);
    quad4(out, 'metal', p(a, low + 0.5), p(b, low + 0.5), p(b, high), p(a, high), TINT.charcoal);
    quad4(out, 'metal', p(c, low), p(d, low), p(d, high), p(c, high), TINT.charcoal);
    if (detail > 1) {
      // Ribs under the canopy.
      beam(out, 'metal', p(d, low - 0.05), p(a, low + 0.42), 0.16, 0.2, TINT.charcoal);
    }
  }
  if (detail === 0) return;
  // Pale raked posts stand back from the outer edge.
  for (let i = 0; i + 1 < outer.length; i++) {
    if (open(i)) continue;
    const length = Math.hypot(outer[i + 1][0] - outer[i][0], outer[i + 1][1] - outer[i][1]);
    const count = Math.max(1, Math.round(length / (detail > 1 ? 5.4 : 10.8)));
    for (let k = 0; k < count; k++) {
      const u = (k + 0.5) / count;
      const edge = [mix(outer[i][0], outer[i + 1][0], u), mix(outer[i][1], outer[i + 1][1], u)];
      const core = [mix(inner[i][0], inner[i + 1][0], u), mix(inner[i][1], inner[i + 1][1], u)];
      const foot = [mix(edge[0], core[0], 0.1), mix(edge[1], core[1], 0.1)];
      const head = [mix(edge[0], core[0], 0.2), mix(edge[1], core[1], 0.2)];
      beam(out, 'concrete', [foot[0], DECK - 0.3, foot[1]], [head[0], low + 0.5, head[1]], 0.62, 0.36, TINT.sand);
    }
  }
}

function terraceDeck(out) {
  // Sandstone-faced terrace; its rim follows the mapped ring and the rear part.
  const same = (a) => (b) => a[0] === b[0] && a[1] === b[1];
  const joints = [rear.findIndex(same(terrace.at(-1))), rear.findIndex(same(terrace[0]))];
  const ring = [...terrace, ...rear.slice(joints[0] + 1, joints[1])];
  const center = [PLAN.x, PLAN.z - 12];
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    fan(out, 'concrete', [[a[0], DECK, a[1]], [b[0], DECK, b[1]], [center[0], DECK, center[1]]], TINT.paving);
    quad4(out, 'stone', [a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], DECK, b[1]], [a[0], DECK, a[1]], TINT.sand);
  }
}

/** The lower rear part: a plain sandstone drum on its mapped outline. */
function rearPart(out, detail) {
  const step = detail === 0 ? 3 : 1;
  const ring = rear.filter((_, i) => i % step === 0 || i === rear.length - 1);
  const p = ([x, z], y) => [x, y, z];
  const center = [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length];
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    const courses = detail > 1 ? [DECK, 11.4, 17.8, REAR] : [DECK, REAR];
    for (let k = 0; k + 1 < courses.length; k++)
      quad4(out, 'stone', p(a, courses[k]), p(b, courses[k]), p(b, courses[k + 1]), p(a, courses[k + 1]), k % 2 ? TINT.sandDark : TINT.sand);
    fan(out, 'roof', [p(a, REAR - 0.5), p(b, REAR - 0.5), p(center, REAR - 0.5)], TINT.roof);
    const inset = (q) => [mix(q[0], center[0], 0.014), mix(q[1], center[1], 0.014)];
    quad4(out, 'stone', p(a, REAR), p(b, REAR), p(inset(b), REAR), p(inset(a), REAR), TINT.sandDark);
    if (detail > 0)
      quad4(out, 'stone', p(inset(b), REAR - 0.5), p(inset(a), REAR - 0.5), p(inset(a), REAR), p(inset(b), REAR), TINT.sandDark);
  }
  // The roof between the drum and the shell.
  const [first, last] = [ring[0], ring.at(-1)];
  const back = [[last[0], last[1]], [first[0], first[1]], center];
  fan(out, 'roof', back.map((q) => p(q, REAR - 0.5)), TINT.roof);
}

const GLYPHS = {
  A: ['0,0 .5,1', '.5,1 1,0', '.2,.38 .8,.38'],
  B: ['0,0 0,1', '0,1 .8,.92', '.8,.92 .8,.6', '.8,.6 0,.52', '.8,.6 1,.3', '1,.3 .8,.02', '.8,.02 0,0'],
  D: ['0,0 0,1', '0,1 .7,.95', '.7,.95 1,.6', '1,.6 1,.4', '1,.4 .7,.05', '.7,.05 0,0'],
  H: ['0,0 0,1', '1,0 1,1', '0,.5 1,.5'],
  M: ['0,0 0,1', '0,1 .5,.3', '.5,.3 1,1', '1,1 1,0'],
  N: ['0,0 0,1', '0,1 1,0', '1,0 1,1'],
  P: ['0,0 0,1', '0,1 .85,.95', '.85,.95 .85,.5', '.85,.5 0,.45'],
  R: ['0,0 0,1', '0,1 .85,.95', '.85,.95 .85,.5', '.85,.5 0,.45', '.4,.47 1,0'],
  T: ['.5,0 .5,1', '0,1 1,1'],
};
function lettering(out) {
  // BHARAT MANDAPAM on the belt, a little to the right of the middle.
  const [width, gap, y0, height] = [0.95, 0.45, 16.75, 1.35];
  let s = 0.5;
  for (const letter of 'BHARAT MANDAPAM') {
    for (const stroke of GLYPHS[letter] ?? []) {
      const [a, b] = stroke.split(' ').map((q) => {
        const [u, v] = q.split(',').map(Number);
        const y = y0 + v * height;
        return at((s + u * width) / (PLAN.rx - 2), y, lean(y) - 0.09);
      });
      beam(out, 'skin', a, b, 0.17, 0.1, TINT.letters);
    }
    s += width + gap;
  }
}

export function buildMandapam(out, detail = 3) {
  terraceDeck(out);
  rearPart(out, detail);
  shell(out, detail);
  entranceLevel(out, detail);
  ringCanopy(out, detail);
  if (detail > 1) lettering(out);
}

export const buildSkyline = outward((out) => buildMandapam(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildMandapam(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => buildMandapam(out, 2));
export const buildCloseup = outward((out) => buildMandapam(out, 3));
