import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  cap,
  face,
  floorSampler,
  mix,
  palette,
  rect,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import fit from '../group-fit.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  tuff: surface('wall', 'stone_limestone_raw', 0.98),
  rubble: surface('foundation', 'stone_sandstone_raw', 0.98),
};
const colors = palette({
  gray: 'aaa89b',
  lit: 'bcb5a5',
  worn: 'b6ab91',
  cool: 'a0a49a',
  patina: 'a4a394',
  rubble: 'a19a85',
  dark: '837e71',
  seam: '827b6d',
});
const colorMix = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const shade = (t, p) => colorMix(t, p.a, p.t);
const grade = floorSampler(fit.stockGradeGrid);
const up = [0, 1, 0];
const origin = 0.86;
const courses = [
  { inset: 0, height: 0.26 },
  { inset: 0.39, height: 0.26 },
  { inset: 0.79, height: 0.25 },
  { inset: 1.21, height: 0.25 },
  { inset: 1.62, height: 0.24 },
  { inset: 2.0, height: 0.235 },
];
const width = fit.physicalWidthMetres,
  length = fit.physicalLengthMetres;
function random(seed, index) {
  const n = Math.imul(seed + 28, 869475881) ^ Math.imul(index + 91, 1274126177);
  const r = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((r ^ (r >>> 13)) >>> 0) / 4294967296;
}
const point = (x, y, z) => [
  x * fit.xAxis[0] + z * fit.zAxis[0],
  y,
  x * fit.xAxis[1] + z * fit.zAxis[1],
];
const plane = ([x, z]) => [
  x * fit.xAxis[0] + z * fit.zAxis[0],
  x * fit.xAxis[1] + z * fit.zAxis[1],
];
function poly(out, slot, points, normal, tint) {
  face(
    out,
    slot,
    points.map((v) => point(...v)),
    point(...normal),
    tint,
  );
}
function edge(x, z, a, b) {
  const length = Math.hypot(a - x, b - z),
    ux = (a - x) / length,
    uz = (b - z) / length;
  return {
    at: (s, y, off = 0) => [x + s * ux + off * uz, y, z + s * uz - off * ux],
    normal: [uz, 0, -ux],
    length,
  };
}
function outline(inset) {
  return rect(
    -width * 0.5 + inset,
    -length * 0.5 + inset,
    width * 0.5 - inset,
    length * 0.5 - inset,
  );
}
function fullBand(out, slot, loop, lo, hi, tint) {
  for (let i = 0; i < loop.length; i++) {
    const [a, b] = [loop[i], loop[(i + 1) % loop.length]];
    const e = edge(...a, ...b);
    poly(
      out,
      slot,
      [
        [a[0], lo(a), a[1]],
        [b[0], lo(b), b[1]],
        [b[0], hi, b[1]],
        [a[0], hi, a[1]],
      ],
      e.normal,
      tint,
    );
  }
  cap(out, slot, loop.map(plane), hi, tint);
}
function rubbleFoot(out, lod) {
  // Below the restored courses the rocky support feathers into the slope at
  // the existing terrain. The contact line stays inside the archived shell.
  const q = outline(-0.037),
    divisions = [3, 6, 11, 16][lod],
    points = [];
  for (let i = 0; i < q.length; i++)
    for (let j = 0; j < divisions; j++) {
      const [a, b] = [q[i], q[(i + 1) % q.length]];
      points.push(a.map((v, k) => mix(v, b[k], j / divisions)));
    }
  const rows = [0, 0.44, 0.76, 1].map((ratio, layer) =>
    points.map(([x, z], j) => {
      const dist = Math.max(0.08, origin - grade([x, z]));
      const edge = Math.min(1.22, 0.24 + dist * 0.51);
      const grow = (edge * ratio) / Math.max(Math.abs(x), Math.abs(z));
      const spread = layer === 0 ? 0 : (random(j, 31 + layer) - 0.48) * 0.14 * ratio;
      const dx = x * (1 + grow) + Math.sign(x) * spread,
        dz = z * (1 + grow) + Math.sign(z) * spread;
      const stock = grade([dx, dz]);
      const weather =
        layer === 0 || layer === 3
          ? 0
          : (random(j, 46 + layer) - 0.52) * Math.min(0.19, dist * 0.2);
      const y =
        layer === 0 ? origin : mix(origin, Math.min(origin - 0.12, stock - 0.045), ratio) + weather;
      return [dx, y, dz];
    }),
  );
  for (let j = 1; j < rows.length; j++) {
    const lo = rows[j - 1],
      hi = rows[j];
    for (let i = 0; i < lo.length; i++) {
      const k = (i + 1) % lo.length,
        a = lo[i],
        b = lo[k],
        c = hi[k],
        d = hi[i];
      const normal = [(a[0] + b[0]) * 0.5, 8, (a[2] + b[2]) * 0.5];
      const tint = colorMix(
        colors.rubble,
        random(j, i) > 0.42 ? colors.cool : colors.dark,
        0.17 + 0.38 * random(i, j),
      );
      poly(out, 'rubble', [a, b, c], normal, tint);
      poly(out, 'rubble', [a, c, d], normal, colorMix(tint, colors.worn, 0.17));
    }
  }
}
function limestoneBlock(out, e, i, j, u, v, lo, hi, inset, tint, lod) {
  const h = hi - lo,
    seed = i * 145 + j * 271;
  const faceDepth = 0.016 + 0.032 * random(seed, 4);
  const taper = 0.009 + 0.012 * random(seed, 36),
    lip = 0.014 + 0.023 * random(seed, 8);
  const j0 = lo + random(seed, 81) * h * 0.12,
    j1 = lo + random(seed, 99) * h * 0.09;
  const fl = e.at(u + taper, j0, faceDepth),
    fr = e.at(v - taper, j1, faceDepth);
  const a = e.at(u, hi - lip, faceDepth * 0.85),
    b = e.at(v, hi - lip * 0.79, faceDepth * 0.84);
  const c = e.at(v - taper, hi, -0.02),
    d = e.at(u + taper, hi, -0.016);
  poly(out, 'tuff', [fl, fr, b, a], e.normal, tint);
  poly(out, 'tuff', [a, b, c, d], up, colorMix(tint, colors.lit, 0.31));
  const d2 = e.at(u + taper, hi, -inset),
    c2 = e.at(v - taper, hi, -inset);
  poly(out, 'tuff', [d, c, c2, d2], up, colorMix(tint, colors.lit, 0.22));
  poly(
    out,
    'tuff',
    [e.at(u + taper, j0, -0.04), fl, a, d],
    e.normal.map((v) => v * 0.8 + 0.22),
    colors.dark,
  );
  poly(
    out,
    'tuff',
    [fr, e.at(v - taper, j1, -0.04), c, b],
    e.normal.map((v) => v * 0.82 + 0.18),
    colors.patina,
  );
  if (lod < 3 || random(seed, 44) < 0.38) return;
  const l = mix(u, v, 0.37 + random(seed, 55) * 0.24);
  const crack = [
    e.at(l - 0.014, hi - lip * 0.94, faceDepth * 0.88 + 0.001),
    e.at(l + 0.012, hi - lip * 0.94, faceDepth * 0.88 + 0.001),
    e.at(l + 0.039, mix(lo, hi, 0.31), faceDepth * 0.91 + 0.001),
  ];
  poly(out, 'tuff', crack, e.normal, colorMix(colors.seam, tint, 0.28));
}
function stoneCourse(out, index, lo, hi, next, lod) {
  const item = courses[index],
    q = outline(item.inset),
    inset = next ? next.inset - item.inset : 0.38;
  const loPlane = () => lo - 0.023;
  const color = colorMix(colors.gray, index % 3 === 2 ? colors.worn : colors.cool, 0.21);
  fullBand(out, 'tuff', q, loPlane, hi - 0.021, colorMix(color, colors.dark, 0.32));
  if (lod === 0) {
    const inner = outline(item.inset + 0.04);
    fullBand(out, 'tuff', inner, () => lo + 0.014, hi, colorMix(color, colors.lit, 0.22));
    return;
  }
  for (let i = 0; i < 4; i++) {
    const e = edge(...q[i], ...q[(i + 1) % 4]);
    const width = [0, 2.02, 1.36, 1.22][lod],
      count = Math.round(e.length / width);
    for (let j = 0; j < count; j++) {
      const start = (e.length * j) / count,
        end = (e.length * (j + 1)) / count;
      const shift = j === 0 ? 0 : (random(index + i, j) - 0.5) * 0.34;
      const shiftNext = j === count - 1 ? 0 : (random(index + i, j + 1) - 0.5) * 0.34;
      const u = start + shift + 0.016,
        v = end + shiftNext - 0.017;
      const palette = shade(color, {
        a: j % 3 === 0 ? colors.worn : j % 5 === 0 ? colors.cool : colors.lit,
        t: 0.12 + 0.32 * random(index * 47 + i, j),
      });
      limestoneBlock(out, e, index * 3 + i, j, u, v, lo, hi, inset, palette, lod);
    }
  }
}
function paving(out, y, lod) {
  const box = outline(courses.at(-1).inset + 0.36);
  const x = -box[0][0],
    z = -box[0][1];
  const nx = [1, 5, 8, 10][lod],
    nz = [1, 5, 7, 9][lod];
  const grid = Array.from({ length: nz + 1 }, (_, j) =>
    Array.from({ length: nx + 1 }, (_, i) => {
      const a = -x + (2 * x * i) / nx,
        b = -z + (2 * z * j) / nz;
      const mx = i === 0 || i === nx ? 0 : (random(j, i) - 0.5) * 0.45,
        mz = j === 0 || j === nz ? 0 : (random(i + 13, j) - 0.5) * 0.4;
      return [a + mx, b + mz];
    }),
  );
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const corners = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
      const a = corners.reduce((s, p) => s + p[0], 0) / 4,
        b = corners.reduce((s, p) => s + p[1], 0) / 4;
      const tint = shade(colors.lit, {
        a: j % 4 === 0 ? colors.worn : colors.gray,
        t: 0.15 + 0.42 * random(i + 41, j),
      });
      const high = y + 0.004 + (lod > 1 ? random(j, i) * 0.015 : 0);
      const points = corners.map(([x, z]) => [mix(x, a, 0.018), high, mix(z, b, 0.024)]);
      poly(out, 'tuff', points, up, tint);
      if (lod < 3 || random(i + 41, j) < 0.46) continue;
      const crack = [
        [a - 0.19, high + 0.003, b - 0.24],
        [a + 0.09, high + 0.003, b + 0.08],
        [a - 0.006, high + 0.003, b + 0.022],
      ];
      poly(out, 'tuff', crack, up, shade(tint, { a: colors.dark, t: 0.4 }));
    }
}
function build(out, lod) {
  rubbleFoot(out, lod);
  let y = origin;
  for (const [i, item] of courses.entries()) {
    const next = y + item.height;
    stoneCourse(out, i, y, next, courses[i + 1], lod);
    y = next;
  }
  paving(out, y, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['tuff'], grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['tuff'], grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['tuff'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['tuff'], grade: -2 });
export const buildMaster = buildCloseup;
