import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.83 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.49 },
  inset: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
};
const C = {
  stone: rgb('d3ba8b'),
  trim: rgb('e0c894'),
  shadow: rgb('6b6051'),
  glass: rgb('52646c'),
  dark: rgb('4c4a42'),
  roof: rgb('8b635d'),
};
const H = site.grade;
const [X, Z] = site.center;
const section = (width, depth) =>
  outwardRing(
    [
      [-width, -depth],
      [width, -depth],
      [width, depth],
      [-width, depth],
    ].map(([u, v]) => [
      X + u * site.axis[0] + v * site.cross[0],
      Z + u * site.axis[1] + v * site.cross[1],
    ]),
  );

function mass(out, ring, bottom, top, color = C.stone) {
  extrude(out, 'limestone', ring, H + bottom, H + top, color, {
    topSlot: 'trim',
    topColor: C.trim,
  });
}

function facade(out, ring, floor, ceil, detail, floors) {
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    const w = W.length;
    const lo = H + floor;
    const hi = H + ceil;
    const band = (u0, u1, y0, y1, d = 0.035) => {
      quad4(out, 'glass', W.P(u0, y0, d), W.P(u1, y0, d), W.P(u1, y1, d), W.P(u0, y1, d), C.glass);
    };
    band(w * 0.36, w * 0.64, lo + 1.6, hi - 1.1);
    const cols = [0.145, 0.253, 0.747, 0.855];
    for (const u of cols) {
      const x = w * u,
        half = w * 0.032;
      if (detail < 2) {
        band(x - half, x + half, lo + 1.8, hi - 1.3);
        continue;
      }
      const pitch = (hi - lo - 2.4) / floors;
      for (let row = 0; row < floors; row++) {
        const y = lo + 1.4 + row * pitch;
        if (detail === 2) band(x - half, x + half, y, y + pitch * 0.58);
        else
          opening(out, W, x, y, half * 2, pitch * 0.58, {
            d: 0.041,
            glassSlot: 'glass',
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.trim,
            frameWidth: 0.1,
            frameDepth: 0.072,
          });
      }
    }
    if (detail)
      for (const u of [0.01, 0.32, 0.68, 0.99])
        fbox(
          out,
          'trim',
          W,
          Math.max(0, w * u - 0.21),
          Math.min(w, w * u + 0.21),
          lo,
          hi,
          0,
          0.22,
          C.trim,
        );
  }
}

function dial(out, ring, detail) {
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    const u = W.length * 0.5,
      y = H + 268.8;
    fbox(out, 'inset', W, u - 8.5, u + 8.5, y - 7.1, y + 7.1, 0.01, 0.09, C.dark);
    const n = detail === 0 ? 10 : detail === 1 ? 16 : 28;
    for (let j = 0; j < n; j++) {
      const a = (Math.PI * 2 * j) / n,
        b = (Math.PI * 2 * (j + 1)) / n;
      const at = (angle, radius) =>
        W.P(u + radius * Math.cos(angle), y + radius * Math.sin(angle), 0.132);
      quad4(out, 'trim', at(a, 5.05), at(a, 5.79), at(b, 5.79), at(b, 5.05), C.trim);
    }
    fbox(out, 'trim', W, u - 3.1, u + 3.1, y - 0.78, y + 0.78, 0.1, 0.26, C.trim);
    fbox(out, 'trim', W, u - 0.6, u + 0.6, y - 3.24, y + 2.4, 0.1, 0.28, C.trim);
    if (detail)
      for (const sign of [-1, 1]) {
        for (let row = 0; row < 5; row++) {
          const a = u + sign * 7.15;
          const b = y - 4.8 + 2.4 * row;
          quad4(
            out,
            'trim',
            W.P(a - 1.06, b, 0.14),
            W.P(a, b - 0.69, 0.14),
            W.P(a + 1.06, b, 0.14),
            W.P(a, b + 0.69, 0.14),
            C.trim,
          );
        }
      }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  const low = section(site.halfWidth * 0.91, site.halfDepth * 0.92);
  const shaft = section(site.halfWidth * 0.73, site.halfDepth * 0.74);
  const crown = section(site.halfWidth * 0.8, site.halfDepth * 0.8);
  mass(out, site.outline, -0.65, 23);
  mass(out, low, 21, 104);
  facade(out, low, 24, 104, detail, 22);
  mass(out, section(site.halfWidth * 0.965, site.halfDepth * 0.975), 102.6, 105.23, C.trim);
  mass(out, shaft, 103, 251.7);
  for (const [base, top, floors] of [
    [105.5, 154.4, 13],
    [156.5, 199.2, 11],
    [201.3, 248, 12],
  ]) {
    facade(out, shaft, base, top, detail, floors);
    mass(
      out,
      section(site.halfWidth * 0.752, site.halfDepth * 0.765),
      top - 0.7,
      top + 0.7,
      C.trim,
    );
  }
  mass(out, crown, 248, 279);
  facade(out, crown, 247.9, 259.3, Math.min(1, detail), 3);
  mass(out, section(site.halfWidth * 0.835, site.halfDepth * 0.845), 260, 261.71, C.trim);
  dial(out, crown, detail);
  mass(out, section(site.halfWidth * 0.84, site.halfDepth * 0.85), 278.1, 280.1, C.trim);
  mass(out, section(6.2, 6.2), 280, 285, C.trim);
  mass(out, section(4.65, 4.65), 285, 287);
  lathe(
    out,
    'roof',
    [X, Z],
    [
      [H + 286.95, 4.35, 4.35],
      [H + 290, 2.6, 2.6],
      [H + 293.6, 0.68, 0.68],
      [H + site.top, 0.01, 0.01],
    ],
    detail > 1 ? 16 : 8,
    C.roof,
  );
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
