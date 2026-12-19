import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.97 },
  arena: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.91, metalness: 0.15 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.87, metalness: 0.16 },
};

const color = {
  lime: [0.748, 0.743, 0.695],
  wash: [0.824, 0.823, 0.789],
  limestone: [0.54, 0.49, 0.411],
  stone: [0.463, 0.427, 0.368],
  wet: [0.429, 0.445, 0.432],
  cap: [0.552, 0.54, 0.476],
  paving: [0.511, 0.468, 0.375],
  earth: [0.575, 0.537, 0.416],
  roof: [0.537, 0.348, 0.283],
  metal: [0.331, 0.332, 0.298],
};

const lerp = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((n, i) => lerp(n, b[i], t));
const diff = (a, b) => a.map((n, i) => n - b[i]);
const add = (a, b, f = 1) => a.map((n, i) => n + b[i] * f);
const normal = (a, b) => {
  const [x, z] = diff(b, a),
    n = Math.hypot(x, z);
  return [-z / n, x / n];
};
const p = ([x, z], y) => [x, y, z];
const cross = ([ax, az], [bx, bz]) => ax * bz - az * bx;
const next = (ring, i) => ring[(i + 1) % ring.length];
const rand = (i) => ((61 * i + 43 * (i % 13) + 41) % 179) / 178;
const tint = (v, t) => v.map((n) => n * t);

function grade([x, z]) {
  const { origin, step, width, elevations } = site.grade;
  const cell = (v, i) => Math.max(0, Math.min(width - 1.000001, (v - origin[i]) / step));
  const a = cell(x, 0),
    b = cell(z, 1);
  const i = Math.floor(a),
    j = Math.floor(b);
  const read = (dx, dz) => elevations[(j + dz) * width + i + dx];
  return lerp(lerp(read(0, 0), read(1, 0), a - i), lerp(read(0, 1), read(1, 1), a - i), b - j);
}

function inset(ring, widths) {
  return ring.map((a, i) => {
    const j = (i + ring.length - 1) % ring.length;
    const b = next(ring, i);
    const l = normal(ring[j], a),
      r = normal(a, b);
    const miter = add(l, r);
    const denom = 1 + l[0] * r[0] + l[1] * r[1];
    return add(a, miter, widths[i] / Math.max(0.92, denom));
  });
}

const ring = site.outline;
const isBastion = (i) =>
  (i >= 1 && i < 10) || (i >= 11 && i < 22) || (i >= 23 && i < 33) || (i >= 35 && i < 46);
const rim = inset(
  ring,
  ring.map(() => 0.14),
);
const inside = inset(
  ring,
  ring.map((_, i) =>
    isBastion(i) && isBastion((i + ring.length - 1) % ring.length) ? 2.02 : 1.45,
  ),
);

function face(out, slot, point, a, b, lowA, lowB, topA, topB, tone, reverse) {
  const A = point(a, lowA),
    B = point(b, lowB),
    C = point(b, topB),
    D = point(a, topA);
  if (reverse) quad4(out, slot, B, A, D, C, tone);
  else quad4(out, slot, A, B, C, D, tone);
}

