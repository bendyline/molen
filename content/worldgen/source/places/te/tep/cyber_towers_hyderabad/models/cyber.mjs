/** Four rounded office quadrants, a pale diagonal screen and the blue-green atrium. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.83 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.56 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.21, roughness: 0.32 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.82 },
};

const pale = rgb('c9c8bc');
const warm = rgb('9f7f65');
const base = rgb('a5a39a');
const gray = rgb('999b8d');
const glazing = rgb('3e6269');
const greenGlass = rgb('547d76');
const darkGlass = rgb('455e60');
const shade = rgb('697776');
const angleMargin = 0.12;
const quarter = Math.PI / 2;

function arcPoint(zone, t, y, extra = 0) {
  const a = zone * quarter + quarter - angleMargin - t * (quarter - 2 * angleMargin);
  return [(49.1 + extra) * Math.cos(a), y, (43.7 + extra) * Math.sin(a)];
}

function sectorRing(zone, n, y, extra = 0) {
  const outer = Array.from({ length: n + 1 }, (_, i) => arcPoint(zone, i / n, y, extra));
  const a = (zone + 0.5) * quarter;
  return [...outer, [(7.5 - extra * 0.45) * Math.cos(a), y, (7.5 - extra * 0.45) * Math.sin(a)]];
}

function facadePoint(zone, segments, t, y, offset) {
  const n = Math.min(segments - 1, Math.floor(t * segments));
  const fraction = t * segments - n;
  const left = arcPoint(zone, n / segments, y, offset);
  const right = arcPoint(zone, (n + 1) / segments, y, offset);
  return left.map((value, i) => value + fraction * (right[i] - value));
}

function diamondScreen(out, zone, detail) {
  const { segments, bays, courses } = detail;
  const point = (f, y, d) => facadePoint(zone, segments, f, y, d);
  const rowHeight = 34.2 / courses;
  const renderBar = detail.bays >= 6 ? beamPath : null;
  for (let row = 0; row < courses; row++) {
    const low = 6.4 + row * rowHeight;
    const middle = low + rowHeight * 0.5;
    const high = low + rowHeight;
    for (let col = 0; col < bays; col++) {
      const l = col / bays;
      const c = (col + 0.5) / bays;
      const r = (col + 1) / bays;
      const glass = [
        point(c, low + 0.36, 0.08),
        point(r - 0.015, middle, 0.08),
        point(c, high - 0.36, 0.08),
        point(l + 0.015, middle, 0.08),
      ];
      quad(
        out,
        'glass',
        glass,
        normalFor(glass[0], glass[1], glass[2]),
        (row + col) % 2 ? glazing : darkGlass,
      );
      if (!renderBar) continue;
      const d = 0.17;
      renderBar(
        out,
        'trim',
        [point(l, middle, d), point(c, low, d), point(r, middle, d)],
        detail.bar,
        0.18,
        pale,
      );
      renderBar(
        out,
        'trim',
        [point(l, middle, d), point(c, high, d), point(r, middle, d)],
        detail.bar,
        0.18,
        pale,
      );
    }
  }
}

function quadrant(out, zone, detail) {
  const make = (y, offset) => sectorRing(zone, detail.segments, y, offset);
  loft(out, 'glass', [make(0.58, -2.5), make(5.6, -2.55)], darkGlass);
  loft(out, 'wall', [make(5.55, -0.3), make(6.45, 0), make(40.7, 0), make(42.48, -0.35)], warm);
  loft(out, 'wall', [make(41.55, 0.28), make(42.9, 0.27), make(43.2, -0.45)], pale);
  loft(out, 'roof', [make(43.13, -1.0), make(43.32, -1.0)], gray);
  diamondScreen(out, zone, detail);
  const posts = detail.bays >= 6 ? 5 : 2;
  for (let i = 0; i < posts; i++) {
    const [x, , z] = arcPoint(zone, (i + 0.45) / posts, 0, -1.75);
    box(out, 'wall', [x - 0.85, 0.46, z - 0.75], [x + 0.85, 6.1, z + 0.75], pale);
  }
}

function plaza(out, detail) {
  const slab = (y, x, z) => radialRing(y, x, z, detail.segments * 4);
  loft(out, 'base', [slab(0, 52, 46.3), slab(0.55, 51.65, 45.95)], base);
  box(out, 'base', [-12.3, 0.05, 44.5], [12.3, 0.5, 51.65], base);
  box(out, 'trim', [-13.7, 5.59, 40.5], [13.7, 6.34, 51.4], pale);
  const n = detail.bays >= 6 ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const x = -10.15 + (i * 20.3) / (n - 1);
    box(out, 'wall', [x - 0.46, 0.42, 48.3], [x + 0.46, 5.75, 49.25], pale);
  }
}

function atrium(out, detail) {
  function ring(y, scale) {
    const plan = [
      [8.9, 42.2],
      [11.9, 36.8],
      [11.9, -36.8],
      [8.9, -42.2],
      [-8.9, -42.2],
      [-11.9, -36.8],
      [-11.9, 36.8],
      [-8.9, 42.2],
    ];
    return plan.map(([x, z]) => [x * scale, y, z * scale]);
  }
  loft(out, 'glass', [ring(0.45, 0.99), ring(42.4, 1)], greenGlass);
  loft(out, 'glass', [ring(42.35, 1.01), ring(46.4, 0.7), ring(47.45, 0.34)], glazing);
  loft(out, 'trim', [ring(47.4, 0.35), ring(48.1, 0.31)], pale);
  loft(out, 'wall', [ring(41.25, 1.009), ring(42.42, 1.009)], pale, { cap: false });
  const count = detail.bays;
  for (const side of [-1, 1]) {
    const z = 42.27 * side;
    for (let j = 0; j <= count; j++) {
      const x = -8.85 + (j * 17.7) / count;
      box(out, 'trim', [x - 0.075, 0.55, z - 0.064], [x + 0.075, 41.29, z + 0.064], shade);
      if (j % 2 && count > 4)
        beam(out, 'trim', [x, 42.46, z], [x * 0.33, 47.5, z * 0.34], 0.1, 0.13, pale);
    }
    for (let j = 0; j < 10; j += detail.bays >= 6 ? 1 : 3) {
      const y = 5.7 + j * 3.91;
      box(out, 'trim', [-9, y, z - 0.057], [9, y + 0.16, z + 0.057], shade);
    }
  }
}

function build(out, detail) {
  plaza(out, detail);
  for (let zone = 0; zone < 4; zone++) quadrant(out, zone, detail);
  atrium(out, detail);
}

export const buildSkyline = (out) => build(out, { segments: 3, bays: 3, courses: 3, bar: 0.4 });
export const buildDistrict = (out) => build(out, { segments: 10, bays: 5, courses: 5, bar: 0.4 });
export const buildStreet = (out) => build(out, { segments: 12, bays: 6, courses: 5, bar: 0.4 });
export const buildCloseup = (out) => build(out, { segments: 16, bays: 8, courses: 6, bar: 0.36 });
