import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  stand: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  track: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  seats: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const metal = ['b8bcb5', 'bcc0b8', 'b5b8b2', 'b6bab5'].map(rgb);
const seat = ['477397', 'c5924f', '99504c', '528372', 'c89c55'].map(rgb);
const edge = rgb('abaea7'),
  gray = rgb('a5a698'),
  soft = rgb('aaa99d');
const grass = rgb('78916b'),
  clay = rgb('a57766'),
  chalk = rgb('c7c4ab');
function ellipse(a, x, z, y, r = 1) {
  const c = Math.cos(a),
    t = Math.sin(a);
  // Extend the straight sides of the oval around a regulation-size field.
  if (x <= 130 && y < 23.5) {
    const end = Math.max(0, Math.min(1, (130 - x) / 36));
    const k = Math.pow(Math.abs(c), 0.74),
      l = Math.pow(Math.abs(t), 0.74);
    return [x * (c + (Math.sign(c) * k - c) * end), y, z * (t + (Math.sign(t) * l - t) * end)];
  }
  return [x * r * c, y, z * r * t];
}
function strip(out, mat, n, inner, outer, color) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    quad4(out, mat, inner(a), inner(b), outer(b), outer(a), color);
  }
}
function stadiumGround(out, n, detail) {
  abox(out, 'grass', [-51, -1.5, -32], [51, 0.27, 32], grass);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    tri(out, 'grass', [0, 0.22, 0], ellipse(b, 88, 49, 0.22), ellipse(a, 88, 49, 0.22), grass);
  }
  strip(
    out,
    'track',
    n,
    (a) => ellipse(a, 79, 43, 0.31),
    (a) => ellipse(a, 94, 56, 0.32),
    clay,
  );
  const lanes = detail === 'master' ? 5 : detail === 'district' ? 3 : 0;
  for (let i = 1; i <= lanes; i++) {
    strip(
      out,
      'stand',
      n,
      (a) => ellipse(a, 79 + (15 * i) / (lanes + 1), 43 + (13 * i) / (lanes + 1), 0.345),
      (a) => ellipse(a, 79.13 + (15 * i) / (lanes + 1), 43.13 + (13 * i) / (lanes + 1), 0.345),
      chalk,
    );
  }
}
function lowerBowl(out, n, detail) {
  const steps = detail === 'master' ? 13 : detail === 'district' ? 7 : 3;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    const g = ellipse(a, 139, 121, -1.5),
      G = ellipse(b, 139, 121, -1.5);
    quad4(out, 'base', g, ellipse(a, 137, 119, 1.12), ellipse(b, 137, 119, 1.12), G, gray);
    const low = ellipse(a, 137, 119, 1.11),
      high = ellipse(a, 130, 106, 22.7);
    quad4(out, 'stand', low, high, ellipse(b, 130, 106, 22.7), ellipse(b, 137, 119, 1.11), soft);
    for (let k = 0; k < steps; k++) {
      const u = k / steps,
        v = (k + 1) / steps;
      const at = (angle, f, off) => ellipse(angle, 94 + 36 * f, 56 + 50 * f, 0.28 + 22.3 * f + off);
      const p = at(a, u, 0.13),
        q = at(b, u, 0.13),
        r = at(b, v, 0.11),
        s = at(a, v, 0.11);
      quad4(
        out,
        k % 5 === 0 ? 'stand' : 'seats',
        p,
        q,
        r,
        s,
        k % 5 === 0
          ? gray
          : seat[
              Math.abs(Math.sin(a)) < 0.25
                ? 0
                : Math.abs(Math.sin(a)) < 0.75
                  ? 1
                  : Math.sin(a) > 0
                    ? 2
                    : 3
            ],
      );
      if (detail === 'master' && k % 2 === 0) {
        quad4(out, 'stand', at(a, u, -0.27), at(b, u, -0.27), q, p, gray);
      }
    }
  }
}
function horn(out, start, end, detail) {
  const n = detail === 'master' ? 60 : detail === 'district' ? 29 : 8;
  const across = detail === 'master' ? 7 : detail === 'district' ? 4 : 3;
  const shell = (a, f, off = 0) => {
    const A = start + (end - start) * a;
    const y = 30.7 + 7.6 * Math.pow(Math.abs(2 * a - 1), 2.03) + 4.2 * Math.sin(Math.PI * a);
    // Ways 664472008 and 664472009 show a much deeper western canopy.
    const west = start > Math.PI;
    const inner = west ? 52 : 69;
    const x = west ? 126 + 19 * f : 119 + 23 * f;
    const z = Math.sin(A) * (inner + (130 - inner) * f) + (west ? 0 : 14 * (1 - f));
    return [x * Math.cos(A), y + 2.2 * Math.sin(Math.PI * f) + 1.5 * f + off, z];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < across; j++) {
      const a = i / n,
        b = (i + 1) / n,
        f = j / across,
        F = (j + 1) / across;
      const p = shell(a, f),
        q = shell(b, f),
        r = shell(b, F),
        s = shell(a, F);
      const P = shell(a, f, -1.26),
        Q = shell(b, f, -1.26),
        R = shell(b, F, -1.26),
        S = shell(a, F, -1.26);
      tri(out, 'roof', p, q, r, metal[(i + j) % 4]);
      tri(out, 'roof', p, r, s, metal[(i + j) % 4]);
      tri(out, 'steel', P, R, Q, edge);
      tri(out, 'steel', P, S, R, edge);
      if (i === 0) quad4(out, 'steel', p, s, S, P, edge);
      if (i === n - 1) quad4(out, 'steel', q, Q, R, r, edge);
      if (j === across - 1) quad4(out, 'steel', r, s, S, R, metal[(i + 1) % 4]);
      if (j === 0) quad4(out, 'steel', p, q, Q, P, edge);
    }
  const supports = detail === 'master' ? 17 : detail === 'district' ? 10 : 5;
  for (let i = 0; i < supports; i++) {
    const u = 0.028 + (0.944 * i) / (supports - 1),
      a = start + (end - start) * u;
    const ground = ellipse(a, 137, 119, 0.62),
      t = shell(u, 0.87, -0.84);
    beam(out, 'steel', ground, t, 0.81, 0.86, metal[i % 4]);
    if (detail !== 'skyline') {
      const v = u + (i % 2 === 0 && u < 0.9 ? 0.035 : -0.035);
      beam(
        out,
        'steel',
        ellipse(a, 137, 119, 0.7),
        shell(v, 0.65, -0.72),
        0.63,
        0.67,
        metal[(i + 2) % 4],
      );
    }
  }
}
function make(out, detail) {
  const n = detail === 'master' ? 96 : detail === 'district' ? 48 : 16;
  stadiumGround(out, n, detail);
  lowerBowl(out, n, detail);
  horn(out, 0.32, Math.PI - 0.16, detail);
  horn(out, Math.PI + 0.12, 2 * Math.PI - 0.02, detail);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
