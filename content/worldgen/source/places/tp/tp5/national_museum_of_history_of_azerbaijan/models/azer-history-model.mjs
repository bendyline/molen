import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  grounded: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.87 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.96 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.46 },
};

const { center, axis, cross, grade } = site;
const limestone = rgb('c1b59f'),
  pale = rgb('cec4ac'),
  weathered = rgb('b0a68f'),
  roofGrey = rgb('b2b1a6');
const dark = rgb('4f606a'),
  iron = rgb('4e5350'),
  wood = rgb('605346');
const h = (y) => y + grade;
const xy = (u, v) => center.map((p, i) => p + u * axis[i] + v * cross[i]);
const p = (u, y, v) => {
  const [x, z] = xy(u, v);
  return [x, h(y), z];
};

function hip(out, [a, b, c, d], base, rise, turned) {
  const c0 = p(a, base, c),
    c1 = p(a, base, d),
    c2 = p(b, base, d),
    c3 = p(b, base, c);
  const cut = Math.min((d - c) * 0.43, (b - a) * 0.43);
  const A = turned ? p((a + b) / 2, base + rise, c + cut) : p(a + cut, base + rise, (c + d) / 2);
  const B = turned ? p((a + b) / 2, base + rise, d - cut) : p(b - cut, base + rise, (c + d) / 2);
  if (turned) {
    quad4(out, 'roof', c0, c1, B, A, roofGrey);
    quad4(out, 'roof', c2, c3, A, B, roofGrey);
    tri(out, 'roof', c1, c2, B, pale);
    tri(out, 'roof', c3, c0, A, pale);
  } else {
    quad4(out, 'roof', c1, c2, B, A, roofGrey);
    quad4(out, 'roof', c3, c0, A, B, roofGrey);
    tri(out, 'roof', c0, c1, A, pale);
    tri(out, 'roof', c2, c3, B, pale);
  }
}

function openingAt(
  out,
  f,
  u,
  y,
  w,
  height,
  level,
  { door = false, head = 'round', d = 0.053, mullions = 0 } = {},
) {
  opening(out, f, u, h(y), w, height, {
    head,
    glassSlot: door ? 'timber' : 'glass',
    glass: door ? wood : dark,
    frame: pale,
    frameWidth: level >= 2 ? 0.144 : 0,
    frameDepth: 0.192,
    d,
    sill: !door,
    mullions,
  });
}

function balcony(out, f, u, w, y, depth, level) {
  fbox(out, 'trim', f, u - w / 2, u + w / 2, h(y - 0.18), h(y + 0.16), 0.07, depth, pale);
  fbox(out, 'iron', f, u - w / 2, u + w / 2, h(y + 0.88), h(y + 0.97), depth - 0.11, depth, iron);
  fbox(out, 'iron', f, u - w / 2, u + w / 2, h(y + 0.13), h(y + 0.24), depth - 0.1, depth, iron);
  if (level < 2) return;
  const n = Math.max(3, Math.round(w / (level === 3 ? 0.39 : 0.61)));
  for (let i = 0; i <= n; i++) {
    const x = u - w / 2 + (w * i) / n;
    fbox(
      out,
      'iron',
      f,
      x - 0.028,
      x + 0.028,
      h(y + 0.23),
      h(y + 0.91),
      depth - 0.1,
      depth - 0.037,
      iron,
    );
    if (level === 3 && i < n)
      beam(
        out,
        'iron',
        f.P(x, h(y + 0.22), depth - 0.056),
        f.P(x + w / n, h(y + 0.91), depth - 0.056),
        0.023,
        0.04,
        iron,
      );
  }
}

