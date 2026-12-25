/** The continuous aluminum shell of the two Olympic halls on their raised public terrace. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  metal: { graph: 'metal_painted', slot: 'roof', metallic: 0.12, roughness: 0.52 },
  hem: { graph: 'metal_painted', slot: 'trim', metallic: 0.08, roughness: 0.63 },
  footing: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  warm: { graph: 'metal_painted', slot: 'wall', metallic: 0.08, roughness: 0.66 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed arena curtain wall',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.24,
  },
  planted: { localRef: 'palette:#ffffff', slot: 'foundation', metallic: 0, roughness: 0.94 },
};

const silver = [0.57, 0.585, 0.585];
const limestone = [0.56, 0.53, 0.475];
const white = [0.74, 0.74, 0.72];
const wall = [0.5, 0.48, 0.44];
const copper = [0.56, 0.22, 0.09];
const glazing = [0.075, 0.12, 0.135];
const leaf = [0.17, 0.235, 0.105];
const lawn = [0.24, 0.29, 0.13];
const terraceLevel = 8;
const foot = -2;
const tint = (rgb, f) => rgb.map((c) => c * f);
const mix = (a, b, t) => a * (1 - t) + b * t;
const up = [0, 1, 0];

// OpenStreetMap way 385665186 (read 2026-12-25) in the model frame: the edge of the shell, north side and
// south side, each from west to east.
const northRim = [
  [-231.8, -6],
  [-226.3, -25.6],
  [-216.1, -52.3],
  [-199.7, -88.3],
  [-183.6, -92.7],
  [-157.7, -96.9],
  [-128.1, -94.3],
  [-89.1, -86.7],
  [-67.8, -72.1],
  [-48.1, -57.1],
  [-30.9, -33.1],
  [-23.2, -21.5],
  [-16.2, -15.2],
  [-11.3, -12.1],
  [-6.3, -12.2],
  [-2.3, -13.4],
  [1.2, -15.5],
  [8.6, -27.4],
  [19.8, -40],
  [45.5, -64.6],
  [64.6, -79.6],
  [87.5, -88.6],
  [112.7, -98.3],
  [143.4, -101],
  [170.8, -100.4],
  [199.2, -89.8],
  [214.9, -45.2],
  [230.5, 11.1],
];
const southRim = [
  [-231.8, -6],
  [-194.3, 18.1],
  [-163.8, 31.9],
  [-140.8, 36.2],
  [-118.1, 45],
  [-104, 54.6],
  [-63.5, 64.9],
  [-12.1, 70.7],
  [33.4, 70.6],
  [73.2, 63.7],
  [117.2, 55.8],
  [135.6, 45.8],
  [158.9, 39.7],
  [184.5, 35.4],
  [208, 24],
  [230.5, 11.1],
];
const ring = [...northRim, ...southRim.slice(1, -1).reverse()];
// Height of the crown at stations along the shell. The two maxima are the published 35 m and 45 m; the
// others follow the skyline of the shell in the drone photograph of 2021, seen by a fitted camera.
const crown = [
  [-231.8, 22],
  [-222, 27],
  [-205, 30.6],
  [-180, 33.2],
  [-150, 35],
  [-120, 34.6],
  [-91, 32.8],
  [-66, 29.6],
  [-40, 26],
  [-20, 23],
  [0, 21],
  [15, 21.8],
  [35, 26.5],
  [60, 34],
  [88, 41],
  [118, 45],
  [148, 44],
  [175, 38.4],
  [200, 33],
  [218, 26],
  [230.5, 20],
];
// Openings of the saddle, measured in the same photograph: center, half axes, turn of the long axis.
const openings = [
  { x: 0.8, z: 8.2, a: 12.4, b: 7.2, turn: -0.55 },
  { x: -6, z: 34, a: 25, b: 9, turn: -0.27 },
];
// Copper-colored portals in the south edge, measured there as well: west end, east end.
const portals = [
  [-164.5, -102.5],
  [124, 185],
];

function panel(out, key, points, toward, color) {
  const normal = normalFor(...points.slice(0, 3));
  const ordered =
    normal.reduce((sum, v, axis) => sum + v * toward[axis], 0) >= 0
      ? points
      : [points[0], ...points.slice(1).reverse()];
  const facing = normalFor(...ordered.slice(0, 3));
  if (ordered.length === 3) {
    out.addTriangle(
      key,
      'palette:#ffffff',
      ordered,
      facing,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
    return;
  }
  quad(out, key, ordered, facing, color);
}

const along = (line, x) => {
  if (x <= line[0][0]) return line[0][1];
  const j = line.findIndex(([end]) => end >= x);
  if (j < 0) return line.at(-1)[1];
  const [a, p] = line[j - 1],
    [b, q] = line[j];
  return mix(p, q, (x - a) / (b - a));
};
function rimDistance(x, z) {
  let best = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i],
      [bx, bz] = ring[(i + 1) % ring.length];
    const dx = bx - ax,
      dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z));
  }
  return best;
}
const reach = new Map();
/** Largest distance from the edge on the station x: there the shell stands at its crown height. */
function halfWidth(x) {
  const key = x.toFixed(3);
  if (!reach.has(key)) {
    const n = along(northRim, x),
      s = along(southRim, x);
    let best = 1;
    for (let i = 1; i < 24; i++) best = Math.max(best, rimDistance(x, mix(n, s, i / 24)));
    // Toward both tips the shell keeps the breadth of its body, so that the ends stay steep and round.
    reach.set(key, Math.max(best, 30));
  }
  return reach.get(key);
}
/** The south flank rises steeply over a round shoulder; the north side falls in a gentler curve. */
function height(x, z) {
  const t = Math.min(1, rimDistance(x, z) / halfWidth(x));
  const n = along(northRim, x),
    v = Math.max(0, Math.min(1, ((z - n) / Math.max(1, along(southRim, x) - n) - 0.3) / 0.4));
  const steepness = mix(1.72, 2.35, v * v * (3 - 2 * v));
  const rise = Math.pow(1 - Math.pow(1 - t, steepness), 1 / steepness);
  return terraceLevel + (along(crown, x) - terraceLevel) * rise;
}
/** Height of a portal's upper edge over the terrace at station x, 0 outside. */
function portalRise(x) {
  const p = portals.find(([a, b]) => x > a && x < b);
  if (!p) return 0;
  const u = (2 * x - p[0] - p[1]) / (p[1] - p[0]);
  return 7 * Math.sqrt(Math.max(0, 1 - u * u));
}
/** South end of the shell on station x: the edge itself, or the line where the portal cuts it. */
function southEnd(x) {
  const s = along(southRim, x),
    rise = portalRise(x);
  if (rise < 0.05) return s;
  let lo = s - 30,
    hi = s;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (height(x, m) > terraceLevel + rise) lo = m;
    else hi = m;
  }
  return lo;
}
/** Where the line x cuts an opening: its north and south side, or nothing. */
function cut(hole, x) {
  const c = Math.cos(hole.turn),
    s = Math.sin(hole.turn),
    dx = x - hole.x;
  // ((dx c + dz s) / a)^2 + ((-dx s + dz c) / b)^2 = 1
  const A = (s / hole.a) ** 2 + (c / hole.b) ** 2,
    B = 2 * dx * c * s * (1 / hole.a ** 2 - 1 / hole.b ** 2),
    C = dx * dx * ((c / hole.a) ** 2 + (s / hole.b) ** 2) - 1;
  const D = B * B - 4 * A * C;
  if (D < -1e-7) return undefined;
  const r = Math.sqrt(Math.max(0, D));
  return [hole.z + (-B - r) / (2 * A), hole.z + (-B + r) / (2 * A)];
}
const holeSpan = ({ x, a, b, turn }) => {
  const e = Math.hypot(a * Math.cos(turn), b * Math.sin(turn));
  return [x - e, x + e];
};

