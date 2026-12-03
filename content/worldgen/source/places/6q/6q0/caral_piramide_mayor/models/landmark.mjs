import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };

export const surfaces = {
  retaining: surface('wall', 'stone_limestone_raw', 0.98),
  masonry: surface('trim', 'stone_ashlar', 0.98),
  terraces: surface('roof', 'stone_sandstone_raw', 1),
  stairs: surface('foundation', 'stone_ashlar', 0.98),
};
const c = palette({
  rubble: '9b8869',
  stone: '9b8a70',
  buff: 'b6a285',
  dust: 'ae9f84',
  dark: '635e54',
  mortar: '9a8a70',
  steps: 'a4967a',
  floor: 'aa9c80',
  darkerStone: '716c5f',
});
const [U, V] = plan.axis;
const north = [-V[0], 0, -V[1]];
const south = [V[0], 0, V[1]];
const east = [U[0], 0, U[1]];
const west = [-U[0], 0, -U[1]];
const P = (x, y, z) => [U[0] * x + V[0] * z, y, U[1] * x + V[1] * z];
const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function grain(a, b, k) {
  return ((51 * (a + 17) ** 2 + 107 * (b + 13) ** 2 + 137 * k + 41 * (b + k + 5) ** 2) % 911) / 910;
}

function stonework(out, baseA, baseB, topA, topB, normal, seed, level, surfaceColor) {
  if (level < 2) return;
  const length = Math.hypot(baseA[0] - baseB[0], baseA[2] - baseB[2]);
  const averageH = (topA[1] + topB[1] - baseA[1] - baseB[1]) / 2;
  const rows = level === 2 ? 1 : Math.min(6, Math.max(1, Math.round(averageH / 0.48)));
  const cols = Math.max(1, Math.round(length / (level === 2 ? 1.28 : 0.62)));
  const point = (u, v, depth) => {
    const p = between(between(baseA, baseB, u), between(topA, topB, u), v);
    return p.map((a, i) => a + normal[i] * depth);
  };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const f = grain(row, col, seed);
      if (f < (level === 2 ? 0.35 : 0.11)) continue;
      const shift = (row % 2) * 0.25;
      const a = (col + shift + 0.024 + 0.14 * f) / cols;
      const b = Math.min(0.993, (col + shift + 0.72 + 0.23 * f) / cols);
      const H = (row + 0.79 + 0.15 * grain(seed, col, 3)) / rows;
      const h = (row + 0.04 + 0.13 * grain(seed, col, 5)) / rows;
      const d = 0.015 + f * 0.033;
      const poly = [
        point(a + 0.18 * (b - a), h, d),
        point(b - 0.11 * (b - a), mix(h, H, 0.19), d),
        point(b, mix(h, H, 0.78), d),
        point(b - 0.21 * (b - a), H, d),
        point(a, mix(h, H, 0.91), d),
      ];
      const color = between(surfaceColor, f < 0.5 ? c.dark : c.buff, 0.29 + 0.42 * f);
      face(out, 'masonry', poly, normal, color);
    }
  }
}

function terraces(out, level) {
  for (const [b, { profiles }] of plan.levels.entries()) {
    for (const [w, profile] of profiles.entries()) {
      const stride = [9, 2, 1, 1][level];
      const steps = profile.filter((_, i) => i % stride === 0 || i === profile.length - 1);
      for (const [i, a] of steps.slice(0, -1).entries()) {
        const q = steps[i + 1];
        const weathering = grain(i, w, b + 19);
        const shade = between(c.rubble, c.dark, 0.13 + weathering * 0.21);
        const ground = between(c.dust, c.rubble, 0.46 + weathering * 0.27);
        const topA = P(a.x, a.top, a.front - 0.09);
        const topB = P(q.x, q.top, q.front - 0.09);
        const bottomA = P(a.x, a.foot, a.front + 0.18);
        const bottomB = P(q.x, q.foot, q.front + 0.18);
        const backA = P(a.x, a.backTop, a.back - 0.33);
        const backB = P(q.x, q.backTop, q.back - 0.33);
        const rearFootA = P(a.x, a.foot, a.back - 0.11);
        const rearFootB = P(q.x, q.foot, q.back - 0.11);
        face(out, 'retaining', [bottomA, bottomB, topB, topA], south, shade);
        face(out, 'terraces', [topA, topB, backB, backA], up, ground);
        face(out, 'retaining', [rearFootA, rearFootB, backB, backA], north, shade);
        const edgeOnly = b === 0 ? 0.02 : 0;
        if (i === 0) {
          face(out, 'retaining', [bottomA, topA, backA, rearFootA], west, shade);
        }
        if (i === steps.length - 2) {
          face(out, 'retaining', [bottomB, rearFootB, backB, topB], east, shade);
        }
        stonework(
          out,
          bottomA,
          bottomB,
          topA,
          topB,
          south,
          i + b * 57 + w,
          level,
          between(shade, c.buff, 0.22 + edgeOnly),
        );
      }
    }
  }
}

