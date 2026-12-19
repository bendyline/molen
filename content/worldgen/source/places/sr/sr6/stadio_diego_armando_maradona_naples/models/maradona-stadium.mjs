/** Fuorigrotta stadium with a concrete oval bowl and segmented steel covering. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.86, metallic: 0 },
  brackets: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.22 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.68, metallic: 0.16 },
  line: {
    localRef: 'palette:#ffffff',
    name: 'sports lines',
    slot: 'trim',
    roughness: 0.9,
    metallic: 0,
  },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'pitch turf',
    slot: 'foundation',
    roughness: 0.87,
    metallic: 0,
  },
  track: {
    localRef: 'palette:#ffffff',
    name: 'rubber athletics track',
    slot: 'foundation',
    roughness: 0.86,
    metallic: 0,
  },
  seats: {
    localRef: 'palette:#ffffff',
    name: 'blue stadium stands',
    slot: 'trim',
    roughness: 0.79,
    metallic: 0,
  },
};
const stone = [0.54, 0.54, 0.51];
const roof = [0.6, 0.65, 0.65];
const roofLight = [0.65, 0.69, 0.68];
const steel = [0.31, 0.43, 0.45];
const dark = [0.28, 0.36, 0.35];
const turf = [0.24, 0.47, 0.19];
const track = [0.23, 0.44, 0.61];
const line = [0.81, 0.84, 0.79];
const seats = [0.28, 0.51, 0.66];
const tau = Math.PI * 2;
const ellipse = (theta, x, z, h) => [x * Math.cos(theta), h, z * Math.sin(theta)];
function panel(out, slot, pts, tint, reverse = false) {
  const p = reverse ? [...pts].reverse() : pts;
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}
function band(out, slot, n, shape, inset, outer, tint, reverse = false) {
  for (let i = 0; i < n; i++) {
    const a = (tau * (i + 0.0002)) / n,
      b = (tau * (i + 1 - 0.0002)) / n;
    panel(
      out,
      slot,
      [shape(a, ...inset), shape(a, ...outer), shape(b, ...outer), shape(b, ...inset)],
      typeof tint === 'function' ? tint(i) : tint,
      reverse,
    );
  }
}
function ovalBand(out, n, r0, r1, y, slot, tint) {
  const center = 42;
  const p = (theta, r, y, side) => [r * Math.cos(theta), y, side * center + r * Math.sin(theta)];
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const start = side === 1 ? 0 : Math.PI;
      const a = start + (i * Math.PI) / n,
        b = start + ((i + 1) * Math.PI) / n;
      panel(
        out,
        slot,
        [p(a, r0, y, side), p(a, r1, y, side), p(b, r1, y, side), p(b, r0, y, side)],
        tint,
        true,
      );
    }
  }
  for (const sign of [-1, 1]) {
    const lo = sign === 1 ? r0 : -r1,
      hi = sign === 1 ? r1 : -r0;
    panel(
      out,
      slot,
      [
        [lo, y, center],
        [hi, y, center],
        [hi, y, -center],
        [lo, y, -center],
      ],
      tint,
    );
  }
}
function pitch(out, n, level) {
  box(out, 'turf', [-44, 0, -80], [44, 0.21, 80], turf);
  box(out, 'turf', [-34, 0.21, -52.5], [34, 0.24, 52.5], [0.29, 0.51, 0.24]);
  const trackDiv = level === 'master' ? 24 : level === 'district' ? 16 : 9;
  ovalBand(out, trackDiv, 36.6, 46.7, 0.27, 'track', track);
  if (level !== 'skyline')
    for (let i = 1; i <= 7; i++) {
      const r = 36.8 + i * 1.21;
      ovalBand(out, trackDiv, r - 0.023, r + 0.023, 0.281, 'line', line);
    }
  const mark = (x0, z0, x1, z1) => box(out, 'line', [x0, 0.25, z0], [x1, 0.262, z1], line);
  mark(-34, -52.56, 34, -52.44);
  mark(-34, 52.44, 34, 52.56);
  mark(-34.05, -52.5, -33.93, 52.5);
  mark(33.93, -52.5, 34.05, 52.5);
  mark(-34, -0.05, 34, 0.05);
  band(out, 'line', Math.min(20, n), ellipse, [9.11, 9.11, 0.26], [9.22, 9.22, 0.26], line, true);
}

function rings(out, level) {
  const n = level === 'master' ? 96 : level === 'district' ? 56 : 24;
  band(out, 'concrete', n, ellipse, [85, 111, 0], [93, 123, 19], stone);
  band(out, 'concrete', n, ellipse, [93, 123, 19], [94, 125, 20.8], stone);
  band(out, 'concrete', n, ellipse, [94, 125, 20.8], [88, 119, 21.4], stone);
  band(out, 'seats', n, ellipse, [51, 88, 1.45], [69, 105, 13.4], seats, true);
  band(out, 'concrete', n, ellipse, [69, 105, 13.4], [72, 107, 14.25], stone, true);
  band(out, 'seats', n, ellipse, [72, 107, 14.25], [91, 122, 25.3], seats, true);
  band(
    out,
    'roof',
    n,
    ellipse,
    [57, 94, 26.6],
    [101, 133, 35.8],
    (i) => (i % 6 === 0 ? roofLight : roof),
    true,
  );
  band(out, 'brackets', n, ellipse, [101, 133, 35.8], [101, 133, 34.75], dark);
  band(out, 'roof', n, ellipse, [57, 94, 26.6], [57, 94, 25.7], roof);
  if (level !== 'skyline') {
    const rows = level === 'master' ? 6 : 3;
    for (let i = 1; i <= rows; i++) {
      const t = i / (rows + 1);
      const a = [51 + 18 * t, 88 + 17 * t, 1.48 + 11.95 * t];
      band(
        out,
        'seats',
        n,
        ellipse,
        a,
        [a[0] + 0.32, a[1] + 0.32, a[2] + 0.207],
        [0.24, 0.43, 0.6],
        true,
      );
    }
  }
  pitch(out, n, level);
}
function supportingFrame(out, level) {
  const count = level === 'master' ? 24 : level === 'district' ? 16 : 8;
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count;
    const p = ellipse(a, 94.5, 127.8, 0.32);
    const mid = ellipse(a, 97.5, 130.1, 21.5);
    const top = ellipse(a, 100.2, 132.8, 35.8);
    if (level === 'skyline') {
      box(out, 'brackets', [p[0] - 0.85, 0, p[2] - 0.85], [p[0] + 0.85, 35.85, p[2] + 0.85], steel);
      continue;
    }
    box(out, 'concrete', [p[0] - 1.1, 0, p[2] - 1.1], [p[0] + 1.1, 0.9, p[2] + 1.1], stone);
    beam(out, 'brackets', p, mid, 1.55, 1.5, steel);
    beam(out, 'brackets', mid, top, 1.4, 1.25, steel);
    beam(out, 'brackets', top, ellipse(a, 58, 94.9, 25.4), 0.55, 0.95, steel);
    beam(out, 'brackets', ellipse(a, 94, 124.2, 10), mid, 0.65, 0.7, dark);
    if (i % 4 === 0) {
      const edge = ellipse(a + 0.09, 94.2, 125.5, 17.5);
      const ground = ellipse(a - 0.16, 114, 139, 1.1);
      beam(out, 'concrete', ground, edge, 4.7, 0.65, stone);
    }
  }
}
function build(out, level) {
  rings(out, level);
  supportingFrame(out, level);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