function shell(out, tier) {
  const step = [34, 15, 7.6][tier],
    count = [6, 12, 26][tier],
    sides = [3, 5, 11][tier];
  const cuts = tier ? openings : openings.slice(1);
  const marks = new Set();
  const ends =
    tier === 0 ? [0.5, 14] : tier === 1 ? [0.5, 4, 14, 27] : [0.4, 1.6, 4, 8, 14, 21, 28, 34];
  const [x0, x1] = [northRim[0][0], northRim.at(-1)[0]];
  marks.add(x0);
  marks.add(x1);
  for (const e of ends) {
    marks.add(x0 + e);
    marks.add(x1 - e);
  }
  const inner = [x0 + ends.at(-1), x1 - ends.at(-1)];
  for (let i = 1, n = Math.round((inner[1] - inner[0]) / step); i < n; i++)
    marks.add(mix(...inner, i / n));
  const fixed = [];
  for (const h of cuts) {
    const [a, b] = holeSpan(h);
    for (let i = 0; i <= sides; i++)
      fixed.push((a + b) / 2 - ((b - a) / 2) * Math.cos((i * Math.PI) / sides));
  }
  for (const [a, b] of tier ? portals : [])
    for (let i = 0; i <= (tier === 1 ? 5 : 10); i++)
      fixed.push((a + b) / 2 - ((b - a) / 2) * Math.cos((i * Math.PI) / (tier === 1 ? 5 : 10)));
  const gap = [6, 2.4, 1.1][tier];
  const xs = [...marks].filter((x) => fixed.every((f) => Math.abs(f - x) > gap));
  for (const f of [...fixed].sort((a, b) => a - b))
    if (xs.every((x) => Math.abs(x - f) > 1e-3)) xs.push(f);
  xs.sort((a, b) => a - b);

  // One row of points on each station, cut into bands by the openings.
  const rows = xs.map((x) => {
    const n = along(northRim, x),
      s = southEnd(x);
    const at = cuts
      .filter((h) => {
        const [a, b] = holeSpan(h);
        return x >= a - 1e-6 && x <= b + 1e-6;
      })
      .map((h) => cut(h, x) ?? [h.z, h.z])
      .sort((a, b) => a[0] - b[0]);
    const stops = [n, ...at.flat(), s];
    const bands = [];
    for (let k = 0; k < stops.length; k += 2) {
      const a = stops[k],
        b = stops[k + 1],
        first = k === 0,
        last = k === stops.length - 2;
      const m =
        first && last
          ? count
          : Math.max(2, Math.round((count * (b - a)) / (s - n) + (first || last ? count / 6 : 0)));
      const points = [];
      for (let i = 0; i <= m; i++) {
        const t = i / m;
        const u =
          first && last
            ? (1 - Math.cos(Math.PI * t)) / 2
            : first
              ? 1 - Math.cos((Math.PI / 2) * t)
              : last
                ? Math.sin((Math.PI / 2) * t)
                : t;
        const z = mix(a, b, u);
        points.push([x, height(x, z), z]);
      }
      if (first) points[0][1] = terraceLevel - 0.02;
      if (last) points[points.length - 1][1] = terraceLevel + Math.max(portalRise(x), -0.02);
      bands.push(points);
    }
    return { x, bands, holes: at };
  });
  const joined = (row, inside) => {
    // Bands of a station as the neighbor on one side sees them: openings that only touch here are closed.
    const list = [];
    for (const [i, band] of row.bands.entries()) {
      if (
        i > 0 &&
        !inside(cuts.length > 1 && row.holes.length === 2 ? i - 1 : (row.which?.[i - 1] ?? 0))
      )
        list[list.length - 1] = [
          ...list.at(-1),
          ...band.slice(Math.abs(row.holes[i - 1][1] - row.holes[i - 1][0]) < 1e-6 ? 1 : 0),
        ];
      else list.push([...band]);
    }
    return list;
  };
  for (const row of rows)
    row.which = cuts
      .map((h, i) => [i, holeSpan(h)])
      .filter(([, [a, b]]) => row.x >= a - 1e-6 && row.x <= b + 1e-6)
      .map(([i]) => i);
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i],
      middle = (a.x + b.x) / 2;
    const open = (which) => {
      const [p, q] = holeSpan(cuts[which]);
      return middle > p && middle < q;
    };
    const A = joined(a, (k) => open(a.which.length === 2 ? k : a.which[0])),
      B = joined(b, (k) => open(b.which.length === 2 ? k : b.which[0]));
    for (let k = 0; k < A.length; k++) zip(out, A[k], B[k] ?? B.at(-1), i, tier);
  }
  for (const h of cuts) well(out, h, tier);
  for (const p of portals) portal(out, p, tier);
  if (tier) perforations(out, tier);
}

