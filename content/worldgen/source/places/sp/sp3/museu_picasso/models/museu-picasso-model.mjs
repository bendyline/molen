import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.86 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.76 },
};
const stone = ['ab9e84', 'b7ad97', 'ad9f86', 'b2a287', 'baae95'].map(rgb);
const roof = ['a3846c', 'a0836e', 'a9866d', 'af9e88', 'a78d75'].map(rgb);
const trim = rgb('bfb199'),
  glass = rgb('5d564d'),
  pane = rgb('71675a');
const iron = rgb('4b4b46'),
  wood = rgb('614f44'),
  paving = rgb('a8a49c');
const inside = ([x, z], poly) =>
  poly.reduce((hit, [a, b], i) => {
    const [u, v] = poly[(i + 1) % poly.length];
    return b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a ? !hit : hit;
  }, false);
const xz = ([x, , z]) => [x, z];
const extent = (zones, p, h) =>
  zones.find((o) => inside(p, o.polygons[0]) && !o.polygons.slice(1).some((r) => inside(p, r)))
    ?.height ?? h;

function balcony(out, W, G, u, level, width, d) {
  const half = width / 2,
    h = G + level - 0.12;
  fbox(out, 'trim', W, u - half, u + half, h - 0.16, h, -0.04, 0.68, trim);
  for (const x of [u - half * 0.71, u + half * 0.71])
    fbox(out, 'trim', W, x - 0.1, x + 0.1, h - 0.45, h - 0.07, 0.04, 0.47, trim);
  fbox(out, 'iron', W, u - half, u + half, h + 0.79, h + 0.84, 0.61, 0.667, iron);
  const n = d === 3 ? Math.round(width / 0.15) : 2;
  for (let i = 0; i <= n; i++) {
    const a = u - half + (width * i) / n;
    fbox(out, 'iron', W, a - 0.017, a + 0.017, h, h + 0.797, 0.614, 0.653, iron);
  }
  for (const a of [u - half, u + half])
    fbox(out, 'iron', W, a - 0.019, a + 0.019, h + 0.79, h + 0.84, 0.04, 0.65, iron);
}

function window(out, W, u, y, w, h, d, { gothic = false, shaded = false } = {}) {
  opening(out, W, u, y, w, h, {
    head: gothic ? 'pointed' : 'flat',
    rise: w * 0.72,
    glass: shaded ? glass : pane,
    frame: trim,
    frameWidth: d === 3 ? 0.122 : 0,
    frameDepth: 0.121,
    mullions: d === 3 ? 1 : 0,
    transoms: d === 3 ? 2 : 0,
    sill: d === 3,
  });
}

function facades(out, house, zones, d) {
  if (!d) return;
  const G = house.grade,
    ground = 0.2;
  const street = wallFace(...house.front);
  const door = house.door;
  const closest = courtyardWalls(house.outer)
    .filter((W) => W.length > 1.04)
    .map((W) => {
      const du = W.along[0] * (door[0] - W.origin[0]) + W.along[1] * (door[1] - W.origin[1]);
      const u = Math.max(0, Math.min(W.length, du));
      return { W, u, dist: Math.hypot(...door.map((p, i) => p - xz(W.P(u, 0))[i])) };
    })
    .sort((a, b) => a.dist - b.dist)[0];
  const D = closest.W;
  const doorCenter = Math.max(0.08, Math.min(D.length - 0.08, closest.u));
  opening(out, D, doorCenter, G + ground, 2.1, 3.84, {
    head: 'tudor',
    rise: 0.58,
    glassSlot: 'timber',
    glass: wood,
    frame: trim,
    frameWidth: d > 1 ? 0.193 : 0,
    frameDepth: 0.17,
    sill: false,
    d: 0.055,
  });
  for (const W of courtyardWalls(house.outer)) {
    if (W.length < 2.76) continue;
    const front = W.normal[0] * street.normal[0] + W.normal[1] * street.normal[1] > 0.91;
    const count = Math.max(1, Math.round(W.length / (front ? 3.03 : 4.26)));
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * W.length) / count,
        height = extent(zones, xz(W.P(u, 0, -0.21)), house.height);
      const levels =
        height > 14 ? [4.65, 8.81, 12.69] : height > 9 ? [4.6, 8.15] : height > 6 ? [4.12] : [];
      if (front && Math.hypot(...xz(W.P(u, 0)).map((x, i) => x - door[i])) > 1.85 && height > 6.2)
        window(out, W, u, G + 1.5, 0.93, 1.78, d, { shaded: true });
      for (const [j, base] of levels.entries()) {
        if (base + 1.41 > height) continue;
        const h = Math.min(2.65, height - base - 0.24);
        const w = j > 0 ? 1.02 : 1.17;
        window(out, W, u, G + base, w, h, d, { gothic: j === 0 && house.id === 11224210 });
        if (front && d > 1 && j < 2 && levels.length > 1)
          balcony(out, W, G, u, base, Math.min(2.18, (W.length / count) * 0.79), d);
      }
      if (d > 1 && height > 4.7) {
        const width = Math.min(0.95, (W.length / count) * 0.47);
        fbox(
          out,
          'trim',
          W,
          u - width,
          u + width,
          G + height - 0.52,
          G + height - 0.26,
          -0.025,
          0.086,
          trim,
        );
      }
    }
  }
}

