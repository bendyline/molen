/** Eleven octagonal brick storeys, a brick pyramid with a green glazed bulb, and the railed square platform. */
import {
  fbox,
  quad4,
  tri,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.92, metallic: 0 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91, metallic: 0 },
  glaze: { slot: 'roof', graph: 'tile_glazed', roughness: 0.42, metallic: 0 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0.1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0 },
};
const terra = rgb('b59c81'),
  shade = rgb('a88f75'),
  blind = rgb('a58c73'),
  eave = rgb('a38a70'),
  tooth = rgb('b89f84'),
  toothSide = rgb('8f7761'),
  hollow = rgb('66543f'),
  eaveFar = rgb('927a62'),
  weather = rgb('9d8770');
const cement = rgb('a9a298'),
  cementDark = rgb('99928a'),
  marble = rgb('d2cdc6'),
  granite = rgb('b39c8c'),
  paving = rgb('b8b0a4'),
  railFar = rgb('8f897f');
const open = rgb('2f2925'),
  lattice = rgb('4a3228'),
  redDoor = rgb('7c3230'),
  iron = rgb('3a3836');
const jade = rgb('4f8a78'),
  jadeLight = rgb('619a86'),
  jadeTile = rgb('4d7d6d');
const tau = 2 * Math.PI;
const [cx, cz] = site.center;
export const measuredTowerOutline = site.outline;
const scale = (c, s) => c.map((x) => x * s);
const floor = site.plinth.surface;

// Heights of the eave edges and their corner radii, read from four open photos with fitted cameras
// (see reference-rights/open-review.md). The last wall radius is the one under the eleventh eave.
const eaves = [8.81, 14.63, 20.11, 25.05, 29.71, 33.6, 37.18, 40.65, 44.03, 47.37, 51.13];
const eaveRadii = [6.56, 6.38, 6.14, 5.94, 5.79, 5.6, 5.4, 5.24, 5.1, 4.96, 4.89];
const wallRadii = [6.2, 5.98, 5.82, 5.56, 5.4, 5.2, 5.03, 4.87, 4.72, 4.6, 4.5];
const baseRadius = 6.53;
const band = 0.62;
// Openings of the storeys: sill and crown; the eleventh storey has round windows.
const sills = [3.05, 10.22, 15.88, 20.95, 25.9, 30.24, 34.2, 37.72, 41.35, 44.75];
const crowns = [4.79, 11.82, 17.6, 22.65, 27.6, 31.96, 35.66, 39.22, 42.8, 46.15];
const halves = [0.53, 0.46, 0.4, 0.4, 0.4, 0.37, 0.36, 0.36, 0.35, 0.34];
const round = { mid: 49.62, r: 0.62 };

const point = (r, y, a) => [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
const circle = (r, y) => Array.from({ length: 8 }, (_, i) => point(r, y, (tau * (i - 0.5)) / 8));
const ringOf = (out, slot, r, y, topR, topY, color) => {
  const a = circle(r, y),
    b = circle(topR, topY);
  for (let i = 0; i < 8; i++) {
    const n = (i + 1) % 8;
    quad4(out, slot, a[i], a[n], b[n], b[i], scale(color, 0.985 + (i % 3) * 0.015));
  }
};
const cap = (out, slot, r, y, color) => {
  const a = circle(r, y);
  for (let i = 0; i < 8; i++) tri(out, slot, [cx, y, cz], a[i], a[(i + 1) % 8], color);
};
/** Frame of one tower face: u along the face, y up, d outwards; half(y) is half the face width. */
function faceFrame(l, r0, r1, bottom, top) {
  const a = (tau * l) / 8,
    sn = Math.sin(a),
    cs = Math.cos(a),
    apothem = Math.cos(Math.PI / 8),
    side = Math.sin(Math.PI / 8);
  const radius = (y) => r0 + ((r1 - r0) * (y - bottom)) / (top - bottom);
  const P = (u, y, d = 0) => {
    const r = radius(y) * apothem + d;
    return [cx + sn * r + cs * u, y, cz + cs * r - sn * u];
  };
  P.half = (y) => radius(y) * side;
  return P;
}
const patch = (out, slot, P, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), color);

