// Cihou Fort: Cihou Fort above Kaohsiung harbor: a long low rectangle of dark battered ramparts with red brick parapets, a red brick passage down the middle with a twin arched cross wall, flat gun platforms and a splayed brick gate with a pale name tablet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cihou_fort',
  title: 'Cihou Fort',
  anchor: [120.2640888,22.6130196],
  heading: 29,
  description: 'Cihou Fort above Kaohsiung harbor: a long low rectangle of dark battered ramparts with red brick parapets, a red brick passage down the middle with a twin arched cross wall, flat gun platforms and a splayed brick gate with a pale name tablet.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27.7,
    z: -62,
    step: 6,
    nx: 12,
    h: [-3.2,-1.9,-1.2,-2,-3.4,-5.3,-6.8,-8,-9.2,-10.3,-11.2,-12.2,-1.5,-0.5,-0.1,-1,-2.7,-4.7,-6.9,-8.1,-9.3,-10.3,-11.3,-12.5,0.7,0.9,0.8,0.2,-1.7,-3.9,-6.4,-7.9,-8.9,-10,-11.2,-12.5,1.8,2.4,2,1.3,-0.3,-2.8,-5.3,-7.4,-8.5,-9.7,-10.9,-12.3,2.5,4.3,3.7,2.2,0.4,-2,-4.3,-6.4,-8,-9.2,-10.5,-11.9,3.5,5.2,4.3,2.5,0.6,-1.3,-3.5,-5.5,-7.3,-8.6,-10,-11.4,3.6,4.4,4.5,2.7,0.9,-1,-2.9,-4.8,-6.5,-7.9,-9.3,-10.9,3.6,4.1,4.1,2.9,1,-0.8,-2.5,-4.3,-5.8,-7.2,-9.1,-11,4.1,4.3,3.7,2.9,1,-0.7,-2.4,-4,-5.7,-7.6,-9.5,-11.2,4.6,4.3,3.5,2.4,0.9,-0.8,-2.4,-4.1,-6,-7.9,-9.9,-11.7,4.7,4.5,3.5,2.2,0.8,-0.7,-2.4,-4.2,-6.2,-8.2,-10.3,-12.5,5.3,4.9,3.8,2.6,1.2,-0.3,-2.1,-4.1,-6.3,-8.7,-11,-13.3,6.3,5.4,4.5,3.1,1.7,0.2,-1.7,-4.2,-6.8,-9.3,-11.7,-14,6.9,6,5,3.8,2.3,0.4,-1.9,-4.5,-7.1,-9.9,-12.3,-14.6,7.4,6.5,5.5,4.4,2.3,0.2,-2.1,-4.6,-7.4,-10.3,-13.2,-15.4,7.7,6.9,5.5,4.1,2.2,0,-2.3,-4.8,-7.9,-10.9,-14,-16.3,7.6,6.7,5.3,3.8,2.2,0,-2.6,-5.5,-8.5,-11.5,-14.6,-17.4,7.3,6.6,5.3,3.7,1.9,-0.3,-3,-6,-9.1,-12.2,-14.8,-17.2,7.1,6.3,5.2,3.4,1.5,-0.5,-3.2,-6.3,-9.4,-12.2,-14.6,-16.9,6.9,5.8,4.7,3.1,1.2,-0.9,-3.3,-6.5,-9.5,-12.3,-14.6,-16.8,6.3,5.2,4.2,3,0.9,-1.5,-4,-6.9,-9.8,-12.5,-14.8,-16.5,5.8,4.7,3.6,2.2,0.2,-2.3,-4.8,-7.5,-10.3,-12.5,-14.6,-16.2]
  }
};

