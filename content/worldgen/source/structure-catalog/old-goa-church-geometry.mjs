import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  spire,
  tower,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  laterite: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  red: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  dome: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: 0.96 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const ivory = rgb('c6c0af'),
  warm = rgb('c2b297'),
  pale = rgb('d2c6b0'),
  render = rgb('b6b3a4');
const laterite = rgb('a37b65'),
  rust = rgb('996b56'),
  terra = rgb('a07b65'),
  clay = rgb('926e5b');
const mortar = rgb('aca391'),
  shade = rgb('635a4d'),
  louver = rgb('746453'),
  darkWood = rgb('7a5547');
const xz = ([x, , z]) => [x, z],
  closed = 'palette:#ffffff';

function rectangular(P, l, r, d, D) {
  return [
    [l, d],
    [r, d],
    [r, D],
    [l, D],
  ].map(([u, v]) => xz(P(u, 0, v)));
}

function simpleArch(out, F, u, y, w, height, depth, color, points = 6) {
  const P = (x, z) => F.P(u + x, y + z, depth),
    r = w * 0.5;
  const head = roundArch(r, points)
    .reverse()
    .map(([x, z]) => P(x, height - r + z));
  fan(out, 'shadow', [P(-r, 0), P(r, 0), ...head], color);
}

function aperture(
  out,
  F,
  u,
  y,
  w,
  height,
  level,
  { d = 0.56, trim = 'carved', color = shade, portal = false } = {},
) {
  if (level < 2 || w < 0.55) {
    simpleArch(out, F, u, y, w, height, d, color, level === 0 ? 4 : 6);
    return;
  }
  opening(out, F, u, y, w, height, {
    head: 'round',
    glassSlot: portal ? 'timber' : 'shadow',
    frameSlot: trim,
    glass: portal ? darkWood : color,
    frame: trim === 'red' ? rust : mortar,
    frameWidth: portal ? 0.22 : 0.115,
    frameDepth: portal ? 0.24 : 0.12,
    d,
    sill: !portal,
    mullions: !portal && w > 1.35 ? 1 : 0,
    transoms: !portal && w > 1.45 ? 1 : 0,
  });
}

function panel(out, F, u, y, w, h, d, t, depth = 0.037) {
  quad4(
    out,
    'shadow',
    F.P(u - w / 2, y, d),
    F.P(u + w / 2, y, d),
    F.P(u + w / 2, y + h, d),
    F.P(u - w / 2, y + h, d),
    t,
  );
  if (depth > 0)
    fbox(
      out,
      'carved',
      F,
      u - w / 2 - 0.12,
      u + w / 2 + 0.12,
      y - 0.13,
      y,
      d - depth,
      d + 0.14,
      mortar,
    );
}

function head(out, F, u, y, w, rise, depth, slot, tint) {
  const P = (a, b, d) => F.P(u + a, y + b, d);
  tri(out, slot, P(-w / 2, 0, depth), P(w / 2, 0, depth), P(0, rise, depth), tint);
  tri(
    out,
    slot,
    P(w / 2, 0, depth - 0.22),
    P(-w / 2, 0, depth - 0.22),
    P(0, rise, depth - 0.22),
    tint,
  );
  quad4(
    out,
    slot,
    P(-w / 2, 0, depth - 0.22),
    P(-w / 2, 0, depth),
    P(0, rise, depth),
    P(0, rise, depth - 0.22),
    tint,
  );
  quad4(
    out,
    slot,
    P(0, rise, depth - 0.22),
    P(0, rise, depth),
    P(w / 2, 0, depth),
    P(w / 2, 0, depth - 0.22),
    tint,
  );
}

function bands(out, F, l, r, y, depth, slot, tint, level, unit = 0.3) {
  fbox(out, slot, F, l, r, y, y + unit, depth - 0.2, depth + 0.19, tint);
  if (level >= 2)
    fbox(
      out,
      slot,
      F,
      l + 0.018,
      r - 0.018,
      y + unit,
      y + unit + 0.11,
      depth - 0.19,
      depth + 0.29,
      tint,
    );
}

