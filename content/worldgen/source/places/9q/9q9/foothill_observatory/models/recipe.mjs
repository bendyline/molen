// Foothill Observatory: The Foothill College Observatory in Los Altos Hills: a round red-brick drum carrying a white ribbed observatory dome with its shutter slit.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'foothill_observatory',
  title: 'Foothill Observatory',
  anchor: [-122.13180221,37.3629922],
  heading: 0,
  description: 'The Foothill College Observatory in Los Altos Hills: a round red-brick drum carrying a white ribbed observatory dome with its shutter slit.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[0.51,4.48],[1.93,4.25],[3.35,3.3],[4.3,2.11],[4.78,0.69],[4.78,-0.97],[4.07,-2.4],[3.12,-3.58],[1.69,-4.3],[-1.15,-4.3],[-2.34,-3.58],[-4,-1.69],[-4,1.16],[-3.53,2.35],[-2.58,3.54],[-1.15,4.25]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: '8c4e3c', trim: 'b8705a', roof: 'eef0f2', base: '6c4638', glass: '2c343a', door: '3a2a26' },
  mat: { wall: 'brick', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.15, coping: 'a4503c' }
    }
  ],
  parts: [
    { t: 'turned', at: [0.4,0], color: 'a4503c', layers: [[4.45,4.62],[4.85,4.62]] },
    {
      t: 'turned',
      at: [0.4,0],
      color: 'eef0f2',
      layers: [[4.75,3.65],[5.6,3.65],[6.8,3.35],[7.8,2.7],[8.6,1.7],[9,0.8],[9.15,0.05]]
    },
    {
      t: 'rods',
      color: 'c4cad0',
      lines: [
        [[-0.15000000000000002,5.5,3.72],[-0.15000000000000002,6.8,3.45],0.14],
        [[-0.15000000000000002,6.8,3.45],[-0.15000000000000002,7.85,2.8],0.14],
        [[-0.15000000000000002,7.85,2.8],[-0.15000000000000002,8.65,1.8],0.14],
        [[-0.15000000000000002,8.65,1.8],[-0.15000000000000002,9.08,0.8],0.14],
        [[-0.15000000000000002,9.08,0.8],[-0.15000000000000002,9.25,0],0.14],
        [[0.9500000000000001,5.5,3.72],[0.9500000000000001,6.8,3.45],0.14],
        [[0.9500000000000001,6.8,3.45],[0.9500000000000001,7.85,2.8],0.14],
        [[0.9500000000000001,7.85,2.8],[0.9500000000000001,8.65,1.8],0.14],
        [[0.9500000000000001,8.65,1.8],[0.9500000000000001,9.08,0.8],0.14],
        [[0.9500000000000001,9.08,0.8],[0.9500000000000001,9.25,0],0.14]
      ]
    },
    {
      t: 'sheet',
      color: '3a4048',
      faces: [
        [[0,5.5,3.7600000000000002],[0.8,5.5,3.7600000000000002],[0.8,6.8,3.49],[0,6.8,3.49]],
        [[0,6.8,3.49],[0.8,6.8,3.49],[0.8,7.85,2.84],[0,7.85,2.84]],
        [[0,7.85,2.84],[0.8,7.85,2.84],[0.8,8.65,1.84],[0,8.65,1.84]],
        [[0,8.65,1.84],[0.8,8.65,1.84],[0.8,9.08,0.8400000000000001],[0,9.08,0.8400000000000001]],
        [[0,9.08,0.8400000000000001],[0.8,9.08,0.8400000000000001],[0.8,9.2,0.04],[0,9.2,0.04]]
      ]
    },
    { t: 'door', edge: 12, w: 1.2, h: 2.4 },
    { t: 'window', edge: 0, y: 1.2, w: 0.9, h: 1.1, head: 'flat' }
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
