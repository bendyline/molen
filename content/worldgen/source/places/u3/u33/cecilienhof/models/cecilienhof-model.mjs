import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.96 },
  ground: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'cecilienhof-leaded-window',
    roughness: 0.54,
    metallic: 0.03,
  },
};
const C = {
  sandstone: rgb('c7ad88'),
  courtBrick: rgb('b78a70'),
  foot: rgb('a99378'),
  cream: rgb('dfccb0'),
  creamLight: rgb('e5d5b6'),
  limeShade: rgb('d4b994'),
  oak: rgb('5b4a37'),
  edge: rgb('705743'),
  brown: rgb('886249'),
  clay: rgb('a97256'),
  red: rgb('a45d4e'),
  sheen: rgb('bd876f'),
  soot: rgb('584d46'),
  pane: rgb('76858a'),
  palePane: rgb('8b9c9e'),
  darkPane: rgb('5e6868'),
  sand: rgb('b8a78a'),
  lawn: rgb('838c5d'),
  leaf: rgb('6f7e4d'),
  flower: rgb('a95449'),
  white: rgb('e2d8bb'),
};
const colors = [rgb('a26b55'), rgb('b07d58'), rgb('9b6653')];
const ref = 'palette:#ffffff';
const F = facade([0, 0], site.siteAxis);
const P = F.P;
const xz = (u, v) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const uv = ([x, z]) => [x * F.along[0] + z * F.along[1], x * F.normal[0] + z * F.normal[1]];
const point = (p, y) => [p[0], y, p[1]];
const cross = (u, y, v) => P(u, y, v);
const lerp = (a, b, t) => a + (b - a) * t;
const faceLoop = (r) => r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
const levelBase = 3.76;
const eaveBase = 5.05;
const span = (a, b, n) => Array.from({ length: n }, (_, i) => lerp(a, b, (i + 0.5) / n));
const boundaryEdges = [site.outline, ...site.courtyards.map((court) => court.ring)].flatMap(
  (ring) => ring.map((p, i) => [p, ring[(i + 1) % ring.length]]),
);

function atBoundary(a, b) {
  const x = (a[0] + b[0]) * 0.5,
    z = (a[1] + b[1]) * 0.5;
  return boundaryEdges.some(([p, q]) => {
    const u = q[0] - p[0],
      v = q[1] - p[1],
      s = x - p[0],
      t = z - p[1];
    const projection = s * u + t * v;
    return (
      projection >= -0.004 &&
      projection <= u * u + v * v + 0.004 &&
      Math.abs(s * v - t * u) < 0.004 * Math.hypot(u, v)
    );
  });
}

function cap(out, slot, r, holes, h, color) {
  const y = typeof h === 'function' ? h : () => h;
  if (!out.addCap(slot, ref, r, holes, y, [0, 1, 0], (p) => p, color))
    throw Error('Cecilienhof cap triangulation failed');
}

function roofSection(out, panel, level) {
  const [outer, ...holes] = panel.loops;
  const heights = new Map(panel.loops.flat().map(([x, z, h]) => [x + ',' + z, h]));
  const lift = ([x, z]) => heights.get(x + ',' + z);
  const rings = [outer, ...holes].map((r) => r.map((p) => p.slice(0, 2)));
  cap(out, 'roof', rings[0], rings.slice(1), lift, colors[panel.tint]);
  for (const [i, a] of rings.entries()) {
    const r = outwardRing(a);
    if (i > 0) r.reverse();
    for (let j = 0; j < r.length; j++) {
      const p = r[j],
        q = r[(j + 1) % r.length];
      const y = lift(p),
        y2 = lift(q);
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.001) continue;
      if (level === 0 && Math.min(y, y2) < 12.8 && !atBoundary(p, q)) continue;
      // The skyline drops the wall slivers under short eave jogs.
      if (level === 0 && Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.5) continue;
      quad4(
        out,
        'plaster',
        point(p, eaveBase),
        point(q, eaveBase),
        point(q, y2 - 0.018),
        point(p, y - 0.018),
        C.cream,
      );
    }
  }
}

