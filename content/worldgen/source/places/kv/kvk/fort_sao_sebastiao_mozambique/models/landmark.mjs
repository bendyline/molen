import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  coral: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  cap: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.97 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  soil: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
};
const color = {
  coral: [0.65, 0.567, 0.437],
  wash: [0.822, 0.769, 0.646],
  dark: [0.419, 0.373, 0.299],
  wet: [0.375, 0.392, 0.312],
  stone: [0.568, 0.508, 0.402],
  grass: [0.41, 0.49, 0.304],
  path: [0.745, 0.669, 0.529],
  shutter: [0.275, 0.276, 0.226],
};
const lerp = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((n, i) => lerp(n, b[i], t));
const diff = (a, b) => a.map((n, i) => n - b[i]);
const add = (a, b, s = 1) => a.map((n, i) => n + b[i] * s);
const shade = (v, t) => v.map((x) => x * t);
const rand = (i) => ((71 * i + 23 * (i % 17) + 11) % 163) / 162;
const p = ([x, z], y) => [x, y, z];
const forward = (ring, i) => ring[(i + 1) % ring.length];

function grade([x, z]) {
  const { origin, cellSize, stride, heights } = site.terrainGrid;
  const grid = (v, i) => Math.max(0, Math.min(stride - 1.000001, (v - origin[i]) / cellSize));
  const u = grid(x, 0),
    v = grid(z, 1),
    a = Math.floor(u),
    b = Math.floor(v);
  const get = (i, j) => heights[(b + j) * stride + a + i];
  return lerp(lerp(get(0, 0), get(1, 0), u - a), lerp(get(0, 1), get(1, 1), u - a), v - b);
}

function normal(a, b) {
  const [x, z] = diff(b, a),
    length = Math.hypot(x, z);
  return [-z / length, x / length];
}

function inset(ring, width) {
  return ring.map((a, i) => {
    const before = normal(ring[(i + ring.length - 1) % ring.length], a);
    const after = normal(a, forward(ring, i));
    const d = Math.max(0.65, 1 + before[0] * after[0] + before[1] * after[1]);
    return add(a, add(before, after), width / d);
  });
}

const ring = site.mainWalls.map((n) => n.point);
const feet = inset(ring, 0.12);
const brim = inset(ring, 1.6);
const deckEdge = inset(ring, 5.35);
const parapetBack = inset(ring, 2.57);

function twoFaces(out, material, a, b, c, d, paint) {
  tri(out, material, a, b, c, paint);
  tri(out, material, a, c, d, paint);
}

