import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  course: surface('wall', 'stone_limestone_raw', 0.93),
  rubble: surface('foundation', 'stone_limestone_weathered', 0.96),
  bed: surface('foundation', 'stone_sandstone_raw', 0.98),
};
const tone = palette({
  buff: 'c5b497',
  pale: 'd3c3a7',
  old: 'b0a18a',
  gray: 'b8ad97',
  edge: 'a49988',
  dust: 'b5a78e',
  earth: 'aa9b82',
  embedded: 'b0a18b',
});
const ground = floorSampler(site.terrainGrid);
const { podium, apron } = site;
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const span = (ring, u, v) => blend(blend(ring[0], ring[1], u), blend(ring[3], ring[2], u), v);
function variation(seed, part) {
  let bits = Math.imul(seed + 41, 0x27d4eb2d) ^ Math.imul(part + 1, 0x85ebca6b);
  bits = Math.imul(bits ^ (bits >>> 16), 0xc2b2ae35);
  return ((bits ^ (bits >>> 13)) >>> 0) / 0x100000000;
}

function block(out, slot, outline, low, high, color, seed, weather = 0) {
  const [cx, cz] = outline.reduce(
    ([a, b], [x, z]) => [a + x / outline.length, b + z / outline.length],
    [0, 0],
  );
  const y = (height, x, z) => (typeof height === 'function' ? height(x, z) : height);
  const bottom = outline.map(([x, z]) => [x, y(low, x, z), z]);
  const rim = outline.map(([x, z], i) => {
    const shrink = weather * (0.12 + variation(seed, i + 4) * 0.65);
    return [
      mix(x, cx, shrink),
      y(high, x, z) + weather * (variation(seed, i) - 0.44),
      mix(z, cz, shrink),
    ];
  });
  loft(out, slot, [bottom, rim], color);
}

function wall(
  out,
  level,
  a,
  b,
  { wide, crest, followsGround = false, breaks = [], seed, style = 'course' },
) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz);
  const point = (u, v) => [mix(a[0], b[0], u) - (dz / l) * v, mix(a[1], b[1], u) + (dx / l) * v];
  const ring = (u0, u1, outer, inner, chop) =>
    [
      point(u0 + chop, outer),
      point(u0, outer - chop * l),
      point(u0, inner + chop * l),
      point(u0 + chop, inner),
      point(u1 - chop, inner),
      point(u1, inner + chop * l),
      point(u1, outer - chop * l),
      point(u1 - chop, outer),
    ].reverse();
  const square = (u0, u1, outer, inner) => [
    point(u0, inner),
    point(u0, outer),
    point(u1, outer),
    point(u1, inner),
  ];
  const stoneRing = (u0, u1, outer, inner, chop) =>
    chop > 0 ? ring(u0, u1, outer, inner, chop) : square(u0, u1, outer, inner);
  const visible = (x, z) =>
    followsGround ? ground([x, z]) + crest : Math.max(ground([x, z]) + 0.19, crest);
  const bottom = (x, z) => ground([x, z]) - 0.26;
  const band = (fraction) => (x, z) => mix(bottom(x, z), visible(x, z), fraction);
  const stop = [0, ...breaks, 1];
  const intervals = stop.filter((_, i) => i % 2 === 0).map((from, i) => [from, stop[i * 2 + 1]]);
  for (const [i, [start, end]] of intervals.entries()) {
    const margin = level === 0 ? 0.015 : 0.026;
    block(
      out,
      style,
      square(start, end, wide * 0.54, -wide * 0.54),
      bottom,
      band(0.33),
      tone.old,
      seed + i,
      margin,
    );
    if (level === 0) {
      block(
        out,
        style,
        square(start, end, wide * 0.47, -wide * 0.47),
        band(0.29),
        visible,
        tone.buff,
        seed + i,
        0.035,
      );
      continue;
    }
    const rows = level >= 2 && !followsGround ? 2 : 1;
    for (let course = 0; course < rows; course++) {
      const lower = 0.3 + (0.7 * course) / rows,
        upper = 0.3 + (0.7 * (course + 1)) / rows;
      const pieces = Math.max(1, Math.ceil(((end - start) * l) / (level === 1 ? 2.8 : 1.33)));
      const edges = [
        start,
        ...Array.from({ length: pieces - 1 }, (_, k) =>
          mix(start, end, (k + 1 + (variation(seed + course, k + 1) - 0.5) * 0.6) / pieces),
        ),
        end,
      ];
      for (let j = 0; j < pieces; j++) {
        const code = seed * 43 + i * 83 + course * 113 + j * 13;
        const gap = level === 1 ? 0.013 : 0.014;
        const s = edges[j] + gap / l,
          t = edges[j + 1] - gap / l;
        const depth = wide * (0.442 + variation(code, 2) * 0.059);
        const clip = level >= 2 ? Math.min((t - s) * 0.14, (depth * 0.27) / l) : 0;
        const heightOffset = (variation(code, 7) - 0.43) * (followsGround ? 0.09 : 0.15);
        const stoneColor = blend(
          j % 3 === 1 ? tone.gray : tone.buff,
          level === 3 ? tone.pale : tone.old,
          variation(code, 11) * 0.52,
        );
        block(
          out,
          style,
          stoneRing(s, t, depth, -depth, clip),
          band(lower - 0.025),
          (x, z) => band(upper)(x, z) + heightOffset,
          stoneColor,
          code,
          level >= 2 ? 0.048 : 0.025,
        );
      }
    }
  }
}

