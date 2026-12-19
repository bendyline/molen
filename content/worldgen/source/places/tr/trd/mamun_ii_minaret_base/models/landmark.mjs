import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.96),
  old: surface('trim', 'brick_stack', 0.98),
  band: surface('trim', 'brick_glazed', 0.93),
  ground: surface('foundation', 'gravel', 0.99),
};

const { seamRim, floorY, portalBearing } = JSON.parse(
  readFileSync(new URL('../mamun-plan.json', import.meta.url), 'utf8'),
);
const c = palette({
  warm: 'd3bc95',
  pale: 'dfc49e',
  sand: 'c3a883',
  worn: 'b18a67',
  ochre: 'a9815d',
  shadow: '8a7056',
  deep: '65523d',
  mutedBlue: '92968a',
  gray: '9f947b',
  dirt: 'a79478',
  soil: 'ac9b82',
  dirtShadow: '93816b',
  stone: 'b9ad94',
  verge: 'beb6a1',
});
const tau = Math.PI * 2;
const portal = (portalBearing * Math.PI) / 180;
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const noise = (a, b) => ((313 * a + 587 * b + 157 * a * b + 739) % 1291) / 1291;
const radial = (angle) => [Math.sin(angle), 0, -Math.cos(angle)];
const point = (angle, r, y) => [r * Math.sin(angle), y, -r * Math.cos(angle)];
const at = (angle, y, offset = 0) => point(angle, 8.15 - y * 0.196 - offset, y + floorY);
const half = 0.134;
const sill = 1.57;
const spring = 4.84;
const crown = 5.53;
const roof = (angle) => spring + (crown - spring) * Math.pow(1 - Math.abs(angle) / half, 0.62);
const topY = (angle) =>
  5.97 + 0.027 * Math.sin(angle * 11) + 0.047 * Math.cos(angle * 7) + 0.016 * Math.sin(angle * 23);

function arcFace(out, slot, a, b, y0, y1, h0, h1, shade, push = 0) {
  face(
    out,
    slot,
    [at(a, y0, push), at(b, y1, push), at(b, h1, push), at(a, h0, push)],
    radial((a + b) / 2),
    shade,
  );
}

function outside(out, a, b, index, quality) {
  const bands = [
    [-0.22, 0.37, 'old', c.worn],
    [0.37, 1.36, 'old', c.sand],
    [1.36, 1.49, 'band', c.mutedBlue],
    [1.49, sill, 'old', c.sand],
    [sill, 3.69, 'wall', c.warm],
    [3.69, 3.79, 'old', c.sand],
    [3.79, 5.81, 'wall', c.pale],
  ];
  for (const [i, [lo, hi, slot, color]] of bands.entries()) {
    arcFace(
      out,
      slot,
      a,
      b,
      lo,
      lo,
      hi,
      hi,
      tint(color, i > 3 ? c.sand : c.ochre, 0.04 + 0.19 * noise(index, i)),
    );
  }
  arcFace(
    out,
    'old',
    a,
    b,
    5.81,
    5.81,
    topY(a),
    topY(b),
    tint(c.warm, c.ochre, 0.18 * noise(index, 7)),
  );
  if (quality > 1) {
    for (const [i, h] of [3.67, 3.77, 5.8, 5.91].entries()) {
      arcFace(
        out,
        'old',
        a,
        b,
        h,
        h,
        h + 0.032,
        h + 0.032,
        tint(c.sand, c.worn, 0.45),
        -0.023 - 0.006 * (i % 2),
      );
    }
  }
}

