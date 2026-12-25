/** Sheikh Jaber Al-Ahmad Cultural Centre: four folded metal shells with star pattern openings. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  joint: { slot: 'trim', graph: 'metal_painted', roughness: 0.8, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Recessed glazing',
    roughness: 0.3,
    metallic: 0.1,
  },
};
const SHELL = [rgb('b9b4ab'), rgb('b3aea6'), rgb('bdb8ae'), rgb('b6b2aa')],
  ROOF = [rgb('cfccc4'), rgb('cac7bf'), rgb('d2cfc8')],
  JOINT = rgb('8b7f74'),
  REVEAL = rgb('6f6c67'),
  GLASS = [rgb('3b5866'), rgb('334d5a'), rgb('44626f')],
  DARK = rgb('272d31');

/**
 * Points in meters on the map, east and north of the anchor. Feet follow OpenStreetMap ways 1470396073 to 1470396076.
 * The tops of the sides toward the sea come from a joint camera fit of one photograph and 22 street frames; tops of
 * the landward sides are estimates that stay below the lines of sight.
 */
const TURN = 3.7945,
  C = Math.cos(TURN),
  N = Math.sin(TURN),
  E0 = 147.5,
  N0 = 106.4;
const at = ([e, n, y]) => [(e + E0) * C + (n + N0) * N, y, (e + E0) * N - (n + N0) * C];