function courtyard(out, mesh, house, zones, hole, i, d) {
  const G = house.grade;
  extrude(mesh, 'paving', hole, G - 0.28, G + 0.038, paving);
  if (!d) return;
  const ring = outwardRing(hole).reverse();
  const walls = ring
    .map((a, j) => wallFace(a, ring[(j + 1) % ring.length]))
    .filter((W) => W.length > 2.34)
    .sort((a, b) => b.length - a.length);
  for (const [j, wall] of walls.entries()) {
    const count = Math.max(1, Math.round(wall.length / (j === 0 ? 4.12 : 3.0)));
    if (j === 0) {
      const F = facade(xz(wall.P(0, 0, 0.86)), wall.along);
      const a = wall.length * 0.08,
        b = wall.length * 0.92;
      openArcade(out, F, {
        count,
        start: a,
        end: b,
        bottom: G + 0.03,
        top: G + 4.13,
        spring: G + 2.22,
        depth: 0.48,
        slot: 'trim',
        color: trim,
        steps: d > 1 ? 8 : 4,
        openRatio: 0.329,
      });
      // The stone gallery backs onto the adjoining rooms at the surveyed court edge.
      const u = (a + b) / 2;
      opening(out, wall, u, G + 0.07, Math.min(2.06, wall.length * 0.47), 2.86, {
        head: 'tudor',
        rise: 0.47,
        glassSlot: 'timber',
        glass: wood,
        frame: trim,
        frameWidth: d > 1 ? 0.126 : 0,
        sill: false,
      });
      if (house.id === 11224200 && i === 0 && d > 1) {
        for (const v of [-0.68, 0, 0.68]) {
          const meter = u + v;
          if (extent(zones, xz(wall.P(meter, 0, -0.21)), house.height) > 8.42)
            window(out, wall, meter, G + 6.18, 0.43, 2.17, d, { gothic: true, shaded: true });
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const u = ((k + 0.5) * wall.length) / count;
      if (j > 0) window(out, wall, u, G + 1.26, 0.79, 1.58, d, { shaded: true });
      if (
        (j !== 0 || house.id !== 11224200) &&
        extent(zones, xz(wall.P(u, 0, -0.21)), house.height) > 6.88
      )
        window(out, wall, u, G + 4.63, 1.08, 2.13, d, { gothic: j === 0 });
    }
  }
  if (d > 1 && house.id === 11224210 && walls.length) {
    const W = walls[0],
      len = Math.min(5.66, W.length - 0.54);
    const n = d === 3 ? 16 : 10;
    for (let i = 0; i < n; i++) {
      const h = (i + 1) * 0.17;
      fbox(
        out,
        'trim',
        W,
        0.2 + (len * i) / n,
        0.2 + (len * (i + 1)) / n,
        G + 0.036,
        G + h,
        0.94,
        2.08,
        trim,
      );
      fbox(
        out,
        'trim',
        W,
        0.2 + (len * i) / n,
        0.2 + (len * (i + 1)) / n,
        G + h - 0.05,
        G + h + 0.58,
        1.98,
        2.08,
        trim,
      );
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  for (const [i, house] of site.palaces.entries()) {
    const zones = d
      ? site.roofZones[i]
      : [{ part: house.id, height: house.height, polygons: [house.outer, ...house.holes] }];
    for (const [j, zone] of zones.entries()) {
      const [r, ...holes] = zone.polygons;
      extrude(mesh, 'stone', r, house.grade - 1.25, house.grade + zone.height, stone[i], {
        holes,
        topSlot: 'roof',
        topColor: j % 3 ? roof[i] : rgb('9f9486'),
      });
    }
    for (const [j, hole] of house.holes.entries()) courtyard(out, mesh, house, zones, hole, j, d);
    facades(out, house, zones, d);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
