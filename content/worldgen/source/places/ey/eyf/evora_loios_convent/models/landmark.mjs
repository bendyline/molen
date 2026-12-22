import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  ochre: { slot: 'trim', graph: 'plaster_lime', roughness: 0.91 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  limestone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
};
const { u, v, rings, roof, edges, courts, portal } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const plan = (x, z) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
function point(x, y, z) {
  const [a, b] = plan(x, z);
  return [a, y, b];
}
const tone = Object.fromEntries(
  Object.entries({
    lime: 'f3f0e6',
    ochre: 'b99249',
    granite: '909082',
    limestone: 'b4a996',
    clay: 'a57a62',
    lightClay: 'a57258',
    oldClay: '927465',
    darkClay: '8b6352',
    wood: '4f3c30',
    iron: '514d42',
    panes: '454947',
    plinth: '9a968a',
    court: 'b0ab97',
    masonry: 'ede6d4',
  }).map(([key, value]) => [key, rgb(value)]),
);
const lerp = (a, b, t) => a + (b - a) * t;
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const unit = (x, z) => {
  const length = Math.hypot(x, z);
  return [x / length, z / length];
};
const signed = (ring) =>
  ring.reduce(
    (sum, [x, z], i) =>
      sum + x * ring[(i + 1) % ring.length][1] - z * ring[(i + 1) % ring.length][0],
    0,
  );
const flip = signed(rings[0]) > 0 ? 1 : -1;

function triangle(out, slot, vertices, color, normal) {
  const vector = normalFor(...vertices);
  if (Math.hypot(...vector) < 0.9) return;
  if (normal && vector.reduce((sum, value, i) => sum + value * normal[i], 0) < 0)
    vertices.reverse();
  out.addTriangle(slot, '', vertices, normalFor(...vertices), null, color);
}
function quad(out, slot, [a, b, c, d], color, normal) {
  triangle(out, slot, [a, b, c], color, normal);
  triangle(out, slot, [a, c, d], color, normal);
}
function ringPrism(out, slot, ring, y0, y1, color) {
  const transformed = outwardRing(ring.map(([x, z]) => plan(x, z)));
  loft(
    out,
    slot,
    [y0, y1].map((y) => transformed.map(([x, z]) => [x, y, z])),
    color,
    { cap: true },
  );
}
function frame(a, b, facing) {
  const width = length(a, b),
    d = unit(b[0] - a[0], b[1] - a[1]);
  const n = [d[1], -d[0]].map((x) => x * facing);
  return {
    width,
    n,
    d,
    normal: point(n[0], 0, n[1]),
    p: (s, y, depth = 0) =>
      point(a[0] + d[0] * s + n[0] * depth, y, a[1] + d[1] * s + n[1] * depth),
    plan: (s, depth = 0) => [a[0] + d[0] * s + n[0] * depth, a[1] + d[1] * s + n[1] * depth],
  };
}
function rect(out, slot, f, s0, s1, y0, y1, depth, color = tone[slot]) {
  if (s1 - s0 < 0.005 || y1 - y0 < 0.005) return;
  quad(
    out,
    slot,
    [f.p(s0, y0, depth), f.p(s1, y0, depth), f.p(s1, y1, depth), f.p(s0, y1, depth)],
    color,
    f.normal,
  );
}
function box(out, slot, f, s0, s1, y0, y1, d0, d1, color = tone[slot]) {
  ringPrism(
    out,
    slot,
    [f.plan(s0, d0), f.plan(s1, d0), f.plan(s1, d1), f.plan(s0, d1)],
    y0,
    y1,
    color,
  );
}

function roofPanels(out, level) {
  const swatches = [tone.lightClay, tone.clay, tone.oldClay, tone.lightClay, tone.darkClay];
  const roofBreaks = [-41, -22, 3, 15.14];
  for (const { zone, triangles, boundary } of roof) {
    for (const points of triangles)
      triangle(
        out,
        'clay',
        points.map((p) => point(...p)),
        swatches[zone],
        [0, 1, 0],
      );
    for (const ring of boundary)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        if (length([a[0], a[2]], [b[0], b[2]]) < 0.13) continue;
        if (roofBreaks.some((z) => Math.abs(a[2] - z) < 0.002 && Math.abs(b[2] - z) < 0.002)) {
          const p = [
            point(...a),
            point(...b),
            point(b[0], b[1] - 2.48, b[2]),
            point(a[0], a[1] - 2.48, a[2]),
          ];
          quad(out, 'lime', p, tone.lime, point(0, 0, 1));
          if (level > 0) quad(out, 'lime', p, tone.lime, point(0, 0, -1));
        }
        if (level > 1) beam(out, 'clay', point(...a), point(...b), 0.087, 0.073, tone.darkClay);
      }
  }
}