function wallEdge(out, i, detail) {
  const a = ring[i],
    b = next(ring, i),
    c = inside[i],
    d = next(inside, i);
  const topA = rim[i],
    topB = next(rim, i);
  const length = Math.hypot(...diff(a, b));
  const n = normal(a, b);
  const bastion = isBastion(i);
  const h = bastion ? 3.54 : 3.43;
  const localGrade = (u) => grade(between(a, b, u / length));
  const outer = (u, y) =>
    p(
      between(
        between(a, b, u / length),
        between(topA, topB, u / length),
        Math.max(0, Math.min(1, y / h)),
      ),
      localGrade(u) + y,
    );
  const inner = (u, y) => p(between(c, d, u / length), localGrade(u) + y);
  const cap = (a, b, ha, hb, tone, slot = 'stone') =>
    quad4(out, slot, outer(a, ha), inner(a, ha), inner(b, hb), outer(b, hb), tone);
  const sides = (a, b, lowA, lowB, topA, topB, salt) => {
    if (b - a < 0.0001) return;
    const f = (slot, y0, z0, y1, z1, tone) => {
      face(out, slot, outer, a, b, y0, z0, y1, z1, tone, true);
      face(out, slot, inner, a, b, y0, z0, y1, z1, tint(tone, 1.024), false);
    };
    const split = Math.min(topA, topB, 0.56 + 0.18 * rand(i * 11 + salt));
    const tone = tint(color.lime, 0.944 + 0.09 * rand(i * 8));
    if (detail >= 1 && lowA < split && lowB < split && split < Math.min(topA, topB) - 0.01) {
      f('rubble', lowA, lowB, split, split, tint(color.stone, 0.83 + 0.19 * rand(i + salt)));
      f('lime', split, split, topA, topB, tone);
    } else {
      f('lime', lowA, lowB, topA, topB, tone);
    }
  };
  const edge = (pointA, pointB, at, low, high, reverse = false) => {
    const A = pointA(at, low),
      B = pointB(at, low),
      C = pointB(at, high),
      D = pointA(at, high);
    if (reverse) quad4(out, 'stone', B, A, D, C, color.stone);
    else quad4(out, 'stone', A, B, C, D, color.stone);
  };
  const topStrip = (a, b, salt) => {
    sides(a, b, -0.62, -0.62, h, h, salt);
    cap(a, b, h, h, tint(color.cap, 0.91 + 0.16 * rand(i * 3 + salt)));
  };
  const gate = site.gates.find((door) => door.edge === i);
  if (gate) {
    const u0 = length * gate.center - gate.width * 0.5;
    const u1 = u0 + gate.width;
    topStrip(0, u0, 1);
    topStrip(u1, length, 7);
    const pieces = gate.rise ? [3, 6, 10, 14][detail] : 1;
    const top = (t) => gate.spring + gate.rise * Math.sin(Math.PI * t);
    for (let j = 0; j < pieces; j++) {
      const a = lerp(u0, u1, j / pieces),
        b = lerp(u0, u1, (j + 1) / pieces);
      const ha = top(j / pieces),
        hb = top((j + 1) / pieces);
      sides(a, b, ha, hb, h, h, 2 + j);
      cap(a, b, h, h, color.cap);
      quad4(
        out,
        'stone',
        outer(b, hb),
        inner(b, hb),
        inner(a, ha),
        outer(a, ha),
        tint(color.stone, 0.79),
      );
      if (detail >= 2) {
        const lip = (x, y) => {
          const [mx, height, mz] = outer(x, y);
          return [mx - n[0] * 0.022, height, mz - n[1] * 0.022];
        };
        face(
          out,
          'stone',
          lip,
          a,
          b,
          ha,
          hb,
          ha + 0.17,
          hb + 0.17,
          tint(color.limestone, 0.85 + 0.18 * rand(j)),
          true,
        );
      }
    }
    edge(outer, inner, u0, 0, gate.spring);
    edge(inner, outer, u1, 0, gate.spring);
    quad4(
      out,
      'stone',
      outer(u0, 0.015),
      inner(u0, 0.015),
      inner(u1, 0.015),
      outer(u1, 0.015),
      color.stone,
    );
    return;
  }
  if (detail === 0) {
    topStrip(0, length, 0);
    return;
  }

  const slitCount = Math.min(13, Math.max(1, Math.floor(length / (bastion ? 2.75 : 2.5))));
  const step = length / slitCount;
  for (let s = 0; s < slitCount; s++) {
    const start = s * step,
      end = start + step;
    const gap = bastion ? 0.44 : 0.36;
    const s0 = start + (step - gap) * 0.5,
      s1 = s0 + gap;
    if (length < 1.55 || step < 1.04 || (i % 3 === 2 && bastion)) {
      topStrip(start, end, s);
      continue;
    }
    const sill = h - 0.78,
      lintel = h - 0.34;
    topStrip(start, s0, s);
    topStrip(s1, end, s + 2);
    sides(s0, s1, -0.62, -0.62, sill, sill, s + 6);
    sides(s0, s1, lintel, lintel, h, h, s + 6);
    cap(s0, s1, sill, sill, color.stone);
    cap(s1, s0, lintel, lintel, tint(color.stone, 0.84));
    cap(s0, s1, h, h, color.cap);
    edge(outer, inner, s0, sill, lintel);
    edge(inner, outer, s1, sill, lintel);
  }
  const offset = (base, shift) => (u, y) => {
    const [x, py, z] = base(u, y);
    return [x + n[0] * shift, py, z + n[1] * shift];
  };
  const weatherPatch = (slot, point, a, b, floor, h, tint, seed, reverse) => {
    const edge = [
      point(a, floor),
      point(b, floor - 0.08),
      point(b - 0.11 * (b - a), floor + h * 0.41),
      point(lerp(a, b, 0.63), floor + h * (0.72 + 0.25 * rand(seed + 1))),
      point(lerp(a, b, 0.35), floor + h),
      point(a + 0.13 * (b - a), floor + h * (0.4 + 0.26 * rand(seed))),
    ];
    const center = point((a + b) * 0.5, floor + h * 0.31);
    if (reverse) edge.reverse();
    for (const [i, start] of edge.entries()) {
      tri(out, slot, center, start, next(edge, i), tint);
    }
  };
  if (detail >= 2) {
    const pieces = Math.max(1, Math.ceil(length / (detail === 2 ? 2.4 : 1.22)));
    const step = length / pieces;
    for (let s = 0; s < pieces; s++) {
      const k = 31 * i + s;
      const a = (s + 0.1 + 0.17 * rand(k)) * step;
      const b = a + step * (0.24 + rand(k + 7) * 0.48);
      const h = 0.27 + rand(k + 10) * 1.1;
      const tone = tint(
        rand(k + 1) > 0.45 ? color.limestone : color.wet,
        0.94 + rand(k + 35) * 0.14,
      );
      weatherPatch('rubble', offset(outer, -0.015), a, b, 0.23, h, tone, k, true);
      if (rand(k + 4) > 0.29) {
        weatherPatch(
          'lime',
          offset(inner, 0.015),
          a,
          b,
          0.55,
          h * 0.85,
          tint(color.wash, 0.96 + 0.07 * rand(k)),
          k,
          false,
        );
      }
    }
  }
}