/** The four buildings from northeast to southwest: feet (small letters), tops (capitals) and the folded faces between. */
const BUILDINGS = [
  {
    feet: {
      a: [-3.9, 9.2],
      b: [-28.3, 24.6],
      c: [-67.3, 21.9],
      d: [-109.5, -3],
      e: [-109, -27.8],
      f: [-75.9, -28.3],
      g: [-51.1, -51.2],
      h: [-44.2, -79.4],
      i: [-54.8, -114.2],
      j: [-51.2, -127.6],
      k: [9.1, -77.3],
      l: [8.5, -27.1],
      m: [0.2, 6.9],
    },
    tops: {
      A: [-3.5, 9.83, 2.2],
      B: [-24.84, 28.84, 16],
      C: [-62.38, 28.67, 25.7],
      D: [-110.7, 2, 21.7],
      E: [-111, -28.6, 21],
      F: [-76.4, -26.9, 20.4],
      G: [-52, -49.6, 20],
      H: [-45.6, -79.2, 19],
      I: [-56, -113.4, 17],
      J: [-51, -129, 16.6],
      K: [15.2, -76.6, 19.6],
      M: [1.6, 5.5, 24.9],
      P: [-5.2, -5, 32.7],
    },
    walls: [
      ['MmAB', { dens: 0.8, fade: 'M', joints: 1 }],
      ['maA', {}],
      ['BAab', { dens: 0.18, band: 7, joints: 1 }],
      ['CBbc', { dens: 0.5, band: 5.5, joints: 1 }],
      ['Ccd', { dens: 0.5, band: 5.5, joints: 1 }],
      ['CdD', { dens: 0.42, joints: 1 }],
      ['Dde', { dens: 0.4 }],
      ['DeE', { dens: 0.3 }],
      ['Eef', { dens: 0.4, band: 4.5 }],
      ['EfF', { dens: 0.3 }],
      ['Ffg', { dens: 0.4, band: 4.5 }],
      ['FgG', { dens: 0.3 }],
      ['GghH', { dens: 0.4, band: 4.5 }],
      ['HhiI', { dens: 0.35 }],
      ['Jjk', { dens: 0.3 }],
      ['JkK', { dens: 0.3 }],
      ['Kkl', { slits: 0.7 }],
      ['Klm', { slits: 0.75 }],
      ['KmM', { slits: 0.8 }],
    ],
    roof: ['BCP', 'MBP', 'PCD', 'PDE', 'PEF', 'PFG', 'PGH', 'PHI', 'PIJ', 'PJK', 'PKM'],
    lights: ['BCP', 'MBP'],
  },
  {
    feet: {
      a: [-104.2, -52.5],
      b: [-146.2, -40.2],
      c: [-154.6, -63],
      d: [-160.6, -132.9],
      e: [-107.7, -154.9],
      f: [-79.3, -151.2],
      g: [-51.2, -127.6],
      h: [-54.8, -114.2],
      i: [-60.4, -93.2],
      j: [-90.2, -106.1],
      k: [-109.4, -92],
      l: [-110.6, -86.2],
    },
    tops: {
      A: [-109, -52.6, 22.5],
      B: [-144.4, -37.5, 23.5],
      D: [-157.6, -137, 30],
      E: [-108, -156.2, 25],
      F: [-78.6, -152.6, 21],
      G: [-51, -129, 16.6],
      H: [-56, -113.4, 17],
      I: [-61, -94.6, 18],
      J: [-90.6, -107.6, 19],
      K: [-110.6, -93, 20.8],
      L: [-112.2, -86.4, 21.4],
      P: [-127, -110, 28.6],
    },
    walls: [
      ['ABa', { dens: 0.36, joints: 1 }],
      ['Bba', { dens: 0.05, band: 5, joints: 1 }],
      ['Bbc', { dens: 0.5, band: 5, joints: 1 }],
      ['BcD', { slits: 0.82 }],
      ['cdD', { slits: 0.82 }],
      ['Dde', { dens: 0.3 }],
      ['DeE', { dens: 0.3 }],
      ['Eef', { dens: 0.25 }],
      ['EfF', { dens: 0.3 }],
      ['Ffg', { dens: 0.25 }],
      ['FgG', { dens: 0.3 }],
      ['HhiI', { dens: 0.35, band: 4.5 }],
      ['Iij', { dens: 0.35, band: 4.5 }],
      ['IjJ', { dens: 0.35 }],
      ['Jjk', { dens: 0.35, band: 4.5 }],
      ['JkK', { dens: 0.35 }],
      ['KklL', { dens: 0.35 }],
      ['Lla', { dens: 0.35, band: 4.5 }],
      ['LaA', { dens: 0.35 }],
    ],
    roof: ['PAB', 'PBD', 'PDE', 'PEF', 'PJK', 'PKL', 'PLA', 'PFJ', 'FGH', 'FHI', 'FIJ'],
    lights: ['PBD', 'PAB'],
  },
  {
    feet: {
      a: [-179.7, -134.5],
      b: [-220.8, -119.3],
      c: [-254.6, -142.4],
      d: [-252.5, -151.2],
      e: [-229.8, -158.2],
      f: [-224.9, -160.7],
      g: [-223.1, -188.4],
      h: [-191.4, -220.8],
      i: [-177.1, -208.9],
      j: [-172.2, -193.9],
    },
    tops: {
      A: [-178.37, -135.21, 19.3],
      B: [-197.95, -127.96, 18.7],
      C: [-227.1, -116.1, 11.7],
      D: [-252.8, -148.8, 8.4],
      E: [-245.7, -157.6, 12.9],
      F: [-225.6, -162, 15.6],
      G: [-223.6, -188.8, 16],
      H: [-191.6, -221.8, 14.6],
      I: [-176, -209.4, 13.6],
      J: [-171, -193.6, 13],
      P: [-203, -168, 21],
    },
    walls: [
      ['ABba', { dens: 0.36, band: 5, joints: 1 }],
      ['BCb', { dens: 0.46, joints: 1 }],
      ['Ccb', { dens: 0.12, band: 6, joints: 1 }],
      ['CDc', { slits: 0.42 }],
      ['Dcd', { slits: 0.3 }],
      ['Dde', { dens: 0.3, band: 4 }],
      ['DeE', { slits: 0.3 }],
      ['Eef', { dens: 0.3 }],
      ['EfF', { dens: 0.3 }],
      ['FfgG', { dens: 0.35, band: 4 }],
      ['GghH', { dens: 0.35, band: 4 }],
      ['HhiI', { dens: 0.25 }],
      ['IijJ', { dens: 0.25 }],
      ['JjaA', { slits: 0.6 }],
    ],
    roof: ['CDE', 'CEP', 'PBC', 'PAB', 'PEF', 'PFG', 'PGH', 'PHI', 'PIJ', 'PJA'],
    lights: ['CDE', 'CEP'],
  },
  {
    feet: {
      a: [-266.2, -153.5],
      b: [-252, -189.9],
      c: [-251.2, -205.6],
      d: [-245, -211.3],
      e: [-220.6, -201.7],
      f: [-202.8, -222.7],
      g: [-216.2, -235.3],
      h: [-250.1, -250.8],
      i: [-278.6, -246.8],
      j: [-288.2, -210.2],
      k: [-292.7, -144.3],
    },
    tops: {
      A: [-267.6, -151.84, 17.5],
      B: [-255.4, -187.4, 5],
      S: [-257, -181, 12.4],
      C: [-253.6, -206.6, 12.6],
      D: [-246, -213.4, 13.4],
      E: [-221, -203.6, 13],
      F: [-203.6, -222.8, 12],
      G: [-216, -234.6, 12],
      H: [-250, -249.8, 14],
      I: [-277.6, -246, 15.4],
      J: [-286.4, -210, 17.4],
      K: [-288.13, -144.63, 18.7],
      P: [-262, -226, 19.6],
    },
    walls: [
      ['KAak', { dens: 0.24, joints: 1 }],
      ['ABba', { dens: 0.42, joints: 1 }],
      ['ASB', { slits: 0.45 }],
      ['SCB', { dens: 0.3 }],
      ['CcbB', { dens: 0.3 }],
      ['CDdc', { dens: 0.4, band: 4 }],
      ['DEed', { dens: 0.4, band: 4 }],
      ['EFfe', { dens: 0.35 }],
      ['FGgf', { dens: 0.25 }],
      ['GHhg', { dens: 0.25 }],
      ['HIih', { dens: 0.25 }],
      ['IJji', { dens: 0.3 }],
      ['JKkj', { slits: 0.6 }],
    ],
    roof: ['PKA', 'PAS', 'PSC', 'PCD', 'PDE', 'PEF', 'PFG', 'PGH', 'PHI', 'PIJ', 'PJK'],
    lights: ['PKA', 'PSC'],
  },
];

