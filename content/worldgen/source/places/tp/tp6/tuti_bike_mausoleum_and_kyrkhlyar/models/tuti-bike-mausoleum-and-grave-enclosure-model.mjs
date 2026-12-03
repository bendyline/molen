import { readFileSync } from 'node:fs';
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
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  carved: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  dome: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: 0.98 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
};
const color = {
  wall: rgb('bba17b'),
  pale: rgb('c2aa87'),
  niche: rgb('a89171'),
  roof: rgb('b5a282'),
  door: rgb('3e3021'),
  graves: rgb('a59b7e'),
};
const ring = outwardRing(site.outline);
const walls = ring.map((a, i) => wallFace(a, ring[(i + 1) % ring.length]));
const graveCenter = site.graves.reduce(
  (p, q) => p.map((v, j) => v + q[j] / site.graves.length),
  [0, 0],
);
const graveDirection = graveCenter.map((v, j) => v - site.origin[j]);
const approachScore = (wall) => wall.normal.reduce((sum, n, i) => sum + n * graveDirection[i], 0);
const entrance = walls
  .filter((wall) => wall.length < 4.2)
  .sort((a, b) => approachScore(b) - approachScore(a))[0];

function niche(out, W, center, base, top, width, depth, detail, isDoor) {
  const half = width / 2,
    rise = width * 0.45,
    spring = base + (isDoor ? 2.22 : 1.9);
  const profile = pointedArch(half, rise, detail === 3 ? 8 : 4);
  const P = (u, h, d = 0) => W.P(center + u, h, d);
  for (let i = 1; i < profile.length; i++) {
    const [u, h] = profile[i - 1],
      [v, j] = profile[i];
    quad4(out, 'stone', P(u, spring + h), P(v, spring + j), P(v, top), P(u, top), color.wall);
    quad4(
      out,
      'carved',
      P(u, spring + h, -depth),
      P(v, spring + j, -depth),
      P(v, spring + j),
      P(u, spring + h),
      color.pale,
    );
  }
  quad4(
    out,
    'carved',
    P(-half, base),
    P(-half, spring),
    P(-half, spring, -depth),
    P(-half, base, -depth),
    color.pale,
  );
  quad4(
    out,
    'carved',
    P(half, base, -depth),
    P(half, spring, -depth),
    P(half, spring),
    P(half, base),
    color.pale,
  );
  quad4(
    out,
    'carved',
    P(-half, base),
    P(half, base),
    P(half, base, -depth),
    P(-half, base, -depth),
    color.pale,
  );
  opening(out, W, center, base, width, spring + rise - base, {
    head: 'pointed',
    rise,
    glassSlot: isDoor ? 'timber' : 'stone',
    frameSlot: 'carved',
    frameWidth: detail > 1 ? 0.088 : 0,
    frameDepth: 0.1,
    sill: false,
    frame: color.pale,
    glass: isDoor ? color.door : color.niche,
    d: -depth + 0.006,
  });
}

function mausoleum(out, detail) {
  const Y = site.grade;
  extrude(out, 'stone', ring, site.foundation, Y + 0.38, color.wall);
  for (const W of walls) {
    const door = W === entrance;
    const floor = Y + (door ? 0.38 : 0.92),
      top = Y + 4.92;
    const count = W.length > 5 ? 3 : 1;
    const bay = W.length / count;
    const width = door ? 1.77 : bay * 0.65;
    if (!door && detail === 0) {
      fbox(out, 'stone', W, 0, W.length, Y + 0.38, top, -0.27, 0, color.wall);
      for (let i = 0; i < count; i++) {
        opening(out, W, (i + 0.5) * bay, floor, width, 2.45, {
          head: 'pointed',
          rise: width * 0.45,
          glassSlot: 'stone',
          frameWidth: 0,
          sill: false,
          glass: color.niche,
          d: 0.012,
        });
      }
      continue;
    }
    if (!door) fbox(out, 'stone', W, 0, W.length, Y + 0.38, floor, -0.27, 0, color.wall);
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * bay;
      const left = i === 0 ? 0 : u - bay + width / 2;
      fbox(out, 'stone', W, left, u - width / 2, floor, top, -0.26, 0, color.wall);
      niche(out, W, u, floor, top, width, door ? 0.71 : 0.16, detail, door);
    }
    fbox(out, 'stone', W, W.length - (bay - width) / 2, W.length, floor, top, -0.26, 0, color.wall);
    if (door)
      for (let i = 0; i < 3; i++) {
        const center = W.length / 2;
        fbox(
          out,
          'carved',
          W,
          center - 1.04,
          center + 1.04,
          Y - 0.16,
          Y + 0.13 * (i + 1),
          -0.01,
          0.95 - i * 0.29,
          color.pale,
        );
      }
  }
  extrude(out, 'stone', ring, Y + 4.92, Y + 5.19, color.wall);
  ribbon(out, 'carved', ring, Y + 4.92, Y + 5.16, color.pale, { offset: 0.026, inset: 0 });
  const profile = [
    [0, 3.61],
    [0.28, 3.48],
    [0.83, 2.99],
    [1.42, 2.35],
    [1.94, 1.62],
    [2.28, 0.93],
    [2.44, 0.22],
  ];
  const dome = profile
    .filter((_, i) => detail > 0 || i % 2 === 0)
    .map(([h, r]) => [Y + 5.19 + h, r, r]);
  lathe(out, 'dome', site.dome.center, dome, [12, 18, 26, 40][detail], color.roof);
  lathe(
    out,
    'carved',
    site.dome.center,
    [
      [Y + 7.62, 0.23, 0.23],
      [Y + 7.83, 0.12, 0.12],
    ],
    8,
    color.pale,
  );
}

function graveCourt(out, detail) {
  const { graves, graveGrade, gravesPlan, graveAxis } = site;
  const wall = outwardRing(graves);
  const y = graveGrade;
  wall.forEach((a, i) => {
    const W = wallFace(a, wall[(i + 1) % wall.length]);
    const from = i === 0 ? 1.12 : 0;
    fbox(out, 'stone', W, from, W.length, y - 0.56, y + 0.73, -0.34, 0, color.wall);
    fbox(out, 'carved', W, from, W.length, y + 0.72, y + 0.86, -0.36, 0.04, color.pale);
  });
  for (const [i, point] of gravesPlan.entries()) {
    if (detail === 0 && i % 5 !== 0) continue;
    const F = facade(point, graveAxis),
      high = y + 0.57 + (i % 4) * 0.07;
    fbox(out, 'dome', F, -0.68, 0.68, y - 0.24, y + 0.22, -0.19, 0.19, color.graves);
    if (detail) fbox(out, 'carved', F, -0.73, -0.53, y + 0.2, high, -0.22, 0.22, color.graves);
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  mausoleum(out, detail);
  graveCourt(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
