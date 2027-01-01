// Caverswall Castle: Jacobean mansion of warm brown sandstone with large mullioned windows, canted bays, battlemented parapets and a tall square tower, inside a moat with corner turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'caverswall_castle',
  title: 'Caverswall Castle',
  anchor: [-2.0746597,52.9826269],
  heading: 153,
  description: 'Jacobean mansion of warm brown sandstone with large mullioned windows, canted bays, battlemented parapets and a tall square tower, inside a moat with corner turrets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-17.19,-0.01],[-14.13,-0.06],[-14.02,6.46],[0.93,6.01],[0.92,8.82],[6.22,8.7],[6.24,5.48],[11.56,5.36],[11.5,1.1],[16.65,0.9],[16.45,-4.24],[11.14,-4.13],[10.93,-7.66],[9.72,-7.67],[8.6,-8.65],[6.99,-8.66],[6.02,-7.55],[-2.91,-7.05],[-3.71,-7.86],[-5.71,-7.87],[-6.52,-7.07],[-9.42,-6.94],[-10.78,-7.84],[-12.63,-7.77],[-13.6,-6.65],[-17.3,-6.51]]
    }
  ],
  parts: []
};

const design = {
  front: 16,
  tone: { wall: '9c7760', roof: '67696e', trim: 'b99a80', base: '806251', glass: '303a42', door: '43301f' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3,
        w: 1.9,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        frame: 'b99a80',
        trim: 'b99a80'
      },
      base: { h: 1, out: 0.18 },
      courses: true,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.5 } }
    },
    {
      of: { rect: [13.6,-1.5,5.9,5.8,-3] },
      y: 0.03,
      h: 18,
      floors: 5,
      face: {
        style: 'tudor',
        bay: 2.6,
        w: 1.4,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        frame: 'b99a80',
        trim: 'b99a80'
      },
      courses: [3,4],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 16, u: 0.3, y: 1, w: 1.8, h: 2.8, head: 'round', steps: 5 },
    { t: 'chimneys', at: [[-10,0,16,0.8,0.8],[-2,-1,16.4,0.8,0.8],[6,-1,16,0.8,0.8],[-10,4,15.6,0.8,0.8]] },
    { t: 'finial', at: [-12.5,12.4,-6.5], h: 1.6, style: 'spire' },
    {
      t: 'tower',
      at: [-20.2,10.8],
      n: 8,
      w: 5.2,
      h: 11,
      stages: [2,1.4,1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-19.6,-16.5],
      n: 8,
      w: 5.2,
      h: 11,
      stages: [2,1.4,1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      y: 0.02
    },
    { t: 'wall', path: [[-21,9],[-21,-14]], thick: 1, h: 3.6, crenel: true }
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
