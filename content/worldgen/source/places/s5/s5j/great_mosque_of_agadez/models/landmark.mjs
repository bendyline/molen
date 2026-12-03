import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  clay: { slot: 'wall', graph: 'earth_rammed', roughness: 0.99 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  crown: { slot: 'roof', graph: 'earth_rammed', roughness: 0.98 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  gate: { slot: 'door', graph: 'metal_painted', roughness: 0.86 },
};
const {
  axis,
  front,
  corners,
  grade,
  towerPosition,
  hall,
  roofStubs,
  towerBlock,
  courtEdges,
  corridor,
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const withY = ([u, v], y) => P(u, y, v);
const uvw = (p) => {
  const a = withY(p, 0);
  return [a[0], a[2]];
};
const F = (a, b) => wallFace(uvw(a), uvw(b));
const silt = rgb('c89765'),
  loam = rgb('b38251'),
  sand = rgb('d7ac79'),
  topSand = rgb('d8aa77'),
  cutEarth = rgb('9d714c'),
  muted = rgb('aa7b55'),
  bark = rgb('866447'),
  darkerWood = rgb('674a36'),
  shadow = rgb('765438'),
  skyBlue = rgb('4696bb'),
  deepBlue = rgb('356c8c');
const lerp = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const random = (n) => ((n * 71 + 17 + (n % 9) * 41) % 103) / 102;
const mean = (points) =>
  points.reduce((sum, p) => sum.map((v, i) => v + p[i] / points.length), [0, 0]);
const along = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));

function ground(u, v) {
  const x = (u - grade.origin[0]) / grade.spacing,
    z = (v - grade.origin[1]) / grade.spacing,
    i = Math.floor(x),
    j = Math.floor(z);
  const g = grade.values;
  return lerp(lerp(g[j][i], g[j][i + 1], x - i), lerp(g[j + 1][i], g[j + 1][i + 1], x - i), z - j);
}

function ringOriented(points) {
  const area = points.reduce((sum, p, i) => {
    const q = points[(i + 1) % points.length];
    return sum + p[0] * q[1] - p[1] * q[0];
  }, 0);
  return area > 0 ? points.toReversed() : points;
}

function roofBlock(out, shape, rise, level, seed) {
  const bottom = ringOriented(shape),
    center = mean(bottom);
  const top = bottom.map((p) => {
    const a = ground(...p);
    const cap = along(p, center, 0.022);
    return {
      cap,
      low: a - 0.48,
      y: rise + ground(...center) + random(seed + 13 * bottom.indexOf(p)) * 0.074,
    };
  });
  for (let i = 0; i < bottom.length; i++) {
    const j = (i + 1) % bottom.length,
      a = bottom[i],
      b = bottom[j],
      A = top[i],
      B = top[j];
    const q = random(seed + 17 * i);
    quad4(
      out,
      'clay',
      withY(a, A.low),
      withY(b, B.low),
      withY(B.cap, B.y),
      withY(A.cap, A.y),
      blend(silt, loam, q * 0.23),
    );
    const f = F(A.cap, B.cap);
    if (level > 0)
      for (let n = 0, count = Math.max(1, Math.floor(f.length / 2.35)); n < count; n++) {
        const u = (f.length * (n + 0.09)) / count,
          v = (f.length * (n + 0.91)) / count;
        const q = random(seed + 13 * n + 5 * i);
        const topY = lerp(A.y, B.y, (n + 0.5) / count);
        fbox(
          out,
          'clay',
          f,
          u,
          v,
          topY - 0.045,
          topY + 0.32 + q * 0.16,
          -0.34,
          0.034,
          blend(silt, sand, q * 0.21),
        );
      }
  }
  const topY = top.reduce((s, p) => s + p.y / shape.length, 0);
  const C = withY(center, topY),
    roof = top.map((r) => withY(r.cap, r.y - 0.028));
  for (let i = 0; i < roof.length; i++) {
    const j = (i + 1) % roof.length;
    tri(out, 'crown', roof[i], roof[j], C, blend(topSand, silt, random(i + seed) * 0.23));
  }
  return topY;
}

