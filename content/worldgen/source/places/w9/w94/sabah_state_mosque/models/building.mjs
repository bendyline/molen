/**
 * Sabah State Mosque, Kota Kinabalu (1977, Architects Team 3 led by Baharuddin Abu Kassim), with the state mausoleum on
 * its west side: a long six-sided hall under a dark sloping fascia, sixteen tapering pylons with gold domes standing
 * through its edge, a great tiled dome on six curved shells over the west half and a fluted minaret over the east half.
 *
 * Frame (footprint.json): origin in the middle of the hall's hexagon, +Z to the south-south-west (the side with the
 * drive-in porch), +X to the east-south-east. The plan follows the mapped hexagons; the axes and heights come from camera
 * positions solved on seven photographs against that plan. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, TAU, UP, block, face, faces, flat, lid, mix, mould, ngon, offset, outOf, pick, range, rod, stairs, stud, stud2, turn } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  shell: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.85 },
  fascia: { slot: 'roof', graph: 'concrete_plain', roughness: 0.75 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  tile: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.1 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.65 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  frame: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};
const WALL = rgb('b9cace'),
  SHELL = rgb('c0d0d3'),
  INNER = rgb('a6b7bb'),
  PALE = rgb('d3dcdd'),
  FASCIA = rgb('5f6a6a'),
  SOFFIT = rgb('b3a994'),
  DECK = rgb('9fa6a8'),
  BAND = rgb('c3b099'),
  GREY = rgb('b3b6b8'),
  GREY2 = rgb('a9adb0'),
  SEAM = rgb('62676a'),
  GILT = rgb('d3b078'),
  GOLD = rgb('d6b67c'),
  LEAF = rgb('b9ac84'),
  DARK = rgb('22282c'),
  BRONZE = rgb('4d4540'),
  SPANDREL = rgb('5a524c'),
  RIM = rgb('2b3336'),
  LOUVRE = rgb('c5cccb'),
  GREEN = rgb('6d8f88'),
  LINK = rgb('b9b3a3'),
  COLUMN = rgb('a3adb1'),
  TOMB = rgb('bccbcb'),
  TEAL = rgb('4fa3a8'),
  SEA = rgb('4b7c79'),
  STEP = rgb('b8b5ae');

const HALL = [[48, 0], [32.4, 26.6], [-32.4, 26.6], [-48, 0], [-32.4, -26.6], [32.4, -26.6]],
  DOME = [-17.35, 0],
  TOWER = [30.2, 0],
  FOOT = -1.6;
/** A flat floor or ceiling over a ring. */
const plate = (out, slot, ring, y, dir, color) => face(out, slot, ring.map(([x, z]) => [x, y, z]), dir, color);
/** A crescent on a thin mast; the plane of the crescent holds the x axis. */
function crescent(out, [x, z], y, tip, R, d, color = GOLD) {
  if (d < 2) return;
  const c = tip - R,
    k = d === 3 ? 12 : 6,
    F = facade([x, z], [1, 0]);
  rod(out, 'gold', [x, y - 0.05, z], [x, c - R, z], 0.05, 0.03, color);
  const at = (q, o, i) => { const a = Math.PI * 0.75 + (i / k) * Math.PI * 1.5; return [q * Math.cos(a), c + o + q * Math.sin(a)]; };
  const A = range(k + 1).map((i) => at(R, 0, i)),
    I = range(k + 1).map((i) => (i === 0 || i === k ? A[i] : at(R * 0.76, R * 0.2, i)));
  for (const i of range(k)) for (const s of SIDES) face(out, 'gold', [A[i], A[i + 1], ...(i + 1 === k ? [] : [I[i + 1]]), ...(i ? [I[i]] : [])].map(([u, v]) => F.P(u, v, s * 0.03)), outOf(F, s), color);
}

// ------------------------------------------------------------------------------------------------ pylons

/** Radius of a pylon over its height, and the gold dome on it. */
const PYLON = [[FOOT, 3.88], [0, 3.72], [3.5, 3.36], [6.3, 2.98], [7.75, 2.79], [9.05, 2.63], [10.9, 2.42], [12.1, 2.26], [12.62, 2.16]];
const BULB = [[12.9, 1.44], [13.05, 1.66], [13.35, 1.83], [13.65, 1.87], [13.95, 1.8], [14.3, 1.56], [14.65, 1.2], [15, 0.72], [15.25, 0.34], [15.42, 0.06]];
function pylon(out, [x, z], [nx, nz], d) {
  const n = pick(d, 4, 7, 14, 32),
    o = { capTop: false, rotation: Math.atan2(nz, nx) + Math.PI / n };
  const cut = (line, keep) => line.filter((_, i) => keep.includes(i));
  if (!d) {
    turn(out, 'wall', [x, z], cut(PYLON, [1, 8]), n, WALL, o);
    turn(out, 'gold', [x, z], [[12.62, 2.16], [13.65, 1.95], [15.42, 0]], n, GOLD, o);
    return;
  }
  turn(out, 'wall', [x, z], cut(PYLON, d === 3 ? [0, 1, 2, 3, 4] : d === 2 ? [0, 2, 4] : [1, 4]), n, WALL, o);
  turn(out, 'trim', [x, z], [[7.75, 2.79], [9.05, 2.63]], n, BAND, o);
  turn(out, 'wall', [x, z], cut(PYLON, d === 3 ? [5, 6, 7, 8] : [5, 8]), n, WALL, { ...o, capTop: true });
  if (d > 1) turn(out, 'fascia', [x, z], [[12.6, 1.55], [12.95, 1.5]], n, RIM, o);
  turn(out, 'gold', [x, z], cut(BULB, d === 3 ? range(10) : d === 2 ? [0, 2, 4, 6, 9] : [0, 3, 6, 9]), pick(d, 4, 7, 16, 32), GOLD, o);
  crescent(out, [x, z], 15.35, 16.5, 0.24, d);
  // Two small horns stand on the inner half of the top, beside the dome.
  if (d > 1)
    for (const s of SIDES) {
      const F = facade([x + -nz * s * 1.86, z + nx * s * 1.86], [-nx, -nz]),
        p = [[0.1, 12.45], [1.5, 12.45], [1.42, 13.25], [1.12, 13.25], [0.95, 12.95], [0.6, 12.72], [0.1, 12.62]];
      for (const k of SIDES) for (const part of d === 3 ? [[0, 1, 5, 6], [1, 2, 3, 4], [1, 4, 5]] : [[0, 1, 4, 6], [1, 2, 3, 4]]) face(out, 'wall', part.map((i) => F.P(...p[i], k * 0.14)), outOf(F, k), WALL);
      quad4(out, 'wall', F.P(p[1][0], p[1][1], 0.14), F.P(p[1][0], p[1][1], -0.14), F.P(p[2][0], p[2][1], -0.14), F.P(p[2][0], p[2][1], 0.14), WALL);
      for (const i of [2, 3, 4, 5]) face(out, 'wall', [F.P(...p[i], 0.14), F.P(...p[i], -0.14), F.P(...p[i + 1], -0.14), F.P(...p[i + 1], 0.14)], UP, WALL);
    }
}

