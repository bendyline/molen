import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { ruinWall } from '../../../../../structure-catalog/delphi-ruin-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  marble: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  soil: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.88 },
};
const C = {
  wall: rgb('b7aa8b'),
  base: rgb('a29479'),
  dust: rgb('b2a386'),
  dry: rgb('aaa181'),
  lawn: rgb('9b9e73'),
  turf: rgb('a4a581'),
  worn: rgb('aaba8d'),
  rough: rgb('aea189'),
  dressed: rgb('bcb4a1'),
  recess: rgb('71695a'),
  light: rgb('c8bfaa'),
  wood: rgb('837866'),
  roof: rgb('92816d'),
  pale: rgb('a49580'),
};
const courses = ['bfaf95', 'ad9f84', 'b7aa94', 'b9aa8b', 'b2a892', 'a8a088', 'c5bba2'].map(rgb);
const F = facade(site.frame.origin, site.frame.axis);
const xz = ([x, , z]) => [x, z];
const xyz = ([x, z], y) => [x, y, z];
const point = (u, v) => xz(F.P(u, 0, v));
const dot = ([x, z], [a, b]) => x * a + z * b;
const plan = (p) => {
  const d = p.map((a, i) => a - F.origin[i]);
  return [dot(d, F.along), dot(d, F.normal)];
};
const faceLoop = (r) => r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
const boxes = (o, s, l, r, y, h, a, b, c) => fbox(o, s, F, l, r, y, h, a, b, c);
const ring = (l, r, a, b) =>
  [
    [l, a],
    [r, a],
    [r, b],
    [l, b],
  ].map(([u, v]) => point(u, v));
const mix = (a, b, t) => a + (b - a) * t;

function cap(out, slot, outline, h, c) {
  if (!out.addCap(slot, 'palette:#ffffff', outline, [], h, [0, 1, 0], (p) => p, c))
    throw Error('Chavín polygon failed');
}

function topAt(p) {
  const [u, v] = plan(p),
    knots = site.crest;
  const i = knots.findIndex(([threshold]) => v < threshold),
    a = knots[Math.max(0, i - 1)],
    b = knots[i < 0 ? knots.length - 1 : i];
  const y = i <= 0 ? b[1] : mix(a[1], b[1], (v - a[0]) / (b[0] - a[0]));
  return y + (-75.1 - u) * 0.083;
}

function stoneFace(
  out,
  A,
  low1,
  low2,
  high1,
  high2,
  level,
  seed = 0,
  { d = 0, reversed = false, fine = false, lean } = {},
) {
  const L = A.length;
  if (L < 0.05 || Math.min(high1 - low1, high2 - low2) < 0.04) return;
  const sample = (t, y, depth) => {
    const p = A.P(t * L, y, depth);
    if (!lean) return p;
    const h = (y - mix(low1, low2, t)) / (mix(high1, high2, t) - mix(low1, low2, t));
    return [
      p[0] + mix(lean[0][0], lean[1][0], t) * h,
      y,
      p[2] + mix(lean[0][1], lean[1][1], t) * h,
    ];
  };
  const at = (t, h) => sample(t, h, d);
  const panel = (a, b, h1, h2, H1, H2, color) => {
    const corners = [at(a, h1), at(b, h2), at(b, H2), at(a, H1)];
    if (reversed) corners.reverse();
    quad4(out, 'stone', ...corners, color);
  };
  const c = fine ? C.wall : C.base;
  panel(0, 1, low1, low2, high1, high2, c);
  if (level < 2 || L < 0.57) return;
  const tip = d + (reversed ? -0.027 : 0.027),
    detailed = level === 3;
  const rows = Math.max(
    1,
    Math.round(Math.min(high1 - low1, high2 - low2) / (detailed ? 0.63 : 1.0)),
  );
  const cols = Math.max(1, Math.round(L / (detailed ? 1.18 : 2.2)));
  for (let k = 0; k < rows; k++) {
    const t = k / rows,
      T = (k + 1) / rows,
      offset = k % 2 === 0 ? 0 : 0.27;
    for (let i = 0; i <= cols; i++) {
      const aa = Math.max(0, (i - 1 + offset) / cols),
        bb = Math.min(1, (i + offset) / cols);
      if (bb - aa < 0.022) continue;
      const a = aa + 0.012 / Math.max(L, 1),
        b = bb - 0.017 / Math.max(L, 1);
      const floor = (s) => mix(low1, low2, s),
        top = (s) => mix(high1, high2, s);
      const low = (s) => mix(floor(s), top(s), t) + 0.026,
        high = (s) => mix(floor(s), top(s), T) - 0.024;
      const pts = [
        sample(a, low(a), tip),
        sample(b, low(b), tip),
        sample(b, high(b), tip),
        sample(a, high(a), tip),
      ];
      if (reversed) pts.reverse();
      quad4(out, 'stone', ...pts, courses[(seed + i * 5 + k * 3) % courses.length]);
    }
  }
}

