// Crookston Castle: X-plan ruin on its mound: one corner tower stands to full height with a railed viewing platform, beside a broken central block with arched openings and low stumps of the other towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'crookston_castle',
  title: 'Crookston Castle',
  anchor: [-4.35584933,55.83513026],
  heading: 26.56505118,
  description: 'X-plan ruin on its mound: one corner tower stands to full height with a railed viewing platform, beside a broken central block with arched openings and low stumps of the other towers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8d877b', trim: 'a29b8c', base: '7a746a', glass: '222220', metal: '3a3c3e' },
  mat: { wall: 'stone_ashlar', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [6.2,-5.1,6.8,6.6,3] },
      h: 17.6,
      floors: 4,
      face: { style: 'slits', bay: 3.4, w: 0.9, h: 0.3, sillAt: 0.4 },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5 }
    },
    { of: { rect: [7.2,5.6,6,5.6,0] }, h: 3.8, face: 'blank', roof: { type: 'flat', parapet: 0.3 }, y: 0.02 },
    { of: { rect: [-8.6,4,4,4,0] }, h: 3.2, face: 'blank', roof: { type: 'flat', parapet: 0.3 }, y: 0.02 }
  ],
  parts: [
    {
      t: 'wall',
      path: [[2.8,-5.8],[-7,-5.7]],
      h: 11.5,
      thick: 1.6,
      ragged: 0.2,
      step: 1.5,
      holes: [
        { edge: 0, at: 5, n: 2, bay: 3.6, sill: 6, h: 2, w: 1.3, head: 'round' },
        { edge: 0, at: 5, n: 1, bay: 3, sill: 2, h: 1.2, w: 1, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-9.8,-3.4],[-9.6,2]],
      h: 8.5,
      thick: 1.6,
      ragged: 0.3,
      step: 1.5,
      holes: [{"edge":0,"at":2.7,"n":1,"bay":2,"sill":3.6,"h":1.8,"w":1.2,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-7,5.6],[4.6,5.4]],
      h: 9.4,
      thick: 1.6,
      ragged: 0.34,
      step: 1.5,
      holes: [
        { edge: 0, at: 5.8, n: 3, bay: 3.2, sill: 4.6, h: 1.8, w: 1.2, head: 'round' },
        { edge: 0, at: 5.8, n: 1, bay: 2, sill: 0, h: 2.4, w: 1.4, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[7.6,2.8],[7.4,-2]],
      h: 12,
      thick: 1.6,
      ragged: 0.25,
      step: 1.5,
      holes: [{"edge":0,"at":2.4,"n":1,"bay":2,"sill":5.5,"h":2.4,"w":1.6,"head":"round"}]
    },
    { t: 'wall', path: [[-7,-5.7],[-7.1,-3.5],[-10.8,-3.5]], h: 6, thick: 1.6, ragged: 0.4, step: 1.5, holes: [] },
    {
      t: 'rods',
      color: '3a3c3e',
      lines: [
        [[3.2,19.4,-8.1],[9.4,19.4,-8.4],0.07],
        [[3.2,18,-8.1],[3.2,19.4,-8.1],0.05],
        [[4.44,18,-8.16],[4.44,19.4,-8.16],0.05],
        [[5.68,18,-8.22],[5.68,19.4,-8.22],0.05],
        [[6.92,18,-8.28],[6.92,19.4,-8.28],0.05],
        [[8.16,18,-8.34],[8.16,19.4,-8.34],0.05],
        [[9.4,19.4,-8.4],[9.2,19.4,-2],0.07],
        [[9.4,18,-8.4],[9.4,19.4,-8.4],0.05],
        [[9.36,18,-7.12],[9.36,19.4,-7.12],0.05],
        [[9.32,18,-5.84],[9.32,19.4,-5.84],0.05],
        [[9.28,18,-4.56],[9.28,19.4,-4.56],0.05],
        [[9.24,18,-3.2800000000000002],[9.24,19.4,-3.2800000000000002],0.05],
        [[9.2,19.4,-2],[3,19.4,-1.8],0.07],
        [[9.2,18,-2],[9.2,19.4,-2],0.05],
        [[7.959999999999999,18,-1.96],[7.959999999999999,19.4,-1.96],0.05],
        [[6.72,18,-1.92],[6.72,19.4,-1.92],0.05],
        [[5.4799999999999995,18,-1.8800000000000001],[5.4799999999999995,19.4,-1.8800000000000001],0.05],
        [[4.24,18,-1.84],[4.24,19.4,-1.84],0.05],
        [[3,19.4,-1.8],[3.2,19.4,-8.1],0.07],
        [[3,18,-1.8],[3,19.4,-1.8],0.05],
        [[3.04,18,-3.06],[3.04,19.4,-3.06],0.05],
        [[3.08,18,-4.32],[3.08,19.4,-4.32],0.05],
        [[3.12,18,-5.58],[3.12,19.4,-5.58],0.05],
        [[3.16,18,-6.84],[3.16,19.4,-6.84],0.05]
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
