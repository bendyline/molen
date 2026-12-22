import {
  face,
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward as outwardFaces } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = { granite: surface('wall', 'stone_granite', 0.99) };

const tint = palette({
  matrix: '74736d',
  dark: '626661',
  blue: '858987',
  gray: '9b9d93',
  warm: '949080',
  light: 'b0b0a5',
  lichen: 'bfc2aa',
  rose: '9f9185',
});
const stoneTints = [
  tint.gray,
  tint.blue,
  tint.gray,
  tint.gray,
  tint.light,
  tint.gray,
  tint.warm,
  tint.light,
  tint.dark,
  tint.rose,
  tint.light,
  tint.blue,
];
const grade = floorSampler(site.gradeGrid);
const sectionRows = site.sections;
const tintBetween = (a, b, t) => a.map((channel, i) => mix(channel, b[i], t));

function plan(u, v) {
  return site.along.map((axis, i) => u * axis + v * site.across[i]);
}

function position(u, v, h) {
  const [x, z] = plan(u, v);
  return [x, grade([x, z]) + h, z];
}

function section(u) {
  const i = sectionRows.findIndex(([station]) => station >= u);
  if (i <= 0) return sectionRows[i === 0 ? 0 : sectionRows.length - 1].slice(1);
  const a = sectionRows[i - 1];
  const b = sectionRows[i];
  const t = (u - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((value, j) => mix(value, b[j + 1], t));
}

function relief(u, v, row) {
  const [west, east, height] = row;
  const center = (west + east) * 0.5;
  const relativeCross = (v - center) / ((east - west) * 0.5);
  const shoulder = Math.pow(Math.max(0, 1 - relativeCross ** 2), 0.67);
  return -0.13 + (0.16 + height + 0.05 * Math.sin(u * 2.1 + v * 2.4)) * shoulder;
}

function foundation(out, level) {
  const stations = sectionRows.flatMap(([start], i) => {
    const stop = sectionRows[i + 1]?.[0];
    return level >= 2 && stop !== undefined ? [start, mix(start, stop, 0.5)] : [start];
  });
  const crossCount = level === 0 ? 5 : level === 1 ? 9 : 13;
  const grid = stations.map((u) => {
    const row = section(u);
    return Array.from({ length: crossCount }, (_, j) => {
      const v = mix(row[0], row[1], j / (crossCount - 1));
      return position(u, v, relief(u, v, row) - (level > 0 ? 0.075 : 0));
    });
  });

  for (let i = 0; i < grid.length - 1; i++) {
    for (let j = 0; j < crossCount - 1; j++) {
      const a = grid[i][j];
      const b = grid[i + 1][j];
      const c = grid[i + 1][j + 1];
      const d = grid[i][j + 1];
      const variation = 0.5 + 0.5 * Math.sin(i * 5.13 + j * 6.77);
      const color = tintBetween(level === 0 ? tint.gray : tint.matrix, tint.blue, variation * 0.48);
      face(out, 'granite', [a, b, c], [0, 1, 0], color);
      face(out, 'granite', [a, c, d], [0, 1, 0], color);
    }
  }
}

function makeRandom(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function field() {
  const random = makeRandom(195108);
  const stones = [];
  for (const { amount, range, spacing } of [
    { amount: 510, range: [0.2, 0.53], spacing: 0.66 },
    { amount: 1000, range: [0.12, 0.33], spacing: 0.49 },
  ]) {
    for (let i = 0; i < 13500 && stones.length < amount; i++) {
      const u = mix(-11.81, 11.81, random());
      const row = section(u);
      const v = mix(row[0], row[1], random());
      const width = mix(...range, random() ** 2);
      const depth = width * mix(0.77, 1.26, random());
      const yaw = random() * Math.PI * 2;
      const clearance = Math.max(width, depth) * 1.14 + 0.04;
      if (Math.min(12 - Math.abs(u), v - row[0], row[1] - v) < clearance) continue;
      if (
        stones.some(
          (stone) => Math.hypot(stone.u - u, stone.v - v) < (stone.width + width) * spacing,
        )
      )
        continue;
      const shade = random();
      const color = stoneTints[Math.floor(random() * stoneTints.length)];
      stones.push({
        u,
        v,
        width,
        depth,
        yaw,
        shade,
        color,
        base: relief(u, v, row),
        seed: Math.floor(random() * 0x100000000),
      });
    }
  }
  return stones;
}

const stones = field();

function chunk(out, stone, level) {
  const draw = makeRandom(stone.seed);
  const count = level === 1 ? 4 : level === 2 ? 5 : 6;
  const cosine = Math.cos(stone.yaw);
  const sine = Math.sin(stone.yaw);
  const center = position(stone.u, stone.v, stone.base);
  const h = stone.width * mix(0.49, 0.97, draw());
  const bottom = [];
  const ridge = [];
  const shoulders = [];
  for (let j = 0; j < count; j++) {
    const theta = ((j + mix(-0.16, 0.16, draw())) * 2 * Math.PI) / count;
    const u = Math.cos(theta) * stone.width * mix(0.75, 1.11, draw());
    const v = Math.sin(theta) * stone.depth * mix(0.74, 1.15, draw());
    const x = u * cosine - v * sine;
    const z = u * sine + v * cosine;
    const outer = [center[0] + x, center[1], center[2] + z];
    const [gx, gz] = [outer[0], outer[2]];
    const localV = stone.v + (gx - center[0]) * site.across[0] + (gz - center[2]) * site.across[1];
    const localU = stone.u + (gx - center[0]) * site.along[0] + (gz - center[2]) * site.along[1];
    const localHeight = grade([gx, gz]) + relief(localU, localV, section(localU));
    bottom.push([gx, localHeight - h * mix(0.62, 0.81, draw()), gz]);
    shoulders.push([gx, localHeight + h * mix(0.01, 0.32, draw()), gz]);
    ridge.push([
      center[0] + x * 0.55,
      center[1] + h * mix(0.42, 0.96, draw()),
      center[2] + z * 0.55,
    ]);
  }
  const peak = [
    center[0] + stone.width * 0.13,
    center[1] + h * 0.84,
    center[2] - stone.depth * 0.11,
  ];
  for (let j = 0; j < count; j++) {
    const k = (j + 1) % count;
    const outward = [
      shoulders[j][0] + shoulders[k][0] - 2 * center[0],
      0,
      shoulders[j][2] + shoulders[k][2] - 2 * center[2],
    ];
    const shade = tintBetween(stone.color, tint.dark, mix(0.13, 0.47, draw()));
    const top = tintBetween(
      stone.color,
      tint.lichen,
      stone.shade < 0.64 ? mix(0.3, 0.79, draw()) : mix(0.03, 0.22, draw()),
    );
    face(out, 'granite', [bottom[j], bottom[k], shoulders[k]], outward, shade);
    face(out, 'granite', [bottom[j], shoulders[k], shoulders[j]], outward, shade);
    face(
      out,
      'granite',
      [shoulders[j], shoulders[k], ridge[k]],
      [outward[0], 0.7, outward[2]],
      stone.color,
    );
    face(
      out,
      'granite',
      [shoulders[j], ridge[k], ridge[j]],
      [outward[0], 0.7, outward[2]],
      stone.color,
    );
    face(out, 'granite', [ridge[j], ridge[k], peak], [0, 1, 0], top);
  }
}

function build(out, level) {
  foundation(out, level);
  if (level === 0) return;
  for (let i = 0; i < stones.length; i++) {
    if (level === 1 && i % 13 !== 0) continue;
    if (level === 2 && i % 3 !== 0) continue;
    chunk(out, stones[i], level);
  }
}

export const buildSkyline = outwardFaces((out) => build(out, 0), { ground: ['granite'], grade: -2 });
export const buildDistrict = outwardFaces((out) => build(out, 1), { ground: ['granite'], grade: -2 });
export const buildStreet = outwardFaces((out) => build(out, 2), { ground: ['granite'], grade: -2 });
export const buildCloseup = outwardFaces((out) => build(out, 3), { ground: ['granite'], grade: -2 });
export const buildMaster = buildCloseup;
