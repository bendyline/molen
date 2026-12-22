import {
  beam,
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  edge,
  face,
  floorSampler,
  mix,
  palette,
  panel,
  ring,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.94),
  masonry: surface('foundation', 'stone_sandstone_raw', 0.96),
  brick: surface('foundation', 'brick', 0.98),
  roof: surface('roof', 'tile_ceramic', 0.9),
  glaze: surface('trim', 'tile_glazed', 0.47),
  iron: surface('trim', 'metal_painted', 0.79),
  window: surface('window', 'window_grid', 0.66),
  wood: surface('door', 'wood_plain', 0.9),
};

const color = palette({
  lime: 'e5e0d5',
  shadowLime: 'b7aea0',
  wornLime: 'd3c9bb',
  apron: 'b6aea0',
  masonry: 'a2a093',
  paleStone: 'd2cbc0',
  darkStone: '828078',
  archBrick: 'ca9884',
  lowBrick: 'a77f70',
  tile: 'a87365',
  tileLight: 'bb856e',
  tileDeep: '8d5445',
  timber: '56433b',
  glass: '61707a',
  darkGlass: '424a48',
  metal: '4c4a42',
  blue: '6b99b7',
  white: 'e2e6de',
  red: '9d5045',
});
const grade = floorSampler(site.gradeGrid);
const tw = site.halfWidth;
const td = site.halfDepth;
const deck = site.terraceY;
// Generic upper-body plan (2026-12-15): the H-shaped piano nobile is inset 6 m from the mapped platform
// on every side; the side recesses are 0.2 of the body width deep and one third of its depth long.
const halfBody = tw - 6;
const bodyFront = td - 6;
const bodyBack = -(td - 6);
const recessFront = (bodyFront - bodyBack) / 6;
const recessBack = -recessFront;
const coreHalf = halfBody - 0.4 * halfBody;
const bodyEave = 16.43;
const porticoTop = 9.34;
const frontWall = edge([-tw, td], [tw, td], -1);

function colors(a, b, t) {
  return a.map((c, i) => mix(c, b[i], t));
}

function axes([x, y, z]) {
  return [x * site.lateral[0] + z * site.front[0], y, x * site.lateral[1] + z * site.front[1]];
}

function rotated(out) {
  return Object.fromEntries(
    ['addConvexPolygon', 'addQuad', 'addTriangle'].map((method) => [
      method,
      (slot, material, vertices, normal, uv, tint) =>
        out[method](slot, material, vertices.map(axes), axes(normal), uv, tint),
    ]),
  );
}

function prism(out, slot, left, bottom, back, right, top, front, tint) {
  box(out, slot, [left, bottom, back], [right, top, front], tint);
}

function ribbon(out, slot, rows, norm, tint) {
  face(out, slot, rows, norm, tint);
}

function arcOpening(
  out,
  wall,
  center,
  half,
  spring,
  rise,
  lintelY,
  depth,
  material,
  lod,
  ornate = false,
) {
  const n = [5, 7, 10, 14][lod];
  const ringWidth = ornate ? 0.34 : 0.28;
  const tint = ornate ? color.paleStone : color.archBrick;
  const oval = (angle, outer, inset) =>
    wall.p(
      center - (half + outer) * Math.cos(angle),
      spring + (rise + outer) * Math.sin(angle),
      inset,
    );
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    const innerA = oval(a, 0, 0.055),
      innerB = oval(b, 0, 0.055),
      outerA = oval(a, ringWidth, 0.055),
      outerB = oval(b, ringWidth, 0.055);
    const rock = colors(tint, ornate ? color.masonry : color.lowBrick, 0.08 + 0.13 * (i % 3));
    ribbon(out, material, [innerA, innerB, outerB, outerA], wall.normal, rock);
    ribbon(
      out,
      material,
      [innerA, innerB, oval(b, 0, -depth), oval(a, 0, -depth)],
      [0, -1, 0],
      colors(tint, color.darkStone, 0.32),
    );
    const u0 = center - (half + ringWidth) * Math.cos(a),
      u1 = center - (half + ringWidth) * Math.cos(b);
    ribbon(
      out,
      ornate ? 'masonry' : 'wall',
      [outerA, outerB, wall.p(u1, lintelY, 0.055), wall.p(u0, lintelY, 0.055)],
      wall.normal,
      ornate ? color.paleStone : color.wornLime,
    );
  }
}

