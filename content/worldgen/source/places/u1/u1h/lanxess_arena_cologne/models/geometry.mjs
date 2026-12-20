import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from './site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.84 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.66, metallic: 0.11 },
  frames: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.72, metallic: 0.11 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'arena curtain glass',
    roughness: 0.25,
    metallic: 0.15,
  },
};
const granite = rgb('838786');
const silver = rgb('bac0bf');
const metal = rgb('8fa3ab');
const beamBlue = rgb('597686');
const glazing = ['506d75', '5b777d', '587278', '607d85'].map(rgb);
const concrete = ['949996', 'a6aaa7', 'aaaca8', '9daba7'].map(rgb);
const roof = ['c2c9c7', 'd1d5d1', 'cbd0cc', 'c6ccc9'].map(rgb);
const baseY = -5.6;
const canopyEave = 30.8;
export const arenaOutline = controls.bodyOutline;
export const archOutline = controls.archOutline;
export const attachedFoyerOutlines = controls.annexes.map((row) => row.outline);
const body = outwardRing(arenaOutline);
const shell = outwardRing(controls.coreOutline);
const hub = [2.04, 3.28];
const ringPoint = (p, y, s = 1) => [hub[0] + (p[0] - hub[0]) * s, y, hub[1] + (p[1] - hub[1]) * s];
const value = (source, values, p) => values[source.indexOf(p)];

function foundations(out) {
  for (let i = 0; i < body.length; i++) {
    const a = body[i],
      b = body[(i + 1) % body.length];
    quad4(
      out,
      'granite',
      [a[0], baseY, a[1]],
      [b[0], baseY, b[1]],
      [b[0], 0.95, b[1]],
      [a[0], 0.95, a[1]],
      granite,
    );
  }
  for (const wing of controls.annexes) {
    const ring = outwardRing(wing.outline);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const [ga, gb] = [value(wing.outline, wing.grade, a), value(wing.outline, wing.grade, b)];
      quad4(
        out,
        'concrete',
        [a[0], ga - 0.33, a[1]],
        [b[0], gb - 0.33, b[1]],
        [b[0], wing.height, b[1]],
        [a[0], wing.height, a[1]],
        concrete[i % 4],
      );
    }
    for (const face of wing.roofTriangles) {
      const [a, b, c] = face.map((i) => [wing.outline[i][0], wing.height, wing.outline[i][1]]);
      tri(out, 'roof', a, b, c, silver);
    }
  }
}

