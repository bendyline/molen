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
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.93 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.56 },
  greenGlass: { slot: 'window', graph: 'window_grid_emerald', roughness: 0.54 },
  goldGlass: { slot: 'window', graph: 'window_grid_gold', roughness: 0.64 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.74 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
};
const C = {
  pale: rgb('c8beb0'),
  lobby: rgb('b5a89b'),
  stone: rgb('bbb4a7'),
  base: rgb('a99f91'),
  glass: rgb('596b79'),
  green: rgb('668781'),
  bronze: rgb('9a8f73'),
  silver: rgb('77909c'),
  crown: rgb('899ea7'),
  dark: rgb('55616a'),
  trim: rgb('aab3b7'),
  roof: rgb('8c908a'),
  copper: rgb('8d9e8b'),
  beam: rgb('839495'),
};
const xyz = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const planar = (ring, c, t) => ring.map((p) => mix(c, p, t));

function stoneBays(out, ring, y0, y1, detail, oak) {
  const shade = oak ? C.dark : C.glass;
  for (const [i, p] of ring.entries()) {
    const f = wallFace(p, ring[(i + 1) % ring.length]);
    if (f.length < (detail ? 1.71 : 4.3) || y1 - y0 < (detail ? 1.83 : 24)) continue;
    const rows = Math.max(1, Math.round((y1 - y0) / (oak ? 4.15 : 3.83)));
    const n = Math.max(1, Math.round(f.length / (detail > 1 ? 2.63 : detail ? 3.42 : 7.2)));
    for (let j = 0; j < n; j++) {
      const u = (f.length * (j + 0.5)) / n;
      const w = Math.min(oak ? 0.92 : 0.83, (f.length / n) * 0.31);
      const L = y0 + 0.47,
        H = y1 - 0.54;
      const draw = (lo, hi) =>
        glassWall(
          out,
          'glass',
          [
            f.P(u - w, lo, 0.027),
            f.P(u + w, lo, 0.027),
            f.P(u + w, hi, 0.027),
            f.P(u - w, hi, 0.027),
          ],
          w * 2.1,
          oak ? 4.15 : 3.83,
          shade,
        );
      if (detail < 2 || rows > 44) {
        draw(L, H);
        continue;
      }
      const stride = detail === 2 ? 2 : 1;
      for (let k = 0; k < rows; k += stride) {
        const step = (H - L) / rows;
        draw(L + k * step, Math.min(H, L + (k + stride * 0.72) * step));
      }
    }
    if (detail && f.length > 3.2 && y1 - y0 > 5.7)
      fbox(out, 'trim', f, 0.015, f.length - 0.015, y1 - 0.57, y1 - 0.21, 0, 0.121, C.lobby);
  }
}

function flatGlass(out, site, part, low, top, detail) {
  const ring = outwardRing(part.ring),
    type = part.style;
  const bronze = type === 'pemex',
    green = type === 'curved',
    silver = type === 'silver';
  const slot = green ? 'greenGlass' : bronze ? 'goldGlass' : 'glass';
  const color = bronze ? C.bronze : green ? C.green : silver ? C.silver : C.crown;
  const soffit =
    part.kind === 'sloping'
      ? (p) => {
          const {
            slopeOrigin,
            slopeAxis,
            slopeRange: [a, b],
          } = site;
          const u = p.reduce((v, x, i) => v + (x - slopeOrigin[i]) * slopeAxis[i], 0);
          return top - part.slope * (1 - Math.max(0, Math.min(1, (u - a) / (b - a))));
        }
      : () => top;
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      f = wallFace(p, q);
    if (f.length < 0.011) continue;
    const h0 = soffit(p),
      h1 = soffit(q);
    const base = [xyz(p, low), xyz(q, low)];
    const tint = silver && i % 6 === 3 ? C.dark : color;
    glassWall(
      out,
      slot,
      [...base, xyz(q, h1), xyz(p, h0)],
      bronze ? 2.18 : 2.49,
      bronze ? 3.91 : 4.08,
      tint,
    );
    const h = Math.min(h0, h1);
    if (silver && detail && f.length > 2.51 && h - low > 20) {
      const n = detail > 1 ? Math.max(1, Math.floor(f.length / 4.41)) : f.length > 9 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        const u = (f.length * (j + 0.25)) / n;
        fbox(
          out,
          'trim',
          f,
          u - 0.1,
          u + 0.14,
          low + 0.28,
          h - 0.23,
          0.001,
          0.137,
          i % 2 ? C.dark : C.trim,
        );
      }
    }
    if (bronze) {
      const rows = Math.floor((h - low) / 4.01);
      const stride = [10, 5, 3, 2][detail];
      for (let j = 0; j < rows; j += stride) {
        const y = low + ((j + 0.88) * (h - low)) / rows;
        fbox(out, 'trim', f, 0.007, f.length - 0.007, y, y + 0.14, -0.009, 0.084, C.trim);
      }
      if (f.length > 2.1)
        fbox(out, 'trim', f, f.length * 0.83, f.length * 0.89, low, h, -0.035, 0.14, C.dark);
    }
    if (green && h - low > 95 && detail && f.length > 3.38) {
      const n = detail > 1 ? 5 : 3;
      for (let j = 0; j < n; j++) {
        const y = low + 10 + ((h - low - 28) * j) / n;
        const y2 = y + ((h - low - 28) / n) * 0.897;
        const a = j % 2 ? f.length - 0.05 : 0.05,
          b = f.length - a;
        quad4(
          out,
          'trim',
          f.P(a, y - 0.18, 0.043),
          f.P(b, y2 - 0.18, 0.043),
          f.P(b, y2 + 0.16, 0.043),
          f.P(a, y + 0.16, 0.043),
          C.beam,
        );
      }
    }
  }
  return ring;
}

