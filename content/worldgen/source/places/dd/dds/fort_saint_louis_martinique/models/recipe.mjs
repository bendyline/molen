// Fort Saint Louis (Martinique): Fort Saint-Louis on its rocky headland beside the bay of Fort-de-France: dark battered stone ramparts round the plateau, a high pointed bastion with the flag above the northern front, a low casemate of orange brick, and white barracks inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_saint_louis_martinique',
  title: 'Fort Saint Louis (Martinique)',
  anchor: [-61.0663257,14.5997114],
  heading: 165,
  description: 'Fort Saint-Louis on its rocky headland beside the bay of Fort-de-France: dark battered stone ramparts round the plateau, a high pointed bastion with the flag above the northern front, a low casemate of orange brick, and white barracks inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -68.6,
    z: -118.1,
    step: 12,
    nx: 16,
    h: [-12.5,-10,-7.6,-5.7,-3.6,-1.1,0.2,0.8,0.5,-0.9,-2.4,-3.6,-3.6,-3.4,-11.8,-17,-11.8,-9.5,-7.3,-5.2,-3.7,-2,-0.4,0.4,0.6,-1.1,-3.5,-5.8,-6.3,-8.1,-14.3,-16.9,-11.4,-9.4,-7.7,-6,-4.5,-2.8,-1.2,-0.3,-0.3,-1.7,-4.3,-7.1,-9.2,-12,-15.7,-16.8,-11.2,-8.9,-7.7,-6.5,-5.3,-3.3,-1.5,-0.3,-0.7,-1.9,-4.5,-7,-9,-12.6,-15.6,-16.7,-11.1,-8.8,-7.4,-6.5,-5.4,-3,-1.3,-0.1,-0.6,-1.7,-3.5,-5.6,-8.2,-13,-15.5,-16.6,-11.1,-8.9,-7,-6.1,-4.7,-2.5,-1,0.1,0.2,-0.6,-2.1,-3.8,-7.5,-13.7,-15.6,-16.7,-11.1,-8.6,-6.7,-5.4,-3.8,-1.9,-0.7,0.3,0.8,0.5,-0.5,-2.2,-5.2,-9.9,-12.6,-15.9,-11,-8.3,-6,-4.4,-3,-1.6,-0.3,0.4,0.9,0.8,-0.1,-1.5,-2.9,-4.1,-5.9,-12.7,-11,-8.3,-6.1,-4.1,-2.5,-1.2,0,0.6,0.8,0.6,-0.3,-1.4,-2.7,-3.7,-4.7,-13.1,-11.5,-8.6,-6.2,-4.2,-2.2,-0.9,0.1,0.5,0.4,-0.1,-1.2,-2.1,-2.9,-3.4,-6.4,-15.1,-11.9,-9,-5.8,-3.6,-1.8,-0.6,0,0,-0.4,-1.1,-2.2,-2.7,-3,-3.1,-8.3,-17.3,-11.8,-8.8,-5.4,-3.1,-1.4,-0.2,0,-0.2,-1.1,-2.1,-3.1,-3,-2.8,-2.5,-10.4,-17.8,-11.8,-8.4,-5.1,-2.1,-0.5,0.5,0.4,-0.4,-1.8,-3,-3.7,-3.6,-3.1,-3.3,-12.7,-18.1,-11.6,-7.7,-4.3,-1.3,0.1,0.9,0.9,-0.2,-1.6,-3.3,-4.1,-4.2,-4,-6.8,-15.5,-18.3,-11.7,-7.3,-3.8,-0.9,0.4,0.9,0.9,-0.3,-1.8,-3.6,-4.5,-4.8,-4.6,-7.1,-13.6,-17.9,-11.9,-7.2,-3.6,-1.2,0.2,0.5,0.3,-0.8,-2.3,-4.1,-5.5,-5.5,-4.8,-4.4,-7.7,-16.9,-12.8,-8.9,-5.1,-2.5,-0.7,-0.1,-0.6,-1.7,-3,-4.6,-6.4,-5.5,-4.1,-4,-9.4,-18.9,-13.7,-10.5,-6.9,-4.3,-2.4,-1.5,-1.5,-2.2,-3.4,-4.7,-6,-4.4,-3.9,-4.6,-12.2,-19.3,-14.9,-12.3,-9.6,-6.9,-4.6,-2.9,-2.2,-2.3,-3.1,-4.5,-5,-3.5,-4.5,-6.9,-15.5,-21.5,-17,-15.2,-12.5,-9.6,-6.8,-4.4,-3,-2.8,-3.3,-4.5,-4.5,-3.1,-5.8,-10.4,-18.6,-24.1,-18.7,-17.9,-15.3,-12,-8.8,-6.5,-4.7,-4,-3.9,-4.8,-5.5,-6,-8.5,-14,-21.3,-25.6,-20,-19.5,-17.3,-14.6,-11.4,-9,-7.2,-6.5,-7,-7.8,-8.4,-9.8,-11.9,-17.4,-22.8,-26.5,-20.9,-20.3,-19.2,-17.2,-14.6,-11.9,-10.1,-9,-10.1,-11.4,-12.5,-14.3,-16.8,-20.9,-24.1,-26.8,-21.8,-21.3,-20.9,-19.5,-17.1,-14.2,-12.6,-11.9,-13.1,-14.4,-15.6,-17.5,-19.9,-23.2,-25,-25.9]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'e4dfd4',
    wall2: 'a9683f',
    trim: 'cfc8ba',
    base: '7b6d5e',
    roof: '9a8f80',
    roof2: '7f8f55',
    glass: '3f3a34',
    door: '6a3f2c'
  },
  mat: { wall: 'stucco', wall2: 'brick', trim: 'stucco', base: 'stone_drywall', roof: 'metal_painted', roof2: 'gravel' },
  masses: [
    {
      of: { rect: [-19.6,6.3,12,61.2,0.4] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 2.9, h: 0.68, sillAt: 0.02, lights: [1,1], glass: '6d665d', surround: 'arch' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', rise: 1.4, over: 0.3 }
    },
    {
      of: { rect: [18.1,-42.2,11.8,14,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.56, glass: '5d4a3c', frame: '7c6a58' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', rise: 2.6, over: 0.5 }
    },
    {
      of: { rect: [18.1,-22.2,11.8,10.4,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.56, glass: '5d4a3c', frame: '7c6a58' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', rise: 2.6, over: 0.5 }
    },
    {
      of: { rect: [18.1,-4.3,11.8,10.3,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.56, glass: '5d4a3c', frame: '7c6a58' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', rise: 2.6, over: 0.5 }
    },
    {
      of: { rect: [18.1,13.8,11.8,10.3,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.56, glass: '5d4a3c', frame: '7c6a58' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', rise: 2.6, over: 0.5 }
    },
    {
      of: { rect: [18.1,31.8,11.8,10.4,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.56, glass: '5d4a3c', frame: '7c6a58' },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', rise: 2.6, over: 0.5 }
    },
    {
      of: { rect: [2,53,27.6,13.6,-7] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 4.4, w: 1.3 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 3.8, over: 0.9, color: 'd2c7b2' }
    },
    {
      of: { rect: [-7.6,-80.8,8.4,49.6,19.4] },
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 4, w: 1.2 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.6, over: 0.6, color: 'a3583c' }
    },
    {
      of: { rect: [-29.6,-37.4,8,20,-9.8] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 4, w: 1.2 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, over: 0.6, color: 'a3583c' }
    },
    {
      of: { ring: [[-44,97],[-41,105],[-32,113],[-26,115],[-22,111],[-37,93],[-42,92]] },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 2.2, w: 0.35, h: 0.16, sillAt: 0.6, lights: [1,1] },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'rampart',
      path: [[-54,-114],[-57,-62],[-63,-40],[-57,-16],[-56,26],[-61,48],[-56,68],[-46,90],[-27,112],[-12,131],[6,146],[26,143],[52,133],[69,121],[86,106],[93,90],[97,64],[88,42],[95,18],[103,-12],[104,-31],[91,-45],[78,-57],[70,-84],[76,-103]],
      closed: false,
      h: 8,
      batter: 1.5,
      parapet: { t: 1.8, h: 1.1 },
      walk: 3,
      slope: 2,
      slot: 'base',
      color: '7b6d5e',
      top: '7f8f55'
    },
    {
      t: 'prism',
      of: { ring: [[-30,74],[-31,98],[1,122],[36,100],[34,74]] },
      y: 0,
      h: 11.5,
      inset: 1.5,
      slot: 'base',
      color: '6e6153'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'e4dfd4',
      at: [[18.1,0,-31.35,2.4,5,7.700000000000003],[18.1,0,-13.25,2.4,5,7.5],[18.1,0,4.75,2.4,5,7.699999999999999],[18.1,0,22.75,2.4,5,7.5]]
    },
    {
      t: 'prism',
      of: { ring: [[-24.88,77.2],[-25.72,97.36],[1.16,117.52],[30.56,99.04],[28.88,77.2]] },
      y: 11.35,
      h: 0.5,
      slot: 'roof2',
      color: '7f8f55'
    },
    { t: 'boxes', slot: 'trim', color: 'e8e6df', at: [[1.4,11,114,0.22,9,0.22]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '2f4f9a',
      faces: [
        [[1.5499999999999998,17.2,114],[2.8499999999999996,17.2,114],[2.8499999999999996,19.9,114],[1.5499999999999998,19.9,114]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'f0efeb',
      faces: [
        [[2.8499999999999996,17.2,114],[4.1499999999999995,17.2,114],[4.1499999999999995,19.9,114],[2.8499999999999996,19.9,114]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'c23a36',
      faces: [[[4.15,17.2,114],[5.449999999999999,17.2,114],[5.449999999999999,19.9,114],[4.15,19.9,114]]]
    },
    { t: 'boxes', slot: 'trim', color: 'e8e6df', at: [[-8,0,12,0.22,11,0.22]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '2f4f9a',
      faces: [[[-7.85,8.2,12],[-6.55,8.2,12],[-6.55,10.9,12],[-7.85,10.9,12]]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'f0efeb',
      faces: [[[-6.55,8.2,12],[-5.25,8.2,12],[-5.25,10.9,12],[-6.55,10.9,12]]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'c23a36',
      faces: [[[-5.25,8.2,12],[-3.9499999999999997,8.2,12],[-3.9499999999999997,10.9,12],[-5.25,10.9,12]]]
    },
    { t: 'door', near: 1, mass: 9, edge: 1, w: 1.6, h: 2.6, head: 'round', color: '4a3428' }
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
