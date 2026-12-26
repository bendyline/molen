/**
 * Hong Kong Space Museum, Tsim Sha Tsui (1980): the egg-shaped planetarium dome in pale mosaic with its lattice
 * of joints, a concave tiled wall and a tall pier over the entrance on Salisbury Road, the low west wing whose
 * upper floor overhangs a glazed ground floor, and the spiral ramp that leaves the dome on its garden side.
 *
 * Frame (footprint.json): origin in the middle of the mapped museum, +Z north to Salisbury Road, +X west, Y = 0 the
 * pavement. The dome's plan is a Fourier fit of the mapped outline (within 0.3 m); the wing follows its outline.
 * Heights come from two photographs whose cameras were fitted to the mapped plan (Salisbury Road, the garden).
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, outwardRing, quad4, rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  mosaic: { slot: 'roof', graph: 'tile_mosaic', roughness: 0.6 },
  tile: { slot: 'wall', graph: 'tile_flat', roughness: 0.75 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2, metallic: 0.1 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.9 },
};

const MOSAIC = rgb('c6c6bf'),
  STAIN = rgb('b3b2a6'),
  LATTICE = rgb('9d9d93'),
  SKIRT = rgb('a9705f'),
  TILE = rgb('cfb9a4'),
  GROOVE = rgb('a28c7a'),
  BAND = rgb('b49c80'),
  LINE = rgb('6e5d50'),
  COPING = rgb('dac8b6'),
  ROOF = rgb('b9b1a8'),
  GLASS = rgb('2b3436'),
  SKYLIGHT = rgb('3f4d52'),
  FRAME = rgb('8d8a83'),
  DARK = rgb('3a3631'),
  SIGN = rgb('33302d'),
  BRICK = rgb('9c6a5a'),
  STEP = rgb('b18b7a'),
  RAIL = rgb('c9ccca'),
  DOOR = rgb('5b4636');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const TAU = Math.PI * 2;

// The dome -------------------------------------------------------------------------------------------------------
const DOME = [-20.425, 2.625],
  TOP = 21.7;
const HARMONICS = [[0.705, -0.421], [-1.385, 2.025], [-0.677, 0.027], [-0.085, -0.174]];
const planRadius = (a) => HARMONICS.reduce((r, [c, s], k) => r + c * Math.cos((k + 1) * a) + s * Math.sin((k + 1) * a), 22.83);
/** Half width of the shell at a share t of its height. */
const swell = (t) => Math.sqrt(Math.max(0, 1 - t * t));
/** A point of the shell: v runs along the curve from the ground (0) to the top (1), d stands off it. */
const shell = (a, v, d = 0) => {
  const t = Math.sin((v * Math.PI) / 2),
    w = swell(t),
    r = planRadius(a) * w + d * Math.cos((v * Math.PI) / 2);
  return [DOME[0] + r * Math.cos(a), TOP * t + d * t, DOME[1] + r * Math.sin(a)];
};

function dome(out, detail) {
  const sides = [24, 40, 64, 96][detail],
    rings = [7, 11, 16, 24][detail];
  for (const j of range(rings))
    for (const i of range(sides)) {
      const [a0, a1] = [(i / sides) * TAU, ((i + 1) / sides) * TAU],
        [v0, v1] = [j / rings, (j + 1) / rings];
      const streak = detail < 2 ? 0.25 : 0.25 + 0.14 * Math.sin(i * 1.3) * Math.sin(i * 0.41 + 1);
      const color = mix(MOSAIC, STAIN, j / rings < 0.7 ? streak : 0.1);
      const p = [shell(a0, v0), shell(a0, v1), shell(a1, v1), shell(a1, v0)];
      if (j === rings - 1) fan(out, 'mosaic', [p[0], p[1], p[3]], color);
      else {
        // The shell is not ruled, so each patch goes down as two triangles.
        fan(out, 'mosaic', [p[0], p[1], p[2]], color);
        fan(out, 'mosaic', [p[0], p[2], p[3]], color);
      }
    }
  const base = range(detail === 0 ? 16 : sides).map((i) => {
    const p = shell((i / (detail === 0 ? 16 : sides)) * TAU, 0);
    return [p[0], p[2]];
  });
  extrude(out, 'mosaic', base, -1.5, 0.05, STAIN, { top: false });
  if (detail < 2) return;
  const skirt = range(sides).map((i) => {
    const p = shell((i / sides) * TAU, 0, 0.12);
    return [p[0], p[2]];
  });
  extrude(out, 'tile', skirt, -1.5, 0.9, SKIRT, { topColor: SKIRT });
  // Two families of slanting joints: twice as many below as near the top.
  const w = detail === 3 ? 0.075 : 0.11,
    off = detail === 3 ? 0.05 : 0.1, // clear of the flat patches
   
    lay = (n, v0, v1, steps, turn) => {
      for (const s of [-1, 1])
        for (const i of range(n))
          for (const k of range(steps)) {
            const at = (q) => {
              const v = v0 + ((v1 - v0) * q) / steps,
                a = (i / n) * TAU + s * turn * (q / steps);
              return [a, v];
            };
            const [[a, v], [b, u]] = [at(k), at(k + 1)],
              wide = (vv) => w / Math.max(5, planRadius(a) * swell(Math.sin((vv * Math.PI) / 2)));
            quad4(out, 'trim', shell(a - wide(v), v, off), shell(b - wide(u), u, off), shell(b + wide(u), u, off), shell(a + wide(v), v, off), LATTICE);
          }
    };
  if (detail === 3) {
    lay(40, 0.04, 0.52, 16, TAU / 10);
    lay(20, 0.52, 0.92, 14, TAU / 8);
  } else {
    lay(20, 0.04, 0.52, 10, TAU / 10);
    lay(20, 0.52, 0.92, 9, TAU / 8);
  }
}

