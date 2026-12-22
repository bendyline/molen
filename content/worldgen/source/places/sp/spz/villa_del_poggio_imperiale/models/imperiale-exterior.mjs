import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  arch,
  areaSign,
  closed,
  edge,
  face,
  floorSampler,
  mix,
  palette,
  panel,
  rect,
  ring,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.93),
  stone: surface('foundation', 'stone_sandstone_raw', 0.94),
  roof: surface('roof', 'tile_ceramic', 0.91),
  window: surface('window', 'window_grid', 0.7),
  timber: surface('door', 'wood_plain', 0.89),
  metal: surface('trim', 'metal_painted', 0.8),
};
const colors = palette({
  ochre: 'c29b60',
  ochreWing: 'bd965d',
  warmShade: 'a98756',
  court: 'e1c996',
  courtShade: 'c7ad81',
  paleStone: 'cfc6ad',
  ivory: 'e4dbc1',
  base: '88766a',
  rust: '9d8167',
  rustLight: 'ac9176',
  mortar: '706152',
  paver: 'b4aea1',
  tile: 'a5735c',
  tileWarm: 'ac7660',
  tileCool: '826558',
  seam: '93634e',
  gray: '81867e',
  glass: '626e70',
  shutter: '8f968a',
  wood: '705444',
  iron: '6f766e',
  clock: 'ede6d4',
  vault: 'bdb09a',
  vaultRib: 'c8bba4',
});
const up = [0, 1, 0];
const [east, south] = site.axes;
const local = ([x, z]) => [x * east[0] + z * south[0], x * east[1] + z * south[1]];
const pos = (p, y) => {
  const [x, z] = local(p);
  return [x, y, z];
};
const grade = floorSampler(site.gradeGrid);
const floor = (p) => grade(local(p));
const ground = ([x, , z]) => grade([x, z]);
const outer = site.frameOuter;
const [eastCourt, middleCourt, westCourt] = site.frameCourts;
const courts = [eastCourt, middleCourt, westCourt];
const width = site.frontLength * 0.5;
const lowEave = 16.17;
const wingEave = 8.57;
const centralTop = 20.82;
const ceiling = 7.07;
const lowFront = -0.12;
const openings = [-8.76, -4.38, 0, 4.38, 8.76];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const at = (w, u) => ground(w.p(u, 0));

function walls(loop, inward = false) {
  const sign = areaSign(loop) * (inward ? -1 : 1);
  return loop.map((a, i) => edge(local(a), local(loop[(i + 1) % loop.length]), sign));
}
const facade = (x, z, a, b) => edge(local([x, z]), local([a, b]), 1);
const quad = (out, slot, pts, normal, color) => face(out, slot, pts, normal, color);

