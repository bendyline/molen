// Carrignacurra Castle: Carrignacurra Castle above the River Lee: a tall dark tower house without a roof, with one end gable and its chimney still standing, broken wall tops, a stone machicolation box high on one corner, tiny windows and ivy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carrignacurra_castle',
  title: 'Carrignacurra Castle',
  anchor: [-9.10511362,51.84692],
  heading: 8,
  description: 'Carrignacurra Castle above the River Lee: a tall dark tower house without a roof, with one end gable and its chimney still standing, broken wall tops, a stone machicolation box high on one corner, tiny windows and ivy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '6e6a5c', trim: '858072', base: '5f5b50', roof: '4f4b42' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'rock',
      at: [0,0],
      w: 15,
      d: 16,
      h: 2.4,
      shape: [[0,1],[0.5,0.92],[1,0.72]],
      rough: 0.08,
      seed: 4,
      color: '58564a',
      top: '56603a'
    },
    {
      t: 'prism',
      of: { rect: [0,0,10.4,12,0] },
      y: 1.6,
      h: 15,
      inset: 0.55,
      color: '6e6a5c',
      rows: [
        { y: 3, h: 1.1, w: 0.4, bay: 4.5, hood: false, frame: '8a8678', color: '1b1a17' },
        { y: 6.6, h: 1.1, w: 0.4, bay: 5, hood: false, frame: '8a8678', color: '1b1a17' },
        { y: 10, h: 1.1, w: 0.4, bay: 3.4, hood: false, frame: '8a8678', color: '1b1a17' },
        { y: 13, h: 1.1, w: 0.4, bay: 4, hood: false, frame: '8a8678', color: '1b1a17' }
      ]
    },
    {
      t: 'sheet',
      faces: [
        [[-4.7,16.6,5.4],[4.7,16.6,5.4],[4.7,17.8,5.4],[0,21.4,5.4],[-4.7,17.8,5.4]],
        [[4.7,16.6,4.5],[-4.7,16.6,4.5],[-4.7,17.8,4.5],[0,21.4,4.5],[4.7,17.8,4.5]],
        [[-4.7,17.8,5.4],[0,21.4,5.4],[0,21.4,4.5],[-4.7,17.8,4.5]],
        [[0,21.4,5.4],[4.7,17.8,5.4],[4.7,17.8,4.5],[0,21.4,4.5]],
        [[4.7,16.6,5.4],[4.7,16.6,4.5],[4.7,17.8,4.5],[4.7,17.8,5.4]],
        [[-4.7,16.6,4.5],[-4.7,16.6,5.4],[-4.7,17.8,5.4],[-4.7,17.8,4.5]]
      ],
      color: '6e6a5c'
    },
    { t: 'box', at: [0,21,4.95], size: [0.9,1.3,0.8], color: '77736a', deg: 0 },
    {
      t: 'wall',
      path: [[-4.35,4.2],[-4.35,-5.2],[4.35,-5.2],[4.35,4.2]],
      h: [2.2,1.2,2.6,0.9],
      thick: 0.9,
      y: 16.6,
      ragged: 0.45,
      color: '69655a'
    },
    { t: 'box', at: [-4.9,13.2,4.8], size: [1.8,2.6,2.6], color: '77736a', deg: 0 },
    { t: 'box', at: [-5.2,12.5,3.9], size: [0.9,0.7,0.35], color: '5c594e', deg: 0 },
    { t: 'box', at: [-5.2,12.5,4.8], size: [0.9,0.7,0.35], color: '5c594e', deg: 0 },
    { t: 'box', at: [-5.2,12.5,5.7], size: [0.9,0.7,0.35], color: '5c594e', deg: 0 },
    { t: 'box', at: [0.6,1.6,6.02], size: [1.3,2.2,0.15], color: '171512', deg: 0 },
    { t: 'ivy', near: 1, path: [[5.27,6],[5.27,-6]], x: 8.6, w: 5, h: 8.6, y: 1.8, lean: 0.037, seed: 2 },
    { t: 'ivy', near: 1, path: [[5.27,6],[5.27,-6]], x: 4.6, w: 4.6, h: 13, y: 1.8, lean: 0.037, seed: 5 },
    { t: 'ivy', near: 1, path: [[-5.27,6.07],[5.27,6.07]], x: 8.3, w: 3.4, h: 6, y: 8.4, lean: 0.037, seed: 3 }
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