function arcade(out, wall, a, b, bays, lod, ornate = false) {
  const baseColor = ornate ? color.paleStone : color.archBrick;
  const material = ornate ? 'masonry' : 'brick';
  const width = (b - a) / bays;
  const retained = lod > 1 || ornate || (lod === 1 && wall === frontWall);
  const spring = ornate ? 2.93 : 3.08;
  const ceiling = deck - 0.41;
  const thickness = ornate ? 0.54 : 0.39;
  const depth = ornate ? 2.5 : 2.18;
  const ground = (u) => {
    const [x, , z] = wall.p(u, 0, 0);
    return grade([x, z]) - 0.27;
  };
  if (!retained)
    trimBlock(
      out,
      'masonry',
      wall,
      a,
      b,
      Math.min(ground(a), ground(b)),
      ceiling,
      -depth,
      0,
      color.wornLime,
    );
  for (let bay = 0; bay < bays; bay++) {
    const u0 = a + width * bay,
      u1 = a + width * (bay + 1),
      center = (u0 + u1) / 2;
    const half = width / 2 - thickness;
    const w = wall.p(center, 0, 0);
    const floor = grade([w[0], w[2]]) - 0.31;
    if (!retained) {
      panel(
        out,
        'wall',
        wall,
        center - half,
        center + half,
        floor + 0.3,
        spring + 0.63,
        0.015,
        colors(color.darkStone, color.darkGlass, 0.28),
      );
      continue;
    }
    const left = center - half,
      right = center + half;
    for (const [s, t] of [
      [u0, left],
      [right, u1],
    ]) {
      const low = Math.min(ground(s), ground(t));
      trimBlock(out, material, wall, s, t, low, ceiling, -depth - 0.035, 0.053, baseColor);
      if (lod > 1) {
        trimBlock(
          out,
          'masonry',
          wall,
          s - 0.01,
          t + 0.01,
          spring - 0.11,
          spring + 0.13,
          -depth - 0.068,
          0.12,
          color.masonry,
        );
        trimBlock(
          out,
          'masonry',
          wall,
          s - 0.02,
          t + 0.02,
          low,
          Math.min(spring - 0.36, low + 0.36),
          -0.65,
          0.105,
          color.darkStone,
        );
      }
    }
    arcOpening(
      out,
      wall,
      center,
      half,
      spring,
      Math.min(ceiling - spring - 0.5, 1.71),
      ceiling,
      depth,
      material,
      lod,
      ornate,
    );
    const shade = ornate
      ? colors(color.shadowLime, color.darkGlass, 0.65)
      : colors(color.shadowLime, color.darkGlass, 0.3);
    trimBlock(
      out,
      'wall',
      wall,
      u0,
      u1,
      Math.min(ground(u0), ground(u1)),
      ceiling,
      -depth - 1.58,
      -depth - 1.22,
      shade,
    );
    if (lod > 0) {
      const middle = bay % 3 === 0 || ornate;
      if (ornate) {
        const base = Math.max(floor - 0.04, -0.53),
          jamb = 2.81,
          innerRadius = half * 0.71;
        const door = colors(color.timber, color.darkGlass, 0.7);
        panel(
          out,
          'wood',
          wall,
          center - innerRadius,
          center + innerRadius,
          base,
          jamb,
          -depth - 1.211,
          door,
        );
        const segments = lod === 1 ? 6 : 10;
        const curve = Array.from({ length: segments + 1 }, (_, i) =>
          wall.p(
            center + innerRadius * Math.cos((Math.PI * i) / segments),
            jamb + 0.99 * Math.sin((Math.PI * i) / segments),
            -depth - 1.21,
          ),
        );
        face(out, 'wood', curve, wall.normal, door);
      } else if (middle)
        panel(
          out,
          'wood',
          wall,
          center - 0.5,
          center + 0.5,
          floor + 0.23,
          Math.min(floor + 2.86, ceiling - 0.23),
          -depth - 1.213,
          color.timber,
        );
      else
        panel(
          out,
          'window',
          wall,
          center - 0.46,
          center + 0.46,
          spring - 1.05,
          spring - 0.06,
          -depth - 1.211,
          color.darkGlass,
        );
    }
  }
}

