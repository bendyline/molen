import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../pyramid-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ancient: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  fracture: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 1 },
  conserved: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.96 },
};

const F = facade([0, 0], site.along),
  P = F.P,
  half = site.surveySideLength * 0.5;
const rust = [0.393, 0.224, 0.104],
  ashlar = [0.528, 0.351, 0.184],
  faded = [0.671, 0.449, 0.22];
const core = [0.502, 0.326, 0.163],
  mortar = [0.352, 0.223, 0.119],
  polished = [0.699, 0.477, 0.249];
const basrelief = [0.501, 0.326, 0.173],
  wood = [0.318, 0.255, 0.185];
const tint = (rgb, s) => rgb.map((x) => x * s);

function rng(seed) {
  let value = Math.imul(seed + 19217, 0x6eed0e9d);
  value = Math.imul(value ^ (value >>> 13), 0x3b9aca07);
  return ((value ^ (value >>> 15)) >>> 0) / 4294967295;
}
const span = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((x, i) => span(x, b[i], t));
const average = (pts) => pts[0].map((_, i) => pts.reduce((sum, p) => sum + p[i] / pts.length, 0));
const lower = -2.26;
const apexCorners = [11.79, 8.97, 8.62, 10.61];
const offsets = [
  [0.53, -0.47],
  [-0.36, -0.41],
  [-0.62, 0.61],
  [0.57, 0.71],
];
const corners = [
  [-1, 1],
  [1, 1],
  [1, -1],
  [-1, -1],
];