function pilaster(out, F, u, y, h, w, depth, slot, tint, level) {
  fbox(
    out,
    slot,
    F,
    u - w / 2,
    u + w / 2,
    y + 0.28,
    y + h - 0.27,
    depth - 0.29,
    depth + 0.15,
    tint,
  );
  if (level < 1) return;
  fbox(out, slot, F, u - w * 0.64, u + w * 0.64, y, y + 0.28, depth - 0.29, depth + 0.22, tint);
  fbox(
    out,
    slot,
    F,
    u - w * 0.59,
    u + w * 0.59,
    y + h - 0.27,
    y + h,
    depth - 0.29,
    depth + 0.26,
    tint,
  );
  if (level >= 3)
    for (const x of [-0.25, 0, 0.25])
      fbox(
        out,
        slot,
        F,
        u + x * w - 0.027,
        u + x * w + 0.027,
        y + 0.31,
        y + h - 0.31,
        depth + 0.157,
        depth + 0.175,
        tint,
      );
}

function profile(out, F, points, base, front, back, slot, tint) {
  for (const [i, [u, y]] of points.slice(0, -1).entries()) {
    const [v, z] = points[i + 1];
    const P = (a, b, d) => F.P(a, b, d);
    if (y > base + 0.002 && z > base + 0.002) {
      quad4(out, slot, P(u, base, front), P(v, base, front), P(v, z, front), P(u, y, front), tint);
      quad4(out, slot, P(v, base, back), P(u, base, back), P(u, y, back), P(v, z, back), tint);
    } else if (y > base + 0.002) {
      tri(out, slot, P(u, base, front), P(v, base, front), P(u, y, front), tint);
      tri(out, slot, P(v, base, back), P(u, base, back), P(u, y, back), tint);
    } else if (z > base + 0.002) {
      tri(out, slot, P(u, base, front), P(v, base, front), P(v, z, front), tint);
      tri(out, slot, P(v, base, back), P(u, base, back), P(v, z, back), tint);
    }
    quad4(out, slot, P(u, y, front), P(v, z, front), P(v, z, back), P(u, y, back), tint);
  }
}

function finial(out, P, u, y, d, scale, level, slot, tint) {
  const center = xz(P(u, 0, d));
  lathe(
    out,
    slot,
    center,
    [
      [y, 0.27 * scale, 0.27 * scale],
      [y + 0.28 * scale, 0.27 * scale, 0.27 * scale],
      [y + 0.52 * scale, 0.38 * scale, 0.38 * scale],
      [y + 0.8 * scale, 0.27 * scale, 0.27 * scale],
      [y + 0.93 * scale, 0, 0],
    ],
    level < 2 ? 5 : 8,
    tint,
  );
}

// The rectangular jambs and soffit make a genuine opening through the modeled wall.
function openArch(out, F, y, h, r, depth, level, slot, tint) {
  const m = F.length / 2;
  const bottom = y,
    spring = y + h - r,
    top = y + h + 0.57;
  for (const [l, right] of [
    [0, m - r],
    [m + r, F.length],
  ])
    fbox(out, slot, F, l, right, bottom, top, -depth, 0, tint);
  const arc = roundArch(r, [3, 5, 9, 12][level]);
  const P = (u, a, d) => F.P(m + u, a, d);
  for (const [i, [u, v]] of arc.slice(0, -1).entries()) {
    const [x, z] = arc[i + 1],
      A = spring + v,
      B = spring + z;
    quad4(out, slot, P(u, A, 0), P(x, B, 0), P(x, top, 0), P(u, top, 0), tint);
    quad4(out, slot, P(x, B, -depth), P(u, A, -depth), P(u, top, -depth), P(x, top, -depth), tint);
    quad4(out, 'carved', P(x, B, 0), P(u, A, 0), P(u, A, -depth), P(x, B, -depth), mortar);
    if (level >= 2)
      quad4(
        out,
        'carved',
        P(u, A, 0.07),
        P(x, B, 0.07),
        P(x, B + 0.19, 0.07),
        P(u, A + 0.19, 0.07),
        mortar,
      );
  }
}