// Tiled blocks -----------------------------------------------------------------------------------------------------
/** A prism over a ring whose top is the plane y(x, z). */
function block(out, ring, y0, top, color, roofColor) {
  const r = outwardRing(ring);
  for (const i of range(r.length)) {
    const [a, b] = [r[i], r[(i + 1) % r.length]];
    quad4(out, 'tile', [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], top(...b), b[1]], [a[0], top(...a), a[1]], color);
  }
  const o = top(0, 0),
    n = [o - top(1, 0), 1, o - top(0, 1)],
    l = Math.hypot(...n);
  out.addCap('tile', 'palette:#ffffff', r, [], (p) => top(p[0], p[1]), n.map((v) => v / l), (p) => p, roofColor);
  out.addCap('tile', 'palette:#ffffff', r, [], () => y0, [0, -1, 0], (p) => p, DARK);
}
/** Level joints on a wall whose top falls from h0 to h1 along it. */
function courses(out, F, y0, h0, h1, step, detail, d = 0.02) {
  if (detail < 3) return;
  for (let y = y0 + step; y < Math.max(h0, h1) - 0.2; y += step) {
    const cut = h0 === h1 ? F.length : ((y + 0.15 - h0) / (h1 - h0)) * F.length,
      [u0, u1] = y + 0.15 < Math.min(h0, h1) ? [0, F.length] : h0 > h1 ? [0, cut] : [cut, F.length];
    if (u1 - u0 > 0.4) quad4(out, 'trim', F.P(u0, y, d), F.P(u1, y, d), F.P(u1, y + 0.035, d), F.P(u0, y + 0.035, d), GROOVE);
  }
}

const PIER = 1.85; // width of the pier's front
const FLOOR = 3.65; // underside of the overhanging upper floor
const fanTop = (x) => 10.6 - ((x - 6.4) / 13.3) * 0.5;
const wingTop = (x) => 9.8 - (x - 1) * 0.047;
/** The concave wall over the entrance, from its free end to the wing. */
const curve = (steps) =>
  range(steps + 1).map((i) => {
    const t = i / steps,
      s = 1 - t;
    return [s * s * 6.41 + 2 * s * t * 9.6 + t * t * 19.74, s * s * 23.32 + 2 * s * t * 11.4 + t * t * 9.15];
  });

