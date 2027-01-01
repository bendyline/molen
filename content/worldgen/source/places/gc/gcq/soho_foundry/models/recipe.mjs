// Soho Foundry: Soho Foundry in Smethwick, the Boulton and Watt works later used by Avery: the brick front on Foundry Lane with a tall stone portico of plain columns under a tiled roof, the carriage arch lettered Soho Foundry behind it and ranges of large-paned windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'soho_foundry',
  title: 'Soho Foundry',
  anchor: [-1.94795742,52.49738865],
  heading: 0,
  description: 'Soho Foundry in Smethwick, the Boulton and Watt works later used by Avery: the brick front on Foundry Lane with a tall stone portico of plain columns under a tiled roof, the carriage arch lettered Soho Foundry behind it and ranges of large-paned windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: '7e483a', trim: 'd4ccbb', roof: '66605c', base: '6a5a52', glass: '2a343c', door: '56595c' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [21.5,8,11,18,0] },
      y: 0.02,
      h: 10,
      floors: 2,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'd4ccbb',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [23.5,-13.5,15,25,0] },
      y: 0.02,
      h: 9.6,
      floors: 2,
      face: {
        style: 'mill',
        bay: 3.6,
        w: 2.3,
        h: 0.66,
        lights: [4,4],
        frame: 'e6e2d8',
        trim: 'd4ccbb',
        head: 'flat',
        surround: 'flat'
      },
      cornice: 'simple',
      corniceColor: 'd4ccbb',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [25,21.5,12,9,0] },
      y: 0.02,
      h: 9.8,
      floors: 2,
      face: {
        style: 'mill',
        bay: 3.6,
        w: 2.3,
        h: 0.66,
        lights: [4,4],
        frame: 'e6e2d8',
        trim: 'd4ccbb',
        head: 'flat',
        surround: 'flat'
      },
      cornice: 'simple',
      corniceColor: 'd4ccbb',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-7.5,8,47,8,0] },
      y: 0.02,
      h: 7,
      floors: 2,
      face: {
        style: 'mill',
        bay: 3.6,
        w: 1.6,
        h: 0.55,
        lights: [4,4],
        frame: 'e6e2d8',
        trim: 'd4ccbb',
        head: 'flat',
        surround: 'flat'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 26, color: '6e4c40' }
    }
  ],
  parts: [
    { t: 'box', at: [30.4,0,-0.4], size: [1.2,8,1.1], color: 'd4ccbb' },
    { t: 'box', at: [30.4,0,16.4], size: [1.2,8,1.1], color: 'd4ccbb' },
    { t: 'column', at: [30.4,5], h: 8, r: 0.48, order: 'doric', color: 'd4ccbb' },
    { t: 'column', at: [30.4,11], h: 8, r: 0.48, order: 'doric', color: 'd4ccbb' },
    { t: 'box', at: [29.2,8,8], size: [4,1.3,18.4], color: 'd4ccbb' },
    {
      t: 'sheet',
      color: '6e4c40',
      faces: [
        [[31.6,9.3,17.4],[31.6,9.3,-1.4],[27,11.2,-1.4],[27,11.2,17.4]],
        [[31.6,9.3,-1.4],[27,9.3,-1.4],[27,11.2,-1.4]],
        [[27,9.3,17.4],[31.6,9.3,17.4],[27,11.2,17.4]]
      ]
    },
    { t: 'box', at: [27.02,9.3,8], size: [0.1,1.9,18.8], color: '7e483a' },
    {
      t: 'window',
      at: [27.06,8],
      deg: -90,
      y: 0,
      w: 5.2,
      h: 4.6,
      head: 'segment',
      surround: 'arch',
      lights: [6,5],
      glass: '15161a',
      frame: '56595c',
      trim: '9a6a54'
    },
    { t: 'box', at: [27.08,5.2,8], size: [0.14,1.1,7], color: 'd4ccbb' },
    { t: 'sign', at: [27.18,8], deg: -90, y: 5.45, h: 0.62, text: 'SOHO FOUNDRY', color: '46403a', w: 6.4 },
    { t: 'box', at: [27.08,4.1,1.9], size: [0.14,1,2.9], color: 'd4ccbb' },
    { t: 'sign', at: [27.18,1.9], deg: -90, y: 4.3, h: 0.65, text: 'AVERY', color: '6a3a30', w: 2.6 },
    { t: 'box', at: [27.08,4.1,14.1], size: [0.14,1,2.9], color: 'd4ccbb' },
    { t: 'sign', at: [27.18,14.1], deg: -90, y: 4.3, h: 0.65, text: 'AVERY', color: '6a3a30', w: 2.6 },
    { t: 'window', at: [27.06,1.2], deg: -90, y: 1, w: 1.2, h: 2.4, lights: [2,4], frame: 'e6e2d8', trim: 'd4ccbb' },
    { t: 'window', at: [27.06,1.2], deg: -90, y: 6.1, w: 2, h: 1.4, lights: [4,2], frame: 'e6e2d8', trim: 'd4ccbb' },
    { t: 'window', at: [27.06,14.8], deg: -90, y: 1, w: 1.2, h: 2.4, lights: [2,4], frame: 'e6e2d8', trim: 'd4ccbb' },
    { t: 'window', at: [27.06,14.8], deg: -90, y: 6.1, w: 2, h: 1.4, lights: [4,2], frame: 'e6e2d8', trim: 'd4ccbb' },
    { t: 'window', at: [27.06,5.6], deg: -90, y: 6.6, w: 2, h: 1.1, lights: [4,2], frame: 'e6e2d8', trim: 'd4ccbb' },
    { t: 'window', at: [27.06,10.4], deg: -90, y: 6.6, w: 2, h: 1.1, lights: [4,2], frame: 'e6e2d8', trim: 'd4ccbb' },
    { t: 'rods', lines: [[[31.4,9.3,4],[31.4,19,4],0.09]], color: 'd8d8d4' },
    { t: 'chimneys', at: [[-24,8,11.5,1.2,0.9],[-10,8,11.5,1.2,0.9],[4,8,11.5,1.2,0.9]], pots: 2 }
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
