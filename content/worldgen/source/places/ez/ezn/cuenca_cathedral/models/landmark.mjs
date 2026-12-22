import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.91 },
  weathered: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  carving: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  stained: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
  shade: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};

const { axis, front, shape: s } = site;
const TAU = Math.PI * 2;
const sand = rgb('ccb99a'),
  limestone = rgb('dbc9a8'),
  chalk = rgb('e5d1aa'),
  ochre = rgb('b49b79');
const soil = rgb('a4947f'),
  copper = rgb('a47559'),
  glaze = rgb('575952'),
  wood = rgb('6f5745'),
  dark = rgb('554c3e');
const tint = (c, t) => c.map((x) => Math.min(1, Math.max(0, x + t)));
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (q) => outwardRing(q.map(X));
const prism = (out, slot, q, b, t, c, opts) => extrude(out, slot, ring(q), b, t, c, opts);
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const F = (a, b) => wallFace(X(a), X(b));
const panel = (out, slot, f, a, b, lo, hi, d, c) => {
  if (b - a > 0.000001 && hi - lo > 0.000001)
    quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), c);
};
const plane = (out, slot, f, points, d, c) =>
  fan(
    out,
    slot,
    points.map(([u, y]) => f.P(u, y, d)),
    c,
  );
const up = (out, slot, points, c) => {
  const [a, b, d] = points;
  const ny = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]);
  fan(out, slot, ny < 0 ? points.toReversed() : points, c);
};
const tap = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t);

function roof(out, tier, { outline, inner, eave, ridge, paint = copper }) {
  for (let i = 0; i < outline.length; i++) {
    const n = (i + 1) % outline.length,
      a = outline[i],
      b = outline[n],
      c = inner[n],
      d = inner[i];
    const slope = (k) => P(...[k[0], k[2], k[1]]);
    const section = [
      slope([...a, eave]),
      slope([...b, eave]),
      slope([...c, ridge]),
      slope([...d, ridge]),
    ];
    const color = tint(paint, (((i * 3) % 5) - 2) * 0.021);
    up(out, 'tile', section, color);
    if (tier > 1 && Math.hypot(b[0] - a[0], b[1] - a[1]) > 7.8) {
      for (const t of [0.23, 0.44, 0.66, 0.86]) {
        const p = tap(section[0], section[3], t),
          q = tap(section[1], section[2], t),
          r = tap(section[1], section[2], t + 0.018),
          z = tap(section[0], section[3], t + 0.018);
        up(
          out,
          'tile',
          [p, q, r, z].map(([x, y, v]) => [x, y + 0.016, v]),
          tint(color, i % 2 ? 0.025 : -0.021),
        );
      }
    }
  }
  prism(out, 'tile', inner, ridge - 0.045, ridge, tint(paint, 0.013));
}

function archBand(out, f, center, spring, width, rise, steps, spread, depth, slot, paint) {
  const lower = pointedArch(width / 2, rise, steps);
  const upper = pointedArch(width / 2 + spread, rise + spread, steps);
  for (let i = 0; i < lower.length - 1; i++) {
    const [a, b] = lower.slice(i, i + 2),
      [c, d] = upper.slice(i, i + 2);
    quad4(
      out,
      slot,
      f.P(center + a[0], spring + a[1], depth),
      f.P(center + b[0], spring + b[1], depth),
      f.P(center + d[0], spring + d[1], depth),
      f.P(center + c[0], spring + c[1], depth),
      paint,
    );
  }
}

