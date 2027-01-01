/**
 * Draws the rock of Angel Falls: `rock-color.jpg` and `rock-normal.jpg`, a cliff of thin and thick
 * sandstone beds cut by joints, 128 m wide and 96 m high, that repeats in both directions. Nothing in it
 * is a photograph: beds, joints, cracks, streaks and lichen come from hashed noise. The color is close to
 * neutral, since the model's own colors tint it (`TINT` in building.mjs is its mean).
 *
 *   node models/rock-texture.mjs     (only after a change here; the two pictures are committed)
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const tooling = resolve(here, '../../../../../../../../packages/tooling/package.json');
const sharp = createRequire(tooling)('sharp');

const SIZE = 1024;
const WIDTH = 128;
const HEIGHT = 96;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const step = (a, b, x) => ease(clamp((x - a) / (b - a)));
function hash(i, j = 0, k = 0) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(k | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const wrap = (i, n) => ((i % n) + n) % n;
/** Noise that repeats: `across` and `up` cells to the picture. */
function noise(x, y, across, up, seed) {
  const u = (x / WIDTH) * across,
    v = (y / HEIGHT) * up;
  const i = Math.floor(u),
    j = Math.floor(v);
  const a = ease(u - i),
    b = ease(v - j);
  const at = (p, q) => hash(wrap(p, across), wrap(q, up), seed);
  return lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b);
}
function fbm(x, y, across, up, seed, octaves = 4) {
  let sum = 0,
    weight = 0.5,
    total = 0;
  for (let o = 0; o < octaves; o++) {
    sum += weight * noise(x, y, across << o, up << o, seed + o * 17);
    total += weight;
    weight *= 0.52;
  }
  return sum / total;
}

/** The block of broken rock a point lies in, and how far off the next one is (0 at the crack between them). */
function block(x, y, across, up, seed) {
  const u = (x / WIDTH) * across,
    v = (y / HEIGHT) * up;
  const i = Math.floor(u),
    j = Math.floor(v);
  let first = 9,
    second = 9,
    id = 0,
    from = [0, 0];
  for (let q = j - 1; q <= j + 1; q++)
    for (let p = i - 1; p <= i + 1; p++) {
      const a = wrap(p, across),
        b = wrap(q, up);
      const du = u - p - 0.1 - 0.8 * hash(a, b, seed),
        dv = v - q - 0.1 - 0.8 * hash(a, b, seed + 1);
      // Joints stand upright and beds lie flat, so blocks are nearer to boxes than to circles.
      const far = Math.pow(Math.pow(Math.abs(du), 3) + Math.pow(Math.abs(dv), 3), 1 / 3);
      if (far < first) {
        second = first;
        first = far;
        id = a * 131 + b * 7919;
        from = [du, dv];
      } else second = Math.min(second, far);
    }
  const stand = hash(id, 1, seed) - 0.5;
  // Each block breaks along a plane of its own.
  const lean = (hash(id, 2, seed) - 0.5) * from[0] + (hash(id, 3, seed) - 0.5) * from[1];
  return { id, stand, lean, gap: second - first };
}

/** Beds from the bottom up. */
const beds = [];
for (let y = 0, i = 0; y < HEIGHT - 1.5; i++) {
  const thick = 1 + 7.5 * Math.pow(hash(i, 1, 1), 1.6);
  beds.push({ y, out: hash(i, 3, 1) - 0.5, tone: hash(i, 4, 1) - 0.5, seam: hash(i, 5, 1) });
  y += thick;
}
/** Long cracks that cross many beds. */
const cracks = Array.from({ length: 15 }, (_, k) => ({
  x: (WIDTH * (k + 0.8 * hash(k, 1, 5))) / 15,
  from: HEIGHT * hash(k, 2, 5),
  span: 12 + 30 * hash(k, 3, 5),
  wide: 0.1 + 0.3 * Math.pow(hash(k, 4, 5), 2),
  lean: 7 * (hash(k, 5, 5) - 0.5),
}));