function outside(out, level) {
  const ring = outwardRing(site.outline);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      f = wallFace(a, b),
      w = f.length;
    if (w < 0.5) continue;
    const n = f.normal[0] * cross[0] + f.normal[1] * cross[1],
      main = n > 0.84;
    const front = f.normal[0] * axis[0] + f.normal[1] * axis[1] > 0.55;
    const street = main || front || n < -0.83;
    fbox(out, 'trim', f, 0, w, h(4.31), h(4.72), -0.15, 0.16, pale);
    fbox(out, 'trim', f, 0, w, h(12.87), h(13.08), -0.2, 0.22, weathered);
    fbox(out, 'trim', f, 0, w, h(14.22), h(14.62), -0.29, 0.43, pale);
    if (level === 0) continue;
    if (street) {
      for (let row = 0; row < 6; row++) {
        const y = 0.15 + row * 0.68;
        fbox(
          out,
          'grounded',
          f,
          0,
          w,
          h(y),
          h(y + 0.59),
          -0.023,
          0.038,
          row % 4 ? limestone : weathered,
        );
      }
    }
    const bays = Math.max(1, Math.round(w / (main ? 4.8 : 5.37)));
    const spacing = w / bays;
    for (let j = 0; j < bays; j++) {
      const u = spacing * (j + 0.5),
        large = (main && j % 4 === 1) || (front && j % 3 === 1);
      if (w < 2) continue;
      openingAt(out, f, u, 0.53, Math.min(spacing * 0.65, 1.91), large ? 3.81 : 2.72, level, {
        door: large,
        head: 'flat',
        d: 0.107,
      });
      const width = Math.min(spacing * 0.68, large ? 2.84 : 1.94);
      openingAt(out, f, u, 5.08, width, large ? 6.87 : 5.03, level, {
        head: large ? 'round' : 'flat',
        mullions: level > 1 && large ? 1 : 0,
      });
      if (street && spacing > 2.7) {
        for (const side of [-1, 1]) {
          const x = u + side * (width * 0.5 + 0.22);
          fbox(
            out,
            'trim',
            f,
            x - 0.1,
            x + 0.1,
            h(4.82),
            h(large ? 11.86 : 10.46),
            -0.1,
            0.14,
            weathered,
          );
        }
        const y = large ? 12.18 : 10.48;
        fbox(
          out,
          'trim',
          f,
          u - width * 0.59,
          u + width * 0.59,
          h(y),
          h(y + 0.26),
          -0.11,
          0.18,
          pale,
        );
        if (level >= 2) {
          fbox(
            out,
            'trim',
            f,
            u - width * 0.56,
            u + width * 0.56,
            h(5.0),
            h(5.16),
            -0.09,
            0.23,
            pale,
          );
          if (large) balcony(out, f, u, width + 1.8, 4.87, 1.47, level);
        }
      }
    }
    if (level >= 2 && street) {
      const amount = Math.max(3, Math.round(w / (level === 3 ? 1.02 : 1.9)));
      for (let j = 0; j < amount; j++) {
        const x = (w * (j + 0.5)) / amount;
        fbox(out, 'trim', f, x - 0.12, x + 0.12, h(13.96), h(14.25), 0.01, 0.31, pale);
      }
    }
    if (front && n > 0.25 && w > 3) {
      const x = w * 0.52,
        half = w * 0.44;
      fbox(out, 'iron', f, x - half, x + half, h(4.96), h(5.29), 0.014, 1.05, iron);
      fbox(out, 'glass', f, x - half, x + half, h(5.28), h(11.97), 0.93, 0.99, dark);
      fbox(out, 'iron', f, x - half - 0.18, x + half + 0.18, h(11.95), h(12.21), 0.024, 1.17, iron);
      for (let k = 0; k <= 4; k++) {
        const u = x - half + (2 * half * k) / 4;
        beam(out, 'iron', f.P(u, h(5.36), 1.025), f.P(u, h(11.96), 1.025), 0.071, 0.12, iron);
      }
      if (level >= 2) fbox(out, 'iron', f, x - half, x + half, h(8.48), h(8.59), 0.95, 1.065, iron);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'wall', site.outline, site.base, h(14.56), limestone, {
    holes: [site.court],
    topSlot: 'roof',
    topColor: roofGrey,
  });
  extrude(mesh, 'grounded', site.court, site.base, h(0.01), weathered);
  hip(out, [-35.9, 38.7, 7.86, 18.8], 14.6, 2.97, false);
  hip(out, [-14.88, 36.03, -17.44, -7.07], 14.6, 2.97, false);
  hip(out, [18.1, 38.9, -7.1, 7.87], 14.6, 2.64, true);
  hip(out, [-14.37, -1.83, -7.07, 7.86], 14.6, 2.24, true);
  outside(out, level);
  const ring = outwardRing(site.court).reverse();
  if (level >= 1)
    for (const [i, a] of ring.entries()) {
      const f = wallFace(a, ring[(i + 1) % ring.length]);
      const n = Math.round(f.length / (level === 1 ? 4.5 : 3.6));
      for (let j = 0; j < n; j++) {
        const u = (f.length * (j + 0.5)) / n;
        openingAt(out, f, u, 2.43, 1.17, 2.89, level, { head: 'flat' });
        openingAt(out, f, u, 8.27, 1.46, 3.26, level, { head: 'flat' });
      }
    }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
