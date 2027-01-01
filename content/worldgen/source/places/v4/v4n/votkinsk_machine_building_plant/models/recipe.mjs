// Votkinsk Machine Building Plant: The management house of the Votkinsk machine-building plant: a dark red brick ground floor, two peach upper floors with cream window frames, four red piers at the entrance, and a red name sign with two flags on the roof. The brick workshop behind is plain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'votkinsk_machine_building_plant',
  title: 'Votkinsk Machine Building Plant',
  anchor: [53.98524228,57.05105779],
  heading: 83.29,
  description: 'The management house of the Votkinsk machine-building plant: a dark red brick ground floor, two peach upper floors with cream window frames, four red piers at the entrance, and a red name sign with two flags on the roof. The brick workshop behind is plain.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd29a74', wall2: '7c392c', trim: 'eeddc4', roof: '6c6560', base: '5f3027', glass: '46555f', door: 'b08a2e' },
  mat: { wall: 'plaster_lime', wall2: 'brick', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-43.4,0.4,16.8,41,0] },
      h: 4.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.1, w: 1.1, h: 0.45, surround: 'flat', trim: 'b9836a', frame: 'e6dccb' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'band',
      corniceColor: '8a4536',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-43.4,0.4,16.8,41,0] },
      y: 4.9,
      h: 8.6,
      floors: 2,
      face: { style: 'classical', bay: 3.1, w: 1.3, h: 0.66, surround: 'flat', trim: 'f1e6d2', frame: 'eee6d6' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e6b792',
      roof: { type: 'flat', parapet: 0.9, coping: 'eeddc4' }
    },
    {
      of: { ring: [[-34.9,11.4],[51,16.8],[51.9,3.3],[-34.9,-2.1]] },
      h: 9.4,
      floors: 3,
      color: '8d5847',
      face: { style: 'mill', bay: 4, w: 1.8, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 14, over: 0.3, color: '6f6a64' }
    }
  ],
  parts: [
    { t: 'box', at: [-51.98,0,-5.8], size: [0.45,9.4,1], color: '7a3529' },
    { t: 'box', at: [-51.98,0,-1.7000000000000002], size: [0.45,9.4,1], color: '7a3529' },
    { t: 'box', at: [-51.98,0,2.5], size: [0.45,9.4,1], color: '7a3529' },
    { t: 'box', at: [-51.98,0,6.6000000000000005], size: [0.45,9.4,1], color: '7a3529' },
    { t: 'door', at: [-52.05,0.4], deg: 90, w: 2.3, h: 3.1, color: 'b08a2e', surround: 'none' },
    { t: 'box', at: [-51.95,13.95,-18.6], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,-15.5], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,-12.4], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,-9.299999999999999], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,-6.199999999999999], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,-3.1], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,0], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,3.1], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,6.2], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,9.3], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,12.4], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,15.5], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.95,13.95,18.599999999999998], size: [0.3,0.45,0.45], slot: 'trim' },
    { t: 'box', at: [-51.2,14.5,0.4], size: [0.3,1.5,19], color: 'e9e6e0' },
    {
      t: 'boxes',
      at: [[-51.4,14.75,-7.6,0.12,1,0.62,0],[-51.4,14.75,-6.6,0.12,1,0.62,0],[-51.4,14.75,-5.6,0.12,1,0.62,0],[-51.4,14.75,-4.6,0.12,1,0.62,0],[-51.4,14.75,-3.5999999999999996,0.12,1,0.62,0],[-51.4,14.75,-2.5999999999999996,0.12,1,0.62,0],[-51.4,14.75,-1.5999999999999996,0.12,1,0.62,0],[-51.4,14.75,-0.5999999999999996,0.12,1,0.62,0],[-51.4,14.75,0.40000000000000036,0.12,1,0.62,0],[-51.4,14.75,1.4000000000000004,0.12,1,0.62,0],[-51.4,14.75,2.4000000000000004,0.12,1,0.62,0],[-51.4,14.75,3.4000000000000004,0.12,1,0.62,0],[-51.4,14.75,4.4,0.12,1,0.62,0],[-51.4,14.75,5.4,0.12,1,0.62,0],[-51.4,14.75,6.4,0.12,1,0.62,0],[-51.4,14.75,7.4,0.12,1,0.62,0],[-51.4,14.75,8.4,0.12,1,0.62,0]],
      color: 'b3242a'
    },
    { t: 'flag', at: [-50.6,16,-5], h: 4.5, color: 'e8e8ee' },
    { t: 'flag', at: [-50.6,16,5.8], h: 4.5, color: 'b3242a' }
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
