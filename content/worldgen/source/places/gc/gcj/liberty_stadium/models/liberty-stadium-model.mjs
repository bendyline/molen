import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  roundedStand,
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.93 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.48 },
  mark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
};
const cladding = rgb('babbb3'),
  concrete = rgb('a8a69b'),
  bright = rgb('cad0c7');
const silver = rgb('a3a8a3'),
  dark = rgb('535b57'),
  glass = rgb('647d78'),
  darkRoof = rgb('787f7a');
const seats = ['393f3e', '484e4d', 'd0d2c8', 'c1c6bb', '3b4240', '4b4f4e', 'd1d5cb', '444948'].map(
  rgb,
);
const frame = footballFrame(site),
  { p, xy } = frame;
const h = (y) => site.fieldY + y;
const at = ([u, v], y) => p(u, y, v);
const lerp = (a, b, t) => a.map((q, i) => mix(q, b[i], t));

function shell(out, mesh, level) {
  for (const s of site.stands) {
    const west = s.name === 'West',
      base = Math.min(-3.8, s.grade - 1.23),
      top = west ? 19.52 : 20.92;
    if (level >= 1) extrude(mesh, 'concrete', s.ring, h(base), h(0.49), concrete);
    for (const [i, a] of s.ring.entries()) {
      const b = s.ring[(i + 1) % s.ring.length],
        d = a.map((n, k) => (n + b[k]) / 2 - site.center[k]);
      const [u, v] = [site.axis, site.cross].map((q) => q[0] * d[0] + q[1] * d[1]);
      const exterior = {
        East: v > 58 || Math.abs(u) > 75,
        West: v < -63 || Math.abs(u) > 83,
        North: u > 78 || Math.abs(v) > 53,
        South: u < -79 || Math.abs(v) > 52,
      };
      if (!exterior[s.name]) continue;
      const f = wallFace(a, b);
      fbox(out, 'wall', f, 0, f.length, h(0.43), h(top), -0.51, 0.05, cladding);
    }
  }
  const west = site.stands.find(({ name }) => name === 'West').ring;
  const f = wallFace(west[16], west[11]),
    width = f.length;
  fbox(out, 'wall', f, 0, width, h(0.38), h(19.57), -0.52, 0.13, cladding);
  for (const u of [width * 0.26, width * 0.5, width * 0.74]) {
    fbox(out, 'wall', f, u - 6.5, u + 6.5, h(0.42), h(21.34), -3.54, 0.92, cladding);
    fbox(out, 'frame', f, u - 6.62, u + 6.62, h(21.25), h(21.55), -3.62, 0.98, bright);
    if (level >= 1) {
      for (const d of [-2.41, 0.01, 2.41])
        fbox(out, 'glass', f, u + d - 0.99, u + d + 0.99, h(0.49), h(2.98), 0.93, 1.02, glass);
      fbox(out, 'glass', f, u + 3.73, u + 5.61, h(15.02), h(16.39), 0.93, 1.01, glass);
    }
  }
  if (level === 0) return;
  const n = level === 1 ? 18 : level === 2 ? 29 : 35;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * width) / n,
      w = (width / n) * 0.45;
    if ([0.26, 0.5, 0.74].some((a) => Math.abs(u - a * width) < 6.6)) continue;
    for (const y of [4.3, 8.95, 13.63]) {
      fbox(out, 'glass', f, u - w, u + w, h(y), h(y + 1.57), 0.14, 0.202, glass);
      if (level >= 2)
        fbox(out, 'frame', f, u - 0.032, u + 0.032, h(y), h(y + 1.57), 0.205, 0.244, bright);
    }
    fbox(out, 'glass', f, u - w, u + w, h(0.53), h(2.92), 0.13, 0.25, dark);
  }
  fbox(out, 'concrete', f, 0.02, width - 0.02, h(-0.46), h(0.16), 0.2, 3.85, concrete);
}

