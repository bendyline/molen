import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  foundation: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.92 },
};
const { shape, axis, front } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const white = rgb('e2dccb'),
  warm = rgb('bea680'),
  paint = rgb('49615d'),
  iron = rgb('3b4945'),
  dark = rgb('46403a'),
  earth = rgb('8e8474'),
  clay = rgb('985f4c'),
  gold = rgb('ab8c58'),
  pale = rgb('d1c3aa');
const tone = (c, n) => c.map((v) => Math.max(0, Math.min(1, v + n)));
const block = (out, slot, u0, u1, v0, v1, y, h, c) =>
  extrude(out, slot, outwardRing(rect(u0, u1, v0, v1).map(X)), y, h, c);
function panel(out, slot, f, x0, x1, y0, y1, d, c) {
  if (x1 - x0 < 0.0005 || y1 - y0 < 0.0005) return;
  quad4(out, slot, f.P(x0, y0, d), f.P(x1, y0, d), f.P(x1, y1, d), f.P(x0, y1, d), c);
}
function trimBand(out, f, x0, x1, y0, y1, d0, d1, col, tier) {
  if (tier === 0) panel(out, 'trim', f, x0, x1, y0, y1, d1, col);
  else fbox(out, 'trim', f, x0, x1, y0, y1, d0, d1, col, { bottom: true });
}
function rail(out, f, x, y, w, tier) {
  const l = x - w * 0.5 - 0.035,
    r = x + w * 0.5 + 0.035,
    d = 0.451;
  const u0 = l - 0.104,
    u1 = r + 0.104;
  trimBand(out, f, u0, u1, y - 0.164, y + 0.043, -0.05, 0.502, warm, tier);
  for (const h of [y + 0.132, y + 1.092]) {
    if (tier < 2) panel(out, 'metal', f, l, r, h, h + 0.046, d, iron);
    else {
      fbox(out, 'metal', f, l, r, h, h + 0.048, d - 0.027, d + 0.019, iron, { bottom: true });
      for (const x0 of [l, r])
        fbox(out, 'metal', f, x0 - 0.02, x0 + 0.02, h, h + 0.048, 0.062, d, iron);
    }
  }
  const count = tier > 2 ? 12 : tier > 1 ? 9 : tier === 1 ? 7 : 5;
  for (let i = 0; i <= count; i++) {
    const q = l + ((r - l) * i) / count,
      t = i === 0 || i === count ? 0.036 : 0.017;
    if (tier < 2) panel(out, 'metal', f, q - t, q + t, y + 0.146, y + 1.151, d + 0.009, iron);
    else fbox(out, 'metal', f, q - t, q + t, y + 0.138, y + 1.151, d - 0.02, d + 0.013, iron);
    if (tier > 1 && i > 0 && i < count) {
      const d2 = ((r - l) / count) * 0.239;
      beam(
        out,
        'metal',
        f.P(q - d2, y + 0.56, d + 0.01),
        f.P(q + d2, y + 0.716, d + 0.009),
        0.02,
        0.016,
        iron,
      );
      beam(
        out,
        'metal',
        f.P(q + d2, y + 0.56, d + 0.011),
        f.P(q - d2, y + 0.716, d + 0.01),
        0.02,
        0.016,
        iron,
      );
    }
  }
}
function arch(out, f, a, tier) {
  const { x, w, y, h, rise, type } = a,
    left = x - w * 0.5,
    right = x + w * 0.5,
    top = y + h,
    spring = top - rise;
  const cut = tier === 0 ? 2 : tier === 1 ? 6 : 10,
    d = type === 'main' ? -0.334 : -0.245;
  const backing = type === 'service' ? tone(paint, -0.115) : paint;
  panel(out, 'wood', f, left, right, y, spring, d, backing);
  if (type !== 'main')
    panel(
      out,
      'wood',
      f,
      x - 0.016,
      x + 0.015,
      y + 0.027,
      spring - 0.014,
      d + 0.006,
      tone(backing, -0.096),
    );
  else {
    panel(
      out,
      'wood',
      f,
      x - 0.023,
      x + 0.022,
      y + 0.019,
      spring,
      d + 0.004,
      tone(backing, -0.097),
    );
    if (tier > 1)
      for (const e of [-0.206, 0.206])
        fbox(
          out,
          'metal',
          f,
          x + e - 0.017,
          x + e + 0.017,
          y + 1.33,
          y + 1.41,
          d + 0.003,
          d + 0.037,
          iron,
        );
  }
  for (let i = 0; i < cut; i++) {
    const t0 = i / cut,
      t1 = (i + 1) / cut,
      p = left + w * t0,
      q = left + w * t1;
    const archY = (t) => spring + rise * 4 * t * (1 - t);
    const py = archY(t0),
      qy = archY(t1),
      px = p - 0.146 * (1 - 2 * t0),
      qx = q - 0.146 * (1 - 2 * t1);
    if (py > spring + 0.0001 && qy > spring + 0.0001)
      quad4(
        out,
        'wood',
        f.P(p, spring, d),
        f.P(q, spring, d),
        f.P(q, qy, d),
        f.P(p, py, d),
        backing,
      );
    else if (py > spring + 0.0001)
      tri(out, 'wood', f.P(p, spring, d), f.P(q, spring, d), f.P(p, py, d), backing);
    else if (qy > spring + 0.0001)
      tri(out, 'wood', f.P(p, spring, d), f.P(q, spring, d), f.P(q, qy, d), backing);
    quad4(out, 'trim', f.P(p, py, d), f.P(q, qy, d), f.P(q, qy, 0), f.P(p, py, 0), pale);
    quad4(
      out,
      'trim',
      f.P(p, py, 0.063),
      f.P(q, qy, 0.063),
      f.P(qx, qy + 0.151, 0.063),
      f.P(px, py + 0.151, 0.063),
      warm,
    );
    const fillY = top + 0.184;
    quad4(out, 'lime', f.P(p, py, 0), f.P(q, qy, 0), f.P(q, fillY, 0), f.P(p, fillY, 0), white);
  }
  quad4(
    out,
    'trim',
    f.P(left, y, 0),
    f.P(left, y, d),
    f.P(left, spring, d),
    f.P(left, spring, 0),
    pale,
  );
  quad4(
    out,
    'trim',
    f.P(right, y, d),
    f.P(right, y, 0),
    f.P(right, spring, 0),
    f.P(right, spring, d),
    pale,
  );
  quad4(out, 'trim', f.P(left, y, 0), f.P(right, y, 0), f.P(right, y, d), f.P(left, y, d), pale);
  trimBand(out, f, left - 0.146, left, y - 0.031, spring + 0.028, -0.016, 0.067, warm, tier);
  trimBand(out, f, right, right + 0.146, y - 0.031, spring + 0.028, -0.016, 0.067, warm, tier);
  trimBand(
    out,
    f,
    left - 0.149,
    right + 0.149,
    y - 0.077,
    y + 0.008,
    -0.06,
    type === 'upper' ? 0.117 : 0.096,
    warm,
    tier,
  );
  if (type === 'upper') rail(out, f, x, y, w, tier);
  if (tier > 1 && type !== 'service') {
    const leaves = type === 'main' ? 8 : 5;
    for (let i = 1; i < leaves; i++) {
      const x0 = left + (w * i) / leaves;
      panel(
        out,
        'wood',
        f,
        x0,
        x0 + 0.012,
        y + 0.032,
        spring - 0.014,
        d + 0.007,
        tone(backing, ((i % 3) - 1) * 0.053),
      );
    }
  }
}
function vent(out, f, x, y, tier) {
  const n = tier > 1 ? 20 : tier === 1 ? 12 : 8;
  const point = (i, d, s) => {
    const a = (i * 2 * Math.PI) / n;
    const r = (0.289 + 0.077 * Math.cos(4 * a)) * s;
    return f.P(x + r * Math.cos(a), y + r * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++) {
    const a = point(i, 0.037, 1),
      b = point(i + 1, 0.037, 1);
    tri(out, 'recess', f.P(x, y, 0.037), a, b, dark);
    quad4(out, 'trim', a, point(i, 0.071, 1.42), point(i + 1, 0.071, 1.42), b, warm);
  }
  if (tier > 1)
    for (const d of [-0.12, 0, 0.12]) {
      const l = 0.152 - Math.abs(d) * 0.3;
      beam(
        out,
        'metal',
        f.P(x - l, y + d - l, 0.063),
        f.P(x + l, y + d + l, 0.063),
        0.016,
        0.014,
        iron,
      );
      beam(
        out,
        'metal',
        f.P(x - l, y + d + l, 0.064),
        f.P(x + l, y + d - l, 0.063),
        0.016,
        0.014,
        iron,
      );
    }
}
function crest(out, f, x, tier) {
  const n = tier > 1 ? 16 : 10,
    w = 2.014,
    spring = 9.137,
    h = 1.711;
  const curve = (i, d, s) => {
    const a = (i * Math.PI) / n;
    return f.P(x - w * Math.cos(a) * s, spring + h * Math.sin(a) * s, d);
  };
  for (let i = 0; i < n; i++) {
    const a = curve(i, 0.248, 1),
      b = curve(i + 1, 0.248, 1),
      c = curve(i, 0.379, 1.088),
      e = curve(i + 1, 0.379, 1.088);
    tri(out, 'lime', f.P(x, spring, 0.248), b, a, white);
    quad4(out, 'trim', a, b, e, c, warm);
    quad4(
      out,
      'trim',
      c,
      e,
      curve(i + 1, -0.278, 1.088),
      curve(i, -0.278, 1.088),
      tone(pale, -0.061),
    );
    tri(
      out,
      'lime',
      f.P(x, spring, -0.278),
      curve(i, -0.278, 1.088),
      curve(i + 1, -0.278, 1.088),
      white,
    );
  }
  const crestY = spring + 0.671;
  const p = [
    [-0.373, 0.244],
    [-0.192, 0.378],
    [0.167, 0.373],
    [0.379, 0.249],
    [0.232, -0.139],
    [0.006, -0.287],
    [-0.227, -0.147],
  ];
  for (let i = 1; i < p.length - 1; i++)
    tri(
      out,
      'trim',
      f.P(x + p[0][0], crestY + p[0][1], 0.364),
      f.P(x + p[i + 1][0], crestY + p[i + 1][1], 0.364),
      f.P(x + p[i][0], crestY + p[i][1], 0.364),
      gold,
    );
  for (const [u, y] of [
    [0.391, 9.217],
    [x - 2.2, 9.31],
    [x, 10.985],
    [x + 2.2, 9.31],
    [f.length - 0.397, 9.217],
  ]) {
    const org = f.P(u, y, 0.216);
    fbox(out, 'trim', f, u - 0.134, u + 0.134, y, y + 0.153, 0.074, 0.357, pale);
    if (tier === 0) panel(out, 'trim', f, u - 0.05, u + 0.05, y + 0.151, y + 0.509, 0.236, warm);
    else beam(out, 'trim', org, f.P(u, y + 0.509, 0.216), 0.104, 0.102, warm);
    if (tier > 0)
      fbox(out, 'trim', f, u - 0.103, u + 0.103, y + 0.278, y + 0.387, 0.117, 0.313, warm, {
        bottom: true,
      });
  }
}
function frontWall(out, f, tier) {
  const { door, upper, lower, wallTop, stoneCourse } = shape;
  const x0 = shape.outline[2][0];
  const apertures = [
    { x: x0 - door.u, w: door.width, y: door.sill, h: door.height, rise: door.rise, type: 'main' },
    ...upper.centers.map((u) => ({
      x: x0 - u,
      w: upper.width,
      y: upper.sill,
      h: upper.height,
      rise: upper.rise,
      type: 'upper',
    })),
    ...lower.centers.map((u) => ({
      x: x0 - u,
      w: lower.width,
      y: lower.sill,
      h: lower.height,
      rise: lower.rise,
      type: 'lower',
    })),
  ].sort((a, b) => a.x - b.x);
  const beds = [
    ...new Set([stoneCourse, wallTop, ...apertures.flatMap((a) => [a.y, a.y + a.h + 0.184])]),
  ].sort((a, b) => a - b);
  for (let i = 0; i < beds.length - 1; i++) {
    const y = Math.max(stoneCourse, beds[i]),
      h = beds[i + 1],
      m = (h + y) * 0.5;
    if (h <= y) continue;
    let p = 0;
    for (const a of apertures.filter((a) => a.y < m && a.y + a.h + 0.184 > m)) {
      panel(out, 'lime', f, p, a.x - a.w * 0.5, y, h, 0, white);
      p = a.x + a.w * 0.5;
    }
    panel(out, 'lime', f, p, f.length, y, h, 0, white);
  }
  for (const a of apertures) arch(out, f, a, tier);
  for (const v of shape.vents) vent(out, f, x0 - v, 3.148, tier);
  for (const u of [0.23, f.length - 0.23]) {
    trimBand(out, f, u - 0.234, u + 0.234, 0.37, 8.839, -0.019, 0.129, warm, tier);
    trimBand(out, f, u - 0.295, u + 0.295, 0.22, 1.295, -0.039, 0.177, warm, tier);
  }
  crest(out, f, x0 - door.u, tier);
}
function walls(out, tier) {
  const q = shape.outline;
  for (const [i, a] of q.entries()) {
    const j = (i + 1) % q.length,
      f = F(a, q[j]);
    const y = shape.stoneCourse,
      z0 = shape.ground[i] - 0.41,
      z1 = shape.ground[j] - 0.41;
    const peak = i === 5 ? 6.395 : shape.wallTop;
    if (i === 2) {
      const { u, width } = shape.door,
        l = q[2][0] - u - width * 0.5,
        r = l + width;
      const mix = (t) => z0 + ((z1 - z0) * t) / f.length;
      for (const [a, b] of [
        [0, l],
        [r, f.length],
      ])
        quad4(out, 'foundation', f.P(a, mix(a)), f.P(b, mix(b)), f.P(b, y), f.P(a, y), earth);
      quad4(
        out,
        'foundation',
        f.P(l, mix(l)),
        f.P(r, mix(r)),
        f.P(r, shape.door.sill),
        f.P(l, shape.door.sill),
        earth,
      );
      frontWall(out, f, tier);
    } else {
      quad4(out, 'foundation', f.P(0, z0), f.P(f.length, z1), f.P(f.length, y), f.P(0, y), earth);
      panel(out, 'lime', f, 0, f.length, y, peak, 0, white);
      if (tier > 0 && i !== 5) {
        const n = Math.round(f.length / (i === 1 ? 3.67 : 4.56));
        for (let k = 0; k < n; k++)
          for (const h of [1.468, 4.883]) {
            const x = (f.length * (k + 0.5)) / n,
              w = 0.538;
            panel(out, 'trim', f, x - w - 0.08, x + w + 0.08, h - 0.053, h + 2.341, 0.021, warm);
            panel(out, 'wood', f, x - w, x + w, h, h + 2.29, 0.038, tone(paint, -0.034));
            if (tier > 1)
              panel(
                out,
                'wood',
                f,
                x - 0.019,
                x + 0.019,
                h + 0.05,
                h + 2.21,
                0.048,
                tone(paint, -0.114),
              );
          }
      }
    }
    if (i === 5)
      trimBand(out, f, 0, f.length, peak - 0.068, peak + 0.081, -0.028, 0.102, pale, tier);
    else {
      trimBand(out, f, 0, f.length, 8.697, 8.873, -0.034, 0.122, warm, tier);
      trimBand(out, f, 0, f.length, 8.87, 9.11, -0.05, 0.225, pale, tier);
      trimBand(out, f, 0, f.length, 9.109, 9.225, -0.069, 0.324, tone(pale, -0.059), tier);
    }
  }
  const p = shape.frontStep;
  for (const v of p.treads)
    block(out, 'trim', p.u - p.width * 0.5, p.u + p.width * 0.5, v.from, v.to, p.base, v.y, earth);
}
function top(out, slot, points, color) {
  const p = points.map((v) => P(...v));
  const area = p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + a[0] * b[2] - a[2] * b[0];
  }, 0);
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b] = area < 0 ? [i, i + 1] : [i + 1, i];
    tri(out, slot, p[0], p[a], p[b], color);
  }
}
function hip(out, r, tier) {
  const { west: w, east: e, south: s, north: n, base: y, peak: h, pitchAxis } = r;
  const a = [w, y, s],
    b = [e, y, s],
    c = [e, y, n],
    d = [w, y, n];
  const ew = pitchAxis === 'longitudinal';
  const run = Math.min((n - s) * 0.5, (e - w) * 0.42);
  const l = ew ? [w + run, h, (s + n) * 0.5] : [(w + e) * 0.5, h, s + (e - w) * 0.34];
  const q = ew ? [e - run, h, l[2]] : [l[0], h, n - (e - w) * 0.34];
  const faces = ew
    ? [
        [a, b, q, l],
        [b, c, q],
        [c, d, l, q],
        [d, a, l],
      ]
    : [
        [a, b, l],
        [b, c, q, l],
        [c, d, q],
        [d, a, l, q],
      ];
  for (const [i, p] of faces.entries()) top(out, 'tile', p, tone(clay, (i % 3) * 0.031 - 0.02));
  for (const [a, b] of [
    [
      [w, s],
      [e, s],
    ],
    [
      [e, s],
      [e, n],
    ],
    [
      [e, n],
      [w, n],
    ],
    [
      [w, n],
      [w, s],
    ],
  ]) {
    const f = F(a, b);
    trimBand(out, f, 0, f.length, y - 0.077, y + 0.018, -0.037, 0.088, tone(warm, -0.091), tier);
  }
  if (tier < 2) return;
  const pairs = ew
    ? [
        [l, q],
        [l, a],
        [l, d],
        [q, b],
        [q, c],
      ]
    : [
        [l, q],
        [l, a],
        [l, b],
        [q, c],
        [q, d],
      ];
  for (const [a, b] of pairs)
    beam(
      out,
      'tile',
      P(a[0], a[1] + 0.034, a[2]),
      P(b[0], b[1] + 0.034, b[2]),
      0.081,
      0.051,
      tone(clay, 0.033),
    );
  if (ew) {
    const count = tier > 2 ? 22 : 15;
    for (const [v0, v1] of [
      [n, l[2]],
      [s, l[2]],
    ])
      for (let i = 1; i <= count; i++) {
        const t = i / (count + 1),
          v = v0 + (v1 - v0) * t,
          vB = v + (v1 - v0) * 0.007;
        const x0 = w + run * t,
          x1 = e - run * t,
          z = y + (h - y) * t + 0.02;
        top(
          out,
          'tile',
          [
            [x0, z, v],
            [x1, z, v],
            [x1 - 0.049, z + 0.008, vB],
            [x0 + 0.049, z + 0.008, vB],
          ],
          tone(clay, ((i % 4) - 2) * 0.025),
        );
      }
  }
}
function court(out, tier) {
  const { west: w, east: e, south: s, north: n, floor, wallY, stair } = shape.court;
  const q = [
    [w, s],
    [w, n],
    [e, n],
    [e, s],
  ];
  block(out, 'foundation', w, e, s, n, -0.232, floor, earth);
  block(out, 'trim', -4.962, w + 0.045, s, 1.215, 6.35, 6.448, pale);
  for (const [i, a] of q.entries()) {
    const f = F(a, q[(i + 1) % q.length]),
      top = i === 0 ? 6.416 : wallY;
    panel(out, 'lime', f, 0, f.length, floor, top, 0, white);
    trimBand(out, f, 0, f.length, floor, floor + 0.308, -0.009, 0.052, earth, tier);
    if (i === 3) {
      const x = e - stair.u,
        half = stair.width * 0.5;
      if (tier > 1) for (const t of [0.237, 0.418, 0.613]) vent(out, f, t * f.length, 5.5, 1);
      panel(
        out,
        'wood',
        f,
        x - half,
        x + half,
        stair.landing,
        stair.landing + 2.099,
        0.059,
        tone(paint, -0.109),
      );
      trimBand(
        out,
        f,
        x - half - 0.066,
        x + half + 0.069,
        stair.landing + 2.091,
        stair.landing + 2.258,
        -0.008,
        0.084,
        warm,
        tier,
      );
    }
  }
  const stride = (stair.to - stair.from) / stair.count,
    rise = (stair.landing - stair.y) / stair.count,
    u0 = stair.u - stair.width * 0.5,
    u1 = stair.u + stair.width * 0.5;
  block(
    out,
    'trim',
    u0,
    u1,
    s - 0.014,
    stair.to + 0.036,
    stair.landing - 0.185,
    stair.landing,
    earth,
  );
  const count = tier === 0 ? 7 : tier === 1 ? 15 : stair.count;
  for (let i = 0; i < count; i++) {
    const j = (i * stair.count) / count,
      k = ((i + 1) * stair.count) / count;
    block(
      out,
      'trim',
      u0,
      u1,
      stair.from + k * stride,
      stair.from + j * stride,
      floor,
      stair.y + k * rise,
      tone(earth, ((i % 3) - 1) * 0.021),
    );
  }
  if (tier > 0) {
    const x = u1 - 0.021;
    beam(
      out,
      'metal',
      P(x, stair.y + 0.901, stair.from),
      P(x, stair.landing + 0.896, stair.to),
      0.04,
      0.043,
      iron,
    );
    const posts = tier > 1 ? 8 : 4;
    for (let i = 0; i <= posts; i++) {
      const t = i / posts,
        v = stair.from + (stair.to - stair.from) * t,
        y = stair.y + (stair.landing - stair.y) * t;
      beam(out, 'metal', P(x, y, v), P(x, y + 0.898, v), 0.034, 0.036, iron);
    }
  }
}
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  walls(out, tier);
  for (const roof of shape.roofs) hip(out, roof, tier);
  court(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
