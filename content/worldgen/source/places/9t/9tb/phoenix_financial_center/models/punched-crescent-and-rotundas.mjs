import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_panel', slot: 'wall', roughness: 0.92, metallic: 0 },
  coping: { graph: 'concrete_plain', slot: 'roof', roughness: 0.87, metallic: 0 },
  gold: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.29 },
  threshold: { graph: 'stone_granite', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.18 },
};
const ivory = [0.88, 0.82, 0.69];
const sand = [0.76, 0.71, 0.64];
const gray = [0.54, 0.51, 0.45];
const gold = [0.75, 0.63, 0.4];
const glass = [0.14, 0.25, 0.27];
const pane = [0.11, 0.18, 0.19];
const roofTop = 228 * 0.3048;
const localTower = [-30, 30];
const half = 33.2;

function curve(x, sign, inset = 0) {
  const taper = x / half;
  return localTower[1] - 8.7 * taper * taper + sign * (9.7 - inset - 1.32 * taper * taper);
}

function face(out, slot, xa, xb, lo, hi, side, inset, color) {
  const point = (x, y) => [localTower[0] + x, y, curve(x, side, inset)];
  const rect = [point(xa, lo), point(xb, lo), point(xb, hi), point(xa, hi)];
  const p = side > 0 ? rect : rect.reverse();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function crescent(out, slot, count, shrink, inset, lo, hi, color) {
  const side = half - shrink;
  const point = (x, y, sign) => [localTower[0] + x, y, curve(x, sign, inset)];
  for (let i = 0; i < count; i++) {
    const a = -side + (2 * side * i) / count;
    const b = -side + (2 * side * (i + 1)) / count;
    for (const sign of [-1, 1]) face(out, slot, a, b, lo, hi, sign, inset, color);
    quad(
      out,
      slot,
      [point(a, hi, 1), point(b, hi, 1), point(b, hi, -1), point(a, hi, -1)],
      [0, 1, 0],
      color,
    );
    quad(
      out,
      slot,
      [point(a, lo, -1), point(b, lo, -1), point(b, lo, 1), point(a, lo, 1)],
      [0, -1, 0],
      color,
    );
  }
  for (const sign of [-1, 1]) {
    const x = side * sign;
    const p = [point(x, lo, 1), point(x, lo, -1), point(x, hi, -1), point(x, hi, 1)];
    quad(out, slot, sign > 0 ? p : p.reverse(), [sign, 0, 0], color);
  }
}

function tower(out, detail) {
  const n = [6, 16, 38][detail];
  crescent(out, 'threshold', n, 0, 0, 0, 0.52, gray);
  crescent(out, 'concrete', n, 1.34, 0.47, 0.51, 4.8, sand);
  crescent(out, 'concrete', n, 0, 0, 4.76, 38.15, ivory);
  crescent(out, 'concrete', n, 0.46, 0.58, 38.13, 40.72, gray);
  crescent(out, 'concrete', n, 0, 0, 40.7, roofTop - 0.74, ivory);
  crescent(out, 'coping', n, 0, -0.12, roofTop - 0.78, roofTop, sand);

  // The south wall's irregular slot spacing follows floors and highlights the pale plaster.
  const columns = [10, 20, 26][detail];
  const spacing = (2 * (half - 1.6)) / columns;
  const slotVariations = [0.4, 0.79, 1.34, 1.92, 2.62, 3.15, 4.75, 5.68];
  const occupiedUntil = new Array(columns).fill(0);
  for (let floor = 0; floor < 18; floor += detail === 0 ? 2 : 1) {
    if (floor === 10) continue;
    const y = 5.58 + floor * 3.49;
    for (let i = 0; i < columns; i++) {
      const seed = (Math.imul(i + 19, 0x9e3779b1) ^ Math.imul(floor + 31, 0x85ebca6b)) >>> 0;
      if ((seed & 15) < 3 || y < occupiedUntil[i]) continue;
      const vertical = slotVariations[(seed >>> 13) % slotVariations.length];
      const lower = y + (((seed >>> 18) & 7) - 3.5) * 0.087;
      const highLimit = floor < 10 ? 37.52 : roofTop - 1.34;
      const upper = Math.min(
        highLimit,
        lower + (detail === 0 ? Math.max(vertical, 2.0) : vertical),
      );
      if (upper - lower < 0.28) continue;
      occupiedUntil[i] = upper + 0.53;
      const x = -half + 1.6 + (i + 0.5) * spacing + (((seed >>> 7) & 7) - 3.5) * 0.085;
      const width = detail === 0 ? 0.66 : 0.31 + ((seed >>> 22) & 7) * 0.027;
      face(out, 'glass', x - width, x + width, lower, upper, 1, -0.095, pane);
    }
  }
  // North is a glazed concave elevation. Gold fins read continuously while glazing is banded by floors.
  const fins = [12, 19, 31][detail];
  for (let i = 0; i < fins; i++) {
    const x0 = -half + 0.46 + (2 * (half - 0.46) * i) / fins;
    const x1 = -half + 0.46 + (2 * (half - 0.46) * (i + 1)) / fins;
    const inset = detail === 0 ? -0.28 : -0.23;
    face(out, 'glass', x0, x1, 5.37, 37.58, -1, inset, glass);
    face(out, 'glass', x0, x1, 41.28, roofTop - 1.08, -1, inset, glass);
    if (detail > 0) {
      const z = curve(x0, -1, -0.48);
      for (const [lo, hi] of [
        [5.21, 37.95],
        [40.94, roofTop - 0.9],
      ]) {
        const width = detail === 1 ? 0.22 : 0.17;
        beam(
          out,
          'gold',
          [localTower[0] + x0, lo, z],
          [localTower[0] + x0, hi, z],
          width,
          0.55,
          gold,
        );
      }
    }
  }
  if (detail === 2) {
    for (let floor = 0; floor < 18; floor++) {
      if (floor === 10) continue;
      const y = 4.78 + floor * 3.5;
      for (let i = 0; i < fins; i++) {
        const x0 = -half + 0.47 + (2 * (half - 0.47) * i) / fins;
        const x1 = -half + 0.47 + (2 * (half - 0.47) * (i + 1)) / fins;
        face(out, 'gold', x0, x1, y, y + 0.12, -1, -0.39, gold);
      }
    }
  }
  if (detail > 0) {
    const [x, z] = localTower;
    box(out, 'coping', [x - 8.2, roofTop - 1, z - 2.23], [x + 7.5, roofTop - 0.1, z + 3.35], gray);
  }
}

function rotunda(out, center, detail) {
  const sides = [8, 20, 36][detail];
  profile(
    out,
    [
      [0, 13.85, 13.85],
      [0.48, 13.85, 13.85, 'threshold', gray],
    ],
    sides,
    center,
  );
  profile(
    out,
    [
      [0.42, 12.44, 12.44],
      [3.98, 12.44, 12.44, 'glass', glass],
      [4.22, 12.71, 12.71, 'gold', gold],
      [6.84, 12.7, 12.7, 'glass', glass],
    ],
    sides,
    center,
  );
  profile(
    out,
    [
      [6.72, 12.81, 12.81],
      [7.48, 15.52, 15.52, 'coping', sand],
      [7.87, 15.5, 15.5, 'coping', ivory],
      [8.04, 12.75, 12.75, 'coping', ivory],
      [8.34, 10.37, 10.37, 'coping', ivory],
      [8.6, 5.23, 5.23, 'coping', ivory],
      [8.65, 0.33, 0.33, 'coping', ivory],
    ],
    sides,
    center,
  );
  const spokes = detail === 0 ? 5 : 20;
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * 2 * Math.PI;
    const point = (r, y) => [center[0] + r * Math.cos(angle), y, center[1] + r * Math.sin(angle)];
    beam(
      out,
      'concrete',
      point(12.67, 0.33),
      point(14.43, 7.17),
      detail === 0 ? 0.38 : 0.27,
      0.37,
      ivory,
    );
    if (detail === 2) tube(out, 'gold', point(12.47, 0.54), point(12.77, 6.88), 0.055, gold, 4);
  }
}

function build(out, detail) {
  tower(out, detail);
  rotunda(out, [-67, 3.6], detail);
  rotunda(out, [-67, -34.6], detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
