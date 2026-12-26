/**
 * The former Central Penitentiary of San José as open photographs show it: a yellow castle front with
 * two slim round towers in dark red crowns, the battlemented wall with the auditorium gate beside it,
 * and behind them radial wings under pale metal roofs that meet at a dark dome.
 * +X is east, +Z is south toward the approach road, y = 0 is the ground in front of the castle.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  brick: { slot: 'trim', graph: 'brick_flemish', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.72, metallic: 0.05 },
  accents: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.12 },
  openings: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.1 },
};
const yellow = rgb('e4c870'),
  ivory = rgb('e2d09a'),
  cream = rgb('dedacf'),
  maroon = rgb('9a3a40'),
  fascia = rgb('a96652');
const plinth = rgb('8d8982'),
  granite = rgb('75685f'),
  sill = rgb('b9b2a3'),
  tinted = rgb('3c403f'),
  wood = rgb('4a3a30'),
  ink = rgb('35302b');
const zinc = rgb('b7bec2'),
  weathered = rgb('b5aca4'),
  sky = rgb('9fb0bf'),
  pearl = rgb('d6d7d3'),
  lead = rgb('55565a');
const tones = {
  gallery: yellow,
  northwest: rgb('dbc37c'),
  youth: rgb('ddc887'),
  auditorium: rgb('dec272'),
  east_museum: rgb('dabf70'),
  historic_centre: yellow,
};
const roofs = {
  gallery: weathered,
  northwest: zinc,
  youth: pearl,
  auditorium: sky,
  east_museum: zinc,
  historic_centre: zinc,
};
const tint = (c, scale) => c.map((n) => n * scale);
const flat = ([x, z], y) => [x, y, z];
export const mappedOutline = site.outline;
const sides = mappedOutline.map((p, i) => [p, mappedOutline[(i + 1) % mappedOutline.length]]);
const distance = (p, a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    sq = dx * dx + dz * dz;
  const t = sq ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / sq)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
};
const isExternal = (a, b) => {
  const m = a.map((value, i) => (value + b[i]) * 0.5);
  return sides.some(([l, r]) => distance(m, l, r) < 0.000022);
};
function above(out, slot, a, b, c, color) {
  const w = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (Math.abs(w) < 0.000015) return;
  tri(out, slot, a, w > 0 ? b : c, w > 0 ? c : b, color);
}
function plane(out, slot, F, a, b, lo, hi, d, c) {
  quad4(out, slot, F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d), c);
}
/** Pointed opening with a ring of rough stones round its head. */
function pointed(out, F, u, base, width, height, d, detail, { stones = 0.34, color = tinted, ring = granite, jambs = false, lancet = false } = {}) {
  const half = width / 2,
    rise = width * (lancet ? 0.85 : 0.56),
    spring = base + height - rise,
    n = detail > 1 ? 4 : 2;
  // Half of the head from the spring to the point: nearly round, or a lancet with a sharp top.
  const head = (r, y) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const s = i / n;
      return [r * (1 - s ** (lancet ? 1.65 : 2.3)), spring + y * s];
    });
  const inner = head(half, rise),
    line = [...inner, ...inner.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  fan(
    out,
    'openings',
    [F.P(u - half, base, d), F.P(u + half, base, d), ...line.map(([x, y]) => F.P(u + x, y, d))],
    color,
  );
  if (!detail || !stones) return;
  const outer = head(half + stones, rise + stones);
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const q = [inner[i], outer[i], outer[i + 1], inner[i + 1]].map(([x, y]) => F.P(u + s * x, y, d + 0.1));
      quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), tint(ring, i % 2 ? 1.12 : 0.94));
    }
    const low = jambs ? base : spring - stones * 1.1;
    plane(out, 'stone', F, u + s * (half + stones / 2) - stones / 2, u + s * (half + stones / 2) + stones / 2, low, spring, d + 0.1, ring);
  }
}
function pane(out, F, u, base, width, height, detail) {
  plane(out, 'openings', F, u - width / 2, u + width / 2, base, base + height, 0.06, tinted);
  if (detail > 1) fbox(out, 'stone', F, u - width / 2 - 0.12, u + width / 2 + 0.12, base - 0.14, base, 0, 0.14, sill);
}
function perimeter(out, part, detail) {
  const { key, segments, axis, ridge, width } = part;
  // The auditorium hall stands higher than the wings of the old prison.
  const [eave, peak] = key === 'auditorium' ? [11.2, 14.2] : [part.eave, part.peak];
  const yRoof = (p) =>
    eave +
    (peak - eave) * Math.max(0, 1 - Math.abs(axis[0] * p[0] + axis[1] * p[1] - ridge) / width);
  for (const rows of segments) {
    const ring = outwardRing(rows.map((row) => row.p));
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const F = wallFace(a, b);
      if (F.length < 0.0001) continue;
      const exterior = isExternal(a, b);
      const ga = rows.find((r) => r.p === a).ground,
        gb = rows.find((r) => r.p === b).ground;
      const lowA = exterior ? (detail ? ga + 0.58 : site.baseY) : 2.22,
        lowB = exterior ? (detail ? gb + 0.58 : site.baseY) : 2.22;
      if (exterior && detail)
        quad4(
          out,
          'stone',
          flat(a, site.baseY),
          flat(b, site.baseY),
          flat(b, lowB),
          flat(a, lowA),
          plinth,
        );
      const dot = (p) => axis[0] * p[0] + axis[1] * p[1];
      const t = (ridge - dot(a)) / (dot(b) - dot(a));
      const breaks = [
        { p: a, g: lowA },
        ...(t > 1e-5 && t < 1 - 1e-5
          ? [{ p: a.map((p, j) => p + (b[j] - p) * t), g: lowA + (lowB - lowA) * t }]
          : []),
        { p: b, g: lowB },
      ];
      for (let j = 0; j < breaks.length - 1; j++) {
        const [u, v] = breaks.slice(j, j + 2);
        quad4(
          out,
          'wall',
          flat(u.p, u.g),
          flat(v.p, v.g),
          flat(v.p, yRoof(v.p)),
          flat(u.p, yRoof(u.p)),
          tint(tones[key], 0.945 + 0.015 * ((i + j) % 5)),
        );
        if (exterior && detail >= 2 && F.length > 5) {
          beam(
            out,
            'brick',
            flat(u.p, yRoof(u.p) - 0.065),
            flat(v.p, yRoof(v.p) - 0.065),
            0.34,
            0.2,
            fascia,
          );
        }
      }
      if (!exterior || !detail || F.length < (detail === 1 ? 4.8 : 3.5)) continue;
      const bays = Math.max(1, Math.round(F.length / (detail === 1 ? 5.7 : 3.55)));
      for (let j = 0; j < bays; j++) {
        const x = ((j + 0.5) * F.length) / bays;
        const grade = ga + ((gb - ga) * x) / F.length;
        const high = Math.max(4.35, grade + 4.6);
        if (key === 'auditorium') continue;
        pane(out, F, x, high, 1.15, 2, detail);
        if (detail >= 2 && F.length > 5.6) pane(out, F, x, grade + 1.1, 1.05, 1.7, detail);
      }
    }
  }
  for (const { vertices, faces } of part.cap) {
    for (const [ia, ib, ic] of faces) {
      const [a, b, c] = [ia, ib, ic].map((i) => {
        const [x, , z] = vertices[i];
        return [x, yRoof([x, z]), z].map(Math.fround);
      });
      above(out, 'roof', a, b, c, tint(roofs[key], (ia % 8) * 0.014 + 0.925));
    }
  }
}
const anglePoint = (center, r, y, a) => [
  center[0] + r * Math.sin(a),
  y,
  center[1] + r * Math.cos(a),
];
function turn(out, center, count, r0, r1, base, top, slot, color) {
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count,
      b = (2 * Math.PI * (i + 1)) / count;
    quad4(
      out,
      slot,
      anglePoint(center, r0, base, a),
      anglePoint(center, r0, base, b),
      anglePoint(center, r1, top, b),
      anglePoint(center, r1, top, a),
      tint(color, 0.94 + 0.02 * (i % 5)),
    );
  }
}
/** Flat disc or cone over a round wall. */
function cone(out, center, count, r, y, apex, slot, color) {
  for (let i = 0; i < count; i++)
    above(
      out,
      slot,
      flat(center, apex),
      anglePoint(center, r, y, (2 * Math.PI * i) / count),
      anglePoint(center, r, y, (2 * Math.PI * (i + 1)) / count),
      tint(color, 0.95 + 0.02 * (i % 4)),
    );
}
/** Dark red crown whose lower edge hangs down in points between round arches. */
function crown(out, center, r, low, top, n, drops, detail) {
  turn(out, center, n, r, r, low, top, 'wall', maroon);
  cone(out, center, n, r, top - 0.35, top - 0.35, 'roof', lead);
  if (!detail) return;
  turn(out, center, n, r - 0.3, r, low, low, 'wall', maroon);
  const drop = (top - low) * 1.35;
  for (let i = 0; i < drops; i++) {
    const a = (2 * Math.PI * i) / drops,
      w = (Math.PI / drops) * 0.96,
      q = [
        anglePoint(center, r, low + 0.01, a - w),
        anglePoint(center, r - 0.06, low - drop, a - w * 0.3),
        anglePoint(center, r - 0.06, low - drop, a + w * 0.3),
        anglePoint(center, r, low + 0.01, a + w),
      ];
    quad4(out, 'wall', ...q, maroon);
  }
  const merlons = detail > 1 ? drops : 0;
  for (let i = 0; i < merlons; i++) {
    const a = (2 * Math.PI * i) / merlons,
      w = (Math.PI / merlons) * 0.78;
    const e = [anglePoint(center, r, top, a - w), anglePoint(center, r, top, a + w)],
      k = [anglePoint(center, r - 0.25, top, a - w), anglePoint(center, r - 0.25, top, a + w)],
      up = (p) => [p[0], top + 0.32, p[2]];
    quad4(out, 'wall', e[0], e[1], up(e[1]), up(e[0]), maroon);
    quad4(out, 'wall', k[1], k[0], up(k[0]), up(k[1]), maroon);
    quad4(out, 'wall', up(e[0]), up(e[1]), up(k[1]), up(k[0]), maroon);
    quad4(out, 'wall', k[0], e[0], up(e[0]), up(k[0]), maroon);
    quad4(out, 'wall', e[1], k[1], up(k[1]), up(e[1]), maroon);
  }
}
function battlements(out, F, u0, u1, y0, y1, d0, d1, pitch, color) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch)),
    p = (u1 - u0) / n;
  for (let i = 0; i < n; i++) fbox(out, 'wall', F, u0 + p * (i + 0.19), u0 + p * (i + 0.81), y0, y1, d0, d1, color);
}
/** Vertical facade tangent to a round wall, for its openings. */
function tangent(center, r, a) {
  const q = [Math.cos(a), -Math.sin(a)],
    x = center[0] + r * Math.sin(a),
    z = center[1] + r * Math.cos(a);
  return facade([x, z], q);
}
const strokes = {
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.35], [0.5, 0.35, 1, 1], [1, 1, 1, 0]],
  U: [[0, 1, 0, 0.1], [0, 0.1, 0.9, 0.1], [0.9, 0.1, 0.9, 1]],
  S: [[0.9, 0.95, 0, 0.95], [0, 0.95, 0, 0.52], [0, 0.52, 0.9, 0.52], [0.9, 0.52, 0.9, 0.06], [0.9, 0.06, 0, 0.06]],
  E: [[0, 0, 0, 1], [0, 0.95, 0.85, 0.95], [0, 0.52, 0.7, 0.52], [0, 0.06, 0.85, 0.06]],
  O: [[0, 0.05, 0, 0.95], [0, 0.95, 0.9, 0.95], [0.9, 0.95, 0.9, 0.05], [0.9, 0.05, 0, 0.05]],
  D: [[0, 0, 0, 1], [0, 0.95, 0.6, 0.95], [0.6, 0.95, 0.9, 0.7], [0.9, 0.7, 0.9, 0.3], [0.9, 0.3, 0.6, 0.05], [0.6, 0.05, 0, 0.05]],
  L: [[0, 1, 0, 0], [0, 0.06, 0.85, 0.06]],
  N: [[0, 0, 0, 1], [0, 1, 0.9, 0], [0.9, 0, 0.9, 1]],
  Ñ: [[0, 0, 0, 1], [0, 1, 0.9, 0], [0.9, 0, 0.9, 1], [0.15, 1.22, 0.75, 1.22]],
  I: [[0.4, 0, 0.4, 1]],
  C: [[0.9, 0.95, 0, 0.95], [0, 0.95, 0, 0.05], [0, 0.05, 0.9, 0.05]],
  R: [[0, 0, 0, 1], [0, 0.95, 0.9, 0.95], [0.9, 0.95, 0.9, 0.5], [0.9, 0.5, 0, 0.5], [0.4, 0.5, 0.95, 0]],
  T: [[0, 0.95, 0.95, 0.95], [0.48, 0.95, 0.48, 0]],
  A: [[0, 0, 0.45, 1], [0.45, 1, 0.9, 0], [0.2, 0.35, 0.7, 0.35]],
  Y: [[0, 1, 0.45, 0.5], [0.9, 1, 0.45, 0.5], [0.45, 0.5, 0.45, 0]],
};
function lettering(out, F, text, u0, y, size, d) {
  let u = u0;
  for (const ch of text) {
    for (const [a, b, c, e] of strokes[ch] ?? []) {
      const w = size * 0.62;
      const [x0, y0, x1, y1] = [u + a * w, y + b * size, u + c * w, y + e * size],
        k = (size * 0.075) / Math.hypot(x1 - x0, y1 - y0),
        [px, py] = [(y1 - y0) * k, (x0 - x1) * k],
        lift = d + 0.006 * strokes[ch].findIndex((row) => row[0] === a && row[1] === b && row[2] === c);
      quad4(out, 'accents', F.P(x0 + px, y0 + py, lift), F.P(x1 + px, y1 + py, lift), F.P(x1 - px, y1 - py, lift), F.P(x0 - px, y0 - py, lift), ink);
    }
    u += size * (ch === ' ' ? 0.5 : 0.84);
  }
}
/** The administration building of 1907: the mapped rectangle at the head of the approach road. */
const castleRing = [
  [-78.819561, 85.878029],
  [-45.291837, 86.760338],
  [-44.703632, 68.525962],
  [-77.937253, 67.055448],
];
function castle(out, detail) {
  const n = [6, 10, 16, 24][detail];
  const belt = 5.25,
    ground = 1.35,
    cornice = 9.7,
    parapet = 10.85;
  const front = wallFace(castleRing[0], castleRing[1]),
    L = front.length,
    mid = L / 2,
    tower = 5.5;
  for (let i = 0; i < 4; i++) {
    const F = wallFace(castleRing[i], castleRing[(i + 1) % 4]),
      w = F.length;
    plane(out, 'wall', F, 0, w, ground, parapet, 0, yellow);
    plane(out, 'stone', F, i ? -0.1 : 0, w + 0.1, site.baseY, ground, 0.1, plinth);
    if (detail) {
      quad4(out, 'stone', F.P(-0.1, ground, 0.1), F.P(w + 0.1, ground, 0.1), F.P(w, ground, 0), F.P(0, ground, 0), plinth);
      fbox(out, 'stone', F, -0.3, w + 0.3, cornice, cornice + 0.36, 0, 0.32, cream);
      fbox(out, 'stone', F, -0.2, w + 0.2, belt, belt + 0.28, 0, 0.2, cream);
      battlements(out, F, 0, w, parapet, parapet + 0.42, -0.35, 0, [0, 2.4, 0.72, 0.52][detail], yellow);
      quad4(out, 'wall', F.P(w, parapet, 0), F.P(w, parapet, -0.35), F.P(0, parapet, -0.35), F.P(0, parapet, 0), yellow);
      quad4(out, 'wall', F.P(w - 0.35, parapet - 0.6, -0.35), F.P(0.35, parapet - 0.6, -0.35), F.P(0, parapet, -0.35), F.P(w, parapet, -0.35), yellow);
    }
    if (detail > 1 && !i) {
      fbox(out, 'stone', F, 1.3, mid - tower - 1.4, 9.38, 9.47, 0, 0.09, cream);
      fbox(out, 'stone', F, mid + tower + 1.4, w - 1.3, 9.38, 9.47, 0, 0.09, cream);
      for (const u of [0, w - 1.25]) fbox(out, 'wall', F, u, u + 1.25, ground, cornice, 0, 0.1, yellow);
    }
    const columns = i ? (i === 2 ? [4, 8.5, 25, 29.5] : [3.6, 9.2, 14.8]) : [mid - 12.8, mid - 9.65, mid + 9.65, mid + 12.8];
    for (const u of columns) {
      pointed(out, F, u, 6.42, 1.22, 2.45, 0.05, detail);
      pointed(out, F, u, 1.62, 1.28, 2.55, 0.05, detail);
    }
  }
  // The middle rises a little above the sides.
  fbox(out, 'wall', front, mid - tower, mid + tower, 10.4, 11.72, -5, 0.02, yellow);
  if (detail) {
    fbox(out, 'stone', front, mid - tower, mid + tower, 11.32, 11.6, 0, 0.3, cream);
    battlements(out, front, mid - tower + 1.8, mid + tower - 1.8, 11.72, 12.05, -0.35, 0.02, [0, 1.9, 0.72, 0.52][detail], yellow);
  }
  pointed(out, front, mid, 5.68, 2.28, 4.3, 0.06, detail, { stones: 0.42 });
  pointed(out, front, mid, 0.3, 2.25, 4.1, 0.12, detail, { stones: 0.6, color: wood, jambs: true });
  if (detail > 1) fbox(out, 'wall', front, mid - 1.12, mid + 1.12, 2.75, 2.98, 0.13, 0.17, yellow);
  if (detail > 1) {
    const step = (i, y) => fbox(out, 'stone', front, mid - 3.2 - i * 0.3, mid + 3.2 + i * 0.3, -1.2, y, 0.1, 1.2 + i * 0.4, sill);
    step(0, 0.3);
    step(1, 0.14);
  }
  if (detail > 2) {
    lettering(out, front, 'MUSEO', mid - 3.6, 4.75, 0.42, 0.03);
    lettering(out, front, 'DE LOS', mid - 3.6, 4.18, 0.42, 0.03);
    lettering(out, front, 'NIÑOS', mid - 3.6, 3.6, 0.42, 0.03);
    for (const [text, u, y] of [
      ['CENTRO', 2.4, 4.72],
      ['COSTARRICENSE', 1.86, 4.4],
      ['DE LA CIENCIA', 1.98, 4.08],
      ['Y LA CULTURA', 2.02, 3.76],
    ])
      lettering(out, front, text, mid + u, y, 0.19, 0.03);
  }
  for (const s of [-1, 1]) {
    const c = front.P(mid + s * tower, 0, 0.35),
      center = [c[0], c[2]],
      r = 1.52;
    turn(out, center, n, r + 0.1, r + 0.1, site.baseY, ground, 'stone', plinth);
    turn(out, center, n, r, r, ground, 13.4, 'wall', yellow);
    crown(out, center, r + 0.28, 13.1, 14, n, 12, detail);
    if (!detail) continue;
    turn(out, center, n, r + 0.1, r, ground, ground, 'stone', plinth);
    for (const [y, h] of [[belt, 0.28], [cornice, 0.36]]) {
      turn(out, center, n, r + 0.24, r + 0.24, y, y + h, 'stone', cream);
      turn(out, center, n, r + 0.24, r, y + h, y + h, 'stone', cream);
      turn(out, center, n, r, r + 0.24, y, y, 'stone', cream);
    }
    const F = tangent(center, r * Math.cos(Math.PI / n) + 0.02, 0);
    for (const y of [1.65, 6.55]) pointed(out, F, 0, y, 0.78, 2.2, 0.05, detail, { stones: 0.18, ring: cream, lancet: true });
    if (detail > 1)
      for (let i = 0; i < 5; i++) {
        const q = (j) => {
          const a = Math.PI / 2 + (j * Math.PI) / 5,
            k = j % 2 ? 0.17 : 0.42;
          return F.P(k * Math.cos(a), 11.2 + k * Math.sin(a), 0.09);
        };
        fan(out, 'brick', [F.P(0, 11.2, 0.09), q(2 * i - 1), q(2 * i), q(2 * i + 1)], maroon);
      }
  }
  // Pale metal roof behind the battlements.
  const P = (u, y, d) => front.P(u, y, d),
    D = 18.3,
    e = 0.35;
  const eave = 10.2,
    ridge = 11.2;
  const a = P(e, eave, -e),
    b = P(L - e, eave, -e),
    c = P(L - e, eave, -D + e),
    d = P(e, eave, -D + e),
    g = P(6.5, ridge, -D / 2),
    k = P(L - 6.5, ridge, -D / 2);
  quad4(out, 'roof', a, b, k, g, zinc);
  quad4(out, 'roof', c, d, g, k, tint(zinc, 0.95));
  tri(out, 'roof', b, c, k, tint(zinc, 0.98));
  tri(out, 'roof', d, a, g, tint(zinc, 0.98));
  // Raised middle under a broad white eave with round corners, seen over the parapet from the road.
  const steps = detail > 1 ? 4 : detail,
    [half, back, bend] = [10.6, 15.6, 3],
    line = [];
  for (const [u, w, from] of [
    [mid - half + bend, -3.4 - bend, Math.PI / 2],
    [mid - half + bend, -back + bend, Math.PI],
    [mid + half - bend, -back + bend, 1.5 * Math.PI],
    [mid + half - bend, -3.4 - bend, 0],
  ])
    for (let i = 0; i <= steps; i++) {
      const a = from + (steps ? ((Math.PI / 2) * i) / steps : Math.PI / 4),
        reach = steps ? bend : bend * Math.SQRT2;
      line.push([u + reach * Math.cos(a), w + reach * Math.sin(a)]);
    }
  const middle = [mid, (-3.4 - back) / 2],
    ring = line.map(([u, w]) => [
      P(middle[0] + (u - middle[0]) * 0.92, 10.2, middle[1] + (w - middle[1]) * 0.86),
      P(u, 12.05, w),
      P(u, 12.45, w),
      P(middle[0] + (u - middle[0]) * 0.55, 13.75, middle[1] + (w - middle[1]) * 0.12),
    ]);
  const up = ([x, , z], y) => [x, y, z];
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    if (Math.hypot(p[1][0] - q[1][0], p[1][2] - q[1][2]) < 0.01) continue;
    quad4(out, 'wall', q[0], p[0], up(p[0], 12.05), up(q[0], 12.05), ivory);
    quad4(out, 'roof', up(q[0], 12.05), up(p[0], 12.05), p[1], q[1], pearl);
    quad4(out, 'roof', q[1], p[1], p[2], q[2], pearl);
    quad4(out, 'roof', q[2], p[2], p[3], q[3], tint(pearl, 0.96));
  }
  fan(out, 'roof', ring.map((p) => p[3]).toReversed(), tint(pearl, 1.02));
}
/** The plain link between the castle and the wings, hidden behind the castle in every open photograph. */
function link(out) {
  const [x0, x1, z0, z1, eave, ridge] = [-64.8, -57.4, 45.2, 67.6, 8.8, 10],
    mid = (x0 + x1) / 2;
  const west = facade([x0, z0], [0, 1]),
    east = facade([x1, z1], [0, -1]);
  plane(out, 'wall', west, 0, z1 - z0, site.baseY, eave, 0, yellow);
  plane(out, 'wall', east, 0, z1 - z0, site.baseY, eave, 0, yellow);
  tri(out, 'wall', [x0, eave, z1], [x1, eave, z1], [mid, ridge, z1], yellow);
  tri(out, 'wall', [x1, eave, z0], [x0, eave, z0], [mid, ridge, z0], yellow);
  quad4(out, 'roof', [x0, eave, z0], [x0, eave, z1], [mid, ridge, z1], [mid, ridge, z0], zinc);
  quad4(out, 'roof', [x1, eave, z1], [x1, eave, z0], [mid, ridge, z0], [mid, ridge, z1], tint(zinc, 0.96));
}
/** Round court pavilions: tall arches under a pale cone. */
function pavilions(out, detail) {
  const n = [8, 16, 20, 30][detail];
  for (const { center, r, eave, apex, arches } of [
    { center: [-43.9, 55.8], r: 6, eave: 10.8, apex: 12.4, arches: 10 },
    { center: [-76.05, 54.2], r: 4.6, eave: 9.6, apex: 10.8, arches: 8 },
    { center: [-119.3, 35.5], r: 6.5, eave: 6.6, apex: 8.6, arches: 0 },
  ]) {
    turn(out, center, n, r, r, site.baseY, eave, 'wall', yellow);
    cone(out, center, n, r + 0.45, eave, apex, 'roof', pearl);
    if (!detail) continue;
    turn(out, center, n, r + 0.45, r + 0.45, eave - 0.3, eave, 'stone', cream);
    turn(out, center, n, r, r + 0.45, eave - 0.3, eave - 0.3, 'stone', cream);
    for (let i = 0; i < arches; i++) {
      const F = tangent(center, r * Math.cos(Math.PI / n) + 0.03, (2 * Math.PI * (i + 0.5)) / arches);
      pointed(out, F, 0, eave - 4.2, r * 0.42, 3.5, 0.06, detail, { stones: 0.22, ring: cream });
    }
  }
}
/** The dark dome over the old observation point where the wings meet. */
function dome(out, detail) {
  const center = site.rotunda.point,
    n = [8, 12, 20, 28][detail],
    rows = [3, 4, 6, 8][detail];
  turn(out, center, n, 4.1, 4.1, 8.2, 12, 'wall', ivory);
  if (detail) {
    turn(out, center, n, 4.45, 4.45, 11.7, 12.1, 'stone', cream);
    turn(out, center, n, 4.45, 3.7, 12.1, 12.1, 'stone', cream);
  }
  for (let i = 0; i < rows; i++) {
    const a = (Math.PI / 2) * (i / rows) * 0.9,
      b = (Math.PI / 2) * ((i + 1) / rows) * 0.9;
    turn(out, center, n, 3.75 * Math.cos(a), 3.75 * Math.cos(b), 12.1 + 4.1 * Math.sin(a), 12.1 + 4.1 * Math.sin(b), 'roof', lead);
  }
  turn(out, center, Math.min(n, 12), 1, 1, 16, 17.1, 'roof', tint(lead, 1.15));
  cone(out, center, Math.min(n, 12), 1.15, 17.1, 18, 'roof', lead);
}
/** Battlemented wall east of the castle with the auditorium gate and a corner turret. */
function frontWall(out, detail) {
  const F = facade([-45.2, 81.6], [1, 0]),
    L = 40.7,
    top = 5.4,
    g0 = 15.4,
    g1 = 23.6;
  for (const [a, b] of [[0, g0], [g1, L]]) {
    fbox(out, 'wall', F, a, b, site.baseY, top, -0.5, 0, yellow);
    if (!detail) continue;
    battlements(out, F, a, b, top, top + 0.5, -0.5, 0, detail > 1 ? 0.8 : 2.6, yellow);
    if (detail > 1)
      for (let u = a + 0.3; u < b; u += (b - a - 0.6) / 3 - 0.001) fbox(out, 'wall', F, u - 0.2, u + 0.2, site.baseY, top - 0.2, 0, 0.12, ivory);
  }
  fbox(out, 'wall', F, g0, g1, site.baseY, 7.7, -1.1, 0.25, yellow);
  const G = facade([-45.2, 81.85], [1, 0]),
    B = facade([-45.2 + g1, 80.5], [-1, 0]);
  if (detail) battlements(out, F, g0, g1, 7.7, 8.2, -0.5, 0.25, detail > 1 ? 0.7 : 2, yellow);
  if (detail) fbox(out, 'stone', G, g0 - 0.1, g1 + 0.1, 7.3, 7.5, 0, 0.12, cream);
  pointed(out, G, (g0 + g1) / 2, -0.4, 4.3, 6.4, 0.05, detail, { stones: 0.35, ring: cream });
  pointed(out, B, (g1 - g0) / 2, -0.4, 4.3, 6.4, 0.05, detail, { stones: 0 });
  const center = [-45.2 + L, 81.4],
    n = [6, 10, 14, 20][detail];
  turn(out, center, n, 1.5, 1.5, site.baseY, 7.9, 'wall', yellow);
  crown(out, center, 1.75, 8, 8.8, n, 10, detail);
  // Concrete fins on the high west wall of the auditorium hall.
  const H = wallFace([-35.586444, 62.349802], [-17.940273, 68.231859]);
  for (const u of [2, 8.6, 15.2]) fbox(out, 'stone', H, u - 0.55, u + 0.55, site.baseY, 14.6, -0.4, 0.75, plinth);
}
function model(out, detail) {
  for (const section of site.parts) perimeter(out, section, detail);
  castle(out, detail);
  link(out);
  pavilions(out, detail);
  dome(out, detail);
  frontWall(out, detail);
}
const options = (maxTriangles) => ({ grade: 0, maxTriangles });
export const buildSkyline = outward((out) => model(out, 0), options(1000));
export const buildDistrict = outward((out) => model(out, 1), options(4000));
export const buildStreet = outward((out) => model(out, 2), options(16000));
export const buildCloseup = outward((out) => model(out, 3), options(40000));
