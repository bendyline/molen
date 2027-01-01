// Concordia Log Cabin College (Altenburg, Missouri): The 1839 log cabin college of the Saxon Lutherans in Altenburg, dark squared logs with pale chinking, under an open protective pavilion with a hip roof and small white gables, with a second lower open pavilion beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'concordia_log_cabin_college_altenburg_missouri',
  title: 'Concordia Log Cabin College (Altenburg, Missouri)',
  anchor: [-89.586161,37.6305314],
  heading: 1.570796,
  description: 'The 1839 log cabin college of the Saxon Lutherans in Altenburg, dark squared logs with pale chinking, under an open protective pavilion with a hip roof and small white gables, with a second lower open pavilion beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.2,
    z: -10.2,
    step: 6,
    nx: 7,
    h: [-0.8,-0.3,0,0.2,0.4,0.5,0.6,-1,-0.5,-0.2,0,0.3,0.4,0.5,-1.1,-0.8,-0.5,-0.2,0.1,0.3,0.4,-1.2,-0.9,-0.6,-0.3,0,0.2,0.4,-1.1,-0.9,-0.7,-0.4,-0.1,0.1,0.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '6e5440', trim: 'ece8dc', roof: '46403c', base: 'b8b0a0', glass: '2a2a2a', door: '5a3e2a' },
  mat: { wall: 'wood_log', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [0,0,6.5,5.6,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', n: 1, w: 0.9, h: 0.35, sillAt: 0.35, frame: 'ece8dc' },
      base: { h: 0.35, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, over: 0.25, gableColor: '6e5440' }
    }
  ],
  parts: [
    { t: 'box', at: [0,0.65,2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,0.65,-2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [3.28,0.65,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [-3.28,0.65,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,1.1,2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,1.1,-2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [3.28,1.1,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [-3.28,1.1,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,1.55,2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,1.55,-2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [3.28,1.55,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [-3.28,1.55,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,2,2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,2,-2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [3.28,2,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [-3.28,2,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,2.45,2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,2.45,-2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [3.28,2.45,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [-3.28,2.45,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,2.9,2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,2.9,-2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [3.28,2.9,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [-3.28,2.9,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,3.35,2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [0,3.35,-2.83], size: [6.55,0.14,0.08], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [3.28,3.35,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'box', at: [-3.28,3.35,0], size: [0.08,0.14,5.55], color: 'd8d2c0', deg: 0 },
    { t: 'door', edge: 1, w: 1.1, h: 2.4, y: 0.35 },
    { t: 'turned', at: [-6.2,5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [-6.2,-5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [-3.1,5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [-3.1,-5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [0,5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [0,-5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [3.1,5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [3.1,-5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [6.2,5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [6.2,-5.4], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [-6.2,-2.7], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [6.2,-2.7], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [-6.2,0], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [6.2,0], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [-6.2,2.7], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'turned', at: [6.2,2.7], layers: [[0,0.15],[3.9,0.15]], n: 8, color: '6a625a' },
    { t: 'box', at: [0,3.9,5.4], size: [13,0.4,0.25], color: 'ece8dc', deg: 0 },
    { t: 'box', at: [0,3.9,-5.4], size: [13,0.4,0.25], color: 'ece8dc', deg: 0 },
    { t: 'box', at: [6.3,3.9,0], size: [0.25,0.4,10.5], color: 'ece8dc', deg: 0 },
    { t: 'box', at: [-6.3,3.9,0], size: [0.25,0.4,10.5], color: 'ece8dc', deg: 0 },
    {
      t: 'sheet',
      color: '46403c',
      faces: [
        [[-7,4.3,6.2],[7,4.3,6.2],[1.6,7.7,0],[-1.6,7.7,0]],
        [[7,4.3,-6.2],[-7,4.3,-6.2],[-1.6,7.7,0],[1.6,7.7,0]],
        [[7,4.3,6.2],[7,4.3,-6.2],[1.6,7.7,0]],
        [[-7,4.3,-6.2],[-7,4.3,6.2],[-1.6,7.7,0]]
      ]
    },
    { t: 'sheet', color: 'ece8dc', faces: [[[-4.800000000000001,4.45,6.05],[-1.6,4.45,6.05],[-3.2,6,6.05]]] },
    {
      t: 'sheet',
      color: '46403c',
      faces: [
        [[-5.1,4.4,6.25],[-3.2,6.2,6.25],[-3.2,6.2,3],[-5.1,4.4,4.5]],
        [[-3.2,6.2,6.25],[-1.3000000000000003,4.4,6.25],[-1.3000000000000003,4.4,4.5],[-3.2,6.2,3]]
      ]
    },
    { t: 'sheet', color: 'ece8dc', faces: [[[1.6,4.45,6.05],[4.800000000000001,4.45,6.05],[3.2,6,6.05]]] },
    {
      t: 'sheet',
      color: '46403c',
      faces: [
        [[1.3000000000000003,4.4,6.25],[3.2,6.2,6.25],[3.2,6.2,3],[1.3000000000000003,4.4,4.5]],
        [[3.2,6.2,6.25],[5.1,4.4,6.25],[5.1,4.4,4.5],[3.2,6.2,3]]
      ]
    },
    { t: 'turned', at: [-15.5,-4], layers: [[0,0.15],[3.2,0.15]], n: 8, color: '6a625a', near: 1 },
    { t: 'turned', at: [-15.5,1], layers: [[0,0.15],[3.2,0.15]], n: 8, color: '6a625a', near: 1 },
    { t: 'turned', at: [-15.5,6], layers: [[0,0.15],[3.2,0.15]], n: 8, color: '6a625a', near: 1 },
    { t: 'turned', at: [-7.5,-4], layers: [[0,0.15],[3.2,0.15]], n: 8, color: '6a625a', near: 1 },
    { t: 'turned', at: [-7.5,1], layers: [[0,0.15],[3.2,0.15]], n: 8, color: '6a625a', near: 1 },
    { t: 'turned', at: [-7.5,6], layers: [[0,0.15],[3.2,0.15]], n: 8, color: '6a625a', near: 1 },
    { t: 'box', at: [-11.5,3.2,6], size: [8.6,0.35,0.22], color: 'ece8dc', deg: 0, near: 1 },
    { t: 'box', at: [-11.5,3.2,-4], size: [8.6,0.35,0.22], color: 'ece8dc', deg: 0, near: 1 },
    { t: 'box', at: [-15.7,3.2,1], size: [0.22,0.35,10.2], color: 'ece8dc', deg: 0, near: 1 },
    { t: 'box', at: [-7.3,3.2,1], size: [0.22,0.35,10.2], color: 'ece8dc', deg: 0, near: 1 },
    {
      t: 'sheet',
      color: '55504b',
      faces: [
        [[-16.2,3.55,6.6],[-6.8,3.55,6.6],[-11.5,6,2]],
        [[-6.8,3.55,-4.6],[-16.2,3.55,-4.6],[-11.5,6,0]],
        [[-6.8,3.55,6.6],[-6.8,3.55,-4.6],[-11.5,6,0],[-11.5,6,2]],
        [[-16.2,3.55,-4.6],[-16.2,3.55,6.6],[-11.5,6,2],[-11.5,6,0]]
      ]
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
