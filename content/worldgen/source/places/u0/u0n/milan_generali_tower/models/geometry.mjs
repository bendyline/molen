/**
 * Generali Tower, Milan. Two curved glass shells stand back to back, split by glazed slots at the
 * north and south corners. Rounded silver edges line the slots. The mapped plan is the top; going
 * down it turns by about 46 degrees and widens toward the ground. +X is east and +Z is south.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'double-skin glass',
    roughness: 0.2,
    metallic: 0.08,
  },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.42, metallic: 0.18 },
  line: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
  sign: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'red crown panels',
    roughness: 0.55,
    metallic: 0.04,
  },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
};
const REF = 'palette:#ffffff';
const blues = ['46596a', '4b5f70', '41535f'].map(rgb),
  slotGlass = rgb('3c5266'),
  silver = rgb('b9bdc0'),
  seam = rgb('8d9296'),
  fin = rgb('8fa0ac'),
  spandrel = rgb('394957'),
  red = rgb('c2282a'),
  steel = rgb('c9ccce'),
  roofing = rgb('6c7072'),
  lobby = rgb('6d8290');
const TOP = 177;
// Plan from the south slot round by east, north and west (metres east and south of the centre).
const southEast = [
    [11.7, 18.3],
    [14.7, 22.2],
    [15.6, 22.4],
    [16.4, 22],
    [17.6, 17.6],
  ],
  east = [
    [17.6, 17.6],
    [18.7, 13.5],
    [20.4, 6.9],
    [20.7, 2.6],
    [20.3, -4.5],
    [20.1, -10.3],
    [18.9, -16.2],
    [13, -19.6],
    [5, -21.9],
    [1.3, -22.5],
  ],
  northEast = [
    [1.3, -22.5],
    [-5.2, -23.7],
    [-6.6, -23.2],
    [-6.6, -21.1],
    [-5.5, -17.8],
  ],
  northWest = [
    [-10.1, -15.7],
    [-11.7, -18.4],
    [-12.9, -19.5],
    [-14, -19.9],
    [-15.4, -19.6],
    [-16, -18.8],
    [-18.3, -14.4],
  ],
  west = [
    [-18.3, -14.4],
    [-21.4, -8.5],
    [-25, 2.2],
    [-25.1, 4.3],
    [-22.7, 6.9],
    [-16.4, 12.6],
    [-11, 16.6],
    [-4.7, 20.5],
    [-0.2, 23],
  ],
  southWest = [
    [-0.2, 23],
    [6.3, 26.7],
    [7.4, 26.6],
    [8.1, 26],
    [8.5, 24.7],
    [7.2, 20.5],
  ];

/** Even points on a smooth curve through the given ones. */
function sample(points, count) {
  const fine = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const p0 = points[Math.max(0, i - 1)],
      p1 = points[i],
      p2 = points[i + 1],
      p3 = points[Math.min(points.length - 1, i + 2)];
    for (let k = 0; k < 12; k++) {
      const t = k / 12;
      fine.push(
        [0, 1].map(
          (a) =>
            0.5 *
            (2 * p1[a] +
              (p2[a] - p0[a]) * t +
              (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t +
              (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t),
        ),
      );
    }
  }
  fine.push(points.at(-1));
  const at = [0];
  for (let i = 1; i < fine.length; i++)
    at.push(at[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const out = [];
  for (let k = 0, i = 0; k <= count; k++) {
    const s = (at.at(-1) * k) / count;
    while (i + 2 < at.length && at[i + 1] < s) i++;
    const t = (s - at[i]) / (at[i + 1] - at[i]);
    out.push([
      fine[i][0] + (fine[i + 1][0] - fine[i][0]) * t,
      fine[i][1] + (fine[i + 1][1] - fine[i][1]) * t,
    ]);
  }
  return out;
}
const twist = (y) => (y >= 150 ? 0 : 0.8 * Math.pow(1 - Math.max(0, y) / 150, 1.4));
const spread = (y) => (y >= 100 ? 1 : 1 + 0.2 * Math.pow(1 - Math.max(0, y) / 100, 1.7));
/** `ex, ez` is the shell end of a silver edge: near the ground the edge narrows toward it. */
function lift([px, pz, ex = px, ez = pz], y, push = 0) {
  const narrow = y >= 120 ? 0 : 0.42 * Math.pow(1 - Math.max(0, y) / 120, 1.3),
    x = px + (ex - px) * narrow,
    z = pz + (ez - pz) * narrow;
  const a = twist(y),
    r = Math.hypot(x, z),
    k = spread(y) + push / r;
  return [k * (x * Math.cos(a) + z * Math.sin(a)), y, k * (-x * Math.sin(a) + z * Math.cos(a))];
}
/** Skewed wall patch: two triangles that share one normal, facing out from a to b. */
function patch(out, slot, a, b, c, d, color) {
  const u = c.map((v, i) => v - a[i]),
    w = d.map((v, i) => v - b[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
    l = Math.hypot(...n);
  if (l < 1e-6) return;
  const normal = n.map((v) => v / l);
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
  ];
  out.addTriangle(slot, REF, [a, b, c], normal, uv, color);
  out.addTriangle(slot, REF, [a, c, d], normal, uv, color);
}
function wall(out, slot, line, levels, color, push = 0) {
  for (let j = 0; j + 1 < levels.length; j++)
    for (let i = 0; i + 1 < line.length; i++) {
      const c = typeof color === 'function' ? color(i, j) : color;
      patch(
        out,
        slot,
        lift(line[i], levels[j], push),
        lift(line[i + 1], levels[j], push),
        lift(line[i + 1], levels[j + 1], push),
        lift(line[i], levels[j + 1], push),
        c,
      );
    }
}
function cap(out, slot, ring, y, color, at = (p) => lift(p, y)) {
  const index = earcut(
    ring.flatMap(([x, z]) => [x, z]),
    [],
  );
  for (let i = 0; i < index.length; i += 3) {
    const t = [0, 1, 2].map((k) => ring[index[i + k]]);
    const area =
      (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]);
    if (Math.abs(area) < 1e-6) continue;
    out.addTriangle(
      slot,
      REF,
      (area < 0 ? t : [t[0], t[2], t[1]]).map(at),
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}

function tower(out, detail) {
  const shell = [6, 11, 22][detail],
    round = [3, 4, 7][detail];
  const parts = {
    southEast: sample(southEast, round),
    east: sample(east, shell),
    northEast: sample(northEast, round),
    northWest: sample(northWest, round),
    west: sample(west, shell),
    southWest: sample(southWest, round),
  };
  for (const [side, end] of [
    ['southEast', -1],
    ['northEast', 0],
    ['northWest', -1],
    ['southWest', 0],
  ]) {
    const [ex, ez] = parts[side].at(end);
    parts[side] = parts[side].map(([x, z]) => [x, z, ex, ez]);
  }
  const levels =
    detail === 2
      ? [-3, ...Array.from({ length: 23 }, (_, i) => (TOP * i) / 22)]
      : detail
        ? [-3, 0, 12, 24, 38, 54, 72, 92, 114, 140, TOP]
        : [-3, 14, 32, 56, 86, 124, TOP];
  const tone = (i, j) => blues[(i * 7 + j * 5 + ((i * j) % 4)) % 3];
  for (const side of ['east', 'west'])
    wall(out, 'glass', parts[side], levels, detail ? tone : blues[0]);
  for (const side of ['southEast', 'northEast', 'northWest', 'southWest'])
    wall(out, 'edge', parts[side], levels, silver);
  const slots = [
    [parts.northEast.at(-1), parts.northWest[0]],
    [parts.southWest.at(-1), parts.southEast[0]],
  ];
  for (const s of slots) wall(out, 'glass', s, levels, slotGlass);
  const ring = ['southEast', 'east', 'northEast', 'northWest', 'west', 'southWest'].flatMap(
    (k, i, a) =>
      parts[a[(i + 1) % a.length]][0] === parts[k].at(-1) ? parts[k].slice(0, -1) : parts[k],
  );
  const plan = ring.filter(
    (p, i) =>
      Math.hypot(p[0] - ring[(i + 1) % ring.length][0], p[1] - ring[(i + 1) % ring.length][1]) >
      0.01,
  );

  // Roof behind the glass screen.
  if (detail) {
    const inner = plan.map(([x, z]) => {
      const r = Math.hypot(x, z);
      return [x * (1 - 0.5 / r), z * (1 - 0.5 / r)];
    });
    const flat =
      (y) =>
      ([x, z]) => [x, y, z];
    cap(out, 'roof', inner, 172.5, roofing, flat(172.5));
    for (let i = 0; i < plan.length; i++) {
      const j = (i + 1) % plan.length,
        a = inner[i],
        b = inner[j];
      patch(
        out,
        'line',
        [b[0], 172.5, b[1]],
        [a[0], 172.5, a[1]],
        [a[0], TOP, a[1]],
        [b[0], TOP, b[1]],
        spandrel,
      );
      patch(
        out,
        'edge',
        [plan[i][0], TOP, plan[i][1]],
        [plan[j][0], TOP, plan[j][1]],
        [b[0], TOP, b[1]],
        [a[0], TOP, a[1]],
        seam,
      );
    }
  } else cap(out, 'roof', plan, TOP, roofing);

  // Floors and upright fins drawn as raised lines.
  const floor = TOP / 44;
  const strip = (slot, line, y, h, push, color) => wall(out, slot, line, [y, y + h], color, push);
  if (detail === 2) {
    for (let k = 1; k < 44; k++)
      for (const side of ['east', 'west'])
        strip('line', parts[side], k * floor - 0.35, 0.4, 0.07, spandrel);
    for (let k = 1; k < 44; k++)
      for (const s of slots) strip('line', s, k * floor - 0.2, 0.25, 0.24, spandrel);
    for (let k = 2; k < 44; k += 2)
      for (const side of ['southEast', 'northEast', 'northWest', 'southWest'])
        strip('line', parts[side], k * floor, 0.09, 0.05, seam);
    const rows = levels.slice(1);
    for (const side of [east, west]) {
      const fins = sample(side, 28 * 14);
      for (let i = 0; i < 28; i++)
        wall(out, 'line', [fins[i * 14 + 6], fins[i * 14 + 8]], rows, fin, 0.16);
    }
    for (const [a, b] of slots)
      for (const t of [0.32, 0.66]) {
        const p = (d) => a.map((v, i) => v + (b[i] - v) * (t + d));
        wall(out, 'line', [p(-0.012), p(0.012)], rows, fin, 0.3);
      }
  } else if (detail)
    for (let k = 3; k < 44; k += 4)
      for (const side of ['east', 'west'])
        strip('line', parts[side], k * floor, 0.7, 0.3, spandrel);

  // Each shell's foot: a silver edge swings from the slot into a band above the lobby glass.
  if (detail)
    for (const side of [east, west]) {
      const n = detail === 2 ? 25 : 10,
        line = sample(side, 60),
        length = 47;
      const at = (s) => {
        const u = Math.min(59.999, Math.max(0, (s / length) * 60)),
          i = Math.floor(u);
        return [
          line[i][0] + (line[i + 1][0] - line[i][0]) * (u - i),
          line[i][1] + (line[i + 1][1] - line[i][1]) * (u - i),
        ];
      };
      const path = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        path.push(
          t < 0.6
            ? [
                16 - 16 * Math.cos((t / 0.6) * (Math.PI / 2)),
                24 - 16 * Math.sin((t / 0.6) * (Math.PI / 2)),
              ]
            : [16 + ((t - 0.6) / 0.4) * 24, 8],
        );
      }
      for (let i = 0; i < n; i++) {
        const [s0, y0] = path[i],
          [s1, y1] = path[i + 1];
        const foot = s1 > 16.01 ? 5.6 : -3;
        // Several steps in height, so that the plate follows the bend of the shell behind it.
        const steps = Math.max(1, Math.ceil((y0 - foot) / (detail === 2 ? 4 : 9)));
        const rise = (y, j) => foot + ((y - foot) * j) / steps;
        for (let j = 0; j < steps; j++) {
          patch(
            out,
            'edge',
            lift(at(s0), rise(y0, j), 0.42),
            lift(at(s1), rise(y1, j), 0.42),
            lift(at(s1), rise(y1, j + 1), 0.42),
            lift(at(s0), rise(y0, j + 1), 0.42),
            silver,
          );
          // Closed side toward the rounded edge.
          if (i === 0)
            patch(
              out,
              'edge',
              lift(at(s0), rise(y0, j), 0),
              lift(at(s0), rise(y0, j), 0.42),
              lift(at(s0), rise(y0, j + 1), 0.42),
              lift(at(s0), rise(y0, j + 1), 0),
              silver,
            );
        }
        patch(
          out,
          'edge',
          lift(at(s0), y0, 0.42),
          lift(at(s1), y1, 0.42),
          lift(at(s1), y1, 0),
          lift(at(s0), y0, 0),
          seam,
        );
      }
      // Lobby glass below the band.
      const from1 = at(16),
        lobbyLine = [
          from1,
          ...Array.from({ length: detail === 2 ? 12 : 6 }, (_, i) =>
            at(16 + (24 * (i + 1)) / (detail === 2 ? 12 : 6)),
          ),
        ];
      for (let i = 0; i + 1 < lobbyLine.length; i++) {
        patch(
          out,
          'glass',
          lift(lobbyLine[i], -3, 0.34),
          lift(lobbyLine[i + 1], -3, 0.34),
          lift(lobbyLine[i + 1], 5.7, 0.34),
          lift(lobbyLine[i], 5.7, 0.34),
          lobby,
        );
        if (detail === 2)
          beam(
            out,
            'edge',
            lift(lobbyLine[i], 0, 0.4),
            lift(lobbyLine[i], 5.7, 0.4),
            0.16,
            0.16,
            silver,
          );
      }
    }
  return parts;
}

function crown(out, detail, parts) {
  // White steel frame above the screen, six leaning ribs and the two red panels.
  const lines = [
    [...parts.southEast.slice(0, -1), ...parts.east.slice(0, -1), ...parts.northEast],
    [...parts.northWest.slice(0, -1), ...parts.west.slice(0, -1), ...parts.southWest],
  ];
  const inset = ([x, z], d) => {
    const r = Math.hypot(x, z);
    return [x * (1 - d / r), z * (1 - d / r)];
  };
  if (detail)
    for (const [x, z] of [
      [18.3, -14.8],
      [-22.4, 6],
      [19.4, 7.2],
      [-3.9, 20.2],
      [-1.2, -22.2],
      [-15.3, -18.4],
    ]) {
      const c = [-1.4 + x * 0.04, -2.6 + z * 0.04];
      beam(out, 'edge', [c[0], 176.5, c[1]], [x * 0.96, 189.5, z * 0.96], 0.35, 0.5, steel);
      if (detail < 2) continue;
      beam(out, 'edge', [c[0], 176, c[1]], [x * 0.96, 177.2, z * 0.96], 0.35, 0.4, steel);
      for (const t of [0.45, 0.72, 0.95])
        beam(
          out,
          'edge',
          [c[0] + (x - c[0]) * t, 176, c[1] + (z - c[1]) * t],
          [c[0] + (x - c[0]) * t, 176.5 + 13 * t, c[1] + (z - c[1]) * t],
          0.2,
          0.2,
          steel,
        );
    }
  for (const whole of lines) {
    // The panels end on the round of each silver edge, short of the slot.
    const drop = detail === 2 ? 2 : 1,
      line = whole.slice(drop, -drop);
    const outer = line,
      inner = line.map((p, i) => {
        const a = line[Math.max(0, i - 1)],
          b = line[Math.min(line.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [p[0] + ((b[1] - a[1]) / l) * 0.9, p[1] - ((b[0] - a[0]) / l) * 0.9];
      });
    const y0 = 182,
      y1 = 192;
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]];
      const P = ([x, z], y) => [x, y, z];
      patch(out, 'sign', P(a, y0), P(b, y0), P(b, y1), P(a, y1), red);
      patch(out, 'sign', P(c, y0), P(d, y0), P(d, y1), P(c, y1), red);
      patch(out, 'sign', P(a, y1), P(b, y1), P(c, y1), P(d, y1), red);
      patch(out, 'sign', P(d, y0), P(c, y0), P(b, y0), P(a, y0), red);
      if (detail === 2) {
        const m = inset([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0.6),
          e = inset(a, 0.6),
          f = inset(b, 0.6);
        beam(out, 'edge', P(e, 176.8), P(m, 182.2), 0.16, 0.16, steel);
        beam(out, 'edge', P(m, 182.2), P(f, 176.8), 0.16, 0.16, steel);
      }
    }
    for (const [i, s] of [
      [0, 1],
      [line.length - 1, -1],
    ]) {
      const q = [
        [inner[i], y0],
        [outer[i], y0],
        [outer[i], y1],
        [inner[i], y1],
      ].map(([p, y]) => [p[0], y, p[1]]);
      quad4(out, 'sign', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), red);
    }
    if (detail === 1)
      for (let i = 0; i < line.length; i += 3) {
        const [x, z] = inset(line[i], 0.6);
        beam(out, 'edge', [x, 176.8, z], [x, 182.2, z], 0.4, 0.4, steel);
      }
    if (!detail) {
      const [x, z] = inset(line[Math.floor(line.length / 2)], 0.6);
      beam(out, 'edge', [x, 176.8, z], [x, 182.2, z], 1, 1, steel);
    }
  }
}
function build(out, detail) {
  crown(out, detail, tower(out, detail));
}
export const buildModel = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
