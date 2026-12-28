/** Taipei Dome's titanium shell, concourse glazing and recessed public entrances. */

import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import retainedGrade from './retained-grade.json' with { type: 'json' };

export const surfaces = {
  shell: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.68, metallic: 0.28 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.17 },
  plaza: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.19 },
};

const titanium = ['c4c8c5', 'c0c5c4', 'c1c6c5', 'c5c9c5', 'bec4c3', 'c3c7c5'].map(rgb);
const trim = rgb('9daca8');
const glass = ['485461', '52606b', '475462', '606d77', '45505d'].map(rgb);
const dark = rgb('bec1c1');
const paving = rgb('b4b0a5');
const pier = rgb('d3d4ce');

const domeProfile = [
  [1.0, 15.1],
  [1.005, 20.2],
  [0.998, 24.8],
  [0.978, 30.5],
  [0.948, 36.15],
  [0.903, 42.02],
  [0.85, 46.4],
  [0.782, 51.27],
  [0.701, 55.35],
  [0.598, 58.62],
  [0.49, 60.84],
  [0.363, 62.43],
  [0.232, 63.52],
  [0.106, 63.91],
];
const detail = {
  skyline: { sectors: 18, step: 2, lobbyRows: 1, seams: false, stairCount: 3 },
  district: { sectors: 42, step: 1, lobbyRows: 2, seams: false, stairCount: 7 },
  street: { sectors: 78, step: 1, lobbyRows: 3, seams: true, stairCount: 12 },
  closeup: { sectors: 128, step: 1, lobbyRows: 4, seams: true, stairCount: 18 },
};

function shellPoint(sector, sectors, radius, y) {
  const angle = (2 * Math.PI * sector) / sectors;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const taper = 1 + 0.023 * Math.sin(2 * angle + 0.35) + 0.031 * sin;
  return [
    111.7 * sin * radius * taper + (1 - radius) * 6.3,
    y + (3.7 * cos + 1.35 * Math.sin(2 * angle + 0.7)) * radius * (1 - y / 65),
    78.2 * cos * radius * taper - 3.4 * (1 - radius),
  ];
}

function ringPatch(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}

function roof(out, options) {
  const { sectors } = options;
  const profile = domeProfile.filter(
    (_, i) => i % options.step === 0 || i === domeProfile.length - 1,
  );
  for (let i = 0; i < sectors; i++) {
    for (let ring = 0; ring < profile.length - 1; ring++) {
      const [r0, y0] = profile[ring];
      const [r1, y1] = profile[ring + 1];
      const a = shellPoint(i, sectors, r0, y0);
      const b = shellPoint(i + 1, sectors, r0, y0);
      const c = shellPoint(i + 1, sectors, r1, y1);
      const d = shellPoint(i, sectors, r1, y1);
      const tint = titanium[(i + (i % 3) * 3 + ring) % titanium.length];
      ringPatch(out, 'shell', a, b, c, d, tint);
      if (options.seams && i % (sectors > 100 ? 2 : 3) === 0)
        beam(
          out,
          'edge',
          a.map((v, t) => v + (t === 1 ? 0.025 : 0)),
          d.map((v, t) => v + (t === 1 ? 0.025 : 0)),
          0.075,
          0.067,
          trim,
        );
    }
    const [r, y] = profile.at(-1);
    tri(
      out,
      'shell',
      shellPoint(i, sectors, r, y),
      shellPoint(i + 1, sectors, r, y),
      [6.3, 64, -3.4],
      titanium[2],
    );
  }
}

function slab(out, radius, y1, segments) {
  const { offsets } = retainedGrade.levels.find((level) => level.stations === segments);
  const points = Array.from({ length: segments }, (_, i) => {
    const [x, , z] = shellPoint(i, segments, radius, 0);
    return [x, z];
  });
  const ring = (y) => points.map(([x, z]) => [x, y, z]);
  const lower = points.map(([x, z], i) => [x, offsets[i], z]);
  const upper = ring(y1);
  for (let i = 0; i < segments; i++) {
    const next = (i + 1) % segments;
    quad4(out, 'plaza', lower[i], lower[next], upper[next], upper[i], paving);
  }
  fan(out, 'plaza', upper, paving);
  fan(out, 'plaza', lower.toReversed(), paving);
}

