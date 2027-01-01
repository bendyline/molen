// Burnaby Village Museum: The little church of Burnaby Village: white board walls under a steep dark roof, a dark brown gable with white braces, and a black bell turret with a spire and cross above the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'burnaby_village_museum',
  title: 'Burnaby Village Museum',
  anchor: [-122.9671289,49.2399955],
  heading: 0.763142,
  description: 'The little church of Burnaby Village: white board walls under a steep dark roof, a dark brown gable with white braces, and a black bell turret with a spire and cross above the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-4.49,-3.63],[-4.46,3.68],[4.36,3.76],[4.47,-3.69]]}], parts: [] };

const design = {
  tone: { wall: 'efede4', trim: 'f2f0e8', roof: '3a3634', base: '8a847a', glass: '39424a', door: '5c4630' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: 'plan',
      h: 3.1,
      floors: 1,
      face: { style: 'gothic', bay: 2.8, w: 0.8, h: 0.6, sillAt: 0.22 },
      faces: { "2": 'blank' },
      base: { h: 0.3, out: 0.08 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.55, verge: 'board', gableColor: '4a3830' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, w: 1.3, h: 2.4, color: '5c4630', surround: 'flat' },
    {
      t: 'sheet',
      slot: 'glass',
      color: '6b5a3a',
      faces: [[[4.62,2.45,0.65],[4.62,2.45,-0.65],[4.62,3,-0.65],[4.62,3,0.65]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'efede4',
      faces: [
        [[5.15,3.05,3.9],[5.15,3.05,-3.9],[5.15,3.35,-3.9],[5.15,3.35,3.9]],
        [[5.1,4.45,2.4],[5.1,4.45,-2.4],[5.1,4.65,-2.4],[5.1,4.65,2.4]],
        [[5.1,4.65,0.1],[5.1,4.65,-0.1],[5.1,6.5,-0.1],[5.1,6.5,0.1]],
        [[5.11,4.65,1.5],[5.11,4.65,1.25],[5.11,5.8,0.1],[5.11,6.1,0.1]],
        [[5.11,4.65,-1.5],[5.11,4.65,-1.25],[5.11,5.8,-0.1],[5.11,6.1,-0.1]]
      ]
    },
    { t: 'box', at: [3.6,6.3,0], size: [1.3,2.1,1.3], color: '26252a', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8d6ce',
      faces: [
        [[4.31,6.9,0.45],[4.31,6.9,-0.45],[4.31,7.1,-0.45],[4.31,7.1,0.45]],
        [[4.31,7.35,0.45],[4.31,7.35,-0.45],[4.31,7.55,-0.45],[4.31,7.55,0.45]],
        [[4.31,7.8,0.45],[4.31,7.8,-0.45],[4.31,8,-0.45],[4.31,8,0.45]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8d6ce',
      faces: [
        [[3.15,6.9,0.71],[4.05,6.9,0.71],[4.05,7.1,0.71],[3.15,7.1,0.71]],
        [[3.15,7.35,0.71],[4.05,7.35,0.71],[4.05,7.55,0.71],[3.15,7.55,0.71]],
        [[3.15,7.8,0.71],[4.05,7.8,0.71],[4.05,8,0.71],[3.15,8,0.71]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8d6ce',
      faces: [
        [[4.05,6.9,-0.71],[3.15,6.9,-0.71],[3.15,7.1,-0.71],[4.05,7.1,-0.71]],
        [[4.05,7.35,-0.71],[3.15,7.35,-0.71],[3.15,7.55,-0.71],[4.05,7.55,-0.71]],
        [[4.05,7.8,-0.71],[3.15,7.8,-0.71],[3.15,8,-0.71],[4.05,8,-0.71]]
      ]
    },
    { t: 'turned', at: [3.6,0], slot: 'roof', color: '26252a', n: 4, layers: [[8.4,1.15],[9,0.7],[11.2,0.05]] },
    { t: 'finial', at: [3.6,11.1,0], h: 1.2, kind: 'cross', color: 'e8e6de' }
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