/** Deterministic number from 0 to 1. */
const noise = (a, b, c = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};
const UV = [
  [0, 0],
  [1, 0],
  [0, 1],
];
function tri(out, slot, points, color, want) {
  let p = points,
    n = normalFor(...p);
  if (!n.every(Number.isFinite)) return;
  if (dot(n, want) < 0) {
    p = [p[0], p[2], p[1]];
    n = n.map((v) => -v);
  }
  if (Math.hypot(...cross(sub(p[1], p[0]), sub(p[2], p[0]))) > 2e-4)
    out.addTriangle(slot, 'palette:#ffffff', p, n, UV, color);
}

/** Star pattern: one cell with a disc, eight petals, a small star at the corner and four tiles between. */
const PITCH = 9.6;
const ring = (count, radius, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = turn + (i * 2 * Math.PI) / count;
    return [Math.cos(a) * radius, Math.sin(a) * radius];
  });
const PETAL = [
  [2.4, -0.75],
  [3.4, -1.3],
  [4.72, 0],
  [3.4, 1.3],
  [2.4, 0.75],
];
const turned = (points, a) =>
  points.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
const moved = (points, [dx, dy]) => points.map(([x, y]) => [x + dx, y + dy]);
const H = PITCH / 2;
const STAR = ring(8, 1, Math.PI / 4).map(([x, y], i) =>
  i % 2 ? [x * 0.62, y * 0.62] : [x * 1.85, y * 1.85],
);
const CELL = [
  { kind: 'disc', shape: ring(10, 1.95, 0.31) },
  ...Array.from({ length: 8 }, (_, i) => ({
    kind: 'petal',
    shape: turned(PETAL, (i * Math.PI) / 4),
  })),
  { kind: 'star', shape: moved(STAR, [H, H]) },
  ...[
    [H, 2.45],
    [H, -2.45],
    [2.45, H],
    [-2.45, H],
  ].map((c) => ({ kind: 'tile', shape: moved(ring(6, 1.12, c[0] === H ? 0 : Math.PI / 6), c) })),
];
const middle = (points) => [0, 1].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
const shrink = (points, f) => {
  const m = middle(points);
  return points.map((p) => p.map((v, k) => m[k] + (v - m[k]) * f));
};