function curtain(out, edge, detail) {
  const next = (a) => forward(a, edge);
  const row = [
    (f) => blend(feet[edge], next(feet), f),
    (f) => blend(brim[edge], next(brim), f),
    (f) => blend(deckEdge[edge], next(deckEdge), f),
    (f) => blend(parapetBack[edge], next(parapetBack), f),
  ];
  const wall = site.mainWalls[edge],
    far = next(site.mainWalls);
  const length = Math.hypot(...diff(next(ring), ring[edge]));
  const top = (f) => lerp(wall.deck, far.deck, f);
  const bed = (f) => grade(row[0](f)) - 0.42;
  const outer = (f, y) =>
    p(blend(row[0](f), row[1](f), Math.max(0, Math.min(1, (y - bed(f)) / (top(f) - bed(f))))), y);
  const inner = (f, y) => p(row[2](f), y);
  const parapet = (f, y) => p(row[3](f), y);
  const gate = site.gate?.edge === edge ? site.gate : null;
  const n = Math.max(1, Math.ceil(length / [36, 12.5, 4.1, 2.05][detail]));
  const partition = Array.from({ length: n + 1 }, (_, i) => i / n);
  let shell = partition;
  let u = 0,
    v = 0;
  if (gate) {
    u = gate.center - (gate.width * 0.5) / length;
    v = gate.center + (gate.width * 0.5) / length;
    shell = [u, v, ...partition.filter((k) => k < u || k > v)].sort((a, b) => a - b);
  }
  const span = (a, b, ya, yb, za, zb, mat, paint) =>
    twoFaces(out, mat, outer(b, yb), outer(a, ya), outer(a, za), outer(b, zb), paint);
  const rim = (a, b, ya, yb, za, zb, paint) =>
    twoFaces(out, 'coral', inner(a, ya), inner(b, yb), inner(b, zb), inner(a, za), paint);
  for (let k = 0; k < shell.length - 1; k++) {
    const a = shell[k],
      b = shell[k + 1];
    const salt = edge * 43 + k;
    const h0 = top(a),
      h1 = top(b);
    const stone = shade(color.coral, 0.946 + 0.105 * rand(salt));
    if (gate && a >= u && b <= v) {
      const ridge = (t) => gate.y + gate.rise * Math.sin(t * Math.PI);
      const n = [3, 6, 9, 13][detail];
      const faceDirection = normal(ring[edge], next(ring)).map((x) => x * -0.06);
      const proud = (f, y) => {
        const [x, height, z] = outer(f, y);
        return [x + faceDirection[0], height, z + faceDirection[1]];
      };
      for (let j = 0; j < n; j++) {
        const a = lerp(u, v, j / n),
          b = lerp(u, v, (j + 1) / n);
        const ca = ridge(j / n),
          cb = ridge((j + 1) / n);
        span(a, b, ca, cb, top(a), top(b), 'coral', stone);
        rim(a, b, ca, cb, top(a), top(b), shade(stone, 0.96));
        twoFaces(
          out,
          'cap',
          outer(b, cb),
          outer(a, ca),
          inner(a, ca),
          inner(b, cb),
          shade(color.dark, 0.88),
        );
        if (detail >= 1) {
          twoFaces(
            out,
            'cap',
            proud(b, cb),
            proud(a, ca),
            proud(a, ca + 0.26),
            proud(b, cb + 0.26),
            shade(color.path, 0.89 + 0.11 * rand(j + 13)),
          );
        }
      }
      const y0 = gate.floor;
      quad4(
        out,
        'rubble',
        outer(u, y0),
        inner(u, y0),
        inner(u, gate.y),
        outer(u, gate.y),
        color.dark,
      );
      quad4(
        out,
        'rubble',
        inner(v, y0),
        outer(v, y0),
        outer(v, gate.y),
        inner(v, gate.y),
        color.stone,
      );
      twoFaces(out, 'cap', outer(u, y0), inner(u, y0), inner(v, y0), outer(v, y0), color.stone);
    } else {
      const lo = bed(a),
        low = bed(b);
      const tarnish = wall.seaside ? 1.1 : 0.59;
      const split0 = Math.min(h0 - 0.22, lo + tarnish),
        split1 = Math.min(h1 - 0.22, low + tarnish);
      if (detail >= 1)
        span(
          a,
          b,
          lo,
          low,
          split0,
          split1,
          'rubble',
          shade(color.wet, 0.93 + 0.2 * rand(salt + 22)),
        );
      span(a, b, detail ? split0 : lo, detail ? split1 : low, h0, h1, 'coral', stone);
      const ins0 = grade(row[2](a)) - 0.24,
        ins1 = grade(row[2](b)) - 0.24;
      rim(a, b, Math.min(ins0, h0 - 0.25), Math.min(ins1, h1 - 0.25), h0, h1, stone);
    }
    twoFaces(
      out,
      'cap',
      outer(a, h0),
      inner(a, h0),
      inner(b, h1),
      outer(b, h1),
      shade(color.stone, 1.08),
    );
  }
  const h = wall.lip ?? 0.72;
  const parapetStrip = (a, b, thickness, stone) => {
    const ha = top(a),
      hb = top(b);
    span(a, b, ha, hb, ha + thickness, hb + thickness, 'coral', stone);
    twoFaces(
      out,
      'coral',
      parapet(a, ha),
      parapet(b, hb),
      parapet(b, hb + thickness),
      parapet(a, ha + thickness),
      stone,
    );
    twoFaces(
      out,
      'cap',
      outer(a, ha + thickness),
      parapet(a, ha + thickness),
      parapet(b, hb + thickness),
      outer(b, hb + thickness),
      shade(stone, 1.08),
    );
  };
  parapetStrip(0, 1, h, color.coral);
  if (detail >= 1 && wall.crenels && length > 5.1) {
    const n = Math.max(1, Math.min(28, Math.floor(length / (detail === 1 ? 4.8 : 3.3))));
    for (let j = 0; j < n; j++) {
      const a = (j + 0.14) / n,
        b = (j + 0.76) / n;
      const fade = shade(color.coral, 0.96 + 0.1 * rand(41 * edge + j));
      const ha = top(a) + h,
        hb = top(b) + h,
        hm = 0.77 + 0.17 * rand(j + edge);
      span(a, b, ha, hb, ha + hm, hb + hm, 'rubble', fade);
      twoFaces(
        out,
        'rubble',
        parapet(a, ha),
        parapet(b, hb),
        parapet(b, hb + hm),
        parapet(a, ha + hm),
        fade,
      );
      quad4(
        out,
        'rubble',
        parapet(a, ha),
        outer(a, ha),
        outer(a, ha + hm),
        parapet(a, ha + hm),
        fade,
      );
      quad4(
        out,
        'rubble',
        outer(b, hb),
        parapet(b, hb),
        parapet(b, hb + hm),
        outer(b, hb + hm),
        fade,
      );
      twoFaces(
        out,
        'cap',
        outer(a, ha + hm),
        parapet(a, ha + hm),
        parapet(b, hb + hm),
        outer(b, hb + hm),
        shade(fade, 1.08),
      );
    }
  }
}

