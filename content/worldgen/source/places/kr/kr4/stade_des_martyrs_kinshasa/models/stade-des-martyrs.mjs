/** Open athletics bowl and continuous canopy at the Stade des Martyrs. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  cap: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.78 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.19, roughness: 0.58 },
  surface: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.85 },
};
const concrete = rgb('aca899');
const plinth = rgb('a6a295');
const pale = rgb('ccc8b9');
const fascia = rgb('75838a');
const slate = rgb('657778');
const blue = rgb('4977a7');
const blueStrong = rgb('386684');
const gold = rgb('c3a048');
const orange = rgb('ad594e');
const track = rgb('ac574e');
const green = rgb('4d8451');
const grass = rgb('69906b');
const line = rgb('dce1cf');
const shadow = rgb('525658');
const roof = rgb('c7c5b4');
const cream = rgb('d9c9a0');
const ochre = rgb('d3a63c');
const bench = rgb('8f8d86');
const recess = rgb('2c3033');

function row(out, slot, inner, outer, tint) {
  for (let i = 0; i < inner.length; i++) {
    const j = (i + 1) % inner.length;
    const points = [outer[i], outer[j], inner[j], inner[i]];
    quad(
      out,
      slot,
      points,
      normalFor(...points.slice(0, 3)),
      typeof tint === 'function' ? tint(i) : tint,
    );
  }
}

function oval(y, rx, rz, segments, straight = 0) {
  if (straight === 0) return radialRing(y, rx, rz, segments);
  const ring = [];
  for (const side of [1, -1]) {
    for (let j = 0; j <= segments / 2 - 1; j++) {
      const a = (side === 1 ? Math.PI : 0) - (Math.PI * j) / (segments / 2 - 1);
      ring.push([Math.cos(a) * rx, y, straight * side + Math.sin(a) * rz]);
    }
  }
  return ring;
}

function athletics(out, detail) {
  const n = detail.ring;
  const turf = oval(0.12, 37.3, 37.3, n, 42.195);
  loft(out, 'surface', [turf.map(([x, , z]) => [x, 0.1, z]), turf], grass);
  const inner = oval(0.13, 37.3, 37.3, n, 42.195);
  const outer = oval(0.13, 47.3, 47.3, n, 42.195);
  row(out, 'surface', inner, outer, track);
  row(out, 'surface', outer, oval(0.13, 52.2, 52.2, n, 42.195), plinth);
  if (detail.rows > 3) row(out, 'base', oval(0.14, 52.16, 52.16, n, 42.195), oval(0.14, 54.1, 54.1, n, 42.195), grass);
  box(out, 'surface', [-34.2, 0.121, -52.65], [34.2, 0.15, 52.65], green);
  if (detail.rows < 7) return;
  for (let k = 0; k < 8; k += detail.lanes) {
    const radius = 37.5 + 1.22 * k;
    row(
      out,
      'surface',
      oval(0.195, radius, radius, n, 42.195),
      oval(0.195, radius + 0.105, radius + 0.105, n, 42.195),
      line,
    );
  }
  for (const x of [-34, 34])
    box(out, 'surface', [x - 0.075, 0.195, -52.5], [x + 0.075, 0.22, 52.5], line);
  for (const z of [-52.5, 0, 52.5])
    box(out, 'surface', [-34.0, 0.195, z - 0.075], [34.0, 0.22, z + 0.075], line);
  row(out, 'surface', radialRing(0.221, 9.1, 9.1, n), radialRing(0.221, 9.23, 9.23, n), line);
  for (const side of [-1, 1]) {
    const low = Math.min(52.5 * side, 36 * side);
    const high = Math.max(52.5 * side, 36 * side);
    for (const x of [-20.16, 20.16])
      box(out, 'surface', [x - 0.075, 0.195, low], [x + 0.075, 0.22, high], line);
    box(out, 'surface', [-20.18, 0.195, 36 * side - 0.075], [20.18, 0.22, 36 * side + 0.075], line);
  }
}
function shell(y, rx, rz, n, straight = 15) {
  return oval(y, rx, rz - straight, n, straight);
}

function bowl(out, detail) {
  const n = detail.ring;
  const outerLevels = [
    shell(-6.0, 96.5, 127.3, n),
    shell(0, 96.5, 127.3, n),
    shell(2.65, 104, 132.35, n),
    shell(16.5, 108.7, 139.8, n),
    shell(24.8, 110.9, 142.6, n),
    shell(27.35, 110.9, 142.6, n),
  ];
  loft(out, 'wall', outerLevels, concrete, { cap: false });
  const ground = shell(0, 97.3, 129, n);
  const s = shell(0.58, 109.1, 142, n);
  row(out, 'base', ground, s, plinth);
  const open = oval(0.3, 54.05, 54.05, n, 42.195);
  row(out, 'wall', open, shell(0.4, 58.0, 96.9, n, 42.195), pale);
  // Two tiers, as the interior photographs show them: colored seats below, bare concrete benches
  // above, and between them the cream front of the upper tier over a deep dark gap.
  const get = (t, y) => shell(y, 58 + 47.4 * t, 96.9 + 40.3 * t, n, 42.195 - 27.195 * t);
  const SPLIT = 0.5;
  const tier = (t0, t1, y0, y1, count, tint) => {
    for (let i = 0; i < count; i++) {
      const [a, b] = [i / count, (i + 1) / count].map((u) => t0 + (t1 - t0) * u);
      const [low, high] = [i / count, (i + 1) / count].map((u) => y0 + (y1 - y0) * u);
      const [first, riser, upper] = [get(a, low), get(a, high), get(b, high)];
      row(out, 'surface', first, riser, (k) => tint(k).map((value) => value * 0.8));
      row(out, 'surface', riser, upper, tint);
    }
  };
  const aisle = (k) => detail.rows > 5 && k % Math.floor(n / 12) === 0;
  const seats = [blue, blueStrong, gold, blue, blue, orange];
  const lower = Math.ceil(detail.rows / 2);
  tier(0, SPLIT, 0.44, 10.2, lower, (k) => (aisle(k) ? pale : seats[Math.floor((k * 12) / n) % 6]));
  tier(SPLIT, 1, 14, 26.09, detail.rows - lower, (k) => (aisle(k) ? pale : bench));
  row(out, 'surface', get(SPLIT, 10.2), get(SPLIT, 12.9), recess);
  row(out, 'surface', [...get(0.45, 12.9)].reverse(), [...get(SPLIT, 12.9)].reverse(), recess);
  row(out, 'wall', get(0.45, 12.9), get(0.45, 15), cream);
  row(out, 'wall', get(0.45, 15), get(SPLIT, 14), cream);
  row(out, 'wall', shell(26.09, 105.4, 137.2, n), shell(27.35, 110.9, 142.6, n), pale);
  loft(out, 'trim', [shell(25.91, 111, 142.71, n), shell(27.37, 111, 142.71, n)], fascia, {
    cap: false,
  });
}

function perimeter(out, detail) {
  const n = detail.ribs;
  const bottoms = shell(0.84, 101, 131.2, n);
  const shoulders = shell(15.9, 109.64, 140.95, n);
  const tops = shell(26.65, 111.88, 143.71, n);
  for (let i = 0; i < n; i++) {
    const inner = bottoms[i];
    const end = tops[i];
    const x = end[0] / 110.7;
    const z = end[2] / 142.2;
    if (detail.rows === 3) {
      beam(out, 'wall', inner, end, 1.8, 2.8, pale);
    } else {
      beamPath(out, 'wall', [inner, shoulders[i], end], detail.rows > 7 ? 1.28 : 1.6, 2.65, pale);
    }
    if (detail.rows > 7 && i % 2 === 0)
      beam(
        out,
        'trim',
        [end[0] - 0.53 * x, 22.52, end[2] - 0.5 * z],
        [end[0] - 0.53 * x, 26.66, end[2] - 0.5 * z],
        1.21,
        0.3,
        slate,
      );
  }
  box(out, 'wall', [-14.6, 2.65, 133.6], [14.6, 11.8, 146.2], pale);
  box(out, 'surface', [-10.42, 6.05, 146.2], [10.42, 9.77, 146.3], shadow);
  box(out, 'cap', [-18.5, 11.2, 143.8], [18.5, 11.79, 150.8], pale);
  if (detail.rows > 3) {
    for (let i = 0; i < 3; i++) {
      box(
        out,
        'wall',
        [-10.75, 4.75, 146.18 + i * 0.48],
        [10.75, 6.05 - i * 0.22, 146.67 + i * 0.48],
        pale,
      );
    }
    for (const x of [-8, -4, 0, 4, 8]) {
      box(out, 'trim', [x - 0.06, 6.15, 146.29], [x + 0.06, 9.64, 146.51], blueStrong);
    }
  }
}

function canopy(out, detail) {
  const n = detail.canopy;
  const edge = shell(0, 112.7, 146.8, n, 13.5);
  const outer = edge.map(([x, , z]) => [x, 32.8 + 1.65 * (x / 112.7) ** 2, z]);
  // The roof covers the back half of the upper tier. Its front edge rises and falls in facets.
  const inner = shell(0, 93, 126.7, n, 22).map(([x, , z], i) => [
    x,
    31.4 + 0.9 * (x / 93) ** 2 + (detail.rows > 3 && i % 2 ? 1.5 : 0),
    z,
  ]);
  const lower = (ring) => ring.map(([x, y, z]) => [x, y - 0.49, z]);
  const panelTint = (i) => roof.map((v) => v * (0.92 + 0.021 * (i % 6)));
  row(out, 'cap', inner, outer, panelTint);
  loft(out, 'trim', [lower(outer), outer], fascia, { cap: false });
  if (detail.rows > 3) {
    // The panels are not flat, so the underside splits along the same diagonal as the top.
    const [near, far] = [lower(inner), lower(outer)];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const points = [near[j], far[j], far[i], near[i]];
      quad(out, 'cap', points, normalFor(...points.slice(0, 3)), concrete);
    }
  }
  // Ochre front edge and the cream columns that carry it from the upper tier.
  const drop = inner.map(([x, y, z]) => [x, y - 1.9, z]);
  row(out, 'trim', drop, inner, ochre);
  if (detail.rows > 3) {
    const behind = drop.map(([x, y, z]) => [x * 1.006, y, z * 1.006]);
    row(out, 'trim', inner.map(([x, y, z]) => [x * 1.006, y - 0.2, z * 1.006]), behind, ochre);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = drop[i];
      const [px, pz] = [x * 1.02, z * 1.02];
      beam(out, 'wall', [px, 19.8, pz], [px, y + 0.9, pz], 0.7, 0.8, cream);
    }
  }
  for (let i = 0; i < n; i += detail.canopyStep) {
    const [x, y, z] = outer[i];
    beam(
      out,
      'trim',
      [x * 0.982, 26.85, z * 0.985],
      [x * 0.991, y - 0.28, z * 0.992],
      0.51,
      0.54,
      fascia,
    );
    if (detail.rows > 7) {
      const [u, v, w] = inner[i];
      beam(out, 'trim', [x * 0.989, y - 0.8, z * 0.989], [u, v - 0.15, w], 0.24, 0.42, slate);
    }
  }
  if (detail.rows < 7) return;
  for (const z of [-73, 73]) {
    tube(out, 'trim', [91, 25.95, z], [89, 37.52, z], 0.35, slate, 8);
    box(out, 'trim', [88.38, 36.17, z - 2.4], [89.6, 37.9, z + 2.4], fascia);
    box(out, 'surface', [87.98, 36.38, z - 2.2], [88.37, 37.73, z + 2.2], line);
  }
}

function build(out, detail) {
  athletics(out, detail);
  bowl(out, detail);
  perimeter(out, detail);
  canopy(out, detail);
}
export const buildSkyline = (out) =>
  build(out, { ring: 16, rows: 3, ribs: 8, canopy: 16, canopyStep: 8, lanes: 6 });
export const buildDistrict = (out) =>
  build(out, { ring: 28, rows: 7, ribs: 28, canopy: 28, canopyStep: 4, lanes: 3 });
export const buildStreet = (out) =>
  build(out, { ring: 48, rows: 12, ribs: 48, canopy: 48, canopyStep: 3, lanes: 2 });
export const buildCloseup = (out) =>
  build(out, { ring: 64, rows: 18, ribs: 56, canopy: 64, canopyStep: 2, lanes: 1 });
