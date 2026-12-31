// Crownhill Fort: The fort of the 1860s that closed the ring round Plymouth on the north: a seven-sided earth rampart behind a stone scarp, pointed caponiers at the corners, and one gate with a pale zigzag arch in dark slate walls. The outline follows the mapped path round the ditch and the terrain; the buildings inside are not mapped and are kept few.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'crownhill_fort',
  title: 'Crownhill Fort',
  anchor: [-4.13047639,50.41340711],
  heading: 0,
  description: 'The fort of the 1860s that closed the ring round Plymouth on the north: a seven-sided earth rampart behind a stone scarp, pointed caponiers at the corners, and one gate with a pale zigzag arch in dark slate walls. The outline follows the mapped path round the ditch and the terrain; the buildings inside are not mapped and are kept few.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -128.1,
    z: -122.2,
    step: 12,
    nx: 24,
    h: [-7.3,-7.5,-7.9,-8,-7.8,-7.3,-6.9,-6.6,-6.3,-6.2,-6.2,-6.5,-6.9,-7.3,-7.5,-7.4,-7,-6.4,-6,-5.8,-5.9,-6.4,-7.1,-7.7,-7.2,-7.5,-7.8,-7.6,-6.8,-5.7,-4.8,-4.1,-3.7,-3.5,-3.4,-3.6,-4,-4.6,-5.3,-5.8,-5.9,-5.6,-5.1,-4.7,-4.6,-4.9,-5.4,-6.1,-7.1,-7.5,-7.5,-6.8,-5.3,-3.5,-2,-1.1,-0.6,-0.4,-0.2,-0.3,-0.6,-1.3,-2.3,-3.5,-4.4,-4.7,-4.4,-4,-3.7,-3.7,-3.9,-4.5,-7,-7.2,-6.8,-5.5,-3.4,-1.1,0.5,1.4,1.7,1.8,1.9,2,1.9,1.5,0.6,-0.9,-2.2,-3.1,-3.5,-3.4,-3.2,-2.9,-2.9,-3.2,-6.9,-6.7,-5.7,-3.8,-1.4,1,2.4,2.9,2.7,2.5,2.5,2.7,2.9,3,2.5,1.5,0.3,-1,-2.2,-2.8,-2.9,-2.5,-2.2,-2.3,-6.8,-6.1,-4.4,-2,0.4,2.5,3.4,3.3,2.7,2.3,2.1,2.3,2.7,3.2,3.4,3.1,2.4,0.9,-0.7,-2,-2.5,-2.3,-1.9,-1.6,-6.8,-5.5,-3.1,-0.4,1.8,3.1,3.4,2.9,2.1,1.5,1.3,1.5,1.9,2.4,3,3.4,3.3,2.2,0.6,-0.9,-1.9,-2.1,-1.8,-1.4,-6.7,-5,-2.2,0.6,2.4,3,2.8,2,1.2,0.7,0.5,0.6,0.8,1.2,1.9,2.8,3.2,2.8,1.5,0.1,-1.1,-1.8,-1.8,-1.2,-6.9,-4.8,-1.7,1.2,2.7,2.7,2,1.2,0.5,0.1,0,-0.1,0,0.2,0.8,1.8,2.6,2.8,2.1,1,-0.4,-1.4,-1.7,-1.1,-7.3,-5.1,-1.7,1.3,2.7,2.6,1.8,0.9,0.3,-0.1,-0.2,-0.2,-0.3,-0.2,0.4,1.2,2,2.4,2.2,1.3,0.1,-1.1,-1.5,-0.8,-7.8,-5.7,-2.3,0.9,2.5,2.6,1.9,1.1,0.5,0.2,0,-0.1,-0.1,0,0.3,1,1.6,2.1,2.1,1.5,0.3,-0.9,-1.3,-0.7,-8.1,-6.2,-3.1,-0.1,1.8,2.4,2.1,1.7,1.2,0.8,0.6,0.4,0.4,0.4,0.7,1.2,1.6,2,2,1.4,0.2,-1,-1.5,-0.9,-8.2,-6.8,-4.1,-1.4,0.6,1.7,2.2,2.2,1.9,1.5,1.2,1.1,1.1,1.1,1.2,1.5,1.8,1.9,1.8,1.1,-0.1,-1.4,-1.9,-1.4,-8,-7,-5.1,-2.9,-1,0.6,1.5,2,2,1.7,1.5,1.4,1.4,1.5,1.6,1.9,1.9,1.8,1.3,0.4,-0.8,-2,-2.4,-1.9,-7.7,-7,-5.8,-4.3,-2.7,-1.2,0,0.7,1.1,1.2,1.2,1.1,1.1,1.2,1.4,1.7,1.6,1.1,0.3,-0.8,-1.8,-2.5,-2.7,-2.3,-7.5,-6.9,-6.2,-5.4,-4.4,-3.3,-2.2,-1.3,-0.6,-0.2,0,0.1,0.3,0.4,0.6,0.7,0.6,-0.1,-1.1,-2.2,-2.9,-3.1,-3,-2.7,-7.7,-7.1,-6.7,-6.3,-5.8,-5.1,-4.2,-3.3,-2.5,-2,-1.5,-1.2,-1.1,-0.9,-0.9,-0.9,-1.1,-1.7,-2.6,-3.4,-3.7,-3.6,-3.3,-3.2,-8.4,-7.7,-7.2,-6.7,-6.4,-6,-5.5,-4.9,-4.2,-3.6,-3.2,-2.9,-2.7,-2.7,-2.9,-3.1,-3.4,-3.8,-4.2,-4.3,-4.2,-3.9,-3.7,-3.8,-9.4,-8.7,-7.9,-7.3,-6.7,-6.4,-6.1,-5.7,-5.3,-5,-4.7,-4.4,-4.3,-4.4,-4.7,-5.1,-5.5,-5.7,-5.5,-5,-4.6,-4.4,-4.4,-4.6,-10.5,-9.6,-8.8,-8,-7.3,-6.8,-6.5,-6.3,-6.2,-5.9,-5.6,-5.4,-5.4,-5.4,-5.7,-6.2,-6.6,-6.7,-6.3,-5.8,-5.4,-5.2,-5.3,-5.4,-11.7,-10.8,-9.9,-9,-8.2,-7.6,-7.2,-6.9,-6.8,-6.5,-6.3,-6.1,-6,-6,-6.1,-6.4,-6.7,-6.9,-6.7,-6.5,-6.4,-6.4,-6.4,-6.4]
  }
};

