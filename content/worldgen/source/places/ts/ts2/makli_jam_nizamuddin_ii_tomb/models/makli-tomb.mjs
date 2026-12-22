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
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: surface('foundation', 'stone_sandstone_raw', 0.95),
  infill: surface('wall', 'brick', 0.97),
};
const c = palette({
  pale: 'cdb396',
  shell: 'c8a781',
  tan: 'bda085',
  buff: 'd3b08a',
  gold: 'c4a17b',
  grey: 'a09989',
  dark: '8c7660',
  shadow: '79634a',
  course: 'ab9377',
  moss: 'a4a091',
  floor: 'b3a998',
  trim: 'b49673',
  wear: 'b5a185',
  infill: 'a48d78',
  interior: 'cfb895',
});
const [lateral, inward] = site.axes;
const local = ([x, z]) => [x * lateral[0] + z * inward[0], x * lateral[1] + z * inward[1]];
const at = (q, y) => {
  const [x, z] = local(q);
  return [x, y, z];
};
const up = [0, 1, 0];
const grade = floorSampler(site.gradeGrid);
const terrain = (p) => grade(local(p));
const hw = site.dimensions[0] / 2,
  hd = site.dimensions[2] / 2;
const outer = rect(-hw, -hd, hw, hd),
  inner = rect(-4.37, -4.4, 4.37, 4.4);
const roof = site.dimensions[1];
const floor = 0.151;
const paletteMix = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

function walls(loop, inward = false) {
  const points = loop.map(local),
    sign = areaSign(points) * (inward ? -1 : 1);
  return points.map((a, i) => edge(a, points[(i + 1) % points.length], sign));
}
function cap(out, outline, height, color, opening) {
  const loop = opening ? [...outline, ...opening] : outline;
  const idx = earcut(loop.flat(), opening ? [outline.length] : []);
  for (let i = 0; i < idx.length; i += 3)
    face(
      out,
      'stone',
      idx.slice(i, i + 3).map((v) => at(loop[v], height)),
      up,
      color,
    );
}
function slab(out, loop, low, high, shade) {
  for (const w of walls(loop)) panel(out, 'stone', w, 0, w.length, low, high, 0, shade);
  cap(out, loop, high, shade);
}