function balustrade(out, wall, from, to, lod) {
  if (lod === 0) {
    trimBlock(out, 'masonry', wall, from, to, deck, deck + 0.91, -0.27, 0.025, color.paleStone);
    return;
  }
  trimBlock(out, 'masonry', wall, from, to, deck, deck + 0.14, -0.35, 0.2, color.darkStone);
  trimBlock(out, 'masonry', wall, from, to, deck + 0.78, deck + 0.94, -0.31, 0.19, color.paleStone);
  const sectionCount = Math.round((to - from) / (lod === 1 ? 3.1 : lod === 2 ? 1.02 : 0.5));
  for (let i = 0; i <= sectionCount; i++) {
    const j = from + ((to - from) * i) / sectionCount;
    const pier = i === 0 || i === sectionCount || i % 7 === 0;
    const width = pier ? 0.2 : 0.058;
    if (lod < 3 || pier)
      trimBlock(
        out,
        'masonry',
        wall,
        j - width,
        j + width,
        deck + 0.12,
        deck + 0.81,
        -0.25,
        0.105,
        color.paleStone,
      );
    else {
      const [x, , z] = wall.p(j, 0, -0.075);
      ring(
        out,
        'masonry',
        [x, z],
        [
          [deck + 0.14, 0.092],
          [deck + 0.27, 0.083],
          [deck + 0.38, 0.05],
          [deck + 0.48, 0.084],
          [deck + 0.61, 0.052],
          [deck + 0.78, 0.066],
        ],
        5,
        color.paleStone,
      );
    }
  }
}

function platform(out, lod) {
  const west = edge([-tw, -td], [-tw, td], -1);
  const east = edge([tw, td], [tw, -td], -1);
  const rear = edge([tw, -td], [-tw, -td], -1);
  const foreWidth = 2 * tw;
  const foreCenter = 18.35;
  const wing = (foreWidth - foreCenter) / 2;
  arcade(out, frontWall, 0, wing, 4, lod);
  arcade(out, frontWall, wing, wing + foreCenter, 3, lod, true);
  arcade(out, frontWall, wing + foreCenter, foreWidth, 4, lod);
  arcade(out, west, 0, 2 * td, 11, lod);
  arcade(out, east, 0, 2 * td, 11, lod);
  arcade(out, rear, 0, foreWidth, 10, lod);
  prism(
    out,
    'masonry',
    -tw - 0.05,
    deck - 0.43,
    -td - 0.05,
    tw + 0.05,
    deck - 0.16,
    td + 0.05,
    color.darkStone,
  );
  prism(
    out,
    'masonry',
    -tw + 0.02,
    deck - 0.18,
    -td + 0.02,
    tw - 0.02,
    deck,
    td - 0.02,
    color.apron,
  );
  balustrade(out, frontWall, 0, tw - 12.88, lod);
  balustrade(out, frontWall, tw + 12.88, foreWidth, lod);
  for (const wall of [west, east, rear]) balustrade(out, wall, 0, wall.length, lod);
  if (lod < 2) return;
  for (const x of [-3.03, 3.03]) {
    const u = tw + x;
    const w = 0.5;
    trimBlock(out, 'masonry', frontWall, u - w, u + w, 0.51, 0.73, 0.045, 0.17, color.masonry);
    panel(
      out,
      'wall',
      frontWall,
      u - w,
      u + w,
      0.7,
      2.18,
      0.075,
      colors(color.paleStone, color.darkStone, 0.37),
    );
    const arch = Array.from({ length: 9 }, (_, i) =>
      frontWall.p(
        u + w * Math.cos((Math.PI * i) / 8),
        2.18 + 0.53 * Math.sin((Math.PI * i) / 8),
        0.076,
      ),
    );
    face(out, 'wall', arch, frontWall.normal, colors(color.paleStone, color.darkStone, 0.37));
  }
}

