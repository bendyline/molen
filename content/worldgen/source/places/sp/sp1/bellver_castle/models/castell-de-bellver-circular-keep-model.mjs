import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  dress: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.94 },
  shade: { slot: 'door', localRef: 'castle-opening-shadow', roughness: 0.9 },
};
const C = {
  wall: rgb('c4b091'),
  ashlar: rgb('d3c0a4'),
  terrace: rgb('bab4a1'),
  moat: rgb('b3a58d'),
  dark: rgb('655444'),
  wood: rgb('88725b'),
};
const Y = site.grade;
const { core, moatFloor } = site;
const xz = ([x, , z]) => [x, z];
const outer = outwardRing(core.outerRing);
const gateEnd = site.bridges[0].path.reduce((a, b) =>
  distance(core.center, a) < distance(core.center, b) ? a : b,
);

function distance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

const wallFaces = outer.map((a, i) => wallFace(a, outer[(i + 1) % outer.length]));
const localU = (F) =>
  F.along[0] * (gateEnd[0] - F.origin[0]) + F.along[1] * (gateEnd[1] - F.origin[1]);
const gateWall = wallFaces.slice().sort((a, b) => {
  const near = (W) => xz(W.P(Math.max(0, Math.min(W.length, localU(W))), 0));
  return distance(gateEnd, near(a)) - distance(gateEnd, near(b));
})[0];

function outside(out, detail) {
  const roof = Y + core.roof;
  for (const W of wallFaces) {
    const span = W === gateWall ? Math.min(3.92, W.length) : 0;
    if (span > 2.36) {
      const at = Math.min(W.length - span * 0.5, Math.max(span * 0.5, localU(W)));
      const a = at - span / 2,
        b = at + span / 2;
      if (a > 0.01) fbox(out, 'stone', W, 0, a, moatFloor, roof, -1.37, 0, C.wall);
      if (b < W.length - 0.01)
        fbox(out, 'stone', W, b, W.length, moatFloor, roof, -1.37, 0, C.wall);
      fbox(out, 'stone', W, a, b, moatFloor, Y + 0.37, -1.46, 0, C.wall);
      openArcade(out, W, {
        count: 1,
        start: a,
        end: b,
        depth: 1.39,
        bottom: Y + 0.37,
        top: roof,
        spring: Y + 2.17,
        openRatio: 0.39,
        slot: 'stone',
        color: C.wall,
        steps: detail > 1 ? 12 : 6,
      });
    } else {
      fbox(out, 'stone', W, 0, W.length, moatFloor, roof, -1.37, 0, C.wall);
      if (detail && W.length > 3.32)
        opening(out, W, W.length * 0.5, Y + 3.52, 0.34, 1.42, {
          head: 'round',
          d: 0.025,
          glassSlot: 'shade',
          frameSlot: 'dress',
          frameWidth: detail > 1 ? 0.06 : 0,
          frame: C.ashlar,
          glass: C.dark,
          sill: false,
        });
    }
    if (detail) fbox(out, 'dress', W, 0, W.length, roof - 0.18, roof + 0.26, -0.62, 0.15, C.ashlar);
  }
  extrude(out, 'paving', outer, roof - 0.19, roof, C.terrace, { holes: [core.court] });
}

function upperArch(out, W, detail) {
  const bay = W.length,
    half = bay * 0.41,
    u = bay / 2;
  const base = Y + 4.12,
    spring = Y + 5.8,
    top = Y + 7.91,
    depth = 0.31;
  for (const [a, b] of [
    [0, u - half],
    [u + half, W.length],
  ]) {
    if (detail > 1) fbox(out, 'dress', W, a, b, base, top, -depth, 0, C.ashlar);
    else quad4(out, 'dress', W.P(a, base), W.P(b, base), W.P(b, top), W.P(a, top), C.ashlar);
  }
  const r = pointedArch(half, 1.91, detail >= 3 ? 6 : 3);
  for (let j = 1; j < r.length; j++) {
    const [x, h] = r[j - 1],
      [v, k] = r[j];
    const a = W.P(u + x, spring + h),
      b = W.P(u + v, spring + k);
    quad4(out, 'dress', a, b, W.P(u + v, top), W.P(u + x, top), C.ashlar);
    if (detail > 1)
      quad4(
        out,
        'dress',
        W.P(u + x, spring + h, -depth),
        W.P(u + v, spring + k, -depth),
        b,
        a,
        C.ashlar,
      );
  }
  if (detail > 1)
    fbox(out, 'dress', W, 0, W.length, top - 0.18, top + 0.059, -0.55, 0.04, C.ashlar);
}

