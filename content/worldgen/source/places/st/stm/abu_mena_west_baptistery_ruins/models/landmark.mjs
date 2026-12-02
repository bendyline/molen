import { radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ...ruinSurfaces,
  basin: surface('trim', 'plaster_lime', 0.97),
  marble: surface('trim', 'stone_marble', 0.91),
};
const { block, drum } = fitRuinMasonry(site.gradeFrame);
const c = palette({
  limestone: 'cdb79a',
  pale: 'e1cdb1',
  old: 'c2aa88',
  weathered: 'c6b293',
  mortar: 'b9a489',
  basin: 'c49f8e',
  basinDarker: 'b79a84',
  step: 'deccb4',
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
  const pier = role === 'pier';
  const dressed = role === 'dressed' || pier;
  const center = (t) => ({ x: mix(a[0], b[0], t), z: mix(a[1], b[1], t) });
  const H = (a[2] + b[2]) * 0.5;
  const finish = dressed ? 'dressed' : 'exposed';
  const coreTint = dressed ? c.limestone : c.mortar;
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
  if (pier && tier === 1)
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
  const courses = tier === 1 ? 1 : Math.max(1, Math.ceil(H / (tier === 2 ? 0.53 : 0.422)));
  const span = [4, 2.35, 1.14, 0.84][tier];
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
      const color = rubbing
        ? shade(c.weathered, c.old, tone * 0.66)
        : shade(c.limestone, c.pale, tone * 0.84);
      const face = brush(out, rubbing ? 'exposed' : 'dressed', color);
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

function baptismalBowl(out, tier) {
  const { center, radius, datum, depth } = site.font;
  const { east, south } = site.axes;
  const world = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
  const placed = {
    addQuad: (slot, ref, positions, normal, uv, color) =>
      out.addQuad(slot, ref, positions.map(world), world(normal), uv, color),
    addConvexPolygon: (slot, ref, positions, normal, uv, color) =>
      out.addConvexPolygon(slot, ref, positions.map(world), world(normal), uv, color),
  };
  const top = datum + 0.102,
    floor = datum - depth;
  const ring = (r, y) => radialRing(y, r, r, 32, center);
  const lip = ring(radius, top),
    facePool = ring(radius - 0.085, datum - 0.19);
  const lower = ring(radius - 0.24, floor + 0.094),
    bottom = ring(radius - 0.27, floor);
  const apron = ring(radius + 0.304, datum + 0.065),
    outer = ring(radius + 0.312, datum - 0.19);
  const side = (slot, a, b, i, tint, inward) => {
    const j = (i + 1) % a.length,
      [x, , z] = a[i];
    face(
      placed,
      slot,
      [a[i], a[j], b[j], b[i]],
      [(x - center[0]) * inward, 0, (z - center[1]) * inward],
      tint,
    );
  };
  for (let i = 0; i < 32; i++) {
    const j = (i + 1) % 32;
    const tint = shade(c.step, c.limestone, variation(i >> 2, 13) * 0.54);
    face(placed, 'dressed', [lip[i], lip[j], apron[j], apron[i]], [0, 1, 0], tint);
    if (tier === 0) {
      side(
        'basin',
        lip,
        bottom,
        i,
        shade(c.basin, c.basinDarker, variation(i >> 2, 19) * 0.53),
        -1,
      );
    } else {
      side('dressed', apron, outer, i, tint, 1);
      side(
        'exposed',
        lip,
        facePool,
        i,
        shade(c.limestone, c.old, variation(i >> 2, 15) * 0.58),
        -1,
      );
      side(
        'basin',
        facePool,
        lower,
        i,
        shade(c.basin, c.basinDarker, variation(i >> 2, 19) * 0.53),
        -1,
      );
      side('basin', lower, bottom, i, c.basinDarker, -1);
    }
  }
  face(placed, 'basin', bottom, [0, 1, 0], c.basinDarker);
  for (const sign of [-1, 1]) {
    const [x, z] = center;
    for (const [i, [start, end, level, width]] of [
      [0.62, 0.92, -0.44, 0.62],
      [0.88, 1.14, -0.26, 0.66],
      [1.105, 1.37, -0.077, 0.68],
    ].entries()) {
      const a = x + sign * start,
        b = x + sign * end;
      box(
        placed,
        'dressed',
        [Math.min(a, b), floor - 0.04, z - width * 0.5],
        [Math.max(a, b), datum + level, z + width * 0.5],
        shade(c.step, c.limestone, (2 - i) * 0.19),
      );
    }
  }
  if (tier < 2) return;
  for (let i = 0; i < 8; i++) {
    const j = i * 4,
      [x, , z] = apron[j];
    const extent = 0.18 + variation(i, 18) * 0.2;
    const angle = Math.atan2(z - center[1], x - center[0]) + Math.PI / 2;
    block(
      brush(out, 'dressed', c.limestone),
      1,
      'dressed',
      { x, z, w: extent, d: 0.15, high: 0.099, angle, tilt: 0.012, low: -0.1 },
      2099 + i * 73,
    );
  }
}

function build(out, tier) {
  for (const [index, { points, width, finish }] of site.wallControls.entries())
    for (const [i, b] of points.slice(1).entries())
      masonry(out, tier, points[i], b, width, finish, index * 67 + i * 19 + 13);
  if (tier > 0)
    for (const [i, [x, z, h]] of site.pierFaces.entries())
      masonry(out, tier, [x, z - 0.42, h - 0.094], [x, z + 0.41, h], 0.58, 'pier', 1789 + i * 73);
  pieces(out, tier);
  baptismalBowl(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