function stairRing(sign, t, edgeOffset) {
  const a = t * Math.PI * 0.5;
  // Quarter-ellipse fitted to the mapped steps ways 182819792/182819793, mirrored about the villa axis
  // and landed on the mapped platform edge (2026-12-15).
  const x = 2.91 + 6.86 * Math.sin(a);
  const z = td + 8.85 * Math.cos(a);
  const dx = 6.86 * Math.cos(a),
    dz = -8.85 * Math.sin(a);
  const speed = Math.hypot(dx, dz);
  return [sign * (x - (dz / speed) * edgeOffset), z + (dx / speed) * edgeOffset];
}

function stair(out, sign, lod) {
  const count = [5, 8, 16, 29][lod];
  const thickness = 1.65;
  const toe = grade(stairRing(sign, 0, 0)) + 0.035;
  const up = (p, y) => [p[0], y, p[1]];
  const rail = [[], []];
  for (let i = 0; i < count; i++) {
    const t0 = i / count,
      t1 = (i + 1) / count;
    const ye = mix(toe, deck, t0),
      ys = mix(toe, deck, t1);
    const edges = [-thickness, thickness].map((d) => [
      stairRing(sign, t0, d),
      stairRing(sign, t1, d),
    ]);
    const [[li, lo], [ri, ro]] = edges;
    const shade = colors(color.masonry, color.darkStone, 0.22 + (i % 3) * 0.055);
    ribbon(out, 'masonry', [up(li, ys), up(lo, ys), up(ro, ys), up(ri, ys)], [0, 1, 0], shade);
    ribbon(
      out,
      'masonry',
      [up(li, ye), up(ri, ye), up(ri, ys), up(li, ys)],
      [0, 0, 1],
      color.darkStone,
    );
    for (const [j, [a, b]] of edges.entries()) {
      const norm = [(b[1] - a[1]) * sign * (1 - 2 * j), 0, (a[0] - b[0]) * sign * (1 - 2 * j)];
      ribbon(
        out,
        'masonry',
        [up(a, grade(a) - 0.19), up(b, grade(b) - 0.19), up(b, ys), up(a, ys)],
        norm,
        color.masonry,
      );
      if (lod > 0) {
        const top = up(a, ys + 0.86);
        rail[j].push(top);
        if (lod > 1 || i % 2 === 0) beam(out, 'iron', up(a, ys), top, 0.044, 0.044, color.metal);
      }
    }
  }
  if (lod > 0)
    for (const [i, path] of rail.entries()) {
      const end = up(stairRing(sign, 1, (2 * i - 1) * thickness), deck + 0.86);
      path.push(end);
      beamPath(out, 'iron', path, 0.06, 0.055, color.metal);
    }
}