function face(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function crownBand(halfWidth, t) {
  return corners.map(([u, d], i) => {
    const swell = (Math.sin(t * 11 + i * 1.79) * 0.17 + Math.sin(t * 23 + i * 2.38) * 0.073) * t;
    return P(
      u * (halfWidth + swell) + offsets[i][0] * t,
      span(lower, apexCorners[i], t),
      d * (halfWidth + swell) + offsets[i][1] * t,
    );
  });
}
function chippedFace(out, slot, panel, color, seed, outward, closeup) {
  const [a, b, c, d] = panel;
  const cuts = [0.035, 0.052, 0.074, 0.04].map((d, i) => d * (0.63 + 0.82 * rng(seed + i * 37)));
  const pts = [
    between(a, b, cuts[0]),
    between(a, b, 1 - cuts[1]),
    between(b, c, cuts[2]),
    between(b, c, 1 - cuts[0]),
    between(c, d, cuts[1]),
    between(c, d, 1 - cuts[3]),
    between(d, a, cuts[3]),
    between(d, a, 1 - cuts[2]),
  ];
  const center = average(pts),
    p = 0.022 + 0.026 * rng(seed);
  center[0] += p * outward[0];
  center[2] += p * outward[1];
  if (closeup) {
    for (let i = 0; i < pts.length; i++)
      tri(
        out,
        slot,
        center,
        pts[i],
        pts[(i + 1) % pts.length],
        tint(color, 0.91 + 0.14 * rng(seed + i * 59)),
      );
  } else face(out, slot, a, b, c, d, color);
}
function pyramid(out, stage) {
  const levels = [8, 13, 24, 32][stage];
  const toe = [...crownBand(half + 0.11, 0)];
  const apexWidth = 5.68;
  const cardinals = [site.front, site.along, site.front.map((x) => -x), site.along.map((x) => -x)];
  const courses = Array.from({ length: levels + 1 }, (_, i) => {
    const t = i / levels;
    const exposed = t > 0.54 ? 0.17 * (rng(i * 97 + 39) - 0.49) : 0;
    const width = span(half, apexWidth, t) + exposed;
    return crownBand(width, t);
  });
  for (let i = 0; i < levels; i++) {
    const t0 = i / levels,
      t1 = (i + 1) / levels;
    const floor = courses[i],
      rim = courses[i + 1];
    const broken = Array.from(
      { length: 4 },
      (_, k) => (k === 0 || k === 3) && i > levels * (k === 0 ? 0.51 : 0.7),
    );
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      const outward = cardinals[k];
      const l = floor[k],
        r = floor[j];
      const bevel = stage === 0 ? 0.04 : 0.08;
      const stepBack = [outward[0] * bevel, 0, outward[1] * bevel];
      const edgeL = rim[k].map((v, d) => v + stepBack[d]),
        edgeR = rim[j].map((v, d) => v + stepBack[d]);
      const material = broken[k] ? 'fracture' : 'ancient';
      const tone = broken[k] ? core : rust;
      const shade = 0.9 + 0.26 * rng(i * 127 + k * 61);
      face(out, material, l, r, edgeR, edgeL, tint(tone, shade));
      face(out, material, edgeL, edgeR, rim[j], rim[k], tint(tone, shade * 1.1));
      if (stage === 0) continue;
      const length = Math.hypot(r[0] - l[0], r[2] - l[2]);
      const n = Math.ceil(length / [99, 2.11, 1.27, 0.91][stage]);
      for (let p = 0; p < n; p++) {
        const key = 137 * i + 417 * k + 199 * p;
        const seam = (p + 0.5) / n;
        const stripped =
          (k === 0 || k === 3) &&
          t0 > 0.26 + Math.abs(seam - (k === 0 ? 0.6 : 0.74)) * 0.61 &&
          seam > 0.17 &&
          seam < 0.92;
        if ((stripped || broken[k]) && rng(key + 43) < 0.11) continue;
        const left = (p + (p ? 0.14 * rng(key + 40) : 0.02)) / n;
        const right = (p + 0.972 - (p === n - 1 ? 0 : 0.11 * rng(key + 80))) / n;
        const depth = stripped ? 0.08 + 0.17 * rng(key + 7) : 0.023 + 0.04 * rng(key + 11);
        const offset = [depth * outward[0], 0, depth * outward[1]];
        const inset = (a, b, t) => between(a, b, t).map((x, d) => x + offset[d]);
        const a = between(inset(l, r, left), inset(edgeL, edgeR, left), 0.025);
        const b = between(inset(l, r, right), inset(edgeL, edgeR, right), 0.034);
        const c = between(inset(l, r, right), inset(edgeL, edgeR, right), 0.936);
        const d = between(inset(l, r, left), inset(edgeL, edgeR, left), 0.954);
        const block = tint(stripped ? core : ashlar, 0.77 + 0.31 * rng(key + 44) + 0.06 * t0);
        if (stripped && stage >= 2) {
          const diagonal = rng(key + 37);
          const rock = [
            between(a, b, 0.08 + 0.25 * diagonal),
            between(b, c, 0.13),
            between(c, d, 0.03 + 0.25 * diagonal),
            between(d, a, 0.18),
          ];
          const center = average(rock);
          center[0] += 0.047 * outward[0];
          center[2] += 0.047 * outward[1];
          for (let q = 0; q < 4; q++)
            tri(
              out,
              'fracture',
              center,
              rock[q],
              rock[(q + 1) % 4],
              tint(block, 0.91 + 0.16 * rng(key + q * 77)),
            );
        } else chippedFace(out, 'ancient', [a, b, c, d], block, key, outward, stage >= 3);
      }
    }
  }
  const tip = courses.at(-1),
    roof = average(tip);
  roof[1] -= 0.49;
  for (let i = 0; i < 4; i++)
    tri(out, 'fracture', tip[i], tip[(i + 1) % 4], roof, tint(core, 0.91 + 0.16 * rng(i * 135)));
  if (stage >= 2) {
    const roofTriangles = tip.map((v, i) => [v, tip[(i + 1) % 4], roof]);
    const grade = (u, d) => {
      const p = P(u, 0, d);
      for (const [a, b, c] of roofTriangles) {
        const area = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
        const wa = ((b[2] - c[2]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[2] - c[2])) / area;
        const wb = ((c[2] - a[2]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[2] - c[2])) / area;
        const wc = 1 - wa - wb;
        if (wa >= -0.000001 && wb >= -0.000001 && wc >= -0.000001)
          return wa * a[1] + wb * b[1] + wc * c[1];
      }
      return roof[1];
    };
    const complexity = stage === 2 ? 74 : 270;
    for (let i = 0; i < complexity; i++) {
      const key = i * 993 + 67;
      const u = (rng(key + 8) - 0.5) * 9.25,
        d = (rng(key + 71) - 0.5) * 9.3;
      const size = 0.11 + 0.32 * rng(key + 131),
        count = stage === 2 ? 4 : 6;
      const rock = Array.from({ length: count }, (_, j) => {
        const turn = (2 * Math.PI * j) / count;
        const r = size * (0.81 + 0.31 * rng(key + 13 * j));
        const x = u + r * Math.cos(turn),
          z = d - r * 0.79 * Math.sin(turn);
        return P(x, grade(x, z) + 0.02 * (1 + rng(key + 17 * j)), z);
      });
      const top = P(u, grade(u, d) + 0.08 + 0.35 * rng(key + 171), d);
      const c = tint(core, 0.75 + 0.42 * rng(key + 11));
      for (let j = 0; j < count; j++)
        tri(
          out,
          'fracture',
          top,
          rock[j],
          rock[(j + 1) % count],
          tint(c, 0.88 + 0.19 * rng(key + j * 71)),
        );
    }
  }
  // The dark sandstone footing continues below the sampled dune surface.
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'ancient', toe[i], toe[j], courses[0][j], courses[0][i], mortar);
  }
}

