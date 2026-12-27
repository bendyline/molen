/**
 * Odeon of Herodes Atticus (Herodeion), Athens, as it stands today: the marble cavea of thirty-two rows
 * relaid in the 1950s round a checkered orchestra, the ruined three-storey scene wall with its arched
 * windows between the stage and Dionysiou Areopagitou Street, and the two tall wing walls that close the
 * ends of the seating, the western one with its single pier 27 m high.
 *
 * Frame (footprint.json): origin at the middle of the orchestra, +Z out through the scene wall to the
 * street, +X east, Y = 0 the pavement before the front. Plan, radii, stairs and passages are the mapped
 * ones. The cavea is cut into the hill, so the model draws every floor inside the ground cutout.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, quad4, rgb, roundArch } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.85 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('cdb592'),
  PALE = rgb('d9c7a8'),
  RUST = rgb('bf9f7b'),
  GREY = rgb('b3a58e'),
  SHADE = rgb('a08a6c'),
  EARTH = rgb('a39578'),
  DEEP = rgb('54483a');
const SEAT = rgb('e9e1d1'),
  RISER = rgb('d6ccb9'),
  STAIR = rgb('f1ebde'),
  RIM = rgb('ddd3bf'),
  TILE = rgb('e7e2d6'),
  TILE_DARK = rgb('9c9d9a');
const TONES = [RUST, PALE, GREY, rgb('c4a57c'), rgb('d3bd9a')];
const pick = (detail, ...values) => values[detail];
const noise = (n) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

const flat = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** Round-headed outline from the left foot over the head to the right foot. */
const arch = ({ u, half, low, spring }, steps) => [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]), [u + half, low]];

/** One face of a wall with a row of arched openings; each goes `depth` into it, and is closed there unless `open`. */
function skin(out, F, [u0, u1], [y0, y1], holes, detail, color = STONE) {
  const list = [...holes].sort((a, b) => a.u - b.u);
  if (!list.length) return flat(out, 'stone', F, u0, u1, y0, y1, 0, color);
  const steps = pick(detail, 1, 2, 4, 8);
  list.forEach((h, i) => {
    const a = i ? (list[i - 1].u + h.u) / 2 : u0,
      b = i < list.length - 1 ? (list[i + 1].u + h.u) / 2 : u1;
    const o = arch(h, steps),
      inner = o.slice(1, -1);
    flat(out, 'stone', F, a, h.u - h.half, y0, y1, 0, color);
    flat(out, 'stone', F, h.u + h.half, b, y0, y1, 0, color);
    if (h.low > y0 + 0.01) flat(out, 'stone', F, h.u - h.half, h.u + h.half, y0, h.low, 0, color);
    for (let k = 0; k + 1 < inner.length; k++) {
      const [p, y] = inner[k],
        [q, Y] = inner[k + 1];
      quad4(out, 'stone', F.P(p, y), F.P(q, Y), F.P(q, y1), F.P(p, y1), color);
    }
    if (h.skip) return;
    const d = -h.depth;
    for (let k = 0; k + 1 < o.length; k++) quad4(out, 'stone', F.P(...o[k]), F.P(...o[k], d), F.P(...o[k + 1], d), F.P(...o[k + 1]), SHADE);
    quad4(out, 'stone', F.P(...o[0]), F.P(...o.at(-1)), F.P(...o.at(-1), d), F.P(...o[0], d), SHADE);
    if (!h.open) fan(out, h.dark ? 'dark' : 'stone', o.map(([u, y]) => F.P(u, y, d)).reverse(), h.dark ? DEEP : SHADE);
    if (detail === 3) {
      // Voussoirs stand a little proud of the wall.
      const wide = arch({ ...h, half: h.half + 0.42 }, steps).slice(1, -1);
      for (let k = 0; k + 1 < inner.length; k++) quad4(out, 'stone', F.P(...wide[k], 0.06), F.P(...inner[k], 0.06), F.P(...inner[k + 1], 0.06), F.P(...wide[k + 1], 0.06), k % 2 ? PALE : GREY);
    }
  });
}