// ------------------------------------------------------------------------------------------------ the great dome

const SKIN = [[23.7, 9.98], [25.5, 10.38], [27, 10.6], [28.4, 10.65], [30.2, 10.3], [32.5, 9.18], [34.9, 7.35], [36.1, 6.05], [37.25, 4.65], [38.5, 2.8], [39.6, 0.95]];
/** The dome's radius at a height, on a smooth line through the measured points. */
function radius(y) {
  const n = SKIN.length;
  let i = 0;
  while (i < n - 2 && y > SKIN[i + 1][0]) i++;
  const slope = (j) => (j === 0 ? (SKIN[1][1] - SKIN[0][1]) / (SKIN[1][0] - SKIN[0][0]) : j === n - 1 ? (SKIN[j][1] - SKIN[j - 1][1]) / (SKIN[j][0] - SKIN[j - 1][0]) : (SKIN[j + 1][1] - SKIN[j - 1][1]) / (SKIN[j + 1][0] - SKIN[j - 1][0]));
  const [a, p] = SKIN[i],
    [b, q] = SKIN[i + 1],
    h = b - a,
    t = Math.min(1, Math.max(0, (y - a) / h)),
    t2 = t * t,
    t3 = t2 * t;
  return p * (2 * t3 - 3 * t2 + 1) + slope(i) * h * (t3 - 2 * t2 + t) + q * (3 * t2 - 2 * t3) + slope(i + 1) * h * (t3 - t2);
}
/** Rows of hexagons, 72 round: heights of the row lines, a third of a row apart. The tiles shrink with the dome. */
const AROUND = 72,
  LINES = (() => {
    const list = [23.72];
    let y = 23.72;
    while (y < 39.3 && list.length < 160) {
      const step = ((TAU * radius(y)) / AROUND) * 0.866 / 3,
        k = (radius(y + 0.02) - radius(y - 0.02)) / 0.04;
      y += step / Math.sqrt(1 + k * k);
      list.push(y);
    }
    return list;
  })(),
  FIRST = 2;
