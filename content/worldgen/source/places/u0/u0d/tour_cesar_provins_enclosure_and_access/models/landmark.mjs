import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  cap: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.96 },
  leaf: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'creeping-ivy',
    roughness: 1,
    doubleSided: true,
  },
};

const tones = ['b9b7a7', 'c5c2b2', 'c2bbaa', 'c0bdb0', 'b1b2a7', 'c8c5b7'].map(rgb);
const caps = ['cdc9bb', 'c5c4b7', 'c8c4b4'].map(rgb);
const ivy = ['586641', '65764c', '727e49'].map(rgb);
const paving = rgb('b9b6a7');
const mix = (a, b, t) => a + (b - a) * t;
const offset = (point, d, y) => {
  const [x, z] = point;
  const radius = Math.max(1, Math.hypot(x, z));
  return [x + (d * x) / radius, y, z + (d * z) / radius];
};
const { ring, approach, approachFloor } = site;
const entryGap = (a, b) =>
  (a[0] + b[0]) / 2 < -4.68 && (a[0] + b[0]) / 2 > -8.85 && a[1] > 17.59 && b[1] > 17.59;

function curtain(out, level) {
  for (const [index, a] of ring.entries()) {
    const b = ring[(index + 1) % ring.length];
    if (entryGap(a, b)) continue;
    const n = level === 0 ? 1 : level === 1 ? 3 : level === 2 ? 5 : 9;
    const point = ([x, z, top, base], t) => offset([x, z], mix(1.14, 0, t), mix(base, top, t));
    for (let course = 0; course < n; course++) {
      const low = course / n,
        high = (course + 1) / n;
      quad4(
        out,
        'rubble',
        point(a, low),
        point(b, low),
        point(b, high),
        point(a, high),
        tones[(index * 13 + course * 7) % tones.length],
      );
    }
    const aTop = offset(a, 0, a[2]),
      bTop = offset(b, 0, b[2]);
    const aInside = offset(a, -1.16, a[2]),
      bInside = offset(b, -1.16, b[2]);
    quad4(out, 'cap', bTop, aTop, aInside, bInside, caps[index % caps.length]);
    const aCourt = offset(a, -1.16, a[2] - 1.29),
      bCourt = offset(b, -1.16, b[2] - 1.29);
    quad4(out, 'rubble', bCourt, aCourt, aInside, bInside, tones[(index + 2) % tones.length]);
    const prev = ring[(index + ring.length - 1) % ring.length],
      next = ring[(index + 2) % ring.length];
    if (entryGap(prev, a)) quad4(out, 'rubble', point(a, 0), aTop, aInside, aCourt, tones[1]);
    if (entryGap(b, next)) quad4(out, 'rubble', bCourt, bInside, bTop, point(b, 0), tones[1]);
    if (level >= 1 && index % 5 === 1) {
      const leaf = (u, t) => {
        const p = point(a, t),
          q = point(b, t);
        return p.map((value, axis) => mix(value, q[axis], u) * (axis === 1 ? 1 : 1.0024));
      };
      const fringe = [
        [0.11, 0.971],
        [0.39, 0.989],
        [0.68, 0.98],
        [0.89, 0.938],
        [0.81, 0.89],
        [0.61, 0.873],
        [0.5, level > 1 ? 0.758 : 0.83],
        [0.34, 0.808],
        [0.26, 0.87],
        [0.12, 0.89],
        [0.065, 0.934],
      ];
      const row = fringe.map(([u, t]) => leaf(u, t));
      const cluster = leaf(0.48, 0.924);
      for (const [i, p] of row.entries())
        tri(
          out,
          'leaf',
          p,
          row[(i + 1) % row.length],
          cluster,
          ivy[(index + (i % 4 === 0 ? 1 : 0)) % ivy.length],
        );
    }
  }
}

function approachSpur(out, level) {
  const pick = (i, y) => [approach[i][0], y, approach[i][1]];
  const high = (approachFloor[0] + approachFloor[3]) / 2 + 0.29;
  const low = (approachFloor[1] + approachFloor[2]) / 2 + 0.18;
  const tops = [high, low, low, high];
  quad4(out, 'paving', ...tops.map((y, i) => pick(i, y)).reverse(), paving);
  for (const i of [0, 1, 2, 3]) {
    const j = (i + 1) % 4;
    quad4(
      out,
      'rubble',
      pick(i, tops[i] - 3.6),
      pick(j, tops[j] - 3.6),
      pick(j, tops[j]),
      pick(i, tops[i]),
      tones[(i + 2) % tones.length],
    );
  }
  // The uphill trail meets the west side. Leave that landing open across levels.
  for (const [i, j, segments] of [
    [0, 1, [[0, 1]]],
    [
      3,
      2,
      [
        [0, 0.22],
        [0.57, 0.96],
      ],
    ],
  ]) {
    const y = (t) => mix(tops[i], tops[j], t);
    const start = approach[i],
      end = approach[j];
    const point = (t, h, d) => [mix(start[0], end[0], t) + d, y(t) + h, mix(start[1], end[1], t)];
    const direction = i === 0 ? -1 : 1;
    for (const [a, b] of segments) {
      const h = level === 0 ? 0.54 : 0.62;
      const side = (offset) => [
        point(a, 0, offset),
        point(b, 0, offset),
        point(b, h, offset),
        point(a, h, offset),
      ];
      const outer = side(0),
        inner = side(0.39 * direction);
      const quad = (slot, p, flip = false) =>
        quad4(out, slot, ...(flip ? p.reverse() : p), slot === 'cap' ? caps[0] : tones[3]);
      quad('rubble', outer, direction < 0);
      quad('rubble', inner, direction > 0);
      quad(
        'cap',
        [
          point(a, h, 0),
          point(a, h, 0.39 * direction),
          point(b, h, 0.39 * direction),
          point(b, h, 0),
        ],
        direction < 0,
      );
      quad(
        'rubble',
        [
          point(a, 0, 0),
          point(a, h, 0),
          point(a, h, 0.39 * direction),
          point(a, 0, 0.39 * direction),
        ],
        direction < 0,
      );
      quad(
        'rubble',
        [
          point(b, 0, 0.39 * direction),
          point(b, h, 0.39 * direction),
          point(b, h, 0),
          point(b, 0, 0),
        ],
        direction < 0,
      );
    }
  }
}

function build(out, level) {
  curtain(out, level);
  approachSpur(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['paving'], grade: -6, open: ['leaf'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['paving'], grade: -6, open: ['leaf'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['paving'], grade: -6, open: ['leaf'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['paving'], grade: -6, open: ['leaf'] });
export const buildMaster = buildCloseup;
