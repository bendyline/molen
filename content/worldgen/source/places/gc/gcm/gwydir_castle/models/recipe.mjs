// Gwydir Castle: Gwydir Castle in the Conwy valley: a Tudor house of grey rubble stone round a garden court, with purple-grey slate roofs, a three-storey porch tower, a polygonal corner turret, mullioned windows, creeper and tall battlemented chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gwydir_castle',
  title: 'Gwydir Castle',
  anchor: [-3.8011799,53.1328371],
  heading: 35,
  description: 'Gwydir Castle in the Conwy valley: a Tudor house of grey rubble stone round a garden court, with purple-grey slate roofs, a three-storey porch tower, a polygonal corner turret, mullioned windows, creeper and tall battlemented chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.6,
    z: -22.5,
    step: 6,
    nx: 8,
    h: [-5.7,-5.3,-4.8,-4.4,-4.1,-3.8,-3.4,-3.2,-4.7,-4.2,-3.7,-3.3,-3,-2.7,-2.4,-2.1,-3.5,-3,-2.5,-2.2,-1.8,-1.5,-1.2,-1,-2.3,-1.8,-1.4,-1,-0.7,-0.3,-0.1,0.2,-1.1,-0.6,-0.2,0.2,0.6,0.9,1.1,1.3,0.2,0.7,1.1,1.5,1.8,2.1,2.3,2.5,1.4,2,2.4,2.8,3.1,3.3,3.5,3.7,2.8,3.3,3.7,4,4.3,4.6,4.7,4.9,4.1,4.5,4.9,5.3,5.6,5.8,6,6.1]
  }
};

const design = {
  tone: { wall: '8a8375', trim: 'a89c84', roof: '57545c', base: '746e62', glass: '2f3a42', door: '2e241c' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-15.5,-12.7],[-6,-13.1],[-2.3,-16.8],[14.5,-18.2],[15.3,-10.2],[2.4,-9],[-6.1,-4],[-15.1,-3.6]] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.7,
        h: 0.48,
        lights: [4,2],
        head: 'flat',
        surround: 'hood',
        frame: 'cbbd9e',
        trim: 'b3a588'
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.25, verge: 'coped' }
    },
    {
      of: { ring: [[-6.1,-4],[2.4,-4],[3.4,18.4],[-5.7,18.6]] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.7,
        h: 0.48,
        lights: [4,2],
        head: 'flat',
        surround: 'hood',
        frame: 'cbbd9e',
        trim: 'b3a588'
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25, verge: 'coped' }
    },
    {
      of: { ring: [[-14.1,12.1],[-5.7,11.7],[-5.7,18.6],[-13.8,19.1]] },
      h: 6.2,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.7,
        h: 0.48,
        lights: [4,2],
        head: 'flat',
        surround: 'hood',
        frame: 'cbbd9e',
        trim: 'b3a588'
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-7.1,6.4,3.4,4.6,0] },
      h: 9,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2.4,
        h: 0.48,
        lights: [4,2],
        head: 'flat',
        surround: 'hood',
        frame: 'cbbd9e',
        trim: 'b3a588',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30, over: 0.45 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 3, w: 1.6, h: 2.6, head: 'pointed', surround: 'flat' },
    { t: 'door', mass: 3, edge: 1, w: 1.6, h: 2.6, head: 'pointed', surround: 'flat' },
    {
      t: 'tower',
      at: [-6.8,-3.8],
      r: 1.8,
      n: 8,
      h: 8.6,
      stages: [1.4,1],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.6, surround: 'none', head: 'flat' },
      top: 'pyramid',
      topH: 1.9,
      topColor: '5e5b63',
      y: 0.02
    },
    { t: 'tower', at: [2.6,3], w: 1.2, n: 4, h: 16, stages: [1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [2.6,4.5], w: 1.2, n: 4, h: 15.2, stages: [1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [2.8,-0.6], w: 1.2, n: 4, h: 14.4, stages: [1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [-4,15], w: 1.2, n: 4, h: 14.4, stages: [1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [9,-17.6], w: 1.3, n: 4, h: 13.8, stages: [1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [14.4,-14], w: 1.3, n: 4, h: 13.4, stages: [1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [-9,-12.4], w: 1.2, n: 4, h: 13.2, stages: [1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', at: [-14.6,-8], w: 1.2, n: 4, h: 12.6, stages: [1], shrink: 1, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'box', at: [-6.25,0,-0.8], size: [0.2,4.6,2.6], color: '4f6236', deg: -1 },
    { t: 'box', at: [-6.1,0,2.6], size: [0.2,3.2,2.4], color: '586b3a', deg: -1 },
    { t: 'box', at: [-10.4,0,-3.55], size: [3.4,4,0.2], color: '4f6236', deg: -2 },
    { t: 'box', at: [-13.6,0,-3.4], size: [2.2,2.6,0.2], color: '586b3a', deg: -2 }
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