function portalBays(out, segments, quality) {
  for (let i = 0; i < segments; i++) {
    const a = -half + (2 * half * i) / segments,
      b = -half + (2 * half * (i + 1)) / segments;
    const oa = portal + a,
      ob = portal + b,
      ha = roof(a),
      hb = roof(b);
    arcFace(out, 'old', oa, ob, -0.22, -0.22, 0.37, 0.37, tint(c.worn, c.ochre, 0.25));
    arcFace(out, 'old', oa, ob, 0.37, 0.37, 1.36, 1.36, c.sand);
    arcFace(out, 'band', oa, ob, 1.36, 1.36, 1.49, 1.49, c.mutedBlue);
    arcFace(out, 'old', oa, ob, 1.49, 1.49, sill, sill, c.sand);
    arcFace(out, 'wall', oa, ob, ha, hb, 5.81, 5.81, c.pale);
    arcFace(out, 'old', oa, ob, 5.81, 5.81, topY(oa), topY(ob), c.sand);
    arcFace(out, 'old', oa, ob, ha, hb, ha + 0.105, hb + 0.105, c.warm, -0.039);
    arcFace(out, 'old', oa, ob, sill, sill, ha, hb, tint(c.shadow, c.deep, 0.25), 1.05);
    face(
      out,
      'old',
      [at(oa, ha), at(ob, hb), at(ob, hb - 0.1, 1.05), at(oa, ha - 0.1, 1.05)],
      [0, -1, 0],
      c.shadow,
    );
    face(
      out,
      'old',
      [at(oa, sill), at(ob, sill), at(ob, sill + 0.015, 1.05), at(oa, sill + 0.015, 1.05)],
      up,
      c.worn,
    );
  }
  for (const direction of [-1, 1]) {
    const a = portal + direction * half;
    const t = [-Math.cos(a) * direction, 0, -Math.sin(a) * direction];
    face(
      out,
      'old',
      [at(a, sill), at(a, sill + 0.015, 1.05), at(a, spring - 0.1, 1.05), at(a, spring)],
      t,
      c.shadow,
    );
    if (quality > 1)
      for (let i = 0; i < 26; i++) {
        const y = sill + 0.048 + 0.122 * i;
        const b = a + direction * (0.005 + 0.003 * (i % 2));
        arcFace(
          out,
          'old',
          a,
          b,
          y,
          y,
          y + 0.073,
          y + 0.073,
          tint(c.sand, c.worn, noise(i, 9) * 0.57),
          -0.021,
        );
      }
  }
}

function excavation(out, quality) {
  const segments = seamRim.length;
  const cutFloor = floorY - 0.035;
  const rings = seamRim.map(([x, y, z], i) => {
    const a = Math.atan2(x, -z);
    const noiseHeight = (noise(i, 21) - 0.5) * 0.39;
    return [
      point(a, 7.91, cutFloor + 0.024),
      point(a, 8.81 + 0.29 * Math.cos(a * 4), cutFloor + 0.1 + noiseHeight * 0.25),
      point(a, 10.22 + 0.58 * Math.cos(a * 3), cutFloor + 0.61 + noiseHeight),
      [x, y + 0.027, z],
      [x * 1.024, y - 0.025, z * 1.024],
    ];
  });
  for (const [i, ring] of rings.entries()) {
    const next = rings[(i + 1) % segments];
    for (let j = 1; j < ring.length; j++) {
      const [a, b, c0, d] = [ring[j - 1], next[j - 1], next[j], ring[j]];
      const tone =
        j === ring.length - 1
          ? tint(c.verge, c.soil, 0.3 * noise(i, j))
          : tint(c.soil, c.dirtShadow, 0.12 + noise(i, j) * 0.36);
      face(out, 'ground', [a, b, c0], up, tone);
      face(out, 'ground', [a, c0, d], up, tint(tone, c.stone, 0.2 * noise(i, 10 + j)));
    }
    if (quality > 1) {
      for (const n of [0, 1]) {
        if (noise(i, n) > 0.64) continue;
        const u = 0.28 + 0.4 * noise(i, 13 + n),
          v = 0.35 + 0.27 * noise(i, 15 + n);
        const a = ring[1 + n].map((k, j) => mix(k, next[1 + n][j], u));
        const b = ring[2 + n].map((k, j) => mix(k, next[2 + n][j], u));
        const [x, y, z] = a.map((k, j) => mix(k, b[j], v));
        const size = 0.044 + 0.11 * noise(i, 17 + n),
          h = size * 0.24;
        const top = [x + 0.17 * size, y + h, z - 0.13 * size];
        const feet = [
          [x - size, y, z - 0.61 * size],
          [x + 0.66 * size, y, z - 0.4 * size],
          [x + 0.37 * size, y, z + 0.87 * size],
        ];
        for (let k = 0; k < 3; k++)
          face(out, 'ground', [feet[k], feet[(k + 1) % 3], top], up, c.stone);
      }
    }
  }
}