/** Weathered courses on a face: blocks of other tones a few centimetres proud. */
function courses(out, F, [u0, u1], [y0, y1], detail, seed, clear = []) {
  if (detail < 2) return;
  const h = detail === 3 ? 0.95 : 1.9,
    w = detail === 3 ? 1.9 : 3.4;
  for (let r = 0, y = y0; y + h <= y1 + 0.01; r++, y += h)
    for (let i = 0, u = u0 + (r % 2) * w * 0.5; u + w <= u1 + 0.01; i++, u += w) {
      const n = noise(seed + r * 17.3 + i * 3.7);
      if (n < (detail === 3 ? 0.6 : 0.52)) continue;
      const k = 0.45 + 0.55 * noise(seed + r * 5.1 + i * 11.9);
      const [a, b, c, d] = [u + 0.04, u + w * k, y + 0.04, y + h - 0.04];
      if (clear.some((q) => a < q.u + q.half + 0.45 && b > q.u - q.half - 0.45 && c < q.spring + q.half + 0.45 && d > q.low - 0.1)) continue;
      flat(out, 'stone', F, a, b, c, d, detail === 3 ? 0.05 : 0.08, TONES[Math.floor(n * 97) % 5]);
    }
}

/** The broken top of a wall, block by block. */
function crest(out, [x0, x1], [z0, z1], y, detail, seed, rise = 1.1) {
  if (detail === 0) return;
  const long = Math.max(x1 - x0, z1 - z0),
    alongX = x1 - x0 >= z1 - z0,
    n = Math.max(1, Math.round(long / pick(detail, 0, 5, 2.4, 1.5)));
  for (let i = 0; i < n; i++) {
    const h = noise(seed + i * 7.7) * rise;
    if (h < 0.22) continue;
    const [p, q] = [(long * i) / n, (long * (i + 1)) / n];
    const inset = 0.05 + 0.3 * noise(seed + i);
    if (alongX) abox(out, 'stone', [x0 + p, y - 0.05, z0 + inset], [x0 + q, y + h, z1 - inset * 0.6], TONES[(i * 3) % 5], { bottom: false });
    else abox(out, 'stone', [x0 + inset, y - 0.05, z0 + p], [x1 - inset * 0.6, y + h, z0 + q], TONES[(i * 3) % 5], { bottom: false });
  }
}

/** A straight wall as a box in x or z with rows of openings: `rows` are [y0, y1, frontHoles, backHoles]. */
function wall(out, F, [u0, u1], t, rows, detail, seed, { ends = [true, true], top = true } = {}) {
  const [bx, bz] = [F.P(0, 0, -t)[0], F.P(0, 0, -t)[2]];
  const Bk = facade([bx, bz], [-F.along[0], -F.along[1]]);
  for (const [y0, y1, front, back] of rows) {
    // Openings right through are listed in front with `through`; the back face repeats their outline.
    const f = front.map((h) => (h.through ? { ...h, depth: t, open: true } : h));
    const b = [...(back ?? []), ...front.filter((h) => h.through).map((h) => ({ ...h, u: -h.u, skip: true }))];
    const keep = (h) => h.through && h.half > 1;
    skin(out, F, [u0, u1], [y0, y1], detail === 0 ? f.filter(keep) : f, detail);
    skin(out, Bk, [-u1, -u0], [y0, y1], detail === 0 ? b.filter(keep) : b, detail);
    const y = Math.max(y0, 0);
    courses(out, F, [u0, u1], [y, y1], detail, seed + y0, f);
    courses(out, Bk, [-u1, -u0], [y, y1], detail, seed + y0 + 50, b);
    if (ends[0]) quad4(out, 'stone', F.P(u0, y0, -t), F.P(u0, y0, 0), F.P(u0, y1, 0), F.P(u0, y1, -t), STONE);
    if (ends[1]) quad4(out, 'stone', F.P(u1, y0, 0), F.P(u1, y0, -t), F.P(u1, y1, -t), F.P(u1, y1, 0), STONE);
  }
  const Y = rows.at(-1)[1],
    low = rows[0][0];
  if (top && low < 0) quad4(out, 'stone', F.P(u0, low, -t), F.P(u1, low, -t), F.P(u1, low, 0), F.P(u0, low, 0), GREY);
  if (top) quad4(out, 'stone', F.P(u0, Y, 0), F.P(u1, Y, 0), F.P(u1, Y, -t), F.P(u0, Y, -t), GREY);
}

