import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  cap: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  grit: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.91, metalness: 0.14 },
};
const color = {
  lime: [0.752, 0.714, 0.625],
  rubble: [0.494, 0.457, 0.363],
  tone: [0.419, 0.413, 0.347],
  limestone: [0.693, 0.663, 0.557],
  earth: [0.578, 0.526, 0.41],
  patina: [0.249, 0.252, 0.238],
  iron: [0.162, 0.172, 0.168],
  oxide: [0.218, 0.181, 0.141],
};
const rand = (n) => ((63 * n + 29 * (n % 7) + 17) % 113) / 112;
const shade = (c, value) => c.map((n) => n * value);
const lerp = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((n, i) => lerp(n, b[i], t));
const delta = (a, b) => a.map((n, i) => n - b[i]);
const atop = ({ outline: [a, b, c, d] }, u, v) => between(between(a, b, u), between(d, c, u), v);
const grade = (u, v) => {
  const [a, b, c, d] = site.footprintGrades;
  return lerp(lerp(a, b, u), lerp(d, c, u), v);
};
const P = (u, v, y) => {
  const [x, z] = atop(site, u, v);
  return [x, grade(u, v) + y, z];
};

function surface(out, slot, a, b, low, high, tone, reverse = false) {
  const A = a(low),
    B = b(low),
    C = b(high),
    D = a(high);
  if (reverse) quad4(out, slot, B, A, D, C, tone);
  else quad4(out, slot, A, B, C, D, tone);
}

function section(out, points, detail, height, thickness, salt) {
  const [a, b] = points;
  const p = (t, y, depth = 0) => {
    const [u, v] = between(a, b, t);
    return P(u + thickness[0] * depth, v + thickness[1] * depth, y);
  };
  const width = Math.hypot(...delta(atop(site, ...a), atop(site, ...b)));
  const divisions = detail === 0 ? 1 : Math.max(2, Math.ceil(width / (detail === 1 ? 4.9 : 2.8)));
  const h0 = height - 0.11;
  const band = 0.29;
  for (let i = 0; i < divisions; i++) {
    const l = i / divisions,
      r = (i + 1) / divisions;
    const ext = (u) => (y) => p(u, y);
    const int = (u) => (y) => p(u, y, 1);
    const [a, b, c, d] = [ext(l), ext(r), int(r), int(l)];
    const weight = 0.957 + 0.092 * rand(i + salt);
    surface(out, 'rubble', a, b, -0.57, band, shade(color.rubble, weight), true);
    surface(out, 'plaster', a, b, band, h0, shade(color.lime, weight), true);
    surface(out, 'rubble', c, d, -0.57, band, color.rubble, true);
    surface(out, 'plaster', c, d, band, h0, shade(color.lime, weight), true);
    surface(out, 'cap', a, b, h0, height, color.limestone, true);
    surface(out, 'cap', c, d, h0, height, color.limestone, true);
    quad4(out, 'cap', a(height), d(height), c(height), b(height), shade(color.limestone, weight));
    if (detail < 2) continue;
    const k = i + salt;
    const v0 = lerp(l, r, 0.11 + 0.2 * rand(k + 9));
    const v1 = lerp(l, r, 0.71 + 0.21 * rand(k + 12));
    const low = 0.12 + 0.15 * rand(k + 85);
    const up = Math.min(h0 - 0.036, low + 0.14 + rand(k + 32) * 0.44);
    const outer = (f, y) => p(f, y, -0.013);
    const pts = [
      outer(v1, low - 0.05),
      outer(v0, low),
      outer(lerp(v0, v1, 0.15), up - 0.1),
      outer(lerp(v0, v1, 0.42), up),
      outer(lerp(v0, v1, 0.87), 0.51 * (up + low)),
    ];
    const center = outer(lerp(v0, v1, 0.52), 0.6 * low + 0.4 * up);
    for (const [j, a] of pts.entries()) {
      tri(
        out,
        'rubble',
        center,
        a,
        pts[(j + 1) % pts.length],
        shade(color.tone, 0.94 + 0.12 * rand(k + 14)),
      );
    }
  }
  const end = (t, isFirst) => {
    const A = (y) => p(t, y, isFirst ? 1 : 0);
    const B = (y) => p(t, y, isFirst ? 0 : 1);
    surface(out, 'rubble', A, B, -0.57, h0, color.rubble);
    surface(out, 'cap', A, B, h0, height, color.limestone);
  };
  end(0, true);
  end(1, false);
}

