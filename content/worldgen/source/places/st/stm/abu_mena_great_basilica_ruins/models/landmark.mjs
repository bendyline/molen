import {
  beam,
  normalFor,
  normalize,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: surface('wall', 'stone_limestone_weathered', 0.96),
  ashlar: surface('trim', 'stone_limestone_raw', 0.92),
  marble: surface('trim', 'stone_marble', 0.9),
  boards: surface('wall', 'wood_vertical', 0.86),
  timber: surface('trim', 'wood_plain', 0.84),
  canvas: surface('roof', 'fabric_canvas', 0.92),
  glazing: { slot: 'window', localRef: 'palette:#ffffff', name: 'smoked-window-glass', roughness: 0.22, metallic: 0 },
};
const c = palette({
  rubble: 'b5a185',
  warm: 'd1bda0',
  joint: 'af9d82',
  ashlar: 'ccba9b',
  ashlarShade: 'bcad93',
  crown: 'cfb999',
  chalk: 'e4e0d4',
  marble: 'cbd0cb',
  veins: 'a8aba8',
  pavement: 'c7b69e',
  boards: 'd8b689',
  timber: 'cbab80',
  door: '8d6239',
  brick: 'a08877',
  canvas: 'bdb592',
  glazing: '3a3d3d',
});
const floor = floorSampler({
  origin: site.grade.origin,
  stepMeters: site.grade.spacing,
  heightsMeters: site.grade.heights,
  modelDatumElevationMeters: 0,
});
const { east, south } = site.axes;
// Least depth of every stone that starts below ground: the coarser planet terrain lies up to 0.9 m
// under the sampled ground.
const FOOTING = 1.2;

function noise(key, index) {
  const num = Math.imul(key + 69971, 150407) ^ Math.imul(index + 179369, 2654435761);
  return ((Math.imul(num ^ (num >>> 16), 2246822519) >>> 0) % 1024) / 1024;
}

const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const position = (x, y, z) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];

function stackedRings(out, slot, rings, tint, smoothCrown) {
  // Individual triangles carry their normals at broken caps and irregular stone edges.
  const triangle = (a, b, c, n = normalFor(a, b, c)) =>
    out.addTriangle(
      slot,
      'palette:#ffffff',
      [a, b, c],
      n,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      tint,
    );
  for (let j = 1; j < rings.length; j++) {
    const lower = rings[j - 1],
      upper = rings[j];
    for (let i = 0; i < lower.length; i++) {
      const k = (i + 1) % lower.length;
      triangle(lower[i], lower[k], upper[k]);
      triangle(lower[i], upper[k], upper[i]);
    }
  }
  const lower = rings[0],
    upper = rings.at(-1);
  const crown = smoothCrown
    ? normalize(
        upper.slice(2).reduce(
          (sum, vertex, i) => {
            const n = normalFor(upper[0], upper[i + 1], vertex);
            return sum.map((v, j) => v + n[j]);
          },
          [0, 0, 0],
        ),
      )
    : undefined;
  for (let i = 2; i < upper.length; i++) {
    triangle(lower[0], lower[i], lower[i - 1]);
    triangle(upper[0], upper[i - 1], upper[i], crown);
  }
}

function stone(out, slot, local, range, shape, tint, seed, detail) {
  const [from, to, offset, width] = range;
  const [bottom, top, taper] = shape;
  const h = width * 0.5,
    middle = (from + to) * 0.5;
  const chip = (i) =>
    Math.min((to - from) * 0.2, width * 0.29, 0.17) * (0.45 + 0.55 * noise(seed, i));
  const corners =
    detail > 0
      ? [
          [from + chip(0), -h],
          [from, -h + chip(1)],
          [from, h - chip(2)],
          [from + chip(3), h],
          [to - chip(4), h],
          [to, h - chip(5)],
          [to, -h + chip(6)],
          [to - chip(7), -h],
        ]
      : [
          [from, -h],
          [from, h],
          [to, h],
          [to, -h],
        ];
  const ring = (height, squeeze, regular) =>
    corners.map(([x, z], i) => {
      const p = middle + (x - middle) * squeeze;
      const q = offset + z * squeeze;
      const [wx, wz, wallHeight] = local(p, q);
      const rough = slot === 'rubble' ? 0.12 : 0.05;
      const wear = regular ? 1 : 1 - rough + rough * noise(seed, i + 27);
      const y = height < 0 ? Math.min(-FOOTING, wallHeight * height) : wallHeight * height * wear;
      return position(wx, floor([wx, wz]) + y, wz);
    });
  const rings = [ring(bottom, 1, true)];
  if (detail > 1) rings.push(ring(mix(bottom, top, 0.62), 1.027, true));
  rings.push(ring(top, taper, detail === 0));
  stackedRings(out, slot, rings, tint, true);
}