function opening(out, wall, u, y, w, h, lod, door = false) {
  const l = u - w / 2,
    r = u + w / 2;
  const tint = door ? color.timber : color.glass;
  panel(out, door ? 'wood' : 'window', wall, l, r, y, y + h, 0.042, tint);
  if (lod < 1) return;
  if (lod === 1) {
    panel(out, 'masonry', wall, l - 0.12, r + 0.12, y - 0.12, y + h + 0.14, 0.026, color.masonry);
    return;
  }
  for (const [a, b] of [
    [l - 0.12, l],
    [r, r + 0.12],
  ])
    trimBlock(out, 'masonry', wall, a, b, y - 0.14, y + h + 0.11, 0, 0.11, color.masonry);
  trimBlock(out, 'masonry', wall, l - 0.19, r + 0.19, y - 0.13, y, 0, 0.18, color.darkStone);
  trimBlock(out, 'masonry', wall, l - 0.19, r + 0.19, y + h, y + h + 0.175, 0, 0.18, color.masonry);
  if (lod < 2) return;
  panel(out, 'wood', wall, u - 0.045, u + 0.045, y + 0.05, y + h - 0.05, 0.076, color.timber);
  for (const frac of [0.25, 0.52, 0.76])
    panel(
      out,
      'wood',
      wall,
      l + 0.04,
      r - 0.04,
      y + h * frac - 0.02,
      y + h * frac + 0.02,
      0.077,
      color.timber,
    );
  if (lod === 3 && !door) {
    for (const frac of [0.2, 0.39, 0.62, 0.81])
      panel(
        out,
        'iron',
        wall,
        l + w * frac - 0.012,
        l + w * frac + 0.012,
        y + 0.055,
        y + h - 0.055,
        0.108,
        color.metal,
      );
  }
}

function hipped(out, x0, x1, z0, z1, ridgeY, eave, lod, id) {
  const mx = (x0 + x1) / 2,
    mz = (z0 + z1) / 2;
  const alongX = x1 - x0 > z1 - z0;
  const h = alongX ? (x1 - x0 - (z1 - z0)) * 0.43 : 0;
  const v = alongX ? 0 : (z1 - z0 - (x1 - x0)) * 0.43;
  const a = [x0, eave, z0],
    b = [x1, eave, z0],
    c = [x1, eave, z1],
    d = [x0, eave, z1];
  const rb = [mx + h, ridgeY, mz - v],
    re = [mx - h, ridgeY, mz + v];
  const roofs = [
    [a, b, rb, re],
    [b, c, rb],
    [c, d, re, rb],
    [d, a, re],
  ];
  if (v > h) {
    roofs[0] = [a, b, rb];
    roofs[1] = [b, c, re, rb];
    roofs[2] = [c, d, re];
    roofs[3] = [d, a, rb, re];
  }
  for (const [i, shape] of roofs.entries())
    face(out, 'roof', shape, [0, 1, 0], i % 2 === 0 ? color.tile : color.tileLight);
  if (lod > 0) {
    beamPath(out, 'wood', [a, b, c, d], 0.25, 0.22, color.timber, true);
    beam(out, 'roof', rb, re, 0.21, 0.19, color.tileDeep);
  }
  if (lod > 1) {
    const edges = [
      [a, b],
      [b, c],
      [c, d],
      [d, a],
    ];
    for (const [s, t] of edges) {
      const dx = t[0] - s[0],
        dz = t[2] - s[2],
        n = Math.ceil(Math.hypot(dx, dz) / (lod === 3 ? 1.06 : 1.95));
      for (let i = 0; i < n; i++) {
        const alpha = (i + 0.5) / n;
        const p = s.map((v, j) => mix(v, t[j], alpha));
        const inner = [mix(p[0], mx, 0.038), p[1] - 0.17, mix(p[2], mz, 0.038)];
        beam(out, 'wood', [p[0], p[1] - 0.14, p[2]], inner, 0.12, 0.15, color.timber);
      }
    }
  }
  const chimneys =
    id === 0
      ? [
          [-11, 2.0],
          [9, -2.25],
          [15.9, -2.6],
        ]
      : id === 1
        ? [
            [-12, 0.4],
            [-5, -1.4],
            [10.5, 1.6],
            [15.1, -0.5],
          ]
        : [
            [-2.4, 1.1],
            [4.4, -0.8],
          ];
  if (lod > 0)
    for (const [x, z] of chimneys) {
      const y = eave + 1.48 + (Math.abs(x) < 6 ? 0.56 : 0);
      prism(
        out,
        'brick',
        x - 0.42,
        y - 0.4,
        mz + z - 0.42,
        x + 0.42,
        y + 1.31,
        mz + z + 0.42,
        color.archBrick,
      );
      prism(
        out,
        'masonry',
        x - 0.52,
        y + 1.28,
        mz + z - 0.53,
        x + 0.52,
        y + 1.46,
        mz + z + 0.53,
        color.masonry,
      );
    }
}

