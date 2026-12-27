/**
 * The western anchorage of the Puente de Occidente, Santa Fe de Antioquia (José María Villa, 1887-1895): a brick front cut into
 * the hill 17 m behind the towers, with tall arched niches over two tunnels that take in the cables, stepped piers, a cornice
 * and a parapet, and a statue of the Virgin on the terrace. The rock below it runs down to the road. It is a model of its own
 * because a bridge that carries a road clears no trees; this one clears both bridgeheads (its placement's cutout outlines).
 *
 * Frame: the bridge's, with the origin 172 m west of the bridge's middle: +X towards the river, +Z south, Y = 0 the road.
 * Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  rock: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 1 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const BRICK = rgb('a9826e'),
  BAND = rgb('87604f'),
  SHADE = rgb('5b4238'),
  DARK = rgb('2b2320'),
  MARBLE = rgb('dcdad3');
const ROCK = [rgb('8f8265'), rgb('7f7358'), rgb('9a8c6d')];

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A straight bar from a to b without ends: n sides, r thick. */
function rod(out, slot, a, b, r, n, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cross(t, u);
  const at = (c, i) => {
    const q = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k]));
  };
  for (let i = 0; i < n; i++) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}

/** Wall between u0 and u1 with one arched opening: the brick round it, its reveal and what is behind it. */
function archWall(out, F, u0, u1, y, Y, { u, half, low, top, deep = 0.35, back = DARK, slot = 'brick', open = false }, color, n) {
  const put = (a, b, c, d) => quad4(out, 'brick', F.P(...a), F.P(...b), F.P(...c), F.P(...d), color);
  const spring = top - half;
  put([u0, y], [u - half, y], [u - half, Y], [u0, Y]);
  put([u + half, y], [u1, y], [u1, Y], [u + half, Y]);
  if (low > y + 0.01) put([u - half, y], [u + half, y], [u + half, low], [u - half, low]);
  const head = roundArch(half, n).map(([a, b]) => [u + a, spring + b]);
  for (let i = 0; i < n; i++) put(head[i], head[i + 1], [head[i + 1][0], Y], [head[i][0], Y]);
  const line = [[u - half, low], ...head, [u + half, low]];
  for (let i = 0; i + 1 < line.length; i++) quad4(out, 'brick', F.P(...line[i], 0), F.P(...line[i], -deep), F.P(...line[i + 1], -deep), F.P(...line[i + 1], 0), i === 0 || i === line.length - 2 ? BAND : SHADE);
  quad4(out, 'brick', F.P(u - half, low, 0), F.P(u + half, low, 0), F.P(u + half, low, -deep), F.P(u - half, low, -deep), BAND);
  if (!open) fan(out, slot, line.map(([a, b]) => F.P(a, b, -deep)).reverse(), back);
}
/** A dark arch laid on a wall, for the light levels. */
const darkArch = (out, F, { u, half, low, top }, n, color = SHADE) => fan(out, 'brick', [[u - half, low], ...roundArch(half, n).map(([a, b]) => [u + a, top - half + b]), [u + half, low]].reverse().map(([a, b]) => F.P(a, b, 0.05)), color);

/** A ring of bricks standing out over an arch. */
function hood(out, F, u, half, top, n) {
  const at = (r) => roundArch(r, n).map(([a, b]) => [u + a, top - half + b]);
  const [a, b] = [at(half + 0.02), at(half + 0.24)];
  for (let i = 0; i < n; i++) {
    quad4(out, 'brick', F.P(...b[i], 0.05), F.P(...a[i], 0.05), F.P(...a[i + 1], 0.05), F.P(...b[i + 1], 0.05), BAND);
    quad4(out, 'brick', F.P(...b[i], 0), F.P(...b[i], 0.05), F.P(...b[i + 1], 0.05), F.P(...b[i + 1], 0), BAND);
  }
}

/** Front of the western anchorage on plan, from the middle to the side, and its niches. */
const FRONT = [[0.4, 0], [0.4, 4.6], [-0.8, 6.7], [-2.9, 7.95], [-18, 8.4]];
const SILL = 10.8,
  CORNICE = 17.6,
  TERRACE = 19;

