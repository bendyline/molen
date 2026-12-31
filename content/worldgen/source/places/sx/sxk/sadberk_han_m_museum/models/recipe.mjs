// Sadberk Hanım Museum: The Sadberk Hanım Museum in the Azaryan Yalı on the Bosphorus: a tall cream timber mansion criss-crossed by white framing, with many shuttered windows and a broad gable facing the shore road.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sadberk_han_m_museum',
  title: 'Sadberk Hanım Museum',
  anchor: [29.04816377,41.16300364],
  heading: -47.121,
  description: 'The Sadberk Hanım Museum in the Azaryan Yalı on the Bosphorus: a tall cream timber mansion criss-crossed by white framing, with many shuttered windows and a broad gable facing the shore road.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-9.37,8.28],[10,9],[10,-8.18],[-9.84,-9.08]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd6c59c', trim: 'f1eee4', roof: '8a5a48', base: 'b8ac90', glass: '3a4448', door: '5a3e2c' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_flat', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 12.8,
      floors: [3.4,3.3,3.2,2.9],
      face: { bay: 2, w: 1, h: 0.66, lights: [2,3], surround: 'flat', trim: 'eeebe0' },
      base: { h: 0.6 },
      courses: [1,2,3],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, gables: [0,2], over: 0.9, verge: 'board', gableColor: 'd6c59c' }
    }
  ],
  parts: [
    {
      t: 'bay',
      mass: 0,
      edge: 0,
      w: 6,
      depth: 0.9,
      y: 3.4,
      h: 6.5,
      floors: 2,
      shape: 'box',
      roof: 'flat',
      color: 'e8e0c8'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.6, h: 2.9, y: 0.6 },
    {
      t: 'rods',
      color: 'f1eee4',
      lines: [
        [[-9.3,0.6,8.36360824742268],[-9.3,12.8,8.36360824742268],0.08],
        [[-6.4,0.6,8.468247422680413],[-6.4,12.8,8.468247422680413],0.08],
        [[-3.2,0.6,8.583711340206186],[-3.2,12.8,8.583711340206186],0.08],
        [[3.2,0.6,8.814639175257733],[3.2,12.8,8.814639175257733],0.08],
        [[6.4,0.6,8.930103092783506],[6.4,12.8,8.930103092783506],0.08],
        [[9.9,0.6,9.056391752577321],[9.9,12.8,9.056391752577321],0.08],
        [[-9.3,12.6,8.36360824742268],[9.9,12.6,9.056391752577321],0.1],
        [[-9.3,12.8,8.36360824742268],[0,15.6,8.69917525773196],0.08],
        [[-3.2,12.8,8.583711340206186],[0,15.6,8.69917525773196],0.08],
        [[9.9,12.8,9.056391752577321],[0,15.6,8.69917525773196],0.08],
        [[3.2,12.8,8.814639175257733],[0,15.6,8.69917525773196],0.08],
        [[-9.3,0.6,-9.137272727272727],[-9.3,12.8,-9.137272727272727],0.08],
        [[-6.4,0.6,-9.005454545454546],[-6.4,12.8,-9.005454545454546],0.08],
        [[-3.2,0.6,-8.86],[-3.2,12.8,-8.86],0.08],
        [[3.2,0.6,-8.569090909090908],[3.2,12.8,-8.569090909090908],0.08],
        [[6.4,0.6,-8.423636363636364],[6.4,12.8,-8.423636363636364],0.08],
        [[9.9,0.6,-8.264545454545454],[9.9,12.8,-8.264545454545454],0.08],
        [[-9.3,12.6,-9.137272727272727],[9.9,12.6,-8.264545454545454],0.1],
        [[-9.3,12.8,-9.137272727272727],[0,15.6,-8.714545454545455],0.08],
        [[-3.2,12.8,-8.86],[0,15.6,-8.714545454545455],0.08],
        [[9.9,12.8,-8.264545454545454],[0,15.6,-8.714545454545455],0.08],
        [[3.2,12.8,-8.569090909090908],[0,15.6,-8.714545454545455],0.08]
      ],
      near: 1
    }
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
