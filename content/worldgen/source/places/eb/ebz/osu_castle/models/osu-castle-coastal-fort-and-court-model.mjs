import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  ceramic: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.97 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.93 },
  glazing: { slot: 'window', graph: 'window_punched', roughness: 0.69 },
  entrance: { slot: 'wall', graph: 'wood_plain', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
};
const y = site.grade;
const C = {
  wall: rgb('e4d9c2'),
  base: rgb('918371'),
  trim: rgb('ede5d2'),
  red: rgb('9c5641'),
  paving: rgb('ac9274'),
  glass: rgb('525846'),
  balcony: rgb('cdc8b2'),
  roof: rgb('9c9989'),
};

function roof(out, r) {
  const { center, axis, rx, rz, rise } = r,
    base = y + r.y;
  const [a, b] = axis;
  const P = (u, v, h) => [center[0] + u * a - v * b, base + h, center[1] + u * b + v * a];
  const e = [P(-rx, rz, 0), P(rx, rz, 0), P(rx, -rz, 0), P(-rx, -rz, 0)],
    A = P(-rx + rz, 0, rise),
    B = P(rx - rz, 0, rise);
  quad4(out, 'ceramic', e[0], e[1], B, A, C.red);
  tri(out, 'ceramic', e[1], e[2], B, C.red);
  quad4(out, 'ceramic', e[2], e[3], A, B, C.red);
  tri(out, 'ceramic', e[3], e[0], A, C.red);
}

function range(out, p, detail) {
  const top = y + p.height,
    ring = outwardRing(p.ring);
  extrude(out, 'base', ring, site.foundation, y + 1.07, C.base, { top: false });
  extrude(out, 'lime', ring, y + 1.07, top, C.wall, {
    topSlot: p.roof === 'tile' ? 'ceramic' : 'stone',
    topColor: p.roof === 'tile' ? C.red : C.roof,
  });
  if (!detail) return;
  for (const [i, a] of ring.entries()) {
    const W = wallFace(a, ring[(i + 1) % ring.length]);
    if (W.length < 5) continue;
    const count = Math.max(1, Math.round(W.length / 4.7));
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * W.length) / count;
      for (const h of p.height > 11 ? [3.1, 7.35] : [2.43]) {
        const [x, , z] = W.P(u, 0, 0),
          [start] = site.stairs.path;
        if (h < 4 && Math.abs(x - start[0]) < 2.38 && Math.abs(z - start[1]) < 0.45) continue;
        if (detail === 1) {
          quad4(
            out,
            'glazing',
            W.P(u - 0.56, y + h, 0.029),
            W.P(u + 0.56, y + h, 0.029),
            W.P(u + 0.56, y + h + 1.83, 0.029),
            W.P(u - 0.56, y + h + 1.83, 0.029),
            C.glass,
          );
        } else {
          opening(out, W, u, y + h, 1.22, 1.88, {
            d: 0.027,
            glassSlot: 'glazing',
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.trim,
            frameWidth: 0.11,
            frameDepth: 0.077,
            sill: true,
            mullions: 1,
          });
        }
      }
    }
  }
  if (detail >= 2) {
    ribbon(out, 'trim', ring, top - 0.24, top + 0.12, C.trim, { offset: 0.11 });
  }
}
function stairs(out, detail) {
  const {
      path: [a, b],
      width,
      height,
    } = site.stairs,
    W = wallFace(a, b);
  const n = detail >= 2 ? 21 : 7;
  for (let i = 0; i < n; i++) {
    const u = (W.length * i) / n,
      v = (W.length * (i + 1)) / n,
      h = y + height * (1 - i / n);
    fbox(out, 'ceramic', W, u, v, h - height / n - 0.018, h, -width / 2, width / 2, C.red, {
      bottom: true,
    });
  }
  if (!detail) return;
  for (const side of [-width / 2, width / 2]) {
    const x = W.P(0, y + height + 0.72, side),
      z = W.P(W.length, y + 0.72, side);
    const A = [x[0], x[1] - 0.09, x[2]],
      B = [z[0], z[1] - 0.09, z[2]];
    quad4(out, 'metal', A, B, z, x, C.balcony);
    quad4(out, 'metal', x, z, B, A, C.balcony);
    const panels = detail > 1 ? 16 : 7;
    for (let i = 0; i <= panels; i++) {
      const t = i / panels,
        h = y + height * (1 - t);
      fbox(
        out,
        'metal',
        W,
        W.length * t - 0.022,
        W.length * t + 0.022,
        h - 0.01,
        h + 0.77,
        side - 0.022,
        side + 0.022,
        C.balcony,
      );
    }
  }
}
function court(out, detail) {
  extrude(out, 'stone', site.court, y - 0.29, y + 0.008, C.paving);
  if (!detail) return;
  const [start] = site.stairs.path;
  const door = wallFace([start[0] - 2.2, start[1]], [start[0] + 2.2, start[1]]);
  opening(out, door, 2.2, y + site.stairs.height - 0.02, 2.62, 3.02, {
    head: 'round',
    d: 0.025,
    glassSlot: 'entrance',
    glass: rgb('312e27'),
    frameSlot: 'trim',
    frame: C.trim,
    frameWidth: 0.167,
    frameDepth: 0.15,
    sill: false,
  });
  const ring = outwardRing(site.court).reverse();
  for (const index of [1, 3]) {
    const W = wallFace(ring[index], ring[(index + 1) % ring.length]);
    if (W.length < 15) continue;
    openArcade(out, W, {
      bottom: y + 0.012,
      top: y + 3.66,
      spring: y + 1.72,
      count: 5,
      openRatio: 0.31,
      depth: 0.67,
      steps: detail > 1 ? 6 : 3,
      shallow: detail === 1,
      slot: 'trim',
      color: C.trim,
    });
    fbox(out, 'trim', W, 0, W.length, y + 3.66, y + 3.96, -0.67, 0.085, C.trim);
    if (detail > 1) {
      for (let u = 0.28; u < W.length - 0.26; u += 0.65)
        fbox(out, 'metal', W, u - 0.033, u + 0.033, y + 3.96, y + 4.73, -0.028, 0.035, C.balcony);
      fbox(out, 'metal', W, 0.08, W.length - 0.08, y + 4.68, y + 4.76, -0.036, 0.044, C.balcony);
    }
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const p of site.parts) range(out, p, detail);
  for (const r of site.roofRanges) roof(out, r);
  court(out, detail);
  stairs(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
