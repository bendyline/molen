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
  brick: surface('wall', 'brick_stack', 0.94),
  marble: surface('trim', 'stone_marble', 0.91),
};
const { block, drum } = fitRuinMasonry(site.gradeFrame);
const c = palette({
  limestone: 'd5c2a2',
  pale: 'e2d1b3',
  old: 'c3ab90',
  weathered: 'c5b293',
  mortar: 'b5a48b',
  brick: 'a46c57',
  marble: 'dbddd8',
  silver: 'bebfba',
});

function variation(seed, lane) {
  const n = Math.imul(seed + 381, 22380379) ^ Math.imul(lane + 53, 53993);
  return (Math.imul(n ^ (n >>> 13), 2246822519) >>> 0) / 4294967295;
}

const shade = (a, b, t) => a.map((value, i) => mix(value, b[i], t));

function brush(out, finish, tint) {
  const color = (input) => tint.map((value, i) => value * (0.88 + 0.21 * input[i]));
  const faces = {
    addConvexPolygon: (...args) =>
      out.addConvexPolygon(finish, ...args.slice(1, -1), color(args.at(-1))),
    addQuad: (...args) => out.addQuad(finish, ...args.slice(1, -1), color(args.at(-1))),
    addTriangle: (...args) => out.addTriangle(finish, ...args.slice(1, -1), color(args.at(-1))),
  };
  return faces;
}

function masonry(out, tier, a, b, width, role, seed) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const length = Math.hypot(dx, dz),
    angle = Math.atan2(dz, dx);
  const brick = role === 'brick';
  const pier = role === 'pier';
  const dressed = role === 'dressed' || pier;
  const center = (t) => ({ x: mix(a[0], b[0], t), z: mix(a[1], b[1], t) });
  const H = (a[2] + b[2]) * 0.5;
  const finish = brick ? 'brick' : dressed ? 'dressed' : 'exposed';
  const coreTint = brick ? c.brick : dressed ? c.limestone : c.mortar;
  const core = brush(out, finish, coreTint);
  block(
    core,
    0,
    dressed ? 'dressed' : 'exposed',
    {
      ...center(0.5),
      w: length + 0.065,
      d: width * (tier === 0 && !pier ? 1 : 0.83),
      angle,
      low: -0.29,
      high: tier === 0 ? H : H * 0.76,
    },
    seed,
  );
  if (pier && tier < 2)
    block(
      brush(out, 'exposed', shade(c.old, c.weathered, 0.62)),
      0,
      'exposed',
      {
        ...center(0.5),
        w: length * 0.985,
        d: width * 0.94,
        angle,
        low: -0.27,
        high: Math.min(0.44, H * 0.23),
      },
      seed + 491,
    );
  if (tier === 0) return;
  const courses =
    tier === 1 ? 1 : Math.max(1, Math.ceil(H / (brick ? 0.117 : tier === 2 ? 0.53 : 0.422)));
  const span = brick ? [0.65, 0.53, 0.37, 0.285][tier] : [4, 2.35, 1.14, 0.84][tier];
  const cells = Math.max(1, Math.ceil(length / span));
  for (let layer = 0; layer < courses; layer++) {
    const partition = (i) => {
      if (i === 0 || i === cells) return i / cells;
      return (i + (layer % 2 ? 0.26 : -0.16) + 0.24 * (variation(seed + i, layer) - 0.5)) / cells;
    };
    for (let p = 0; p < cells; p++) {
      const key = seed * 53 + layer * 23 + p * 29;
      const left = partition(p),
        right = partition(p + 1),
        mid = (left + right) * 0.5;
      const prevailingHeight = mix(a[2], b[2], mid);
      const riser = prevailingHeight / courses;
      const low = tier === 1 ? H * 0.64 : layer === 0 ? -0.15 : layer * riser - 0.025;
      const uneven =
        layer === courses - 1 ? (variation(key, 39) - 0.48) * Math.min(riser * 0.24, 0.115) : 0;
      const high = Math.max(low + 0.055, (layer + 1) * riser + uneven - 0.012);
      const tone = variation(key, 22);
      const rubbing =
        (!dressed && layer <= Math.floor((courses - 1) * 0.52)) ||
        (pier && tier > 1 && layer === 0 && tone > 0.18);
      const color = brick
        ? shade(c.brick, c.old, tone * 0.24)
        : rubbing
          ? shade(c.weathered, c.old, tone * 0.66)
          : shade(c.limestone, c.pale, tone * 0.84);
      const face = brush(out, brick ? 'brick' : rubbing ? 'exposed' : 'dressed', color);
      const detail = tier > 1 && width > 0.56 && right - left > 0.03 ? Math.min(tier - 1, 2) : 0;
      const slab = {
        ...center(mid),
        w: (right - left) * length - Math.min(0.028, (right - left) * length * 0.098),
        d: width * (0.94 + variation(key, 2) * 0.067),
        angle: (variation(key, 13) - 0.5) * 0.028 + angle,
        tilt: (variation(key, 12) - 0.5) * 0.041,
        low,
        high,
      };
      block(face, detail, dressed ? 'dressed' : 'exposed', slab, key);
    }
  }
}

function pieces(out, tier) {
  for (const [i, [x, z, h, r]] of site.ashlar.entries()) {
    if (tier === 0 && i % 2 !== 0) continue;
    block(
      brush(out, 'dressed', shade(c.limestone, c.pale, variation(i, 28))),
      tier > 1 ? 1 : 0,
      'dressed',
      { x, z, w: r * 1.53, d: r, angle: variation(i, 13), tilt: 0.028, high: h },
      i + 371,
    );
  }
  for (const [i, [x, z, h, r]] of site.marble.entries()) {
    const tint = shade(c.marble, c.silver, variation(i, 43) * 0.69);
    const painter = brush(out, 'marble', tint);
    block(
      painter,
      tier > 1 ? 1 : 0,
      'dressed',
      { x, z, w: r * 1.51, d: r * 1.48, angle: variation(i, 1), low: -0.14, high: h * 0.34 },
      813 + i,
    );
    if (tier > 0) drum(painter, tier, x, z, r * 0.62, h, i + 529, true);
  }
  if (tier < 2) return;
  for (const [i, [x, z]] of site.fragments.entries()) {
    const k = i + 378,
      size = 0.17 + variation(k, 5) * 0.51;
    const tint = shade(c.silver, c.marble, variation(k, 7));
    block(
      brush(out, 'marble', tint),
      tier > 2 ? 2 : 1,
      'exposed',
      {
        x,
        z,
        w: size * 1.04,
        d: size * 0.66,
        angle: variation(k, 20) * Math.PI,
        tilt: (variation(k, 13) - 0.5) * 0.08,
        low: -0.04,
        high: 0.077 + variation(k, 6) * 0.24,
      },
      k,
    );
  }
}

function build(out, tier) {
  for (const [index, { points, width, finish }] of site.wallControls.entries())
    for (const [i, b] of points.slice(1).entries())
      masonry(out, tier, points[i], b, width, finish, index * 67 + i * 19 + 13);
  for (const [i, [x, z, h]] of site.pierFaces.entries())
    masonry(out, tier, [x, z - 0.42, h - 0.094], [x, z + 0.41, h], 0.58, 'pier', 1789 + i * 73);
  pieces(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
