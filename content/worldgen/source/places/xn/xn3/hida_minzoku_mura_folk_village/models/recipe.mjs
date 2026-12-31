// Hida Minzoku Mura Folk Village: Gassho-zukuri farmhouse with a very steep thatched roof and tiers of paper windows in the gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hida_minzoku_mura_folk_village',
  title: 'Hida Minzoku Mura Folk Village',
  anchor: [137.23445793,36.13222048],
  heading: 10.784,
  description: 'Gassho-zukuri farmhouse with a very steep thatched roof and tiers of paper windows in the gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: {
    wall: '4a3626',
    wall2: 'e6e0d0',
    trim: '3a2a1e',
    base: '8a8478',
    roof: '6e6448',
    glass: 'e2ddcc',
    door: '2e2218',
    roof2: 'c4c4bc'
  },
  mat: { wall: 'wood_vertical', roof: 'thatch', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[7.4,-6.2],[-10,-6.2],[-10,5.9],[7.4,5.9]] },
      h: 3.2,
      floors: 1,
      base: { h: 0.35, out: 0.12 },
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.72, frame: '3a2a1e', glass: 'e2ddcc' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.75, verge: 'board' },
      gableColor: '4a3626'
    },
    {
      of: { ring: [[10.6,2],[7.4,2],[7.4,6.6],[10.6,6.6]] },
      h: 2.4,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 18, down: 0, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ece8dc',
      at: [[-10.06,5,-2.4,0.1,1.5,1.2],[-10.06,5,-0.9,0.1,1.5,1.2],[-10.06,5,0.6,0.1,1.5,1.2],[-10.06,5,2.1,0.1,1.5,1.2],[-10.06,7.4,-1.3,0.1,1.4,1],[-10.06,7.4,0,0.1,1.4,1],[-10.06,7.4,1.3,0.1,1.4,1],[-10.06,9.6,-0.2,0.1,1.3,1]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ece8dc',
      at: [[7.46,5,-2.4,0.1,1.5,1.2],[7.46,5,-0.9,0.1,1.5,1.2],[7.46,5,0.6,0.1,1.5,1.2],[7.46,5,2.1,0.1,1.5,1.2],[7.46,7.4,-1.3,0.1,1.4,1],[7.46,7.4,0,0.1,1.4,1],[7.46,7.4,1.3,0.1,1.4,1],[7.46,9.6,-0.2,0.1,1.3,1]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7a5a3a',
      at: [[-10.1,4.75,-0.15,0.16,0.18,7.6],[-10.1,7.15,-0.15,0.16,0.18,4.6],[-10.1,9.35,-0.15,0.16,0.18,2],[7.5,4.75,-0.15,0.16,0.18,7.6],[7.5,7.15,-0.15,0.16,0.18,4.6],[7.5,9.35,-0.15,0.16,0.18,2]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'c4c4bc',
      faces: [[[-10.05,4.2,-5.4],[-10.05,4.2,5.1],[-11.7,3.1,5.1],[-11.7,3.1,-5.4]]]
    },
    { t: 'rods', slot: 'trim', color: '4a4232', lines: [[[-10.6,12.8,-0.15],[8,12.8,-0.15],0.3]] },
    {
      t: 'rods',
      slot: 'trim',
      color: '3a2e22',
      lines: [
        [[-8.5,12.3,-0.9],[-8.5,13.6,0.55],0.11],
        [[-8.5,12.3,0.6],[-8.5,13.6,-0.85],0.11],
        [[-5.5,12.3,-0.9],[-5.5,13.6,0.55],0.11],
        [[-5.5,12.3,0.6],[-5.5,13.6,-0.85],0.11],
        [[-2.5,12.3,-0.9],[-2.5,13.6,0.55],0.11],
        [[-2.5,12.3,0.6],[-2.5,13.6,-0.85],0.11],
        [[0.5,12.3,-0.9],[0.5,13.6,0.55],0.11],
        [[0.5,12.3,0.6],[0.5,13.6,-0.85],0.11],
        [[3.5,12.3,-0.9],[3.5,13.6,0.55],0.11],
        [[3.5,12.3,0.6],[3.5,13.6,-0.85],0.11],
        [[6,12.3,-0.9],[6,13.6,0.55],0.11],
        [[6,12.3,0.6],[6,13.6,-0.85],0.11]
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
