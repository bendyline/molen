import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  spectatorTier,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.97 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#cbd8dc', roughness: 0.48 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: 0.93 },
};
const blues = ['466f9a', '4b719d', '486a90', '3d658e', '5277a1', '456485'].map(rgb);
const sails = ['dfdfd7', 'd9dbd3', 'dcdfd6', 'd5d9d4', 'dce0d8'].map(rgb);
const underside = rgb('a3b0af'),
  steel = rgb('bac4c1'),
  light = rgb('d0d1c7');
const gray = rgb('9da4a0'),
  glass = rgb('657e88'),
  darker = rgb('708383'),
  pavement = rgb('aaa99d');
const frame = footballFrame(site),
  { p, xy } = frame;
const h = (y) => site.fieldY + y;
const along = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const pack = site.sections;
const section = (i, t) => {
  const n = i * 6 + t * 6,
    j = Math.min(Math.floor(n), pack.length - 2),
    f = n - j;
  const a = pack[j],
    b = pack[j + 1];
  return {
    foot: along(a.foot, b.foot, f),
    lip: along(a.lip, b.lip, f),
    grade: mix(a.grade, b.grade, f),
    roof: mix(a.roof, b.roof, f),
  };
};

function roofPoint(s, t, r) {
  const start = Math.min(17, Math.max(6.5, s.grade - site.fieldY + 4.5));
  const arc = Math.sin(r * Math.PI * 0.75) / Math.sin(Math.PI * 0.75);
  const crossCamber = Math.sin(Math.PI * t) * (1.45 + Math.sin(Math.PI * r) * 0.72);
  const radius = Math.sin((r * Math.PI) / 2);
  const center = along(s.foot, s.lip, radius),
    y = mix(start, s.roof, Math.min(1.041, arc * 0.88 + r * 0.12)) + crossCamber;
  return p(center[0], y, center[1]);
}

function coveredSeatPosition(u, y, v) {
  const r = Math.hypot(u, v);
  let angle = Math.atan2(v, u);
  if (angle < pack[0].angle) angle += 2 * Math.PI;
  let lo = 0,
    hi = pack.length - 1;
  while (hi - lo > 1) {
    const mid = Math.floor((hi + lo) / 2);
    if (pack[mid].angle <= angle) lo = mid;
    else hi = mid;
  }
  const a = pack[lo],
    b = pack[hi],
    t = (angle - a.angle) / (b.angle - a.angle);
  const s = {
    foot: along(a.foot, b.foot, t),
    lip: along(a.lip, b.lip, t),
    grade: mix(a.grade, b.grade, t),
    roof: mix(a.roof, b.roof, t),
  };
  // Trim seating at the curved shell. The structural ribs need clear space behind the upper row.
  const target = h(y + 1.65);
  let outside = 0,
    inside = 0.5;
  for (let j = 0; j < 9; j++) {
    const mid = (outside + inside) / 2;
    if (roofPoint(s, 0, mid)[1] < target) outside = mid;
    else inside = mid;
  }
  const ceiling = along(s.foot, s.lip, Math.sin((inside * Math.PI) / 2));
  const scale = Math.min(1, (Math.hypot(...ceiling) - 2.05) / r);
  return p(u * scale, y, v * scale);
}

function bowlRoof(out, level) {
  const rowSteps = [2, 4, 5, 6][level];
  const crossSteps = [1, 2, 3, 5][level];
  const gap = 0.043;
  for (let petal = 0; petal < 20; petal++) {
    const mount = (t, r) => roofPoint(section(petal, t), t, r);
    const tint = sails[petal % sails.length];
    for (let i = 0; i < crossSteps; i++) {
      const a = mix(gap, 1 - gap, i / crossSteps),
        b = mix(gap, 1 - gap, (i + 1) / crossSteps);
      for (let j = 0; j < rowSteps; j++) {
        const m = j / rowSteps,
          n = (j + 1) / rowSteps;
        const A = mount(a, m),
          B = mount(b, m),
          C = mount(b, n),
          D = mount(a, n);
        tri(out, 'roof', A, D, C, tint);
        tri(out, 'roof', A, C, B, tint);
        if (level < 1) continue;
        const lower = ([x, y, z]) => [x, y - 0.23, z];
        tri(out, 'roof', lower(A), lower(B), lower(C), underside);
        tri(out, 'roof', lower(A), lower(C), lower(D), underside);
      }
    }
    const near = mount(gap, 1),
      far = mount(1 - gap, 1);
    const lower = ([x, y, z], d) => [x, y - d, z];
    quad4(out, 'frame', far, near, lower(near, 0.69), lower(far, 0.69), steel);
    if (level < 1) continue;
    const gapside = (r) => roofPoint(section((petal + 1) % 20, gap), gap, r);
    const r = [0.19, 0.47, 0.76];
    for (let i = 1; i < r.length; i++) {
      const A = mount(1 - gap, r[i - 1]),
        B = gapside(r[i - 1]);
      const C = gapside(r[i]),
        D = mount(1 - gap, r[i]);
      const inset = ([x, y, z]) => [x, y - 0.48, z];
      tri(out, 'glass', inset(A), inset(D), inset(C), glass);
      tri(out, 'glass', inset(A), inset(C), inset(B), glass);
    }
    for (const t of [0.11, 0.89]) {
      const start = lower(mount(t, 0.23), 1.17),
        knee = lower(mount(t, 0.71), 1.56),
        end = lower(mount(t, 1), 0.67);
      beam(out, 'frame', start, end, 0.18, 0.21, steel);
      if (level >= 2) {
        beam(out, 'frame', start, knee, 0.18, 0.21, steel);
        beam(out, 'frame', knee, end, 0.15, 0.19, light);
        beam(out, 'frame', lower(mount(t, 0.52), 0.26), knee, 0.105, 0.13, steel);
        beam(out, 'frame', lower(mount(t, 0.84), 0.22), knee, 0.105, 0.13, steel);
      }
    }
    if (level >= 2) {
      const steps = level === 2 ? 5 : 9;
      for (let j = 0; j < steps; j++) {
        const a = mix(0.08, 0.92, j / steps),
          b = mix(0.08, 0.92, (j + 1) / steps);
        const A = lower(mount(a, 0.956), 1.1 + (j % 2 ? 0 : 0.55)),
          B = lower(mount(b, 0.956), 1.1 + (j % 2 ? 0.55 : 0));
        beam(out, 'frame', A, B, 0.088, 0.095, steel);
      }
    }
  }
}