// ------------------------------------------------------------------------------------- the seating
const CZ = -1, // middle of the rows
  R0 = 11, // first row
  WALK = [22.4, 23.7], // the landing half way up
  R1 = 35.4,
  RISE = 0.42,
  LOWER = 17,
  UPPER = 15,
  START = 0.75,
  Y1 = START + LOWER * RISE, // the landing
  Y2 = Y1 + 1.05, // foot of the upper rows
  TOP = Y2 + UPPER * RISE;
const AT = (r, a, y) => [r * Math.cos(a), y, CZ - r * Math.sin(a)];

function cavea(out, detail) {
  const n = pick(detail, 6, 16, 32, 48);
  const turn = (i) => (Math.PI * i) / n;
  const tread = (r, q, y, color, slot = 'marble') => {
    for (let i = 0; i < n; i++) quad4(out, slot, AT(q, turn(i), y), AT(q, turn(i + 1), y), AT(r, turn(i + 1), y), AT(r, turn(i), y), color);
  };
  /** Upright ring that looks in to the orchestra. */
  const riser = (r, y, Y, color, slot = 'marble') => {
    for (let i = 0; i < n; i++) quad4(out, slot, AT(r, turn(i + 1), y), AT(r, turn(i), y), AT(r, turn(i), Y), AT(r, turn(i + 1), Y), color);
  };
  const slope = (r, y, q, Y, color) => {
    for (let i = 0; i < n; i++) quad4(out, 'marble', AT(q, turn(i), Y), AT(q, turn(i + 1), Y), AT(r, turn(i + 1), y), AT(r, turn(i), y), color);
  };
  const profile = [[R0, 0.1]]; // of the cut ends
  const block = (r0, r1, y0, rows) => {
    const count = pick(detail, 1, 3, rows, rows);
    if (detail === 0) {
      slope(r0, y0, r1, y0 + rows * RISE, SEAT);
      profile.push([r0, y0], [r1, y0 + rows * RISE]);
      return;
    }
    const [w, h] = [(r1 - r0) / count, (rows * RISE) / count];
    for (let i = 0; i < count; i++) {
      const [r, y] = [r0 + w * i, y0 + h * i];
      if (detail === 1) {
        // Three facets from afar, each a slope with a step at its head.
        slope(r, y, r + w, y + h, i % 2 ? SEAT : RIM);
        profile.push([r, y], [r + w, y + h]);
        continue;
      }
      riser(r, y, y + h, RISER);
      tread(r, r + w, y + h, i % 5 === 2 ? RIM : SEAT);
      profile.push([r, y], [r, y + h], [r + w, y + h]);
    }
  };
  riser(R0, 0.1, START, RIM);
  block(R0, WALK[0], START, LOWER);
  tread(WALK[0], WALK[1], Y1, RIM);
  profile.push([WALK[1], Y1]);
  riser(WALK[1], Y1, Y2, RIM);
  block(WALK[1], R1, Y2, UPPER);
  // The walk along the rim and the ruined wall behind it.
  tread(R1, 37.3, TOP, EARTH, 'stone');
  profile.push([37.3, TOP]);
  // Cut faces at both ends.
  for (const s of [-1, 1]) {
    for (let i = 1; i < profile.length; i++) {
      const [a, b] = [profile[i - 1], profile[i]];
      if (b[0] - a[0] < 0.01) continue;
      const p = [[s * a[0], -1.5, CZ], [s * b[0], -1.5, CZ], [s * b[0], b[1], CZ], [s * a[0], a[1], CZ]];
      fan(out, 'stone', s > 0 ? p : p.reverse(), GREY);
    }
  }
  if (detail > 1) {
    // Stairs: half steps down the wedges.
    const w = 0.42;
    const flight = (deg, r0, r1, y0, rows) => {
      const a = (deg * Math.PI) / 180,
        [c, s] = [Math.cos(a), Math.sin(a)];
      const Q = (r, v, y) => [r * c - v * s, y, CZ - r * s - v * c];
      for (let i = 0; i < rows; i++) {
        const g = (r1 - r0) / rows,
          r = r0 + g * i,
          y = y0 + RISE * i;
        const [p, q, Y] = [r - g * 0.42, r + 0.02, y + RISE / 2];
        if (p < r0 - 0.35) continue;
        quad4(out, 'marble', Q(p, -w, Y), Q(p, w, Y), Q(q, w, Y), Q(q, -w, Y), STAIR);
        quad4(out, 'marble', Q(p, w, y), Q(p, -w, y), Q(p, -w, Y), Q(p, w, Y), RISER);
        quad4(out, 'marble', Q(p, -w, y), Q(q, -w, y), Q(q, -w, Y), Q(p, -w, Y), RISER);
        quad4(out, 'marble', Q(q, w, y), Q(p, w, y), Q(p, w, Y), Q(q, w, Y), RISER);
      }
    };
    for (const d of [3, 39, 73.4, 106.6, 141, 177]) flight(d, R0, WALK[0], START, LOWER);
    for (const d of [2, 18.6, 38.5, 55.6, 73, 90, 107, 124.4, 141.5, 161.4, 178]) flight(d, WALK[1], R1, Y2, UPPER);
  }
  // Outer wall, ragged: sectors of their own height.
  const m = pick(detail, 6, 16, 32, 48);
  const [ri, ro] = [37.3, 40.2];
  for (let i = 0; i < m; i++) {
    const [a, b] = [(Math.PI * i) / m, (Math.PI * (i + 1)) / m];
    const west = i / m;
    const h = TOP + (detail === 0 ? 1.6 : 0.7 + 1.9 * noise(3 + i * 4.3) * (west > 0.72 ? 0.5 : 1));
    const base = -1.5;
    quad4(out, 'stone', AT(ro, a, base), AT(ro, b, base), AT(ro, b, h), AT(ro, a, h), GREY);
    quad4(out, 'stone', AT(ri, b, TOP - 0.05), AT(ri, a, TOP - 0.05), AT(ri, a, h), AT(ri, b, h), i % 2 ? STONE : PALE);
    quad4(out, 'stone', AT(ro, a, h), AT(ro, b, h), AT(ri, b, h), AT(ri, a, h), GREY);
    const lo = TOP - 0.05;
    quad4(out, 'stone', AT(ro, a, lo), AT(ro, a, h), AT(ri, a, h), AT(ri, a, lo), STONE);
    quad4(out, 'stone', AT(ri, b, lo), AT(ri, b, h), AT(ro, b, h), AT(ro, b, lo), STONE);
  }
}

