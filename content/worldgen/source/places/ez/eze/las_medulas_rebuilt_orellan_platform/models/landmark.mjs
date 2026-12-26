import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = {
  wood: surface('wall', 'wood_plain', 0.81),
  steel: surface('trim', 'metal_stainless_beadblasted', 0.56, 0.62),
  footing: surface('foundation', 'concrete_plain', 0.96),
};
const colors = palette({
  wood: 'bcb59e',
  pale: 'c9c2ac',
  groove: '7c7154',
  steel: '929c9d',
  footing: '96938a',
});
const norm = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
};
const roadDistance = ([x, z]) =>
  Math.min(
    ...site.roadClearance.segments.map(([a, b]) => {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
    }),
  );
const point = (s, t, d = 0, h = 0) => {
  const n = norm(s.a, s.b),
    x = s.a[0] + (s.b[0] - s.a[0]) * t,
    z = s.a[2] + (s.b[2] - s.a[2]) * t;
  while (roadDistance([x + n[0] * d, z + n[1] * d]) < 3.16 && Math.abs(d) > 0.001) d *= 0.98;
  return [x + n[0] * d, s.a[1] + (s.b[1] - s.a[1]) * t + h, z + n[1] * d];
};
function woodBeam(out, a, b, width, depth, color = colors.wood) {
  // Metric UV follows the beam length; the shared wood grain therefore follows each real board.
  const wrap = {
    ...out,
    addQuad(slot, ref, p, n, uv, c) {
      const axis = b.map((v, i) => v - a[i]),
        l = Math.hypot(...axis);
      const tangent = axis.map((v) => v / l);
      const side = [
        n[1] * tangent[2] - n[2] * tangent[1],
        n[2] * tangent[0] - n[0] * tangent[2],
        n[0] * tangent[1] - n[1] * tangent[0],
      ];
      out.addQuad(
        slot,
        'metric:uv',
        p,
        n,
        p.map((q) => [
          q.reduce((sum, v, i) => sum + (v - a[i]) * tangent[i], 0),
          q.reduce((sum, v, i) => sum + (v - a[i]) * side[i], 0),
        ]),
        c,
      );
    },
  };
  beam(wrap, 'wood', a, b, width, depth, color);
}
function deck(out, s, lod) {
  const dx = s.b[0] - s.a[0],
    dz = s.b[2] - s.a[2],
    length2 = dx * dx + dz * dz,
    y = (p) =>
      s.a[1] + ((s.b[1] - s.a[1]) * ((p[0] - s.a[0]) * dx + (p[1] - s.a[2]) * dz)) / length2;
  if (s.role.startsWith('stairs') && lod > 0) {
    const length = Math.sqrt(length2),
      steps = Math.max(2, Math.ceil(Math.abs(s.b[1] - s.a[1]) / 0.18));
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps,
        p = point(s, t, 0),
        n = norm(s.a, s.b),
        h = s.a[1] + ((s.b[1] - s.a[1]) * (i + 1)) / steps;
      const a = [p[0] - (n[0] * s.width) / 2, h - 0.055, p[2] - (n[1] * s.width) / 2],
        b = [p[0] + (n[0] * s.width) / 2, h - 0.055, p[2] + (n[1] * s.width) / 2];
      woodBeam(out, a, b, length / steps + 0.01, 0.11);
    }
  } else {
    for (const poly of s.polygons) {
      const flat = poly.flat(),
        holes = [];
      let count = poly[0].length;
      for (const r of poly.slice(1)) {
        holes.push(count);
        count += r.length;
      }
      const indices = earcut(flat.flat(), holes);
      for (let i = 0; i < indices.length; i += 3) {
        const p = indices.slice(i, i + 3).map((j) => [flat[j][0], y(flat[j]), flat[j][1]]);
        face(out, 'wood', p, [0, 1, 0], colors.wood);
        face(
          out,
          'wood',
          p.map(([x, h, z]) => [x, h - 0.1, z]),
          [0, -1, 0],
          colors.wood,
        );
      }
      for (const ring of poly)
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i],
            b = ring[(i + 1) % ring.length];
          face(
            out,
            'wood',
            [
              [a[0], y(a) - 0.1, a[1]],
              [b[0], y(b) - 0.1, b[1]],
              [b[0], y(b), b[1]],
              [a[0], y(a), a[1]],
            ],
            [b[1] - a[1], 0, a[0] - b[0]],
            colors.wood,
          );
        }
    }
    if (lod >= 2) {
      const length = Math.sqrt(length2),
        step = lod === 2 ? 0.48 : 0.16;
      for (let u = 1.5; u < length - 1.5; u += step) {
        const t = u / length;
        const a = point(s, t, -s.width / 2 + 0.03, 0.002),
          b = point(s, t, s.width / 2 - 0.03, 0.002);
        woodBeam(out, a, b, 0.008, 0.002, colors.groove);
      }
    }
  }
}
function rail(out, s, side, lod) {
  const length = Math.hypot(s.b[0] - s.a[0], s.b[2] - s.a[2]),
    bay = lod === 0 ? 12 : lod === 1 ? 7 : lod === 2 ? 2.6 : 2,
    segments = Math.max(1, Math.ceil(length / bay));
  if (lod === 0) {
    woodBeam(
      out,
      point(s, 0, side * (s.width / 2 - 0.06), 1.05),
      point(s, 1, side * (s.width / 2 - 0.06), 1.05),
      0.11,
      0.1,
    );
    return;
  }
  const allowed = (t) =>
    !site.connections.some((p) => Math.hypot(point(s, t)[0] - p[0], point(s, t)[2] - p[2]) < 1.8);
  const bench = s.role === 'main' && side === -1;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    if (!allowed(t)) continue;
    const a = point(s, t, side * (s.width / 2 - 0.06), -0.19),
      b = point(s, t, side * (s.width / 2 - 0.06), 1.12);
    beam(out, 'steel', a, b, 0.065, 0.07, colors.steel);
    if (lod === 3) {
      const p = point(s, t, side * (s.width / 2 - 0.06), -0.04);
      box(
        out,
        'steel',
        [p[0] - 0.085, p[1] - 0.02, p[2] - 0.085],
        [p[0] + 0.085, p[1] + 0.015, p[2] + 0.085],
        colors.steel,
      );
    }
  }
  for (let i = 0; i < segments; i++) {
    const a = i / segments,
      b = (i + 1) / segments,
      m = (a + b) / 2;
    if (!allowed(m)) continue;
    if (bench) {
      for (const [h, shift] of lod < 2
        ? [
            [0.6, 0],
            [1.06, 0],
          ]
        : lod === 2
          ? [
              [0.22, -0.13],
              [0.43, -0.09],
              [0.64, -0.05],
              [0.85, 0],
              [1.06, 0.04],
            ]
          : [
              [0.22, -0.14],
              [0.37, -0.11],
              [0.52, -0.08],
              [0.67, -0.05],
              [0.82, -0.02],
              [0.97, 0.01],
              [1.12, 0.04],
            ]) {
        woodBeam(
          out,
          point(s, a, side * (s.width / 2 + shift), h),
          point(s, b, side * (s.width / 2 + shift), h),
          0.055,
          lod === 2 ? 0.18 : 0.14,
          colors.pale,
        );
      }
      woodBeam(
        out,
        point(s, a, side * (s.width / 2 - 0.32), 0.45),
        point(s, b, side * (s.width / 2 - 0.32), 0.45),
        0.5,
        0.065,
      );
    } else {
      woodBeam(
        out,
        point(s, a, side * (s.width / 2 - 0.06), 1.13),
        point(s, b, side * (s.width / 2 - 0.06), 1.13),
        0.11,
        0.065,
        colors.pale,
      );
      if (lod >= 2)
        for (const h of lod === 2 ? [0.3, 0.6, 0.95] : [0.25, 0.5, 0.75, 0.95])
          beam(
            out,
            'steel',
            point(s, a, side * (s.width / 2 - 0.06), h),
            point(s, b, side * (s.width / 2 - 0.06), h),
            0.009,
            0.009,
            colors.steel,
          );
    }
  }
}
function supports(out, s, lod) {
  if (lod === 0) return;
  for (const [i, p] of s.supports.entries()) {
    const n = norm(s.a, s.b);
    for (const [side, idx] of [
      [-1, 0],
      [1, 1],
    ]) {
      const [x, y, z] = p.center,
        off = side * s.width * 0.4,
        g = Math.min(y - 0.25, p.ground[idx] - 1.15);
      const bottom = [x + n[0] * off, g, z + n[1] * off],
        top = [bottom[0], y - 0.1, bottom[2]];
      beam(out, 'steel', bottom, top, 0.12, 0.12, colors.steel);
      if (lod >= 2)
        box(
          out,
          'footing',
          [bottom[0] - 0.22, g - 0.2, bottom[2] - 0.22],
          [bottom[0] + 0.22, g + 0.12, bottom[2] + 0.22],
          colors.footing,
        );
    }
    // The district level keeps every post but only every other cross beam.
    if (lod === 1 && i % 2 === 1) continue;
    const [x, y, z] = p.center;
    beam(
      out,
      'steel',
      [x - n[0] * s.width * 0.48, y - 0.16, z - n[1] * s.width * 0.48],
      [x + n[0] * s.width * 0.48, y - 0.16, z + n[1] * s.width * 0.48],
      0.1,
      0.15,
      colors.steel,
    );
  }
}
function build(out, lod) {
  for (const s of site.segments) {
    deck(out, s, lod);
    rail(out, s, -1, lod);
    rail(out, s, 1, lod);
    supports(out, s, lod);
  }
  for (const [s, t] of [
    [site.segments[0], 0],
    [site.segments[7], 1],
  ]) {
    for (const h of lod < 2 ? [1.05] : [0.25, 0.6, 1.05])
      woodBeam(
        out,
        point(s, t, -s.width / 2, h),
        point(s, t, s.width / 2, h),
        0.08,
        0.1,
        colors.pale,
      );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
