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
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import accessFit from './access-fit.json' with { type: 'json' };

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
const entries = new Map(accessFit.entrances.map((entry) => [entry.i, entry]));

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

function glazedEntrance(out, entry, onFace, bottom, top, wallSlot, brick) {
  const left = entry.position - entry.half;
  const right = entry.position + entry.half;
  const openingTop = entry.floor + entry.height;
  const emit = (slot, a, b, y0, y1, depth, color) =>
    quad4(
      out,
      slot,
      onFace(a, y0, depth),
      onFace(a, y1, depth),
      onFace(b, y1, depth),
      onFace(b, y0, depth),
      color,
    );
  emit(wallSlot, 0, left, bottom, top, 0, brick);
  emit(wallSlot, right, 1, bottom, top, 0, brick);
  emit(wallSlot, left, right, openingTop, top, 0, brick);
  for (const s of [left, right]) {
    quad4(
      out,
      'foundation',
      onFace(s, bottom, 0),
      onFace(s, openingTop, 0),
      onFace(s, openingTop, -entry.recess),
      onFace(s, bottom, -entry.recess),
      tints.foundation,
    );
  }
  quad4(
    out,
    'foundation',
    onFace(left, bottom, 0.06),
    onFace(right, bottom, 0.06),
    onFace(right, bottom, -entry.recess),
    onFace(left, bottom, -entry.recess),
    tints.foundation,
  );
  emit('glazing', left, right, bottom + 0.018, openingTop, -entry.recess, tints.glass[1]);
  for (const s of [left, (2 * left + right) / 3, (left + 2 * right) / 3, right]) {
    beam(
      out,
      'glazingFrame',
      onFace(s, bottom, -entry.recess + 0.045),
      onFace(s, openingTop, -entry.recess + 0.045),
      0.08,
      0.065,
      tints.frame,
    );
  }
  const transom = bottom + 2.27;
  beam(
    out,
    'glazingFrame',
    onFace(left, transom, -entry.recess + 0.045),
    onFace(right, transom, -entry.recess + 0.045),
    0.075,
    0.065,
    tints.frame,
  );
}

function goodsLineDeck(out, detail) {
  const {
    modelPoints: [a, landing, b],
    width,
  } = accessFit.deck;
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const n = Math.hypot(dx, dz);
  const corner = (p, side, height = 0) => [
    p[0] - ((dz / n) * side * width) / 2,
    p[1] + height,
    p[2] + ((dx / n) * side * width) / 2,
  ];
  for (const [left, right] of [
    [a, landing],
    [landing, b],
  ]) {
    quad4(
      out,
      'foundation',
      corner(left, -1),
      corner(left, 1),
      corner(right, 1),
      corner(right, -1),
      tints.foundation,
    );
    for (const side of [-1, 1]) {
      quad4(
        out,
        'glazingFrame',
        corner(left, side),
        corner(right, side),
        corner(right, side, -0.29),
        corner(left, side, -0.29),
        tints.frame,
      );
    }
  }
  const pointOnRamp = (position) =>
    landing.map((value, index) => value + (b[index] - value) * position);
  for (const side of [-1, 1]) {
    if (detail === 'skyline') continue;
    const start = landing;
    beam(
      out,
      'glazingFrame',
      corner(start, side, 0.91),
      corner(b, side, 0.91),
      0.055,
      0.065,
      tints.frame,
    );
    for (const t of [0, 0.18, 0.38, 0.58, 0.78, 0.98]) {
      const p = pointOnRamp(t);
      beam(
        out,
        'glazingFrame',
        corner(p, side, 0.015),
        corner(p, side, 0.93),
        0.067,
        0.06,
        tints.frame,
      );
    }
  }
  if (detail !== 'skyline') {
    for (const t of [0.39, 0.72]) {
      const [x, y, z] = pointOnRamp(t);
      box(
        out,
        'foundation',
        [x - 0.15, -0.75, z - 0.15],
        [x + 0.15, y - 0.28, z + 0.15],
        tints.foundation,
      );
    }
  }
}

function groundApproaches(out) {
  for (const { outline, approachHeights, baseHeight } of accessFit.groundApproaches) {
    const top = outline.map(([x, z], index) => [x, approachHeights[index < 2 ? 0 : 1], z]);
    quad4(out, 'foundation', top[0], top[1], top[2], top[3], tints.foundation);
    const bottom = top.map(([x, , z]) => [x, baseHeight, z]);
    for (let index = 0; index < top.length; index++) {
      const next = (index + 1) % top.length;
      quad4(
        out,
        'foundation',
        top[index],
        top[next],
        bottom[next],
        bottom[index],
        tints.foundation,
      );
    }
  }
}

function curvedSkin(out, detail) {
  const divisions =
    detail === 'skyline'
      ? [0, 4.6, 9.2, 14.2, 32, roofLevel, brickTop]
      : [...stories, roofLevel, brickTop];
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
    face(out, 'foundation', ring[i], ring[next], accessFit.footing, grade, tints.foundation);
    for (let k = 1; k < divisions.length; k++) {
      const bottom = divisions[k - 1];
      const top = divisions[k];
      const lowerA = rimAt(bottom, i);
      const lowerB = rimAt(bottom, next);
      const upperA = rimAt(top, i);
      const upperB = rimAt(top, next);
      const glass = tints.glass[(i + k) % tints.glass.length];
      const slot = west ? 'glazing' : 'brick';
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
      const entry = entries.get(i);
      if (entry?.floor === bottom) {
        glazedEntrance(out, entry, inPlane, bottom, top, slot, west ? glass : brick);
        continue;
      }
      quad4(out, slot, lowerA, upperA, upperB, lowerB, west ? glass : brick);
      if (detail === 'skyline' || top - bottom < 3 || length < 1.5) continue;
      const shift = west ? 0 : 0.08 * Math.sin((i + 1) * (k + 2));
      const from = west ? 0.06 : 0.21 + shift;
      const to = west ? 0.94 : 0.71 + shift;
      const y0 = bottom + (west ? 0.24 : 0.68 + 0.21 * Math.cos(i + k));
      const y1 = top - (west ? 0.28 : 0.71 + 0.15 * Math.cos(i - k));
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
  goodsLineDeck(out, detail);
  groundApproaches(out);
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
      accessFit.footing,
      brickTop,
      west ? tints.glass[1] : tints.brick[1],
    );
  }
  cap(out, silhouette, brickTop);
  box(out, 'roof', [-5.4, roofLevel, -7.3], [5.2, 54.3, 5.0], tints.roof);
  goodsLineDeck(out, 'skyline');
  groundApproaches(out);
}

export const buildMaster = (out) => curvedSkin(out, 'master');
export const buildDistrict = (out) => curvedSkin(out, 'skyline');
export const buildSkyline = (out) => buildMass(out);
