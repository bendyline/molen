// Conisbrough Castle: Conisbrough Castle in South Yorkshire: a very tall round keep of pale magnesian limestone with six wedge-shaped buttresses rising above the wall head, a first-floor door reached by a stair, inside a ring of broken curtain wall with rounded turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'conisbrough_castle',
  title: 'Conisbrough Castle',
  anchor: [-1.2257626,53.48435749],
  heading: -18.435,
  description: 'Conisbrough Castle in South Yorkshire: a very tall round keep of pale magnesian limestone with six wedge-shaped buttresses rising above the wall head, a first-floor door reached by a stair, inside a ring of broken curtain wall with rounded turrets.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-4.82,9.65],[-2.46,7.07],[1.41,7.24],[3.77,9.71],[6.7,8.81],[5.57,5.44],[7.65,2.01],[10.29,1.39],[10.63,-0.74],[8.83,-1.53],[5.46,-4.9],[6.07,-7.87],[3.49,-9.67],[1.07,-7.49],[-1.79,-7.31],[-4.6,-9.57],[-6.8,-8.04],[-6.01,-4.78],[-7.52,-1.92],[-11.06,-1.41],[-10.67,1.9],[-7.46,2.4],[-5.89,5.55],[-6.68,8.47]]
    }
  ],
  parts: [],
  ground: {
    x: -63.2,
    z: -14.6,
    step: 6,
    nx: 15,
    h: [-0.6,0.2,0.9,1.6,2,2.1,2.1,1.8,1.3,0.5,-0.4,-1.7,-3.1,-4.6,-6.2,-0.5,0.3,0.9,1.5,2,2.2,2.4,2.3,1.8,1,0.1,-1.1,-2.3,-3.8,-5.5,-0.9,-0.1,0.6,1.3,1.9,2.1,2.3,2.1,1.9,1.3,0.6,-0.6,-1.9,-3.5,-5.1,-1.3,-0.6,0,0.6,1.1,1.6,1.9,2,1.6,1.1,0.3,-0.6,-1.8,-3.3,-4.9,-2.1,-1.4,-0.8,-0.2,0.4,0.8,1,1.1,0.9,0.7,0.1,-0.9,-2.2,-3.6,-5.1,-2.9,-2.3,-1.7,-1.2,-0.7,-0.2,0,0.2,0,-0.3,-1,-1.7,-2.8,-4,-5.6,-3.7,-3.3,-2.8,-2.3,-1.8,-1.5,-1.3,-1.2,-1.3,-1.5,-2.1,-2.9,-4,-5.2,-6.4,-4.6,-4.3,-3.8,-3.4,-3,-2.8,-2.6,-2.6,-2.7,-3.1,-3.6,-4.3,-5.2,-6.3,-7.5,-5.6,-5.3,-5,-4.7,-4.4,-4.2,-4.1,-4.2,-4.3,-4.7,-5.1,-5.8,-6.6,-7.7,-8.7,-6.5,-6.4,-6.2,-5.9,-5.7,-5.6,-5.6,-5.7,-5.9,-6.3,-6.8,-7.4,-8.1,-9,-10,-7.5,-7.4,-7.3,-7.1,-7.1,-7,-7.1,-7.2,-7.5,-7.8,-8.4,-8.9,-9.6,-10.4,-11.2]
  }
};