function archRecess(
  out,
  tier,
  f,
  { u, w, lo, spring, rise, depth, open, door, paint = sand },
  { left, right, base, top },
) {
  const steps = [2, 3, 7, 9][tier],
    span = w / 2;
  const profile = pointedArch(span, rise, steps).map(([x, y]) => [x + u, y + spring]);
  const a = u - span,
    b = u + span;
  const faceAbove = (p, q, d, slot, color) =>
    quad4(out, slot, f.P(...p, d), f.P(...q, d), f.P(q[0], top, d), f.P(p[0], top, d), color);
  [
    [left, a, base, top],
    [b, right, base, top],
    [a, b, base, lo],
  ].forEach(([a, b, y0, y1]) => {
    panel(out, 'ashlar', f, a, b, y0, y1, 0, paint);
  });
  for (let i = 0; i < profile.length - 1; i++)
    faceAbove(profile[i], profile[i + 1], 0, 'ashlar', paint);
  const outline = [[a, lo], [b, lo], ...profile.toReversed()];
  if (!open) {
    panel(out, door ? 'timber' : 'stained', f, a, b, lo, spring, -depth, door ? wood : glaze);
    for (let i = 0; i < profile.length - 1; i++) {
      const p = profile[i],
        q = profile[i + 1];
      tri(
        out,
        door ? 'ashlar' : 'stained',
        f.P(u, spring + 0.02, -depth),
        f.P(...q, -depth),
        f.P(...p, -depth),
        door ? limestone : glaze,
      );
    }
    if (door && tier > 0) {
      for (let j = 1; j < 8; j++) {
        const x = a + (w * j) / 8;
        panel(
          out,
          'timber',
          f,
          x - 0.025,
          x + 0.025,
          lo + 0.04,
          spring - 0.045,
          -depth + 0.009,
          tint(wood, -0.088),
        );
      }
      for (const y of [lo + 0.53, spring - 0.25])
        fbox(
          out,
          'timber',
          f,
          a + 0.03,
          b - 0.03,
          y,
          y + 0.12,
          -depth,
          -depth + 0.035,
          tint(wood, -0.1),
        );
    }
  }
  for (const [i, p] of outline.entries()) {
    const q = outline[(i + 1) % outline.length];
    quad4(
      out,
      'carving',
      f.P(...p, 0),
      f.P(...q, 0),
      f.P(...q, -depth),
      f.P(...p, -depth),
      tint(limestone, -0.05),
    );
  }
  if (open && tier > 0) {
    for (const [start, end, y0, y1] of [
      [left, a, base, top],
      [b, right, base, top],
      [a, b, base, lo],
    ])
      if (end > start && y1 > y0)
        quad4(
          out,
          'ashlar',
          f.P(end, y0, -depth),
          f.P(start, y0, -depth),
          f.P(start, y1, -depth),
          f.P(end, y1, -depth),
          paint,
        );
    for (let i = 0; i < profile.length - 1; i++)
      faceAbove(profile[i + 1], profile[i], -depth, 'ashlar', tint(paint, -0.04));
  }
  return steps;
}

function carvedPortal(out, tier, f, o, left, right) {
  const steps = archRecess(out, tier, f, o, { left, right, base: s.facade.landing, top: 11.53 });
  const courses = [1, 2, 4, 5][tier];
  for (let i = 0; i < courses; i++) {
    const spread = 0.24 + i * 0.23,
      depth = 0.1 + i * 0.039,
      width = o.w + i * 0.36,
      rise = o.rise + i * 0.19;
    archBand(
      out,
      f,
      o.u,
      o.spring,
      width,
      rise,
      steps,
      spread,
      depth,
      'carving',
      tint(chalk, -(i % 2) * 0.081),
    );
    if (tier > 0)
      for (const factor of [-1, 1]) {
        const x = o.u + factor * (width / 2 + spread * 0.55);
        fbox(
          out,
          'carving',
          f,
          x - 0.085,
          x + 0.085,
          o.lo + 0.1,
          o.spring,
          -0.03,
          depth + 0.09,
          tint(limestone, (i % 2) * 0.023),
        );
        fbox(
          out,
          'carving',
          f,
          x - 0.123,
          x + 0.123,
          o.spring - 0.071,
          o.spring + 0.14,
          -0.015,
          depth + 0.17,
          chalk,
        );
      }
  }
}

