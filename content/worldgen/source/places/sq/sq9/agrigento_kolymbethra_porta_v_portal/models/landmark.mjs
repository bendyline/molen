import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: surface('wall', 'stone_sandstone_raw', 0.98),
  weathered: surface('trim', 'stone_limestone_weathered', 0.98),
  access: surface('trim', 'metal_painted', 0.88),
};

const color = palette({
  pale: 'c4ae90',
  bedding: 'b39878',
  damp: 'b2a38a',
  earth: 'b8a48a',
  shade: '5c5144',
  gate: '41423e',
});

const layers = [
  [0, 0.32, 1],
  [0, 0.2, 0.32, 0.66, 1],
  [0, 0.14, 0.32, 0.47, 0.65, 0.83, 1],
  [0, 0.1, 0.18, 0.32, 0.45, 0.53, 0.69, 0.86, 1],
];

function blend(a, b, t) {
  return a.map((v, i) => mix(v, b[i], t));
}

function quad(out, name, a, b, c, d, normal, tint) {
  face(out, name, [a, b, c], normal, tint);
  face(out, name, [a, c, d], normal, tint);
}

function makeBands(detail) {
  return layers[detail].map((t) =>
    site.rim.map(([x, z, grade], index) => {
      const wallDepth = mix(0.7, 1.62, Math.max(0, Math.min(1, (x + 2.12) / 3.25)));
      const slant = x < -1.35 ? 0.37 : 0.13;
      const strata = t > 0 && t < 1 ? Math.sin(t * 19 + index * 1.45) * 0.032 : 0;
      const narrowing = 1 - t * slant + strata;
      return [
        (x - 0.21) * narrowing + 0.21,
        mix(grade + (t === 0 ? 0.012 : -0.025), -wallDepth, t) +
          (t === 0 || t === 1 ? 0 : strata * 0.95),
        z * narrowing - 0.05 * t,
      ];
    }),
  );
}

function wallLike(out, bands, detail) {
  for (let level = 1; level < bands.length; level++) {
    const top = bands[level - 1],
      bottom = bands[level];
    for (let j = 0; j < top.length; j++) {
      const k = (j + 1) % top.length;
      if (j === site.portalIndex && layers[detail][level - 1] >= 0.32) continue;
      const subdivisions = detail < 2 ? 1 : detail === 2 ? 2 : 3;
      const normal = [-(top[j][0] + top[k][0]) * 0.5, 0.65, -(top[j][2] + top[k][2]) * 0.5];
      for (let n = 0; n < subdivisions; n++) {
        const s = n / subdivisions,
          t = (n + 1) / subdivisions;
        const tone = 0.23 + 0.18 * (1 + Math.sin((level + 1) * 1.39 + j * 0.84 + n * 0.38));
        const worn = level === bands.length - 1 && (j === 2 || j === 8);
        quad(
          out,
          worn ? 'weathered' : 'stone',
          blend(top[j], top[k], s),
          blend(top[j], top[k], t),
          blend(bottom[j], bottom[k], t),
          blend(bottom[j], bottom[k], s),
          normal,
          blend(worn ? color.damp : color.pale, color.bedding, tone * 0.79),
        );
      }
    }
  }
}

function centeredBar(out, [x, y, z], [width, height, depth]) {
  block(
    out,
    'access',
    x - width / 2,
    y - height / 2,
    z - depth / 2,
    width,
    height,
    depth,
    color.gate,
  );
}

function portal(out, bands, detail) {
  const level = layers[detail].indexOf(0.32);
  const i = site.portalIndex;
  const h = bands[level][i],
    h2 = bands[level][i + 1];
  const b = bands.at(-1)[i],
    b2 = bands.at(-1)[i + 1];
  const setback = (p) => [p[0] + 0.21, p[1], p[2]];
  const [u, v, w, r] = [h, h2, b2, b].map(setback);
  quad(out, 'weathered', h, h2, v, u, [0, -1, 0], color.bedding);
  quad(out, 'weathered', h, u, r, b, [0, 0, 1], color.damp);
  quad(out, 'weathered', h2, b2, w, v, [0, 0, -1], color.damp);
  quad(out, 'weathered', b, r, w, b2, [0, 1, 0], color.damp);
  quad(out, 'weathered', u, v, w, r, [-1, 0, 0], color.shade);
  const numBars = [1, 2, 3, 4][detail];
  const lo = r[2] + 0.04,
    hi = w[2] - 0.04;
  for (let j = 0; j < numBars; j++) {
    const z = mix(lo, hi, (j + 0.5) / numBars);
    centeredBar(
      out,
      [mix(r[0], u[0], 0.5) - 0.043, (u[1] + r[1]) / 2, z],
      [0.035, u[1] - r[1] - 0.07, 0.019],
    );
  }
  if (detail !== 0) {
    centeredBar(
      out,
      [mix(r[0], u[0], 0.5) - 0.06, mix(r[1], u[1], 0.6), (lo + hi) / 2],
      [0.036, 0.024, hi - lo],
    );
  }
}

function build(out, detail) {
  const bands = makeBands(detail);
  wallLike(out, bands, detail);
  const bottom = bands.at(-1);
  const floor = [0.47, -1.46, 0.03];
  for (let j = 0; j < bottom.length; j++) {
    face(out, 'stone', [bottom[j], bottom[(j + 1) % bottom.length], floor], [0, 1, 0], color.earth);
  }
  portal(out, bands, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['stone', 'weathered'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['stone', 'weathered'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['stone', 'weathered'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['stone', 'weathered'] });
export const buildMaster = buildCloseup;