function cross(out, F, u, y, d, size, slot, tint) {
  beam(out, slot, F.P(u, y, d), F.P(u, y + size, d), size * 0.094, size * 0.09, tint);
  beam(
    out,
    slot,
    F.P(u - size * 0.27, y + size * 0.62, d),
    F.P(u + size * 0.27, y + size * 0.62, d),
    size * 0.087,
    size * 0.081,
    tint,
  );
}

function squareBelfry(out, mesh, F, u, d, w, depth, base, top, level, options = {}) {
  const {
    slot = 'lime',
    tint = ivory,
    open = true,
    roof = 'flat',
    floor = base + 2,
    finials = false,
  } = options;
  const ring = rectangular(F.P, u - w / 2, u + w / 2, d - depth, d);
  const r = outwardRing(ring);
  const belfry = top - Math.min(4.4, (top - base) * 0.38);
  extrude(mesh, slot, ring, base, open ? belfry : top, tint, { top: open });
  for (const [i, p] of r.entries()) {
    const facade = wallFace(p, r[(i + 1) % r.length]);
    if (open)
      openArch(
        out,
        facade,
        belfry,
        top - belfry - 0.57,
        Math.min(facade.length * 0.29, 1.75),
        0.36,
        level,
        slot,
        tint,
      );
    else if (level >= 1)
      aperture(
        out,
        facade,
        facade.length / 2,
        top - (top - belfry) * 0.85,
        facade.length * 0.34,
        Math.max(1.1, top - belfry - 1.15),
        level,
        { d: 0.045 },
      );
    if (level >= 1)
      bands(out, facade, 0, facade.length, top - 0.36, 0.08, 'carved', mortar, level, 0.2);
    if (level >= 2 && top - floor > 5)
      bands(out, facade, 0.045, facade.length - 0.045, floor, 0.056, 'carved', tint, level, 0.18);
  }
  extrude(mesh, 'carved', ring, top - 0.12, top + 0.23, tint);
  if (roof === 'pitched') {
    const center = xz(F.P(u, 0, d - depth / 2));
    for (const [i, p] of r.entries())
      tri(
        out,
        'tile',
        [p[0], top + 0.22, p[1]],
        [r[(i + 1) % r.length][0], top + 0.22, r[(i + 1) % r.length][1]],
        [center[0], top + 1.06, center[1]],
        clay,
      );
  }
  if (finials && level >= 1)
    for (const a of [u - w / 2 + 0.28, u + w / 2 - 0.28])
      for (const b of [d - 0.28, d - depth + 0.28])
        finial(out, F.P, a, top + 0.22, b, 0.88, level, 'carved', mortar);
}

function sideOpenings(out, ring, grade, height, level, { convent = false, wood = false } = {}) {
  if (level === 0) return;
  const r = outwardRing(ring);
  for (const [i, p] of r.entries()) {
    const F = wallFace(p, r[(i + 1) % r.length]);
    if (F.length < 4.15) continue;
    const n = Math.max(1, Math.round(F.length / (level === 1 ? 7.2 : 4.55)));
    for (let j = 0; j < n; j++) {
      const at = ((j + 0.5) * F.length) / n;
      const w = Math.min(convent ? 1.17 : 1.02, (F.length / n) * 0.41);
      const levels = convent ? [0.18, 0.54, 0.78] : [0.46, 0.73];
      for (const y of levels)
        panel(
          out,
          F,
          at,
          grade + height * y,
          w,
          Math.min(1.86, height * 0.19),
          0.046,
          wood ? darkWood : louver,
          level >= 2 ? 0.038 : 0,
        );
    }
    if (level >= 2)
      bands(out, F, 0, F.length, grade + height - 0.35, 0.054, 'carved', mortar, level, 0.17);
  }
}