function window(out, f, u, y, w, h, d, level, style = {}) {
  const p = f.P,
    b = w / 2;
  const col = style.tint ?? (style.recess ? C.darkPane : C.pane);
  quad4(out, 'glass', p(u - b, y, d), p(u + b, y, d), p(u + b, y + h, d), p(u - b, y + h, d), col);
  if (level < 2) return;
  const t = style.large ? 0.126 : 0.074,
    depth = d + 0.057;
  const mullions = style.mullions ?? (style.large ? 5 : 1);
  const transoms = style.transoms ?? (style.large ? 7 : 1);
  const horizontal = (h1) =>
    quad4(
      out,
      'timber',
      p(u - b - t, h1 - t * 0.5, depth),
      p(u + b + t, h1 - t * 0.5, depth),
      p(u + b + t, h1 + t * 0.5, depth),
      p(u - b - t, h1 + t * 0.5, depth),
      C.edge,
    );
  const vertical = (u1) =>
    quad4(
      out,
      'timber',
      p(u1 - t * 0.5, y, depth),
      p(u1 + t * 0.5, y, depth),
      p(u1 + t * 0.5, y + h, depth),
      p(u1 - t * 0.5, y + h, depth),
      C.edge,
    );
  for (let j = 0; j <= mullions + 1; j++) vertical(u - b + (w * j) / (mullions + 1));
  for (let j = 0; j <= transoms + 1; j++) horizontal(y + (h * j) / (transoms + 1));
  if (level === 3)
    fbox(
      out,
      'stone',
      f,
      u - b - 0.15,
      u + b + 0.15,
      y - 0.11,
      y - 0.015,
      d - 0.02,
      d + 0.18,
      C.sandstone,
    );
}

function timberLine(out, f, a, b, d, width, level, color = C.oak) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.05) return;
  if (level === 3 && width > 0.19) {
    beam(out, 'timber', f.P(a[0], a[1], d), f.P(b[0], b[1], d), width, 0.085, color);
    return;
  }
  const x = (-(b[1] - a[1]) * width) / (2 * L),
    y = ((b[0] - a[0]) * width) / (2 * L);
  const p = f.P;
  quad4(
    out,
    'timber',
    p(a[0] - x, a[1] - y, d),
    p(b[0] - x, b[1] - y, d),
    p(b[0] + x, b[1] + y, d),
    p(a[0] + x, a[1] + y, d),
    color,
  );
}

const faceLocal = (a, b, offset) => {
  const f = facade(xz(a, offset), site.siteAxis);
  return { ...f, length: b - a };
};
const eastLocal = (a, b, offset) => {
  const f = facade(xz(offset, b), [-F.normal[0], -F.normal[1]]);
  return { ...f, length: b - a };
};
const northLocal = (a, b, offset) => {
  const f = facade(xz(b, offset), [-F.along[0], -F.along[1]]);
  return { ...f, length: b - a };
};

function bracedGable(out, f, lo, hi, base, peak, detail, small = false) {
  const p = f.P,
    L = hi - lo,
    mid = (hi + lo) / 2,
    d = 0.074;
  const top = (u) => peak - ((peak - base) * Math.abs(u - mid)) / (L / 2);
  tri(
    out,
    'plaster',
    p(lo, base, d - 0.02),
    p(hi, base, d - 0.02),
    p(mid, peak, d - 0.02),
    C.creamLight,
  );
  timberLine(out, f, [lo, base], [mid, peak], d + 0.047, 0.227, detail);
  timberLine(out, f, [mid, peak], [hi, base], d + 0.047, 0.227, detail);
  timberLine(out, f, [lo, base], [hi, base], d + 0.095, 0.19, detail);
  if (detail < 1) return;
  const sill = base + (peak - base) * 0.16,
    transom = base + (peak - base) * 0.38;
  const width = L * (small ? 0.28 : 0.36);
  window(out, f, mid, sill, width, transom - sill, d + 0.107, detail, {
    tint: C.darkPane,
    mullions: small ? 2 : 4,
    transoms: 0,
  });
  const tie = base + (peak - base) * 0.64,
    bay = L * 0.166;
  for (const entry of [
    [lo + L * 0.061, mid - width * 0.5 - 0.09],
    [mid + width * 0.5 + 0.09, hi - L * 0.061],
  ]) {
    const [a, b] = entry;
    const t = detail < 2 ? 2 : 4;
    for (let i = 0; i <= t; i++) {
      const u = lerp(a, b, i / t),
        y = top(u) - 0.19;
      if (y <= base) continue;
      timberLine(out, f, [u, base], [u, y], d + 0.107, 0.132, detail);
      if (i === t || detail < 2) continue;
      const n = lerp(a, b, (i + 1) / t);
      const H = Math.min(y, top(n) - 0.23, base + (peak - base) * 0.51);
      if (H < base + 0.37) continue;
      timberLine(out, f, [u, base + 0.18], [n, H], d + 0.118, 0.103, detail);
      timberLine(out, f, [u, H], [n, base + 0.18], d + 0.118, 0.103, detail);
    }
  }
  const A = mid - bay,
    B = mid + bay;
  timberLine(out, f, [A, tie], [B, tie], d + 0.1, 0.104, detail);
  for (const u of span(A, B, detail >= 2 ? 7 : 5))
    timberLine(
      out,
      f,
      [u, transom + 0.09],
      [mid + (u - mid) * 0.28, top(mid + (u - mid) * 0.28) - 0.22],
      d + 0.118,
      0.11,
      detail,
    );
}

