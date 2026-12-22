import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  adobe: { slot: 'wall', graph: 'earth_adobe', roughness: 0.98 },
  eroded: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 1 },
  roof: { slot: 'roof', graph: 'earth_adobe', roughness: 0.96 },
  brick: { slot: 'trim', graph: 'clay_fired', roughness: 0.96 },
};
const earth = rgb('d3ad83');
const brick = rgb('bb9369');
const dryClay = rgb('b99a79');
const gravel = rgb('af997c');
const topsoil = rgb('c7ab87');
const crest = rgb('dbb890');
const mix = (a, b, t) => a + (b - a) * t;
const at = ([x, z], y) => [x, y, z];
const delta = (a, b) => b.map((v, i) => v - a[i]);
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// Skyline walls drop vertices within `tolerance` metres of the chord in plan, width and height.
function thin(points, tolerance) {
  if (points.length < 3) return points;
  const centre = (p) => lerp(p[0], p[1], 0.5),
    span = (p) => Math.hypot(...delta(p[0], p[1]));
  const first = points[0],
    last = points.at(-1),
    chord = delta(centre(first), centre(last)),
    length = chord[0] ** 2 + chord[1] ** 2;
  let worst = 0,
    split = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i],
      q = delta(centre(first), centre(p));
    const t =
      length > 1e-9 ? Math.max(0, Math.min(1, (q[0] * chord[0] + q[1] * chord[1]) / length)) : 0;
    const off = Math.max(
      Math.hypot(q[0] - t * chord[0], q[1] - t * chord[1]),
      Math.abs(span(p) - mix(span(first), span(last), t)) / 2,
      Math.abs(p[2] - mix(first[2], last[2], t)),
      Math.abs(p[3] - mix(first[3], last[3], t)),
    );
    if (off > worst) [worst, split] = [off, i];
  }
  if (worst <= tolerance) return [first, last];
  return [
    ...thin(points.slice(0, split + 1), tolerance).slice(0, -1),
    ...thin(points.slice(split), tolerance),
  ];
}

function roundedCrown(out, f, u, top, width, y, detail) {
  const half = width / 2;
  const profile =
    detail >= 3
      ? roundArch(half, 4)
      : [
          [-half, 0],
          [0, half],
          [half, 0],
        ];
  fbox(out, 'adobe', f, u - half, u + half, top - 0.07, top + y - half, -0.58, -0.06, crest);
  for (let i = 1; i < profile.length; i++) {
    const [a, h] = profile[i - 1],
      [b, k] = profile[i];
    const spring = top + y - half;
    const p = (x, h, d) => f.P(u + x, spring + h, d);
    const a0 = p(a, 0, -0.06),
      b0 = p(b, 0, -0.06),
      a1 = p(a, h, -0.06),
      b1 = p(b, k, -0.06);
    const aa = p(a, h, -0.58),
      bb = p(b, k, -0.58);
    if (i === 1) {
      tri(out, 'adobe', a0, b0, b1, crest);
      tri(out, 'adobe', p(b, 0, -0.58), p(a, 0, -0.58), bb, earth);
    } else if (i === profile.length - 1) {
      tri(out, 'adobe', a0, b0, a1, crest);
      tri(out, 'adobe', p(b, 0, -0.58), p(a, 0, -0.58), aa, earth);
    } else {
      quad4(out, 'adobe', a0, b0, b1, a1, crest);
      quad4(out, 'adobe', p(b, 0, -0.58), p(a, 0, -0.58), aa, bb, earth);
    }
    quad4(out, 'adobe', a1, b1, bb, aa, crest);
  }
}

function rampart(out, wall, level) {
  const { points, count, crown } = wall;
  const keep = level === 0 ? thin(wall.skyline, 1.5) : points;
  for (let i = 1; i < keep.length; i++) {
    const a = keep[i - 1],
      b = keep[i];
    const ax = lerp(a[0], a[1], 0.13),
      bx = lerp(b[0], b[1], 0.13);
    const az = lerp(a[1], a[0], 0.13),
      bz = lerp(b[1], b[0], 0.13);
    const bottom = a[2],
      bot = b[2],
      top = a[3],
      high = b[3];
    quad4(out, 'adobe', at(a[0], bottom), at(b[0], bot), at(bx, high), at(ax, top), earth);
    quad4(out, 'adobe', at(b[1], bot), at(a[1], bottom), at(az, top), at(bz, high), dryClay);
    quad4(out, 'roof', at(ax, top), at(bx, high), at(bz, high), at(az, top), topsoil);
    if (level < 2 || !crown) continue;
    const axis = delta(ax, bx);
    const f = facade(ax, axis);
    const length = Math.hypot(...axis);
    const n = Math.floor(length / (level === 2 ? 10.3 : 6.9));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.55) / n;
      roundedCrown(out, f, length * t, mix(top, high, t), level === 3 ? 0.82 : 1.1, 0.73, level);
    }
  }
  const start = keep[0],
    end = keep.at(-1);
  const cap = (a, b, c) =>
    quad4(
      out,
      'adobe',
      at(a[b], a[2]),
      at(a[c], a[2]),
      at(lerp(a[c], a[b], 0.13), a[3]),
      at(lerp(a[b], a[c], 0.13), a[3]),
      dryClay,
    );
  if (count > 1) {
    cap(start, 1, 0);
    cap(end, 0, 1);
  }
}