const design = {
  tone: {
    wall: '726b60',
    wall2: 'b9b19f',
    trim: 'cdc9bd',
    roof: '7f8a58',
    roof2: '7f8a58',
    base: '6a645a',
    glass: '2b2c2c',
    door: '8c2f2a'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_ashlar',
    trim: 'stone_granite',
    roof: 'gravel',
    roof2: 'gravel',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { ring: [[-24,52.5],[-24,63.5],[14.6,65.6],[14.6,54.6]] },
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'arched', bay: 5, w: 1.3, h: 0.5 },
      faces: { "0": 'blank', "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 9, over: 0.05, slot: 'roof2' }
    },
    {
      of: { ring: [[24.6,54.6],[24.6,65.6],[62,66.6],[62,55.6]] },
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'arched', bay: 5, w: 1.3, h: 0.5 },
      faces: { "1": 'blank', "2": 'blank' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 9, over: 0.05, slot: 'roof2' }
    },
    {
      of: { ring: [[26.19,-100.68],[31.92,-114.87],[39.62,-117.91],[43.05,-110.38],[37.32,-96.19]] },
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.35, h: 0.16, sillAt: 0.5 },
      base: false,
      roof: { type: 'hip', pitch: 14, over: 0.1, slot: 'roof2' }
    },
    {
      of: { ring: [[-79.03,-95.58],[-88.07,-107.15],[-86.62,-115.03],[-78.62,-114.53],[-69.58,-102.97]] },
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.35, h: 0.16, sillAt: 0.5 },
      base: false,
      roof: { type: 'hip', pitch: 14, over: 0.1, slot: 'roof2' }
    },
    {
      of: { ring: [[-104.24,22.45],[-116.98,28.39],[-123.78,25.49],[-121.63,18.42],[-108.89,12.48]] },
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.35, h: 0.16, sillAt: 0.5 },
      base: false,
      roof: { type: 'hip', pitch: 14, over: 0.1, slot: 'roof2' }
    },
    {
      of: { ring: [[120.99,41.92],[134.37,46.26],[137.36,53.02],[130.97,56.72],[117.59,52.38]] },
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.35, h: 0.16, sillAt: 0.5 },
      base: false,
      roof: { type: 'hip', pitch: 14, over: 0.1, slot: 'roof2' }
    },
    {
      of: { ring: [[89.13,87.99],[92.06,101.74],[87.7,107.72],[81.3,104.03],[78.37,90.27]] },
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.35, h: 0.16, sillAt: 0.5 },
      base: false,
      roof: { type: 'hip', pitch: 14, over: 0.1, slot: 'roof2' }
    },
    {
      of: { rect: [-40,6,20,9.5,-8] },
      h: 3.6,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.8, h: 0.35 },
      base: { h: 0.5 },
      roof: { type: 'barrel', rise: 2.3, over: 0.15, color: '55534e' }
    },
    {
      of: { ring: [[8,83],[8.3,91.7],[12.9,92.2],[12.9,83]] },
      h: 7.2,
      floors: 1,
      face: { bay: 9, n: 1, w: 0.7, h: 0.22, sillAt: 0.5, head: 'round', surround: 'arch', trim: 'cdc9bd', lights: [1,1] },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[21.5,83],[21.5,93.1],[26.1,93.5],[26.4,83]] },
      h: 7.2,
      floors: 1,
      face: { bay: 9, n: 1, w: 0.7, h: 0.22, sillAt: 0.5, head: 'round', surround: 'arch', trim: 'cdc9bd', lights: [1,1] },
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'rampart',
      closed: false,
      path: [[26.2,92.9],[85.5,98.5],[128.3,50],[114.5,-45],[34,-107],[-80,-107],[-116,20],[-44.6,86],[8.2,91.2]],
      h: 5.4,
      batter: 0.7,
      walk: 5,
      slope: 7,
      parapet: { t: 3, h: 1.4 },
      color: '726b60',
      top: '7f8a58'
    },
    {
      t: 'gate',
      at: [17.2,88.4],
      deg: 5,
      w: 9,
      h: 9.2,
      thick: 10,
      arches: [{"w":3.6,"h":4.7}],
      cornice: 'band',
      trim: 'cdc9bd',
      roof: { type: 'hip', pitch: 8, over: 0.05, slot: 'roof2' }
    },
    {
      t: 'gate',
      at: [16.75,93.62],
      deg: 5,
      w: 5.6,
      h: 6.1,
      thick: 0.5,
      slot: 'trim',
      color: 'd6d2c6',
      arches: [{"w":3.6,"h":4.7}],
      cornice: 'none'
    },
    { near: 1, t: 'boxes', deg: 5, slot: 'trim', color: 'cdc9bd', at: [[12.67,0,93.04125,0.9,9,0.34]] },
    { near: 1, t: 'boxes', deg: 5, slot: 'trim', color: 'cdc9bd', at: [[20.869999999999997,0,93.75875,0.9,9,0.34]] },
    {
      near: 2,
      t: 'rods',
      color: 'd6d2c6',
      slot: 'trim',
      lines: [
        [[14.38,2.95,93.714375],[14.408932399601426,3.317620992844543,93.71690658496513],0.16],
        [[14.46007430822069,3.558224755990924,93.72138150196932],[14.583168174539889,3.9058311112281308,93.73215221527224],0.16],
        [[14.69484030110657,4.125,93.74192352634682],[14.903706990576119,4.428902918967118,93.76019936167542],0.16],
        [[15.068299064211613,4.611700935788386,93.77460116811852],[15.34870465711269,4.851189936781127,93.79913665749736],0.16],
        [[15.555,4.9851596988934315,93.8171875],[15.887835318568545,5.143914002268424,93.84631059037476],0.16],
        [[16.121775244009076,5.219925691779311,93.8667803338508],[16.484358111321015,5.287126454115443,93.89850633474059],0.16],
        [[16.73,5.300000000000001,93.92],[17.097620992844544,5.271067600398574,93.9521668368739],0.16],
        [[17.338224755990925,5.219925691779311,93.9732196661492],[17.685831111228133,5.096831825460113,94.00363522223246],0.16],
        [[17.905,4.9851596988934315,94.0228125],[18.20890291896712,4.776293009423882,94.04940400540963],0.16],
        [[18.391700935788386,4.611700935788387,94.06539883188148],[18.631189936781126,4.331295342887312,94.08635411946835],0.16],
        [[18.76515969889343,4.125,94.09807647365318],[18.923914002268425,3.792164681431456,94.11196747519848],0.16],
        [[18.99992569177931,3.5582247559909246,94.11861849803068],[19.067126454115442,3.1956418886789866,94.1244985647351],0.16],
        [[19.080000000000002,2.9500000000000006,94.125625],[19.051067600398575,2.582379007155458,94.12309341503487],0.16]
      ]
    },
    { t: 'flag', at: [14,9.2,85.5], h: 8 },
    { t: 'flag', at: [17.2,9.2,85.5], h: 8 },
    { t: 'flag', at: [20.4,9.2,85.5], h: 8 },
    { t: 'wall', path: [[14.1,83.2],[15.3,66]], h: 5.6, thick: 0.9 },
    { t: 'wall', path: [[23.9,66],[21.9,83.2]], h: 5.6, thick: 0.9 },
    {
      t: 'gate',
      at: [19.6,60.1],
      deg: 5,
      w: 9.6,
      h: 7.4,
      thick: 11.4,
      slot: 'wall2',
      arches: [{"w":3.4,"h":4.4}],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 8, over: 0.05, slot: 'roof2' }
    },
    { near: 2, t: 'boxes', deg: 5, slot: 'glass', color: '3a4448', at: [[19.1,5.15,65.86,1.9,1.5,0.1]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'e6e4dd',
      at: [[14.8,0,96,0.35,1.1,0.35],[19.8,0,96.3,0.35,1.1,0.35],[14.5,0,99,0.35,1.1,0.35],[19.5,0,99.3,0.35,1.1,0.35],[14.200000000000001,0,102,0.35,1.1,0.35],[19.2,0,102.3,0.35,1.1,0.35],[13.9,0,105,0.35,1.1,0.35],[18.900000000000002,0,105.3,0.35,1.1,0.35]]
    },
    { near: 1, t: 'door', mass: 7, edge: 0, w: 4.6, h: 3.4, color: '9c3530' }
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
