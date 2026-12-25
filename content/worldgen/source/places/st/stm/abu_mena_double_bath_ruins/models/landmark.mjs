import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ...ruinSurfaces,
  brick: surface('wall', 'brick_stack', 0.96),
  mortar: surface('trim', 'plaster_lime', 0.97),
  marble: surface('trim', 'stone_marble', 0.93),
};

const { block, drum } = fitRuinMasonry(site.gradeFrame);
// Depth of the wall cores and column blocks below the sampled ground: the coarser planet terrain
// lies up to 1 m under it at the south-west corner.
const FOOTING = 1.4;
const c = palette({
  limestone: 'cab08a',
  pale: 'e4cfaa',
  rubble: 'ad9277',
  darkRubble: '927965',
  brick: '8d5c54',
  paleBrick: 'ac7d76',
  mortar: 'c1aea2',
  warmRender: 'ad897c',
  marble: 'dbd9cd',
  weatheredMarble: 'bbb7a9',
});

function arithmetic(seed, lane) {
  const n = Math.imul(seed + 381, 22380379) ^ Math.imul(lane + 53, 53993);
  return (Math.imul(n ^ (n >>> 13), 2246822519) >>> 0) / 4294967295;
}

const shade = (base, accent, t) => base.map((value, i) => mix(value, accent[i], t));

function brush(out, finish, tint) {
  const color = (tone) => tint.map((value, i) => value * (0.9 + 0.16 * tone[i]));
  return {
    addConvexPolygon: (_role, ...args) =>
      out.addConvexPolygon(finish, ...args.slice(0, -1), color(args.at(-1))),
    addQuad: (_role, ...args) => out.addQuad(finish, ...args.slice(0, -1), color(args.at(-1))),
    addTriangle: (_role, ...args) =>
      out.addTriangle(finish, ...args.slice(0, -1), color(args.at(-1))),
  };
}

function lineBlock(out, tier, a, b, width, finish, seed) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const length = Math.hypot(dx, dz),
    angle = Math.atan2(dz, dx);
  const H = (a[2] + b[2]) * 0.5;
  const center = (t) => ({ x: mix(a[0], b[0], t), z: mix(a[1], b[1], t) });
  const brick = finish === 'brick',
    dressed = finish === 'dressed';
  const base = brick ? c.brick : dressed ? c.limestone : c.rubble;
  const accent = brick ? c.paleBrick : dressed ? c.pale : c.darkRubble;
  const overall = shade(base, accent, arithmetic(seed, 31) * 0.5);
  const role = brick ? 'brick' : dressed ? 'dressed' : 'exposed';
  const span = { ...center(0.5), w: length + 0.052, d: width, angle };
  if (tier < 2) {
    block(brush(out, role, overall), 0, 'dressed', { ...span, low: -FOOTING, high: H }, seed);
    if (tier === 1 && brick) {
      block(
        brush(out, 'mortar', shade(c.mortar, c.warmRender, 0.4)),
        0,
        'dressed',
        { ...span, d: width * 1.013, w: length * 0.96, low: -0.29, high: Math.min(H * 0.35, 0.3) },
        seed + 3000,
      );
    }
    return;
  }

  const core = brick ? shade(c.brick, c.mortar, 0.48) : c.darkRubble;
  block(
    brush(out, brick ? 'mortar' : 'exposed', core),
    0,
    'dressed',
    {
      ...span,
      w: brick ? length - 0.06 : span.w,
      d: width * (brick ? 0.84 : 0.94),
      low: -FOOTING,
      high: H * (brick ? 0.89 : 0.76),
    },
    seed,
  );
  const courseDepth = brick ? (tier === 3 ? 0.13 : 0.26) : tier === 3 ? 0.31 : 0.47;
  const courses = Math.max(1, Math.ceil(H / courseDepth));
  const module = brick ? (tier === 3 ? 0.48 : 0.74) : tier === 3 ? 0.76 : 1.22;
  const cells = Math.max(1, Math.ceil(length / module));
  for (let course = 0; course < courses; course++) {
    const partition = (k) =>
      k === 0 || k === cells
        ? k / cells
        : (k + (course % 2 ? 0.23 : -0.17) + (arithmetic(seed + k, course) - 0.5) * 0.2) / cells;
    for (let cell = 0; cell < cells; cell++) {
      const key = seed * 59 + course * 31 + cell * 47;
      const left = partition(cell),
        right = partition(cell + 1),
        t = (left + right) / 2;
      const h = mix(a[2], b[2], t),
        riser = h / courses;
      const low = course === 0 ? -0.12 : course * riser;
      const top = course === courses - 1;
      const wear = top ? (arithmetic(key, 61) - 0.44) * (brick ? 0.24 : 0.13) : 0;
      const high = Math.max(low + 0.047, (course + 1) * riser + wear - 0.014);
      const tint = shade(base, accent, arithmetic(key, 23) * 0.82);
      const limed = brick && arithmetic(key, 70) > (top ? 0.57 : 0.92);
      const masonry = limed
        ? brush(out, 'mortar', shade(c.mortar, c.warmRender, 0.42))
        : brush(out, role, tint);
      const edge = brick && (cell === 0 || cell === cells - 1) ? 0.055 : 0;
      block(
        masonry,
        tier === 3 && (!brick || top) ? 1 : 0,
        dressed ? 'dressed' : 'exposed',
        {
          ...center(t),
          angle: angle + (arithmetic(key, 15) - 0.5) * 0.02,
          w: (right - left) * length * 0.95 + edge,
          d: width * (0.96 + arithmetic(key, 21) * 0.075),
          tilt: (arithmetic(key, 32) - 0.5) * 0.033,
          low,
          high,
        },
        key,
      );
    }
  }
}

