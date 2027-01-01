// Inverlochy Castle: Old Inverlochy Castle by Fort William: a roofless square courtyard castle of rubble stone with a round tower at each corner, the largest being the Comyn Tower, and gateways through two opposite curtain walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'inverlochy_castle',
  title: 'Inverlochy Castle',
  anchor: [-5.08234285,56.8322946],
  heading: 51.34019175,
  description: 'Old Inverlochy Castle by Fort William: a roofless square courtyard castle of rubble stone with a round tower at each corner, the largest being the Comyn Tower, and gateways through two opposite curtain walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '77705f', base: '635d50' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-12.6,16.5],[-13.15,18.93],[-14.71,20.88],[-16.95,21.96],[-19.45,21.96],[-21.69,20.88],[-23.25,18.93],[-23.8,16.5],[-23.25,14.07],[-21.69,12.12],[-19.45,11.04],[-16.95,11.04],[-14.71,12.12],[-13.15,14.07]],
      closed: true,
      thick: 1.7,
      h: [13.6,14.2,13.8,12.8,11.6,10.2,9.8,10.4,11,12.6,13.6,14.4,14.2,13.8],
      ragged: 0.22,
      step: 1.5,
      color: '77705f'
    },
    {
      t: 'wall',
      path: [[23.64,16.28],[22.97,17.88],[21.67,19.03],[19.99,19.5],[18.29,19.19],[16.88,18.18],[16.05,16.66],[15.96,14.92],[16.63,13.32],[17.93,12.17],[19.61,11.7],[21.31,12.01],[22.72,13.02],[23.55,14.54]],
      closed: true,
      thick: 1.7,
      h: [8.6,9.4,9,8,8.8,9.6,9.2,8.4,8,8.6,9.2,9.8,9.4,8.8],
      ragged: 0.22,
      step: 1.5,
      color: '77705f'
    },
    {
      t: 'wall',
      path: [[23.68,-16.64],[23.12,-14.91],[21.87,-13.58],[20.16,-12.94],[18.34,-13.1],[16.77,-14.03],[15.77,-15.55],[15.52,-17.36],[16.08,-19.09],[17.33,-20.42],[19.04,-21.06],[20.86,-20.9],[22.43,-19.97],[23.43,-18.45]],
      closed: true,
      thick: 1.7,
      h: [9.6,10,9.2,8.6,8,9,9.8,10.4,10,9.4,8.8,9,9.6,9.8],
      ragged: 0.22,
      step: 1.5,
      color: '77705f'
    },
    {
      t: 'wall',
      path: [[-12.85,-16.89],[-13.74,-15.2],[-15.28,-14.06],[-17.16,-13.7],[-19.01,-14.2],[-20.46,-15.45],[-21.23,-17.2],[-21.15,-19.11],[-20.26,-20.8],[-18.72,-21.94],[-16.84,-22.3],[-14.99,-21.8],[-13.54,-20.55],[-12.77,-18.8]],
      closed: true,
      thick: 1.7,
      h: [10.4,9.8,9,8.4,9.2,10,10.6,10.2,9.6,9,8.8,9.4,10,10.6],
      ragged: 0.22,
      step: 1.5,
      color: '77705f'
    },
    {
      t: 'wall',
      path: [[-12.6,18.2],[1,18],[15.8,17.4]],
      h: [8.6,7.8,8.2],
      thick: 2.6,
      ragged: 0.2,
      step: 1.7,
      color: '6b6557'
    },
    {
      t: 'wall',
      path: [[-12.8,-18.4],[1,-19],[15.6,-19.2]],
      h: [8.2,8.8,7.8],
      thick: 2.6,
      ragged: 0.2,
      step: 1.7,
      color: '6b6557'
    },
    {
      t: 'wall',
      path: [[20.8,-13],[20.6,12]],
      h: [7.6,8.4],
      thick: 2.6,
      ragged: 0.2,
      step: 1.7,
      color: '6b6557',
      holes: [{"edge":0,"w":3,"h":4.6,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-18.4,-13.8],[-19.4,11]],
      h: [8.4,8],
      thick: 2.6,
      ragged: 0.2,
      step: 1.7,
      color: '6b6557',
      holes: [{"edge":0,"w":3,"h":4.6,"sill":0,"head":"pointed"}]
    },
    { t: 'box', at: [-11.025,6.4,-18.637500000000003], size: [1.3,2.2,1.2], color: '6f695b', deg: 0 },
    {
      t: 'box',
      at: [-7.475000000000001,6.4,-18.712500000000002],
      size: [1.3,2.6500000000000004,1.2],
      color: '6f695b',
      deg: 0
    },
    { t: 'box', at: [-3.9250000000000007,6.4,-18.7875], size: [1.3,3.1,1.2], color: '6f695b', deg: 0 },
    { t: 'box', at: [-0.3750000000000018,6.4,-18.8625], size: [1.3,2.2,1.2], color: '6f695b', deg: 0 },
    { t: 'box', at: [3.174999999999999,6.4,-18.9375], size: [1.3,2.6500000000000004,1.2], color: '6f695b', deg: 0 },
    { t: 'box', at: [6.724999999999998,6.4,-19.012500000000003], size: [1.3,3.1,1.2], color: '6f695b', deg: 0 },
    { t: 'box', at: [10.274999999999999,6.4,-19.087500000000002], size: [1.3,2.2,1.2], color: '6f695b', deg: 0 },
    { t: 'box', at: [13.825,6.4,-19.1625], size: [1.3,2.6500000000000004,1.2], color: '6f695b', deg: 0 },
    { t: 'box', at: [-18.2,8.6,22.15], size: [1.2,2.2,0.35], color: '23211d', deg: 0 },
    { t: 'box', at: [-18.2,3.2,22.2], size: [0.4,1.4,0.35], color: '23211d', deg: 0 },
    { t: 'box', at: [-12.4,0,19.55], size: [1.3,2.4,0.2], color: '23211d', deg: 0 }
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
