import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'brick_longformat', slot: 'wall', roughness: 0.91, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.94, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.84, metallic: 0 },
  page: { graph: 'stone_marble', slot: 'roof', roughness: 0.82, metallic: 0 },
};

const brick = [0.67, 0.46, 0.36];
const foot = [0.53, 0.51, 0.44];
const sand = [0.81, 0.72, 0.58];
const ivory = [0.88, 0.84, 0.75];
const shade = [0.57, 0.49, 0.39];
const span = 6.57;
const spring = 4.82;
const rise = 3.04;

function panel(out, slot, p, outward, tint) {
  const n = normalFor(...p.slice(0, 3));
  const order = n.reduce((sum, value, i) => sum + value * outward[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), tint);
}

function archOpening(out, x, detail) {
  const count = [8, 16, 24][detail];
  const halfDepth = 2.12;
  const arch = (i, z, offset = 0) => {
    const theta = (i * Math.PI) / count;
    return [x + (span + offset) * Math.cos(theta), spring + (rise + offset) * Math.sin(theta), z];
  };
  for (let i = 0; i < count; i++) {
    for (const side of [-1, 1]) {
      const faceZ = side * halfDepth;
      const front = [0, 0, side],
        a = arch(i, faceZ),
        b = arch(i + 1, faceZ);
      panel(out, 'wall', [a, b, [b[0], 8.92, faceZ], [a[0], 8.92, faceZ]], front, brick);
      const trimZ = side * (halfDepth + 0.048);
      const outer = detail ? 0.43 : 0.3;
      panel(
        out,
        'trim',
        [arch(i, trimZ), arch(i + 1, trimZ), arch(i + 1, trimZ, outer), arch(i, trimZ, outer)],
        front,
        sand,
      );
    }
    panel(
      out,
      'trim',
      [arch(i, halfDepth), arch(i, -halfDepth), arch(i + 1, -halfDepth), arch(i + 1, halfDepth)],
      [0, -1, 0],
      shade,
    );
  }
  if (detail) {
    for (const sign of [-1, 1]) {
      const sideX = x + sign * span;
      box(
        out,
        'trim',
        [sideX - 0.13, 0.59, -halfDepth - 0.11],
        [sideX + 0.13, spring, halfDepth + 0.11],
        sand,
      );
    }
  }
}

function openBook(out, detail) {
  const back = -1.6,
    front = 1.75;
  for (const side of [-1, 1]) {
    const x = side * 4.3;
    panel(
      out,
      'page',
      [
        [0, 10.6, front],
        [x, 12.18, front - 0.54],
        [x, 12.36, back + 0.27],
        [0, 10.78, back],
      ],
      [0, 1, 0],
      ivory,
    );
    panel(
      out,
      'trim',
      [
        [0, 10.24, front],
        [x, 11.83, front - 0.54],
        [x, 12.18, front - 0.54],
        [0, 10.6, front],
      ],
      [0, 0, 1],
      sand,
    );
    panel(
      out,
      'page',
      [
        [0, 10.24, front],
        [x, 11.83, front - 0.54],
        [x, 12.02, back + 0.27],
        [0, 10.45, back],
      ],
      [0, -1, 0],
      shade,
    );
  }
  if (detail > 1) {
    box(out, 'trim', [-0.13, 10.43, -1.61], [0.13, 10.79, 1.75], sand);
  }
}

function structure(out, detail) {
  for (const [x0, x1] of [
    [-19.6, -15.32],
    [-2.19, 2.18],
    [15.32, 19.6],
  ]) {
    box(out, 'base', [x0 - 0.15, 0, -2.41], [x1 + 0.15, 0.54, 2.41], foot);
    box(out, 'wall', [x0, 0.54, -2.12], [x1, 8.92, 2.12], brick);
    box(out, 'trim', [x0 - 0.13, 3.93, -2.21], [x1 + 0.13, 4.32, 2.21], sand);
    if (detail) box(out, 'trim', [x0 - 0.13, 1.04, -2.2], [x1 + 0.13, 1.36, 2.2], sand);
  }
  for (const x of [-8.75, 8.75]) archOpening(out, x, detail);
  box(out, 'wall', [-19.6, 8.92, -2.12], [19.6, 9.53, 2.12], brick);
  box(out, 'trim', [-19.88, 9.53, -2.24], [19.88, 9.84, 2.24], sand);
  box(out, 'wall', [-16.77, 9.84, -2.02], [16.77, 10.17, 2.02], brick);
  box(out, 'trim', [-6.08, 10.17, -1.84], [6.08, 10.48, 1.84], sand);
  openBook(out, detail);
  if (!detail) return;
  for (const x of [-17.56, -11.63, -5.87, 5.87, 11.63, 17.56]) {
    box(out, 'trim', [x - 0.31, 9.15, 2.1], [x + 0.31, 9.67, 2.31], ivory);
  }
  box(out, 'trim', [-1.05, 7.0, 2.11], [1.05, 8.68, 2.3], sand);
  if (detail > 1) {
    box(out, 'page', [-0.68, 7.37, 2.29], [0.68, 8.52, 2.35], ivory);
  }
}

export const buildSkyline = (out) => structure(out, 0);
export const buildDistrict = (out) => structure(out, 1);
export const buildMaster = (out) => structure(out, 2);