function walls(out, tier) {
  for (const [i, { points: shape, width, finish }] of site.wallControls.entries()) {
    const points =
      tier === 0 ? shape.filter((_, k) => k % 2 === 0 || k === shape.length - 1) : shape;
    for (const [j, b] of points.slice(1).entries()) {
      lineBlock(out, tier, points[j], b, width, finish, i * 73 + j * 17 + 19);
    }
  }
}

function tubWalls(out, tier) {
  for (const [i, { center, radii, h, w, angles, finish }] of site.curves.entries()) {
    const count = [7, 10, 14, 19][tier];
    const around = (n) => {
      const a = (mix(...angles, n / count) * Math.PI) / 180;
      return [
        center[0] + radii[0] * Math.cos(a),
        center[1] + radii[1] * Math.sin(a),
        h * (0.78 + arithmetic(i + 290, n) * 0.26),
      ];
    };
    for (let n = 0; n < count; n++) {
      lineBlock(out, tier, around(n), around(n + 1), w, finish, 4043 + i * 139 + n * 11);
    }
    if (finish === 'brick') {
      const [x, z] = center;
      const remains = brush(out, 'mortar', shade(c.warmRender, c.mortar, 0.48));
      drum(remains, tier, x, z, Math.min(...radii) * 0.78, 0.069, i + 802);
    }
  }
}

function bases(out, tier) {
  for (const [i, [x, z, h, radius]] of site.marble.entries()) {
    if (tier === 0 && i % 2 === 0) continue;
    const tint = shade(c.marble, c.weatheredMarble, arithmetic(i + 39, 7) * 0.74);
    const paint = brush(out, 'marble', tint);
    block(
      paint,
      0,
      'dressed',
      {
        x,
        z,
        w: radius * 1.9,
        d: radius * 1.87,
        angle: 0.025,
        low: -FOOTING,
        high: tier === 0 ? h : h * 0.47,
      },
      i + 861,
    );
    if (tier > 0) drum(paint, tier, x, z, radius * 0.8, h, i + 521);
  }
}

function brokenEdges(out, tier) {
  if (tier < 2) return;
  const traceNames = [
    'west forecourt footing',
    'north cold hall west conch',
    'south hall exposed left wall',
    'south pool fragmented bottom',
    'southern low west perimeter',
    'southwestern service east return',
  ];
  const traces = site.wallControls.filter(({ name }) => traceNames.includes(name));
  for (const [i, { points, width }] of traces.entries()) {
    const [a, b] = points.slice(-2);
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const sign = i % 2 === 0 ? 1 : -1;
    for (let k = 0; k < (tier === 3 ? 5 : 3); k++) {
      const seed = 8203 + i * 83 + k * 13;
      const t = Math.min(0.82, 0.15 + k * 0.16 + arithmetic(seed, 16) * 0.15);
      const shift = sign * (width * 0.55 + arithmetic(seed, 8) * 0.47);
      const x = mix(a[0], b[0], t) - shift * Math.sin(angle);
      const z = mix(a[1], b[1], t) + shift * Math.cos(angle);
      const size = 0.18 + arithmetic(seed, 7) * 0.32;
      block(
        brush(out, 'exposed', shade(c.rubble, c.limestone, arithmetic(seed, 35))),
        tier - 1,
        'exposed',
        {
          x,
          z,
          w: size * 1.23,
          d: size,
          angle: angle + arithmetic(seed, 6),
          low: -0.14,
          high: 0.09 + arithmetic(seed, 4) * 0.22,
          tilt: (arithmetic(seed, 61) - 0.5) * 0.07,
        },
        seed,
      );
    }
  }
}

function build(out, tier) {
  walls(out, tier);
  tubWalls(out, tier);
  bases(out, tier);
  brokenEdges(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