function courtyard(out, detail) {
  const court = outwardRing(core.court).reverse();
  const scale = 1.18;
  const galleryBack = court.map((p) =>
    p.map((x, i) => core.center[i] + (x - core.center[i]) * scale),
  );
  const roof = Y + core.roof;
  extrude(out, 'paving', galleryBack, Y + 0.08, Y + 0.38, C.terrace);
  for (const [i, p] of galleryBack.entries()) {
    const W = wallFace(p, galleryBack[(i + 1) % galleryBack.length]);
    fbox(out, 'stone', W, 0, W.length, Y + 0.39, roof - 0.11, -0.34, 0, C.wall);
    if (detail > 1)
      for (const height of [Y + 0.39, Y + 4.28])
        opening(out, W, W.length * 0.5, height, 0.92, 2.27, {
          head: 'round',
          d: 0.024,
          glassSlot: 'shade',
          frameSlot: 'dress',
          frameWidth: 0.047,
          frame: C.ashlar,
          glass: C.dark,
          sill: false,
        });
  }
  const y = Y + 4.06;
  extrude(out, 'paving', galleryBack, y - 0.24, y, C.terrace, { holes: [court] });
  for (const [i, p] of court.entries()) {
    const W = wallFace(p, court[(i + 1) % court.length]);
    if (W.length < 0.61) continue;
    openArcade(out, W, {
      count: 1,
      depth: 0.44,
      openRatio: Math.min(0.403, 1.42 / W.length),
      bottom: Y + 0.38,
      top: y,
      spring: Y + 2.44,
      slot: 'stone',
      color: C.wall,
      steps: detail > 1 ? 9 : 5,
      shallow: detail === 1,
    });
    upperArch(out, W, detail);
  }
  const r = 1.05;
  lathe(
    out,
    'dress',
    core.center,
    [
      [Y + 0.38, r, r],
      [Y + 1.22, r, r],
      [Y + 1.34, 0.92, 0.92],
    ],
    detail > 1 ? 20 : 10,
    C.ashlar,
  );
}

function turret(out, item, detail, detached) {
  const top = Y + item.height,
    r = item.radius;
  if (detail === 0) {
    extrude(out, 'stone', item.ring, moatFloor - 0.08, top, C.wall, {
      topSlot: 'dress',
      topColor: C.ashlar,
    });
    return;
  }
  extrude(out, 'stone', item.ring, moatFloor - 0.08, top - 1.22, C.wall);
  const y = top - 1.22,
    sides = detail > 1 ? 26 : 15;
  lathe(
    out,
    'dress',
    item.center,
    [
      [y - 0.51, r * 0.91, r * 0.91],
      [y - 0.16, r * 1.014, r * 1.014],
      [y + 0.28, r * 1.014, r * 1.014],
    ],
    sides,
    C.ashlar,
  );
  const count = detached ? 17 : 10;
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count,
      normal = [Math.cos(a), Math.sin(a)];
    const W = facade(item.center, [normal[1], -normal[0]]),
      half = (r * Math.PI * 0.58) / count;
    fbox(out, 'dress', W, -half, half, y + 0.25, top, r * 0.79, r * 1.024, C.ashlar);
    if (detail === 3)
      fbox(
        out,
        'stone',
        W,
        -half * 0.82,
        half * 0.82,
        y - 0.71,
        y - 0.1,
        r * 0.799,
        r * 0.987,
        C.wall,
      );
  }
}

function bridge(out, item, detail) {
  const { height, path, width, way } = item;
  const W = wallFace(path[0], path[1]),
    timber = way === 55170710,
    half = width / 2;
  const slot = timber ? 'timber' : 'paving',
    shade = timber ? C.wood : C.terrace;
  fbox(out, slot, W, 0, W.length, height - 0.24, height, -half, half, shade);
  if (detail)
    for (const sign of [-1, 1]) {
      const d = sign * (half - 0.07);
      fbox(out, slot, W, 0, W.length, height + 0.83, height + 0.93, d - 0.052, d + 0.052, shade);
      for (const u of [0.05, W.length * 0.38, W.length * 0.71, W.length - 0.05])
        fbox(
          out,
          slot,
          W,
          u - 0.052,
          u + 0.052,
          height - 0.018,
          height + 0.87,
          d - 0.048,
          d + 0.048,
          shade,
        );
    }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'stone', site.outline, site.foundation, Y + 0.02, C.wall, {
    holes: [site.moat],
    topSlot: 'paving',
    topColor: C.moat,
  });
  extrude(out, 'paving', site.moat, moatFloor - 0.31, moatFloor, C.moat);
  if (detail) {
    outside(out, detail);
    courtyard(out, detail);
  } else
    extrude(out, 'stone', core.outerRing, moatFloor, Y + core.roof, C.wall, {
      holes: [core.court],
      topSlot: 'paving',
      topColor: C.terrace,
    });
  for (const [i, tower] of site.towers.entries()) turret(out, tower, detail, i === 3);
  for (const link of site.bridges) bridge(out, link, detail);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