function shell(out, lod) {
  const sections = [
    [-halfBody, halfBody, recessFront, bodyFront],
    [-halfBody, halfBody, bodyBack, recessBack],
    [-coreHalf, coreHalf, recessBack, recessFront],
  ];
  for (const [i, [left, right, back, front]] of sections.entries()) {
    prism(
      out,
      'wall',
      left,
      deck,
      back,
      right,
      bodyEave + 0.23,
      front,
      i === 2 ? color.wornLime : color.lime,
    );
    hipped(
      out,
      left - 0.68,
      right + 0.68,
      back - (i === 2 ? 0 : 0.72),
      front + (i === 2 ? 0 : 0.72),
      i === 2 ? 19.2 : 20.14,
      bodyEave,
      lod,
      i,
    );
  }
  const front = edge([-halfBody, bodyFront], [halfBody, bodyFront], -1);
  const rear = edge([halfBody, bodyBack], [-halfBody, bodyBack], -1);
  for (const wall of [front, rear]) {
    for (const x of [-15.76, -7.62, -2.55, 2.55, 7.62, 15.76])
      opening(out, wall, halfBody + x, 11.63, 1.51, 2.88, lod);
    for (const x of [-15.75, -7.74, 7.74, 15.75])
      opening(out, wall, halfBody + x, 6.36, 1.93, 2.73, lod);
    if (lod > 0) {
      for (const end of [0, wall.length - 0.39])
        for (let n = 0; n < 15; n++) {
          const y = deck + 0.09 + n * 0.705;
          panel(out, 'masonry', wall, end, end + 0.39, y, y + 0.31, 0.048, color.masonry);
        }
    }
  }
  for (const sign of [-1, 1]) {
    const w =
      sign === 1
        ? edge([halfBody, bodyFront], [halfBody, recessFront], -1)
        : edge([-halfBody, recessFront], [-halfBody, bodyFront], -1);
    const b =
      sign === 1
        ? edge([halfBody, recessBack], [halfBody, bodyBack], -1)
        : edge([-halfBody, bodyBack], [-halfBody, recessBack], -1);
    const inner =
      sign === 1
        ? edge([coreHalf, recessFront], [coreHalf, recessBack], -1)
        : edge([-coreHalf, recessBack], [-coreHalf, recessFront], -1);
    for (const wall of [w, b, inner]) {
      for (const offset of [2.28, 7.86]) {
        opening(out, wall, offset, 6.14, 1.56, 2.99, lod);
        opening(out, wall, offset, 11.13, 1.28, 2.6, lod);
      }
      if (lod > 1 && wall === inner)
        trimBlock(
          out,
          'masonry',
          wall,
          1.02,
          wall.length - 1.02,
          8.94,
          9.1,
          0,
          0.63,
          color.masonry,
        );
    }
  }
}

