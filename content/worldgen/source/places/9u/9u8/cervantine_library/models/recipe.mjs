// Cervantine Library: The Tec de Monterrey rectoría that holds the library: a long slab raised on slim columns over a glazed ground floor, its front filled by a huge red, ochre and stone relief mural.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cervantine_library',
  title: 'Cervantine Library',
  anchor: [-100.2908471,25.65145083],
  heading: 0,
  description: 'The Tec de Monterrey rectoría that holds the library: a long slab raised on slim columns over a glazed ground floor, its front filled by a huge red, ochre and stone relief mural.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-23.72,16.28],[23.92,16.81],[23.92,-16.02],[-23.99,-16.56]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'c9bda6', wall2: '8c6a50', roof: '9a968e', trim: 'e4ded0', base: '8d877c', glass: '303c44', door: '2e3438' },
  mat: { wall: 'stone_limestone', wall2: 'stone_sandstone', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: { rect: [2.2,0,43,30,0] },
      h: 4.5,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.4 },
      faces: { "0": 'blank' },
      roof: { type: 'none' },
      cornice: 'none'
    },
    {
      of: 'plan',
      y: 4.5,
      h: 8.4,
      floors: 2,
      faces: { "3": 'blank' },
      face: { style: 'ribbon', h: 0.4, sillAt: 0.34 },
      roof: { type: 'flat', parapet: 0.6 },
      cornice: 'none'
    }
  ],
  parts: [
    { t: 'turned', at: [-23.2,-14.6], color: 'b7b5ae', layers: [[0,0.32],[4.55,0.32]], n: 10 },
    { t: 'turned', at: [-23.2,-9.7], color: 'b7b5ae', layers: [[0,0.32],[4.55,0.32]], n: 10 },
    { t: 'turned', at: [-23.2,-4.799999999999999], color: 'b7b5ae', layers: [[0,0.32],[4.55,0.32]], n: 10 },
    { t: 'turned', at: [-23.2,0.10000000000000142], color: 'b7b5ae', layers: [[0,0.32],[4.55,0.32]], n: 10 },
    { t: 'turned', at: [-23.2,5.000000000000002], color: 'b7b5ae', layers: [[0,0.32],[4.55,0.32]], n: 10 },
    { t: 'turned', at: [-23.2,9.9], color: 'b7b5ae', layers: [[0,0.32],[4.55,0.32]], n: 10 },
    { t: 'turned', at: [-23.2,14.800000000000002], color: 'b7b5ae', layers: [[0,0.32],[4.55,0.32]], n: 10 },
    { t: 'box', at: [-24.3,4.6,0], size: [0.5,0.45,32.6], color: 'e4ded0', deg: 0 },
    { t: 'box', at: [-24.3,12.4,0], size: [0.5,0.5,32.6], color: 'e4ded0', deg: 0 },
    { t: 'box', at: [-24.3,5.05,-16.1], size: [0.5,7.35,0.45], color: 'e4ded0', deg: 0 },
    { t: 'box', at: [-24.3,5.05,16.1], size: [0.5,7.35,0.45], color: 'e4ded0', deg: 0 },
    { t: 'box', at: [-24.12,5.05,0], size: [0.06,7.35,31.7], color: 'b3a58f', deg: 0 },
    { t: 'box', at: [-24.32,5.2,-13.5], size: [0.16,5.8,3.4], color: 'c4553a', deg: 0 },
    { t: 'box', at: [-24.37,9.6,-12], size: [0.16,2,5], color: 'c4553a', deg: 0 },
    { t: 'box', at: [-24.42,7.2,-9.6], size: [0.16,2.6,3.6], color: 'd8ccb4', deg: 0 },
    { t: 'box', at: [-24.47,5.1,-7.8], size: [0.16,1.3,5.6], color: 'c4553a', deg: 0 },
    { t: 'box', at: [-24.32,8.6,-6.4], size: [0.16,1.5,6.4], color: 'a89a86', deg: 0 },
    { t: 'box', at: [-24.37,6.6,-4.2], size: [0.16,2.2,2.6], color: '6d665e', deg: 0 },
    { t: 'box', at: [-24.42,10,-2.4], size: [0.16,1.4,5.4], color: 'e0d5bd', deg: 0 },
    { t: 'box', at: [-24.47,7.4,-1], size: [0.16,1,4.8], color: 'c79a3e', deg: 0 },
    { t: 'box', at: [-24.32,5.1,0.6], size: [0.16,1.2,9.6], color: 'c4553a', deg: 0 },
    { t: 'box', at: [-24.37,8.4,2.6], size: [0.16,2.8,3], color: 'd8ccb4', deg: 0 },
    { t: 'box', at: [-24.42,6.6,5.6], size: [0.16,1.6,4.2], color: '7d756a', deg: 0 },
    { t: 'box', at: [-24.47,9.8,6.8], size: [0.16,1.4,4.4], color: 'c4553a', deg: 0 },
    { t: 'box', at: [-24.32,7.8,9.4], size: [0.16,2.2,2.4], color: 'e8e2d0', deg: 0 },
    { t: 'box', at: [-24.37,5.4,11.6], size: [0.16,2.6,4], color: 'c4553a', deg: 0 },
    { t: 'box', at: [-24.42,9,12.4], size: [0.16,2.4,2.6], color: '6d665e', deg: 0 },
    { t: 'box', at: [-24.47,7.6,13.6], size: [0.16,1.4,2.2], color: 'e8e2d0', deg: 0 },
    { t: 'box', at: [-24.32,11.4,-4.4], size: [0.16,0.6,9], color: '7d756a', deg: 0 },
    { t: 'box', at: [-24.37,11.6,4.4], size: [0.16,0.5,6], color: 'c4553a', deg: 0 }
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