function lobby(out, options) {
  const { sectors, lobbyRows } = options;
  for (let i = 0; i < sectors; i++) {
    const d0 = 0.91 + 0.01 * Math.cos((i * 2 * Math.PI) / sectors);
    const d1 = 0.91 + 0.01 * Math.cos(((i + 1) * 2 * Math.PI) / sectors);
    const at = (sector, radius, t) => {
      const [x, , z] = shellPoint(sector, sectors, radius + t * 0.065, 0);
      const [, h] = shellPoint(sector, sectors, 1, 15.1);
      return [x, 1.3 + (h - 1.3) * t, z];
    };
    for (let row = 0; row < lobbyRows; row++) {
      const t0 = row / lobbyRows;
      const t1 = (row + 1) / lobbyRows;
      ringPatch(
        out,
        'glass',
        at(i, d0, t0),
        at(i + 1, d1, t0),
        at(i + 1, d1, t1),
        at(i, d0, t1),
        glass[(i + row) % glass.length],
      );
    }
    ringPatch(
      out,
      'edge',
      at(i, d0 + 0.019, 0.65),
      at(i + 1, d1 + 0.019, 0.65),
      at(i + 1, d1 + 0.019, 0.76),
      at(i, d0 + 0.019, 0.76),
      dark,
    );
    if (options.lobbyRows > 1) {
      ringPatch(
        out,
        'edge',
        at(i, d0 + 0.014, 0.3),
        at(i + 1, d1 + 0.014, 0.3),
        at(i + 1, d1 + 0.014, 0.365),
        at(i, d0 + 0.014, 0.365),
        pier,
      );
    }
    if (options.seams && i % 2 === 0)
      beam(out, 'edge', at(i, d0 + 0.012, 0.012), at(i, d0 + 0.012, 0.96), 0.58, 0.62, pier);
    const [x0, y0, z0] = at(i, d0, 1);
    const [x1, y1, z1] = at(i + 1, d1, 1);
    const a = [x0, y0, z0];
    const b = [x1, y1, z1];
    ringPatch(
      out,
      'shell',
      a,
      b,
      shellPoint(i + 1, sectors, 1, 15.1),
      shellPoint(i, sectors, 1, 15.1),
      titanium[(i + 1) % titanium.length],
    );
  }
}

function steps(out, options) {
  const count = options.stairCount;
  const stairStart = 77.25;
  const stairRun = retainedGrade.stairToeZ - stairStart;
  for (let i = 0; i < count; i++) {
    const y = 1.29 - (1.2 * i) / count;
    const z = stairStart + (stairRun * i) / count;
    const next = stairStart + (stairRun * (i + 1)) / count;
    abox(out, 'plaza', [-25.1, retainedGrade.stairBaseY - 0.18, z], [24.9, y, next], paving);
  }
  abox(out, 'shell', [-25.1, 5.45, 70.3], [25.1, 5.83, 79.95], titanium[1]);
  for (const x of [-22.5, 22.5])
    abox(out, 'edge', [x - 0.32, 1.3, 77.26], [x + 0.32, 5.45, 77.91], pier);
  if (options.seams) {
    for (let door = 0; door < 8; door++) {
      const x = -19.7 + 5.1 * door;
      abox(out, 'edge', [x - 0.055, 1.3, 72.6], [x + 0.055, 4.1, 72.92], pier);
    }
    abox(out, 'edge', [-19.7, 4.0, 72.6], [16, 4.105, 73.06], pier);
    for (const x of [-24.1, 0, 23.9]) {
      beam(
        out,
        'edge',
        [x, 2.09, 77.42],
        [x, 0.91, retainedGrade.stairToeZ - 0.12],
        0.07,
        0.07,
        pier,
      );
    }
  }
}

function build(out, options) {
  slab(out, 0.98, 1.3, Math.min(options.sectors, 50));
  lobby(out, options);
  roof(out, options);
  steps(out, options);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
