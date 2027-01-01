// China Railway Museum: The long locomotive hall of the railway museum: white walls with two rows of small windows, a low curved roof and a blue curved band across each end where the tracks run in.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'china_railway_museum',
  title: 'China Railway Museum',
  anchor: [116.50966661,39.99660722],
  heading: 85.393,
  description: 'The long locomotive hall of the railway museum: white walls with two rows of small windows, a low curved roof and a blue curved band across each end where the tracks run in.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[137.34,31.04],[137.29,-30.91],[-136.93,-30.99],[-136.9,31.21]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e6e6e0', wall2: '2f74bd', trim: 'f4f4f0', roof: '8fa0ad', base: '2f74bd', glass: '39505e', door: '3c4248' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 2,
      face: { bay: 6, w: 2.2, h: 0.3, lights: [2,1], surround: 'flat' },
      base: { h: 1.4, out: 0.1, color: '2f74bd' },
      roof: { type: 'barrel', rise: 7, dir: 0, over: 0.8, gableColor: '2f74bd' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      color: '2f74bd',
      faces: [
        [[138.25,10.793,30.9],[138.25,12.488,27.04],[138.25,13.924,23.17],[138.25,15.115,19.31],[138.25,16.075,15.45],[138.25,16.813,11.59],[138.25,17.335,7.73],[138.25,17.646,3.86],[138.25,17.75,0],[138.25,17.646,-3.86],[138.25,17.335,-7.73],[138.25,16.813,-11.59],[138.25,16.075,-15.45],[138.25,15.115,-19.31],[138.25,13.924,-23.17],[138.25,12.488,-27.04],[138.25,10.793,-30.9]],
        [[-137.85,10.793,-30.9],[-137.85,12.488,-27.04],[-137.85,13.924,-23.17],[-137.85,15.115,-19.31],[-137.85,16.075,-15.45],[-137.85,16.813,-11.59],[-137.85,17.335,-7.73],[-137.85,17.646,-3.86],[-137.85,17.75,0],[-137.85,17.646,3.86],[-137.85,17.335,7.73],[-137.85,16.813,11.59],[-137.85,16.075,15.45],[-137.85,15.115,19.31],[-137.85,13.924,23.17],[-137.85,12.488,27.04],[-137.85,10.793,30.9]]
      ]
    },
    { t: 'box', at: [138.20000000000002,10.5,0], size: [0.12,0.6,62.6], color: '2f74bd' },
    { t: 'box', at: [138.35000000000002,13.2,0], size: [0.14,2.4,2.4], color: 'f4f4f0' },
    { t: 'box', at: [-137.85,10.5,0], size: [0.12,0.6,62.6], color: '2f74bd' },
    { t: 'box', at: [-138,13.2,0], size: [0.14,2.4,2.4], color: 'f4f4f0' },
    { t: 'box', at: [137.45,0.1,-22], size: [0.16,5.6,5], color: '3c4248' },
    { t: 'box', at: [137.45,0.1,-11], size: [0.16,5.6,5], color: '3c4248' },
    { t: 'box', at: [137.45,0.1,0], size: [0.16,5.6,5], color: '3c4248' },
    { t: 'box', at: [137.45,0.1,11], size: [0.16,5.6,5], color: '3c4248' },
    { t: 'box', at: [137.45,0.1,22], size: [0.16,5.6,5], color: '3c4248' }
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
