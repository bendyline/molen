import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  leaf: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  outer: { slot: 'wall', graph: 'metal_painted', roughness: 0.84 },
  brace: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  track: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  stand: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96 },
  seat: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.87 },
};
const steel = ['b3a48c', 'b8aa92', 'b6a88f', 'b9ac94'].map(rgb);
const petal = ['c9a36e', 'cfaf83', 'baa17a', 'c5a374', 'c9ae83'].map(rgb);
const red = ['a47666', 'a16e61', 'a97968', 'a57463'].map(rgb);
const seat = ['8f9b91', '839b8a', '8e9d93', '83a193', '8f9f90'].map(rgb);
const plinth = rgb('a6a59b'),
  gray = rgb('a4a399'),
  grass = rgb('769069'),
  clay = rgb('a47666'),
  chalk = rgb('c4c1ae');
// Plan dimensions come from OpenStreetMap (ODbL): building=stadium relation 10973916 has a
// round outer ring of about 145.5 m radius (the roof edge) and an oval inner ring of 74.7 m
// east-west by 106.2 m north-south semi-axes (the roof opening and outer track edge). Pitch way
// 789246089 measures about 72.7 m by 103.4 m. Runtime heading 0 keeps +X east.
// The rest is a generic rule: a 12 m running track inside the opening, stands rising from the
// track edge to 11 m inside the outer ring, outer wall and roof feet 6 m inside it, and a base
// ring from 11 m to 2 m inside it.
const outerRadius = 145.5;
const openX = 74.7,
  openZ = 106.2;
const trackWidth = 12;
const pitchX = 36.35,
  pitchZ = 51.7;
const standTop = outerRadius - 11,
  wallFoot = outerRadius - 6,
  braceFoot = outerRadius - 9;
