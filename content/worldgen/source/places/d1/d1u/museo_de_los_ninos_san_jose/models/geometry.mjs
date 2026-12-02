/** The retained radially planned museum complex and its south-facing neo-Gothic entrance. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  brick: { slot: 'trim', graph: 'brick_flemish', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86, metallic: 0.03 },
  accents: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.12 },
  openings: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.1 },
};
const ochre = rgb('d5ac57'),
  ivory = rgb('dbc686'),
  sienna = rgb('a16a4d'),
  maroon = rgb('a05043');
const mortar = rgb('a8a195'),
  lime = rgb('c0baae'),
  tinted = rgb('464d4b'),
  wood = rgb('544339');
const sky = rgb('727a75'),
  weathered = rgb('8a7d6e'),
  brickShadow = rgb('895343'),
  black = rgb('3f4039');
const tones = {
  gallery: ochre,
  northwest: rgb('c1a865'),
  youth: rgb('ded0a9'),
  auditorium: rgb('c3b183'),
  east_museum: rgb('d2b476'),
  historic_centre: ochre,
};
const roofs = {
  gallery: sienna,
  northwest: weathered,
  youth: sky,
  auditorium: sky,
  east_museum: weathered,
  historic_centre: sienna,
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
function aperture(out, F, center, base, spring, rise, half, detail, opening = tinted) {
  const segments = detail >= 2 ? 8 : 5;
  const d = 0.061;
  plane(out, 'openings', F, center - half, center + half, base, spring, d, opening);
  const tip = (t, r, h, depth) =>
    F.P(center + t * r, spring + (1 - Math.pow(Math.abs(t), 0.83)) * h, depth);
  for (let i = 0; i < segments; i++) {
    const a = -1 + (i * 2) / segments,
      b = -1 + ((i + 1) * 2) / segments;
    const one = tip(a, half, rise, d),
      two = tip(b, half, rise, d);
    tri(out, 'openings', F.P(center, spring, d), two, one, opening);
    if (detail > 0) {
      quad4(
        out,
        'stone',
        one,
        two,
        tip(b, half + 0.14, rise + 0.14, 0.095),
        tip(a, half + 0.14, rise + 0.14, 0.095),
        i % 3 === 0 ? lime : mortar,
      );
    }
  }
  if (detail > 0) {
    plane(out, 'stone', F, center - half - 0.14, center - half, base, spring, 0.097, mortar);
    plane(out, 'stone', F, center + half, center + half + 0.14, base, spring, 0.097, mortar);
  }
  if (detail >= 2) {
    plane(
      out,
      'accents',
      F,
      center - 0.041,
      center + 0.041,
      base,
      spring + rise * 0.73,
      0.133,
      wood,
    );
    fbox(
      out,
      'stone',
      F,
      center - half - 0.21,
      center + half + 0.21,
      base - 0.12,
      base + 0.04,
      0.028,
      0.16,
      lime,
    );
  }
}
function perimeter(out, part, detail) {
  const { key, segments, eave, peak, axis, ridge, width } = part;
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
          mortar,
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
            0.13,
            0.12,
            maroon,
          );
        }
      }
      if (!exterior || !detail || F.length < (detail === 1 ? 4.8 : 3.5)) continue;
      const bays = Math.max(1, Math.round(F.length / (detail === 1 ? 5.7 : 3.55)));
      for (let j = 0; j < bays; j++) {
        const x = ((j + 0.5) * F.length) / bays;
        const grade = ga + ((gb - ga) * x) / F.length;
        const high = Math.max(4.35, grade + 4.93);
        if (key === 'auditorium') {
          plane(out, 'openings', F, x - 0.76, x + 0.76, high, high + 1.43, 0.07, tinted);
          continue;
        }
        aperture(
          out,
          F,
          x,
          high,
          high + 1.11,
          0.59,
          Math.min(0.61, (F.length / bays) * 0.27),
          detail,
        );
        if (detail >= 2 && F.length > 5.6)
          aperture(out, F, x, grade + 0.91, grade + 2.36, 0.54, 0.58, detail);
      }
    }
  }
  for (const { vertices, faces } of part.cap) {
    for (const [ia, ib, ic] of faces) {
      const [a, b, c] = [ia, ib, ic].map((i) => vertices[i].map(Math.fround));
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
function tower(out, { point: center, radius: r, grade, top, main }, detail) {
  const n = [8, 16, 24, 32][detail];
  const lip = top - 1.12;
  turn(out, center, n, r, r, site.baseY, grade + 0.58, 'stone', mortar);
  turn(out, center, n, r, r, grade + 0.58, lip - 0.43, 'wall', main ? ochre : ivory);
  turn(out, center, n, r + 0.04, r + 0.18, lip - 0.43, lip - 0.21, 'brick', brickShadow);
  turn(out, center, n, r + 0.18, r + 0.17, lip - 0.21, lip, 'brick', maroon);
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    above(
      out,
      'roof',
      flat(center, lip - 0.04),
      anglePoint(center, r, lip - 0.04, a),
      anglePoint(center, r, lip - 0.04, b),
      weathered,
    );
  }
  const merlons = main ? 10 : 8;
  for (let i = 0; i < merlons; i++) {
    const t = (2 * Math.PI * i) / merlons;
    const a = t - 0.1,
      b = t + 0.1;
    const p = (r, y, u) => anglePoint(center, r, y, u);
    const e = r + 0.16,
      inside = r - 0.46;
    const low = [p(e, lip, a), p(e, lip, b), p(inside, lip, b), p(inside, lip, a)];
    const high = low.map(([x, , z]) => [x, top, z]);
    quad4(out, 'brick', low[0], low[1], high[1], high[0], maroon);
    quad4(out, 'brick', high[0], high[1], high[2], high[3], maroon);
    if (detail > 0) {
      quad4(out, 'brick', low[1], low[2], high[2], high[1], brickShadow);
      quad4(out, 'brick', low[3], low[0], high[0], high[3], brickShadow);
      quad4(out, 'brick', low[2], low[3], high[3], high[2], brickShadow);
    }
  }
  if (!detail) return;
  for (const turn of main ? [-0.5, 0.04, 0.54] : [-0.67, 0.03, 0.67]) {
    const x = center[0] + (r + 0.034) * Math.sin(turn),
      z = center[1] + (r + 0.034) * Math.cos(turn);
    const q = [Math.cos(turn), -Math.sin(turn)];
    const F = wallFace([x - q[0], z - q[1]], [x + q[0], z + q[1]]);
    aperture(out, F, 1, grade + 5.23, grade + 7.02, 0.58, 0.43, detail);
  }
  if (main) {
    const y = top - 2.57,
      z = center[1] + r + 0.035;
    for (let i = 0; i < 10; i++) {
      const at = (j) => {
        const t = Math.PI / 2 + (j * Math.PI) / 5,
          r = j % 2 ? 0.21 : 0.52;
        return [center[0] + r * Math.cos(t), y + r * Math.sin(t), z];
      };
      tri(out, 'accents', [center[0], y, z], at(i), at(i + 1), black);
    }
  }
}
function coreRoof(out, detail) {
  const { point, radius, apex } = site.rotunda;
  const n = detail >= 2 ? 16 : 10;
  turn(out, point, n, radius, radius, 8.96, 10.42, 'wall', ivory);
  turn(out, point, n, radius + 0.36, 1.23, 10.42, apex, 'roof', sienna);
  for (let i = 0; i < n; i++)
    above(
      out,
      'roof',
      flat(point, apex),
      anglePoint(point, 1.23, apex, (2 * Math.PI * i) / n),
      anglePoint(point, 1.23, apex, (2 * Math.PI * (i + 1)) / n),
      sienna,
    );
}
function forecourt(out) {
  const { outline, triangles, y } = site.terrace;
  for (const { vertices, faces } of triangles)
    for (const [a, b, c] of faces) above(out, 'stone', vertices[a], vertices[b], vertices[c], lime);
  const ring = outwardRing(outline);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const floor = Math.max(a[1], b[1]) < 67.0 ? y - 0.58 : site.baseY;
    quad4(out, 'stone', flat(a, floor), flat(b, floor), flat(b, y), flat(a, y), lime);
  }
  const { x, z, depth, top, floor, width, count, skew, crown } = site.step;
  for (let i = 0; i < count; i++) {
    const progress = i / (count - 1),
      start = z + (depth * i) / count,
      end = z + (depth * (i + 1)) / count;
    const y = top + (floor - top) * progress;
    const height = (u) => y + progress * (skew * u + (crown * Math.abs(u)) / 4.5);
    const offsets = [-width * 0.5, 0, width * 0.5];
    for (let j = 0; j < 2; j++) {
      const u = offsets[j],
        v = offsets[j + 1];
      const a = [x + u, height(u), start],
        b = [x + v, height(v), start];
      const c = [x + v, height(v), end],
        d = [x + u, height(u), end];
      quad4(out, 'stone', d, c, b, a, lime);
      quad4(out, 'stone', [x + u, site.baseY, end], [x + v, site.baseY, end], c, d, mortar);
      if (j === 0)
        quad4(out, 'stone', [x + u, site.baseY, start], [x + u, site.baseY, end], d, a, mortar);
      else quad4(out, 'stone', [x + v, site.baseY, end], [x + v, site.baseY, start], b, c, mortar);
    }
  }
}
function entrance(out, detail) {
  const { center, front, width, datum } = site.marking;
  const a = [center - width * 0.5, front],
    b = [center + width * 0.5, front];
  const F = wallFace(a, b),
    mid = width * 0.5;
  fbox(out, 'wall', F, 0, width, datum, 8.7, -0.36, 0, ochre);
  aperture(out, F, mid, datum + 0.025, datum + 2.7, 1.19, 1.49, detail, wood);
  aperture(out, F, mid, 5.15, 6.61, 1.43, 1.31, detail, tinted);
  if (detail > 0) {
    fbox(out, 'brick', F, 0.1, width - 0.1, 8.35, 8.64, 0.012, 0.22, maroon);
    for (const u of [-1.43, 1.43])
      plane(
        out,
        'stone',
        F,
        mid + u - 0.11,
        mid + u + 0.11,
        datum + 0.045,
        datum + 2.66,
        0.164,
        lime,
      );
  }
}
function model(out, detail) {
  for (const section of site.parts) perimeter(out, section, detail);
  forecourt(out);
  entrance(out, detail);
  coreRoof(out, detail);
  for (const row of site.towers) tower(out, row, detail);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
