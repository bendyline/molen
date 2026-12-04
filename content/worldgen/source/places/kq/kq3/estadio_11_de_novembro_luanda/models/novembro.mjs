/** Luanda's national football and athletics stadium. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.27, roughness: 0.61 },
  rail: { slot: 'trim', graph: 'metal_stainless', metallic: 0.31, roughness: 0.61 },
  surface: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.84 },
};
const pale = rgb('c0beb2');
const gray = rgb('9c9b93');
const silver = rgb('bdc4c4');
const panel = rgb('aab4b5');
const charcoal = rgb('6b7271');
const red = rgb('ab4e49');
const gold = rgb('c7a353');
const bleacher = rgb('729097');
const grass = rgb('6f906c');
const pitch = rgb('507f5d');
const track = rgb('af6458');
const line = rgb('dce3d4');
const shade = rgb('525b5d');

function patch(out, slot, points, col) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), col);
}
function annulus(out, slot, inside, outside, tint) {
  for (let i = 0; i < inside.length; i++) {
    const j = (i + 1) % inside.length;
    patch(
      out,
      slot,
      [outside[i], outside[j], inside[j], inside[i]],
      typeof tint === 'function' ? tint(i) : tint,
    );
  }
}
function oval(y, xRadius, zRadius, n) {
  return radialRing(y, zRadius, xRadius, n).map(([x, y, z]) => [z, y, -x]);
}
function trackCurve(y, radius, n) {
  const ring = [];
  const straight = 42.195;
  for (const side of [1, -1]) {
    for (let i = 0; i < n / 2; i++) {
      const t = (side === 1 ? Math.PI : 0) - (Math.PI * i) / (n / 2 - 1);
      ring.push([side * straight + radius * Math.sin(t), y, -radius * Math.cos(t)]);
    }
  }
  return ring;
}
function fittedBowl(y, rx, rz, n) {
  const points = trackCurve(y, 38, n);
  return points.map(([x, y, z]) => {
    const scale = 1 / Math.hypot(x / rx, z / rz);
    return [x * scale, y, z * scale];
  });
}
function field(out, detail) {
  const n = detail.segments;
  const turf = trackCurve(0.12, 36.65, n);
  loft(out, 'surface', [turf.map(([x, y, z]) => [x, y - 0.03, z]), turf], grass);
  const inner = trackCurve(0.13, 36.71, n);
  const outer = trackCurve(0.13, 46.85, n);
  annulus(out, 'surface', inner, outer, track);
  annulus(out, 'base', outer, trackCurve(0.132, 49.87, n), gray);
  box(out, 'surface', [-52.5, 0.11, -34], [52.5, 0.15, 34], pitch);
  if (detail.rows < 5) return;
  for (let i = 0; i < 8; i += detail.lanes) {
    const radius = 36.85 + 1.22 * i;
    annulus(out, 'surface', trackCurve(0.16, radius, n), trackCurve(0.16, radius + 0.073, n), line);
  }
  for (const x of [-52.4, 0, 52.4])
    box(out, 'surface', [x - 0.071, 0.151, -34], [x + 0.071, 0.168, 34], line);
  for (const z of [-33.92, 33.92])
    box(out, 'surface', [-52.45, 0.151, z - 0.07], [52.45, 0.168, z + 0.07], line);
  annulus(out, 'surface', oval(0.17, 8.98, 8.98, n), oval(0.17, 9.15, 9.15, n), line);
  for (const side of [-1, 1]) {
    const ends = [side * 52.4, side * 35.96].sort((a, b) => a - b);
    for (const z of [-20.12, 20.12])
      box(out, 'surface', [ends[0], 0.151, z - 0.078], [ends[1], 0.17, z + 0.078], line);
    box(
      out,
      'surface',
      [side * 35.96 - 0.07, 0.151, -20.13],
      [side * 35.96 + 0.07, 0.17, 20.13],
      line,
    );
  }
}
function bowl(out, detail) {
  const n = detail.segments;
  const ring = (y, x, z) => fittedBowl(y, x, z, n);
  loft(
    out,
    'concrete',
    [
      ring(0, 121, 85.25),
      ring(2.7, 125, 89.4),
      ring(21.66, 126.76, 91.65),
      ring(23.72, 125.4, 90.95),
    ],
    gray,
    { cap: false },
  );
  annulus(out, 'base', ring(0.06, 120.7, 84.54), ring(0.14, 129.6, 94.2), pale);
  annulus(out, 'base', trackCurve(0.132, 49.87, n), ring(0.38, 99.4, 69), gray);
  for (let i = 0; i < detail.rows; i++) {
    const t0 = i / detail.rows,
      t1 = (i + 1) / detail.rows;
    const y0 = 0.42 + t0 * 21.5 + (t0 > 0.44 ? 0.94 : 0);
    const y1 = 0.42 + t1 * 21.5 + (t1 > 0.44 ? 0.94 : 0);
    const rx = 99.4 + 24.35 * t0;
    const rz = 69 + 19.38 * t0;
    const riser = ring(y1, rx, rz);
    annulus(out, 'concrete', ring(y0, rx, rz), riser, pale);
    annulus(out, 'surface', riser, ring(y1, 99.4 + 24.35 * t1, 69 + 19.38 * t1), (j) => {
      const k = Math.floor((j * 12) / n) % 12;
      if (detail.rows > 5 && j % Math.floor(n / 12) === 0) return pale;
      if (i === Math.floor(detail.rows * 0.44)) return gray;
      return [gold, red, red, bleacher, red, gold, red, gold, bleacher, gold, red, gold][
        (k + Math.floor(t0 * 2)) % 12
      ];
    });
  }
  annulus(out, 'concrete', ring(22.86, 123.75, 88.38), ring(23.74, 125.4, 90.95), pale);
}
function exterior(out, detail) {
  const n = detail.panels;
  const xy = (a, y, rx, rz) => [rx * Math.cos(a), y, rz * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a = (-i / n) * Math.PI * 2,
      b = (-(i + 1) / n) * Math.PI * 2;
    const mid = (a + b) / 2;
    const tint = i % 5 === 0 ? red : i % 5 === 1 ? gold : i % 5 === 4 ? red : silver;
    const face = [
      xy(a, 8.1, 126.89, 92),
      xy(b, 8.1, 126.89, 92),
      xy(b, 22.2, 127, 92.1),
      xy(a, 22.2, 127, 92.1),
    ];
    if (i % 5 === 1 || i % 5 === 4) {
      const points = [face[0], face[1], xy(mid, 22.3, 127.04, 92.11)];
      out.addTriangle(
        'roof',
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0, 0],
          [1, 0],
          [0.5, 1],
        ],
        tint,
      );
    } else patch(out, 'roof', face, tint);
    if (detail.rows > 4)
      beam(
        out,
        'rail',
        xy(a, 0.64, 124.38, 88.63),
        xy(a, 23.23, 126.18, 91.44),
        0.69,
        0.79,
        charcoal,
      );
  }
  box(out, 'concrete', [-27.82, 0.12, 83.75], [27.82, 6.95, 98.81], pale);
  box(out, 'surface', [-21.18, 0.58, 98.84], [21.18, 5.91, 99.0], shade);
  box(out, 'roof', [-32.13, 6.66, 93.08], [32.13, 7.37, 102.42], panel);
}
function roof(out, detail) {
  const n = detail.roof;
  const xy = (a, y, rx, rz) => [rx * Math.cos(a), y, rz * Math.sin(a)];
  for (let s = 0; s < 4; s++) {
    for (let i = 0; i < n; i++) {
      const arc = (k) => -((s * Math.PI) / 2 + 0.09 + ((Math.PI / 2 - 0.18) * k) / n);
      const a = arc(i),
        b = arc(i + 1);
      const edgeY = (u) => 25.5 + Math.sin((Math.PI * u) / n) * 2.4;
      const innerY = (u) => 31.3 + Math.sin((Math.PI * u) / n) * 0.5;
      const inner = (angle, u, offset = 0) => xy(angle, innerY(u) + offset, 108, 71.2);
      const outer = (angle, u, offset = 0) => xy(angle, edgeY(u) + offset, 130.2, 94.76);
      const dynamicColor =
        i % 5 === 0 && s % 2 === 0 ? red : i % 5 === 1 && s % 2 === 0 ? silver : panel;
      patch(
        out,
        'roof',
        [outer(a, i), outer(b, i + 1), inner(b, i + 1), inner(a, i)],
        dynamicColor,
      );
      patch(
        out,
        'roof',
        [outer(a, i, -0.58), outer(b, i + 1, -0.58), outer(b, i + 1), outer(a, i)],
        silver,
      );
      if (detail.rows <= 4) continue;
      patch(
        out,
        'roof',
        [inner(a, i, -0.53), inner(b, i + 1, -0.53), outer(b, i + 1, -0.58), outer(a, i, -0.58)],
        gray,
      );
      if (i % 2 === 0) {
        beam(out, 'rail', xy(a, 21.64, 125, 90.48), outer(a, i, -0.27), 0.43, 0.61, charcoal);
        beam(out, 'rail', outer(a, i, -0.52), inner(a, i, -0.48), 0.18, 0.32, charcoal);
      }
    }
  }
}

function build(out, detail) {
  field(out, detail);
  bowl(out, detail);
  exterior(out, detail);
  roof(out, detail);
}
export const buildSkyline = (out) =>
  build(out, { segments: 16, rows: 3, panels: 15, roof: 5, lanes: 8 });
export const buildDistrict = (out) =>
  build(out, { segments: 28, rows: 7, panels: 22, roof: 9, lanes: 3 });
export const buildStreet = (out) =>
  build(out, { segments: 44, rows: 11, panels: 39, roof: 12, lanes: 2 });
export const buildCloseup = (out) =>
  build(out, { segments: 64, rows: 16, panels: 60, roof: 17, lanes: 1 });
