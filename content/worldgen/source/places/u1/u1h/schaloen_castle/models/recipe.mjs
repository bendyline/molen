// Schaloen Castle: Moated marl-stone castle rebuilt in neo-Gothic form: a tall slate roof with stone dormers and several slim turrets with pointed slate spires.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schaloen_castle',
  title: 'Schaloen Castle',
  anchor: [5.8509296,50.8568592],
  heading: 167,
  description: 'Moated marl-stone castle rebuilt in neo-Gothic form: a tall slate roof with stone dormers and several slim turrets with pointed slate spires.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'd6cfb8', trim: 'ded8c6', roof: '41444c', base: 'b7ad94', glass: '333c44', door: '4a3a2c' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-1.1,1.4,27.2,12.8,0] },
      h: 11.2,
      floors: [4,4,3.4],
      face: { style: 'gothic', bay: 4, w: 1.3, h: 0.55, head: 'flat', surround: 'hood', lights: [2,3] },
      base: { h: 1.2, out: 0.15 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 55, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-5.1,-5.9,4.6,5.6,0] },
      h: 11.2,
      floors: 3,
      face: { style: 'gothic', bay: 3, w: 1, head: 'flat' },
      roof: { type: 'gable', pitch: 55, dir: 90, verge: 'coped' }
    },
    { of: { rect: [1.6,-6.5,2.6,7,0] }, h: 9, floors: 3, face: 'slits', roof: { type: 'hip', pitch: 50 } }
  ],
  parts: [
    {
      t: 'tower',
      at: [12.6,7.6],
      n: 'round',
      w: 5,
      h: 14,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      top: 'cone',
      topH: 7,
      topColor: '3b3f48',
      y: 0.02,
      finial: 'spire',
      finialH: 2
    },
    {
      t: 'tower',
      at: [-14.5,7.2],
      n: 'round',
      w: 2.7,
      h: 13.6,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      top: 'cone',
      topH: 4.8,
      topColor: '3b3f48',
      y: 0.02,
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [-14.5,-5.3],
      n: 'round',
      w: 2.7,
      h: 13.6,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      top: 'cone',
      topH: 4.8,
      topColor: '3b3f48',
      y: 0.02,
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [12.4,-4.6],
      n: 'round',
      w: 2.7,
      h: 13.6,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      top: 'cone',
      topH: 4.8,
      topColor: '3b3f48',
      y: 0.02
    },
    { t: 'turret', at: [-5.4,8.2], w: 2.6, h: 14.2, top: 'cone', topH: 4.6, topColor: '3b3f48', finial: 'spire' },
    { t: 'door', mass: 0, edge: 0, u: 0.68, y: 2.2, steps: 11, w: 1.6, h: 2.8, hood: 'pediment', head: 'pointed' },
    { t: 'gable', mass: 0, edge: 0, u: 0.22, w: 2.8, h: 2.6, rise: 2.4, out: 0.15, window: true },
    { t: 'gable', mass: 0, edge: 0, u: 0.7, w: 3.2, h: 3, rise: 2.6, out: 0.15, window: true },
    { t: 'dormers', mass: 0, edge: 2, n: 3, w: 1.1, h: 1.2, in: 1, roof: 'gable' },
    { t: 'chimneys', at: [[-10,1.4,19.5,1.2,0.8],[-2,1.4,20,1.2,0.8],[8,1.4,19.5,1.2,0.8],[13.3,1.4,17,0.8,1.2]] }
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