function leanAt(p) {
  const [u, v] = plan(p);
  const scale = Math.max(0, Math.min(1, (u + 89) / 14));
  const erosion = 0.94 + 0.59 * Math.max(0, 1 - Math.abs(v - 18.6) / 18.7);
  return F.along.map((d) => -d * erosion * scale);
}
function castillo(out, level) {
  const edge = outwardRing(site.templeBoundary.map((p) => p.at));
  const foot = new Map(site.templeBoundary.map((p) => [p.at.join(','), p.floor]));
  for (const [i, A] of faceLoop(edge).entries()) {
    const a = edge[i],
      b = edge[(i + 1) % edge.length],
      y = topAt(a),
      h = topAt(b);
    const y0 = Math.min(y - 0.55, foot.get(a.join(','))),
      h0 = Math.min(h - 0.55, foot.get(b.join(',')));
    stoneFace(out, A, y0, h0, y, h, level, i, { fine: true, lean: [leanAt(a), leanAt(b)] });
  }
  for (const [i, r] of site.bands.entries()) {
    const heights = new Map();
    const outline = r.map((p) => {
      const top = p.map((x, k) => x + leanAt(p)[k]);
      heights.set(top.join(','), topAt(p));
      return top;
    });
    cap(
      out,
      'soil',
      outline,
      (p) => heights.get(p.join(',')),
      i % 7 === 0 ? C.dust : i % 3 === 0 ? C.lawn : C.dry,
    );
  }
  const accents = [
    { l: -74.583, r: -73.983, a: -18, b: 4, y: 2.6 },
    { l: -75.02, r: -74.03, a: 31.95, b: 53.6, y: 2.79 },
  ];
  if (level >= 1)
    for (const s of accents) boxes(out, 'paving', s.l, s.r, s.y - 0.52, s.y, s.a, s.b, C.dressed);
  if (level >= 2) {
    const A = facade(
      point(-74.22, 0),
      F.normal.map((n) => -n),
    );
    for (const [v, y, w, h] of [
      [-7.96, 4.35, 0.52, 0.64],
      [37.24, 4.57, 0.53, 0.65],
      [51.5, 3.7, 0.42, 0.54],
    ])
      fbox(out, 'marble', A, -v - w, -v + w, y, y + h, 0, 0.069, C.recess);
  }
}

function foot(out, d, level) {
  const r = d.outline.map((e) => e.at),
    upper = d.upper.map((e) => e.at);
  const lowerYs = d.outline.map((e) => e.y),
    upperYs = d.upper.map((e) => e.y);
  const h = new Map(upper.map((p, i) => [p.join(','), upperYs[i]]));
  cap(
    out,
    'soil',
    upper,
    (p) => h.get(p.join(',')),
    d.name === 'Lanzón or Old Temple' ? C.dry : C.lawn,
  );
  for (let i = 0; i < r.length; i++) {
    const j = (i + 1) % r.length;
    const a = r[i],
      b = r[j],
      u = upper[i],
      v = upper[j];
    const ha = lowerYs[i] + 0.53,
      hb = lowerYs[j] + 0.53,
      ya = upperYs[i],
      yb = upperYs[j];
    // The visible stone toe supports a lower worn mound rather than a reconstructed wall crest.
    const A = wallFace(b, a);
    stoneFace(out, A, hb - 0.84, ha - 0.84, hb, ha, level, i, { d: 0.004 });
    tri(out, 'soil', xyz(a, ha), xyz(u, ya), xyz(v, yb), i % 2 ? C.dry : C.turf);
    tri(out, 'soil', xyz(a, ha), xyz(v, yb), xyz(b, hb), i % 2 ? C.dry : C.turf);
  }
}

