import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Four folded exhibition halls, covered ecological spine and two entry halls. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.27, roughness: 0.66 },
  fascia: { slot: 'wall', graph: 'metal_painted', metallic: 0.18, roughness: 0.72 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.22, roughness: 0.4 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.22, roughness: 0.62 },
  base: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.86 },
};

const pale = rgb('78787e');
const silver = rgb('aaa9ac');
const grey = rgb('afb2aa');
const graphite = rgb('808987');
const deep = rgb('4e5b5c');
const glass = rgb('56676c');
const lightEdge = rgb('d2d0bf');
const endTrim = rgb('babbb2');
const stone = rgb('a3a29a');

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function roofPanel(out, stations, footprint, depthShift, detail, mirror, accent = 0) {
  const [z0, z1] = footprint;
  for (let i = 1; i < stations.length; i++) {
    const [x0, y0] = stations[i - 1];
    const [x1, y1] = stations[i];
    const a = [x0, y0, z0];
    const b = [x0, y0 + mirror * 0.25, z1 + depthShift * i];
    const c = [x1, y1 + mirror * 0.25, z1 + depthShift * i];
    const d = [x1, y1, z0];
    const color = z1 < -50 ? lightEdge : i % 2 === 0 ? pale : silver;
    face(out, 'roof', [a, b, c, d], color);
    // Drop the roof edge to the corresponding glazing lintel. This closes
    // the taller end of each fold as well as its two exposed gables.
    const sill = Math.min(...stations.map(([, height]) => height)) > 14 ? 13.7 : 10.4;
    const floor = ([x, , z]) => [x, sill, z];
    face(out, 'fascia', [floor(a), floor(d), floor(c), floor(b)], grey);
    if (i === 1) face(out, 'fascia', [a, floor(a), floor(b), b], silver);
    if (i === stations.length - 1) face(out, 'fascia', [d, c, floor(c), floor(d)], silver);
    for (const [p, q, side] of [
      [d, a, -1],
      [b, c, 1],
    ]) {
      face(out, 'fascia', [q, p, floor(p), floor(q)], side === accent ? lightEdge : grey);
    }
    if (detail.divisions < 12) continue;
    for (let j = 1; j < 6; j++) {
      const k = j / 6;
      const s = a.map((v, n) => v + (b[n] - v) * k);
      const t = d.map((v, n) => v + (c[n] - v) * k);
      beam(
        out,
        'trim',
        [s[0], s[1] + 0.065, s[2]],
        [t[0], t[1] + 0.065, t[2]],
        2.15,
        0.16,
        lightEdge,
      );
    }
  }
}

function hall(out, info, detail) {
  const { x0, x1, z0, z1, mirror } = info;
  const expandedX0 = x0 - 2.0;
  const expandedX1 = x1 + 2.6;
  const w = expandedX1 - expandedX0;
  box(out, 'base', [x0 - 0.7, -2, z0 - 0.7], [x1 + 0.7, 0.65, z1 + 0.75], stone);
  box(out, 'glass', [x0, 0.6, z0], [x1, 13.92, z1], glass);
  const profile = [
    [0, 14.5],
    [0.25, 17.5],
    [0.5, 15.5],
    [0.75, 17.5],
    [1, 14.5],
  ];
  roofPanel(
    out,
    profile.map(([t, y]) => [expandedX0 + t * w, y + mirror * (0.06 - t * 0.13)]),
    [z0 - 2.57, z1 + 1.96],
    0,
    detail,
    mirror,
  );

  for (const z of [z0, z1]) {
    const s = z === z0 ? -1 : 1;
    for (const [y0, y1, tint] of [
      [2.82, 3.25, graphite],
      [6.55, 6.92, grey],
      [10.12, 12.23, silver],
      [13.72, 14.38, pale],
    ]) {
      if (detail.divisions === 5 && y0 < 8) continue;
      box(
        out,
        'fascia',
        [x0 - 0.15, y0, z + s * 0.22 - 0.26],
        [x1 + 0.15, y1, z + s * 0.22 + 0.24],
        tint,
      );
    }
    if (detail.divisions < 7) continue;
    for (let i = 1; i < detail.divisions; i++) {
      const x = x0 + ((x1 - x0) * i) / detail.divisions;
      box(
        out,
        'trim',
        [x - 0.075, 0.62, z + s * 0.14 - 0.18],
        [x + 0.075, 10.1, z + s * 0.14 + 0.18],
        graphite,
      );
    }
  }
  for (const x of [x0, x1]) {
    const s = x === x0 ? -1 : 1;
    for (const [y0, y1, tint] of [
      [2.87, 3.25, graphite],
      [7.05, 7.68, grey],
      [10.12, 12.31, silver],
      [13.61, 14.44, pale],
    ]) {
      if (detail.divisions === 5 && y0 < 8) continue;
      box(out, 'fascia', [x + s * 0.29 - 0.29, y0, z0], [x + s * 0.29 + 0.27, y1, z1], tint);
    }
    if (detail.divisions < 7) continue;
    const n = Math.max(8, Math.floor(detail.divisions * 0.69));
    for (let i = 1; i < n; i++) {
      const z = z0 + ((z1 - z0) * i) / n;
      box(
        out,
        'trim',
        [x + s * 0.12 - 0.3, 0.58, z - 0.079],
        [x + s * 0.12 + 0.3, 10.1, z + 0.079],
        graphite,
      );
    }
  }
}