/** The anchorage: brick front with tall niches over two tunnels, a parapet, and the terrace with the statue. */
function anchorage(out, detail) {
  const right = FRONT.slice(1),
    ring = [...right, ...right.slice().reverse().map(([x, z]) => [x, -z])];
  const grow = (r) => ring.map(([x, z]) => [x < -17 ? x : x + r, z + Math.sign(z) * (x < 0.3 ? r : r * 0.3)]);
  const plan = outwardRing(ring);
  if (detail === 0) {
    extrude(out, 'brick', plan.filter(([x]) => x !== -0.8), 2, 19.4, BRICK, { topSlot: 'rock', topColor: ROCK[0] });
    abox(out, 'steel', [-2.2, 19.4, -0.5], [-1.2, 23.1, 0.5], MARBLE, { bottom: false });
    return;
  }
  plan.forEach((a, i) => {
    const b = plan[(i + 1) % plan.length],
      F = wallFace(a, b),
      L = F.length;
    if (a[0] < -17 && b[0] < -17) return;
    const plain = L > 12 || detail === 1;
    if (plain) {
      quad4(out, 'brick', F.P(0, 0, 0), F.P(L, 0, 0), F.P(L, CORNICE, 0), F.P(0, CORNICE, 0), BRICK);
      if (L > 12) return;
    }
    const tunnel = Math.abs(a[0] - b[0]) > 0.5 && Math.min(a[0], b[0]) > -1 && L < 4;
    const count = a[0] === b[0] ? 4 : 1,
      w = L / count;
    const arch = { half: 0.6, low: SILL, top: 16.9, deep: 1.3, back: SHADE };
    const bore = { u: L / 2, half: 1.08, low: 8.1, top: 10.4, deep: 3 };
    if (detail === 1) {
      for (const k of range(count)) darkArch(out, F, { ...arch, u: w * (k + 0.5) }, 4);
      if (tunnel) darkArch(out, F, bore, 4, DARK);
      return;
    }
    const n = detail === 3 ? 8 : 4;
    if (tunnel) archWall(out, F, 0, L, 0, SILL, bore, BRICK, n + 2);
    else quad4(out, 'brick', F.P(0, 0, 0), F.P(L, 0, 0), F.P(L, SILL, 0), F.P(0, SILL, 0), BRICK);
    if (tunnel && detail === 3) hood(out, F, L / 2, 1.08, 10.4, n + 2);
    for (const k of range(count)) {
      archWall(out, F, w * k, w * (k + 1), SILL, CORNICE, { ...arch, u: w * (k + 0.5) }, BRICK, n);
      if (detail === 3) hood(out, F, w * (k + 0.5), 0.6, 16.9, n);
    }
    // The piers between the niches step out twice towards their feet, with a string course on each step.
    for (const k of range(count + 1)) {
      const u0 = Math.max(0, w * k - w / 2 + 0.6),
        u1 = Math.min(L, w * k + w / 2 - 0.6);
      if (u1 - u0 < 0.1) continue;
      fbox(out, 'brick', F, u0, u1, SILL - 0.4, 12.7, 0, 0.42, BRICK);
      fbox(out, 'brick', F, u0, u1, 12.7, 14.2, 0, 0.22, BRICK);
      if (detail === 3) for (const [y, d] of [[12.6, 0.5], [14.1, 0.3], [15.5, 0.08]]) fbox(out, 'brick', F, u0, u1, y, y + 0.18, 0, d, BAND, { bottom: true });
    }
  });
  if (detail > 1) extrude(out, 'brick', grow(0.18), CORNICE, CORNICE + 0.25, BAND, { top: false, bottom: true });
  extrude(out, 'brick', grow(0.38), CORNICE + (detail > 1 ? 0.25 : 0), CORNICE + 0.5, BAND, { bottom: true });
  extrude(out, 'brick', grow(0.1), CORNICE + 0.5, TERRACE + 0.4, BRICK, { holes: [outwardRing(grow(-0.35)).reverse()], topColor: BAND });
  fan(out, 'rock', outwardRing(grow(-0.3)).map(([x, z]) => [x, TERRACE, z]), ROCK[0]);
  // The Virgin on her pedestal, as a plain draped figure.
  const [x, z] = [-1.7, 0];
  if (detail === 1) {
    lathe(out, 'steel', [x, z], [[TERRACE, 0.6, 0.6], [19.9, 0.5, 0.5], [22.3, 0.42, 0.42], [23, 0.12, 0.12]], 5, MARBLE);
    return;
  }
  const n = detail === 3 ? 12 : 6;
  lathe(out, 'steel', [x, z], [[TERRACE, 0.72, 0.72], [TERRACE + 0.45, 0.72, 0.72], [TERRACE + 0.55, 0.52, 0.56], [TERRACE + 0.8, 0.46, 0.52]], n, MARBLE);
  lathe(out, 'steel', [x, z], [[19.8, 0.43, 0.47], [20.4, 0.36, 0.41], [21.2, 0.34, 0.42], [21.75, 0.32, 0.46], [22.15, 0.25, 0.4], [22.3, 0.15, 0.2], [22.45, 0.21, 0.21], [22.7, 0.2, 0.2], [22.85, 0.15, 0.15], [23, 0.18, 0.18]], n, MARBLE);
  if (detail === 3) for (const s of [-1, 1]) {
    rod(out, 'steel', [x + 0.1, 22, s * 0.38], [x + 0.36, 21.5, s * 0.34], 0.1, 6, MARBLE);
    rod(out, 'steel', [x + 0.34, 21.52, s * 0.34], [x + 0.5, 21.8, s * 0.1], 0.08, 6, MARBLE);
  }
}

