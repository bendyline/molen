import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.92 },
  belfry: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  plinth: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.64 },
  wood: { slot: 'trim', graph: 'wood_weatherboard', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
};

const C = {
  wall: rgb('c3b294'),
  dressed: rgb('dad0b8'),
  belfry: rgb('9d9380'),
  plinth: rgb('aca18b'),
  roof: rgb('ac674e'),
  glass: rgb('53524b'),
  wood: rgb('715d47'),
  iron: rgb('5c6159'),
};
const g = site.grade;
const F = facade(site.origin, site.axis);
const y = (h) => g + h;
const P = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const rect = (a, b, c, d) =>
  [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ].map(([u, v]) => P(u, v));
const midpoint = ([x, z], [u, v]) => [(x + u) * 0.5, (z + v) * 0.5];
const at = ([x, z], h) => [x, h, z];

function roofing(out, ring, center, bottom, top, tint) {
  const r = outwardRing(ring);
  const c = at(center, top);
  for (let i = 0; i < r.length; i++)
    tri(out, 'roof', at(r[i], bottom), at(r[(i + 1) % r.length], bottom), c, tint);
}

function lowerHall(out, mesh, level) {
  extrude(mesh, 'plinth', site.hall, site.foundation, y(0.29), C.plinth);
  extrude(mesh, 'wall', site.hall, y(0.29), y(6.38), C.wall, { topSlot: 'roof', topColor: C.roof });
  const blocks = [
    {
      ring: rect(-14.66, -4.52, 12.25, 4.78),
      a: P(-14.66, 0.13),
      b: P(12.25, 0.13),
      width: 9.3,
      eave: 8.13,
      high: 10.25,
    },
    {
      ring: rect(-5.19, -8.49, 6.18, 0.05),
      a: P(0.495, 0.05),
      b: P(0.495, -8.49),
      width: 11.37,
      eave: 7.86,
      high: 10.02,
    },
    {
      ring: rect(-6.27, 0.08, 5.17, 8.49),
      a: P(-0.55, 0.08),
      b: P(-0.55, 8.49),
      width: 11.44,
      eave: 8.18,
      high: 10.1,
    },
  ];
  for (const p of blocks) {
    extrude(mesh, 'wall', p.ring, y(6.365), y(p.eave), C.wall, { top: true });
    gableRoof(out, 'roof', p.a, p.b, p.width, y(p.eave), y(p.high), C.roof, {
      overhang: 0.13,
      endSlot: 'wall',
      endColor: C.wall,
    });
  }
  roofing(out, site.apse, P(12.38, -0.28), y(6.39), y(8.34), C.roof);
  if (!level) return;
  const entranceFronts = site.porches.map(({ front }) => ({
    ...wallFace(...front),
    center: midpoint(...front),
  }));
  for (const W of courtyardWalls(site.hall)) {
    if (W.length < 2.74) continue;
    const entry = entranceFronts.flatMap((p) => {
      if (p.normal[0] * W.normal[0] + p.normal[1] * W.normal[1] < 0.94) return [];
      const [x, z] = p.center.map((v, i) => v - W.origin[i]);
      const depth = x * W.normal[0] + z * W.normal[1];
      const u = x * W.along[0] + z * W.along[1];
      return depth > 4.3 && depth < 8.2 && u > 1.27 && u < W.length - 1.27 ? [u] : [];
    })[0];
    if (entry !== undefined) {
      opening(out, W, entry, y(0.31), 1.89, 3.27, {
        head: 'round',
        glassSlot: 'wood',
        glass: C.wood,
        frame: C.dressed,
        frameSlot: 'dressed',
        frameWidth: level > 1 ? 0.16 : 0,
        sill: false,
      });
    }
    const n = Math.max(1, Math.round(W.length / 3.15));
    for (let i = 0; i < n; i++) {
      const u = (W.length * (i + 0.5)) / n;
      if (entry !== undefined && Math.abs(u - entry) < 1.62) continue;
      opening(out, W, u, y(2.15), 0.78, 2.25, {
        head: 'round',
        glass: C.glass,
        frame: C.dressed,
        frameSlot: 'dressed',
        frameWidth: level > 1 ? 0.12 : 0,
        mullions: level > 1 ? 1 : 0,
        transoms: level > 2 ? 2 : 0,
        mullionColor: C.iron,
      });
    }
  }
  if (level > 1) {
    for (const W of courtyardWalls(blocks[2].ring)) {
      if (W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] < 0.9) continue;
      for (const t of [0.32, 0.5, 0.68])
        opening(out, W, W.length * t, y(6.55), 0.56, 1.36, {
          head: 'round',
          glass: C.glass,
          frame: C.dressed,
          frameSlot: 'dressed',
          frameWidth: 0.07,
          mullionColor: C.iron,
          transoms: 2,
        });
    }
  }
}

