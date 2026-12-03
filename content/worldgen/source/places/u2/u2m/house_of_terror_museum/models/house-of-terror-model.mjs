import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.87 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'terror-haza-window',
    roughness: 0.56,
  },
};
const C = {
  body: rgb('a9b4b9'),
  brick: rgb('a3adb0'),
  trim: rgb('bec8ca'),
  darkTrim: rgb('959fa5'),
  foot: rgb('8c9595'),
  rib: rgb('969fa3'),
  plinth: rgb('777e80'),
  frame: rgb('454e53'),
  edge: rgb('61686b'),
  pane: rgb('7b8b92'),
  shade: rgb('626d72'),
  roof: rgb('74817e'),
  darkRoof: rgb('697875'),
  flatRoof: rgb('86908b'),
  ox: rgb('826254'),
  oxShade: rgb('654e43'),
};
const roofColors = [C.roof, C.darkRoof, C.flatRoof];
const f = facade(site.frame.origin, site.frame.axis);
const project = (a, b) => (a[0] - f.origin[0]) * b[0] + (a[1] - f.origin[1]) * b[1];
const uv = (p) => [project(p, f.along), project(p, f.normal)];
const v3 = ([x, z], y) => [x, y, z];
const xz = ([x, , z]) => [x, z];
const ref = 'palette:#ffffff';
const [base, lower, mid, upper, top, cornice] = site.bands;
const sideFaces = (ring, hole = false) => {
  const r = outwardRing(ring);
  if (hole) r.reverse();
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
};
const panel = (out, slot, F, a, b, y0, y1, d, color) =>
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);

function cap(out, slot, outer, holes, y, normal, color) {
  if (!out.addCap(slot, ref, outer, holes, y, normal, (p) => p, color))
    throw Error('House of Terror panel failed to triangulate');
}

function roof(out, level) {
  for (const { loops, tint } of site.roof) {
    const rings = loops.map((r) => r.map((p) => p.slice(0, 2)));
    const elevations = new Map(loops.flat().map(([x, z, y]) => [[x, z].join(','), y]));
    const y = (p) => elevations.get(p.join(','));
    cap(out, 'roof', rings[0], rings.slice(1), y, [0, 1, 0], roofColors[tint]);
    for (const [i, loop] of rings.entries()) {
      const r = outwardRing(loop);
      if (i > 0) r.reverse();
      for (const [j, p] of r.entries()) {
        const q = r[(j + 1) % r.length];
        const a = v3(p, cornice),
          b = v3(q, cornice);
        const c = v3(q, Math.max(cornice, y(q))),
          d = v3(p, Math.max(cornice, y(p)));
        if (c[1] > cornice + 0.001) tri(out, 'wall', a, b, c, C.body);
        if (d[1] > cornice + 0.001) tri(out, 'wall', a, c, d, C.body);
      }
    }
  }
  if (level >= 1) {
    for (const edge of sideFaces(site.well, true)) {
      fbox(out, 'roof', edge, 0, edge.length, 23.81, 24.35, -0.13, 0.18, C.darkRoof);
    }
  }
}

function screen(out, level) {
  const plate = site.curtain,
    y = plate.height,
    h = plate.thickness;
  cap(out, 'steel', plate.outline, plate.holes, () => y, [0, 1, 0], C.frame);
  cap(out, 'steel', plate.outline, plate.holes, () => y - h, [0, -1, 0], C.frame);
  for (const F of sideFaces(plate.outline))
    panel(out, 'steel', F, 0, F.length, y - h, y, 0, C.edge);
  if (level >= 2) {
    for (const hole of plate.holes)
      for (const F of sideFaces(hole, true))
        panel(out, 'steel', F, 0, F.length, y - h, y, 0, C.edge);
  }
  for (const [a, b] of plate.drops) {
    const F = wallFace(a, b);
    fbox(out, 'steel', F, 0, F.length, -0.46, y - h, -0.11, 0.11, C.frame, { bottom: true });
    if (level >= 2) {
      for (let j = 1; j <= 8; j++) {
        const y0 = -0.45 + ((y - 0.1) * j) / 9;
        panel(out, 'steel', F, 0.015, F.length - 0.015, y0 - 0.014, y0 + 0.014, 0.112, C.edge);
      }
    }
  }
}