const decorated = [
  [0.63, 0.1, 'diamond'],
  [1.09, 0.37, 'rosette'],
  [1.63, 0.14, 'diamond'],
  [2.1, 0.11, 'chain'],
  [2.68, 0.2, 'arch'],
  [3.51, 0.14, 'diamond'],
  [4.07, 0.58, 'scroll'],
  [4.84, 0.17, 'rosette'],
  [5.87, 0.17, 'arch'],
  [6.4, 0.31, 'rosette'],
  [7.02, 0.13, 'chain'],
  [7.65, 0.18, 'rosette'],
  [8.22, 0.12, 'diamond'],
];
function measureArc(center, base, dx, dy, lod) {
  const count = [4, 6, 8, 11][lod];
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = (Math.PI * i) / count;
    const h = i === 0 || i === count ? 0 : Math.sin(angle) * (0.78 + 0.22 * Math.sin(angle));
    return [center - dx * Math.cos(angle), base + dy * h];
  });
}
function floral(out, wall, u, y, r, offset, lod) {
  const count = lod === 3 ? 9 : 6;
  const center = wall.p(u, y, offset + 0.002);
  const points = Array.from({ length: count * 2 }, (_, i) => {
    const a = (i * Math.PI) / count,
      r0 = r * (i % 2 === 0 ? 1 : 0.54);
    return wall.p(u + r0 * Math.cos(a), y + r0 * Math.sin(a), offset + 0.002);
  });
  for (let i = 0; i < points.length; i++)
    face(
      out,
      'stone',
      [center, points[i], points[(i + 1) % points.length]],
      wall.normal,
      i % 3 === 1 ? c.trim : c.wear,
    );
}
function chain(out, w, x, y, span, h, offset, lod, kind) {
  const q = (x, y) => w.p(x, y, offset);
  if (kind === 'scroll') {
    for (const side of [-1, 1]) {
      const a = x + side * span * 0.25,
        lo = y - h * 0.28,
        hi = y + h * 0.28;
      const loop = [
        q(a - span * 0.057, lo),
        q(a + span * 0.046, lo),
        q(a + span * 0.063, hi),
        q(a - span * 0.049, hi),
      ];
      face(out, 'stone', loop, w.normal, paletteMix(c.course, c.wear, 0.3));
      const leaf = [
        q(a - span * 0.14, y - h * 0.12),
        q(a - span * 0.035, y - h * 0.06),
        q(a + span * 0.102, y + h * 0.15),
        q(a - span * 0.027, y + h * 0.11),
      ];
      face(out, 'stone', leaf, w.normal, side === 1 ? c.wear : c.course);
    }
  } else if (kind === 'diamond' || kind === 'chain') {
    face(
      out,
      'stone',
      [q(x - span * 0.44, y), q(x, y - h * 0.36), q(x + span * 0.44, y), q(x, y + h * 0.36)],
      w.normal,
      c.course,
    );
    if (lod === 3)
      face(
        out,
        'stone',
        [q(x - span * 0.24, y), q(x, y - h * 0.18), q(x + span * 0.24, y), q(x, y + h * 0.18)].map(
          ([e, h, z]) => [e + w.normal[0] * 0.003, h, z + w.normal[2] * 0.003],
        ),
        w.normal,
        c.wear,
      );
  } else if (kind === 'arch') {
    const pts = measureArc(x, y - h * 0.3, span * 0.41, h * 0.66, lod).map(([u, v]) => q(u, v));
    face(out, 'stone', pts, w.normal, c.trim);
  } else floral(out, w, x, y, Math.min(h * 0.43, span * 0.38), offset, lod);
}
function frieze(out, w, l, r, y, h, kind, lod, depth = 0.028) {
  panel(out, 'stone', w, l, r, y - h / 2, y + h / 2, depth, paletteMix(c.shell, c.pale, 0.25));
  if (lod === 0) return;
  panel(
    out,
    'stone',
    w,
    l,
    r,
    y - h / 2,
    y - h * 0.38,
    depth + 0.008,
    paletteMix(c.course, c.dark, 0.33),
  );
  panel(out, 'stone', w, l, r, y + h * 0.38, y + h / 2, depth + 0.009, c.trim);
  if (lod === 1 && h < 0.34) return;
  const pitch =
    kind === 'rosette' ? 0.64 : kind === 'chain' ? 0.39 : kind === 'scroll' ? 0.605 : 0.45;
  const count = Math.max(1, Math.round((r - l) / pitch));
  const stride = ((r - l) / count) * (lod === 1 || h < 0.18 ? 1.65 : 1);
  const n = Math.max(1, Math.ceil((r - l) / stride));
  for (let i = 0; i < n; i++)
    chain(out, w, l + ((r - l) * (i + 0.5)) / n, y, (r - l) / n, h, depth + 0.013, lod, kind);
}
function wallField(out, w, a, b, lo, hi, lod, inside = false) {
  if (b - a < 0.001 || hi - lo < 0.001) return;
  if (lod < 2) {
    panel(out, 'stone', w, a, b, lo, hi, 0, inside ? c.interior : c.shell);
    return;
  }
  const rows = Math.ceil((hi - lo) / 0.78);
  for (let j = 0; j < rows; j++) {
    const y0 = mix(lo, hi, j / rows),
      y1 = mix(lo, hi, (j + 1) / rows);
    const count = Math.max(1, Math.round((b - a) / (1.16 + 0.36 * (j % 3))));
    for (let i = 0; i < count; i++) {
      const x0 = mix(a, b, i / count),
        x1 = mix(a, b, (i + 1) / count);
      const paint = paletteMix(
        inside ? c.interior : c.shell,
        i % 4 === 2 ? c.grey : c.gold,
        ((i + 3 * j) % 9) / 30,
      );
      panel(out, 'stone', w, x0, x1, y0, y1, 0, paint);
    }
    if (j > 0) panel(out, 'stone', w, a, b, y0 - 0.012, y0 + 0.008, 0.008, c.course);
    if (lod === 3)
      for (let i = 1; i < count; i++) {
        const x = mix(a, b, i / count);
        panel(out, 'stone', w, x - 0.005, x + 0.005, y0 + 0.024, y1 - 0.024, 0.012, c.course);
      }
  }
}
function aperture(w, i) {
  const mid = w.length * 0.5;
  if (i === 0) return { u: mid + site.entrance[0], r: 0.56, h: 2.2 };
  if (i === 1) return { u: mid + 0.16, r: 0.28, h: 1.76 };
  return null;
}
function masonry(out, w, i, lod, inside = false) {
  const bottom = inside ? floor - 0.04 : -0.11;
  const top = inside ? 5.22 : roof;
  const gap = aperture(w, i);
  if (gap) {
    const { u, r, h } = gap;
    wallField(out, w, 0, u - r, bottom, top, lod, inside);
    wallField(out, w, u + r, w.length, bottom, top, lod, inside);
    wallField(out, w, u - r, u + r, h, top, lod, inside);
  } else wallField(out, w, 0, w.length, bottom, top, lod, inside);
  const schedule = inside ? decorated.filter(([y, h]) => y < 4.9 && h < 0.32) : decorated;
  for (const [y, h, kind] of schedule) {
    if (lod === 0 && h < 0.2) continue;
    if (gap && y - h / 2 < gap.h) {
      frieze(out, w, 0, gap.u - gap.r - 0.1, y, h, kind, lod);
      frieze(out, w, gap.u + gap.r + 0.1, w.length, y, h, kind, lod);
    } else frieze(out, w, 0, w.length, y, h, kind, lod);
  }
  if (i === 1 || i === 3) {
    const pos = i === 1 ? -0.73 : 0;
    if (lod > 0) {
      const cx = w.length * 0.5 + pos;
      panel(out, 'infill', w, cx - 0.62, cx - 0.12, 0.35, 1.82, 0.022, c.infill);
      if (i === 3) panel(out, 'infill', w, cx - 0.11, cx + 0.58, 0.35, 1.82, 0.022, c.infill);
      if (!inside) archPanel(out, w, cx, 3.46, 4.47, 0.48, 0.48, lod, c.dark, 0.038);
    }
  }
  if (i === 2 && !inside) {
    archPanel(out, w, w.length * 0.5, 1.92, 3.03, 0.77, 0.96, lod, c.wear, 0.041);
    if (lod > 0) archPanel(out, w, w.length * 0.5, 5.43, 6.1, 0.31, 0.39, lod, c.dark, 0.036);
  }
}
function archPanel(out, w, u, base, spring, r, h, lod, color, offset = 0.038) {
  panel(out, 'stone', w, u - r, u + r, base, spring, offset, color);
  const pts = measureArc(u, spring, r, h, lod);
  face(
    out,
    'stone',
    pts.map(([x, y]) => w.p(x, y, offset)),
    w.normal,
    color,
  );
  if (lod === 0) return;
  const curve = measureArc(u, spring, r + 0.13, h + 0.15, lod);
  for (let i = 1; i < pts.length; i++) {
    const p = [pts[i - 1], pts[i], curve[i], curve[i - 1]].map(([x, y]) =>
      w.p(x, y, offset + 0.034),
    );
    face(out, 'stone', p, w.normal, i % 3 === 1 ? c.trim : c.pale);
  }
  for (const x of [u - r - 0.067, u + r + 0.067])
    trimBlock(
      out,
      'stone',
      w,
      x - 0.066,
      x + 0.066,
      base - 0.04,
      spring,
      -0.01,
      offset + 0.065,
      c.pale,
    );
}
function passage(out, index, lod) {
  const a = walls(outer)[index],
    b = walls(inner, true)[index];
  const A = aperture(a, index),
    B = aperture(b, index);
  const r0 = A.r,
    r1 = B.r,
    ceiling = A.h;
  const q = [
    a.p(A.u - r0, ceiling, 0),
    a.p(A.u + r0, ceiling, 0),
    b.p(B.u + r1, ceiling, 0),
    b.p(B.u - r1, ceiling, 0),
  ];
  face(out, 'stone', q, [0, -1, 0], c.dark);
  for (const side of [-1, 1]) {
    const x = A.u + r0 * side,
      u = B.u + r1 * side;
    face(
      out,
      'stone',
      [a.p(x, floor), b.p(u, floor), b.p(u, ceiling), a.p(x, ceiling)],
      [side * a.normal[2], 0, -side * a.normal[0]],
      c.wear,
    );
    trimBlock(out, 'stone', a, x - 0.081, x + 0.081, floor, ceiling + 0.074, 0.005, 0.097, c.pale);
  }
  trimBlock(
    out,
    'stone',
    a,
    A.u - r0 - 0.11,
    A.u + r0 + 0.11,
    ceiling,
    ceiling + 0.14,
    0.006,
    0.125,
    c.pale,
  );
  if (lod > 0 && index === 0) {
    for (const d of [-0.65, -0.42]) {
      const y = floor + (d + 0.42) * 0.185;
      face(
        out,
        'stone',
        [
          a.p(A.u - 0.68, y, -d),
          a.p(A.u + 0.68, y, -d),
          a.p(A.u + 0.68, y, -d + 0.23),
          a.p(A.u - 0.68, y, -d + 0.23),
        ],
        up,
        c.floor,
      );
    }
  }
}
function raisedOrnament(out, w, x, y, h, span, lod) {
  const a = x - span * 0.5,
    b = x + span * 0.5,
    top = y + h;
  for (const [lo, hi, d] of [
    [y, y + 0.19, 0.51],
    [y + 0.25, y + 0.43, 0.46],
    [top - 0.23, top, 0.48],
  ])
    trimBlock(out, 'stone', w, a, b, lo, hi, 0.025, d, c.pale);
  trimBlock(out, 'stone', w, a + 0.062, b - 0.062, y + 0.18, top, 0.018, 0.264, c.gold);
  if (lod < 2) return;
  for (const t of [0, 0.2, 0.44, 0.63, 0.85, 1]) {
    const u = mix(a + 0.11, b - 0.11, t);
    trimBlock(
      out,
      'stone',
      w,
      u - 0.024,
      u + 0.024,
      y + 0.462,
      top - 0.239,
      0.201,
      0.281,
      c.course,
    );
  }
  floral(out, w, x, y + h * 0.67, span * 0.24, 0.279, lod);
}
function balcony(out, w, lod) {
  const u = w.length * 0.5 - 0.42,
    width = 4.62,
    l = u - width * 0.5,
    r = u + width * 0.5;
  for (const [a, b, near, far, col] of [
    [0.18, 0.44, 0.065, 0.53, c.gold],
    [0.44, 1.0, 0.06, 0.42, c.shell],
    [1.01, 1.35, 0.06, 0.58, c.pale],
    [2.17, 2.34, 0.06, 0.56, c.pale],
    [5.55, 5.8, 0.04, 0.89, c.pale],
    [6.14, 6.44, 0.05, 1.02, c.gold],
    [6.44, 6.55, 0.05, 1.11, c.pale],
  ]) {
    trimBlock(out, 'stone', w, l - 0.06, r + 0.07, a, b, near, far, col);
  }
  trimBlock(out, 'stone', w, l, r, 1.34, 2.18, 0.037, 0.46, c.shell);
  trimBlock(out, 'stone', w, l, r, 2.33, 5.43, 0.028, 0.36, c.gold);
  for (const sign of [-1, 1]) {
    const cx = u + sign * 1.76;
    raisedOrnament(out, w, cx, 2.46, 3.01, 0.75, lod);
    for (let i = 0; i < [4, 7, 10, 13][lod]; i++) {
      const count = [4, 7, 10, 13][lod],
        t = (i + 1) / count,
        y = 3.02 + 1.54 * t;
      const half = 0.355 * (1 - 0.7 * t);
      trimBlock(out, 'stone', w, cx - half, cx + half, y, y + 0.092, 0.35, 0.66 - 0.29 * t, c.trim);
    }
    for (const y of [4.9, 5.21]) floral(out, w, cx, y, 0.19, 0.376, lod);
  }
  archPanel(out, w, u, 2.78, 4.06, 0.84, 0.67, lod, c.dark, 0.381);
  archPanel(out, w, u, 3.11, 3.73, 0.52, 0.54, lod, c.tan, 0.418);
  if (lod > 0) {
    for (const d of [-1.15, 1.15]) raisedOrnament(out, w, u + d, 2.57, 2.58, 0.25, lod);
    for (let i = 0; i < 7; i++)
      archPanel(out, w, l + (width * (i + 0.5)) / 7, 1.35, 1.78, 0.21, 0.17, lod, c.tan, 0.47);
    for (const x of [-1.48, -0.5, 0.5, 1.48]) {
      for (let i = 0; i < 6; i++) {
        const h = 5.53 + i * 0.12;
        trimBlock(
          out,
          'stone',
          w,
          u + x - 0.225 - i * 0.012,
          u + x + 0.225 + i * 0.012,
          h,
          h + 0.12,
          0.21,
          0.46 + i * 0.1,
          c.wear,
        );
      }
    }
    frieze(out, w, l, r, 6.275, 0.18, 'rosette', lod, 1.032);
  }
  const frontY = 6.54,
    topY = 8.45;
  for (let i = 0; i < 4; i++) {
    const x = mix(l + 0.115, r - 0.115, i / 3);
    trimBlock(out, 'stone', w, x - 0.113, x + 0.113, frontY, topY, 0.83, 1.09, c.pale);
    if (lod > 0) {
      trimBlock(
        out,
        'stone',
        w,
        x - 0.187,
        x + 0.188,
        frontY + 0.03,
        frontY + 0.19,
        0.8,
        1.11,
        c.wear,
      );
    }
  }
  for (let i = 0; i < 3; i++) {
    const span = (width - 0.23) / 3,
      u0 = l + 0.115 + span * (i + 0.5);
    const curve = measureArc(u0, 7.55, span * 0.45, 0.7, lod);
    for (let j = 1; j < curve.length; j++) {
      const [a, y] = curve[j - 1],
        [b, z] = curve[j];
      face(
        out,
        'stone',
        [w.p(a, y, 1.02), w.p(b, z, 1.02), w.p(b, topY, 1.02), w.p(a, topY, 1.02)],
        w.normal,
        c.wear,
      );
    }
  }
  trimBlock(out, 'stone', w, l, r, 8.39, 8.49, 0.81, 1.12, c.pale);
  for (const side of [-1, 1]) {
    const a = side === -1 ? l : r;
    const poly = [
      w.p(a, frontY, 0.38),
      w.p(a, frontY, 1.02),
      w.p(a, topY, 1.02),
      w.p(a, topY, 0.83),
    ];
    face(out, 'stone', poly, [w.normal[2] * side, 0, -w.normal[0] * side], c.wear);
  }
}
function openRing(out, lod) {
  const n = 16,
    r1 = 3.95,
    r2 = 3.54;
  const zSquare = 4.4,
    xSquare = 4.37;
  const shape = (y) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * Math.PI * 2) / n,
        x = Math.sin(a),
        z = Math.cos(a);
      const s = Math.min(
        xSquare / Math.max(0.0001, Math.abs(x)),
        zSquare / Math.max(0.0001, Math.abs(z)),
      );
      const radius = y === 5.22 ? s : y === 6.37 ? r1 : r2;
      // Octagonal first ring retains the four diagonal squinch faces.
      const soften = y === 6.37 && i % 2 === 1 ? 0.937 : 1;
      return [x * radius * soften, z * radius * soften];
    });
  const levels = [5.22, 6.37, 6.72, 8.5],
    loops = levels.map(shape);
  for (let k = 1; k < levels.length; k++) {
    const lo = loops[k - 1],
      hi = loops[k],
      y = levels[k - 1],
      top = levels[k];
    for (let j = 0; j < n; j++) {
      const m = (j + 1) % n;
      const toward = local([-(lo[j][0] + lo[m][0]), -(lo[j][1] + lo[m][1])]);
      const points = [at(lo[j], y), at(lo[m], y), at(hi[m], top), at(hi[j], top)];
      face(
        out,
        'stone',
        points,
        [toward[0], 0, toward[1]],
        paletteMix(c.interior, c.gold, ((j + k) % 5) * 0.1),
      );
    }
  }
  const bounds = loops.at(-1);
  cap(out, outer, roof, c.wear, bounds);
  for (const w of walls(bounds, true)) {
    frieze(out, w, 0, w.length, 6.81, 0.15, 'rosette', lod);
    if (lod > 0) archPanel(out, w, w.length * 0.5, 7.05, 7.66, 0.38, 0.43, lod, c.tan, 0.051);
  }
  const innerFaces = walls(inner, true);
  for (const [i, w] of innerFaces.entries()) {
    const u = w.length * 0.5 - (i === 0 ? 0.61 : 0);
    archPanel(
      out,
      w,
      u,
      2.62,
      4.14,
      i === 0 ? 0.78 : 1.11,
      0.87,
      lod,
      i === 0 ? c.dark : c.tan,
      0.051,
    );
    if (i === 0 && lod > 0) {
      archPanel(out, w, u, 0.39, 2.88, 0.73, 0.59, lod, c.shadow, 0.071);
      for (const x of [u - 0.84, u + 0.84]) raisedOrnament(out, w, x, 0.45, 3.55, 0.24, lod);
    }
    if (lod > 1) {
      for (const x of [1.1, w.length - 1.1]) {
        archPanel(out, w, x, 3.56, 4.45, 0.46, 0.65, lod, c.tan, 0.061);
        floral(out, w, x, 4.47, 0.18, 0.093, lod);
      }
    }
  }
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [sx, sz] of corners) {
    const a = [sx * 4.376, sz * 2.72],
      b = [sx * 2.72, sz * 4.407];
    const pts = [
      [...a, 4.97],
      [...b, 4.97],
      [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, 6.17],
    ];
    face(
      out,
      'stone',
      pts.map(([x, z, y]) => at([x, z], y)),
      [...local([-sx, -sz]).slice(0, 1), 0, local([-sx, -sz])[1]],
      c.wear,
    );
    if (lod > 0)
      beamPath(
        out,
        'stone',
        [at(a, 4.95), at([sx * 3.56, sz * 3.56], 6.08), at(b, 4.95)],
        0.11,
        0.086,
        c.pale,
      );
  }
}
function base(out, lod) {
  const outerPaving = rect(-6.01, -6.64, 6.01, 6.24);
  const n = [1, 2, 3, 5][lod];
  for (let i = 0; i < 4; i++) {
    const a = outerPaving[i],
      b = outerPaving[(i + 1) % 4];
    const lower = (p) => terrain(p) - 0.16;
    for (let j = 0; j < n; j++) {
      const p = a.map((value, k) => mix(value, b[k], j / n)),
        q = a.map((value, k) => mix(value, b[k], (j + 1) / n));
      const vp = at(p, 0.085),
        vq = at(q, 0.085);
      const wall = edge(local(p), local(q), areaSign(outerPaving.map(local)));
      face(
        out,
        'stone',
        [at(p, lower(p)), at(q, lower(q)), vq, vp],
        wall.normal,
        paletteMix(c.tan, c.grey, (j % 3) * 0.14),
      );
    }
  }
  cap(out, outerPaving, 0.086, c.floor);
  cap(out, inner, floor, c.floor);
  const z = -0.43,
    x = -0.88;
  for (const [w, h, y0, y1] of [
    [1.16, 2.96, 0.152, 0.28],
    [1.04, 2.76, 0.28, 0.4],
    [0.84, 2.54, 0.4, 0.51],
    [0.67, 2.31, 0.51, 0.63],
  ]) {
    slab(out, rect(x - w / 2, z - h / 2, x + w / 2, z + h / 2), y0, y1, c.tan);
  }
  face(
    out,
    'stone',
    [
      at([x - 0.335, z - 1.155], 0.63),
      at([x, z - 1.155], 0.83),
      at([x, z + 1.155], 0.83),
      at([x - 0.335, z + 1.155], 0.63),
    ],
    up,
    c.wear,
  );
  face(
    out,
    'stone',
    [
      at([x, z - 1.155], 0.83),
      at([x + 0.335, z - 1.155], 0.63),
      at([x + 0.335, z + 1.155], 0.63),
      at([x, z + 1.155], 0.83),
    ],
    up,
    c.shell,
  );
  for (const end of [-1, 1])
    face(
      out,
      'stone',
      [
        at([x - 0.335, z + end * 1.155], 0.63),
        at([x + 0.335, z + end * 1.155], 0.63),
        at([x, z + end * 1.155], 0.83),
      ],
      [0, 0, end],
      c.wear,
    );
}
function build(out, lod) {
  base(out, lod);
  for (const [i, w] of walls(outer).entries()) {
    masonry(out, w, i, lod);
    for (const y of [0.19, 0.4, 8.38]) {
      const gap = aperture(w, i);
      if (gap && y < gap.h) {
        trimBlock(out, 'stone', w, 0, gap.u - gap.r, y - 0.08, y + 0.064, 0.006, 0.125, c.wear);
        trimBlock(
          out,
          'stone',
          w,
          gap.u + gap.r,
          w.length,
          y - 0.08,
          y + 0.064,
          0.006,
          0.125,
          c.wear,
        );
      } else trimBlock(out, 'stone', w, 0, w.length, y - 0.08, y + 0.064, 0.006, 0.125, c.wear);
    }
  }
  for (const [i, w] of walls(inner, true).entries()) masonry(out, w, i, lod, true);
  for (const i of [0, 1]) passage(out, i, lod);
  balcony(out, walls(outer)[0], lod);
  openRing(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
