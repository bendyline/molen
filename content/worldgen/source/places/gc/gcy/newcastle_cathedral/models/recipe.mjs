// Newcastle Cathedral: Newcastle’s Cathedral of St Nicholas: a weathered sandstone church whose west tower carries the lantern crown, two flying arches meeting under a small spired lantern, between tall corner turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'newcastle_cathedral',
  title: 'Newcastle Cathedral',
  anchor: [-1.6112362,54.9700988],
  heading: 75,
  description: 'Newcastle’s Cathedral of St Nicholas: a weathered sandstone church whose west tower carries the lantern crown, two flying arches meeting under a small spired lantern, between tall corner turrets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8b7a60', roof: '596068', trim: 'a08f72', base: '6c604d', glass: '232a30', door: '3f342a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [2.982,7.99,12,44,-2.3] },
      h: 14.5,
      roof: { type: 'gable', pitch: 36, dir: 87.7, over: 0.25, verge: 'coped' },
      face: {
        style: 'gothic',
        bay: 4.8,
        w: 2.2,
        h: 0.2,
        sillAt: 0.73,
        lights: [3,1],
        head: 'flat',
        trim: 'a08f72',
        frame: '40392f'
      }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-5.851,12.348,6,30,-2.3] },
      h: 8,
      roof: { type: 'shed', down: 177.7, pitch: 20, over: 0.15 },
      face: { style: 'gothic', bay: 5, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'a08f72', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [13.454,14.575,8.4,36,-2.3] },
      h: 8,
      roof: { type: 'shed', down: -2.3, pitch: 18, over: 0.15 },
      face: { style: 'gothic', bay: 5, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'a08f72', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [1.577,-26.981,12,26,-2.3] },
      h: 14,
      roof: { type: 'gable', pitch: 36, dir: 87.7, over: 0.25, verge: 'coped' },
      face: {
        style: 'gothic',
        bay: 4.8,
        w: 2.2,
        h: 0.2,
        sillAt: 0.73,
        lights: [3,1],
        head: 'flat',
        trim: 'a08f72',
        frame: '40392f'
      }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-7.875,-25.601,7,24,-2.3] },
      h: 8.5,
      roof: { type: 'shed', down: 177.7, pitch: 18, over: 0.15 },
      face: { style: 'gothic', bay: 5, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'a08f72', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [12.369,-24.913,9.4,21,-2.3] },
      h: 8.5,
      roof: { type: 'shed', down: -2.3, pitch: 18, over: 0.15 },
      face: { style: 'gothic', bay: 5, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'a08f72', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-11.209,-3.95,17.4,17,-2.3] },
      h: 12,
      roof: { type: 'gable', pitch: 36, dir: -2.3, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'a08f72', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [14.27,-4.973,13.6,17,-2.3] },
      h: 12,
      roof: { type: 'gable', pitch: 36, dir: -2.3, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'a08f72', frame: '40392f' }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 2, y: 3, w: 7.6, h: 10.5, head: 'pointed', lights: [7,4], trim: 'a08f72', rows: 4 },
    { t: 'window', mass: 6, edge: 3, y: 3, w: 5.6, h: 8, head: 'pointed', lights: [5,2], trim: 'a08f72' },
    { t: 'window', mass: 7, edge: 1, y: 3, w: 5.6, h: 8, head: 'pointed', lights: [5,2], trim: 'a08f72' },
    { t: 'window', mass: 4, edge: 2, y: 1.8, w: 3.4, h: 5, head: 'pointed', lights: [3,2], trim: 'a08f72' },
    { t: 'window', mass: 5, edge: 2, y: 1.8, w: 3.4, h: 5, head: 'pointed', lights: [3,2], trim: 'a08f72' },
    { t: 'window', mass: 1, edge: 0, y: 1.8, w: 3, h: 4.6, head: 'pointed', lights: [3,2], trim: 'a08f72' },
    { t: 'window', mass: 2, edge: 0, y: 1.8, w: 4, h: 5, head: 'pointed', lights: [4,2], trim: 'a08f72' },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5, w: 0.9, d: 1.1, h: 8, pinnacle: 2.4 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5, w: 0.9, d: 1.1, h: 8, pinnacle: 2.4 },
    { t: 'buttresses', mass: 4, edges: [3], bay: 5, w: 0.9, d: 1.1, h: 8.5, pinnacle: 2.4 },
    { t: 'buttresses', mass: 5, edges: [1], bay: 5, w: 0.9, d: 1.1, h: 8.5, pinnacle: 2.4 },
    { t: 'buttresses', mass: 3, edges: [2], bay: 5.5, w: 1.1, d: 1.3, h: 14, pinnacle: 4, n: 2 },
    {
      t: 'turned',
      at: [-20.043,-12.102],
      layers: [[12,0.5],[13.8,0.5],[14,0.675],[14.32,0.425],[16,0.03]],
      color: '8b7a60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-19.361,4.884],
      layers: [[12,0.5],[13.8,0.5],[14,0.675],[14.32,0.425],[16,0.03]],
      color: '8b7a60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [20.524,-13.731],
      layers: [[12,0.5],[13.8,0.5],[14,0.675],[14.32,0.425],[16,0.03]],
      color: '8b7a60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [21.206,3.255],
      layers: [[12,0.5],[13.8,0.5],[14,0.675],[14.32,0.425],[16,0.03]],
      color: '8b7a60',
      n: 4,
      near: 1
    },
    {
      t: 'tower',
      at: [7.562,32.326],
      w: 11,
      d: 11,
      h: 37,
      deg: -2.3,
      stages: [1.6,1.1,1.35],
      belfry: { n: 2, w: 1.9, h: 0.76, head: 'pointed' },
      buttress: { w: 1.6, d: 1 },
      top: 'crenel'
    },
    { t: 'window', at: [7.787,37.922], y: 6, w: 4.2, h: 7.6, head: 'pointed', lights: [4,3], deg: -2.3, trim: 'a08f72' },
    { t: 'door', at: [7.787,37.922], w: 2.6, h: 3.8, head: 'pointed', deg: -2.3 },
    { t: 'clock', at: [7.787,37.922], y: 20.5, r: 1.35, deg: -2.3 },
    { t: 'clock', at: [7.337,26.731], y: 20.5, r: 1.35, deg: 177.7 },
    { t: 'clock', at: [1.966,32.551], y: 20.5, r: 1.35, deg: 87.7 },
    { t: 'clock', at: [13.157,32.101], y: 20.5, r: 1.35, deg: -92.3 },
    {
      t: 'turned',
      at: [2.053,27.243],
      layers: [[36,1.05],[42.5,1.05],[42.8,1.35],[43.4,0.8],[49,0.04]],
      color: '8b7a60',
      n: 8
    },
    {
      t: 'turned',
      at: [2.479,37.835],
      layers: [[36,1.05],[42.5,1.05],[42.8,1.35],[43.4,0.8],[49,0.04]],
      color: '8b7a60',
      n: 8
    },
    {
      t: 'turned',
      at: [12.645,26.818],
      layers: [[36,1.05],[42.5,1.05],[42.8,1.35],[43.4,0.8],[49,0.04]],
      color: '8b7a60',
      n: 8
    },
    {
      t: 'turned',
      at: [13.07,37.409],
      layers: [[36,1.05],[42.5,1.05],[42.8,1.35],[43.4,0.8],[49,0.04]],
      color: '8b7a60',
      n: 8
    },
    { t: 'turned', at: [7.349,27.03], layers: [[37,0.45],[40.4,0.45],[43,0.03]], color: '8b7a60', n: 4 },
    { t: 'turned', at: [7.775,37.622], layers: [[37,0.45],[40.4,0.45],[43,0.03]], color: '8b7a60', n: 4 },
    { t: 'turned', at: [2.266,32.539], layers: [[37,0.45],[40.4,0.45],[43,0.03]], color: '8b7a60', n: 4 },
    { t: 'turned', at: [12.858,32.113], layers: [[37,0.45],[40.4,0.45],[43,0.03]], color: '8b7a60', n: 4 },
    { t: 'cable', from: [2.053,40,27.243], to: [13.07,40,37.409], sag: -9.5, box: [0.8,1.5], color: '8b7a60' },
    { t: 'cable', from: [2.479,40,37.835], to: [12.645,40,26.818], sag: -9.5, box: [0.8,1.5], color: '8b7a60' },
    {
      t: 'turned',
      at: [7.562,32.326],
      layers: [[46.6,1.9],[47.6,2.1],[48,1.55],[52.6,1.55],[53,1.9],[53.4,1.3],[59.4,0.05]],
      color: '8b7a60',
      n: 8
    },
    { t: 'turned', at: [5.899,30.792], layers: [[47.6,0.35],[52.5,0.35],[55.5,0.02]], color: '8b7a60', n: 4 },
    { t: 'turned', at: [6.027,33.989], layers: [[47.6,0.35],[52.5,0.35],[55.5,0.02]], color: '8b7a60', n: 4 },
    { t: 'turned', at: [9.096,30.663], layers: [[47.6,0.35],[52.5,0.35],[55.5,0.02]], color: '8b7a60', n: 4 },
    { t: 'turned', at: [9.225,33.861], layers: [[47.6,0.35],[52.5,0.35],[55.5,0.02]], color: '8b7a60', n: 4 }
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