/** Triangles between the point rows of two neighboring stations. */
function zip(out, a, b, i, tier) {
  let p = 0,
    q = 0;
  const share = (row, k) => {
    const lo = row[0][2],
      hi = row.at(-1)[2];
    return hi - lo < 1e-6 ? k / Math.max(1, row.length - 1) : (row[k][2] - lo) / (hi - lo);
  };
  const same = a.length === b.length;
  while (p < a.length - 1 || q < b.length - 1) {
    // The far level carries the mean tone of the perforated field instead of its gaps.
    const m = a[Math.min(p, a.length - 1)],
      dotted = tier === 0 && along(field, m[0]) > 20 && m[0] < 110 && southEnd(m[0]) - m[2] < 30;
    const tone = tint(silver, tier === 0 ? (dotted ? 0.86 : 1) : 0.985 + 0.03 * ((i + p) % 2));
    const pick = (points) => {
      const [u, v, w] = points;
      const area = Math.hypot(
        (v[1] - u[1]) * (w[2] - u[2]) - (v[2] - u[2]) * (w[1] - u[1]),
        (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]),
        (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]),
      );
      if (area > 1e-4) panel(out, 'metal', points, up, tone);
    };
    if (same) {
      pick([a[p], b[q], b[q + 1]]);
      pick([a[p], b[q + 1], a[p + 1]]);
      p++;
      q++;
    } else if (q >= b.length - 1 || (p < a.length - 1 && share(a, p + 1) <= share(b, q + 1))) {
      pick([a[p], b[q], a[p + 1]]);
      p++;
    } else {
      pick([a[p], b[q], b[q + 1]]);
      q++;
    }
  }
}

