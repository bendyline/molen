/**
 * Angel Falls (Kerepakupai Vená) on the east wall of Auyán-tepui: the sheer Roraima sandstone of the
 * canyon behind the falls and round the buttress north of them, the two lower tiers that frame the
 * amphitheatre with forest on their ledges, the stream that leaves two notches below the rim, falls
 * clear of the rock and comes apart into mist, the boulder scree at its foot and the creek with its
 * second fall.
 *
 * Frame: X runs east and Z south of the anchor, Y is metres above 620 m. The plan of the walls and the
 * ground they stand in are models/site.mjs. A wall is a sheet drawn over fixed beds, set out and back by
 * joints, beds and noise (`relief`), with a lip of broken rock that runs back over the tableland; the
 * World's own ground steps down 34 m behind it. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { ROCK_HEIGHT, ROCK_WIDTH } from './rock-map.mjs';
import { gauya, ground, northTier, rim, southTier } from './site.mjs';

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  scrub: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Scrub and forest on the ledges',
    roughness: 0.97,
  },
  foam: { slot: 'trim', localRef: 'palette:#ffffff', name: 'White water', roughness: 0.9 },
  veil: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'Falling water',
    roughness: 1,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.055],
  },
  mist: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Mist',
    roughness: 1,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.018],
  },
};

const DATUM = 620;
const REF = 'palette:#ffffff';
const UV = [
  [0, 0],
  [1, 0],
  [1, 1],
];
const UP = [0.2, 0.95, 0];
const [BUFF, ORANGE, RUST, ROSE, GRAY, DARK, BLACK, PALE, WORLD, WET] = [
  '7e6e5e',
  '92704f',
  '765441',
  '73635a',
  '615c56',
  '4b4742',
  '353230',
  'a19484',
  '756a5c',
  '403c39',
].map(rgb);
const [LEAF, FERN, SHADE, MOSS, SUMMIT] = ['2f452e', '435637', '24361f', '4a5138', '4a4b3f'].map(rgb);
const WHITE = rgb('ffffff');
const [RAPID, TEA, RIVER] = ['9b8f7c', '3d3a34', '434d52'].map(rgb);

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], clamp(t)));
const ease = (t) => t * t * (3 - 2 * t);
const step = (a, b, x) => ease(clamp((x - a) / (b - a)));
const bump = (x, centre, half) => ease(clamp(1 - Math.abs(x - centre) / half));

function hash(i, j = 0, k = 0) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(k | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, seed = 0) {
  const i = Math.floor(x),
    j = Math.floor(y);
  const u = ease(x - i),
    v = ease(y - j);
  return lerp(
    lerp(hash(i, j, seed), hash(i + 1, j, seed), u),
    lerp(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), u),
    v,
  );
}
const fbm = (x, y, seed) =>
  noise(x, y, seed) * 0.55 +
  noise(x * 2.1, y * 2.1, seed + 7) * 0.3 +
  noise(x * 4.3, y * 4.3, seed + 13) * 0.15;

/** A wall's stations by distance along it: position, ground behind and in front, and the way out. */
function path(stations) {
  const at = [0];
  for (let i = 1; i < stations.length; i++)
    at.push(
      at[i - 1] +
        Math.hypot(stations[i][0] - stations[i - 1][0], stations[i][1] - stations[i - 1][1]),
    );
  const point = (s) => {
    let i = 0;
    while (i < at.length - 2 && at[i + 1] < s) i++;
    const t = clamp((s - at[i]) / (at[i + 1] - at[i]));
    return stations[i].map((v, k) => lerp(v, stations[i + 1][k], t));
  };
  const length = at.at(-1);
  return {
    length,
    at: (s) => {
      const p = point(s);
      const a = point(Math.max(0, s - 24)),
        b = point(Math.min(length, s + 24));
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return {
        e: p[0],
        n: p[1],
        behind: p[2],
        foot: p[3],
        out: [(b[1] - a[1]) / d, -(b[0] - a[0]) / d],
      };
    },
  };
}
const RIM = path(rim);
const SOUTH = path(southTier);
const NORTH = path(northTier);

const NOTCHES = [
  { n: 27, half: 8, floor: 1514 },
  { n: 69, half: 9, floor: 1509 },
];

/** Bedding planes, thin and thick beds in turn, from the canyon floor to above the rim. */
const BEDS = [];
for (let y = 690, i = 0; y < 1640; i++) {
  BEDS.push(y);
  y += 11 + 34 * hash(i, 3) ** 2 + (i % 5 === 2 ? 20 : 0);
}
const bedOf = (level) => {
  let i = 0;
  while (i < BEDS.length - 2 && BEDS[i + 1] <= level) i++;
  return i;
};
/** The beds lie not quite level: how far below their height they are met at `s`. */
const dip = (s, seed) =>
  30 * (noise(s / 240, 4, seed) - 0.5) + 6 * (noise(s / 52, 6, seed) - 0.5) + 2.4 * (noise(s / 17, 8, seed) - 0.5);

/** The joints a wall is broken along, by distance along it, and how deep a cleft runs in some. */
function jointsOf(line, seed) {
  const joints = [];
  for (let s = 8 + 12 * hash(0, seed, 50), k = 0; s < line.length - 8; k++) {
    const slab = seed === 1 && Math.abs(line.at(s).n) < 100;
    joints.push({ s, cleft: !slab && hash(k, seed, 51) > 0.8 ? 3.5 + 6 * hash(k, seed, 52) : 0 });
    s += 13 + 32 * Math.pow(hash(k, seed, 53), 1.5);
  }
  return joints;
}
const wallOf = (key, line, seed) => ({ key, line, seed, joints: jointsOf(line, seed) });
const WALLS = {
  rim: wallOf('rim', RIM, 1),
  south: wallOf('south', SOUTH, 31),
  north: wallOf('north', NORTH, 61),
};
/** Which block between two joints `s` lies in. */
const blockOf = (wall, s) => {
  let b = 0;
  while (b < wall.joints.length && wall.joints[b].s <= s) b++;
  return b;
};

/**
 * Ledges: on every few beds the rock below stands out for a run of 60 to 250 m, and plants hold there.
 * How much of a ledge bed `i` makes at `s`, 0 to 1.
 */
const ledgeAt = (i, s, seed) =>
  i % 3 === 1 ? step(0.4, 0.55, noise(s / 105, i * 3.7, seed + 40)) : 0;