function top(out, angles, quality) {
  const inner = 4.8;
  const cap = (points, shade) => out.addTriangle('old', 'palette:#ffffff', points, up, [], shade);
  for (const [i, a] of angles.entries()) {
    const b = angles[(i + 1) % angles.length];
    const outerA = at(a, topY(a)),
      outerB = at(b, topY(b));
    const innerPoint = (p) =>
      point(p, inner + 0.35 * Math.cos(p * 5), floorY + 5.82 + 0.071 * Math.sin(p * 9));
    const innerA = innerPoint(a);
    const innerB = innerPoint(b);
    const shade = tint(c.sand, c.worn, 0.25 + 0.1 * noise(i, 22));
    cap([outerA, outerB, innerB], shade);
    cap([outerA, innerB, innerA], tint(shade, c.warm, 0.07));
    cap(
      [innerA, innerB, [0.53, floorY + 5.8, 0.21]],
      tint(shade, c.worn, 0.02 + 0.04 * noise(i, 26)),
    );
    if (quality < 2 || i % 2 || noise(i, 7) > 0.77) continue;
    const start = a + 0.013,
      end = a + 0.029 + noise(i, 6) * 0.025;
    const ht = topY(a),
      delta = 0.035 + 0.119 * noise(i, 3);
    arcFace(
      out,
      'old',
      start,
      end,
      ht - 0.028,
      ht - 0.028,
      ht + delta,
      ht + delta,
      tint(c.sand, c.worn, noise(i, 4)),
    );
    face(
      out,
      'old',
      [
        at(start, ht + delta),
        at(end, ht + delta),
        at(end, ht + delta, 0.3),
        at(start, ht + delta, 0.27),
      ],
      up,
      c.sand,
    );
    for (const angle of [start, end])
      face(
        out,
        'old',
        [
          at(angle, ht - 0.028),
          at(angle, ht + delta),
          at(angle, ht + delta, 0.28),
          at(angle, ht - 0.028, 0.29),
        ],
        up,
        c.worn,
      );
  }
}

function brickDetail(out, quality) {
  if (quality < 2) return;
  const count = quality === 2 ? 54 : 94;
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < (quality === 2 ? 5 : 9); j++) {
      const a = portal + half + ((tau - 2 * half) * (i + (j % 2) * 0.49 + 0.14)) / count;
      const y = 3.91 + 0.187 * j;
      const w = 0.006 + 0.003 * noise(i, j);
      face(
        out,
        'old',
        [
          at(a - w, y, -0.017),
          at(a, y - 0.049, -0.018),
          at(a + w, y, -0.017),
          at(a, y + 0.041, -0.019),
        ],
        radial(a),
        tint(c.sand, c.shadow, 0.32 + 0.32 * noise(i, j)),
      );
    }
    if (noise(i, 25) > 0.46) continue;
    for (let j = 0; j < 4; j++) {
      const a = portal + half + ((tau - 2 * half) * (i + j * 0.2 + 0.12)) / count;
      const y = 0.21 + 0.211 * j + 0.084 * noise(i, j);
      const b = a + 0.012 + 0.013 * noise(i, j + 1);
      arcFace(
        out,
        'old',
        a,
        b,
        y,
        y + 0.01,
        y + 0.057,
        y + 0.059,
        tint(c.worn, c.gray, 0.25 + 0.61 * noise(i, j + 3)),
        -0.027,
      );
    }
  }
}

function build(out, quality) {
  const segments = [24, 46, 78, 120][quality];
  const portalSegments = [4, 8, 12, 14][quality];
  const start = portal + half,
    end = portal + tau - half;
  const angles = [];
  for (let i = 0; i < segments; i++) {
    const a = mix(start, end, i / segments),
      b = mix(start, end, (i + 1) / segments);
    angles.push(a);
    outside(out, a, b, i, quality);
  }
  for (let i = 0; i < portalSegments; i++) angles.push(end + (2 * half * i) / portalSegments);
  portalBays(out, portalSegments, quality);
  top(out, angles, quality);
  brickDetail(out, quality);
  excavation(out, quality);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['ground'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['ground'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['ground'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['ground'] });
export const buildMaster = buildCloseup;
