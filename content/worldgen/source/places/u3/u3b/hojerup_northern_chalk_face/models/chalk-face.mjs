import profile from '../face-profile.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  chalk: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 1 },
  flint: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 1 },
};
const pale = rgb('eeeede'),
  base = rgb('cdc6b1'),
  edgeColor = rgb('565447'),
  flint = rgb('aaa99d');
const clamp = (x) => Math.max(0, Math.min(1, x)),
  smooth = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  },
  mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
function random(i, j) {
  let x = (Math.imul(i + 7937, 1103515245) ^ Math.imul(j + 3191, 1597334677)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 2246822519);
  x ^= x >>> 13;
  return (x >>> 0) / 4294967295;
}
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = smooth(x - i),
    v = smooth(y - j),
    a = random(i, j) * (1 - u) + random(i + 1, j) * u,
    b = random(i, j + 1) * (1 - u) + random(i + 1, j + 1) * u;
  return a * (1 - v) + b * v;
}
function station(s) {
  s = Math.max(0, Math.min(profile.length, s));
  let j = 1;
  while (j < profile.stations.length - 1 && profile.stations[j].along < s) j++;
  const a = profile.stations[j - 1],
    b = profile.stations[j],
    t = (s - a.along) / (b.along - a.along),
    dx = b.p[0] - a.p[0],
    dz = b.p[1] - a.p[1],
    len = Math.hypot(dx, dz);
  return {
    along: s,
    p: mix(a.p, b.p, t),
    height: a.height + (b.height - a.height) * t,
    innerHeight: a.innerHeight + (b.innerHeight - a.innerHeight) * t,
    normal: [-dz / len, dx / len],
  };
}
function point(s, y, lift = 0) {
  const q = station(s),
    u = clamp(y / q.height),
    ends = smooth(Math.min(s, profile.length - s) / 4),
    bell = Math.sin(Math.PI * u),
    relief =
      0.075 + ends * bell * (0.1 + 0.24 * noise(s / 7, y / 3) + 0.16 * noise(s / 2.6, y / 1.2));
  return [q.p[0] + q.normal[0] * (relief + lift), y, q.p[1] + q.normal[1] * (relief + lift)];
}
function tint(s, y) {
  const weather = smooth((y - 2.3) / 2.5),
    varied = 0.965 + 0.055 * noise(s / 11, y / 3.5),
    stone = mix(base, pale, weather).map((c) => Math.min(1, c * varied)),
    end = smooth(Math.min(s, profile.length - s) / 5);
  return mix(edgeColor, stone, end);
}
function tri(out, slot, a, b, c, color) {
  out.addTriangle(
    slot,
    'metric:uv',
    [a, b, c],
    normalFor(a, b, c),
    [
      [a[0], a[1]],
      [b[0], b[1]],
      [c[0], c[1]],
    ],
    color,
  );
}
function quad(out, slot, a, b, c, d, color, flip = false) {
  if (flip) {
    tri(out, slot, a, c, b, color);
    tri(out, slot, a, d, c, color);
  } else {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  }
}
function build(out, d) {
  const columns = [];
  for (let i = 0; i < profile.stations.length - 1; i++) {
    const a = profile.stations[i].along,
      b = profile.stations[i + 1].along,
      sub = [1, 1, 2, 3][d];
    for (let k = 0; k < sub; k++) columns.push(a + ((b - a) * k) / sub);
  }
  columns.push(profile.length);
  const rows = [3, 9, 18, 28][d];
  function vertex(i, j) {
    const s = columns[i],
      q = station(s);
    if (j === 0) return point(s, 0);
    if (j === rows) return point(s, q.height - 0.025);
    const side =
        i === 0 || i === columns.length - 1
          ? 0
          : (columns[Math.min(columns.length - 1, i + 1)] - columns[Math.max(0, i - 1)]) *
            0.15 *
            (random(i, j) - 0.5),
      at = s + side,
      u = (j + 0.45 * (random(i + 129, j + 57) - 0.5)) / rows;
    return point(at, (station(at).height - 0.025) * u);
  }
  for (let i = 0; i < columns.length - 1; i++)
    for (let j = 0; j < rows; j++) {
      const a = vertex(i, j),
        b = vertex(i + 1, j),
        c = vertex(i + 1, j + 1),
        e = vertex(i, j + 1),
        s = (columns[i] + columns[i + 1]) / 2,
        y = (a[1] + b[1] + c[1] + e[1]) / 4,
        color = tint(s, y);
      if ((i + j) % 2) {
        tri(out, 'chalk', a, b, e, color);
        tri(out, 'chalk', b, c, e, color);
      } else quad(out, 'chalk', a, b, c, e, color);
    }
  // The top closure retains exactly the reviewed 90 sampled contacts at every tier.
  for (let i = 0; i < profile.stations.length - 1; i++) {
    const a = profile.stations[i],
      b = profile.stations[i + 1],
      inner = (s) => [
        s.p[0] - s.normal[0] * 0.25,
        s.innerHeight - 0.04,
        s.p[1] - s.normal[1] * 0.25,
      ];
    quad(
      out,
      'chalk',
      point(a.along, a.height - 0.025),
      inner(a),
      inner(b),
      point(b.along, b.height - 0.025),
      tint((a.along + b.along) / 2, (a.height + b.height) / 2),
      true,
    );
  }
  if (d > 0) {
    const bands = d === 1 ? [4.6, 7.3, 11.2, 15.4] : [3.6, 4.7, 6.4, 8.0, 10.8, 13.1, 15.8, 18.5],
      step = d === 1 ? 2.6 : d === 2 ? 1.4 : 0.9;
    for (const [k, height] of bands.entries())
      for (let s = 1; s < profile.length - 1; s += step) {
        const end = Math.min(profile.length - 1, s + step * 0.95),
          middle = (s + end) / 2;
        if (noise(middle / 5.2, k * 5.1) < 0.35) continue;
        const y = (v) =>
            height + 0.46 * Math.sin(v * 0.066 + k * 1.67) + 0.16 * Math.sin(v * 0.29 + k * 0.8),
          w = (v) => 0.022 + 0.095 * noise(v / 3.2, k + 100),
          a = y(s),
          b = y(end);
        if (a + w(s) > station(s).height - 0.35 || b + w(end) > station(end).height - 0.35)
          continue;
        const alpha =
            smooth(Math.min(s, profile.length - end) / 5) *
            (0.35 + 0.65 * noise(middle / 7, k + 40)),
          col = mix(tint(middle, (a + b) / 2), flint, alpha);
        quad(
          out,
          'flint',
          point(s, a, 0.012),
          point(end, b, 0.012),
          point(end, b + w(end), 0.012),
          point(s, a + w(s), 0.012),
          col,
        );
      }
  }
  // The rear remains native terrain. The narrow terminal return is tinted into stock earth.
  for (const [s, rev] of [
    [0, false],
    [profile.length, true],
  ]) {
    const q = station(s),
      a = point(s, 0),
      b = point(s, q.height - 0.025),
      c = [q.p[0] - 0.25 * q.normal[0], q.innerHeight - 0.04, q.p[1] - 0.25 * q.normal[1]],
      e = [c[0], 0, c[2]];
    quad(out, 'chalk', a, b, c, e, edgeColor, rev);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['chalk'], maxTriangles: 1000 }),
  buildDistrict = outward((out) => build(out, 1), { ground: ['chalk'], maxTriangles: 4000 }),
  buildStreet = outward((out) => build(out, 2), { ground: ['chalk'] }),
  buildCloseup = outward((out) => build(out, 3), { ground: ['chalk'] }),
  buildMaster = buildCloseup;
