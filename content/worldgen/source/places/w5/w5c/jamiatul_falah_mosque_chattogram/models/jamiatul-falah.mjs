import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  green: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const white = rgb('dcd8c9'),
  pale = rgb('eae5d3'),
  cream = rgb('ccc8bb');
const mint = rgb('88a693'),
  green = rgb('649478'),
  dark = rgb('594f45'),
  grey = rgb('aaa59a');
const half = 21.2;
const rear = -18.3;
const doorLevel = 5.06;

function opening(out, x, y, z, halfBay, rise, spring, height, segments, tier, trim) {
  const r = halfBay - 0.48;
  const near = z - 0.42,
    far = z + 0.42;
  box(out, 'wall', [x - halfBay, y, near], [x - r, y + height, far], white);
  box(out, 'wall', [x + r, y, near], [x + halfBay, y + height, far], white);
  const p = (i, step) => {
    const u = (2 * i) / segments - 1;
    return [x + (r + step) * u, y + spring + (rise + step) * (1 - Math.pow(Math.abs(u), 1.63))];
  };
  for (let i = 0; i < segments; i++) {
    const a = p(i, 0),
      b = p(i + 1, 0),
      t = y + height;
    quad4(out, 'wall', [...a, far], [...b, far], [b[0], t, far], [a[0], t, far], pale);
    quad4(out, 'wall', [...b, near], [...a, near], [a[0], t, near], [b[0], t, near], cream);
    quad4(out, 'green', [...a, near], [...b, near], [...b, far], [...a, far], mint);
    if (tier) {
      const c = p(i + 1, 0.14),
        d = p(i, 0.14),
        f = far + 0.02;
      quad4(out, 'green', [...a, f], [...b, f], [...c, f], [...d, f], trim);
    }
  }
}
function pane(out, plane, y, z, tier) {
  const lower = y + 0.69,
    h = 1.52;
  const side = Math.sign(plane),
    x = plane + 0.02 * side;
  const face = (slot, a, b, c, d, color) =>
    quad4(out, slot, ...(side > 0 ? [a, b, c, d] : [d, c, b, a]), color);
  const frame = (zz, yy) => [x, yy, zz];
  face(
    'shade',
    frame(z + 0.57, lower),
    frame(z - 0.57, lower),
    frame(z - 0.57, lower + h),
    frame(z + 0.57, lower + h),
    dark,
  );
  if (tier === 2) {
    face(
      'green',
      frame(z + 0.68, lower - 0.13),
      frame(z - 0.68, lower - 0.13),
      frame(z - 0.68, lower),
      frame(z + 0.68, lower),
      mint,
    );
    face(
      'green',
      frame(z + 0.04, lower),
      frame(z - 0.04, lower),
      frame(z - 0.04, lower + h),
      frame(z + 0.04, lower + h),
      cream,
    );
  }
}
function screen(out, x, y, z, tier) {
  const w = 0.65,
    h = 0.72;
  const n = tier === 2 ? 8 : 4;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const p = [x + w * Math.cos(a), y + h * Math.sin(a), z],
      q = [x + w * Math.cos(b), y + h * Math.sin(b), z];
    tri(out, 'shade', [x, y, z], p, q, dark);
  }
  if (tier === 2)
    for (const k of [-0.38, 0, 0.38]) {
      box(
        out,
        'green',
        [x + k - 0.03, y - 0.5, z + 0.012],
        [x + k + 0.03, y + 0.5, z + 0.07],
        mint,
      );
    }
}

function build(out, tier) {
  box(out, 'base', [-22.7, 0, -19.73], [22.7, 0.52, 19.6], grey);
  box(out, 'wall', [-half, 0.52, rear], [half, 18.26, 14.25], white);
  box(out, 'roof', [-21.73, 18.25, -18.83], [21.73, 18.93, 17.2], grey);
  for (const z of [-18.82, 17.1])
    box(out, 'wall', [-21.68, 18.9, z - 0.13], [21.68, 20.02, z + 0.19], white);
  for (const x of [-21.65, 21.65])
    box(out, 'wall', [x - 0.2, 18.9, -18.83], [x + 0.2, 20.02, 17.2], white);
  const courses = [0.52, 5.06, 9.33, 13.69];
  const count = tier ? 9 : 4;
  const spacing = 42.4 / count;
  const segments = tier === 2 ? 14 : tier === 1 ? 7 : 3;
  for (const [i, y] of courses.entries()) {
    const cap = i === 3 ? 18.26 : courses[i + 1];
    for (let j = 0; j < count; j++) {
      const x = (j - (count - 1) / 2) * spacing;
      opening(
        out,
        x,
        y,
        17.0,
        spacing / 2,
        1.02,
        i === 0 ? 2.15 : 2.12,
        cap - y,
        segments,
        tier,
        i % 2 ? green : mint,
      );
      if (tier === 2 && i > 0) {
        box(out, 'wall', [x - 0.37, y + 0.15, 15.98], [x + 0.37, y + 1.02, 16.23], cream);
      }
    }
    box(out, 'roof', [-21.6, y - 0.11, 14.2], [21.6, y + 0.08, 17.1], grey);
    if (tier) box(out, 'green', [-21.49, cap - 0.46, 17.42], [21.49, cap - 0.32, 17.58], mint);
    if (tier)
      for (const x of [-half, half]) {
        for (let j = 0; j < 8; j++) pane(out, x, y, (j - 3.5) * 3.78 - 0.75, tier);
      }
  }
  const risers = tier === 2 ? 24 : tier === 1 ? 13 : 7;
  for (let i = 0; i < risers; i++) {
    const z = 17.05 + 11.59 * (1 - i / risers);
    box(out, 'base', [-8.93, 0, 16.45], [8.93, (doorLevel * (i + 1)) / risers, z], grey);
  }
  if (tier) {
    for (const side of [-1, 1]) {
      const x = 9.11 * side;
      quad4(
        out,
        'base',
        [x - 0.24, 0.57, 28.73],
        [x + 0.24, 0.57, 28.73],
        [x + 0.24, 5.64, 17.04],
        [x - 0.24, 5.64, 17.04],
        pale,
      );
      const low = [x, 0, 28.73],
        high = [x, 0, 17.04],
        top = [x, 5.64, 17.04],
        head = [x, 0.57, 28.73];
      quad4(out, 'base', ...[low, high, top, head].map(([x, y, z]) => [x + 0.24, y, z]), cream);
      quad4(out, 'base', ...[head, top, high, low].map(([x, y, z]) => [x - 0.24, y, z]), cream);
    }
    for (const x of [-16.5, -12.36, 12.36, 16.5]) {
      screen(out, x, 7.3, 14.29, tier);
      screen(out, x, 11.57, 14.29, tier);
    }
  }
  box(out, 'roof', [-6.92, 18.91, -8.24], [6.92, 20.61, 3.22], grey);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
