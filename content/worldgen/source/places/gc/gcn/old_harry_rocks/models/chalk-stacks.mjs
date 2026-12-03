import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import survey from '../stack-controls.json' with { type: 'json' };

export const surfaces = {
  chalk: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.97 },
  wet: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  turf: { slot: 'roof', graph: 'earth_rammed', roughness: 0.99 },
  wallJoint: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
};
const finish = {
  chalk: rgb('b9b3a6'),
  pale: rgb('c7c2b3'),
  ash: rgb('979485'),
  damp: rgb('6d6e60'),
  turf: rgb('7e805b'),
};
const form = [
  { height: 30.5, taper: 0.12, lean: [0.35, -0.55], amplitude: 0.68, wetCeiling: 3.55 },
  { height: 24.9, taper: 0.21, lean: [0.7, -0.12], amplitude: 0.27, wetCeiling: 3.35 },
  { height: 8.4, taper: 0.62, lean: [-0.8, 0.62], amplitude: 0.33, wetCeiling: 3.38 },
];
const mix = (a, b, w) => a + (b - a) * w;
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cubic = (x) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const ridge = (x, z, h) =>
  0.54 * Math.sin(0.55 * x + 0.64 * z + 0.26 * h) +
  0.31 * Math.sin(1.08 * x - 0.77 * z - 0.57 * h) +
  0.15 * Math.sin(1.91 * x + 1.84 * z + 1.45 * h);
const tint = (a, b, t, m) => a.map((v, i) => Math.min(1, m * mix(v, b[i], t)));
const signed = (ring) =>
  ring.reduce((s, [x, z], i) => {
    const next = ring[(i + 1) % ring.length];
    return s + x * next[1] - next[0] * z;
  }, 0);
const yScale = [4, 7, 13, 23],
  segments = [7.8, 4.4, 2.25, 1.18];
function roundOutline(outer, lod) {
  let ring = outer.slice(0, -1);
  if (signed(ring) > 0) ring = ring.reverse();
  const step = segments[lod];
  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length],
      n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
    return Array.from({ length: n }, (_, j) => [mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]);
  });
}
function point(a, axis, spec, t) {
  const [ax, az] = axis,
    [x, z] = a;
  const height = mix(-1.2, spec.height, t);
  const noise = ridge(x, z, height);
  const emerge = Math.max(0, (height - 2.19) / (spec.height - 2.19));
  const v = emerge * (1 - emerge) * 4;
  const flange = 0.038 * Math.sin(emerge * 8.1 + 0.43 * x) * v;
  const brokenFoot = spec.taper > 0.5 ? 0.74 * cubic(emerge * 3.6) + 0.26 * emerge : emerge;
  const inward = 1.008 * (1 - emerge) + emerge - spec.taper * brokenFoot + flange;
  const knuckle = (0.15 * emerge + 0.85 * v) * spec.amplitude * noise;
  const [dx, dz] = [x - ax, z - az],
    r = Math.hypot(dx, dz);
  return [
    ax + dx * inward + spec.lean[0] * emerge + (dx / r) * knuckle,
    height + 0.36 * t * t * Math.sin(x * 0.19 + z * 0.28) + 0.19 * t * noise,
    az + dz * inward + spec.lean[1] * emerge + (dz / r) * knuckle,
  ];
}
function walls(out, rows, spec, level) {
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = 0; j < rows[i].length; j++) {
      const k = (j + 1) % rows[i].length;
      const vertices = [rows[i][j], rows[i][k], rows[i + 1][k], rows[i + 1][j]];
      const [a, b, c, d] = vertices;
      const [x, y, z] = a.map((v, i) => (v + b[i] + c[i] + d[i]) * 0.25);
      const cut = y + Math.sin(x * 0.11 + z * 0.17) * 0.36;
      const bands = Math.cos(cut * 0.94);
      const rockNoise = ridge(x, z, y);
      const damp = y < spec.wetCeiling + 0.22 * rockNoise;
      const face = damp
        ? 'wet'
        : level > 1 && bands < -0.87 && rockNoise > 0.16
          ? 'wallJoint'
          : 'chalk';
      const weight = Math.max(0, Math.min(1, 0.52 + 0.1 * bands + 0.26 * rockNoise));
      const color = damp
        ? tint(finish.damp, finish.ash, 0.33 + 0.27 * rockNoise, 0.96)
        : tint(
            finish.chalk,
            finish.pale,
            weight,
            (face === 'chalk' ? 0.96 : 0.89) + 0.1 * rockNoise,
          );
      const normal = normalize(cross(sub(c, a), sub(d, b)));
      const uv = vertices.map(([x, y, z]) => [x + 0.62 * z, y + 0.3 * z]);
      out.addQuad(face, 'metric:uv', vertices, normal, uv, color);
    }
}
function build(out, lod) {
  const caps = withFootprintCaps(out);
  for (const [i, feature] of survey.features.entries()) {
    const spec = form[i],
      ring = roundOutline(feature.outline, lod);
    const rows = Array.from({ length: yScale[lod] + 1 }, (_, n) =>
      ring.map((p) => point(p, feature.axis, spec, n / yScale[lod])),
    );
    walls(out, rows, spec, lod);
    const top = rows.at(-1);
    const footprint = top.map(([x, , z]) => [x, z]);
    const levels = new Map(top.map(([x, y, z]) => [x + ',' + z, y]));
    caps.addCap(
      i === 2 ? 'chalk' : 'turf',
      'palette:#ffffff',
      footprint,
      [],
      ([x, z]) => levels.get(x + ',' + z) ?? spec.height,
      [0, 1, 0],
      (p) => p,
      i === 2 ? finish.ash : finish.turf,
    );
    const bottom = feature.outline.slice(0, -1).map((p) => point(p, feature.axis, spec, 0));
    caps.addCap(
      'wet',
      'palette:#ffffff',
      bottom.map(([x, , z]) => [x, z]),
      [],
      () => -1.2,
      [0, -1, 0],
      (p) => p,
      finish.damp,
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