function ascendingStair(out, A, top, bottom, span, depth, level, inside) {
  const n = level === 0 ? 0 : Math.max(2, Math.ceil((top - bottom) / (level === 1 ? 0.4 : 0.226)));
  const dir = inside ? -1 : 1;
  const far = depth * dir;
  if (n === 0) {
    const pts = [
      A.P(-span, top, 0),
      A.P(span, top, 0),
      A.P(span, bottom, far),
      A.P(-span, bottom, far),
    ];
    if (!inside) pts.reverse();
    quad4(out, 'paving', ...pts, C.dressed);
    return;
  }
  for (let i = 0; i < n; i++) {
    const a = (far * i) / n,
      b = (far * (i + 1)) / n,
      y = mix(top, bottom, i / n);
    fbox(
      out,
      'paving',
      A,
      -span,
      span,
      inside ? y - 0.33 : bottom - 0.56,
      y,
      Math.min(a, b) - 0.013,
      Math.max(a, b) + 0.011,
      C.dressed,
    );
  }
}

function innerWall(out, A, l, r, floor, Y0, Y1, level, seed) {
  const y0 = Y0,
    y1 = Y1,
    y = floor,
    thickness = 0.37;
  const B = wallFace(xz(A.P(l, 0)), xz(A.P(r, 0)));
  stoneFace(out, B, y, y, y0, y1, level, seed, { reversed: true });
  quad4(
    out,
    'paving',
    B.P(0, y0, 0),
    B.P(0, y0, thickness),
    B.P(B.length, y1, thickness),
    B.P(B.length, y1, 0),
    C.dressed,
  );
  if (level >= 1)
    quad4(
      out,
      'stone',
      B.P(0, y - 0.51, thickness),
      B.P(B.length, y - 0.51, thickness),
      B.P(B.length, y1, thickness),
      B.P(0, y0, thickness),
      C.base,
    );
}

function mainPlaza(out, level) {
  const plaza = site.square,
    outline = plaza.outline,
    base = plaza.floor;
  cap(out, 'soil', outline, () => base, C.turf);
  for (const [i, A] of faceLoop(outline).entries()) {
    const y = plaza.rim[i],
      h = plaza.rim[(i + 1) % outline.length];
    const u = A.length * plaza.entries[i],
      w = i === 2 ? 3.16 : 3.62;
    const at = (x) => mix(y, h, x / A.length);
    innerWall(out, A, 0, u - w, base, y, at(u - w), level, i + 3);
    innerWall(out, A, u + w, A.length, base, at(u + w), h, level, i + 8);
    const gate = facade(xz(A.P(u, 0)), A.along);
    ascendingStair(out, gate, at(u) + 0.035, base, w, 3.64, level, true);
  }
  if (level >= 2) {
    for (const [u, v, l, d] of [
      [7.7, 13.4, 3.1, 5.7],
      [17.4, 39.6, 6.3, 3.85],
      [37.1, 32.4, 5.5, 4.5],
      [43.1, 6.9, 2.8, 3.1],
    ]) {
      const r = [
        [u - l, v],
        [u - l * 0.48, v + d],
        [u + l * 0.54, v + d * 0.75],
        [u + l, v - d * 0.19],
        [u, v - d],
      ].map((p) => point(...p));
      cap(out, 'soil', r, () => base + 0.013, C.dry);
    }
  }
}

