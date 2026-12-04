/** Terracotta-toned folds frame both entrances and the later wing additions. */
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.76, metallic: 0.12 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.12 },
  planting: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};

const mosaic = ['b79a7a', 'ba886b', 'ae775f', 'a56f58', 'c0a084', 'b68d75', '977863'].map(rgb);
const copper = rgb('ad7b61');
const copperDark = rgb('866856');
const roof = rgb('aaa396');
const paving = rgb('a4a293');
const edge = rgb('beb7a7');
const lining = rgb('84796a');
const frame = rgb('a5ab9d');
const grass = rgb('7d8461');
const glazing = ['5b7272', '607575', '566b6d', '647c77'].map(rgb);
const levels = {
  skyline: { sections: 8, rows: 3, glass: 4, steps: 4, fins: false },
  district: { sections: 14, rows: 6, glass: 7, steps: 7, fins: false },
  street: { sections: 25, rows: 11, glass: 12, steps: 10, fins: true },
  closeup: { sections: 36, rows: 16, glass: 16, steps: 15, fins: true },
};

function arm(out, sign, options) {
  const sin = (t) => Math.sin(Math.PI * t);
  const z = (t) => -20.85 + 43.85 * t;
  const outer = (t) => sign * (17.0 + 5.62 * t + 6.3 * sin(t));
  const inner = (t) => sign * (5.8 + 3.91 * t + 2.7 * sin(t));
  const height = (t) => (sign < 0 ? 19.38 + 3.42 * t : 22.05 - 3.34 * t);
  const P = (t, side, fy, bias = 0) => [
    (side ? outer(t) : inner(t)) + bias,
    1.0 + (height(t) - 1) * fy,
    z(t),
  ];
  for (let i = 0; i < options.sections; i++) {
    const a = i / options.sections;
    const b = (i + 1) / options.sections;
    const roofPanel = [P(a, true, 1), P(b, true, 1), P(b, false, 1), P(a, false, 1)];
    quad4(out, 'panel', ...(sign < 0 ? roofPanel : roofPanel.reverse()), roof);
    for (let row = 0; row < options.rows; row++) {
      const y0 = row / options.rows;
      const y1 = (row + 1) / options.rows;
      const tint = mosaic[(11 * i + 4 * row + (i % 3) * row + (sign < 0 ? 2 : 4)) % mosaic.length];
      const outside = [P(a, true, y0), P(b, true, y0), P(b, true, y1), P(a, true, y1)];
      quad4(out, 'panel', ...(sign < 0 ? outside : outside.reverse()), tint);
      const inside = [P(a, false, y0), P(b, false, y0), P(b, false, y1), P(a, false, y1)];
      quad4(out, 'panel', ...(sign > 0 ? inside : inside.reverse()), tint);
    }
    if (options.fins) {
      const p = (t, fy) => P(t, true, fy, sign * 0.014);
      const seam = [p(a, 0), p(a + 0.00035, 0), p(a + 0.00035, 1), p(a, 1)];
      quad4(out, 'trim', ...(sign < 0 ? seam : seam.reverse()), copperDark);
    }
  }
  for (const t of [0, 1]) {
    const cap = (u, v) => {
      const a = P(t, false, v);
      const b = P(t, true, v);
      return [a[0] + (b[0] - a[0]) * u, a[1], a[2]];
    };
    const cols = Math.max(2, Math.round(options.sections / 3));
    for (let row = 0; row < options.rows; row++) {
      const y0 = row / options.rows;
      const y1 = (row + 1) / options.rows;
      for (let i = 0; i < cols; i++) {
        const left = i / cols;
        const right = (i + 1) / cols;
        const front = [cap(left, y0), cap(right, y0), cap(right, y1), cap(left, y1)];
        const color = mosaic[(11 * i + 3 * row + i * (row % 3) + t) % mosaic.length];
        quad4(out, 'panel', ...(sign * (t ? 1 : -1) > 0 ? front : front.reverse()), color);
      }
    }
  }
}

function lobby(out, options) {
  abox(out, 'slab', [-11.5, 0, -20.9], [11.45, 19.75, 14.14], lining);
  for (const dir of [-1, 1]) {
    const F = dir > 0 ? facade([-10.2, 14.45], [1, 0]) : facade([10.09, -20.93], [-1, 0]);
    const run = 20.31;
    const pitch = run / options.glass;
    for (let i = 0; i < options.glass; i++) {
      const u = i * pitch;
      const y = dir > 0 ? 9.17 : 0.6;
      fbox(
        out,
        'glass',
        F,
        u,
        u + pitch * 0.985,
        y,
        19.77,
        -0.14,
        0.075,
        glazing[i % glazing.length],
      );
      if (options.fins) {
        for (const h of [11.55, 14.81, 17.72])
          fbox(out, 'trim', F, u, u + pitch, h, h + 0.062, 0.084, 0.11, frame);
      }
    }
  }
}

function newWing(out, side, options) {
  const west = side < 0;
  const a = west ? -44.45 : 22.3;
  const b = west ? -20.02 : 40.83;
  const z0 = west ? -17.8 : -13.7;
  const z1 = west ? 8.7 : 14.6;
  const h = west ? 19.36 : 14.63;
  abox(out, 'slab', [a, 0, z0], [b, h - 0.23, z1], west ? copper : roof);
  abox(out, 'panel', [a - 0.23, h - 0.33, z0 - 0.25], [b + 0.32, h + 0.33, z1 + 0.2], copper);
  const planes = [
    [facade([a, z1], [1, 0]), b - a],
    [facade([b, z1], [0, -1]), z1 - z0],
    [facade([b, z0], [-1, 0]), b - a],
    [facade([a, z0], [0, 1]), z1 - z0],
  ];
  for (const [edgeIndex, [F, wide]] of planes.entries()) {
    const count = options.glass;
    const pitch = wide / count;
    for (let i = 0; i < count; i++) {
      const u = i * pitch;
      const window = side > 0 || (edgeIndex !== 3 && i % 5 > 1);
      fbox(
        out,
        window ? 'glass' : 'panel',
        F,
        u,
        u + pitch * 0.962,
        1.03,
        h - 0.45,
        -0.009,
        0.046,
        window ? glazing[i % glazing.length] : mosaic[i % mosaic.length],
      );
      if (options.fins)
        fbox(out, 'trim', F, u + 0.009, u + 0.061, 1.0, h - 0.47, 0.046, 0.078, frame);
    }
  }
}

function approaches(out, options) {
  abox(out, 'slab', [-38.7, 0, -23.55], [37.4, 0.74, 13.94], paving);
  abox(out, 'slab', [-26.5, 0, 13.91], [27.9, 9.16, 25.41], paving);
  abox(out, 'slab', [-29.1, 8.75, 24.95], [31.18, 9.18, 34.1], edge);
  for (let i = 0; i < options.steps; i++) {
    const t = i / options.steps;
    const z = -9.8 + 34.0 * t;
    const y = 0.91 + 8.0 * t;
    abox(out, 'slab', [27.6, 0, z], [31.6, y, z + 34.1 / options.steps], paving);
  }
  abox(out, 'planting', [32.5, 0.5, 15.23], [37.8, 2.34, 26.5], grass);
  abox(out, 'planting', [-28.2, 9.16, 26.05], [-13.8, 9.28, 30.7], grass);
  abox(out, 'planting', [13.9, 9.16, 26.05], [27.5, 9.28, 30.7], grass);
}

function build(out, options) {
  approaches(out, options);
  lobby(out, options);
  arm(out, -1, options);
  arm(out, 1, options);
  newWing(out, -1, options);
  newWing(out, 1, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