/** How far one block of one bed stands out of the wall: great blocks of many beds, small ones of three. */
function stand(wall, s, block, bed) {
  const { seed } = wall;
  const tier = Math.floor(bed / 3);
  // Many joints are closed in a tier: the rock runs on over them.
  let small = block;
  while (small > 0 && hash(small, tier, seed + 2) > 0.52) small--;
  const great = Math.floor((block + 1 + 3 * hash(Math.floor(tier / 2), 9, seed)) / 4);
  return (
    (hash(great, Math.floor(tier / 2), seed) - 0.5) * 15 +
    (hash(small, tier, seed + 3) - 0.5) * 7.5 +
    (hash(bed, seed) - 0.5) * 9 * (0.15 + 0.85 * step(0.25, 0.75, noise(s / 70, bed * 1.7, seed)))
  );
}
/** The same, eased over `reach` metres round joints and beds for the levels too coarse to draw a step. */
function standing(wall, s, level, reach) {
  const block = blockOf(wall, s),
    bed = bedOf(level);
  const own = stand(wall, s, block, bed);
  if (!reach) return own;
  const left = wall.joints[block - 1],
    right = wall.joints[block];
  const near = left && (!right || s - left.s < right.s - s) ? left : right;
  const beside = near === left ? block - 1 : block + 1;
  const under = level - BEDS[bed] < BEDS[bed + 1] - level;
  const next = under ? Math.max(0, bed - 1) : bed + 1;
  const u = near ? 0.5 * clamp(1 - Math.abs(near.s - s) / reach) : 0;
  const v = 0.5 * clamp(1 - Math.min(level - BEDS[bed], BEDS[bed + 1] - level) / reach);
  return lerp(
    lerp(own, near ? stand(wall, s, beside, bed) : own, u),
    lerp(stand(wall, s, block, next), near ? stand(wall, s, beside, next) : own, u),
    v,
  );
}

/** How far the rock stands out of the wall's line, metres. `n` is the place along the canyon. */
function relief(wall, s, n, y, reach = 0) {
  const top = wall.key === 'rim';
  const { seed } = wall;
  const slab = top ? bump(n, -92, 92) * step(955, 1010, y) * step(1500, 1440, y) : 0;
  const calm = 1 - 0.72 * slab;
  const level = y + dip(s, seed);
  const bed = bedOf(level);
  // Under a ledge the rock stands out most at its edge and falls back to the wall below it.
  const height = BEDS[bed + 1] - BEDS[bed];
  const under = ledgeAt(bed + 1, s, seed) * clamp(1 - (BEDS[bed + 1] - level) / (height + 14)) * 7.5;
  const large = (fbm(s / 190, y / 300, seed + 5) - 0.5) * 36;
  const fine = (fbm(s / 31, y / 38, seed + 9) - 0.5) * 7;
  let d = large + (standing(wall, s, level, reach) + under) * calm + fine * (0.5 + 0.5 * calm);
  if (top) {
    // The face behind the falls leans out over its foot, with a shallow cave low on the left.
    const falls = bump(n, 45, 190);
    d = lerp(d, d * 0.62 - 11 * step(1480, 800, y), falls * 0.85);
    d -= 15 * bump(n, -38, 40) * bump(y, 852, 96);
    // A tilted ledge crosses to the right of the falls: the rock below it stands forward.
    d += 13 * step(60, 96, n) * step(1330, 1316, y + 0.25 * (n - 100));
    // Higher rock steps back toward the crest away from the falls.
    d -= (1 - falls) * 9 * step(1430, 1520, y);
  }
  return d;
}

/** How high the rock of the crest stands over the tableland: broken blocks and towers, each with a flat top. */
function crest(wall, s) {
  const block = blockOf(wall, s);
  const from = wall.joints[block - 1]?.s ?? 0,
    to = wall.joints[block]?.s ?? wall.line.length;
  if (wall.key !== 'rim') return 1.5 + 5 * hash(block, 78, wall.seed) + 2.4 * (noise(s / 9, 2, 41) - 0.5);
  const n = wall.line.at((from + to) / 2).n;
  const peaks =
    33 * bump(n, -58, 66) + 20 * bump(n, 118, 50) + 10 * bump(n, -190, 60) + 8 * bump(n, 300, 90);
  // A wide block is split again by a smaller joint, never so near its side that a tooth is left; its top is worn.
  const split = lerp(from + 8.5, to - 8.5, hash(block, 80));
  const half = to - from > 24 && hash(block, 79) > 0.35 && s > split ? 1 : 0;
  // The water has worn the rock down on both sides of its notches.
  const aside = Math.min(...NOTCHES.map((g) => Math.abs(wall.line.at(s).n - g.n)));
  const high =
    peaks * (0.66 + 0.5 * hash(block, half, 81)) +
    2 +
    10 * Math.pow(hash(block, half, 78), 1.5) +
    2.6 * (noise(s / 7, 5, 79) - 0.5);
  return high * lerp(0.4, 1, step(9, 34, aside));
}
function notch(n) {
  let cut = 0;
  let floor = 0;
  for (const g of NOTCHES) {
    const w = ease(clamp(1.7 - Math.abs(n - g.n) / g.half));
    if (w > cut) {
      cut = w;
      floor = g.floor;
    }
  }
  return { cut, floor };
}

