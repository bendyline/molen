import {
  face,
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  footing: surface('foundation', 'stone_limestone_weathered', 0.99),
  side: surface('wall', 'stone_limestone_raw', 0.96),
  treads: surface('trim', 'stone_limestone', 0.93),
};
const tones = palette({
  pale: 'c5c1b5',
  worn: 'b8b3a6',
  joint: 'a19a8d',
  foundation: 'a6a095',
  inner: 'b1ab9e',
});
const up = [0, 1, 0];
const n = site.localGrade.resolution;
const grade = floorSampler({
  origin: [site.localGrade.origin, site.localGrade.origin],
  stepMeters: site.localGrade.step,
  modelDatumElevationMeters: 0,
  heightsMeters: Array.from({ length: n }, (_, i) =>
    site.localGrade.values.slice(i * n, (i + 1) * n),
  ),
});

function section(detail) {
  const inner = site.arc.innerRadius;
  const outer = site.arc.outerRadius;
  const mid = inner + 0.27;
  const back = inner + 0.565;
  const bevel = detail > 1 ? 0.026 : 0.021;
  return [
    [inner, -0.2],
    [inner, 0.184 - bevel],
    [inner + bevel, 0.184],
    [mid, 0.184],
    [mid, 0.365 - bevel],
    [mid + bevel, 0.365],
    [back, 0.365],
    [back, 0.557 - bevel],
    [back + bevel, 0.557],
    [outer - bevel, 0.557],
    [outer, 0.557 - bevel],
    [outer, 0.365],
    [outer, 0.184],
    [outer, -0.2],
  ];
}

function at([radius, y], angle, detail, lift = 0) {
  const x = radius * Math.cos(angle);
  const z = radius * Math.sin(angle);
  const surface = grade([x, z]);
  const wear = detail > 1 && y > 0 ? 0.013 * Math.sin(angle * 12.3 + y * 4.6) : 0;
  return [x, y + (y < 0 ? surface : surface * 0.82) + wear + lift, z];
}

function panel(out, slot, a, b, c, d, normal, color) {
  face(out, slot, [a, b, c], normal, color);
  face(out, slot, [a, c, d], normal, color);
}

function coping(out, a, b, c, d, color) {
  // The continuous treads have one metric projection. Projecting each
  // triangulated face from its slope would create false diagonal seams.
  out.addConvexPolygon('treads', 'palette:#ffffff', [a, b, c], up, ([x, , z]) => [x, z], color);
  out.addConvexPolygon('treads', 'palette:#ffffff', [a, c, d], up, ([x, , z]) => [x, z], color);
}

function strip(out, shape, a, b, detail) {
  const omega = (a + b) / 2;
  const radial = [Math.cos(omega), 0, Math.sin(omega)];
  const inward = radial.map((value) => -value);
  const start = shape.map((point) => at(point, a, detail));
  const end = shape.map((point) => at(point, b, detail));
  const tint = tones.pale.map((value, i) =>
    mix(value, tones.worn[i], 0.35 + 0.18 * Math.sin(omega * 5.1)),
  );
  const tonesByEdge = [
    tones.foundation,
    tint,
    tint,
    tones.inner,
    tint,
    tint,
    tones.inner,
    tint,
    tint,
    tint,
    tones.inner,
    tones.inner,
    tones.foundation,
    tones.foundation,
  ];
  for (let i = 0; i < shape.length; i++) {
    const j = (i + 1) % shape.length;
    const [a, b, c, d] = [start[i], end[i], end[j], start[j]];
    if ([2, 5, 8].includes(i)) coping(out, a, b, c, d, tint);
    else {
      const slot = [0, 12, 13].includes(i) ? 'footing' : 'side';
      const normal = i === 13 ? [0, -1, 0] : i >= 10 ? radial : [0, 3, 6].includes(i) ? inward : up;
      panel(out, slot, a, b, c, d, normal, tonesByEdge[i]);
    }
  }
}

function cap(out, shape, angle, direction, detail) {
  const tris = earcut(shape.flat(), null, 2);
  const points = shape.map((point) => at(point, angle, detail));
  const tangent = [-direction * Math.sin(angle), 0, direction * Math.cos(angle)];
  for (let i = 0; i < tris.length; i += 3) {
    face(
      out,
      'side',
      [points[tris[i]], points[tris[i + 1]], points[tris[i + 2]]],
      tangent,
      tones.worn,
    );
  }
}

function joints(out, shape, start, end, detail) {
  const count = detail === 3 ? 11 : 8;
  const width = 0.0032;
  for (const row of [2, 5, 8]) {
    const [r1, y] = shape[row];
    const r2 = shape[row + 1][0];
    for (let i = 1; i < count; i++) {
      const fraction = (i + 0.18 * Math.sin(i * 2.174 + row * 0.803)) / count;
      const a = mix(start, end, fraction);
      const b = a + 0.012 * Math.sin(i * 3.31 + row);
      const from = [r1 + 0.008, y];
      const to = [r2 - 0.008, y];
      const p = at(from, a - width, detail, 0.009);
      const q = at(from, a + width, detail, 0.009);
      const r = at(to, b + width, detail, 0.009);
      const s = at(to, b - width, detail, 0.009);
      coping(out, p, q, r, s, tones.joint);
    }
  }
}

function build(out, detail) {
  const [start, end] = site.arc.angle;
  const steps = [10, 17, 26, 35][detail];
  const shape = section(detail);
  for (let i = 0; i < steps; i++)
    strip(out, shape, mix(start, end, i / steps), mix(start, end, (i + 1) / steps), detail);
  cap(out, shape, start, -1, detail);
  cap(out, shape, end, 1, detail);
  if (detail > 1) joints(out, shape, start, end, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