function glazingBands(out, detail) {
  const skyline = detail === 'skyline';
  const near = detail === 'closeup' || detail === 'street';
  for (let i = 0; i < shell.length; i++) {
    const a = shell[i],
      b = shell[(i + 1) % shell.length];
    const lowA = value(controls.coreOutline, controls.coreGrade, a) + 0.28;
    const lowB = value(controls.coreOutline, controls.coreGrade, b) + 0.28;
    const face = wallFace(a, b);
    const [cx, cz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const portal = (cz < -62 && Math.abs(cx) < 19) || (cz > 46 && Math.abs(cx) > 22);
    const plinthA = portal ? lowA : Math.max(1.04, lowA);
    const plinthB = portal ? lowB : Math.max(1.04, lowB);
    quad4(
      out,
      'concrete',
      ringPoint(a, baseY),
      ringPoint(b, baseY),
      ringPoint(b, plinthB),
      ringPoint(a, plinthA),
      concrete[i % 4],
    );
    quad4(
      out,
      'glass',
      ringPoint(a, plinthA),
      ringPoint(b, plinthB),
      ringPoint(b, 25.5, 0.988),
      ringPoint(a, 25.5, 0.988),
      glazing[i % 4],
    );
    quad4(
      out,
      'concrete',
      ringPoint(a, 25.5, 0.988),
      ringPoint(b, 25.5, 0.988),
      ringPoint(b, 29.7, 0.964),
      ringPoint(a, 29.7, 0.964),
      silver,
    );
    if (skyline) continue;
    for (const [y, scale, thick] of [
      [7.8, 0.996, 0.26],
      [13.88, 0.995, 0.2],
      [20.16, 0.992, 0.24],
      [26.3, 0.986, 0.37],
      [29.5, 0.965, 0.19],
    ]) {
      if (detail === 'district' && y === 13.88) continue;
      const ca = ringPoint(a, y, scale),
        cb = ringPoint(b, y, scale);
      beam(out, 'frames', ca, cb, thick, 0.27, metal);
    }
    if (face.length < 1.5) continue;
    const count = near ? Math.max(1, Math.round(face.length / 3.4)) : 1;
    for (let j = 0; j < count; j++) {
      const t = (j + 0.08) / count;
      const pr = (j + 0.22) / count;
      const x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t;
      const tx = a[0] + (b[0] - a[0]) * pr,
        tz = a[1] + (b[1] - a[1]) * pr;
      const bottom = lowA + (lowB - lowA) * t;
      beam(
        out,
        'steel',
        ringPoint([x, z], bottom + 0.38, 1.009),
        ringPoint([tx, tz], 26.2, 0.999),
        near ? 0.29 : 0.41,
        0.3,
        silver,
      );
      if (near && portal) {
        const center = ((j + 0.54) * face.length) / count;
        const doorBase = lowA + ((lowB - lowA) * (j + 0.54)) / count;
        const half = Math.min(0.87, (0.36 * face.length) / count);
        quad4(
          out,
          'glass',
          face.P(center - half, doorBase, 0.14),
          face.P(center + half, doorBase, 0.14),
          face.P(center + half, doorBase + 3.22, 0.14),
          face.P(center - half, doorBase + 3.22, 0.14),
          glazing[(i + 1) % 4],
        );
        beam(
          out,
          'frames',
          face.P(center, doorBase, 0.19),
          face.P(center, doorBase + 3.25, 0.19),
          0.12,
          0.1,
          metal,
        );
      }
    }
  }
}

function canopy(out, detail) {
  const levels =
    detail === 'skyline'
      ? [
          [canopyEave, 0.964],
          [38.2, 0.56],
        ]
      : [
          [29.65, 0.958],
          [31.4, 0.967],
          [35, 0.82],
          [38.65, 0.57],
          [41.2, 0.25],
          [41.75, 0.075],
        ];
  for (let station = 0; station < shell.length; station++) {
    const a = shell[station],
      b = shell[(station + 1) % shell.length];
    for (let i = 1; i < levels.length; i++) {
      const [y0, s0] = levels[i - 1],
        [y1, s1] = levels[i];
      quad4(
        out,
        'roof',
        ringPoint(a, y0, s0),
        ringPoint(b, y0, s0),
        ringPoint(b, y1, s1),
        ringPoint(a, y1, s1),
        roof[(station + i) % 4],
      );
    }
    const [y, s] = levels.at(-1);
    tri(out, 'roof', ringPoint(a, y, s), ringPoint(b, y, s), [hub[0], 42, hub[1]], roof[1]);
  }
}

const arch = controls.arch;
const halfSpan = (arch.zSouth - arch.zNorth) / 2;
const mid = (arch.zSouth + arch.zNorth) / 2;
const yNorth = arch.northGround + 0.07;
const ySouth = arch.southGround + 0.07;
const rise = 74.64;
const section = 1.36;
function archProfile(angle, depth = 0) {
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  const yBase = yNorth + ((ySouth - yNorth) * (sin + 1)) / 2;
  const normalY = cos / Math.hypot(cos, (sin * rise) / halfSpan);
  const normalZ = (sin * rise) / halfSpan / Math.hypot(cos, (sin * rise) / halfSpan);
  return [
    arch.x,
    rise * cos + yBase * (1 - cos) + normalY * depth,
    mid + sin * halfSpan + normalZ * depth,
  ];
}
function archRing(angle) {
  const upper = archProfile(angle, section),
    lower = archProfile(angle, -section);
  const w = arch.halfWidth;
  return [
    [upper[0] - w, upper[1], upper[2]],
    [upper[0] + w, upper[1], upper[2]],
    [lower[0] + w, lower[1], lower[2]],
    [lower[0] - w, lower[1], lower[2]],
  ];
}
function archSteel(out, detail) {
  const segments =
    detail === 'skyline' ? 20 : detail === 'district' ? 30 : detail === 'street' ? 46 : 64;
  for (let i = 0; i < segments; i++) {
    const a = archRing(-Math.PI / 2 + (i * Math.PI) / segments);
    const b = archRing(-Math.PI / 2 + ((i + 1) * Math.PI) / segments);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      quad4(out, 'steel', a[k], a[j], b[j], b[k], j === 0 ? metal : beamBlue);
    }
  }
  abox(
    out,
    'steel',
    [arch.x - 1.34, arch.northFooting, arch.zNorth - 1.29],
    [arch.x + 1.34, yNorth + 0.32, arch.zNorth + 1.29],
    beamBlue,
  );
  abox(
    out,
    'steel',
    [arch.x - 1.34, arch.southFooting, arch.zSouth - 1.29],
    [arch.x + 1.34, ySouth + 0.32, arch.zSouth + 1.29],
    beamBlue,
  );
  const cableStations =
    detail === 'skyline'
      ? [-0.4, 0, 0.4]
      : detail === 'district'
        ? [-0.67, -0.35, 0, 0.35, 0.67]
        : [-0.73, -0.55, -0.38, -0.19, 0, 0.19, 0.38, 0.55, 0.73];
  for (const z of cableStations) {
    const p = archProfile(Math.asin(z), -section);
    const endZ = hub[1] + z * 63.5;
    const flare = Math.sqrt(1 - z * z) * 53;
    for (const direction of [-1, 1]) {
      const target = [hub[0] + direction * flare, 34.15 + Math.sqrt(1 - z * z) * 1.75, endZ];
      beam(
        out,
        'frames',
        p,
        target,
        detail === 'skyline' ? 0.26 : 0.16,
        detail === 'skyline' ? 0.26 : 0.16,
        silver,
      );
    }
  }
}

function build(out, detail) {
  foundations(out);
  glazingBands(out, detail);
  canopy(out, detail);
  archSteel(out, detail);
}
export const buildSkyline = layered((out) => build(out, 'skyline'));
export const buildDistrict = layered((out) => build(out, 'district'));
export const buildStreet = layered((out) => build(out, 'street'));
export const buildCloseup = layered((out) => build(out, 'closeup'));