function flatWindow(out, F, u, y, h, w, level, pediment) {
  const a = u - w / 2,
    b = u + w / 2,
    t = y + h;
  const M = (l, r, lo, hi, d, color = C.trim) => panel(out, 'stone', F, l, r, lo, hi, d, color);
  panel(out, 'glass', F, a, b, y, t, 0.027, C.pane);
  if (level === 0) return;
  const s = 0.16;
  M(a - s, a, y, t, 0.032);
  M(b, b + s, y, t, 0.032);
  M(a - s, b + s, t, t + 0.16, 0.032);
  M(a - s, b + s, y - 0.13, y, 0.041, C.darkTrim);
  if (level >= 2) {
    fbox(out, 'stone', F, a - 0.26, b + 0.26, y - 0.18, y - 0.09, -0.03, 0.245, C.trim);
    panel(out, 'steel', F, u - 0.042, u + 0.042, y + 0.008, t, 0.057, C.shade);
    panel(out, 'steel', F, a, b, y + h * 0.65, y + h * 0.65 + 0.06, 0.057, C.shade);
  }
  if (pediment) {
    const p = F.P,
      e = w / 2 + 0.29,
      y0 = t + 0.21;
    tri(out, 'stone', p(u - e, y0, 0.086), p(u + e, y0, 0.086), p(u, y0 + 0.46, 0.086), C.darkTrim);
    if (level >= 2) {
      fbox(
        out,
        'stone',
        F,
        u - e - 0.05,
        u + e + 0.05,
        y0 - 0.067,
        y0 + 0.067,
        -0.09,
        0.255,
        C.trim,
      );
      const B = p(u, y0 + 0.59, 0.206),
        A = p(u - e - 0.05, y0 + 0.035, 0.206),
        D = p(u + e + 0.05, y0 + 0.035, 0.206);
      quad4(out, 'stone', A, B, [B[0], B[1] - 0.105, B[2]], [A[0], A[1] - 0.105, A[2]], C.trim);
      quad4(out, 'stone', D, [D[0], D[1] - 0.105, D[2]], [B[0], B[1] - 0.105, B[2]], B, C.trim);
    }
  }
}

function archWindow(out, F, u, y, w, s, level) {
  const p = F.P,
    r = w / 2,
    a = u - r,
    b = u + r,
    d = 0.021;
  panel(out, 'glass', F, a, b, y, s, d, C.pane);
  const n = level === 1 ? 6 : 10;
  const arch = (r, i, d) =>
    p(u - r * Math.cos((Math.PI * i) / n), s + r * Math.sin((Math.PI * i) / n), d);
  for (let i = 0; i < n; i++) {
    tri(out, 'glass', p(u, s, d), arch(r, i + 1, d), arch(r, i, d), C.pane);
    quad4(
      out,
      'stone',
      arch(r, i, 0.05),
      arch(r, i + 1, 0.05),
      arch(r + 0.175, i + 1, 0.13),
      arch(r + 0.175, i, 0.13),
      C.trim,
    );
  }
  panel(out, 'stone', F, a - 0.175, a, y, s, 0.075, C.trim);
  panel(out, 'stone', F, b, b + 0.175, y, s, 0.075, C.trim);
  panel(out, 'stone', F, a - 0.2, b + 0.2, y - 0.125, y, 0.075, C.darkTrim);
  if (level >= 2) {
    fbox(out, 'stone', F, a - 0.23, b + 0.23, y - 0.151, y - 0.042, 0.074, 0.256, C.trim);
    panel(out, 'steel', F, a, b, s - 0.06, s + 0.023, 0.061, C.shade);
    panel(out, 'steel', F, u - 0.031, u + 0.031, y, s, 0.061, C.shade);
    fbox(out, 'stone', F, u - 0.13, u + 0.13, s + r + 0.11, s + r + 0.35, 0.1, 0.2, C.darkTrim);
  }
}

function doorway(out, F, u, entry, level) {
  const { width, top: h } = entry,
    p = F.P,
    a = u - width / 2,
    b = u + width / 2;
  const center = h - width / 2,
    start = -0.29,
    depth = -0.68;
  fbox(out, 'stone', F, a - 0.32, a, start, center, 0.0, 0.243, C.trim);
  fbox(out, 'stone', F, b, b + 0.32, start, center, 0.0, 0.243, C.trim);
  panel(out, 'steel', F, a, b, start, center, depth, C.shade);
  quad4(
    out,
    'stone',
    p(a, start, 0),
    p(a, start, depth),
    p(a, center, depth),
    p(a, center, 0),
    C.darkTrim,
  );
  quad4(
    out,
    'stone',
    p(b, start, depth),
    p(b, start, 0),
    p(b, center, 0),
    p(b, center, depth),
    C.darkTrim,
  );
  const n = level === 1 ? 6 : 12;
  const curve = (r, j, d) =>
    p(u - r * Math.cos((Math.PI * j) / n), center + r * Math.sin((Math.PI * j) / n), d);
  for (let j = 0; j < n; j++) {
    const r = width / 2,
      s = r + 0.32;
    const a = curve(r, j, 0.0),
      b = curve(r, j + 1, 0.0),
      l = curve(s, j, 0.188),
      q = curve(s, j + 1, 0.188);
    quad4(out, 'stone', a, b, q, l, C.trim);
    quad4(out, 'stone', b, a, curve(r, j, depth), curve(r, j + 1, depth), C.darkTrim);
    tri(out, 'steel', p(u, center, depth), curve(r, j + 1, depth), curve(r, j, depth), C.shade);
    quad4(out, 'wall', l, q, [q[0], h + 0.36, q[2]], [l[0], h + 0.36, l[2]], C.body);
  }
  fbox(out, 'stone', F, a - 0.26, b + 0.26, -0.48, -0.28, -0.67, 0.53, C.foot);
  if (level >= 2) {
    const y = 2.75;
    panel(out, 'glass', F, a + 0.11, b - 0.11, start + 0.2, y, depth + 0.02, C.pane);
    fbox(
      out,
      'steel',
      F,
      u - 0.046,
      u + 0.046,
      start,
      y + 0.012,
      depth + 0.045,
      depth + 0.089,
      C.frame,
    );
    for (const sign of [-1, 1]) {
      const x = u + sign * 0.19;
      fbox(out, 'steel', F, x - 0.023, x + 0.023, 1.05, 1.36, depth + 0.07, depth + 0.16, C.edge);
    }
    fbox(out, 'steel', F, a - 0.47, b + 0.47, h + 0.08, h + 0.19, 0.15, 1.11, C.frame, {
      bottom: true,
    });
  }
}