/** Point on the dome at column c and row line l, h metres off its skin. */
const on = (c, l, h) => {
  const i = Math.max(0, Math.min(LINES.length - 1.001, l)),
    j = Math.floor(i),
    y = mix(LINES[j], LINES[j + 1], i - j),
    r = radius(y),
    k = (radius(y + 0.05) - radius(y - 0.05)) / 0.1,
    m = Math.sqrt(1 + k * k),
    a = -Math.PI / 2 + (c / AROUND) * TAU,
    q = r + h / m;
  return [DOME[0] + q * Math.cos(a), y - (h * k) / m, DOME[1] + q * Math.sin(a)];
};
/** Is the tile at column c of row j gold? Five zigzags of five rows with one grey row between, 18 points round. */
function gilt(c, j) {
  const t = (j - 2) % 6;
  if (j < 2 || t > 4 || j > 30) return false;
  const away = Math.abs(((((c + 2) % 4) + 4) % 4) - 2);
  return Math.abs(away - (4 - t) / 2) < 0.01;
}
function greatDome(out, d) {
  const n = pick(d, 8, 20, 36, 48),
    top = 39.6;
  const heights = pick(d, [23.7, 27.6, 31.5, 35.2, 39.6], [23.7, 26, 28.4, 31, 33.8, 36.4, 39.6], [23.7, 25, 26.6, 28.2, 29.8, 31.4, 33, 34.5, 36, 37.3, 38.5, 39.6], [23.7, 25, 26.6, 28.2, 29.8, 31.4, 33, 34.5, 36, 37.3, 38.5, 39.6]);
  turn(out, 'tile', DOME, heights.map((y) => [y, radius(y) - (d === 3 ? 0.05 : 0)]), n, d === 3 ? SEAM : d ? GREY : rgb('b7b0a0'), { capTop: false, rotation: Math.PI / n });
  if (d === 1)
    for (const b of [0, 1, 2, 3]) {
      const low = FIRST + 3 * (2 + 6 * b),
        high = low + 12;
      for (const i of range(18)) for (const s of SIDES) {
        const c = i * 4,
          e = c + s * 2;
        face(out, 'tile', [on(c, high - 1.6, 0.14), on(c, high + 1.6, 0.14), on(e, low + 1.6, 0.14), on(e, low - 1.6, 0.14)], [Math.cos(-Math.PI / 2 + (c / AROUND) * TAU), 0.2, Math.sin(-Math.PI / 2 + (c / AROUND) * TAU)], GILT);
      }
    }
  if (d > 1) {
    const rows = Math.floor((LINES.length - FIRST - 4) / 3),
      k = d === 3 ? 0.94 : 1,
      h = d === 3 ? 0.03 : 0.06;
    for (const j of range(rows + 1))
      for (const i of range(AROUND)) {
        const c = i + (j % 2) * 0.5,
          gold = gilt(c, j);
        if (d === 2 && !gold) continue;
        const l = FIRST + j * 3,
          P = (a, b) => on(c + a * k, l + b * k, h),
          color = gold ? GILT : (i * 7 + j * 5) % 9 < 2 ? GREY2 : GREY,
          A = P(0, 2), B = P(-0.5, 1), C = P(-0.5, -1), D = P(0, -2), E = P(0.5, -1), F = P(0.5, 1);
        quad4(out, 'tile', B, F, E, C, color);
        tri(out, 'tile', A, F, B, color);
        tri(out, 'tile', C, E, D, color);
      }
  }
  // Gold cap, mast and crescent.
  turn(out, 'gold', DOME, d > 1 ? [[top - 0.2, 1.05], [top + 0.1, 0.72], [40.3, 0.4], [40.85, 0.22]] : [[top - 0.1, 1], [40.85, 0.15]], pick(d, 4, 6, 12, 20), GILT, { capTop: true });
  if (d) rod(out, 'gold', [DOME[0], 40.8, DOME[1]], [DOME[0], 42.7, DOME[1]], 0.09, 0.06, GILT);
  crescent(out, DOME, 42.6, 43.55, 0.36, d, GILT);
}
/** The ring of slats and the white ring with gold stripes under the dome, and the dark glazed cone below them. */
function drum(out, d) {
  const n = pick(d, 10, 20, 36, 72),
    o = { capTop: false, rotation: Math.PI / n };
  if (!d) {
    turn(out, 'shell', DOME, [[11.1, 13.2], [20, 9.3]], n, DARK, o);
    turn(out, 'shell', DOME, [[20, 9.3], [23.75, 9.8]], n, PALE, o);
    return;
  }
  turn(out, d ? 'glass' : 'shell', DOME, [[21.6, 9.6], [23.75, 9.72]], n, DARK, o);
  turn(out, 'shell', DOME, d > 1 ? [[20, 9.3], [20.35, 9.52], [21.75, 9.92], [21.8, 9.5]] : [[20, 9.35], [21.75, 9.92]], n, PALE, o);
  plate(out, 'trim', ngon(DOME, 9.3, n, Math.PI / n).map((p) => p), 20, DOWN, INNER);
  turn(out, 'glass', DOME, [[11.1, 13.2], [20.02, 9.2]], pick(d, 12, 18, 24, 48), DARK, { capTop: false, rotation: 0 });
  if (d > 1)
    for (const i of range(72)) {
      const a = ((i + 0.5) / 72) * TAU,
        F = facade([DOME[0], DOME[1]], [-Math.sin(a), Math.cos(a)]),
        w = 0.15,
        K = F.normal[0] * Math.cos(a) + F.normal[1] * Math.sin(a) > 0 ? 1 : -1;
      const G = K > 0 ? F : facade([DOME[0], DOME[1]], [Math.sin(a), -Math.cos(a)]);
      if (d === 3) {
        stud(out, 'shell', G, -w, w, 21.75, 23.55, 9.5, 10.12, SHELL, { bottom: true });
        face(out, 'shell', [G.P(-w, 21.75, 10.12), G.P(w, 21.75, 10.12), G.P(w, 21.35, 9.86), G.P(-w, 21.35, 9.86)], outOf(G), SHELL);
      } else {
        flat(out, 'shell', G, -w, w, 21.6, 23.6, 10.05, SHELL);
      }
      quad4(out, 'gold', G.P(-0.13, 20.36, 9.56), G.P(0.13, 20.36, 9.56), G.P(0.13, 21.5, 9.9), G.P(-0.13, 21.5, 9.9), LEAF);
    }
}
/** One of the six concave shells that carry the dome: two horns, a trough between them that touches the ring, open sides. */
function shell(out, k, d) {
  const a = -Math.PI / 2 + (k / 6) * TAU,
    F = facade([DOME[0], DOME[1]], [-Math.sin(a), Math.cos(a)]),
    G = F.normal[0] * Math.cos(a) + F.normal[1] * Math.sin(a) > 0 ? F : facade([DOME[0], DOME[1]], [Math.sin(a), -Math.cos(a)]);
  const open = k === 4 || k === 5, // the two west shells show under the roof
    low = open ? 4.9 : 11.15,
    apothem = (y) => 12.4 + ((21.9 - y) * 2) / 10.3,
    half = (y) => 4.45 + ((21.9 - y) * 0.85) / 10.3,
    rim = (u) => 19.55 + 2.35 * Math.pow(Math.max(0, Math.abs(u) - 0.3) / 0.7, 1.7),
    scoop = (y) => 2.95 * Math.pow(Math.min(1, Math.max(0, (y - 12.2) / 7.35)), 1.5);
  const nu = pick(d, 2, 4, 8, 20),
    nv = pick(d, 1, 3, 5, 10),
    U = range(nu + 1).map((i) => { const t = -1 + (2 * i) / nu; return d > 1 ? Math.sign(t) * Math.pow(Math.abs(t), 0.85) : t; });
  const at = (u, v) => {
    const y = mix(11.15, rim(u), v);
    return G.P(u * half(y), y, apothem(y) - scoop(y) * Math.pow(1 - u * u, 0.9));
  };
  for (const i of range(nu)) for (const j of range(nv)) quad4(out, 'shell', at(U[i], j / nv), at(U[i + 1], j / nv), at(U[i + 1], (j + 1) / nv), at(U[i], (j + 1) / nv), SHELL);
  if (open) quad4(out, 'shell', G.P(-half(low), low, apothem(low)), G.P(half(low), low, apothem(low)), G.P(half(11.15), 11.15, apothem(11.15)), G.P(-half(11.15), 11.15, apothem(11.15)), SHELL);
  // The sides run in along the middle of the gap to the glazed cone; their top edge drops from the horn to the ring.
  const g = [G.normal[0], G.normal[1]],
    m = pick(d, 1, 2, 4, 8);
  for (const s of SIDES) {
    const t = [G.along[0] * s, G.along[1] * s],
      c = [g[0] * 0.866 + t[0] * 0.5, g[1] * 0.866 + t[1] * 0.5], // direction of the gap
      e = [t[0] * 0.866 - g[0] * 0.5, t[1] * 0.866 - g[1] * 0.5];
    const edge = (y) => { const [x, , z] = G.P(s * half(y), y, apothem(y)); return [x, z]; };
    const inner = (y) => { const [x, z] = edge(y), q = (x - DOME[0]) * c[0] + (z - DOME[1]) * c[1], r = Math.max(8.6, 13 - ((y - 11.1) * 4) / 8.9); return [x - c[0] * (q - r), z - c[1] * (q - r)]; };
    const ys = [low, ...(open ? [11.15] : []), ...range(m).map((i) => mix(11.15, 19.55, (i + 1) / m))];
    for (const i of range(ys.length - 1)) {
      const [y, Y] = [ys[i], ys[i + 1]],
        [p, q, r, w] = [edge(y), inner(y), inner(Y), edge(Y)];
      // Over the trough the side shows from within as well.
      for (const f of Y > 15 ? SIDES : [1]) face(out, 'shell', [[p[0], y, p[1]], [q[0], y, q[1]], [r[0], Y, r[1]], [w[0], Y, w[1]]], [e[0] * f, 0, e[1] * f], SHELL);
    }
    // the horn above the trough
    const h = pick(d, 1, 2, 4, 8),
      tip = 21.9,
      A = edge(19.55),
      B = edge(tip),
      I = inner(19.55);
    const top = range(h + 1).map((i) => { const v = i / h, y = mix(19.55, tip, Math.pow(1 - v, 1.9)); return [[mix(B[0], I[0], v), y, mix(B[1], I[1], v)], [mix(A[0], I[0], v), 19.55, mix(A[1], I[1], v)]]; });
    for (const i of range(h)) for (const k of SIDES) face(out, 'shell', i + 1 === h ? [top[i][1], top[i + 1][0], top[i][0]] : [top[i][1], top[i + 1][1], top[i + 1][0], top[i][0]], [e[0] * k, 0, e[1] * k], SHELL);
  }
  // Glazing bars and the slim post in the gap beside this shell.
  if (d > 1) {
    const b = a + TAU / 12,
      H0 = facade([DOME[0], DOME[1]], [-Math.sin(b), Math.cos(b)]),
      H = H0.normal[0] * Math.cos(b) + H0.normal[1] * Math.sin(b) > 0 ? H0 : facade([DOME[0], DOME[1]], [Math.sin(b), -Math.cos(b)]);
    const cone = (y) => 13.2 - ((y - 11.1) * 4) / 8.92,
      bar = (u, w, p, slot, color) => face(out, slot, [H.P(u - w, 11.1, cone(11.1) + p), H.P(u + w, 11.1, cone(11.1) + p), H.P(u + w, 19.9, cone(19.9) + p), H.P(u - w, 19.9, cone(19.9) + p)], outOf(H), color);
    for (const s of SIDES) for (const u of d === 3 ? [0.75, 1.35, 1.95] : [1.2]) bar(s * u, 0.04, 0.07, 'frame', BRONZE);
    if (d === 3) for (const y of [13.2, 15.3, 17.4]) stud(out, 'frame', H, -2.4, 2.4, y - 0.04, y + 0.04, cone(y) - 0.3, cone(y) + 0.05, BRONZE);
    const q = (y) => cone(y) + 0.5;
    for (const [u0, u1, dir] of [[-0.24, 0.24, null], [-0.24, -0.24, -1], [0.24, 0.24, 1]]) {
      const pts = dir === null ? [H.P(u0, 11.1, q(11.1)), H.P(u1, 11.1, q(11.1)), H.P(u1, 19.4, q(19.4)), H.P(u0, 19.4, q(19.4))] : [H.P(u0, 11.1, q(11.1)), H.P(u0, 11.1, cone(11.1) - 0.2), H.P(u0, 19.4, cone(19.4) - 0.2), H.P(u0, 19.4, q(19.4))];
      face(out, 'shell', pts, dir === null ? outOf(H) : [H.along[0] * dir, 0, H.along[1] * dir], SHELL);
    }
    face(out, 'shell', [H.P(-0.24, 19.4, q(19.4)), H.P(0.24, 19.4, q(19.4)), H.P(0.24, 19.75, cone(19.75)), H.P(-0.24, 19.75, cone(19.75))], UP, SHELL);
  }
}

