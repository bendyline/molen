import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  basalt: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.96 },
  caps: { slot: 'roof', graph: 'stone_basalt_raw', roughness: 0.92 },
  tide: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.73 },
};

const wet = rgb('68746f');
const dry = rgb('b6b09f');
const fractured = rgb('9b9384');
const lichened = rgb('a8aa7f');
const deepJoint = rgb('716d62');
const tau = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const sat = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => sat(v) * sat(v) * (3 - 2 * sat(v));
const tint = (c, f) => c.map((v) => Math.min(0.95, v * f));
const blend = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const jitter = (x, y, salt = 0) => {
  let n = Math.imul(x, 0x1f2be47b) ^ Math.imul(y, 0x5d588b65) ^ Math.imul(salt + 5, 0x6c8e9cf5);
  n = Math.imul(n ^ (n >>> 15), 0x27d4eb2d);
  return ((n ^ (n >>> 17)) >>> 0) / 0x100000000;
};

const { outline, profile, approachProfile, transitionZ } = site;
const north = Math.min(...outline.map((p) => p[1]));

function sectionAt(z) {
  let left = Infinity,
    right = -Infinity;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    if (z < Math.min(a[1], b[1]) || z > Math.max(a[1], b[1])) continue;
    const x = a[1] === b[1] ? a[0] : lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1]));
    left = Math.min(left, x);
    right = Math.max(right, x);
  }
  return [left, right];
}

function profileAt(samples, location) {
  if (location < samples[0][0]) return samples[0][1];
  for (let i = 1; i < samples.length; i++) {
    const [za, a] = samples[i - 1],
      [zb, b] = samples[i];
    if (location <= zb) return lerp(a, b, (location - za) / (zb - za));
  }
  return samples.at(-1)[1];
}

const near = (x, z, cx, cz, rx, rz) => {
  const u = (x - cx) / rx,
    v = (z - cz) / rz;
  return u * u + v * v;
};

function form(x, z, [left, right]) {
  const d = Math.min(x - left, right - x);
  const width = right - left;
  // Rescaled edge width keeps the tidal tip narrow while broadening the main rock platform.
  const shore = Math.min(11.4, Math.max(3.25, width * 0.24));
  const upper = ease((d - 0.23 * shore) / (0.87 * shore));
  const apron = ease(d / (0.56 * shore));
  const landing = 0.13 + 0.68 * apron + (profileAt(profile, z) - 0.83) * upper;
  const shoulder = ease(1 - near(x, z, 25, 27, 16, 20)) * 1.05;
  const shoulderWall = ease((x - 15.9 - 2.5 * Math.sin(z * 0.16)) / 2.3);
  const brokenStep = 1.96 * shoulderWall * ease(1 - near(x, z, 22, 23, 17.5, 20));
  const lowerShelf = 0.86 * ease(1 - near(x, z, 9, 24, 12, 18));
  const shallowCut = ease(1 - near(x, z, -8, 15, 13, 17)) * 0.73;
  const notch = ease(1 - near(x, z, -10, -6, 6.6, 11)) * 0.66;
  const eroded =
    (0.24 * Math.sin(x * 0.32 + z * 0.12) + 0.18 * Math.sin(x * 0.27 - z * 0.31)) * upper;
  const height = landing + shoulder + brokenStep - lowerShelf - shallowCut - notch + eroded;
  const beach = 0.22 * Math.sin(z * 0.22 + x * 0.14) * Math.sin(z * 0.081 - 0.39);
  return lerp(
    Math.max(0.105, height + beach * (1 - upper)),
    profileAt(approachProfile, x),
    ease((z - 43) / 15),
  );
}

function greenStone(x, z, elevation) {
  const patch =
    0.6 * Math.sin(x * 0.24 + z * 0.055) +
    0.38 * Math.sin(z * 0.34 - x * 0.14) +
    0.24 * Math.sin(x * 0.62 + z * 0.17);
  const nearEdge = ease(1 - near(x, z, 20, 24, 25, 39));
  return ease((patch + 0.61 * nearEdge - 0.69) / 0.67) * ease((elevation - 2.4) / 2.95);
}

