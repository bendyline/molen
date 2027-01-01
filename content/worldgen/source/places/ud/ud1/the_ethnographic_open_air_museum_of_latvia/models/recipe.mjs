// The Ethnographic Open-Air Museum of Latvia: A farm house from Kurzeme in the Latvian Ethnographic Open-Air Museum: weathered upright boards, a tall thatched roof, two chimneys and crossed boards at the gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_ethnographic_open_air_museum_of_latvia',
  title: 'The Ethnographic Open-Air Museum of Latvia',
  anchor: [24.274528,56.993175],
  heading: 0.062528,
  description: 'A farm house from Kurzeme in the Latvian Ethnographic Open-Air Museum: weathered upright boards, a tall thatched roof, two chimneys and crossed boards at the gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[5.04,10.58],[5.06,-10.6],[-5.04,-10.59],[-5.06,10.59]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: '7a6450', roof: '6d6155', trim: '9a866c', base: '77736a', glass: '2e3a40', door: '6b4f36' },
  mat: { wall: 'wood_vertical', roof: 'thatch', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.42, lights: [2,3], frame: 'b8ae9a' },
      base: { h: 0.45, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, over: 0.8, gableColor: '82705c', verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.36, w: 1.1, h: 2.15, color: '6b4f36' },
    { t: 'box', at: [6.1,2.45,3], size: [1.9,0.14,3.8], color: '7d6c58' },
    { t: 'rods', color: '7a6650', lines: [[[6.8,0,1.4],[6.8,2.5,1.4],0.09],[[6.8,0,4.6],[6.8,2.5,4.6],0.09]] },
    { t: 'chimneys', at: [[0,-4.5,9.9,0.7,0.7,0],[0,2.5,9.7,0.6,0.6,0]], pots: 0 },
    {
      t: 'rods',
      color: '8a7862',
      lines: [[[-0.9,7.2,-11.2],[0.55,9.15,-11.2],0.09],[[0.9,7.2,-11.22],[-0.55,9.15,-11.22],0.09]]
    },
    {
      t: 'rods',
      color: '8a7862',
      lines: [[[-0.9,7.2,11.2],[0.55,9.15,11.2],0.09],[[0.9,7.2,11.22],[-0.55,9.15,11.22],0.09]]
    },
    { t: 'rods', color: '2b2b2b', lines: [[[0,8.3,10.9],[0,10.2,10.9],0.03],[[0,10,10.6],[0,10,11.3],0.05]] },
    {
      t: 'rods',
      color: '6e5a44',
      lines: [
        [[-0.6,7.75,-9.8],[0.25,8.6,-9.8],0.06],
        [[0.6,7.75,-9.770000000000001],[-0.25,8.6,-9.770000000000001],0.06],
        [[-0.6,7.75,-8.4],[0.25,8.6,-8.4],0.06],
        [[0.6,7.75,-8.370000000000001],[-0.25,8.6,-8.370000000000001],0.06],
        [[-0.6,7.75,-7.000000000000001],[0.25,8.6,-7.000000000000001],0.06],
        [[0.6,7.75,-6.970000000000001],[-0.25,8.6,-6.970000000000001],0.06],
        [[-0.6,7.75,-5.600000000000001],[0.25,8.6,-5.600000000000001],0.06],
        [[0.6,7.75,-5.570000000000001],[-0.25,8.6,-5.570000000000001],0.06],
        [[-0.6,7.75,-4.200000000000001],[0.25,8.6,-4.200000000000001],0.06],
        [[0.6,7.75,-4.170000000000001],[-0.25,8.6,-4.170000000000001],0.06],
        [[-0.6,7.75,-2.8000000000000007],[0.25,8.6,-2.8000000000000007],0.06],
        [[0.6,7.75,-2.770000000000001],[-0.25,8.6,-2.770000000000001],0.06],
        [[-0.6,7.75,-1.4000000000000021],[0.25,8.6,-1.4000000000000021],0.06],
        [[0.6,7.75,-1.370000000000002],[-0.25,8.6,-1.370000000000002],0.06],
        [[-0.6,7.75,-1.7763568394002505e-15],[0.25,8.6,-1.7763568394002505e-15],0.06],
        [[0.6,7.75,0.029999999999998223],[-0.25,8.6,0.029999999999998223],0.06],
        [[-0.6,7.75,1.3999999999999986],[0.25,8.6,1.3999999999999986],0.06],
        [[0.6,7.75,1.4299999999999986],[-0.25,8.6,1.4299999999999986],0.06],
        [[-0.6,7.75,2.799999999999999],[0.25,8.6,2.799999999999999],0.06],
        [[0.6,7.75,2.8299999999999987],[-0.25,8.6,2.8299999999999987],0.06],
        [[-0.6,7.75,4.199999999999999],[0.25,8.6,4.199999999999999],0.06],
        [[0.6,7.75,4.2299999999999995],[-0.25,8.6,4.2299999999999995],0.06],
        [[-0.6,7.75,5.599999999999998],[0.25,8.6,5.599999999999998],0.06],
        [[0.6,7.75,5.629999999999998],[-0.25,8.6,5.629999999999998],0.06],
        [[-0.6,7.75,6.9999999999999964],[0.25,8.6,6.9999999999999964],0.06],
        [[0.6,7.75,7.029999999999997],[-0.25,8.6,7.029999999999997],0.06],
        [[-0.6,7.75,8.399999999999999],[0.25,8.6,8.399999999999999],0.06],
        [[0.6,7.75,8.429999999999998],[-0.25,8.6,8.429999999999998],0.06],
        [[-0.6,7.75,9.799999999999997],[0.25,8.6,9.799999999999997],0.06],
        [[0.6,7.75,9.829999999999997],[-0.25,8.6,9.829999999999997],0.06]
      ]
    },
    {
      t: 'rods',
      color: '8a7a66',
      lines: [[[6.8,2.5,1.4],[6.8,2.5,4.6],0.08],[[6.8,0.9,1.4],[6.8,0.9,2.4],0.05],[[6.8,0.9,3.6],[6.8,0.9,4.6],0.05]]
    },
    { t: 'window', at: [-1.4,10.66], y: 3.7, w: 0.6, h: 0.7 },
    { t: 'window', at: [1.4,10.66], y: 3.7, w: 0.6, h: 0.7 }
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