// ------------------------------------------------------------------------------------------------ the minaret

function minaret(out, d) {
  const n = pick(d, 5, 9, 18, 36),
    o = { capTop: false, rotation: Math.PI / n };
  // storeys: foot, shaft radius below and above, spring of the flare, rim (y, r), dark gap, disc (r, y), top.
  const list = [
    { y: 14, r: 1.72, R: 1.68, flare: 24.3, rim: [27.55, 3.45], disc: 3.78, at: 28.55, top: 29.75 },
    { y: 29.7, r: 1.68, R: 1.64, flare: 34.4, rim: [36.75, 3.15], disc: 3.48, at: 37.6, top: 38.65 },
    { y: 38.6, r: 1.6, R: 1.55, flare: 43.2, rim: [45.3, 2.8], disc: 3.12, at: 46.05, top: 46.95 },
  ];
  const ribs = (y, Y, r0, r1, turnY = 0) => {
    for (const i of range(18)) {
      const a = ((i + 0.5) / 18) * TAU,
        c = [Math.cos(a), Math.sin(a)],
        t = [-c[1], c[0]],
        w = 0.13;
      const p = (r, s, q) => [TOWER[0] + c[0] * r + t[0] * s * w, q, TOWER[1] + c[1] * r + t[1] * s * w];
      face(out, 'shell', [p(r0, -1, y), p(r0, 1, y), p(r1, 1, Y), p(r1, -1, Y)], [c[0], -0.1, c[1]], SHELL);
      if (d === 3) for (const s of SIDES) face(out, 'shell', [p(r0, s, y), p(r0 - 0.3, s, y), p(Math.max(r1 - 0.3 - turnY, 1.2), s, Y), p(r1, s, Y)], [t[0] * s, 0, t[1] * s], SHELL);
    }
  };
  const core = d > 1 ? 0.24 : 0;
  for (const [i, s] of list.entries()) {
    turn(out, 'shell', TOWER, [[s.y, s.r - core], [s.flare, s.R - core]], n, d > 1 ? INNER : SHELL, o);
    if (d > 1) ribs(s.y, s.flare, s.r, s.R);
    if (d > 1) {
      turn(out, 'shell', TOWER, [[s.flare, s.R - core], [s.flare + 1.1, s.R - core], [s.rim[0], s.rim[1] - 0.22]], n, INNER, o);
      ribs(s.flare, s.rim[0], s.R, s.rim[1], 0.6);
      turn(out, 'shell', TOWER, [[s.rim[0] - 0.04, s.rim[1] - 0.25], [s.rim[0], s.rim[1] + 0.04], [s.rim[0] + 0.4, s.rim[1] + 0.08], [s.rim[0] + 0.42, s.rim[1] - 0.2]], n, SHELL, o);
      turn(out, 'frame', TOWER, [[s.rim[0] + 0.4, s.rim[1] - 0.12], [s.at - 0.08, s.disc - 0.12]], n, RIM, o);
      turn(out, 'shell', TOWER, [[s.at - 0.1, s.disc - 0.14], [s.at, s.disc], [s.at + 0.12, s.disc - 0.02], [mix(s.at, s.top, 0.55), s.disc - 0.55], [mix(s.at, s.top, 0.85), mix(s.disc, 1.7, 0.7)], [s.top, 1.5]], n, PALE, o);
    } else if (!d) {
      turn(out, 'shell', TOWER, [[s.flare, s.R], [s.at, s.disc]], n, INNER, o);
      turn(out, 'shell', TOWER, [[s.at, s.disc], [s.top, 1.5]], n, PALE, o);
    } else {
      turn(out, 'shell', TOWER, [[s.flare, s.R], [s.rim[0], s.rim[1]]], n, WALL, o);
      turn(out, 'frame', TOWER, [[s.rim[0], s.rim[1]], [s.at, s.disc]], n, RIM, o);
      turn(out, 'shell', TOWER, [[s.at, s.disc], [s.top, 1.5]], n, PALE, o);
    }
    // Slit windows between the ribs.
    if (d > 1)
      for (const y of i ? [[mix(s.y, s.flare, 0.28), 2], [s.flare - 0.7, 1.9]] : [[19.3, 2.2], [22.8, 2.2], [24.6, 1.5], [16, 1.8]])
        for (const k of range(18).filter((q) => q % 3 !== 2)) {
          const a = (k / 18) * TAU,
            F0 = facade(TOWER, [-Math.sin(a), Math.cos(a)]),
            F = F0.normal[0] * Math.cos(a) + F0.normal[1] * Math.sin(a) > 0 ? F0 : facade(TOWER, [Math.sin(a), -Math.cos(a)]);
          flat(out, 'glass', F, -0.13, 0.13, y[0], y[0] + y[1], s.r - core + 0.03, DARK);
        }
  }
  turn(out, 'shell', TOWER, [[46.9, 1.5 - core], [49.5, 1.52 - core]], n, d > 1 ? INNER : SHELL, o);
  if (d > 1) ribs(46.9, 49.5, 1.5, 1.56);
  turn(out, 'gold', TOWER, d > 1 ? [[49.4, 1.5], [49.45, 1.72], [49.75, 1.72], [49.85, 1.58], [54, 1.12], [58.5, 0.55], [62.6, 0.1]] : [[49.4, 1.7], [62.6, 0]], pick(d, 5, 9, 20, 36), GOLD, { capTop: false });
  if (d) rod(out, 'gold', [TOWER[0], 62.4, 0], [TOWER[0], 65.7, 0], 0.09, 0.05, PALE);
  crescent(out, TOWER, 65.5, 66.9, 0.5, d, PALE);
}
/** The louvred lantern under the minaret, with its green glass roof and the wedge that runs down to the deck. */
function lantern(out, d) {
  const ring = [[39.5, 0], [36, 8], [24.5, 8], [17.3, 0], [24.5, -8], [36, -8]],
    ys = [14.25, 14.25, 14.25, 11.9, 14.25, 14.25],
    top = ngon(TOWER, 1.9, 6, 0).map(([x, z]) => [x, z]);
  const order = [0, 1, 2, 3, 4, 5],
    crown = [[32.1, 0], [31.1, 1.7], [29.2, 1.7], [28.2, 0], [29.2, -1.7], [31.1, -1.7]];
  if (!top.length) return;
  for (const i of order) {
    const j = (i + 1) % 6,
      [a, b] = [ring[i], ring[j]],
      F = wallFace(b, a),
      G = F.normal[0] * (a[0] - 30) + F.normal[1] * a[1] > 0 ? F : wallFace(a, b),
      up = [G.normal[0], 0, G.normal[1]];
    const base = 11.1;
    face(out, 'trim', [[a[0], base, a[1]], [b[0], base, b[1]], [b[0], ys[j], b[1]], [a[0], ys[i], a[1]]], up, LOUVRE);
    const wedge = i === 2 || i === 3,
      A = [crown[i][0], 16.95, crown[i][1]],
      B = [crown[j][0], 16.95, crown[j][1]];
    if (wedge) {
      face(out, 'glass', [[a[0], ys[i], a[1]], [b[0], ys[j], b[1]], i === 2 ? A : B], UP, i === 2 ? GREEN : GREEN);
      face(out, 'deck', i === 2 ? [[b[0], ys[j], b[1]], A, B] : [[a[0], ys[i], a[1]], A, B], UP, GREEN);
    } else face(out, 'glass', [[a[0], ys[i], a[1]], [b[0], ys[j], b[1]], B, A], UP, GREEN);
    if (d < 2) continue;
    // Eaves band, glazing bars down the roof and louvre blades.
    const L = G.length,
      flip = G.P(0, 0)[0] === a[0] && G.P(0, 0)[2] === a[1],
      h = (u) => mix(flip ? ys[i] : ys[j], flip ? ys[j] : ys[i], u / L);
    face(out, 'trim', [G.P(0, h(0) - 0.35, 0.1), G.P(L, h(L) - 0.35, 0.1), G.P(L, h(L) + 0.05, 0.1), G.P(0, h(0) + 0.05, 0.1)], up, PALE);
    if (d === 3) {
      const m = Math.round(L / 2.4);
      for (const q of range(m + 1)) { const u = (L * q) / m; if (h(u) - 0.35 > base + 0.2) stud(out, 'trim', G, Math.max(0, u - 0.06), Math.min(L, u + 0.06), base, h(u) - 0.35, 0, 0.09, PALE); }
      for (const q of range(9)) {
        const y = base + 0.3 + q * 0.29,
          t0 = h(0) > h(L) ? 0 : L * Math.min(1, Math.max(0, (y + 0.4 - h(0)) / (h(L) - h(0) || 1))),
          t1 = h(0) > h(L) ? L * Math.min(1, Math.max(0, (h(0) - y - 0.4) / (h(0) - h(L)))) : L;
        if (t1 - t0 > 0.3 && y + 0.4 < Math.max(h(0), h(L))) flat(out, 'trim', G, t0, t1, y, y + 0.13, 0.04, INNER);
      }
    }
    if (!wedge)
      for (const q of range(d === 3 ? 6 : 3)) {
        const t = (q + 0.5) / (d === 3 ? 6 : 3),
          p = [mix(a[0], b[0], t), mix(ys[i], ys[j], t) + 0.05, mix(a[1], b[1], t)],
          r = [mix(A[0], B[0], t), 17, mix(A[2], B[2], t)];
        rod(out, 'trim', p, r, 0.05, 0.05, PALE);
      }
  }
}