/** Glazed court under an opening, and the white bars that cross the larger one. */
function well(out, hole, tier) {
  const [x0, x1] = holeSpan(hole),
    sides = [3, 5, 11][tier];
  const line = (north) =>
    Array.from({ length: sides + 1 }, (_, i) => {
      const x = (x0 + x1) / 2 - ((x1 - x0) / 2) * Math.cos((i * Math.PI) / sides);
      const c = cut(hole, x) ?? [hole.z, hole.z];
      const z = i === 0 || i === sides ? (c[0] + c[1]) / 2 : c[north ? 0 : 1];
      return [x, height(x, z), z];
    });
  for (const north of [true, false]) {
    const l = line(north);
    for (let i = 0; i < sides; i++) {
      const [a, b] = [l[i], l[i + 1]],
        toward = [hole.x - (a[0] + b[0]) / 2, 0, hole.z - (a[2] + b[2]) / 2];
      const at = (p, y) => [p[0], y, p[2]];
      panel(out, 'hem', [at(a, a[1] - 1.5), at(b, b[1] - 1.5), b, a], toward, white);
      panel(
        out,
        'glass',
        [
          at(a, terraceLevel - 0.05),
          at(b, terraceLevel - 0.05),
          at(b, b[1] - 1.5),
          at(a, a[1] - 1.5),
        ],
        toward,
        glazing,
      );
    }
  }
  if (tier < 2 || hole.a < 20) return;
  const c = Math.cos(hole.turn),
    s = Math.sin(hole.turn);
  const local = (u, v, d) => {
    const x = hole.x + u * c - v * s,
      z = hole.z + u * s + v * c;
    return [x, height(x, z) - d, z];
  };
  const bar = (p, q, w, n) => {
    const a = local(...p, 0.5),
      b = local(...q, 0.5);
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      o = [(-(b[2] - a[2]) / l) * w, 0, ((b[0] - a[0]) / l) * w];
    const add = (v, k, y) => [v[0] + o[0] * k, v[1] + y, v[2] + o[2] * k];
    panel(out, 'hem', [add(a, -1, 0), add(b, -1, 0), add(b, 1, 0), add(a, 1, 0)], up, white);
    panel(
      out,
      'hem',
      [add(a, -1, -0.5), add(b, -1, -0.5), add(b, 1, -0.5), add(a, 1, -0.5)],
      [0, -1, 0],
      white,
    );
    for (const k of [-1, 1])
      panel(
        out,
        'hem',
        [add(a, k, -0.5), add(b, k, -0.5), add(b, k, 0), add(a, k, 0)],
        [o[0] * k, n, o[2] * k],
        white,
      );
  };
  for (const u of [-19, -13.5, -8, -2.5, 3, 8.5, 14, 19.5]) {
    const v = hole.b * Math.sqrt(1 - (u / hole.a) ** 2);
    bar([u - 1.5, -v * 0.97], [u + 1.5, v * 0.97], 0.22, 0);
  }
  for (const v of [-4.6, 0, 4.6]) {
    const u = hole.a * Math.sqrt(1 - (v / hole.b) ** 2);
    bar([-u, v], [0, v], 0.22, 0);
    bar([0, v], [u, v], 0.22, 0);
  }
}

