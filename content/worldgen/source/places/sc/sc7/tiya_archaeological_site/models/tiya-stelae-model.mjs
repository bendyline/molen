import {
  facade,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.98 },
  incision: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
};
const stoneTints = ['8a7c66', '9a8c75', '806f59', 'a39178', '8c816c', 'a49781'].map(rgb);
const groove = rgb('635846');

function profile(w, h, index, level) {
  const drift = (((index * 11) % 7) - 3) * 0.043 * w,
    chip = ((index * 17) % 13) * 0.008;
  if (level === 0)
    return [
      [-0.49 * w, 0],
      [0.48 * w, 0],
      [0.44 * w, h * 0.67],
      [drift + 0.27 * w, h * 0.93],
      [drift - 0.17 * w, h],
      [-0.43 * w, h * 0.64],
    ];
  return [
    [-0.49 * w, 0],
    [0.48 * w, 0],
    [0.52 * w, h * 0.29],
    [0.46 * w, h * 0.61],
    [drift + 0.33 * w, h * 0.9],
    [drift + 0.21 * w, h * (0.98 - chip)],
    [drift + 0.07 * w, h],
    [drift - 0.26 * w, h * (0.938 - chip)],
    [-0.43 * w, h * 0.63],
    [-0.51 * w, h * 0.3],
  ];
}

function marks(w, h, style, level) {
  if (style === null || level === 0) return [];
  const blades = level === 1 ? 1 : (style % 3) + 1,
    out = [];
  for (let i = 0; i < blades; i++) {
    const mid = (i - (blades - 1) * 0.5) * w * 0.207;
    const half = w * (blades === 3 ? 0.041 : 0.061);
    const v = h * (0.395 + (i % 2) * 0.04),
      grip = h * 0.069;
    out.push([
      [mid - half * 0.38, v - grip],
      [mid + half * 0.38, v - grip],
      [mid + half * 0.38, v],
      [mid + half * 1.45, v],
      [mid + half * 1.45, v + h * 0.025],
      [mid + half, v + h * 0.025],
      [mid + half * 0.75, v + h * 0.266],
      [mid, v + h * 0.322],
      [mid - half * 0.75, v + h * 0.266],
      [mid - half, v + h * 0.025],
      [mid - half * 1.45, v + h * 0.025],
      [mid - half * 1.45, v],
      [mid - half * 0.38, v],
    ]);
  }
  if (level >= 2) {
    const radius = w * 0.105,
      N = level === 2 ? 7 : 11;
    const center = (style % 2 === 0 ? -0.137 : 0.12) * w,
      top = h * 0.18;
    const arc = (r, reverse) =>
      Array.from({ length: N }, (_, j) => {
        const f = reverse ? N - 1 - j : j,
          angle = (0.115 + (0.78 * f) / (N - 1)) * Math.PI;
        return [center + r * Math.cos(angle), top + r * Math.sin(angle)];
      });
    out.push([...arc(radius, false), ...arc(radius * 0.58, true)]);
    const x = -center * 0.82,
      y = h * 0.19 + rOff(style, h);
    out.push(
      Array.from({ length: N }, (_, i) => [
        x + radius * 0.48 * Math.cos((i * 2 * Math.PI) / N),
        y + radius * 0.48 * Math.sin((i * 2 * Math.PI) / N),
      ]),
    );
  }
  return out;
}
const rOff = (style, h) => ((style % 3) - 1) * h * 0.017;

function slab(out, stela, index, level) {
  const { p, base, height, width, thickness, heading, tilt, pattern } = stela;
  const f = facade(p, [Math.cos(heading), Math.sin(heading)]);
  const foot = thickness * 0.5,
    ring = profile(width, height, index, level),
    tint = stoneTints[index % stoneTints.length];
  const at = ([u, v], d) => f.P(u + v * tilt, base + v, d);
  const holes = marks(width, height, pattern, level);
  function face(ring, holes, d, front, slot, tint) {
    const points = [ring, ...holes].flat(),
      offsets = [];
    let n = ring.length;
    for (const hole of holes) {
      offsets.push(n);
      n += hole.length;
    }
    const refs = earcut(points.flat(), offsets, 2);
    for (let i = 0; i < refs.length; i += 3) {
      const [a, b, c] = [refs[i], refs[i + 1], refs[i + 2]].map((j) => points[j]);
      const sign = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(sign) < 1e-8) continue;
      const forward = sign > 0 === front;
      tri(out, slot, at(a, d), at(forward ? b : c, d), at(forward ? c : b, d), tint);
    }
  }
  face(ring, holes, foot, true, 'stone', tint);
  face(ring, [], -foot, false, 'stone', tint);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    quad4(
      out,
      'stone',
      at(a, -foot),
      at(b, -foot),
      at(b, foot),
      at(a, foot),
      stoneTints[(index + (i % 3)) % stoneTints.length],
    );
  }
  for (const hole of holes) {
    const back = foot - (level === 3 ? 0.025 : 0.017);
    face(hole, [], back, true, 'incision', groove);
    for (const [i, a] of hole.entries()) {
      const b = hole[(i + 1) % hole.length];
      quad4(out, 'incision', at(a, foot), at(b, foot), at(b, back), at(a, back), groove);
    }
  }
}
function draw(out, level) {
  site.stones.forEach((s, i) => {
    slab(out, s, i, level);
  });
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