// ------------------------------------------------------------------------------------------------ the hall

/** Upper and lower walls behind the pylons, the balcony, the deep eaves and the roof. */
function hall(out, d) {
  if (!d) {
    mould(out, 'fascia', HALL, [[-2.8, 9.2], [-0.95, 11.66]], FASCIA);
    lid(out, 'deck', offset(HALL, -0.95), 11.66, DECK);
    mould(out, 'wall', HALL, [[-6.4, 0], [-6.4, 9.3]], rgb('6d7a7e'));
    mould(out, 'fascia', HALL, [[-2.4, 3.3], [-1, 5.1], [-6.4, 5.1]], FASCIA);
    return;
  }
  mould(out, 'fascia', HALL, [[-2.8, 9.2], [-0.95, 11.66], [-1.2, 11.68], [-1.35, 11.2]], FASCIA);
  lid(out, 'deck', offset(HALL, -1.3), 11.22, DECK);
  plate(out, 'trim', offset(HALL, -2.8), 9.2, DOWN, SOFFIT);
  mould(out, 'fascia', HALL, [[-2.4, 3.3], [-1, 5.1]], FASCIA);
  lid(out, 'deck', offset(HALL, -1), 5.1, INNER);
  plate(out, 'trim', offset(HALL, -2.4), 3.3, DOWN, SOFFIT);
  mould(out, 'base', HALL, [[-1.6, FOOT], [-1.6, 0.12]], STEP);
  lid(out, 'base', offset(HALL, -1.6), 0.12, STEP);
  const outer = faces(offset(HALL, -6.4)),
    rail = faces(offset(HALL, -1.75));
  outer.forEach((F, i) => {
    const mid = F.P(F.length / 2, 0),
      west = mid[0] < -30,
      north = mid[2] < 0,
      L = F.length,
      c = L / 2;
    const hole = west ? [c - 7.6, c + 7.6] : null;
    // Upper floor: bronze-framed glazing with a brown spandrel; the two west sides are open to the shells.
    for (const [a, b] of hole ? [[0, hole[0]], [hole[1], L]] : [[0, L]]) {
      flat(out, 'glass', F, a, b, 5.1, 9.25, 0, DARK);
      if (d < 2) continue;
      const n = Math.max(2, Math.round((b - a) / (d === 3 ? 1.4 : 2.8)));
      flat(out, 'frame', F, a, b, 7.75, 8.75, 0.05, SPANDREL);
      for (const q of range(n + 1)) { const u = mix(a, b, q / n); d === 3 ? stud(out, 'frame', F, Math.max(a, u - 0.06), Math.min(b, u + 0.06), 5.1, 9.2, 0, 0.14, BRONZE) : flat(out, 'frame', F, Math.max(a, u - 0.09), Math.min(b, u + 0.09), 5.1, 9.2, 0.08, BRONZE); }
      if (d === 3) stud(out, 'frame', F, a, b, 7.6, 7.76, 0, 0.12, BRONZE);
    }
    if (hole) {
      for (const [u, s] of [[hole[0], 1], [hole[1], -1]]) face(out, 'wall', [F.P(u, 5.1, 0), F.P(u, 5.1, -6.5), F.P(u, 9.25, -6.5), F.P(u, 9.25, 0)], [F.along[0] * s, 0, F.along[1] * s], WALL);
      flat(out, 'glass', F, hole[0], hole[1], 5.1, 9.25, -6.5, DARK);
      if (d > 1) for (const s of SIDES) stud2(out, 'frame', F, c + s * 2.9 - 0.24, c + s * 2.9 + 0.24, 5.1, 9.2, 0.48, RIM);
    }
    // Ground floor: pale walls with tall dark openings between the pylons.
    const n = Math.round(L / 8.47);
    flat(out, 'wall', F, 0, L, FOOT, 3.35, 0, WALL);
    if (d > 1)
      for (const q of range(n)) {
        const u = ((q + 0.5) * L) / n,
          w = 2.35;
        flat(out, 'glass', F, u - w, u + w, 0.12, 2.95, 0.04, DARK);
        for (const t of d === 3 ? [-1, -0.5, 0, 0.5, 1] : [-1, 0, 1]) { const v = u + t * w; d === 3 ? stud(out, 'frame', F, v - 0.06, v + 0.06, 0.12, 2.95, 0.03, 0.13, BRONZE) : flat(out, 'frame', F, v - 0.08, v + 0.08, 0.12, 2.95, 0.08, BRONZE); }
        if (d === 3) stud(out, 'frame', F, u - w, u + w, 2.25, 2.35, 0.03, 0.12, BRONZE);
      }
    // The balcony's parapet is one white beam on short posts, a metal railing on the north-west side.
    const R = rail[i];
    if (west && north && d > 1) {
      for (const y of d === 3 ? [5.35, 5.6, 5.85, 6.1] : [5.6, 6.1]) stud2(out, 'frame', R, 0, R.length, y, y + 0.05, 0.05, PALE, true);
      if (d === 3) for (const q of range(Math.round(R.length / 1.5) + 1)) { const u = (q * R.length) / Math.round(R.length / 1.5); stud2(out, 'frame', R, Math.max(0, u - 0.03), Math.min(R.length, u + 0.03), 5.1, 6.1, 0.06, PALE); }
    } else {
      stud2(out, 'trim', R, 0, R.length, 5.48, 5.96, 0.24, PALE, true);
      if (d === 3) for (const q of range(Math.round(R.length / 2.1) + 1)) { const u = (q * R.length) / Math.round(R.length / 2.1); stud2(out, 'trim', R, Math.max(0, u - 0.08), Math.min(R.length, u + 0.08), 5.1, 5.48, 0.16, PALE); }
    }
  });
}
/** Where the pylons stand: two on each short side, four on each long side, 0.76 m inside the roof's edge line. */
function pylons() {
  return faces(offset(HALL, -0.76)).flatMap((F) => (F.length > 40 ? [-25.4, -8.47, 8.47, 25.4] : [-8.43, 8.43]).map((u) => { const [x, , z] = F.P(F.length / 2 + u, 0); return { at: [x, z], out: F.normal }; }));
}