function entrance(out, detail) {
  const steps = [2, 4, 7, 12][detail],
    face = curve(steps);
  block(out, [...face, [2.6, 8.9], [1.6, 13.5], [3.2, 19.2], [5.1, 22.1]], FLOOR, (x) => fanTop(x), TILE, ROOF);
  // The pier beside it and the link between the two.
  const P = facade([1.7, 22], [0.545, -0.8385]);
  fbox(out, 'tile', P, 0, PIER, -1.5, 14.7, -1.5, 0, TILE);
  abox(out, 'tile', [2.2, 7.8, 19.5], [4.4, 10.45, 20.9], BAND, { bottom: true });
  // The tiled roof that rises behind the west half of the wall to a level ridge.
  const n = Math.max(1, steps >> 1),
    crest = range(n + 1).map((i) => {
      const t = 0.54 + (0.46 * i) / n,
        s = 1 - t,
        [x, z] = [s * s * 6.41 + 2 * s * t * 9.6 + t * t * 19.74, s * s * 23.32 + 2 * s * t * 11.4 + t * t * 9.15],
        q = i / n,
        [rx, rz] = [8.6 + 10.8 * q, 5 - 3 * q];
      return [[x, fanTop(x) - 0.02, z], [rx, 12.7, rz], [rx, wingTop(rx) - 0.02, rz - 4.5]];
    });
  for (const i of range(n)) {
    const [[a, b, c], [d, e, f]] = [crest[i], crest[i + 1]];
    for (const q of [[a, d, e], [a, e, b], [b, e, f], [b, f, c]]) fan(out, 'tile', q, mix(TILE, ROOF, 0.5));
  }
  const [near, far] = [crest[0], crest[n]];
  fan(out, 'tile', [near[2], [9.6, wingTop(9.6) - 0.05, 8.35], [10.4, fanTop(10.4) - 0.02, 8.9], near[0], near[1]], TILE);
  fan(out, 'tile', [far[1], far[0], [19.6, wingTop(19.6) - 0.05, 8.35], far[2]], TILE);
  // Lobby under the overhang.
  const lobby = [[7.2, 15.6], [13, 9.8], [19, 8.4], [2.4, 8.4], [1.2, 14.8], [2.4, 16.6]];
  extrude(out, 'glass', lobby, -1, FLOOR + 0.1, GLASS, { top: false });
  if (detail < 1) return;
  // The name wall under the curve.
  const S = wallFace([14.4, 11.7], [9.2, 17.9]),
    N = facade([S.P(S.length, 0)[0], S.P(S.length, 0)[2]], [-S.along[0], -S.along[1]]);
  fbox(out, 'tile', N, 0, S.length, -1, FLOOR - 0.35, -0.35, 0, TILE);
  if (detail < 2) return;
  for (const i of range(steps)) {
    const F = wallFace(face[i + 1], face[i]),
      [ya, yb] = [fanTop(face[i + 1][0]), fanTop(face[i][0])];
    const G = wallFace(face[i], face[i + 1]).normal[0] > 0 ? wallFace(face[i], face[i + 1]) : F;
    const [h0, h1] = G === F ? [ya, yb] : [yb, ya];
    fbox(out, 'trim', G, 0, G.length, 7.95, 8.04, -0.05, 0.03, LINE);
    fbox(out, 'trim', G, 0, G.length, 6, 6.72, -0.05, 0.025, BAND);
    fbox(out, 'trim', G, 0, G.length, 4.73, 4.82, -0.05, 0.03, LINE);
    quad4(out, 'trim', G.P(0, h0 - 0.12, 0.05), G.P(G.length, h1 - 0.12, 0.05), G.P(G.length, h1 + 0.03, 0.05), G.P(0, h0 + 0.03, 0.05), COPING);
    courses(out, G, FLOOR, h0, h1, 0.52, detail);
  }
  if (detail < 3) return;
  for (const y of range(26)) quad4(out, 'trim', P.P(0, 1.3 + y * 0.52, 0.02), P.P(PIER, 1.3 + y * 0.52, 0.02), P.P(PIER, 1.335 + y * 0.52, 0.02), P.P(0, 1.335 + y * 0.52, 0.02), GROOVE);
  // The five characters of the name as strokes in a unit square, and a line of small letters.
  const glyphs = [
    [[0.7, 1, 0.3, 0.92], [0.05, 0.8, 0.95, 0.8], [0.5, 0.95, 0.5, 0.5], [0.48, 0.78, 0.05, 0.52], [0.52, 0.78, 0.95, 0.52], [0.27, 0.42, 0.27, 0], [0.73, 0.42, 0.73, 0], [0.27, 0.42, 0.73, 0.42], [0.27, 0.21, 0.73, 0.21], [0.27, 0, 0.73, 0]],
    [[0.08, 0.95, 0.2, 0.84], [0.02, 0.66, 0.15, 0.56], [0.04, 0.02, 0.22, 0.38], [0.48, 1, 0.48, 0.55], [0.78, 1, 0.78, 0.55], [0.34, 0.82, 0.94, 0.82], [0.28, 0.56, 1, 0.56], [0.48, 0.55, 0.28, 0.3], [0.78, 0.55, 1, 0.32], [0.45, 0.36, 0.8, 0.36], [0.8, 0.36, 0.8, 0.2], [0.45, 0.2, 0.8, 0.2], [0.45, 0.36, 0.45, 0.03], [0.45, 0.03, 0.95, 0.03], [0.95, 0.03, 0.95, 0.14]],
    [[0.04, 0.68, 0.96, 0.68], [0.5, 1, 0.48, 0.62], [0.48, 0.62, 0.04, 0], [0.5, 0.64, 0.97, 0], [0.4, 0.2, 0.55, 0.06]],
    [[0.5, 1, 0.52, 0.88], [0.08, 0.86, 0.92, 0.86], [0.08, 0.86, 0.06, 0.68], [0.92, 0.86, 0.9, 0.68], [0.4, 0.78, 0.18, 0.5], [0.6, 0.78, 0.6, 0.56], [0.6, 0.56, 0.86, 0.54], [0.2, 0.4, 0.8, 0.4], [0.5, 0.4, 0.5, 0.03], [0.05, 0.03, 0.95, 0.03]],
    [[0.24, 1, 0, 0.7], [0.24, 1, 0.46, 0.74], [0.12, 0.72, 0.36, 0.72], [0.1, 0.62, 0.38, 0.62], [0.38, 0.62, 0.38, 0.32], [0.1, 0.47, 0.38, 0.47], [0.1, 0.32, 0.38, 0.32], [0.1, 0.62, 0.1, 0.02], [0.1, 0.02, 0.3, 0.12], [0.2, 0.28, 0.42, 0], [0.74, 1, 0.75, 0.88], [0.5, 0.86, 0.98, 0.86], [0.5, 0.86, 0.5, 0.72], [0.98, 0.86, 0.98, 0.72], [0.6, 0.7, 0.6, 0], [0.6, 0.7, 0.9, 0.7], [0.9, 0.7, 0.9, 0.42], [0.6, 0.42, 0.9, 0.42], [0.6, 0.27, 0.92, 0.27], [0.92, 0.27, 0.92, 0], [0.6, 0, 0.92, 0]],
  ];
  const em = 0.86,
    pen = 0.032;
  for (const [i, strokes] of glyphs.entries())
    for (const [a, b, c, e] of strokes) {
      const [x0, y0, x1, y1] = [1.35 + i * 1.08 + a * em, 2.32 + b * em, 1.35 + i * 1.08 + c * em, 2.32 + e * em],
        l = Math.hypot(x1 - x0, y1 - y0),
        [tx, ty] = [((x1 - x0) / l) * pen, ((y1 - y0) / l) * pen];
      const p = [N.P(x0 - tx + ty, y0 - ty - tx, 0.06), N.P(x1 + tx + ty, y1 + ty - tx, 0.06), N.P(x1 + tx - ty, y1 + ty + tx, 0.06), N.P(x0 - tx - ty, y0 - ty + tx, 0.06)];
      quad4(out, 'trim', ...p, SIGN);
    }
  for (const i of range(22)) if (![4, 9, 15].includes(i)) fbox(out, 'trim', N, 1.4 + i * 0.215, 1.54 + i * 0.215, 1.92, 2.1, 0, 0.05, SIGN);
}