function shutters(out, f, s, y, w, h, level, depth = 0) {
  rect(
    out,
    'ochre',
    f,
    s - w / 2 - 0.118,
    s + w / 2 + 0.118,
    y - 0.114,
    y + h + 0.118,
    depth + 0.014,
  );
  rect(out, 'wood', f, s - w / 2, s + w / 2, y, y + h, depth + 0.028, tone.panes);
  if (level < 2) return;
  rect(out, 'iron', f, s - 0.025, s + 0.025, y + 0.024, y + h - 0.035, depth + 0.042, tone.plinth);
  for (const t of [0.31, 0.62])
    rect(
      out,
      'iron',
      f,
      s - w / 2 + 0.029,
      s + w / 2 - 0.027,
      y + h * t - 0.018,
      y + h * t + 0.018,
      depth + 0.043,
      tone.plinth,
    );
  box(
    out,
    'limestone',
    f,
    s - w / 2 - 0.14,
    s + w / 2 + 0.14,
    y - 0.15,
    y - 0.061,
    depth - 0.014,
    depth + 0.09,
  );
}

function exterior(out, level) {
  const front = frame(portal.a, portal.b, -flip);
  const entryAt = portal.along * front.width,
    entryMin = entryAt - portal.w / 2,
    entryMax = entryAt + portal.w / 2;
  for (const edge of edges) {
    const f = frame(edge.a, edge.b, flip);
    const projected = (point) =>
      front.d[0] * (point[0] - portal.a[0]) + front.d[1] * (point[1] - portal.a[1]);
    const aOffset = projected(edge.a),
      bOffset = projected(edge.b);
    const portions = [0, f.width];
    if (edge.index === 0)
      for (const cut of [entryMin, entryMax]) {
        const t = (cut - aOffset) / (bOffset - aOffset);
        if (t > 0 && t < 1) portions.push(t * f.width);
      }
    portions.sort((a, b) => a - b);
    for (let i = 0; i < portions.length - 1; i++) {
      const [lo, hi] = portions.slice(i, i + 2),
        t0 = lo / f.width,
        t1 = hi / f.width;
      if (hi - lo < 0.025) continue;
      const portalFraction = lerp(aOffset, bOffset, (t0 + t1) / 2);
      const entry = edge.index === 0 && portalFraction > entryMin && portalFraction < entryMax;
      const depth = entry ? -1.72 : 0;
      const g0 = lerp(edge.grade1, edge.grade2, t0),
        g1 = lerp(edge.grade1, edge.grade2, t1);
      const roof0 = lerp(edge.top1, edge.top2, t0),
        roof1 = lerp(edge.top1, edge.top2, t1);
      const band0 = g0 + 0.58,
        band1 = g1 + 0.58;
      quad(
        out,
        'limestone',
        [
          f.p(lo, g0 - 0.64, depth),
          f.p(hi, g1 - 0.64, depth),
          f.p(hi, band1, depth),
          f.p(lo, band0, depth),
        ],
        tone.plinth,
        f.normal,
      );
      quad(
        out,
        'lime',
        [
          f.p(lo, band0, depth),
          f.p(hi, band1, depth),
          f.p(hi, roof1, depth),
          f.p(lo, roof0, depth),
        ],
        tone.lime,
        f.normal,
      );
      if (!entry && hi - lo > 2.1) {
        const count = Math.max(1, Math.round((hi - lo) / (level === 0 ? 6.0 : 3.32)));
        for (let i = 0; i < count; i++) {
          const s = lo + ((hi - lo) * (i + 0.5)) / count,
            r = s / f.width;
          const floor = lerp(edge.grade1, edge.grade2, r),
            top = lerp(edge.top1, edge.top2, r);
          const upper = edge.index === 0 ? floor + 1.24 : Math.max(floor + 2, top - 3.15);
          const w = edge.index === 0 ? 1.02 : 0.88;
          shutters(out, f, s, upper, w, 1.36, level, depth);
          if (edge.index !== 0 && level > 1 && upper - floor > 5.1)
            shutters(out, f, s, floor + 1.42, 0.84, 1.23, level, depth);
        }
      }
    }
  }
  // Lower west frontage and projecting stone portico by the independently placed church.
  const y = portal.floor,
    left = entryAt - 3.48,
    right = entryAt + 3.48;
  for (const s of [entryMin, entryMax]) {
    box(out, 'lime', front, s - 0.052, s + 0.052, y - 0.72, y + 3.6, -1.73, -0.003);
  }
  rect(out, 'wood', front, entryAt - 1.36, entryAt + 1.36, y + 0.07, y + 3.1, -1.69);
  rect(out, 'limestone', front, entryAt - 1.52, entryAt - 1.34, y + 0.02, y + 3.25, -1.68);
  rect(out, 'limestone', front, entryAt + 1.34, entryAt + 1.52, y + 0.02, y + 3.25, -1.68);
  box(out, 'limestone', front, entryAt - 1.58, entryAt + 1.58, y + 3.04, y + 3.25, -1.77, -1.46);
  box(out, 'granite', front, entryMin, entryMax, y - 0.42, y + 0.03, -1.76, -0.048);
  for (const s of [left, right]) {
    box(out, 'granite', front, s - 0.29, s + 0.29, y, y + 0.26, -0.55, -0.058);
    const levels =
      level < 2
        ? [
            [y + 0.24, 0.195],
            [y + 3.37, 0.159],
          ]
        : [
            [y + 0.23, 0.22],
            [y + 0.39, 0.205],
            [y + 3.26, 0.169],
            [y + 3.37, 0.19],
          ];
    const rings = levels.map(([height, radius]) =>
      Array.from({ length: [4, 6, 10, 14][level] }, (_, i) => {
        const theta = (i * Math.PI * 2) / [4, 6, 10, 14][level];
        return front.p(s + radius * Math.cos(theta), height, -0.31 + radius * Math.sin(theta));
      }),
    );
    loft(out, 'limestone', rings, tone.limestone, { cap: true });
    box(out, 'limestone', front, s - 0.28, s + 0.28, y + 3.36, y + 3.57, -0.57, -0.054);
  }
  box(out, 'limestone', front, entryMin, entryMax, y + 3.56, y + 3.95, -1.83, -0.029);
  box(
    out,
    'limestone',
    front,
    entryMin - 0.075,
    entryMax + 0.075,
    y + 3.94,
    y + 4.06,
    -1.85,
    -0.016,
  );
  const peak = front.p(entryAt, y + 4.78, -0.87);
  const tile = [
    front.p(entryMin, y + 4.005, -0.017),
    front.p(entryMax, y + 4.005, -0.017),
    front.p(entryMax, y + 4.005, -1.82),
    front.p(entryMin, y + 4.005, -1.82),
  ];
  for (let i = 0; i < tile.length; i++)
    triangle(out, 'clay', [tile[i], tile[(i + 1) % tile.length], peak], tone.clay, [0, 1, 0]);
  if (level > 1)
    for (const side of [-1, 1])
      shutters(out, front, entryAt + side * 2.49, y + 1.21, 0.77, 1.45, level, -1.72);
}

