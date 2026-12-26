import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { graph: 'metal_stainless_polished', slot: 'wall', roughness: 0.39, metallic: 0.68 },
  earth: {
    localRef: 'palette:#ffffff',
    name: 'planted mound',
    slot: 'foundation',
    roughness: 0.98,
    metallic: 0,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark glazed openings',
    slot: 'window',
    roughness: 0.27,
    metallic: 0.14,
  },
};

const tau = Math.PI * 2;
const silver = [0.75, 0.773, 0.785];
const window = [0.038, 0.053, 0.065];
const grass = [0.19, 0.33, 0.134];
export const footingDepth = 2;

// Photographs give the unequal lobes and the leaning opening. The mapped outline gives the plan: 38 m deep
// from the stout northeast lobe at -X to the middle, then narrowing to a nose that bends toward +Z.
function outlines(u) {
  const cosine = Math.cos(u);
  const sine = Math.sin(u);
  return {
    outside: [68.5 * cosine, 46.5 + 30.5 * sine],
    inside: [20 + 35 * cosine, 43.25 + 16.4 * sine + 1.4 * cosine],
    centerZ: 5.4 * Math.max(0, cosine) ** 2,
    halfDepth: 19.1 - 8.4 * Math.max(0, cosine) ** 2,
  };
}

function torus(u, v) {
  const { outside, inside, centerZ, halfDepth } = outlines(u);
  const mix = (1 - Math.cos(v)) * 0.5;
  return [
    outside[0] * (1 - mix) + inside[0] * mix,
    outside[1] * (1 - mix) + inside[1] * mix,
    centerZ + halfDepth * Math.sin(v),
  ];
}

function center(u) {
  const { outside, inside, centerZ } = outlines(u);
  return [(outside[0] + inside[0]) * 0.5, (outside[1] + inside[1]) * 0.5, centerZ];
}

