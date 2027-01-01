// Castle of Biar: Castle of Biar: a hilltop castle of ochre rubble with crenellated curtain walls, several round towers and a tall square Almohad keep.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_biar',
  title: 'Castle of Biar',
  anchor: [-0.76469093,38.63126528],
  heading: -84.80557109,
  description: 'Castle of Biar: a hilltop castle of ochre rubble with crenellated curtain walls, several round towers and a tall square Almohad keep.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.2,
    z: -20.6,
    step: 6,
    nx: 11,
    h: [-0.8,-0.8,-1,-1.3,-1.6,-2.1,-2.6,-3.3,-4.2,-5.1,-6.3,-0.2,-0.2,-0.3,-0.6,-0.9,-1.4,-1.9,-2.6,-3.5,-4.3,-5.6,0.4,0.4,0.4,0.1,-0.2,-0.7,-1.2,-1.9,-2.8,-3.6,-4.8,0.9,1,0.9,0.7,0.4,-0.1,-0.7,-1.4,-2.4,-3.3,-4.5,1,1.2,1.2,1,0.7,0.2,-0.4,-1,-2,-3,-4.2,1.1,1.3,1.5,1.3,1,0.6,0,-0.7,-1.8,-2.8,-4.1,1,1.2,1.4,1.1,0.9,0.4,-0.2,-0.8,-1.9,-3,-4.2,0.6,0.8,1.1,0.9,0.7,0.3,-0.3,-0.9,-2,-3.1,-4.3,0.2,0.5,0.7,0.5,0.2,-0.1,-0.7,-1.3,-2.4,-3.5,-4.7]
  }
};

const design = {
  tone: { wall: 'ad9575', base: '8c7a62', trim: 'b7a283' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[12.3,-12.5],[8.2,-14.2],[6.3,-12.4],[-11.3,-12.5],[-16.3,-12.6],[-16.5,-8.2],[-21,-4.8],[-20,2.6],[-17,1.5],[-16.7,-4.9],[-13.7,2],[-8,8.6],[-1.7,10.6],[3.5,10.8],[13.6,12.4]],
      h: 8.6,
      thick: 1.4,
      crenel: { w: 0.9, gap: 0.8, h: 1 }
    },
    {
      t: 'wall',
      path: [[13,5],[12.4,-4.5],[5,-8],[12,-9],[12.3,-12.5]],
      h: 8.6,
      thick: 1.4,
      crenel: { w: 0.9, gap: 0.8, h: 1 }
    },
    {
      t: 'wall',
      path: [[14,17],[3,15],[-9,13.5],[-18,7],[-25,3],[-25.5,-8],[-19,-15],[-8,-16]],
      h: 3.6,
      thick: 1.2,
      color: 'a0896b'
    },
    { t: 'prism', of: { rect: [17.8,9.2,10,9.6,0] }, y: -2, h: 21, inset: 0.35, slot: 'wall', color: '9c8264' },
    {
      t: 'wall',
      path: [[13.2,13.6],[22.4,13.6],[22.4,4.8],[13.2,4.8]],
      h: 19.9,
      thick: 0.7,
      closed: true,
      color: '9c8264',
      crenel: { w: 1.1, gap: 0.9, h: 1.1 }
    },
    { t: 'box', at: [17.8,13.4,13.82], size: [1,1.5,0.3], color: '2a241d', deg: 0 },
    { t: 'box', at: [17.8,13.4,4.58], size: [1,1.5,0.3], color: '2a241d', deg: 0 },
    { t: 'box', at: [22.62,13.4,9.2], size: [0.3,1.5,1], color: '2a241d', deg: 0 },
    { t: 'box', at: [17.8,8.5,13.95], size: [0.5,1.2,0.3], color: '2a241d', deg: 0 },
    { t: 'box', at: [22.75,9,9.2], size: [0.3,1.2,0.5], color: '2a241d', deg: 0 },
    { t: 'flag', at: [15,6.5], y: 19.9, h: 4 },
    { t: 'flag', at: [20.5,11.5], y: 19.9, h: 4 },
    {
      t: 'turned',
      at: [10.4,-12.4],
      slot: 'wall',
      color: 'ad9575',
      layers: [[-2,4.012],[3,3.4],[15.5,3.1959999999999997]]
    },
    {
      t: 'wall',
      path: [[13.46,-12.4],[13.05,-10.87],[11.93,-9.75],[10.4,-9.34],[8.87,-9.75],[7.75,-10.87],[7.34,-12.4],[7.75,-13.93],[8.87,-15.05],[10.4,-15.46],[11.93,-15.05],[13.05,-13.93]],
      h: 15.8,
      thick: 0.6,
      closed: true,
      color: 'ad9575',
      crenel: { w: 0.8, gap: 0.6, h: 0.9 }
    },
    { t: 'turned', at: [-13.4,-11.6], slot: 'wall', color: 'ad9575', layers: [[-2,3.776],[3,3.2],[11,3.008]] },
    {
      t: 'wall',
      path: [[-10.52,-11.6],[-10.91,-10.16],[-11.96,-9.11],[-13.4,-8.72],[-14.84,-9.11],[-15.89,-10.16],[-16.28,-11.6],[-15.89,-13.04],[-14.84,-14.09],[-13.4,-14.48],[-11.96,-14.09],[-10.91,-13.04]],
      h: 11.3,
      thick: 0.6,
      closed: true,
      color: 'ad9575',
      crenel: { w: 0.8, gap: 0.6, h: 0.9 }
    },
    {
      t: 'turned',
      at: [-20.2,-0.5],
      slot: 'wall',
      color: 'ad9575',
      layers: [[-2,2.9499999999999997],[3,2.5],[9.6,2.3499999999999996]]
    },
    {
      t: 'wall',
      path: [[-17.95,-0.5],[-18.25,0.62],[-19.07,1.45],[-20.2,1.75],[-21.32,1.45],[-22.15,0.62],[-22.45,-0.5],[-22.15,-1.62],[-21.32,-2.45],[-20.2,-2.75],[-19.07,-2.45],[-18.25,-1.63]],
      h: 9.9,
      thick: 0.6,
      closed: true,
      color: 'ad9575',
      crenel: { w: 0.8, gap: 0.6, h: 0.9 }
    },
    { t: 'turned', at: [-2,10.4], slot: 'wall', color: 'ad9575', layers: [[-2,3.54],[3,3],[11,2.82]] },
    {
      t: 'wall',
      path: [[0.7,10.4],[0.34,11.75],[-0.65,12.74],[-2,13.1],[-3.35,12.74],[-4.34,11.75],[-4.7,10.4],[-4.34,9.05],[-3.35,8.06],[-2,7.7],[-0.65,8.06],[0.34,9.05]],
      h: 11.3,
      thick: 0.6,
      closed: true,
      color: 'ad9575',
      crenel: { w: 0.8, gap: 0.6, h: 0.9 }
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
