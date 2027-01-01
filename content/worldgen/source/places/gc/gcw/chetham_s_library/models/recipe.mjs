// Chetham's Library: Chetham's Library in Manchester, in the fifteenth-century college buildings: low two-storey ranges of pink-red sandstone with steep stone-slate roofs, small mullioned windows, pointed doorways, tall chimneys and a little domed turret on the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chetham_s_library',
  title: 'Chetham\'s Library',
  anchor: [-2.24383743,53.486572],
  heading: 7.125,
  description: 'Chetham\'s Library in Manchester, in the fifteenth-century college buildings: low two-storey ranges of pink-red sandstone with steep stone-slate roofs, small mullioned windows, pointed doorways, tall chimneys and a little domed turret on the ridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'a4705c', trim: 'b89878', roof: '56524c', base: '8a6254', glass: '34424a', door: '2e2420' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-38.9,12.3],[-23.4,17],[-20.4,-14.3],[-29.9,-17.1]] },
      h: 6.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.5, w: 1.6, h: 0.46, head: 'flat', surround: 'hood', lights: [3,3] },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 103, over: 0.25, verge: 'coped' }
    },
    {
      of: { ring: [[-23.6,16.9],[-12.7,18.2],[-6.2,-2.7],[-7.2,-10],[-18.5,-10]] },
      h: 6.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.5, w: 1.6, h: 0.46, head: 'flat', surround: 'hood', lights: [3,3] },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 108, over: 0.25, verge: 'coped' }
    },
    {
      of: { ring: [[-20.6,-3.4],[-20.4,-14.3],[16.1,-3.1],[13.1,3.3],[-6.2,-2.7]] },
      h: 6.8,
      floors: 2,
      face: { style: 'tudor', bay: 3.5, w: 1.6, h: 0.46, head: 'flat', surround: 'hood', lights: [3,3] },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, dir: 17, over: 0.25, verge: 'coped' }
    },
    {
      of: { ring: [[-6.2,-2.7],[31.2,8.8],[34.6,-2.3],[16.1,-8]] },
      h: 6.7,
      floors: 2,
      face: { style: 'tudor', bay: 3.5, w: 1.6, h: 0.46, head: 'flat', surround: 'hood', lights: [3,3] },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, dir: 17, over: 0.25, verge: 'coped' }
    },
    {
      of: { ring: [[31.2,8.8],[31.7,16.8],[38.1,16.5],[35.7,-18.3],[26.8,-16.3],[22.2,-17.7],[20.5,-6]] },
      h: 7.2,
      floors: 2,
      face: { style: 'tudor', bay: 3.5, w: 1.6, h: 0.46, head: 'flat', surround: 'hood', lights: [3,3] },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 82, over: 0.25, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 0, x: 1.255, w: 1.5, h: 2.8, head: 'pointed', surround: 'b89878' },
    { t: 'door', mass: 3, edge: 0, x: 20.064999999999998, w: 1.5, h: 2.8, head: 'pointed', surround: 'b89878' },
    { t: 'door', mass: 3, edge: 0, x: 31.56, w: 1.5, h: 2.8, head: 'pointed', surround: 'b89878' },
    { t: 'box', at: [-5.6,0,0.2], size: [5,7.4,4.6], color: 'a4705c', deg: 17 },
    { t: 'sheet', color: 'a4705c', faces: [[[-7.3,7.4,1.65],[-2.5,7.4,3.1],[-4.9,10.4,2.38]]] },
    {
      t: 'rods',
      color: '56524c',
      lines: [
        [[-7.5,7.3,1.6],[-4.9,10.6,2.4],0.2],
        [[-4.9,10.6,2.4],[-2.3,7.3,3.15],0.2],
        [[-4.9,10.5,2.3],[-3.8,9.6,-1.3],0.25]
      ]
    },
    { t: 'box', at: [-4.9,0,2.42], size: [1.7,2.8,0.1], color: '2a201c', deg: 17 },
    { t: 'box', near: 1, at: [-4.91,4,2.44], size: [1.9,2.2,0.08], slot: 'glass', deg: 17 },
    { t: 'turned', at: [8,-1], color: '5a5650', layers: [[9.8,1],[11.6,1]] },
    {
      t: 'dome',
      at: [8,-1],
      y: 11.6,
      r: 1.1,
      n: 8,
      columns: 0,
      drum: 0.9,
      rise: 1,
      finial: 'spire',
      finialH: 1.4,
      dome: '4a4e52'
    },
    {
      t: 'chimneys',
      at: [[-31,8,12.8,1,1],[-27,-9,12.8,1,1],[-10,-10,13.4,1.1,1.1],[3,-3,12.6,1,1],[21,6,13,1,1],[32,-12,13.2,1,1]],
      color: '8c6050',
      pots: true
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