/** One scooped portal: copper-colored reveal with an oval of glass in its western half. */
function portal(out, [x0, x1], tier) {
  const n = [4, 5, 10][tier];
  const line = Array.from({ length: n + 1 }, (_, i) => {
    const x = (x0 + x1) / 2 - ((x1 - x0) / 2) * Math.cos((i * Math.PI) / n);
    const rise = portalRise(x),
      edge = along(southRim, x);
    return {
      x,
      top: [x, terraceLevel + rise, southEnd(x)],
      foot: [x, terraceLevel - 0.03, edge - 0.72 * rise],
      sill: [x, terraceLevel - 0.03, edge],
    };
  });
  for (let i = 0; i < n; i++) {
    const a = line[i],
      b = line[i + 1];
    if (tier === 0) {
      // The far level keeps the whole shell and lays the portal on it.
      const lift = (p) => [p[0], p[1], p[2] + 0.9];
      panel(
        out,
        'warm',
        [lift(a.sill), lift(b.sill), lift(b.top), lift(a.top)],
        [0, 0, 1],
        tint(copper, 0.8),
      );
      continue;
    }
    const inner = (p, t) => p.foot.map((v, k) => mix(v, p.top[k], t));
    for (const [t, u, f] of [
      [0, 0.55, 0.92],
      [0.55, 1, 0.78],
    ]) {
      const bulge = (p, w) => {
        const q = inner(p, w);
        return w === 0.55 ? [q[0], q[1], q[2] - 0.28 * portalRise(p.x)] : q;
      };
      panel(
        out,
        'warm',
        [bulge(a, t), bulge(b, t), bulge(b, u), bulge(a, u)],
        [0, -0.2, 1],
        tint(copper, f),
      );
    }
  }
  if (tier === 0) return;
  const gx = [mix(x0, x1, 0.07), mix(x0, x1, 0.47)],
    m = tier === 1 ? 4 : 8;
  const point = (i, low) => {
    const x = mix(...gx, i / m),
      u = (2 * i) / m - 1,
      rise = portalRise(x);
    const y = terraceLevel + (low ? 0.1 : 0.1 + 0.62 * rise * Math.sqrt(Math.max(0, 1 - u ** 4)));
    return [x, y, along(southRim, x) - 0.62 * rise + (low ? 0.4 : 0.1)];
  };
  for (let i = 0; i < m; i++) {
    panel(
      out,
      'glass',
      // The oval closes to a point at both ends.
      [
        point(i, 1),
        point(i + 1, 1),
        ...(i < m - 1 ? [point(i + 1, 0)] : []),
        ...(i ? [point(i, 0)] : []),
      ],
      [0, 0, 1],
      tint(glazing, 1.5),
    );
    if (tier === 2 && i) {
      const p = point(i, 1),
        q = point(i, 0);
      panel(
        out,
        'hem',
        [
          [p[0] - 0.12, p[1], p[2] + 0.08],
          [p[0] + 0.12, p[1], p[2] + 0.08],
          [q[0] + 0.12, q[1] - 0.1, q[2] + 0.08],
          [q[0] - 0.12, q[1] - 0.1, q[2] + 0.08],
        ],
        [0, 0, 1],
        white,
      );
    }
  }
}

