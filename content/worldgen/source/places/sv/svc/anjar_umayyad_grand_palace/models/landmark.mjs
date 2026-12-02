import {
  facade,
  fbox,
  lathe,
  quad4,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../palace-plan.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  rough: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  worn: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  marble: { slot: 'trim', graph: 'stone_limestone', roughness: 0.87 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.96 },
  soil: { slot: 'foundation', graph: 'gravel', roughness: 1 },
};
const F = facade([0, 0], plan.axis);
const raw = [0.488, 0.357, 0.23],
  cut = [0.633, 0.484, 0.318],
  chalk = [0.746, 0.672, 0.529],
  bricks = [0.46, 0.251, 0.139],
  mortar = [0.362, 0.266, 0.156],
  soil = [0.447, 0.382, 0.261];
const xz = ([x, , z]) => [x, z];
const lerp = (a, b, t) => a + (b - a) * t;
const shade = (c, v) => c.map((n) => n * v);
function noise(seed) {
  let x = Math.imul(seed + 65083, 0x6eed0e9d);
  x = Math.imul(x ^ (x >>> 13), 0x3b9aca07);
  return ((x ^ (x >>> 15)) >>> 0) / 4294967295;
}
const tint = (c, k, lo = 0.81, hi = 1.14) => shade(c, lerp(lo, hi, noise(k)));
const box = (o, k, a, b, y, h, d, e, c) => fbox(o, k, F, a, b, y, h, d, e, c);
const view = (u, d, axis) => facade(xz(F.P(u, 0, d)), axis);
const cross = (d, sign) =>
  view(
    0,
    d,
    F.along.map((q) => q * sign),
  );
const side = (u, sign) =>
  view(
    u,
    0,
    F.normal.map((q) => q * sign),
  );

function masonry(out, W, a, b, base, top, stage, key, slot = 'ashlar', color = cut) {
  if (stage < 2) return;
  const n = Math.max(1, Math.round((top - base) / (stage === 2 ? 0.7 : 0.48)));
  const width = stage === 2 ? 1.45 : 1.03;
  for (let j = 0; j < n; j++) {
    const y = lerp(base, top, j / n),
      h = lerp(base, top, (j + 1) / n);
    for (let u = a, i = 0; u < b - 0.062; i++) {
      const seed = key + j * 723 + i * 317;
      const v = Math.min(
        b,
        u + width * (i === 0 && j % 2 ? 0.33 + noise(seed) * 0.32 : 0.69 + 0.56 * noise(seed)),
      );
      if (v - u > 0.122) {
        const d = 0.013 + 0.072 * noise(seed + 21),
          l = u + 0.018,
          r = v - 0.021,
          lo = y + 0.014 + 0.021 * noise(seed + 54),
          hi = h - 0.026;
        const A = W.P(l, lo, d),
          B = W.P(r, lo, d),
          C = W.P(r, hi, d),
          D = W.P(l, hi, d),
          c = tint(color, seed, 0.75, 1.16);
        if (stage === 3 && noise(seed + 81) > 0.82) {
          const m = W.P(
            lerp(l, r, 0.39 + 0.22 * noise(seed + 77)),
            lerp(lo, hi, 0.37 + 0.26 * noise(seed + 84)),
            d + 0.037 + 0.079 * noise(seed + 41),
          );
          tri(out, slot, A, B, m, shade(c, 0.9));
          tri(out, slot, B, C, m, c);
          tri(out, slot, C, D, m, shade(c, 1.07));
          tri(out, slot, D, A, m, c);
        } else quad4(out, slot, A, B, C, D, c);
      }
      u = v + 0.024;
    }
  }
}

function stringCourses(out, W, a, b, y, stage, key) {
  const n = stage === 0 ? 0 : stage === 1 ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const lo = y + i * 0.098;
    fbox(
      out,
      'brick',
      W,
      a,
      b,
      lo,
      lo + 0.076,
      -0.02,
      0.074 + 0.011 * noise(i),
      tint(bricks, key + i * 81, 0.93, 1.09),
    );
  }
}

