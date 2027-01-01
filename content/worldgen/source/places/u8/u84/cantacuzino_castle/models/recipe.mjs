// Cantacuzino Castle: Neo-Romanian palace in Busteni: grey-brown stone ranges with round-arched windows and a columned loggia under broad red tile roofs, and a tall square tower with an arched belvedere and pyramid roof, above a stone terrace wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cantacuzino_castle',
  title: 'Cantacuzino Castle',
  anchor: [25.54288687,45.41393121],
  heading: -63.43494882,
  description: 'Neo-Romanian palace in Busteni: grey-brown stone ranges with round-arched windows and a columned loggia under broad red tile roofs, and a tall square tower with an arched belvedere and pyramid roof, above a stone terrace wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[2.75,25.7],[0.97,25.89],[2.2,32.54],[33.69,26.64],[32.09,18.77],[2.75,24.29]]}],
  parts: [],
  ground: {
    x: -42,
    z: -29.6,
    step: 6,
    nx: 16,
    h: [-10.1,-9.7,-9.2,-8.7,-8.4,-8.1,-7.9,-7.6,-7.2,-7,-6.9,-6.9,-6.8,-6.9,-7.1,-7.4,-9,-8.4,-7.9,-7.4,-7,-6.7,-6.4,-6.1,-5.8,-5.5,-5.4,-5.3,-5.3,-5.4,-5.5,-5.8,-7.7,-7.1,-6.5,-6.1,-5.6,-5.3,-5,-4.7,-4.3,-4,-3.8,-3.7,-3.7,-3.7,-3.8,-4.1,-6.3,-5.7,-5.2,-4.7,-4.2,-3.8,-3.5,-3.1,-2.8,-2.4,-2.1,-2,-2,-2,-2.1,-2.3,-4.9,-4.3,-3.8,-3.3,-2.8,-2.3,-1.9,-1.5,-1.2,-0.8,-0.4,-0.2,-0.2,-0.2,-0.4,-0.6,-3.4,-2.9,-2.3,-1.8,-1.3,-0.8,-0.3,0.1,0.6,1,1.3,1.6,1.6,1.5,1.3,1,-1.8,-1.2,-0.7,-0.1,0.3,0.9,1.5,2,2.4,2.9,3.1,3.3,3.3,3.2,3,2.8,-0.1,0.5,1.1,1.6,2.1,2.7,3.3,3.9,4.3,4.5,4.7,4.9,5,4.9,4.8,4.7,1.7,2.3,2.9,3.4,4,4.5,5.1,5.6,5.9,6.2,6.4,6.6,6.8,6.8,6.7,6.5,3.6,4.2,4.8,5.3,5.8,6.3,6.7,7.2,7.6,7.9,8.1,8.3,8.5,8.6,8.5,8.4,5.6,6.2,6.7,7.1,7.6,8,8.4,8.9,9.3,9.6,9.9,10.1,10.2,10.4,10.4,10.2,7.6,8.1,8.6,9,9.4,9.8,10.2,10.6,11.1,11.4,11.6,11.8,12,12.2,12.3,12.1,9.6,10.1,10.5,11,11.4,11.9,12.2,12.5,12.9,13.2,13.5,13.7,13.8,14,14.1,13.9]
  }
};

const design = {
  front: 8,
  tone: { wall: 'a39380', wall2: '8f8476', trim: 'ddcfb4', roof: 'a04c36', base: '85796a', glass: '2f3538', door: '53372a' },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-22,-8,30,22,0] },
      h: 12,
      floors: 3,
      face: { style: 'romanesque', bay: 3.4, w: 1.3, h: 0.6, trim: 'ddcfb4' },
      base: { h: 1.4 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', rise: 4.6, over: 1 }
    },
    {
      of: { rect: [-13.5,0,16.5,10,0] },
      h: 13.2,
      floors: 3,
      face: { style: 'romanesque', bay: 3.4, w: 1.3, h: 0.6, trim: 'ddcfb4' },
      base: { h: 1.4 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', rise: 3.6, over: 1 },
      y: 0.02
    },
    {
      of: { rect: [-27,-20,12,9,0] },
      h: 14.5,
      floors: 4,
      face: { style: 'romanesque', bay: 3.4, w: 1.3, h: 0.6, trim: 'ddcfb4' },
      base: { h: 1.4 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', rise: 3.8, over: 1 }
    },
    {
      of: { rect: [12,-12,42,13,0] },
      h: 10.4,
      floors: 3,
      face: { style: 'romanesque', bay: 3.4, w: 1.3, h: 0.6, trim: 'ddcfb4' },
      base: { h: 1.4 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', rise: 3.8, over: 1 }
    },
    {
      of: { rect: [32,3,13,34,0] },
      h: 11,
      floors: 3,
      face: { style: 'romanesque', bay: 3.4, w: 1.3, h: 0.6, trim: 'ddcfb4' },
      base: { h: 1.4 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', rise: 3.8, over: 1 }
    },
    {
      of: { rect: [33,22,8.4,8.4,0] },
      h: 21,
      floors: [4,4,4,4,4],
      face: { style: 'arched', bay: 8, n: 1, w: 1.2, h: 0.5, trim: 'ddcfb4' },
      base: { h: 1.4 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [33,22,8.4,8.4,0] },
      y: 21,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 1.7, h: 0.82, glass: '2a2622', frame: 'ddcfb4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', rise: 4, over: 1.4, finial: 'spire' }
    },
    {
      of: 'plan',
      near: 1,
      h: 3.6,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 1, edge: 0, depth: 2.2, h: 4.6, bay: 3.3, w: 2.4, roofColor: 'a04c36' },
    { t: 'balustrade', mass: 1, edge: 0, kind: 'stone', y: 4.8, d: 2 },
    {
      t: 'colonnade',
      mass: 1,
      edge: 0,
      y: 5.2,
      h: 3.8,
      depth: 1.2,
      bay: 3.3,
      r: 0.18,
      color: 'ddcfb4',
      roofColor: 'a04c36'
    },
    { t: 'door', mass: 3, edge: 0, w: 2.2, h: 3.6, head: 'round', steps: 4, x: 12 },
    { t: 'dormers', mass: 0, edges: [0,2,3], bay: 6, w: 1.4, h: 1.1, roof: 'hip' },
    { t: 'dormers', mass: 3, edges: [0,2], bay: 7, w: 1.4, h: 1.1, roof: 'hip' },
    {
      t: 'chimneys',
      at: [[-30,-8,18,1,1],[-18,-12,18.4,1,1],[4,-12,15.8,1,1],[20,-12,15.8,1,1],[32,-2,16.4,1,1],[32,11,16.4,1,1]],
      color: 'b59f86'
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