const arch = (center, half, spring, rise, count, pointed) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const t = -1 + (2 * i) / count;
    const curve = pointed
      ? Math.sqrt(Math.max(0, 2.56 - (Math.abs(t) + 0.6) * (Math.abs(t) + 0.6))) / 1.48324
      : Math.sqrt(1 - t * t);
    return [center + half * t, spring + rise * curve];
  });
function courtArcade(out, court, index, level) {
  for (const tile of court.triangles)
    triangle(
      out,
      'granite',
      tile.map(([x, z]) => point(x, court.floor, z)),
      tone.court,
      [0, 1, 0],
    );
  for (const { a, b, top1, top2 } of court.outer) {
    const positive = frame(a, b, 1);
    const inward = court.center.map((p, i) => p - (a[i] + b[i]) / 2);
    const facing = positive.n[0] * inward[0] + positive.n[1] * inward[1] > 0 ? 1 : -1;
    const f = frame(a, b, facing),
      y = court.floor;
    if (f.width < 2.0) {
      quad(
        out,
        'lime',
        [f.p(0, y), f.p(f.width, y), f.p(f.width, top2), f.p(0, top1)],
        tone.lime,
        f.normal,
      );
      continue;
    }
    const count = Math.max(1, Math.round(f.width / (index === 1 ? 3.33 : 3.7)));
    const span = f.width / count,
      panels = [2, 6, 10, 12][level];
    for (let i = 0; i < count; i++) {
      const start = i * span,
        end = start + span,
        mid = (start + end) / 2;
      const top = (x) => lerp(top1, top2, x / f.width);
      const lintel = Math.min(y + 3.85, top(start) - 0.41, top(end) - 0.41);
      const spring = y + 2.12,
        rise = Math.min(0.99, lintel - spring - 0.12),
        half = span * 0.379;
      const inner = arch(mid, half, spring, rise, panels, index === 1);
      if (rise < 0.18) {
        rect(out, 'lime', f, start, end, y, top(mid), 0);
        continue;
      }
      rect(out, 'lime', f, start, mid - half, y, lintel, 0);
      rect(out, 'lime', f, mid + half, end, y, lintel, 0);
      for (let k = 1; k < inner.length; k++) {
        const [x0, h0] = inner[k - 1],
          [x1, h1] = inner[k];
        quad(
          out,
          'lime',
          [f.p(x0, h0), f.p(x1, h1), f.p(x1, lintel), f.p(x0, lintel)],
          tone.lime,
          f.normal,
        );
        if (level > 0)
          quad(
            out,
            'limestone',
            [f.p(x0, h0), f.p(x0, h0, -0.35), f.p(x1, h1, -0.35), f.p(x1, h1)],
            tone.limestone,
            [0, -1, 0],
          );
        if (level > 0)
          quad(
            out,
            'ochre',
            [
              f.p(x0, h0, 0.028),
              f.p(x1, h1, 0.028),
              f.p(x1, h1 + 0.092, 0.028),
              f.p(x0, h0 + 0.092, 0.028),
            ],
            tone.ochre,
            f.normal,
          );
      }
      quad(
        out,
        'lime',
        [f.p(start, lintel), f.p(end, lintel), f.p(end, top(end)), f.p(start, top(start))],
        tone.lime,
        f.normal,
      );
      rect(out, 'lime', f, start, end, y - 0.05, lintel, -1.43, tone.masonry);
      if (level > 0)
        for (const side of [-1, 1]) {
          const a = mid + side * (half + 0.054);
          rect(out, 'ochre', f, a - 0.052, a + 0.052, y, spring, 0.029);
          box(out, 'limestone', f, a - 0.123, a + 0.123, y, y + 0.147, -0.09, 0.093);
        }
      const high = Math.min(top(start), top(end));
      if (level > 0 && high - y > 5.55) {
        if (index === 1) {
          for (const side of [-1, 1]) {
            const m = mid + side * span * 0.192,
              h = span * 0.168;
            const cap = arch(m, h, y + 4.94, 0.43, panels, false);
            for (let k = 1; k < cap.length; k++) {
              const [a, b] = cap[k - 1],
                [c, d] = cap[k];
              quad(
                out,
                'wood',
                [
                  f.p(a, y + 4.04, 0.014),
                  f.p(c, y + 4.04, 0.014),
                  f.p(c, d, 0.014),
                  f.p(a, b, 0.014),
                ],
                tone.panes,
                f.normal,
              );
              if (level > 0)
                quad(
                  out,
                  'ochre',
                  [
                    f.p(a, b, 0.022),
                    f.p(c, d, 0.022),
                    f.p(c, d + 0.069, 0.022),
                    f.p(a, b + 0.069, 0.022),
                  ],
                  tone.ochre,
                  f.normal,
                );
            }
            if (level > 1) {
              rect(out, 'limestone', f, m - h - 0.027, m + h + 0.027, y + 4.02, y + 4.095, 0.03);
              rect(out, 'iron', f, m - 0.022, m + 0.022, y + 4.075, y + 5.23, 0.042, tone.plinth);
            }
          }
          if (level > 0) {
            const p = f.p(mid, y + 5.77, 0.018);
            const n = level === 1 ? 6 : 12;
            for (let j = 0; j < n; j++) {
              const angle = (j * 2 * Math.PI) / n,
                next = ((j + 1) * 2 * Math.PI) / n;
              triangle(
                out,
                'wood',
                [
                  p,
                  f.p(mid + 0.208 * Math.cos(angle), y + 5.77 + 0.17 * Math.sin(angle), 0.018),
                  f.p(mid + 0.208 * Math.cos(next), y + 5.77 + 0.17 * Math.sin(next), 0.018),
                ],
                tone.panes,
                f.normal,
              );
            }
          }
          if (level > 1) {
            rect(out, 'limestone', f, start + 0.035, end - 0.035, y + 3.96, y + 4.006, 0.017);
            for (let j = 0; j < 7; j++) {
              const a = start + (span * (j + 0.6)) / 8.2;
              beam(
                out,
                'ochre',
                f.p(a, y + 3.738 + Math.sin(j * 1.75) * 0.066, 0.041),
                f.p(a + span / 9, y + 3.738 + Math.sin((j + 1) * 1.75) * 0.066, 0.041),
                0.038,
                0.029,
                tone.ochre,
              );
            }
          }
        } else shutters(out, f, mid, y + 4.08, 0.78, 1.15, level, 0);
      }
      if (level > 0 && i > 0)
        box(out, 'lime', f, start - 0.115, start + 0.115, y, high - 0.14, -0.027, 0.12);
    }
  }
}

function build(out, level) {
  roofPanels(out, level);
  exterior(out, level);
  for (const [i, court] of courts.entries()) courtArcade(out, court, i, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['granite'], grade: -6, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['granite'], grade: -6, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['granite'], grade: -6 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['granite'], grade: -6 });
export const buildMaster = buildCloseup;