function wall(out, F, level, court) {
  const L = F.length,
    [u, v] = uv(xz(F.P(L * 0.5, 0)));
  const avenue = !court && Math.abs(v) < 0.14 && L > 5;
  const csengery = !court && Math.abs(u) < 0.39;
  const corner = !court && Math.abs(u) < 1.3 && Math.abs(v) < 1.3;
  const street = avenue || csengery || corner;
  const before = (s, a, b, lo, hi, d, c) => panel(out, s, F, a, b, lo, hi, d, c);
  const body = street ? C.body : C.darkTrim;
  const entry = avenue && level > 0 ? { ...site.entrance } : null;
  if (entry) {
    const [x, z] = xz(f.P(entry.u, 0, 0)),
      d = (x - F.origin[0]) * F.along[0] + (z - F.origin[1]) * F.along[1];
    const w = entry.width / 2 + 0.32;
    for (const [a, b] of [
      [0, d - w],
      [d + w, L],
    ]) {
      before('wall', a, b, -1.3, lower, 0, body);
      fbox(out, 'stone', F, a, b, -1.15, base + 0.073, -0.09, 0.072, C.foot);
    }
    before('wall', d - w, d + w, entry.top + 0.35, lower, 0, body);
    doorway(out, F, d, entry, level);
    entry.local = d;
  } else {
    before('wall', 0, L, -1.3, lower, 0, body);
    if (level > 0) before('stone', 0, L, -0.8, base, 0.025, C.foot);
  }
  before('wall', 0, L, lower, upper, 0, body);
  before(street ? 'brick' : 'wall', 0, L, upper, cornice, 0, street ? C.brick : body);
  if (level === 0) return;
  const band = (h, width, deep) =>
    fbox(out, 'stone', F, -0.015, L + 0.015, h - width, h + 0.02, -0.025, deep, C.trim);
  if (street) {
    for (const h of [lower, mid, upper, top, cornice])
      band(h, level === 1 ? 0.15 : 0.25, h === cornice ? 0.43 : 0.22);
    if (!entry) band(base, 0.16, 0.25);
  }
  if (L < 1.7) return;
  const n = Math.max(1, Math.round(L / (street ? 3.28 : court ? 3.17 : 4.65)));
  const w = L / n;
  const count = level >= 2 && street ? 4 : court ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) * w;
    const clear = !(entry && Math.abs(k - entry.local) < entry.width * 0.5 + 0.75);
    if (clear && street) archWindow(out, F, k, 1.41, Math.min(1.27, w * 0.55), 4.19, level);
    if (clear && !street)
      flatWindow(out, F, k, 1.79, 2.42, Math.min(1.13, w * 0.42), level >= 2 ? 1 : 0, false);
    for (const [j, [y, h]] of [
      [7.03, 2.6],
      [11.68, 2.63],
      [16.22, 2.61],
    ].entries()) {
      if (j >= count - 1 && !street) continue;
      flatWindow(
        out,
        F,
        k,
        y,
        h,
        Math.min(street ? 1.38 : 1.21, w * 0.49),
        street ? level : level >= 2 ? 1 : 0,
        street && j === 1,
      );
      if (street && level >= 2 && j < 2) {
        const q = Math.min(0.78, w * 0.28),
          s = y - 0.49;
        const bound = (a, b, c, d) => before('stone', a, b, c, d, 0.15, C.darkTrim);
        for (let t = 0; t < 6; t++) {
          const k1 = k - q + (2 * q * (t + 0.5)) / 6;
          bound(k1 - 0.048, k1 + 0.048, s, s + 0.35);
        }
        bound(k - q - 0.11, k + q + 0.11, s + 0.35, s + 0.42);
      }
    }
    if (street && level >= 2 && clear && i % 2 === 0) {
      before('glass', k - w * 0.17, k + w * 0.17, 0.07, 0.68, 0.079, C.shade);
    }
  }
  if (street && level >= 2) {
    // Rustication below the first string course and projecting alternating quoins.
    for (let j = 1; j <= 12; j++) {
      const h = 0.87 + j * 0.38;
      const openings = [
        ...Array.from({ length: n }, (_, i) => [(i + 0.5) * w - 0.86, (i + 0.5) * w + 0.86]),
      ];
      if (entry)
        openings.push([
          entry.local - entry.width * 0.5 - 0.32,
          entry.local + entry.width * 0.5 + 0.32,
        ]);
      let start = 0.019;
      for (const [a, b] of openings.sort((x, y) => x[0] - y[0])) {
        if (a > start) before('stone', start, a, h, h + 0.046, 0.023, C.rib);
        start = Math.max(start, b);
      }
      if (start < L - 0.021) before('stone', start, L - 0.021, h, h + 0.046, 0.023, C.rib);
    }
    for (const sign of [0, 1]) {
      if (!corner && L < 4.5) continue;
      const anchor = sign === 0 ? 0.084 : L - 0.084;
      for (let j = 0; j < 30; j++) {
        const h = 0.98 + j * 0.624,
          width = j % 2 === 0 ? 0.59 : 0.4;
        const [lo, hi] = sign === 0 ? [anchor, anchor + width] : [anchor - width, anchor];
        before('stone', lo, hi, h, h + 0.33, 0.054, C.trim);
      }
    }
    const dentils = Math.max(2, Math.floor(L / 0.59));
    for (let j = 0; j < dentils; j++) {
      const u = (L * (j + 0.5)) / dentils;
      fbox(
        out,
        'stone',
        F,
        u - 0.074,
        u + 0.074,
        cornice - 0.54,
        cornice - 0.234,
        -0.037,
        0.239,
        C.darkTrim,
      );
    }
  }
}

