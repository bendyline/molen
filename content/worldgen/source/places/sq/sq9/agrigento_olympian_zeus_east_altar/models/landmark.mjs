/** Surviving foundation beds and stair-support piers of the eastern altar at Agrigento. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  worked: surface('trim', 'stone_limestone_raw', 0.93),
  eroded: surface('wall', 'stone_limestone_weathered', 0.98),
};

const stone = palette({
  buff: 'c5a77f',
  cream: 'd8be98',
  ochre: 'bb9a73',
  weathered: 'a89175',
  low: 'ac9c82',
});
const point = (u, y, v) => [
  u * site.east[0] + v * site.south[0],
  y,
  u * site.east[1] + v * site.south[1],
];
const blend = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const variance = (n) => ((n * 47 + n * n * 11 + 149) % 103) / 102;

function fragment(out, slot, a, b, width, lo, hi, rough, tint, seed) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const ux = dx / length,
    uz = dz / length,
    vx = uz,
    vz = -ux;
  const h = width * 0.5;
  const v = variance(seed);
  const k = rough * Math.min(0.2, length * 0.24, width * 0.3);
  const place = (u, s, y, tilt = 0) =>
    point(
      a[0] + u * ux + s * vx,
      a[2] + ((b[2] - a[2]) * u) / length + y + tilt,
      a[1] + u * uz + s * vz,
    );
  const shape = (y, recede) => {
    const t = recede * k;
    if (rough === 0)
      return [
        [length, -h],
        [length, h],
        [0, h],
        [0, -h],
      ].map(([u, s]) => place(u, s, y));
    const edge = [
      [t, -h + k * 0.9],
      [t, h - k * (0.82 + v * 0.61)],
      [k * (0.67 + 0.37 * v), h - t],
      [length - k * 1.1, h - t],
      [length - t, h - k * (0.46 + 0.52 * v)],
      [length - t, -h + k * 0.82],
      [length - k * (0.67 + 0.59 * v), -h + t],
      [k * 0.87, -h + t],
    ];
    // Keep the tilted crown above the ring below it (at most 0.35 k of tilt).
    const tiltLimit = Math.min(1, (0.35 * k) / (0.11 * (length * 0.5 + h * 0.7)));
    const slope = recede >= 0.42 ? (variance(seed + 43) - 0.5) * 0.22 * tiltLimit : 0;
    return edge
      .reverse()
      .map(([u, s]) => place(u, s, y, (u - length * 0.5) * slope + s * slope * 0.7));
  };
  const rings =
    rough > 0.75
      ? [shape(lo, 0.25), shape(hi - k * 0.43, 0.03), shape(hi, 0.51)]
      : [shape(lo, 0.12), shape(hi, 0.42)];
  loft(out, slot, rings, tint);
}

function foundationBed(out, tier, section, seed) {
  const {
    points,
    width,
    relief: [lo, hi],
    kind,
  } = section;
  const tall = kind === 'pier-row';
  if (tier === 0) {
    const first = points[0],
      last = points.at(-1);
    fragment(out, 'eroded', first, last, width, -0.34, tall ? lo * 0.7 : lo, 0, stone.low, seed);
    if (tall) {
      // Two double-length piers per row keep the skyline inside its triangle budget.
      for (let i = 1; i < points.length; i += 6) {
        const a = points[i - 1],
          b = points[Math.min(i + 1, points.length - 1)];
        const h = mix(lo, hi, 0.35 + 0.56 * variance(seed * 23 + i));
        fragment(out, 'worked', a, b, width * 0.88, -0.06, h, 0, stone.buff, seed);
      }
    }
    return;
  }
  // District lower beds pair their blocks to stay inside the derivative ceiling.
  const step = tier === 1 && kind === 'lower-bed' ? 2 : 1;
  for (let i = 1; i < points.length; i += step) {
    const last = Math.min(i + step - 1, points.length - 1);
    const a = points[i - 1],
      b = points[last];
    const m = (i * 3 + seed) % 19;
    const tone = variance(3 * seed + i);
    const along = (t) => a.map((v, k) => mix(v, b[k], t));
    const joint = [0.002, 0.022, 0.037, 0.046][tier];
    const start = along(i === 1 ? 0 : joint + tone * 0.015);
    const end = along(last === points.length - 1 ? 1 : 1 - joint - (1 - tone) * 0.038);
    const cutWidth = width * (0.86 + 0.25 * tone);
    const damage = tier === 1 ? 0 : tier === 2 ? 0.57 : 0.96;
    const worn = tall && (m > 4 || tone > 0.62);
    const elevation = tall
      ? mix(lo, hi, worn ? 0.47 + tone * 0.5 : 0.04 + tone * 0.35)
      : mix(lo, hi, tone * 0.69);
    const dressedFace = worn && (m === 8 || m === 11 || m === 15 || m === 18);
    const tint = tall
      ? blend(worn ? stone.ochre : stone.weathered, stone.cream, 0.18 + tone * 0.56)
      : blend(stone.low, stone.cream, 0.14 + tone * 0.41);
    fragment(
      out,
      dressedFace ? 'worked' : 'eroded',
      start,
      end,
      cutWidth,
      -0.22,
      elevation,
      damage,
      tint,
      11 * seed + i,
    );
    if (tier === 3 && tall && m === 2) {
      const turned = along(0.38),
        last = along(0.67);
      const shift = (tone - 0.34) * width * 0.44;
      turned[0] += shift;
      last[0] += shift;
      fragment(
        out,
        'eroded',
        turned,
        last,
        width * 0.47,
        elevation - 0.08,
        elevation + 0.1,
        0.86,
        stone.weathered,
        19 * seed + i,
      );
    }
  }
}

function build(out, tier) {
  for (const [i, section] of plan.sections.entries()) {
    foundationBed(out, tier, section, i);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