function raisedMechanicalCrown(out, ring, bottom, top, detail) {
  extrude(out, 'stone', ring, bottom, bottom + 0.43, C.dark);
  extrude(out, 'trim', ring, top - 0.65, top, C.dark, {
    bottom: true,
    topSlot: 'roof',
    topColor: C.roof,
  });
  for (const [i, p] of ring.entries()) {
    const f = wallFace(p, ring[(i + 1) % ring.length]);
    if (f.length < 1.34) continue;
    const count = detail ? Math.max(1, Math.round(f.length / 6.0)) : 1;
    for (let j = 0; j < count; j++) {
      const x = (f.length * (j + 0.11)) / count;
      fbox(out, 'trim', f, x - 0.15, x + 0.15, bottom + 0.38, top - 0.6, -0.135, 0.11, C.dark);
    }
    if (detail)
      quad4(
        out,
        'trim',
        f.P(0, bottom + 1.92, 0.04),
        f.P(f.length, bottom + 1.92, 0.04),
        f.P(f.length, bottom + 2.07, 0.04),
        f.P(0, bottom + 2.07, 0.04),
        C.trim,
      );
  }
}

function pyramid(out, ring, center, eave, top, detail, copper) {
  const roof = copper ? C.copper : C.roof;
  const layers =
    detail > 1
      ? [
          [0, 1],
          [0.37, 0.65],
          [0.74, 0.29],
          [1, 0.021],
        ]
      : [
          [0, 1],
          [1, 0.021],
        ];
  for (let j = 1; j < layers.length; j++) {
    const [a, ar] = layers[j - 1],
      [b, br] = layers[j];
    const low = planar(ring, center, ar),
      high = planar(ring, center, br);
    for (const [i, p] of low.entries()) {
      const k = (i + 1) % low.length;
      const x = xyz(p, eave + (top - eave) * a),
        y = xyz(low[k], eave + (top - eave) * a);
      const z = xyz(high[k], eave + (top - eave) * b),
        w = xyz(high[i], eave + (top - eave) * b);
      tri(out, 'roof', x, y, z, roof);
      tri(out, 'roof', x, z, w, roof);
    }
  }
  return planar(ring, center, 0.021);
}

export function buildDowntownTower(output, site, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const g = site.grade;
  extrude(out, 'base', site.outline, site.foundation, g + 0.34, C.base);
  for (const p of site.volumes) {
    const bottom = g + Math.max(0.331, p.bottom),
      top = g + p.top;
    const ring = outwardRing(p.ring);
    if (p.kind === 'open-crown') {
      raisedMechanicalCrown(out, ring, bottom, top, detail);
      continue;
    }
    const eave = p.kind === 'pyramid' ? top - p.slope : top;
    if (p.style === 'stone') {
      extrude(out, 'stone', ring, bottom, eave, C.stone, { top: false, bottom: p.bottom > 0 });
      stoneBays(out, ring, bottom, eave, detail, site.id === 'key_tower');
    } else {
      flatGlass(out, site, p, bottom, eave, detail);
      if (
        p.bottom > 0 &&
        !out.addCap(
          'roof',
          'metric:uv',
          ring,
          [],
          () => bottom,
          [0, -1, 0],
          (v) => v,
          C.roof,
        )
      )
        throw new Error('Tower soffit could not be triangulated');
    }
    const roofRing =
      p.kind === 'pyramid'
        ? pyramid(out, ring, p.center, eave, top, detail, site.id === '200_vesey_street')
        : ring;
    const height =
      p.kind === 'sloping'
        ? (v) => {
            const s =
              (v[0] - site.slopeOrigin[0]) * site.slopeAxis[0] +
              (v[1] - site.slopeOrigin[1]) * site.slopeAxis[1];
            const [a, b] = site.slopeRange;
            return top - p.slope * (1 - Math.max(0, Math.min(1, (s - a) / (b - a))));
          }
        : () => top;
    if (!out.addCap('roof', 'metric:uv', roofRing, [], height, [0, 1, 0], (v) => v, C.roof))
      throw new Error('Tower roof cap was not triangulated');
  }
}
