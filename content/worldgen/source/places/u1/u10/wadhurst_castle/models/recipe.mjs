// Wadhurst Castle: Wadhurst Castle in Sussex: a two-storey Gothic mansion of weathered sandstone with large mullioned windows, battlemented parapets, slim octagonal turrets rising above the south front and a tall square tower behind, over a low terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wadhurst_castle',
  title: 'Wadhurst Castle',
  anchor: [0.331767,51.063937],
  heading: -27,
  description: 'Wadhurst Castle in Sussex: a two-storey Gothic mansion of weathered sandstone with large mullioned windows, battlemented parapets, slim octagonal turrets rising above the south front and a tall square tower behind, over a low terrace.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.24,-2.73],[-20.69,-2.67],[-20.36,8.65],[-10.11,8.39],[-10.13,9.65],[-3.07,9.46],[-2.98,8.45],[6,8.19],[6.58,8.69],[7.51,8.53],[8.36,6.86],[7.79,5.93],[6.61,5.76],[6.64,1.98],[9.66,1.84],[9.64,4.35],[11.57,4.28],[11.64,6.64],[17.68,6.35],[17.4,-1.38],[18.91,-1.45],[18.72,-8.92],[10.33,-9.41],[10,-10.42],[7.07,-10.44],[7.14,-8.92],[4.95,-8.78],[4.77,-7.19],[4.94,-6.26],[-6.9,-5.76],[-6.81,-6.77],[-7.55,-7.78],[-8.82,-8.21],[-10.41,-7.55],[-10.01,-5.45],[-16.47,-5.59]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: '8e826b', trim: 'b3a78c', base: '80745e', roof: '5d6066', glass: '2b343a', door: '4a3626' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: [4.6,4.4],
      face: {
        style: 'mill',
        bay: 3.4,
        w: 2,
        h: 0.62,
        head: 'flat',
        surround: 'hood',
        lights: [4,3],
        trim: 'b3a78c',
        frame: 'd9d3c2'
      },
      base: { h: 1, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7200000000000001, h: 0.7 } }
    },
    {
      of: { rect: [-6.5,-0.4,13,12,0] },
      y: 9,
      h: 2.2,
      floors: 1,
      face: {
        style: 'mill',
        bay: 3.4,
        w: 1.6,
        h: 0.55,
        head: 'flat',
        surround: 'hood',
        lights: [4,3],
        trim: 'b3a78c',
        frame: 'd9d3c2'
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7200000000000001, h: 0.7 } }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-12.8,9.1],
      w: 2.9,
      h: 14.4,
      n: 8,
      stages: [2,1.6,1.2],
      shrink: 1,
      belfry: { n: 1, w: 0.4, h: 1.2 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [0.4,8.9],
      w: 2.9,
      h: 14.4,
      n: 8,
      stages: [2,1.6,1.2],
      shrink: 1,
      belfry: { n: 1, w: 0.4, h: 1.2 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [-20.2,8.2],
      w: 2.3,
      h: 11.8,
      n: 8,
      stages: [2,1.6,1.2],
      shrink: 1,
      belfry: { n: 1, w: 0.4, h: 1.2 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [7.4,7.6],
      w: 2.8,
      h: 13.2,
      n: 8,
      stages: [2,1.6,1.2],
      shrink: 1,
      belfry: { n: 1, w: 0.4, h: 1.2 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [18,-8.4],
      w: 2.6,
      h: 12.4,
      n: 8,
      stages: [2,1.6,1.2],
      shrink: 1,
      belfry: { n: 1, w: 0.4, h: 1.2 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [-7.8,-6.6],
      w: 2.6,
      h: 13,
      n: 8,
      stages: [2,1.6,1.2],
      shrink: 1,
      belfry: { n: 1, w: 0.4, h: 1.2 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [7.6,-6.4],
      w: 4.2,
      h: 18,
      n: 4,
      stages: [3,2,1.4],
      belfry: { n: 2, w: 0.6, h: 1.6 },
      top: 'crenel'
    },
    { t: 'chimneys', at: [[-16,-1,12.4,1.6,0.8],[13,-2,12.4,1.6,0.8],[-2,-3,14,1.4,0.8]] },
    { t: 'door', mass: 0, edge: 6, u: 0.5, w: 1.8, h: 3, head: 'pointed' },
    { t: 'box', at: [-6,0,11.6], size: [25,0.9,1.4], color: '92866e', deg: 0 }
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
