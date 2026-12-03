import {
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  frost: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
};
const color = {
  white: rgb('e0e1db'),
  base: rgb('cbccc2'),
  dark: rgb('4d5857'),
  milky: rgb('677474'),
  trim: rgb('434a48'),
  roof: rgb('616762'),
  inner: rgb('b5b7af'),
  pale: rgb('dfdfd6'),
};
const outline = site.outline,
  { u, v } = site.axes;
const world = (x, z) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const reverse = outwardRing(outline)[0] !== outline[0];
const edge = (p, q) => (reverse ? wallFace(q, p) : wallFace(p, q));
const face = (i) => edge(outline[i], outline[(i + 1) % outline.length]);
const floor = 1.12,
  soffit = 3.92,
  top = 7.33,
  wLower = 3.58;
const frost = (a, b, lo, hi, tint = color.milky) => ({ a, b, lo, hi, tint });

function panel(out, F, a, b, y0, y1, d, role, tint) {
  if (b - a < 0.003 || y1 - y0 < 0.003) return;
  const p = F.P;
  quad4(out, role, p(a, y0, d), p(b, y0, d), p(b, y1, d), p(a, y1, d), tint);
}
function pocket(out, F, { a, b, lo, hi }, d, role = 'concrete', tint = color.inner) {
  const p = F.P;
  quad4(out, role, p(a, lo, 0), p(a, lo, d), p(a, hi, d), p(a, hi, 0), tint);
  quad4(out, role, p(b, lo, d), p(b, lo, 0), p(b, hi, 0), p(b, hi, d), tint);
  quad4(out, role, p(a, hi, d), p(b, hi, d), p(b, hi, 0), p(a, hi, 0), tint);
  quad4(out, role, p(a, lo, 0), p(b, lo, 0), p(b, lo, d), p(a, lo, d), tint);
}
function wall(
  out,
  F,
  from,
  to,
  base,
  head,
  apertures,
  detail,
  role = 'concrete',
  tint = color.white,
) {
  for (const w of apertures)
    if (w.a < from || w.b > to || w.lo < base || w.hi > head)
      throw Error('Opening outside facade ' + JSON.stringify({ w, from, to, base, head }));
  const stops = [...new Set([from, to, ...apertures.flatMap((w) => [w.a, w.b])])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1],
      b = stops[i],
      mid = (a + b) / 2;
    let y = base;
    for (const hole of apertures
      .filter((w) => w.a < mid && w.b > mid)
      .sort((p, q) => p.lo - q.lo)) {
      panel(out, F, a, b, y, hole.lo, 0, role, tint);
      y = hole.hi;
    }
    panel(out, F, a, b, y, head, 0, role, tint);
  }
  for (const w of apertures) {
    if (w.porch) {
      pocket(out, F, w, -w.porch);
      continue;
    }
    const d = detail === 0 ? -0.046 : -0.112;
    pocket(out, F, w, d, role);
    if (detail > 0) panel(out, F, w.a, w.b, w.lo, w.hi, d, 'trim', color.trim);
    const inset = detail > 0 ? 0.024 : 0.002;
    panel(out, F, w.a + inset, w.b - inset, w.lo + inset, w.hi - inset, d + 0.003, 'frost', w.tint);
    if (w.vent && detail > 1)
      for (let j = 1; j <= (detail === 3 ? 7 : 4); j++) {
        const y = w.lo + 0.042 + (j * (w.hi - w.lo - 0.08)) / (detail === 3 ? 8 : 5);
        fbox(
          out,
          'trim',
          F,
          w.a + 0.034,
          w.b - 0.034,
          y - 0.007,
          y + 0.009,
          d + 0.006,
          d + 0.036,
          color.inner,
        );
      }
  }
}
function cap(out, ring, y, up, role, tint) {
  const hits = earcut(ring.flat());
  for (let i = 0; i < hits.length; i += 3) {
    const [a, b, c] = hits.slice(i, i + 3).map((j) => ring[j]);
    const facesUp = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    const [p, q, r] = (facesUp === up ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y, z]);
    tri(out, role, p, q, r, tint);
  }
}
const withRange = (out, F, start, end, base, roof, apertures, detail) =>
  wall(out, F, start, end, base, roof, apertures, detail);