const design = {
  front: 1,
  tone: { wall: 'b4a890', roof: '5a564e', base: 'a09478', trim: 'a0947c', glass: '1c1a18', door: '3a2c20' },
  mat: { wall: 'stone_limestone', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 25.5,
      floors: 1,
      face: 'blank',
      base: { h: 2.6, out: 0.7, color: 'a0947c' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.3, color: '57534a' }
    },
    {
      of: { rect: [-4.841914842030692,7.662856532605096,3,3.2,32.287487179128505] },
      y: 25.5,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, color: '6a655a' }
    },
    {
      of: { rect: [4.410870616920751,7.771533944098468,3,3.2,-29.577838681261326] },
      y: 25.5,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, color: '6a655a' }
    },
    {
      of: { rect: [8.750952702352503,0.2930941096481701,3,3.2,-88.08171967485318] },
      y: 25.5,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, color: '6a655a' }
    },
    {
      of: { rect: [3.9859513778430267,-7.307577526045549,3,3.2,-151.3895403340348] },
      y: 25.5,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, color: '6a655a' }
    },
    {
      of: { rect: [-4.775800640790835,-7.373165901571817,3,3.2,147.06776895865335] },
      y: 25.5,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, color: '6a655a' }
    },
    {
      of: { rect: [-9.200446966159243,0.2110194258293404,3,3.2,88.68610697550206] },
      y: 25.5,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, color: '6a655a' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 1,
      y: 7,
      w: 1.5,
      h: 2.5,
      head: 'round',
      glass: '2a2620',
      frame: 'a0947c',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      y: 13.5,
      w: 1.2,
      h: 2,
      head: 'round',
      glass: '2a2620',
      frame: 'a0947c',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      y: 19,
      w: 0.6,
      h: 1.4,
      head: 'round',
      glass: '2a2620',
      frame: 'a0947c',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 9,
      y: 14,
      w: 1,
      h: 1.8,
      head: 'round',
      glass: '2a2620',
      frame: 'a0947c',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 17,
      y: 17,
      w: 0.5,
      h: 1.4,
      head: 'round',
      glass: '2a2620',
      frame: 'a0947c',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'window',
      mass: 0,
      edge: 13,
      y: 10,
      w: 0.4,
      h: 1.3,
      head: 'round',
      glass: '2a2620',
      frame: 'a0947c',
      lights: [1,1],
      surround: 'none'
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6e5a44',
      faces: [
        [[-3.5,0.2,16.5],[-1.5,0.2,16.5],[-1.5,6.9,7.5],[-3.5,6.9,7.5]],
        [[-3.5,6.9,7.5],[1,6.9,7.5],[1,6.9,8.9],[-3.5,6.9,8.9]]
      ]
    },
    {
      t: 'rods',
      lines: [
        [[-3.5,1.2,16.5],[-3.5,8,7.6],0.09],
        [[-1.5,1.2,16.5],[-1.5,8,7.6],0.09],
        [[-3.5,-1,15],[-3.5,2.2,15],0.09],
        [[-1.5,-1,15],[-1.5,2.2,15],0.09],
        [[-3.5,-1,12.8],[-3.5,3.84,12.8],0.09],
        [[-1.5,-1,12.8],[-1.5,3.84,12.8],0.09],
        [[-3.5,-1,10.6],[-3.5,5.48,10.6],0.09],
        [[-1.5,-1,10.6],[-1.5,5.48,10.6],0.09],
        [[-3.5,-1,8.399999999999999],[-3.5,7.12,8.399999999999999],0.09],
        [[-1.5,-1,8.399999999999999],[-1.5,7.12,8.399999999999999],0.09]
      ],
      color: '6e5a44'
    },
    {
      t: 'wall',
      path: [[4.6,7.4],[4.1,12.1],[2.5,16.9],[-0.2,21.6],[-3.7,26]],
      h: [7,9,8,4,6],
      thick: 2.2,
      ragged: 0.45,
      step: 1.6,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[-8.3,30.2],[-14.4,34.2],[-21,37.1],[-27.7,38.7],[-34.1,38.8]],
      h: [3,2,3,3,4],
      thick: 2.2,
      ragged: 0.45,
      step: 1.6,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[-39.2,37.8],[-44.8,34.9],[-48.7,30.4],[-50.5,24.7],[-50.1,18.2]],
      h: [8,6,7,5,9],
      thick: 2.2,
      ragged: 0.45,
      step: 1.6,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[-47.9,11.9],[-44.3,6.3],[-39.5,1.3],[-33.8,-3],[-27.4,-6.2]],
      h: [9,8,5,3,2],
      thick: 2.2,
      ragged: 0.45,
      step: 1.6,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[-24.1,-7.4],[-18.8,-8.6],[-13.7,-8.9],[-8.9,-8.4],[-4.6,-7]],
      h: [2,3,4,8,9],
      thick: 2.2,
      ragged: 0.45,
      step: 1.6,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[7.6,7.4],[6.1,10],[3.1,10],[1.6,7.4],[3.1,4.8],[6.1,4.8],[7.6,7.4]],
      h: 10,
      thick: 1.2,
      ragged: 0.3,
      step: 1.1,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[-36.2,37.8],[-37.7,40.4],[-40.7,40.4],[-42.2,37.8],[-40.7,35.2],[-37.7,35.2],[-36.2,37.8]],
      h: 9,
      thick: 1.2,
      ragged: 0.3,
      step: 1.1,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[-46.9,18.2],[-48.5,20.97],[-51.7,20.97],[-53.3,18.2],[-51.7,15.43],[-48.5,15.43],[-46.9,18.2]],
      h: 11,
      thick: 1.2,
      ragged: 0.3,
      step: 1.1,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[-35.5,0.4],[-37,3],[-40,3],[-41.5,0.4],[-40,-2.2],[-37,-2.2],[-35.5,0.4]],
      h: 8,
      thick: 1.2,
      ragged: 0.3,
      step: 1.1,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[-2,-7],[-3.3,-4.75],[-5.9,-4.75],[-7.2,-7],[-5.9,-9.25],[-3.3,-9.25],[-2,-7]],
      h: 10,
      thick: 1.2,
      ragged: 0.3,
      step: 1.1,
      color: 'b4a890'
    },
    {
      t: 'wall',
      path: [[-50.1,18.2],[-58.160000000000004,29.06],[-55.879999999999995,40.480000000000004]],
      h: [6,3,5],
      thick: 1.8,
      ragged: 0.4,
      color: 'b4a890'
    }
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