/** The rock's color. `up` says how much it faces the sky, `tone` how light its own block is. */
function rockColor(wall, s, n, y, d, up, tone) {
  const top = wall.key === 'rim';
  const { seed } = wall;
  const patch = fbm(s / 75, y / 170, seed + 21);
  const vein = noise(s / 13, y / 520, seed + 22) * 0.7 + noise(s / 5.5, y / 300, seed + 27) * 0.3;
  const blot = fbm(s / 34, y / 85, seed + 23);
  let c = mix(BUFF, ROSE, step(0.36, 0.62, patch));
  c = mix(c, GRAY, step(0.5, 0.72, fbm(s / 120, y / 260, seed + 24)) * 0.8);
  if (top) {
    // Warm, clean rock left of the falls and high up; gray and black to the right and below.
    const warm =
      bump(n, -95, 125) * step(900, 1050, y) + 0.7 * bump(n, 60, 150) * step(1380, 1470, y);
    c = mix(c, mix(BUFF, ORANGE, step(0.4, 0.62, blot)), warm * 0.85);
    c = mix(c, RUST, bump(n, -48, 70) * step(0.45, 0.62, blot) * step(1500, 1300, y) * 0.75);
    const cold = step(52, 90, n) * step(420, 250, n) * step(1450, 1330, y);
    c = mix(c, mix(GRAY, DARK, step(0.4, 0.62, blot)), cold * 0.7);
    c = mix(c, DARK, step(960, 850, y) * bump(n, 0, 200) * 0.6);
    c = mix(c, BLACK, bump(n, -38, 40) * bump(y, 852, 92) * 0.9);
    // The rock the spray reaches is wet.
    const fallN = lerp(47, 38, step(1500, 1200, y));
    const reach = lerp(26, 70, step(1500, 820, y));
    c = mix(c, WET, step(reach, reach * 0.35, Math.abs(n - fallN)) * 0.8);
  }
  // Black water stains hang below the ledges.
  const stain = step(0.56, 0.76, vein) * (0.25 + 0.75 * noise(s / 55, y / 170, seed + 25));
  c = mix(c, BLACK, stain * 0.6);
  c = mix(c, PALE, step(0.62, 0.8, noise(s / 26, y / 48, seed + 26)) * 0.38);
  if (d < -9) c = mix(c, BLACK, clamp((-9 - d) / 16) * 0.35);
  // Plants hold on every slope that is not sheer, most of all on the buttress to the right.
  const grip = top ? lerp(0.36, 0.22, step(70, 150, n)) : 0.27;
  if (y < 1490) {
    const held = step(grip, grip + 0.4, up + 0.5 * (noise(s / 11, y / 9, seed + 28) - 0.5));
    const where = step(0.38, 0.62, fbm(s / 38, y / 46, seed + 34));
    c = mix(c, mix(MOSS, LEAF, noise(s / 19, y / 15, seed + 29)), held * (0.12 + 0.8 * where));
  }
  const shade = 0.93 + 0.14 * tone;
  return c.map((v) => clamp(v * shade));
}

const faceUp = (a, b, c) => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n);
  return l < 1e-3 ? undefined : n[1] / l;
};
/** A triangle with a color at each corner where the mesh takes that, else one flat color. */
function face(out, slot, points, info) {
  if (out.addFace) {
    out.addFace(slot, points, info);
    return;
  }
  const up = faceUp(...points);
  if (up === undefined) return;
  const [a, b, c] = [0, 1, 2].map((corner) => info.paint(corner, up));
  tri(
    out,
    slot,
    ...points,
    a.map((v, i) => (v + b[i] + c[i]) / 3),
  );
}

/**
 * What the sheet of a wall is drawn on: `near` metres between stations in the part that is looked at,
 * `far` toward its ends, `rise` between rows (`deep` low down), and the rows of the lip behind the edge.
 * The nearest level has a pair of lines at every joint and every bed, so that both are real steps.
 */
const GRIDS = [
  { near: 62, far: 95, rise: 92, deep: 92, lip: [0, 16, 46] },
  { near: 27, far: 44, rise: 42, deep: 42, lip: [0, 14, 46] },
  { near: 14.4, far: 23, rise: 20, deep: 23, lip: [0, 9, 26, 46] },
  { near: 6.8, far: 18, rise: 7.3, deep: 12, lip: [0, 4.4, 5.6, 13, 14.4, 25, 27, 46], crisp: true },
];

/** Stations along a wall. A `held` one stays where it is; the others wander, so no line runs up the wall. */
function stationsOf(wall, grid) {
  const { line, joints } = wall;
  const wide = (s) => {
    if (wall.key !== 'rim') return grid.crisp ? 17.5 : lerp(grid.near, grid.far, 0.7);
    const { n } = line.at(s);
    return lerp(grid.near, grid.far, clamp(Math.max(-110 - n, n - 330) / 90));
  };
  const lines = [{ s: 0, held: true }];
  const fill = (to) => {
    const from = lines.at(-1).s;
    const count = Math.max(1, Math.round((to - from) / wide((from + to) / 2)));
    for (let k = 1; k < count; k++) lines.push({ s: lerp(from, to, k / count), held: false });
  };
  if (grid.crisp)
    for (const joint of joints) {
      const half = joint.cleft ? 2.1 : 0.55;
      fill(joint.s - half);
      lines.push({ s: joint.s - half, held: true, wears: -1 });
      if (joint.cleft) lines.push({ s: joint.s, held: true, cleft: joint.cleft });
      lines.push({ s: joint.s + half, held: true, wears: 1 });
    }
  fill(line.length);
  lines.push({ s: line.length, held: true });
  return lines;
}
/** Rows up a wall, in the height of its beds. */
function rowsOf(wall, grid) {
  const rows = [];
  if (grid.crisp)
    for (let i = 0; i + 1 < BEDS.length; i++) {
      const from = BEDS[i] + 0.45,
        to = BEDS[i + 1] - 0.45;
      const count = Math.max(1, Math.round((to - from) / (from > 1190 ? grid.rise : grid.deep)));
      for (let k = 0; k <= count; k++)
        rows.push({
          level: lerp(from, to, k / count),
          held: k === 0 || k === count,
          wears: k === 0 ? 1 : -1,
        });
    }
  else
    for (let level = 700, j = 0; level < 1640; j++) {
      rows.push({ level, held: false });
      level += (level > 1190 ? grid.rise : grid.deep) * (0.72 + 0.56 * hash(j, 11, wall.seed));
    }
  return rows;
}

/** Where a triangle lies on the drawn rock, from its corners along, out of and up the wall: seen along the way it is thinnest. */
function onRock(corners, u = 0, v = 0) {
  const [along, out, up] = [0, 1, 2].map((axis) => {
    const values = corners.map((corner) => corner[axis]);
    return Math.max(...values) - Math.min(...values);
  });
  const flat = up < along && up < out * 0.8;
  const side = !flat && along < out * 0.8;
  return corners.map(([a, d, y]) => [
    u + (side ? d : a) / ROCK_WIDTH,
    v - (flat ? d : y) / ROCK_HEIGHT,
  ]);
}

/** The free ends of a wall turn into the World's own cliff; the others stand inside the wall of the falls. */
const fromEnd = (wall, s) =>
  wall.key === 'south' ? s : wall.key === 'north' ? wall.line.length - s : Math.min(s, wall.line.length - s);