function orchestra(out, detail) {
  // Floor of the orchestra, checkered in white and grey marble.
  const y = 0.2,
    n = pick(detail, 8, 16, 32, 48);
  const rim = Array.from({ length: n + 1 }, (_, i) => AT(R0 + 0.05, (Math.PI * i) / n, y));
  fan(out, 'marble', [[-R0 - 0.05, y, 0.2], [R0 + 0.05, y, 0.2], ...rim], TILE);
  if (detail > 1) {
    const s = 0.98;
    for (let i = -10; i <= 10; i++)
      for (let j = 0; j < 11; j++) {
        if ((i + j) & 1) continue;
        const [a, b] = [i * s - s / 2, -0.9 - j * s];
        if (Math.hypot(Math.abs(i * s) + s / 2, b - s - CZ) > 9.4) continue;
        quad4(out, 'marble', [a, y + 0.045, b], [a + s, y + 0.045, b], [a + s, y + 0.045, b - s], [a, y + 0.045, b - s], TILE_DARK);
      }
  }
  // Side passages, stage, and the marble front of the stage with its little stairs.
  abox(out, 'stone', [-18.7, -1.5, 0.1], [18.7, 0.45, 11.05], EARTH, { bottom: false });
  for (const s of [-1, 1]) abox(out, 'stone', [Math.min(s * 10.9, s * 18.7), -1.5, -1.02], [Math.max(s * 10.9, s * 18.7), 0.2, 0.12], EARTH, { bottom: false });
  if (detail > 0) abox(out, 'marble', [-15.2, 0.1, 0.05], [15.2, 1.3, 0.75], RIM, { bottom: false });
  if (detail > 1) {
    for (const x of [-9.6, 0, 9.6]) for (let i = 0; i < 4; i++) abox(out, 'marble', [x - 0.8, 0.15, 0.05 - 0.3 * (4 - i)], [x + 0.8, 0.2 + 0.27 * (i + 1), 0.06], i % 2 ? SEAT : RIM, { bottom: false });
    // Ruined podium of the scene front.
    for (let i = 0; i < 12; i++) {
      const x = -17.6 + i * 3.2;
      if ([0, 7.8].some((d) => Math.abs(Math.abs(x) - d) < 1.6)) continue;
      const h = 1.2 + noise(i * 2.3) * 0.9;
      abox(out, 'stone', [x - 1.4, 0.4, 8.6 + noise(i) * 0.5], [Math.min(18.7, x + 1.4), h, 11.05], TONES[i % 5], { bottom: false });
    }
    for (let i = 0; i < (detail === 3 ? 26 : 10); i++) {
      const [x, z] = [-15 + 30 * noise(i * 3.1 + 1), 2.4 + 4.4 * noise(i * 1.7 + 2)];
      const r = 0.25 + 0.4 * noise(i + 9);
      abox(out, 'stone', [x - r, 0.4, z - r * 0.7], [x + r, 0.45 + r, z + r * 0.7], i % 2 ? PALE : GREY, { bottom: false });
    }
  }
}

