/** Open Expo 67 geodesic shell and the present environment museum platforms. */
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.32 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.83, metallic: 0.01 },
  walls: { graph: 'stone_limestone', slot: 'wall', roughness: 0.79, metallic: 0 },
  dark: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.14 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'museum glazing',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.07,
  },
};
const silver = [0.65, 0.68, 0.66];
const gray = [0.5, 0.54, 0.5];
const base = [0.43, 0.443, 0.41];
const limestone = [0.73, 0.72, 0.61];
const dark = [0.26, 0.3, 0.3];
const glass = [0.28, 0.39, 0.41];
const diameter = 76.2;
const height = 62.8;
const radius = diameter / 2;
const center = height - radius;
const foundationY = 0.42;
const ringRadius = Math.sqrt(radius * radius - (foundationY - center) * (foundationY - center));

function domeVertices() {
  const ringY = 1 / Math.sqrt(5);
  const ringR = 2 / Math.sqrt(5);
  const vertices = [
    [0, 1, 0],
    [0, -1, 0],
  ];
  for (const direction of [1, -1]) {
    for (let i = 0; i < 5; i++) {
      const azimuth = (Math.PI * (2 * i + (direction === 1 ? 0 : 1))) / 5;
      vertices.push([Math.cos(azimuth) * ringR, direction * ringY, Math.sin(azimuth) * ringR]);
    }
  }
  const faces = [];
  for (let i = 0; i < 5; i++) {
    const a = 2 + i;
    const b = 2 + ((i + 1) % 5);
    const c = 7 + i;
    const d = 7 + ((i + 4) % 5);
    faces.push([0, a, b], [a, b, c], [a, c, d], [1, c, d]);
  }
  return { vertices, faces };
}

function lattice(frequency) {
  const { vertices, faces } = domeVertices();
  const edges = new Map();
  const key = (point) => point.map((v) => Math.round(v * 100000000)).join(',');
  function add(a, b) {
    const ka = key(a);
    const kb = key(b);
    const index = ka < kb ? ka + '/' + kb : kb + '/' + ka;
    edges.set(index, [a, b]);
  }
  for (const corners of faces) {
    const [a, b, c] = corners.map((index) => vertices[index]);
    const points = [];
    for (let i = 0; i <= frequency; i++) {
      points[i] = [];
      for (let j = 0; j <= frequency - i; j++) {
        const p = a.map((v, k) => v * (frequency - i - j) + b[k] * i + c[k] * j);
        const length = Math.hypot(...p);
        points[i][j] = p.map((v) => v / length);
      }
    }
    for (let i = 0; i < frequency; i++) {
      for (let j = 0; j < frequency - i; j++) {
        add(points[i][j], points[i][j + 1]);
        add(points[i][j], points[i + 1][j]);
        add(points[i][j + 1], points[i + 1][j]);
      }
    }
  }
  return edges.values();
}

function shell(out, level) {
  const frequency = level === 'master' ? 8 : level === 'district' ? 3 : 2;
  const bar = level === 'master' ? 0.108 : level === 'district' ? 0.18 : 0.31;
  const sides = level === 'master' ? 56 : level === 'district' ? 32 : 16;
  const member = (slot, a, b, width, tint) => {
    if (level !== 'skyline') {
      tube(out, slot, a, b, width, tint, 3);
      return;
    }
    const outward = [a[0] + b[0], a[1] + b[1] - 2 * center, a[2] + b[2]];
    const magnitude = Math.hypot(...outward);
    const normal = outward.map((v) => v / magnitude);
    const d = b.map((v, i) => v - a[i]);
    const side = [
      d[1] * normal[2] - d[2] * normal[1],
      d[2] * normal[0] - d[0] * normal[2],
      d[0] * normal[1] - d[1] * normal[0],
    ];
    const length = Math.hypot(...side);
    const offset = side.map((v) => (v * width) / length);
    const ribbon = [
      a.map((v, i) => v + offset[i]),
      b.map((v, i) => v + offset[i]),
      b.map((v, i) => v - offset[i]),
      a.map((v, i) => v - offset[i]),
    ];
    quad(out, slot, ribbon, normal, tint);
    quad(
      out,
      slot,
      [...ribbon].reverse(),
      normal.map((v) => -v),
      tint,
    );
  };
  const world = ([x, y, z]) => [x * radius, y * radius + center, z * radius];
  for (const nodes of lattice(frequency)) {
    let [a, b] = nodes.map(world);
    if (a[1] < foundationY && b[1] < foundationY) continue;
    if (a[1] < foundationY) [a, b] = [b, a];
    if (b[1] < foundationY) {
      const t = (foundationY - a[1]) / (b[1] - a[1]);
      b = a.map((coord, i) => coord + (b[i] - coord) * t);
    }
    if (Math.hypot(...a.map((v, i) => v - b[i])) > 0.02) {
      member('steel', a, b, bar, silver);
    }
  }
  for (let i = 0; i < sides; i++) {
    const a = (2 * Math.PI * i) / sides;
    const b = (2 * Math.PI * (i + 1)) / sides;
    member(
      'dark',
      [ringRadius * Math.cos(a), foundationY, ringRadius * Math.sin(a)],
      [ringRadius * Math.cos(b), foundationY, ringRadius * Math.sin(b)],
      0.37,
      gray,
    );
  }
}

function museum(out, level) {
  const block = (slot, x0, y0, z0, x1, y1, z1, tint) =>
    box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
  block('concrete', -21, 0, -15, 22, 0.8, 18, base);
  block('walls', -18, 1, -14, 15, 8.5, 12, limestone);
  block('dark', -20, 8.3, -15, 18, 9.2, 15, gray);
  block('walls', -8, 9, -13, 14, 15, 5, limestone);
  block('glass', -15, 9, -2, 12, 14.4, 11, glass);
  block('dark', -18.2, 14.1, -4, 15, 14.95, 12.3, gray);
  block('walls', -12, 15, -10, 2, 21.2, 5, limestone);
  block('dark', -13, 21, -11, 3, 21.8, 6, gray);
  block('walls', 13, 1, -13, 20, 13, 1, limestone);
  block('glass', -9, 1, 12.04, 13, 6.3, 12.18, glass);
  block('dark', -12, 6, -1, 13, 7.5, 17, gray);
  block('glass', -4, 1, -14.2, 10, 6, -14.04, glass);
  const divisions = level === 'master' ? 10 : level === 'district' ? 6 : 2;
  for (let i = 0; i <= divisions; i++) {
    const x = -9 + (i * 22) / divisions;
    block('dark', x - 0.065, 1, 12.18, x + 0.065, 6.3, 12.28, dark);
  }
  for (let x = -15; x <= 15; x += 10) {
    block('concrete', x - 0.42, 0, 14, x + 0.42, 6, 14.8, gray);
  }
  const steps = level === 'master' ? 14 : level === 'district' ? 9 : 5;
  for (let i = 0; i < steps; i++) {
    const z = 25 - (i * 10.5) / steps;
    block('concrete', -5, 0, z - 10.5 / steps, 3, 0.2 + ((i + 1) * 2.6) / steps, z, base);
  }
  block('dark', -5, 2.7, 12, 3, 3, 14.55, gray);
}

function build(out, level) {
  shell(out, level);
  museum(out, level);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