function drawWall(out, key, level) {
  const wall = WALLS[key];
  const { line, seed } = wall;
  const grid = GRIDS[level];
  const reach = grid.crisp ? 0 : grid.near * 0.6;
  const rows = rowsOf(wall, grid);
  const wander = (s, y) =>
    (13 * (noise(s / 60, y / 110, seed + 6) - 0.5) + 3 * (noise(s / 34, y / 30, seed + 7) - 0.5)) *
    clamp(Math.min(s, line.length - s) / 40) *
    (key === 'rim' ? step(38, 80, Math.abs(line.at(s).n - 47)) : 1);
  const columns = stationsOf(wall, grid).map((station, i) => {
    const { s } = station;
    const p = line.at(s);
    const tuck = 30 * ease(clamp(1 - fromEnd(wall, s) / 34));
    const gate = key === 'rim' ? notch(p.n) : { cut: 0, floor: 0 };
    const top = lerp(p.behind + crest(wall, s), gate.floor, gate.cut) - tuck * 0.25;
    return { ...p, ...station, i, top, tuck, gate, base: p.foot - 16, tone: blockOf(wall, s) };
  });
  // Where a point of the sheet stands: `s` and `y` say which rock it is, the result where that is.
  const place = (c, y, s = c.s, back = 0) => {
    const at = s + wander(s, Math.min(y, c.top));
    const p = line.at(at);
    // A cleft opens and closes on its way up.
    const cleft = c.cleft
      ? c.cleft * step(0.3, 0.52, noise(y / 120, c.i, seed + 8)) * (0.6 + 0.6 * noise(y / 44, c.i, seed + 12))
      : 0;
    const d = (relief(wall, s, p.n, y, reach) - cleft) * (1 - back / 46) - c.tuck - back;
    return { point: [p.e + p.out[0] * d, y - DATUM, -(p.n + p.out[1] * d)], s, n: p.n, y, d, at };
  };
  const corners = new Map();
  const corner = (c, k) => {
    const id = c.i * 1000 + k;
    if (corners.has(id)) return corners.get(id);
    const row = rows[k];
    const inside = c.i > 0 && c.i < columns.length - 1;
    const beside = inside ? Math.min(columns[c.i + 1].s - c.s, c.s - columns[c.i - 1].s) : 0;
    // An edge at a joint is worn back here and there, away from the joint; so is the edge of a bed.
    const worn = 2.6 * Math.pow(hash(c.i, k, seed + 5), 2.2);
    const s = c.held
      ? c.s + (inside && c.wears ? c.wears * worn : 0)
      : c.s + (hash(c.i, k, seed + 5) - 0.5) * 0.6 * beside;
    const above = rows[k + 1]?.level ?? row.level;
    const lift = row.held
      ? row.wears * 2.2 * Math.pow(hash(c.i, k, seed + 4), 2)
      : (hash(c.i, k, seed + 4) - 0.5) * 0.45 * (above - row.level);
    const y = row.level + lift - dip(s, seed);
    const made = y < c.top ? place(c, y, s) : place(c, c.top);
    corners.set(id, made);
    return made;
  };
  const paint = (three) => {
    const bed = bedOf(three[0].y / 3 + three[1].y / 3 + three[2].y / 3 + dip(three[0].s, seed));
    const tone = 0.62 * hash(three[0].block, Math.floor(bed / 3), seed + 30) + 0.38 * hash(bed, seed, 31);
    return (index, up) => {
      const v = three[index];
      const color = rockColor(wall, v.at, v.n, v.y, v.d, up, tone);
      const edge = ease(clamp(1 - fromEnd(wall, v.s) / 360));
      return up < 0.34 ? mix(color, WORLD, edge * 0.92) : color;
    };
  };
  // Each three beds show another part of the drawn rock, so that it does not repeat up the wall.
  const chart = (three) => {
    const bed = bedOf(three[0].y / 3 + three[1].y / 3 + three[2].y / 3 + dip(three[0].s, seed));
    const tier = Math.floor(bed / 3);
    return onRock(
      three.map((v) => [v.at, v.d, v.y + dip(v.s, seed)]),
      hash(tier, seed, 32),
      hash(tier, seed, 33),
    );
  };
  const draw3 = (a, b, c) => {
    const points = [a.point, b.point, c.point];
    const up = faceUp(...points);
    if (up === undefined) return;
    face(out, 'rock', points, { uv: chart([a, b, c]), paint: paint([a, b, c]) });
  };
  for (const c of columns) c.block = blockOf(wall, c.s);
  for (let i = 0; i + 1 < columns.length; i++) {
    const p = columns[i],
      q = columns[i + 1];
    const base = Math.min(p.base, q.base);
    const block = Math.max(p.block, q.block);
    for (let j = 0; j + 1 < rows.length; j++) {
      if (rows[j + 1].level - dip(p.s, seed) < base) continue;
      const [a, b, c, d] = [corner(p, j), corner(q, j), corner(q, j + 1), corner(p, j + 1)].map((v) => ({
        ...v,
        block,
      }));
      if (a.y >= p.top && b.y >= q.top) break;
      // The shorter way across follows the rock; the other would cut a corner off it.
      const one = Math.hypot(...a.point.map((v, k) => v - c.point[k])),
        two = Math.hypot(...b.point.map((v, k) => v - d.point[k]));
      if (one < two) {
        draw3(a, b, c);
        draw3(a, c, d);
      } else {
        draw3(a, b, d);
        draw3(b, c, d);
      }
    }
  }
  drawLip(out, wall, columns, grid, place);
}