function wall(out, a, b, width, lod, seed) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const ux = dx / length,
    uz = dz / length;
  const local = (u, v) => [
    a[0] + u * ux - v * uz,
    a[1] + u * uz + v * ux,
    mix(a[2], b[2], Math.max(0, Math.min(1, u / length))),
  ];
  const core = [-0.105, length + 0.1, 0, width * (lod === 0 ? 0.94 : 0.76)];
  stone(out, 'rubble', local, core, [-1.42, lod === 0 ? 1 : 0.65, 0.98], c.rubble, seed, 0);
  if (lod === 0) return;
  if (lod === 1) {
    for (let i = 0; i < 2; i++) {
      const offset = i === 0 ? -0.13 : 0.13;
      stone(
        out,
        'ashlar',
        local,
        [
          i * length * 0.48 + 0.018,
          (i === 0 ? 0.52 : 1) * length - 0.017,
          offset * width,
          width * 0.74,
        ],
        [0.33, 0.86 + 0.11 * noise(seed, i + 8), 0.88],
        blend(c.warm, c.ashlar, noise(seed, i + 9)),
        seed + i,
        0,
      );
    }
    return;
  }
  const count = Math.max(2, Math.ceil(length / (lod === 3 ? 0.96 : 1.7)));
  const step = length / count;
  const split = (i, course) =>
    step * (i + (i > 0 && i < count ? (noise(seed + i, course + 7) - 0.5) * 0.42 : 0));
  const courses = Math.max(2, Math.ceil((a[2] + b[2]) / (lod === 3 ? 0.89 : 1.18)));
  for (let course = 0; course < courses; course++) {
    const bottom = course / courses;
    const nominalTop = (course + 1) / courses;
    for (let i = 0; i < count; i++) {
      const key = seed * 89 + i * 13 + course * 53;
      const l = split(i, course),
        r = split(i + 1, course);
      const drift = 0.086 * (noise(key, 17) - 0.5) * width;
      const span = Math.min(0.081, (r - l) * 0.13);
      const bottomHeight = course === 0 ? -0.48 : bottom - 0.028;
      const topHeight = mix(
        bottom,
        nominalTop,
        course === courses - 1 ? 0.82 + noise(key, 19) * 0.19 : 1,
      );
      const band = noise(seed * 33 + Math.floor(i / 4), 17);
      const pale = (course > 0 && band > 0.15) || (course === 0 && band > 0.69);
      const tint = pale
        ? blend(c.ashlar, c.ashlarShade, noise(key, 23))
        : blend(c.warm, c.joint, noise(key, 23) * 0.62);
      if (lod === 2) {
        stone(
          out,
          pale ? 'ashlar' : 'rubble',
          local,
          [l + span * 0.18, r - span * 0.23, drift, width * 0.95],
          [bottomHeight, topHeight, 0.88],
          tint,
          key,
          1,
        );
        continue;
      }
      for (const face of [-1, 1]) {
        const w = width * (0.46 + noise(key, face + 34) * 0.1);
        const j = face === 1 ? 8 : 0,
          left = l + span * (0.13 + 0.37 * noise(key, j + 2)),
          right = r - span * (0.13 + 0.37 * noise(key, j + 3));
        stone(
          out,
          pale ? 'ashlar' : 'rubble',
          local,
          [left, right, drift + face * width * 0.245, w],
          [bottomHeight, mix(bottom, topHeight, 0.87 + 0.13 * noise(key, j + 20)), 0.88],
          tint,
          key + j,
          course === courses - 1 ? 2 : 1,
        );
      }
    }
  }
}

