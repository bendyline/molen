// The Granville Hotel, Ramsgate: E. W. Pugin’s tall yellow-brown brick hotel on Victoria Parade: tall gables at both ends and two smaller ones between, big ribbed chimneys, white dormers in a slate roof, iron balconies and a long white colonnade at the ground.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_granville_hotel_ramsgate',
  title: 'The Granville Hotel, Ramsgate',
  anchor: [1.42670948,51.33564716],
  heading: 45,
  description: 'E. W. Pugin’s tall yellow-brown brick hotel on Victoria Parade: tall gables at both ends and two smaller ones between, big ribbed chimneys, white dormers in a slate roof, iron balconies and a long white colonnade at the ground.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '9a7c55', roof: '535a63', trim: 'ded5c2', base: 'cfc7b4', glass: '2b333b', door: '3a2c22', wall2: '8a5a42' },
  mat: { wall: 'brick', roof: 'slate', wall2: 'brick' },
  masses: [
    {
      of: {
        ring: [[31.9,35],[31.9,-19.3],[-31.5,-19.2],[-31.5,3],[-19.9,3],[-20.1,-9],[-6.3,-9],[-6.5,-5.5],[4.9,-5.5],[6.8,-6.6],[6.9,7.3],[12.1,7.3],[12.1,13.4],[17.9,13.4],[17.9,20],[4,22],[4,35]]
      },
      h: 17,
      floors: [4.2,3.5,3.3,3.1,2.9],
      face: { style: 'victorian', bay: 3.4, w: 1.3, h: 0.62, head: 'segment', surround: 'lintel' },
      courses: [1,4],
      cornice: 'corbel',
      roof: { type: 'mansard', lower: 2.4, lowerRise: 3.6, upper: 20, over: 0.4 }
    },
    {
      of: { rect: [27.6,29.7,9.4,11,0] },
      h: 19.6,
      y: 0.02,
      floors: [4.2,3.5,3.3,3.1,2.8,2.7],
      face: { style: 'victorian', bay: 3.1, w: 1.2, h: 0.62, head: 'segment' },
      courses: [1,4],
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [27.6,-14,9.4,11,0] },
      h: 18.4,
      y: 0.02,
      floors: [4.2,3.5,3.3,3.1,2.3,2],
      face: { style: 'victorian', bay: 3.1, w: 1.2, h: 0.62, head: 'segment' },
      courses: [1,4],
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.2, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'veranda', mass: 0, edge: 0, depth: 2.6, h: 3.9, bay: 3.4, r: 0.16, roofColor: '9da3a8' },
    { t: 'balcony', mass: 0, edge: 0, u: 0.5, w: 33, y: 7.7, depth: 0.9, color: 'ded5c2', rail: '26282c' },
    { t: 'balcony', mass: 0, edge: 0, u: 0.5, w: 33, y: 14.1, depth: 0.7, color: 'ded5c2', rail: '26282c' },
    {
      t: 'gable',
      mass: 0,
      edge: 0,
      u: 0.37,
      w: 5,
      h: 2.6,
      rise: 2.8,
      color: 'd3c4a0',
      window: { w: 1.2, h: 1.5, y: 0.7 }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 0,
      u: 0.63,
      w: 5,
      h: 2.6,
      rise: 2.8,
      color: 'd3c4a0',
      window: { w: 1.2, h: 1.5, y: 0.7 }
    },
    { t: 'dormers', mass: 0, edge: 0, bay: 3.6, w: 1.4, h: 1.4, in: 0.5, roof: 'gable' },
    { t: 'bay', mass: 0, edge: 0, u: 0.24, w: 3.6, depth: 1.1, y: 4.2, h: 12.8, floors: 4, shape: 'cant', roof: 'flat' },
    { t: 'bay', mass: 0, edge: 0, u: 0.5, w: 3.6, depth: 1.1, y: 4.2, h: 12.8, floors: 4, shape: 'cant', roof: 'flat' },
    { t: 'bay', mass: 0, edge: 0, u: 0.76, w: 3.6, depth: 1.1, y: 4.2, h: 12.8, floors: 4, shape: 'cant', roof: 'flat' },
    { t: 'portico', mass: 0, edge: 0, u: 0.5, w: 5.4, depth: 3.4, h: 4.2, n: 4, r: 0.2, ped: 1.2 },
    {
      t: 'chimneys',
      at: [[26,22,27,3,1.3,90],[26,12,25.5,3.2,1.3,90],[26,2,25.5,3.2,1.3,90],[26,-8,25.5,3,1.3,90],[6,-14,24.5,2.6,1.2,0],[-14,-14,24.5,2.6,1.2,0]]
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