function wingDetails(out, level) {
  if (level === 0) return;
  const ring = [
    outwardRing(site.outline),
    ...site.courtyards.map((c) => outwardRing(c.ring).reverse()),
  ];
  for (const [j, r] of ring.entries()) {
    for (const f of faceLoop(r)) {
      const L = f.length;
      if (L < 2.9) continue;
      const at = (u) => uv(f.P(u, 0, 0).filter((_, i) => i !== 1));
      const m = at(L / 2),
        [u, v] = m;
      const along = Math.abs(f.along[0] * F.along[0] + f.along[1] * F.along[1]);
      const tall = v < -49.8 && u > -20 && u < -6 && along > 0.73;
      const hall = v < -19.43 && v > -20.06 && u > -18.8 && u < -5.9 && along > 0.73;
      const open = site.portalOpenings.some((p) => {
        const [a, b, d] = p.frame;
        if (p.face === 'east') return Math.abs(u - d) < 0.17 && v > a && v < b;
        return (
          (Math.abs(v - d) < 0.63 || (p.inner && Math.abs(v - p.inner[2]) < 0.28)) && u > a && u < b
        );
      });
      const floor = j === 3 ? 0.98 : j === 2 ? -0.27 : 0.04;
      const southWing = along > 0.73 && v > 5.2 && v < 17.1 && u > -29.5 && u < 14.45;
      const princeWing = along < 0.3 && u > 13.85 && u < 14.7 && v > -27.4 && v < -13.87;
      const timberTop = southWing ? 6.24 : princeWing ? 6.16 : 5.29;
      const count = Math.min(12, Math.max(1, Math.round(L / (level === 1 ? 3.72 : 2.69))));
      if (tall) continue;
      for (const k of span(0.08, L - 0.08, count)) {
        const w = Math.min(1.19, (L / count) * 0.52);
        const [a, b] = at(k);
        if (!open) window(out, f, k, floor + 0.88, w, 1.47, 0.045, level, { recess: j !== 0 });
        if (level >= 2 && L > 4 && !hall && !(v > 20.9 && u < -29.8 && u > -40.6)) {
          window(out, f, k, 4.05, w * 0.93, timberTop - 4.39, 0.067, level, { tint: C.palePane });
          const q = L / count,
            left = Math.max(0.1, k - q * 0.49),
            right = Math.min(L - 0.09, k + q * 0.49);
          timberLine(out, f, [left, 3.7], [left, timberTop], 0.068, 0.137, level);
          timberLine(out, f, [left, 3.7], [k - w * 0.53, 4.07], 0.077, 0.083, level);
          timberLine(
            out,
            f,
            [right, timberTop],
            [k + w * 0.51, timberTop - 0.3],
            0.077,
            0.102,
            level,
          );
          if (level === 3 && Math.abs(a * 0.76 + b) > 0.01)
            timberLine(out, f, [right, 3.73], [k + w * 0.51, 4.03], 0.077, 0.077, level);
        }
      }
      timberLine(out, f, [0.025, 3.7], [L - 0.026, 3.7], 0.062, 0.162, level);
      if (level >= 2)
        timberLine(out, f, [0.026, timberTop], [L - 0.026, timberTop], 0.061, 0.184, level);
    }
  }
}