function pathWall(out, W, a, b, y, h, depth, stage, key, { strip = true } = {}) {
  const c = tint(raw, key);
  fbox(out, 'rough', W, a, b, y, h, -depth, 0, c);
  masonry(out, W, a + 0.027, b - 0.024, y + 0.033, h - 0.033, stage, key + 37);
  const reverse = wallFace(xz(W.P(b, 0, -depth)), xz(W.P(a, 0, -depth)));
  masonry(
    out,
    reverse,
    0.027,
    reverse.length - 0.024,
    y + 0.033,
    h - 0.033,
    stage,
    key + 391,
    'rough',
    cut,
  );
  if (strip && h - y > 0.92)
    for (let k = y + 0.48; k < h - 0.26; k += 0.68 + 0.26 * noise(key + Math.floor(k * 11)))
      for (const [face, lo, hi] of [
        [W, a + 0.015, b - 0.015],
        [reverse, 0.017, reverse.length - 0.017],
      ])
        stringCourses(out, face, lo, hi, k, stage, key + Math.floor(k * 100));
}

function archBay(out, W, pos, half, low, spring, top, depth, stage, key, capWidth = 0.24) {
  const n = [4, 6, 9, 15][stage],
    points = roundArch(half, n),
    p = (u, y, d) => W.P(u + pos, y, d);
  const edges = points.map(([u, h]) => [u, spring + h]);
  for (let i = 0; i < edges.length - 1; i++) {
    const [u, y] = edges[i],
      [v, h] = edges[i + 1];
    const a = p(u, y, 0),
      b = p(v, h, 0),
      c = p(v, h, -depth),
      d = p(u, y, -depth);
    const k = tint(cut, key + i * 183);
    quad4(out, 'ashlar', a, b, p(v, top, 0), p(u, top, 0), k);
    quad4(out, 'ashlar', c, d, p(u, top, -depth), p(v, top, -depth), shade(k, 0.92));
    quad4(out, 'worn', b, a, d, c, tint(cut, key + i * 481, 0.81, 1.04));
    quad4(out, 'rough', p(u, top, 0), p(v, top, 0), p(v, top, -depth), p(u, top, -depth), raw);
    if (stage === 0) continue;
    const scale = 1 + capWidth / half,
      A = p(u, spring + (y - spring), 0.077),
      B = p(v, spring + (h - spring), 0.077);
    const C = p(v * scale, spring + (h - spring) * scale, 0.077),
      D = p(u * scale, spring + (y - spring) * scale, 0.077);
    quad4(out, 'worn', A, B, C, D, tint(chalk, key + i * 713, 0.82, 1.12));
    if (stage > 1 && i % 2 === 0) {
      const origin = wallFace(xz(C), xz(D));
      const width = origin.length;
      if (width > 0.1 && top - Math.max(C[1], D[1]) > 0.34)
        fbox(
          out,
          'brick',
          W,
          Math.min(pos + u, pos + v) + 0.02,
          Math.max(pos + u, pos + v) - 0.02,
          top - 0.27,
          top - 0.19,
          0.018,
          0.047,
          tint(bricks, key + i * 89),
        );
    }
  }
  for (const n of [-1, 1])
    fbox(
      out,
      'worn',
      W,
      pos + n * half - 0.098,
      pos + n * half + 0.098,
      low,
      spring,
      -0.064,
      0.079,
      tint(cut, key + n * 313),
    );
}

function column(out, W, u, grade, top, stage, key) {
  const center = xz(W.P(u, 0, -0.43)),
    y = grade;
  if (stage === 0) {
    fbox(out, 'marble', W, u - 0.35, u + 0.35, y, top, -0.77, -0.085, chalk);
    return;
  }
  const n = [4, 6, 8, 13][stage],
    stacked = [
      [y + 0.08, 0.52],
      [y + 0.28, 0.5],
      [y + 0.45, 0.42],
      [y + 0.59, 0.36],
      [top - 0.6, 0.315],
      [top - 0.39, 0.42],
      [top - 0.22, 0.56],
      [top, 0.59],
    ];
  fbox(out, 'worn', W, u - 0.56, u + 0.56, y - 0.04, y + 0.14, -1.02, 0.1, tint(cut, key));
  lathe(
    out,
    'marble',
    center,
    stacked.map(([h, r]) => [h, r, r]),
    n,
    tint(chalk, key + 83, 0.93, 1.07),
    { capTop: false },
  );
  if (stage > 1) {
    const leaves = stage === 2 ? 6 : 10;
    for (let i = 0; i < leaves; i++) {
      const a = (i * Math.PI * 2) / leaves,
        T = (s, r, y) => [center[0] + Math.cos(s) * r, y, center[1] + Math.sin(s) * r];
      const q = T(a - 0.23, 0.416, top - 0.46),
        w = T(a + 0.23, 0.416, top - 0.46),
        e = T(a, 0.587, top - 0.14),
        p = T(a, 0.584, top - 0.3);
      tri(out, 'worn', q, e, p, tint(cut, key + i * 79));
      tri(out, 'worn', w, p, e, tint(chalk, key + i * 89));
    }
  }
}