function corridor(out, detail) {
  box(out, 'base', [-24.5, -2, -105.8], [24.1, 0.62, 109.1], stone);
  box(out, 'glass', [-24.1, 0.6, -110.9], [19.4, 10.82, 110.9], glass);
  roofPanel(
    out,
    [
      [-24.4, 10.76],
      [-10.3, 13.62],
      [4.8, 13.73],
      [20.7, 10.82],
    ],
    [-111.3, 111.1],
    0,
    detail,
    -1,
  );
  box(out, 'glass', [-9.63, 13.57, -87.7], [4.36, 13.92, 91.1], grey);
  if (detail.divisions > 7) {
    for (let i = -8; i <= 8; i++)
      box(out, 'trim', [-9.66, 13.91, i * 9.6], [4.39, 14.01, i * 9.6 + 0.14], graphite);
  }
}

function entries(out, detail) {
  for (const s of [-1, 1]) {
    const z = s * 109.3;
    box(out, 'base', [-48, -2, z - 22.3], [47.9, 0.7, z + 22.1], stone);
    box(out, 'glass', [-46, 0.6, z - 9.8], [45.9, 11.65, z + 10.25], deep);
    roofPanel(
      out,
      [
        [-51.2, 11.86],
        [-24.1, 14.53],
        [-7.65, 13.08],
        [10.0, 17.9],
        [30.5, 15.84],
        [50.7, 14.01],
      ],
      [z - 16.2, z + 17.3],
      0,
      detail,
      s > 0 ? 0.1695 : 0,
      s > 0 ? 1 : 0,
    );
    for (const y of [3.82, 7.72])
      box(
        out,
        'fascia',
        [-46.1, y, z + s * 10.29 - 0.22],
        [45.96, y + 0.18, z + s * 10.29 + 0.22],
        graphite,
      );
    if (detail.divisions < 7) continue;
    for (let i = -9; i <= 9; i++) {
      const x = i * 4.85;
      box(
        out,
        'trim',
        [x, 0.62, z + s * 10.25 - 0.21],
        [x + 0.12, 11.62, z + s * 10.25 + 0.26],
        graphite,
      );
    }
  }
  box(out, 'fascia', [49.5, 0.36, 105.5], [52.0, 17.14, 111.4], endTrim);
}

function build(out, detail) {
  // The two western zones share a long roof, while the eastern wing stops short on the north side.
  hall(out, { x0: -174, x1: -24, z0: -106, z1: 49, mirror: 1 }, detail);
  hall(out, { x0: 15, x1: 164, z0: 49, z1: 123, mirror: -1 }, detail);
  hall(out, { x0: 15, x1: 164, z0: -33, z1: 43, mirror: 1 }, detail);
  hall(out, { x0: 15, x1: 164, z0: -108, z1: -56, mirror: -1 }, detail);
  corridor(out, detail);
  entries(out, detail);
}

export const { buildSkyline, buildDistrict, buildStreet, buildCloseup } = outwardLevels({
  buildSkyline: (out) => build(out, { divisions: 5 }),
  buildDistrict: (out) => build(out, { divisions: 8 }),
  buildStreet: (out) => build(out, { divisions: 16 }),
  buildCloseup: (out) => build(out, { divisions: 28 }),
});