/** Outline of an arched opening from the right foot over the crown to the left foot. */
function archLine(h, sill, crown, n) {
  const spring = crown - h;
  const line = [[h, sill]];
  for (let i = 0; i <= n; i++) {
    const t = (Math.PI * i) / n;
    line.push([h * Math.cos(t), spring + h * Math.sin(t)]);
  }
  line.push([-h, sill]);
  return line;
}
/** A wall face with an arched opening cut through it, with jambs, soffit, sill and back. */
function archedFace(out, P, y0, y1, hole, detail) {
  const { h, sill, crown, depth, back, slot } = hole;
  const n = detail >= 3 ? 10 : 6;
  const line = archLine(h, sill, crown, n);
  const spring = crown - h;
  for (const side of [-1, 1]) {
    const cuts = [y0, sill, spring, y1];
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = [cuts[i - 1], cuts[i]];
      const q = [P(side * h, a), P(side * P.half(a), a), P(side * P.half(b), b), P(side * h, b)];
      quad4(out, 'brick', ...(side > 0 ? q : [q[1], q[0], q[3], q[2]]), terra);
    }
  }
  patch(out, 'brick', P, -h, h, y0, sill, 0, terra);
  for (let i = 1; i <= n; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad4(out, 'brick', P(b[0], b[1]), P(a[0], a[1]), P(a[0], y1), P(b[0], y1), terra);
  }
  for (let i = 0; i < line.length; i++) {
    const a = line[i],
      b = line[(i + 1) % line.length];
    quad4(
      out,
      hole.reveal ?? 'brick',
      P(a[0], a[1]),
      P(b[0], b[1]),
      P(b[0], b[1], -depth),
      P(a[0], a[1], -depth),
      hole.jamb ?? shade,
    );
  }
  for (let i = 1; i < line.length - 1; i++)
    tri(
      out,
      slot,
      P(line[0][0], line[0][1], -depth),
      P(line[i][0], line[i][1], -depth),
      P(line[i + 1][0], line[i + 1][1], -depth),
      back,
    );
}
/** A wall face with a round window. */
function roundFace(out, P, y0, y1, detail) {
  const n = 16,
    { mid, r } = round,
    s = r + 0.22,
    depth = 0.28;
  const q = (i, k, d = 0) => P(k * Math.cos((tau * i) / n), mid + k * Math.sin((tau * i) / n), d);
  const box = (i) => {
    const c = Math.cos((tau * i) / n),
      v = Math.sin((tau * i) / n),
      m = s / Math.max(Math.abs(c), Math.abs(v));
    return P(c * m, mid + v * m);
  };
  for (const side of [-1, 1]) {
    const cuts = [y0, mid - s, mid + s, y1];
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = [cuts[i - 1], cuts[i]];
      const g = [P(side * s, a), P(side * P.half(a), a), P(side * P.half(b), b), P(side * s, b)];
      quad4(out, 'brick', ...(side > 0 ? g : [g[1], g[0], g[3], g[2]]), terra);
    }
  }
  patch(out, 'brick', P, -s, s, y0, mid - s, 0, terra);
  patch(out, 'brick', P, -s, s, mid + s, y1, 0, terra);
  for (let i = 0; i < n; i++) {
    quad4(out, 'brick', q(i, r), box(i), box(i + 1), q(i + 1, r), terra);
    quad4(out, 'brick', q(i, r), q(i + 1, r), q(i + 1, r, -depth), q(i, r, -depth), shade);
    tri(out, 'dark', P(0, mid, -depth), q(i, r, -depth), q(i + 1, r, -depth), open);
    // Moulded brick ring round the window.
    const a = r + 0.02,
      b = r + 0.15,
      d = 0.06;
    quad4(out, 'brick', q(i, a, d), q(i, b, d), q(i + 1, b, d), q(i + 1, a, d), tooth);
    quad4(out, 'brick', q(i, b, d), q(i, b), q(i + 1, b), q(i + 1, b, d), shade);
    quad4(out, 'brick', q(i, a), q(i, a, d), q(i + 1, a, d), q(i + 1, a), shade);
  }
  if (detail >= 3) grille(out, P, r * 0.98, mid - r, mid + r, depth, true);
}
/** Timber lattice of an open window; a round window clips the bars to its circle. */
function grille(out, P, h, y0, y1, depth, circular = false) {
  const F = { P };
  const mid = (y0 + y1) / 2,
    b = 0.022,
    d0 = -depth + 0.04,
    d1 = -depth + 0.1;
  for (const f of [-0.5, 0, 0.5]) {
    const u = f * h,
      reach = circular ? Math.sqrt(h * h - u * u) * 0.98 : (y1 - y0) / 2;
    fbox(out, 'dark', F, u - b, u + b, mid - reach, mid + reach, d0, d1, lattice);
  }
  const rows = circular ? 4 : 6;
  for (let i = 1; i < rows; i++) {
    const y = y0 + ((y1 - y0) * i) / rows,
      reach = circular ? Math.sqrt(Math.max(0, h * h - (y - mid) ** 2)) * 0.98 : h;
    fbox(out, 'dark', F, -reach, reach, y - b, y + b, d0 + 0.03, d1 + 0.03, lattice, {
      bottom: true,
    });
  }
}
/** The storeys open to the outside by turns to east and west, and to north and south. */
const isOpen = (index, f) =>
  index > 1 && ((index % 2 === 1 && f % 4 === 0) || (index % 2 === 0 && f % 4 === 2));