function panel(out, slot, corners, sourceCenter, color) {
  const normal = normalFor(...corners.slice(0, 3));
  const direction = corners[0].map((v, i) => v - sourceCenter[i]);
  const outward = normal.reduce((sum, v, i) => sum + v * direction[i], 0) > 0;
  const points = outward ? corners : corners.toReversed();
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function clad(out, segments, rings, tone = 1) {
  for (let i = 0; i < segments; i++) {
    const u0 = (i * tau) / segments;
    const u1 = ((i + 1) * tau) / segments;
    for (let j = 0; j < rings; j++) {
      const v0 = (j * tau) / rings;
      const v1 = ((j + 1) * tau) / rings;
      const corners = [torus(u0, v0), torus(u1, v0), torus(u1, v1), torus(u0, v1)];
      const shade = tone * (0.975 + ((i * 3 + j * 7) % 8) * 0.003);
      panel(
        out,
        'shell',
        corners,
        center((u0 + u1) / 2),
        silver.map((v) => v * shade),
      );
    }
  }
}

// Abstract pen strokes in the manner of thuluth script: tall stems, bowls, flying sweeps, loops and dots.
// They spell nothing. x runs along the row and y across it, both in row heights; each point carries a pen width.
const strokes = [
  // Tall stems with a wedge head, one of them ending in a bowl.
  [[0.08, 1.02, 0.12], [0.12, 0.62, 0.1], [0.1, 0.24, 0.085], [0.13, -0.04, 0.04]],
  [[0.42, 0.98, 0.12], [0.45, 0.56, 0.1], [0.44, 0.2, 0.09], [0.56, 0.02, 0.1], [0.78, 0.02, 0.09], [0.94, 0.2, 0.03]],
  // The joining base line with its teeth, and a deep final bowl.
  [[0.14, 0.05, 0.05], [0.26, 0.14, 0.1], [0.34, 0.03, 0.09], [0.45, 0.05, 0.05]],
  [[1.0, 0.44, 0.05], [1.02, 0.14, 0.11], [1.2, -0.08, 0.12], [1.46, -0.06, 0.11], [1.62, 0.16, 0.08], [1.64, 0.36, 0.03]],
  // A long flying sweep above the letters.
  [[0.6, 0.62, 0.04], [0.86, 0.8, 0.12], [1.18, 0.9, 0.1], [1.52, 1.04, 0.03]],
  // A loop drawn as an open hook.
  [[0.7, 0.32, 0.05], [0.64, 0.46, 0.1], [0.8, 0.54, 0.1], [0.92, 0.42, 0.08], [0.84, 0.3, 0.05]],
  // Dots and short vowel marks.
  [[1.24, 0.34, 0.02], [1.32, 0.38, 0.14], [1.4, 0.42, 0.02]],
  [[1.28, 0.56, 0.03], [1.42, 0.62, 0.09], [1.56, 0.7, 0.03]],
  [[0.22, 0.44, 0.03], [0.28, 0.52, 0.11], [0.34, 0.6, 0.03]],
];
const wordLength = 1.74;

// Outward normal of the shell from two short steps along it.
function surfacePoint(u, v, lift) {
  const p = torus(u, v);
  const a = torus(u + 0.002, v);
  const b = torus(u, v + 0.002);
  let n = normalFor(p, a, b);
  const c = center(u);
  if (n.reduce((sum, value, i) => sum + value * (p[i] - c[i]), 0) < 0) n = n.map((value) => -value);
  return p.map((value, i) => value + n[i] * lift);
}
const distance = (a, b) => Math.hypot(...a.map((value, i) => value - b[i]));

// One row of script from s = from to s = to. at(s, t) gives the surface parameters [u, v]; t runs from the foot
// of the letters to their top. Each word is as long as its row is high at that place.
function scriptRow(out, { at, from, to, seed }, chosen, lift) {
  const here = (s, t, height = 0) => surfacePoint(...at(s, t), height);
  let s = from;
  for (let word = 0; to - s > 0.02; word++) {
    const height = distance(here(s, 0), here(s, 1));
    const perUnit = distance(here(s, 0.5), here(s + 0.01, 0.5)) / 0.01;
    let step = (wordLength * height) / perUnit;
    // The last word closes the row without a gap or an overlap.
    if (s + step * 1.5 > to) step = to - s;
    // The script reads from right to left when it is seen from outside.
    const [o, right, top, out1] = [here(s, 0.5), here(s + 0.01, 0.5), here(s, 0.6), here(s, 0.5, 1)];
    const [e, up, n] = [right, top, out1].map((p) => p.map((value, i) => value - o[i]));
    const turn = e[0] * (up[1] * n[2] - up[2] * n[1]) + e[1] * (up[2] * n[0] - up[0] * n[2]) + e[2] * (up[0] * n[1] - up[1] * n[0]);
    const place = ([x, y]) => here(s + (turn > 0 ? 1 - x / wordLength : x / wordLength) * step, 0.1 + 0.8 * y, lift);
    for (const [index, stroke] of strokes.entries()) {
      if (!chosen.includes(index)) continue;
      // Every other word leaves out some marks, so the rows do not repeat like a frieze.
      if ((word + seed) % 3 === 1 && [5, 8].includes(index)) continue;
      if ((word + seed) % 3 === 2 && [0, 7].includes(index)) continue;
      const rim = stroke.map(([x, y, w], i) => {
        const before = stroke[Math.max(0, i - 1)];
        const after = stroke[Math.min(stroke.length - 1, i + 1)];
        const [dx, dy] = [after[0] - before[0], after[1] - before[1]];
        const length = Math.hypot(dx, dy);
        const side = [(-dy / length) * w * 0.62, (dx / length) * w * 0.62];
        return [place([x - side[0], y - side[1]]), place([x + side[0], y + side[1]])];
      });
      const middle = center(at(s + step / 2, 0.5)[0]);
      for (let i = 1; i < rim.length; i++)
        panel(out, 'glass', [rim[i - 1][0], rim[i][0], rim[i][1], rim[i - 1][1]], middle, window);
    }
    s += step;
  }
}

// On the broad northeast lobe the rows lie level, one above the other. Elsewhere they follow the ring,
// so many on each face, with the letters standing outward on the upper half and inward on the lower.
const lobe = [Math.PI - 1.1, Math.PI + 1.1];
function script(out, { level, faces }, chosen, lift) {
  for (let row = 0; row < level; row++) {
    const foot = lobe[1] - ((lobe[1] - lobe[0]) * row) / level;
    const height = (lobe[1] - lobe[0]) / level;
    scriptRow(out, { at: (s, t) => [foot - height * t, s], from: 0.5 * row, to: 0.5 * row + tau, seed: row }, chosen, lift);
  }
  for (const [side, from, to] of [[1, 0, lobe[0]], [-1, lobe[1], tau]]) {
    for (const face of [1, -1]) {
      for (let row = 0; row < faces; row++) {
        const near = (Math.PI * row) / faces;
        const far = (Math.PI * (row + 1)) / faces;
        const [foot, top] = side === 1 ? [far, near] : [near, far];
        scriptRow(out, { at: (s, t) => [s, face * (foot + (top - foot) * t)], from, to, seed: row + face }, chosen, lift);
      }
    }
  }
}

// The planted hill: a smooth dome that carries the shell. Its foot follows the road side closely and
// spreads on the southeast side, where the map shows the landscaped roof of the podium.
const crest = 18;
function mound(out, sides, rings) {
  const at = (t, angle) => {
    const reach = 1 - t;
    const y = t < 0 ? 0 : crest * (1 - reach ** 2.4);
    const side = Math.sin(angle);
    return [70 * reach * Math.cos(angle), y, (side > 0 ? 22 : 30) * reach * side];
  };
  const foot = (angle) => {
    const [x, , z] = at(0, angle);
    return [x, -footingDepth, z];
  };
  const inside = [0, 2, 0];
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides;
    const b = ((i + 1) * tau) / sides;
    panel(out, 'earth', [foot(a), foot(b), at(0, b), at(0, a)], inside, grass);
    for (let k = 0; k < rings; k++) {
      const t0 = k / rings;
      const t1 = (k + 1) / rings;
      const shade = 0.94 + ((i * 7 + k * 5) % 9) * 0.012;
      const color = grass.map((channel) => channel * shade);
      if (k < rings - 1) panel(out, 'earth', [at(t0, a), at(t0, b), at(t1, b), at(t1, a)], inside, color);
      else {
        const points = [at(t0, a), at(1, a), at(t0, b)];
        out.addTriangle('earth', 'palette:#ffffff', points, normalFor(...points), points.map(([x, , z]) => [x, z]), color);
      }
    }
  }
  out.addConvexPolygon(
    'earth',
    'palette:#ffffff',
    Array.from({ length: sides }, (_, i) => foot((i * tau) / sides)),
    [0, -1, 0],
    ([x, , z]) => [x, z],
    grass,
  );
}

// From far away the script melts into the steel: the plain shell takes the mean of both.
export function buildSkyline(out) {
  mound(out, 14, 4);
  clad(out, 28, 14, 0.86);
}

export function buildDistrict(out) {
  mound(out, 24, 5);
  clad(out, 40, 18, 0.93);
  script(out, { level: 6, faces: 3 }, [1, 3], 0.55);
}

export function buildMaster(out) {
  mound(out, 40, 7);
  clad(out, 72, 40);
  script(out, { level: 6, faces: 3 }, [0, 1, 2, 3, 4, 5, 6, 7, 8], 0.24);
}
