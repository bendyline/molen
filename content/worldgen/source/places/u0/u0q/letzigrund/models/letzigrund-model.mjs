import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'gravel', roughness: 0.96 },
  timber: { slot: 'roof', graph: 'wood_plain', roughness: 0.89 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#c9d8db', roughness: 0.45 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: 0.93 },
};
const track = rgb('aa654f'),
  lane = rgb('eaded0'),
  timber = rgb('947156');
const seats = ['98504b', 'a65a54', 'a3504b', '8c4a46', '96524e', 'a65a4f'].map(rgb);
const roof = ['929477', '8a8e6f', '919572', '898e74', '9b9b7f'].map(rgb);
const steel = rgb('9a9790'),
  edgeColor = rgb('974d45'),
  bright = rgb('c0c2b8');
const gray = rgb('9d9f95'),
  concrete = rgb('aaa99f'),
  pavement = rgb('a5a69b');
const glass = rgb('536a74'),
  solar = rgb('425967'),
  green = rgb('617e54');
const frame = footballFrame(site),
  { p, xy } = frame;
const h = (y) => site.fieldY + y;
const at = ([u, v], y) => p(u, y, v);
const edge = (a, b, t) => a.map((v, k) => mix(v, b[k], t));

/** A regulation lane shares the same straight and bend subdivision at every radius. */
function trackRing(radius, level, straight = [1, 2, 4, 5][level]) {
  const arc = [5, 10, 17, 24][level],
    a = site.track.straight / 2;
  const result = [];
  for (const sign of [1, -1]) {
    for (let i = 0; i < straight; i++)
      result.push([mix(-sign * a, sign * a, i / straight), sign * radius]);
    for (let i = 0; i < arc; i++) {
      const theta = (sign === 1 ? Math.PI / 2 : -Math.PI / 2) - (Math.PI * i) / arc;
      result.push([sign * a + radius * Math.cos(theta), radius * Math.sin(theta)]);
    }
  }
  return result;
}

function athletics(out, mesh, level) {
  const { innerRadius, laneWidth: width, laneCount } = site.track;
  const field = trackRing(innerRadius, level),
    outer = trackRing(innerRadius + width * laneCount, level);
  const shape = trackRing(innerRadius, level, 1).map(([u, v]) => xy(u, v));
  if (
    !mesh.addCap(
      'turf',
      'palette:#ffffff',
      shape,
      [],
      () => h(-0.026),
      [0, 1, 0],
      (q) => q,
      green,
    )
  )
    throw Error('Letzigrund track infield could not be triangulated');
  stadiumBand(out, 'turf', frame, outer, 0.019, field, 0.019, track);
  for (let j = 0; j <= laneCount; j += level === 0 ? 2 : 1) {
    const r = innerRadius + j * width;
    stadiumBand(
      out,
      'mark',
      frame,
      trackRing(r + 0.039, level),
      0.032,
      trackRing(r - 0.021, level),
      0.032,
      lane,
    );
  }
  if (level < 1) return;
  frame.rect(out, 'turf', -61.7, 46.51, 46.31, 49.32, 0.023, track);
  for (const v of [46.43, 47.62, 48.81])
    frame.rect(out, 'mark', -61.4, 46.19, v, v + 0.053, 0.037, lane);
  for (const u of [-41.9, 17.24, 42.17]) {
    frame.rect(
      out,
      'mark',
      u,
      u + 0.068,
      innerRadius + 0.03,
      innerRadius + width * laneCount - 0.015,
      0.036,
      lane,
    );
    if (level >= 2) frame.rect(out, 'mark', u + 0.08, u + 0.121, 46.42, 49.16, 0.037, lane);
  }
}

function roofCover(out, level) {
  const ring = site.sections.filter((_, i) => i % [4, 2, 1, 1][level] === 0);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const A = at(a.foot, a.outerY),
      B = at(b.foot, b.outerY),
      C = at(b.lip, b.innerY),
      D = at(a.lip, a.innerY);
    tri(out, 'roof', D, C, B, roof[Math.floor(i / 2) % roof.length]);
    tri(out, 'roof', D, B, A, roof[Math.floor(i / 2) % roof.length]);
    const shift = (q, dy) => q.map((n, k) => (k === 1 ? n + dy : n));
    quad4(out, 'frame', A, B, shift(B, -0.63), shift(A, -0.63), edgeColor);
    quad4(out, 'frame', C, D, shift(D, -0.29), shift(C, -0.29), edgeColor);
    if (level >= 1) {
      tri(out, 'timber', shift(A, -0.34), shift(B, -0.34), shift(C, -0.34), timber);
      tri(out, 'timber', shift(A, -0.34), shift(C, -0.34), shift(D, -0.34), timber);
    }
    // Generic placement of the operator's published 2,500 m2 of photovoltaics: the southernmost roof
    // sections (both feet more than 30.5 m south of the anchor), about 2,540 m2 at full detail.
    if (Math.min(frame.xy(...a.foot)[1], frame.xy(...b.foot)[1]) > 30.5) {
      const left = edge(A, B, 0.12),
        right = edge(A, B, 0.88),
        endLeft = edge(D, C, 0.12),
        endRight = edge(D, C, 0.88);
      const L = shift(edge(left, endLeft, 0.23), 0.1),
        R = shift(edge(right, endRight, 0.23), 0.1);
      const U = shift(edge(left, endLeft, 0.63), 0.1),
        V = shift(edge(right, endRight, 0.63), 0.1);
      tri(out, 'glass', U, V, R, solar);
      tri(out, 'glass', U, R, L, solar);
      if (level >= 2) beam(out, 'frame', edge(L, U, 0.54), edge(R, V, 0.54), 0.068, 0.083, bright);
    }
  }
}