// Breadth of the perforated field up the south flank, from the shell's edge, by station: measured in the
// drone photograph. It widens toward the gymnasium and ends before the portal there.
const field = [
  [-70, 4],
  [-34, 15],
  [0, 22],
  [30, 26],
  [60, 31],
  [84, 35],
  [100, 31],
  [109, 15],
  [113, 0],
];
/** Point on the flank at a given way up from the edge, measured along the surface. */
function climb(x, way) {
  let z = southEnd(x),
    y = height(x, z),
    done = 0;
  while (done < way) {
    const h = height(x, z - 0.25),
      step = Math.hypot(0.25, h - y);
    if (done + step >= way) return z - (0.25 * (way - done)) / step;
    done += step;
    z -= 0.25;
    y = h;
  }
  return z;
}
/** The lit south flank between the halls, where the scales open to dark gaps. */
function perforations(out, tier) {
  const pitch = tier === 1 ? 9.6 : 4;
  for (let r = 0; r * pitch * 0.5 < 64; r++)
    for (let x = -69 + (r % 2) * pitch * 0.5; x < 113; x += pitch) {
      const way = 1.6 + r * pitch * 0.5,
        reachUp = along(field, x);
      if (way > reachUp - pitch * 0.3) continue;
      const near = Math.min(1, (x + 90) / 90) * (1 - (0.45 * way) / 64);
      const size = pitch * 0.31 * near;
      if (
        openings.some((h) => {
          const span = cut({ ...h, a: h.a + 3, b: h.b + 3 }, x);
          const z = climb(x, way);
          return span && z > span[0] && z < span[1];
        })
      )
        continue;
      const lift = tier === 1 ? 0.6 : 0.3;
      const at = (dx, up) => {
        const z = climb(x + dx, Math.max(0.2, way + up));
        return [x + dx, height(x + dx, z) + lift * 0.8, z + lift * 0.6];
      };
      panel(
        out,
        'glass',
        [at(-size, 0), at(0, size), at(size, 0), at(0, -size)],
        [0, 1, 0.6],
        tint(glazing, 0.9),
      );
    }
}

// The raised walk of OpenStreetMap relation 8229211 (read 2026-12-25) around the halls. It is cut where the
// bridges to the stadium and to the exposition center leave it, and its street side is drawn straight.
const terrace = [
  [-225.6, -126],
  [-26, -126],
  [12, -130],
  [129, -130],
  [252, -130],
  [259.5, -65],
  [266, -57.6],
  [287.9, -55.1],
  [298.4, -53.9],
  [305.2, -47.2],
  [306.9, -38.4],
  [296.7, 17.3],
  [299.8, 26.6],
  [299.8, 102],
  [239.8, 120.5],
  [160.2, 138.4],
  [107.1, 145.7],
  [69.8, 145.1],
  [58.2, 148],
  [21, 148],
  [7.4, 143.7],
  [-29.5, 140],
  [-69, 134.6],
  [-117.7, 122.1],
  [-132.4, 118.3],
  [-222.9, 78.4],
  [-253.5, 69.5],
  [-261.3, 64.4],
  [-268.5, 48.2],
  [-263.1, 23.6],
  [-243.5, -58.3],
];
// Sunken courts, ways 1006441351 to 1006441355.
const courts = [
  [
    [-151.4, 74.4],
    [-153.9, 81.9],
    [-126.4, 92.2],
    [-123, 83.6],
  ],
  [
    [-113.8, 85.3],
    [-116.2, 92.8],
    [-91.3, 100],
    [-86.7, 93.3],
  ],
  [
    [-76.3, 95.7],
    [-81.8, 103.6],
    [-50.1, 109.7],
    [-30.7, 111.7],
    [-28.4, 101.4],
    [-48.8, 100.3],
  ],
  [
    [-10.8, 105.2],
    [-11.4, 114.2],
    [18.1, 119.8],
    [79, 119.3],
    [134, 117],
    [132.9, 99.7],
    [84.5, 106.6],
    [54.8, 110.8],
    [19.4, 110.4],
  ],
  [
    [149.5, 95.1],
    [153.2, 112.4],
    [200.3, 105],
    [226.9, 96.9],
    [223.5, 74.6],
    [194.6, 85.8],
  ],
];
// Raised beds: ways 1006441356, 1006441357, 1006441359 and 1006441360, and two beds beside the aquatics
// hall traced in the drone photograph with the fitted camera.
const beds = [
  [
    [258.9, 57.2],
    [255, 69],
    [264.3, 76.5],
    [277.7, 81.4],
    [292, 79],
    [297, 70],
    [290.3, 57],
    [279.3, 52.8],
  ],
  [
    [-22.8, -67.7],
    [-28, -51.7],
    [-20.3, -37.7],
    [-10.3, -30.6],
    [1.4, -29.5],
    [4.7, -37.7],
    [2.7, -51.6],
    [-3.2, -61.9],
    [-12.8, -69.2],
  ],
  [
    [244.4, -22.3],
    [246.9, -11],
    [254.4, -0.3],
    [261.7, -6],
    [261.1, -15.8],
    [249.6, -27.3],
  ],
  [
    [263, -40.4],
    [260.5, -34.6],
    [263.9, -30.3],
    [274.5, -36.7],
    [268.2, -44.6],
  ],
  [
    [-253.8, 41.3],
    [-252.2, 19.8],
    [-237.3, 22.4],
    [-220.4, 35.6],
    [-222.4, 51.9],
    [-230.4, 62.7],
    [-249.8, 52.8],
  ],
  [
    [-211.9, 55.3],
    [-202.8, 39.7],
    [-164.1, 60.1],
    [-167.9, 65.5],
    [-209.4, 59.6],
  ],
];