function courts(out, detail) {
  const inner = inset(
    ring,
    ring.map(() => 0.43),
  );
  const polygon = earcut(inner.flat());
  for (let j = 0; j < polygon.length; j += 3) {
    const chunk = polygon
      .slice(j, j + 3)
      .reverse()
      .map((k) => inner[k]);
    const surface = (a, b, c, salt, level) => {
      if (level === 0) {
        tri(
          out,
          'arena',
          p(a, grade(a) + 0.14),
          p(b, grade(b) + 0.14),
          p(c, grade(c) + 0.14),
          tint(color.earth, 0.93 + 0.13 * rand(salt)),
        );
        return;
      }
      const ab = between(a, b, 0.5),
        bc = between(b, c, 0.5),
        ca = between(c, a, 0.5);
      surface(a, ab, ca, salt * 3 + 1, level - 1);
      surface(ab, b, bc, salt * 3 + 2, level - 1);
      surface(ca, bc, c, salt * 3 + 5, level - 1);
      surface(ab, bc, ca, salt * 3 + 7, level - 1);
    };
    surface(...chunk, j + 23, detail >= 2 ? 2 : detail);
  }
}

function terrace(out, [a, b, c, d], tall, detail, arches) {
  const len = Math.hypot(...diff(a, b));
  const g = grade(between(a, c, 0.5));
  const y0 = g + 0.05,
    top = g + tall;
  const map = (u, v) => between(between(a, b, u / len), between(d, c, u / len), v);
  const at = (v) => (u, y) => p(map(u, v), y);
  const edge = at(1),
    other = at(0);
  const wall = (a, b, h0, h1, plane, reverse, slot = 'lime', tone = color.lime) =>
    face(out, slot, plane, a, b, h0, h0, h1, h1, tone, reverse);
  const strip = (v0, v1, low, high, slot, tone) => {
    for (const u of [0, len]) {
      const v = u === 0 ? [v1, v0] : [v0, v1];
      const jamb = (s, h) => p(map(u, s), h);
      quad4(out, slot, jamb(v[0], low), jamb(v[1], low), jamb(v[1], high), jamb(v[0], high), tone);
    }
  };
  wall(0, len, y0 - 0.42, y0 + 0.29, edge, false, 'rubble', color.stone);
  wall(0, len, y0 - 0.42, top, other, true, 'rubble', color.stone);
  strip(0, 1, y0 - 0.42, top, 'lime', color.lime);
  quad4(out, 'stone', other(0, top), edge(0, top), edge(len, top), other(len, top), color.cap);
  if (!arches || detail === 0) {
    wall(0, len, y0 + 0.29, top, edge, false);
  } else {
    const bay = len / arches;
    for (let i = 0; i < arches; i++) {
      const start = bay * i,
        end = start + bay;
      const a = start + 0.2 * bay,
        b = end - 0.2 * bay;
      wall(start, a, y0 + 0.29, top, edge, false);
      wall(b, end, y0 + 0.29, top, edge, false);
      const steps = detail === 1 ? 4 : 7;
      const head = (t) => y0 + 0.91 + 0.52 * Math.sin(Math.PI * t);
      const back = at(0.74);
      wall(a, b, y0 + 0.29, y0 + 1.48, back, false, 'rubble', tint(color.wet, 0.58));
      for (let j = 0; j < steps; j++) {
        const u = lerp(a, b, j / steps),
          v = lerp(a, b, (j + 1) / steps);
        const h = head(j / steps),
          k = head((j + 1) / steps);
        face(
          out,
          'lime',
          edge,
          u,
          v,
          h,
          k,
          top,
          top,
          tint(color.lime, 0.94 + rand(j + 6 * i) * 0.11),
          false,
        );
        quad4(
          out,
          'stone',
          edge(u, h),
          edge(v, k),
          back(v, k),
          back(u, h),
          tint(color.limestone, 0.77),
        );
      }
      for (const [u, rev] of [
        [a, false],
        [b, true],
      ]) {
        const near = (y) => (rev ? edge : back)(u, y);
        const far = (y) => (rev ? back : edge)(u, y);
        quad4(
          out,
          'stone',
          near(y0 + 0.29),
          far(y0 + 0.29),
          far(head(0)),
          near(head(0)),
          color.limestone,
        );
      }
    }
  }
}