function memorial(out, level) {
  const { center, width: w, height: h, grade: y, axis } = site.monument;
  const f = facade(center, axis);
  fbox(out, 'steel', f, -w / 2 - 0.18, w / 2 + 0.18, y - 0.13, y + 0.02, -0.38, 0.38, C.oxShade);
  fbox(out, 'steel', f, -w / 2 - 0.18, w / 2 + 0.18, y + h - 0.13, y + h + 0.05, -0.18, 0.18, C.ox);
  for (const u of [-w / 2, w / 2])
    fbox(out, 'steel', f, u - 0.115, u + 0.115, y - 0.08, y + h, -0.168, 0.168, C.ox);
  if (level === 0) return;
  const columns = level === 1 ? 9 : level === 2 ? 14 : 19;
  const links = level === 1 ? 9 : level === 2 ? 13 : 17;
  const span = (w - 0.26) / columns,
    step = (h - 0.24) / links;
  for (let i = 0; i < columns; i++) {
    const u = (i + 0.5) * span - w / 2 + 0.13;
    for (let j = 0; j < links; j++) {
      const cy = y + 0.075 + (j + 0.5) * step,
        radiusX = span * 0.52,
        radiusY = step * 0.59;
      const front = (j + i) % 2 === 0,
        s = front ? 1 : 0.38;
      const sides = level === 3 ? 8 : 6;
      const point = (r, k, d) => {
        const t = (2 * Math.PI * k) / sides;
        return f.P(
          u + radiusX * Math.cos(t) * r * s,
          cy + radiusY * Math.sin(t) * r,
          d + radiusX * Math.cos(t) * r * (front ? 0.23 : 0.77),
        );
      };
      for (let k = 0; k < sides; k++) {
        quad4(
          out,
          'steel',
          point(1, k, 0.022),
          point(1, k + 1, 0.022),
          point(0.56, k + 1, 0.022),
          point(0.56, k, 0.022),
          i % 3 === 0 ? C.ox : C.oxShade,
        );
        if (level >= 2)
          quad4(
            out,
            'steel',
            point(0.56, k, -0.02),
            point(0.56, k + 1, -0.02),
            point(1, k + 1, -0.02),
            point(1, k, -0.02),
            C.oxShade,
          );
      }
    }
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  for (const F of sideFaces(site.wallOutline)) wall(out, F, level, false);
  for (const F of sideFaces(site.well, true)) wall(out, F, level, true);
  roof(out, level);
  screen(out, level);
  memorial(out, level);
}

export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