function portico(out, lod) {
  const f = td - 0.21;
  const w = edge([-7.03, f], [7.03, f], -1);
  const inside = edge([-7.03, bodyFront], [7.03, bodyFront], -1);
  prism(
    out,
    'masonry',
    -7.42,
    porticoTop - 0.39,
    bodyFront - 0.05,
    7.42,
    porticoTop + 0.42,
    f + 0.36,
    color.paleStone,
  );
  face(
    out,
    'wall',
    [
      [-7.46, porticoTop + 0.43, f + 0.4],
      [7.46, porticoTop + 0.43, f + 0.4],
      [0, porticoTop + 2.57, f + 0.4],
    ],
    [0, 0, 1],
    color.paleStone,
  );
  const points = [
    [-7.47, porticoTop + 0.49, f + 0.45],
    [0, porticoTop + 2.64, f + 0.45],
    [7.47, porticoTop + 0.49, f + 0.45],
  ];
  beamPath(out, 'masonry', points, 0.2, 0.2, color.masonry);
  for (const slope of points.slice(1).map((p, i) => [points[i], p]))
    beam(out, 'roof', slope[0], slope[1], 0.18, 0.48, color.tile);
  const pillar = [-6.55, -3.93, -1.31, 1.31, 3.93, 6.55];
  for (const x of pillar) {
    if (lod < 1)
      prism(
        out,
        'masonry',
        x - 0.235,
        deck,
        f - 0.48,
        x + 0.235,
        porticoTop - 0.38,
        f + 0.07,
        color.paleStone,
      );
    else {
      const n = [6, 6, 8, 12][lod];
      const pos = [x, f - 0.32];
      const profile =
        lod === 1
          ? [
              [deck, 0.32],
              [deck + 0.28, 0.24],
              [porticoTop - 0.74, 0.185],
              [porticoTop - 0.32, 0.33],
            ]
          : [
              [deck, 0.35],
              [deck + 0.2, 0.35],
              [deck + 0.29, 0.25],
              [porticoTop - 0.8, 0.188],
              [porticoTop - 0.68, 0.255],
              [porticoTop - 0.52, 0.34],
              [porticoTop - 0.32, 0.34],
            ];
      ring(out, 'masonry', pos, profile, n, color.paleStone);
      if (lod > 1)
        for (const sign of [-1, 1])
          sphere(
            out,
            'masonry',
            [x + sign * 0.218, porticoTop - 0.59, f - 0.05],
            [0.098, 0.1, 0.071],
            color.masonry,
            7,
            5,
          );
    }
  }
  for (const u of [3.5, 7.03, 10.55]) opening(out, inside, u, deck + 0.15, 1.37, 2.51, lod, true);
  panel(
    out,
    'glaze',
    w,
    0.08,
    w.length - 0.08,
    porticoTop - 0.01,
    porticoTop + 0.41,
    0.368,
    color.blue,
  );
  if (lod > 0) {
    trimBlock(
      out,
      'masonry',
      w,
      -0.22,
      w.length + 0.22,
      porticoTop - 0.055,
      porticoTop + 0.043,
      0.33,
      0.41,
      color.paleStone,
    );
    trimBlock(
      out,
      'masonry',
      w,
      -0.22,
      w.length + 0.22,
      porticoTop + 0.38,
      porticoTop + 0.47,
      0.34,
      0.42,
      color.paleStone,
    );
    const reliefs = [20, 28, 47, 67][lod];
    for (let i = 1; i < reliefs; i++) {
      const u = 0.12 + ((w.length - 0.24) * i) / reliefs;
      const height = 0.078 + 0.198 * (0.5 + 0.5 * Math.sin(i * 2.18));
      panel(
        out,
        'glaze',
        w,
        u - 0.027,
        u + 0.028,
        porticoTop + 0.059,
        porticoTop + 0.059 + height,
        0.382,
        color.white,
      );
      if (lod > 1 && i % 2 === 0)
        panel(
          out,
          'glaze',
          w,
          u - 0.046,
          u + 0.05,
          porticoTop + height + 0.039,
          porticoTop + height + 0.079,
          0.383,
          color.white,
        );
    }
    const badge = [0, porticoTop + 0.95, f + 0.47];
    const shield = [
      [-0.49, badge[1] + 0.5, badge[2]],
      [0.49, badge[1] + 0.5, badge[2]],
      [0.37, badge[1] - 0.12, badge[2]],
      [0, badge[1] - 0.44, badge[2]],
      [-0.37, badge[1] - 0.12, badge[2]],
    ];
    face(out, 'masonry', shield, [0, 0, 1], color.paleStone);
    for (const [a, h] of [
      [-0.22, 0.29],
      [0.22, 0.29],
      [-0.24, 0.02],
      [0.24, 0.02],
      [0, -0.18],
      [0, 0.39],
    ]) {
      if (lod > 1)
        sphere(
          out,
          'masonry',
          [a, badge[1] + h, badge[2] + 0.049],
          [0.068, 0.062, 0.05],
          color.wornLime,
          6,
          4,
        );
    }
    const rail = edge([-7.16, f + 0.08], [7.16, f + 0.08], -1);
    for (const y of [deck + 0.22, deck + 1.0])
      beam(out, 'iron', rail.p(0, y, 0), rail.p(rail.length, y, 0), 0.048, 0.043, color.metal);
    const count = lod > 1 ? 31 : 10;
    for (let i = 0; i <= count; i++) {
      const p = (rail.length * i) / count;
      beam(
        out,
        'iron',
        rail.p(p, deck + 0.02, 0),
        rail.p(p, deck + 1.0, 0),
        0.031,
        0.031,
        color.metal,
      );
    }
  }
}

