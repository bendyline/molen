// Canadian Museum of Flight: A plain white metal hangar with a low gabled roof, a wide sliding door in one end and a lower annex, beside the apron at Langley Regional Airport.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'canadian_museum_of_flight',
  title: 'Canadian Museum of Flight',
  anchor: [-122.62618522,49.09933263],
  heading: 59.349,
  description: 'A plain white metal hangar with a low gabled roof, a wide sliding door in one end and a lower annex, beside the apron at Langley Regional Airport.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[15.4,12.19],[15.56,-12.25],[-15.45,-12.45],[-15.89,-0.21],[-15.63,11.99]] },
    { ring: [[15.34,9.21],[35.23,9.4],[35.26,-2.17],[15.44,-2.09]] }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'dcdcd6', roof: 'c9ccca', trim: '8a9092', base: '8f908c', glass: '3a4650', door: '2e3236' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      face: 'blank',
      roof: { type: 'gable', pitch: 14, dir: 0, over: 0.3, maxGable: 30, gableColor: 'dcdcd6' },
      cornice: 'none'
    },
    {
      of: 'plan:1',
      h: 4,
      floors: 1,
      color: '4f7f8c',
      face: { style: 'modern', bay: 3.6, w: 1.6, h: 0.4, frame: 'e6e8e6' },
      roof: { type: 'flat', parapet: 0.3 },
      cornice: 'none'
    }
  ],
  parts: [
    { t: 'box', at: [-16,0,-7.6], size: [0.14,5.2,4.96], color: 'b9bfc0', deg: 0 },
    { t: 'box', at: [-16.14,0,-2.54], size: [0.14,5.2,4.96], color: '2e3236', deg: 0 },
    { t: 'box', at: [-16,0,2.5199999999999996], size: [0.14,5.2,4.96], color: 'b9bfc0', deg: 0 },
    { t: 'box', at: [-16.14,0,7.58], size: [0.14,5.2,4.96], color: 'b9bfc0', deg: 0 },
    { t: 'box', at: [-16.2,5.2,-0.1], size: [0.3,0.3,21.4], color: '8a9092', deg: 0 },
    { t: 'box', at: [-16.32,0,-10.2], size: [0.08,5.2,0.16], color: '8a9092', deg: 0 },
    { t: 'box', at: [-16.32,0,-5.14], size: [0.08,5.2,0.16], color: '8a9092', deg: 0 },
    { t: 'box', at: [-16.32,0,-0.08000000000000007], size: [0.08,5.2,0.16], color: '8a9092', deg: 0 },
    { t: 'box', at: [-16.32,0,4.98], size: [0.08,5.2,0.16], color: '8a9092', deg: 0 },
    { t: 'box', at: [-16.32,0,10.04], size: [0.08,5.2,0.16], color: '8a9092', deg: 0 }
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
