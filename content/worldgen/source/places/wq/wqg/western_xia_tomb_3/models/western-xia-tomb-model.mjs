import {
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: 0.98 },
};

const sunBaked = rgb('bea783');
const compacted = rgb('a78e6d');
const wallEarth = rgb('b39b79');
const lerp = (a, b, t) => a + (b - a) * t;

function samplePerimeter(points, count) {
  const ring = outwardRing(points);
  const lengthAt = [0];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    lengthAt.push(lengthAt[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  let segment = 0;
  return Array.from({ length: count }, (_, index) => {
    const distance = (lengthAt.at(-1) * index) / count;
    while (lengthAt[segment + 1] < distance) segment++;
    const amount = (distance - lengthAt[segment]) / (lengthAt[segment + 1] - lengthAt[segment]);
    const next = ring[(segment + 1) % ring.length];
    return ring[segment].map((value, axis) => lerp(value, next[axis], amount));
  });
}

// The shoulder steepens at each preserved ledge. Keep the same crown and toe across LODs.
const profiles = [
  [
    [0, 1],
    [0.48, 0.69],
    [0.86, 0.38],
    [1, 0.17],
  ],
  [
    [0, 1],
    [0.25, 0.85],
    [0.41, 0.76],
    [0.49, 0.7],
    [0.68, 0.54],
    [0.87, 0.35],
    [1, 0.17],
  ],
  [
    [0, 1],
    [0.12, 0.95],
    [0.22, 0.88],
    [0.28, 0.86],
    [0.31, 0.82],
    [0.44, 0.76],
    [0.48, 0.7],
    [0.62, 0.62],
    [0.66, 0.56],
    [0.8, 0.45],
    [0.86, 0.36],
    [0.95, 0.26],
    [1, 0.17],
  ],
  [
    [0, 1],
    [0.07, 0.98],
    [0.14, 0.93],
    [0.2, 0.9],
    [0.25, 0.88],
    [0.28, 0.84],
    [0.31, 0.82],
    [0.38, 0.8],
    [0.44, 0.75],
    [0.48, 0.7],
    [0.55, 0.67],
    [0.62, 0.62],
    [0.65, 0.57],
    [0.72, 0.51],
    [0.8, 0.45],
    [0.86, 0.36],
    [0.92, 0.3],
    [0.96, 0.23],
    [1, 0.17],
  ],
];

function erodedMound(out, mound, level, principal) {
  const {
    center: [cx, cz],
    height,
    ring,
  } = mound;
  const perimeter = samplePerimeter(
    ring,
    principal ? [12, 24, 48, 80][level] : [8, 12, 18, 26][level],
  );
  const baseGrade = perimeter.reduce((sum, point) => sum + point[2] / perimeter.length, 0);
  const profile = principal ? profiles[level] : profiles[Math.max(0, level - 1)];
  const rings = profile.map(([elevation, width], row) =>
    perimeter.map(([x, z, grade], index) => {
      const phase = (index * Math.PI * 2) / perimeter.length;
      const wash =
        Math.sin(phase * 5 + row * 0.31) * 0.022 + Math.cos(phase * 9 - row * 0.51) * 0.016;
      const scale = row === 0 ? width : width * (1 + wash);
      const erosion =
        row === 0 ? -0.91 : height * elevation + Math.sin(phase * 3 + row * 0.44) * 0.28;
      const footing = lerp(grade, baseGrade, elevation);
      return [
        cx + (x - cx) * scale - elevation * 0.31,
        footing + erosion,
        cz + (z - cz) * scale + elevation * 0.39,
      ];
    }),
  );

  for (let row = 1; row < rings.length; row++) {
    const lower = rings[row - 1],
      upper = rings[row];
    for (let index = 0; index < lower.length; index++) {
      const next = (index + 1) % lower.length;
      const shade = 0.28 + Math.sin(index * 0.79 + row * 0.82) * 0.15 + (row % 2) * 0.13;
      const color = sunBaked.map((value, channel) => lerp(value, compacted[channel], shade));
      tri(out, 'earth', lower[index], lower[next], upper[next], color);
      tri(out, 'earth', lower[index], upper[next], upper[index], color);
    }
  }
  const top = rings.at(-1);
  const apex = [cx - 0.31, baseGrade + height + 0.17, cz + 0.39];
  for (let i = 0; i < top.length; i++) {
    tri(out, 'earth', apex, top[i], top[(i + 1) % top.length], sunBaked);
  }
}

function wall(out, line, index, level) {
  const step = level < 2 ? (level === 0 ? 11 : 4) : 1;
  const stations = line.filter((point, i) => point[3] || i % step === 0);
  const vertices = stations.map(([x, z, grade], i) => {
    const a = stations[Math.max(0, i - 1)],
      b = stations[Math.min(i + 1, stations.length - 1)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = (a[1] - b[1]) / length,
      nz = (b[0] - a[0]) / length;
    const width = 1.48 + 0.24 * Math.sin(i * 0.65 + index);
    const rise = 0.88 + (Math.sin(x * 0.064 + z * 0.025) + 1) * 0.55;
    const point = (distance, y) => [x + nx * distance, grade + y, z + nz * distance];
    return [
      point(width, -0.72),
      point(-width, -0.72),
      point(-width * 0.63, rise),
      point(width * 0.64, rise + 0.11),
    ];
  });
  for (let i = 1; i < vertices.length; i++) {
    const [a, b, c, d] = vertices[i - 1],
      [e, f, g, h] = vertices[i];
    quad4(out, 'earth', a, e, h, d, wallEarth);
    quad4(out, 'earth', f, b, c, g, wallEarth);
    quad4(out, 'earth', d, h, g, c, compacted);
  }
  quad4(out, 'earth', ...vertices[0].slice().reverse(), wallEarth);
  quad4(out, 'earth', ...vertices.at(-1), wallEarth);
}

function build(out, level) {
  for (const [index, mound] of site.mounds.entries()) erodedMound(out, mound, level, index === 0);
  for (const [index, line] of site.walls.entries()) wall(out, line, index, level);
  for (const [x, z, grade] of site.towers) {
    const ring = Array.from({ length: 8 }, (_, i) => {
      const angle = (i * Math.PI) / 4;
      return [x + Math.cos(angle) * 6.1, z + Math.sin(angle) * 5.5, grade];
    });
    erodedMound(out, { center: [x, z], ring, height: 2.8 }, Math.max(0, level - 1), false);
  }
  for (const platform of site.platforms) erodedMound(out, platform, 0, false);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