function clock(out, lod) {
  const z = bodyFront - 0.28,
    y = 19.21;
  const s = [
    [-2.99, bodyEave, z],
    [-2.42, y - 0.9, z],
    [-1.68, y - 0.86, z],
    [-1.46, y + 2.29, z],
    [-1.22, y + 2.56, z],
    [1.22, y + 2.56, z],
    [1.46, y + 2.29, z],
    [1.68, y - 0.86, z],
    [2.42, y - 0.9, z],
    [2.99, bodyEave, z],
  ];
  const bw = edge([-3.0, z], [3.0, z], -1);
  prism(out, 'masonry', -3.12, bodyEave - 0.02, z - 0.37, 3.12, y - 1.06, z + 0.1, color.wornLime);
  prism(out, 'wall', -1.52, y - 1.07, z - 0.55, 1.52, y + 2.29, z + 0.03, color.lime);
  if (lod > 0) {
    const contour = s.map(([x, h]) => [x, h, z + 0.104]);
    for (const [i, b] of contour.slice(1).entries()) {
      const a = contour[i];
      face(
        out,
        'masonry',
        [[a[0], bodyEave - 0.08, a[2]], [b[0], bodyEave - 0.08, b[2]], b, a],
        [0, 0, 1],
        color.paleStone,
      );
    }
    beamPath(out, 'masonry', contour, 0.12, 0.15, color.masonry);
    for (const x of [-2.42, -1.42, 1.42, 2.42]) {
      const h = Math.abs(x) < 2 ? y + 2.5 : y - 0.72;
      sphere(out, 'roof', [x, h, z + 0.104], [0.135, 0.26, 0.135], color.tile, 6, 4);
    }
  }
  const n = lod > 1 ? 22 : 12;
  const cy = y + 0.76;
  const points = Array.from({ length: n }, (_, i) => {
    const angle = (i * 2 * Math.PI) / n;
    return bw.p(3 + 1.061 * Math.cos(angle), cy + 1.061 * Math.sin(angle), 0.14);
  });
  face(out, 'masonry', points, [0, 0, 1], color.white);
  if (lod > 0) {
    beamPath(out, 'masonry', points, 0.08, 0.065, color.masonry, true);
    for (let i = 0; i < 12; i++) {
      const a = (i * 2 * Math.PI) / 12;
      beam(
        out,
        'iron',
        bw.p(3 + 0.81 * Math.cos(a), cy + 0.81 * Math.sin(a), 0.17),
        bw.p(3 + 0.96 * Math.cos(a), cy + 0.96 * Math.sin(a), 0.17),
        0.034,
        0.023,
        color.metal,
      );
    }
    beam(out, 'iron', bw.p(3, cy, 0.172), bw.p(3.43, cy + 0.51, 0.17), 0.06, 0.035, color.metal);
    beam(out, 'iron', bw.p(3, cy, 0.172), bw.p(2.57, cy - 0.35, 0.17), 0.052, 0.033, color.metal);
    beam(out, 'iron', [0, y + 2.45, z - 0.05], [0, y + 3.0, z - 0.05], 0.05, 0.05, color.metal);
  }
}

function build(builder, lod) {
  const out = rotated(builder);
  platform(out, lod);
  shell(out, lod);
  portico(out, lod);
  clock(out, lod);
  for (const sign of [-1, 1]) stair(out, sign, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
