// South Bay Salt Works: Solar salt works on south San Diego Bay: tall white salt stacks with conveyors beside the weathered mill house with its raised headhouse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'south_bay_salt_works',
  title: 'South Bay Salt Works',
  anchor: [-117.0903039,32.5997979],
  heading: -90,
  description: 'Solar salt works on south San Diego Bay: tall white salt stacks with conveyors beside the weathered mill house with its raised headhouse.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c6c3b8', wall2: '8a6a55', trim: '6d5548', roof: '7b776f', base: 'e9ebea', glass: '39434b', door: '3a332e' },
  mat: { wall: 'wood_painted_lap', wall2: 'wood_vertical', roof: 'metal_standing_seam', base: 'stucco' },
  masses: [
    {
      of: { ring: [[-1.5,-2.5],[-14.5,-2.5],[-14.5,11],[-1.5,11]] },
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 3.6 },
      roof: { type: 'gable', pitch: 24 }
    },
    {
      of: { ring: [[18,-11.5],[9,-11.5],[9,10],[18,10]] },
      h: 6,
      floors: 2,
      face: 'mill',
      roof: { type: 'gable', pitch: 24, dir: 90 }
    },
    {
      of: { ring: [[7,-2],[-1,-2],[-1,9],[7,9]] },
      h: 16,
      floors: 4,
      face: { style: 'mill', bay: 3, w: 0.9 },
      roof: { type: 'gable', pitch: 30, dir: 90 }
    },
    {
      of: { ring: [[5,0.5],[0,0.5],[0,5.5],[5,5.5]] },
      y: 16,
      h: 5.5,
      floors: 1,
      face: { style: 'mill', bay: 2.5, w: 0.8 },
      roof: { type: 'gable', pitch: 30 }
    },
    {
      of: { ring: [[-1.4,-12],[-19.5,-12],[-19.5,-8],[-1.4,-8]] },
      h: 3.8,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'gable', pitch: 20 }
    },
    {
      of: { ring: [[7.3,14],[-2,14],[-2,25],[7.3,25]] },
      h: 4,
      floors: 1,
      face: 'cottage',
      roof: { type: 'gable', pitch: 26, dir: 90 }
    },
    {
      of: { ring: [[18,12],[11,12],[11,23],[18,23]] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: 'cottage',
      roof: { type: 'gable', pitch: 26, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'rock',
      at: [-8,-40],
      w: 34,
      d: 22,
      h: 12,
      shape: [[0,1],[0.34,0.7],[0.68,0.36],[1,0.04]],
      rough: 0.05,
      seed: 2,
      color: 'e9ebea',
      slot: 'base',
      deg: 34
    },
    {
      t: 'rock',
      at: [22,-34],
      w: 24,
      d: 20,
      h: 9.5,
      shape: [[0,1],[0.34,0.7],[0.68,0.36],[1,0.04]],
      rough: 0.05,
      seed: 5,
      color: 'e9ebea',
      slot: 'base',
      deg: 85
    },
    {
      t: 'rock',
      at: [-38,-32],
      w: 20,
      d: 16,
      h: 7,
      shape: [[0,1],[0.34,0.7],[0.68,0.36],[1,0.04]],
      rough: 0.05,
      seed: 8,
      color: 'e9ebea',
      slot: 'base',
      deg: 136
    },
    {
      t: 'rods',
      color: '6e4a3a',
      lines: [
        [[-28,0.5,-30],[1,17,1],0.45],
        [[-28,0.5,-27.6],[1,15.6,3],0.18],
        [[-18,0,-23],[-18,6.2,-21],0.2],
        [[-8,0,-13],[-8,11.5,-10.5],0.22]
      ]
    },
    {
      t: 'rods',
      color: '5d4638',
      lines: [[[-44,0,-20],[-44,15,-20],0.3],[[-44,15,-20],[-20,9,-38],0.2],[[-47,0,-18],[-44,14,-20],0.15]]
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
