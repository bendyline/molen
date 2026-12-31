// Calshot Castle: Calshot Castle: a Henry VIII artillery fort at the tip of Calshot Spit, a squat round stone keep inside a low ring of bastion wall with gun openings, a red brick barrack block with a tiled roof built into one side and a timber bridge over the moat.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'calshot_castle',
  title: 'Calshot Castle',
  anchor: [-1.3075295,50.8198641],
  heading: 0,
  description: 'Calshot Castle: a Henry VIII artillery fort at the tip of Calshot Spit, a squat round stone keep inside a low ring of bastion wall with gun openings, a red brick barrack block with a tiled roof built into one side and a timber bridge over the moat.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-18.05,5.48],[-16.73,8.5],[-12.01,14.35],[-6.35,8.31],[-10.5,3.03],[-10.88,1.14],[-11.07,-4.71],[-18.42,-5.27],[-18.8,1.9]]
    }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ada48f', wall2: '955b45', base: '948c7a', trim: 'c2baa6', roof: '8a5a48', glass: '262d31', door: '30261f' },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: {
        ring: [[-18.1,5.5],[-16.7,8.5],[-12,14.3],[-5.4,17.4],[2.1,18.1],[8.7,15.8],[14.2,11.1],[17.6,4.9],[18.4,-2.8],[15.9,-9.4],[11.4,-15.1],[4.4,-18.9],[-2.8,-19.2],[-9.9,-16.8],[-15,-12.1],[-18.4,-5.3],[-18.8,1.9]],
        holes: [
          [[15.2,-0.6],[14.46,4.1],[12.3,8.33],[8.93,11.7],[4.7,13.86],[0,14.6],[-4.7,13.86],[-8.93,11.7],[-12.3,8.33],[-14.46,4.1],[-15.2,-0.6],[-14.46,-5.3],[-12.3,-9.53],[-8.93,-12.9],[-4.7,-15.06],[0,-15.8],[4.7,-15.06],[8.93,-12.9],[12.3,-9.53],[14.46,-5.3]]
        ]
      },
      h: 4.6,
      face: { style: 'slits', bay: 4.6, w: 0.9, h: 0.2 },
      courtFace: 'blank',
      base: { h: 1.2, out: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, color: '8d877a' }
    },
    {
      of: { circle: [0,-0.6,8.6,16,11] },
      h: 13.6,
      floors: 3,
      face: { style: 'arched', bay: 4.6, w: 1.1, h: 0.36, head: 'segment', edge: 0.3 },
      base: false,
      cornice: 'band',
      y: 0.02,
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 2.2, gap: 1.1, h: 0.6 }, color: '7b7d7e' }
    },
    {
      of: 'part:0',
      h: 9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.5, frame: 'e8e5da' },
      base: false,
      cornice: 'simple',
      y: 0.04,
      roof: { type: 'hip', pitch: 34 }
    }
  ],
  parts: [
    { t: 'flag', at: [0,-0.6], y: 14.9, h: 6, color: 'e8e4dc' },
    { t: 'box', at: [-23.4,1.7,7.4], size: [9.6,0.35,2.4], color: '6b5138', deg: 19 },
    {
      t: 'box',
      at: [-23.779999999999998,2.9,6.3100000000000005],
      size: [9.6,0.12,0.12],
      color: '5a442f',
      deg: 19,
      near: 1
    },
    { t: 'box', at: [-28.18,0,4.81], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'box', at: [-26.03,0,5.55], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'box', at: [-23.88,0,6.29], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'box', at: [-21.73,0,7.03], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'box', at: [-19.58,0,7.77], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'box', at: [-23.02,2.9,8.49], size: [9.6,0.12,0.12], color: '5a442f', deg: 19, near: 1 },
    { t: 'box', at: [-27.42,0,6.99], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'box', at: [-25.27,0,7.73], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'box', at: [-23.12,0,8.47], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'box', at: [-20.97,0,9.21], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'box', at: [-18.82,0,9.95], size: [0.2,3,0.2], color: '4d3a28', deg: 19, near: 1 },
    { t: 'door', at: [-18.9,8.9], deg: -71, w: 2, h: 2.8, y: 2, head: 'round', surround: true }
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
