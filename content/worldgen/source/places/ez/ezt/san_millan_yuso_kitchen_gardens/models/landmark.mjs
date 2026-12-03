import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  dressed: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  coping: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.97 },
};

const rubble = rgb('baae99');
const dressed = rgb('bcad97');
const coping = rgb('858175');
const fieldstone = ['c4baa7', 'b6a695', 'aeafa5', 'a4a69a', 'cab796', 'bca38d', 'a79684'].map(rgb);
const wallHalfWidths = [0.49, 0.45, 0.41, 0.41];
const offset = ([x, z], [dx, dz], width, y) => [x + dx * width, y, z + dz * width];
const mix = (a, b, t) => a + (b - a) * t;
const tint = (color, factor) => color.map((component) => component * factor);

const outside = site.walls.map((wall) => wall.outward);
const corners = site.outline.map((_point, index) => {
  if (index === 0) return outside[0];
  if (index === outside.length) return outside.at(-1);
  const [ax, az] = outside[index - 1],
    [bx, bz] = outside[index];
  const scale = 1 + ax * bx + az * bz;
  return [(ax + bx) / scale, (az + bz) / scale];
});

function sectionPoint(index, [station, bottom, top]) {
  const wall = site.walls[index];
  const t = station / wall.samples.at(-1)[0];
  const point = site.outline[index].map((value, axis) =>
    mix(value, site.outline[index + 1][axis], t),
  );
  const normal = t === 0 ? corners[index] : t === 1 ? corners[index + 1] : wall.outward;
  const width = mix(wallHalfWidths[index], wallHalfWidths[index + 1], t);
  const footing = width + 0.06;
  const cap = width + 0.045;
  return [
    offset(point, normal, footing, bottom),
    offset(point, normal, width, top - 0.17),
    offset(point, normal, cap, top - 0.17),
    offset(point, normal, cap, top - 0.025),
    offset(point, normal, 0, top + 0.018),
    offset(point, normal, -cap, top - 0.025),
    offset(point, normal, -cap, top - 0.17),
    offset(point, normal, -width, top - 0.17),
    offset(point, normal, -footing, bottom),
  ];
}

function span(out, a, b, interval, index, level) {
  const color = tint(rubble, [0.98, 1.025, 1.0, 0.955, 1.018][(interval + index) % 5]);
  quad4(out, 'rubble', a[0], b[0], b[1], a[1], level > 1 ? color : rubble);
  quad4(out, 'rubble', b[8], a[8], a[7], b[7], level > 1 ? color : rubble);
  const cap = level > 0 ? tint(coping, [0.95, 1.02, 0.98, 1.06][interval % 4]) : coping;
  for (let i = 2; i < 6; i++) quad4(out, 'coping', a[i], b[i], b[i + 1], a[i + 1], cap);
  quad4(out, 'coping', a[1], b[1], b[2], a[2], cap);
  quad4(out, 'coping', a[6], b[6], b[7], a[7], cap);
  quad4(out, 'rubble', b[0], a[0], a[8], b[8], rubble);
}

function end(out, a, reverse) {
  const face = (slot, points, color) =>
    quad4(out, slot, ...(reverse ? points.toReversed() : points), color);
  face('rubble', [a[0], a[1], a[7], a[8]], rubble);
  face('coping', [a[2], a[3], a[5], a[6]], coping);
  const peak = [a[3], a[4], a[5]];
  tri(out, 'coping', ...(reverse ? peak.toReversed() : peak), coping);
}

function profileAt(station, samples) {
  if (station <= 0) return samples[0].slice(1);
  if (station >= samples.at(-1)[0]) return samples.at(-1).slice(1);
  const index = samples.findIndex(([u]) => u >= station);
  const [a, b] = [samples[index - 1], samples[index]];
  const t = (station - a[0]) / (b[0] - a[0]);
  return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

function hashStone(index) {
  const bits = Math.imul(index ^ (index >>> 16), 0x45d9f3b);
  return (Math.imul(bits ^ (bits >>> 16), 0x45d9f3b) >>> 0) / 0x100000000;
}

function faceRubble(out, front, profile, level) {
  const rows = level === 3 ? 9 : 6;
  const columns = Math.floor(front.length / (level === 3 ? 0.44 : 0.72));
  const tile = front.length / columns;
  const silhouette = [
    [-1, -0.12],
    [-0.65, -0.86],
    [0.4, -1],
    [0.99, -0.42],
    [0.72, 0.68],
    [-0.46, 0.92],
  ];
  const point = (station, fraction, projection) => {
    const [bottom, top] = profileAt(station, profile);
    const width = mix(wallHalfWidths[0], wallHalfWidths[1], station / front.length);
    return front.P(
      station,
      mix(bottom, top - 0.17, fraction),
      width + (1 - fraction) * 0.06 + projection,
    );
  };
  for (let row = 1; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const seed = (column + 1) * 1447 + row * 700001;
      const center = (column + (row % 2 ? 0.58 : 0.41) + 0.18 * (hashStone(seed) - 0.5)) * tile;
      const variation = hashStone(seed + 11);
      const halfWidth = tile * mix(0.37, 0.51, variation);
      const fraction = (row + (hashStone(seed + 7) - 0.5) * 0.24) / rows;
      const halfHeight = mix(0.36, 0.55, hashStone(seed + 31)) / rows;
      const stone = fieldstone[Math.floor(hashStone(seed + 21) * fieldstone.length)];
      const ring = silhouette.map(([u, v]) =>
        point(
          Math.max(0.025, Math.min(front.length - 0.025, center + u * halfWidth)),
          fraction + v * halfHeight,
          0.012,
        ),
      );
      const crown = point(center, fraction, 0.035 + 0.035 * variation);
      for (const [index, left] of ring.entries()) {
        const right = ring[(index + 1) % ring.length];
        tri(out, 'rubble', left, right, crown, stone);
      }
    }
  }
}

function build(out, level) {
  const stride = [7, 4, 2, 1][level];
  for (const [index, wall] of site.walls.entries()) {
    const selected = wall.samples.filter(
      (_sample, i) => i % stride === 0 || i === wall.samples.length - 1,
    );
    const data = selected.map((sample) => sectionPoint(index, sample));
    for (let i = 1; i < data.length; i++) span(out, data[i - 1], data[i], i - 1, index, level);
    if (index === 0) end(out, data[0], false);
    if (index === outside.length - 1) end(out, data.at(-1), true);
  }
  const front = wallFace(site.outline[0], site.outline[1]);
  const profile = site.walls[0].samples;
  if (level > 1) faceRubble(out, front, profile, level);
  for (const [i, pier] of site.buttresses.entries()) {
    const start = pier.station - pier.width / 2,
      end = pier.station + pier.width / 2;
    const top = Math.min(
      pier.downhillGrade + pier.height,
      profileAt(pier.station, profile)[1] - 0.07,
    );
    const stone = tint(dressed, [1, 0.94, 1.05][i % 3]);
    fbox(out, 'dressed', front, start, end, pier.footing, top - 0.14, 0.28, pier.projection, stone);
    fbox(
      out,
      'coping',
      front,
      start - 0.038,
      end + 0.038,
      top - 0.14,
      top,
      0.29,
      pier.projection + 0.05,
      coping,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