function deck(sink, tier) {
  const out = withFootprintCaps(sink);
  const y = terraceLevel;
  extrude(out, 'footing', terrace, foot, y, wall, {
    holes: tier ? courts : [],
    topColor: limestone,
  });
  // White parapet along the rim, left out where the stairs arrive.
  if (tier) {
    const l = terrace.length;
    for (let i = 4; i < l + 1; i++) {
      if (i === 18) continue;
      const a = terrace[i % l],
        b = terrace[(i + 1) % l];
      if (i === l) continue;
      parapet(out, a, b, y, tier);
    }
  } else
    for (const [i, court] of courts.entries())
      if (i > 1) extrude(out, 'planted', court, y - 0.1, y + 0.12, leaf);
  if (tier) {
    for (const court of courts) {
      extrude(out, 'planted', court, 0.4, 3.45, lawn);
      // White facing of the court walls on the side that the sun reaches.
      for (let i = 0; i < court.length; i++) {
        const a = court[i],
          b = court[(i + 1) % court.length];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 12) continue;
        const n = inward(court, a, b);
        const p = (q, h) => [q[0] + n[0] * 0.12, h, q[1] + n[1] * 0.12];
        panel(
          out,
          'hem',
          [p(a, 4.6), p(b, 4.6), p(b, y + 0.9), p(a, y + 0.9)],
          [n[0], 0, n[1]],
          white,
        );
        const o = (q, h) => [q[0] - n[0] * 0.3, h, q[1] - n[1] * 0.3];
        panel(
          out,
          'hem',
          [o(a, y - 0.05), o(b, y - 0.05), o(b, y + 0.9), o(a, y + 0.9)],
          [-n[0], 0, -n[1]],
          white,
        );
        panel(out, 'hem', [p(a, y + 0.9), p(b, y + 0.9), o(b, y + 0.9), o(a, y + 0.9)], up, white);
      }
    }
    for (const bed of beds) extrude(out, 'planted', bed, y - 0.05, y + 0.35, lawn);
    // Shop glass under the canal side of the terrace.
    for (const [i, bays] of [
      [19, 0],
      [20, 3],
      [21, 4],
      [22, 5],
      [23, 1],
      [24, 9],
      [15, 5],
    ]) {
      const a = terrace[i],
        b = terrace[i + 1],
        n = inward(terrace, a, b).map((v) => -v * 0.14);
      for (let k = 0; k < bays; k++) {
        const at = (t, h) => [mix(a[0], b[0], t) + n[0], h, mix(a[1], b[1], t) + n[1]];
        const [s, e] = [(k + 0.08) / bays, (k + 0.92) / bays];
        panel(out, 'glass', [at(s, 1), at(e, 1), at(e, 5.6), at(s, 5.6)], [n[0], 0, n[1]], glazing);
      }
    }
  }
  // Stairs down to the street and to the canal bridge; their feet stand on the leveled ground of the site.
  const steps = [3, 12, 22][tier];
  stairs(sink, steps, -123, -26, -151, -126, 0.71);
  stairs(sink, steps, 14, 129, -156, -130, 0.81);
  stairs(sink, steps, 21, 48, 178, 148, 0.36);
  stairs(sink, steps, -225, -204, -139, -126, 2.41);
  if (tier) trees(sink, tier);
}

/** Unit normal of the edge a-b that points into the ring. */
function inward(outline, a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const x = (a[0] + b[0]) / 2 + n[0] * 0.05,
    z = (a[1] + b[1]) / 2 + n[1] * 0.05;
  let odd = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, az] = outline[i],
      [bx, bz] = outline[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd;
  }
  return odd ? n : n.map((v) => -v);
}

