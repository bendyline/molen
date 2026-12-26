/**
 * Guangming museum exterior. Six mapped contours give the plan of the terraces; their heights come
 * from open photographs. Every contour is resampled between the same landmarks (tips of the two
 * wings, flanks, east end, middle of the west bay), so matching points stack from tier to tier.
 */
import {
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.5, metallic: 0.18 },
  lip: { slot: 'trim', graph: 'metal_painted', roughness: 0.45, metallic: 0.18 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.56, metallic: 0.2 },
  grade: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.82, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.15 },
  planter: { slot: 'trim', localRef: 'palette:#5c693d', roughness: 0.91, metallic: 0 },
};

const steel = ['7b7a80', '74737a', '828186', '6d6d75'].map(rgb);
const blue = ['2f5f8c', '3f7ba6', '274c74', '5a8fb0'].map(rgb);
const lipSteel = rgb('a3a2a6');
const soffitSteel = rgb('3d3d43');
const glass = ['1f2a31', '27343c', '1b252b', '2c3a42'].map(rgb);
const bayGlass = ['4a5459', '535e63', '434d52', '5b666b'].map(rgb);
const mullion = rgb('2a2d31');
const concrete = rgb('9b978b');
const deck = rgb('a8aaa4');
const planter = rgb('667a46');
export const footingDepth = 5.5;

// Terrace edges of the wings (from the west) and of the closed east shell.
const wingHeights = [13, 20, 27, 37, 45, 52];
const shellHeights = [20, 29, 34, 40, 47, 52.5];
const bayHeight = 36.6; // top of the glazed west bay, just below the steel bridge between the wings
/** Plan of the glass wall: a shallow curve across the bay. */
const bayGlassAt = (x) => [x, 53.5 + 0.02 * (x - 5.5) ** 2];
const lipHeight = 0.7;
const bayEdges = [-11, 22];

const mix = (a, b, t) => a + (b - a) * t;
const lerp = (a, b, t) => a.map((value, axis) => mix(value, b[axis], t));
const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (t) => Math.min(1, Math.max(0, t));
const cellTone = (i, row) => (i * 7 + row * 5 + ((i * row) % 3)) % 4;

const [passageStart, passageEnd] = controls.passage.centerline;
const passageAxis = [passageStart[1] - passageEnd[1], passageEnd[0] - passageStart[0]];
const passageSide = passageAxis.map((value) => value / Math.hypot(...passageAxis));
const passageClearance =
  passageSide[0] * passageStart[0] +
  passageSide[1] * passageStart[1] -
  controls.passage.bufferMeters;

function clearPassage([x, z]) {
  const over = x * passageSide[0] + z * passageSide[1] - passageClearance;
  return over > 0 ? [x - passageSide[0] * over, z - passageSide[1] * over] : [x, z];
}