function ellipse(a, x, z, y, r = 1) {
  return [x * r * Math.cos(a), y, z * r * Math.sin(a)];
}
function annular(out, slot, n, inner, outer, color) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    quad4(out, slot, inner(a), inner(b), outer(b), outer(a), color);
  }
}
function grounds(out, n, detail) {
  const inX = openX - trackWidth,
    inZ = openZ - trackWidth;
  abox(out, 'grass', [-pitchX, -1.5, -pitchZ], [pitchX, 0.25, pitchZ], grass);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n;
    tri(
      out,
      'grass',
      [0, 0.22, 0],
      ellipse(b, inX + 4, inZ + 4, 0.22),
      ellipse(a, inX + 4, inZ + 4, 0.22),
      grass,
    );
  }
  annular(
    out,
    'track',
    n,
    (a) => ellipse(a, inX, inZ, 0.28),
    (a) => ellipse(a, openX, openZ, 0.31),
    clay,
  );
  const k = detail === 'master' ? 6 : detail === 'district' ? 3 : 0;
  for (let i = 1; i <= k; i++) {
    const x = inX + (trackWidth * i) / (k + 1),
      z = inZ + (trackWidth * i) / (k + 1);
    annular(
      out,
      'track',
      n,
      (a) => ellipse(a, x, z, 0.335),
      (a) => ellipse(a, x + 0.13, z + 0.13, 0.335),
      chalk,
    );
  }
  annular(
    out,
    'base',
    n,
    (a) => ellipse(a, standTop, standTop, 1.17),
    (a) => ellipse(a, outerRadius - 2, outerRadius - 2, 0),
    plinth,
  );
}
function stands(out, detail, n) {
  const count = detail === 'master' ? 12 : detail === 'district' ? 7 : 3;
  const at = (a, t, dy = 0) =>
    ellipse(
      a,
      openX + (standTop - openX) * t,
      openZ + (standTop - openZ) * t,
      0.39 + 20.45 * t + dy,
    );
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    for (let k = 0; k < count; k++) {
      const t = k / count,
        T = (k + 1) / count;
      const p = at(a, t),
        q = at(b, t),
        r = at(b, T),
        s = at(a, T);
      quad4(
        out,
        k % 5 === 0 ? 'stand' : 'seat',
        p,
        q,
        r,
        s,
        k % 5 === 0 ? gray : seat[(k + i) % 5],
      );
      if (detail === 'master' && k % 2 === 0)
        quad4(out, 'stand', at(a, t, -0.2), at(b, t, -0.2), q, p, gray);
    }
    const low = ellipse(a, wallFoot, wallFoot, 1.16),
      base = ellipse(b, wallFoot, wallFoot, 1.16);
    quad4(out, 'outer', low, at(a, 1), at(b, 1), base, red[i % 4]);
  }
}
function roofPetal(out, k, detail) {
  const count = 8,
    a0 = (k * 2 * Math.PI) / count;
  const r = detail === 'master' ? 16 : detail === 'district' ? 9 : 4;
  const d = detail === 'master' ? 6 : detail === 'district' ? 3 : 2;
  function shell(t, f, off = 0) {
    const a = a0 + ((t + 0.13 * f) * 2 * Math.PI) / count;
    const wav = Math.sin(Math.PI * t);
    const outer = 1 + 0.022 * wav - 0.028 * Math.pow(1 - t, 2) * f;
    const h =
      29.6 + 3.42 * Math.pow(wav, 1.4) + 4.78 * f + 3.1 * Math.sin(Math.PI * f) * (0.7 + 0.3 * t);
    // The shell spans the mapped roof opening (f = 0) to the mapped outer ring (f = 1).
    return ellipse(
      a,
      (openX + (outerRadius - openX) * f) * outer,
      (openZ + (outerRadius - openZ) * f) * outer,
      h + off,
    );
  }
  for (let i = 0; i < r; i++)
    for (let j = 0; j < d; j++) {
      const a = i / r,
        b = (i + 1) / r,
        t = j / d,
        T = (j + 1) / d;
      const p = shell(a, t),
        q = shell(b, t),
        s = shell(b, T),
        v = shell(a, T);
      const P = shell(a, t, -1.11),
        Q = shell(b, t, -1.11),
        S = shell(b, T, -1.11),
        V = shell(a, T, -1.11);
      tri(out, 'leaf', p, q, s, petal[(k + i) % 5]);
      tri(out, 'leaf', p, s, v, petal[(k + i) % 5]);
      tri(out, 'brace', P, S, Q, steel[k % 4]);
      tri(out, 'brace', P, V, S, steel[k % 4]);
      if (j === 0) quad4(out, 'outer', p, q, Q, P, red[k % 4]);
      if (j === d - 1) quad4(out, 'brace', s, v, V, S, steel[(k + i) % 4]);
    }
  const n = detail === 'master' ? 9 : detail === 'district' ? 4 : 1;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      a = a0 + (t * 2 * Math.PI) / count;
    const foot = ellipse(a, wallFoot, wallFoot, 1.2),
      thetop = shell(t, 0.96, -1.13);
    beam(out, 'brace', foot, thetop, 0.64, 0.71, steel[(k + i) % 4]);
    if (detail === 'master')
      beam(
        out,
        'brace',
        ellipse(a, braceFoot, braceFoot, 8.61),
        shell(t + 0.022, 0.78, -1.16),
        0.39,
        0.42,
        steel[(i + 1) % 4],
      );
  }
}
function make(out, detail) {
  const n = detail === 'master' ? 96 : detail === 'district' ? 50 : 14;
  grounds(out, n, detail);
  annular(
    out,
    'base',
    n,
    (a) => ellipse(a, outerRadius - 2, outerRadius - 2, 0),
    (a) => ellipse(a, outerRadius - 2, outerRadius - 2, -1.5),
    plinth,
  );
  stands(out, detail, n);
  for (let k = 0; k < 8; k++) roofPetal(out, k, detail);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
