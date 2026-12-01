/** Curved river curtain wall, angular downtown returns and banded granite base. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.25, roughness: 0.32 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.31, roughness: 0.48 },
  granite: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.89 },
  marble: { slot: 'trim', graph: 'stone_marble', metallic: 0.02, roughness: 0.62 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.86 },
};

const glass = ['406c68', '4b7776', '547f7e', '5c8482', '517a7b', '476f6d'].map(rgb);
const dark = rgb('3e5c59');
const green = rgb('61776e');
const granite = rgb('a5a7a5');
const shadow = rgb('777e7b');
const metal = rgb('789391');
const grayRoof = rgb('818782');
const width = 91.6;
const height = 148.6;
const topBase = 16.4;

function arcZ(x) {
  return Math.sqrt(75 * 75 - x * x) - 51.3;
}

function outline(y, segments, scale = 1, upper = 0) {
  const arc = Array.from({ length: segments + 1 }, (_, i) => {
    const x = width * (i / segments - 0.5);
    return [x * scale, y, arcZ(x) * scale];
  });
  const back = [
    [44.9 - upper, -2.2],
    [36.0 - upper, -11.3],
    [36.2 - upper, -16.5],
    [17.2 - upper, -35.7],
    [13.4 - upper, -34.8],
    [-1.8, -50.2 + upper * 2],
    [-13.6 + upper, -38.4],
    [-12.2 + upper, -35.7],
    [-35.7 + upper, -12.5],
    [-39.6 + upper, -14.1],
    [-45.1 + upper, -8.6],
  ];
  return [...arc, ...back.map(([x, z]) => [x * scale, y, z * scale])];
}

function cap(out, slot, ring, tint, reverse = false) {
  const center = [0, ring[0][1], -4];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const corners = reverse ? [center, b, a] : [center, a, b];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      corners,
      normalFor(...corners),
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      tint,
    );
  }
}

function band(out, slot, low, high, segments, scale, tint, topScale = scale, closeTop = false) {
  const top = outline(high, segments, topScale);
  loft(out, slot, [outline(low, segments, scale), top], tint, { cap: false });
  if (closeTop) cap(out, slot, top, tint);
}

function podium(out, detail) {
  band(out, 'granite', 0, 1.1, detail.sides, 1.005, granite, 1.005, true);
  band(out, 'glass', 0.9, 9.35, detail.sides, 0.976, dark);
  band(out, 'granite', 9.25, 16.25, detail.sides, 1.005, granite);
  band(out, 'granite', 15.92, topBase, detail.sides, 1.014, granite);
  for (const y of [1.05, 8.83, 10.1, 11.9, 13.7, 15.45]) {
    band(out, 'marble', y, y + 0.39, detail.sides, 1.012, green);
  }
  const count = detail.sides >= 18 ? 10 : 6;
  for (let p = 0; p < count; p++) {
    const x = -37 + (74 * p) / (count - 1);
    const center = [x, arcZ(x) * 0.995];
    loft(
      out,
      'granite',
      [radialRing(0.75, 1.08, 1.32, 8, center), radialRing(9.5, 1.08, 1.32, 8, center)],
      granite,
    );
    if (detail.sides < 18) continue;
    for (const y of [1.45, 3.92, 6.14, 8.19])
      loft(
        out,
        'marble',
        [radialRing(y, 1.1, 1.34, 8, center), radialRing(y + 0.31, 1.1, 1.34, 8, center)],
        green,
      );
  }
  for (let i = 0; i < detail.steps; i++) {
    const depth = 11 - (3 * i) / detail.steps;
    const y = 0.09 + (i * 1.24) / detail.steps;
    loft(
      out,
      'granite',
      [
        radialRing(y, 11.9 - (i * 2.2) / detail.steps, depth, 16, [0, -43.4]),
        radialRing(y + 1.26 / detail.steps, 11.9 - (i * 2.2) / detail.steps, depth, 16, [0, -43.4]),
      ],
      granite,
    );
  }
}

function strip(out, slot, a0, a1, b0, b1, tint) {
  const points = [a0, a1, b1, b0];
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), tint);
}

function shaft(out, detail) {
  const last = height - 1.32;
  const section = (y, extra = 0) =>
    outline(y, detail.sides, 1 + extra, Math.max(0, (y - 123.6) / (last - 123.6)) * 5.0);
  for (let row = 0; row < detail.rows; row++) {
    const low = topBase - 0.06 + (row * (last - topBase + 0.06)) / detail.rows;
    const high = topBase - 0.06 + ((row + 1) * (last - topBase + 0.06)) / detail.rows;
    const sill = high - (high - low) * 0.21;
    const a = section(low);
    const b = section(detail.rows > 8 ? sill : high);
    const c = section(high);
    for (let e = 0; e < a.length; e++) {
      const k = (e + 1) % a.length;
      const shade =
        e < detail.sides
          ? glass[Math.floor((e * 6) / detail.sides)]
          : glass[(e * 3 + 2) % glass.length];
      strip(out, 'glass', a[e], a[k], b[e], b[k], shade);
      if (detail.rows > 8) strip(out, 'steel', b[e], b[k], c[e], c[k], row % 5 ? dark : metal);
    }
  }
  loft(out, 'steel', [section(last - 0.44, 0.002), section(height, 0.002)], metal, { cap: false });
  cap(out, 'roof', section(height - 0.15, -0.005), grayRoof);
  if (detail.sides >= 18) {
    box(out, 'roof', [-15.9, height - 0.19, -18.6], [15.9, height, 5.2], shadow);
  }
}

function build(out, detail) {
  podium(out, detail);
  shaft(out, detail);
}

export const buildSkyline = (out) => build(out, { sides: 7, rows: 6, steps: 1 });
export const buildDistrict = (out) => build(out, { sides: 13, rows: 13, steps: 2 });
export const buildStreet = (out) => build(out, { sides: 18, rows: 22, steps: 4 });
export const buildCloseup = (out) => build(out, { sides: 30, rows: 32, steps: 6 });
