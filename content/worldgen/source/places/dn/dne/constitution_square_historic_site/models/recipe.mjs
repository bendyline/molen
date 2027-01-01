// Constitution Square Historic Site: The square’s weathered log house with a shingle roof, barred windows and a stone end chimney, and behind it the white clapboard tavern with black shutters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'constitution_square_historic_site',
  title: 'Constitution Square Historic Site',
  anchor: [-84.77102123,37.64549314],
  heading: -87.709,
  description: 'The square’s weathered log house with a shingle roof, barred windows and a stone end chimney, and behind it the white clapboard tavern with black shutters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[12.18,-4.65],[-12.42,-4.61],[-12.28,4.84],[12.33,4.81]] },
    { ring: [[-3.98,-6.61],[13.29,-6.59],[13.15,-16.05],[-4.12,-15.83]] }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8f8778', wall2: 'e6e8ea', roof: '4d4a45', trim: 'b5ab9a', base: '9c968a', glass: '2c3034', door: '6e6a62' },
  mat: { wall: 'wood_log', wall2: 'wood_painted_lap', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 4.8, w: 1.1, h: 0.4, sillAt: 0.36, lights: [4,3], frame: 'b5ab9a' },
      base: { h: 0.6, out: 0.15, color: '9c968a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.45 }
    },
    {
      of: 'plan:1',
      h: 5.6,
      floors: 2,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 1,
        h: 0.58,
        lights: [3,4],
        frame: 'f4f4f2',
        surround: 'flat',
        shutters: { color: '24272b', kind: 'louvre' }
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, over: 0.35 }
    }
  ],
  parts: [
    { t: 'door', edge: 2, w: 1.2, h: 2.3, color: '6e6a62' },
    { t: 'box', at: [-13,0,0], size: [1.3,8.6,2.2], color: '9c968a', deg: 0 },
    { t: 'box', at: [-13,8.6,0], size: [1.5,0.3,2.4], color: '827d72', deg: 0 },
    { t: 'door', mass: 1, edge: 2, w: 1.1, h: 2.4, color: '1e1f22' },
    { t: 'chimneys', at: [[-3.2,-11.3,9.4,0.8,1.2,0],[12.4,-11.3,9.4,0.8,1.2,0]] }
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