/** Flat face in space with its own axes: u level, v up the slope. */
function face(points) {
  let n = [0, 0, 0];
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    n = [
      n[0] + (a[1] - b[1]) * (a[2] + b[2]),
      n[1] + (a[2] - b[2]) * (a[0] + b[0]),
      n[2] + (a[0] - b[0]) * (a[1] + b[1]),
    ];
  }
  n = unit(n);
  return { n, points };
}
function axes(f, n) {
  const u = unit(Math.abs(n[1]) > 0.9 ? cross(n, [0, 0, 1]) : cross([0, 1, 0], n)),
    v = cross(n, u),
    o = f.points[0];
  return {
    flat: (p) => [dot(sub(p, o), u), dot(sub(p, o), v)],
    lift: ([a, b], d = 0) => o.map((c, i) => c + u[i] * a + v[i] * b + n[i] * d),
  };
}
/** Signed distance to the nearest side of a convex outline, positive inside. */
const inside = (outline, [x, y]) => {
  let best = Infinity,
    area = 0;
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    area += a[0] * b[1] - b[0] * a[1];
  });
  const s = Math.sign(area);
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    best = Math.min(best, (s * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]))) / l);
  });
  return best;
};
function clip(outline, a, b, margin) {
  let t0 = 0,
    t1 = 1,
    area = 0;
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    area += p[0] * q[1] - q[0] * p[1];
  });
  const s = Math.sign(area);
  for (let i = 0; i < outline.length; i++) {
    const p = outline[i],
      q = outline[(i + 1) % outline.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      d = ([x, y]) => (s * ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]))) / l - margin,
      da = d(a),
      db = d(b);
    if (da < 0 && db < 0) return;
    if (da < 0) t0 = Math.max(t0, da / (da - db));
    else if (db < 0) t1 = Math.min(t1, da / (da - db));
  }
  if (t1 - t0 < 0.02) return;
  const lerp = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return [lerp(t0), lerp(t1)];
}

/** Openings of one face as outlines in its own axes. */
function openings(outline, height, style, seed, focus) {
  const xs = outline.map((p) => p[0]),
    ys = outline.map((p) => p[1]),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    list = [];
  if (style.slits) {
    let row = 0;
    for (let y = y0 + 1.6; y < y1; y += 2.9, row++)
      for (let x = x0 + (row % 2) * 1.15 + noise(row, seed) * 0.8; x < x1; x += 2.3) {
        const pick = noise(x, y, seed);
        if (pick > style.slits) continue;
        const h = 0.55 + 0.5 * noise(y, x, seed),
          w = 0.24 + 0.14 * noise(x, seed, y),
          lean = pick > style.slits * 0.5 ? 0.45 : -0.15,
          shape = [
            [x - w - lean, y - h],
            [x + w - lean, y - h + 0.25],
            [x + w + lean, y + h],
            [x - w + lean, y + h - 0.25],
          ];
        if (shape.every((p) => inside(outline, p) > 0.45)) list.push({ kind: 'slit', shape });
      }
    return list;
  }
  for (let j = Math.floor(y0 / PITCH) - 1; j * PITCH < y1 + PITCH; j++)
    for (let i = Math.floor(x0 / PITCH) - 1; i * PITCH < x1 + PITCH; i++)
      CELL.forEach((c, k) => {
        const whole = moved(c.shape, [i * PITCH, j * PITCH]),
          m = middle(whole),
          low = style.band && height(m) < style.band,
          shape = shrink(
            whole,
            low ? 0.86 : { disc: 0.84, star: 0.8, petal: 0.7, tile: 0.68 }[c.kind],
          );
        if (!shape.every((p) => inside(outline, p) > 0.4)) return;
        let chance = low ? 1 : (style.dens ?? 0);
        if (!low && focus)
          chance *= 1.3 - Math.min(1.25, Math.hypot(m[0] - focus[0], m[1] - focus[1]) / 21);
        if (!low && (c.kind === 'star' || c.kind === 'tile')) chance *= 0.55;
        if (noise(i * 3.7 + k, j * 5.3 + k * 1.9, seed) < chance)
          list.push({ kind: c.kind, shape, low });
      });
  return list;
}