function rowOfArches(out, W, a, b, grade, stage) {
  const span = (b - a) / 4,
    spring = grade + 4.91,
    cap = spring + span * 0.445 + 0.39;
  for (let j = 0; j < 4; j++) {
    const at = a + (j + 0.5) * span,
      half = span * 0.433,
      h = cap + 0.09 * noise(j * 193);
    archBay(out, W, at, half, spring - 0.48, spring, h, 0.89, stage, 643 + j * 431, 0.28);
    fbox(
      out,
      'ashlar',
      W,
      at - span * 0.5,
      at - half,
      spring - 0.21,
      h,
      -0.9,
      0,
      tint(cut, j * 87),
    );
    fbox(
      out,
      'ashlar',
      W,
      at + half,
      at + span * 0.5,
      spring - 0.2,
      h,
      -0.9,
      0,
      tint(cut, j * 129),
    );
  }
  for (let i = 0; i <= 4; i++) {
    const u = lerp(a, b, i / 4);
    if (i === 0 || i === 4) {
      fbox(
        out,
        'rough',
        W,
        u - 0.52,
        u + 0.52,
        grade - 0.57,
        spring + 0.1,
        -0.95,
        0.12,
        tint(cut, i * 65 + 4),
      );
      masonry(
        out,
        W,
        u - 0.5,
        u + 0.5,
        grade + 0.03,
        spring + 0.02,
        stage,
        403 + i * 37,
        'ashlar',
        cut,
      );
    } else column(out, W, u, grade, spring + 0.14, stage, 433 + i * 139);
  }
}

function southHall(out, stage) {
  const [left, right, front, back] = plan.parts.south.extent;
  const floor = 3.22,
    rearY = 5.26,
    span = right - left;
  // The restored arcade rises from a low ledge on the north-facing courtyard edge.
  box(
    out,
    'soil',
    left + 0.18,
    right - 0.17,
    plan.parts.south.perimeter[0] - 1.02,
    floor,
    front + 0.24,
    front + 6.12,
    soil,
  );
  for (let i = 0; i < (stage === 0 ? 2 : 4); i++) {
    const n = stage === 0 ? 2 : 4,
      d0 = front - 0.075 + i * 0.52;
    box(
      out,
      'worn',
      left + 0.26,
      right - 0.21,
      plan.parts.south.perimeter[0] - 0.72,
      lerp(floor - 0.83, floor, i / (n - 1)),
      d0,
      d0 + 0.52,
      tint(cut, i * 617),
    );
  }
  const frontSide = cross(front + 3.4, -1);
  rowOfArches(out, frontSide, -right + 1.38, -left - 1.41, floor, stage);

  const southFace = cross(back - 2.85, -1),
    lo = -right + 0.48,
    hi = -left - 0.4,
    mid = (lo + hi) * 0.5;
  const gate = 2.23,
    gateSpring = rearY + 3.64,
    baseBand = rearY + 7.55,
    depth = 1.42;
  pathWall(out, southFace, lo, mid - gate, rearY - 0.54, baseBand, depth, stage, 455);
  pathWall(out, southFace, mid + gate, hi, rearY - 0.53, baseBand + 0.028, depth, stage, 871);
  archBay(out, southFace, mid, gate, rearY, gateSpring, baseBand, depth, stage, 743, 0.31);
  for (const s of [-1, 1]) {
    const a = s < 0 ? lo : mid + 1.85,
      b = s < 0 ? mid - 1.79 : hi;
    const high = baseBand + 4.61 + (s > 0 ? 0.86 : 0);
    const u = lerp(a, b, 0.58),
      w = 1.44;
    const params = [out, southFace];
    pathWall(...params, a, u - w, baseBand - 0.06, high, depth - 0.21, stage, 323 + s * 39, {
      strip: false,
    });
    pathWall(...params, u + w, b, baseBand - 0.06, high + 0.17, depth - 0.17, stage, 641 + s * 83, {
      strip: false,
    });
    archBay(
      ...params,
      u,
      w,
      baseBand + 0.07,
      high - 2.01,
      high,
      depth - 0.19,
      stage,
      963 + s * 813,
      0.23,
    );
  }
  pathWall(
    out,
    southFace,
    mid - 1.78,
    mid + 1.85,
    baseBand - 0.08,
    baseBand + 5.78,
    depth - 0.25,
    stage,
    699,
    { strip: false },
  );
  if (stage > 1) {
    for (let i = 0; i < 18; i++) {
      const u = lo + span * noise(i * 271 + 167) * 0.97;
      const y = baseBand + 4.5 + 1.3 * noise(i * 618);
      if (Math.abs(u - mid) > 1.42) continue;
      fbox(
        out,
        'rough',
        southFace,
        u,
        u + 0.21 + 0.32 * noise(i * 737),
        y - 0.24,
        y + 0.38,
        -1.1,
        -0.021,
        tint(raw, i * 939),
      );
    }
  }
  for (const [i, s] of [-1, 1].entries()) {
    const w = side(s === 1 ? right - 1.2 : left + 1.18, -s);
    const a = Math.min(-s * (front + 6.34), -s * (back - 2.84)),
      b = Math.max(-s * (front + 6.34), -s * (back - 2.84));
    pathWall(out, w, a, b, rearY - 2.35, rearY + 3.36 - i * 0.34, 1.1, stage, 315 + i * 71);
  }
}