function tower(out, t, level) {
  if (level === 0 && t.detail > 0) return;
  const n = [5, 8, 12, 16][level];
  const ring = (y, scale) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-i * Math.PI * 2) / n;
      return [
        t.center[0] + Math.cos(a) * t.radius[0] * scale,
        y,
        t.center[1] + Math.sin(a) * t.radius[1] * scale,
      ];
    });
  const a = ring(t.bottom, 1),
    b = ring(t.top, 0.8);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, 'adobe', a[i], a[j], b[j], b[i], earth);
  }
  const outline = b.map((v) => [v[0], v[2]]);
  if (
    !out.addCap(
      'roof',
      '',
      outline,
      [],
      () => t.top,
      [0, 1, 0],
      (p) => p,
      topsoil,
    )
  )
    throw new Error('Bam tower deck could not be triangulated');
  if (level < 2 || !t.restored) return;
  const walk = t.top - 0.02;
  const lip = outwardRing(outline);
  extrude(out, 'adobe', lip, walk, t.top + 0.53, earth, {
    holes: [lip.map((p) => lerp(t.center, p, 0.81))],
    topColor: crest,
  });
  if (t.detail > 0) return;
  for (let i = 0; i < n; i += level === 2 ? 2 : 1) {
    const a = lip[i],
      b = lip[(i + 1) % n],
      axis = delta(a, b);
    const len = Math.hypot(...axis);
    const f = facade(a, axis);
    if (len > 1.1)
      roundedCrown(out, f, len * 0.5, t.top + 0.52, Math.min(1.08, len * 0.53), 0.66, level);
  }
}

function gate(out, g, level) {
  const { P: p } = facade(g.center, g.along);
  const back = -g.depth / 2,
    front = g.depth / 2;
  const outline = pointedArch(g.clear / 2, g.rise, level === 3 ? 7 : level === 0 ? 1 : 4);
  const top = g.floor + g.height,
    spring = g.floor + g.spring;
  function wall(lo, hi, h, k) {
    quad4(
      out,
      'adobe',
      p(lo, h, front),
      p(hi, k, front),
      p(hi, top, front),
      p(lo, top, front),
      earth,
    );
    quad4(
      out,
      'adobe',
      p(hi, k, back),
      p(lo, h, back),
      p(lo, top, back),
      p(hi, top, back),
      dryClay,
    );
    quad4(
      out,
      'roof',
      p(lo, top, front),
      p(hi, top, front),
      p(hi, top, back),
      p(lo, top, back),
      topsoil,
    );
  }
  const lower = g.floor - 3.6;
  const half = g.width / 2;
  const left = -g.clear / 2,
    right = g.clear / 2;
  wall(-half, left, lower, lower);
  for (let i = 1; i < outline.length; i++) {
    const [a, h] = outline[i - 1],
      [b, k] = outline[i];
    wall(a, b, h + spring, k + spring);
    quad4(
      out,
      'brick',
      p(b, k + spring, front),
      p(a, h + spring, front),
      p(a, h + spring, back),
      p(b, k + spring, back),
      brick,
    );
    if (level >= 1)
      quad4(
        out,
        'brick',
        p(a, h + spring, front + 0.08),
        p(b, k + spring, front + 0.08),
        p(b * 1.11, k + spring + 0.37, front + 0.08),
        p(a * 1.11, h + spring + 0.37, front + 0.08),
        brick,
      );
  }
  wall(right, half, lower, lower);
  for (const u of [-half, left, right, half]) {
    const depth = u === left || u === right ? spring : top;
    const face = [p(u, lower, back), p(u, lower, front), p(u, depth, front), p(u, depth, back)];
    quad4(out, 'adobe', ...(u === left || u === half ? face.toReversed() : face), dryClay);
  }
}

function vault(out, b, level) {
  const f = facade(b.center, b.along);
  const p = f.P,
    w = b.width / 2,
    d = b.depth / 2;
  const roof = b.base + b.height;
  const front = b.open ? Math.max(0.9, w - 0.6) : 0;
  fbox(out, 'adobe', f, -w, -front, b.base - 1, roof, -d, d, earth);
  fbox(out, 'adobe', f, front, w, b.base - 1, roof, -d, d, earth);
  const profile = roundArch(w, level >= 2 ? 10 : 5);
  for (let i = 1; i < profile.length; i++) {
    const [a, h] = profile[i - 1],
      [c, k] = profile[i];
    const y = roof + (h / w) * b.rise,
      z = roof + (k / w) * b.rise;
    quad4(out, 'roof', p(a, y, d), p(c, z, d), p(c, z, -d), p(a, y, -d), topsoil);
    if (!b.open) {
      const lo = p(a, roof, d),
        hi = p(c, roof, d),
        la = p(a, y, d),
        ha = p(c, z, d);
      if (i === 1) tri(out, 'adobe', lo, hi, ha, earth);
      else if (i === profile.length - 1) tri(out, 'adobe', lo, hi, la, earth);
      else quad4(out, 'adobe', lo, hi, ha, la, earth);
      const low = p(c, roof, -d),
        high = p(a, roof, -d),
        l = p(c, z, -d),
        h = p(a, y, -d);
      if (i === 1) tri(out, 'adobe', low, high, l, earth);
      else if (i === profile.length - 1) tri(out, 'adobe', low, high, h, earth);
      else quad4(out, 'adobe', low, high, h, l, earth);
    } else {
      quad4(out, 'roof', p(c, z, d), p(a, y, d), p(a, y, -d), p(c, z, -d), dryClay);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const run of site.ramparts) if (run.detail <= level) rampart(mesh, run, level);
  for (const g of site.gates) gate(mesh, g, level);
  for (const t of site.towers) tower(mesh, t, level);
  for (const b of site.vaults) if (b.detail <= level) vault(mesh, b, level);
  for (const r of site.platforms)
    if (r.detail <= level)
      extrude(
        mesh,
        r.eroded ? 'eroded' : 'adobe',
        r.outline,
        r.base,
        r.top,
        r.eroded ? gravel : earth,
        { topColor: topsoil },
      );
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -22, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -22, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -22 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -22 });
export const buildMaster = buildCloseup;