// ------------------------------------------------------------------------------------------------ porch, pavilions, mausoleum

/** A low hexagonal roof on round columns: the drive-in porch and the three pavilions behind the hall. */
function canopy(out, ring, y, Y, d, { inset = 1.5, columns = [], r = 0.5, core = 0, soffit = SOFFIT } = {}) {
  if (!d) {
    mould(out, 'fascia', ring, [[-inset, y > 4 ? y : FOOT], [0, Y]], y > 4 ? FASCIA : rgb('8c989b'));
    return lid(out, 'deck', ring, Y, DECK);
  }
  mould(out, 'fascia', ring, d > 1 ? [[-inset, y], [0, Y], [-0.25, Y + 0.02], [-0.35, Y - 0.25]] : [[-inset, y], [0, Y]], FASCIA);
  lid(out, 'deck', offset(ring, d > 1 ? -0.3 : 0), d > 1 ? Y - 0.23 : Y, DECK);
  plate(out, 'trim', offset(ring, -inset), y, DOWN, soffit);
  for (const p of columns) {
    turn(out, 'trim', p, [[FOOT, r], [y + 0.02, r]], pick(d, 4, 6, 10, 20), COLUMN, { capTop: false });
    if (d === 3) for (const h of range(Math.floor(y / 1.35))) turn(out, 'frame', p, [[1.2 + h * 1.35, r + 0.01], [1.23 + h * 1.35, r + 0.01]], 20, INNER, { capTop: false });
  }
  if (!core) return;
  for (const F of faces(offset(ring, -core))) {
    flat(out, 'wall', F, 0, F.length, FOOT, y + 0.02, 0, WALL);
    if (d > 1 && F.length > 3) flat(out, 'glass', F, F.length * 0.18, F.length * 0.82, 1.1, 2.6, 0.04, DARK);
  }
}
function porch(out, d) {
  const ring = [[20.3, 31.9], [25.3, 31.9], [27.3, 35.6], [19.1, 49.2], [13.2, 49.7], [7, 35.5], [8.5, 32.8]];
  canopy(out, ring, 4.95, 6.35, d, { columns: [[23.4, 36.6], [17.8, 46.2], [13.6, 46.4], [10, 36]], r: 0.52 });
  if (!d) return;
  // The lower roof between the porch and the doors.
  block(out, 'trim', 8.6, 25, 20.4, 33.4, 3.1, 3.92, LINK, { bottom: true });
  for (const x of [9.6, 19.4]) for (const z of [28.4, 32.6]) turn(out, 'trim', [x, z], [[FOOT, 0.27], [3.12, 0.27]], pick(d, 4, 5, 8, 14), COLUMN, { capTop: false });
}
function pavilions(out, d) {
  const list = [
    [[-19.2, -39.3], [-25.8, -39.2], [-31, -49.3], [-25.5, -58.8], [-7.9, -59], [-1.5, -48.8], [-7.1, -38.9], [-13.6, -38.5]],
    [[15.4, -29.5], [7.2, -29.8], [2, -39.9], [7.8, -48.3], [29.1, -48.9], [34.2, -39.6], [28.5, -30.1], [21.4, -29.4]],
    [[48.6, -38], [41.4, -38.1], [36.5, -48.3], [41.9, -58.1], [60.5, -58.1], [66.3, -47.9], [60.4, -37.9], [53.3, -37.7]],
  ];
  for (const ring of list) canopy(out, ring, 3.05, 4.15, d, { inset: 0.9, core: 2.6, soffit: SOFFIT });
  if (!d) return;
  for (const [x0, z0, x1, z1] of [[-19, -38.9, -13.8, -25.5], [15.6, -29.6, 21.2, -25.5], [48.5, -37.9, 53, -29.2]]) {
    block(out, 'fascia', x0, z0, x1, z1, 3.05, 4.05, FASCIA, { bottom: true, topSlot: 'deck', topColor: DECK });
    for (const x of [x0 + 0.4, x1 - 0.4]) for (const z of [mix(z0, z1, 0.2), mix(z0, z1, 0.8)]) turn(out, 'trim', [x, z], [[FOOT, 0.25], [3.07, 0.25]], pick(d, 4, 5, 8, 14), COLUMN, { capTop: false });
  }
  // A covered walk from the third pavilion back to the hall's corner.
  block(out, 'fascia', 36, -32.4, 53, -28.2, 3.05, 4.06, FASCIA, { bottom: true, topSlot: 'deck', topColor: DECK });
}

