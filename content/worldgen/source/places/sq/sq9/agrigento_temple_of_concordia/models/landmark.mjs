/** Present-day roofless peripteral Temple of Concordia, Sicily. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.92),
  weathered: surface('wall', 'stone_limestone_weathered', 0.97),
};
const color = palette({
  ashlar: 'c2a372',
  honey: 'd2b685',
  pale: 'd9bf91',
  weathered: 'aa9676',
  altar: 'b4a484',
  inset: 'b99e72',
  repair: 'c5b28f',
});
const p = (x, y, z) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const stepTop = 1.48;
const shaftTop = 7.7;
const capitalTop = 8.22;
const architraveTop = 8.94;
const friezeTop = 9.69;
const corniceTop = 10.04;
const cornerX = 18.36;
const cornerZ = 7.1;

function box(out, slot, x0, y0, z0, x1, y1, z1, tint) {
  const ring = (y) => [p(x0, y, z0), p(x0, y, z1), p(x1, y, z1), p(x1, y, z0)];
  loft(out, slot, [ring(y0), ring(y1)], tint);
}

function platform(out, tier) {
  const outerX = site.length * 0.5 - 0.06;
  const outerZ = site.width * 0.5 - 0.06;
  box(out, 'weathered', -outerX, -2.04, -outerZ, outerX, 0.15, outerZ, color.weathered);
  const steps = [
    [0.37, 0.29, 0.14, 0.5],
    [0.77, 0.61, 0.49, 0.8],
    [1.15, 0.98, 0.79, 1.13],
    [outerX - site.stylobateLength * 0.5, outerZ - site.stylobateWidth * 0.5, 1.12, stepTop],
  ];
  for (const [i, [ox, oz, lo, hi]] of steps.entries()) {
    const x = outerX - ox,
      z = outerZ - oz;
    box(
      out,
      i === 0 ? 'weathered' : 'dressed',
      -x,
      lo,
      -z,
      x,
      hi,
      z,
      [color.ashlar, color.ashlar, color.honey, color.honey][i],
    );
    if (tier < 2) continue;
    // Slightly inset joints, colored in the same range as the masonry.
    for (let k = -10; k < 11; k++) {
      const a = (k + (i % 2) * 0.46) * 1.85;
      if (Math.abs(a) > x - 0.2) continue;
      for (const sign of [-1, 1]) {
        const edge = sign * z;
        box(
          out,
          'dressed',
          a,
          lo + 0.014,
          edge - 0.005,
          a + 0.014,
          hi - 0.009,
          edge + 0.005,
          color.inset,
        );
      }
    }
  }
  if (tier < 2) return;
  // Exposed ashlar on the lower exterior has the strongest pitting and irregular joints.
  for (const sign of [-1, 1]) {
    for (let k = -8; k <= 8; k++) {
      const a = k * 2.32,
        joint = 0.04 + ((k + 12) % 4) * 0.028;
      const x0 = a - 1.13,
        x1 = a + 1.17 - joint,
        edge = sign * (outerZ - 0.055);
      const y0 = -1.58 + ((k + 10) % 3) * 0.11;
      const y1 = -0.07 + ((k + 11) % 4) * 0.039;
      const tint = (k + 10) % 4 === 0 ? color.ashlar : color.weathered;
      const z0 = Math.min(edge, edge + sign * 0.073),
        z1 = Math.max(edge, edge + sign * 0.073);
      box(out, 'weathered', x0, y0, z0, x1, y1, z1, tint);
    }
  }
}

function column(out, tier, x, z, seed, porch = false) {
  const segments = [6, 8, 40, 60][tier];
  const fluted = tier >= 2;
  const tint = color.ashlar.map((c, i) => mix(c, color.honey[i], 0.39 + (seed % 7) * 0.055));
  const radius = porch ? 0.79 : 0.945;
  const ring = (y, r, count, flute) =>
    Array.from({ length: count }, (_, i) => {
      const a = (2 * Math.PI * i) / count;
      const r2 = radius * r * (flute && i % (count / 20) !== 0 ? 0.918 : 1);
      return p(x + Math.sin(a) * r2, y, z + Math.cos(a) * r2);
    });
  const profile = [
    [stepTop, 1],
    [tier === 0 ? capitalTop : shaftTop, 0.777],
  ];
  if (tier > 0) profile.splice(1, 0, [3.8, 0.947]);
  if (tier === 3)
    profile.splice(
      1,
      1,
      [3.11, 0.962],
      [3.125, 0.946],
      [3.147, 0.962],
      [4.57, 0.917],
      [4.584, 0.901],
      [4.605, 0.916],
      [6.235, 0.845],
      [6.25, 0.829],
      [6.271, 0.843],
    );
  loft(
    out,
    'dressed',
    profile.map(([y, r]) => ring(y, r, segments, fluted)),
    tint,
    { cap: false },
  );
  if (tier === 0) return;
  const shape = [
    [shaftTop - 0.019, 0.777],
    [shaftTop + 0.315, 1.005],
  ];
  if (tier > 1) shape.splice(1, 0, [shaftTop + 0.19, 0.856]);
  loft(
    out,
    'dressed',
    shape.map(([y, r]) => ring(y, r, tier === 3 ? 22 : tier === 2 ? 12 : 8, false)),
    color.honey,
    { cap: false },
  );
  const a = radius * 1.08;
  box(out, 'dressed', x - a, capitalTop - 0.205, z - a, x + a, capitalTop, z + a, color.pale);
}

function peristyle(out, tier) {
  const axes = (half, bays, corner) =>
    Array.from({ length: bays + 1 }, (_, i) => {
      if (i === 0) return -half;
      if (i === bays) return half;
      return mix(-half + corner, half - corner, (i - 1) / (bays - 2));
    });
  const lungo = axes(cornerX, 12, 2.92),
    ends = axes(cornerZ, 5, 2.72);
  lungo.forEach((x, i) => {
    column(out, tier, x, -cornerZ, i);
    column(out, tier, x, cornerZ, i + 13);
  });
  ends.slice(1, -1).forEach((z, i) => {
    column(out, tier, -cornerX, z, i + 26);
    column(out, tier, cornerX, z, i + 30);
  });
  const beams = [
    [capitalTop, architraveTop, 1.91, color.honey],
    [architraveTop, friezeTop, 1.89, color.ashlar],
    [friezeTop, corniceTop, 2.31, color.pale],
  ];
  for (const [y0, y1, w, tint] of beams) {
    for (const z of [-cornerZ, cornerZ])
      box(
        out,
        'dressed',
        -cornerX - w * 0.5,
        y0,
        z - w * 0.5,
        cornerX + w * 0.5,
        y1,
        z + w * 0.5,
        tint,
      );
    for (const x of [-cornerX, cornerX])
      box(
        out,
        'dressed',
        x - w * 0.5,
        y0,
        -cornerZ + w * 0.5,
        x + w * 0.5,
        y1,
        cornerZ - w * 0.5,
        tint,
      );
  }
  if (tier === 0) return;
  const triglyphs = (axis) =>
    tier === 1 ? axis : axis.flatMap((v, i) => (i === 0 ? [v] : [(axis[i - 1] + v) * 0.5, v]));
  for (const z of [-cornerZ, cornerZ]) {
    const edge = z + Math.sign(z) * 0.949;
    for (const x of triglyphs(lungo)) {
      if (Math.abs(x) > cornerX - 0.2) continue;
      for (const offset of tier >= 2 ? [-0.19, 0, 0.19] : [0]) {
        const width = tier >= 2 ? 0.12 : 0.43;
        box(
          out,
          'dressed',
          x + offset - width / 2,
          architraveTop + 0.043,
          edge - 0.03,
          x + offset + width / 2,
          friezeTop - 0.035,
          edge + 0.03,
          color.pale,
        );
      }
    }
  }
  for (const x of [-cornerX, cornerX]) {
    const edge = x + Math.sign(x) * 0.949;
    for (const z of triglyphs(ends)) {
      for (const offset of tier >= 2 ? [-0.19, 0, 0.19] : [0]) {
        const width = tier >= 2 ? 0.12 : 0.43;
        box(
          out,
          'dressed',
          edge - 0.03,
          architraveTop + 0.043,
          z + offset - width / 2,
          edge + 0.03,
          friezeTop - 0.035,
          z + offset + width / 2,
          color.pale,
        );
      }
    }
  }
}

function gables(out, tier) {
  for (const sign of [-1, 1]) {
    const outer = sign * (cornerX + 1.06),
      inner = outer - sign * 1.43;
    const half = cornerZ + 1.03,
      peak = 12.17,
      foot = corniceTop - 0.005;
    const normal = [site.east[0] * sign, 0, site.east[1] * sign];
    const section = (x, edge, high) => [p(x, foot, -edge), p(x, high, 0.05), p(x, foot, edge)];
    const a = section(outer, half, peak),
      b = section(inner, half, peak);
    face(out, 'dressed', a, normal, color.ashlar);
    face(
      out,
      'dressed',
      b,
      normal.map((v) => -v),
      color.weathered,
    );
    for (const i of [0, 1]) {
      const j = i + 1;
      face(out, 'dressed', [a[i], b[i], b[j], a[j]], [0, 1, 0], color.honey);
      const m = i === 0 ? -1 : 1;
      const from = m * half,
        to = 0.05;
      const u = outer + sign * 0.19,
        v = inner - sign * 0.18;
      const points = [
        p(u, foot + 0.04, from),
        p(u, peak + 0.16, to),
        p(v, peak + 0.16, to),
        p(v, foot + 0.04, from),
      ];
      face(out, 'dressed', points, [0, 1, 0], color.pale);
      if (tier >= 1) {
        const lip = [points[0], p(u, foot - 0.22, from), p(u, peak - 0.1, to), points[1]];
        face(out, 'dressed', lip, normal, color.honey);
      }
    }
  }
}

function wallPrism(out, outline, z, thickness, tint) {
  const front = outline.map(([x, y]) => p(x, y, z + thickness * 0.5));
  const back = outline.map(([x, y]) => p(x, y, z - thickness * 0.5));
  const normal = [site.south[0], 0, site.south[1]];
  face(out, 'weathered', front, normal, tint);
  face(
    out,
    'weathered',
    back,
    normal.map((v) => -v),
    tint,
  );
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    const [a, b] = outline[i],
      [c, d] = outline[j];
    const gradient = [site.east[0] * (d - b), a - c, site.east[1] * (d - b)];
    face(out, 'weathered', [front[i], back[i], back[j], front[j]], gradient, tint);
  }
}

function cella(out, tier) {
  const left = -14.18,
    right = 14.18,
    base = stepTop,
    longWall = 4.15,
    width = 1.14;
  const start = -10.82,
    step = 3.55,
    archWidth = 2.62,
    top = 8.46;
  for (const z of [-longWall, longWall]) {
    const lo = z - width * 0.5,
      hi = z + width * 0.5;
    if (tier === 0) {
      box(out, 'weathered', left, base, lo, right, 8.18, hi, color.ashlar);
      continue;
    }
    box(out, 'weathered', left, base, lo, start - archWidth * 0.5, 7.87, hi, color.weathered);
    let previous = start - archWidth * 0.5;
    for (let i = 0; i < 6; i++) {
      const cx = start + i * step;
      const a = cx - archWidth * 0.5,
        b = cx + archWidth * 0.5;
      if (i > 0)
        box(out, 'weathered', previous, base, lo, a, top - 0.105 * (i % 3), hi, color.ashlar);
      const segments = [0, 4, 8, 12][tier];
      const spring = 4.1,
        rise = 1.34;
      for (let k = 0; k < segments; k++) {
        const from = a + (archWidth * k) / segments,
          to = a + (archWidth * (k + 1)) / segments;
        const curve = (x) =>
          spring + rise * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / (archWidth * 0.5), 2)));
        wallPrism(
          out,
          [
            [from, curve(from)],
            [to, curve(to)],
            [to, top - 0.105 * (i % 3)],
            [from, top - 0.105 * (i % 3)],
          ],
          z,
          width,
          k % 3 === 0 ? color.repair : color.ashlar,
        );
      }
      previous = b;
    }
    box(out, 'weathered', previous, base, lo, right, 8.08, hi, color.weathered);
  }
  // The east crosswall retains tall flanking blocks and a clear axial doorway.
  box(out, 'weathered', 9.18, base, -3.61, 11.05, 8.7, -1.39, color.ashlar);
  box(out, 'weathered', 9.18, base, 1.39, 11.05, 8.7, 3.61, color.ashlar);
  box(out, 'weathered', 9.18, 5.63, -1.4, 11.05, 8.16, 1.4, color.ashlar);
  for (const x of [-13.01, 13.01]) {
    column(out, tier, x, -1.54, 5, true);
    column(out, tier, x, 1.54, 6, true);
    box(out, 'dressed', x - 0.94, capitalTop, -4.69, x + 0.94, 8.94, 4.69, color.honey);
  }
  box(out, 'weathered', -13.67, stepTop - 0.02, -3.54, 13.65, stepTop + 0.12, 3.54, color.altar);
}

function build(out, tier) {
  platform(out, tier);
  peristyle(out, tier);
  gables(out, tier);
  cella(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