const height = new Float32Array(SIZE * SIZE);
const tone = new Float32Array(SIZE * SIZE);
const warm = new Float32Array(SIZE * SIZE);
for (let row = 0; row < SIZE; row++)
  for (let column = 0; column < SIZE; column++) {
    const px = ((column + 0.5) / SIZE) * WIDTH,
      py = HEIGHT - ((row + 0.5) / SIZE) * HEIGHT;
    // Beds undulate, joints wander and every edge is ragged, so nothing runs ruler-straight.
    const x = px + 5 * (fbm(px, py, 12, 9, 11, 3) - 0.5) + 1.1 * (fbm(px, py, 70, 56, 12, 2) - 0.5);
    const y = py + 4.4 * (fbm(px, py, 5, 4, 13, 3) - 0.5) + 1 * (fbm(px, py, 74, 60, 14, 2) - 0.5);
    const level = wrap(y, HEIGHT);
    let i = 0;
    while (i < beds.length - 1 && beds[i + 1].y <= level) i++;
    const bed = beds[i],
      above = beds[wrap(i + 1, beds.length)],
      over = i + 1 < beds.length ? beds[i + 1].y : HEIGHT;
    const large = block(x, y, 12, 13, 31),
      small = block(x, y, 38, 44, 41);
    // Beds and joints are open in places and healed in others.
    const open = step(0.42, 0.66, fbm(px, py, 13, 20, 15, 3)),
      split = step(0.46, 0.68, fbm(px, py, 19, 15, 16, 3));
    const low = level - bed.y,
      high = over - level;
    const seam = Math.max(
      Math.exp(-Math.pow(low / 0.16, 2)) * bed.seam,
      Math.exp(-Math.pow(high / 0.16, 2)) * above.seam,
    );
    const joint = Math.exp(-Math.pow(large.gap / 0.028, 2)),
      nick = Math.exp(-Math.pow(small.gap / 0.055, 2));
    let crack = 0;
    for (const c of cracks) {
      const t = wrap(py - c.from, HEIGHT) / c.span;
      if (t > 1) continue;
      const at = c.x + c.lean * t + 5 * (fbm(c.x, py, 7, 7, 17, 4) - 0.5) + (x - px) * 0.9;
      const off = Math.abs(wrap(px - at + WIDTH / 2, WIDTH) - WIDTH / 2);
      const wide = c.wide * Math.min(1, 4 * t, 4 * (1 - t)) + 0.04;
      crack = Math.max(crack, Math.exp(-Math.pow(off / wide, 2)) * step(0, 0.15, Math.min(t, 1 - t)));
    }
    const rough = fbm(px, py, 30, 30, 18, 5) - 0.5;
    const grit = noise(px, py, 420, 330, 29) - 0.5;
    const lamina = noise(px, y, 9, 210, 19) - 0.5;
    const o = row * SIZE + column;
    height[o] =
      0.5 * bed.out +
      1.1 * large.stand +
      1.5 * large.lean +
      0.42 * small.stand +
      0.8 * small.lean +
      1.5 * rough +
      0.12 * lamina +
      0.05 * grit -
      0.7 * seam * open -
      0.45 * joint * split -
      0.12 * nick * split -
      0.6 * crack;
    // Just under a bed that stands out the rock lies in shadow and stays damp.
    const eaves = clamp((above.out - bed.out) * 1.1) * Math.exp(-high / 0.7) * (0.3 + 0.7 * open);
    const run = noise(px, py, 104, 3, 21) * 0.5 + noise(px, py, 47, 2, 22) * 0.5;
    const streak = step(0.5, 0.78, run) * step(0.25, 0.7, fbm(px, py, 11, 6, 23, 3));
    const lichen = step(0.57, 0.68, fbm(px, py, 21, 17, 24, 5));
    tone[o] =
      1 +
      0.12 * bed.tone +
      0.15 * large.stand +
      0.11 * small.stand +
      0.85 * rough +
      0.14 * lamina +
      0.12 * grit +
      0.2 * lichen -
      0.3 * seam * open -
      0.22 * joint * split -
      0.12 * nick * split -
      0.4 * crack -
      0.28 * eaves -
      0.62 * streak +
      0.3 * (fbm(px, py, 7, 6, 26, 3) - 0.5);
    warm[o] =
      (fbm(px, py, 9, 8, 27, 4) - 0.42) * 0.7 + (hash(large.id, 28) - 0.5) * 0.16 - 0.12 * lichen;
  }

/** What lies deeper than the rock round it is darker. */
function blur(source, radius) {
  let from = source;
  for (const [dx, dy] of [
    [1, 0],
    [0, 1],
  ]) {
    const to = new Float32Array(SIZE * SIZE);
    for (let row = 0; row < SIZE; row++)
      for (let column = 0; column < SIZE; column++) {
        let sum = 0;
        for (let r = -radius; r <= radius; r++)
          sum += from[wrap(row + r * dy, SIZE) * SIZE + wrap(column + r * dx, SIZE)];
        to[row * SIZE + column] = sum / (2 * radius + 1);
      }
    from = to;
  }
  return from;
}
const around = blur(height, 9);

const encode = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
const color = Buffer.alloc(SIZE * SIZE * 3);
const normal = Buffer.alloc(SIZE * SIZE * 3);
const mean = [0, 0, 0];
for (let row = 0; row < SIZE; row++)
  for (let column = 0; column < SIZE; column++) {
    const o = row * SIZE + column;
    const hollow = clamp((around[o] - height[o]) * 0.55, -0.12, 0.45);
    const light = clamp(tone[o] - hollow, 0.12, 1.75) * 0.5;
    const w = warm[o];
    [light * (1 + 0.24 * w), light, light * (1 - 0.4 * w)].forEach((v, c) => {
      mean[c] += clamp(v) / (SIZE * SIZE);
      color[o * 3 + c] = Math.round(255 * encode(clamp(v)));
    });
    const at = (r, c) => height[wrap(r, SIZE) * SIZE + wrap(c, SIZE)];
    const dx = ((at(row, column + 1) - at(row, column - 1)) * SIZE) / (2 * WIDTH);
    const dy = ((at(row - 1, column) - at(row + 1, column)) * SIZE) / (2 * HEIGHT);
    const l = Math.hypot(dx, dy, 1.6);
    [-dx / l, -dy / l, 1.6 / l].forEach((v, c) => {
      normal[o * 3 + c] = Math.round(255 * clamp(0.5 + 0.5 * v));
    });
  }
const raw = { raw: { width: SIZE, height: SIZE, channels: 3 } };
const jpeg = { chromaSubsampling: '4:4:4', mozjpeg: true };
await sharp(color, raw).jpeg({ ...jpeg, quality: 84 }).toFile(resolve(here, 'rock-color.jpg'));
await sharp(normal, raw).jpeg({ ...jpeg, quality: 86 }).toFile(resolve(here, 'rock-normal.jpg'));
console.log('mean color, linear:', mean.map((v) => v.toFixed(4)).join(', '));
