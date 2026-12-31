// Dennis Severs' House: Dennis Severs' House at 18 Folgate Street in Spitalfields: a narrow dark red brick terrace house of 1724, with a black arched doorcase with a lantern, two ground-floor windows with red shutters and three storeys of white sash windows above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dennis_severs_house',
  title: 'Dennis Severs\' House',
  anchor: [-0.0777908,51.5209015],
  heading: -0.215062,
  description: 'Dennis Severs\' House at 18 Folgate Street in Spitalfields: a narrow dark red brick terrace house of 1724, with a black arched doorcase with a lantern, two ground-floor windows with red shutters and three storeys of white sash windows above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-3.25,-4.9],[-3.45,4.64],[3.26,4.9],[3.38,-5.02]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8c4c3c', roof: '56585c', base: 'b4aa98', trim: 'c4b8a4', glass: '26323a', door: '1e2022' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'georgian', bay: 2.2, w: 1, h: 0.12 } },
      cornice: 'band',
      corniceColor: '9a8a7a',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [0,0,-4.98], size: [6.6,1.25,0.1], color: 'b4aa98' },
    {
      t: 'window',
      at: [2.15,-4.99],
      deg: 180,
      y: 4.3,
      w: 1.15,
      h: 2.15,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    {
      t: 'window',
      at: [-0.05,-4.99],
      deg: 180,
      y: 4.3,
      w: 1.15,
      h: 2.15,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    {
      t: 'window',
      at: [-2.15,-4.99],
      deg: 180,
      y: 4.3,
      w: 1.15,
      h: 2.15,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    {
      t: 'window',
      at: [2.15,-4.99],
      deg: 180,
      y: 7.8,
      w: 1.15,
      h: 1.9,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    {
      t: 'window',
      at: [-0.05,-4.99],
      deg: 180,
      y: 7.8,
      w: 1.15,
      h: 1.9,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    {
      t: 'window',
      at: [-2.15,-4.99],
      deg: 180,
      y: 7.8,
      w: 1.15,
      h: 1.9,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    {
      t: 'window',
      at: [2.15,-4.99],
      deg: 180,
      y: 10.8,
      w: 1.15,
      h: 1.35,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    {
      t: 'window',
      at: [-0.05,-4.99],
      deg: 180,
      y: 10.8,
      w: 1.15,
      h: 1.35,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    {
      t: 'window',
      at: [-2.15,-4.99],
      deg: 180,
      y: 10.8,
      w: 1.15,
      h: 1.35,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    {
      t: 'window',
      at: [-0.05,-4.99],
      deg: 180,
      y: 1.55,
      w: 1.05,
      h: 2.05,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    { t: 'box', at: [-0.8500000000000001,1.52,-5.05], size: [0.5,2.1,0.08], color: 'b83a2a' },
    { t: 'box', at: [0.75,1.52,-5.05], size: [0.5,2.1,0.08], color: 'b83a2a' },
    {
      t: 'window',
      at: [-2.15,-4.99],
      deg: 180,
      y: 1.55,
      w: 1.05,
      h: 2.05,
      head: 'segment',
      surround: 'flat',
      lights: [3,4],
      frame: 'd8d2c4',
      trim: 'c4a890'
    },
    { t: 'box', at: [-2.95,1.52,-5.05], size: [0.5,2.1,0.08], color: 'b83a2a' },
    { t: 'box', at: [-1.3499999999999999,1.52,-5.05], size: [0.5,2.1,0.08], color: 'b83a2a' },
    { t: 'box', at: [-0.05,0.2,-5.05], size: [1.15,0.75,0.06], color: '1e2022' },
    { t: 'box', at: [-0.35,0.2,-5.09], size: [0.05,0.75,0.03], color: '6a6a66', near: 2 },
    { t: 'box', at: [-0.05,0.2,-5.09], size: [0.05,0.75,0.03], color: '6a6a66', near: 2 },
    { t: 'box', at: [0.25,0.2,-5.09], size: [0.05,0.75,0.03], color: '6a6a66', near: 2 },
    { t: 'box', at: [-2.15,0.2,-5.05], size: [1.15,0.75,0.06], color: '1e2022' },
    { t: 'box', at: [-2.4499999999999997,0.2,-5.09], size: [0.05,0.75,0.03], color: '6a6a66', near: 2 },
    { t: 'box', at: [-2.15,0.2,-5.09], size: [0.05,0.75,0.03], color: '6a6a66', near: 2 },
    { t: 'box', at: [-1.8499999999999999,0.2,-5.09], size: [0.05,0.75,0.03], color: '6a6a66', near: 2 },
    {
      t: 'portal',
      at: [2.2,-4.97],
      deg: 180,
      w: 1.75,
      h: 4,
      d: 0.22,
      rise: 0.12,
      doorW: 1.15,
      doorH: 2.75,
      head: 'round',
      color: '1e2022',
      roofColor: '1e2022'
    },
    { t: 'box', at: [2.2,0,-5.45], size: [1.8,0.45,0.7], color: '8e8a80' },
    { t: 'box', at: [2.2,3.35,-5.5], size: [0.34,0.45,0.34], color: '1e2022' },
    { t: 'box', at: [2.2,3.45,-5.69], size: [0.2,0.25,0.03], color: 'e0b860' },
    { t: 'ivy', path: [[3.3,-5],[2.8,-5]], w: 0.55, h: 2.4, y: 0 },
    { t: 'box', at: [-3.15,0,-5.03], size: [0.12,13,0.12], color: '2a2c2e' },
    {
      t: 'rods',
      lines: [
        [[-3.2,0,-5.65],[-3.2,0.95,-5.65],0.025],
        [[-2.77,0,-5.65],[-2.77,0.95,-5.65],0.025],
        [[-2.34,0,-5.65],[-2.34,0.95,-5.65],0.025],
        [[-1.91,0,-5.65],[-1.91,0.95,-5.65],0.025],
        [[-1.48,0,-5.65],[-1.48,0.95,-5.65],0.025],
        [[-1.0499999999999998,0,-5.65],[-1.0499999999999998,0.95,-5.65],0.025],
        [[-0.6199999999999997,0,-5.65],[-0.6199999999999997,0.95,-5.65],0.025],
        [[-0.1899999999999995,0,-5.65],[-0.1899999999999995,0.95,-5.65],0.025],
        [[0.2400000000000002,0,-5.65],[0.2400000000000002,0.95,-5.65],0.025],
        [[0.6699999999999999,0,-5.65],[0.6699999999999999,0.95,-5.65],0.025],
        [[1.1000000000000005,0,-5.65],[1.1000000000000005,0.95,-5.65],0.025],
        [[-3.2,0.95,-5.65],[1.1,0.95,-5.65],0.05]
      ],
      color: '1e2022',
      near: 2
    },
    { t: 'chimneys', at: [[-3,-1,14.8,0.5,2],[3,1.5,14.8,0.5,2]], pots: 3 }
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
