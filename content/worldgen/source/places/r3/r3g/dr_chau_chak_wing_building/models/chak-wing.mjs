import { readFileSync } from 'node:fs';
import {
  ShapeUtils,
  Vector2,
} from '../../../../../../../../packages/client/node_modules/three/build/three.module.js';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const frame = JSON.parse(readFileSync(new URL('../map-frame.json', import.meta.url), 'utf8'));
const ring = frame.localOutline;
const brickTop = 51.68;
const roofLevel = 50.4;
const grade = 0;
const stories = [0, 4.6, 9.2, 13.8, 18.4, 22.4, 26.4, 30.4, 34.4, 38.4, 42.4, 46.4];
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  glazing: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.29, metallic: 0.15 },
  glazingFrame: { slot: 'trim', graph: 'metal_painted', roughness: 0.64 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
};
const tints = {
  brick: ['bb956b', 'c3a177', 'b38e67', 'bd986d'].map(rgb),
  glass: ['48606c', '6a8290', '65737e', '344451', '8898a0'].map(rgb),
  foundation: rgb('8b8276'),
  roof: rgb('827d73'),
  frame: rgb('3f454b'),
};

function cap(out, points, y, slot = 'roof', color = tints.roof) {
  const triangles = ShapeUtils.triangulateShape(
    points.map(([x, z]) => new Vector2(x, z)),
    [],
  );
  for (const face of triangles) {
    let [a, b, c] = face.map((i) => [points[i][0], y, points[i][1]]);
    const normalY = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (normalY < 0) [b, c] = [c, b];
    tri(out, slot, a, b, c, color);
  }
}

function face(out, slot, a, b, y0, y1, color) {
  quad4(out, slot, [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], color);
}

function rimAt(y, index) {
  const [x, z] = ring[index];
  const taper = Math.min(1, y / 14);
  const east = Math.max(0, Math.min(1, (x + 4) / 22));
  const wave = (1 + Math.sin(y * 0.128 + z * 0.157)) / 2;
  const westRuffle = Math.sin(y * 0.09 - z * 0.075);
  const offset = (1 - east) * 0.76 * westRuffle + east * (0.42 - 4.3 * wave);
  return [
    x * (1 - 0.033 * taper) + offset * taper,
    y,
    z * (1 - 0.021 * taper) + east * 1.14 * taper * Math.sin(y * 0.12 + z * 0.054),
  ];
}

function curvedSkin(out, detail) {
  const divisions =
    detail === 'skyline' ? [0, 14.2, 32, roofLevel, brickTop] : [...stories, roofLevel, brickTop];
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;
    const [ax, az] = ring[i];
    const [bx, bz] = ring[next];
    const dx = bx - ax;
    const dz = bz - az;
    const length = Math.hypot(dx, dz);
    const nx = dz / length;
    const nz = -dx / length;
    const west = nx < -0.47 && (ax + bx) / 2 < 4;
    const brick = tints.brick[i % tints.brick.length];
    face(out, 'foundation', ring[i], ring[next], -0.3, grade, tints.foundation);
    for (let k = 1; k < divisions.length; k++) {
      const bottom = divisions[k - 1];
      const top = divisions[k];
      const lowerA = rimAt(bottom, i);
      const lowerB = rimAt(bottom, next);
      const upperA = rimAt(top, i);
      const upperB = rimAt(top, next);
      const glass = tints.glass[(i + k) % tints.glass.length];
      const slot = west ? 'glazing' : 'brick';
      quad4(out, slot, lowerA, upperA, upperB, lowerB, west ? glass : brick);
      if (detail === 'skyline' || top - bottom < 3 || length < 1.5) continue;
      const shift = west ? 0 : 0.08 * Math.sin((i + 1) * (k + 2));
      const from = west ? 0.06 : 0.21 + shift;
      const to = west ? 0.94 : 0.71 + shift;
      const y0 = bottom + (west ? 0.24 : 0.68 + 0.21 * Math.cos(i + k));
      const y1 = top - (west ? 0.28 : 0.71 + 0.15 * Math.cos(i - k));
      const inPlane = (s, y, offset) => {
        const mix = (y - bottom) / (top - bottom);
        const a = lowerA.map((value, index) => value + (upperA[index] - value) * mix);
        const b = lowerB.map((value, index) => value + (upperB[index] - value) * mix);
        return [
          a[0] * (1 - s) + b[0] * s + nx * offset,
          y,
          a[2] * (1 - s) + b[2] * s + nz * offset,
        ];
      };
      const panes = Math.max(1, Math.floor(length / (west ? 3.3 : 4.6)));
      for (let j = 0; j < panes; j++) {
        const start = (j + from) / panes;
        const end = (j + to) / panes;
        const chevron = west ? 0.14 : 0.09 * Math.sin(i * 2 + 1);
        const corner = [
          inPlane(start, y0, 0.23),
          inPlane(start + chevron / panes, y1, 0.38),
          inPlane(end, y1, 0.38),
          inPlane(end - chevron / panes, y0, 0.23),
        ];
        quad4(out, 'glazingFrame', ...corner, tints.frame);
        const pane = [
          inPlane(start + 0.035 / panes, y0 + 0.07, 0.41),
          inPlane(start + (chevron + 0.035) / panes, y1 - 0.08, 0.5),
          inPlane(end - 0.035 / panes, y1 - 0.08, 0.5),
          inPlane(end - (chevron + 0.035) / panes, y0 + 0.07, 0.41),
        ];
        quad4(out, 'glazing', ...pane, glass);
        if (detail !== 'master' || !west) continue;
        const mid = (start + end) / 2;
        quad4(
          out,
          'glazing',
          inPlane(start + 0.04 / panes, y0 + 0.12, 0.53),
          inPlane(start + (chevron + 0.045) / panes, y1 - 0.1, 0.55),
          inPlane(mid, y1 - 0.1, 0.57),
          inPlane(mid + 0.11 / panes, y0 + 0.12, 0.54),
          tints.glass[(i + k + 1) % tints.glass.length],
        );
      }
    }
  }
  cap(
    out,
    ring.map((_, i) => {
      const [x, , z] = rimAt(brickTop, i);
      return [x, z];
    }),
    brickTop,
  );
  box(out, 'roof', [-5.4, roofLevel, -7.3], [5.2, 54.3, 5.0], tints.roof);
}

function buildMass(out) {
  const silhouette = frame.skylineOutline;
  for (let i = 0; i < silhouette.length; i++) {
    const a = silhouette[i];
    const b = silhouette[(i + 1) % silhouette.length];
    const west = b[1] - a[1] < -0.9;
    face(
      out,
      west ? 'glazing' : 'brick',
      a,
      b,
      -0.3,
      brickTop,
      west ? tints.glass[1] : tints.brick[1],
    );
  }
  cap(out, silhouette, brickTop);
  box(out, 'roof', [-5.4, roofLevel, -7.3], [5.2, 54.3, 5.0], tints.roof);
}

export const buildMaster = (out) => curvedSkin(out, 'master');
export const buildDistrict = (out) => curvedSkin(out, 'skyline');
export const buildSkyline = (out) => buildMass(out);