function baseAndEntries(out, level) {
  const count = 40,
    offset = [2, 1, 1, 1][level];
  const lower = (section) => Math.min(12, Math.max(-2.9, section.grade - site.fieldY - 0.81));
  const locate = (s, y, k) => p(s.foot[0] * k, y, s.foot[1] * k);
  for (let i = 0; i < count; i += offset) {
    const a = pack[i * 3],
      b = pack[(i + offset) * 3];
    const y = lower(a),
      Y = lower(b);
    const A = locate(a, y, 1.001),
      B = locate(b, Y, 1.001),
      C = locate(b, Y + 4.08, 0.985),
      D = locate(a, y + 4.08, 0.985);
    tri(out, 'concrete', B, A, D, pavement);
    tri(out, 'concrete', B, D, C, pavement);
    const E = locate(a, y + 5.1, 0.918),
      F = locate(b, Y + 5.1, 0.918);
    tri(out, 'concrete', D, E, F, light);
    tri(out, 'concrete', D, F, C, light);
    const G = locate(a, 19.2, 0.848),
      H = locate(b, 19.2, 0.848);
    tri(out, 'wall', C, D, G, gray);
    tri(out, 'wall', C, G, H, gray);
  }
  if (level === 0) return;
  for (let i = 0; i < 20; i++) {
    const a = section(i, 0.55),
      b = section(i, 0.73);
    const f = wallFace(xy(...b.foot), xy(...a.foot)),
      w = f.length;
    const grade = (lower(a) + lower(b)) * 0.5;
    fbox(out, 'glass', f, 0.12, w - 0.08, h(grade + 0.31), h(grade + 3.72), -1.67, -1.52, glass);
    const entry = f.P(w * 0.52, h(grade + 4.2), 0.3),
      walk = f.P(w * 0.52, h(grade + 0.1), 8.75);
    const landing = f.P(w * 0.52, h(grade + 3.6), 4.17);
    const road = (p, d) =>
      p.map((v, k) => (k === 0 ? v + f.along[0] * d : k === 2 ? v + f.along[1] * d : v));
    const surface = [
      road(entry, -2.06),
      road(entry, 2.06),
      road(landing, 2.06),
      road(landing, -2.06),
    ];
    quad4(out, 'concrete', ...surface, pavement);
    quad4(
      out,
      'concrete',
      road(landing, -2.06),
      road(landing, 2.06),
      road(walk, 2.06),
      road(walk, -2.06),
      light,
    );
    if (level >= 2)
      for (const d of [-2.08, 2.08]) {
        const rail = ([x, y, z]) => [x, y + 0.83, z];
        beam(out, 'frame', rail(road(entry, d)), rail(road(landing, d)), 0.075, 0.082, steel);
        beam(out, 'frame', rail(road(landing, d)), rail(road(walk, d)), 0.075, 0.082, steel);
        beam(out, 'frame', road(landing, d), rail(road(landing, d)), 0.095, 0.095, gray);
      }
  }
}

function concourse(out, level) {
  if (level === 0) return;
  const ring = pack.filter((_, i) => i % 6 === 0).slice(0, 20);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const at = (s, y) => p(s.lip[0] * 1.05, y, s.lip[1] * 1.1);
    const a0 = at(a, 12.38),
      a1 = at(a, 14.92),
      b0 = at(b, 12.38),
      b1 = at(b, 14.92);
    quad4(out, 'glass', a0, b0, b1, a1, i % 2 === 0 ? darker : glass);
    quad4(out, 'frame', a1, b1, at(b, 15.38), at(a, 15.38), gray);
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  spectatorTier(
    out,
    frame,
    { front: [58.5, 38.45, 7.35], back: [69.1, 57.15, 19.52], height: [0.56, 12.7], rows: 29 },
    blues,
    level,
  );
  const fittedSeats = {
    ...out,
    addQuad(slot, _ref, [a, b, c, d], _normal, _uv, color) {
      tri(out, slot, a, b, c, color);
      tri(out, slot, a, c, d, color);
    },
  };
  spectatorTier(
    fittedSeats,
    { p: coveredSeatPosition },
    { front: [71.3, 61.48, 21.6], back: [88.4, 79.4, 26.8], height: [15.0, 28.3], rows: 28 },
    blues,
    level,
  );
  baseAndEntries(out, level);
  bowlRoof(out, level);
  concourse(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
