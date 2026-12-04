/** Curved timber public deck and lower river terrace on the five older piers. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wood: { slot: 'trim', graph: 'wood_plain', metallic: 0, roughness: 0.78 },
  masonry: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  steps: { slot: 'wall', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  rail: { slot: 'trim', graph: 'metal_painted', metallic: 0.27, roughness: 0.53 },
  plants: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.92 },
};

const stone = rgb('9b9c96');
const gray = rgb('a2a9a2');
const timber = rgb('a18162');
const pale = rgb('b09a7e');
const edge = rgb('947659');
const metal = rgb('64736e');
const plant = rgb('728367');
const length = 137.16;

function deckProfile(t) {
  const z = (t - 0.5) * length;
  const x = 3.25 * Math.sin(2 * Math.PI * t) - 0.8 * Math.sin(Math.PI * t);
  const y = 4.52 + 1.27 * Math.sin(Math.PI * t);
  const w = 4.25 + 2.15 * Math.sin(Math.PI * t) ** 2;
  return { x, y, z, w };
}

function strip(out, material, a, b, c, d, tint) {
  const points = [a, d, c, b];
  quad(out, material, points, normalFor(a, d, c), tint);
}

function section({ x, y, z, w }) {
  return [
    [x + w, y, z],
    [x - w, y, z],
    [x - w + 0.56, y - 1.28, z],
    [x + w - 0.56, y - 1.28, z],
  ];
}

function mainDeck(out, detail) {
  const rings = Array.from({ length: detail.spans + 1 }, (_, i) =>
    section(deckProfile(i / detail.spans)),
  );
  for (let i = 0; i < rings.length - 1; i++) {
    const a = rings[i];
    const b = rings[i + 1];
    for (let k = 0; k < a.length; k++) {
      const j = (k + 1) % a.length;
      strip(out, 'wood', a[k], b[k], b[j], a[j], k === 0 ? (i % 5 ? timber : pale) : edge);
    }
  }
  for (const i of [0, rings.length - 1]) {
    const [a, b, c, d] = rings[i];
    if (i === 0) strip(out, 'wood', a, b, c, d, edge);
    else strip(out, 'wood', a, d, c, b, edge);
  }
  for (const side of [-1, 1]) {
    const runs =
      side < 0
        ? [
            [0, 0.29],
            [0.74, 1],
          ]
        : [[0, 1]];
    for (const [from, to] of runs) {
      const count = Math.max(3, Math.round(detail.spans * (to - from)));
      const path = Array.from({ length: count + 1 }, (_, i) => {
        const { x, y, z, w } = deckProfile(from + ((to - from) * i) / count);
        return [x + side * (w - 0.08), y + 1.14, z];
      });
      beamPath(out, 'rail', path, 0.13, 0.11, metal);
    }
    if (detail.posts === 0) continue;
    const complete = detail.posts + 1;
    for (let i = 0; i < complete; i++) {
      const t = i / detail.posts;
      if (side < 0 && t > 0.29 && t < 0.74) continue;
      const { x, y, z, w } = deckProfile(t);
      beam(
        out,
        'rail',
        [x + side * (w - 0.08), y - 0.03, z],
        [x + side * (w - 0.08), y + 1.15, z],
        0.055,
        0.065,
        metal,
      );
    }
  }
}

function terraces(out, detail) {
  const tiers = detail.tiers;
  for (let tier = 0; tier < tiers; tier++) {
    const p = (tier + 1) / tiers;
    const count = Math.max(4, Math.floor(detail.spans * 0.64));
    const sectionAt = (i) => {
      const t = 0.27 + (0.49 * i) / count;
      const { x, y, z, w } = deckProfile(t);
      const envelope = 10.6 * Math.sin((Math.PI * i) / count) + 0.16;
      const south = x - w - envelope * p;
      const h = y - 1.95 * p;
      return [
        [x - w + 0.17, h, z],
        [south, h, z],
        [south + 0.18, h - Math.max(0.34, 1.95 / tiers + 0.05), z],
      ];
    };
    for (let i = 0; i < count; i++) {
      const a = sectionAt(i);
      const b = sectionAt(i + 1);
      strip(out, tier % 3 === 0 ? 'steps' : 'wood', a[0], b[0], b[1], a[1], tier % 3 ? pale : gray);
      strip(out, 'wood', a[1], b[1], b[2], a[2], edge);
    }
    if (tier === tiers - 1) {
      const edgeLine = Array.from({ length: count + 1 }, (_, i) => {
        const [x, y, z] = sectionAt(i)[1];
        return [x, y + 0.93, z];
      });
      beamPath(out, 'rail', edgeLine, 0.085, 0.09, metal);
      for (const [x, y, z] of edgeLine.filter((_, index) => index % 4 === 0)) {
        beam(out, 'rail', [x, y - 0.95, z], [x, y, z], 0.062, 0.066, metal);
      }
    }
  }
  const center = deckProfile(0.52);
  const south = center.x - center.w - 9.75;
  box(out, 'steps', [south + 0.2, 3.76, -6.2], [south + 2.15, 4.45, 10.6], gray);
  box(out, 'plants', [south + 0.3, 4.3, -5.8], [south + 2.04, 4.52, 10.2], plant);
}

function piers(out, detail) {
  for (const t of [0.165, 0.33, 0.5, 0.67, 0.835]) {
    const { x, y, z } = deckProfile(t);
    const plateX = x - 1.25;
    const spike = (y, w, d) => [
      [plateX + w, y, z],
      [plateX + w - 0.85, y, z - d],
      [plateX - w + 0.85, y, z - d],
      [plateX - w, y, z],
      [plateX - w + 0.85, y, z + d],
      [plateX + w - 0.85, y, z + d],
    ];
    loft(
      out,
      'masonry',
      [spike(0, 4.65, 1.52), spike(y - 1.67, 4.34, 1.39), spike(y - 1.19, 4.53, 1.46)],
      stone,
    );
    if (detail.posts < 14) continue;
    for (let i = 1; i < Math.floor((y - 1.3) / 0.57); i++) {
      const step = i * 0.57;
      const width = 4.65 - (0.31 * step) / (y - 1.67);
      const depth = 1.52 - (0.13 * step) / (y - 1.67);
      loft(
        out,
        'masonry',
        [
          spike(step, width + 0.025, depth + 0.025),
          spike(step + 0.026, width + 0.025, depth + 0.025),
        ],
        gray,
        { cap: false },
      );
    }
  }
  for (const sign of [-1, 1]) {
    const z = sign * (length / 2 - 0.74);
    box(out, 'masonry', [-4.2, 0.45, z - 1], [4.2, 4.14, z + 1], stone);
  }
}

function build(out, detail) {
  mainDeck(out, detail);
  terraces(out, detail);
  piers(out, detail);
}

export const buildSkyline = (out) => build(out, { spans: 9, tiers: 2, posts: 0 });
export const buildDistrict = (out) => build(out, { spans: 15, tiers: 4, posts: 12 });
export const buildStreet = (out) => build(out, { spans: 28, tiers: 7, posts: 22 });
export const buildCloseup = (out) => build(out, { spans: 42, tiers: 10, posts: 44 });
