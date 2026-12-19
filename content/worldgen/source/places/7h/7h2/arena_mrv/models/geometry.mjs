/** Atlético Mineiro's open stadium bowl, with a pale ring and a dark striped shell. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  field: { slot: 'wall', localRef: 'palette:#728959', name: 'Pitch grass', roughness: 0.95 },
  seats: { slot: 'wall', localRef: 'palette:#626665', name: 'Grey seating bowl', roughness: 0.84 },
  glass: {
    slot: 'window',
    localRef: 'palette:#465355',
    name: 'Dark recessed concourse',
    roughness: 0.47,
  },
};
const base = rgb('a0a6a1'),
  pale = rgb('c1c6c0'),
  grey = rgb('b2bbb9');
const slate = rgb('5d6767'),
  shallow = rgb('7a8481'),
  dark = rgb('4b5656');
const hues = ['748b5b', '708658', '6b8054', '778c5e'].map(rgb);
function ring(y, a, b, n) {
  return Array.from({ length: n }, (_, i) => {
    const t = (-2 * Math.PI * i) / n,
      x = Math.cos(t),
      z = Math.sin(t);
    return [
      a * Math.sign(x) * Math.pow(Math.abs(x), 0.75),
      y,
      b * Math.sign(z) * Math.pow(Math.abs(z), 0.75),
    ];
  });
}
function loftProfile(out, slot, list, n, c) {
  loft(
    out,
    slot,
    list.map(([y, a, b]) => ring(y, a, b, n)),
    c,
    { cap: false },
  );
}
function field(out, detail) {
  box(out, 'field', [-34, -0.18, -52.5], [34, 0.1, 52.5], hues[0]);
  const n = detail ? 10 : 1;
  for (let i = 0; i < n; i++) {
    const z = -52.5 + (105 * i) / n;
    box(out, 'field', [-34.01, 0.1, z], [34.01, 0.13, z + 105 / n], hues[i % 4]);
  }
  if (!detail) return;
  for (const x of [-34, 34])
    box(out, 'trim', [x - 0.06, 0.128, -52.5], [x + 0.06, 0.155, 52.5], pale);
  for (const z of [-52.5, 0, 52.5])
    box(out, 'trim', [-34, 0.128, z - 0.06], [34, 0.155, z + 0.06], pale);
}
function roof(out, n) {
  const inner = ring(39.5, 53.8, 72.7, n),
    outer = ring(36.38, 87.65, 110.1, n);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    for (const [points, c] of [
      [[outer[i], outer[k], inner[k], inner[i]], i % 4 === 1 ? grey : pale],
      [[outer[k], outer[i], inner[i], inner[k]], grey],
    ]) {
      quad(out, 'roof', points, normalFor(...points), c);
    }
  }
  loftProfile(
    out,
    'roof',
    [
      [34.85, 87.3, 109.6],
      [36.4, 87.65, 110.1],
      [36.75, 87.5, 109.9],
    ],
    n,
    pale,
  );
}
function stands(out, detail, n) {
  const steps = [3, 5, 9, 14][detail];
  const sections = [
    [0.4, 37.5, 59.2, 15.7, 58.5, 81.3],
    [18.6, 60.8, 83.7, 32.98, 77.85, 100.6],
  ];
  for (const [y0, a0, b0, y1, a1, b1] of sections) {
    const rows = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const y = y0 + (y1 - y0) * f,
        a = a0 + (a1 - a0) * f,
        b = b0 + (b1 - b0) * f;
      if (detail > 1 && i > 0) rows.push([y - 0.32, a, b]);
      rows.push([y, a, b]);
    }
    loftProfile(out, 'seats', rows.slice().reverse(), n, slate);
  }
}
function bowl(out, detail) {
  const n = [24, 34, 50, 66][detail];
  loftProfile(
    out,
    'wall',
    [
      [-0.25, 78, 99],
      [3.6, 80.8, 103.7],
      [10.8, 83.5, 106.5],
    ],
    n,
    base,
  );
  loftProfile(
    out,
    'glass',
    [
      [8.7, 82.8, 105.8],
      [14.3, 86.45, 108.8],
      [19.17, 84.7, 108.4],
      [35.05, 87.43, 109.6],
    ],
    n,
    dark,
  );
  loftProfile(
    out,
    'trim',
    [
      [18.2, 85, 108.7],
      [18.74, 85.8, 109.37],
    ],
    n,
    grey,
  );
  field(out, detail);
  stands(out, detail, n);
  roof(out, n);
  if (!detail) return;
  const fins = [0, 56, 102, 160][detail];
  const sill = ring(7.9, 82.8, 106.2, fins),
    cap = ring(35.85, 87.5, 110.02, fins);
  for (let i = 0; i < fins; i++) {
    const c = i % 11 < 4 ? shallow : i % 19 < 3 ? grey : slate;
    beam(out, 'trim', sill[i], cap[i], detail === 1 ? 1.75 : 1.15, 0.92, c);
    if (detail > 1 && i % 4 === 0) {
      const [x, , z] = sill[i];
      beam(out, 'wall', [x * 0.973, 0.08, z * 0.974], [x, 8.44, z], 0.95, 0.88, base);
    }
  }
}
export const buildSkyline = outward((out) => bowl(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => bowl(out, 1));
export const buildStreet = outward((out) => bowl(out, 2));
export const buildCloseup = outward((out) => bowl(out, 3));