// ---------------------------------------------------------------------------------- the scene wall
const S = facade([0, 14.4], [1, 0]); // u is x, d runs out to the street
const DOOR = [-7.8, 0, 7.8];

function scene(out, detail) {
  const t = 3.4,
    end = 21.5;
  const front = Array.from({ length: 11 }, (_, i) => {
    const u = -19.5 + 3.9 * i;
    const door = DOOR.some((d) => Math.abs(d - u) < 0.1);
    return { u, half: 1.35, low: 0, spring: 4.3, depth: 1.1, through: door };
  });
  // Seen from the stage u runs the other way; the niches between the doors.
  const niches = [2.7, 5.2, 10.4, 12.9, 15.4].flatMap((u) => [u, -u]).map((u) => ({ u, half: 0.62, low: 2.3, spring: 4.7, depth: 0.7 }));
  const windows = [-14, -8.8, -3.9, 3.9, 8.8, 14].map((u) => ({ u, half: Math.abs(u) < 5 ? 0.85 : 1.05, low: 10, spring: 12.3, through: true }));
  const middle = { u: 0, half: 1.15, low: 9.4, spring: 12.6, depth: 1 };
  wall(out, S, [-end, end], t, [[-1.5, 7.6, front, niches], [7.6, 15.3, windows, [middle]]], detail, 11);
  crest(out, [-end, end], [11, 14.4], 15.3, detail, 5, 1);
  // The arch left standing over one of the windows.
  wall(out, facade([8.8, 13.6], [1, 0]), [-2.2, 2.2], 1.7, [[15.2, 20.2, [{ u: 0, half: 1.05, low: 16.1, spring: 18.3, through: true }], []]], detail, 31);
  if (detail === 0) return;
  // Moulding over the arcade and the stubs of the vaults that sprang from this wall.
  fbox(out, 'stone', S, -end, end, 7.25, 7.7, -0.1, 0.32, PALE, { bottom: true });
  const stubs = [-17.4, -11.6, -6, 6, 11.6, 17.4];
  stubs.forEach((u, i) => {
    const h = [11.4, 13.2, 12.2, 13.6, 12.6, 10.8][i];
    fbox(out, 'stone', S, u - 0.55, u + 0.55, 7.6, h, -0.1, 1.15, TONES[(i * 2 + 1) % 5], { bottom: true });
    if (detail > 1) fbox(out, 'stone', S, u - 0.4, u + 0.45, h - 0.05, h + 0.9, -0.1, 0.6, GREY);
  });
  if (detail < 2) return;
  // Piers and pedestals before the arcade.
  for (const u of [-13.6, -9.8, -1.95, 1.95, 9.8]) fbox(out, 'stone', S, u - 0.5, u + 0.5, -0.5, 1.4 + noise(u) * 1.2, 0.02, 0.95, PALE);
  // Beam holes of the stage floors.
  const I = facade([0, 11], [-1, 0]);
  for (let i = 0; i < 15; i++) {
    const u = -17 + i * 2.43;
    for (const v of [-0.42, 0.42]) flat(out, 'dark', I, u + v - 0.24, u + v + 0.24, 7.75, 8.5, 0.09, DEEP);
  }
}