function stairs(out, level) {
  const sections = plan.stair.filter((_, i, a) => level > 1 || i % 4 === 0 || i === a.length - 1);
  for (const [i, a] of sections.slice(0, -1).entries()) {
    const b = sections[i + 1];
    const y = b.top;
    const tint = between(c.steps, c.stone, 0.18 + 0.3 * grain(i, 7, 3));
    const l = P(a.x - a.width, y, a.v);
    const r = P(a.x + a.width, y, a.v);
    const L = P(b.x - b.width, y, b.v);
    const R = P(b.x + b.width, y, b.v);
    const lowL = P(a.x - a.width, i === 0 ? a.base : a.top, a.v);
    const lowR = P(a.x + a.width, i === 0 ? a.base : a.top, a.v);
    face(out, 'stairs', [l, r, R, L], up, tint);
    face(out, 'retaining', [lowL, lowR, r, l], south, c.stone);
    face(
      out,
      'retaining',
      [P(a.x - a.width, a.base, a.v), P(b.x - b.width, b.base, b.v), L, l],
      west,
      c.mortar,
    );
    face(
      out,
      'retaining',
      [P(a.x + a.width, a.base, a.v), P(b.x + b.width, b.base, b.v), R, r],
      east,
      c.mortar,
    );
  }
}

function rooflessRooms(out, level) {
  for (const [index, run] of plan.walls.entries()) {
    if (level === 0 && index % 3 !== 0) continue;
    const stones = level < 2 ? run.sections.filter((o) => o.corner) : run.sections;
    const shell = stones.map(({ p, foot, crown }, k) => {
      const a = stones[Math.max(0, k - 1)].p;
      const b = stones[Math.min(stones.length - 1, k + 1)].p;
      const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const nx = (a[1] - b[1]) / length;
      const nz = (b[0] - a[0]) / length;
      const half = run.width / 2;
      const crownHalf = half * (0.71 + 0.17 * grain(k, index, 9));
      return [
        P(p[0] + nx * half, foot, p[1] + nz * half),
        P(p[0] - nx * half, foot, p[1] - nz * half),
        P(p[0] + nx * crownHalf, crown, p[1] + nz * crownHalf),
        P(p[0] - nx * crownHalf, crown - 0.11, p[1] - nz * crownHalf),
      ];
    });
    for (const [k, a] of shell.slice(0, -1).entries()) {
      const b = shell[k + 1];
      const normal = [a[0][0] - a[1][0], 0, a[0][2] - a[1][2]];
      const back = normal.map((v) => -v);
      const tint = between(c.stone, c.rubble, grain(k, index, 7) * 0.72);
      face(out, 'retaining', [a[0], b[0], b[2], a[2]], normal, tint);
      face(out, 'retaining', [a[1], b[1], b[3], a[3]], back, tint);
      face(out, 'terraces', [a[2], b[2], b[3], a[3]], up, between(c.dust, tint, 0.42));
      if (k === 0)
        face(
          out,
          'retaining',
          [a[0], a[1], a[3], a[2]],
          [a[0][0] - b[0][0], 0, a[0][2] - b[0][2]],
          c.rubble,
        );
      if (k === shell.length - 2)
        face(
          out,
          'retaining',
          [b[0], b[1], b[3], b[2]],
          [b[0][0] - a[0][0], 0, b[0][2] - a[0][2]],
          c.rubble,
        );
      if (level === 3) {
        const n = Math.hypot(...normal);
        stonework(
          out,
          a[0],
          b[0],
          a[2],
          b[2],
          normal.map((v) => v / n),
          k + 17 * index,
          level,
          tint,
        );
        stonework(
          out,
          a[1],
          b[1],
          a[3],
          b[3],
          back.map((v) => v / n),
          k + 17 * index + 23,
          level,
          tint,
        );
      }
    }
  }
}

function stoneMarker(out, x, y, z, width, height, n) {
  const vertices = (scale, offset) =>
    Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * i) / n;
      const noise = grain(i, n, 14);
      return P(
        x + Math.cos(a) * width * scale * (0.78 + 0.35 * noise),
        y + offset + noise * 0.15,
        z + Math.sin(a) * width * scale * (0.54 + 0.26 * grain(i, n, 5)),
      );
    });
  const base = vertices(0.91, 0);
  const shoulder = vertices(1.03, height * 0.59);
  const top = vertices(0.49, height * 0.96);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const normal = [
      shoulder[i][0] + shoulder[j][0] - 2 * P(x, y, z)[0],
      0,
      shoulder[i][2] + shoulder[j][2] - 2 * P(x, y, z)[2],
    ];
    const tone = between(c.darkerStone, c.rubble, 0.13 + 0.21 * grain(i, n, 2));
    face(out, 'retaining', [base[i], base[j], shoulder[j], shoulder[i]], normal, tone);
    face(out, 'retaining', [shoulder[i], shoulder[j], top[j], top[i]], normal, tone);
    face(out, 'retaining', [top[i], top[j], P(x + 0.13, y + height, z)], up, tone);
  }
}

