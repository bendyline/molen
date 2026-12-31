// Edison and Ford Winter Estates: The Edison winter house at Fort Myers: a white two-storey frame house with a deep veranda on slim posts running round the ground floor and low hipped roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'edison_and_ford_winter_estates',
  title: 'Edison and Ford Winter Estates',
  anchor: [-81.88009948,26.63510977],
  heading: 35.538,
  description: 'The Edison winter house at Fort Myers: a white two-storey frame house with a deep veranda on slim posts running round the ground floor and low hipped roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-0.52,-5.16],[-0.64,-9.02],[-9.89,-8.64],[-9.8,-5.76],[-8.25,-5.88],[-7.9,0.11],[-14.05,0.24],[-13.83,6.96],[-5.76,6.78],[-5.7,8.71],[-0.08,8.3],[-0.33,5.2],[1.59,5.13],[1.59,2.85],[14.31,2.28],[13.98,-6]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 13,
  tone: { wall: 'e9e5d6', trim: 'f4f2ea', roof: '8a5848', base: 'b7ab96', glass: '33424a', door: '43574a' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [5.4,-1.8,15,4.8,0] },
      h: 6.3,
      floors: 2,
      face: { style: 'georgian', bay: 2.4, w: 1.2, h: 0.6, lights: [2,3], frame: 'f4f2ea', surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.7 }
    },
    {
      of: { rect: [-3.6,-1.1,6.6,12.2,0] },
      y: 0.02,
      h: 6.3,
      floors: 2,
      face: { style: 'georgian', bay: 2.4, w: 1.2, h: 0.6, lights: [2,3], frame: 'f4f2ea', surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { rect: [-9.9,3.5,6,4.2,0] },
      y: 0.02,
      h: 5.9,
      floors: 2,
      face: { style: 'georgian', bay: 2.4, w: 1.1, h: 0.6, lights: [2,3], frame: 'f4f2ea' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.6 }
    },
    {
      of: 'plan',
      y: 3.1,
      h: 0.18,
      face: 'blank',
      color: 'f4f2ea',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 0.55, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: 'f4f2ea',
      lines: [
        [[-0.49,0,-5.4879999999999995],[-0.49,3.2,-5.4879999999999995],0.09],
        [[13.719999999999999,0,-5.88],[13.719999999999999,3.2,-5.88],0.09],
        [[13.915999999999999,0,-1.8619999999999999],[13.915999999999999,3.2,-1.8619999999999999],0.09],
        [[14.014000000000001,0,2.254],[14.014000000000001,3.2,2.254],0.09],
        [[7.84,0,2.548],[7.84,3.2,2.548],0.09],
        [[1.568,0,2.842],[1.568,3.2,2.842],0.09],
        [[1.568,0,4.997999999999999],[1.568,3.2,4.997999999999999],0.09],
        [[-0.098,0,8.134],[-0.098,3.2,8.134],0.09],
        [[-5.586,0,8.526],[-5.586,3.2,8.526],0.09],
        [[-5.684,0,6.664],[-5.684,3.2,6.664],0.09],
        [[-13.524000000000001,0,6.859999999999999],[-13.524000000000001,3.2,6.859999999999999],0.09],
        [[-13.719999999999999,0,3.528],[-13.719999999999999,3.2,3.528],0.09],
        [[-13.818,0,0.196],[-13.818,3.2,0.196],0.09],
        [[-7.742,0,0.098],[-7.742,3.2,0.098],0.09],
        [[-8.134,0,-5.782],[-8.134,3.2,-5.782],0.09],
        [[-9.702,0,-8.427999999999999],[-9.702,3.2,-8.427999999999999],0.09],
        [[-4.9,0,-8.624],[-4.9,3.2,-8.624],0.09],
        [[-0.588,0,-8.82],[-0.588,3.2,-8.82],0.09],
        [[4.41,0,-5.586],[4.41,3.2,-5.586],0.09],
        [[9.212,0,-5.782],[9.212,3.2,-5.782],0.09],
        [[-9.8,0,6.7620000000000005],[-9.8,3.2,6.7620000000000005],0.09]
      ]
    },
    { t: 'door', mass: 0, edge: 0, u: 0.2, w: 1.3, h: 2.5 },
    { t: 'chimneys', at: [[-3.6,-3,9.6,0.9,0.9]], color: '95553f' }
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
