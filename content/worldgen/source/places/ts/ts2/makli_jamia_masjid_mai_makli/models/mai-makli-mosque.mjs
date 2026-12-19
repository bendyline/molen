import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  edge,
  face,
  floorSampler,
  mix,
  palette,
  panel,
  rect,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: surface('wall', 'brick', 0.97),
  plaster: surface('trim', 'plaster_lime', 0.96),
  stone: surface('foundation', 'stone_sandstone_raw', 0.95),
};
const colors = palette({
  brick: 'c5a392',
  brickDry: 'bca18f',
  ochreBrick: 'bf9d86',
  burnt: 'aa8374',
  shadow: '967764',
  lime: 'cfbca5',
  lightLime: 'd3bda2',
  patch: 'b9a085',
  interior: 'c7aa92',
  cream: 'd3baa1',
  jagged: 'a18870',
  stone: 'b7aa91',
  darkStone: '938675',
  floor: 'c2b6a3',
  darkRecess: '806454',
  warmRecess: 'a98773',
  repair: 'b59284',
  grey: 'a79a88',
});
const [axis, front] = site.axes;
const loc = ([x, z]) => [x * axis[0] + z * front[0], x * axis[1] + z * front[1]];
const at = (p, y) => {
  const [x, z] = loc(p);
  return [x, y, z];
};
const stock = floorSampler(site.gradeGrid);
const ground = ([x, , z]) => stock([x, z]);
const level = (p) => stock(loc(p));
const [halfLength, halfDepth] = site.dimensionsMetres.map((n) => n * 0.5);
const outer = rect(-halfLength, -halfDepth, halfLength, halfDepth);
const inner = rect(-halfLength + 0.96, -halfDepth + 0.96, halfLength - 0.96, halfDepth - 0.96);
const up = [0, 1, 0],
  down = [0, -1, 0];
