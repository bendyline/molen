// Storming of Farnham Castle: Farnham Castle Keep: a wide many-sided shell keep of brown-grey stone with a splayed foot, projecting flat turrets and a ragged wall head, filled with its grassed motte, with the brick-patched gatehouse on the south and a timber shelter over the well inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'storming_of_farnham_castle',
  title: 'Storming of Farnham Castle',
  anchor: [-0.80256265,51.21902364],
  heading: 0,
  description: 'Farnham Castle Keep: a wide many-sided shell keep of brown-grey stone with a splayed foot, projecting flat turrets and a ragged wall head, filled with its grassed motte, with the brick-patched gatehouse on the south and a timber shelter over the well inside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 2.5,
  tone: { wall: '7e7564', wall2: '846253', trim: 'a59c88', base: '6d665a', roof: '6f6a63', roof2: '6c7a3e', door: '33291f' },
  mat: {
    wall: 'stone_drywall',
    wall2: 'brick',
    trim: 'stone_limestone',
    base: 'stone_drywall',
    roof: 'slate',
    roof2: 'gravel'
  },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'prism', of: { circle: [0,0,17.5,20,0] }, y: 0, h: 7.4, inset: 1.1, slot: 'wall', color: '7e7564', band: false },
    { t: 'turned', at: [0,0], slot: 'roof2', color: '6c7a3e', layers: [[7.42,15.4],[7.55,0.3]] },
    {
      t: 'wall',
      path: [[16.3,0],[15.5,5.04],[13.19,9.58],[9.58,13.19],[5.04,15.5],[0,16.3],[-5.04,15.5],[-9.58,13.19],[-13.19,9.58],[-15.5,5.04],[-16.3,0],[-15.5,-5.04],[-13.19,-9.58],[-9.58,-13.19],[-5.04,-15.5],[0,-16.3],[5.04,-15.5],[9.58,-13.19],[13.19,-9.58],[15.5,-5.04]],
      h: [10,10.4,9.6,9.4,10.8,11,9.2,8.8,9.6,10.6,10.2,9,8.6,9.8,11.2,10.8,9.4,9.2,10,10.2],
      color: '7e7564',
      thick: 1.5,
      ragged: 0.08,
      step: 1.3,
      closed: true
    },
    { t: 'prism', of: { rect: [8.55,14.81,6,3.2,-30] }, y: 0, h: 10.6, inset: 0.3, slot: 'wall', color: '6d665a' },
    { t: 'prism', of: { rect: [16.52,4.43,3,2.4,-75] }, y: 0, h: 9, inset: 0.3, slot: 'wall', color: '6d665a' },
    { t: 'prism', of: { rect: [14.01,-9.81,6.4,3.4,-125] }, y: 0, h: 9.6, inset: 0.3, slot: 'wall', color: '6d665a' },
    { t: 'prism', of: { rect: [0,-17.1,3,2.2,-180] }, y: 0, h: 10.2, inset: 0.3, slot: 'wall', color: '6d665a' },
    { t: 'prism', of: { rect: [-13.47,-10.53,5.6,3,-232] }, y: 0, h: 9.4, inset: 0.3, slot: 'wall', color: '6d665a' },
    { t: 'prism', of: { rect: [-16.52,4.43,3.2,2.4,-285] }, y: 0, h: 10, inset: 0.3, slot: 'wall', color: '6d665a' },
    { t: 'prism', of: { rect: [-10.53,13.47,6,3.2,-322] }, y: 0, h: 11.2, inset: 0.3, slot: 'wall', color: '6d665a' },
    { t: 'prism', of: { rect: [0,17.2,9.6,5.4,0] }, y: 0, h: 8.4, inset: 0.3, slot: 'wall', color: '7e7564' },
    {
      t: 'wall',
      path: [[-4.3,19.3],[4.3,19.3]],
      h: [13.4,14.4],
      color: '846253',
      thick: 0.9,
      ragged: 0.05,
      step: 1.5,
      holes: [
        { edge: 0, at: 1.892, sill: 10.2, w: 1.2, h: 1.7, head: 'flat', n: 1 },
        { edge: 0, at: 4.3, sill: 10.2, w: 1.2, h: 1.7, head: 'flat', n: 1 },
        { edge: 0, at: 6.708, sill: 10.2, w: 1.2, h: 1.7, head: 'flat', n: 1 }
      ]
    },
    { t: 'wall', path: [[4.3,19.3],[4.3,15]], h: [15.6,13], color: '7e7564', thick: 1.1, ragged: 0.12, step: 1.5 },
    { t: 'wall', path: [[-4.3,15],[-4.3,19.3]], h: [11,12.6], color: '7e7564', thick: 1.1, ragged: 0.2, step: 1.5 },
    { t: 'box', at: [0,0,20.02], size: [2.2,3.4,0.2], color: '2a231c', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,3.4,20.05], size: [2.8,0.4,0.3], color: 'a59c88', deg: 0 },
    { t: 'box', at: [-3.4,7.45,-4.4], size: [0.28,2.6,0.28], color: '6f5a43', deg: 0 },
    { t: 'box', at: [-3.4,7.45,0.3999999999999999], size: [0.28,2.6,0.28], color: '6f5a43', deg: 0 },
    { t: 'box', at: [0,7.45,-4.4], size: [0.28,2.6,0.28], color: '6f5a43', deg: 0 },
    { t: 'box', at: [0,7.45,0.3999999999999999], size: [0.28,2.6,0.28], color: '6f5a43', deg: 0 },
    { t: 'box', at: [3.4,7.45,-4.4], size: [0.28,2.6,0.28], color: '6f5a43', deg: 0 },
    { t: 'box', at: [3.4,7.45,0.3999999999999999], size: [0.28,2.6,0.28], color: '6f5a43', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '726d66',
      faces: [
        [[-4.2,10,1.3],[4.2,10,1.3],[4.2,12.2,-2],[-4.2,12.2,-2]],
        [[4.2,10,-5.3],[-4.2,10,-5.3],[-4.2,12.2,-2],[4.2,12.2,-2]],
        [[4.2,10,1.3],[4.2,10,-5.3],[4.2,12.2,-2]],
        [[-4.2,10,-5.3],[-4.2,10,1.3],[-4.2,12.2,-2]],
        [[4.2,10,1.3],[-4.2,10,1.3],[-4.2,10,-5.3],[4.2,10,-5.3]]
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
