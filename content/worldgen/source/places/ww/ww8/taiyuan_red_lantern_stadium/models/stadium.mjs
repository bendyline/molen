/** Red Lantern Stadium's open saddle and woven scarlet facade. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  skin: { slot: 'wall', graph: 'metal_painted', metallic: 0.29, roughness: 0.68 },
  metal: { slot: 'roof', graph: 'metal_painted', metallic: 0.28, roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.19, roughness: 0.45 },
  track: { slot: 'trim', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.87 },
  seat: { slot: 'trim', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.88 },
};

const base = rgb('a4a197');
const roof = ['b6b7b2', 'b8b9b4', 'c5c3b8', 'b2b4af'].map(rgb);
const red = ['ac514b', 'aa4a48', '943e43', 'a74c46', 'bb5851'].map(rgb);
const screen = rgb('70474a');
const tier = ['744c50', '925e57', 'bc8b74', 'a17d6d', '74716b'].map(rgb);
const pitch = rgb('6e805d');
const running = rgb('a25b58');
const chalk = rgb('e1d2be');
const service = rgb('555d5e');

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function band(out, slot, outer, inner, tint, variation = null) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    face(out, slot, [outer[i], outer[j], inner[j], inner[i]], variation ? variation(i) : tint);
  }
}

function ring(count, y, rx, rz, saddle = 0) {
  return radialRing(y, rx, rz, count).map(([x, y, z]) => [
    x,
    y + saddle * (0.55 + 0.45 * Math.cos(2 * Math.atan2(z / rz, x / rx))),
    z,
  ]);
}

function roofline(out, level, n) {
  const upper = ring(n, 27.3, 137.5, 146.5, 11.5);
  const rim = ring(n, 25.3, 133.2, 142.2, 11.3);
  const silver = ring(n, 30.3, 111.3, 121, 11.55);
  const redInner = ring(n, 30.1, 76.0, 97.5, 10.35);
  const lipBottom = ring(n, 28.3, 76.0, 97.5, 10.35);
  band(
    out,
    'metal',
    upper,
    silver,
    roof[1],
    level === 0 ? null : (i) => roof[Math.floor(i / 2) % roof.length],
  );
  band(
    out,
    'glass',
    silver,
    redInner,
    red[1],
    level === 0 ? null : (i) => red[Math.floor(i / 3) % red.length],
  );
  band(out, 'metal', redInner, lipBottom, roof[0]);
  band(out, 'metal', rim, upper, roof[2]);
  if (level > 0) {
    const underside = (edge) => edge.map(([x, y, z]) => [x, y - 0.23, z]).reverse();
    band(out, 'metal', underside(upper), underside(silver), roof[3]);
    band(out, 'metal', underside(silver), underside(redInner), red[3]);
  }
  if (level < 2) return;
  for (let i = 0; i < n; i += level === 2 ? 2 : 1) {
    beam(
      out,
      'metal',
      [upper[i][0], upper[i][1] + 0.07, upper[i][2]],
      [redInner[i][0], redInner[i][1] + 0.09, redInner[i][2]],
      0.112,
      0.11,
      roof[3],
    );
  }
}

function facade(out, level, n) {
  const foot = ring(n, 1.6, 124, 134);
  const base = ring(n, 7.7, 129, 140);
  const cap = ring(n, 25.3, 133.2, 142.2, 11.3);
  band(out, 'stone', foot, base, roof[3]);
  band(out, 'skin', base, cap, screen, level ? (i) => (i % 4 === 0 ? service : screen) : null);
  if (level === 0) return;
  const rings = [
    ring(n, 7.58, 129.0, 140.12),
    ring(n, 14.75, 132.15, 141.9, 4.5),
    ring(n, 19.77, 134.5, 143.12, 8.2),
    ring(n, 25.43, 134.31, 143.44, 11.3),
  ];
  for (let row = 0; row < rings.length - 1; row++) {
    const lower = rings[row],
      upper = rings[row + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      beam(
        out,
        'skin',
        lower[i],
        upper[j],
        level > 1 ? 0.76 : 1.28,
        0.45,
        red[(Math.floor(i / 2) + row) % red.length],
      );
      beam(
        out,
        'skin',
        lower[j],
        upper[i],
        level > 1 ? 0.71 : 1.15,
        0.42,
        red[(Math.floor(i / 3) + 2 * row + 1) % red.length],
      );
      if (level < 2) continue;
      const mid = lower[i].map((x, k) => (x + lower[j][k]) / 2);
      const top = upper[i].map((x, k) => (x + upper[j][k]) / 2);
      beam(out, 'skin', mid, top, 0.31, 0.26, red[(i + row) % red.length]);
    }
    band(
      out,
      'skin',
      lower,
      ring(
        n,
        7.93 + row * 5.3,
        [129.06, 132.26, 134.62][row],
        [140.19, 142.02, 143.22][row],
        [0, 4.5, 8.2][row],
      ),
      red[2],
    );
  }
}

function trackRing(y, r, straight) {
  const ring = [];
  const subdivisions = [8, 11, 15, 21][straight];
  for (const end of [0, 1])
    for (let i = 0; i <= subdivisions; i++) {
      const a = Math.PI * (end + i / subdivisions);
      ring.push([r * Math.cos(a), y, -r * Math.sin(a) + (end === 0 ? -41.4 : 41.4)]);
    }
  return ring;
}

function field(out, level) {
  const outer = trackRing(0.65, 49.5, level);
  const inner = trackRing(0.655, 36.55, level);
  band(out, 'track', outer, inner, running);
  out.addConvexPolygon('track', 'palette:#ffffff', inner, [0, 1, 0], ([x, , z]) => [x, z], pitch);
  if (!level) return;
  for (let i = 0; i < (level === 1 ? 4 : 10); i++) {
    const r = 36.79 + i * (level === 1 ? 3.34 : 1.22);
    band(out, 'track', trackRing(0.69, r + 0.052, level), trackRing(0.69, r, level), chalk);
  }
  const y = 0.693;
  for (const x of [-34.05, 33.99])
    box(out, 'track', [x, y, -52.5], [x + 0.09, y + 0.005, 52.5], chalk);
  for (const z of [-52.52, -0.04, 52.48])
    box(out, 'track', [-34.0, y, z], [34.0, y + 0.005, z + 0.085], chalk);
  band(out, 'track', ring(20, y, 9.16, 9.16), ring(20, y, 9.055, 9.055), chalk);
}

function bowl(out, level, n) {
  const y0 = 0.64,
    startX = 52,
    startZ = 91;
  const tiers = [2, 5, 10, 18][level];
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers,
      t1 = (i + 1) / tiers;
    const yy = y0 + 24 * t0;
    const floor = ring(n, yy, startX + 63 * t0, startZ + 38 * t0, 4.8 * t0);
    const walk = ring(n, yy + 0.005, startX + 63 * t1, startZ + 38 * t1, 4.8 * t0);
    const upper = ring(n, y0 + 24 * t1, startX + 63 * t1, startZ + 38 * t1, 4.8 * t1);
    const tint = tier[(i + (t0 > 0.57 ? 2 : 0)) % tier.length];
    band(
      out,
      'seat',
      walk,
      floor,
      tint,
      level < 2 ? null : (j) => (j % (level === 2 ? 8 : 10) === 0 ? tier[4] : tint),
    );
    band(out, 'seat', upper, walk, tint);
  }
}

function build(out, level) {
  const n = [16, 26, 48, 84][level];
  loft(out, 'stone', [ring(n, 0, 142, 151), ring(n, 1.5, 141, 150)], base, { cap: false });
  band(out, 'stone', ring(n, 1.5, 141, 150), ring(n, 1.48, 123.25, 133.25), base);
  out.addConvexPolygon(
    'stone',
    'palette:#ffffff',
    ring(n, 0.54, 123.4, 133.4),
    [0, 1, 0],
    ([x, , z]) => [x, z],
    base,
  );
  facade(out, level, n);
  roofline(out, level, n);
  bowl(out, level, n);
  field(out, level);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