const entryX = site.entry[0];
const mixColor = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const mirror = (side) => side.map((v) => -v);
const wallAt = (a, b, look) => edge(loc(a), loc(b), look);
function sides(loop, inward = false) {
  const q = loop.map(loc),
    s = areaSign(q) * (inward ? -1 : 1);
  return q.map((p, i) => edge(p, q[(i + 1) % q.length], s));
}
const archHeight = (t, rise) => rise * (0.62 * Math.sqrt(1 - t * t) + 0.38 * (1 - Math.abs(t)));
function pointsArc(u, half, spring, rise, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = -1 + (2 * i) / n;
    return [u + half * t, spring + archHeight(t, rise)];
  });
}
function wallBody(out, w, l, r, lo, hi, slot, tint) {
  const yL = lo ?? ground(w.p(l, 0)) - 0.18,
    yR = lo ?? ground(w.p(r, 0)) - 0.18;
  face(out, slot, [w.p(l, yL), w.p(r, yR), w.p(r, hi), w.p(l, hi)], w.normal, tint);
}
function blockwork(out, w, l, r, lo, hi, lod, tint) {
  if (r - l < 0.002 || hi - lo < 0.002) return;
  if (lod <= 1) {
    wallBody(out, w, l, r, lo, hi, 'brick', tint);
    return;
  }
  const courses = Math.max(1, Math.round((hi - lo) / (lod === 2 ? 0.345 : 0.29)));
  for (let j = 0; j < courses; j++) {
    const a = mix(lo, hi, j / courses),
      b = mix(lo, hi, (j + 1) / courses);
    const k0 = lod === 2 ? 1.58 : 1.12;
    const n = Math.max(1, Math.ceil((r - l) / (k0 + 0.23 * (j % 3))));
    for (let k = 0; k < n; k++) {
      const x = mix(l, r, k / n),
        u = mix(l, r, (k + 1) / n);
      const paint = mixColor(
        tint,
        k % 4 === 0 ? colors.grey : colors.burnt,
        ((j % 5) + (k % 3)) * 0.024,
      );
      panel(out, 'brick', w, x, u, a, b, 0, paint);
    }
  }
}
function foundations(out, w, l, r, lod, high = 0.76) {
  const n = lod <= 1 ? 1 : Math.ceil((r - l) / 2.5);
  for (let i = 0; i < n; i++) {
    const a = mix(l, r, i / n),
      b = mix(l, r, (i + 1) / n);
    wallBody(
      out,
      w,
      a,
      b,
      null,
      high,
      'stone',
      mixColor(colors.stone, colors.darkStone, (i % 3) * 0.12),
    );
  }
}
function patch(out, w, u, v, base, top, lod, tint, phase = 0) {
  if (lod === 0) return;
  const span = v - u,
    rise = top - base;
  const t = [
    [0, 0.11],
    [0.075, 0.75],
    [0.21, 0.93],
    [0.41, 0.91],
    [0.56, 1],
    [0.74, 0.91],
    [0.96, 0.78],
    [1, 0.2],
    [0.81, 0.04],
    [0.68, 0.09],
    [0.55, 0],
    [0.33, 0.025],
    [0.2, 0.13],
  ];
  const points = t.map(([a, b], i) => w.p(u + a * span, base + b * rise, 0.018 + (i % 3) * 0.001));
  const center = w.p(u + span * 0.5, (base + top) * 0.5, 0.02);
  for (let i = 0; i < points.length; i++)
    face(
      out,
      'plaster',
      [center, points[i], points[(i + 1) % points.length]],
      w.normal,
      mixColor(tint, colors.interior, ((i + phase) % 5) * 0.04),
    );
}
function weatheredWall(out, w, l, r, top, lod, style, startOffset = 0) {
  if (r - l < 0.023) return;
  if (style === 'north' || style === 'east') {
    foundations(out, w, l, r, lod);
    wallBody(out, w, l, r, 0.72, top, 'plaster', colors.lime);
    if (r - l > 3 && lod > 0) {
      patch(out, w, l + 0.19, r - 0.25, 0.61, 1.74, lod, colors.patch, startOffset);
      patch(
        out,
        w,
        l + (r - l) * 0.08,
        l + (r - l) * 0.37,
        2.02,
        top - 0.25,
        lod,
        colors.lightLime,
        startOffset + 1,
      );
      panel(out, 'plaster', w, l, r, top - 0.1, top, 0.013, colors.cream);
    }
  } else {
    foundations(out, w, l, r, lod);
    blockwork(out, w, l, r, 0.73, top, lod, style === 'west' ? colors.brickDry : colors.brick);
    if (r - l > 1.1) {
      const span = r - l;
      patch(
        out,
        w,
        l + span * 0.08,
        r - span * 0.15,
        1.04,
        top - 1.46,
        lod,
        style === 'west' ? colors.patch : mixColor(colors.lightLime, colors.patch, 0.5),
        startOffset,
      );
    }
  }
}
function doorway(out, w, u, r, base, spring, rise, top, lod, style) {
  weatheredWall(out, w, 0, u - r, top, lod, style);
  weatheredWall(out, w, u + r, w.length, top, lod, style, 1);
  const pts = pointsArc(u, r, spring, rise, [6, 10, 16, 24][lod]);
  for (let i = 1; i < pts.length; i++) {
    const [a, y] = pts[i - 1],
      [b, h] = pts[i];
    face(
      out,
      style === 'north' || style === 'east' ? 'plaster' : 'brick',
      [w.p(a, y), w.p(b, h), w.p(b, top), w.p(a, top)],
      w.normal,
      style === 'east' ? colors.lime : colors.repair,
    );
    if (lod > 0) {
      const q = pointsArc(u, r + 0.19, spring, rise + 0.24, pts.length - 1);
      const [outerA, outerB] = [q[i - 1], q[i]];
      face(
        out,
        'stone',
        [w.p(a, y, 0.035), w.p(b, h, 0.035), w.p(...outerB, 0.042), w.p(...outerA, 0.042)],
        w.normal,
        mixColor(colors.warmRecess, colors.stone, (i % 3) * 0.23),
      );
    }
  }
  if (lod > 0)
    for (const sign of [-1, 1]) {
      const q = u + sign * r;
      trimBlock(out, 'stone', w, q - 0.1, q + 0.1, base, spring, 0.004, 0.054, colors.stone);
    }
}
function windowNiche(out, w, u, base, spring, r, height, lod, depth = 0.034) {
  panel(out, 'brick', w, u - r, u + r, base, spring, depth, colors.darkRecess);
  const points = pointsArc(u, r, spring, height, [5, 7, 11, 15][lod]);
  face(
    out,
    'brick',
    points.map(([x, y]) => w.p(x, y, depth)),
    w.normal,
    colors.darkRecess,
  );
  if (lod > 0) {
    for (const s of [-1, 1]) {
      const x = u + s * (r + 0.059);
      trimBlock(
        out,
        'plaster',
        w,
        x - 0.054,
        x + 0.055,
        base - 0.03,
        spring,
        0.014,
        depth + 0.11,
        colors.cream,
      );
    }
    const border = pointsArc(u, r + 0.126, spring, height + 0.17, points.length - 1);
    for (let i = 1; i < points.length; i++) {
      const ps = [points[i - 1], points[i], border[i], border[i - 1]];
      face(
        out,
        'plaster',
        ps.map(([x, y], j) => w.p(x, y, depth + 0.057 + (j > 1 ? 0.007 : 0))),
        w.normal,
        mixColor(colors.cream, colors.warmRecess, (i % 3) * 0.17),
      );
    }
  }
}
function splitWornWall(out, w, l, r, base, top, seed, lod, style) {
  const levels = [top, top - 0.065, top + 0.08, top - 0.14, top - 0.04, top - 0.19, top + 0.045];
  const count = lod <= 1 ? 3 : Math.max(3, Math.ceil((r - l) / 0.93));
  for (let i = 0; i < count; i++) {
    const a = mix(l, r, i / count),
      b = mix(l, r, (i + 1) / count);
    weatheredWall(out, w, a, b, levels[(i + seed) % levels.length], lod, style, seed);
  }
  if (lod > 1 && style === 'south')
    patch(
      out,
      w,
      l + 0.24,
      r - 0.36,
      base + 0.15,
      top - 1.37,
      lod,
      mixColor(colors.lightLime, colors.patch, 0.37),
      seed,
    );
  if (lod > 0 && style === 'west') {
    const span = r - l;
    for (const [i, [a, b, low, high]] of [
      [0.04, 0.27, 0.88, 4.82],
      [0.28, 0.47, 1.25, 5.57],
      [0.48, 0.74, 1.03, 4.99],
      [0.7, 0.94, 0.78, 5.29],
    ].entries()) {
      patch(
        out,
        w,
        l + a * span,
        l + b * span,
        low,
        Math.min(top - 0.51, high),
        lod,
        mixColor(colors.patch, colors.lightLime, (i % 3) * 0.19),
        i + 2,
      );
    }
    for (const t of [0.204, 0.436, 0.703, 0.927]) {
      const x = l + t * span;
      trimBlock(
        out,
        'brick',
        w,
        x - 0.103,
        x + 0.103,
        0.74,
        top - 0.08,
        -0.04,
        0.095,
        colors.brickDry,
      );
    }
  }
}
function southRemains(out, w, lod, inside) {
  const l = w.length * 0.33,
    r = w.length * 0.66;
  splitWornWall(out, w, 0, l, 1.16, 6.92, 3, lod, inside ? 'west' : 'south');
  splitWornWall(out, w, r, w.length, 0.97, 7.2, 1, lod, inside ? 'west' : 'south');
  splitWornWall(out, w, r - 0.41, r, 1.05, 3.34, 5, lod, 'south');
  const edges = [
    [l, 0.18],
    [l - 0.07, 0.55],
    [l + 0.12, 1.1],
    [l + 0.21, 1.61],
    [l + 0.52, 2.05],
    [l + 0.22, 2.43],
    [l - 0.08, 2.73],
    [l + 0.19, 3.22],
    [l + 0.05, 3.69],
    [l - 0.16, 4.1],
    [l + 0.11, 5.15],
    [l + 0.22, 6.03],
    [l + 0.08, 6.92],
  ];
  for (let i = 1; i < edges.length; i++) {
    const [a, y] = edges[i - 1],
      [b, h] = edges[i];
    face(
      out,
      'brick',
      [w.p(l - 0.099, y, 0.044), w.p(a, y, 0.044), w.p(b, h, 0.043), w.p(l - 0.099, h, 0.044)],
      w.normal,
      colors.repair,
    );
  }
}
function innerArches(out, lod) {
  const n = [10, 14, 22, 32][lod],
    r = halfDepth - 0.92;
  const arches = [
    [-5.96, 5.22, 1.87, 0.57],
    [-0.96, 5.29, 2.35, 0.66],
    [5.56, 4.9, 3.22, 0.58],
  ];
  for (const [x, spring, rise, depth] of arches) {
    const inner = pointsArc(0, r, spring, rise, n);
    const outer = pointsArc(0, r + 0.19, spring, rise + 0.38, n);
    for (let i = 1; i < inner.length; i++) {
      const [a, b, c, d] = [inner[i - 1], inner[i], outer[i], outer[i - 1]];
      const q = (p, s) => at([x + s * depth * 0.5, p[0]], p[1]);
      const shade = mixColor(colors.brick, colors.stone, (i % 6) * 0.071);
      for (const side of [-1, 1]) {
        const toward = loc([side, 0]);
        face(
          out,
          'brick',
          [a, b, c, d].map((p) => q(p, side)),
          [toward[0], 0, toward[1]],
          shade,
        );
      }
      face(
        out,
        'brick',
        [q(a, -1), q(b, -1), q(b, 1), q(a, 1)],
        down,
        mixColor(shade, colors.shadow, 0.16),
      );
      face(out, 'brick', [q(d, -1), q(c, -1), q(c, 1), q(d, 1)], up, colors.ochreBrick);
      if (lod > 1 && i % 2 === 0) {
        const k = mix(a[0], b[0], 0.5),
          y = mix(a[1], b[1], 0.5);
        const p1 = at([x - depth * 0.44, k], y - 0.06),
          p2 = at([x + depth * 0.44, k], y - 0.06);
        beam(out, 'stone', p1, p2, 0.055, 0.073, colors.warmRecess);
      }
    }
    for (const side of [-1, 1]) {
      const a = x - depth * 0.66,
        b = x + depth * 0.66,
        z = side * (halfDepth - 0.93);
      const wall = wallAt([a, z], [b, z], -side);
      for (const [lo, hi, offset] of [
        [4.43, 4.66, 0.13],
        [4.66, 4.86, 0.26],
        [4.86, 5.14, 0.37],
      ])
        trimBlock(out, 'stone', wall, 0, wall.length, lo, hi, -0.13, offset, colors.stone);
    }
  }
}
function westInterior(out, w, lod) {
  const u = w.length * 0.5;
  const raised = 5.16;
  windowNiche(out, w, u, 1.33, 3.54, 0.94, 1.35, lod, 0.047);
  windowNiche(out, w, u, 1.52, 3.17, 0.69, 1.11, lod, 0.106);
  for (const x of [u - 2.28, u + 2.28]) windowNiche(out, w, x, 3.52, 4.64, 0.54, 0.72, lod);
  if (lod > 0) {
    for (const y of [2.84, raised, 5.63])
      trimBlock(out, 'stone', w, 0, w.length, y - 0.09, y + 0.05, -0.013, 0.083, colors.ochreBrick);
    for (const x of [u - 0.94, u + 0.94])
      trimBlock(out, 'stone', w, x - 0.11, x + 0.11, 1.3, 4.51, 0.031, 0.154, colors.cream);
  }
  if (lod < 2) return;
  for (const u of [2.1, 5.78, w.length - 2.1]) {
    for (let j = 0; j < 3; j++) {
      const wide = 0.83 - 0.19 * j;
      for (let i = 0; i < 4 - j; i++) {
        const x = u + (i - 1.5 + j * 0.5) * wide * 0.53;
        const y = raised + 0.27 + j * 0.38;
        trimBlock(
          out,
          'brick',
          w,
          x - wide * 0.225,
          x + wide * 0.225,
          y,
          y + 0.22,
          0.022,
          0.11 + 0.085 * j,
          mixColor(colors.warmRecess, colors.cream, (i % 3) * 0.16),
        );
      }
    }
  }
}
function approach(out, lod) {
  const wx = 0.29,
    end = halfDepth + 0.32;
  const y0 = level([wx, end]) + 0.102;
  const platform = rect(wx - 1.17, halfDepth - 0.94, wx + 1.17, end);
  const points = platform.map((q) => at(q, y0));
  face(out, 'stone', points, up, colors.floor);
  for (const w of sides(platform)) wallBody(out, w, 0, w.length, null, y0, 'stone', colors.stone);
  if (lod > 0)
    for (const z of [halfDepth - 0.5, halfDepth - 0.13, halfDepth + 0.13]) {
      beam(
        out,
        'stone',
        at([wx - 1.16, z], y0 + 0.009),
        at([wx + 1.16, z], y0 + 0.009),
        0.025,
        0.018,
        colors.darkStone,
      );
    }
}
function floor(out, lod) {
  const [x0, x1] = [-halfLength + 0.95, halfLength - 0.95],
    [z0, z1] = [-halfDepth + 0.95, halfDepth - 0.95];
  const n = [3, 6, 9, 13][lod],
    m = [2, 3, 6, 8][lod];
  const q = (a, b) => {
    const p = [mix(x0, x1, a / n), mix(z0, z1, b / m)];
    return at(p, level(p) + 0.097);
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const [a, b, c, d] = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)];
      const tint = mixColor(colors.floor, colors.stone, ((i + 2 * j) % 5) * 0.074);
      face(out, 'stone', [a, b, c], up, tint);
      face(out, 'stone', [a, c, d], up, tint);
    }
}
function staircase(out, lod) {
  const box = rect(7.56, 3.57, 9.4, 6.19);
  for (const [i, w] of sides(box).entries()) {
    if (i === 0) continue;
    weatheredWall(out, w, 0, w.length, 7.18, lod, i === 2 ? 'east' : 'south');
  }
  const pts = box.map((q) => at(q, 7.19));
  face(out, 'stone', pts, up, colors.stone);
  if (lod > 0) {
    const panelWall = wallAt([7.82, 6.201], [9.17, 6.201], 1);
    windowNiche(out, panelWall, panelWall.length * 0.5, 1.3, 2.45, 0.26, 0.43, lod);
  }
}
function build(out, lod) {
  const shell = sides(outer),
    inside = sides(inner, true);
  const capLeft = 7.12,
    capRight = 7.0;
  splitWornWall(out, shell[0], 0, shell[0].length, 1.14, capLeft, 2, lod, 'west');
  splitWornWall(out, inside[0], 0, inside[0].length, 1.15, capLeft, 2, lod, 'east');
  westInterior(out, inside[0], lod);
  southRemains(out, shell[1], lod, false);
  southRemains(out, inside[1], lod, true);
  for (const w of [shell[2], inside[2]]) {
    const cx = w.length * 0.5 - entryX;
    doorway(out, w, cx, 1.12, 0.071, 2.7, 1.32, capRight, lod, 'east');
    if (lod > 0) {
      for (const x of [cx - 1.62, cx + 1.62])
        trimBlock(out, 'stone', w, x - 0.077, x + 0.077, 0.69, 5.22, 0.006, 0.09, colors.cream);
      trimBlock(out, 'stone', w, cx - 1.69, cx + 1.69, 5.2, 5.34, 0.016, 0.107, colors.cream);
      windowNiche(out, w, cx, 4.42, 4.67, 0.32, 0.34, lod);
    }
  }
  for (const w of [shell[3], inside[3]])
    doorway(out, w, w.length * 0.48, 0.77, 0.08, 2.15, 0.99, 7.27, lod, 'north');
  // Close masonry wall heads while preserving the unroofed hall and the damaged south opening.
  for (const i of [0, 2, 3]) {
    const a = outer[i],
      b = outer[(i + 1) % 4],
      c = inner[(i + 1) % 4],
      d = inner[i];
    const y = [capLeft, 7.27, capRight, 7.27][i];
    face(
      out,
      'stone',
      [a, b, c, d].map((p) => at(p, y - 0.005)),
      up,
      colors.jagged,
    );
  }
  // Ligatures through the closed wall thickness at both restored doorways.
  for (const [i, u, r, spring, rise] of [
    [2, entryX, 1.12, 2.7, 1.32],
    [3, 0.18, 0.77, 2.15, 0.99],
  ]) {
    const a = shell[i],
      b = inside[i];
    const ctr = i === 2 ? a.length * 0.5 - u : a.length * 0.48;
    const insideCtr = i === 2 ? b.length * 0.5 - u : b.length * 0.48;
    const ps = pointsArc(ctr, r, spring, rise, [6, 10, 16, 24][lod]);
    const qs = pointsArc(insideCtr, r, spring, rise, ps.length - 1);
    for (let p = 1; p < ps.length; p++) {
      face(
        out,
        'stone',
        [a.p(...ps[p - 1]), a.p(...ps[p]), b.p(...qs[p]), b.p(...qs[p - 1])],
        down,
        colors.warmRecess,
      );
    }
    for (const s of [-1, 1]) {
      const x = ctr + s * r,
        y = insideCtr + s * r;
      face(
        out,
        'stone',
        [a.p(x, 0.068), b.p(y, 0.068), b.p(y, spring), a.p(x, spring)],
        [a.normal[2] * s, 0, -a.normal[0] * s],
        colors.stone,
      );
    }
  }
  staircase(out, lod);
  innerArches(out, lod);
  floor(out, lod);
  approach(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