function roof(out, level) {
  const straight = [1, 4, 6, 8][level],
    bend = [1, 1, 2, 3][level];
  const outer = roundedStand([90, 69.6, 12.3], straight, bend);
  const inner = roundedStand([61.02, 40.7, 5.7], straight, bend);
  const frontY = ([u, v]) => 22.21 + (v < -28 && Math.abs(u) < 75 ? 0.91 : 0);
  const backY = ([u, v]) => frontY([u, v]) - 0.83;
  const n = outer.length;
  for (const [i, a] of outer.entries()) {
    const j = (i + 1) % n,
      b = outer[j],
      c = inner[j],
      d = inner[i];
    const A = at(a, backY(a)),
      B = at(b, backY(b)),
      C = at(c, frontY(c)),
      D = at(d, frontY(d));
    const half = (a, b, t) => lerp(a, b, t);
    const M = half(A, D, 0.79),
      N = half(B, C, 0.79);
    quad4(out, 'roof', A, B, N, M, i % 5 === 0 ? silver : darkRoof);
    quad4(out, 'glass', M, N, C, D, rgb('8e9991'));
    const low = ([x, y, z]) => [x, y - 0.34, z];
    quad4(out, 'frame', A, low(A), low(B), B, cladding);
    quad4(out, 'frame', D, C, low(C), low(D), cladding);
    if (level >= 1) {
      quad4(out, 'roof', low(D), low(C), low(B), low(A), darkRoof);
      beam(out, 'frame', low(A), low(D), 0.2, 0.37, cladding);
      if (level >= 2) {
        beam(out, 'frame', low(A), lerp(low(D), low(C), 0.51), 0.085, 0.17, cladding);
        beam(out, 'frame', low(D), low(C), 0.132, 0.19, cladding);
      }
    }
  }
  for (const side of [-1, 1]) {
    const count = [5, 10, 17, 19][level];
    for (let i = 0; i < count; i++) {
      const lo = mix(-80, 80, i / count),
        hi = mix(-80, 80, (i + 1) / count),
        mid = (lo + hi) / 2;
      const foot = side * 68.8,
        inset = side * 57.31;
      const base = 22.2 + (side === -1 ? 0.75 : 0),
        peak = base + 7.13;
      const A = p(lo, base - 0.46, foot),
        B = p(hi, base - 0.46, foot),
        C = p(mid, peak, side * 67.02);
      beam(out, 'frame', A, C, 0.22, 0.21, bright);
      beam(out, 'frame', B, C, 0.22, 0.21, bright);
      if (level >= 1) beam(out, 'frame', C, p(mid, base - 0.37, inset), 0.19, 0.19, bright);
    }
  }
}

function hospitality(out, level) {
  if (level === 0) return;
  for (const side of [-1, 1]) {
    const f =
      side === 1
        ? wallFace(xy(68, 62.36), xy(-68, 62.36))
        : wallFace(xy(-68, -62.36), xy(68, -62.36));
    const w = f.length;
    fbox(out, 'concrete', f, 0, w, h(14.98), h(16.29), -0.87, 1.61, concrete);
    fbox(out, 'glass', f, 0, w, h(16.27), h(18.72), 0.41, 0.46, glass);
    fbox(out, 'wall', f, 0, w, h(18.72), h(20.1), -0.8, 0.72, cladding);
    const n = level === 1 ? 19 : level === 2 ? 31 : 47;
    for (let i = 0; i <= n; i++) {
      const u = (i * w) / n;
      fbox(out, 'frame', f, u - 0.047, u + 0.047, h(16.3), h(18.72), 0.46, 0.54, cladding);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  shell(out, mesh, level);
  spectatorTier(
    out,
    frame,
    { front: [56.7, 36.36, 3.81], back: [69.2, 47.48, 6.12], height: [1.01, 7.19], rows: 14 },
    seats,
    level,
  );
  spectatorTier(
    out,
    frame,
    { front: [70.64, 48.7, 7.41], back: [84.9, 64.2, 11.7], height: [8.41, 16.47], rows: 21 },
    seats,
    level,
  );
  roof(out, level);
  hospitality(out, level);
}

export const buildSkyline = layered(
  outward((out) => build(out, 0), { grade: -6, maxTriangles: 1000 }),
);
export const buildDistrict = layered(
  outward((out) => build(out, 1), { grade: -6, maxTriangles: 4000 }),
);
export const buildStreet = layered(outward((out) => build(out, 2), { grade: -6 }));
export const buildCloseup = layered(outward((out) => build(out, 3), { grade: -6 }));
export const buildMaster = buildCloseup;
