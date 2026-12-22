import {
  abox, extrude, facade, fbox, gableRoof, opening, outwardRing, quad4, rgb, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../footprint-inputs.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: .95 },
  board: { slot: 'trim', graph: 'wood_weatherboard', roughness: .92 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: .84 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: .72 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 1 },
  screen: { slot: 'trim', graph: 'plaster_lime', roughness: .91 },
};
const white = rgb('eee9da'), timber = rgb('493e36'), char = rgb('37322d'), earth = rgb('76645a');
const red = rgb('9e6b56'), tileShadow = rgb('78594e'), stone = rgb('80796e'), paper = rgb('eee6d5');
const ring = site.perimeter.map(point => point.local);
const front = facade([ring[1][0], ring[1][1]], [1, 0]);
const length = ring[0][0] - ring[1][0];
const lower = 2.84;
export const datum = 117.68;

function panel(out, F, left, right, bottom, top, depth, fill) {
  quad4(out, fill, F.P(left, bottom, depth), F.P(right, bottom, depth),
    F.P(right, top, depth), F.P(left, top, depth), fill === 'plaster' ? white : char);
}

function streetFront(out, tier) {
  const openings = [
    { u: 8.5, width: 4.24, height: 1.93, y: .03 },
    { u: 15.42, width: 2.31, height: 1.64, y: .86 },
  ];
  let previous = 0;
  for (const entry of openings) {
    const left = entry.u - entry.width / 2;
    const right = entry.u + entry.width / 2;
    panel(out, front, previous, left, -.20, lower, 0, 'plaster');
    panel(out, front, left, right, entry.y + entry.height, lower, 0, 'plaster');
    panel(out, front, left, right, -.20, entry.y, 0, 'plaster');
    opening(out, front, entry.u, entry.y, entry.width, entry.height, {
      glassSlot: 'timber', frameSlot: 'timber', glass: char, frame: timber,
      frameWidth: .095, frameDepth: .095, d: -.13, sill: false,
    });
    fbox(out, 'timber', front, left - .025, right + .025, entry.y - .03, entry.y + entry.height + .024,
      -.47, -.36, char);
    previous = right;
  }
  panel(out, front, previous, length, -.20, lower, 0, 'plaster');
  const intervals = [[0, 6.36], [10.64, 14.26], [16.59, length]];
  for (const [left, right] of intervals) {
    fbox(out, 'board', front, left, right, -.25, 1.02, -.02, .038, char);
    if (!tier) continue;
    for (let u = left + .12; u < right - .09; u += .66)
      fbox(out, 'timber', front, u, u + .055, -.21, 1.04, .038, .068, timber);
  }
  for (const u of [6.45, 9.66]) {
    opening(out, front, u + .7, 2.05, 1.37, .34, {
      glassSlot: 'timber', frameSlot: 'plaster', glass: char, frame: white,
      frameWidth: .055, frameDepth: .04, d: .014, mullions: tier > 1 ? 13 : 5, sill: false,
    });
  }
  fbox(out, 'timber', front, 6.39, 10.62, .87, .95, .26, .37, timber);
  for (let i = 0; i <= (tier > 1 ? 26 : 10); i++) {
    const u = 6.42 + 4.16 * i / (tier > 1 ? 26 : 10);
    fbox(out, 'timber', front, u - .025, u + .025, .03, .94, .27, .34, timber);
  }
  for (const [u, width] of [[7.48, .96], [9.53, .93]]) {
    fbox(out, 'screen', front, u - width / 2, u + width / 2, .12, 1.85, -.12, -.10, paper);
  }
  for (const [u, shade] of [[14.88, paper], [15.42, rgb('e7ddcb')], [15.96, paper]]) {
    fbox(out, 'screen', front, u - .255, u + .255, 1.03, 2.37, -.06, -.042, shade);
  }
  fbox(out, 'stone', front, 14.3, 16.56, -.14, .848, .025, .68, stone, { bottom: true });
  fbox(out, 'timber', front, 14.53, 16.38, .848, .883, .02, .58, timber);
  if (tier > 1) {
    fbox(out, 'timber', front, 15.36, 15.45, 2.12, 2.35, .15, .2, timber);
    fbox(out, 'screen', front, 15.29, 15.52, 2.12, 2.27, .2, .27, paper);
    fbox(out, 'timber', front, 18.0, 18.07, .12, 2.9, .04, .13, char);
  }
}

