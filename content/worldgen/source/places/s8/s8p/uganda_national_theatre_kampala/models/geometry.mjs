import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  terrazzo: { graph: 'concrete_plain', slot: 'trim', roughness: 0.91, metallic: 0 },
  walls: { graph: 'concrete_panel', slot: 'wall', roughness: 0.9, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wood: { graph: 'wood_plain', slot: 'trim', roughness: 0.82, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.83, metallic: 0.07 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.49,
    metallic: 0.12,
    name: 'Cedar framed foyer glazing',
  },
};

const cream = [0.87, 0.84, 0.75];
const walls = [0.75, 0.74, 0.67];
const concrete = [0.64, 0.64, 0.59];
const stone = [0.67, 0.64, 0.57];
const shadow = [0.27, 0.36, 0.37];
const cedar = [0.46, 0.36, 0.29];
const dullRoof = [0.6, 0.61, 0.58];
const radius = 21.25;
const left = -1.12;
const right = 1.15;
const lower = 4.48;
const upper = 11.66;

function arc(theta, y, offset = 0) {
  return [-7.3 + (radius + offset) * Math.sin(theta), y, -7 + (radius + offset) * Math.cos(theta)];
}

function face(out, material, points, tint) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), tint);
}

function screenCell(out, theta, y, halfArc, halfHeight, detail) {
  const segments = detail === 2 ? 12 : 8;
  const holeRadius = Math.min(halfArc * radius, halfHeight) * 0.76;
  function section(index, offset) {
    const angle = Math.PI / 4 + (2 * Math.PI * index) / segments;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const edge = 1 / Math.max(Math.abs(c), Math.abs(s));
    const shell = arc(theta + halfArc * c * edge, y + halfHeight * s * edge, offset);
    const cutout = arc(theta + (holeRadius * c) / radius, y + holeRadius * s, offset);
    return [shell, cutout];
  }
  for (let i = 0; i < segments; i++) {
    const [a, b] = section(i, 0);
    const [c, d] = section(i + 1, 0);
    face(out, 'terrazzo', [a, c, d, b], cream);
    if (detail) {
      const [p, q] = section(i, -0.19);
      const [r, s] = section(i + 1, -0.19);
      face(out, 'terrazzo', [b, d, s, q], walls);
      if (detail === 2) face(out, 'terrazzo', [p, q, s, r], walls);
    }
  }
}

function bowedAuditorium(out, detail) {
  const columns = [9, 16, 30][detail];
  const rows = [3, 4, 6][detail];
  const width = (right - left) / columns;
  const height = (upper - lower) / rows;
  for (let i = 0; i < columns; i++) {
    const a = left + width * i;
    const b = a + width;
    const middle = (a + b) / 2;
    for (let j = 0; j < rows; j++)
      screenCell(out, middle, lower + height * (j + 0.5), width / 2, height / 2, detail);
    face(
      out,
      'glass',
      [arc(a, lower, -0.76), arc(b, lower, -0.76), arc(b, upper, -0.76), arc(a, upper, -0.76)],
      shadow,
    );
    face(
      out,
      'terrazzo',
      [arc(a, 3.77, 0.04), arc(b, 3.77, 0.04), arc(b, lower, 0.04), arc(a, lower, 0.04)],
      cream,
    );
    face(
      out,
      'terrazzo',
      [arc(a, upper, 0.16), arc(b, upper, 0.16), arc(b, 12.39, 0.16), arc(a, 12.39, 0.16)],
      cream,
    );
    if (detail) {
      const l = middle - 0.003;
      const r = middle + 0.003;
      face(
        out,
        'wood',
        [arc(l, lower, -0.67), arc(r, lower, -0.67), arc(r, upper, -0.67), arc(l, upper, -0.67)],
        cedar,
      );
    }
  }
  const capSegments = [12, 20, 32][detail];
  const edge = Array.from({ length: capSegments + 1 }, (_, i) =>
    arc(left + ((right - left) * i) / capSegments, 12.49, 0.19),
  );
  const first = edge[0];
  const last = edge.at(-1);
  const backLeft = [first[0], 12.49, -24.35];
  const backRight = [last[0], 12.49, -24.35];
  out.addConvexPolygon(
    'roof',
    'palette:#ffffff',
    [...edge, backRight, backLeft],
    [0, 1, 0],
    (p) => [p[0] / 4, p[2] / 4],
    dullRoof,
  );
  for (const [a, b] of [
    [last, backRight],
    [backRight, backLeft],
    [backLeft, first],
  ]) {
    face(out, 'walls', [[a[0], 0.25, a[2]], [b[0], 0.25, b[2]], b, a], walls);
  }
}

function approach(out, detail) {
  box(out, 'stone', [-35.6, 0, -28.7], [37.2, 0.29, 28.5], stone);
  box(out, 'walls', [13.02, 0.25, -24.7], [34.8, 15.62, -2.89], walls);
  box(out, 'roof', [12.83, 15.42, -24.95], [35.04, 16.09, -2.64], dullRoof);
  box(out, 'walls', [13.32, 14.8, -20.28], [23.82, 17.12, -8.65], walls);
  box(out, 'roof', [13.22, 16.93, -20.42], [23.96, 17.34, -8.48], dullRoof);
  box(out, 'walls', [16.94, 0.26, -1.56], [35.7, 5.78, 17.22], walls);
  box(out, 'terrazzo', [16.8, 5.46, -2.14], [36.04, 6.05, 17.36], cream);
  box(out, 'walls', [-33.05, 0.23, -11.69], [-22.15, 4.33, 18.78], walls);
  box(out, 'terrazzo', [-33.56, 4.02, -12.02], [-21.98, 4.64, 19.03], cream);
  box(out, 'glass', [-26.12, 0.61, 11.66], [15.35, 3.77, 11.88], shadow);
  box(out, 'terrazzo', [-27.05, 3.65, 11.19], [16.44, 4.14, 19.98], cream);
  const positions = [-25.25, -17.0, -8.81, -0.62, 7.58, 15.47];
  for (const x of positions) {
    box(out, 'terrazzo', [x - 0.26, 0.29, 18.6], [x + 0.26, 3.76, 19.13], cream);
  }
  for (let i = 0; i < (detail ? 6 : 3); i++) {
    box(out, 'stone', [-25.2, 0.28, 17.8], [15.25, 0.337 + i * 0.051, 23.02 - i * 0.69], stone);
  }
  if (detail) {
    const count = detail === 2 ? 23 : 12;
    for (let i = 0; i <= count; i++) {
      const x = -25.92 + (41.05 * i) / count;
      box(out, 'wood', [x - 0.054, 0.63, 11.87], [x + 0.054, 3.75, 11.99], cedar);
    }
    box(out, 'wood', [-26.15, 2.51, 11.89], [15.45, 2.58, 12.01], cedar);
    const vents = detail === 2 ? 10 : 6;
    for (let i = 0; i < vents; i++) {
      const y = 9.35 + 0.32 * i;
      box(out, 'wood', [23.83, y, -2.92], [32.42, y + 0.095, -2.84], cedar);
    }
  }
}

function build(out, detail) {
  approach(out, detail);
  bowedAuditorium(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