function smoothTone(x, z, y) {
  const stone = blend(wet, dry, ease((y - 0.68) / 2.27));
  return blend(stone, lichened, greenStone(x, z, y) * 0.83);
}

const core = (x, z) => Math.min(near(x, z, 18, 23, 12.5, 16.5), near(x, z, -8, -43, 11, 12));
const darkLower = -1.52;

function rockSurface(x, z, section, level) {
  const y = form(x, z, section);
  const seam = (0.08 + 0.19 * ease(1.26 - core(x, z))) * ease((y - 0.2) / 0.62);
  const clipToApproach = ease((z - 49) / 9);
  return y - seam * (1 - clipToApproach) - (level >= 2 ? 0.13 * (1 - clipToApproach) : 0);
}

function faceUp(out, key, a, b, c, color) {
  const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  if (Math.abs(area) < 0.000006) return;
  if (area < 0) tri(out, key, a, b, c, color);
  else tri(out, key, a, c, b, color);
}

function shelves(out, level) {
  const depthStep = [16, 7.8, 5.4, 3.6][level];
  const crossSections = [4, 6, 9, 12][level];
  const count = Math.ceil((transitionZ - north) / depthStep);
  const rowZ = [
    ...new Set([
      ...outline.map((p) => p[1]),
      ...Array.from({ length: count }, (_, i) => lerp(north, transitionZ, (i + 0.5) / count)),
    ]),
  ].sort((a, b) => a - b);
  const rows = rowZ.map((z) => {
    const range = sectionAt(z);
    return Array.from({ length: crossSections + 1 }, (_, j) => {
      const x = lerp(...range, j / crossSections);
      return [x, rockSurface(x, z, range, level), z];
    });
  });
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    for (let j = 0; j < crossSections; j++) {
      const A = a[j],
        B = a[j + 1],
        C = b[j + 1],
        D = b[j];
      const p = A.map((v, n) => (v + B[n] + C[n] + D[n]) / 4);
      const color = tint(smoothTone(p[0], p[2], p[1]), 0.91 + 0.16 * jitter(i, j, 4));
      const mat = p[1] < 0.69 ? 'tide' : 'basalt';
      faceUp(out, mat, A, B, C, color);
      faceUp(out, mat, A, C, D, color);
    }
    const shoreFace = (p, q) => {
      const color = tint(smoothTone((p[0] + q[0]) / 2, (p[2] + q[2]) / 2, (p[1] + q[1]) / 2), 0.87);
      quad4(out, 'tide', [p[0], darkLower, p[2]], [q[0], darkLower, q[2]], q, p, color);
    };
    shoreFace(a[0], b[0]);
    shoreFace(b.at(-1), a.at(-1));
  }
  const end = rows.at(-1);
  for (let j = 1; j < end.length; j++) {
    const a = end[j - 1],
      b = end[j];
    quad4(out, 'basalt', [a[0], darkLower, a[2]], [b[0], darkLower, b[2]], b, a, wet);
  }
}

function column(out, cx, cz, y, thickness, ring, level, serial, submerged) {
  const col = tint(smoothTone(cx, cz, y), 0.86 + jitter(serial, 17, 5) * 0.32);
  const leanX = (jitter(serial, 11, 1) - 0.5) * 0.12;
  const leanZ = (jitter(serial, 9, 1) - 0.5) * 0.12;
  const outlineAt = (p, i) => {
    const chip = (jitter(serial, i, 7) - 0.47) * (level === 3 ? 0.15 : 0.09);
    return [p[0] + leanX, y + chip, p[1] + leanZ];
  };
  const crown = ring.map(outlineAt);
  const footing = ring.map(([x, z]) => [x, y - thickness, z]);
  const mat = submerged ? 'tide' : 'basalt';
  const split = level === 3 && thickness > 0.99 && jitter(serial, 6, 3) > 0.65;
  const center = [cx + leanX, y + 0.026, cz + leanZ];
  for (let i = 0; i < ring.length; i++) {
    const a = footing[i],
      b = footing[(i + 1) % ring.length];
    const A = crown[i],
      B = crown[(i + 1) % ring.length];
    const side = tint(blend(fractured, col, 0.42), 0.88 + 0.17 * jitter(serial, i, 2));
    if (split) {
      const cut = (p, q, t) => p.map((v, k) => lerp(v, q[k], t));
      const seam = 0.54 + jitter(serial, 4, 3) * 0.17;
      const c = cut(a, A, seam - 0.03),
        d = cut(b, B, seam - 0.03);
      const C = cut(a, A, seam + 0.025),
        D = cut(b, B, seam + 0.025);
      quad4(out, mat, b, a, c, d, side);
      quad4(out, mat, d, c, C, D, tint(deepJoint, 0.95));
      quad4(out, mat, D, C, A, B, tint(side, 1.06));
    } else {
      quad4(out, mat, b, a, A, B, side);
    }
    faceUp(
      out,
      submerged ? 'tide' : 'caps',
      center,
      A,
      B,
      tint(col, 0.93 + jitter(serial, i, 8) * 0.13),
    );
  }
}

