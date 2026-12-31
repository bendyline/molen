// Kong Chow Temple: Kong Chow Temple on Stockton Street in San Francisco Chinatown: a narrow four-storey block with the post office below, dark glazing above it, the temple balcony with a red railing and pale fascia near the top, a tiled cornice, and a brown brick pier with a gold signboard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kong_chow_temple',
  title: 'Kong Chow Temple',
  anchor: [-122.4080805,37.79389869],
  heading: -9.46232221,
  description: 'Kong Chow Temple on Stockton Street in San Francisco Chinatown: a narrow four-storey block with the post office below, dark glazing above it, the temple balcony with a red railing and pale fascia near the top, a tiled cornice, and a brown brick pier with a gold signboard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '98887a', roof: '8a8680', trim: 'd8cfb8', base: '3a3836', glass: '2c3440', door: '33302e' },
  mat: { wall: 'stone_ashlar', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-1.1,-0.2,17.2,16.6,0] },
      h: 11.6,
      floors: [4,3.8,3.8],
      face: { style: 'modern', bay: 2.6, w: 1.2, h: 0.55, sillAt: 0.25, frame: '4a4440' },
      faces: { "1": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [8.2,-1.2,2.6,8.4,0] },
      y: 0.03,
      h: 11.62,
      floors: [4,3.8,3.8],
      slot: 'base',
      face: {
        style: 'georgian',
        bay: 2,
        w: 1.7,
        h: 0.8,
        sillAt: 0.1,
        frame: '2c2a2a',
        lights: [1,2],
        edge: 0.2,
        rows: { "0": 'blank' }
      },
      faces: { "0": 'blank', "2": 'blank', "3": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.4,-1.2,16.6,9.4,0] },
      y: 11.6,
      h: 4.7,
      floors: 1,
      face: { style: 'georgian', bay: 2.1, w: 1.5, h: 0.65, sillAt: 0.05, frame: 'a33c30' },
      color: '6a5a50',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.2,5.9,4.8,5.6,0] },
      y: 0.02,
      h: 16,
      floors: [4,3,3,3,3],
      face: { style: 'modern', bay: 2.6, w: 1.2, h: 0.55, sillAt: 0.25, frame: '4a4440' },
      faces: { "1": 'blank' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [7.3,-6.9,4.9,3,0] },
      y: 0.04,
      h: 14.4,
      floors: 4,
      color: '7c5546',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [9.62,3,-1.2], size: [0.12,1.2,8.4], color: '3a3836' },
    {
      t: 'sign',
      at: [9.74,-1.2],
      deg: -90,
      y: 3.62,
      h: 0.42,
      text: 'UNITED STATES POST OFFICE',
      w: 8,
      color: 'e8e6e0',
      near: 2
    },
    { t: 'sign', at: [9.74,-1.2], deg: -90, y: 3.12, h: 0.32, text: 'CHINATOWN STATION', w: 7, color: 'e8e6e0', near: 2 },
    { t: 'door', at: [9.56,0.6], deg: -90, w: 2.4, h: 2.7, head: 'flat' },
    { t: 'window', at: [9.56,-4.2], deg: -90, y: 0.6, w: 1.6, h: 2.1, frame: '3a3836', head: 'flat' },
    { t: 'window', at: [9.56,-2.3], deg: -90, y: 0.6, w: 1.6, h: 2.1, frame: '3a3836', head: 'flat' },
    { t: 'box', at: [8.9,11.5,-1.2], size: [2.6,2.1,9.6], color: 'd8cfb8' },
    { t: 'box', at: [10.22,12.05,2.3000000000000003], size: [0.08,1,1], color: 'f0ede4' },
    { t: 'box', at: [10.22,12.05,0.1], size: [0.08,1,1], color: 'f0ede4' },
    { t: 'box', at: [10.22,12.05,-2.1], size: [0.08,1,1], color: 'f0ede4' },
    { t: 'box', at: [10.22,12.05,-4.300000000000001], size: [0.08,1,1], color: 'f0ede4' },
    { t: 'box', at: [10.28,12.25,2.3000000000000003], size: [0.05,0.62,0.12], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.3,2.3000000000000003], size: [0.05,0.1,0.62], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.68,2.3000000000000003], size: [0.05,0.1,0.5], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.25,0.1], size: [0.05,0.62,0.12], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.3,0.1], size: [0.05,0.1,0.62], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.68,0.1], size: [0.05,0.1,0.5], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.25,-2.1], size: [0.05,0.62,0.12], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.3,-2.1], size: [0.05,0.1,0.62], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.68,-2.1], size: [0.05,0.1,0.5], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.25,-4.300000000000001], size: [0.05,0.62,0.12], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.3,-4.300000000000001], size: [0.05,0.1,0.62], color: '222020', near: 2 },
    { t: 'box', at: [10.28,12.68,-4.300000000000001], size: [0.05,0.1,0.5], color: '222020', near: 2 },
    {
      t: 'rods',
      lines: [
        [[10.1,14.55,-5.9],[10.1,14.55,3.5],0.1],
        [[10.1,14.15,-5.9],[10.1,14.15,3.5],0.06],
        [[10.1,13.6,-5.9],[10.1,14.55,-5.9],0.07],
        [[10.1,13.6,-5.12],[10.1,14.55,-5.12],0.07],
        [[10.1,13.6,-4.34],[10.1,14.55,-4.34],0.07],
        [[10.1,13.6,-3.5600000000000005],[10.1,14.55,-3.5600000000000005],0.07],
        [[10.1,13.6,-2.7800000000000002],[10.1,14.55,-2.7800000000000002],0.07],
        [[10.1,13.6,-2],[10.1,14.55,-2],0.07],
        [[10.1,13.6,-1.2200000000000006],[10.1,14.55,-1.2200000000000006],0.07],
        [[10.1,13.6,-0.4400000000000004],[10.1,14.55,-0.4400000000000004],0.07],
        [[10.1,13.6,0.33999999999999986],[10.1,14.55,0.33999999999999986],0.07],
        [[10.1,13.6,1.12],[10.1,14.55,1.12],0.07],
        [[10.1,13.6,1.9000000000000004],[10.1,14.55,1.9000000000000004],0.07],
        [[10.1,13.6,2.6799999999999997],[10.1,14.55,2.6799999999999997],0.07],
        [[10.1,13.6,3.459999999999999],[10.1,14.55,3.459999999999999],0.07]
      ],
      color: 'a33c30'
    },
    { t: 'box', at: [2.2,15.7,-1.2], size: [15.4,0.9,9.8], color: 'd8cfb8' },
    { t: 'sign', at: [9.96,-1.2], deg: -90, y: 15.85, h: 0.6, text: 'KONG CHOW TEMPLE', w: 8.6, color: '3a3634' },
    { t: 'box', at: [9.6,16.6,-1.2], size: [1,0.3,10], color: 'b98a3e' },
    { t: 'box', at: [10.15,16.55,-5.9], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-5.3100000000000005], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-4.720000000000001], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-4.130000000000001], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-3.5400000000000005], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-2.9500000000000006], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-2.3600000000000003], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-1.7700000000000005], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-1.1800000000000006], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-0.5900000000000007], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,-8.881784197001252e-16], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,0.589999999999999], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,1.1799999999999997], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,1.7699999999999996], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,2.3599999999999994], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,2.9499999999999993], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'box', at: [10.15,16.55,3.539999999999999], size: [0.25,0.35,0.28], color: '9a6e30', near: 2 },
    { t: 'turned', at: [9.6,-4.9], layers: [[13.6,0.24],[15.7,0.24]], color: 'd8cfb8', n: 6 },
    { t: 'turned', at: [9.6,-1.7], layers: [[13.6,0.24],[15.7,0.24]], color: 'd8cfb8', n: 6 },
    { t: 'turned', at: [9.6,1.5], layers: [[13.6,0.24],[15.7,0.24]], color: 'd8cfb8', n: 6 },
    { t: 'rose', mass: 3, edge: 1, u: 0.5, y: 14.2, r: 0.8, petals: 8 },
    { t: 'box', at: [9.85,5.6,-6.9], size: [0.15,6.4,1.4], color: '5a4020' },
    { t: 'box', at: [9.98,10.7,-6.9], size: [0.06,0.85,0.85], color: 'd8b04a' },
    { t: 'box', at: [9.98,9.3,-6.9], size: [0.06,0.85,0.85], color: 'd8b04a' },
    { t: 'box', at: [9.98,7.9,-6.9], size: [0.06,0.85,0.85], color: 'd8b04a' },
    { t: 'box', at: [9.98,6.5,-6.9], size: [0.06,0.85,0.85], color: 'd8b04a' },
    { t: 'sheet', slot: 'roof', color: 'b98a3e', faces: [[[9.7,6.2,3.2],[11.3,5.2,3],[11.3,5.2,8.6],[9.7,6.2,8.4]]] },
    { t: 'rods', lines: [[[11.3,5.2,3],[11.3,5.2,8.6],0.14]], color: 'd8b04a' },
    { t: 'flag', at: [8.4,2.6], y: 16.6, h: 3.4, color: 'b8483c' },
    { t: 'flag', at: [8.4,-4.6], y: 16.6, h: 3.4, color: '33467a' }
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
