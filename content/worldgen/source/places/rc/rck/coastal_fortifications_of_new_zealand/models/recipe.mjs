// Coastal Fortifications of New Zealand: A restored coastal defence gun, standing for the chain of forts around New Zealand harbours. A long green barrel on a steep iron carriage turns on a round platform sunk in a white concrete pit.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'coastal_fortifications_of_new_zealand',
  title: 'Coastal Fortifications of New Zealand',
  anchor: [174.81222222,-36.8275],
  heading: 18,
  description: 'A restored coastal defence gun, standing for the chain of forts around New Zealand harbours. A long green barrel on a steep iron carriage turns on a round platform sunk in a white concrete pit.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'd9d4c8', trim: '2f8278', base: 'c9c3b4', roof: '2c7a71', door: '4a2a24', glass: '23282a', metal: '2f8278' },
  mat: {
    wall: 'concrete_plain',
    trim: 'metal_painted',
    base: 'concrete_plain',
    roof: 'metal_painted',
    door: 'metal_painted'
  },
  masses: [{"of":{"circle":[0,0,4.05,24]},"h":0.01,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      slot: 'wall',
      color: 'e2ddd1',
      layers: [[-0.6,7],[0.12,6.9],[0.62,5.6],[0.66,4.9],[0.5,4.35],[0.02,4.2]]
    },
    { t: 'turned', at: [0,0], slot: 'roof', color: '2f8278', layers: [[-0.2,4.02],[0.2,4.02]] },
    { t: 'box', at: [0,0.12,-2.45], size: [1.5,0.12,2.5], slot: 'door', color: '3b2420' },
    {
      t: 'boxes',
      slot: 'door',
      color: '6b342c',
      at: [[-0.72,0.2,-2.45,0.14,0.34,2.5],[0.72,0.2,-2.45,0.14,0.34,2.5],[0,0.2,-3.6,1.4,0.34,0.14]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2f8278',
      lines: [[[0,1.2002032654688946,-2.465405419811672],[0,1.2774575140626312,-2.2276412907378838],0.2]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2f8278',
      lines: [[[0,1.2774575140626312,-2.2276412907378838],[0,1.4010643118126103,-1.8472186842198226],0.44]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2f8278',
      lines: [[[0,1.4010643118126103,-1.8472186842198226],[0,2.1581559480312316,0.48286978070330366],0.52]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2f8278',
      lines: [[[0,2.1581559480312316,0.48286978070330366],[0,2.436271242968684,1.3388206453689417],0.45]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2f8278',
      lines: [[[0,2.436271242968684,1.3388206453689417],[0,2.8225424859373685,2.5276412907378836],0.37]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2f8278',
      lines: [[[0,2.8225424859373685,2.5276412907378836],[0,3.517830723281,4.667518452401979],0.28]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2f8278',
      lines: [[[0,3.517830723281,4.667518452401979],[0,3.6105358215934844,4.952835407290525],0.33]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2f8278',
      lines: [[[0,3.6105358215934844,4.952835407290525],[0,3.6568883707497264,5.095493884734799],0.3]]
    },
    {
      t: 'rods',
      slot: 'glass',
      color: '1b1f21',
      lines: [[[0,3.653798200805977,5.085983319571848],[0,3.6615236256653505,5.109759732479226],0.16]]
    },
    { t: 'rods', slot: 'trim', color: '286f66', lines: [[[-0.86,2.05,0.15],[0.86,2.05,0.15],0.24]] },
    { t: 'rods', slot: 'trim', color: '286f66', lines: [[[0,0.987339452540023,-1.502498883773318],[0,0.5,-1.2],0.09]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2b7a70',
      faces: [
        [[-0.68,0.18,-0.75],[-0.68,0.18,1.35],[-0.68,1.95,0.5],[-0.68,2.35,0.05]],
        [[-0.68,0.18,-0.75],[-0.68,2.35,0.05],[-0.68,2.3,-0.2],[-0.68,1.5,-0.55]],
        [[0.68,0.18,-0.75],[0.68,0.18,1.35],[0.68,1.95,0.5],[0.68,2.35,0.05]],
        [[0.68,0.18,-0.75],[0.68,2.35,0.05],[0.68,2.3,-0.2],[0.68,1.5,-0.55]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '286f66',
      at: [[-0.68,0.18,0.3,0.3,0.14,2.3],[0.68,0.18,0.3,0.3,0.14,2.3],[0,0.5,0.55,1.36,0.7,0.12]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2b6f66',
      lines: [
        [[-1.5,0.1,-3.3],[-1.5,1.35,-3.3],0.07],
        [[1.5,0.1,-3.3],[1.5,1.35,-3.3],0.07],
        [[-1.5,0.1,-1.3],[-1.5,1.35,-1.3],0.07],
        [[1.5,0.1,-1.3],[1.5,1.35,-1.3],0.07],
        [[-1.5,1.2,-3.3],[-1.5,1.2,-1.3],0.025],
        [[1.5,1.2,-3.3],[1.5,1.2,-1.3],0.025],
        [[-1.5,1.2,-3.3],[1.5,1.2,-3.3],0.025]
      ]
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