function supportsAndLights(out, level) {
  for (let i = 0; i < 31; i++) {
    const a = site.sections[4 * i],
      t = i / 31;
    const tip = edge(a.lip, a.foot, 0.042),
      shaft = edge(tip, [0, 0], 0.045 + (i % 5) * 0.015);
    const y = a.innerY + 0.06,
      top = 26.53 + 0.58 * Math.sin(t * Math.PI * 2) + 0.16 * (i % 3);
    const A = at(tip, y),
      B = at(shaft, top);
    if (level === 0) {
      for (const [x, z] of [
        [0.14, 0],
        [0, 0.14],
      ]) {
        const X = [A[0] - x, A[1], A[2] - z],
          Y = [A[0] + x, A[1], A[2] + z];
        tri(out, 'frame', X, Y, B, steel);
        tri(out, 'frame', Y, X, B, steel);
      }
      continue;
    }
    beam(out, 'frame', A, B, 0.213, 0.243, steel);
    const foot = edge(a.foot, a.lip, 0.23),
      head = edge(a.foot, a.lip, 0.55);
    const laneLeg = edge(a.lip, a.foot, 0.41),
      leg = at(foot, 6.74);
    beam(out, 'frame', leg, at(head, mix(a.outerY, a.innerY, 0.53) - 0.33), 0.57, 0.68, gray);
    beam(
      out,
      'frame',
      at(laneLeg, 9.18),
      at(edge(head, a.lip, 0.2), mix(a.outerY, a.innerY, 0.61) - 0.34),
      0.37,
      0.42,
      bright,
    );
    if (level >= 2) {
      beam(
        out,
        'frame',
        at(head, mix(a.outerY, a.innerY, 0.53) - 0.32),
        at(a.lip, a.innerY - 0.39),
        0.23,
        0.38,
        gray,
      );
      const count = level === 2 ? 4 : 7;
      const normal = Math.hypot(...a.lip);
      const dir = [-a.lip[0] / normal, -a.lip[1] / normal];
      for (let j = 0; j < count; j++) {
        const anchor = edge(A, B, mix(0.47, 0.98, j / (count - 1)));
        const end = [
          anchor[0] + frame.xy(dir[0], dir[1])[0] - site.center[0],
          anchor[1] - 0.16,
          anchor[2] + frame.xy(dir[0], dir[1])[1] - site.center[1],
        ];
        beam(out, 'mark', edge(anchor, end, 0.25), edge(anchor, end, 0.71), 0.2, 0.35, bright);
      }
    }
  }
}

function publicRamp(out, level) {
  const sections = site.sections.filter((_, i) => i % [4, 4, 2, 2][level] === 0);
  for (const [i, a] of sections.entries()) {
    const b = sections[(i + 1) % sections.length];
    const street = (s) => Math.max(5.22, Math.min(9.8, s.grade - site.fieldY + 0.09));
    const A = at(a.foot, street(a)),
      B = at(b.foot, street(b));
    const C = at(edge(b.foot, b.lip, 0.46), 8.24),
      D = at(edge(a.foot, a.lip, 0.46), 8.24);
    tri(out, 'concrete', A, D, C, pavement);
    tri(out, 'concrete', A, C, B, pavement);
    const ground = ([x, y, z]) => [x, h(-1.93), z];
    tri(out, 'wall', A, B, ground(B), gray);
    tri(out, 'wall', A, ground(B), ground(A), gray);
    if (level === 0) continue;
    const f = wallFace(xy(...b.foot), xy(...a.foot)),
      w = f.length;
    if (w < 2.7) continue;
    const low = Math.min(street(a), street(b));
    fbox(out, 'frame', f, 0.14, w - 0.16, h(low - 0.41), h(low + 0.15), 0.01, 0.16, edgeColor);
    if (Math.min(a.foot[1], b.foot[1]) > 57) {
      const g = wallFace(xy(...edge(b.foot, b.lip, 0.22)), xy(...edge(a.foot, a.lip, 0.22)));
      fbox(out, 'concrete', g, 0, g.length, h(7.48), h(8.7), -0.82, 0.26, concrete);
      fbox(out, 'glass', g, 0.18, g.length - 0.18, h(8.7), h(12.48), -0.11, 0.07, glass);
      if (level >= 2) {
        const columns = Math.max(2, Math.round(g.length / 4.2));
        for (let j = 0; j < columns; j++) {
          const u = (g.length * j) / columns + 0.05;
          fbox(out, 'frame', g, u - 0.065, u + 0.065, h(8.7), h(12.49), 0.057, 0.155, bright);
        }
      }
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  athletics(out, mesh, level);
  spectatorTier(
    out,
    frame,
    { front: [92.55, 50.32, 41.65], back: [109.51, 65.61, 47.9], height: [0.55, 10.86], rows: 33 },
    seats,
    level,
  );
  publicRamp(out, level);
  roofCover(out, level);
  supportsAndLights(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4 });
export const buildMaster = buildCloseup;
