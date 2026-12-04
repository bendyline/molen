/** Shared meter-scale construction for the Las Vegas Strip. */
import { loft, normalFor } from './authored-structure-mesh.mjs';
import { box, profile, quad } from './structure-mesh.mjs';

export const vegasSurfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.82, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.84, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.82, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'opaque glazing',
    roughness: 0.34,
    metallic: 0.22,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82, metallic: 0 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
};

export function color(hex) {
  if (!/^#[a-f\d]{6}$/i.test(hex)) throw new Error(`Invalid Las Vegas palette color: ${hex}`);
  return [1, 3, 5].map((start) => {
    const component = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return component <= 0.04045 ? component / 12.92 : Math.pow((component + 0.055) / 1.055, 2.4);
  });
}

function orientedPoint(x, z, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return ([px, y, pz]) => [x + px * c + pz * s, y, z - px * s + pz * c];
}

function rectangularRing(width, depth, y, chamfer, leanX = 0, leanZ = 0) {
  const w = width / 2;
  const d = depth / 2;
  const c = Math.min(chamfer, w * 0.8, d * 0.8);
  const points = c
    ? [
        [-w + c, d],
        [w - c, d],
        [w, d - c],
        [w, -d + c],
        [w - c, -d],
        [-w + c, -d],
        [-w, -d + c],
        [-w, d - c],
      ]
    : [
        [-w, d],
        [w, d],
        [w, -d],
        [-w, -d],
      ];
  return points.map(([x, z]) => [x + leanX, y, z + leanZ]);
}

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

/** Continuous face glazing, with sparse architectural floor bands and optional long mullions. */
function facadeBands(out, lower, upper, floors, mullions, tint) {
  for (let edge = 0; edge < lower.length; edge++) {
    const next = (edge + 1) % lower.length;
    const a = lower[edge],
      b = lower[next],
      c = upper[next],
      d = upper[edge];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (length < 4) continue;
    const [nx, , nz] = normalFor(a, b, c);
    const at = (u, v) => {
      const low = a.map((value, k) => value + (b[k] - value) * u);
      const high = d.map((value, k) => value + (c[k] - value) * u);
      const result = low.map((value, k) => value + (high[k] - value) * v);
      result[0] += nx * 0.045;
      result[2] += nz * 0.045;
      return result;
    };
    for (let floor = 1; floor < floors; floor++) {
      const v = floor / floors;
      const h = Math.min(0.23 / (c[1] - b[1]), 0.18 / floors);
      face(out, 'trim', [at(0, v - h), at(1, v - h), at(1, v + h), at(0, v + h)], tint);
    }
    const columns = typeof mullions === 'number' ? mullions : Math.round(length / 7);
    if (!mullions || length < 9) continue;
    for (let column = 1; column < columns; column++) {
      const u = column / columns;
      const w = Math.min(0.15 / length, 0.2 / columns);
      const aboveBands = (u, v) => {
        const point = at(u, v);
        point[0] += nx * 0.02;
        point[2] += nz * 0.02;
        return point;
      };
      face(
        out,
        'trim',
        [aboveBands(u - w, 0), aboveBands(u + w, 0), aboveBands(u + w, 1), aboveBands(u - w, 1)],
        tint,
      );
    }
  }
}

export function block(out, x, z, width, depth, bottom, top, hex, options = {}) {
  const {
    slot = 'wall',
    angle = 0,
    chamfer = 0,
    leanX = 0,
    leanZ = 0,
    floors = 0,
    mullions = false,
    trim = '#a6aaac',
  } = options;
  const tint = color(hex);
  if (!angle && !chamfer && !leanX && !leanZ && !floors && !mullions) {
    box(
      out,
      slot,
      [x - width / 2, bottom, z - depth / 2],
      [x + width / 2, top, z + depth / 2],
      tint,
    );
    return;
  }
  const at = orientedPoint(x, z, angle);
  const lower = rectangularRing(width, depth, bottom, chamfer).map(at);
  const upper = rectangularRing(width, depth, top, chamfer, leanX, leanZ).map(at);
  loft(out, slot, [lower, upper], tint);
  if (floors || mullions) facadeBands(out, lower, upper, floors, mullions, color(trim));
}

/** A bowed ribbon in plan. Top and bottom are split into convex span facets. */
export function curvedSlab(
  out,
  {
    x,
    z,
    width,
    depth,
    bow,
    bottom,
    top,
    color: hex,
    angle = 0,
    floors = 0,
    trim = '#b0aaa0',
    segments = 8,
    endColor,
  },
) {
  const at = orientedPoint(x, z, angle);
  const tint = color(hex);
  const endTint = color(endColor ?? hex);
  const sections = Array.from({ length: segments + 1 }, (_, i) => {
    const t = (2 * i) / segments - 1;
    const center = bow * (1 - t * t);
    return [
      at([(t * width) / 2, bottom, center + depth / 2]),
      at([(t * width) / 2, bottom, center - depth / 2]),
      at([(t * width) / 2, top, center + depth / 2]),
      at([(t * width) / 2, top, center - depth / 2]),
    ];
  });
  const lower = [];
  const upper = [];
  for (let i = 0; i < segments; i++) {
    const [a, d, e, h] = sections[i];
    const [b, c, f, g] = sections[i + 1];
    face(out, 'glass', [a, b, f, e], tint);
    face(out, 'glass', [c, d, h, g], tint);
    face(out, 'roof', [e, f, g, h], tint);
    face(out, 'foundation', [d, c, b, a], tint);
    lower.push(a);
    upper.push(e);
  }
  for (const [index, reverse] of [
    [0, false],
    [sections.length - 1, true],
  ]) {
    const [a, b, c, d] = sections[index];
    const points = [b, a, c, d];
    face(out, endColor ? 'trim' : 'glass', reverse ? points.reverse() : points, endTint);
  }
  lower.push(sections.at(-1)[0], ...sections.map((section) => section[1]).reverse());
  upper.push(sections.at(-1)[2], ...sections.map((section) => section[3]).reverse());
  if (floors > 0) facadeBands(out, lower, upper, floors, false, color(trim));
}

export function pavilion(out, x, z, width, depth, bottom, top, hex) {
  block(out, x, z, width, depth, bottom, top - 0.8, hex, {
    chamfer: Math.min(4, width * 0.1, depth * 0.1),
  });
  block(out, x, z, width + 0.8, depth + 0.8, top - 0.8, top, '#777970', {
    slot: 'roof',
    chamfer: 4,
  });
}

export function ringTower(out, x, z, layers, segments = 12) {
  profile(
    out,
    layers.map(([y, rx, rz, slot, hex]) => [y, rx, rz, slot, hex && color(hex)]),
    segments,
    [x, z],
  );
}