const full = (out, F, base, roof, apertures, detail) =>
  withRange(out, F, 0, F.length, base, roof, apertures, detail);

function stair(out, F, u0, u1, start, travel, base, head, count, detail) {
  const n = detail === 0 ? 3 : count;
  for (let i = 0; i < n; i++) {
    const a = start + (travel * i) / n,
      b = start + (travel * (i + 1)) / n;
    fbox(out, 'plinth', F, u0, u1, base, head, Math.min(a, b), Math.max(a, b), color.base);
    head -= (head - base) / (n - i);
  }
}
function sideFlights(out, north, west, detail) {
  const highest = floor - 0.025;
  const yNorth =
    Math.min(site.floorControls.perimeter[0], site.floorControls.perimeter[1]) - site.terrainDatum;
  stair(out, north, 2.54, 4.56, 0, 1.74, yNorth - 0.06, floor, 7, detail);
  const yWest =
    Math.min(site.floorControls.perimeter[0], site.floorControls.perimeter[7]) - site.terrainDatum;
  const f = facade(
    west.origin.map((x, i) => x + west.normal[i] * 1.48),
    west.along,
  );
  fbox(out, 'plinth', west, 1.75, 4.69, yWest - 0.14, floor + 0.022, -0.012, 1.49, color.base);
  const n = detail === 0 ? 3 : 7;
  for (let i = 0; i < n; i++) {
    const a = (1.8 * i) / n,
      b = (1.8 * (i + 1)) / n;
    fbox(
      out,
      'plinth',
      f,
      a,
      b,
      yWest - 0.085,
      yWest + ((highest - yWest) * (i + 1)) / n,
      -1.46,
      0.01,
      color.base,
    );
  }
  fbox(out, 'concrete', west, 2.0, 4.69, yWest - 0.15, floor + 0.071, 1.36, 1.51, color.white);
  if (detail > 1)
    for (let i = 1; i <= 3; i++) {
      const h = 0.27 * i;
      fbox(out, 'trim', west, -0.06, 0.94, h, h + 0.022, 0.125, 0.152, color.inner);
    }
}
function foundation(out, detail) {
  const plinthTop = floor - 0.027;
  for (let i = 0; i < outline.length; i++) {
    const F = face(i),
      base =
        Math.min(
          site.floorControls.perimeter[i],
          site.floorControls.perimeter[(i + 1) % outline.length],
        ) -
        site.terrainDatum -
        0.15;
    const vents =
      i === 0
        ? [
            [F.length * 0.76, 0.67],
            [F.length * 0.24, 0.9],
          ]
        : i === 6
          ? [
              [F.length * 0.31, 0.52],
              [F.length * 0.66, 0.59],
            ]
          : i === 7
            ? [[F.length * 0.53, 0.57]]
            : [];
    wall(
      out,
      F,
      0,
      F.length,
      base,
      plinthTop,
      vents.map(([u, w]) => ({
        ...frost(u - w / 2, u + w / 2, 0.18, 0.55, color.dark),
        vent: true,
      })),
      detail,
      'plinth',
      color.base,
    );
    panel(out, F, 0, F.length, plinthTop, floor, 0, 'trim', color.inner);
  }
  cap(out, outline, floor, true, 'plinth', color.base);
}
function build(out, detail) {
  foundation(out, detail);
  const [nw, ne, step, east, se, notch, overhang, sw] = outline;
  const north = face(0),
    west = face(7),
    southEnd = face(6);
  const back = world(-2.455, 3.6),
    midEast = world(4.843, 3.624),
    exitZ = west.length * 0.65203;
  const [wx, , wz] = west.P(exitZ, 0);
  const midWest = [wx, wz];
  const upper = [nw, ne, step, midEast, back, overhang, sw];
  const porch = { a: 1.03, b: 4.82, lo: floor, hi: 3.91, porch: 1.31 };
  full(
    out,
    north,
    floor,
    top,
    [
      porch,
      frost(1.3, 4.48, 3.995, 4.32),
      frost(5.5, 6.92, 1.99, 6.23),
      frost(8.82, 10.37, 2.15, 3.71, color.dark),
    ],
    detail,
  );
  const nBack = facade(
    north.origin.map((p, i) => p - north.normal[i] * porch.porch),
    north.along,
  );
  withRange(
    out,
    nBack,
    porch.a,
    porch.b,
    porch.lo,
    porch.hi,
    [frost(2.55, 3.86, 1.13, 3.29, color.dark), frost(1.2, 2.4, 3.19, 3.57, color.milky)],
    detail,
  );

  fbox(out, 'concrete', north, porch.a, porch.b, 3.72, 3.91, -0.015, 0.72, color.white, {
    bottom: true,
  });

  withRange(
    out,
    west,
    0,
    exitZ,
    floor,
    soffit,
    [frost(2.66, 3.82, 1.13, 3.48), frost(5.38, 8.25, 1.94, 3.34)],
    detail,
  );
  full(
    out,
    west,
    soffit,
    top,
    [frost(2.18, 3.37, 4.77, 6.44), frost(5.48, 6.78, 4.92, 6.56)],
    detail,
  );
  full(out, southEnd, soffit, top, [frost(1.04, 2.1, 4.63, 6.29)], detail);
  const northStep = face(1);
  full(out, northStep, floor, top, [], detail);
  for (const [a, b, hasPanel] of [
    [step, midEast, true],
    [midEast, back, false],
    [back, overhang, false],
  ]) {
    const F = edge(a, b);
    full(out, F, soffit, top, hasPanel ? [frost(2.14, 3.17, 4.78, 6.22)] : [], detail);
  }
  const inner = edge(back, midWest);
  wall(
    out,
    inner,
    0,
    inner.length,
    floor,
    soffit,
    [frost(1.94, 3.12, 1.13, 3.28, color.dark)],
    detail,
    'concrete',
    color.inner,
  );
  const core = edge(notch, back);
  wall(out, core, 0, core.length, floor, soffit, [], detail, 'concrete', color.inner);

  const wing = [step, east, se, notch, back, midEast];
  full(out, face(2), floor, wLower, [], detail);
  full(out, edge(step, midEast), wLower, soffit, [], detail);
  full(out, edge(midEast, back), wLower, soffit, [], detail);
  const wingEnd = face(3);
  full(
    out,
    wingEnd,
    floor,
    wLower,
    [frost(wingEnd.length * 0.32, wingEnd.length * 0.7, 1.81, 3.18)],
    detail,
  );
  const wingSouth = face(4);
  full(out, wingSouth, floor, wLower, [frost(2.81, 5.95, 1.68, 3.18)], detail);
  cap(out, wing, wLower, true, 'roof', color.roof);
  cap(out, upper, top, true, 'roof', color.roof);
  cap(out, [midWest, back, overhang, sw], soffit, false, 'concrete', color.inner);

  const swStem = face(5),
    parapetY = floor + 0.88;
  for (const [F, a, b] of [
    [southEnd, 0, southEnd.length],
    [swStem, 0, swStem.length],
    [west, exitZ, west.length],
  ])
    fbox(out, 'concrete', F, a, b, floor - 0.009, parapetY, -0.188, 0, color.white, {
      bottom: false,
    });
  sideFlights(out, north, west, detail);
  if (detail > 1) {
    const roofTip = world(2.7, -1.05),
      F = facade(roofTip, u);
    fbox(out, 'roof', F, -0.85, 0.85, top - 0.002, top + 0.17, -1.19, 0, color.roof);
  }
}

export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
