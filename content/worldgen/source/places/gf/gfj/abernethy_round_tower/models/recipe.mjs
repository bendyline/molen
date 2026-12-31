// Abernethy Round Tower: Abernethy Round Tower, a slender tapering sandstone tower of about 22 m with four round-headed openings under its flat top, a clock and a flagpole.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abernethy_round_tower',
  title: 'Abernethy Round Tower',
  anchor: [-3.3117638,56.33293263],
  heading: 63,
  description: 'Abernethy Round Tower, a slender tapering sandstone tower of about 22 m with four round-headed openings under its flat top, a clock and a flagpole.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8d806a', trim: 'a0937a', roof: '6d665a', base: '7c705c', glass: '17140f', door: '3c2b1e' },
  mat: { wall: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":1,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      color: '8d806a',
      layers: [[0,2.75],[0.7,2.75],[0.75,2.62],[11,2.45],[21.9,2.3],[22,2.42],[22.5,2.42]]
    },
    { t: 'window', at: [0,2.34], y: 18.6, w: 0.75, h: 1.8, head: 'round', deg: 0, lights: [1,1], glass: '17140f' },
    { t: 'window', at: [-2.34,0], y: 18.6, w: 0.75, h: 1.8, head: 'round', deg: 90, lights: [1,1], glass: '17140f' },
    { t: 'window', at: [0,-2.34], y: 18.6, w: 0.75, h: 1.8, head: 'round', deg: 180, lights: [1,1], glass: '17140f' },
    { t: 'window', at: [2.34,0], y: 18.6, w: 0.75, h: 1.8, head: 'round', deg: 270, lights: [1,1], glass: '17140f' },
    { t: 'window', at: [-0.83,2.28], y: 12.6, w: 0.42, h: 0.9, head: 'round', deg: 20, lights: [1,1], glass: '17140f' },
    { t: 'window', at: [0.85,-2.34], y: 8.4, w: 0.42, h: 0.9, head: 'round', deg: 200, lights: [1,1], glass: '17140f' },
    { t: 'window', at: [-2.38,-0.87], y: 5.2, w: 0.42, h: 0.9, head: 'flat', deg: 110, lights: [1,1], glass: '17140f' },
    { t: 'door', at: [1.49,2.13], deg: -35, w: 0.95, h: 2.1, y: 0.75, head: 'round', surround: true },
    { t: 'clock', at: [0,2.52], deg: 0, y: 15.2, r: 0.72 },
    { t: 'rods', color: 'd8d8d4', lines: [[[0,22.4,0],[0,27,0],0.06]] },
    { t: 'box', at: [0.75,25.9,0], size: [1.4,0.85,0.04], color: '2a5fa8', slot: 'trim', deg: 0 }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