function tiles(out, P, spots, detail) {
  const s = 0.1;
  for (const [u, y] of spots) {
    if (detail >= 3) fbox(out, 'glaze', { P }, u - s, u + s, y - s, y + s, -0.02, 0.045, jadeTile, { bottom: true });
    else patch(out, 'glaze', P, u - s, u + s, y - s, y + s, 0.04, jadeTile);
  }
}
function doorway(out, P, detail) {
  const h = 0.66,
    sill = floor + 0.35,
    crown = 4.3,
    depth = 0.55,
    spring = crown - h;
  archedFace(
    out,
    P,
    floor,
    eaves[0] - band,
    { h, sill, crown, depth, back: open, slot: 'dark', jamb: granite, reveal: 'foundation' },
    detail,
  );
  // Granite surround: jamb blocks and voussoirs, a little proud of the brick.
  const F = { P },
    w = 0.36,
    d = 0.05,
    n = 9;
  for (const side of [-1, 1])
    fbox(
      out,
      'foundation',
      F,
      side < 0 ? -h - w : h,
      side < 0 ? -h : h + w,
      floor,
      spring,
      0,
      d,
      granite,
    );
  const at = (i, r, o) =>
    P(r * Math.cos((Math.PI * i) / n), spring + r * Math.sin((Math.PI * i) / n), o);
  for (let i = 0; i < n; i++) {
    const c = scale(granite, i % 2 ? 0.95 : 1.03);
    quad4(
      out,
      'foundation',
      at(i, h, d),
      at(i, h + w, d),
      at(i + 1, h + w, d),
      at(i + 1, h, d),
      c,
    );
    quad4(out, 'foundation', at(i, h + w, d), at(i, h + w), at(i + 1, h + w), at(i + 1, h + w, d), c);
    quad4(out, 'foundation', at(i, h), at(i, h, d), at(i + 1, h, d), at(i + 1, h), c);
  }
  // Red frame and the two open leaves in the depth of the arch.
  const lintel = spring - 0.12;
  fbox(out, 'metal', F, -h, h, lintel, lintel + 0.22, -depth, -depth + 0.12, redDoor, {
    bottom: true,
  });
  const board = archLine(h, lintel + 0.22, crown, 8).slice(1, -1);
  for (let i = 1; i < board.length - 1; i++) {
    const q = [board[0], board[i], board[i + 1]].map(([u, y]) => P(u, y, -depth + 0.06));
    tri(out, 'metal', ...q, redDoor);
  }
  for (const side of [-1, 1])
    fbox(
      out,
      'metal',
      F,
      side < 0 ? -h : h - 0.2,
      side < 0 ? -h + 0.2 : h,
      sill,
      lintel,
      -depth,
      -depth + 0.1,
      redDoor,
    );
  // Two granite steps up to the sill.
  fbox(out, 'foundation', F, -h - w, h + w, floor, sill - 0.17, 0, 0.72, granite);
  fbox(out, 'foundation', F, -h - w, h + w, sill - 0.17, sill, 0, 0.38, granite);
}
function storey(out, k, detail) {
  const bottom = k ? eaves[k - 1] + 0.24 : floor,
    top = eaves[k] - band,
    r0 = k ? wallRadii[k - 1] : baseRadius,
    r1 = wallRadii[k];
  if (detail < 2) {
    ringOf(out, 'brick', r0, bottom, r1, top, terra);
    for (let f = 0; f < 8; f++) {
      const P = faceFrame(f, r0, r1, bottom, top);
      if (k === 10) {
        if (detail === 0 && f % 2) continue;
        const s = round.r;
        patch(out, 'dark', P, -s * 0.85, s * 0.85, round.mid - s * 0.85, round.mid + s * 0.85, 0.05, open);
        continue;
      }
      const door = k === 0 && f === 0;
      const dark = door || isOpen(k, f);
      if (!dark && detail === 0) continue;
      const h = door ? 0.66 : halves[k],
        sill = door ? floor + 0.35 : sills[k],
        crown = door ? 4.3 : crowns[k];
      if (detail === 0) {
        patch(out, 'dark', P, -h, h, sill, crown - 0.15, 0.05, open);
        continue;
      }
      const line = archLine(h, sill, crown, 4);
      for (let i = 1; i < line.length - 1; i++)
        tri(
          out,
          dark ? 'dark' : 'brick',
          P(...line[0], 0.045),
          P(...line[i], 0.045),
          P(...line[i + 1], 0.045),
          dark ? open : scale(blind, 0.86),
        );
    }
    return;
  }
  for (let f = 0; f < 8; f++) {
    const P = faceFrame(f, r0, r1, bottom, top);
    if (k === 10) {
      roundFace(out, P, bottom, top, detail);
      tiles(out, P, [[-1.05, bottom + 0.2], [1.05, bottom + 0.2], [-1.1, top - 0.2], [1.1, top - 0.2]], detail);
      continue;
    }
    if (k === 0 && f === 0) {
      doorway(out, P, detail);
      tiles(out, P, [[-1.62, 5.55], [1.62, 5.55], [-1.65, 4], [1.65, 4]], detail);
      continue;
    }
    const h = halves[k],
      sill = sills[k],
      crown = crowns[k],
      dark = isOpen(k, f);
    archedFace(
      out,
      P,
      bottom,
      top,
      { h, sill, crown, depth: 0.3, back: dark ? open : blind, slot: dark ? 'dark' : 'brick' },
      detail,
    );
    if (dark && detail >= 3) grille(out, P, h, sill, crown - h * 0.4, 0.3);
    const s = 1.4 * (r1 / 5.9);
    tiles(
      out,
      P,
      [
        [-s, crown + 0.3],
        [s, crown + 0.3],
        [-s * 1.07, (sill + crown) / 2],
        [s * 1.07, (sill + crown) / 2],
        ...(k ? [[-0.6, bottom + 0.16], [0.6, bottom + 0.16]] : []),
      ],
      detail,
    );
  }
}
/** Three rows of brick corners, each under a projecting course, carry the edge of every eave. */
function cornice(out, k, detail) {
  const top = eaves[k],
    foot = top - band,
    r0 = wallRadii[k],
    r1 = eaveRadii[k],
    next = k === 10 ? undefined : wallRadii[k];
  if (detail < 2) {
    ringOf(out, 'brick', r0, foot, r1, top - 0.12, eaveFar);
    ringOf(out, 'brick', r1, top - 0.12, r1, top, eave);
  } else {
    const rows = 3,
      step = (r1 - r0) / rows,
      height = (band - 0.05) / rows;
    for (let j = 0; j < rows; j++) {
      const y = foot + height * j,
        shelf = y + height * 0.62,
        r = r0 + step * j,
        s = r + step;
      ringOf(out, 'brick', r, y, r, shelf, detail >= 3 ? hollow : scale(eaveFar, 0.82));
      ringOf(out, 'brick', r, shelf, s, shelf, hollow);
      ringOf(out, 'brick', s, shelf, s, y + height, eave);
      if (detail >= 3) teeth(out, r, s - 0.02, y, shelf);
    }
    ringOf(out, 'brick', r1, top - 0.05, r1, top, eave);
  }
  if (next) ringOf(out, 'brick', r1, top, next, top + 0.24, weather);
}
function teeth(out, r, s, y0, y1) {
  for (let f = 0; f < 8; f++) {
    const P = faceFrame(f, r, r, y0, y1),
      half = P.half(y0),
      n = Math.round((2 * half) / 0.21),
      w = (2 * half) / n,
      d = (s - r) * Math.cos(Math.PI / 8);
    for (let i = 0; i < n; i++) {
      const a = -half + w * i,
        m = a + w / 2,
        b = a + w;
      quad4(out, 'brick', P(a, y0), P(m, y0, d), P(m, y1, d), P(a, y1), tooth);
      quad4(out, 'brick', P(m, y0, d), P(b, y0), P(b, y1), P(m, y1, d), toothSide);
      tri(out, 'brick', P(a, y0), P(b, y0), P(m, y0, d), toothSide);
    }
  }
}
/** An iron arm at each corner of an eave with a scroll at its end and a hanging bell. */
function bells(out, k, detail) {
  const n = detail >= 3 ? 6 : 4;
  for (let i = 0; i < 8; i++) {
    const a = (tau * (i - 0.5)) / 8,
      sn = Math.sin(a),
      cs = Math.cos(a);
    const at = (r, u, y) => [cx + sn * r + cs * u, y, cz + cs * r - sn * u];
    const P = (u, y, d = 0) => at(eaveRadii[k] - 0.06 + d, u, eaves[k] - 0.08 + y + d * 0.35);
    fbox(out, 'metal', { P }, -0.025, 0.025, -0.025, 0.025, 0, 0.42, iron, { bottom: true });
    fbox(out, 'metal', { P }, -0.05, 0.05, -0.04, 0.1, 0.36, 0.52, iron, { bottom: true });
    const r = eaveRadii[k] + 0.38,
      y = eaves[k] + 0.02;
    const rim = [
      [0.02, y],
      [0.06, y - 0.1],
      [0.07, y - 0.24],
      [0.115, y - 0.36],
    ];
    const v = ([q, h], j) => at(r + q * Math.cos((tau * j) / n), q * Math.sin((tau * j) / n), h);
    for (let m = detail >= 3 ? 1 : 3; m < rim.length; m++)
      for (let j = 0; j < n; j++) {
        const up = rim[detail >= 3 ? m - 1 : 0];
        quad4(out, 'metal', v(rim[m], j), v(rim[m], j + 1), v(up, j + 1), v(up, j), iron);
      }
    for (let j = 0; j < n; j++) tri(out, 'metal', at(r, 0, y - 0.36), v(rim[3], j + 1), v(rim[3], j), iron);
  }
}
/** Brick pyramid, collar, green glazed bulb, brown knob and the thin rod. */
function crown(out, detail) {
  const start = [eaveRadii[10] - 0.04, eaves[10]];
  const collar = [
    [1.72, 58.02],
    [1.8, 58.1],
    [1.8, 58.3],
    [1.72, 58.36],
    [1.72, 58.76],
    [1.44, 58.86],
  ];
  const bulb = [
    [1.44, 58.86],
    [1.5, 59.3],
    [1.64, 59.85],
    [1.71, 60.36],
    [1.6, 60.86],
    [1.32, 61.37],
    [0.9, 61.95],
    [0.54, 62.42],
    [0.36, 62.72],
  ];
  const knob = [
    [0.36, 62.72],
    [0.46, 63.12],
    [0.46, 63.26],
    [0.22, 63.6],
  ];
  ringOf(out, 'brick', eaveRadii[10], eaves[10], ...start, weather);
  ringOf(out, 'brick', ...start, ...collar[0], terra);
  const pick = (rows, keep) => (detail >= 2 ? rows : keep.map((i) => rows[i]));
  const run = (slot, rows, colors) => {
    for (let i = 1; i < rows.length; i++)
      ringOf(out, slot, ...rows[i - 1], ...rows[i], colors[i % colors.length]);
  };
  run('brick', pick(collar, [0, 1, 4, 5]), [shade, tooth]);
  run('glaze', pick(bulb, detail ? [0, 2, 3, 5, 8] : [0, 3, 5, 8]), [jade, jadeLight]);
  run('brick', pick(knob, [0, 1, 3]), [shade]);
  cap(out, 'brick', 0.22, 63.6, shade);
  const P = (u, y, d = 0) => [cx + u, y, cz + d];
  const rod = (h, y0, y1) =>
    fbox(out, 'metal', { P }, -h, h, y0, y1, -h, h, iron, { bottom: h > 0.03 });
  rod(0.025, 63.58, 64.5);
  if (detail >= 2) for (const y of [63.82, 64.06]) rod(0.06, y, y + 0.11);
  if (detail >= 2)
    for (let f = 0; f < 8; f++) {
      const F = faceFrame(f, start[0], collar[0][0], start[1], collar[0][1]);
      tiles(out, F, [[-1.1, 52.4], [1.1, 52.4], [-0.85, 54.2], [0.85, 54.2], [0, 55.9]], 2);
    }
}