function court(out, detail) {
  const outer = deckEdge;
  const rings = [outer, ...site.protectedCourtyard];
  const coords = rings.flat();
  const holes = rings
    .slice(1)
    .map((_, i) => rings.slice(0, i + 1).reduce((s, r) => s + r.length, 0));
  const mask = earcut(coords.flat(), holes);
  const tile = (a, b, c, j, passes) => {
    if (!passes) {
      tri(
        out,
        'soil',
        p(a, grade(a) + 0.13),
        p(b, grade(b) + 0.13),
        p(c, grade(c) + 0.13),
        shade(color.grass, 0.97 + 0.055 * rand(j)),
      );
      return;
    }
    const d = blend(a, b, 0.5),
      e = blend(b, c, 0.5),
      f = blend(c, a, 0.5);
    tile(a, d, f, j + 2, passes - 1);
    tile(d, b, e, j + 5, passes - 1);
    tile(f, e, c, j + 13, passes - 1);
    tile(d, e, f, j + 23, passes - 1);
  };
  for (let i = 0; i < mask.length; i += 3) {
    const [a, b, c] = mask
      .slice(i, i + 3)
      .reverse()
      .map((j) => coords[j]);
    tile(a, b, c, i, detail < 2 ? 0 : detail);
  }
}

function walkways(out, detail) {
  for (const path of site.walkways) {
    const turns = path.points.map((p, i) => {
      if (!i) return normal(p, path.points[1]);
      if (i === path.points.length - 1) return normal(path.points[i - 1], p);
      const before = normal(path.points[i - 1], p);
      const after = normal(p, path.points[i + 1]);
      const scale = 1 + before[0] * after[0] + before[1] * after[1];
      return add(before, after).map((x) => x / Math.max(scale, 0.7));
    });
    for (let k = 1; k < path.points.length; k++) {
      const a = path.points[k - 1],
        b = path.points[k];
      const length = Math.hypot(...diff(a, b));
      const m = Math.max(1, Math.ceil(length / [24, 7, 3.7, 2.7][detail]));
      const at = (u, v) => {
        const shift = blend(turns[k - 1], turns[k], u);
        const point = add(blend(a, b, u), shift, path.width * 0.5 * v);
        return p(point, grade(point) + 0.33);
      };
      for (let j = 0; j < m; j++) {
        const u = j / m,
          v = (j + 1) / m;
        twoFaces(
          out,
          'soil',
          at(u, -1),
          at(u, 1),
          at(v, 1),
          at(v, -1),
          shade(color.path, 0.95 + 0.1 * rand(j + 19 * k)),
        );
      }
    }
  }
}

