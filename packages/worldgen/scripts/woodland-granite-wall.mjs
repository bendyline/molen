import { quad4, rgb, tri } from './place-recipe-kit.mjs';

export const surfaces = {
  face: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  crown: { slot: 'roof', graph: 'stone_granite', roughness: 0.94 },
};

const shades = ['94938e', '828482', '898681', '8c8984', 'a7a6a1', '988c83', '797a76'].map(rgb);
const mortar = rgb('686763');
const mix = (a, b, t) => a + (b - a) * t;
const tint = (base, light) => base.map((channel) => channel * light);

function relief(a, b) {
  return 0.5 + 0.26 * Math.sin(a * 1.137 + b * 2.837) + 0.19 * Math.sin(a * 2.693 - b * 1.513);
}

function spanFrame(spans, index) {
  const span = spans[index];
  const normals = spans.map(({ from, to, length }) => [
    (from[1] - to[1]) / length,
    (to[0] - from[0]) / length,
  ]);
  const n = normals[index];
  const join = (other) => {
    const sum = n.map((v, i) => v + other[i]);
    const scale = Math.max(0.85, sum[0] * n[0] + sum[1] * n[1]);
    return sum.map((v) => v / scale);
  };
  const left = join(normals[index - 1] ?? n);
  const right = join(normals[index + 1] ?? n);
  const groundAt = (distance) => {
    const i = Math.min(
      span.ground.length - 2,
      Math.max(
        0,
        span.ground.findLastIndex(([at]) => at <= distance),
      ),
    );
    const [a, h] = span.ground[i];
    const [b, k] = span.ground[i + 1];
    return mix(h, k, (distance - a) / (b - a));
  };
  return (distance, height, across) => {
    const t = distance / span.length;
    const normal = distance < 0.000001 ? left : distance > span.length - 0.000001 ? right : n;
    return [
      mix(span.from[0], span.to[0], t) + across * normal[0],
      groundAt(distance) + height,
      mix(span.from[1], span.to[1], t) + across * normal[1],
    ];
  };
}

function backing(out, frame, span, model, detail, first, last) {
  const height = model.wallHeight;
  const width = model.halfWidth;
  const from = -0.54;
  const step = [14, 6.2, 3.1, 3][detail];
  const count = Math.ceil(span.length / step);
  const crown = (distance) => height + (relief((distance + span.distance) * 0.56, 1) - 0.5) * 0.13;
  const core = (distance, y, side) => frame(distance, y, side * (width - 0.085));
  const cap = (distance, side) => frame(distance, crown(distance), side * (width - 0.025));
  for (let i = 0; i < count; i++) {
    const a = (span.length * i) / count;
    const b = (span.length * (i + 1)) / count;
    const tone = tint(mortar, 0.98 + relief(i + span.distance, 2) * 0.14);
    quad4(out, 'face', core(a, from, 1), core(b, from, 1), cap(b, 1), cap(a, 1), tone);
    quad4(out, 'face', core(b, from, -1), core(a, from, -1), cap(a, -1), cap(b, -1), tone);
    const topTone = tint(shades[i % shades.length], 0.95 + relief(i, span.distance) * 0.09);
    quad4(out, 'crown', cap(a, -1), cap(a, 1), cap(b, 1), cap(b, -1), topTone);
  }
  if (first) {
    quad4(out, 'face', core(0, from, -1), core(0, from, 1), cap(0, 1), cap(0, -1), shades[1]);
  }
  if (last) {
    const d = span.length;
    quad4(out, 'face', core(d, from, 1), core(d, from, -1), cap(d, -1), cap(d, 1), shades[2]);
  }
}

function blocks(out, frame, span, model, detail) {
  const width = model.halfWidth;
  const height = model.wallHeight;
  const average = [0, 4.2, 2.25, 1.66][detail];
  const courses = detail < 3 ? [0, 0.52, 1] : [0, 0.43, 0.83, 1];
  const perturb = (distance, fraction) =>
    fraction * height +
    (1 - Math.abs(fraction - 0.5) * 1.5) *
      (relief((distance + span.distance) * 0.6, fraction * 9.2) - 0.5) *
      0.26;

  for (let row = 0; row < courses.length - 1; row++) {
    for (const sign of [-1, 1]) {
      let l = 0;
      let i = 0;
      while (l < span.length - 0.015) {
        const balance = relief(span.distance * 0.11 + i, row * 9.4 + sign);
        const target =
          i === 0 ? average * (0.55 + balance * 0.37) : average * (0.64 + balance * 0.8);
        const r = Math.min(span.length, l + target);
        const m = mix(l, r, 0.36 + balance * 0.28);
        const setback = Math.min(0.1, (r - l) * 0.13);
        if (r - l > 0.09) {
          const lo = (d) => perturb(d, courses[row]) - (row === 0 ? 0.075 : -0.02);
          const hi = (d) => perturb(d, courses[row + 1]) - 0.025;
          const y0 = mix(lo(l), hi(l), 0.25);
          const y1 = mix(lo(r), hi(r), 0.79);
          const lower = [
            [l + setback, lo(l + setback)],
            [m, lo(m) + 0.015],
            [r - setback, lo(r - setback)],
          ];
          const upper = [
            [r - setback * 0.85, hi(r - setback)],
            [m, hi(m) - 0.021],
            [l + setback * 0.91, hi(l + setback)],
          ];
          const rim = [[l + 0.012, y0], ...lower, [r - 0.012, y1], ...upper];
          const knots =
            detail === 1
              ? [rim[1], rim[3], rim[5], rim[7]]
              : detail === 2
                ? rim.filter((_, j) => j !== 2 && j !== 6)
                : rim;
          const sides = knots.map(([d, h], j) =>
            frame(d, h, sign * (width - 0.017 + relief(i + row, j + balance) * 0.025)),
          );
          if (sign < 0) sides.reverse();
          const shade = shades[(i + row * 3 + (sign > 0 ? 0 : 5)) % shades.length];
          if (detail === 1) {
            quad4(out, 'face', ...sides, shade);
          } else {
            const bulge = 0.04 + balance * 0.037;
            const center = frame(m, mix(lo(m), hi(m), 0.48), sign * (width + bulge));
            for (const [j, point] of sides.entries()) {
              tri(
                out,
                'face',
                point,
                sides[(j + 1) % sides.length],
                center,
                tint(shade, 0.92 + 0.13 * relief(i + j, row + sign)),
              );
            }
          }
        }
        l = r;
        i++;
      }
    }
  }
}

/** Use the explicitly surveyed segments. Gaps and through routes come from source controls. */
export function buildGraniteWall(out, model, detail) {
  for (const [index, span] of model.spans.entries()) {
    const geometry = spanFrame(model.spans, index);
    backing(out, geometry, span, model, detail, index === 0, index === model.spans.length - 1);
    if (detail > 0) blocks(out, geometry, span, model, detail);
  }
}