/**
 * Rock and earth all round the anchorage, in lines from the brickwork (or the edge of the terrace) out to a foot that lies more
 * than 3 m under the drawn ground at every quality: [x, y, z] just inside the wall, two points between, the foot. The lines go from the
 * back round the north side, the front and the south side, fitted to the ground the World draws there.
 */
// prettier-ignore
const HILL = [[[-30,19,-4],[-32.04,18.12,-4.34],[-34.08,16.95,-4.68],[-36,14.81,-5]],[[-30,19,-9],[-31.36,17.46,-11.72],[-32.72,15.61,-14.44],[-34,12.84,-17]],[[-24,19,-9],[-24.34,16.78,-13.08],[-24.68,14.27,-17.16],[-25,10.87,-21]],[[-17.6,18.8,-8],[-18.0,14.47,-13.9],[-18.0,9.85,-19.1],[-18,4.46,-24]],[[-12,17.8,-8],[-12.34,11.95,-15.47],[-12.68,5.8,-22.44],[-13,-1.03,-29]],[[-7,15.8,-7.85],[-7.68,10.3,-18.67],[-8.36,4.5,-29.14],[-9,-1.99,-39]],[[-3,12.4,-7.8],[-3.58,8.03,-19.83],[-4.16,3.05,-31.77],[-4.7,-3.7,-43]],[[-1.6,9.4,-7],[-1.94,6.05,-14.82],[-2.28,3.52,-22.64],[-2.6,-3.7,-30]],[[-1,8.6,-6.3],[-0.93,5.79,-10.28],[-0.86,4.7,-14.26],[-0.8,-3.7,-18]],[[-0.3,8.4,-5.1],[0.07,6.06,-6.97],[0.45,5.29,-8.84],[0.8,-3.7,-10.6]],[[0,8.8,-4.4],[0.75,6.13,-5.25],[1.5,5.41,-6.1],[2.2,-3.7,-6.9]],[[0.2,10.7,-3],[1.92,6.9,-3.31],[3.15,5.22,-3.61],[4.3,-3.7,-3.9]],[[0.2,11.3,-1.2],[2.33,7.3,-1.13],[3.96,5.4,-1.06],[5.5,-3.7,-1]],[[0.2,11.3,1.2],[2.47,7.3,1.37],[4.24,5.84,1.54],[5.9,-3.7,1.7]],[[0.2,10.7,3.2],[2.64,7.22,3.71],[4.58,6.25,4.22],[6.4,-3.7,4.7]],[[0,8.8,4.6],[2.99,5.27,5.42],[5.98,4.43,6.23],[8.8,-3.7,7]],[[-1,8.8,6.4],[3.59,4.88,7.79],[8.18,3.41,9.19],[12.5,-4.46,10.5]],[[-3,12.4,7.8],[2.1,6.75,11.67],[7.2,2.8,15.45],[12,-4.2,19]],[[-7,15.8,7.85],[-3.26,10.57,13.91],[0.48,5.04,19.62],[4,-1.21,25]],[[-12,17.8,8],[-10.3,13.58,14.11],[-8.6,9.07,19.72],[-7,3.78,25]],[[-17.6,18.8,8],[-17.66,15.98,12.88],[-17.32,12.85,17.06],[-17,8.87,21]],[[-24,19,9],[-24.34,17.47,12.06],[-24.68,15.65,15.12],[-25,12.89,18]],[[-30,19,9],[-31.36,18.33,11.38],[-32.72,17.35,13.76],[-34,15.4,16]],[[-30,19,4],[-32.04,18.06,4.34],[-34.08,16.83,4.68],[-36,14.63,5]]];
/** The hill the brickwork is cut into: a closed ring of rock, and the terrace carried back to the slope. */
function hillside(out, detail) {
  const rows = detail === 0 ? HILL.filter((_, i) => i % 2 === 0 || i === 13) : HILL;
  const lines = detail > 1 ? [0, 1, 2, 3] : [0, 2, 3];
  rows.forEach((row, i) => {
    const next = rows[(i + 1) % rows.length];
    for (let k = 0; k + 1 < lines.length; k++) {
      const [p, q, r, s] = [row[lines[k]], next[lines[k]], next[lines[k + 1]], row[lines[k + 1]]];
      up3(out, p, q, r, ROCK[(i + k) % 3]);
      up3(out, p, r, s, ROCK[(i * 2 + k) % 3]);
    }
  });
  const edge = [HILL[3], HILL[2], HILL[1], HILL[0], HILL.at(-1), HILL.at(-2), HILL.at(-3), HILL.at(-4)].map((row) => row[0]);
  for (let i = 1; i + 1 < edge.length; i++) up3(out, edge[0], edge[i], edge[i + 1], ROCK[0]);
}
/** A triangle turned upward. */
function up3(out, a, b, c, color) {
  const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (y >= 0) tri(out, 'rock', a, b, c, color);
  else tri(out, 'rock', a, c, b, color);
}

function build(out, detail) {
  anchorage(out, detail);
  hillside(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['brick'], GROUND = [];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