function gabledSection(out, mesh, site, F, level, slot, wall) {
  const { main, grade, eave, style } = site;
  if (!main) return;
  const [l, r] = main.span,
    mid = (l + r) * 0.5;
  const span = (p) => F.along[0] * (p[0] - F.origin[0]) + F.along[1] * (p[1] - F.origin[1]);
  const y = (p) =>
    grade + main.eave + main.rise * Math.max(0, 1 - Math.abs(span(p) - mid) / (r - l) / 0.5);
  for (const [outer, ...inner] of main.polygons) {
    extrude(mesh, slot, outer, grade + eave - 0.035, grade + main.eave + 0.003, wall, {
      holes: inner,
      top: false,
    });
    if (level >= 1) sideOpenings(out, outer, grade + eave, Math.max(1, main.eave - eave), level);
  }
  for (const [outer, ...inner] of main.panels) {
    if (
      !mesh.addCap(
        'tile',
        closed,
        outer,
        inner,
        y,
        [0, 1, 0],
        (p) => p,
        style === 'jesuit' ? clay : terra,
      )
    )
      throw Error('Old Goa: invalid mapped roof facet');
    const ring = outwardRing(outer);
    for (const [i, q] of ring.entries()) {
      const a = ring[(i + 1) % ring.length],
        Y = y(q),
        Z = y(a),
        h = grade + main.eave;
      if (Math.abs(span(q) - mid) < 0.00012 && Math.abs(span(a) - mid) < 0.00012) continue;
      const P = [q[0], h, q[1]],
        Q = [a[0], h, a[1]],
        R = [a[0], Z, a[1]],
        S = [q[0], Y, q[1]];
      if (Y - h > 0.008 && Z - h > 0.008) quad4(out, slot, P, Q, R, S, wall);
      else if (Y - h > 0.008) tri(out, slot, P, Q, S, wall);
      else if (Z - h > 0.008) tri(out, slot, P, Q, R, wall);
    }
  }
}

function wing(out, mesh, row, level) {
  const { ring, eave, base, grade } = row;
  const poly = outwardRing(ring);
  extrude(mesh, 'lime', ring, base, grade + eave, ivory, { topSlot: 'tile', topColor: terra });
  // Each ridge is oriented along the measured longest wall of the range.
  const F = poly
    .map((p, i) => wallFace(p, poly[(i + 1) % poly.length]))
    .sort((a, b) => b.length - a.length)[0];
  const coordinates = poly.map(([x, z]) =>
    [F.along, F.normal].map(([a, b]) => a * (x - F.origin[0]) + b * (z - F.origin[1])),
  );
  const lows = [0, 1].map((i) => Math.min(...coordinates.map((p) => p[i])));
  const highs = [0, 1].map((i) => Math.max(...coordinates.map((p) => p[i])));
  const w = highs[1] - lows[1];
  const h = grade + eave;
  const center = (lows[1] + highs[1]) / 2;
  const R = [lows[0] + 0.31, highs[0] - 0.31].map((u) => xz(F.P(u, 0, center)));
  if (level >= 1 && w > 6) {
    const inset = Math.max(1.6, w * 0.62);
    gableRoof(out, 'tile', ...R, inset, h - 0.03, h + Math.min(3.4, w * 0.14), clay, {
      overhang: 0.19,
      endSlot: 'lime',
      endColor: render,
    });
  }
  sideOpenings(out, ring, grade, eave, level, { convent: true, wood: true });
}

const altars = {
  jesuit: {
    h: 18.63,
    rows: [7.05, 13.37, 18.31],
    column: [0.04, 0.235, 0.377, 0.623, 0.765, 0.96],
    slot: 'laterite',
    tint: laterite,
    trim: 'red',
    edge: rust,
  },
  cathedral: {
    h: 17.65,
    rows: [8.21, 16.98],
    column: [0.04, 0.198, 0.384, 0.626, 0.81, 0.964],
    slot: 'lime',
    tint: ivory,
    trim: 'carved',
    edge: mortar,
  },
  chapel: {
    h: 6.75,
    rows: [3.81, 6.56],
    column: [0.09, 0.33, 0.68, 0.9],
    slot: 'lime',
    tint: ivory,
    trim: 'red',
    edge: rust,
  },
  francis: {
    h: 20.7,
    rows: [7.24, 13.95, 20.2],
    column: [0.041, 0.293, 0.66, 0.937],
    slot: 'lime',
    tint: ivory,
    trim: 'carved',
    edge: mortar,
  },
  cajetan: {
    h: 21.26,
    rows: [8.01, 14.8, 20.65],
    column: [0.025, 0.158, 0.302, 0.44, 0.56, 0.698, 0.842, 0.975],
    slot: 'lime',
    tint: pale,
    trim: 'carved',
    edge: mortar,
  },
};