/** The roof's edge: the photographs put it 1.2 m inside the mapped outline, which follows the noses of the piers. */
const TOMBS = offset([[-54.5, 0.6], [-62.6, 12.6], [-76.4, 13.7], [-83.8, -0.1], [-76.5, -13.3], [-61.5, -12]], -1.2);
/** The state mausoleum: a six-sided flat roof between six massive rounded piers, glazed lattice screens at the west corner. */
function mausoleum(out, d) {
  if (!d) {
    mould(out, 'glass', TOMBS, [[-1.2, FOOT], [-1.2, 3.92]], rgb('7d9291'));
    mould(out, 'fascia', TOMBS, [[-1.05, 3.92], [0, 5.8]], TOMB);
    lid(out, 'deck', TOMBS, 5.8, DECK);
    for (const F of faces(TOMBS)) { const [x, , z] = F.P(F.length / 2, 0, -0.7); turn(out, 'wall', [x, z], [[FOOT, 2.8], [6.2, 2.6]], 4, WALL, { capTop: true, rotation: Math.atan2(F.normal[1], F.normal[0]) + Math.PI / 4 }); }
    return;
  }
  mould(out, 'fascia', TOMBS, [[-1.05, 3.92], [0, 5.8], [-0.3, 5.82], [-0.4, 5.5]], TOMB);
  lid(out, 'deck', offset(TOMBS, -0.35), 5.52, DECK);
  const mid = [-69.2, 0.4];
  // Upstand and glazed skylight in the middle of the roof.
  turn(out, 'wall', mid, [[5.5, 2.9], [6.75, 2.75]], 6, PALE, { capTop: true, rotation: 0 });
  turn(out, 'glass', mid, [[6.74, 1.5], [7.65, 0.02]], 6, rgb('7f8f93'), { capTop: false, rotation: 0 });
  if (d === 3) for (const i of range(6)) { const a = (i / 6) * TAU; rod(out, 'trim', [mid[0] + 1.52 * Math.cos(a), 6.77, mid[1] + 1.52 * Math.sin(a)], [mid[0], 7.69, mid[1]], 0.05, 0.04, PALE); }
  plate(out, 'trim', offset(TOMBS, -1.05), 3.92, DOWN, rgb('8f9690'));
  mould(out, 'base', TOMBS, d > 1 ? [[-1.2, FOOT], [-1.2, 1.35], [-1.5, 1.35], [-1.5, 1.02]] : [[-1.2, FOOT], [-1.2, 1.35]], WALL);
  {
    lid(out, 'base', offset(TOMBS, -1.2), 1.02, STEP);
    // The tomb chamber inside, turquoise and pale lattice panels.
    const room = faces(ngon(mid, 6.6, 6, 0));
    room.forEach((F, i) => { flat(out, i % 2 ? 'glass' : 'wall', F, 0, F.length, 1, 3.94, 0, i % 2 ? SEA : PALE); });
    faces(offset(TOMBS, -1.32)).forEach((F) => {
      const L = F.length,
        c = L / 2;
      for (const [a, b] of [[0, c - 2], [c + 2, L]]) {
        const glazed = F.P((a + b) / 2, 0)[0] < -78.4; // the two bays at the west corner
        if (!glazed) { stud2(out, 'wall', F, a, b, 1, 1.62, 0.3, WALL); continue; }
        flat(out, 'glass', F, a, b, 1.35, 3.94, -0.05, SEA);
        face(out, 'glass', [F.P(a, 1.35, -0.09), F.P(b, 1.35, -0.09), F.P(b, 3.94, -0.09), F.P(a, 3.94, -0.09)], outOf(F, -1), SEA);
        if (d < 2) continue;
        for (const y of [1.37, 3.8]) stud(out, 'frame', F, a, b, y, y + 0.12, -0.05, 0.06, TEAL, { bottom: true });
        const n = 2;
        for (const q of range(n + 1)) { const u = mix(a, b, q / n); stud(out, 'frame', F, Math.max(a, u - 0.07), Math.min(b, u + 0.07), 1.37, 3.92, -0.05, 0.07, TEAL); }
        if (d === 3) {
          // Lattice of slanted bars.
          const p = 0.3;
          for (const s of SIDES) for (let u = a - 2.2; u < b + 2.2; u += p) {
            const x0 = s > 0 ? u : u + 1.5,
              x1 = s > 0 ? u + 1.5 : u;
            if (Math.min(x0, x1) < a || Math.max(x0, x1) > b) continue;
            const w = 0.022;
            face(out, 'frame', [F.P(x0 - w, 1.5, -0.02), F.P(x0 + w, 1.5, -0.02), F.P(x1 + w, 3.8, -0.02), F.P(x1 - w, 3.8, -0.02)], outOf(F), PALE);
          }
        }
      }
    });
  }
  faces(TOMBS).forEach((F) => pier(out, F, d));
  // Granite steps at the west corner.
  const G = facade([-81, -0.1], [0, 1]),
    K = G.normal[0] < 0 ? G : facade([-81, -0.1], [0, -1]);
  if (d > 1) stairs(out, 'base', K, -2.7, 2.7, 0, 1.3, 1.6, 3.5, 6, STEP, FOOT);
  else if (d) stud(out, 'base', K, -2.7, 2.7, FOOT, 0.9, 0, 3, STEP);
  if (d > 1) stud(out, 'base', K, -2.7, 2.7, FOOT, 1.3, -0.6, 1.6, STEP);
}
/** One pier of the mausoleum: a half-round nose with a slot down it, the top sweeping up to two horns at the back. */
function pier(out, F, d) {
  const c = F.length / 2,
    n = pick(d, 1, 3, 7, 14),
    back = -2.7,
    slot = d > 1 ? 0.07 : 0;
  // Half an outline from the slot round the nose to the back, at foot and top.
  const half = (w, nose) => [...range(n + 1).map((i) => { const a = (i / n) * (Math.PI / 2); return [slot + (w - slot) * Math.sin(a), 0.1 + (nose - 0.1) * Math.cos(a)]; }), ...(d > 1 ? [[w, -1], [w, -1.7], [w, -2.1]] : []), [w, back]];
  const low = half(2.22, 1.75),
    high = half(2.05, 1.4),
    top = (i) => { const q = high[i][1]; return q < -1.6 ? mix(6.25, 7, Math.min(1, (-1.6 - q) / 0.75))   : 6.2 + Math.max(0, -q) * 0.03; };
  for (const s of SIDES) {
    const P = (p, y) => F.P(c + s * p[0], y, p[1]);
    for (const i of range(low.length - 1)) {
      const m = [(low[i][0] + low[i + 1][0]) / 2, (low[i][1] + low[i + 1][1]) / 2],
        dx = low[i + 1][1] - low[i][1],
        dn = [-dx * s, low[i + 1][0] - low[i][0]],
        dir = [F.along[0] * dn[0] + F.normal[0] * dn[1], 0.05, F.along[1] * dn[0] + F.normal[1] * dn[1]];
      if (!m) continue;
      face(out, 'wall', [P(low[i], FOOT), P(low[i + 1], FOOT), P(high[i + 1], top(i + 1)), P(high[i], top(i))], dir, WALL);
      if (d > 1) face(out, 'wall', [P(high[i], top(i)), P(high[i + 1], top(i + 1)), P([Math.max(0, high[i + 1][0] - 0.35), high[i + 1][1] - (i < n ? 0.3 : 0)], top(i + 1)), P([Math.max(0, high[i][0] - 0.35), high[i][1] - (i < n ? 0.3 : 0)], top(i))], UP, WALL);
      // The inner side of the rim, down to the flat top.
      if (d === 3 || (d > 1 && i >= n)) {
        const [a, b] = [i, i + 1].map((j) => [Math.max(0, high[j][0] - 0.35), high[j][1] - (j < n ? 0.3 : 0)]);
        face(out, 'wall', [P(a, 6.15), P(b, 6.15), P(b, top(i + 1)), P(a, top(i))], [-dir[0], 0, -dir[2]], WALL);
      }
    }
    // Back of the horn and the slot's cheek.
    const e = high.length - 1;
    if (d > 1) {
      face(out, 'wall', [P([high[e][0], back], 5.4), P([high[e][0] - 0.35, back], 5.4), P([high[e][0] - 0.35, back], top(e)), P(high[e], top(e))], outOf(F, -1), WALL);
      face(out, 'wall', [P(low[0], FOOT), P(high[0], top(0)), P([slot, high[0][1] - 0.5], top(0)), P([slot, low[0][1] - 0.5], FOOT)], [-F.along[0] * s, 0, -F.along[1] * s], INNER);
    }
  }
  if (d > 1) {
    const y0 = FOOT;
    face(out, 'glass', [F.P(c - slot, y0, low[0][1] - 0.5), F.P(c + slot, y0, low[0][1] - 0.5), F.P(c + slot, 6.2, high[0][1] - 0.5), F.P(c - slot, 6.2, high[0][1] - 0.5)], outOf(F), DARK);
  }
  // Flat top between the horns, over the roof deck.
  const lidRing = [...high.slice(0, n + 1).map(([u, q]) => [c + u, q]), [c + 2.05, back], [c - 2.05, back], ...high.slice(d > 1 ? 0 : 1, n + 1).reverse().map(([u, q]) => [c - u, q])];
  lid(out, 'wall', lidRing.map(([u, q]) => { const [x, , z] = F.P(u, 0, q); return [x, z]; }), 6.15, WALL);
  face(out, 'wall', [F.P(c - 2.16, 1, back), F.P(c + 2.16, 1, back), F.P(c + 2.05, 6.15, back), F.P(c - 2.05, 6.15, back)], outOf(F, -1), WALL);
}

function build(out, d) {
  hall(out, d);
  for (const p of pylons()) pylon(out, p.at, p.out, d);
  greatDome(out, d);
  drum(out, d);
  for (const k of range(6)) shell(out, k, d);
  lantern(out, d);
  minaret(out, d);
  porch(out, d);
  pavilions(out, d);
  mausoleum(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['base', 'deck', 'fascia', 'wall', 'shell', 'trim', 'glass', 'tile', 'frame', 'gold'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
