import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  slab: surface('wall', 'stone_limestone_raw', 0.98),
  weathered: surface('trim', 'stone_limestone_weathered', 0.97),
};

const color = palette({
  warm: 'bfaa88',
  pale: 'c5b391',
  weathered: 'b5a286',
  warmGrain: 'b39d7d',
  shade: 'ab987a',
});

function blend(a, b, fraction) {
  return a.map((value, i) => mix(value, b[i], fraction));
}

function stonePairs(stones, n) {
  const rows = [];
  for (let i = 0; i < stones.length; i += n) {
    const first = stones[i],
      last = stones[Math.min(i + n - 1, stones.length - 1)];
    rows.push({
      outline: [first.outline[0], first.outline[1], last.outline[2], last.outline[3]],
      grade: [first.grade[0], first.grade[1], last.grade[2], last.grade[3]],
      height: first.height,
    });
  }
  return rows;
}

function profile(stone, detail, seed) {
  const vertices = stone.outline.map(([x, z], i) => [x, stone.grade[i], z]);
  if (detail < 2) return vertices;
  return vertices.flatMap((p, i) => {
    const influence = 0.04 + (0.5 + 0.5 * Math.sin(seed * 2.31 + i * 1.27)) * 0.14;
    const prev = vertices[(i + 3) % 4],
      next = vertices[(i + 1) % 4];
    return [blend(p, prev, influence), blend(p, next, influence * 0.82)];
  });
}

function stoneMesh(out, stone, detail, slot, tint, seed) {
  const edge = profile(stone, detail, seed);
  const center = edge.reduce((a, p) => a.map((x, i) => x + p[i] / edge.length), [0, 0, 0]);
  const bottom = edge.map(([x, y, z]) => [x, y - 0.13, z]);
  const upper = edge.map(([x, y, z], i) => [
    x,
    y + stone.height - (detail === 3 ? 0.014 + Math.sin(seed + i * 2.25) * 0.01 : 0),
    z,
  ]);
  const top =
    detail !== 3
      ? upper
      : upper.map(([x, y, z]) => [mix(x, center[0], 0.045), y + 0.018, mix(z, center[2], 0.045)]);
  for (let j = 0; j < edge.length; j++) {
    const k = (j + 1) % edge.length;
    const normal = [
      (edge[k][0] + edge[j][0]) / 2 - center[0],
      0,
      (edge[k][2] + edge[j][2]) / 2 - center[2],
    ];
    const faceTint = blend(tint, color.shade, 0.31 + 0.13 * Math.sin(seed + j * 0.58));
    face(out, slot, [bottom[j], bottom[k], upper[k]], normal, faceTint);
    face(out, slot, [bottom[j], upper[k], upper[j]], normal, faceTint);
    if (detail === 3) {
      face(out, 'slab', [upper[j], upper[k], top[k]], [normal[0], 0.82, normal[2]], tint);
      face(out, 'slab', [upper[j], top[k], top[j]], [normal[0], 0.82, normal[2]], tint);
    }
  }
  for (let j = 1; j < edge.length - 1; j++) {
    face(out, 'slab', [top[0], top[j], top[j + 1]], [0, 1, 0], tint);
    face(out, slot, [bottom[0], bottom[j + 1], bottom[j]], [0, -1, 0], color.shade);
  }
}

function build(out, detail) {
  const [platform, apron, edging] = site.groups;
  const mass =
    detail === 0
      ? [
          stonePairs(platform.stones, 3),
          stonePairs(apron.stones.slice(0, 6), 3),
          [edging.stones[0], edging.stones.at(-1)],
        ]
      : [
          detail === 1 ? stonePairs(platform.stones, 2) : platform.stones,
          detail === 1
            ? [...stonePairs(apron.stones.slice(0, 6), 2), ...apron.stones.slice(6)]
            : apron.stones,
          detail === 1 ? edging.stones.filter((_, i) => i !== 4) : edging.stones,
        ];
  for (const [group, rows] of mass.entries()) {
    for (const [index, stone] of rows.entries()) {
      const seed = group * 17 + index;
      const tint = blend(
        color[site.groups[group].tone],
        color.warmGrain,
        0.14 + (0.24 * (1 + Math.sin(seed * 1.617))) / 2,
      );
      stoneMesh(out, stone, detail, group === 2 ? 'weathered' : 'slab', tint, seed);
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