function portals(out, level) {
  for (const row of site.portalOpenings) {
    const {
      frame: [a, b, d],
      inner,
      grade,
      insideGrade,
      count,
      openRatio,
      spring,
      height,
      face,
      id,
    } = row;
    if (level === 0 && id !== 'entrance') continue;
    const f = face === 'east' ? eastLocal(a, b, d) : faceLocal(a, b, d);
    const y = Math.min(grade, insideGrade) - 0.11;
    const edge = (f, t, depth) => {
      const radius = (f.length / count) * openRatio;
      const base = Math.min(t, Math.max(grade, insideGrade)) - 0.15;
      const s = Math.min(t + spring, height - radius - 0.14);
      openArcade(out, f, {
        count,
        bottom: base,
        top: height,
        spring: s,
        depth,
        slot: id === 'prince-garden-arcade' ? 'brick' : 'stone',
        color: id === 'prince-garden-arcade' ? C.courtBrick : C.sandstone,
        steps: [3, 4, 6, 8][level],
        openRatio,
      });
      if (level < 2) return;
      for (const k of span(0, f.length, count)) {
        const R = radius + 0.092;
        for (let i = 0; i < 8; i++) {
          const t = (i * Math.PI) / 8,
            T = ((i + 1) * Math.PI) / 8;
          const a = f.P(k + R * Math.cos(t), s + R * Math.sin(t), 0.033),
            b = f.P(k + R * Math.cos(T), s + R * Math.sin(T), 0.033),
            c = f.P(k + (R + 0.155) * Math.cos(T), s + (R + 0.155) * Math.sin(T), 0.033),
            d = f.P(k + (R + 0.155) * Math.cos(t), s + (R + 0.155) * Math.sin(t), 0.033);
          quad4(out, 'stone', a, d, c, b, C.sandstone);
        }
      }
    };
    if (inner) {
      const reverse = facade(
        xz(b, inner[2]),
        F.along.map((v) => -v),
      );
      edge(f, grade, 0.8);
      edge({ ...reverse, length: f.length }, insideGrade, 0.73);
      const ring = [
        [a, inner[2]],
        [b, inner[2]],
        [b, d],
        [a, d],
      ].map((p) => xz(...p));
      cap(out, 'ground', ring, [], y + 0.14, C.sand);
    } else {
      edge(f, grade, 0.62);
      if (level >= 1) {
        const range =
          face === 'east'
            ? [
                [row.start, 10.31],
                [row.end, 14.48],
                [row.end, 10.31],
              ]
            : null;
        const low =
          face === 'east'
            ? [
                [10.4, a],
                [d, a],
                [d, b],
                [10.4, b],
              ]
            : [
                [a, row.start + 0.12],
                [b, row.start + 0.12],
                [b, d],
                [a, d],
              ];
        cap(
          out,
          'ground',
          low.map((p) => xz(...p)),
          [],
          y + 0.17,
          C.sand,
        );
      }
    }
  }
}

function gables(out, level) {
  const south = faceLocal(-40.6, -29.65, 21.62);
  const star = faceLocal(-18.81, -5.91, -19.56);
  const north = northLocal(-19.77, -6.06, -52.3);
  bracedGable(out, south, 0.08, south.length - 0.08, 6.86, 13.06, level);
  bracedGable(out, star, 0.045, star.length - 0.045, 7.64, 13.88, level);
  bracedGable(out, north, 0.055, north.length - 0.046, 7.74, 14.12, level);
  if (level >= 1) {
    // The lake-facing hall has a tall grid below the gable. The court loggia has three smaller grids.
    window(out, north, north.length * 0.49, 2.11, north.length * 0.51, 5.85, 0.133, level, {
      large: true,
      tint: C.palePane,
    });
    for (const u of span(1.13, star.length - 1.16, 3))
      window(out, star, u, 4.41, star.length * 0.19, 1.97, 0.078, level, { mullions: 3 });
    const e = site.portalOpenings.find((p) => p.id === 'entrance'),
      [a, b, d] = e.frame,
      f = faceLocal(a, b, d + 0.095);
    window(out, f, f.length * 0.49, 4.16, f.length * 0.48, 1.35, 0.07, level, {
      mullions: 3,
      tint: C.darkPane,
    });
    timberLine(out, f, [0, 6.24], [f.length * 0.51, 10.0], 0.069, 0.137, level, C.edge);
    timberLine(out, f, [f.length * 0.51, 10.0], [f.length, 6.24], 0.069, 0.137, level, C.edge);
    for (const [i, v] of span(-27.59, -13.72, 4).entries()) {
      const w = [3.01, 3.28, 3.15, 2.87][i],
        x = 14.5,
        y = 6.24,
        top = y + [2.73, 3.43, 3.34, 2.69][i];
      const a = xz(x - 5.58, v),
        b = xz(x + 0.1, v);
      gableRoof(out, 'roof', a, b, w, y, top, C.clay, {
        overhang: 0.18,
        endSlot: 'plaster',
        endColor: C.cream,
      });
      const g = eastLocal(v - w / 2, v + w / 2, x + 0.105);
      bracedGable(out, g, 0.045, g.length - 0.045, y, top - 0.045, level, true);
    }
  }
}

