// Glen Garioch Distillery: Glen Garioch distillery at Oldmeldrum: grey granite ranges with slate roofs, the long maltings on King Street, kilns topped by square louvred vents, a black steel chimney and the gable house with the name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glen_garioch_distillery',
  title: 'Glen Garioch Distillery',
  anchor: [-2.3194104,57.3382407],
  heading: 81.634,
  description: 'Glen Garioch distillery at Oldmeldrum: grey granite ranges with slate roofs, the long maltings on King Street, kilns topped by square louvred vents, a black steel chimney and the gable house with the name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9d9891', trim: 'b9b4aa', roof: '4a4e55', base: '6e6a64', glass: '323c43', door: '5a2a22' },
  mat: { wall: 'stone_granite', roof: 'slate', trim: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-19.3,17.05],[19.43,9.56],[17.71,0.18],[-19.4,7.2]] },
      h: 9.4,
      floors: 3,
      face: { style: 'mill', bay: 2.9, w: 0.95, h: 0.45 },
      roof: { type: 'gable', pitch: 36, verge: 'coped' }
    },
    {
      of: { rect: [-10.799999999999999,-4.8500000000000005,17.2,23.9,0] },
      h: 7.2,
      floors: 2,
      y: 0.02,
      face: { style: 'mill', bay: 3.4 },
      roof: { type: 'gable', pitch: 38, dir: 90 }
    },
    {
      of: { rect: [3.0500000000000003,-13,10.5,7,0] },
      h: 6,
      floors: 2,
      y: 0.02,
      face: { style: 'mill', bay: 3.2 },
      roof: { type: 'gable', pitch: 38, dir: 0 }
    },
    {
      of: { rect: [-11,-8,9,9,0] },
      h: 10.5,
      floors: 3,
      y: 0.02,
      face: { style: 'mill', bay: 3 },
      roof: { type: 'hip', pitch: 45 }
    },
    {
      of: { rect: [-11,1.75,9,8.5,0] },
      h: 10,
      floors: 3,
      y: 0.02,
      face: { style: 'mill', bay: 3 },
      roof: { type: 'hip', pitch: 45 }
    },
    {
      of: { ring: [[34.88,-8.04],[32.93,-21.36],[17.28,-19.1],[19.1,-5.96]] },
      h: 5.2,
      floors: 2,
      face: { style: 'mill', bay: 3.4 },
      roof: { type: 'gable', pitch: 38, dir: 97, verge: 'coped' }
    },
    {
      of: { ring: [[29.84,19.56],[28.36,12.98],[10.41,17.67],[11.6,24.04]] },
      h: 4,
      floors: 1,
      face: { style: 'mill', bay: 3.4 },
      roof: { type: 'gable', pitch: 36 }
    }
  ],
  parts: [
    { t: 'box', at: [-11,13.8,-8], size: [2.6,3.4,2.6], color: '6e7f8c' },
    { t: 'box', at: [-11,17.2,-8], size: [3.4,0.35,3.4], color: '2c2f33' },
    { t: 'turned', at: [-11,-8], slot: 'roof', color: '2c2f33', n: 4, layers: [[17.5,2],[18.5,0.1]] },
    { t: 'box', at: [-11,13.200000000000001,1.75], size: [2.6,3.4,2.6], color: '6e7f8c' },
    { t: 'box', at: [-11,16.6,1.75], size: [3.4,0.35,3.4], color: '2c2f33' },
    { t: 'turned', at: [-11,1.75], slot: 'roof', color: '2c2f33', n: 4, layers: [[16.900000000000002,2],[17.9,0.1]] },
    { t: 'turned', at: [2,-5], slot: 'trim', color: '2b2c2e', n: 12, layers: [[0,0.85],[19,0.85],[19.05,1],[19.5,1]] },
    { t: 'sign', at: [27.1,-6.95], deg: -7.5, y: 4.4, h: 0.65, text: 'GLEN GARIOCH', color: '2a2422', board: 'd8d2c4' },
    { t: 'window', at: [27.05,-6.98], deg: -7.5, y: 1.2, w: 3.6, h: 2.6, lights: [4,3] },
    { t: 'door', mass: 0, edge: 0, u: 0.35, w: 1.6, h: 2.5 }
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