function platform(out, detail) {
  const n = [4, 10, 22, 24][detail],
    rows = [1, 2, 3, 4][detail];
  for (let j = 0; j < rows; j++) {
    const d = j / rows,
      f = (j + 1) / rows;
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n;
      quad4(
        out,
        'grit',
        P(a, d, 0.14),
        P(a, f, 0.14),
        P(b, f, 0.14),
        P(b, d, 0.14),
        shade(color.earth, 0.94 + 0.1 * rand(i + 13 * j)),
      );
    }
  }
  section(
    out,
    [
      [0, 0],
      [1, 0],
    ],
    detail,
    1.22,
    [0, 0.136],
    23,
  );
  section(
    out,
    [
      [1, 0],
      [1, 0.66],
    ],
    detail,
    0.97,
    [-0.026, 0],
    48,
  );
  section(
    out,
    [
      [0, 0.79],
      [0, 0],
    ],
    detail,
    1.02,
    [0.027, 0],
    58,
  );
  section(
    out,
    [
      [0.93, 0.86],
      [0.63, 0.86],
    ],
    detail,
    0.62,
    [0, -0.107],
    83,
  );
  section(
    out,
    [
      [0.51, 0.86],
      [0.12, 0.86],
    ],
    detail,
    0.69,
    [0, -0.113],
    101,
  );
}

function staticDisplays(out, detail) {
  const inventory = [0.104, 0.257, 0.414, 0.579, 0.737, 0.895];
  const sideCount = [5, 8, 12, 16][detail];
  for (const [i, u] of inventory.entries()) {
    const k = i + 8,
      shift = (i - 2.5) * 0.012;
    const padA = atop(site, u - 0.025, 0.3),
      padB = atop(site, u + 0.025, 0.3);
    const f = facade(padB, delta(padA, padB));
    const g = grade(u, 0.32),
      length = Math.hypot(...delta(padA, padB));
    fbox(
      out,
      'rubble',
      f,
      0,
      length,
      g + 0.05,
      g + 0.26,
      -0.18,
      1.24,
      shade(color.rubble, 0.99 + 0.08 * rand(k)),
    );
    fbox(
      out,
      'cap',
      f,
      0.05,
      length - 0.05,
      g + 0.26,
      g + 0.45,
      -0.13,
      1.17,
      shade(color.limestone, 0.91 + 0.11 * rand(k + 41)),
    );

    // Closed, sculpted exterior silhouettes for the historic display. No moving parts.
    const nose = P(u + shift, 0.23, 1.14 + 0.034 * rand(k + 52));
    const tail = P(u - shift * 0.3, 0.58, 1.04);
    const mid = between(tail, nose, 0.52);
    tube(out, 'iron', tail, mid, 0.21, color.iron, sideCount);
    tube(out, 'iron', mid, nose, 0.151, shade(color.iron, 1.045), sideCount);
    const support = f.P(length * 0.5, g + 0.46, 0.4);
    tube(out, 'iron', support, between(tail, mid, 0.39), 0.119, shade(color.iron, 0.88), sideCount);
    if (detail >= 1) {
      tube(
        out,
        'iron',
        between(tail, nose, 0.92),
        between(tail, nose, 0.997),
        0.176,
        color.patina,
        sideCount,
      );
      tube(
        out,
        'iron',
        between(tail, mid, 0.14),
        between(tail, mid, 0.23),
        0.226,
        color.patina,
        sideCount,
      );
    }
    if (detail >= 2) {
      const face = between(tail, nose, 1.005);
      tube(out, 'iron', nose, face, 0.082, shade(color.iron, 0.65), sideCount);
      tube(
        out,
        'iron',
        between(tail, mid, 0.22),
        between(tail, mid, 0.25),
        0.228,
        color.oxide,
        sideCount,
      );
    }
  }
}

function build(out, detail) {
  platform(out, detail);
  staticDisplays(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
