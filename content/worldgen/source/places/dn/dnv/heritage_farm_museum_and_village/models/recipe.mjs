// Heritage Farm Museum and Village: Heritage Farm village in a wooded hollow: a dark timber barn with a blue-black metal roof and cross gable, a tall steel windmill and a log chapel with a small belfry.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'heritage_farm_museum_and_village',
  title: 'Heritage Farm Museum and Village',
  anchor: [-82.46723346,38.37644695],
  heading: -45,
  description: 'Heritage Farm village in a wooded hollow: a dark timber barn with a blue-black metal roof and cross gable, a tall steel windmill and a log chapel with a small belfry.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[9.01,-7.65],[-9.36,-7.82],[-9.53,7.91],[8.85,8.07]]}],
  parts: [],
  ground: {
    x: -23,
    z: -11.8,
    step: 6,
    nx: 11,
    h: [-2.8,-2.1,-1.6,-1,-0.5,-0.1,0.4,0.8,1.5,2.3,3.2,-2.5,-1.8,-1.1,-0.6,-0.3,0.1,0.5,0.9,1.2,2,2.9,-2.2,-1.5,-0.7,-0.3,0.1,0.4,0.6,0.9,1.3,1.7,2.7,-1.9,-1.2,-0.6,0,0.4,0.7,0.8,1,1.3,2.1,2.8,-1.7,-1,-0.3,0.3,0.7,0.9,1,1.2,1.8,2.5,3.2,-1.6,-0.8,-0.1,0.3,0.7,1,1.2,1.8,2.3,3,4.1,-1.4,-0.6,-0.1,0.3,0.6,1,1.7,2.3,2.9,3.9,5.3,-1.2,-0.5,-0.1,0.2,0.6,1.2,2,2.8,3.9,5.3,6.7]
  }
};

