import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 1 },
  soil: { slot: 'foundation', graph: 'earth_rammed', roughness: 1 },
};

const limestone = ['b6a994', 'bfb39d', 'a99d89', 'bbae97', 'c7b9a2'].map(rgb);
const sill = rgb('aca18e');
const dark = rgb('6c6151');
const inside = rgb('554c40');
const earth = rgb('a49f84');
const pebbles = rgb('a99980');
const pale = rgb('c6b79c');
const mix = (a, b, t) => a.map((p, i) => p + (b[i] - p) * t);
const offset = (p, v, d) => [p[0] + v[0] * d, p[1], p[2] + v[1] * d];

function niche(out, p, u0, u1, v0, v1, throat, detail, shade) {
  const plane = (a, b, c, d) => quad4(out, 'rock', p(a, c), p(b, c), p(b, d), p(a, d), shade);
  if (!throat) {
    plane(u0, u1, v0, v1);
    return;
  }
  const { left, right, base, top, depth } = throat;
  plane(u0, u1, v0, base);
  plane(u0, left, base, top);
  plane(right, u1, base, top);
  plane(u0, u1, top, v1);
  const A = p(left, base),
    B = p(right, base),
    C = p(right, top),
    D = p(left, top);
  const aa = p(left, base, depth),
    bb = p(right, base, depth),
    cc = p(right, top, depth),
    dd = p(left, top, depth);
  quad4(out, 'rock', aa, bb, cc, dd, inside);
  quad4(out, 'rock', A, B, bb, aa, sill);
  quad4(out, 'rock', B, C, cc, bb, dark);
  quad4(out, 'rock', D, A, aa, dd, sill);
  quad4(out, 'rock', C, D, dd, cc, dark);
  if (detail > 1) {
    const along = mix(A, B, 0.5),
      lip = mix(aa, bb, 0.51);
    const tapered = mix(A, B, 0.14),
      back = mix(aa, bb, 0.27);
    quad4(out, 'rock', tapered, along, lip, back, sill);
  }
}

function face(out, s, detail) {
  const { strips, cells, up, rows } = s.face;
  for (let i = 0; i + 1 < strips.length; i++) {
    const a = strips[i],
      b = strips[i + 1];
    // Four measured contours bound the fore slope, cliff foot, crown and upper slope.
    const q = (key, part) => mix(a[key], b[key], part);
    const band = (lo, hi) => {
      if (s.kind !== 'chapel' || detail < 2) {
        quad4(out, 'soil', a[lo], b[lo], b[hi], a[hi], earth);
        return;
      }
      const p = (u, v) => {
        const p = mix(q(lo, u), q(hi, u), v);
        const ridge = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
        p[1] += ridge * (0.21 + 0.47 * Math.sin(u * 12.7 + v * 4.3 + i * 2.37));
        return p;
      };
      for (let j = 0; j < 3; j++) {
        for (let k = 0; k < 3; k++) {
          const u = j / 3,
            v = k / 3,
            x = (j + 1) / 3,
            y = (k + 1) / 3;
          quad4(
            out,
            'soil',
            p(u, v),
            p(x, v),
            p(x, y),
            p(u, y),
            (j + k) % 3 === 0 ? pebbles : earth,
          );
        }
      }
    };
    band('front', 'foot');
    band('crest', 'rear');
    const intervals = [0, ...rows, 1];
    const p = (u, v, depth = 0) => offset(mix(q('foot', u), q('crest', u), v), up, depth);
    for (let j = 0; j + 1 < intervals.length; j++) {
      const lo = intervals[j],
        hi = intervals[j + 1],
        cell = cells[i][j];
      const retain = cell && (detail > 0 || cell.major || (i % 2 === 0 && j === 1));
      niche(
        out,
        p,
        0,
        1,
        lo,
        hi,
        retain ? cell : undefined,
        detail,
        limestone[(3 * i + 2 * j) % limestone.length],
      );
    }
  }
}

function palace(out, s, detail) {
  extrude(out, 'soil', s.outline, s.foundation, s.grade + 0.035, earth);
  for (const { a, b, y, z, h, w } of s.walls) {
    const f = wallFace(a, b);
    const n = detail > 1 ? Math.max(1, Math.round(f.length / 2.45)) : 1;
    for (let i = 0; i < n; i++) {
      const u = (f.length * i) / n,
        v = (f.length * (i + 1)) / n,
        delta = detail > 0.5 ? (((i * 17) % 5) - 2) * 0.075 : 0;
      const bottom = Math.min(y, z) - 0.34,
        top = y + ((z - y) * (i + 0.5)) / n + h + delta;
      fbox(
        out,
        'rubble',
        f,
        u,
        v - 0.018,
        bottom,
        top,
        -w * 0.5,
        w * 0.5,
        i % 3 === 1 ? pale : pebbles,
      );
      if (detail > 1 && i % 2 === 0)
        fbox(
          out,
          'rock',
          f,
          u + 0.027,
          v - 0.043,
          top - 0.17,
          top + 0.074,
          -w * 0.46,
          w * 0.45,
          pale,
        );
    }
  }
}

export function buildPantalica(target, s, detail) {
  const out = withFootprintCaps(target);
  if (s.kind === 'palace') palace(out, s, detail);
  else face(out, s, detail);
}
