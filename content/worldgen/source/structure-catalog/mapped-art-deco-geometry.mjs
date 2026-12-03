import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from './curtain-wall-landmark-geometry.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.93 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.67 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.92 },
};
const C = {
  stone: rgb('d2c9b7'),
  plinth: rgb('aba297'),
  limestone: rgb('ddd5c5'),
  sunken: rgb('53616a'),
  sash: rgb('a8a49a'),
  cap: rgb('92938a'),
  tile: rgb('936046'),
};

function facadeBays(out, footprint, from, to, detail, pitch, bay, tall) {
  const ring = outwardRing(footprint);
  for (const [i, point] of ring.entries()) {
    const w = wallFace(point, ring[(i + 1) % ring.length]);
    if (w.length < (detail ? 1.45 : 2.61) || to - from < 1.2) continue;
    const n = Math.max(1, Math.round(w.length / (bay * [2.18, 1.24, 1, 1][detail])));
    for (let j = 0; j < n; j++) {
      const u = (w.length * (j + 0.5)) / n;
      const stoneTower = tall === 'stone';
      const half = stoneTower
        ? Math.min(0.59, (w.length / n) * 0.18)
        : Math.min(1.16, (w.length / n) * (tall ? 0.35 : 0.26));
      const opening = (y0, y1) =>
        glassWall(
          out,
          'glass',
          [
            w.P(u - half, y0, 0.021),
            w.P(u + half, y0, 0.021),
            w.P(u + half, y1, 0.021),
            w.P(u - half, y1, 0.021),
          ],
          half * 2.3,
          pitch,
          C.sunken,
        );
      if ((tall && !stoneTower) || !detail) opening(from, to);
      else {
        const count = Math.max(1, Math.round((to - from) / (stoneTower ? pitch * 2 : pitch)));
        const row = (to - from) / count;
        for (let y = 0; y < count; y++) opening(from + y * row, from + (y + 0.66) * row);
      }
      if (detail > 1 && tall && w.length > 3.3)
        fbox(
          out,
          'trim',
          w,
          u + half + 0.02,
          u + half + 0.2,
          from - 0.04,
          to,
          -0.022,
          0.17,
          C.limestone,
        );
    }
    if (detail && w.length > 2.3)
      fbox(
        out,
        'trim',
        w,
        0.012,
        w.length - 0.012,
        to + 0.14,
        to + 0.47,
        -0.035,
        0.19,
        C.limestone,
      );
    if (tall && to - from > 36)
      for (const y of [from + (to - from) * 0.32, from + (to - from) * 0.71])
        quad4(
          out,
          'trim',
          w.P(0.012, y, 0.035),
          w.P(w.length - 0.012, y, 0.035),
          w.P(w.length - 0.012, y + 0.83, 0.035),
          w.P(0.012, y + 0.83, 0.035),
          C.limestone,
        );
  }
}

function pyramid(out, part, grade, detail) {
  const h = grade + part.top;
  const lower = h - 11;
  const ring = outwardRing(part.ring);
  const layers = detail ? [0, 0.19, 0.41, 0.61, 0.78, 0.9, 1] : [0, 0.27, 0.63, 1];
  const vertex = (p, t) => [
    part.center[0] + (p[0] - part.center[0]) * (1 - 0.978 * t),
    lower + t * 11,
    part.center[1] + (p[1] - part.center[1]) * (1 - 0.978 * t),
  ];
  for (let j = 0; j < layers.length - 1; j++) {
    const low = layers[j],
      high = layers[j + 1];
    for (const [i, p] of ring.entries()) {
      const q = ring[(i + 1) % ring.length];
      const a = vertex(p, low),
        b = vertex(q, low),
        c = vertex(q, high),
        d = vertex(p, high);
      if (detail) {
        const line = a[1] + (d[1] - a[1]) * 0.22;
        const A = [a[0], line, a[2]],
          B = [b[0], line, b[2]];
        quad4(out, 'roof', a, b, B, A, C.sash);
        quad4(out, 'roof', A, B, c, d, C.cap);
      } else {
        tri(out, 'roof', a, b, c, C.cap);
        tri(out, 'roof', a, c, d, C.cap);
      }
    }
  }
  const cap = ring.map((p) => {
    const [x, , z] = vertex(p, 1);
    return [x, z];
  });
  if (
    !out.addCap(
      'roof',
      'metric:uv',
      cap,
      [],
      () => h,
      [0, 1, 0],
      (p) => p,
      C.cap,
    )
  )
    throw new Error('City Hall pyramid cap did not triangulate');
}

function gabledWing(out, part, eave) {
  const { roof } = part;
  const rise = Number(part.tags['roof:height']);
  const height = (point) => {
    const v = point.reduce((sum, x, i) => sum + (x - roof.center[i]) * roof.axis[i], 0);
    return eave + rise * Math.max(0, 1 - Math.abs(v - roof.ridge) / roof.half);
  };
  for (const [ring, ...holes] of roof.parts)
    if (!out.addCap('tile', 'metric:uv', ring, holes, height, [0, 1, 0], (p) => p, C.tile))
      throw new Error('City Hall wing roof did not triangulate');
  const ring = outwardRing(part.ring);
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    const a = [p[0], eave, p[1]],
      b = [q[0], eave, q[1]];
    const c = [q[0], height(q), q[1]],
      d = [p[0], height(p), p[1]];
    tri(out, 'masonry', a, b, c, C.limestone);
    tri(out, 'masonry', a, c, d, C.limestone);
  }
}

export function buildArtDecoLandmark(output, site, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const civic = site.id === 'los_angeles_city_hall';
  const grade = site.grade;
  if (civic) {
    extrude(out, 'plinth', site.outline, site.foundation, grade + 1.1, C.plinth, {
      holes: site.courts,
    });
    extrude(out, 'masonry', site.outline, grade + 1.1, grade + 20, C.limestone, {
      holes: site.courts,
      topSlot: 'roof',
      topColor: C.cap,
    });
    facadeBays(out, site.outline, grade + 1.8, grade + 18.8, detail, 3.65, 3.49, false);
    if (detail > 1)
      for (const r of site.courts)
        facadeBays(out, r.slice().reverse(), grade + 1.8, grade + 18.8, detail, 3.65, 3.52, false);
  }
  for (const part of site.volumes) {
    const crown = civic && part.tags['roof:shape'] === 'pyramidal';
    const roofRise = (civic && Number(part.tags['roof:height'])) || 0;
    const top = grade + part.top - roofRise;
    const base = grade + part.bottom;
    extrude(out, 'masonry', part.ring, base, top, civic ? C.limestone : C.stone, {
      top: !roofRise,
      topSlot: 'roof',
      topColor: C.cap,
    });
    facadeBays(
      out,
      part.ring,
      Math.max(base + 0.38, grade + 1.45),
      top - 0.99,
      detail,
      civic ? 4.06 : 3.67,
      civic ? 3.11 : 2.85,
      part.top - part.bottom > 28 && (civic ? 'stone' : 'limestone'),
    );
    if (crown) pyramid(out, part, grade, detail);
    if (part.roof) gabledWing(out, part, top);
  }
}