const DEPTH = 0.55;
function pattern(out, outline, ax, n, kinds) {
  const xs = outline.map((p) => p[0]),
    ys = outline.map((p) => p[1]);
  const line = (a, b) => {
    const cut = clip(outline, a, b, 0.12);
    if (!cut) return;
    const [p, q] = cut,
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 0.15) return;
    const w = [(-(q[1] - p[1]) / l) * 0.055, ((q[0] - p[0]) / l) * 0.055],
      c = [
        [p[0] + w[0], p[1] + w[1]],
        [q[0] + w[0], q[1] + w[1]],
        [q[0] - w[0], q[1] - w[1]],
        [p[0] - w[0], p[1] - w[1]],
      ].map((x) => ax.lift(x, 0.035));
    tri(out, 'joint', [c[0], c[1], c[2]], JOINT, n);
    tri(out, 'joint', [c[0], c[2], c[3]], JOINT, n);
  };
  for (let j = Math.floor(Math.min(...ys) / PITCH) - 1; j * PITCH < Math.max(...ys) + PITCH; j++)
    for (let i = Math.floor(Math.min(...xs) / PITCH) - 1; i * PITCH < Math.max(...xs) + PITCH; i++)
      for (const c of CELL) {
        if (!kinds.includes(c.kind)) continue;
        const p = moved(c.shape, [i * PITCH, j * PITCH]);
        p.forEach((a, k) => line(a, p[(k + 1) % p.length]));
      }
}

/** One folded face: sheet with openings, reveals, glass and joints as the level allows. */
function sheet(out, slot, points, color, want, style, seed, level, focusPoint) {
  const f = face(points),
    bent = points.some((p) => Math.abs(dot(sub(p, points[0]), f.n)) > 0.06);
  if (bent && points.length === 4) {
    const [a, b, c, d] = points,
      way = dot(f.n, want) < 0 ? f.n.map((v) => -v) : f.n;
    sheet(out, slot, [a, b, c], color, way, style, seed, level, focusPoint);
    sheet(out, slot, [a, c, d], color, way, style, seed + 0.5, level, focusPoint);
    return;
  }
  const n = dot(f.n, want) < 0 ? f.n.map((v) => -v) : f.n,
    ax = axes(f, n),
    outline = points.map(ax.flat),
    height = (p) => ax.lift(p)[1];
  const holes = openings(outline, height, style, seed, focusPoint && ax.flat(focusPoint));
  const cut = level > 2;
  // the few corners off the common plane of a four-sided face keep their true place
  const true3 = new Map(outline.map((p, i) => [p, points[i]]));
  const all = [...outline, ...(cut ? holes.flatMap((h) => h.shape) : [])],
    starts = [];
  if (cut) {
    let s = outline.length;
    for (const h of holes) {
      starts.push(s);
      s += h.shape.length;
    }
  }
  const ids = earcut(all.flat(), starts);
  for (let i = 0; i < ids.length; i += 3)
    tri(
      out,
      slot,
      [0, 1, 2].map((k) => true3.get(all[ids[i + k]]) ?? ax.lift(all[ids[i + k]])),
      color,
      n,
    );
  holes.forEach((h, i) => {
    if (
      level === 1 &&
      (h.kind === 'slit' ? i % 3 : h.kind === 'petal' ? i % 5 === 4 : h.kind !== 'disc')
    )
      return;
    if (!level && h.kind !== 'disc') return;
    const tint =
        h.kind === 'slit' || (h.low && noise(i, seed) < 0.55) ? DARK : GLASS[i % GLASS.length],
      grow = level < 2 && h.kind !== 'disc' ? 1.25 : 1,
      shape = grow > 1 ? shrink(h.shape, grow) : h.shape,
      d = cut ? -DEPTH : level > 1 ? 0.05 : 0.09;
    if (cut)
      shape.forEach((a, k) => {
        const b = shape[(k + 1) % shape.length],
          m = middle(shape),
          inward = sub(ax.lift(m), ax.lift([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]));
        const q = [ax.lift(a), ax.lift(b), ax.lift(b, d), ax.lift(a, d)];
        tri(out, slot, [q[0], q[1], q[2]], REVEAL, inward);
        tri(out, slot, [q[0], q[2], q[3]], REVEAL, inward);
      });
    const poly = level < 2 && h.kind === 'star' ? shape.filter((_, k) => k % 2 === 0) : shape,
      fan = earcut(poly.flat());
    for (let k = 0; k < fan.length; k += 3)
      tri(
        out,
        'glass',
        [0, 1, 2].map((j) => ax.lift(poly[fan[k + j]], d)),
        tint,
        n,
      );
  });
  if (level > 1 && style.joints)
    pattern(out, outline, ax, n, cut ? ['disc', 'petal', 'star', 'tile'] : ['disc', 'petal']);
}