function rangeRuins(out, stage, key, name) {
  const p = plan.parts[name],
    [left, right, front, back] = p.extent;
  const count = name === 'north' ? 5 : 12,
    width = right - left,
    length = back - front;
  const g = (u, d) => {
    const z = (d - front) / length,
      x = (u - left) / width;
    const n = p.cornerGrades;
    return lerp(lerp(n[0], n[1], x), lerp(n[2], n[3], x), z);
  };
  const use = stage === 0 ? Math.ceil(count / 3) : count;
  for (let i = 0; i < use; i++) {
    const d = lerp(front + 0.21, back - 0.24, i / use),
      e = lerp(front + 0.21, back - 0.24, (i + 1) / use);
    const c = tint(cut, key + i * 457),
      hi = 0.72 + 1.38 * noise(key + i * 171);
    for (const [j, u] of [left + 0.28, right - 0.89].entries()) {
      const d0 = d + 0.014,
        d1 = e - 0.038,
        y = g(u, (d0 + d1) * 0.5);
      box(out, 'rough', u, u + 0.61, y - 1.62, y + hi, d0, d1, c);
      const W = side(u, j === 0 ? 1 : -1),
        a = j === 0 ? d0 : -d1,
        b = j === 0 ? d1 : -d0;
      masonry(out, W, a, b, y - 0.12, y + hi - 0.07, stage, key + i * 317 + j * 781, 'ashlar', c);
      if (stage > 1) {
        const C = side(u + 0.61, j === 0 ? -1 : 1);
        masonry(out, C, -b, -a, y - 0.12, y + hi - 0.07, stage, key + i * 471 + j * 43, 'rough', c);
      }
      if (i % 3 === 1 && hi > 1)
        stringCourses(out, W, a + 0.06, b - 0.05, y + 0.21, stage, key + i * 941);
    }
    if (stage === 0 || i % 4 !== 2) {
      const a = left + 0.58,
        b = right - 0.39,
        y = g((left + right) * 0.5, d);
      const h = y + 0.66 + 0.68 * noise(key + i * 25);
      box(out, 'rough', a, b, y - 1.88, h, d, d + 0.78, tint(raw, i * 186 + key));
      const W = cross(d, -1);
      masonry(
        out,
        W,
        -b + 0.03,
        -a - 0.02,
        y - 0.2,
        h - 0.039,
        stage,
        key + i * 327,
        'rough',
        tint(cut, i * 27 + key),
      );
    }
    if (stage === 3 && i % 3 === 0) {
      const x = left + 0.96 + noise(key + i * 781) * (width - 1.9),
        z = lerp(d, e, 0.38),
        y = g(x, z);
      box(out, 'worn', x, x + 0.67, y - 0.15, y + 0.31, z, z + 0.63, tint(cut, key + i * 861));
    }
  }
}

function build(out, stage) {
  southHall(out, stage);
  rangeRuins(out, stage, 701, 'north');
  rangeRuins(out, stage, 313, 'west');
  rangeRuins(out, stage, 1051, 'east');
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