function adobeWall(out, a, b, top, depth, level, seed, { columns = false } = {}) {
  const f = F(a, b),
    n = level === 0 ? 1 : Math.min(7, Math.ceil(f.length / 3.4));
  for (let i = 0; i < n; i++) {
    const t = i / n,
      w = (i + 1) / n,
      a0 = along(a, b, t),
      b0 = along(a, b, w);
    const y0 = ground(...a0),
      y1 = ground(...b0);
    const u = f.length * t,
      v = f.length * w;
    const d0 = top + y0 + 0.07 * random(seed + 3 * i),
      d1 = top + y1 + 0.07 * random(seed + 3 * i + 3);
    const c = blend(loam, silt, 0.55 + 0.37 * random(seed + i));
    quad4(
      out,
      'clay',
      f.P(u, y0 - 0.46, 0),
      f.P(v, y1 - 0.46, 0),
      f.P(v, d1, -0.087),
      f.P(u, d0, -0.087),
      c,
    );
    quad4(
      out,
      'clay',
      f.P(v, y1 - 0.46, -depth),
      f.P(u, y0 - 0.46, -depth),
      f.P(u, d0, -depth + 0.06),
      f.P(v, d1, -depth + 0.06),
      blend(c, loam, 0.19),
    );
    quad4(
      out,
      'earth',
      f.P(u, d0, -0.087),
      f.P(v, d1, -0.087),
      f.P(v, d1, -depth + 0.06),
      f.P(u, d0, -depth + 0.06),
      blend(c, topSand, 0.44),
    );
    if (i === 0)
      quad4(
        out,
        'earth',
        f.P(u, y0 - 0.46, -depth),
        f.P(u, y0 - 0.46, 0),
        f.P(u, d0, -0.087),
        f.P(u, d0, -depth + 0.06),
        muted,
      );
    if (i === n - 1)
      quad4(
        out,
        'earth',
        f.P(v, y1 - 0.46, 0),
        f.P(v, y1 - 0.46, -depth),
        f.P(v, d1, -depth + 0.06),
        f.P(v, d1, -0.087),
        muted,
      );
    if (level > 0 && columns) {
      const x = lerp(u, v, 0.56),
        span = 0.29 + random(i + seed) * 0.24;
      const g = lerp(y0, y1, 0.56);
      quad4(
        out,
        'clay',
        f.P(x - span, g - 0.34, 0.015),
        f.P(x + span, g - 0.34, 0.015),
        f.P(x + span * 0.46, g + top + 0.084, -0.24),
        f.P(x - span * 0.47, g + top + 0.084, -0.24),
        silt,
      );
      if (level > 1) {
        const a = f.P(x - span, g - 0.34, 0.015),
          b = f.P(x + span, g - 0.34, 0.015);
        const c = f.P(x + span * 0.46, g + top + 0.084, -0.24),
          d = f.P(x - span * 0.47, g + top + 0.084, -0.24);
        tri(out, 'clay', a, d, f.P(x - span * 1.08, g - 0.34, -0.431), loam);
        tri(out, 'clay', c, b, f.P(x + span * 1.08, g - 0.34, -0.431), muted);
      }
    }
  }
}

function courtyard(out, level) {
  const inward = (a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    return [-dz / length, dx / length];
  };
  const a = corners.map((p, i) => {
    const before = corners[(i + corners.length - 1) % corners.length],
      after = corners[(i + 1) % corners.length];
    const n = inward(before, p),
      m = inward(p, after);
    const denom = 1 + n[0] * m[0] + n[1] * m[1];
    return p.map((x, i) => x + (0.12 * (n[i] + m[i])) / denom);
  });
  // The enclosure follows the mapped boundary where the main roof does not already make its edge.
  const eastA = along(a[2], a[1], 0.55);
  adobeWall(out, a[2], eastA, 2.95, 0.43, level, 31, { columns: true });
  adobeWall(out, a[3], a[2], 3.12, 0.55, level, 43, { columns: true });
  adobeWall(out, a[4], a[3], 2.58, 0.47, level, 2, { columns: true });
  adobeWall(out, a[6], a[5], 2.48, 0.44, level, 85, { columns: true });
  adobeWall(out, a[7], a[6], 2.78, 0.55, level, 22);
  adobeWall(out, a[8], a[7], 2.58, 0.44, level, 17);
  adobeWall(out, a[9], a[8], 2.68, 0.44, level, 71);
  adobeWall(out, a[0], along(a[0], a[9], 0.986), 2.91, 0.58, level, 72);
  const gate = F(along(a[5], a[4], 0.14), along(a[5], a[4], 0.86));
  const center = gate.length * 0.5,
    lo = center - 1.04,
    hi = center + 1.04;
  const y = ground(...along(a[5], a[4], 0.5));
  fbox(out, 'clay', gate, 0, lo, y - 0.31, y + 2.7, -0.66, -0.071, silt);
  fbox(out, 'clay', gate, hi, gate.length, y - 0.31, y + 2.68, -0.66, -0.071, loam);
  for (const [j, u, v] of [
    [0, lo, center - 0.017],
    [1, center + 0.017, hi],
  ])
    fbox(
      out,
      'gate',
      gate,
      u,
      v,
      y + 0.055,
      y + 2.36,
      -0.43,
      -0.345,
      j === 0 ? skyBlue : blend(skyBlue, deepBlue, 0.22),
      { bottom: true },
    );
  if (level > 0) {
    for (const x of [lo - 0.1, hi + 0.1])
      fbox(
        out,
        'clay',
        gate,
        x - 0.12,
        x + 0.12,
        y - 0.25,
        y + 2.83,
        -0.75,
        -0.028,
        blend(silt, sand, 0.37),
      );
    for (const s of [-0.412, 0.348])
      fbox(
        out,
        'wood',
        gate,
        center + s - 0.037,
        center + s + 0.039,
        y + 1.04,
        y + 1.138,
        -0.346,
        -0.301,
        bark,
      );
    for (const t of [y + 0.24, y + 2.07])
      fbox(out, 'gate', gate, lo + 0.026, hi - 0.029, t, t + 0.082, -0.353, -0.302, deepBlue);
  }
  if (level > 0) {
    const w = F(courtEdges[1], courtEdges[0]);
    const y = ground(...along(courtEdges[0], courtEdges[1], 0.52));
    fbox(out, 'clay', w, 0, w.length * 0.4, y - 0.28, y + 2.88, -1.02, -0.02, silt);
    fbox(
      out,
      'clay',
      w,
      w.length * 0.65,
      w.length,
      y - 0.29,
      y + 2.84,
      -1.02,
      -0.02,
      blend(silt, sand, 0.27),
    );
    fbox(out, 'clay', w, w.length * 0.4, w.length * 0.65, y + 2.08, y + 2.86, -1.02, -0.02, loam, {
      bottom: true,
    });
  }
  // The side of the bent access retains its low roof. Most of the circulation surface remains open.
  roofBlock(
    out,
    [
      corridor[0],
      corridor[1],
      along(corridor[1], corridor[2], 0.38),
      along(corridor[0], corridor[3], 0.37),
    ],
    2.67,
    level,
    83,
  );
}