function roseWindow(out, tier, f, c, y, r) {
  const n = [12, 20, 30, 42][tier],
    points = Array.from({ length: n }, (_, i) => {
      const a = (TAU * i) / n;
      return [c + r * Math.cos(a), y + r * Math.sin(a)];
    });
  plane(out, 'stained', f, points, -0.2, glaze);
  const petalCount = 12;
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n,
      b = (TAU * (i + 1)) / n;
    const ring = (a, r, y, d) => f.P(c + r * Math.cos(a), y + r * Math.sin(a), d);
    quad4(
      out,
      'carving',
      ring(a, r - 0.13, y, 0.093),
      ring(a, r + 0.17, y, 0.093),
      ring(b, r + 0.17, y, 0.093),
      ring(b, r - 0.13, y, 0.093),
      chalk,
    );
  }
  if (tier === 0) return;
  const polar = (a, r) => [c + Math.cos(a) * r, y + Math.sin(a) * r];
  for (let i = 0; i < petalCount; i++) {
    const a = (TAU * (i + 0.5)) / petalCount;
    const points = tier > 1 ? 10 : 6;
    const petal = (t, scale) => {
      const u = r * (0.6 + Math.cos(t) * 0.275 * scale),
        v = r * Math.sin(t) * 0.123 * scale;
      return f.P(
        c + u * Math.cos(a) - v * Math.sin(a),
        y + u * Math.sin(a) + v * Math.cos(a),
        0.032,
      );
    };
    for (let j = 0; j < points; j++) {
      const t = (TAU * j) / points,
        next = (TAU * (j + 1)) / points;
      quad4(
        out,
        'carving',
        petal(t, 0.63),
        petal(t, 1),
        petal(next, 1),
        petal(next, 0.63),
        limestone,
      );
    }
  }
  const core = Array.from({ length: 12 }, (_, i) => polar((TAU * i) / 12, r * 0.22));
  plane(out, 'carving', f, core, 0.064, chalk);
}

function westFacade(out, tier) {
  const d = s.facade,
    f = F([d.north, d.line], [d.south, d.line]);
  const lower = [
    { u: 4.45, w: 4.22, lo: d.landing, spring: 6.65, rise: 3.36, depth: 1.67, door: true },
    { u: 12.4, w: 5.2, lo: d.landing, spring: 6.9, rise: 3.76, depth: 2.22, door: true },
    { u: 20.35, w: 4.24, lo: d.landing, spring: 6.59, rise: 3.37, depth: 1.67, door: true },
  ];
  for (const [i, o] of lower.entries())
    carvedPortal(out, tier, f, o, [0, 8.22, 16.44][i], [8.22, 16.44, f.length][i]);
  const upper = [
    { u: 4.66, w: 4.04, lo: 11.73, spring: 14.58, rise: 3.23, depth: 1.44, open: true },
    { u: 20.09, w: 3.99, lo: 11.73, spring: 14.56, rise: 3.25, depth: 1.44, open: true },
  ];
  for (const [i, o] of upper.entries()) {
    const steps = archRecess(out, tier, f, o, {
      left: i === 0 ? 0 : 16.31,
      right: i === 0 ? 8.48 : f.length,
      base: 11.53,
      top: 20.04,
    });
    archBand(out, f, o.u, o.spring, o.w, o.rise, steps, 0.257, 0.091, 'carving', chalk);
    if (tier > 0)
      archBand(
        out,
        f,
        o.u,
        o.spring,
        o.w + 0.58,
        o.rise + 0.31,
        steps,
        0.15,
        0.13,
        'carving',
        sand,
      );
  }
  const center = 12.36;
  panel(out, 'ashlar', f, 8.48, 16.31, 11.53, 20.94, -0.264, sand);
  fbox(out, 'ashlar', f, 8.49, 16.3, 11.53, 20.97, -1.39, -0.27, sand);
  roseWindow(out, tier, f, center, 15.02, 2.13);
  if (tier > 0) for (const u of [9.57, 15.09]) roseWindow(out, tier, f, u, 13.04, 0.49);
  fbox(out, 'carving', f, -0.16, f.length + 0.16, 11.28, 11.65, -1.53, 0.57, limestone);
  if (tier > 0) {
    fbox(out, 'carving', f, -0.07, f.length + 0.09, 20.01, 20.36, -1.51, 0.27, limestone, {
      bottom: true,
    });
    fbox(out, 'carving', f, 8.19, 16.55, 20.84, 21.26, -1.65, 0.34, chalk, { bottom: true });
  }
  for (const [i, x] of [0.47, 8.56, 16.38, 24.25].entries()) {
    const [a, b] = [x - 0.49, x + 0.49];
    fbox(out, 'ashlar', f, a, b, d.landing, 20.99, -1.6, 0.86, sand);
    if (tier > 0) {
      fbox(out, 'carving', f, a - 0.09, b + 0.09, 11.43, 11.68, -0.02, 0.95, chalk);
      fbox(out, 'carving', f, a - 0.04, b + 0.04, 19.92, 20.44, 0.09, 1.02, limestone);
      fbox(
        out,
        'carving',
        f,
        a + 0.1,
        b - 0.1,
        20.43,
        i === 1 || i === 2 ? 22.12 : 21.69,
        -0.46,
        0.91,
        chalk,
      );
    }
    if (tier > 0)
      plane(
        out,
        'carving',
        f,
        [
          [x - 0.38, 20.92],
          [x + 0.39, 20.92],
          [x + 0.27, 21.91],
          [x, 22.45],
          [x - 0.3, 21.87],
        ],
        0.9,
        chalk,
      );
  }
  if (tier > 0) {
    for (const [a, b] of [
      [1.32, 7.58],
      [9.28, 15.53],
      [17.25, 23.39],
    ]) {
      const n = tier > 1 ? 7 : 5;
      for (let i = 0; i < n; i++) {
        const u = a + ((b - a) * (i + 0.5)) / n,
          sp = tier > 1 ? 0.4 : 0.45;
        const arch = pointedArch(sp * 0.5, 0.52, 3).map(([x, y]) => [u + x, 19.16 + y]);
        plane(
          out,
          'shade',
          f,
          [[u - sp / 2, 18.37], [u + sp / 2, 18.37], ...arch.toReversed()],
          0.018,
          tint(dark, 0.1),
        );
        archBand(out, f, u, 19.16, sp, 0.52, 3, 0.11, 0.09, 'carving', chalk);
      }
    }
    for (const u of [2.46, 6.15, 10.21, 14.32, 18.44, 22.3]) {
      const r = 0.27,
        low = 4.1;
      for (const y of [low, 6.01])
        fbox(out, 'carving', f, u - r, u + r, y, y + 0.13, -0.04, 0.22, chalk);
    }
  }
  for (let j = 0; j < d.steps; j++) {
    const path = (t, n, s) => [
      d.footNorth + (n - d.footNorth) * t,
      d.footSouth + (s - d.footSouth) * t,
      d.line - d.extension * (1 - t),
    ];
    const [an, as, a] = path(j / d.steps, d.north, d.south);
    const [bn, bs, b] = path((j + 1) / d.steps, d.north, d.south);
    const outline = [
      [an, a],
      [as, a],
      [bs, b + (j === d.steps - 1 ? 0.13 : 0)],
      [bn, b + (j === d.steps - 1 ? 0.13 : 0)],
    ];
    const tread = (u) => {
      const approach = d.bottom + (d.crossRise * (u - d.footSouth)) / (d.footNorth - d.footSouth);
      return approach + ((d.landing - approach) * (j + 1)) / d.steps;
    };
    for (const [i, [u, v]] of outline.entries()) {
      const [x, z] = outline[(i + 1) % outline.length];
      quad4(
        out,
        'weathered',
        P(u, d.bottom - 0.49, v),
        P(x, d.bottom - 0.49, z),
        P(x, tread(x), z),
        P(u, tread(u), v),
        soil,
      );
    }
    up(
      out,
      'carving',
      outline.map(([u, v]) => P(u, tread(u), v)),
      sand,
    );
  }
}