/** The lip: broken rock running back in steps over the tableland, or over the forest of a ledge. */
function drawLip(out, wall, columns, grid, place) {
  const rim = wall.key === 'rim';
  const { lip } = grid;
  // The rows come in pairs where the lip steps, so each block keeps its height across its own band.
  const band = lip.map((_, k) => (grid.crisp ? Math.ceil(k / 2) : k));
  const sheet = columns.map((c) =>
    lip.map((back, k) => {
      const t = back / 46;
      const worn = hash(c.block, band[k], 82);
      const stands = (c.top - c.behind) * Math.pow(1 - t, 1.25) * (band[k] === 0 ? 1 : 0.5 + 0.7 * worn);
      const rough = (rim ? 5 : 2) * (noise(c.s / 13, back / 9, 95) - 0.5) * Math.min(1, 6 * t) * (1 - t);
      const y =
        k === lip.length - 1
          ? c.behind + 0.9
          : lerp(c.behind + stands + rough + 1.2 * t, c.gate.floor, c.gate.cut * (1 - t));
      const v = place(c, c.top, c.s, back);
      return { ...v, y, point: [v.point[0], y - DATUM, v.point[2]], back };
    }),
  );
  const paint = (three, block) => (index, up) => {
    const v = three[index];
    const t = v.back / 46;
    const bare = rockColor(wall, v.at, v.n, Math.min(v.y, 1486), v.d + v.back, 0, hash(block, 7, 30));
    const worn = mix(mix(GRAY, ROSE, 0.4 * noise(v.at / 30, 3, 92)), DARK, 0.4 * noise(v.at / 8, v.back / 6, 93));
    // The sides of the blocks are bare; their tops and all that lies away from the edge have weathered dark.
    const flat = step(0.3, 0.75, up);
    let c = mix(mix(bare, worn, 0.35), rim ? mix(worn, SUMMIT, 0.35 + 0.6 * t) : worn, Math.max(flat, t));
    const green = rim ? step(0.42, 0.7, noise(v.at / 14, v.back / 8, 91)) * 0.8 : 0.95;
    c = mix(c, rim ? MOSS : LEAF, flat * green);
    return c;
  };
  for (let i = 0; i + 1 < sheet.length; i++)
    for (let k = 0; k + 1 < lip.length; k++) {
      const [a, b, c, d] = [sheet[i][k], sheet[i + 1][k], sheet[i + 1][k + 1], sheet[i][k + 1]];
      const block = Math.max(columns[i].block, columns[i + 1].block);
      const pair =
        Math.abs(a.y - c.y) < Math.abs(b.y - d.y)
          ? [
              [a, b, c],
              [a, c, d],
            ]
          : [
              [a, b, d],
              [b, c, d],
            ];
      for (const three of pair) {
        const points = three.map((v) => v.point);
        const up = faceUp(...points);
        if (up === undefined || (!grid.crisp && up < 0.02)) continue;
        // Seen from above there are no beds: the drawing is laid askew and long, so that none run there.
        const uv =
          up > 0.6
            ? three.map((v) => [
                (0.87 * v.at + 0.5 * v.back) / ROCK_WIDTH,
                (0.87 * v.back - 0.5 * v.at) / (2.6 * ROCK_HEIGHT),
              ])
            : onRock(three.map((v) => [v.at, v.back, v.y]));
        face(out, 'rock', points, { uv, paint: paint(three, block) });
      }
    }
}

/** A crown of leaves: a lumpy dome, sharp enough to read as a tree among the World's own. */
function crown(out, x, y, z, radius, height, key, sides) {
  const tint = mix(hash(key, 1) > 0.6 ? FERN : LEAF, SHADE, 0.55 * hash(key, 2));
  const ring = (r, h, turn) =>
    Array.from({ length: sides }, (_, k) => {
      const a = ((k + turn) * 2 * Math.PI) / sides;
      const w = r * (0.82 + 0.36 * hash(key, k, 3));
      return [x + Math.cos(a) * w, y + h * (0.9 + 0.2 * hash(key, k, 4)), z - Math.sin(a) * w];
    });
  const low = ring(radius * 0.82, height * 0.12, 0),
    high = ring(radius, height * 0.6, 0.5);
  const tip = [x, y + height, z];
  const [dark, lit] = [mix(tint, SHADE, 0.75), mix(tint, FERN, 0.3 * hash(key, 5))];
  const leaves = (a, b, c, colors) => face(out, 'scrub', [a, b, c], { paint: (corner) => colors[corner] });
  for (let k = 0; k < sides; k++) {
    const m = (k + 1) % sides;
    leaves(low[k], low[m], high[k], [dark, dark, tint]);
    leaves(low[m], high[m], high[k], [dark, tint, tint]);
    leaves(high[k], high[m], tip, [tint, tint, lit]);
  }
}

function planting(out, wall, level) {
  if (level < 2) return;
  const every = level === 3 ? 9 : 23;
  const { line } = WALLS[wall];
  const sides = 4;
  const size = level === 3 ? 1 : 1.7;
  for (let s = 6, k = 0; s < line.length - 6; s += every, k++) {
    const c = line.at(s + every * 0.6 * hash(k, 1, 7));
    const plant = (back, y, r, tall, key) =>
      crown(out, c.e - c.out[0] * back, y - DATUM, -(c.n - c.out[1] * back), r, tall, key, sides);
    if (wall === 'rim') {
      // Low scrub in the hollows of the crest.
      if (hash(k, 2, 7) > 0.42 || Math.abs(c.n - 47) < 42) continue;
      const r = (2.2 + 2.4 * hash(k, 4, 7)) * size;
      plant(20 + 22 * hash(k, 3, 7), c.behind + 1, r, r * 1.1, k + 4000);
      continue;
    }
    for (let row = 0; row < (level === 3 ? 3 : 2); row++) {
      if (hash(k, row, 8) < 0.12) continue;
      const back = row === 0 ? 3 + 5 * hash(k, row, 9) : 13 * row + 3 + 10 * hash(k, row, 9);
      const r = (4 + 4.4 * hash(k, row, 10)) * size;
      plant(
        back * (level === 3 ? 1 : 1.5),
        c.behind + 2.5 - (row === 0 ? 3 : 0),
        r,
        r * (1.5 + 0.7 * hash(k, row, 11)),
        k * 5 + row,
      );
    }
  }
}

/** Plants along the ledges, thick on the walls away from the falls and few on the clean slab. */
function ledgePlants(out, wall, level) {
  if (level < 2) return;
  const { line, seed } = WALLS[wall];
  const every = level === 3 ? 9 : 27;
  for (let s = 10, k = 0; s < line.length - 10; s += every, k++) {
    const c = line.at(s);
    for (let i = 1; i < BEDS.length; i += 3) {
      const bed = BEDS[i] - dip(s, seed);
      if (bed < c.foot + 25 || bed > c.behind - 18) continue;
      const run = ledgeAt(i, s, seed);
      const bare = wall === 'rim' && c.n > -165 && c.n < 84 ? 0.8 : 0.12;
      if (run < 0.4 || hash(k, i, 12) < bare) continue;
      const below = relief(WALLS[wall], s, c.n, bed - 1.5);
      const d = below - 2.5 * hash(k, i, 14);
      const r = (1.3 + 4.4 * Math.pow(hash(k, i, 13), 2.4)) * (level === 3 ? 1 : 1.8);
      const rise = 9 * (hash(k, i, 15) - 0.6);
      crown(out, c.e + c.out[0] * d, bed - 1.5 + rise - DATUM, -(c.n + c.out[1] * d), r, r * 1.15, k * 71 + i, 4);
    }
  }
}

function groundAt(e, n) {
  const u = clamp((e - ground.east) / ground.step, 0, ground.rows[0].length - 1.001),
    v = clamp((n - ground.north) / ground.step, 0, ground.rows.length - 1.001);
  const i = Math.floor(u),
    j = Math.floor(v);
  return lerp(
    lerp(ground.rows[j][i], ground.rows[j][i + 1], u - i),
    lerp(ground.rows[j + 1][i], ground.rows[j + 1][i + 1], u - i),
    v - j,
  );
}