const design = {
  tone: { wall: 'a65038', base: '6a6258', trim: 'b9b4a4' },
  mat: { wall: 'brick', base: 'concrete_plain', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [-12.5,-40,12,14,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.65, trim: 'a65038' },
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-22.2,56],[-0.3,53.6],[21.1,52.8],[21.3,-56.4],[-18.8,-51.5],[-22.2,56]],
      h: 5.4,
      thick: 3,
      color: '6a6258'
    },
    {
      t: 'wall',
      path: [[-20.6,54.3],[19.5,51.2],[19.7,-54.6],[-17.4,-50],[-20.6,54.3]],
      h: 6.3,
      thick: 0.5,
      color: 'a65038'
    },
    { t: 'wall', path: [[-3.4,-30],[-3.4,34]], h: 4.6, thick: 1, color: 'a65038' },
    { t: 'wall', path: [[3.4,-30],[3.4,34]], h: 4.6, thick: 1, color: 'a65038' },
    { t: 'box', at: [-3.4,4.6,2], size: [1.3,0.35,64], color: '55524c', deg: 0 },
    { t: 'box', at: [3.4,4.6,2], size: [1.3,0.35,64], color: '55524c', deg: 0 },
    {
      t: 'gate',
      at: [0,-31],
      deg: 0,
      w: 14,
      h: 6.6,
      thick: 1.6,
      color: 'a65038',
      arches: [{"w":3.2,"h":4.2,"head":"round"}]
    },
    {
      t: 'gate',
      at: [0,35],
      deg: 0,
      w: 11,
      h: 5.6,
      thick: 1.6,
      color: 'a65038',
      arches: [{"w":2.6,"h":3.8,"head":"flat"}]
    },
    { t: 'box', at: [-11,0,-18], size: [9,2.4,13], color: '7a7266', deg: 0 },
    { t: 'box', at: [11.4,0,-18], size: [9,2.4,13], color: '7a7266', deg: 0 },
    { t: 'box', at: [-11,2.4,-24.2], size: [9,0.8,0.7], color: 'a65038', deg: 0 },
    { t: 'box', at: [11.4,2.4,-24.2], size: [9,0.8,0.7], color: 'a65038', deg: 0 },
    { t: 'box', at: [-11,0,4], size: [9,2.4,13], color: '7a7266', deg: 0 },
    { t: 'box', at: [11.4,0,4], size: [9,2.4,13], color: '7a7266', deg: 0 },
    { t: 'box', at: [-11,2.4,-2.2], size: [9,0.8,0.7], color: 'a65038', deg: 0 },
    { t: 'box', at: [11.4,2.4,-2.2], size: [9,0.8,0.7], color: 'a65038', deg: 0 },
    { t: 'box', at: [-11,0,26], size: [9,2.4,13], color: '7a7266', deg: 0 },
    { t: 'box', at: [11.4,0,26], size: [9,2.4,13], color: '7a7266', deg: 0 },
    { t: 'box', at: [-11,2.4,19.8], size: [9,0.8,0.7], color: 'a65038', deg: 0 },
    { t: 'box', at: [11.4,2.4,19.8], size: [9,0.8,0.7], color: 'a65038', deg: 0 },
    { t: 'turned', at: [-11,-18], slot: 'base', color: '55524c', layers: [[2.4,2.6],[3.2,2.4],[3.3,0.5]] },
    { t: 'turned', at: [11.4,-18], slot: 'base', color: '55524c', layers: [[2.4,2.6],[3.2,2.4],[3.3,0.5]] },
    { t: 'turned', at: [-11,26], slot: 'base', color: '55524c', layers: [[2.4,2.6],[3.2,2.4],[3.3,0.5]] },
    { t: 'turned', at: [11.4,26], slot: 'base', color: '55524c', layers: [[2.4,2.6],[3.2,2.4],[3.3,0.5]] },
    {
      t: 'gate',
      at: [23.4,12],
      deg: 90,
      w: 9,
      h: 7.4,
      thick: 1.6,
      color: 'a65038',
      arches: [{"w":2.6,"h":4.6,"head":"flat"}]
    },
    { t: 'wall', path: [[24.2,16.6],[28.4,20.4]], h: 6, thick: 1, color: 'a65038' },
    { t: 'wall', path: [[24.2,7.4],[28.4,3.6]], h: 6, thick: 1, color: 'a65038' },
    { t: 'box', at: [24.35,5.2,12], size: [0.3,1.5,3.6], color: 'b9b4a4', deg: 0 },
    { t: 'box', at: [23.4,7.4,12], size: [2.2,0.45,10], color: '55524c', deg: 0 }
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