function portalFront(out, mesh, F, grade, style, level) {
  const { h, rows, column, slot, tint, trim, edge } = altars[style];
  const w = F.length,
    U = (t) => w * t,
    Y = (y) => grade + y;
  const back = style === 'cathedral' ? -2.59 : -1.05;
  fbox(out, slot, F, 0.01, w - 0.01, Y(-0.09), Y(h), back, 0.38, tint);
  for (const y of [0.46, ...rows])
    bands(out, F, -0.12, w + 0.12, Y(y), 0.51, trim, edge, level, style === 'chapel' ? 0.2 : 0.39);
  const heights = [0.61, ...rows];
  for (const [i, y] of heights.slice(0, -1).entries()) {
    const t = heights[i + 1] - y - 0.08;
    for (const x of column) {
      if (level === 0 && x > 0.29 && x < 0.72) continue;
      pilaster(
        out,
        F,
        U(x),
        Y(y),
        t,
        w * (style === 'chapel' ? 0.065 : 0.044),
        0.49,
        trim,
        edge,
        level,
      );
    }
  }
  const doors = style === 'chapel' ? [0.5] : [0.185, 0.5, 0.815];
  for (const x of doors) {
    const central = x === 0.5,
      bw = central ? (style === 'chapel' ? 1.53 : w * 0.137) : w * 0.084;
    const high = central
      ? style === 'chapel'
        ? 3.24
        : Math.min(6.24, w * 0.213)
      : Math.min(4.48, bw * 2.13);
    aperture(out, F, U(x), Y(0.57), bw, high, level, { d: 0.56, trim, portal: true });
    if (level >= 1) head(out, F, U(x), Y(high + 0.84), bw * 1.28, bw * 0.24, 0.75, trim, edge);
  }
  if (level >= 1) {
    for (const y of rows.slice(0, -1)) {
      for (const x of doors) {
        const wide = x === 0.5 ? w * 0.086 : w * 0.064;
        const size = style === 'chapel' ? 1.22 : Math.min(2.62, w * 0.092);
        const base = Y(y + 0.71);
        panel(out, F, U(x), base, wide, size, 0.52, darkWood);
        if (level >= 2)
          head(out, F, U(x), base + size + 0.12, wide * 1.24, wide * 0.27, 0.71, trim, edge);
      }
    }
  }
  if (style === 'jesuit') {
    for (const x of [0.185, 0.5, 0.815]) {
      const radius = x === 0.5 ? 1.11 : 0.85;
      const circle = [...Array(level < 2 ? 8 : 16).keys()].map(
        (i) => (i * 2 * Math.PI) / (level < 2 ? 8 : 16),
      );
      fan(
        out,
        'shadow',
        circle.map((a) => F.P(U(x) + radius * Math.cos(a), Y(15.93 + radius * Math.sin(a)), 0.58)),
        shade,
      );
      if (level >= 1)
        for (const [i, a] of circle.entries()) {
          const b = circle[(i + 1) % circle.length];
          const P = (angle, r) =>
            F.P(U(x) + r * Math.cos(angle), Y(15.93 + r * Math.sin(angle)), 0.64);
          quad4(
            out,
            'red',
            P(a, radius),
            P(a, radius + 0.18),
            P(b, radius + 0.18),
            P(b, radius),
            pale,
          );
        }
    }
  }
  const profileY = style === 'chapel' ? h : style === 'jesuit' ? 18.65 : h - 0.2;
  const crest =
    style === 'jesuit'
      ? 28.93
      : style === 'cathedral'
        ? 26.86
        : style === 'cajetan'
          ? 26.61
          : style === 'francis'
            ? 25.16
            : 9.88;
  const mids =
    style === 'jesuit'
      ? [0.015, 0.16, 0.3, 0.33, 0.5, 0.67, 0.7, 0.84, 0.985]
      : [0.06, 0.2, 0.31, 0.38, 0.5, 0.62, 0.69, 0.8, 0.94];
  const z =
    style === 'jesuit'
      ? [profileY, 20.73, 21.9, 26.92, crest, 26.92, 21.9, 20.73, profileY]
      : [
          profileY,
          profileY,
          profileY + (crest - profileY) * 0.16,
          crest * 0.965,
          crest,
          crest * 0.965,
          profileY + (crest - profileY) * 0.16,
          profileY,
          profileY,
        ];
  profile(
    out,
    F,
    mids.map((t, i) => [U(t), Y(z[i])]),
    Y(profileY),
    0.67,
    -0.63,
    slot,
    tint,
  );
  if (level >= 1) {
    const drop = style === 'jesuit' ? 2.43 : Math.max(0.74, (crest - profileY) * 0.415);
    aperture(out, F, U(0.5), Y(crest - drop - 0.86), Math.min(w * 0.082, 2.45), drop, level, {
      d: 0.786,
      trim,
      color: louver,
    });
    head(out, F, U(0.5), Y(crest - drop + 0.64), w * 0.27, drop * 0.49, 0.85, trim, edge);
  }
  cross(out, F, U(0.5), Y(crest - 0.065), 0.11, style === 'chapel' ? 0.86 : 1.32, trim, edge);
  if (level >= 1)
    for (const i of [2, 6])
      finial(out, F.P, U(mids[i]), Y(z[i] - 0.09), 0.15, 1.04, level, trim, edge);

  if (style === 'cathedral') {
    squareBelfry(out, mesh, F, U(0.105), 0.29, w * 0.185, 9.21, Y(8), Y(34.55), level, {
      floor: Y(22.35),
      finials: true,
    });
  } else if (style === 'chapel') {
    for (const x of [0.164, 0.836])
      squareBelfry(out, mesh, F, U(x), 0.26, w * 0.256, 1.15, Y(6.51), Y(10.47), level, {
        slot: 'lime',
        tint: ivory,
        roof: 'pitched',
      });
  } else if (style === 'cajetan') {
    for (const x of [0.104, 0.896])
      squareBelfry(out, mesh, F, U(x), 0.29, w * 0.143, 6.37, Y(17.69), Y(29.42), level, {
        floor: Y(21.49),
        finials: true,
      });
  } else if (style === 'francis') {
    for (const x of [0.105, 0.895]) {
      const c = xz(F.P(U(x), 0, -0.96)),
        r = w * 0.082;
      const base = tower(mesh, 'lime', c, r, 8, Y(19.96), Y(28.36), ivory, {
        rotation: Math.PI / 8,
      });
      tower(mesh, 'carved', c, r * 1.08, 8, Y(24.18), Y(24.56), mortar, { rotation: Math.PI / 8 });
      tower(mesh, 'carved', c, r * 1.12, 8, Y(28.13), Y(28.63), mortar, { rotation: Math.PI / 8 });
      if (level >= 1)
        for (const [i, a] of base.entries()) {
          const S = wallFace(base[(i + 1) % base.length], a);
          if (i % 2 === 0)
            aperture(out, S, S.length * 0.5, Y(25.15), 0.66, 2.44, level, {
              d: 0.061,
              color: louver,
            });
          lathe(
            out,
            'carved',
            a,
            [
              [Y(28.43), 0.18, 0.18],
              [Y(29.37), 0.045, 0.045],
              [Y(29.52), 0, 0],
            ],
            5,
            mortar,
          );
        }
    }
  }
}