function cells(out, level, radius, detailOnly) {
  const step = Math.sqrt(3) * radius;
  const margin = radius * 1.07;
  const pitch = radius * 1.5;
  const j0 = Math.ceil((north + radius) / pitch);
  const j1 = Math.floor((transitionZ - 1.4 - radius) / pitch);
  const i0 = Math.floor(-85 / step);
  const i1 = Math.ceil(88 / step);
  const cutoff = level === 3 ? 1.05 : 0.92;
  for (let j = j0; j <= j1; j++) {
    const z = (j + 0.12) * pitch;
    const limits = sectionAt(z);
    for (let i = i0; i <= i1; i++) {
      const cx = (i + (j & 1) * 0.5) * step;
      const pin = core(cx, z);
      if (cx < limits[0] + margin || cx > limits[1] - margin) continue;
      const clearance = detailOnly ? pin < cutoff : level < 2 || pin >= cutoff;
      if (!clearance || (level === 0 && jitter(i, j, 3) > 0.46)) continue;
      const coarseness = detailOnly ? 0.14 : 0.22;
      const rotation = detailOnly ? 0 : (jitter(i, j, 12) - 0.5) * 0.19;
      const pinch = detailOnly ? 0.049 : 0.095 + 0.13 * jitter(i, j, 13);
      const ring = Array.from({ length: 6 }, (_, k) => {
        const a = (k * tau) / 6 + tau / 12 + rotation;
        const x = cx + radius * Math.cos(a),
          z1 = z + radius * Math.sin(a);
        const u = Math.round(x * 128),
          v = Math.round(z1 * 128);
        return [
          lerp(x, cx, pinch) + (jitter(u, v, 9) - 0.5) * radius * coarseness,
          lerp(z1, z, pinch) + (jitter(u, v, 11) - 0.5) * radius * coarseness,
        ];
      });
      if (
        ring.some(([x, d]) => {
          const [lo, hi] = sectionAt(d);
          return x < lo || x > hi;
        })
      )
        continue;
      const ridge = form(cx, z, limits);
      const visibleRiser = Math.min(
        1.67,
        0.22 + (0.48 * ridge) / 7 + jitter(i, j, 5) * 0.39 + (detailOnly ? 0.27 : 0),
      );
      const base = rockSurface(cx, z, limits, level);
      const variance = (jitter(i, j, 1) - 0.53) * (detailOnly ? 0.84 : 0.7);
      const adjustment = detailOnly ? 0.4 : 0.28;
      const fade = ease((56.8 - z) / 10);
      let y = Math.max(0.105, ridge + (adjustment + variance) * fade);
      if (detailOnly && ridge > 1) y = lerp(y, Math.round(y / 0.19) * 0.19, 0.53);
      const thickness = Math.max(0.12, y - base + visibleRiser * fade);
      const serial = j * 2039 + i;
      column(out, cx, z, y, thickness, ring, level, serial, ridge < 1.04);
    }
  }
}

function build(out, level) {
  shelves(out, level);
  cells(out, level, [8.55, 4.42, 2.43, 1.69][level], false);
  if (level >= 2) cells(out, level, level === 2 ? 1.08 : 0.55, true);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