const sideFrame = (n, half) => {
  const [x, z] = site.plinth.center;
  const [dx, dz] = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ][n];
  return (u, y, d = 0) => [x + dx * (half + d) + dz * u, y, z + dz * (half + d) - dx * u];
};
/** The square platform with its rendered wall, stone balustrade and the marble-edged east stair. */
function platform(out, detail) {
  const half = site.plinth.size / 2,
    foot = site.plinth.foot,
    stairs = site.staircase,
    gap = stairs.width / 2,
    railTop = site.plinth.rail;
  for (let n = 0; n < 4; n++) {
    const P = sideFrame(n, half),
      F = { P };
    patch(out, 'foundation', P, -half, half, foot, floor - 0.12, 0, cement);
    if (detail >= 2) {
      fbox(out, 'foundation', F, -half - 0.05, half + 0.05, floor - 0.12, floor, -0.5, 0.05, paving, {
        bottom: true,
      });
    } else patch(out, 'foundation', P, -half, half, floor - 0.12, floor, 0, paving);
    // The stair opens the balustrade on the east side (n = 0).
    const runs = n ? [[-half + 0.2, half - 0.2]] : [[-half + 0.2, -gap - 0.42], [gap + 0.42, half - 0.2]];
    for (const [a, b] of runs) balustrade(out, F, a, b, railTop, detail);
    const post = (u) => {
      if (detail === 0) return;
      const box = (h, y0, y1, c) =>
        fbox(out, 'foundation', F, u - h, u + h, y0, y1, -0.2 - h, -0.2 + h, c, { bottom: true });
      box(0.21, floor, railTop + 0.02, cement);
      if (detail < 2) return;
      box(0.29, railTop + 0.02, railTop + 0.12, cementDark);
      box(0.23, railTop + 0.12, railTop + 0.2, cement);
      box(0.15, railTop + 0.2, railTop + 0.28, cement);
    };
    post(-half + 0.2);
    const bays = n ? [-half / 2, 0, half / 2] : [-gap - 0.21, gap + 0.21, -half / 2 - 1, half / 2 + 1];
    for (const u of bays) post(u);
  }
  const Q = sideFrame(0, half);
  const inner = half - (detail >= 2 ? 0.5 : 0);
  const [px, pz] = site.plinth.center;
  quad4(
    out,
    'foundation',
    [px - inner, floor, pz + inner],
    [px + inner, floor, pz + inner],
    [px + inner, floor, pz - inner],
    [px - inner, floor, pz - inner],
    paving,
  );
  // Stair: equal risers from the platform down to the court.
  const count = detail >= 1 ? stairs.count : 3,
    low = stairs.floor,
    rise = (floor - low) / count,
    tread = stairs.depth / count;
  for (let i = 0; i < count - 1 + (detail ? 0 : 1); i++) {
    const y = floor - rise * (i + 1),
      d0 = tread * i,
      d1 = tread * (i + 1);
    patch(out, 'foundation', Q, -gap, gap, i === count - 2 && detail ? foot : y - rise, y, d1, cement);
    quad4(out, 'foundation', Q(-gap, y, d1), Q(gap, y, d1), Q(gap, y, d0), Q(-gap, y, d0), marble);
  }
  // Sloping marble cheeks on brick walls.
  const w = 0.36,
    y0 = floor + 0.02,
    y1 = low + 0.06,
    end = stairs.depth + 0.12;
  for (const side of [-1, 1]) {
    const a = side < 0 ? -gap - w : gap,
      b = a + w;
    quad4(out, 'foundation', Q(a, y1, end), Q(b, y1, end), Q(b, y0), Q(a, y0), marble);
    quad4(out, 'foundation', Q(a, foot, end), Q(b, foot, end), Q(b, y1, end), Q(a, y1, end), marble);
    quad4(out, 'foundation', Q(b, foot, end), Q(b, foot), Q(b, y0), Q(b, y1, end), cement);
    quad4(out, 'foundation', Q(a, foot), Q(a, foot, end), Q(a, y1, end), Q(a, y0), cement);
  }
}
function balustrade(out, F, a, b, top, detail) {
  const solid = (y0, y1, d0, d1, color) =>
    fbox(out, 'foundation', F, a, b, y0, y1, d0, d1, color, { bottom: true });
  if (detail < 2) {
    const P = F.P;
    patch(out, 'foundation', P, a, b, floor, top, -0.08, railFar);
    quad4(out, 'foundation', P(b, floor, -0.32), P(a, floor, -0.32), P(a, top, -0.32), P(b, top, -0.32), railFar);
    quad4(out, 'foundation', P(a, top, -0.08), P(b, top, -0.08), P(b, top, -0.32), P(a, top, -0.32), railFar);
    return;
  }
  solid(top - 0.12, top, -0.36, -0.04, cement);
  solid(top - 0.26, top - 0.12, -0.31, -0.09, cementDark);
  solid(floor, floor + 0.06, -0.32, -0.08, cement);
  const pitch = detail >= 3 ? 0.42 : 0.84,
    n = Math.round((b - a) / pitch),
    y0 = floor + 0.06,
    y1 = top - 0.26,
    h = y1 - y0;
  const parts =
    detail >= 3
      ? [
          [0.12, 0, 0.1],
          [0.075, 0.1, 0.42],
          [0.13, 0.42, 0.56],
          [0.075, 0.56, 0.86],
          [0.12, 0.86, 1],
        ]
      : [[0.17, 0, 1]];
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    for (const [w, s, e] of parts) {
      const at = [y0 + h * s, y0 + h * e],
        t = Math.min(w, 0.1);
      const P = F.P,
        corner = [
          [u - w, -0.2 + t],
          [u + w, -0.2 + t],
          [u + w, -0.2 - t],
          [u - w, -0.2 - t],
        ];
      const c = scale(cementDark, i % 2 ? 0.97 : 1.03);
      for (let j = 0; j < 4; j++) {
        const [p, q] = [corner[j], corner[(j + 1) % 4]];
        quad4(out, 'foundation', P(p[0], at[0], p[1]), P(q[0], at[0], q[1]), P(q[0], at[1], q[1]), P(p[0], at[1], p[1]), c);
      }
      if (w > 0.1) {
        const lid = (y, order) =>
          quad4(out, 'foundation', ...order.map((j) => P(corner[j][0], y, corner[j][1])), c);
        if (s > 0) lid(at[0], [3, 2, 1, 0]);
        if (e < 1) lid(at[1], [0, 1, 2, 3]);
      }
    }
  }
}
function pagoda(out, detail) {
  platform(out, detail);
  for (let k = 0; k < eaves.length; k++) {
    storey(out, k, detail);
    cornice(out, k, detail);
    if (detail >= 2) bells(out, k, detail);
  }
  crown(out, detail);
}
export const buildSkyline = (out) => pagoda(out, 0);
export const buildDistrict = (out) => pagoda(out, 1);
export const buildStreet = (out) => pagoda(out, 2);
export const buildCloseup = (out) => pagoda(out, 3);