function bed(out, level, ring) {
  const points = [
    [0.1, 0.14],
    [0.075, 0.44],
    [0.1, 0.72],
    [0.16, 0.85],
    [0.63, 0.895],
    [0.86, 0.85],
    [0.91, 0.53],
    [0.89, 0.2],
    [0.78, 0.12],
  ].map(([u, v]) => span(ring, u, v));
  block(
    out,
    'bed',
    points,
    (x, z) => ground([x, z]) - 0.045,
    (x, z) => ground([x, z]) + 0.064,
    tone.dust,
    19,
    0.018,
  );
  if (level < 2) return;
  const count = level === 2 ? 24 : 57;
  for (let i = 0; i < count; i++) {
    const u = 0.16 + variation(i + 16, 2) * 0.7,
      v = 0.15 + variation(i + 16, 3) * 0.65;
    const [x, z] = span(ring, u, v);
    const radius = 0.092 + variation(i, 14) * 0.21;
    const y = ground([x, z]) + 0.018;
    const sides = level === 2 ? 5 : 7;
    const color = blend(
      tone.embedded,
      i % 3 === 0 ? tone.gray : tone.earth,
      variation(i, 7) * 0.53,
    );
    loft(
      out,
      'rubble',
      [
        radialRing(y, radius, radius * 0.76, sides, [x, z], -i * 0.193),
        radialRing(
          y + 0.058 + variation(i, 5) * 0.12,
          radius * 0.75,
          radius * 0.57,
          sides,
          [x + 0.021, z - 0.013],
          -i * 0.193,
        ),
      ],
      color,
    );
  }
}

function remnant(out, level) {
  bed(out, level, podium);
  wall(out, level, podium[1], podium[0], { wide: 0.95, crest: 1.17, seed: 4 });
  wall(out, level, podium[0], podium[3], { wide: 0.79, crest: 0.92, seed: 12 });
  wall(out, level, podium[2], podium[1], {
    wide: 0.7,
    crest: 0.44,
    breaks: [0.31, 0.54, 0.75, 0.9],
    seed: 21,
    style: 'rubble',
  });
  wall(out, level, span(podium, 0.12, 0.8), span(podium, 0.83, 0.8), {
    wide: 0.9,
    crest: 0.74,
    seed: 38,
  });
  wall(out, level, span(podium, 0.02, 0.96), span(podium, 0.95, 0.98), {
    wide: 0.66,
    crest: 0.41,
    breaks: [0.45, 0.66],
    seed: 49,
    style: 'rubble',
  });
  wall(out, level, apron[0], apron[3], {
    wide: 0.61,
    crest: 0.26,
    followsGround: true,
    breaks: [0.45, 0.64],
    seed: 74,
    style: 'rubble',
  });
  wall(out, level, apron[2], apron[1], {
    wide: 0.49,
    crest: 0.17,
    followsGround: true,
    breaks: [0.27, 0.57],
    seed: 91,
    style: 'rubble',
  });
  wall(out, level, apron[3], apron[2], {
    wide: 0.73,
    crest: 0.22,
    followsGround: true,
    breaks: [0.35, 0.58],
    seed: 112,
    style: 'rubble',
  });
}

export const buildSkyline = (out) => remnant(out, 0);
export const buildDistrict = (out) => remnant(out, 1);
export const buildStreet = (out) => remnant(out, 2);
export const buildCloseup = (out) => remnant(out, 3);
export const buildMaster = buildCloseup;