const WING = [[42.4, -17.57], [42.2, 8.3], [2.6, 8.3], [0.4, -2], [-3, -9], [3.19, -12.41], [7.42, -16.78], [20.43, -16.57], [20.49, -17.39]];
function wing(out, detail) {
  block(out, WING, FLOOR - 0.15, (x) => wingTop(x), TILE, ROOF);
  // Glazed ground floor under it.
  const low = [[41, -15.6], [41, 6.7], [2, 6.7], [0.4, -4], [-1, -9.5], [3.8, -11.4], [8, -15.4]];
  extrude(out, 'glass', low, -1, FLOOR, GLASS, { top: false });
  // The stair between the wing and the dome.
  extrude(out, 'tile', [[-6, -11.6], [3.1, -11.9], [3, -8], [-5, -8]], -1.5, 9.2, BAND, { topColor: ROOF });
  // Glass roof along the south side: a gable towards the stair, glass on the garden slope, tiles on the other.
  const foot = (x, z) => [x, wingTop(x) + 0.03, z],
    [a, b] = [[2, 13.5, -11.35], [13.2, 13.5, -12.3]],
    [w0, w1, e0, e1] = [foot(5.4, -14.55), foot(15.7, -14.7), foot(-0.6, -8.8), foot(10.6, -9.8)];
  quad4(out, 'glass', w1, w0, a, b, SKYLIGHT);
  quad4(out, 'tile', e0, e1, b, a, ROOF);
  fan(out, 'tile', [w0, e0, a], TILE);
  fan(out, 'tile', [e1, w1, b], TILE);
  if (detail < 2) return;
  const n = detail === 3 ? 12 : 6,
    at = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  for (const i of range(n + 1)) {
    const [p, q] = [at(w0, w1, i / n), at(a, b, i / n)],
      s = 0.07;
    quad4(out, 'trim', [p[0] + s, p[1] + 0.08, p[2]], [p[0] - s, p[1] + 0.08, p[2]], [q[0] - s, q[1] + 0.08, q[2]], [q[0] + s, q[1] + 0.08, q[2]], FRAME);
  }
  const ring = outwardRing(WING);
  for (const i of range(ring.length)) {
    const [p, q] = [ring[i], ring[(i + 1) % ring.length]],
      F = wallFace(p, q),
      [h0, h1] = [wingTop(p[0]), wingTop(q[0])];
    if (F.length < 1.5 || F.normal[0] < -0.5) continue;
    quad4(out, 'trim', F.P(0, h0 - 0.14, 0.05), F.P(F.length, h1 - 0.14, 0.05), F.P(F.length, h1 + 0.03, 0.05), F.P(0, h0 + 0.03, 0.05), COPING);
    fbox(out, 'trim', F, 0, F.length, 5.55, 5.64, -0.05, 0.03, LINE);
    courses(out, F, FLOOR, h0, h1, 0.52, detail);
  }
  const g = outwardRing(low);
  for (const i of range(g.length)) {
    const F = wallFace(g[i], g[(i + 1) % g.length]);
    if (F.length < 5 || F.normal[0] < -0.5) continue;
    const m = Math.round(F.length / (detail === 3 ? 1.9 : 3.8));
    for (const k of range(m + 1)) fbox(out, 'trim', F, (k / m) * F.length - 0.05, (k / m) * F.length + 0.05, 0, FLOOR - 0.15, 0, 0.1, FRAME);
    fbox(out, 'trim', F, 0, F.length, 2.5, 2.6, 0, 0.09, FRAME);
    fbox(out, 'tile', F, 0, F.length, -0.5, 0.35, 0, 0.12, TILE);
  }
  // Piers at the outer line of the overhang, and the deep windows of the stair.
  for (const x of [22, 28, 34, 40]) for (const z of [7.4, -16.7]) abox(out, 'tile', [x, -1, z - 0.35], [x + 0.7, FLOOR, z + 0.35], TILE, { bottom: false });
  const F = facade([-4, -11.65], [-1, 0]);
  for (const [y, h] of [[0.1, 2.4], [4.3, 2.4]]) fbox(out, 'glass', F, -4.9, -3.9, y, y + h, 0.2, 0.34, GLASS);
  if (detail < 3) return;
  // Machines on the flat part of the roof.
  for (const [x0, x1, z0, z1, h] of [[24, 28.5, -9, -5, 1.5], [31, 34, -8, -2, 1.3], [36.5, 39, 0, 4, 1.1]]) abox(out, 'trim', [x0, wingTop(x1) - 0.2, z0], [x1, wingTop(x0) + h, z1], FRAME, { bottom: false });
}