const design = {
  front: 2,
  tone: { wall: '6a5340', wall2: '8a6a4a', trim: '4a3a2c', roof: '343d4c', base: '77706a', glass: '2a2e30', door: '3a2c22' },
  mat: {
    wall: 'wood_vertical',
    wall2: 'wood_log',
    roof: 'metal_standing_seam',
    base: 'stone_drywall',
    trim: 'wood_vertical'
  },
  masses: [
    {
      of: 'plan',
      grow: -0.6,
      h: 5.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1, h: 0.4, trim: 'd8d2c4' },
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.6 }
    },
    {
      of: { rect: [23,2,7.6,10.5,0] },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.4 },
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.7 }
    }
  ],
  parts: [
    { t: 'gable', edge: 2, w: 5.4, h: 2.6, rise: 1.8, window: { w: 1.4, h: 1.3 } },
    { t: 'door', edge: 2, w: 3, h: 3, color: '3a2c22' },
    { t: 'door', mass: 1, edge: 2, w: 1.4, h: 2.4 },
    { t: 'box', at: [23,6.4,6.3], size: [2,2.6,2], color: '6a5340', deg: 0 },
    { t: 'box', at: [23,9,6.3], size: [2.4,0.25,2.4], color: '4a3a2c', deg: 0 },
    { t: 'box', at: [22.2,9.2,5.5], size: [0.2,1.3,0.2], color: '4a3a2c', deg: 0 },
    { t: 'box', at: [22.2,9.2,7.1], size: [0.2,1.3,0.2], color: '4a3a2c', deg: 0 },
    { t: 'box', at: [23.8,9.2,5.5], size: [0.2,1.3,0.2], color: '4a3a2c', deg: 0 },
    { t: 'box', at: [23.8,9.2,7.1], size: [0.2,1.3,0.2], color: '4a3a2c', deg: 0 },
    { t: 'turned', at: [23,6.3], n: 4, color: '4a3f36', layers: [[10.5,1.8],[12.1,0.08]] },
    { t: 'rods', color: 'd8d2c4', lines: [[[23,12,6.3],[23,13.4,6.3],0.07],[[22.6,13,6.3],[23.4,13,6.3],0.07]] },
    {
      t: 'rods',
      color: 'b8bcbe',
      lines: [
        [[-15.9,0,13.1],[-14.35,14,14.65],0.1],
        [[-12.1,0,13.1],[-13.65,14,14.65],0.1],
        [[-12.1,0,16.9],[-13.65,14,15.35],0.1],
        [[-15.9,0,16.9],[-14.35,14,15.35],0.1],
        [[-15.5125,3.5,13.4875],[-12.4875,3.5,13.4875],0.05],
        [[-12.4875,3.5,13.4875],[-12.4875,3.5,16.5125],0.05],
        [[-12.4875,3.5,16.5125],[-15.5125,3.5,16.5125],0.05],
        [[-15.5125,3.5,16.5125],[-15.5125,3.5,13.4875],0.05],
        [[-15.5125,3.5,16.5125],[-12.4875,6.5,15.9075],0.04],
        [[-15.125,7,13.875],[-12.875,7,13.875],0.05],
        [[-12.875,7,13.875],[-12.875,7,16.125],0.05],
        [[-12.875,7,16.125],[-15.125,7,16.125],0.05],
        [[-15.125,7,16.125],[-15.125,7,13.875],0.05],
        [[-15.125,7,16.125],[-12.875,10,15.675],0.04],
        [[-14.7375,10.5,14.2625],[-13.2625,10.5,14.2625],0.05],
        [[-13.2625,10.5,14.2625],[-13.2625,10.5,15.7375],0.05],
        [[-13.2625,10.5,15.7375],[-14.7375,10.5,15.7375],0.05],
        [[-14.7375,10.5,15.7375],[-14.7375,10.5,14.2625],0.05],
        [[-14.7375,10.5,15.7375],[-13.2625,13.5,15.442499999999999],0.04]
      ]
    },
    {
      t: 'rods',
      color: 'c4c8ca',
      lines: [
        [[-13.6,14.6,15.6],[-11.8,14.6,15.6],0.16],
        [[-13.639612452839032,14.773553495647024,15.6],[-12.017868490614678,15.554544226058628,15.6],0.16],
        [[-13.750604079256506,14.912732592987211,15.6],[-12.628322435910786,16.320029261429667,15.6],0.16],
        [[-13.910991626417474,14.98997116487273,15.6],[-13.510453945296108,16.744841406800013,15.6],0.16],
        [[-14.089008373582526,14.98997116487273,15.6],[-14.489546054703892,16.744841406800013,15.6],0.16],
        [[-14.249395920743494,14.912732592987211,15.6],[-15.371677564089214,16.320029261429667,15.6],0.16],
        [[-14.360387547160968,14.773553495647024,15.6],[-15.982131509385322,15.554544226058628,15.6],0.16],
        [[-14.4,14.6,15.6],[-16.2,14.6,15.6],0.16],
        [[-14.360387547160968,14.426446504352976,15.6],[-15.982131509385322,13.645455773941372,15.6],0.16],
        [[-14.249395920743494,14.287267407012788,15.6],[-15.371677564089214,12.879970738570334,15.6],0.16],
        [[-14.089008373582526,14.21002883512727,15.6],[-14.489546054703892,12.455158593199988,15.6],0.16],
        [[-13.910991626417474,14.21002883512727,15.6],[-13.510453945296108,12.455158593199988,15.6],0.16],
        [[-13.750604079256506,14.287267407012788,15.6],[-12.628322435910786,12.879970738570334,15.6],0.16],
        [[-13.639612452839032,14.426446504352976,15.6],[-12.017868490614678,13.645455773941372,15.6],0.16]
      ]
    },
    { t: 'rods', color: '9a9ea2', lines: [[[-14,14.6,15.8],[-14,14.6,12.4],0.12]] },
    { t: 'box', at: [-14,14,11.8], size: [0.1,1.3,2.2], color: '4a6a9a', deg: 0 },
    { t: 'wall', path: [[-19,24],[2,24],[16,21]], h: 0.9, thick: 0.18, color: '8a7458' }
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