function parapet(out, a, b, y, tier) {
  const n = inward(terrace, a, b),
    top = y + 1.15;
  const o = (q, h) => [q[0] - n[0] * 0.1, h, q[1] - n[1] * 0.1],
    p = (q, h) => [q[0] + n[0] * 0.6, h, q[1] + n[1] * 0.6];
  panel(out, 'hem', [o(a, 6.1), o(b, 6.1), o(b, top), o(a, top)], [-n[0], 0, -n[1]], white);
  panel(out, 'hem', [o(a, top), o(b, top), p(b, top), p(a, top)], up, white);
  panel(out, 'hem', [p(a, y - 0.05), p(b, y - 0.05), p(b, top), p(a, top)], [n[0], 0, n[1]], white);
  if (tier > 1)
    panel(
      out,
      'hem',
      [o(a, 6.1), o(b, 6.1), [b[0], 6.1, b[1]], [a[0], 6.1, a[1]]],
      [0, -1, 0],
      white,
    );
  for (const [q, s] of [
    [a, -1],
    [b, 1],
  ])
    panel(
      out,
      'hem',
      [o(q, 6.1), p(q, 6.1), p(q, top), o(q, top)],
      [(b[0] - a[0]) * s, 0, (b[1] - a[1]) * s],
      white,
    );
}

function stairs(out, steps, x0, x1, z0, z1, ground) {
  const toward = z1 > z0 ? -1 : 1;
  const step = (i) => mix(ground, terraceLevel, i / steps);
  for (let i = 0; i < steps; i++) {
    const y0 = i ? step(i) : foot,
      y1 = step(i + 1),
      a = mix(z0, z1, i / steps),
      b = mix(z0, z1, (i + 1) / steps);
    panel(
      out,
      'footing',
      [
        [x0, y1, a],
        [x1, y1, a],
        [x1, y1, b],
        [x0, y1, b],
      ],
      up,
      tint(limestone, i % 4 === 0 ? 0.92 : 1),
    );
    panel(
      out,
      'footing',
      [
        [x0, y0, a],
        [x1, y0, a],
        [x1, y1, a],
        [x0, y1, a],
      ],
      [0, 0, toward],
      tint(limestone, 0.8),
    );
    for (const [x, sign] of [
      [x0, -1],
      [x1, 1],
    ])
      panel(
        out,
        'footing',
        [
          [x, foot, a],
          [x, foot, b],
          [x, y1, b],
          [x, y1, a],
        ],
        [sign, 0, 0],
        wall,
      );
  }
}

/** Small round trees by rule: one row in each sunken court and three groups in the raised beds. */
function trees(out, tier) {
  const spots = [];
  for (const [ax, az, bx, bz, n] of [
    [-146, 81, -128, 88, 3],
    [-109, 90, -94, 96, 3],
    [-72, 101, -36, 106, 5],
    [0, 112, 126, 110, 12],
    [160, 104, 218, 87, 7],
  ])
    for (let i = 0; i < n; i++)
      spots.push([mix(ax, bx, i / (n - 1)), 3.35, mix(az, bz, i / (n - 1)), 6.6 + 0.8 * (i % 3)]);
  for (const [x, z] of [
    [-18, -54],
    [-6, -44],
    [-9, -58],
    [-245, 34],
    [-232, 46],
    [-242, 47],
    [-199, 50],
    [-184, 57],
    [270, 66],
    [284, 68],
  ])
    spots.push([x, 8.3, z, 6]);
  const sides = tier === 1 ? 4 : 6;
  for (const [k, [x, y, z, h]] of spots.entries()) {
    if (tier === 1 && k % 2) continue;
    const r = 0.33 * h,
      low = y + 0.28 * h,
      mid = y + 0.6 * h,
      top = y + h;
    const color = tint(leaf, 0.9 + 0.1 * (k % 3));
    if (tier === 2)
      box(
        out,
        'planted',
        [x - 0.16, y - 0.1, z - 0.16],
        [x + 0.16, low + 0.5, z + 0.16],
        [0.12, 0.09, 0.06],
      );
    for (let i = 0; i < sides; i++) {
      const p = (j) => [
        x + r * Math.cos((2 * Math.PI * j) / sides),
        mid,
        z + r * Math.sin((2 * Math.PI * j) / sides),
      ];
      const a = p(i),
        b = p(i + 1),
        n = [(a[0] + b[0]) / 2 - x, 0.6, (a[2] + b[2]) / 2 - z];
      panel(out, 'planted', [a, b, [x, top, z]], n, color);
      panel(out, 'planted', [a, b, [x, low, z]], [n[0], -0.6, n[2]], tint(color, 0.8));
    }
  }
}

function build(out, tier) {
  shell(out, tier);
  deck(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