function rosary(out, mesh, F, grade, level) {
  const w = F.length,
    c = w * 0.5,
    Y = (y) => grade + y;
  fbox(out, 'lime', F, -0.03, w + 0.03, Y(7.6), Y(14.8), -5.3, 0.27, render);
  openArch(out, F, Y(0.14), 6.9, Math.min(2.04, w * 0.25), 1.27, level, 'lime', render);
  for (const x of [0.024, 0.976]) {
    const u = w * x,
      d = -0.62,
      center = xz(F.P(u, 0, d)),
      r = w * 0.142;
    tower(mesh, 'lime', center, r, level === 0 ? 8 : 12, Y(-0.2), Y(7.7), render, { top: false });
    lathe(
      out,
      'dome',
      center,
      [
        [Y(7.64), r, r],
        [Y(8.04), r * 0.87, r * 0.87],
        [Y(8.82), r * 0.52, r * 0.52],
        [Y(9.19), 0, 0],
      ],
      level === 0 ? 8 : 12,
      mortar,
    );
  }
  bands(out, F, -0.04, w + 0.04, Y(10.96), 0.36, 'carved', mortar, level, 0.29);
  aperture(out, F, c, Y(7.86), 1.54, 1.65, level, { d: 0.49, color: louver });
  gableRoof(out, 'tile', xz(F.P(c, 0, -0.12)), xz(F.P(c, 0, -5.34)), w, Y(14.79), Y(15.84), clay, {
    overhang: 0.29,
    endSlot: 'lime',
    endColor: render,
  });
}