function column(out, p, lod, seed) {
  const [x, z, h, r] = p;
  const skirt = (u, v) => [x + u, z + v, 1];
  const lowMarble = lod === 0 && seed % 3 !== 0;
  stone(
    out,
    lowMarble ? 'marble' : 'ashlar',
    skirt,
    [-r, r, 0, r * 1.72],
    [-0.28, lod === 0 ? h : 0.205, 0.92],
    lowMarble
      ? blend(c.chalk, c.veins, noise(seed, 4) * 0.49)
      : blend(c.crown, c.ashlarShade, noise(seed, 4) * 0.66),
    seed,
    lod > 1 ? 1 : 0,
  );
  if (lod === 0) return;
  const y = floor([x, z]);
  const [sides, sections] = [
    [4, 0],
    [7, 2],
    [9, 4],
    [12, 6],
  ][lod];
  const ring = (radius, level, worn) => {
    const points = radialRing(y + level, radius, radius, sides, [x, z], noise(seed, 6) * Math.PI);
    return points.map(([px, py, pz], i) => {
      const rough = worn && lod > 1;
      const wear = (rough ? 0.34 : 0.064) * noise(seed, i + 29);
      const taper = rough ? (noise(seed, 18) - 0.5) * h * 0.24 : 0;
      const breakSlope = rough
        ? 0.21 * h * (Math.sin((i * 2 * Math.PI) / sides + seed) + 1) * 0.5
        : 0;
      return position(
        mix(px, x, wear) + taper,
        py - breakSlope - (rough ? wear * h * 0.58 : 0),
        mix(pz, z, wear),
      );
    });
  };
  const shaft = 0.64 + 0.14 * noise(seed, 43);
  const rims = [
    [0.88, h * 0.21],
    [0.92, h * 0.34],
    [0.93, h * 0.45],
    [0.79, h * 0.55],
    [shaft, h * 0.65],
    [shaft, h * 1.13],
  ];
  const used =
    sections === 2
      ? [rims[0], rims.at(-1)]
      : sections === 4
        ? [rims[0], rims[2], rims[3], rims.at(-1)]
        : rims;
  const rings = used.filter(
    ([, level], i) => i === 0 || i === used.length - 1 || level < used.at(-1)[1] - 0.025,
  );
  stackedRings(
    out,
    'marble',
    rings.map(([radius, level], i) => ring(r * radius, level, i === rings.length - 1)),
    blend(noise(seed, 10) > 0.25 ? c.chalk : c.marble, c.veins, noise(seed, 11) * 0.68),
    false,
  );
}

function fallen(out, x, z, lod, id) {
  const n = lod === 3 ? 1 + Math.floor(noise(id, 2) * 4) : 1;
  for (let i = 0; i < n; i++) {
    const seq = id * 19 + i,
      radius = 0.25 + noise(seq, 15) * 0.48,
      h = 0.13 + noise(seq, 1) * 0.38;
    const yaw = noise(seq, 24) * Math.PI * 2,
      ux = Math.cos(yaw),
      uz = Math.sin(yaw);
    const sx = x + (noise(seq, 19) - 0.5) * (i > 0 ? 1.65 : 0.17),
      sz = z + (noise(seq, 20) - 0.5) * (i > 0 ? 1.7 : 0.14);
    const maker = (u, v) => [sx + u * ux - v * uz, sz + u * uz + v * ux, 1];
    const pale = noise(seq, 7) > 0.24;
    const tint = pale
      ? blend(c.chalk, c.veins, noise(seq, 11) * 0.59)
      : blend(c.pavement, c.ashlarShade, noise(seq, 10));
    stone(
      out,
      pale ? 'marble' : 'ashlar',
      maker,
      [-radius, radius, 0, radius * (1.12 + noise(seq, 21) * 0.52)],
      [-0.177, h, 0.77 + 0.16 * noise(seq, 4)],
      tint,
      seq,
      lod > 2 ? 2 : 1,
    );
  }
}