function shell(out, tier) {
  extrude(out, 'stone', ring, -8.90, -.24, stone, { top: false });
  const perimeter = outwardRing(ring);
  for (let i = 0; i < perimeter.length; i++) {
    const F = wallFace(perimeter[i], perimeter[(i + 1) % perimeter.length]);
    if (F.normal[1] > .99 && Math.abs(F.origin[1] - ring[0][1]) < .001) continue;
    panel(out, F, 0, F.length, -.24, lower - .15, 0, 'plaster');
    fbox(out, 'board', F, 0, F.length, -.24, .98, -.018, .035, char);
  }
  streetFront(out, tier);
  const rearA = ring[2][0] + .1;
  const rearB = ring[3][0] - .1;
  const east = ring[5][0] - .03;
  const near = .95, rearEnd = -17.13;
  gableRoof(out, 'tile', [rearA, 4.65], [ring[0][0], 4.65], 6.62, lower, 4.17, red,
    { overhang: .49, endSlot: 'plaster', endColor: white });
  gableRoof(out, 'tile', [rearA, (near + rearEnd) / 2], [east, (near + rearEnd) / 2],
    near - rearEnd, 2.72, 5.47, red, { overhang: .35, endSlot: 'plaster', endColor: white });
  gableRoof(out, 'tile', [(rearA + rearB) / 2, -23.96], [(rearA + rearB) / 2, -17.07],
    rearB - rearA, 2.57, 4.31, tileShadow, { overhang: .29, endSlot: 'plaster', endColor: white });
  abox(out, 'plaster', [-11.69, 3.42, 2.72], [4.54, 5.27, 6.94], white, { bottom: false });
  gableRoof(out, 'tile', [-11.69, 4.83], [4.54, 4.83], 4.22, 5.29, 6.55, red,
    { overhang: .31, endSlot: 'plaster', endColor: white });
  opening(out, facade([-11.69, 6.94], [1, 0]), 6.75, 4.12, 2.54, .66, {
    glassSlot: 'timber', frameSlot: 'plaster', glass: earth, frame: white,
    frameWidth: .12, frameDepth: .065, d: .02, mullions: tier > 1 ? 15 : 7, sill: false,
  });
  fbox(out, 'timber', front, -.35, length + .37, 2.55, 2.67, .46, .565, char);
  if (tier > 1) {
    for (let i = 0; i <= 35; i++) {
      const u = -.23 + (length + .46) * i / 35;
      fbox(out, 'plaster', front, u - .031, u + .031, 2.53, 2.64, .12, .47, white);
    }
  }
  if (tier === 3) {
    for (let u = -.34; u <= length + .37; u += .27) {
      const p = front.P(u, 2.652, .566);
      quad4(out, 'tile', [p[0] - .107, p[1], p[2]], [p[0] + .107, p[1], p[2]],
        [p[0] + .078, p[1] + .088, p[2] - .02], [p[0] - .078, p[1] + .088, p[2] - .02], red);
    }
    for (const u of [14.84, 15.39, 15.94]) {
      fbox(out, 'timber', front, u - .21, u + .21, 1.045, 1.06, -.039, -.034, rgb('5f5750'));
    }
  }
}

export const buildSkyline = outward(out => shell(out, 0), { grade: -8 });
export const buildDistrict = outward(out => shell(out, 1), { grade: -8 });
export const buildStreet = outward(out => shell(out, 2), { grade: -8 });
export const buildCloseup = outward(out => shell(out, 3), { grade: -8 });

export const buildMaster = buildCloseup;