function circle(out, level) {
  const plaza = site.circular,
    r = plaza.outline;
  const heights = new Map(r.map((p, i) => [p.join(','), plaza.rim[i]]));
  cap(out, 'soil', r, () => plaza.floor, C.dust);
  const edge = outwardRing(r);
  const [u0, v0] = plaza.localCenter;
  for (const [i, A] of faceLoop(edge).entries()) {
    const a = edge[i],
      b = edge[(i + 1) % edge.length],
      y = heights.get(a.join(',')),
      h = heights.get(b.join(','));
    const at = xz(A.P(A.length * 0.5, 0)),
      [u, v] = plan(at);
    if (Math.abs(v - v0) < 1.91 && Math.abs(u - u0) > 9.6) {
      const stair = facade(at, A.along);
      ascendingStair(out, stair, (y + h) * 0.5, plaza.floor, A.length * 0.48, 2.97, level, true);
    } else {
      const lip = (p, h) => {
        const delta = p.map((x, k) => x - plaza.center[k]);
        const len = Math.hypot(...delta);
        return xyz(
          p.map((x, k) => x + (delta[k] * 0.37) / len),
          h - 0.025,
        );
      };
      const outerA = plaza.collar[r.findIndex((p) => p[0] === a[0] && p[1] === a[1])];
      const outerB = plaza.collar[r.findIndex((p) => p[0] === b[0] && p[1] === b[1])];
      quad4(
        out,
        'soil',
        lip(a, y),
        xyz(outerA.at, outerA.y),
        xyz(outerB.at, outerB.y),
        lip(b, h),
        C.turf,
      );
      innerWall(out, A, 0, A.length, plaza.floor, y, h, level, i + 2);
    }
  }
  if (level >= 1) {
    const [u, v] = plaza.localCenter;
    for (const [x, z, w] of [
      [u + 3.6, v + 5.5, 4.4],
      [u - 6.92, v - 3.94, 2.76],
    ]) {
      const outline = ring(x - w * 0.5, x + w * 0.5, z - 0.32, z + 0.32);
      extrude(out, 'stone', outline, plaza.floor - 0.07, plaza.floor + 0.4, C.rough);
    }
  }
}

function exposedSteps(out, level) {
  for (const s of site.levels) {
    const [u, v] = s.start,
      [D] = s.end;
    const from = point(u, v),
      to = point(D, v);
    const cross = F.normal.map((a) => -a),
      A = facade(from, cross);
    const depth = Math.hypot(from[0] - to[0], from[1] - to[1]);
    ascendingStair(out, A, s.top, s.bottom, s.width * 0.5, depth, level, false);
    for (const d of [-1, 1]) {
      const u = d * (s.width * 0.5 + 0.19);
      if (level >= 1)
        beam(
          out,
          'stone',
          A.P(u, s.top + 0.26, 0),
          A.P(u, s.bottom + 0.26, depth),
          0.72,
          0.48,
          C.wall,
        );
    }
  }
}

function roof(out, s, level) {
  const [l, r, a, b] = s.bounds,
    mid = (a + b) * 0.5,
    top = s.eave + s.rise,
    eave = s.eave;
  const tint = s.name === 'south conservation cover' ? C.roof : C.pale;
  quad4(out, 'roof', F.P(l, eave, a), F.P(l, top, mid), F.P(r, top, mid), F.P(r, eave, a), tint);
  quad4(out, 'roof', F.P(l, top, mid), F.P(l, eave, b), F.P(r, eave, b), F.P(r, top, mid), tint);
  quad4(
    out,
    'timber',
    F.P(r, eave - 0.035, a),
    F.P(r, top - 0.035, mid),
    F.P(l, top - 0.035, mid),
    F.P(l, eave - 0.035, a),
    C.pale,
  );
  quad4(
    out,
    'timber',
    F.P(r, top - 0.035, mid),
    F.P(r, eave - 0.035, b),
    F.P(l, eave - 0.035, b),
    F.P(l, top - 0.035, mid),
    C.pale,
  );
  const n = level === 0 ? 2 : level >= 2 ? Math.max(2, Math.round((r - l) / 3.32)) : 3;
  for (const v of [a + 0.19, b - 0.19]) {
    for (let i = 0; i < n; i++) {
      const u = mix(l + 0.22, r - 0.22, i / (n - 1));
      boxes(
        out,
        'timber',
        u - 0.088,
        u + 0.088,
        s.floor,
        eave + 0.035,
        v - 0.077,
        v + 0.077,
        C.wood,
      );
    }
    if (level >= 1)
      boxes(out, 'timber', l, r, eave - 0.17, eave + 0.022, v - 0.069, v + 0.069, C.wood);
  }
  if (level >= 2)
    for (const u of [l + 0.05, r - 0.05]) {
      beam(out, 'timber', F.P(u, eave - 0.04, a), F.P(u, top - 0.04, mid), 0.13, 0.12, C.wood);
      beam(out, 'timber', F.P(u, top - 0.04, mid), F.P(u, eave - 0.04, b), 0.13, 0.12, C.wood);
    }
}

