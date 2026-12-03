import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glazedLoft } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.56 },
  spandrel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.71 },
  terrace: { slot: 'roof', graph: 'concrete_panel', roughness: 0.95 },
  base: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  mast: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  pane: { slot: 'door', localRef: 'street-level-shadow', roughness: 0.61 },
};
const C = {
  blue: [rgb('547984'), rgb('5b8390'), rgb('517681')],
  gray: [rgb('43535d'), rgb('485d68')],
  metal: rgb('879ba1'),
  roof: rgb('7f8783'),
  stone: rgb('d2c3ad'),
  red: rgb('bc5049'),
  white: rgb('e0d8c9'),
};
const Y = site.grade,
  tower = site.tower;
const style = {
  slot: 'glass',
  frame: 'spandrel',
  colors: C.blue,
  bay: 1.91,
  floor: 3.71,
  frameColor: C.metal,
};

function podium(out, detail) {
  const top = Y + tower.podium.height;
  const ring = outwardRing(site.outline);
  extrude(out, 'base', ring, site.foundation, top, C.stone, {
    topSlot: 'terrace',
    topColor: C.roof,
  });
  if (!detail) return;
  for (const [i, a] of ring.entries()) {
    const W = wallFace(a, ring[(i + 1) % ring.length]);
    if (W.length < 2.89) continue;
    const n = Math.floor(W.length / 3.32),
      span = W.length / n;
    for (let k = 0; k < n; k++)
      opening(out, W, span * (k + 0.5), Y + 0.26, span * 0.69, 5.12, {
        d: 0.034,
        frameWidth: detail > 1 ? 0.12 : 0,
        glass: C.gray[0],
        glassSlot: 'pane',
        frameSlot: 'spandrel',
        frame: C.metal,
        frameDepth: 0.13,
        sill: false,
        mullions: detail > 1 ? 1 : 0,
      });
    fbox(out, 'spandrel', W, 0, W.length, top - 0.29, top + 0.16, -0.19, 0.21, C.metal);
  }
}

function shaft(out, detail) {
  const center = site.origin,
    top = Y + tower.carry.height,
    head = Y + tower.head.height;
  const ring = glazedLoft(
    out,
    tower.roundHull,
    center,
    [[Y + tower.podium.height - 0.08], [top]],
    style,
    detail,
  );
  extrude(out, 'terrace', ring, top - 0.16, top, C.roof);
  const crown = glazedLoft(out, tower.head.ring, center, [[top - 0.23], [head]], style, detail);
  extrude(out, 'terrace', crown, head - 0.14, head, C.roof);
  const wingCenter = tower.wing.reduce(
    (p, q) => p.map((x, i) => x + q[i] / tower.wing.length),
    [0, 0],
  );
  const wing = glazedLoft(
    out,
    tower.wing,
    wingCenter,
    [[Y + tower.podium.height - 0.11], [Y + tower.wingHeight]],
    { ...style, colors: C.gray, bay: 2.45, floor: 3.79 },
    detail,
  );
  extrude(out, 'terrace', wing, Y + tower.wingHeight - 0.22, Y + tower.wingHeight, C.roof);
}

function antenna(out, detail) {
  const center = tower.mast.center,
    base = Y + tower.head.height,
    peak = Y + tower.mast.height;
  const ends = [0, 0.087, 0.203, 0.315, 0.432, 0.541, 0.66, 0.774, 0.893, 1];
  for (let i = 1; i < ends.length; i++) {
    const a = ends[i - 1],
      b = ends[i],
      r = (t) => 0.94 - 0.67 * t;
    lathe(
      out,
      'mast',
      center,
      [
        [base + (peak - base) * a, r(a), r(a)],
        [base + (peak - base) * b, r(b), r(b)],
      ],
      detail > 1 ? 12 : 7,
      i % 2 ? C.white : C.red,
      { capTop: i === ends.length - 1 },
    );
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  podium(out, detail);
  shaft(out, detail);
  antenna(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
