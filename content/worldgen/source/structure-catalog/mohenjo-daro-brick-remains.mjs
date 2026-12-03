import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.98 },
  bed: { slot: 'foundation', graph: 'brick_flemish', roughness: 0.99 },
  soil: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
};
const sandstone = rgb('b6a186');
const brick = rgb('a2846e');
const faded = rgb('aa917a');
const shaded = rgb('957763');
const bed = rgb('a7967f');
const palette = [brick, faded, sandstone, shaded];

function wall(out, w, detail, i) {
  const F = wallFace(w.a, w.b);
  const a = w.first - 0.6;
  const b = w.last - 0.6;
  const lo = w.first + w.h;
  const hi = w.last + w.h;
  const r = w.w / 2;
  const span = F.length;
  const color = palette[i % palette.length];
  for (const k of [-1, 1]) {
    const d = k * r;
    const face = [F.P(0, a, d), F.P(span, b, d), F.P(span, hi, d), F.P(0, lo, d)];
    quad4(out, 'brick', ...(k === 1 ? face : face.reverse()), color);
  }
  quad4(out, 'brick', F.P(0, lo, r), F.P(span, hi, r), F.P(span, hi, -r), F.P(0, lo, -r), faded);
  quad4(out, 'brick', F.P(0, a, -r), F.P(0, a, r), F.P(0, lo, r), F.P(0, lo, -r), shaded);
  quad4(
    out,
    'brick',
    F.P(span, b, r),
    F.P(span, b, -r),
    F.P(span, hi, -r),
    F.P(span, hi, r),
    shaded,
  );
  if (detail > 1 && span > 2.1) {
    const count = Math.ceil(span / (detail === 3 ? 2.14 : 4.32));
    for (let j = 0; j < count; j++) {
      const t = (j + 0.08) / count;
      const h = lo + (hi - lo) * t;
      const w = r * (0.77 + ((j + i) % 4) * 0.065);
      fbox(out, 'bed', F, span * t, span * ((j + 0.84) / count), h - 0.18, h + 0.08, -w, w, faded);
    }
  }
}

function ledge(out, ring, holes, y) {
  // The platform stays open over the tank. The cut terrain is restored when the asset unloads.
  extrude(out, 'bed', ring, y - 0.29, y, sandstone, { holes });
}

function greatBath(out, s, detail) {
  ledge(out, s.outline, [s.tank], s.rim);
  extrude(out, 'bed', s.tank, s.floor - 0.09, s.floor, bed);
  const liner = outwardRing(s.tank).reverse();
  for (const [i, a] of liner.entries()) {
    const side = wallFace(a, liner[(i + 1) % liner.length]);
    fbox(out, 'bed', side, 0, side.length, s.floor - 0.04, s.rim - 0.12, -0.23, 0.014, brick);
  }
  const n = detail > 1 ? 11 : detail === 1 ? 8 : 5;
  const reach = Math.min(3.32, s.tankLength * 0.31);
  const w = s.tankWidth * 0.385;
  for (const [o, sign] of [
    [s.north, 1],
    [s.south, -1],
  ]) {
    const F = facade(o, [s.pondAxis[0] * sign, s.pondAxis[1] * sign]);
    for (let i = 0; i < n; i++) {
      const h = s.rim - (s.rim - s.floor) * ((i + 1) / n);
      fbox(
        out,
        'bed',
        F,
        (i * reach) / n,
        ((i + 1) * reach) / n,
        s.floor - 0.16,
        h + 0.007,
        -w,
        w,
        i % 3 ? faded : brick,
      );
    }
  }
  for (const [i, run] of s.runs.entries()) wall(out, run, detail, i);
}

function stupa(out, s, detail) {
  for (const { ring, y, h } of s.tiers)
    extrude(out, 'brick', ring, y - 0.36, y + h, brick, { topSlot: 'soil', topColor: faded });
  const { base, center, radius, height } = s;
  const n = detail === 3 ? 28 : detail === 2 ? 20 : 12;
  const stack = [
    [base, radius, radius],
    [base + 0.27, radius * 0.94, radius * 0.95],
    [base + height * 0.31, radius * 0.91, radius * 0.88],
    [base + height * 0.66, radius * 0.86, radius * 0.84],
    [base + height - 0.38, radius * 0.82, radius * 0.779],
    [base + height, radius * 0.76, radius * 0.753],
  ];
  lathe(out, 'brick', center, stack, n, shaded);
  if (detail > 1) {
    for (const t of [0.17, 0.43, 0.74]) {
      const r = radius * (1 - 0.16 * t);
      lathe(
        out,
        'brick',
        center,
        [
          [base + height * t, r * 1.009, r * 0.985],
          [base + height * t + 0.14, r * 1.016, r * 0.989],
        ],
        n,
        faded,
        { capTop: false },
      );
    }
  }
}

export function buildMohenjoDaro(mesh, s, detail) {
  const out = withFootprintCaps(mesh);
  if (s.excavation) {
    greatBath(out, s, detail);
    return;
  }
  const budget = [s.stupa ? 64 : 87, 221, 324, s.runs.length][detail];
  for (let i = 0; i < Math.min(budget, s.runs.length); i++) wall(out, s.runs[i], detail, i);
  if (s.stupa) stupa(out, s.stupa, detail);
}
