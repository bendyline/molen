import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['roof', 'carved'];

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  carved: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.97 },
  patio: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  wood: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.9 },
  shadow: { slot: 'door', localRef: 'deep-window-and-loggia-shadow', roughness: 0.61 },
};
const C = {
  stone: rgb('cbb48e'),
  trim: rgb('dfc5a1'),
  roof: rgb('b8a78a'),
  wood: rgb('435d4c'),
  shade: rgb('48463d'),
  water: rgb('829789'),
};
const Y = site.grade,
  F = facade(site.origin, site.axis);
const lengths = site.width * 0.5;
const openings = [-lengths * 0.351, lengths * 0.339];

function projectingBalcony(out, F, low, high, y, detail) {
  const h = 2.49;
  fbox(out, 'carved', F, low - 0.2, high + 0.2, y - 0.51, y + 0.02, 0.01, 1.69, C.trim, {
    bottom: true,
  });
  fbox(out, 'wood', F, low, high, y, y + h, -0.027, 1.69, C.wood);
  fbox(out, 'wood', F, low - 0.09, high + 0.09, y + h - 0.13, y + h + 0.1, -0.04, 1.83, C.wood);
  const n = Math.max(4, Math.round((high - low) / 1.61));
  for (let i = 0; i < n; i++) {
    const u = low + ((i + 0.5) * (high - low)) / n;
    opening(out, F, u, y + 0.68, ((high - low) / n) * 0.76, 1.44, {
      d: 1.721,
      glassSlot: 'shadow',
      glass: C.shade,
      frameSlot: 'wood',
      frame: C.wood,
      frameWidth: detail > 1 ? 0.074 : 0,
      frameDepth: 0.11,
      sill: false,
      mullions: detail > 1 ? 1 : 0,
    });
    if (detail > 1)
      fbox(out, 'carved', F, u - 0.099, u + 0.099, y - 0.95, y - 0.4, 0.08, 1.29, C.trim);
  }
}

function squareFront(out, detail) {
  const eave = Y + site.windows.top,
    width = site.width;
  const W = { ...F, length: width };
  const rise = 2.13,
    top = Y + 7.09;
  const halfSpan = 2.03;
  let left = -lengths;
  for (const u of openings) {
    const right = u - halfSpan - 0.24;
    fbox(out, 'stone', W, left, right, Y + 0.18, top, -1.04, 0, C.stone);
    openArcade(out, W, {
      count: 1,
      start: right,
      end: u + halfSpan + 0.24,
      bottom: Y + 0.18,
      top,
      spring: Y + 3.47,
      openRatio: 0.417,
      depth: 1.11,
      steps: [7, 7, 11, 15][detail],
      slot: 'stone',
      color: C.stone,
    });
    const half = (halfSpan + 0.24) * 0.834;
    opening(out, W, u, Y + 0.18, half * 2, 3.29 + half, {
      head: 'round',
      rise,
      d: -2.13,
      glassSlot: 'wood',
      glass: C.wood,
      frameSlot: 'carved',
      frameWidth: detail > 1 ? 0.145 : 0,
      frame: C.trim,
      frameDepth: 0.15,
      sill: false,
    });
    for (const s of [-1, 1]) {
      const x = u + s * (half + 0.16);
      fbox(out, 'carved', W, x - 0.31, x + 0.31, Y + 0.25, Y + 5.79, -0.095, 0.24, C.trim);
      if (detail > 1)
        for (let j = 1; j < 8; j++) {
          const h = Y + 0.27 + j * 0.61;
          fbox(out, 'carved', W, x - 0.39, x + 0.39, h, h + 0.2, -0.041, 0.31, C.trim);
        }
    }
    left = u + halfSpan + 0.24;
  }
  fbox(out, 'stone', W, left, lengths, Y + 0.18, top, -1.04, 0, C.stone);
  fbox(out, 'stone', W, -lengths, lengths, top, eave, -0.89, 0, C.stone);
  for (const y of [Y + 6.94, Y + 13.21, eave - 0.18]) {
    fbox(
      out,
      'carved',
      W,
      -lengths - 0.09,
      lengths + 0.09,
      y - 0.17,
      y + 0.18,
      -0.36,
      0.22,
      C.trim,
    );
  }
  for (let j = 0; j < 17; j++) {
    const u = width * ((j + 0.5) / 17 - 0.5);
    opening(out, W, u, Y + 7.41, 1.62, 3.38, {
      d: 0.027,
      glassSlot: 'wood',
      glass: C.wood,
      frameSlot: 'carved',
      frameWidth: detail > 1 ? 0.127 : 0,
      frameDepth: 0.16,
      frame: C.trim,
      sill: detail > 1,
      mullions: detail > 1 ? 1 : 0,
    });
    if (openings.every((x) => Math.abs(u - x) > halfSpan + 0.4))
      opening(out, W, u, Y + 2.07, 1.25, 1.87, {
        d: 0.025,
        glassSlot: 'shadow',
        glass: C.shade,
        frameSlot: 'carved',
        frameWidth: detail > 1 ? 0.092 : 0,
        frameDepth: 0.11,
        frame: C.trim,
        sill: detail > 1,
      });
  }
  const run = width * 0.178;
  projectingBalcony(out, W, -lengths + 0.36, -lengths + 0.36 + run, Y + 7.18, detail);
  projectingBalcony(out, W, lengths - 0.36 - run, lengths - 0.36, Y + 7.18, detail);
  if (detail > 1)
    for (let i = 0; i < Math.floor(width / 1.51); i++) {
      const u = -lengths + 0.69 + i * 1.51;
      fbox(out, 'carved', W, u - 0.09, u + 0.09, eave - 0.02, eave + 0.79, -0.18, 0.14, C.trim);
    }
  fbox(out, 'carved', W, -lengths, lengths, eave + 0.75, eave + 0.88, -0.31, 0.2, C.trim);
}

