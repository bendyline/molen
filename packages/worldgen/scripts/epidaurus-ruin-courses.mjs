/** Shared grade-fitting and stone courses for the separately mapped Epidaurus ruins. */
import { loft, radialRing } from './authored-structure-mesh.mjs';
import { mix, palette, surface } from './montreal-museum-pavilion-geometry.mjs';

export const ruinSurfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.94),
  exposed: surface('wall', 'stone_limestone_weathered', 0.97),
};

const colors = palette({ pale: 'c2c0b7', gray: 'adaea7', weathered: 'c7c8c1', buff: 'b7b4ad' });
const step = (seed, lane) => {
  const n = Math.imul(seed + 99, 172329193) ^ Math.imul(lane + 51, 38033);
  return (Math.imul(n ^ (n >>> 13), 761801761) >>> 0) / 4294967295;
};

export function fitRuinMasonry(site) {
  const { length, width, grade } = site;
  const [nw, sw, se, ne] = site.outline;
  const sample = (x, z) => {
    const u = (x / length + 0.5) * 10;
    const v = (z / width + 0.5) * 10;
    const i = Math.max(0, Math.min(9, Math.floor(u)));
    const j = Math.max(0, Math.min(9, Math.floor(v)));
    return mix(
      mix(grade[j][i], grade[j][i + 1], u - i),
      mix(grade[j + 1][i], grade[j + 1][i + 1], u - i),
      v - j,
    );
  };
  const point = (x, y, z) => {
    const u = x / length + 0.5,
      v = z / width + 0.5;
    const [east, south] = nw.map((a, i) => mix(mix(a, ne[i], u), mix(sw[i], se[i], u), v));
    return [east, y, south];
  };
  const color = (role, seed) => {
    const light = role === 'dressed' ? colors.pale : colors.weathered;
    const dark = role === 'dressed' ? colors.gray : colors.buff;
    return light.map((v, i) => mix(v, dark[i], 0.1 + 0.8 * step(seed, 50)));
  };

  function block(out, tier, role, { x, z, w, d, low = -0.11, high, angle = 0, tilt = 0 }, seed) {
    const a = w / 2,
      b = d / 2;
    const bevel = Math.min(a * 0.28, b * 0.28, 0.15) * (role === 'dressed' ? 0.64 : 1);
    const k = (i) => bevel * (0.4 + step(seed, i));
    const profile =
      tier === 0
        ? [
            [-a, -b],
            [-a, b],
            [a, b],
            [a, -b],
          ]
        : [
            [-a + k(0), -b],
            [-a, -b + k(1)],
            [-a, b - k(2)],
            [-a + k(3), b],
            [a - k(4), b],
            [a, b - k(5)],
            [a, -b + k(6)],
            [a - k(7), -b],
          ];
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const ring = (height, scale, battered) =>
      profile.map(([u, v], i) => {
        const m = x + (u * c - v * s) * scale,
          n = z + (u * s + v * c) * scale;
        const tooth = battered
          ? (tilt * u) / a + (step(seed, i + 8) - 0.5) * Math.min((high - low) * 0.15, 0.11)
          : 0;
        return point(m, sample(m, n) + height + tooth, n);
      });
    const taper = tier === 0 ? 1 : role === 'dressed' ? 0.98 : 0.93;
    const layers = [ring(low, 1, false), ring(high, taper, tier > 0)];
    if (tier === 3 && high - low > 0.14)
      layers.splice(1, 0, ring(high - Math.min(0.065, (high - low) * 0.22), 1, true));
    loft(out, role, layers, color(role, seed));
  }

  function course(
    out,
    tier,
    {
      from,
      to,
      at,
      width,
      low = -0.11,
      high,
      direction = 'east',
      role = 'exposed',
      seed = 0,
      gaps = [],
    },
  ) {
    const n = Math.ceil((to - from) / [5.8, 2.9, 1.48, 1.03][tier]);
    const edge = (i) =>
      mix(from, to, (i === 0 || i === n ? i : i + (step(seed, i) - 0.5) * 0.43) / n);
    for (let i = 0; i < n; i++) {
      const a = edge(i),
        b = edge(i + 1),
        center = (a + b) / 2;
      if (gaps.some(([u, v]) => center > u && center < v)) continue;
      const length = b - a - Math.min(0.055, (b - a) * 0.07);
      const x = direction === 'east' ? center : at,
        z = direction === 'east' ? at : center;
      const w = direction === 'east' ? length : width,
        d = direction === 'east' ? width : length;
      const r = seed + i * 37;
      block(
        out,
        tier,
        role,
        {
          x,
          z,
          w,
          d,
          low,
          high: high * (0.87 + 0.23 * step(r, 11)),
          angle: (step(r, 12) - 0.5) * 0.021,
          tilt: (step(r, 13) - 0.5) * 0.073,
        },
        r,
      );
    }
  }

  function drum(out, tier, x, z, radius, high, seed, fractured = false) {
    const count = [6, 8, 10, 14][tier];
    const ring = (height, scale) =>
      radialRing(0, radius * scale, radius * scale, count, [x, z], -Math.PI / count).map(
        ([u, , v], i) =>
          point(
            u,
            sample(u, v) + height + (fractured && height > 0 ? (step(seed, i) - 0.5) * 0.21 : 0),
            v,
          ),
      );
    const rings = [ring(-0.11, 1), ring(high, fractured ? 0.9 : 0.97)];
    loft(out, 'exposed', rings, color('exposed', seed));
  }

  return { block, course, drum, point, sample };
}
