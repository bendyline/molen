import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../viaduct-plan.json' with { type: 'json' };

export const surfaces = {
  shell: surface('wall', 'stone_sandstone_raw', 0.98),
  rubble: surface('foundation', 'stone_limestone_weathered', 0.95),
  paving: surface('roof', 'concrete_plain', 0.96),
  agave: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.92, doubleSided: true },
};
const tones = palette({
  stone: 'b48c71',
  grout: '987355',
  rough: 'b18b6c',
  lip: 'b18d72',
  deck: 'bdaca4',
  blush: 'ad8064',
  beige: 'bf9b79',
  gray: 'a48d77',
  cream: 'c5a485',
  shade: '9e7659',
  earth: '6e4f37',
  lightLeaf: '6e8260',
  darkLeaf: '516a4e',
});
const stoneTints = [tones.blush, tones.beige, tones.gray, tones.cream, tones.shade, tones.rough];
const planters = plan.railingPlanters;
const half = plan.width / 2;
const c = Math.cos(plan.heading),
  s = Math.sin(plan.heading);
const range = (value, limits) => Math.max(0, Math.min(limits, value));
const ridgeAt = (d) => {
  const end = plan.stations.findIndex((row) => row[0] > d);
  const i = end < 0 ? plan.stations.length - 2 : Math.max(0, end - 1);
  const [a, x, y, h] = plan.stations[i];
  const [b, n, m, j] = plan.stations[i + 1];
  const t = range((d - a) / (b - a), 1);
  return [mix(x, n, t), mix(y, m, t), mix(h, j, t)];
};
function local(d, offset, y = 0) {
  const [x, z, h] = ridgeAt(d);
  const [ax, az] = ridgeAt(d - 0.82),
    [bx, bz] = ridgeAt(d + 0.82);
  const dx = bx - ax,
    dz = bz - az,
    l = Math.hypot(dx, dz);
  const px = x - (dz / l) * offset,
    pz = z + (dx / l) * offset;
  return [c * px - s * pz, h + y, s * px + c * pz];
}
function stock(x, z) {
  const wx = c * x + s * z,
    wz = -s * x + c * z;
  const { x: xs, z: zs, heights } = plan.stockGrid;
  const a = range(Math.floor((wx - xs[0]) / 2), xs.length - 2),
    b = range(Math.floor((wz - zs[0]) / 2), zs.length - 2);
  const u = range((wx - xs[a]) / 2, 1),
    v = range((wz - zs[b]) / 2, 1);
  return mix(
    mix(heights[b][a], heights[b][a + 1], u),
    mix(heights[b + 1][a], heights[b + 1][a + 1], u),
    v,
  );
}
function chamber(d) {
  const stops = plan.bayStations;
  const end = stops.findIndex((v) => v > d);
  const i = end < 0 ? stops.length - 2 : Math.max(0, end - 1);
  return range((d - stops[i]) / (stops[i + 1] - stops[i]), 1);
}
function soffit(d, z) {
  const pierSide = Math.pow(Math.abs(2 * chamber(d) - 1), 1.8);
  const edge = Math.pow(Math.abs(z) / half, 2.7);
  return -0.37 - (0.115 + 0.74 * pierSide) * edge;
}
function face(out, surface, corners, tint, metric) {
  const n = normalFor(corners[0], corners[1], corners[2]);
  out.addQuad(
    surface,
    metric ? 'metric:uv' : 'palette:#ffffff',
    corners,
    n,
    metric ?? [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    tint,
  );
}
const breaksFor = (span, maxStep) => {
  const steps = [];
  for (let i = 1; i < span.length; i++) {
    const a = span[i - 1],
      b = span[i];
    const count = Math.max(1, Math.ceil((b - a) / maxStep));
    for (let j = 0; j < count; j++) steps.push(mix(a, b, j / count));
  }
  return [...steps, span.at(-1)];
};
function deck(out, tier) {
  const span = [...new Set([...plan.stations.map((row) => row[0]), ...plan.bayStations])].sort(
    (a, b) => a - b,
  );
  const archBreaks = plan.bayStations.slice(1).flatMap((end, i) => {
    const start = plan.bayStations[i];
    // The widest vault needs shoulders as well as a crown to keep its lower route clear.
    const steps = end - start > 7 ? [0.25, 0.5, 0.75] : [0.5];
    return steps.map((t) => mix(start, end, t));
  });
  const splits =
    tier === 0
      ? [...new Set([...span, ...archBreaks])].sort((a, b) => a - b)
      : breaksFor(span, [0, 1.75, 0.85, 0.5][tier]);
  const lateral =
    tier === 0
      ? [-half, -1.72, 1.72, half]
      : tier === 1
        ? [-half, -1.72, 0, 1.72, half]
        : [-half, -1.72, -0.72, 0, 0.72, 1.72, half];
  const pavingBands = tier === 0 ? [-half, half] : lateral;
  const top = (u, v) => local(u, v, tier === 0 ? 0 : (-0.03 * Math.abs(v)) / half);
  const low = (u, v) => local(u, v, soffit(u, v));
  for (let i = 1; i < splits.length; i++) {
    const a = splits[i - 1],
      b = splits[i];
    for (let j = 1; j < pavingBands.length; j++) {
      const l = pavingBands[j - 1],
        r = pavingBands[j];
      face(out, 'paving', [top(a, l), top(a, r), top(b, r), top(b, l)], tones.deck, [
        [a, l],
        [a, r],
        [b, r],
        [b, l],
      ]);
    }
    for (let j = 1; j < lateral.length; j++) {
      const l = lateral[j - 1],
        r = lateral[j];
      const p = [low(a, l), low(b, l), low(b, r), low(a, r)];
      face(out, 'rubble', p, tones.beige, [
        [a, l],
        [b, l],
        [b, r],
        [a, r],
      ]);
    }
    for (const side of [-1, 1]) {
      const v = side * half;
      const corners = [low(a, v), top(a, v), top(b, v), low(b, v)];
      if (side > 0) corners.reverse();
      face(out, 'rubble', corners, tones.rough);
    }
  }
  for (const d of [0, plan.length]) {
    let corners = [low(d, -half), top(d, -half), top(d, half), low(d, half)];
    if (d === 0) corners = corners.reverse();
    face(out, 'shell', corners, tones.grout);
  }
}
function courses(out, d, x, relativeBottom, relativeTop, radiusX, radiusZ, tier, k) {
  const rings = [];
  const rows = tier === 0 ? 1 : tier === 1 ? 3 : tier === 2 ? 8 : 11;
  const facets = tier === 0 ? 6 : tier === 1 ? 7 : 9;
  const axisY = relativeTop - relativeBottom;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows,
      y = relativeBottom + axisY * t;
    const taper = 1 - 0.223 * Math.sin(t * Math.PI) + 0.18 * Math.pow(t, 4);
    const u = d + (t - 0.1) * (0.12 * Math.sin(k * 1.2));
    const shift = x * (1 - t * 0.155);
    const ring = [];
    for (let i = 0; i < facets; i++) {
      const a = (-2 * Math.PI * i) / facets;
      const jitter = 1 + (((i * 7 + j * 11 + k * 3) % 13) - 6) * 0.025;
      const point = local(
        u + Math.cos(a) * radiusX * taper * jitter,
        shift + Math.sin(a) * radiusZ * taper * jitter,
      );
      point[1] = ridgeAt(d)[2] + y;
      ring.push(point);
    }
    rings.push(ring);
  }
  for (let j = 1; j < rings.length; j++) {
    const lower = rings[j - 1],
      upper = rings[j],
      tint = k % 3 === 0 ? tones.beige : tones.rough;
    for (let i = 0; i < facets; i++) {
      const next = (i + 1) % facets;
      for (const triangle of [
        [lower[i], lower[next], upper[next]],
        [lower[i], upper[next], upper[i]],
      ])
        out.addTriangle(
          'rubble',
          'palette:#ffffff',
          triangle,
          normalFor(...triangle),
          [
            [0, 0],
            [1, 0],
            [1, 1],
          ],
          tint,
        );
    }
  }
  // Both ends of a distant pier are concealed by the vault and ground.
  if (tier === 0) return;
  const top = rings.at(-1);
  const bottom = rings[0].slice().reverse();
  for (const cap of [top, bottom])
    out.addConvexPolygon(
      'rubble',
      'palette:#ffffff',
      cap,
      normalFor(cap[0], cap[1], cap[2]),
      (p) => [p[0], p[2]],
      tones.rough,
    );
}
function exposedStonework(out, tier) {
  if (tier < 2) return;
  const step = tier === 2 ? 0.94 : 0.52;
  for (const side of [-1, 1]) {
    for (let d = 1.65, index = 0; d < plan.length - 2.1; d += step, index++) {
      const depth = -soffit(d, side * half);
      const count = depth > 0.75 && tier === 3 ? 2 : 1;
      for (let row = 0; row < count; row++) {
        const bary = -0.2 - row * 0.31;
        const w = step * (0.37 + ((index + row * 3) % 5) * 0.017);
        const h = 0.105 + ((index * 3 + row) % 7) * 0.008;
        const q = side * (half + 0.008);
        const tint = stoneTints[(index * 5 + row * 3 + (side + 1)) % stoneTints.length];
        const points = Array.from({ length: 6 }, (_, n) => {
          const a = ((side === 1 ? 1 : -1) * n * Math.PI) / 3;
          const edge = 1 + (((n * 3 + index * 7 + row) % 7) - 3) * 0.059;
          return local(d + Math.cos(a) * w * edge, q, bary + Math.sin(a) * h * edge);
        });
        const raised = local(d + 0.03, side * (half + 0.035 + (index % 3) * 0.008), bary - 0.014);
        for (let j = 0; j < points.length; j++) {
          const triangle = [points[j], points[(j + 1) % points.length], raised];
          out.addTriangle(
            'rubble',
            'palette:#ffffff',
            triangle,
            normalFor(...triangle),
            [
              [0, 0],
              [1, 0],
              [0, 1],
            ],
            tint,
          );
        }
      }
    }
  }
}
function supports(out, tier) {
  for (const [i, pier] of plan.supports.entries()) {
    const { station: d, side, grade } = pier;
    const [, , y] = ridgeAt(d);
    const offset = side * 2.06;
    const bearing = soffit(d, side * 1.79) + 0.115;
    // The last few spans shorten into the eastern bank; embedded feet follow the native grade.
    if (y + bearing < grade + 0.25) continue;
    const h = grade - y - 0.14;
    courses(out, d, offset, h, bearing, 0.44 + (i % 3) * 0.025, 0.41, tier, i);
    if (tier < 2) continue;
    for (let j = 0; j < (tier === 2 ? 5 : 9); j++) {
      const t = (j + 1) / (tier === 2 ? 6 : 10);
      const a = j * 2.4 + i * 0.321;
      const center = local(
        d + 0.37 * Math.cos(a),
        offset * (1 - 0.155 * t) + 0.34 * Math.sin(a),
        mix(h, bearing, t),
      );
      const color = stoneTints[(i * 3 + j * 5) % stoneTints.length];
      const w = 0.135 + (j % 3) * 0.022;
      const x = center[0],
        Y = center[1],
        z = center[2];
      const ring = (y, scale) =>
        Array.from({ length: 6 }, (_, k) => {
          const q = (-2 * Math.PI * k) / 6 + 0.4;
          const rad = w * scale * (1 + (k % 3) * 0.16);
          return [x + Math.cos(q) * rad, y, z + Math.sin(q) * rad];
        });
      loft(out, 'rubble', [ring(Y - 0.12, 0.72), ring(Y, 0.99), ring(Y + 0.125, 0.6)], color);
    }
  }
}
function footing(out, d, depth, length) {
  const top = (a, b) => local(a, b, -0.06);
  const bottom = (a, b) => {
    const q = top(a, b);
    q[1] = Math.min(q[1] - 0.12, stock(q[0], q[2]) - 0.2);
    return q;
  };
  const ends = d === 0 ? [0, length] : [d - length, d];
  const outline = [
    [ends[0], -depth],
    [ends[0], depth],
    [ends[1], depth],
    [ends[1], -depth],
  ];
  loft(
    out,
    'shell',
    [outline.map(([a, b]) => bottom(a, b)), outline.map(([a, b]) => top(a, b))],
    tones.stone,
  );
}
function skylineRailing(out, railSide) {
  const ends = [0.28, ...plan.stations.slice(1, -1).map((row) => row[0]), plan.length - 0.28];
  for (const side of [-1, 1]) {
    const left = side * railSide - 0.2,
      right = side * railSide + 0.2;
    const at = (d, z, y) => local(d, z, y);
    for (let i = 1; i < ends.length; i++) {
      const a = ends[i - 1],
        b = ends[i];
      const al = at(a, left, 0.59),
        ar = at(a, right, 0.59),
        bl = at(b, left, 0.59),
        br = at(b, right, 0.59);
      const aLow = at(a, left, -0.033),
        aHigh = at(a, right, -0.033);
      const bLow = at(b, left, -0.033),
        bHigh = at(b, right, -0.033);
      face(out, 'rubble', [al, ar, br, bl], tones.beige);
      face(out, 'rubble', [aLow, al, bl, bLow], tones.beige);
      face(out, 'rubble', [aHigh, bHigh, br, ar], tones.beige);
      if (i === 1) face(out, 'rubble', [aHigh, ar, al, aLow], tones.beige);
      if (i === ends.length - 1) face(out, 'rubble', [bLow, bl, br, bHigh], tones.beige);
    }
  }
}
function parapet(out, tier) {
  const railSide = 2.3;
  if (tier === 0) skylineRailing(out, railSide);
  else {
    const step = tier === 1 ? 1.18 : 0.47;
    for (const side of [-1, 1]) {
      for (let d = 0.28; d < plan.length - 0.38; d += step) {
        const end = Math.min(plan.length - 0.28, d + step + 0.03);
        const raised = 0.05 * Math.sin(d * 0.96 + side) + 0.022 * Math.cos(d * 4.2);
        const opening =
          side === 1 && Math.floor(d / step) % 4 === 2 && d > 3 && d < plan.length - 4;
        const path = [
          [d, side * railSide - 0.2],
          [d, side * railSide + 0.2],
          [end, side * railSide + 0.2],
          [end, side * railSide - 0.2],
        ];
        loft(
          out,
          'rubble',
          [opening ? 0.37 : 0.013, 0.59 + raised].map((y) => path.map(([a, b]) => local(a, b, y))),
          tones.beige,
        );
        if (opening) {
          loft(
            out,
            'rubble',
            [0.012, 0.13].map((y) => path.map(([a, b]) => local(a, b, y))),
            tones.rough,
          );
        }
      }
    }
  }
  for (const [i, d] of planters.entries()) {
    const z = 2.23;
    const sides = tier === 0 ? 6 : 8;
    const pot = (y, dx, dz) =>
      Array.from({ length: sides }, (_, n) => {
        const a = (-n * 2 * Math.PI) / sides;
        return local(d + Math.cos(a) * dx, z + Math.sin(a) * dz, y + 0.025 * Math.sin(n * 2.4));
      });
    const rings =
      tier === 0
        ? [pot(0.04, 0.5, 0.33), pot(1.07, 0.54, 0.39)]
        : [
            pot(0.04, 0.5, 0.33),
            pot(0.38, 0.68, 0.4),
            pot(0.97, 0.56, 0.43),
            pot(1.07, 0.54, 0.39),
          ];
    loft(out, 'rubble', rings, tones.rough);
    if (tier > 0) {
      const soil = pot(1.075, 0.4, 0.275);
      out.addConvexPolygon(
        'rubble',
        'palette:#ffffff',
        soil,
        normalFor(soil[0], soil[1], soil[2]),
        (p) => [p[0], p[2]],
        tones.earth,
      );
    }
    for (let n = 0; n < (tier === 0 ? 2 : 9); n++) {
      const a = (i + n) * 2.399963;
      const length = 0.39 + (n % 3) * 0.15;
      const height = 0.32 + (n % 4) * 0.15;
      const u = Math.cos(a),
        v = Math.sin(a);
      const points = [
        local(d - 0.041 * v, z + 0.041 * u, 1.07),
        local(d + 0.25 * u - 0.053 * v, z + 0.25 * v + 0.053 * u, 1.24 + height * 0.52),
        local(d + length * u, z + length * v, 1.1 + height),
        local(d + 0.047 * v, z - 0.047 * u, 1.07),
      ];
      face(out, 'agave', points, n % 2 ? tones.lightLeaf : tones.darkLeaf);
    }
  }
}
function build(out, tier) {
  deck(out, tier);
  footing(out, 0, half, 1.85);
  footing(out, plan.length, half, 2.62);
  supports(out, tier);
  exposedStonework(out, tier);
  parapet(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