/** Steps and a low wall towards the road; the spiral ramp from the dome's side door. */
function forecourt(out, detail) {
  extrude(out, 'paving', [[-3.2, 26.2], [14.5, 26.2], [16.5, 12], [2, 12], [-1, 20]], -1, 0.9, BRICK);
  const n = detail < 2 ? 1 : 5;
  for (const i of range(n)) abox(out, 'paving', [-1.2, -1, 26.2], [13.4, 0.9 - ((i + 1) * 0.9) / (n + 1), 26.2 + (n - i) * 0 + (i + 1) * (1.9 / n)], STEP, { bottom: false });
  if (detail >= 2) {
    abox(out, 'tile', [-9.6, -1, 27.4], [-3, 1.25, 28], TILE, { bottom: false });
    abox(out, 'tile', [13.4, -1, 26.2], [14.5, 1.3, 28.3], TILE, { bottom: false });
  }
  if (detail === 3)
    for (const x of [-1.1, 3.6, 8.4, 13.2]) {
      const rail = (d, y) => [x, y + (d < 0 ? 0.9 : 0.9 - 0.47 * d), 26 + d];
      for (const y of [0.5, 0.95]) {
        const [p, q] = [rail(-0.3, y), rail(2, y)];
        quad4(out, 'trim', p, q, [q[0], q[1] + 0.05, q[2]], [p[0], p[1] + 0.05, p[2]], RAIL);
        quad4(out, 'trim', [q[0] + 0.05, q[1], q[2]], [p[0] + 0.05, p[1], p[2]], [p[0] + 0.05, p[1] + 0.05, p[2]], [q[0] + 0.05, q[1] + 0.05, q[2]], RAIL);
      }
      for (const [z, y] of [[25.9, 0.9], [27.9, 0]]) abox(out, 'trim', [x, y - 0.1, z - 0.03], [x + 0.05, y + 1, z + 0.03], RAIL, { bottom: false });
    }
  ramp(out, detail);
}