function graded(d) {
  const points = site.chapelGradeDistances,
    step = Math.max(points[0], Math.min(points.at(-1), d));
  const i = Math.min(points.length - 2, Math.floor(step) - points[0]);
  return span(site.chapelGrades[i], site.chapelGrades[i + 1], step - points[i]);
}
function wallPrism(out, slot, f, u0, u1, y0, y1, d0, d1, c, b = 0.0) {
  const low = [f.P(u0, y0, d1), f.P(u1, y0, d1), f.P(u1, y0, d0), f.P(u0, y0, d0)];
  const top = [
    f.P(u0 + b, y1, d1 - b),
    f.P(u1 - b, y1, d1 - b),
    f.P(u1 - b, y1, d0 + b),
    f.P(u0 + b, y1, d0 + b),
  ];
  for (let i = 0; i < 4; i++)
    face(out, slot, low[i], low[(i + 1) % 4], top[(i + 1) % 4], top[i], c);
  quad4(out, slot, ...top, c);
}
function crown(out, u0, u1, y, d0, d1, c) {
  fbox(
    out,
    'ancient',
    F,
    u0 - 0.117,
    u1 + 0.117,
    y - 0.21,
    y - 0.073,
    d0 - 0.12,
    d1 + 0.12,
    tint(c, 0.92),
  );
  wallPrism(
    out,
    'ancient',
    F,
    u0 - 0.271,
    u1 + 0.271,
    y - 0.075,
    y + 0.195,
    d0 - 0.235,
    d1 + 0.256,
    c,
    0.03,
  );
  fbox(
    out,
    'fracture',
    F,
    u0 - 0.26,
    u1 + 0.242,
    y + 0.18,
    y + 0.24,
    d0 - 0.214,
    d1 + 0.236,
    tint(c, 0.95),
  );
}
function pylon(out, d, halfSpan, height, stage) {
  const y = graded(d),
    gap = halfSpan > 3.5 ? 0.82 : 0.68,
    depth = halfSpan > 3.5 ? 1.66 : 1.38;
  for (const side of [-1, 1]) {
    const u0 = side < 0 ? -halfSpan : gap,
      u1 = side < 0 ? -gap : halfSpan,
      mix = side === 1;
    const top = height * (mix ? 0.96 : 1);
    const shade = mix ? polished : ashlar;
    wallPrism(
      out,
      mix ? 'conserved' : 'ancient',
      F,
      u0,
      u1,
      y - 0.6,
      y + top,
      d - depth,
      d,
      shade,
      0.28,
    );
    crown(out, u0 + 0.27, u1 - 0.27, y + top, d - depth + 0.26, d - 0.24, shade);
    fbox(
      out,
      'fracture',
      F,
      u0 - 0.055,
      u1 + 0.055,
      y - 0.18,
      y + 0.17,
      d - depth - 0.018,
      d + 0.062,
      mortar,
    );
    const strips = stage === 0 ? 1 : Math.ceil(top / [1.4, 0.74, 0.55, 0.4][stage]);
    for (let j = 0; j < strips; j++) {
      const h0 = (j * top) / strips,
        h1 = ((j + 1) * top) / strips,
        t = h0 / (top + 0.1);
      const start = u0 + t * 0.286 + 0.031,
        end = u1 - t * 0.286 - 0.038;
      const count = stage >= 2 ? Math.max(2, Math.ceil((end - start) / 0.8)) : 2;
      for (let i = 0; i < count; i++) {
        const key = (side + 2) * 713 + i * 229 + j * 389;
        if (mix && rng(key + 27) > 0.23) continue;
        const left = span(start, end, (i + 0.04 + 0.09 * rng(key)) / count);
        const right = span(start, end, (i + 0.94 - 0.09 * rng(key + 5)) / count);
        const faceDepth = d - t * 0.28 + 0.045;
        const tone = tint(ashlar, (mix ? 0.78 : 0.68) + 0.26 * rng(key + 71));
        chippedFace(
          out,
          'ancient',
          [
            P(left, y + h0 + 0.038, faceDepth),
            P(right, y + h0 + 0.023, faceDepth),
            P(right, y + h1 - 0.039, faceDepth - 0.28 / strips),
            P(left, y + h1 - 0.029, faceDepth - 0.28 / strips),
          ],
          tone,
          key,
          site.front,
          stage >= 2,
        );
      }
    }
    // The surviving border molding wraps the undressed stone on the opposing pylon.
    if (mix && stage >= 1) {
      const a = u0 + 0.26,
        b = u1 - 0.25,
        h = y + top - 0.91;
      fbox(out, 'ancient', F, a, b, h - 0.065, h + 0.017, d - 0.3, d - 0.197, tint(shade, 0.92));
      wallPrism(out, 'ancient', F, a, a + 0.046, y + 0.15, h, d - 0.123, d - 0.057, shade, 0.008);
      wallPrism(out, 'ancient', F, b - 0.049, b, y + 0.15, h, d - 0.116, d - 0.055, shade, 0.008);
    }
  }
  const lintel = y + height * 0.58;
  fbox(
    out,
    'conserved',
    F,
    -gap - 0.11,
    gap + 0.11,
    lintel - 0.61,
    lintel + 0.15,
    d - depth + 0.16,
    d + 0.002,
    polished,
  );
  fbox(
    out,
    'ancient',
    F,
    -gap - 0.185,
    gap + 0.185,
    lintel + 0.15,
    lintel + 0.277,
    d - depth + 0.06,
    d + 0.18,
    faded,
  );
  fbox(
    out,
    'fracture',
    F,
    -gap - 0.052,
    gap + 0.052,
    lintel - 0.665,
    lintel - 0.614,
    d - depth + 0.12,
    d + 0.069,
    ashlar,
  );
  if (halfSpan > 3.5) {
    const count = stage === 0 ? 3 : 10;
    for (let i = 0; i < count; i++) {
      const u0 = -gap + 0.052 + (i * (gap * 2 - 0.061)) / count,
        width = (gap * 2 - 0.061) / count;
      const top = lintel - 0.69,
        start = i === count - 3 || i === count - 2 ? y + 0.88 : y - 0.02;
      fbox(
        out,
        'timber',
        F,
        u0,
        u0 + width - 0.009,
        start,
        top,
        d - 0.302,
        d - 0.261,
        tint(wood, 0.87 + 0.2 * rng(i * 119 + 191)),
      );
    }
    if (stage >= 2) {
      fbox(
        out,
        'timber',
        F,
        -gap + 0.103,
        gap - 0.052,
        y + 1.54,
        y + 1.623,
        d - 0.24,
        d - 0.21,
        tint(wood, 0.9),
      );
      for (let i = 0; i < 7; i++) {
        const width = 0.045 + 0.022 * rng(i * 911),
          s = -gap + 0.062 + i * 0.121;
        fbox(
          out,
          'timber',
          F,
          s,
          s + width,
          y + 0.05,
          y + 1.46,
          d - 0.257,
          d - 0.252,
          tint(wood, 0.78 + 0.3 * rng(i * 59)),
        );
      }
    }
  }
}