function cajetanDome(out, mesh, F, grade, level) {
  const center = xz(F.P(F.length * 0.5, 0, -24.15)),
    Y = (y) => grade + y,
    r = F.length * 0.196;
  const drum = tower(mesh, 'lime', center, r, level === 0 ? 8 : 16, Y(16.93), Y(22.16), ivory, {
    rotation: Math.PI / 8,
  });
  if (level >= 1)
    for (const [i, a] of drum.entries()) {
      if (i % 2 !== 0) continue;
      const S = wallFace(drum[(i + 1) % drum.length], a);
      aperture(out, S, S.length * 0.5, Y(17.67), Math.min(S.length * 0.49, 1.22), 3.43, level, {
        d: 0.057,
        color: louver,
      });
      if (level >= 2) pilaster(out, S, 0.13, Y(17.12), 4.94, 0.17, 0.1, 'carved', mortar, level);
    }
  const p = [
    [21.98, 1.05],
    [23.46, 1.01],
    [25.87, 0.894],
    [27.84, 0.66],
    [29.1, 0.354],
    [29.82, 0.13],
  ];
  lathe(
    out,
    'dome',
    center,
    (level === 0 ? p.filter((_, i) => i % 2 === 0 || i === 5) : p).map(([y, k]) => [
      Y(y),
      r * k,
      r * k,
    ]),
    [8, 14, 24, 32][level],
    pale,
  );
  tower(mesh, 'lime', center, 1.21, 8, Y(29.6), Y(31.48), ivory, { top: false });
  spire(out, 'dome', center, 1.31, 8, Y(31.47), 0.98, mortar);
  cross(
    out,
    wallFace(xz(F.P(F.length * 0.5 - 1, 0, -24.15)), xz(F.P(F.length * 0.5 + 1, 0, -24.15))),
    1,
    Y(32.45),
    0,
    1.22,
    'carved',
    mortar,
  );
}

export function drawOldGoaChurch(out, site, level) {
  const F = wallFace(...site.front),
    mesh = withFootprintCaps(out);
  const { style, outline, grade, foundation, eave, court } = site;
  const holes = court ? [court] : [];
  const shell = site.shell ?? [{ parts: [[outline, ...holes]], slot: 'lime' }];
  for (const { parts, slot } of shell)
    for (const [outer, ...inner] of parts) {
      extrude(
        mesh,
        slot,
        outer,
        foundation,
        grade + eave,
        slot === 'laterite' ? laterite : style === 'jesuit' ? warm : ivory,
        { holes: inner, topSlot: 'tile', topColor: style === 'rosary' ? clay : terra },
      );
      sideOpenings(out, outer, grade, eave, level, { convent: style === 'jesuit', wood: true });
    }
  for (const [outer, ...inner] of site.entryPlinth ?? [])
    extrude(mesh, 'red', outer, foundation, grade + 0.51, rust, { holes: inner });
  if (court && level >= 1)
    sideOpenings(out, court.toReversed(), grade, eave, level, { convent: true, wood: true });
  gabledSection(
    out,
    mesh,
    site,
    F,
    level,
    style === 'jesuit' ? 'laterite' : 'lime',
    style === 'jesuit' ? laterite : ivory,
  );
  for (const row of site.extras) wing(out, mesh, row, level);
  if (style === 'rosary') rosary(out, mesh, F, grade, level);
  else portalFront(out, mesh, F, grade, style, level);
  if (style === 'cajetan') cajetanDome(out, mesh, F, grade, level);
}