/** Points of one contour: south tip, south flank, east end, north flank, north tip, west bay. */
function resample(outline, counts) {
  const area = outline.reduce((sum, [x, z], i) => {
    const [nx, nz] = outline[(i + 1) % outline.length];
    return sum + x * nz - nx * z;
  }, 0);
  const ring = area < 0 ? outline : [...outline].reverse();
  const find = (score) => ring.reduce((best, p, i) => (score(p) > score(ring[best]) ? i : best), 0);
  const marks = [
    find(([x, z]) => (x > 3 ? z + x * 0.35 : -999)),
    find(([x]) => x),
    find(([, z]) => -z),
    find(([x]) => -x),
    find(([x, z]) => (x < 3 ? z - x * 0.35 : -999)),
    find(([x, z]) => (Math.abs(x - 3) < 9 && z > 30 ? -z : -999)),
  ];
  const points = [];
  marks.forEach((from, part) => {
    const to = marks[(part + 1) % marks.length];
    const path = [ring[from]];
    for (let i = from; i !== to; ) {
      i = (i + 1) % ring.length;
      path.push(ring[i]);
    }
    const run = [0];
    for (let i = 1; i < path.length; i++)
      run.push(run[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    for (let step = 0; step < counts[part]; step++) {
      const at = (run.at(-1) * step) / counts[part];
      let i = 1;
      while (run[i] < at) i++;
      points.push(lerp(path[i - 1], path[i], (at - run[i - 1]) / (run[i] - run[i - 1])));
    }
  });
  return points;
}

/** The bay sides run monotonously in x, so there the contours are matched by x: the cut around the
 * glass wall then lies above itself on every tier. */
function alignBay(ring, lowest, outline, from) {
  const tips = [ring[from], ring[0]];
  const [west, east] = [lowest[from][0], lowest[0][0]];
  const path = outline.flatMap((point, i) => {
    const after = outline[(i + 1) % outline.length];
    return point[1] > 40 || after[1] > 40 ? [[point, after]] : [];
  });
  return ring.map((point, i) => {
    if (i <= from) return point;
    const x = lowest[i][0];
    const goal =
      x < bayEdges[0]
        ? mix(bayEdges[0], tips[0][0], (bayEdges[0] - x) / (bayEdges[0] - west))
        : x > bayEdges[1]
          ? mix(bayEdges[1], tips[1][0], (x - bayEdges[1]) / (east - bayEdges[1]))
          : x;
    let best = null;
    for (const [a, b] of path) {
      if (a[0] === b[0] || (goal - a[0]) * (goal - b[0]) > 0) continue;
      const at = lerp(a, b, (goal - a[0]) / (b[0] - a[0]));
      // the inner side of the wings is the one nearer to the middle of the bay
      const outer = Math.max(tips[0][1], tips[1][1]) + 1;
      if (at[1] <= outer && (!best || at[1] > best[1])) best = at;
    }
    return best ?? point;
  });
}

/** Outward direction at each point of a contour, taken over its neighbors. */
const outwards = (ring) => {
  const at = (i) => ring[(i + ring.length) % ring.length];
  const reach = ring.length > 60 ? 3 : 1;
  return ring.map((_, i) => {
    let [x, z] = [0, 0];
    for (let k = 1; k <= reach; k++) {
      const [a, b] = [at(i - k), at(i + k)];
      const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
      x -= (b[1] - a[1]) / size;
      z += (b[0] - a[0]) / size;
    }
    const size = Math.hypot(x, z);
    return [x / size, z / size];
  });
};

function face(out, slot, a, b, c, d, color) {
  const first = normalFor(a, b, c);
  const second = normalFor(a, c, d);
  const normal = normalize(first.map((value, axis) => value + second[axis]));
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  out.addQuad(slot, 'palette:#ffffff', [a, b, c, d], normal, uv, color);
}

const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const far = (a, b) => length(a, b) > 0.02;
/** A strip cell that may shrink to a triangle or to nothing at the end of an opening. */
function cell(out, slot, a, b, c, d, color) {
  const [left, right] = [far(a, d), far(b, c)];
  if (left && right) face(out, slot, a, b, c, d, color);
  else if (left) tri(out, slot, a, b, d, color);
  else if (right) tri(out, slot, a, b, c, color);
}

/** A level deck: both halves face up, also where the strip narrows and twists. */
function flat(out, slot, [a, b, c, d], color) {
  const halves =
    length(a, c) < length(b, d)
      ? [
          [a, b, c],
          [a, c, d],
        ]
      : [
          [a, b, d],
          [b, c, d],
        ];
  for (const points of halves) {
    const [u, v] = [1, 2].map((k) => points[k].map((value, axis) => value - points[0][axis]));
    if (Math.abs(u[0] * v[2] - u[2] * v[0]) < 1e-3) continue;
    const uv = [
      [0, 0],
      [1, 0],
      [1, 1],
    ];
    out.addTriangle(slot, 'palette:#ffffff', points, [0, 1, 0], uv, color);
  }
}

/** Lens-shaped openings of the shell: center and half length in degrees around the east end,
 * north positive, and the part of the length that is glazed; the rest scatters into blue plates. */
const openings = {
  0: [
    { at: 18, half: 66, low: 0.72, high: 0.985, glazed: [-10, 62] },
    { at: -92, half: 34, low: 0.74, high: 0.985, glazed: [-110, -74] },
  ],
  2: [
    { at: 52, half: 62, low: 0.02, high: 0.9, glazed: [0, 100] },
    { at: -84, half: 40, low: 0.05, high: 0.9, glazed: [-120, -62] },
  ],
  4: [{ at: -38, half: 60, low: 0.2, high: 0.82, glazed: [-96, -28] }],
};
const ground = { at: 118, half: 15, low: 0, high: 0.46, glazed: [90, 140] };

function openingAt(tier, angle) {
  for (const lens of openings[tier] ?? []) {
    const reach = (angle - lens.at) / lens.half;
    if (Math.abs(reach) >= 1) continue;
    const open = Math.min(1, 1.35 * Math.sqrt(1 - reach * reach));
    const middle = (lens.low + lens.high) / 2;
    const half = ((lens.high - lens.low) / 2) * open;
    return { low: middle - half, high: middle + half, lens };
  }
  return null;
}

function build(out, counts, { courses, decks, bay }) {
  const bayStart = counts.slice(0, 4).reduce((sum, n) => sum + n, 0);
  const plain = controls.sectionRings.map(({ outline }) => resample(outline, counts));
  const rings = plain.map((ring, tier) =>
    tier === 0 ? ring : alignBay(ring, plain[0], controls.sectionRings[tier].outline, bayStart),
  );
  const normals = rings.map(outwards);
  const total = rings[0].length;
  const next = (i) => (i + 1) % total;
  const starts = counts.map((_, part) => counts.slice(0, part).reduce((sum, n) => sum + n, 0));
  // 1 on the terraced wings, 0 on the closed east shell and in the middle of the bay
  const wing = rings[0].map(([x, z], i) => {
    const fromEast = smooth(clamp((z - 5) / 60));
    const inBay = i >= starts[4] || i === 0 ? smooth(clamp((z - 70) / 16)) : 1;
    return fromEast * inBay;
  });
  const closed = rings[0].map(([, z]) => smooth(clamp((z + 5) / 75)));
  const angle = rings[0].map(([x, z]) => (Math.atan2(-x, -(z + 14)) * 180) / Math.PI);
  const height = (tier, i) => mix(shellHeights[tier], wingHeights[tier], closed[i]);
  const inset = (tier, i, distance) => {
    const [x, z] = rings[tier][i];
    const [nx, nz] = normals[tier][i];
    return [x - nx * distance, z - nz * distance];
  };
  const inBay = rings[0].map(
    ([x, z], i) => i > starts[4] && x > bayEdges[0] && x < bayEdges[1] && z < 80,
  );

  /** One point of a tier wall; share 0 is its foot, share 1 its edge. */
  const wall = (tier, i, share) => {
    const top = height(tier, i) - (tier === 0 || wing[i] > 0.05 ? lipHeight * wing[i] : 0);
    if (tier === 0) {
      const y = top * share;
      const lean = mix(6.2, 3.4, closed[i]) * (inBay[i] ? 0.2 : 1);
      const distance = lean * (1 - share) ** 1.7;
      const plan = inset(0, i, distance);
      const [x, z] = y <= 7.01 ? clearPassage(plan) : plan;
      return [x, y, z];
    }
    const foot = height(tier - 1, i);
    const step = wing[i] * 2.4;
    const [x, z] = lerp(
      lerp(rings[tier - 1][i], inset(tier, i, step), smooth(clamp(wing[i] * 1.6))),
      rings[tier][i],
      share ** 0.8,
    );
    return [x, mix(foot, top, share), z];
  };

  for (let tier = 0; tier < rings.length; tier++) {
    const cut = openings[tier] && !(bay === 1 && tier === 4);
    const tip = cut ? (openings[tier][0].low + openings[tier][0].high) / 2 : 1;
    for (let i = 0; i < total; i++) {
      const j = next(i);
      const skipped = inBay[i] && inBay[j] && tier < 4;
      if (skipped) continue;
      // terrace in front of the tier, with a planted strip
      if (tier > 0) {
        const outer = [i, j].map((k) => [
          rings[tier - 1][k][0],
          height(tier - 1, k),
          rings[tier - 1][k][1],
        ]);
        const inner = [i, j].map((k) => wall(tier, k, 0));
        flat(out, 'grade', [...outer, inner[1], inner[0]], deck);
        if (decks && far(outer[0], inner[0]) && far(outer[1], inner[1])) {
          const width = Math.min(...[0, 1].map((k) => length(outer[k], inner[k])));
          if (width > 2.6 && (i + tier) % 5 < 3) {
            const at = (k, share) =>
              lerp(outer[k], inner[k], share).map((v, axis) => (axis === 1 ? v + 0.35 : v));
            const strip = [at(0, 0.12), at(1, 0.12), at(1, 0.34), at(0, 0.34)];
            flat(out, 'planter', strip, planter);
            const low = strip.map(([x, y, z]) => [x, y - 0.35, z]);
            for (let k = 0; k < 4; k++)
              face(out, 'planter', low[k], low[(k + 1) % 4], strip[(k + 1) % 4], strip[k], planter);
          }
        }
      }
      const opened = [i, j].map((k) => (cut ? openingAt(tier, angle[k]) : null));
      const level = [i, j].map((k, side) => {
        const lens = opened[side] ?? { low: tip, high: tip };
        const reach = tier === 0 ? Math.abs((angle[k] - ground.at) / ground.half) : 1;
        const arch = reach < 1 ? ground.high * Math.sqrt(1 - reach * reach) : 0;
        return { arch, low: lens.low, high: lens.high };
      });
      const lens = opened[0]?.lens ?? opened[1]?.lens;
      const middle = (angle[i] + angle[j]) / 2;
      const strips = [];
      if (tier === 0 && bay > 1)
        strips.push(['arch', 'zero', 'arch', 1], ['steel', 'arch', 'low', courses ? 6 : 2]);
      else if (cut) strips.push(['steel', 'zero', 'low', courses ? 3 : 1]);
      if (cut)
        strips.push(
          ['lens', 'low', 'high', courses ? 2 : 1],
          ['steel', 'high', 'one', courses ? 2 : 1],
        );
      else strips.push(['steel', 'zero', 'one', courses ? 4 : 1]);
      let row = tier * 11;
      for (const [kind, from, to, steps] of strips) {
        const value = (side, name) =>
          name === 'zero' ? 0 : name === 'one' ? 1 : level[side][name];
        for (let step = 0; step < steps; step++, row++) {
          const share = (side, t) => mix(value(side, from), value(side, to), t);
          const points = [
            wall(tier, i, share(0, step / steps)),
            wall(tier, j, share(1, step / steps)),
            wall(tier, j, share(1, (step + 1) / steps)),
            wall(tier, i, share(0, (step + 1) / steps)),
          ];
          const tone = cellTone(i, row);
          let [slot, color] = ['panel', steel[tone]];
          if (kind === 'arch') [slot, color] = ['glass', glass[tone]];
          else if (kind === 'lens') {
            const glazed = lens && middle > lens.glazed[0] && middle < lens.glazed[1];
            if (glazed) [slot, color] = ['glass', glass[tone]];
            else if (tone < 3) color = blue[tone];
          } else if (
            tier === 0 &&
            kind === 'steel' &&
            middle > 96 &&
            middle < 118 &&
            step < 4 &&
            tone % 2 === 0
          )
            color = blue[tone];
          cell(out, slot, ...points, color);
        }
      }
      // light edge of the terrace above
      const edge = [i, j].map((k) => wall(tier, k, 1));
      const rim = [i, j].map((k) => [rings[tier][k][0], height(tier, k), rings[tier][k][1]]);
      cell(out, 'lip', edge[0], edge[1], rim[1], rim[0], lipSteel);
    }
  }

  footing(out, { rings, wall, total, next, inBay });
  bayWall(out, { rings, wall, height, inBay, total, next, bay });
  crown(out, { rings, height, wing, total, next });
}

function footing(out, { rings, wall, total, next, inBay }) {
  const foot = (i) => {
    const front = wall(0, i, 0);
    const [x, z] = inBay[i] ? bayGlassAt(rings[0][i][0]) : [front[0], front[2]];
    return [x, 0, z];
  };
  for (let i = 0; i < total; i++) {
    const [a, b] = [foot(i), foot(next(i))];
    const [lowA, lowB] = [
      [a[0], -footingDepth, a[2]],
      [b[0], -footingDepth, b[2]],
    ];
    if (inBay[i] !== inBay[next(i)]) {
      // the jamb of the bay runs back to the glass
      const side = inBay[i] ? i : next(i);
      const front = wall(0, side, 0);
      const lowFront = [front[0], -footingDepth, front[2]];
      const back = inBay[i] ? a : b;
      const lowBack = inBay[i] ? lowA : lowB;
      const other = inBay[i] ? b : a;
      const lowOther = inBay[i] ? lowB : lowA;
      if (inBay[i]) {
        face(out, 'grade', lowBack, lowFront, front, back, concrete);
        face(out, 'grade', lowFront, lowOther, other, front, concrete);
        tri(out, 'grade', lowFront, lowBack, [0, -footingDepth, 0], concrete);
        tri(out, 'grade', lowOther, lowFront, [0, -footingDepth, 0], concrete);
      } else {
        face(out, 'grade', lowOther, lowFront, front, other, concrete);
        face(out, 'grade', lowFront, lowBack, back, front, concrete);
        tri(out, 'grade', lowFront, lowOther, [0, -footingDepth, 0], concrete);
        tri(out, 'grade', lowBack, lowFront, [0, -footingDepth, 0], concrete);
      }
      continue;
    }
    face(out, 'grade', lowA, lowB, b, a, concrete);
    tri(out, 'grade', lowB, lowA, [0, -footingDepth, 0], concrete);
  }
}

/** The glass wall between the wings, set back under the steel bridge. */
function bayWall(out, { rings, wall, height, inBay, total, next, bay }) {
  const columns = [...Array(total).keys()].filter((i) => inBay[i]);
  const back = (i, y) => {
    const [x, z] = bayGlassAt(rings[0][i][0]);
    return [x, y, z];
  };
  for (const i of columns) {
    const j = next(i);
    if (!inBay[j]) continue;
    const rows = bay;
    for (let row = 0; row < rows; row++) {
      const [y0, y1] = [(bayHeight * row) / rows, (bayHeight * (row + 1)) / rows];
      const outer = [back(i, y0), back(j, y0), back(j, y1), back(i, y1)];
      const center = [0, 1, 2].map((axis) => outer.reduce((sum, p) => sum + p[axis] / 4, 0));
      if (rows < 6) {
        face(out, 'glass', ...outer, bayGlass[cellTone(i, row)]);
        continue;
      }
      const inner = outer.map((p) => lerp(p, center, 0.045));
      face(out, 'glass', ...inner, row < 1 ? glass[cellTone(i, row)] : bayGlass[cellTone(i, row)]);
      for (let k = 0; k < 4; k++)
        face(out, 'lip', outer[k], outer[(k + 1) % 4], inner[(k + 1) % 4], inner[k], mullion);
    }
    const [front, above] = [bayHeight, 37].map((y) =>
      [i, j].map((k) => [rings[3][k][0], y, rings[3][k][1]]),
    );
    face(out, 'panel', back(i, bayHeight), back(j, bayHeight), front[1], front[0], soffitSteel);
    face(out, 'lip', front[0], front[1], above[1], above[0], lipSteel);
  }
  // jambs: the cut end of the terraces beside the glass
  for (const [side, first] of [
    [columns[0], true],
    [columns.at(-1), false],
  ]) {
    const profile = [];
    for (let tier = 0; tier < 4; tier++) {
      for (const share of [0, 0.25, 0.5, 0.75, 1]) profile.push(wall(tier, side, share));
      profile.push([rings[tier][side][0], height(tier, side), rings[tier][side][1]]);
    }
    for (let k = 1; k < profile.length; k++) {
      const [a, b] = [profile[k - 1], profile[k]];
      const [c, d] = [back(side, Math.min(b[1], bayHeight)), back(side, Math.min(a[1], bayHeight))];
      const ring = first ? [a, d, c, b] : [d, a, b, c];
      const points = ring.filter((p, n) => far(p, ring[(n + 1) % ring.length]));
      if (points.length === 4) face(out, 'panel', ...points, soffitSteel);
      else if (points.length === 3) tri(out, 'panel', ...points, soffitSteel);
    }
  }
}

function crown(out, { rings, height, wing, total, next }) {
  const top = rings.length - 1;
  // toward the middle, so that the steps never cross at the narrow wing tips
  const inset = (tier, i, distance) => {
    const [x, z] = rings[tier][i];
    const [dx, dz] = [x - 2, z + 6];
    const share = distance / Math.hypot(dx, dz);
    return [x - dx * share, z - dz * share];
  };
  const steps = [
    (i) => [rings[top][i][0], height(top, i), rings[top][i][1]],
    (i) => {
      const [x, z] = inset(top, i, 2.2 * wing[i]);
      return [x, height(top, i), z];
    },
    (i) => {
      const [x, z] = inset(top, i, 2.6 + 1.2 * wing[i]);
      return [x, 54.9, z];
    },
    (i) => {
      const [x, z] = inset(top, i, 8.5);
      return [x, 56.5, z];
    },
  ];
  const at = (ray) => {
    let nearest = Infinity;
    controls.skylight.forEach((start, index) => {
      const end = controls.skylight[(index + 1) % controls.skylight.length];
      const side = [end[0] - start[0], end[1] - start[1]];
      const across = ray[0] * side[1] - ray[1] * side[0];
      if (Math.abs(across) < 1e-9) return;
      const edge = (start[0] * ray[1] - start[1] * ray[0]) / across;
      const reach = (start[0] * side[1] - start[1] * side[0]) / across;
      if (edge >= 0 && edge <= 1 && reach > 0) nearest = Math.min(nearest, reach);
    });
    return [ray[0] * nearest, ray[1] * nearest];
  };
  for (let i = 0; i < total; i++) {
    const j = next(i);
    flat(out, 'grade', [steps[0](i), steps[0](j), steps[1](j), steps[1](i)], deck);
    for (let step = 2; step < steps.length; step++)
      cell(
        out,
        'roof',
        steps[step - 1](i),
        steps[step - 1](j),
        steps[step](j),
        steps[step](i),
        steel[cellTone(i, step)],
      );
    const [a, b] = [steps.at(-1)(i), steps.at(-1)(j)];
    const [p, q] = [a, b].map(([x, , z]) => at([x / Math.hypot(x, z), z / Math.hypot(x, z)]));
    const lip = [
      [p[0], 57, p[1]],
      [q[0], 57, q[1]],
    ];
    const low = [
      [p[0], 54.4, p[1]],
      [q[0], 54.4, q[1]],
    ];
    face(out, 'roof', a, b, lip[1], lip[0], steel[0]);
    if (far(lip[0], lip[1])) {
      face(out, 'lip', low[1], low[0], lip[0], lip[1], soffitSteel);
      tri(out, 'glass', low[0], low[1], [0, 54.4, 4], glass[1]);
    }
  }
}

const closeup = [22, 20, 20, 24, 18, 18];
export const buildCloseup = (out) => build(out, closeup, { courses: true, decks: true, bay: 9 });
export const buildStreet = buildCloseup;
export const buildDistrict = (out) =>
  build(out, [10, 9, 9, 11, 9, 9], { courses: false, decks: false, bay: 4 });
export const buildSkyline = (out) =>
  build(out, [4, 3, 3, 4, 3, 3], { courses: false, decks: false, bay: 1 });