function nativeShell(out, tier) {
  const envelope = tier === 0 ? s.skylineRing : s.envelope;
  const map = ring(envelope);
  for (const [i, point] of map.entries()) {
    const q = map[(i + 1) % map.length],
      f = wallFace(point, q);
    const v = ((point[0] + q[0]) * front[0]) / 2 + ((point[1] + q[1]) * front[1]) / 2;
    const ground = 1.75 - Math.max(0, v - 4) * 0.31;
    if (tier > 0)
      panel(
        out,
        'weathered',
        f,
        0,
        f.length,
        ground - 2.62,
        ground + 0.52,
        0,
        tint(soil, ((i % 6) - 2) * 0.012),
      );
    panel(
      out,
      'ashlar',
      f,
      0,
      f.length,
      ground + (tier > 0 ? 0.52 : -2.62),
      s.baseRoof,
      0,
      tint(sand, ((i % 7) - 3) * 0.012),
    );
    if (tier > 0 && v > -41 && f.length > 3.8) {
      for (const k of [0.3, 0.72]) {
        const a = f.length * k;
        if (tier > 1 && f.length > 7.6)
          fbox(
            out,
            'carving',
            f,
            a - 0.27,
            a + 0.3,
            ground + 0.29,
            s.baseRoof + 0.19,
            -0.21,
            0.27,
            tint(limestone, -0.056),
          );
        panel(
          out,
          'stained',
          f,
          a - 0.32,
          a + 0.32,
          s.baseRoof - 2.27,
          s.baseRoof - 0.93,
          0.009,
          tint(glaze, 0.011),
        );
      }
    }
  }
  prism(out, 'ashlar', envelope, s.baseRoof - 0.095, s.baseRoof, sand, {
    topSlot: 'tile',
    topColor: tint(copper, 0.04),
  });
}