function sideWalls(out, ring, detail, courtyard) {
  const top = Y + site.windows.top;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      W = wallFace(a, b);
    const fromSquare = (p) =>
      Math.abs((p[0] - site.origin[0]) * F.normal[0] + (p[1] - site.origin[1]) * F.normal[1]) <
      0.75;
    if (W.length < 0.14 || (!courtyard && fromSquare(a) && fromSquare(b))) continue;
    if (courtyard && W.length > 8.02) {
      const count = Math.max(2, Math.floor(W.length / 4.78)),
        cap = Y + 6.43;
      openArcade(out, W, {
        count,
        bottom: Y + 0.11,
        top: cap,
        spring: Y + 3.74,
        openRatio: 0.39,
        depth: 1.04,
        steps: [5, 5, 8, 12][detail],
        slot: 'stone',
        color: C.stone,
      });
      fbox(out, 'stone', W, 0, W.length, cap, top, -1.03, 0, C.stone);
    } else fbox(out, 'stone', W, 0, W.length, Y + 0.11, top, -1.03, 0, C.stone);
    if (detail > 1) {
      const n = Math.floor(W.length / 5.42);
      for (let j = 0; j < n; j++)
        opening(out, W, (W.length * (j + 0.5)) / n, Y + 8.47, 1.32, 2.51, {
          d: 0.03,
          glassSlot: 'wood',
          glass: C.wood,
          frameSlot: 'carved',
          frameWidth: 0.096,
          frame: C.trim,
          frameDepth: 0.125,
          sill: true,
          mullions: 1,
        });
    }
  }
}

function courtDetails(out, detail) {
  const { ring, grade, center } = site.courts[0];
  const r = outwardRing(ring).reverse();
  const edge = r
    .map((a, i) => wallFace(a, r[(i + 1) % r.length]))
    .sort((a, b) => b.length - a.length)[0];
  const x = edge.length * 0.62,
    y = Y + site.windows.top;
  fbox(out, 'stone', edge, x - 2.71, x + 2.71, y - 0.26, y + 5.21, -2.72, -0.17, C.stone);
  fbox(out, 'carved', edge, x - 2.89, x + 2.89, y + 4.91, y + 5.33, -2.82, -0.06, C.trim);
  const clock = (radius, d, tint, slot) =>
    fan(
      out,
      slot,
      Array.from({ length: detail > 1 ? 18 : 10 }, (_, i) => {
        const n = detail > 1 ? 18 : 10,
          a = (i * Math.PI * 2) / n;
        return edge.P(x + radius * Math.cos(a), y + 2.46 + radius * Math.sin(a), d);
      }),
      tint,
    );
  clock(0.86, -0.15, C.trim, 'carved');
  clock(0.71, -0.117, rgb('e1d7be'), 'carved');
  fbox(out, 'wood', edge, x - 0.053, x + 0.053, y + 2.42, y + 3.08, -0.11, -0.094, C.shade);
  fbox(out, 'wood', edge, x - 0.48, x + 0.044, y + 2.41, y + 2.49, -0.087, -0.07, C.shade);
  const floor = grade + 0.08;
  lathe(
    out,
    'patio',
    center,
    [
      [floor - 0.17, 2.16, 2.16],
      [floor + 0.39, 2.16, 2.16],
      [floor + 0.54, 1.92, 1.92],
      [floor + 0.54, 1.72, 1.72],
      [floor + 0.34, 1.68, 1.68],
    ],
    detail > 1 ? 26 : 14,
    C.trim,
    { capTop: false },
  );
  lathe(
    out,
    'patio',
    center,
    [
      [floor + 0.27, 1.67, 1.67],
      [floor + 0.36, 1.67, 1.67],
    ],
    detail > 1 ? 26 : 14,
    C.water,
  );
}

function build(output, detail) {
  const out = withFootprintCaps(output),
    ring = outwardRing(site.outline);
  const holes = site.courts.map((p) => outwardRing(p.ring).reverse()),
    top = Y + site.windows.top;
  for (const c of site.courts)
    extrude(out, 'patio', c.ring, c.grade - 0.6, c.grade + 0.067, C.roof);
  if (!detail) {
    extrude(out, 'stone', ring, site.foundation, top, C.stone, {
      holes,
      topSlot: 'roof',
      topColor: C.roof,
    });
    for (const center of [-lengths * 0.824, lengths * 0.824])
      fbox(
        out,
        'wood',
        F,
        center - lengths * 0.157,
        center + lengths * 0.157,
        Y + 7.1,
        Y + 9.58,
        -0.012,
        1.25,
        C.wood,
      );
    return;
  }
  extrude(out, 'stone', ring, site.foundation, Y + 0.18, C.stone, { holes, top: false });
  sideWalls(out, ring, detail, false);
  for (const hole of holes) sideWalls(out, hole, detail, true);
  extrude(out, 'roof', ring, top - 0.15, top, C.roof, { holes });
  squareFront(out, detail);
  courtDetails(out, detail);
}
export const buildSkyline = layered((out) => build(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => build(out, 1), { over: LAYERS });
export const buildStreet = layered((out) => build(out, 2), { over: LAYERS });
export const buildCloseup = layered((out) => build(out, 3), { over: LAYERS });
export const buildMaster = buildCloseup;