const u0 = towerPosition[0],
  v0 = towerPosition[1],
  siteGround = ground(u0, v0),
  towerTop = 27;
const tower = {
  a: [-4.62, -4.12],
  b: [4.6, -4.09],
  c: [4.61, 4.18],
  d: [-4.63, 4.11],
};
const bounds = [tower.a, tower.d, tower.c, tower.b];
const profile = (y) => {
  const t = Math.max(0, Math.min(1, y / towerTop));
  const s = 1 - 0.708 * t - 0.022 * t * (1 - t);
  return { s, u: u0 - 0.1 * t, v: v0 + 0.16 * t };
};
function towerFace(side) {
  const origin = bounds[side],
    destination = bounds[(side + 1) % bounds.length];
  const d = [destination[0] - origin[0], destination[1] - origin[1]];
  const l = Math.hypot(...d),
    normal = [-d[1] / l, d[0] / l];
  const p = (x, y, outset = 0) => {
    const { s, u, v } = profile(y),
      a = along(origin, destination, x);
    return P(u + a[0] * s + normal[0] * outset, siteGround + y, v + a[1] * s + normal[1] * outset);
  };
  return { p, normal };
}

function clayStrip(out, f, a, b, lo, hi, color) {
  if (b > a && hi > lo) quad4(out, 'clay', f.p(a, lo), f.p(b, lo), f.p(b, hi), f.p(a, hi), color);
}
function ventLayout(side, level) {
  const heights =
    level === 0 ? [7.76, 14.05, 21.6] : [4.92, 8.46, 11.95, 15.47, 18.84, 22.18, 24.96];
  return heights.map((y, i) => {
    const half = 0.045 + 0.009 * random(i + 13 * side);
    const center = 0.5 + 0.133 * Math.sin((i + side) * 1.43);
    return {
      y,
      left: center - half,
      right: center + half,
      top: y + 0.43 + random(28 * i + side) * 0.11,
    };
  });
}