function relief(out, frame, u, y, d, size, flip) {
  const v = (x, z) => frame.P(u + size * x, y + size * z, d);
  const forms = [
    [
      [-0.1, 1.15],
      [0.17, 1.15],
      [0.16, 1.34],
      [-0.087, 1.33],
    ],
    [
      [-0.12, 0.57],
      [0.19, 0.54],
      [0.14, 1.12],
      [-0.1, 1.14],
    ],
    [
      [-0.1, 0.56],
      [0.27, 0.52],
      [0.31, 0.22],
      [-0.19, 0.21],
    ],
    [
      [-0.09, 0.22],
      [0.015, 0.22],
      [-0.036, 0.013],
      [-0.162, 0.013],
    ],
    [
      [0.15, 0.23],
      [0.251, 0.23],
      [0.34, 0.017],
      [0.208, 0.02],
    ],
    [
      [0.13, 0.99],
      [0.22, 0.97],
      [0.34, 0.7],
      [0.28, 0.64],
      [0.15, 0.79],
    ],
    [
      [-0.12, 0.98],
      [-0.24, 0.84],
      [-0.34, 0.61],
      [-0.25, 0.59],
      [-0.121, 0.77],
    ],
  ];
  for (const fig of forms) {
    const p = fig.map(([x, y]) => v(x, y));
    const center = average(p);
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length];
      tri(out, 'ancient', center, flip ? b : a, flip ? a : b, basrelief);
    }
  }
}
function courtyard(out, stage) {
  const wing = 3.37,
    d0 = 9.34,
    d1 = 24.37;
  for (const side of [-1, 1]) {
    const geo = (d, y, z) => P(side * wing + z, y, d);
    const along = side === -1 ? site.front : site.front.map((x) => -x);
    const f = facade([geo(d0, 0, 0)[0], geo(d0, 0, 0)[2]], along);
    const base = (start, stop, y0, y1, u0, u1) => {
      const p = (dist, y, u) => P(u, graded(dist) + y, dist);
      const a = p(start, y0, u0),
        b = p(stop, y0, u0),
        c = p(start, y1, u0),
        d = p(stop, y1, u0);
      const e = p(start, y0, u1),
        g = p(stop, y0, u1),
        h = p(start, y1, u1),
        j = p(stop, y1, u1);
      face(out, 'ancient', a, b, d, c, mortar);
      face(out, 'ancient', g, e, h, j, ashlar);
      face(out, 'ancient', c, d, j, h, faded);
    };
    for (let j = 0; j < 6; j++) {
      const start = span(d0, d1, j / 6),
        stop = span(d0, d1, (j + 1) / 6);
      const crownY = (side < 0 ? 2.66 : 2.43) + 0.14 * (rng(j * 31 + 27) - 0.5);
      const min = side < 0 ? -wing - 0.43 : wing - 0.43,
        max = min + 0.86;
      base(start, stop, -0.66, crownY, min, max);
      base(start + 0.035, stop - 0.03, crownY - 0.06, crownY + 0.13, min - 0.05, max + 0.05);
      if (stage >= 1) {
        const count = stage === 1 ? 2 : stage === 2 ? 3 : 4;
        for (let i = 0; i < count; i++) {
          const k = j * 311 + i * 66;
          const x = span(start + 0.073, stop - 0.059, i / count),
            q = span(start + 0.073, stop - 0.059, (i + 0.958) / count);
          const rowHeight = stage === 1 ? 0.56 : 0.41;
          for (let row = 0; row < Math.floor(crownY / rowHeight); row++) {
            const outer = side * (wing + 0.447),
              inner = side * (wing - 0.446);
            const y0 = row * rowHeight - 0.073,
              y1 = y0 + rowHeight - 0.023;
            const c = tint(ashlar, 0.72 + 0.37 * rng(k + row * 193));
            let p = [
              P(outer, graded(x) + y0, x),
              P(outer, graded(q) + y0, q),
              P(outer, graded(q) + y1, q),
              P(outer, graded(x) + y1, x),
            ];
            let h = p.map((p, i) => P(inner, p[1], i === 0 || i === 3 ? x : q));
            if (side > 0) p = p.toReversed();
            else h = h.toReversed();
            face(out, 'ancient', ...p, c);
            face(out, 'ancient', ...h, tint(c, 1.06));
          }
        }
      }
    }
    if (stage >= 2) {
      const pillars = stage === 2 ? 5 : 9,
        depth = -0.468;
      for (let i = 0; i < pillars; i++) {
        const t = span(12.03, 21.55, (i + 0.37 + 0.28 * rng(i * 77)) / pillars),
          local = (side === -1 ? 1 : -1) * (t - d0);
        const size = (stage === 2 ? 0.72 : 0.81) * (0.64 + 0.38 * rng(i * 17 + 83));
        relief(out, f, local, graded(t) + 0.69, depth, size, true);
        const g = graded(t),
          text = tint(basrelief, 0.9 + 0.14 * rng(i * 37));
        const a = f.P(local - 0.43, g + 1.75, depth),
          b = f.P(local + 0.42, g + 1.75, depth);
        const c = f.P(local + 0.42, g + 1.814, depth),
          d = f.P(local - 0.43, g + 1.814, depth);
        face(out, 'ancient', b, a, d, c, text);
      }
    }
  }
  pylon(out, 14.19, 2.87, 4.13, stage);
  pylon(out, 25.61, 3.82, 5.84, stage);
  const base = graded(27.05);
  for (let i = 0; i < 3; i++) {
    const d = 25.59 + i * 0.57;
    fbox(
      out,
      'ancient',
      F,
      -3.52 + i * 0.074,
      3.48 - i * 0.081,
      base - 0.41,
      base + 0.21 - i * 0.076,
      d,
      d + 0.56,
      tint(faded, 1.02 - 0.09 * i),
    );
  }
}
function build(out, stage) {
  pyramid(out, stage);
  courtyard(out, stage);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