/** Walls at the ends of the stage. */
function versura(out, s, detail) {
  // Inner face looks across the stage; u runs along the wall.
  const F = facade([s * 18.6, 5], [0, s]);
  const toU = (z) => s * (z - 5);
  const bounds = [toU(-1), toU(11.05)].sort((a, b) => a - b);
  const low = [{ u: toU(8.2), half: 1.15, low: 0.45, spring: 4.4, through: true }, { u: toU(5), half: 0.6, low: 2.3, spring: 4.6, depth: 0.7 }, { u: toU(1.2), half: 1, low: 0.2, spring: 3, through: true }];
  const high = [{ u: toU(7.4), half: 1.15, low: 9.6, spring: 12.2, through: true }];
  wall(out, F, bounds, 2.95, [[-1.5, 7.6, low, []], [7.6, 12.6, high.map((h) => ({ ...h, low: 8.6, spring: 10.9 })), []]], detail, 60 + s);
  // The wall climbs toward the scene wall and is broken off toward the seats.
  const X = [s * 18.6, s * 21.55].sort((a, b) => a - b);
  const pieces = [[6.4, 11.05, 14.9], [4.1, 6.45, 13.8], [1.6, 4.15, 13.2]];
  pieces.forEach(([z0, z1, h], i) => abox(out, 'stone', [X[0] + 0.02, 12.5, z0], [X[1] - 0.02, h, z1], TONES[(i + 1) % 5], { bottom: false }));
  crest(out, X, [6.4, 11.05], 14.9, detail, 71 + s, 0.8);
}