/** The path of the falls: t runs from the lip to the pool. The second strand joins the first. */
const LANDING = { e: 76, n: 37, y: 752 };
function fallAt(t, strand = 0) {
  const lip = strand === 0 ? { e: 13, n: 27, y: 1515 } : { e: 34, n: 68, y: 1510 };
  const join = 1 - Math.pow(clamp(1 - t / 0.36), 1.5);
  const n = lerp(lip.n, LANDING.n, strand === 0 ? t : clamp(join * 0.8 + t * 0.2));
  const e =
    lerp(lip.e, LANDING.e, 1 - Math.pow(1 - t, 1.7)) + (strand === 1 ? -4 * join : 0);
  return [
    e + 2.5 * Math.sin(t * 11),
    lerp(lip.y, LANDING.y, t),
    n + 3.2 * Math.sin(t * 8.4 + 1) * t,
  ];
}
const halfWidth = (t) => 4.4 + 11 * Math.pow(t, 0.8) + 22 * Math.pow(t, 2.6);

/**
 * A face of water or mist. All of one body is lit alike, as spray is: with a normal of its own each
 * facet of a sheet would catch the light by itself, and the falls would look folded out of paper.
 * `color` is one color, or one for each corner.
 */
function soft(out, slot, a, b, c, color, light = [0.9, 0.44, 0]) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n);
  if (l < 1e-6) return;
  // The light's share shrinks until the normal still lies on the side the face is seen from.
  let m, k;
  for (let own = 0.12; ; own *= 1.7) {
    m = n.map((q, i) => (q / l) * own + light[i]);
    k = Math.hypot(...m);
    if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0.05 * l * k) break;
  }
  const flat = out.addFace || !Array.isArray(color[0]);
  const tint = flat ? color : color[0].map((v, i) => (v + color[1][i] + color[2][i]) / 3);
  out.addTriangle(slot, REF, [a, b, c], [m[0] / k, m[1] / k, m[2] / k], UV, tint);
}

/** A strand of falling water: an arc of quads that bulges to the east, pointed at both ends. */
function strand(out, slot, spec) {
  const { from, to, steps, offset, half, lift, seed, color, points = true, source = 0 } = spec;
  const arcs = 3;
  const rows = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps,
      t = lerp(from, to, u);
    const [e, y, n] = fallAt(t, source);
    const w = halfWidth(t);
    const taper = points
      ? Math.pow(Math.sin(Math.PI * clamp(0.04 + u * 0.92)), 0.7)
      : lerp(0.75, 1, clamp(u * 4));
    const r = Math.max(0.35, half * w * taper * (0.5 + noise(u * steps * 0.7, seed, 101)));
    const sway = offset * w + w * 0.34 * (noise(t * 11, seed, 102) - 0.5);
    rows.push(
      Array.from({ length: arcs + 1 }, (_, k) => {
        const a = lerp(-1.25, 1.25, k / arcs);
        return [
          e + lift + r * 0.55 * Math.cos(a),
          y - DATUM,
          -(n + sway + (r * Math.sin(a)) / Math.sin(1.25)),
        ];
      }),
    );
  }
  for (let i = 0; i < steps; i++)
    for (let k = 0; k < arcs; k++) {
      const a = rows[i + 1][k],
        b = rows[i + 1][k + 1],
        c = rows[i][k + 1],
        d = rows[i][k];
      soft(out, slot, a, b, c, color);
      soft(out, slot, a, c, d, color);
    }
}

/** A narrow white core inside sheets that widen, thin out and fray, and rockets of spray that leave them. */
function fallingWater(out, level) {
  const fine = [6, 12, 22, 40][level];
  const half = Math.ceil(fine / 2);
  const white = mix(WHITE, rgb('e3edf2'), 0.25);
  const core = { offset: 0, seed: 1, color: white, lift: 0, half: 0.24 };
  strand(out, 'foam', { ...core, from: 0, to: 0.62, steps: fine });
  strand(out, 'foam', { ...core, from: 0, to: 0.36, steps: half, half: 0.32, seed: 2, source: 1 });
  const sheets = [2, 3, 5, 8][level];
  for (let k = 0; k < sheets; k++) {
    const wide = lerp(0.3, 1.12, (k + 1) / sheets);
    const sheet = { half: wide, lift: 1 + k * 0.7, color: WHITE, points: false, from: 0 };
    const drift = (hash(k, 1, 24) - 0.5) * 0.24;
    strand(out, 'veil', { ...sheet, offset: drift, to: 1, steps: fine, seed: 3 + k * 2 });
    if (k % 2 === 0)
      strand(out, 'veil', { ...sheet, offset: -drift, to: 0.44, steps: half, seed: 4 + k * 2, source: 1 });
  }
  const rockets = [0, 14, 44, 122][level];
  for (let k = 0; k < rockets; k++) {
    const from = 0.03 + 0.82 * Math.pow(hash(k, 1, 20), 0.85);
    const side = (hash(k, 3, 20) - 0.5) * 2;
    const solid = k % 5 === 0 && Math.abs(side) < 0.5 && from < 0.55;
    strand(out, solid ? 'foam' : 'veil', {
      from,
      to: Math.min(1, from + 0.1 + 0.24 * hash(k, 2, 20)),
      steps: level === 3 ? 5 : 4,
      offset: side * (0.6 + 0.45 * from),
      half: 0.12 + 0.24 * hash(k, 4, 20) * (solid ? 0.6 : 1),
      lift: 3 + 8 * hash(k, 5, 20) * from,
      seed: k + 10,
      color: mix(WHITE, rgb('dfe9ee'), hash(k, 7, 20) * 0.5),
      source: from < 0.24 && hash(k, 6, 20) > 0.55 ? 1 : 0,
    });
  }
}

