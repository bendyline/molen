import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  exterior: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.61 },
};
const C = {
  exterior: rgb('d8cfb7'),
  stone: rgb('b3a38b'),
  trim: rgb('e1d6bd'),
  roof: rgb('727a76'),
  glass: rgb('64716f'),
};
const g = site.grade;
const y = (h) => g + h;
const [[a, b], [c, d]] = site.span;
const F = facade(site.origin, site.axis);
const at = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const rect = (u, v, x, z) => [at(u, v), at(x, v), at(x, z), at(u, z)];

function balconies(out, detail) {
  const n = detail === 0 ? 6 : 8;
  for (const v of [c + 0.61, d - 0.61]) {
    for (let j = 0; j <= n; j++) {
      const u = a + 1.8 + (j * (b - a - 3.6)) / n;
      for (const low of [1.67, 7.11]) {
        const top = low + 4.61;
        const base = rect(u - 0.22, v - 0.22, u + 0.22, v + 0.22);
        extrude(out, 'trim', base, y(low - 0.15), y(top), C.trim);
        if (detail)
          fbox(
            out,
            'trim',
            F,
            u - 0.32,
            u + 0.32,
            y(top - 0.14),
            y(top + 0.16),
            v - 0.33,
            v + 0.32,
            C.trim,
          );
      }
    }
    for (const h of [1.61, 7.05, 12.38]) {
      const rail = rect(a + 1.02, v - 0.19, b - 1.02, v + 0.22);
      extrude(out, 'trim', rail, y(h), y(h + 0.32), C.trim);
      if (detail && h > 5) {
        const pitch = detail === 1 ? 1.37 : 0.67;
        fbox(
          out,
          'trim',
          F,
          a + 1.03,
          b - 1.03,
          y(h + 0.77),
          y(h + 0.91),
          v - 0.17,
          v + 0.17,
          C.trim,
        );
        for (let u = a + 1.2; u < b - 1.2; u += pitch)
          fbox(
            out,
            'trim',
            F,
            u - 0.07,
            u + 0.07,
            y(h + 0.3),
            y(h + 0.81),
            v - 0.085,
            v + 0.07,
            C.trim,
          );
      }
    }
  }
}

function towers(out, detail) {
  const mid = (a + b) * 0.5;
  const s = (u, v, w) => rect(u - w, v - w, u + w, v + w);
  const towers = [
    [mid, d - 3.18, 3.1, 23],
    [a + 3.15, d - 3.3, 2.7, 18.6],
    [b - 3.18, d - 3.28, 2.7, 18.6],
    [a + 3.17, c + 3.33, 2.5, 17.96],
    [b - 3.18, c + 3.33, 2.5, 17.96],
  ];
  for (const [u, v, w, height] of towers) {
    const top = height - 1.28;
    extrude(out, 'exterior', s(u, v, w), y(9.47), y(top), C.exterior);
    extrude(out, 'trim', s(u, v, w + 0.12), y(top - 0.63), y(top - 0.14), C.trim);
    const roof = [
      [top - 0.19, w * 1.14],
      [height - 0.75, w * 0.83],
      [height, w * 0.64],
    ];
    lathe(
      out,
      'roof',
      at(u, v),
      roof.map(([y0, r]) => [y(y0), r, r]),
      4,
      C.roof,
      { capBottom: true, rotation: Math.atan2(site.axis[1], site.axis[0]) + Math.PI / 4 },
    );
    if (detail < 2) continue;
    for (const [i, p] of outwardRing(s(u, v, w)).entries()) {
      const ring = outwardRing(s(u, v, w)),
        W = wallFace(p, ring[(i + 1) % ring.length]);
      opening(out, W, W.length * 0.5, y(top - 4.18), 1.18, 2.69, {
        d: 0.021,
        glassSlot: 'glass',
        glass: C.glass,
        frameSlot: 'trim',
        frame: C.trim,
        frameWidth: 0.17,
        frameDepth: 0.11,
        sill: true,
      });
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'stone', site.outline, site.foundation, y(1.65), C.stone);
  for (const [ring, ...holes] of site.sections) {
    const core = outwardRing(ring);
    extrude(out, 'exterior', core, y(1.62), y(12.84), C.exterior, {
      holes,
      topSlot: 'roof',
      topColor: C.roof,
    });
    if (detail < 2) continue;
    for (const [i, p] of core.entries()) {
      const W = wallFace(p, core[(i + 1) % core.length]);
      if (W.length < 2) continue;
      const n = Math.max(1, Math.round(W.length / 4.43));
      for (let j = 0; j < n; j++)
        for (const h of [2.41, 7.92])
          opening(out, W, ((j + 0.5) * W.length) / n, y(h), 1.4, 2.93, {
            d: 0.032,
            glassSlot: 'glass',
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.trim,
            frameWidth: 0.13,
            frameDepth: 0.08,
          });
    }
  }
  extrude(out, 'trim', site.outline, y(6.89), y(7.12), C.trim);
  extrude(out, 'exterior', site.outline, y(12.43), y(13.03), C.exterior, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  balconies(out, detail);
  towers(out, detail);
  const mid = (a + b) * 0.5,
    n = detail ? 10 : 6;
  for (let j = 0; j < n; j++) {
    const v = d + j * 0.285;
    extrude(
      out,
      'stone',
      rect(mid - 3.03, v, mid + 3.03, v + 0.285),
      y(-0.1),
      y((1.65 * (n - j)) / n),
      C.stone,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
