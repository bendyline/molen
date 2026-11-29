import { readFileSync } from 'node:fs';
import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  moulding: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  glazing: { slot: 'door', localRef: 'shadowed-glazing', roughness: 0.58 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
};
const C = {
  stone: rgb('c5a779'),
  trim: rgb('d0b589'),
  metal: rgb('646863'),
  pane: rgb('44403a'),
  door: rgb('a0865e'),
  threshold: rgb('a89679'),
};
const F = facade(site.origin, site.axis);
const at = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const [U, V] = site.extent;
const rect = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
const Y = site.grade;

function stoneElevation(out, W, y0, spring, top, half, depth, detail, door) {
  openArcade(out, W, {
    count: 1,
    bottom: y0,
    top,
    spring,
    depth,
    openRatio: half / W.length,
    slot: 'stone',
    color: C.stone,
    steps: [6, 6, 10, 14][detail],
  });
  const center = W.length / 2;
  opening(out, W, center, y0, half * 2, spring + half - y0, {
    head: 'round',
    d: -depth + 0.011,
    glass: door ? C.door : C.pane,
    glassSlot: door ? 'timber' : 'glazing',
    frameSlot: 'moulding',
    frame: C.trim,
    frameWidth: door ? 0.13 : detail > 1 ? 0.06 : 0,
    frameDepth: 0.12,
    mullions: detail > 1 ? 1 : 0,
    sill: !door && detail > 1,
  });
  if (door) {
    opening(out, W, center, y0, half * 2 + 0.49, spring + half - y0 + 0.245, {
      head: 'round',
      d: -depth + 0.011,
      glass: C.door,
      glassSlot: 'timber',
      frameSlot: 'moulding',
      frame: C.trim,
      frameWidth: 0.11,
      frameDepth: depth + 0.15,
      sill: false,
    });
    fbox(
      out,
      'glazing',
      W,
      center - 0.11,
      center + 0.11,
      top - 3.41,
      top - 1.75,
      -0.035,
      0.017,
      C.pane,
    );
    fbox(
      out,
      'glazing',
      W,
      center - 0.57,
      center + 0.57,
      top - 2.83,
      top - 2.59,
      -0.028,
      0.027,
      C.pane,
    );
  }
}

function nave(out, detail) {
  extrude(out, 'stone', site.outline, site.foundation, Y + 0.39, C.threshold);
  const body = rect(U[0], -5.83, U[1], 5.83);
  const wings = [
    [U[0], -4.69],
    [2.02, U[1]],
  ];
  for (const [lo, hi] of wings) {
    const wing = rect(lo, -5.83, hi, 5.83);
    extrude(out, 'stone', wing, Y + 0.39, Y + 9.49, C.stone);
    ribbon(out, 'moulding', wing, Y + 9.32, Y + 9.62, C.trim, { offset: 0.035, inset: 0 });
    gableRoof(out, 'roof', at(lo, 0), at(hi, 0), 11.66, Y + 9.58, Y + 12.03, C.metal, {
      overhang: 0.19,
      endSlot: 'stone',
      endColor: C.stone,
    });
    if (detail) {
      const ring = outwardRing(wing);
      for (const [i, a] of ring.entries()) {
        const W = wallFace(a, ring[(i + 1) % ring.length]);
        if (Math.abs(W.normal[0] * F.normal[0] + W.normal[1] * F.normal[1]) < 0.8) continue;
        for (const fraction of [0.29, 0.71])
          opening(out, W, W.length * fraction, Y + 3.01, 0.87, 3.75, {
            head: 'round',
            d: 0.033,
            glass: C.pane,
            glassSlot: 'glazing',
            frameSlot: 'moulding',
            frame: C.trim,
            frameWidth: 0.085,
            frameDepth: 0.12,
            mullions: 1,
          });
      }
    }
  }
  const transept = outwardRing(rect(-4.69, V[0], 2.02, V[1]));
  for (const [i, a] of transept.entries()) {
    const W = wallFace(a, transept[(i + 1) % 4]);
    const side = W.normal[0] * F.normal[0] + W.normal[1] * F.normal[1];
    if (Math.abs(side) > 0.8) {
      stoneElevation(
        out,
        W,
        Y + 0.39,
        Y + (side > 0 ? 4.75 : 6.51),
        Y + 12.43,
        side > 0 ? 1.07 : 0.61,
        side > 0 ? 0.72 : 0.28,
        detail,
        side > 0,
      );
      if (side > 0)
        for (let step = 0; step < 3; step++) {
          const u = W.length / 2;
          fbox(
            out,
            'moulding',
            W,
            u - 1.44,
            u + 1.44,
            Y - 0.23,
            Y + 0.13 + 0.13 * step,
            -0.12,
            0.84 - step * 0.26,
            C.threshold,
          );
        }
    } else fbox(out, 'stone', W, 0, W.length, Y + 0.39, Y + 12.43, -0.24, 0, C.stone);
  }
  ribbon(out, 'moulding', transept, Y + 12.2, Y + 12.46, C.trim, { offset: 0.041, inset: 0 });
  gableRoof(out, 'roof', at(-1.335, V[0]), at(-1.335, V[1]), 6.71, Y + 12.43, Y + 13.61, C.metal, {
    overhang: 0.21,
    endSlot: 'stone',
    endColor: C.stone,
  });
  if (detail > 1)
    ribbon(out, 'moulding', body, Y + 0.4, Y + 0.65, C.threshold, { offset: 0.03, inset: 0 });
}

