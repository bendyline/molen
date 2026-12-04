import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.87, metallic: 0 },
  apron: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.75, metallic: 0.12 },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'green sports turf',
    slot: 'foundation',
    roughness: 0.97,
    metallic: 0,
  },
  track: {
    localRef: 'palette:#ffffff',
    name: 'oxide red athletics surface',
    slot: 'foundation',
    roughness: 0.91,
    metallic: 0,
  },
  markings: {
    localRef: 'palette:#ffffff',
    name: 'white sports lines',
    slot: 'trim',
    roughness: 0.93,
    metallic: 0,
  },
};
const tau = Math.PI * 2,
  cement = [0.63, 0.59, 0.5],
  pale = [0.75, 0.72, 0.62],
  sand = [0.58, 0.51, 0.38];
const field = [0.18, 0.43, 0.22],
  alternate = [0.21, 0.48, 0.24],
  oxide = [0.62, 0.24, 0.173],
  white = [0.82, 0.81, 0.74];
const outer = 70.95;

function oval(radius, y, n, straight = 48) {
  const vertices = [];
  for (let end = 0; end < 2; end++)
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (end - 0.5 + i / n),
        cx = end === 0 ? straight : -straight;
      vertices.push([cx + radius * Math.cos(a), y, radius * Math.sin(a)]);
    }
  return vertices;
}

function ring(out, slot, a, b, n, color, intent = 'up') {
  const aa = oval(...a, n),
    bb = oval(...b, n);
  for (let i = 0; i < aa.length; i++) {
    const j = (i + 1) % aa.length,
      corners = [aa[i], aa[j], bb[j], bb[i]];
    const n0 = normalFor(...corners.slice(0, 3));
    const mid = [(aa[i][0] + aa[j][0]) / 2, 0, (aa[i][2] + aa[j][2]) / 2];
    const wanted = intent === 'up' ? [0, 1, 0] : mid.map((v) => v * (intent === 'inside' ? -1 : 1));
    const points =
      n0.reduce((sum, v, k) => sum + v * wanted[k], 0) > 0 ? corners : corners.toReversed();
    quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
  }
}

function turf(out, detail, n) {
  const trackInner = 37.15,
    trackOuter = 44.55;
  const end = oval(trackInner, 0.127, n);
  out.addConvexPolygon('turf', 'palette:#ffffff', end, [0, 1, 0], (p) => [p[0], p[2]], field);
  ring(out, 'track', [trackInner, 0.128], [trackOuter, 0.128], n, oxide);
  ring(out, 'apron', [trackOuter, 0.128], [48.26, 0.128], n, sand);
  if (detail) {
    for (let i = 0; i < 10; i += 2) {
      const x = -53.5 + i * 10.7;
      box(out, 'turf', [x, 0.127, -34], [x + 10.7, 0.147, 34], alternate);
    }
    const stripe = (x0, z0, x1, z1) =>
      box(out, 'markings', [x0, 0.147, z0], [x1, 0.165, z1], white);
    stripe(-53.52, -34, 53.52, -33.78);
    stripe(-53.52, 33.78, 53.52, 34);
    stripe(-53.52, -34, -53.3, 34);
    stripe(53.3, -34, 53.52, 34);
    stripe(-0.11, -34, 0.11, 34);
    for (const x of [-53.3, 37]) {
      stripe(x, -20.22, x + 16.3, -20);
      stripe(x, 20, x + 16.3, 20.22);
      const xEdge = x < 0 ? x + 16.3 : x;
      stripe(xEdge - 0.1, -20.22, xEdge + 0.1, 20.22);
    }
    if (detail > 1)
      for (let i = 0; i < 6; i++) {
        const radius = 38.13 + i * 1.02;
        ring(out, 'markings', [radius, 0.166], [radius + 0.085, 0.166], n, white);
      }
    const point = (a, r) => [r * Math.cos(a), 0.168, r * Math.sin(a)];
    for (let i = 0; i < 32; i++) {
      const a = (i * tau) / 32,
        b = ((i + 1) * tau) / 32;
      const p = [point(a, 9.05), point(b, 9.05), point(b, 9.22), point(a, 9.22)];
      quad(out, 'markings', p, [0, 1, 0], white);
    }
  }
}

function floodlight(out, x, z, detail) {
  box(out, 'apron', [x - 1.25, 0, z - 1.25], [x + 1.25, 0.55, z + 1.25], sand);
  tube(out, 'metal', [x, 0.5, z], [x, 39.9, z], detail ? 0.34 : 0.49, pale, 6);
  box(out, 'metal', [x - 2.65, 38.57, z - 0.38], [x + 2.65, 41.2, z + 0.38], cement);
  box(out, 'markings', [x - 2.39, 38.82, z + 0.37], [x + 2.39, 40.91, z + 0.49], white);
  if (detail > 1)
    for (const q of [-1.2, 0, 1.2])
      box(out, 'metal', [x + q - 0.06, 38.79, z + 0.49], [x + q + 0.06, 41, z + 0.55], cement);
}

function stadium(out, detail) {
  const n = detail > 1 ? 28 : detail === 1 ? 16 : 9,
    steps = detail > 1 ? 17 : detail === 1 ? 9 : 4;
  ring(out, 'apron', [outer, 0], [outer, 0.14], n, sand, 'outside');
  ring(out, 'apron', [outer, 0.14], [68.62, 0.14], n, sand);
  const interior = 48.23;
  for (let i = 0; i < steps; i++) {
    const a = interior + ((68.6 - interior) * i) / steps,
      b = interior + ((68.6 - interior) * (i + 1)) / steps;
    const y = 0.13 + (17.96 * i) / steps,
      next = 0.13 + (17.96 * (i + 1)) / steps;
    ring(out, 'concrete', [a, y], [b, y], n, i % 2 ? cement : pale);
    ring(out, 'concrete', [b, y], [b, next], n, cement, 'inside');
  }
  ring(out, 'concrete', [68.62, 0.139], [68.62, 18.092], n, pale, 'outside');
  ring(out, 'concrete', [67.95, 18.09], [68.62, 18.09], n, pale);
  turf(out, detail, n);
  for (const x of [-82, 82]) for (const z of [-66, 66]) floodlight(out, x, z, detail);
  box(out, 'concrete', [-23.5, 0, 63], [23.5, 12.6, 74.2], cement);
  box(out, 'metal', [-25, 12.6, 62.5], [25, 13.46, 75.3], pale);
}

export const buildSkyline = (out) => stadium(out, 0);
export const buildDistrict = (out) => stadium(out, 1);
export const buildMaster = (out) => stadium(out, 2);