/** A tall wing wall behind the ends of the rows. */
function wing(out, s, detail) {
  const F = facade([0, 1.7], [1, 0]),
    t = 2.75;
  const span = (a, b) => [s * a, s * b].sort((p, q) => p - q);
  const hole = (x, half, low, spring, more = { through: true }) => ({ u: s * x, half, low, spring, ...more });
  // Foot: from the stage to the outer corner, with the passages to the seats.
  const foot = [hole(23.9, 1, 0.2, 3.2), hole(34.6, 0.95, 0.2, 2.8, { depth: 0.9, dark: true })];
  const mid = [hole(24.1, 1.05, 8.4, 11.4, { depth: 1.4 })];
  wall(out, F, span(21.5, 39), t, [[-1.5, 7.2, foot, []], [7.2, 13, mid, []]], detail, 80 + s);
  if (s > 0) {
    // East: three bays stand to the full height, two storeys of arches over the rim.
    const low = [29.2, 32.5, 35.8].map((x) => hole(x, 0.78, 15.7, 17.7)),
      high = [29.2, 32.5, 35.8].map((x) => hole(x, 1.12, 19.6, 23.4));
    wall(out, F, span(26.9, 39), t, [[12.9, 19, low, []], [19, 25.6, high, []]], detail, 90);
    crest(out, span(26.9, 39), [-1.05, 1.7], 25.6, detail, 23, 0.9);
    wall(out, F, span(23.6, 27), t, [[12.9, 17.6, [], []]], detail, 94);
    abox(out, 'stone', [25.2, 17.5, -1], [27, 20.6, 1.6], PALE, { bottom: false });
    crest(out, span(21.5, 25), [-1.05, 1.7], 13, detail, 29, 1.6);
    abox(out, 'stone', [38.95, -1.5, -1.05], [40.2, 18.4, 2.6], GREY, { bottom: false });
    if (detail > 1) for (const x of [27.7, 30.85, 34.15, 37.4]) fbox(out, 'stone', F, x - 0.4, x + 0.4, 7.2, 13.4 - noise(x) * 3, -0.05, 0.42, GREY, { bottom: true });
  } else {
    // West: one storey of arches, and the pier that rises over them all.
    const row = [28.6, 31.3, 34].map((x) => hole(x, 0.98, 15.7, 18.6));
    wall(out, F, span(26.6, 36), t, [[12.9, 21, row, []]], detail, 100);
    wall(out, F, span(35.95, 39), t, [[12.9, 20.4, [hole(37.5, 0.85, 15.7, 18.4)], []], [20.4, 26.8, [hole(37.5, 0.85, 21.4, 24.3)], []]], detail, 104);
    abox(out, 'stone', [-38.8, 26.75, -0.9], [-36.4, 27.5, 1.5], PALE, { bottom: false });
    crest(out, span(27.2, 36), [-1.05, 1.7], 21, detail, 37, 0.9);
    abox(out, 'stone', [-26.65, 12.9, -1], [-24.4, 17.2, 1.65], STONE, { bottom: false });
    abox(out, 'stone', [-24.5, 12.9, -1], [-22.6, 14.8, 1.6], GREY, { bottom: false });
    // The rebuilt end wall, smooth and grey.
    abox(out, 'stone', [-40.3, -1.5, -1.05], [-38.95, 20.6, 4.4], GREY, { bottom: false });
  }
  // The stair hall in front: floor and low broken walls.
  abox(out, 'stone', [span(21.5, 38.9)[0], -1.5, 1.6], [span(21.5, 38.9)[1], 0.25, 15.1], EARTH, { bottom: false });
  if (detail === 0) return;
  const low = [[26.4, 31, 3.4], [31, 35.4, 4.6], [35.4, 38.9, 3.1], [21.4, 23.2, 5.2]];
  low.forEach(([a, b, h], i) => abox(out, 'stone', [span(a, b)[0], 0, 13.3], [span(a, b)[1], h + (s > 0 ? -0.6 : 0), 15.05], TONES[(i * 2 + (s > 0 ? 1 : 4)) % 5], { bottom: false }));
  for (const [z0, z1, h] of [[1.6, 5.6, 9.2], [5.6, 9.4, 6.4], [9.4, 13.4, 4.2]]) abox(out, 'stone', [span(37, 39)[0], 0, z0], [span(37, 39)[1], h - (s > 0 ? 1.4 : 0), z1], z0 > 5 ? PALE : STONE, { bottom: false });
  if (detail > 1) for (const [z0, z1, h] of [[4.6, 9, 5.2], [9, 13.4, 3.2]]) abox(out, 'stone', [span(28.6, 30.2)[0], 0, z0], [span(28.6, 30.2)[1], h, z1], GREY, { bottom: false });
}

function build(out, detail) {
  cavea(out, detail);
  orchestra(out, detail);
  scene(out, detail);
  for (const s of [-1, 1]) {
    versura(out, s, detail);
    wing(out, s, detail);
  }
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['stone', 'marble', 'dark'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
