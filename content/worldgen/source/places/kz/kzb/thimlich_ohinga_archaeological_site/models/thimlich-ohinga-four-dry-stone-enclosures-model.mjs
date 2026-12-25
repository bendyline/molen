import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  crest: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  footing: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
};
const tones = ['a09579', 'a09886', '968e75', 'ab9d80'].map(rgb);
const pale = rgb('ab9f8a'),
  dark = rgb('8e846f');
/** Meters the walls go on into the ground, with the same batter, for ground lower than the sampled one. */
const footing = 1.8;
const average = ([x, z], [a, b]) => [(x + a) * 0.5, (z + b) * 0.5];
const unit = ([x, z]) => {
  const n = Math.hypot(x, z);
  return [x / n, z / n];
};
const plane = (p, n, w, y) => [
  Math.fround(p[0] + w * n[0]),
  Math.fround(y),
  Math.fround(p[1] + w * n[1]),
];

function wall(out, raw, width, letter, detail, gate, closed) {
  const path = detail || gate ? raw : raw.filter((_, i) => i % 2 === 0 || i === raw.length - 1);
  const normals = path.slice(1).map(([x, z], i) => {
    const [a, b] = path[i];
    return unit([b - z, x - a]);
  });
  const vertices = path.map((p, i) => {
    const [, , base, cap] = p;
    const n = unit(
      average(
        normals[i - 1] ?? (closed ? normals.at(-1) : normals[0]),
        normals[i] ?? (closed ? normals[0] : normals.at(-1)),
      ),
    );
    const w = width * 0.5;
    const spread = footing / (cap - base);
    return [
      plane(p, n, w * (1 + 0.31 * spread), base - footing),
      plane(p, n, -w * (1 + 0.24 * spread), base - footing),
      plane(p, n, w * 0.69, cap),
      plane(p, n, -w * 0.76, cap),
    ];
  });
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b, A, B] = vertices[i],
      [c, d, C, D] = vertices[i + 1],
      tone = tones[(i + letter) % tones.length];
    if (gate && i === gate[0]) {
      const f = wallFace(path[i], path[i + 1]),
        center = f.length * gate[1];
      const l = center - 0.54,
        r = center + 0.54,
        base = (path[i][2] + path[i + 1][2]) * 0.5,
        H = (A[1] + C[1]) * 0.5;
      fbox(out, 'rubble', f, 0, l, base - footing, H, -width * 0.5, width * 0.5, tone);
      fbox(out, 'rubble', f, r, f.length, base - footing, H, -width * 0.5, width * 0.5, tone);
      fbox(
        out,
        'crest',
        f,
        l - 0.21,
        r + 0.21,
        base + 1.21,
        H + 0.035,
        -width * 0.43,
        width * 0.43,
        pale,
      );
      for (const u of [l - 0.82, r + 0.78])
        fbox(
          out,
          'footing',
          f,
          u - 0.57,
          u + 0.57,
          base - footing,
          base + 0.74,
          width * 0.48,
          width * 0.74,
          dark,
        );
      continue;
    }
    tri(out, 'rubble', a, c, C, tone);
    tri(out, 'rubble', a, C, A, tone);
    tri(out, 'rubble', d, b, B, tone);
    tri(out, 'rubble', d, B, D, tone);
    tri(out, 'crest', A, C, D, pale);
    tri(out, 'crest', A, D, B, pale);
    if (detail > 1 && i % 2 === 0) {
      const f = wallFace(path[i], path[i + 1]);
      const k = Math.floor(f.length / 2.65);
      for (let j = 0; j < k; j++) {
        const u = (f.length * (j + 0.56)) / k;
        const mid = path[i][2] + ((path[i + 1][2] - path[i][2]) * u) / f.length;
        const M = Math.min(0.65 + (i % 3) * 0.13, (f.length / k) * 0.39);
        fbox(
          out,
          'footing',
          f,
          u - M,
          u + M,
          mid - 0.7,
          mid + 0.35 + (i % 3) * 0.087,
          width * 0.41,
          width * 0.67,
          dark,
        );
      }
    }
  }
  if (!closed) {
    const [a, b, A, B] = vertices[0],
      [c, d, C, D] = vertices.at(-1);
    quad4(out, 'rubble', b, a, A, B, tones[letter % tones.length]);
    quad4(out, 'rubble', c, d, D, C, tones[letter % tones.length]);
  }
}

/** Two mapped ways follow one wall point for point: draw it once, from the longer way. */
const drawnTwice = (g) =>
  site.groups.some(
    (other) =>
      other.outer.length > g.outer.length &&
      g.outer.every(([x, z]) => other.outer.some(([u, v]) => u === x && v === z)),
  );

function build(mesh, detail) {
  const out = withFootprintCaps(mesh);
  for (const [i, g] of site.groups.entries()) {
    if (drawnTwice(g)) continue;
    wall(out, g.outer, g.width, i, detail, g.gate, g.closed !== false);
    for (const [j, r] of g.rooms.entries()) {
      if (detail || j === 0)
        wall(out, r, Math.max(0.85, g.width * 0.63), i + j, detail, undefined, false);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