function vents(out, f, side, level) {
  const illum = side === 0 ? 0.24 : side === 1 ? 0.44 : side === 2 ? 0.8 : 0.57;
  const c = blend(loam, silt, illum);
  let base = -0.43;
  for (const { y, left: l, right: r, top } of ventLayout(side, level)) {
    clayStrip(out, f, 0, 1, base, y, c);
    clayStrip(out, f, 0, l, y, top, c);
    clayStrip(out, f, r, 1, y, top, c);
    const inset = level === 0 ? 0.07 : 0.28;
    quad4(
      out,
      'earth',
      f.p(l, y, -inset),
      f.p(r, y, -inset),
      f.p(r, top, -inset),
      f.p(l, top, -inset),
      shadow,
    );
    if (level > 0) {
      quad4(out, 'clay', f.p(l, y), f.p(r, y), f.p(r, y, -inset), f.p(l, y, -inset), loam);
      quad4(out, 'clay', f.p(r, top), f.p(l, top), f.p(l, top, -inset), f.p(r, top, -inset), muted);
      quad4(out, 'clay', f.p(l, y), f.p(l, y, -inset), f.p(l, top, -inset), f.p(l, top), cutEarth);
      quad4(out, 'clay', f.p(r, y, -inset), f.p(r, y), f.p(r, top), f.p(r, top, -inset), cutEarth);
    }
    base = top;
  }
  clayStrip(out, f, 0, 1, base, towerTop - 0.52, c);
  for (let j = 0; j < 4; j++) {
    const a = j * 0.25,
      b = (j + 1) * 0.25;
    const y0 = towerTop - 0.68,
      y1 = towerTop - 0.19 + random(j + 13 * side) * 0.08;
    const y2 = towerTop - 0.43 + random(16 + j + 13 * side) * 0.15;
    quad4(out, 'clay', f.p(a, y0), f.p(b, y0), f.p(b, y2), f.p(a, y1), c);
    quad4(out, 'crown', f.p(a, y1), f.p(b, y2), f.p(b, y2, -0.28), f.p(a, y1, -0.28), topSand);
  }
}

function torons(out, f, side, level) {
  const counts = [4, 8, 12, 13],
    rows = counts[level],
    boards = level === 0 ? 3 : level === 1 ? 4 : 5;
  const windows = ventLayout(side, level);
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1),
      y = lerp(2.58, 24.78, t);
    for (let j = 0; j < boards; j++) {
      const x = lerp(0.075, 0.936, (j + 0.04 * (i % 2)) / Math.max(1, boards - 1));
      if (
        windows.some(
          (w) => x > w.left - 0.035 && x < w.right + 0.035 && y > w.y - 0.19 && y < w.top + 0.19,
        )
      )
        continue;
      const k = random(i * 57 + j * 13 + side),
        w = 0.08 + 0.09 * k * (1 - 0.45 * t);
      const offset = 0.03 * (k - 0.5),
        q = 0.57 + 0.28 * k - 0.31 * t;
      const a = f.p(x, y + offset, -0.162);
      const b = f.p(x + (0.014 * k - 0.005), y + offset + (k - 0.48) * 0.09, q);
      beam(out, 'wood', a, b, w, w * 0.82, blend(darkerWood, bark, 0.25 + 0.58 * k));
    }
  }
}
function minaret(out, level) {
  for (let i = 0; i < bounds.length; i++) {
    const f = towerFace(i);
    vents(out, f, i, level);
    torons(out, f, i, level);
    const y0 = towerTop - 0.51,
      y1 = towerTop + 0.18 + (i % 3) * 0.1;
    const a = f.p(0, y0, -0.005),
      b = f.p(0.12, y0, -0.018),
      c = f.p(0.047, y1, -0.06);
    tri(out, 'clay', a, b, c, sand);
    tri(out, 'clay', b, a, c, loam);
  }
  // Floor is a little below the irregular upper lip.
  const cap = ringOriented(bounds);
  const y = towerTop - 0.66,
    p = profile(y);
  fan(
    out,
    'crown',
    cap.map((a) => P(p.u + p.s * a[0], siteGround + y, p.v + p.s * a[1])),
    blend(topSand, loam, 0.56),
  );
}

function roofRelief(out, y, level) {
  if (level === 0) return;
  for (const [i, [u, v]] of roofStubs.entries()) {
    const radius = 0.24 + 0.13 * random(i + 61),
      finish = y + 0.38 + random(i - 2) * 0.11;
    const points = Array.from({ length: 6 }, (_, j) => {
      const a = (-j * Math.PI) / 3;
      return [u + radius * Math.cos(a), v + radius * Math.sin(a)];
    });
    for (let j = 0; j < points.length; j++) {
      const a = points[j],
        b = points[(j + 1) % points.length];
      const mid = along(a, [u, v], 0.13),
        end = along(b, [u, v], 0.13);
      const c = blend(silt, loam, random(j + 9 * i) * 0.29);
      quad4(
        out,
        'clay',
        withY(a, y - 0.088),
        withY(b, y - 0.088),
        withY(end, finish - 0.13),
        withY(mid, finish - 0.13),
        c,
      );
      tri(
        out,
        'crown',
        withY(mid, finish - 0.13),
        withY(end, finish - 0.13),
        P(u, finish, v),
        topSand,
      );
    }
  }
}

function build(out, level) {
  roofRelief(out, roofBlock(out, hall, 3.65, level, 9), level);
  roofBlock(out, towerBlock, 3.39, level, 44);
  courtyard(out, level);
  minaret(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