function portico(out, level) {
  const A = facade(
      point(-74.01, 0),
      F.normal.map((v) => -v),
    ),
    y = 1.05;
  for (const [u, c] of [
    [-18.7, C.recess],
    [-25.2, C.light],
  ]) {
    const p = xz(A.P(u, 0, 0.147));
    if (level === 0) fbox(out, 'stone', A, u - 0.63, u + 0.63, y, y + 3.4, -0.1, 0.49, c);
    else
      lathe(
        out,
        'marble',
        p,
        [
          [y, 0.62, 0.62],
          [y + 0.16, 0.57, 0.57],
          [y + 3.07, 0.5, 0.5],
          [y + 3.25, 0.57, 0.57],
        ],
        level === 1 ? 7 : 12,
        c,
      );
  }
  fbox(out, 'stone', A, -26.03, -17.88, y + 3.21, y + 3.61, -0.31, 0.58, C.dressed);
  if (level >= 2) {
    fbox(out, 'marble', A, -23.17, -21.03, y + 0.15, y + 2.66, 0.03, 0.095, C.recess);
    for (const u of [-26.03, -17.88])
      fbox(out, 'stone', A, u - 0.198, u + 0.198, y, y + 3.22, -0.17, 0.22, C.dressed);
  }
}

function galleryMouth(out, level) {
  if (level === 0) return;
  const { at, grade } = site.gallery,
    A = facade(at, F.along);
  const floor = grade + 0.16,
    y = floor + 1.88;
  for (const u of [-1.22, 1.22])
    fbox(out, 'stone', A, u - 0.35, u + 0.35, floor - 0.37, y, -0.42, 0.53, C.rough);
  fbox(out, 'marble', A, -1.49, 1.49, y - 0.08, y + 0.36, -0.5, 0.53, C.dressed);
  quad4(
    out,
    'marble',
    A.P(-0.84, floor, -0.39),
    A.P(0.84, floor, -0.39),
    A.P(0.84, y, -0.39),
    A.P(-0.84, y, -0.39),
    C.recess,
  );
}

function tenon(out, level) {
  if (level < 2) return;
  const p = point(-119.9, 56.72),
    A = facade(p, F.along),
    height = topAt(p) - 1.62;
  const face = xz(A.P(0, height, 0.23)),
    n = level === 2 ? 7 : 11;
  const shape = [
    [height - 0.32, 0.12, 0.1],
    [height - 0.24, 0.31, 0.23],
    [height - 0.04, 0.42, 0.37],
    [height + 0.21, 0.42, 0.33],
    [height + 0.39, 0.24, 0.25],
    [height + 0.45, 0.05, 0.06],
  ];
  lathe(out, 'marble', face, shape, n, C.light, { capTop: true });
  if (level === 3) {
    for (const u of [-0.18, 0.18]) {
      fbox(
        out,
        'marble',
        A,
        u - 0.079,
        u + 0.079,
        height + 0.065,
        height + 0.134,
        0.5,
        0.581,
        C.base,
      );
      fbox(
        out,
        'marble',
        A,
        u - 0.137,
        u + 0.137,
        height + 0.155,
        height + 0.228,
        0.448,
        0.574,
        C.dressed,
      );
    }
    fbox(out, 'marble', A, -0.082, 0.082, height - 0.034, height + 0.052, 0.51, 0.635, C.dressed);
    fbox(out, 'marble', A, -0.212, 0.212, height - 0.153, height - 0.106, 0.473, 0.558, C.base);
  }
}

function build(out, level) {
  const m = withFootprintCaps(out);
  castillo(m, level);
  for (const d of site.guidePlatforms) foot(m, d, level);
  mainPlaza(m, level);
  circle(m, level);
  exposedSteps(m, level);
  if (level >= 1)
    for (const row of site.lowerWalls)
      ruinWall(
        m,
        row.points.map(({ at, y }) => [...at, y]),
        0.54,
        0.64,
        level,
        row.way % 9,
        'paving',
      );
  for (const s of site.shelters) roof(m, s, level);
  portico(m, level);
  galleryMouth(m, level);
  tenon(m, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