function body(out, w, top, paint, lod, low = null) {
  const steps = lod === 0 ? 1 : Math.ceil(w.length / 6.25);
  for (let i = 0; i < steps; i++) {
    const a = (w.length * i) / steps,
      b = (w.length * (i + 1)) / steps;
    const y0 = low ?? at(w, a) - 0.22,
      y1 = low ?? at(w, b) - 0.22;
    quad(
      out,
      'wall',
      [w.p(a, y0), w.p(b, y1), w.p(b, top), w.p(a, top)],
      w.normal,
      tint(paint, colors.court, (i % 3) * 0.037),
    );
    if (low === null) {
      quad(
        out,
        'stone',
        [w.p(a, y0, 0.022), w.p(b, y1, 0.022), w.p(b, y1 + 0.78, 0.022), w.p(a, y0 + 0.78, 0.022)],
        w.normal,
        colors.base,
      );
    }
  }
}
function windows(out, w, u, base, h, wide, lod, glazed = false) {
  const l = u - wide * 0.5,
    r = u + wide * 0.5;
  panel(
    out,
    glazed ? 'window' : 'timber',
    w,
    l,
    r,
    base,
    base + h,
    0.042,
    glazed ? colors.glass : colors.shutter,
  );
  if (lod === 0) return;
  if (lod === 1) {
    panel(
      out,
      'stone',
      w,
      l - 0.075,
      r + 0.075,
      base - 0.07,
      base + h + 0.085,
      0.027,
      colors.paleStone,
    );
    return;
  }
  panel(out, 'stone', w, l - 0.145, r + 0.145, base - 0.111, base - 0.003, 0.082, colors.paleStone);
  panel(out, 'stone', w, l - 0.132, r + 0.132, base + h, base + h + 0.132, 0.087, colors.paleStone);
  for (const x of [l, r])
    panel(out, 'stone', w, x - 0.052, x + 0.052, base, base + h, 0.082, colors.paleStone);
  if (lod < 2) return;
  panel(out, 'timber', w, u - 0.036, u + 0.036, base + 0.02, base + h - 0.02, 0.074, colors.wood);
  const bars = glazed ? 3 : 5;
  for (let k = 1; k < bars; k++) {
    const y = base + (h * k) / bars;
    panel(
      out,
      'timber',
      w,
      l + 0.035,
      r - 0.035,
      y - 0.018,
      y + 0.018,
      0.076,
      glazed ? colors.paleStone : colors.gray,
    );
  }
}
function buildingFace(out, w, eave, paint, lod, options = {}) {
  body(out, w, eave, paint, lod);
  if (w.length < 8.2 || (lod === 0 && !options.arrival)) return;
  const n = Math.max(1, Math.round(w.length / (options.court ? 4.8 : 5.25)));
  for (let i = 0; i < n; i++) {
    const u = (w.length * (i + 0.5)) / n;
    const baseline = options.low
      ? Math.max(2.84, at(w, u) + 1.15)
      : Math.max(1.92, at(w, u) + 1.16);
    windows(out, w, u, baseline, 3.05, 1.62, lod, options.court || i % 5 === 0);
    windows(out, w, u, 8.78, 3.9, 1.61, lod, i % 4 === 0);
    if (lod > 1 || options.arrival) windows(out, w, u, 14.03, 0.77, 1.3, lod === 1 ? 0 : 1, true);
  }
  if (lod > 0) {
    for (const [base, hi] of [
      [7.09, 7.41],
      [15.72, 16.09],
    ])
      trimBlock(out, 'stone', w, 0, w.length, base, hi, 0.005, 0.17, colors.paleStone);
    if (lod > 1)
      for (let i = 1; i < Math.floor(w.length / 0.68); i++) {
        const u = i * 0.68;
        panel(out, 'stone', w, u - 0.105, u + 0.105, 15.66, 15.79, 0.083, colors.base);
      }
  }
}
function planeRoof(out, pts, y, slot, color) {
  const triangles = earcut(pts.flat());
  for (let i = 0; i < triangles.length; i += 3)
    quad(
      out,
      slot,
      triangles.slice(i, i + 3).map((k) => pos(pts[k], y)),
      up,
      color,
    );
}
function slab(out, loop, y0, y1, slot, color) {
  for (const w of walls(loop)) panel(out, slot, w, 0, w.length, y0, y1, 0, color);
  planeRoof(out, loop, y1, slot, color);
}
function hip(out, loop, y, rise, lod) {
  const side = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const [a, b, p, q] =
    side(loop[0], loop[1]) > side(loop[1], loop[2]) ? [...loop.slice(1), loop[0]] : loop;
  const midpoint = (a, b) => a.map((v, i) => 0.5 * (v + b[i]));
  const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const n = midpoint(a, b),
    s = midpoint(p, q);
  const r1 = lerp(n, s, 0.195),
    r2 = lerp(n, s, 0.805);
  for (const pts of [
    [a, b, r1],
    [b, p, r2, r1],
    [p, q, r2],
    [q, a, r1, r2],
  ]) {
    quad(
      out,
      'roof',
      pts.map((p) => pos(p, y + (p === r1 || p === r2 ? rise : 0))),
      up,
      pts.length === 4 ? colors.tile : colors.tileCool,
    );
  }
  if (lod > 1)
    beam(
      out,
      'roof',
      pos(r1, y + rise + 0.043),
      pos(r2, y + rise + 0.043),
      0.145,
      0.105,
      colors.seam,
    );
}
function clean(poly) {
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
  return poly.filter((p, i) => !same(p, poly[(i + poly.length - 1) % poly.length]));
}
function clip(poly, axis, limit, sign) {
  const result = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    const da = (a[axis] - limit) * sign,
      db = (b[axis] - limit) * sign;
    if (da >= 0) result.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const t = da / (da - db);
      result.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]);
    }
  }
  return clean(result);
}
function dist(p, a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz)),
  );
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
}
const mainOutline = [outer[1], ...outer.slice(2, 13), outer[16], outer[17], outer[20], outer[21]];
const boundaries = [mainOutline, ...courts];
const roofPoints = boundaries.flat();
const holeStarts = [
  mainOutline.length,
  mainOutline.length + eastCourt.length,
  mainOutline.length + eastCourt.length + middleCourt.length,
];
const roofTriangles = earcut(roofPoints.flat(), holeStarts);
const edges = boundaries.flatMap((loop) =>
  closed(loop)
    .slice(1)
    .map((p, i) => [p, loop[i]]),
);
const roofHeight = (p) =>
  lowEave - 0.014 + 0.26 * Math.min(14.3, ...edges.map(([a, b]) => dist(p, a, b)));