function lantern(out, center, detail, bell) {
  const sides = bell ? 8 : 12;
  const r = bell ? 1.6 : 3.45,
    base = bell ? 9.46 : 12.39;
  const sill = bell ? 11.82 : 14.81,
    eave = bell ? 15.01 : 21.08;
  const peak = bell ? site.bell.height : site.dome.height;
  const ring = outwardRing(
    Array.from({ length: sides }, (_, i) => {
      const a = Math.atan2(F.along[1], F.along[0]) + ((i + 0.5) * Math.PI * 2) / sides;
      return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
    }),
  );
  extrude(out, 'stone', ring, Y + base, Y + (detail === 0 ? eave : sill), C.stone);
  ring.forEach((a, i) => {
    const W = wallFace(a, ring[(i + 1) % sides]);
    if (detail === 0) {
      opening(out, W, W.length / 2, Y + sill, W.length * 0.52, eave - sill - 0.76, {
        head: 'round',
        d: 0.025,
        glass: C.pane,
        glassSlot: 'glazing',
        frameWidth: 0,
        sill: false,
      });
    } else {
      stoneElevation(
        out,
        W,
        Y + sill,
        Y + eave - 1.12,
        Y + eave,
        W.length * (bell ? 0.29 : 0.275),
        bell ? 0.39 : 0.31,
        detail,
        false,
      );
    }
  });
  ribbon(out, 'moulding', ring, Y + eave - 0.23, Y + eave, C.trim, {
    offset: 0.027,
    inset: 0,
    minLength: 0.9,
  });
  const rotation = Math.atan2(F.along[1], F.along[0]) + Math.PI / sides;
  const cap = [
    [Y + eave + 0.07, r * 1.052],
    [Y + peak - 0.33, r * 0.12],
    [Y + peak - 0.19, 0.09],
  ];
  lathe(
    out,
    'roof',
    center,
    cap.map(([z, radius]) => [z, radius, radius]),
    sides,
    C.metal,
    { rotation },
  );
  lathe(
    out,
    'moulding',
    center,
    [
      [Y + peak - 0.28, 0.14, 0.14],
      [Y + peak, 0.056, 0.056],
    ],
    6,
    C.trim,
  );
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  nave(out, detail);
  lantern(out, site.dome.center, detail, false);
  lantern(out, site.bell.center, detail, true);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