function forecourt(out, level) {
  const court = plan.forecourt;
  const [cx, cz] = court.center;
  const at = (p, r, y) => P(cx + p.dir[0] * r, y, cz + p.dir[1] * r);
  const gates = new Set([8, 9, 10, 11, 28, 29, 30, 31]);
  for (const [i, a] of court.samples.entries()) {
    const b = court.samples[(i + 1) % court.samples.length];
    const inner = court.innerRadius;
    const color = between(c.rubble, c.stone, 0.25 + 0.48 * grain(i, 16, 6));
    const footA = at(a, inner, court.floor);
    const footB = at(b, inner, court.floor);
    // The floor extends beneath the retaining collar and seals the shared ground opening.
    const foundationRadius = court.groundCutRadius + 0.48;
    face(
      out,
      'terraces',
      [
        P(cx, court.floor, cz),
        at(a, foundationRadius, court.floor),
        at(b, foundationRadius, court.floor),
      ],
      up,
      c.floor,
    );
    const outward = P((a.dir[0] + b.dir[0]) / 2, 0, (a.dir[1] + b.dir[1]) / 2);
    const inward = outward.map((x) => -x);
    if (gates.has(i)) {
      const n = level < 2 ? 3 : 7;
      for (let j = 0; j < n; j++) {
        const u = j / n;
        const v = (j + 1) / n;
        const lo = mix(inner - 1.2, court.radius + 0.64, u);
        const hi = mix(inner - 1.2, court.radius + 0.64, v);
        const ay = mix(court.floor + 0.03, a.top - 0.06, v);
        const by = mix(court.floor + 0.03, b.top - 0.06, v);
        const startA = at(a, lo, ay);
        const startB = at(b, lo, by);
        face(out, 'stairs', [startA, startB, at(b, hi, by), at(a, hi, ay)], up, c.steps);
        face(
          out,
          'retaining',
          [
            at(a, lo, mix(court.floor, a.top - 0.06, u)),
            at(b, lo, mix(court.floor, b.top - 0.06, u)),
            startB,
            startA,
          ],
          inward,
          color,
        );
      }
      // Narrow stair cheeks close the joint to the adjacent masonry collar.
      const boundary = i === 8 || i === 28 ? a : i === 11 || i === 31 ? b : null;
      if (boundary) {
        const toward = P(-boundary.dir[1], 0, boundary.dir[0]);
        const side = boundary === a ? toward : toward.map((v) => -v);
        const from = inner - 0.17;
        for (let j = 0; j < n; j++) {
          const t = j / n;
          const u = (j + 1) / n;
          const l = mix(from, court.radius, t);
          const h = mix(from, court.radius, u);
          const riser = court.floor - 0.12;
          face(
            out,
            'retaining',
            [
              at(boundary, l, riser),
              at(boundary, h, riser),
              at(boundary, h, boundary.top),
              at(boundary, l, boundary.top),
            ],
            side,
            color,
          );
        }
      }
      continue;
    }
    const rimA = at(a, inner + 0.43, a.top);
    const rimB = at(b, inner + 0.43, b.top);
    const outerA = at(a, court.radius, a.top - 0.045);
    const outerB = at(b, court.radius, b.top - 0.045);
    const toeA = at(a, court.radius + 0.12, Math.min(a.fit - 0.77, court.floor));
    const toeB = at(b, court.radius + 0.12, Math.min(b.fit - 0.77, court.floor));
    face(out, 'retaining', [footA, footB, rimB, rimA], inward, color);
    face(out, 'terraces', [rimA, rimB, outerB, outerA], up, between(c.dust, color, 0.47));
    face(out, 'retaining', [toeA, toeB, outerB, outerA], outward, color);
    if (level > 1) {
      stonework(out, footA, footB, rimA, rimB, inward, i + 311, level, color);
      stonework(out, toeA, toeB, outerA, outerB, outward, i + 487, level, color);
    }
  }
  if (level > 0) {
    const [dx, dz] = court.samples[30].dir;
    const r = court.innerRadius - 1.34;
    stoneMarker(
      out,
      cx + dx * r - dz * 2.8,
      court.floor - 0.1,
      cz + dz * r + dx * 2.8,
      0.66,
      1.95,
      7,
    );
    stoneMarker(
      out,
      cx + dx * r + dz * 2.73,
      court.floor - 0.1,
      cz + dz * r - dx * 2.73,
      0.46,
      1.25,
      6,
    );
  }
}

function build(out, level) {
  terraces(out, level);
  stairs(out, level);
  rooflessRooms(out, level);
  forecourt(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
