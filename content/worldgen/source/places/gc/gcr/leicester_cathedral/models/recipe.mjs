// Leicester Cathedral: Leicester Cathedral: a low medieval stone church with a tall central tower and needle spire with corner pinnacles, a pale green nave roof, and the south porch with a row of statues under a pinnacled gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leicester_cathedral',
  title: 'Leicester Cathedral',
  anchor: [-1.1370708,52.6347054],
  heading: 66,
  description: 'Leicester Cathedral: a low medieval stone church with a tall central tower and needle spire with corner pinnacles, a pale green nave roof, and the south porch with a row of statues under a pinnacled gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'a69274', trim: 'c4b294', roof: '55535a', base: '877862', glass: '2f3846', door: '4a3424' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-4,13,10,25,0] },
      h: 11.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'gothic', bay: 9, w: 4.4, h: 0.6 } },
      cornice: 'simple',
      roof: {
        type: 'gable',
        pitch: 36,
        dir: 90,
        over: 0.4,
        color: '8aa89a',
        cap: '74907f',
        gableColor: 'a69274',
        verge: 'coped'
      }
    },
    {
      of: { rect: [-3.6,-15.2,10,20,0] },
      h: 11.4,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'gothic', bay: 9, w: 4.8, h: 0.7 } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.4, gableColor: 'a69274', verge: 'coped' }
    },
    {
      of: { rect: [-11.9,10,5.8,31,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, frame: 'c4b294' },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 17 }
    },
    {
      of: { rect: [5.6,9,9.2,33,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, frame: 'c4b294' },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 17 }
    },
    {
      of: { rect: [-11.6,-15,6,19,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, frame: 'c4b294' },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 17 }
    },
    {
      of: { rect: [8.5,-16,14,16,0] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, frame: 'c4b294' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.4, gableColor: 'a69274', verge: 'coped' }
    },
    {
      of: { rect: [15.4,13,5,7,0] },
      h: 7.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.1, gableColor: 'a69274', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-3.8,-2.8],
      w: 8.6,
      h: 36,
      stages: [1.5,1,1.4],
      shrink: 0.98,
      buttress: true,
      belfry: { n: 2, w: 1.7, h: 0.72, head: 'pointed' },
      clock: { r: 1.2 },
      top: 'spire',
      topH: 30,
      topColor: 'a8977a',
      finial: 'vane',
      pinnacles: true
    },
    {
      t: 'tower',
      at: [-7.8,-6.8],
      r: 0.7,
      n: 8,
      y: 35.6,
      h: 4.5,
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: 'c4b294'
    },
    {
      t: 'tower',
      at: [0.20000000000000018,-6.8],
      r: 0.7,
      n: 8,
      y: 35.6,
      h: 4.5,
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: 'c4b294'
    },
    {
      t: 'tower',
      at: [-7.8,1.2000000000000002],
      r: 0.7,
      n: 8,
      y: 35.6,
      h: 4.5,
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: 'c4b294'
    },
    {
      t: 'tower',
      at: [0.20000000000000018,1.2000000000000002],
      r: 0.7,
      n: 8,
      y: 35.6,
      h: 4.5,
      belfry: false,
      top: 'spire',
      topH: 4.6,
      topColor: 'c4b294'
    },
    { t: 'door', mass: 6, edge: 1, w: 2.4, h: 4, head: 'pointed' },
    { t: 'box', at: [18.05,4.5,13], size: [0.3,2.3,6], color: 'c4b294' },
    { t: 'statue', at: [18.35,10.6], y: 4.8, deg: -90, h: 1.5, pedestal: [0,0], wear: 'robe', color: 'd2c4a4', near: 2 },
    { t: 'statue', at: [18.35,11.4], y: 4.8, deg: -90, h: 1.5, pedestal: [0,0], wear: 'robe', color: 'd2c4a4', near: 2 },
    { t: 'statue', at: [18.35,12.2], y: 4.8, deg: -90, h: 1.5, pedestal: [0,0], wear: 'robe', color: 'd2c4a4', near: 2 },
    { t: 'statue', at: [18.35,13], y: 4.8, deg: -90, h: 1.5, pedestal: [0,0], wear: 'robe', color: 'd2c4a4', near: 2 },
    { t: 'statue', at: [18.35,13.8], y: 4.8, deg: -90, h: 1.5, pedestal: [0,0], wear: 'robe', color: 'd2c4a4', near: 2 },
    { t: 'statue', at: [18.35,14.6], y: 4.8, deg: -90, h: 1.5, pedestal: [0,0], wear: 'robe', color: 'd2c4a4', near: 2 },
    { t: 'statue', at: [18.35,15.4], y: 4.8, deg: -90, h: 1.5, pedestal: [0,0], wear: 'robe', color: 'd2c4a4', near: 2 },
    { t: 'tower', at: [17.8,9.6], w: 0.9, h: 9.4, belfry: false, top: 'spire', topH: 2.6, topColor: 'c4b294' },
    { t: 'tower', at: [17.8,16.4], w: 0.9, h: 9.4, belfry: false, top: 'spire', topH: 2.6, topColor: 'c4b294' },
    { t: 'buttresses', mass: 3, edges: [1], bay: 4.6, w: 0.7, d: 0.9, h: 6.6, pinnacle: 0 }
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