function chimney(out, s, level) {
  const c = xz(s.u, s.v),
    y = s.y - 0.49,
    top = s.y + s.height,
    w = s.width,
    r = w * 0.49;
  if (level < 2) {
    extrude(
      out,
      'brick',
      [
        [s.u - r, s.v - r],
        [s.u + r, s.v - r],
        [s.u + r, s.v + r],
        [s.u - r, s.v + r],
      ].map((p) => xz(...p)),
      y,
      top,
      C.red,
    );
    // District cornices stay on the stacks marked visible.
    if (level === 1 && s.visible)
      fbox(
        out,
        'brick',
        F,
        s.u - r * 1.26,
        s.u + r * 1.26,
        top - 0.23,
        top - 0.12,
        s.v - r * 1.19,
        s.v + r * 1.19,
        C.courtBrick,
      );
    return;
  }
  const n = level === 3 && s.kind % 2 === 0 ? 6 : 4,
    theta = Math.atan2(F.along[1], F.along[0]) + Math.PI / n;
  const ring = (size) =>
    Array.from({ length: n }, (_, i) => {
      const a = theta + (2 * Math.PI * i) / n;
      return [c[0] + size * Math.cos(a), c[1] + size * Math.sin(a)];
    });
  lathe(
    out,
    'brick',
    c,
    [
      [y, r * 1.32, r * 1.32],
      [s.y + 0.18, r * 1.32, r * 1.32],
      [s.y + 0.27, r * 0.96, r * 0.96],
      [top - 0.34, r * 0.9, r * 0.9],
      [top - 0.22, r * 1.27, r * 1.27],
      [top - 0.12, r * 1.29, r * 1.29],
      [top, r * 1.14, r * 1.14],
    ],
    n,
    s.kind === 3 ? C.courtBrick : C.red,
    { rotation: theta, capTop: false },
  );
  const upper = ring(r * 1.14),
    opening = ring(r * 0.55);
  cap(out, 'brick', upper, [opening], top, C.red);
  cap(out, 'brick', opening, [], top - 0.13, C.soot);
  if (level === 3 && s.kind === 0) {
    for (const face of faceLoop(outwardRing(ring(r * 0.97)))) {
      for (let j = 0; j < 3; j++) {
        const p = face.P,
          h = lerp(s.y + 0.43, top - 0.42, j * 0.34);
        const m = face.length * 0.5,
          q = face.length * 0.3;
        quad4(
          out,
          'brick',
          p(m - q, h, 0.017),
          p(m, h - 0.1, 0.041),
          p(m + q, h, 0.017),
          p(m, h + 0.135, 0.041),
          C.courtBrick,
        );
      }
    }
  }
}

function dormer(out, d, level) {
  const u = d.u,
    v = d.v,
    w = d.width;
  const M = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[d.face];
  const at = (depth, y) => P(u + M[0] * depth, y, v + M[1] * depth);
  const p = (depth) => xz(u + M[0] * depth, v + M[1] * depth);
  const y = d.y + 0.12,
    top = y + 0.95 + w * 0.12;
  gableRoof(out, 'roof', p(-1.24), p(0.67), w, y + 0.49, top, C.clay, {
    overhang: 0.14,
    endSlot: 'plaster',
    endColor: C.cream,
  });
  const o = p(0.68),
    q = p(0.04),
    axis = [o[0] - q[0], o[1] - q[1]];
  const f = facade(o, [axis[1], -axis[0]]);
  fbox(out, 'plaster', f, -w * 0.49, w * 0.49, y - 0.58, y + 0.5, -1.64, 0, C.cream);
  window(out, f, 0, y - 0.3, w * 0.55, 0.67, 0.026, level, { transoms: 0, tint: C.darkPane });
}