function porch(out, mesh, p, detail) {
  const W = wallFace(...p.front);
  const L = W.length;
  const f = midpoint(...p.front);
  const b = f.map((v, i) => v - W.normal[i] * 5.78);
  extrude(mesh, 'plinth', p.ring, site.foundation, y(0.31), C.plinth);
  const [left, right, outerRight, outerLeft] = p.apron.outline;
  const [leftHeight, rightHeight] = p.apron.heights;
  quad4(
    out,
    'plinth',
    at(left, y(0.31)),
    at(outerLeft, leftHeight),
    at(outerRight, rightHeight),
    at(right, y(0.31)),
    C.plinth,
  );
  for (const [a, b, lowEdge, highEdge] of [
    [left, outerLeft, y(0.31), leftHeight],
    [outerRight, right, rightHeight, y(0.31)],
  ]) {
    const sill = Math.min(site.foundation, lowEdge - 0.12, highEdge - 0.12);
    quad4(out, 'plinth', at(a, sill), at(b, sill), at(b, highEdge), at(a, lowEdge), C.plinth);
  }
  for (const face of courtyardWalls(p.ring)) {
    const side = face.normal[0] * W.normal[0] + face.normal[1] * W.normal[1];
    if (Math.abs(side) > 0.7) continue;
    fbox(out, 'wall', face, 0, face.length, y(0.3), y(p.eave), -0.48, 0, C.wall);
  }
  for (const [start, end, spring] of [
    [0, 0.283, 2.81],
    [0.283, 0.717, 2.91],
    [0.717, 1, 2.81],
  ]) {
    openArcade(out, W, {
      count: 1,
      start: start * L,
      end: end * L,
      bottom: y(0.31),
      top: y(p.eave),
      spring: y(spring),
      depth: 0.58,
      slot: 'wall',
      color: C.dressed,
      steps: [3, 5, 8, 10][detail],
      openRatio: 0.444,
      shallow: detail === 0,
    });
  }
  gableRoof(out, 'roof', f, b, L, y(p.eave), y(p.eave + p.rise), C.roof, {
    overhang: 0.16,
    endSlot: 'wall',
    endColor: C.dressed,
  });
  if (!detail) return;
  const low = y(p.eave),
    high = y(p.eave + p.rise);
  const edge = (u, h) => W.P(u, h, 0.111);
  beam(out, 'dressed', edge(0.08, low + 0.05), edge(L * 0.5, high - 0.025), 0.14, 0.17, C.dressed);
  beam(
    out,
    'dressed',
    edge(L * 0.5, high - 0.025),
    edge(L - 0.08, low + 0.05),
    0.14,
    0.17,
    C.dressed,
  );
  fbox(out, 'dressed', W, 0.03, L - 0.03, low - 0.16, low - 0.022, -0.023, 0.14, C.dressed);
  if (detail > 1) {
    const pts = Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return W.P(L * 0.5 + Math.cos(a) * 0.45, low + 0.67 + Math.sin(a) * 0.45, 0.055);
    });
    fan(out, 'iron', pts, C.glass);
    for (let i = 0; i < pts.length; i++)
      beam(out, 'dressed', pts[i], pts[(i + 1) % pts.length], 0.1, 0.08, C.dressed);
  }
}

function drum(out, mesh, detail) {
  const d = site.domedHall;
  const ring = Array.from({ length: d.sides }, (_, i) => {
    const a = ((i + 0.5) * Math.PI * 2) / d.sides;
    return d.center.map(
      (v, j) => v + d.radius * (Math.cos(a) * F.along[j] + Math.sin(a) * F.normal[j]),
    );
  });
  extrude(mesh, 'wall', ring, y(d.drumBase), y(d.drumTop), C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const eaves = ring.map((p) => p.map((x, i) => d.center[i] + (x - d.center[i]) * 1.057));
  const upper = eaves.map((p) => p.map((x, i) => d.center[i] + (x - d.center[i]) * 0.414));
  const collar = y(d.roof - 1.61);
  const outline = outwardRing(eaves),
    roofRing = outwardRing(upper);
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    quad4(
      out,
      'roof',
      at(outline[i], y(d.drumTop)),
      at(outline[j], y(d.drumTop)),
      at(roofRing[j], collar),
      at(roofRing[i], collar),
      C.roof,
    );
  }
  roofing(out, roofRing, d.center, collar, y(d.roof), C.roof);
  if (!detail) return;
  for (const W of courtyardWalls(ring)) {
    opening(out, W, W.length * 0.5, y(d.drumBase + 0.66), 0.76, 2.95, {
      head: 'round',
      glass: C.glass,
      frame: C.dressed,
      frameSlot: 'dressed',
      frameWidth: detail > 1 ? 0.115 : 0,
      mullions: detail > 1 ? 1 : 0,
      transoms: detail > 1 ? 3 : 0,
      mullionColor: C.iron,
    });
    if (detail > 1)
      fbox(
        out,
        'dressed',
        W,
        0,
        W.length,
        y(d.drumTop - 0.29),
        y(d.drumTop - 0.05),
        -0.023,
        0.073,
        C.dressed,
      );
  }
  lathe(
    out,
    'iron',
    d.center,
    [
      [y(d.roof - 0.02), 0.18, 0.18],
      [y(d.roof + 0.31), 0.12, 0.12],
      [y(d.roof + 0.73), 0, 0],
    ],
    8,
    C.iron,
  );
}

