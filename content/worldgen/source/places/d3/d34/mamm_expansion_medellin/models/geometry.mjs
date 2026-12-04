import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_panel', slot: 'wall', roughness: 0.87, metallic: 0 },
  boardform: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.9, metallic: 0 },
  paving: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.76, metallic: 0.16 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.51,
    metallic: 0.1,
    name: 'Tinted museum glazing',
  },
};

const sand = [0.71, 0.69, 0.63];
const cream = [0.82, 0.82, 0.78];
const cement = [0.63, 0.64, 0.62];
const metal = [0.35, 0.37, 0.36];
const steel = [0.28, 0.3, 0.31];
const dark = [0.2, 0.3, 0.33];
const pale = [0.57, 0.65, 0.66];
const slate = [0.46, 0.46, 0.43];
const masses = [
  [-19, -7, 0, 22, 22, 6.1, -0.028, 'concrete', cement, 'shop'],
  [16, -4, 0, 25, 28, 12.6, 0.023, 'boardform', sand, 'theater'],
  [-5, -17, 0, 12, 12, 9.5, 0, 'glass', dark, ''],
  [-19, -4, 6.0, 26, 20, 5.1, -0.075, 'boardform', cement, ''],
  [-4, -3, 7.3, 24, 11, 5.6, 0.064, 'glass', pale, 'bridge'],
  [-13, -13, 10.8, 25, 21, 5.6, 0.094, 'concrete', sand, ''],
  [9, -11, 12.5, 26, 14, 5.7, -0.035, 'concrete', cream, 'pattern'],
  [-18, -7, 16.2, 21, 22, 5.2, -0.049, 'concrete', cream, 'pattern'],
  [14, -3, 17.9, 23, 20, 5.7, 0.086, 'boardform', cement, ''],
  [-7, -16, 21.2, 27, 14, 5.2, 0.044, 'concrete', cream, 'pattern'],
  [11, -13, 23.4, 18, 15, 4.3, -0.105, 'boardform', sand, ''],
];

function face(out, material, points, tint) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), tint);
}

function moduleGeometry(out, mass, detail) {
  const [cx, cz, y, w, d, h, angle, material, tint, feature] = mass;
  const x = w / 2;
  const z = d / 2;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const p = (a, b, k) => [cx + c * a + s * b, k, cz - s * a + c * b];
  const y1 = y + h;
  const body = (slot, a, b, c, d) => face(out, slot, [a, b, c, d], tint);
  body(material, p(-x, z, y1), p(x, z, y1), p(x, -z, y1), p(-x, -z, y1));
  body(material, p(-x, -z, y), p(x, -z, y), p(x, z, y), p(-x, z, y));
  body(material, p(x, -z, y), p(-x, -z, y), p(-x, -z, y1), p(x, -z, y1));
  body(material, p(-x, -z, y), p(-x, z, y), p(-x, z, y1), p(-x, -z, y1));
  body(material, p(x, z, y), p(x, -z, y), p(x, -z, y1), p(x, z, y1));
  body(material, p(-x, z, y), p(x, z, y), p(x, z, y1), p(-x, z, y1));

  const panel = (slot, a, b, u, v, tint, offset = 0.025) =>
    face(
      out,
      slot,
      [p(a, z + offset, u), p(b, z + offset, u), p(b, z + offset, v), p(a, z + offset, v)],
      tint,
    );
  if (feature === 'shop' || feature === 'bridge' || feature === 'theater') {
    const margin = feature === 'theater' ? 3.2 : 0.55;
    const bottom = y + (feature === 'theater' ? 2.95 : 0.48);
    const top = y1 - (feature === 'theater' ? 2.65 : 0.57);
    panel('metal', -x + margin - 0.14, x - margin + 0.14, bottom - 0.12, top + 0.12, steel);
    panel('glass', -x + margin, x - margin, bottom, top, feature === 'bridge' ? pale : dark, 0.05);
    const count = detail === 2 ? 14 : detail === 1 ? 7 : 3;
    for (let i = 1; i < count; i++) {
      const q = -x + margin + ((w - 2 * margin) * i) / count;
      panel('metal', q - 0.047, q + 0.047, bottom, top, steel, 0.067);
    }
    if (detail) panel('metal', -x + margin, x - margin, bottom + 1.75, bottom + 1.82, steel, 0.068);
  }

  if (feature === 'pattern') {
    panel('metal', -x + 0.55, x - 0.55, y + 0.6, y1 - 0.67, detail ? slate : cement);
    if (detail) {
      const n = detail === 2 ? 28 : 14;
      for (let i = 0; i <= n; i++) {
        const q = -x + 0.58 + ((w - 1.16) * i) / n;
        panel('concrete', q - 0.104, q + 0.104, y + 0.64, y1 - 0.7, cream, 0.043);
      }
      for (let k = 1; k < 5; k++) {
        const a = y + 0.66 + ((h - 1.37) * k) / 5;
        panel('concrete', -x + 0.57, x - 0.57, a - 0.062, a + 0.062, cream, 0.047);
      }
    }
  } else if (detail && feature === '') {
    for (const at of [y + 1.5, y + 3.1, y1 - 0.46]) {
      panel(material, -x + 0.1, x - 0.1, at, at + 0.034, slate);
    }
  }
}

function circulation(out, detail) {
  box(out, 'paving', [-32, 0, -23.3], [31, 0.38, 18.5], sand);
  box(out, 'paving', [-10, 0.37, 3], [10.5, 1.08, 17.6], cement);
  const flights = [
    [-11, 10, 18.4, 7, 1.08, 5.8],
    [0.2, 9.3, 8.2, 1.4, 5.8, 10.9],
    [-4.5, 5, 1.5, -4.5, 10.9, 16.4],
  ];
  for (const [index, [left, right, start, end, y0, y1]] of flights.entries()) {
    const count = detail === 2 ? 16 : detail === 1 ? 10 : 4;
    const base = index === 0 ? 0.37 : y0 - 0.31;
    for (let i = 0; i < count; i++) {
      const z = start + ((end - start) * i) / count;
      const y = y0 + ((y1 - y0) * (i + 1)) / count;
      const q = start + ((end - start) * (i + 1)) / count;
      box(out, 'paving', [left, base, q], [right, y, z], cement);
    }
    for (const x of [left + 0.22, right - 0.22]) {
      if (detail) {
        tube(out, 'metal', [x, y0 + 0.94, start], [x, y1 + 0.94, end], 0.045, steel, 4);
        for (let i = 0; i <= 4; i++) {
          const y = y0 + ((y1 - y0) * i) / 4;
          const z = start + ((end - start) * i) / 4;
          tube(out, 'metal', [x, y, z], [x, y + 0.94, z], 0.04, steel, 4);
        }
      }
    }
  }
  box(out, 'concrete', [-11, 5.45, 2.3], [10.1, 5.81, 7], cement);
  box(out, 'concrete', [-6.3, 10.56, -1.9], [9.5, 10.91, 1.46], cement);
  box(out, 'concrete', [-9.5, 16.0, -8], [5, 16.41, -4.47], cement);
  box(out, 'concrete', [-7.2, 0.37, 4], [-6.44, 5.46, 5.1], cement);
  box(out, 'concrete', [6.65, 0.37, 4], [7.41, 5.46, 5.1], cement);
}

function build(out, detail) {
  circulation(out, detail);
  for (const mass of masses) moduleGeometry(out, mass, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