function garden(out, level) {
  const a = site.garden.main,
    c = a.center;
  const ring = (r, n) =>
    Array.from({ length: n }, (_, i) => {
      const t = (2 * Math.PI * i) / n;
      return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
    });
  const n = [16, 24, 32, 40][level],
    r = a.radius,
    y = a.bedTop;
  cap(out, 'ground', ring(r + 0.36, n), [], y - 0.03, C.lawn);
  if (level > 0) cap(out, 'ground', ring(r + 0.22, n), [ring(r - 0.02, n)], y + 0.015, C.white);
  cap(out, 'ground', a.ring, [], y + 0.035, C.flower);
  if (level >= 1) {
    for (const bed of site.garden.beds) {
      const h = new Map(bed.ring.map((p, i) => [p.join(','), bed.heights[i]]));
      const height = (p) => h.get(p.join(',')) + 0.096;
      cap(out, 'ground', bed.ring, [], height, C.lawn);
      if (level < 2) continue;
      for (const f of faceLoop(outwardRing(bed.ring))) {
        if (f.length < 1.3) continue;
        const p = f.P;
        const lo = height(f.origin),
          end = bed.ring.find(
            (v) => Math.hypot(v[0] - p(f.length, 0)[0], v[1] - p(f.length, 0)[2]) < 0.002,
          );
        const hi = height(end);
        const g = (u) => lerp(lo, hi, u / f.length);
        const clip = (u, y, d) => p(u, g(u) + y, d);
        const t = 0.265;
        quad4(
          out,
          'ground',
          clip(0.24, -0.13, 0.15),
          clip(f.length - 0.24, -0.13, 0.15),
          clip(f.length - 0.24, t, 0.15),
          clip(0.24, t, 0.15),
          C.leaf,
        );
        quad4(
          out,
          'ground',
          clip(0.24, t, 0.15),
          clip(f.length - 0.24, t, 0.15),
          clip(f.length - 0.24, t, -0.39),
          clip(0.24, t, -0.39),
          C.lawn,
        );
      }
    }
  }
  if (level >= 2) {
    // The path, dwarf hedges and individual red inflorescences remain below the architecture.
    const cuv = uv(c),
      [u, v] = cuv;
    for (const sign of [-1, 1]) {
      const off = u + sign * 7.05;
      fbox(out, 'ground', F, off - 0.55, off + 0.55, y - 0.03, y + 0.36, v - 4.2, v + 4.71, C.leaf);
    }
    if (level === 3) {
      for (const [x, z] of a.ring) {
        const p = [lerp(x, c[0], 0.12), lerp(z, c[1], 0.12)];
        lathe(
          out,
          'ground',
          p,
          [
            [y + 0.043, 0.13, 0.115],
            [y + 0.12, 0.1, 0.1],
            [y + 0.182, 0.042, 0.048],
          ],
          5,
          C.flower,
        );
      }
    }
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  const holes = site.courtyards.map((c) => c.ring);
  if (level === 0) {
    extrude(out, 'stone', site.outline, -1.92, eaveBase, C.sandstone, { holes, top: false });
  } else {
    for (const [outer, ...cut] of site.lower)
      extrude(out, 'stone', outer, -1.92, levelBase, C.sandstone, { holes: cut, top: false });
    extrude(out, 'plaster', site.outline, levelBase, eaveBase, C.cream, { holes, top: false });
    if (level >= 2) {
      ribbon(out, 'stone', site.outline, -0.31, 0.18, C.foot, {
        offset: 0.061,
        inset: 0.012,
        minLength: 0.51,
      });
      ribbon(out, 'timber', site.outline, 3.58, 3.79, C.oak, {
        offset: 0.11,
        inset: 0.028,
        minLength: 0.56,
      });
    }
  }
  for (const panel of site.panels) roofSection(out, panel, level);
  gables(out, level);
  if (level >= 1) portals(out, level);
  wingDetails(out, level);
  for (const s of site.stacks)
    if (level > 0 || (s.visible && s.height >= 1.5)) chimney(out, s, level);
  if (level >= 1) for (const d of site.dormers) dormer(out, d, level);
  garden(out, level);
}
export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