const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function build(out, level) {
  BUILDINGS.forEach((b, bi) => {
    const point = (k) => (b.feet[k] ? at([...b.feet[k], 0]) : at(b.tops[k])),
      feet = Object.values(b.feet).map((p) => at([...p, 0])),
      center = [0, 1, 2].map((i) => feet.reduce((s, p) => s + p[i], 0) / feet.length);
    b.walls.forEach(([name, style], i) => {
      const pts = [...name].map(point),
        seed = bi * 31 + i * 7 + 1,
        lows = [...name].filter((k) => b.feet[k]).map((k) => b.feet[k]),
        keys = Object.keys(b.feet);
      // outward: right of the walk along the mapped outline
      const flat = pts.map((p) => [p[0], p[2]]);
      const want = outwardOf(b, keys, lows, pts, center, flat);
      const share = style.slits
        ? style.slits * 0.12
        : (style.dens ?? 0) * 0.22 + (style.band ? 0.12 : 0);
      const color =
        level > 1
          ? SHELL[i % SHELL.length]
          : blend(SHELL[i % SHELL.length], DARK, level ? share * 0.4 : share);
      sheet(out, 'shell', pts, color, want, style, seed, level, style.fade && point(style.fade));
    });
    b.roof.forEach((name, i) => {
      const lit = b.lights.includes(name);
      sheet(
        out,
        'roof',
        [...name].map(point),
        ROOF[i % ROOF.length],
        [0, 1, 0],
        level > 1 ? { slits: lit ? 0.22 : 0.1 } : {},
        bi * 17 + i,
        level,
      );
    });
  });
}
/** Outward direction of a wall: away from the mapped outline at the foot nearest to the face. */
function outwardOf(b, keys, lows, pts, center, flat) {
  const ringPts = keys.map((k) => at([...b.feet[k], 0])).map((p) => [p[0], p[2]]);
  const n = face(pts).n,
    h = Math.hypot(n[0], n[2]),
    d = [n[0] / h, n[2] / h],
    m =
      lows.length > 1
        ? [0, 1].map(
            (k) => lows.map((q) => at([...q, 0])).reduce((s, p) => s + p[k * 2], 0) / lows.length,
          )
        : lows.length
          ? middle(flat)
          : middle(flat);
  const hit = (p) => {
    let c = false;
    ringPts.forEach((a, i) => {
      const q = ringPts[(i + 1) % ringPts.length];
      if (
        a[1] > p[1] !== q[1] > p[1] &&
        p[0] < ((q[0] - a[0]) * (p[1] - a[1])) / (q[1] - a[1]) + a[0]
      )
        c = !c;
    });
    return c;
  };
  for (const r of [1.5, 3, 5, 8]) {
    const plus = hit([m[0] + d[0] * r, m[1] + d[1] * r]),
      minus = hit([m[0] - d[0] * r, m[1] - d[1] * r]);
    if (plus !== minus) return plus ? n.map((v) => -v) : n;
  }
  return dot(n, sub(pts[0], center)) < 0 ? n.map((v) => -v) : n;
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
