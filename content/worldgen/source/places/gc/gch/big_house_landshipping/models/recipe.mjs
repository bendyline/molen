// Big House, Landshipping: The roofless grey shell of a mine owner’s mansion beside the estuary, with rows of square window holes and two rounded bows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'big_house_landshipping',
  title: 'Big House, Landshipping',
  anchor: [-4.88263495,51.76928733],
  heading: 71.565,
  description: 'The roofless grey shell of a mine owner’s mansion beside the estuary, with rows of square window holes and two rounded bows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  bury: 0.65,
  tone: { wall: '9b928a', trim: 'b3aaa0', roof: '6a645e', base: '7d766e', glass: '23282c' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[1,3,2,2,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      closed: true,
      thick: 0.65,
      ragged: 0.14,
      step: 1.3,
      h: [7.6,7.8,7.4,7.6,7,6.6,6,5.4,6.8,7.6,7.2,7.6],
      path: [[-6.5,2.6],[-7.6,4.2],[-7.6,5.8],[-6.4,7.2],[-5.1,7.6],[7.7,7.2],[7.6,-1.6],[2.6,-1.5],[2.4,-7.6],[-5.4,-7.3],[-7.6,-5.2],[-7.6,-3.4],[-6.6,-2.2],[-5.3,-1.6],[-5.1,2.5]],
      holes: [
        { edge: 4, at: 2.2, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 4, at: 2.2, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 4, at: 5.4, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 4, at: 5.4, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 4, at: 8.6, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 4, at: 8.6, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 4, at: 10.8, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 4, at: 10.8, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 5, at: 2, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 5, at: 2, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 5, at: 4.6, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 5, at: 4.6, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 5, at: 6.8, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 5, at: 6.8, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 7, at: 1.8, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 7, at: 1.8, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 7, at: 4.4, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 7, at: 4.4, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 8, at: 2, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 8, at: 2, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 8, at: 5.6, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 8, at: 5.6, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 14, at: 2, w: 1.1, h: 1.5, sill: 1, head: 'flat' },
        { edge: 14, at: 2, w: 1.1, h: 1.4, sill: 4.1, head: 'flat' },
        { edge: 1, at: 0.8, w: 0.8, h: 1.4, sill: 1, head: 'flat' },
        { edge: 1, at: 0.8, w: 0.8, h: 1.3, sill: 4.1, head: 'flat' },
        { edge: 2, at: 0.8, w: 0.8, h: 1.4, sill: 1, head: 'flat' },
        { edge: 2, at: 0.8, w: 0.8, h: 1.3, sill: 4.1, head: 'flat' },
        { edge: 10, at: 0.8, w: 0.8, h: 1.4, sill: 1, head: 'flat' },
        { edge: 10, at: 0.8, w: 0.8, h: 1.3, sill: 4.1, head: 'flat' }
      ]
    },
    {
      t: 'rods',
      color: '8a9094',
      lines: [
        [[-8.6,0,-4],[-8.6,7,-4],0.06],
        [[-8.6,0,-1],[-8.6,7,-1],0.06],
        [[-8.6,0,2],[-8.6,7,2],0.06],
        [[-8.6,2.2,-4],[-8.6,2.2,2],0.05],
        [[-8.6,4.4,-4],[-8.6,4.4,2],0.05],
        [[-8.6,6.6,-4],[-8.6,6.6,2],0.05]
      ]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