function bellTower(out, mesh, detail) {
  const t = site.tower,
    atY = (h) => t.grade + h;
  const ring = outwardRing(t.ring);
  extrude(mesh, 'plinth', ring, t.foundation, atY(0.27), C.plinth);
  extrude(mesh, 'belfry', ring, atY(0.27), atY(t.body), C.belfry, {
    topSlot: 'plinth',
    topColor: C.plinth,
  });
  const brim = ring.map((p) => p.map((u, i) => t.center[i] + (u - t.center[i]) * 1.067));
  extrude(mesh, 'dressed', brim, atY(t.eave - 0.16), atY(t.eave + 0.18), C.dressed, {
    bottom: true,
  });
  roofing(out, brim, t.center, atY(t.eave + 0.18), atY(t.peak), C.roof);
  for (const [i, W] of courtyardWalls(ring).entries()) {
    openArcade(out, W, {
      count: 1,
      bottom: atY(t.body),
      top: atY(t.eave - 0.16),
      spring: atY(16.82),
      depth: 0.73,
      slot: 'belfry',
      color: C.belfry,
      steps: [3, 5, 9, 11][detail],
      openRatio: 0.298,
      shallow: detail === 0,
    });
    if (!detail) continue;
    fbox(out, 'dressed', W, 0, W.length, atY(13.83), atY(14.19), -0.027, 0.11, C.dressed);
    opening(out, W, W.length * 0.5, atY(6.33), 0.48, 1.21, {
      head: 'round',
      glass: C.glass,
      frame: C.dressed,
      frameSlot: 'dressed',
      frameWidth: detail > 1 ? 0.09 : 0,
      sill: false,
    });
    const entrance = W.normal[0] * site.axis[0] + W.normal[1] * site.axis[1] > 0.64;
    opening(out, W, W.length * 0.46, atY(entrance ? 3.77 : 9.98), 0.77, 1.57, {
      head: 'round',
      glass: entrance ? C.wood : C.glass,
      glassSlot: entrance ? 'wood' : 'glass',
      frame: C.dressed,
      frameSlot: 'dressed',
      frameWidth: detail > 1 ? 0.13 : 0,
      sill: false,
    });
    if (detail < 2 || !entrance) continue;
    const u = W.length * 0.46;
    const steps = detail === 2 ? 11 : 15;
    for (let j = 0; j < steps; j++) {
      const d = (4.5 * j) / steps;
      fbox(
        out,
        'wood',
        W,
        u - 0.63,
        u + 0.63,
        atY(3.77 - d * 0.824 - 0.17),
        atY(3.77 - d * 0.824),
        d,
        d + 4.5 / steps + 0.08,
        C.wood,
      );
    }
    for (const k of [-0.58, 0.58]) {
      beam(
        out,
        'wood',
        W.P(u + k, atY(3.64), 0.03),
        W.P(u + k, atY(-0.031), 4.51),
        0.14,
        0.19,
        C.wood,
      );
      beam(
        out,
        'iron',
        W.P(u + k, atY(4.61), 0.05),
        W.P(u + k, atY(0.914), 4.47),
        0.044,
        0.053,
        C.iron,
      );
      for (let j = 0; j <= 4; j++) {
        const d = 1.1 * j + 0.062;
        beam(
          out,
          'iron',
          W.P(u + k, atY(3.77 - d * 0.824), d),
          W.P(u + k, atY(4.61 - d * 0.824), d),
          0.041,
          0.041,
          C.iron,
        );
      }
    }
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  lowerHall(out, mesh, detail);
  for (const p of site.porches) porch(out, mesh, p, detail);
  drum(out, mesh, detail);
  bellTower(out, mesh, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