function mainRoof(out, lod) {
  const n = [23.0, 10.6, 4.35, 3.2][lod];
  for (let i = 0; i < roofTriangles.length; i += 3) {
    const tri = roofTriangles.slice(i, i + 3).map((index) => roofPoints[index]);
    const x0 = Math.floor(Math.min(...tri.map((p) => p[0])) / n),
      x1 = Math.ceil(Math.max(...tri.map((p) => p[0])) / n);
    const z0 = Math.floor(Math.min(...tri.map((p) => p[1])) / n),
      z1 = Math.ceil(Math.max(...tri.map((p) => p[1])) / n);
    for (let x = x0; x < x1; x++)
      for (let z = z0; z < z1; z++) {
        const poly = clip(
          clip(clip(clip(tri, 0, x * n, 1), 0, (x + 1) * n, -1), 1, z * n, 1),
          1,
          (z + 1) * n,
          -1,
        );
        if (poly.length < 3) continue;
        const shade = (Math.abs(z * 17 + x * 23) % 7) / 22;
        for (let j = 1; j < poly.length - 1; j++) {
          const [a, b, c] = [poly[0], poly[j], poly[j + 1]];
          if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 1e-6)
            continue;
          quad(
            out,
            'roof',
            [a, b, c].map((p) => pos(p, roofHeight(p))),
            up,
            tint(colors.tile, colors.tileCool, shade),
          );
        }
      }
  }
  if (lod > 0)
    for (const [x, z] of [
      [-43, 27],
      [-44, 46],
      [-28, 55],
      [-6, 32],
      [7, 43],
      [29, 16],
      [52, 19],
      [52, 52],
      [27, 53],
    ]) {
      const y = roofHeight([x, z]);
      slab(
        out,
        rect(x - 0.42, z - 0.37, x + 0.42, z + 0.37),
        y - 0.3,
        y + 1.35,
        'stone',
        colors.base,
      );
      slab(
        out,
        rect(x - 0.49, z - 0.43, x + 0.49, z + 0.43),
        y + 1.35,
        y + 1.54,
        'roof',
        colors.seam,
      );
    }
}
function openingArch(out, w, cx, bottom, spring, top, radius, rise, thickness, lod, cover = true) {
  const n = [4, 6, 10, 16][lod];
  const angle = (i) => (Math.PI * i) / n;
  const p = (i) => [cx - radius * Math.cos(angle(i)), spring + rise * Math.sin(angle(i))];
  for (let i = 0; i < n; i++) {
    const [a, y] = p(i),
      [b, h] = p(i + 1);
    if (cover) {
      quad(
        out,
        'stone',
        [w.p(a, y, 0.005), w.p(b, h, 0.005), w.p(b, top, 0.005), w.p(a, top, 0.005)],
        w.normal,
        colors.rust,
      );
      if (lod > 1)
        quad(
          out,
          'stone',
          [
            w.p(a, y, -thickness),
            w.p(b, h, -thickness),
            w.p(b, top, -thickness),
            w.p(a, top, -thickness),
          ],
          w.normal.map((value) => -value),
          colors.vault,
        );
    }
    if (lod > 0)
      face(
        out,
        'stone',
        [w.p(a, y), w.p(b, h), w.p(b, h, -thickness), w.p(a, y, -thickness)],
        [0, -1, 0],
        colors.base,
      );
    if (lod > 0) {
      const q = (i) =>
        w.p(
          cx - (radius + 0.26) * Math.cos(angle(i)),
          spring + (rise + 0.28) * Math.sin(angle(i)),
          0.057,
        );
      quad(
        out,
        'stone',
        [w.p(a, y, 0.057), w.p(b, h, 0.057), q(i + 1), q(i)],
        w.normal,
        i % 3 === 1 ? colors.rustLight : colors.rust,
      );
    }
  }
  for (const [u, sign] of [
    [cx - radius, 1],
    [cx + radius, -1],
  ]) {
    face(
      out,
      'stone',
      [w.p(u, bottom), w.p(u, spring), w.p(u, spring, -thickness), w.p(u, bottom, -thickness)],
      [sign * w.normal[2], 0, -sign * w.normal[0]],
      colors.base,
    );
  }
}
function solidPier(out, w, l, r, bottom, top, thickness, lod) {
  const y0 = Math.min(bottom, at(w, l), at(w, r)) - 0.24;
  trimBlock(out, 'stone', w, l, r, y0, top, -thickness, 0.004, colors.rust);
  if (lod > 1)
    quad(
      out,
      'stone',
      [
        w.p(l, y0, -thickness),
        w.p(r, y0, -thickness),
        w.p(r, top, -thickness),
        w.p(l, top, -thickness),
      ],
      w.normal.map((value) => -value),
      colors.vault,
    );
  if (lod > 1)
    for (let j = 1; j < Math.ceil((top - y0) / 0.39); j++) {
      const y = top - j * 0.39;
      panel(out, 'stone', w, l + 0.006, r - 0.006, y, y + 0.023, 0.024, colors.mortar);
    }
}
function arcade(out, w, centers, radius, bottom, spring, top, thickness, lod) {
  let last = 0;
  for (const u of centers) {
    solidPier(out, w, last, u - radius, bottom, top, thickness, lod);
    openingArch(out, w, u, bottom, spring, top, radius, radius * 0.93, thickness, lod);
    last = u + radius;
  }
  solidPier(out, w, last, w.length, bottom, top, thickness, lod);
}
function paved(out, loop, raise, lod) {
  const triangles = earcut(loop.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3).map((j) => loop[j]);
    const n = [1, 2, 4, 6][lod];
    const p = (u, v) => {
      const q = a.map((e, k) => e + ((b[k] - e) * u) / n + ((c[k] - e) * v) / n);
      return pos(q, floor(q) + raise);
    };
    for (let u = 0; u < n; u++)
      for (let v = 0; v < n - u; v++) {
        quad(out, 'stone', [p(u, v), p(u + 1, v), p(u, v + 1)], up, colors.paver);
        if (u + v < n - 1)
          quad(out, 'stone', [p(u + 1, v), p(u + 1, v + 1), p(u, v + 1)], up, colors.paver);
      }
  }
}
function vault(out, span, lod) {
  if (lod === 0) return;
  const segments = [4, 7, 12, 16][lod];
  const archPoint = (x, t, drop = 0) =>
    pos([x, 4.0 - 3.07 * Math.cos(t * Math.PI)], 4.31 + 2.71 * Math.sin(t * Math.PI) - drop);
  const l = -span + 0.1,
    r = span - 0.1;
  for (let j = 0; j < segments; j++) {
    const a = j / segments,
      b = (j + 1) / segments;
    quad(
      out,
      'stone',
      [archPoint(l, a), archPoint(r, a), archPoint(r, b), archPoint(l, b)],
      [0, -1, 0],
      tint(colors.vault, colors.paleStone, (j % 3) * 0.07),
    );
  }
  if (lod < 2) return;
  for (const x of [-14, -10.94, -6.57, -2.19, 2.19, 6.57, 10.94, 14]) {
    const profile = Array.from({ length: segments + 1 }, (_, i) =>
      archPoint(x, i / segments, 0.048),
    );
    beamPath(out, 'stone', profile, 0.11, 0.072, colors.vaultRib);
  }
  const bays = [-14, -10.94, -6.57, -2.19, 2.19, 6.57, 10.94, 14];
  for (const t of [0.17, 0.36, 0.64, 0.83])
    beam(
      out,
      'stone',
      archPoint(l, t, 0.045),
      archPoint(r, t, 0.045),
      0.089,
      0.072,
      colors.vaultRib,
    );
  if (lod === 2) return;
  for (let i = 1; i < bays.length; i++) {
    const l = bays[i - 1],
      r = bays[i];
    const points = Array.from({ length: 9 }, (_, j) =>
      archPoint(mix(l, r, j / 8), 0.17 + (0.66 * j) / 8, 0.079),
    );
    const cross = Array.from({ length: 9 }, (_, j) =>
      archPoint(mix(l, r, j / 8), 0.83 - (0.66 * j) / 8, 0.079),
    );
    beamPath(out, 'stone', points, 0.094, 0.085, colors.vaultRib);
    beamPath(out, 'stone', cross, 0.094, 0.085, colors.vaultRib);
  }
}
function clock(out, w, lod) {
  const cx = w.length * 0.5,
    cy = 19.56,
    n = [10, 18, 24, 32][lod];
  const ringPts = (r, depth) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return w.p(cx + Math.cos(a) * r, cy + Math.sin(a) * r, depth);
    });
  quad(out, 'stone', ringPts(1.31, 0.134), w.normal, colors.ivory);
  quad(out, 'stone', ringPts(1.12, 0.182), w.normal, colors.clock);
  if (lod === 0) return;
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = cx + sign * (1.31 + i * 0.56),
        y = cy + 0.25 - i * 0.075;
      quad(
        out,
        'stone',
        [
          w.p(x - 0.54, y - 0.4, 0.178),
          w.p(x + 0.47, y - 0.39, 0.178),
          w.p(x + 0.61, y + 0.21, 0.178),
          w.p(x, y + 0.37, 0.178),
        ],
        w.normal,
        tint(colors.paleStone, colors.ivory, (i % 3) * 0.29),
      );
    }
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6,
      x = cx + 0.94 * Math.cos(a),
      y = cy + 0.94 * Math.sin(a);
    panel(out, 'metal', w, x - 0.032, x + 0.032, y - 0.052, y + 0.052, 0.212, colors.gray);
  }
  beam(out, 'metal', w.p(cx, cy, 0.24), w.p(cx + 0.09, cy + 0.64, 0.24), 0.062, 0.05, colors.iron);
  beam(out, 'metal', w.p(cx, cy, 0.24), w.p(cx - 0.41, cy + 0.12, 0.24), 0.069, 0.05, colors.iron);
}
function centralPortico(out, lod) {
  const w = facade(-width, 0, width, 0);
  const back = facade(width, 7.88, -width, 7.88);
  const left = facade(-width, 7.88, -width, 0),
    right = facade(width, 0, width, 7.88);
  const centers = openings.map((x) => x + width);
  arcade(out, w, centers, 1.69, lowFront, 3.15, ceiling, 1.02, lod);
  vault(out, width, lod);
  for (const side of [left, right]) {
    arcade(out, side, [side.length * 0.5], 1.71, lowFront, 3.15, ceiling, 1.0, lod);
    body(out, side, 17.7, colors.ochre, lod, ceiling);
  }
  body(out, back, 20.25, colors.ochre, lod, 7.01);
  for (const [i, u] of centers.entries()) {
    const colorsForArch = {
      inner: i === 2 ? colors.wood : colors.glass,
      trim: colors.paleStone,
      width: 0.13,
    };
    if (i === 2) {
      const low = back.length * 0.5 - 1.76,
        high = back.length * 0.5 + 1.76;
      solidPier(out, back, 0, low, 0, ceiling, 0.43, lod);
      solidPier(out, back, high, back.length, 0, ceiling, 0.43, lod);
      openingArch(out, back, back.length * 0.5, 0.13, 3.3, ceiling, 1.76, 1.5, 0.48, lod);
    }
    arch(out, w, u, 8.82, 13.79, 1.53, 1.06, 0.032, lod, colorsForArch, {
      inner: 'window',
      trim: 'stone',
      outer: 'stone',
    });
    if (lod > 0) {
      for (const d of [-0.61, 0, 0.61])
        panel(out, 'timber', w, u + d - 0.027, u + d + 0.027, 8.91, 14.21, 0.072, colors.wood);
      for (const y of [10.08, 11.22, 12.41, 13.76])
        panel(out, 'timber', w, u - 1.5, u + 1.5, y - 0.025, y + 0.025, 0.074, colors.wood);
    }
  }
  body(out, w, 17.44, colors.ochre, lod, ceiling);
  for (const x of [-12.71, 12.71]) windows(out, w, x + width, 9.02, 3.8, 1.55, lod);
  const columnY = [
    [8.05, 0.64],
    [8.27, 0.64],
    [8.35, 0.47],
    [14.68, 0.39],
    [14.92, 0.51],
    [15.07, 0.56],
    [15.35, 0.54],
  ];
  for (const x of [-10.99, -6.59, -2.19, 2.19, 6.59, 10.99]) {
    const p = local([x, -0.17]);
    ring(
      out,
      'stone',
      p,
      lod === 0
        ? [columnY[0], columnY[3]]
        : lod === 1
          ? [columnY[0], columnY[2], columnY[3], columnY[6]]
          : columnY,
      [4, 6, 11, 14][lod],
      colors.paleStone,
    );
    if (lod > 1) {
      const cap = w.p(x + width, 15.041, 0.287);
      beam(
        out,
        'stone',
        [cap[0] - 0.46, cap[1], cap[2]],
        [cap[0] + 0.46, cap[1], cap[2]],
        0.23,
        0.21,
        colors.ivory,
      );
    }
  }
  for (const [lo, hi, d] of [
    [6.95, 7.45, 0.33],
    [7.56, 7.74, 0.27],
    [8.04, 8.2, 0.35],
    [15.39, 15.71, 0.29],
    [17.13, 17.55, 0.32],
  ]) {
    trimBlock(out, 'stone', w, 0, w.length, lo, hi, -0.064, d, colors.paleStone);
  }
  const p = [w.p(0, 17.52), w.p(w.length, 17.52), w.p(w.length * 0.5, 22.08)];
  quad(out, 'wall', p, w.normal, colors.ochre);
  beamPath(
    out,
    'stone',
    p.map(([x, y, z]) => [x + w.normal[0] * 0.09, y, z + w.normal[2] * 0.09]),
    0.31,
    0.28,
    colors.base,
  );
  clock(out, w, lod);
  quad(
    out,
    'roof',
    [pos([-width, 0], 17.7), pos([0, 0], 22.18), pos([0, 7.88], 22.18), pos([-width, 7.88], 17.7)],
    up,
    colors.tileCool,
  );
  quad(
    out,
    'roof',
    [pos([0, 0], 22.18), pos([width, 0], 17.7), pos([width, 7.88], 17.7), pos([0, 7.88], 22.18)],
    up,
    colors.tile,
  );
  paved(out, rect(-width + 0.06, 0.02, width - 0.06, 7.8), 0.061, lod);
}
function wingPortico(out, loop, lod, innerEdge) {
  for (const [i, w] of walls(loop).entries()) {
    if (i === 0 || (i === innerEdge && lod > 0)) {
      const count = i === 0 ? 3 : lod === 1 ? 5 : 7;
      const centers = Array.from({ length: count }, (_, j) => (w.length * (j + 0.5)) / count);
      const r = Math.min(1.61, (w.length / count) * 0.382);
      const baseline = at(w, w.length * 0.5) + 0.08;
      arcade(out, w, centers, r, baseline, 4.9, wingEave, 1.02, lod);
    } else body(out, w, wingEave, colors.ochreWing, lod);
    if (lod > 0)
      trimBlock(
        out,
        'stone',
        w,
        0,
        w.length,
        wingEave - 0.39,
        wingEave + 0.04,
        -0.02,
        0.16,
        colors.paleStone,
      );
  }
  hip(out, loop, wingEave, 2.17, lod);
}
function build(out, lod) {
  for (const [i, w] of walls(outer).entries()) {
    if ([0, 1, 12, 13, 14, 15, 17, 18, 19, 21, 22, 23].includes(i)) continue;
    buildingFace(out, w, lowEave, i === 16 || i === 20 ? colors.ochre : colors.ochreWing, lod, {
      low: i < 5,
      arrival: i === 16 || i === 20,
    });
  }
  for (const [a, b] of [
    [outer[1], outer[21]],
    [outer[16], outer[12]],
  ]) {
    const w = edge(local(a), local(b), 1);
    body(out, w, lowEave, colors.ochreWing, lod, wingEave - 0.06);
  }
  const west = [outer[0], outer[22], outer[21], outer[1]];
  const eastWing = [outer[15], outer[13], outer[12], outer[16]];
  wingPortico(out, west, lod, 1);
  wingPortico(out, eastWing, lod, 3);
  for (const [i, court] of courts.entries()) {
    for (const w of walls(court, true))
      buildingFace(
        out,
        w,
        lowEave,
        i === 1 ? colors.court : colors.courtShade,
        lod === 1 ? 0 : lod,
        { court: true },
      );
    if (i === 1 || i === 2) paved(out, court, 0.051, lod);
  }
  mainRoof(out, lod);
  centralPortico(out, lod);
  const attic = rect(-22.1, 7.72, 22.17, 15.36);
  for (const w of walls(attic)) body(out, w, centralTop, colors.ochre, lod, lowEave - 0.16);
  hip(out, attic, centralTop, 1.09, lod);
  const rearCentroid = rect(-10.12, 48.27, 10.34, 59.8);
  for (const w of walls(rearCentroid)) body(out, w, 19.13, colors.ochreWing, lod, lowEave - 0.12);
  hip(out, rearCentroid, 19.13, 2.68, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
