/** Mies's measured steel roof and glass hall over the stepped Kulturforum terrace. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  granite: { graph: 'stone_granite', slot: 'foundation', roughness: 0.89, metallic: 0 },
  terrace: { graph: 'stone_granite', slot: 'wall', roughness: 0.86, metallic: 0 },
  plate: { graph: 'metal_painted', slot: 'roof', roughness: 0.49, metallic: 0.13 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.47, metallic: 0.14 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    name: 'gallery-glazing',
    roughness: 0.2,
    metallic: 0.02,
    alphaMode: 'BLEND',
    baseColorFactor: [0.71, 0.85, 0.85, 0.35],
    doubleSided: true,
  },
  core: { graph: 'stone_marble', slot: 'trim', roughness: 0.62, metallic: 0 },
};

const warmGranite = [0.61, 0.58, 0.54];
const paving = [0.72, 0.69, 0.62];
const dark = [0.105, 0.112, 0.117];
const roofTop = [0.158, 0.165, 0.169];
const marble = [0.269, 0.325, 0.29];
const light = [0.83, 0.91, 0.9];
const roofRadius = 32.4;
const hallRadius = 25.2;
const terraceY = 1.8;
const soffit = terraceY + 8.4;
const top = terraceY + 10.4;
const ref = 'palette:#ffffff';

function slab(out, slot, west, south, east, north, floor, ceiling, color) {
  box(out, slot, [west, floor, south], [east, ceiling, north], color);
}

function rotated(x, y, z, side) {
  if (side === 0) return [x, y, z];
  if (side === 1) return [-z, y, x];
  if (side === 2) return [-x, y, -z];
  return [z, y, -x];
}

function facade(out, side, start, end, bottom, upper, radius) {
  const points = [
    [start, bottom, radius],
    [end, bottom, radius],
    [end, upper, radius],
    [start, upper, radius],
  ].map(([x, y, z]) => rotated(x, y, z, side));
  quad(out, 'glass', points, normalFor(points[0], points[1], points[2]), light);
}

function steelPiece(out, side, west, south, east, north, floor, ceiling) {
  const a = rotated(west, floor, south, side);
  const b = rotated(east, ceiling, north, side);
  box(
    out,
    'steel',
    a.map((value, i) => Math.min(value, b[i])),
    a.map((value, i) => Math.max(value, b[i])),
    dark,
  );
}

function terrace(out, level) {
  slab(out, 'granite', -65, -58, 65, 42.8, 0, terraceY - 0.1, warmGranite);
  slab(out, 'terrace', -65, -58, 65, 42.8, terraceY - 0.1, terraceY, paving);
  slab(out, 'granite', -46.5, -80.5, 46.5, -58, 0, 0.13, paving);
  slab(out, 'granite', -48.1, -82, -46.5, -57.8, 0, 1.78, warmGranite);
  slab(out, 'granite', 46.5, -82, 48.1, -57.8, 0, 1.78, warmGranite);
  slab(out, 'granite', -46.5, -82, 46.5, -80.5, 0, 1.78, warmGranite);
  const steps = level === 'skyline' ? 3 : 10;
  for (let step = 0; step < steps; step++) {
    const lo = 42.8 + (5.2 * step) / steps;
    const hi = 42.8 + (5.2 * (step + 1)) / steps;
    slab(out, 'granite', -45.5, lo, 45.5, hi, 0, (terraceY * (steps - step)) / steps, paving);
  }
  if (level === 'master') {
    for (const x of [-47.1, 47.1]) {
      slab(out, 'terrace', x - 1, 42.8, x + 1, 48, 0, terraceY, warmGranite);
    }
    for (let run = -2; run <= 2; run++) {
      const x = run * 17 - 3;
      slab(out, 'granite', x, -75.2, x + 6, -66.4, 0.13, 0.21, [0.46, 0.49, 0.39]);
    }
  }
}

function roof(out, level) {
  slab(out, 'plate', -roofRadius, -roofRadius, roofRadius, roofRadius, soffit + 0.03, top, roofTop);
  if (level === 'skyline') return;
  const increment = level === 'master' ? 1 : 3;
  for (let index = -8; index <= 8; index += increment) {
    const offset = index * 3.6;
    slab(
      out,
      'steel',
      -roofRadius + 0.08,
      offset - 0.06,
      roofRadius - 0.08,
      offset + 0.06,
      soffit - 0.11,
      soffit + 0.035,
      dark,
    );
    slab(
      out,
      'steel',
      offset - 0.06,
      -roofRadius + 0.08,
      offset + 0.06,
      roofRadius - 0.08,
      soffit - 0.11,
      soffit + 0.037,
      dark,
    );
  }
  for (let side = 0; side < 4; side++) {
    steelPiece(
      out,
      side,
      -roofRadius,
      roofRadius - 0.08,
      roofRadius,
      roofRadius,
      soffit - 0.08,
      top,
    );
  }
}

function columns(out, side, level) {
  for (const x of [-14.4, 14.4]) {
    const radius = 31.4;
    steelPiece(out, side, x - 0.31, radius - 0.11, x + 0.31, radius + 0.11, terraceY, soffit);
    steelPiece(
      out,
      side,
      x - 0.11,
      radius - 0.31,
      x + 0.11,
      radius + 0.31,
      terraceY,
      soffit + 0.005,
    );
    if (level === 'master') {
      steelPiece(
        out,
        side,
        x - 0.32,
        radius - 0.32,
        x + 0.32,
        radius + 0.32,
        terraceY,
        terraceY + 0.09,
      );
      steelPiece(
        out,
        side,
        x - 0.17,
        radius - 0.17,
        x + 0.17,
        radius + 0.17,
        soffit - 0.24,
        soffit + 0.031,
      );
    }
  }
}

function hall(out, level) {
  const bays = level === 'master' ? 14 : level === 'district' ? 7 : 2;
  for (let side = 0; side < 4; side++) {
    columns(out, side, level);
    for (let index = 0; index < bays; index++) {
      const from = -hallRadius + (2 * hallRadius * index) / bays;
      const to = -hallRadius + (2 * hallRadius * (index + 1)) / bays;
      facade(out, side, from, to, terraceY + 0.02, soffit, hallRadius);
      if (level === 'skyline') continue;
      steelPiece(
        out,
        side,
        from - 0.05,
        hallRadius - 0.07,
        from + 0.05,
        hallRadius + 0.07,
        terraceY,
        soffit,
      );
    }
    if (level !== 'skyline') {
      const showSill = terraceY + 0.09;
      steelPiece(
        out,
        side,
        -hallRadius,
        hallRadius - 0.06,
        hallRadius,
        hallRadius + 0.06,
        terraceY,
        showSill,
      );
      steelPiece(
        out,
        side,
        -hallRadius,
        hallRadius - 0.06,
        hallRadius,
        hallRadius + 0.06,
        terraceY + 5.45,
        terraceY + 5.55,
      );
    }
  }
  for (const x of [-13.4, 13.4]) {
    slab(out, 'core', x - 1.65, -1.65, x + 1.65, 1.65, terraceY, soffit, marble);
  }
}

function nationalgalerie(out, level) {
  terrace(out, level);
  roof(out, level);
  hall(out, level);
}

export const buildMaster = layered((out) => nationalgalerie(out, 'master'));
export const buildDistrict = layered((out) => nationalgalerie(out, 'district'));
export const buildSkyline = layered((out) => nationalgalerie(out, 'skyline'));