/** A soft billow: the sunward half of an uneven ball. No face turns from the light, or it would throw a shadow. */
function billow(out, slot, [e, y, n], [re, ry, rn], seed, detail, color) {
  const across = detail,
    down = Math.max(3, detail - 2);
  const p = (i, k) => {
    const a = lerp(-1.2, 1.2, i / across),
      b = lerp(-0.3, 1.4, k / down);
    const q = 0.86 + 0.28 * noise(i * 0.6 + seed * 3.1, k * 0.6, 111);
    return [
      e + re * q * Math.cos(a) * Math.cos(b),
      y + ry * q * Math.sin(b) - DATUM,
      -(n + rn * q * Math.sin(a) * Math.cos(b)),
    ];
  };
  for (let i = 0; i < across; i++)
    for (let k = 0; k < down; k++) {
      const a = p(i, k),
        b = p(i + 1, k),
        c = p(i + 1, k + 1),
        d = p(i, k + 1);
      soft(out, slot, a, b, c, color);
      soft(out, slot, a, c, d, color);
    }
}
/** From close folds round the foot of the falls to thin sheets that drift down the canyon. */
function mistBank(out, level) {
  const count = [4, 10, 26, 70][level];
  const detail = [4, 5, 6, 6][level];
  for (let k = 0; k < count; k++) {
    const low = hash(k, 1, 30);
    const y = LANDING.y + 4 + 190 * Math.pow(low, 1.8);
    const e = LANDING.e - 22 + 84 * hash(k, 2, 30) * (1 - low * 0.6);
    const n = LANDING.n + (hash(k, 3, 30) - 0.5) * 130 * (1 - 0.5 * low);
    const size = 13 + 40 * hash(k, 4, 30);
    billow(out, 'mist', [e, y, n], [size * 0.7, size * (0.55 + 0.75 * low), size], k, detail, WHITE);
  }
  if (level < 2) return;
  for (let k = 0; k < 9; k++) {
    const t = 0.42 + 0.05 * k;
    const [e, y, n] = fallAt(t);
    const w = halfWidth(t);
    const at = [e + 4, y, n + 10 * (hash(k, 5, 30) - 0.3)];
    billow(out, 'mist', at, [w * 0.9, 46, w * 1.35], k + 60, detail, WHITE);
  }
}

