import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'stone_sandstone_raw', 0.98),
  stone: surface('trim', 'stone_limestone_raw', 0.96),
  terrace: surface('roof', 'stone_sandstone_raw', 0.99),
  stair: surface('foundation', 'stone_ashlar', 0.98),
};
const c = palette({
  warm: 'a38461',
  grain: 'a27d50',
  dust: 'b09672',
  block: 'ab916e',
  wall: 'a08667',
  stone: 'a48b6e',
  trim: 'bfa581',
  shadow: '82694e',
});
const up = [0, 1, 0];
const tone = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const pattern = (a, b, n) =>
  ((47 * (a + 17) ** 2 + 263 * (b + 23) ** 2 + 128 * n + 31 * (n + b + 17) ** 2) % 941) / 940;

function buildTower(out, t, level) {
  const [a, b, c0, d] = t.outline;
  const [ga, gb, gc, gd] = t.grade;
  const roof = t.mean + t.aboveLocalGround;
  const decay = [0.16, 0.23, 0.62, 0.68, 0.52, 0.48, 0.56, 0.51, 0.32, 0.36, 0.62, 0.58, 0.24][
    t.northToSouth - 1
  ];

  const ground = (u, v) => mix(mix(ga, gb, u), mix(gd, gc, u), v);
  const low = (u, v) => ground(u, v) - 0.49;
  const high = (u, v) =>
    roof +
    (u - 0.5) * 0.12 +
    (v - 0.5) * 0.21 -
    decay * ((2 * u - 1) ** 2 * 0.61 + (2 * v - 1) ** 2 * 0.79);
  const shoulder = (u, v) => high(u, v) - 0.42 - decay * 0.79;

  const point = (u, v, y) => {
    const n = Math.max(0, Math.min(1, (y - ground(u, v)) / (high(u, v) - ground(u, v))));
    // The surviving masonry leans inward. The treads and side walls use the same plane.
    const crumble = Math.max(0, n - 0.58) * decay;
    const x = mix(u, 0.5, n * 0.025 + crumble * 0.49),
      z = mix(v, 0.5, n * 0.025 + crumble * 0.61);
    return [
      mix(mix(a[0], b[0], x), mix(d[0], c0[0], x), z),
      y,
      mix(mix(a[1], b[1], x), mix(d[1], c0[1], x), z),
    ];
  };
  const north = [-(b[1] - a[1]), 0, b[0] - a[0]].map((x) => -x);
  const south = north.map((x) => -x);
  const west = [-(d[1] - a[1]), 0, d[0] - a[0]];
  const east = west.map((x) => -x);
  const s = t.northToSouth;
  const wallColor = tone(c.wall, c.warm, 0.11 + 0.44 * pattern(s, 4, s));
  const land = tone(c.dust, c.stone, 0.14 + 0.22 * pattern(s, 19, s));
  const masonry = tone(c.block, c.shadow, 0.19 + 0.19 * pattern(s, 6, s));
  const center = 0.514 + (pattern(s, 8, s) - 0.5) * 0.064;
  const radius = t.stairsWidth / (2 * t.width);
  const begin = center - radius,
    end = center + radius;
  const threshold = 0.34;
  const northEnd = 0.29 + (pattern(s, 7, 2) - 0.5) * 0.036;
  const southEnd = 0.71 + (pattern(s, 8, 3) - 0.5) * 0.036;

  function wall(u0, v0, u1, v1, normal, upper = high, lower = low, color = wallColor) {
    const a = lower(u0, v0),
      b = lower(u1, v1),
      c = upper(u1, v1),
      d = upper(u0, v0);
    const facePoints = [point(u0, v0, a), point(u1, v1, b)];
    if (Math.abs(c - b) > 0.00001) facePoints.push(point(u1, v1, c));
    if (Math.abs(d - a) > 0.00001) facePoints.push(point(u0, v0, d));
    if (facePoints.length > 2) face(out, 'wall', facePoints, normal, color);
  }
  function deck(u0, v0, u1, v1, f = high, key = 'terrace', tint = land) {
    face(
      out,
      key,
      [
        point(u0, v0, f(u0, v0)),
        point(u1, v0, f(u1, v0)),
        point(u1, v1, f(u1, v1)),
        point(u0, v1, f(u0, v1)),
      ],
      up,
      tint,
    );
  }

  function stair(v0, v1, normal) {
    const foot = ground(center, v0) + threshold;
    if (level === 0) {
      const ramp = (u, v) => mix(foot, high(u, v), (v - v0) / (v1 - v0));
      deck(begin, v0, end, v1, ramp, 'stair', c.trim);
      wall(begin, v0, end, v0, normal, ramp, low, masonry);
      wall(begin, v0, begin, v1, east, high, ramp, masonry);
      wall(end, v0, end, v1, west, high, ramp, masonry);
      return;
    }
    const n = [0, 5, 8, 11][level];
    const tread = (u, v, i) => mix(foot, high(u, v), (i + 1) / n);
    for (let i = 0; i < n; i++) {
      const a = mix(v0, v1, i / n),
        b = mix(v0, v1, (i + 1) / n);
      const roof = (u, v) => tread(u, v, i);
      const stepBottom = (u, v) => (i === 0 ? low(u, v) : tread(u, v, i - 1));
      const tint = tone(c.trim, c.grain, 0.22 + pattern(i, s, 7) * 0.19);
      // Each landing and riser is solid. The vertical returns follow the narrow carved recess.
      deck(begin, a, end, b, roof, 'stair', tint);
      wall(begin, a, end, a, normal, roof, stepBottom, masonry);
      const [left, right] = [
        [begin, east],
        [end, west],
      ];
      for (const [u, facing] of [left, right]) {
        if (i !== n - 1) wall(u, a, u, b, facing, high, roof, masonry);
      }
    }
  }

  function erodedWall(u0, v0, u1, v1, normal) {
    if (level === 0) {
      wall(u0, v0, u1, v1, normal);
      return;
    }
    wall(u0, v0, u1, v1, normal, shoulder, low, wallColor);
    wall(u0, v0, u1, v1, normal, high, shoulder, tone(wallColor, c.grain, 0.29));
  }

  function rubble(u0, v0, u1, v1, normal, wide) {
    if (level < 2) return;
    const n = Math.round(wide / (level === 2 ? 1.3 : 0.68));
    const meanHeight = roof - ground((u0 + u1) / 2, (v0 + v1) / 2);
    const rows = Math.max(4, Math.ceil(meanHeight / (level === 2 ? 0.63 : 0.41)));
    const magnitude = Math.hypot(normal[0], normal[2]);
    const project = (f, h) => {
      const u = mix(u0, u1, f),
        v = mix(v0, v1, f);
      const y = mix(low(u, v), high(u, v), h);
      const p = point(u, v, y);
      return [p[0] + (normal[0] / magnitude) * 0.018, p[1], p[2] + (normal[2] / magnitude) * 0.018];
    };
    for (let row = 0; row < rows; row++) {
      const h = (row + 0.07) / rows,
        H = (row + 0.92) / rows;
      for (let col = 0; col < n; col++) {
        const al = (col + ((row + 1) % 2) * 0.31 + 0.13 * pattern(row, col, s)) / n;
        const ar = Math.min(0.992, al + (0.8 + 0.08 * pattern(row, col, s + 2)) / n);
        const dx = ar - al;
        const bits = [
          project(al + 0.095 * dx, h + 0.04 / rows),
          project(ar - 0.18 * dx, h),
          project(ar, H - 0.25 / rows),
          project(ar - 0.16 * dx, H - 0.012 / rows),
          project(al + 0.26 * dx, H + 0.006 / rows),
          project(al, H - 0.12 / rows),
        ];
        const tint = tone(c.stone, c.grain, 0.27 + 0.44 * pattern(row, col, s));
        if (level === 2) face(out, 'stone', [bits[0], bits[1], bits[3], bits[4]], normal, tint);
        else face(out, 'stone', bits, normal, tint);
      }
    }
  }

  const demarcations =
    level < 2 ? [0, northEnd, southEnd, 1] : [0, 0.13, northEnd, 0.45, 0.56, southEnd, 0.86, 1];
  for (let j = 0; j < demarcations.length - 1; j++) {
    const a = demarcations[j],
      b = demarcations[j + 1];
    erodedWall(0, a, 0, b, west);
    erodedWall(1, a, 1, b, east);
    deck(0, a, begin, b, high, 'terrace', tone(land, c.grain, 0.22 * pattern(j, 1, s)));
    deck(end, a, 1, b, high, 'terrace', tone(land, c.grain, 0.21 * pattern(j, 4, s)));
    if (a >= northEnd && b <= southEnd)
      deck(begin, a, end, b, high, 'terrace', tone(land, c.grain, 0.19 * pattern(j, 9, s)));
  }
  erodedWall(0, 0, begin, 0, north);
  erodedWall(end, 0, 1, 0, north);
  erodedWall(0, 1, begin, 1, south);
  erodedWall(end, 1, 1, 1, south);
  stair(0, northEnd, north);
  stair(1, southEnd, south);
  rubble(0, 0, 0, 1, west, t.length);
  rubble(1, 0, 1, 1, east, t.length);
  for (const v of [0, 1]) {
    const n = v === 0 ? north : south;
    rubble(0, v, begin, v, n, t.width * begin);
    rubble(end, v, 1, v, n, t.width * (1 - end));
  }
}

function build(output, level) {
  for (const tower of plan.towers) buildTower(output, tower, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['terrace'], grade: -16, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['terrace'], grade: -16 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['terrace'], grade: -16 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['terrace'], grade: -16 });
export const buildMaster = buildCloseup;
