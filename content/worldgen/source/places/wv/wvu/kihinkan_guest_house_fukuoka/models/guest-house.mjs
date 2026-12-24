/** Original exterior of the two-storey 1910 Kihinkan Guest House in Fukuoka. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import fit from '../map-frame.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.81 },
  pale: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.61 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.67 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.16 },
};
const gray = rgb('b6b0a5');
const light = rgb('d8d5c1');
const white = rgb('e4deca');
const base = rgb('adafa1');
const slate = rgb('494b57');
const green = rgb('729386');
const rail = rgb('587468');
const glass = rgb('627473');

function extents(ring) {
  return [
    Math.min(...ring.map((p) => p[0])),
    Math.min(...ring.map((p) => p[1])),
    Math.max(...ring.map((p) => p[0])),
    Math.max(...ring.map((p) => p[1])),
  ];
}
function block(out, slot, [ax, az, bx, bz], low, high, tint) {
  box(out, slot, [ax, low, az], [bx, high, bz], tint);
}
function hip(out, r, eave, rise, overhang, tint) {
  const [ax, az, bx, bz] = r;
  const p = [ax - overhang, eave, az - overhang],
    q = [bx + overhang, eave, az - overhang];
  const s = [ax - overhang, eave, bz + overhang],
    t = [bx + overhang, eave, bz + overhang];
  const mid = (az + bz) / 2,
    depth = (bz - az) * 0.37;
  const u = [Math.min(ax + depth, (ax + bx) / 2 - 0.15), eave + rise, mid];
  const v = [Math.max(bx - depth, (ax + bx) / 2 + 0.15), eave + rise, mid];
  quad4(out, 'slate', p, u, v, q, tint);
  quad4(out, 'slate', t, v, u, s, tint);
  tri(out, 'slate', s, u, p, tint);
  tri(out, 'slate', q, v, t, tint);
}
function band(out, r, height, width, tint) {
  const [ax, az, bx, bz] = r;
  block(out, 'pale', [ax - width, az - width, bx + width, bz + width], height, height + 0.16, tint);
}

function windowFront(out, x, z, y, w, h, dir, detail) {
  const [minZ, maxZ] = dir > 0 ? [z, z + 0.12] : [z - 0.12, z];
  block(
    out,
    'pale',
    [x - w / 2 - 0.13, minZ, x + w / 2 + 0.13, maxZ],
    y - 0.13,
    y + h + 0.14,
    light,
  );
  const [glassMin, glassMax] = dir > 0 ? [maxZ, maxZ + 0.034] : [minZ - 0.034, minZ];
  block(out, 'glass', [x - w / 2, glassMin, x + w / 2, glassMax], y, y + h, glass);
  if (!detail) return;
  const [barMin, barMax] = dir > 0 ? [glassMax, glassMax + 0.03] : [glassMin - 0.03, glassMin];
  for (const dx of [-w / 4, 0, w / 4])
    block(out, 'metal', [x + dx - 0.024, barMin, x + dx + 0.024, barMax], y, y + h, rail);
  block(
    out,
    'metal',
    [x - w / 2, barMin, x + w / 2, barMax],
    y + h * 0.66,
    y + h * 0.66 + 0.041,
    rail,
  );
}
function windowSide(out, x, z, y, w, h, dir, detail) {
  const [minX, maxX] = dir > 0 ? [x, x + 0.12] : [x - 0.12, x];
  block(
    out,
    'pale',
    [minX, z - w / 2 - 0.13, maxX, z + w / 2 + 0.13],
    y - 0.13,
    y + h + 0.14,
    light,
  );
  const [g0, g1] = dir > 0 ? [maxX, maxX + 0.04] : [minX - 0.04, minX];
  block(out, 'glass', [g0, z - w / 2, g1, z + w / 2], y, y + h, glass);
  if (detail) {
    const [b0, b1] = dir > 0 ? [g1, g1 + 0.035] : [g0 - 0.035, g0];
    block(out, 'metal', [b0, z - 0.031, b1, z + 0.031], y, y + h, rail);
    block(out, 'metal', [b0, z - w / 2, b1, z + w / 2], y + h * 0.67, y + h * 0.67 + 0.04, rail);
  }
}

function frontCentre(out, z, detail) {
  const x = 0.66;
  const recess = z + 0.029;
  const half = 1.13;
  const sill = 4.24;
  const spring = 5.43;
  const slices = detail ? 10 : 6;
  const points = Array.from({ length: slices + 1 }, (_, i) => {
    const angle = (i * Math.PI) / slices;
    return [x + Math.cos(angle) * half, spring + Math.sin(angle) * 0.99, recess];
  });
  const [right] = points;
  const left = points.at(-1);
  quad4(out, 'glass', [x - half, sill, recess], [x + half, sill, recess], right, left, glass);
  for (let i = 0; i < slices; i++) {
    tri(out, 'glass', [x, spring, recess], points[i], points[i + 1], glass);
  }
  beamPath(out, 'pale', [[right[0], sill, recess], ...points, [left[0], sill, recess]], 0.16, 0.07, light);
  if (detail) {
    for (const [offset, top] of [[-0.55, 6.25], [0, 6.41], [0.55, 6.25]]) {
      block(out, 'metal', [x + offset - 0.029, recess + 0.006, x + offset + 0.029, recess + 0.045], sill, top, rail);
    }
    block(out, 'metal', [x - half, recess + 0.011, x + half, recess + 0.05], spring - 0.026, spring + 0.026, rail);
  }

  const pedimentBase = 7.1;
  const ornamentX = 2.67;
  const trimZ = z + 0.185;
  const a = [x - ornamentX, pedimentBase, trimZ];
  const b = [x + ornamentX, pedimentBase, trimZ];
  const tip = [x, 7.96, trimZ];
  tri(out, 'wall', a, b, tip, gray);
  beamPath(out, 'copper', [a, tip, b], 0.18, 0.24, green);
  const crestZ = z - 0.32;
  const backZ = z - 2.02;
  const crestY = 8.09;
  const shoulder = 2.43;
  const arch = Array.from({ length: slices + 1 }, (_, i) => {
    const angle = (i * Math.PI) / slices;
    return [x + Math.cos(angle) * shoulder, crestY + Math.sin(angle) * 1.08, crestZ];
  });
  const datum = [x, 7.43, crestZ];
  for (let i = 0; i < slices; i++) {
    const [a, b] = arch.slice(i, i + 2);
    tri(out, 'slate', datum, a, b, slate);
    const setback = ([cx, cy]) => [cx, cy - 0.22, backZ];
    quad4(out, 'slate', a, setback(a), setback(b), b, slate);
  }
  beamPath(out, 'copper', arch, 0.13, 0.16, green);
  block(out, 'copper', [x - 0.33, backZ - 0.43, x + 0.33, backZ + 0.28], 8.57, 10.15, green);
  block(out, 'metal', [x - 0.41, backZ - 0.51, x + 0.41, backZ + 0.36], 10.14, 10.26, rail);
}

function mainBlock(out, detail) {
  const limits = extents(fit.core);
  const [ax, az, bx, bz] = limits;
  block(out, 'base', limits, fit.footing, 0.49, base);
  block(out, 'wall', limits, 0.49, 7.16, gray);
  band(out, limits, 0.4, 0.1, white);
  band(out, limits, 3.39, 0.08, green);
  band(out, limits, 7.02, 0.21, green);
  hip(out, limits, 7.16, 3.22, 0.37, slate);
  frontCentre(out, bz, detail);
  for (const railX of [-5.63, 6.07]) {
    block(out, 'copper', [railX - 0.29, -2.5, railX + 0.29, -1.95], 9.45, 11.18, green);
    block(out, 'metal', [railX - 0.38, -2.58, railX + 0.38, -1.86], 11.04, 11.18, rail);
  }
  if (!detail) return;
  for (const x of [-7.35, -5.13, 5.62, 8.89])
    for (const [y, h] of [
      [0.92, 2.12],
      [4.03, 2.17],
    ]) {
      windowFront(out, x, bz + 0.01, y, 1.07, h, 1, detail);
    }
  for (const x of [-8.19, -5.8, 6.65, 8.98])
    for (const [y, h] of [
      [0.94, 1.89],
      [4.03, 2.0],
    ])
      windowFront(out, x, az - 0.01, y, 1.1, h, -1, detail);
  for (const z of [-4.7, -1.94, 1.18, 4.3])
    for (const [y, h] of [
      [0.91, 1.94],
      [4.03, 2.1],
    ]) {
      windowSide(out, ax - 0.01, z, y, 1.13, h, -1, detail);
      windowSide(out, bx + 0.01, z, y, 1.13, h, 1, detail);
    }
  for (const x of [ax + 0.28, bx - 0.28]) {
    block(out, 'pale', [x - 0.36, bz - 0.012, x + 0.36, bz + 0.065], 0.55, 6.94, light);
  }
}

function cornerTower(out, detail) {
  const cx = -8.74,
    cz = 4.52,
    count = 8;
  const shape = (radius, y) =>
    Array.from({ length: count }, (_, i) => {
      const a = ((i + 0.5) * 2 * Math.PI) / count;
      return [cx + radius * Math.cos(a), y, cz + radius * Math.sin(a)];
    });
  const strip = (a, b, slot, color) => {
    for (let i = 0; i < count; i++) {
      const n = (i + 1) % count;
      quad4(out, slot, a[n], a[i], b[i], b[n], color);
    }
  };
  const body = shape(2.67, 0.05),
    upper = shape(2.67, 9.16);
  strip(body, upper, 'wall', gray);
  strip(shape(2.69, 0.055), shape(2.69, 0.49), 'pale', white);
  strip(shape(2.77, 3.39), shape(2.77, 3.54), 'copper', green);
  strip(shape(2.77, 7.1), shape(2.77, 7.33), 'pale', light);
  strip(shape(2.83, 9.04), shape(2.89, 9.34), 'copper', green);
  const eave = shape(2.89, 9.34);
  const top = [cx, 14.02, cz];
  for (let i = 0; i < count; i++) {
    const next = eave[(i + 1) % count];
    tri(out, 'slate', next, eave[i], top, slate);
    const rib = (a, b, offset) => [
      a[0] + (b[0] - a[0]) * offset,
      a[1] + 0.034,
      a[2] + (b[2] - a[2]) * offset,
    ];
    const ribTop = [cx, top[1] + 0.034, cz];
    tri(out, 'copper', rib(next, eave[i], 0), rib(next, eave[i], 0.055), ribTop, green);
    tri(out, 'copper', rib(eave[i], next, 0.055), rib(eave[i], next, 0), ribTop, green);
    const mid = ((i + 1) * 2 * Math.PI) / count;
    const at = (t, y, depth) => [
      cx + Math.cos(mid) * depth - Math.sin(mid) * t,
      8.25 + y,
      cz + Math.sin(mid) * depth + Math.cos(mid) * t,
    ];
    const divisions = detail ? 10 : 6;
    const radial = (j, radius, depth) => {
      const angle = (j * 2 * Math.PI) / divisions;
      return at(radius * Math.cos(angle), radius * Math.sin(angle), depth);
    };
    for (let j = 0; j < divisions; j++) {
      tri(out, 'glass', at(0, 0, 2.501), radial(j + 1, 0.37, 2.501), radial(j, 0.37, 2.501), glass);
      quad4(out, 'pale', radial(j, 0.37, 2.506), radial(j + 1, 0.37, 2.506), radial(j + 1, 0.47, 2.516), radial(j, 0.47, 2.516), light);
    }
  }
  block(out, 'metal', [cx - 0.035, cz - 0.035, cx + 0.035, cz + 0.035], 13.98, 14.43, rail);
  if (!detail) return;
  for (let i = 0; i < count; i++) {
    const a = ((i + 1) * 2 * Math.PI) / count,
      mid = [Math.cos(a), Math.sin(a)];
    const p = (side, y) => [
      cx + mid[0] * 2.5 - mid[1] * side * 0.54,
      y,
      cz + mid[1] * 2.5 + mid[0] * side * 0.54,
    ];
    quad4(out, 'glass', p(1, 4), p(-1, 4), p(-1, 6.2), p(1, 6.2), glass);
  }
}

function porch(out, detail) {
  const r = extents(fit.attachments.porch);
  const [ax, az, bx, bz] = r;
  const curb = fit.approach ?? { toeY: 0.12, deckY: 0.58 };
  const landing = Math.max(curb.deckY + 0.01, 0.03);
  const stairCount = detail === 2 ? 3 : 1;
  const depth = 0.34 * stairCount;
  block(out, 'base', [ax, az, bx, bz - depth], fit.footing, landing, base);
  for (let i = 0; i < stairCount; i++) {
    const start = bz - depth + 0.34 * i,
      end = bz - depth + 0.34 * (i + 1);
    block(
      out,
      'base',
      [ax + 0.45, start, bx - 0.45, end],
      fit.footing,
      landing - ((landing - curb.toeY) * (i + 1)) / stairCount,
      light,
    );
  }
  for (const x of [ax + 0.34, bx - 0.34]) {
    for (const z of [az + 0.18, bz - depth - 0.2]) {
      block(out, 'pale', [x - 0.27, z - 0.29, x + 0.27, z + 0.29], landing, 3.67, white);
      block(out, 'pale', [x - 0.39, z - 0.43, x + 0.39, z + 0.43], 3.48, 3.74, light);
    }
  }
  block(out, 'pale', [ax - 0.18, az, bx + 0.18, bz - depth + 0.2], 3.65, 4.01, white);
  block(out, 'copper', [ax - 0.25, az, bx + 0.25, bz - depth + 0.24], 4.01, 4.13, green);
  const door = Math.max(...fit.core.map((p) => p[1])) + 0.035;
  block(out, 'pale', [-1.25, door - 0.01, 2.31, door + 0.055], landing, 3.32, light);
  block(out, 'glass', [-1.05, door + 0.06, 2.11, door + 0.095], landing, 3.15, glass);
  if (fit.approach) {
    const {
      sections,
      columns: [left, right],
    } = fit.approach;
    for (let i = 0; i < sections.length - 1; i++) {
      const a = sections[i],
        b = sections[i + 1];
      quad4(
        out,
        'base',
        [left, a.y[0], a.z],
        [left, b.y[0], b.z],
        [right, b.y[1], b.z],
        [right, a.y[1], a.z],
        light,
      );
    }
  }
  if (!detail) return;
  for (const x of [-0.53, 0.18, 0.81, 1.49]) {
    block(out, 'metal', [x - 0.028, door + 0.096, x + 0.028, door + 0.129], landing, 3.11, rail);
  }
  block(out, 'metal', [ax, az + 0.24, bx, az + 0.3], 4.64, 4.69, rail);
  for (let j = 0; j < 12; j++) {
    const x = ax + 0.1 + (j * (bx - ax - 0.2)) / 11;
    block(out, 'metal', [x - 0.025, az + 0.24, x + 0.025, az + 0.3], 4.12, 4.66, rail);
  }
}

function appendages(out, detail) {
  const bath = extents(fit.attachments.bath);
  block(out, 'base', bath, fit.footing, 0.37, base);
  block(out, 'wall', bath, 0.37, 3.29, gray);
  band(out, bath, 3.24, 0.08, light);
  hip(out, bath, 3.37, 1.26, 0.24, slate);
  const [ax, az, bx, bz] = extents(fit.attachments.veranda);
  block(out, 'base', [ax, az, bx, bz], fit.footing, 0.67, base);
  block(out, 'copper', [ax - 0.09, az - 0.11, bx + 0.09, bz + 0.12], 3.27, 3.49, green);
  const n = detail === 2 ? 6 : 4;
  for (let i = 0; i < n; i++) {
    const z = az + 0.12 + ((bz - az - 0.24) * i) / (n - 1);
    block(out, 'pale', [ax, z - 0.075, ax + 0.19, z + 0.075], 0.67, 3.29, light);
  }
  if (detail) block(out, 'metal', [ax + 0.04, az, ax + 0.09, bz], 1.17, 1.23, rail);
}
function build(out, detail) {
  mainBlock(out, detail);
  cornerTower(out, detail);
  porch(out, detail);
  appendages(out, detail);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