function wing(out, plan, detail) {
  const f = facade(plan.a, diff(plan.b, plan.a));
  const len = Math.hypot(...diff(plan.b, plan.a)),
    w = plan.width;
  const floor = plan.floor;
  const ceiling = floor + plan.height;
  fbox(out, 'plaster', f, 0, len, floor - 0.4, ceiling, -w, 0, color.wash);
  fbox(out, 'cap', f, 0, len, ceiling - 0.05, ceiling + 0.28, -w, 0.03, shade(color.path, 1.04));
  if (!detail) return;
  const n = Math.round(len / 3.55);
  const floors = plan.height > 6.3 ? 2 : 1;
  for (let i = 1; i <= n; i++) {
    const x = ((i - 0.5) * len) / n;
    const door = i % 5 === 1;
    for (let j = 0; j < floors; j++) {
      const y0 = floor + j * 3.05 + (door && !j ? 0.065 : 1.1);
      const y1 = floor + j * 3.05 + 2.52;
      const w = door && !j ? 0.71 : 0.52;
      fbox(
        out,
        'wood',
        f,
        x - w,
        x + w,
        y0,
        y1,
        0,
        0.038,
        shade(color.shutter, 0.95 + 0.12 * rand(i + j)),
      );
      if (detail >= 2) {
        fbox(out, 'cap', f, x - w - 0.12, x + w + 0.12, y1, y1 + 0.16, 0, 0.1, color.path);
        fbox(out, 'cap', f, x - w - 0.1, x + w + 0.1, y0 - 0.11, y0, 0, 0.12, color.path);
      }
    }
  }
}

function sentry(out, post, detail) {
  const n = detail < 2 ? 8 : 12;
  const shape = (r, y, i) => {
    const a = (i * 2 * Math.PI) / n;
    return [post.x + r * Math.cos(a), post.floor + y, post.z + r * Math.sin(a)];
  };
  const courses = [
    [0, 1.28],
    [0.51, 0.9],
    [1.44, 0.89],
    [2.06, 1.01],
    [2.45, 0.8],
    [2.83, 0.29],
  ];
  for (let j = 0; j < courses.length - 1; j++) {
    const [l, a] = courses[j],
      [h, b] = courses[j + 1];
    for (let i = 0; i < n; i++) {
      const tone =
        j === 1 && i % 4 === 0 ? color.dark : shade(color.coral, 0.91 + 0.14 * rand(i + j));
      quad4(
        out,
        j > 2 ? 'cap' : 'coral',
        shape(a, l, i + 1),
        shape(a, l, i),
        shape(b, h, i),
        shape(b, h, i + 1),
        tone,
      );
    }
  }
  for (let i = 0; i < n; i++) {
    tri(
      out,
      'cap',
      [post.x, post.floor + 2.9, post.z],
      shape(0.29, 2.83, i + 1),
      shape(0.29, 2.83, i),
      color.stone,
    );
  }
}

function outwork(out) {
  for (let i = 0; i < site.lowerSeaWall.length - 1; i++) {
    const a = site.lowerSeaWall[i],
      b = site.lowerSeaWall[i + 1];
    const inward = normal(b, a),
      c = add(a, inward, 1.34),
      d = add(b, inward, 1.34);
    const l = grade(a),
      m = grade(b),
      n = l + 0.86,
      o = m + 0.86;
    twoFaces(
      out,
      'rubble',
      p(a, l - 0.38),
      p(b, m - 0.38),
      p(b, o),
      p(a, n),
      shade(color.stone, 0.81),
    );
    twoFaces(out, 'cap', p(a, n), p(b, o), p(d, o), p(c, n), color.stone);
    twoFaces(out, 'coral', p(c, l - 0.24), p(c, n), p(d, o), p(d, m - 0.24), color.coral);
  }
}

function build(out, detail) {
  court(out, detail);
  walkways(out, detail);
  for (let i = 0; i < ring.length; i++) curtain(out, i, detail);
  outwork(out);
  for (const block of site.wings) wing(out, block, detail);
  if (detail >= 1) for (const post of site.sentryPosts) sentry(out, post, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -9, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -9, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -9 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -9 });
export const buildMaster = buildCloseup;
