import { facade, quad4, rgb } from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { mix } from './football-stadium-geometry.mjs';

const concrete = rgb('a6a69c');
const shadow = rgb('787b75');

/** A straight grandstand uses x along its rows and depth outward from the pitch. */
export function standFrame(site, side) {
  const { center, axis, cross, fieldY } = site;
  const reverse = side === 'v-' || side === 'u+';
  const direction = side[0] === 'v' ? axis : cross;
  const face = facade(center, reverse ? direction.map((x) => -x) : direction);
  const span = ([a, b]) => (reverse ? [-b, -a] : [a, b]);
  const p = (x, h, d) => face.P(x, fieldY + h, d);
  return { face, span, p };
}

export function straightTier(out, frame, tier, colors, level) {
  const { p } = frame;
  const [a, b] = tier.span;
  const [near, far] = tier.depth;
  const [low, high] = tier.height;
  quad4(
    out,
    'concrete',
    p(a, high, far),
    p(b, high, far),
    p(b, low, near),
    p(a, low, near),
    concrete,
  );
  if (level === 0) {
    quad4(
      out,
      'seats',
      p(a, high + 0.058, far),
      p(b, high + 0.058, far),
      p(b, low + 0.058, near),
      p(a, low + 0.058, near),
      colors[0],
    );
    return;
  }
  quad4(
    out,
    'concrete',
    p(b, low - 0.65, near),
    p(a, low - 0.65, near),
    p(a, low, near),
    p(b, low, near),
    shadow,
  );
  const rows = level === 3 ? tier.rows : level === 2 ? Math.ceil(tier.rows * 0.64) : 5;
  const bays = Math.max(2, Math.round((b - a) / (level === 1 ? 22 : 12.6)));
  for (let row = 0; row < rows; row++) {
    const next = (row + 0.92) / rows;
    const d0 = mix(near, far, (row + 0.13) / rows),
      d1 = mix(near, far, next);
    const h = mix(low, high, next) + 0.13;
    for (let j = 0; j < bays; j++) {
      const left = mix(a, b, j / bays) + 0.55,
        right = mix(a, b, (j + 1) / bays) - 0.55;
      const tint = colors[(Math.floor(row / 5) + j) % colors.length];
      quad4(out, 'seats', p(left, h, d1), p(right, h, d1), p(right, h, d0), p(left, h, d0), tint);
      if (level >= 2)
        quad4(
          out,
          'seats',
          p(right, h - 0.245, d0),
          p(left, h - 0.245, d0),
          p(left, h, d0),
          p(right, h, d0),
          tint,
        );
    }
  }
}