// The timber church that serves the site, standing inside the ruined nave. Length, breadth and place
// are the footprint detected in aerial imagery (placement axes, metres); its heights, five arched
// windows a side, corner lanterns, crosses and canvas roof are read from the photograph of 2009.
const CHURCH = {
  center: [-0.95, 6.55],
  along: [0.99765, -0.06854],
  length: 13.1,
  width: 6.8,
  eaves: 3.3,
  ridge: 4.25,
};

const inside = ([x, , z], margin) => {
  const [dx, dz] = [x - CHURCH.center[0], z - CHURCH.center[1]];
  const [ax, az] = CHURCH.along;
  return (
    Math.abs(dx * ax + dz * az) < CHURCH.length / 2 + margin &&
    Math.abs(dz * ax - dx * az) < CHURCH.width / 2 + margin
  );
};

function church(out, lod) {
  const { center, along, length, width, eaves, ridge } = CHURCH;
  const [ax, az] = along;
  const flat = (u, v) => [center[0] + u * ax - v * az, center[1] + u * az + v * ax];
  const site2 = ([x, z]) => [x * east[0] + z * east[1], x * south[0] + z * south[1]];
  const [L, W] = [length / 2, width / 2];
  const levels = [
    [-L, -W],
    [L, -W],
    [L, W],
    [-L, W],
    [0, 0],
  ].map(([u, v]) => floor(site2(flat(u, v))));
  const ground = (Math.max(...levels) + Math.min(...levels)) / 2 + 0.05,
    foot = Math.min(...levels) - FOOTING;
  const at = (u, y, v) => {
    const [x, z] = flat(u, v);
    return [x, ground + y, z];
  };
  const toward = (u, v) => [u * ax - v * az, 0, u * az + v * ax];
  const base = foot - ground;
  for (const side of [-1, 1]) {
    const n = toward(0, side);
    const quad = (slot, u0, u1, y0, y1, off, tint) =>
      face(
        out,
        slot,
        [
          at(u0, y0, side * (W + off)),
          at(u1, y0, side * (W + off)),
          at(u1, y1, side * (W + off)),
          at(u0, y1, side * (W + off)),
        ],
        n,
        tint,
      );
    quad('timber', -L, L, base, 0.35, 0, c.brick);
    quad('boards', -L, L, 0.35, eaves, 0, c.boards);
    // Five windows with round heads between the posts, a pale wooden cross in each.
    for (let i = 0; i < 5; i++) {
      const mid = -L + 1.55 + i * 2.05,
        half = 0.68,
        [sill, spring] = [1.3, 2.1];
      if (lod === 0) {
        quad('glazing', mid - half, mid + half, sill, 2.6, 0.03, c.glazing);
        continue;
      }
      const steps = lod > 1 ? 8 : 4;
      const outline = (r, low, off) => [
        at(mid - r, low, side * (W + off)),
        at(mid + r, low, side * (W + off)),
        ...Array.from({ length: steps + 1 }, (_, k) => {
          const t = (Math.PI * k) / steps;
          return at(mid + r * Math.cos(t), spring + r * Math.sin(t), side * (W + off));
        }),
      ];
      face(out, 'timber', outline(half + 0.1, sill - 0.1, 0.03), n, c.timber);
      face(out, 'glazing', outline(half, sill, 0.05), n, c.glazing);
      if (lod > 1) {
        const v = side * (W + 0.07);
        beam(out, 'timber', at(mid, sill, v), at(mid, spring + half - 0.04, v), 0.09, 0.05, c.timber);
        beam(out, 'timber', at(mid - 0.3, 2.12, v), at(mid + 0.3, 2.12, v), 0.05, 0.09, c.timber);
      }
    }
    // The canvas over the low gable.
    const e = side * (W + 0.35),
      drop = eaves - 0.02;
    const [r0, r1] = [-L - 0.4, L + 0.4];
    const up = toward(0, side * 0.3).map((value, i) => (i === 1 ? 1 : value));
    face(out, 'canvas', [at(r0, drop, e), at(r1, drop, e), at(r1, ridge, 0), at(r0, ridge, 0)], up, c.canvas);
    face(
      out,
      'timber',
      [at(r0, drop - 0.1, e), at(r1, drop - 0.1, e), at(r1, ridge - 0.1, 0), at(r0, ridge - 0.1, 0)],
      up.map((value) => -value),
      c.door,
    );
    face(out, 'canvas', [at(r0, drop - 0.1, e), at(r1, drop - 0.1, e), at(r1, drop, e), at(r0, drop, e)], n, c.canvas);
    if (lod > 1)
      for (const u of [-L + 2.57, -L + 4.62, -L + 6.67, -L + 8.72, -L + 10.9])
        beam(out, 'timber', at(u, 0, side * (W + 0.05)), at(u, eaves - 0.02, side * (W + 0.05)), 0.2, 0.12, c.timber);
  }
  for (const end of [-1, 1]) {
    const n = toward(end, 0);
    const wall = (off, y0, points, slot, tint) =>
      face(out, slot, points.map(([v, y]) => at(end * (L + off), y ?? y0, v)), n, tint);
    wall(0, 0, [[-W, base], [W, base], [W, 0.35], [-W, 0.35]], 'timber', c.brick);
    wall(0, 0, [[-W, 0.35], [W, 0.35], [W, eaves], [0, ridge - 0.05], [-W, eaves]], 'boards', c.boards);
    wall(0.4, 0, [[-W - 0.35, eaves - 0.12], [W + 0.35, eaves - 0.12], [W + 0.35, eaves - 0.02], [0, ridge], [-W - 0.35, eaves - 0.02]], 'timber', c.timber);
    face(
      out,
      'timber',
      [
        at(end * (L + 0.4), eaves - 0.12, -W - 0.35),
        at(end * (L + 0.4), eaves - 0.12, W + 0.35),
        at(end * L, eaves - 0.12, W + 0.35),
        at(end * L, eaves - 0.12, -W - 0.35),
      ],
      [0, -1, 0],
      c.door,
    );
    if (lod > 0 && end === 1) wall(0.04, 0, [[-0.85, 0.02], [0.85, 0.02], [0.85, 2.3], [-0.85, 2.3]], 'timber', c.door);
  }
  const cross = (u, y, v, h) => {
    const w = lod > 1 ? 0.075 : 0.1;
    beam(out, 'timber', at(u, y, v), at(u, y + h, v), w, w, c.timber);
    beam(out, 'timber', at(u - h * 0.29, y + h * 0.66, v), at(u + h * 0.29, y + h * 0.66, v), w, w, c.timber);
  };
  // A lantern on each corner post, under a pyramid cap and a cross.
  for (const u of [-L, L])
    for (const v of [-W, W]) {
      beam(out, 'timber', at(u, 0, v), at(u, eaves + 1.35, v), 0.3, 0.3, c.timber);
      const r = 0.42,
        y = eaves + 1.35;
      const ring = [[-r, -r], [r, -r], [r, r], [-r, r]];
      for (let i = 0; i < 4; i++) {
        const [a, b] = [ring[i], ring[(i + 1) % 4]];
        const out2 = toward((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        face(out, 'timber', [at(u + a[0], y, v + a[1]), at(u + b[0], y, v + b[1]), at(u, y + 0.45, v)], [out2[0], 0.5, out2[2]], c.timber);
      }
      face(out, 'timber', ring.map(([p, q]) => at(u + p, y, v + q)), [0, -1, 0], c.door);
      if (lod > 0) cross(u, y + 0.38, v, 0.85);
    }
  cross(-L + 1.7, ridge - 0.08, 0, 1.45);
  if (lod > 0) cross(L - 0.6, ridge - 0.08, 0, 0.9);
}

function build(out, lod) {
  for (const [w, { points, width }] of site.wallControls.entries())
    for (const [i, b] of points.slice(1).entries())
      wall(out, points[i], b, width, lod, w * 67 + i * 13 + 10);
  for (const [i, p] of site.columnFragments.entries())
    if ((lod > 0 || (i < 20 && i % 2 === 0)) && !inside(position(p[0], 0, p[1]), 0.7)) column(out, p, lod, i + 271);
  if (lod > 0)
    for (const [i, [x, z]] of site.fallenStones.entries())
      if ((lod > 1 || i % 3 === 0) && !inside(position(x, 0, z), 0.9)) fallen(out, x, z, lod, i + 581);
  church(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
