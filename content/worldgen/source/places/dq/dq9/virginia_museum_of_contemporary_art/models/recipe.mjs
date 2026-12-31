// Virginia Museum of Contemporary Art: The new house of the Virginia Museum of Contemporary Art on the Virginia Wesleyan campus: a long glazed ground floor under a floating upper storey behind narrow upright metal fins, with plain concrete gallery blocks behind and at the right. The building is not on the map yet; it stands on the free strip between the parking lot and Smith Drive, which is an estimate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'virginia_museum_of_contemporary_art',
  title: 'Virginia Museum of Contemporary Art',
  anchor: [-76.189487,36.8698203],
  heading: 0.29670597283903605,
  description: 'The new house of the Virginia Museum of Contemporary Art on the Virginia Wesleyan campus: a long glazed ground floor under a floating upper storey behind narrow upright metal fins, with plain concrete gallery blocks behind and at the right. The building is not on the map yet; it stands on the free strip between the parking lot and Smith Drive, which is an estimate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28,
    z: -41.5,
    step: 6,
    nx: 11,
    h: [0.6,0.6,0.7,0.8,1,1.1,1.3,1.4,1.4,1.3,1.1,0.5,0.5,0.7,0.9,1.1,1.2,1.4,1.4,1.4,1.4,1.1,0.5,0.6,0.8,1,1.2,1.3,1.4,1.4,1.4,1.4,1.1,0.3,0.5,0.8,1.1,1.2,1.3,1.3,1.3,1.2,1.2,1,0.2,0.4,0.6,0.8,0.9,1,1.1,1.1,1.1,1,0.9,0.1,0.2,0.4,0.5,0.6,0.7,0.6,0.6,0.7,0.8,0.8,0.1,0.1,0.2,0.2,0.2,0.2,0.2,0.1,0.2,0.4,0.5,0,-0.1,-0.1,0,0,0,-0.1,-0.2,-0.1,0.1,0.3,0.2,0,-0.2,-0.3,-0.3,-0.2,-0.1,-0.1,0,0.1,0.2,0.4,0.2,0.1,0,-0.1,-0.1,-0.1,0,0.1,0.3,0.4,0.6,0.5,0.4,0.3,0.3,0.3,0.4,0.4,0.4,0.4,0.5,0.9,0.8,0.7,0.6,0.7,0.8,0.9,0.9,1,0.9,0.8,1.3,1.1,1,0.8,0.9,1.1,1.3,1.5,1.6,1.4,1.2,1.5,1.3,1.2,1.1,1.1,1.2,1.4,1.6,1.8,1.6,1.4]
  }
};

const design = {
  deg: -60,
  front: 0,
  tone: {
    wall: 'c5c8c5',
    wall2: 'cfc7b8',
    trim: 'd5d8d5',
    roof: 'aeb0ac',
    base: '8f8e88',
    glass: '36454a',
    door: '2f3638',
    metal: 'b7bcbb'
  },
  mat: { wall: 'metal_painted', wall2: 'concrete_panel', trim: 'metal_painted', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [3.35,5.4,44,10.4,-60] },
      h: 3.5,
      floors: 1,
      face: { style: 'curtain', bay: 2.2, glass: '36454a', frame: '6a7274' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [4.39,6,48,12.6,-60] },
      y: 3.5,
      h: 5.1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: 'b9bdbb' }
    },
    {
      of: { rect: [-5.72,-3.3,48,14,-60] },
      h: 8.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [11.9,-26.61,13,20,-60] },
      h: 8.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-4.23,3.33,15,9,-60] },
      y: 0,
      h: 10.7,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'base',
      color: '7f827f',
      faces: [[[-13.07,3.44,23.63],[10.93,3.44,-17.94],[21.84,3.44,-11.64],[-2.16,3.44,29.93]]]
    },
    { t: 'fins', near: 1, mass: 1, edges: [0,1,3], bay: 1.05, w: 0.09, d: 0.42, y: 0.02, h: 5.35, color: 'd7dad7' },
    { t: 'boxes', slot: 'door', color: '20282b', at: [[6.16,0,11.06,4.4,3,0.2,-60]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'door',
      color: '3a4143',
      at: [[15,7.2,1.27,4.4,0.42,0.1,-60],[14.8,6.5,1.61,4,0.42,0.1,-60],[15.2,5.8,0.92,4.8,0.42,0.1,-60],[16.4,5.1,-1.16,7.2,0.42,0.1,-60]]
    },
    { t: 'boxes', near: 1, slot: 'door', color: '4f8fb5', at: [[-0.64,2.2,28.5,2.4,5,0.12,-60]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'base',
      at: [[2.86,0,27.05,2.2,0.75,0.9,-60],[4.86,0,23.59,2.2,0.75,0.9,-60],[6.86,0,20.12,2.2,0.75,0.9,-60]]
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