function rooms(out, detail) {
  for (const room of site.rooms) {
    const { modelOutline: outline, roof } = room;
    if (!roof) {
      terrace(out, outline, room.height, detail, room.arches);
      continue;
    }
    const [a, b, c, d] = outline;
    const g = grade(between(a, c, 0.5));
    const h = g + room.height;
    const ridgeA = between(a, d, 0.5),
      ridgeB = between(b, c, 0.5);
    const peak = h + roof.rise;
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i],
        b = next(outline, i);
      const A = p(a, g - 0.39),
        B = p(b, g - 0.39);
      quad4(out, 'lime', B, A, p(a, h), p(b, h), tint(color.wash, 0.93 + 0.09 * rand(i + 39)));
    }
    tri(out, 'lime', p(a, h), p(d, h), p(ridgeA, peak), color.lime);
    tri(out, 'lime', p(c, h), p(b, h), p(ridgeB, peak), color.lime);
    quad4(
      out,
      'roof',
      p(a, h + 0.035),
      p(ridgeA, peak),
      p(ridgeB, peak),
      p(b, h + 0.035),
      color.roof,
    );
    quad4(
      out,
      'roof',
      p(ridgeA, peak),
      p(d, h + 0.035),
      p(c, h + 0.035),
      p(ridgeB, peak),
      tint(color.roof, 1.08),
    );
    if (detail >= 1) {
      const frame = facade(b, diff(a, b));
      const length = Math.hypot(...diff(a, b));
      fbox(
        out,
        'rubble',
        frame,
        length * 0.44,
        length * 0.63,
        g + 0.06,
        g + 1.86,
        0,
        0.025,
        tint(color.wet, 0.59),
      );
    }
  }
}

function stairs(out, detail) {
  for (const [i, stair] of site.stairs.entries()) {
    const f = facade(stair.start, diff(stair.end, stair.start));
    const l = Math.hypot(...diff(stair.end, stair.start));
    const g = grade(stair.start) + 0.1;
    const n = detail === 0 ? 3 : detail === 1 ? 7 : 13;
    for (let j = 0; j < n; j++) {
      const a = (j * l) / n,
        b = ((j + 1) * l) / n;
      const top = g + (stair.rise * (j + 1)) / n;
      fbox(
        out,
        'stone',
        f,
        a,
        b,
        g - 0.32,
        top,
        -stair.width * 0.5,
        stair.width * 0.5,
        tint(color.paving, 0.91 + 0.15 * rand(13 * i + j)),
      );
    }
    if (detail >= 2 && i < 2) {
      for (const hand of [-1, 1]) {
        const d = hand * stair.width * 0.48;
        const rail = (x) => f.P(x, g + 0.86 + (x / l) * stair.rise, d);
        const top = rail(0),
          end = rail(l);
        tube(out, 'iron', top, end, 0.035, color.metal, 5);
        for (const x of [0.05, l * 0.48, l - 0.05]) {
          tube(out, 'iron', f.P(x, g + (x / l) * stair.rise, d), rail(x), 0.032, color.metal, 5);
        }
      }
    }
  }
}

function paving(out, detail) {
  for (const path of site.paving) {
    const vec = diff(path.end, path.start),
      f = facade(path.start, vec);
    const l = Math.hypot(...vec),
      n = Math.ceil(l / (detail === 3 ? 0.62 : 1.38));
    const use = (u, d, lift) => f.P(u, grade(f.P(u, 0, d).filter((_, i) => i !== 1)) + lift, d);
    for (let j = 0; j < n; j++) {
      const k = j + path.seed;
      const u = ((j + 0.03 + rand(k + 8) * 0.17) * l) / n;
      const end = ((j + 0.9 - rand(k) * 0.15) * l) / n;
      const w = path.width * (0.36 + rand(k + 12) * 0.16);
      quad4(
        out,
        'stone',
        use(u, w, 0.17),
        use(end, w, 0.17),
        use(end, -w, 0.17),
        use(u, -w, 0.17),
        tint(color.paving, 0.89 + rand(k + 27) * 0.2),
      );
    }
  }
}

function build(out, detail) {
  courts(out, detail);
  for (let i = 0; i < ring.length; i++) wallEdge(out, i, detail);
  rooms(out, detail);
  stairs(out, detail);
  if (detail >= 2) paving(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