function raisedRoofs(out, tier) {
  for (const [i, b] of s.ranges.entries()) {
    prism(out, 'ashlar', b.outline, s.baseRoof - 0.23, b.eave, tint(sand, ((i % 3) - 1) * 0.026), {
      top: false,
    });
    roof(out, tier, b);
    if (tier > 0) {
      const outer = ring(b.outline);
      for (const [i, p] of outer.entries()) {
        const f = wallFace(p, outer[(i + 1) % outer.length]);
        if (f.length < 5.4) continue;
        if (tier > 1)
          fbox(
            out,
            'carving',
            f,
            0,
            f.length,
            b.eave - 0.28,
            b.eave - 0.13,
            -0.08,
            0.095,
            limestone,
          );
        const rows = Math.floor(f.length / 3.53);
        for (let j = 0; j < rows; j++) {
          const x = (f.length * (j + 0.5)) / rows,
            w = tier > 1 ? 0.54 : 0.43,
            y = b.eave - 1.64;
          const opening = pointedArch(w, 0.62, tier > 1 ? 5 : 2).map(([u, y]) => [
            u + x,
            y + b.eave - 0.95,
          ]);
          if (b.eave > 14.6)
            plane(
              out,
              'stained',
              f,
              [[x - w, y], [x + w, y], ...opening.toReversed()],
              0.016,
              tint(glaze, ((j % 3) - 1) * 0.012),
            );
        }
      }
    }
  }
}

function crossingTower(out, tier) {
  const b = s.tower,
    shape = rect(b.u0, b.u1, b.v0, b.v1),
    map = ring(shape);
  prism(out, 'ashlar', shape, 14.28, b.floor, ochre);
  for (const [i, p] of map.entries()) {
    const f = wallFace(p, map[(i + 1) % map.length]);
    if (tier === 0) {
      const w = f.length / 5;
      panel(out, 'ashlar', f, 0, f.length, b.floor, b.floor + 1.27, 0, ochre);
      panel(out, 'ashlar', f, 0, f.length, b.eave - 1.02, b.eave, 0, ochre);
      for (const k of [0, 1, 2, 3]) {
        const a = (k * (f.length - w * 0.9)) / 3;
        panel(out, 'ashlar', f, a, a + w * 0.9, b.floor + 1.27, b.eave - 1.02, 0, ochre);
      }
      continue;
    }
    const holes = tier === 1 ? 3 : 4;
    for (let k = 0; k < holes; k++) {
      const p = f.length / holes,
        left = p * k,
        right = left + p;
      const o = {
        u: (left + right) / 2,
        w: 0.78,
        lo: b.floor + 0.53,
        spring: b.floor + 3.26,
        rise: 0.91,
        depth: 0.68,
        open: true,
        paint: ochre,
      };
      const steps = archRecess(out, tier, f, o, { left, right, base: b.floor, top: b.eave });
      if (tier > 0)
        archBand(out, f, o.u, o.spring, o.w, o.rise, steps, 0.1, 0.053, 'carving', sand);
    }
    fbox(
      out,
      'carving',
      f,
      -0.037,
      f.length + 0.039,
      b.eave - 0.27,
      b.eave + 0.059,
      -0.1,
      0.17,
      limestone,
    );
  }
  roof(out, tier, {
    outline: shape,
    inner: rect(b.u0 + 1.87, b.u1 - 1.87, b.v0 + 1.6, b.v1 - 1.6),
    eave: b.eave,
    ridge: b.eave + 1.28,
    paint: tint(copper, -0.036),
  });
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  nativeShell(out, tier);
  raisedRoofs(out, tier);
  westFacade(out, tier);
  crossingTower(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['weathered'], grade: -13, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['weathered'], grade: -13, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['weathered'], grade: -13 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['weathered'], grade: -13 });
export const buildMaster = buildCloseup;