/** The river on the tableland (east, north, half width, height above the sea where the ground's own will not do). */
const RIVER_ON_TOP = [
  ...gauya.map(([e, n, bed], i) => [e, n, 2.2 + (1.8 * i) / gauya.length, bed + 0.9]),
  [-268, -4, 4.5],
  [-236, 6, 5],
  [-200, 2, 5],
  [-160, 10, 5.5],
  [-122, 48, 5.5],
  [-86, 68, 6],
  [-56, 60, 7.5, 1508.5],
];
/** Where it parts for the two notches. */
const TO_THE_LIPS = [
  [
    [-56, 60, 7.5, 1508.5],
    [-34, 49, 5.5, 1513],
    [-14, 34, 5, 1514.6],
    [13.5, 27, 5, 1514.8],
  ],
  [
    [-56, 60, 7.5, 1508.5],
    [-32, 64, 5, 1512.4],
    [-10, 68, 4.5, 1511.4],
    [32, 68, 4.2, 1510.2],
  ],
];
/** A course through its points without corners (a Catmull-Rom curve), `count` steps from each to the next. */
function curved(points, i, t) {
  const at = (k) => points[Math.min(points.length - 1, Math.max(0, k))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return [0, 1, 2].map(
    (k) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * t +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
  );
}
/** The creek (east, north, half width) from the pool down. */
const CREEK = [
  [78, 38, 13],
  [104, 42, 10],
  [128, 45, 7],
  [152, 52, 5],
  [180, 52, 5.5],
  [210, 58, 4.5],
  [240, 60, 5],
  [270, 54, 4.5],
  [300, 52, 5],
  [340, 40, 4.5],
  [380, 28, 5],
  [425, 10, 4.5],
  [470, -6, 5.5],
  [515, -28, 5.5],
  [560, -48, 6.5],
  [600, -60, 9],
  [619, -65, 11],
];
const BELOW = [
  [640, -70, 12],
  [656, -71, 9],
  [676, -66, 5.5],
  [700, -54, 1.5],
];
function stream(out, line, level, bright) {
  const pieces = [];
  const gap = [80, 34, 13, 6][level];
  for (let i = 0; i + 1 < line.length; i++) {
    const [e0, n0, w0] = line[i],
      [e1, n1, w1] = line[i + 1];
    const count = Math.max(1, Math.round(Math.hypot(e1 - e0, n1 - n0) / gap));
    for (let k = 0; k < count; k++)
      pieces.push([lerp(e0, e1, k / count), lerp(n0, n1, k / count), lerp(w0, w1, k / count)]);
  }
  pieces.push(line.at(-1));
  const rows = pieces.map(([e, n, w], i) => {
    const a = pieces[Math.max(0, i - 1)],
      b = pieces[Math.min(pieces.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const side = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const wide = w * (0.5 + 0.55 * noise(i * 0.7, 3, 120));
    return [-1, -0.35, 0.35, 1].map((v) => {
      const q = wide * v * (0.85 + 0.3 * hash(i, Math.round(v * 9), 121));
      const x = e + side[0] * q,
        y = n + side[1] * q;
      return [x, groundAt(x, y) + (Math.abs(v) === 1 ? 1.2 : 3.2) - DATUM, -y];
    });
  });
  for (let i = 0; i + 1 < rows.length; i++)
    for (let k = 0; k < 3; k++) {
      const froth = noise(i * 0.9, k * 2.3, 122);
      const color = mix(RAPID, WHITE, step(bright, bright + 0.55, froth + (k === 1 ? 0.15 : 0)));
      const quad = [rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1]];
      soft(out, 'foam', quad[0], quad[1], quad[2], color, UP);
      soft(out, 'foam', quad[0], quad[2], quad[3], color, UP);
    }
}

/** The dark river of the tableland between its banks of rock; it whitens as it nears the edge. */
function summitRiver(out, level) {
  const lay = (line, toLip) => {
    const pieces = [];
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      // Far from the falls the stream is a few metres wide, and nobody is near it.
      const gap = [80, 40, 16, 7][level] * (b[0] < -240 ? 2.6 : 1);
      const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      const height = (p) => p[3] ?? groundAt(p[0], p[1]) + 1.1;
      for (let k = 0; k < count + (i + 2 === line.length ? 1 : 0); k++) {
        const t = k / count;
        const [e, n, w] = curved(line, i, t);
        const own = a[3] === undefined && b[3] === undefined;
        pieces.push([e, n, w, own ? groundAt(e, n) + 1.1 : lerp(height(a), height(b), t)]);
      }
    }
    const rows = pieces.map(([e, n, w, y], i) => {
      const a = pieces[Math.max(0, i - 1)],
        b = pieces[Math.min(pieces.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const side = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const near = toLip ? step(0.1, 0.9, i / (pieces.length - 1)) : 0;
      return [-1.7, -1, 0, 1, 1.7].map((v) => {
        const wide = w * (0.6 + 0.75 * noise(e / 11 + v * 3, n / 11, 125));
        const rapid = step(0.6, 0.85, noise(e / 6 + v, n / 6, 126)) * 0.45;
        return {
          point: [
            e + side[0] * wide * v,
            y - (Math.abs(v) > 1 ? Math.max(3.4, e < -300 ? 0 : y - groundAt(e, n) + 1) : 0) - DATUM,
            -(n + side[1] * wide * v),
          ],
          water: mix(RIVER, WHITE, Math.max(near * (v === 0 ? 0.9 : 0.62), rapid)),
          bank: mix(SUMMIT, TEA, hash(i, Math.round(v * 10), 127)),
        };
      });
    });
    for (let i = 0; i + 1 < rows.length; i++)
      for (let k = 0; k < 4; k++) {
        const [slot, tint] = k === 0 || k === 3 ? ['rock', 'bank'] : ['foam', 'water'];
        const [a, b, c, d] = [rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1]];
        for (const three of [
          [a, b, c],
          [a, c, d],
        ])
          soft(
            out,
            slot,
            ...three.map((v) => v.point),
            three.map((v) => v[tint]),
            UP,
          );
      }
  };
  const every = [9, 6, 3, 1][level];
  lay(
    RIVER_ON_TOP.filter((_, i) => i >= gauya.length || i % every === 0),
    false,
  );
  for (const branch of TO_THE_LIPS) lay(branch, true);
}

function boulder(out, e, n, size, key) {
  const y = groundAt(e, n) - DATUM;
  const sides = 5;
  const ring = (r, h, turn) =>
    Array.from({ length: sides }, (_, k) => {
      const a = ((k + turn) * 2 * Math.PI) / sides;
      const w = size * r * (0.75 + 0.5 * hash(key, k, 131));
      return [e + Math.cos(a) * w, y + size * h, -(n + Math.sin(a) * w)];
    });
  const low = ring(1, -0.35, 0),
    high = ring(0.72, 0.45 + 0.25 * hash(key, 7, 131), 0.4);
  const tip = [e, y + size * (0.62 + 0.2 * hash(key, 8, 131)), -n];
  const tint = mix(mix(GRAY, ROSE, hash(key, 9, 131)), RUST, 0.45 * hash(key, 10, 131));
  for (let k = 0; k < sides; k++) {
    const m = (k + 1) % sides;
    tri(out, 'rock', low[k], low[m], high[k], mix(tint, DARK, 0.35));
    tri(out, 'rock', low[m], high[m], high[k], mix(tint, DARK, 0.15));
    tri(out, 'rock', high[k], high[m], tip, tint);
  }
}

/** The second fall, a white sheet over a stair of red-brown beds. */
function secondFall(out, level) {
  const top = [617, -65],
    end = [645, -71];
  const y0 = groundAt(...top) + 1.4,
    y1 = groundAt(...end) + 0.6;
  const steps = [2, 4, 7, 12][level],
    across = [1, 2, 4, 6][level];
  const along = [end[0] - top[0], end[1] - top[1]];
  const l = Math.hypot(...along);
  const side = [-along[1] / l, along[0] / l];
  const point = (i, k, extra) => {
    const t = i / steps;
    // Beds: a drop, a step, a drop.
    const fall = clamp(t * 1.05 + 0.07 * Math.sin(t * 18.8));
    const w = lerp(-1, 1, k / across) * (lerp(9, 14, t) + extra);
    const e = top[0] + along[0] * t * 0.82 + side[0] * w,
      n = top[1] + along[1] * t * 0.82 + side[1] * w;
    const y = lerp(y0, y1, fall) - (extra ? 2 : 0) + 0.7 * hash(i, k, 140);
    return [e + (extra ? -1.6 : 0), y - DATUM, -n];
  };
  const layers = level > 0 ? [['rock', 9], ['foam', 0]] : [['foam', 0]];
  for (const [slot, extra] of layers)
    for (let i = 0; i < steps; i++)
      for (let k = 0; k < across; k++) {
        const a = point(i, k, extra),
          b = point(i + 1, k, extra),
          c = point(i + 1, k + 1, extra),
          d = point(i, k + 1, extra);
        const color =
          slot === 'rock'
            ? mix(ROSE, DARK, hash(i, k, 141) * 0.7)
            : mix(WHITE, RAPID, 0.6 * step(0.6, 0.9, hash(i, k, 142)));
        tri(out, slot, a, b, c, color);
        tri(out, slot, a, c, d, color);
      }
}

function scree(out, level) {
  if (level < 1) return;
  const count = [0, 26, 88, 146][level];
  const grow = [1, 2.6, 1.6, 1][level];
  for (let k = 0; k < count; k++) {
    const t = Math.pow(hash(k, 1, 150), 0.8);
    const e = lerp(34, 330, t);
    const n = lerp(38, 48, t) + (hash(k, 2, 150) - 0.5) * lerp(190, 40, Math.pow(t, 0.7));
    if (e > 90 && Math.abs(n - 48) < 7) continue;
    boulder(out, e, n, (1.6 + 6.5 * Math.pow(hash(k, 3, 150), 3)) * grow, k);
  }
  for (let k = 0; k < count / 3; k++) {
    const i = Math.floor(hash(k, 4, 150) * (CREEK.length - 7)) + 6;
    const a = CREEK[i],
      b = CREEK[Math.min(CREEK.length - 1, i + 1)];
    const t = hash(k, 5, 150);
    const s = (hash(k, 6, 150) > 0.5 ? 1 : -1) * (7 + 9 * hash(k, 7, 150));
    const size = (1.3 + 3 * hash(k, 8, 150)) * grow;
    boulder(out, lerp(a[0], b[0], t), lerp(a[1], b[1], t) + s, size, k + 900);
  }
}

function draw(out, level) {
  for (const wall of ['rim', 'south', 'north']) {
    drawWall(out, wall, level);
    planting(out, wall, level);
    ledgePlants(out, wall, level);
  }
  if (level > 0) {
    summitRiver(out, level);
    stream(out, CREEK, level, 0.2);
    stream(out, BELOW, level, 0.28);
  }
  scree(out, level);
  secondFall(out, level);
  fallingWater(out, level);
  mistBank(out, level);
}

export const raw = {
  skyline: (out) => draw(out, 0),
  district: (out) => draw(out, 1),
  street: (out) => draw(out, 2),
  closeup: (out) => draw(out, 3),
};
// Rock faces, water and leaves are sheets of nature: they have no back to draw.
const NATURE = { ground: ['rock', 'scrub', 'foam'], open: ['veil', 'mist'] };
export const buildSkyline = outward(raw.skyline, NATURE);
export const buildDistrict = outward(raw.district, NATURE);
export const buildStreet = outward(raw.street, NATURE);
export const buildCloseup = outward(raw.closeup, NATURE);
