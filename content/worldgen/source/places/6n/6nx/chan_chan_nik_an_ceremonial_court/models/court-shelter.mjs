import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const roof = [0.729, 0.672, 0.552];
const shaded = [0.632, 0.575, 0.467];
const fascia = [0.528, 0.487, 0.395];
const stiffener = [0.444, 0.393, 0.302];
const post = [0.378, 0.34, 0.263];
const ref = 'palette:#ffffff';
const ridge = ([x, z]) => 5.16 + 0.0022 * x + 0.0018 * z;

function inside([x, z], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [u, v] = ring[i],
      [a, b] = ring[j];
    if (v > z !== b > z && x < ((a - u) * (z - v)) / (b - v) + u) hit = !hit;
  }
  return hit;
}

function panels(out, shelter, level) {
  const { ring, indices } = shelter;
  const p = (index, dy) => [ring[index][0], ridge(ring[index]) + dy, ring[index][1]];
  for (let i = 0; i < indices.length; i += 3) {
    const nums = indices.slice(i, i + 3);
    for (const [offset, n, color] of [
      [0, [0, 1, 0], roof],
      [-0.135, [0, -1, 0], shaded],
    ]) {
      out.addTriangle(
        'roof',
        ref,
        nums.map((i) => p(i, offset)),
        n,
        [
          [0, 0],
          [0, 1],
          [1, 1],
        ],
        color,
      );
    }
  }
  const sign = Math.sign(
    ring.reduce((s, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return s + x * v - u * z;
    }, 0),
  );
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const pts = [p(i, -0.136), p(j, -0.136), p(j, 0), p(i, 0)];
    const dx = pts[1][0] - pts[0][0],
      dz = pts[1][2] - pts[0][2];
    const ln = Math.hypot(dx, dz);
    quad(out, 'steel', pts, [(sign * dz) / ln, 0, (-sign * dx) / ln], fascia);
    if (level >= 2) beam(out, 'steel', p(i, -0.145), p(j, -0.145), 0.11, 0.12, fascia);
  }
}

function postRows(out, roofs, court, level) {
  const gap = level === 0 ? 12 : level === 1 ? 8.2 : 6.74;
  const options = [
    [{ a: [court.west - 0.7, court.north - 0.8], b: [court.east + 0.7, court.north - 0.8] }, 0],
    [{ a: [court.west - 0.87, court.north + 0.95], b: [court.west - 0.87, court.south - 0.32] }, 0],
    [{ a: [court.west - 1.53, court.south + 0.73], b: [court.east - 0.56, court.south + 0.73] }, 0],
    [{ a: [court.east + 0.34, court.north + 0.11], b: [court.east - 0.74, court.south - 2.2] }, 1],
  ];
  for (const [{ a, b }, which] of options) {
    const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap);
    for (let j = 0; j <= count; j++) {
      const t = (j + 0.19) / (count + 0.49);
      const [x, z] = a.map((n, i) => n + (b[i] - n) * t);
      if (!inside([x, z], roofs[which].ring)) continue;
      const y = ridge([x, z]) - 0.13;
      const w = level === 0 ? 0.075 : 0.075 + 0.017 * (j % 2);
      box(out, 'steel', [x - w, -1.61, z - w], [x + w, y, z + w], post);
      if (level >= 2) {
        box(
          out,
          'steel',
          [x - 0.154, y - 0.21, z - 0.12],
          [x + 0.154, y - 0.13, z + 0.12],
          stiffener,
        );
        const o = which === 1 ? [x + 1.2, y - 0.068, z] : [x, y - 0.068, z + 1.43];
        const p = [x, y - 0.62, z];
        if (inside([o[0], o[2]], roofs[which].ring))
          beam(out, 'steel', p, o, 0.079, 0.091, stiffener);
      }
    }
  }
}

export function buildShelter(out, site, level) {
  for (const roof of site.roofs) panels(out, roof, level);
  postRows(out, site.roofs, site.court, level);
}
