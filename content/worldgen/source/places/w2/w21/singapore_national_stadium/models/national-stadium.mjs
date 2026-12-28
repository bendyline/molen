/** National Stadium's 310 m dome with retracted panels and open waterfront end. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.28, roughness: 0.62 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.25, roughness: 0.7 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.9 },
  base: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.88 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.17, roughness: 0.55 },
};

const silver = ['adb3b7', 'b0b5b8', 'a9afb3', 'afb4b7'].map(rgb);
const panelWhite = rgb('d6d8d6');
const shadedLouvre = rgb('596269');
const rib = rgb('c2c8cc');
const steel = rgb('8c9799');
const dark = rgb('687478');
const glass = rgb('697678');
const concrete = rgb('aeada2');
const tint = rgb('999c94');
const grass = [rgb('6f8a60'), rgb('768f63')];
const track = rgb('a76554');
const chalk = rgb('c6c7b7');
const seats = ['955d57', 'a36a5c', '735d55', 'ab7867'].map(rgb);

const radius = 155;
const rise = 71.5;
const sphere = (radius * radius + rise * rise) / (2 * rise);
// The inside corners of the raised leaves, 41.1 m off axis, set the 83 m peak.
const peak = 83 - 1.65 + sphere - Math.sqrt(sphere * sphere - 41.1 * 41.1);
const roofY = (x, z) => peak - sphere + Math.sqrt(sphere * sphere - x * x - z * z);
const edgeAt = (x) => Math.sqrt(radius * radius - x * x);

function face(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function sheet(
  out,
  detail,
  x0,
  x1,
  z0,
  z1,
  material = 'roof',
  lift = 0,
  nx = detail.panel,
  nz = detail.panel,
) {
  function node(i, j) {
    const x = x0 + ((x1 - x0) * i) / nx;
    const z = z0(x) + ((z1(x) - z0(x)) * j) / nz;
    return [x, roofY(x, z) + lift, z];
  }
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const a = node(i, j);
      const b = node(i, j + 1);
      const c = node(i + 1, j + 1);
      const d = node(i + 1, j);
      face(
        out,
        material,
        [a, b, c, d],
        material === 'trim'
          ? panelWhite
          : Math.hypot((a[0] + c[0]) / 2, (a[2] + c[2]) / 2) > (detail.panel > 15 ? 149 : 138)
            ? shadedLouvre
            : silver[(Math.floor(i / 2) + Math.floor(j / 3)) % silver.length],
      );
      if (detail.panel > 15 && material === 'roof') {
        const down = ([x, y, z]) => [x, y - 0.34, z];
        face(out, 'roof', [down(d), down(c), down(b), down(a)], tint);
      }
      if (material === 'trim' && detail.panel > 15) {
        // Return the edges of the raised leaf to its runners on the fixed roof.
        const edge = (u, v) => {
          const foot = ([x, y, z]) => [x, y - lift - 0.2, z];
          face(out, 'trim', [u, foot(u), foot(v), v], steel);
        };
        if (i === 0) edge(a, b);
        if (i === nx - 1) edge(c, d);
        if (j === 0) edge(d, a);
        if (j === nz - 1) edge(b, c);
      }
    }
}

// Four light bands set off the darker opening around the base of the dome.
// Their spacing and the diagonal stays are estimates from the two west views.
function ribs(out, detail) {
  if (detail.panel < 10) return;
  const close = detail.panel > 24;
  const count = close ? 100 : detail.panel > 15 ? 60 : 32;
  const crown = (r, a, lift) => {
    const x = r * Math.sin(a);
    const z = r * Math.cos(a);
    return [x, roofY(x, z) + lift, z];
  };
  // Match the shaded opening to the circular ribs, independent of the
  // rectangular panel grid above. The upper and lower bands cover the join.
  const levels = detail.panel > 15 ? [153.7, 149.3, 144.4, 139.1] : [151, 141];
  if (detail.panel > 15) {
    const ring = (r, i) => {
      const start = Math.asin(41 / r);
      return crown(r, start + ((2 * Math.PI - 2 * start) * i) / count, close ? 0.29 : 0.7);
    };
    for (let i = 0; i < count; i++)
      for (let j = 1; j < levels.length; j++) {
        const outer = levels[j - 1];
        const inner = levels[j];
        face(
          out,
          'roof',
          [ring(inner, i), ring(outer, i), ring(outer, i + 1), ring(inner, i + 1)],
          shadedLouvre,
        );
      }
  }
  for (const r of levels) {
    const begin = Math.asin(41 / r);
    const step = (2 * Math.PI - 2 * begin) / count;
    const lift = close ? 0.63 : detail.panel > 15 ? 1.2 : 2;
    for (let i = 0; i < count; i++) {
      const a = begin + i * step;
      const b = a + step;
      const top = [
        crown(r - 0.59, a, lift),
        crown(r + 0.59, a, lift),
        crown(r + 0.59, b, lift),
        crown(r - 0.59, b, lift),
      ];
      face(out, 'trim', top, panelWhite);
      if (close) {
        const down = ([x, y, z]) => [x, y - 1.02, z];
        face(out, 'trim', [top[1], down(top[1]), down(top[2]), top[2]], steel);
        face(out, 'trim', [top[3], down(top[3]), down(top[0]), top[0]], steel);
      }
    }
  }
  if (detail.panel < 16) return;
  for (const side of [-1, 1])
    for (const [angle, turn] of [[0.28, 0.37], [0.62, 0.3], [1.02, 0.18], [1.5, -0.22], [1.95, -0.23], [2.55, -0.18]]) {
      const at = (t, offset) => {
        const r = 155 - 38 * t;
        return crown(r, side * (angle + turn * t) + offset / r, 1.42);
      };
      const segments = close ? 10 : 5;
      for (let i = 0; i < segments; i++) {
        const a = i / segments;
        const b = (i + 1) / segments;
        const v = [at(a, -0.95), at(a, 0.95), at(b, 0.95), at(b, -0.95)];
        face(out, 'trim', v, rib);
        if (close) {
          const down = ([x, y, z]) => [x, y - 1.65, z];
          face(out, 'trim', [v[1], down(v[1]), down(v[2]), v[2]], steel);
          face(out, 'trim', [v[3], down(v[3]), down(v[0]), v[0]], steel);
        }
      }
    }
}

function dome(out, detail) {
  const backside = (x) => -edgeAt(x);
  for (const side of [-1, 1]) {
    const [left, right] = side < 0 ? [-154.99, -41] : [41, 154.99];
    sheet(out, detail, left, right, backside, edgeAt);
    // The open position parks one half of the 82 m aperture on either side.
    const [inner, outer] = side < 0 ? [-82.1, -41.1] : [41.1, 82.1];
    sheet(
      out,
      detail,
      inner,
      outer,
      () => -57.0,
      () => 117.0,
      'trim',
      1.65,
      detail.panel > 15 ? 8 : 3,
      Math.max(5, Math.round(detail.panel * 0.7)),
    );
    const x = side * 41.1;
    for (let i = 0; i < detail.panel; i++) {
      const a = -65 + (217.1 * i) / detail.panel;
      const b = -65 + (217.1 * (i + 1)) / detail.panel;
      beam(out, 'trim', [x, roofY(x, a) - 0.24, a], [x, roofY(x, b) - 0.24, b], 0.56, 0.61, steel);
      if (detail.panel < 10) continue;
      const y = roofY(x, a);
      const top = [x + side * 1.05, y - 0.38, a];
      const base = [x + side * 1.05, roofY(x, b) - 1.99, b];
      beam(out, 'trim', top, base, 0.21, 0.2, steel);
    }
  }
  ribs(out, detail);
  sheet(
    out,
    detail,
    -41.0,
    41.0,
    backside,
    () => -65.0,
    'roof',
    0,
    Math.ceil(detail.panel / 2),
    Math.ceil(detail.panel / 2),
  );
  if (detail.panel > 8)
    for (const z of [-65.04, -70.7]) {
      const steps = Math.max(4, Math.floor(detail.panel / 2));
      for (let i = 0; i < steps; i++) {
        const x = -40.97 + (81.94 * i) / steps;
        const end = -40.97 + (81.94 * (i + 1)) / steps;
        beam(
          out,
          'trim',
          [x, roofY(x, z) - 0.65, z],
          [end, roofY(end, z) - 0.65, z],
          0.48,
          0.46,
          dark,
        );
      }
    }
}

function facade(out, detail) {
  const n = detail.circ;
  loft(out, 'base', [radialRing(0, 144.8, 144.8, n), radialRing(1.61, 145.4, 145.4, n)], concrete);
  const wall = (a, y, r) => [r * Math.cos(a), y, r * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a = (-2 * Math.PI * i) / n;
    const b = (-2 * Math.PI * (i + 1)) / n;
    const open = Math.sin((a + b) * 0.5) > 0.95;
    const ys = open ? 13.5 : 15.7;
    face(
      out,
      open ? 'wall' : 'glass',
      [wall(a, 1.42, 135.23), wall(b, 1.42, 135.23), wall(b, ys, 136.15), wall(a, ys, 136.15)],
      open ? concrete : glass,
    );
    face(
      out,
      'wall',
      [
        wall(a, ys - 0.49, 137.25),
        wall(b, ys - 0.49, 137.25),
        wall(b, ys + 0.46, 137.25),
        wall(a, ys + 0.46, 137.25),
      ],
      concrete,
    );
    if (detail.panel < 10) continue;
    beam(out, 'wall', wall(a, 1.4, 136.6), wall(a, ys + 0.42, 137.07), 0.81, 0.82, concrete);
    if (open) continue;
    face(
      out,
      'trim',
      [wall(a, 7.18, 136.4), wall(b, 7.18, 136.4), wall(b, 7.47, 136.5), wall(a, 7.47, 136.5)],
      steel,
    );
  }
  for (const q of [-1, 1]) {
    box(out, 'wall', [q * 38 - 9.6, 0, 120], [q * 38 + 9.6, 2.15, 150], concrete);
    if (detail.panel < 10) continue;
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      box(
        out,
        'wall',
        [q * 38 - 9.6, 1.91, 121],
        [q * 38 + 9.6, 2.23 + t * 4.25, 144.9 - t * 17.8],
        concrete,
      );
    }
  }
}

function bowl(out, detail) {
  const n = detail.circ;
  function stadiumRing(y, r, scale, end) {
    return Array.from({ length: n }, (_, i) => {
      const a = (-2 * Math.PI * i) / n;
      const view = Math.max(0, (Math.sin(a) - 0.37) / 0.63);
      const x = r * Math.cos(a);
      const z = r * scale * Math.sin(a);
      const h = Math.min(y - end * view * view, roofY(x, z) - 2.0);
      return [x, h, z];
    });
  }
  for (let i = 0; i < detail.seats; i++) {
    const t0 = i / detail.seats;
    const t1 = (i + 1) / detail.seats;
    const radius0 = 59.1 + 62 * t0;
    const radius1 = 59.1 + 62 * t1;
    // Keep the upper row below the fixed shell at the back of the bowl.
    const seatingRise = 36;
    const y = 2.46 + t1 * seatingRise;
    const inner = stadiumRing(y, radius0, 1.1, 24.1 * t1);
    const outer = stadiumRing(y, radius1, 1.1, 24.1 * t1);
    loft(out, 'trim', [outer, inner], seats[i % seats.length], { cap: false });
    if (detail.panel > 8) {
      const low = stadiumRing(2.48 + t0 * seatingRise, radius0, 1.1, 24.1 * t0);
      loft(out, 'wall', [inner, low], tint, { cap: false });
    }
  }
  const t = detail.panel > 8 ? 10 : 4;
  loft(out, 'field', [radialRing(1.62, 55, 63, n), radialRing(1.74, 54.95, 62.95, n)], track);
  for (let i = 0; i < t; i++) {
    const a = -52.5 + (i * 105) / t;
    box(out, 'field', [-34.1, 1.73, a], [34.1, 1.81, a + 105 / t], grass[i % 2]);
  }
  if (detail.panel > 8) {
    for (const z of [-52.49, 0, 52.49])
      box(out, 'field', [-34.1, 1.807, z - 0.061], [34.1, 1.828, z + 0.06], chalk);
    for (const x of [-34.09, 34.09])
      box(out, 'field', [x - 0.061, 1.807, -52.52], [x + 0.061, 1.829, 52.52], chalk);
  }
}

function build(out, detail) {
  facade(out, detail);
  bowl(out, detail);
  dome(out, detail);
}

export const buildSkyline = outward((out) => build(out, { panel: 6, circ: 18, seats: 2 }), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, { panel: 10, circ: 30, seats: 4 }), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, { panel: 21, circ: 64, seats: 10 }));
export const buildCloseup = outward((out) => build(out, { panel: 34, circ: 100, seats: 19 }));