const SPIRAL = [-48.4, 18.6];
function ramp(out, detail) {
  const [r0, r1] = [3.3, 5.3],
    y0 = 4.3,
    turn = TAU * 1.12,
    start = Math.atan2(DOME[1] - SPIRAL[1], DOME[0] - SPIRAL[0]), // the side turned to the dome
    n = [8, 14, 22, 36][detail];
  const at = (t, r, dy) => {
    const a = start + turn * t;
    return [SPIRAL[0] + r * Math.cos(a), y0 * (1 - t) + dy, SPIRAL[1] + r * Math.sin(a)];
  };
  for (const i of range(n)) {
    const [s, t] = [i / n, (i + 1) / n],
      low = -0.45,
      lip = 1.05;
    const strip = (slot, r, a, b, flip, color) => {
      const p = [at(s, r, a), at(t, r, a), at(t, r, b), at(s, r, b)];
      if (flip) p.reverse();
      fan(out, slot, [p[0], p[1], p[2]], color);
      fan(out, slot, [p[0], p[2], p[3]], color);
    };
    const flat = (a, b, dy, flip, slot, color) => {
      const p = [at(s, a, dy), at(s, b, dy), at(t, b, dy), at(t, a, dy)];
      if (flip) p.reverse();
      fan(out, slot, [p[0], p[1], p[2]], color);
      fan(out, slot, [p[0], p[2], p[3]], color);
    };
    strip('tile', r1, low, lip, true, TILE);
    strip('tile', r1 - 0.2, 0, lip, false, TILE);
    strip('tile', r0, low, lip, false, TILE);
    strip('tile', r0 + 0.2, 0, lip, true, TILE);
    flat(r1 - 0.2, r1, lip, false, 'tile', COPING);
    flat(r0, r0 + 0.2, lip, false, 'tile', COPING);
    flat(r0, r1, low, true, 'tile', DARK);
    flat(r0 + 0.2, r1 - 0.2, 0, false, 'paving', BRICK);
  }
  // Landing from the door in the shell.
  const side = Math.atan2(SPIRAL[1] - DOME[1], SPIRAL[0] - DOME[0]),
    v = (Math.asin((y0 + 1.2) / TOP) * 2) / Math.PI,
    d = shell(side, v),
    out2 = [Math.cos(side), Math.sin(side)],
    F = facade([d[0] - out2[0], d[2] - out2[1]], out2),
    reach = Math.hypot(SPIRAL[0] - d[0], SPIRAL[1] - d[2]) - r0 - 0.9;
  fbox(out, 'tile', F, 0, reach, y0 - 0.45, y0, -1, 1, TILE, { bottom: true });
  for (const s of [-1, 0.8]) fbox(out, 'tile', F, 0, reach, y0, y0 + 1.05, s, s + 0.2, TILE);
  if (detail < 2) return;
  fbox(out, 'tile', F, 0, 2.2, y0, y0 + 2.75, -1.25, 1.25, BAND);
  fbox(out, 'glass', F, 0, 2.28, y0, y0 + 2.3, -0.75, 0.75, DOOR);
  fbox(out, 'tile', F, 4.6, 5.1, -1, y0 - 0.4, -0.6, 0.6, TILE);
}

function build(out, detail) {
  dome(out, detail);
  entrance(out, detail);
  wing(out, detail);
  forecourt(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['paving', 'mosaic', 'tile', 'glass', 'trim'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
