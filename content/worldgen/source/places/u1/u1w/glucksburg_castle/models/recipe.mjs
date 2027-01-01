// Glücksburg Castle: Glücksburg Castle: a white water castle of three parallel gabled houses with red tile roofs, four octagonal corner towers with dark pointed roofs and a small turret on the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glucksburg_castle',
  title: 'Glücksburg Castle',
  anchor: [9.5434863,54.8319631],
  heading: 24,
  description: 'Glücksburg Castle: a white water castle of three parallel gabled houses with red tile roofs, four octagonal corner towers with dark pointed roofs and a small turret on the ridge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.3,
    z: -29,
    step: 6,
    nx: 11,
    h: [-1.1,-0.7,-0.2,0.3,0.6,0.8,0.9,0.9,0.9,0.8,0.8,-1.2,-0.7,-0.2,0.2,0.5,0.7,0.7,0.6,0.5,0.4,0.3,-1.2,-0.7,-0.2,0.2,0.4,0.4,0.3,0.2,0,-0.1,-0.2,-1.2,-0.8,-0.3,0,0.2,0.2,0,-0.1,-0.3,-0.5,-0.7,-1.3,-1,-0.4,0,0.1,0.1,-0.2,-0.5,-0.7,-0.9,-1,-1.5,-1.2,-0.6,-0.1,0,0,-0.3,-0.7,-1,-1.3,-1.4,-1.6,-1.3,-0.9,-0.4,-0.1,-0.2,-0.5,-0.9,-1.2,-1.4,-1.6,-1.7,-1.4,-1.1,-0.7,-0.3,-0.4,-0.6,-1,-1.4,-1.6,-1.7,-1.8,-1.6,-1.3,-0.9,-0.6,-0.6,-0.8,-1.1,-1.5,-1.7,-1.8,-1.8,-1.7,-1.4,-1.2,-0.9,-0.8,-1,-1.2,-1.5,-1.7,-1.8,-1.8,-1.8,-1.6,-1.3,-1.2,-1.1,-1.2,-1.3,-1.5,-1.7,-1.8]
  }
};

const design = {
  front: 2,
  tone: { wall: 'eae7de', trim: 'd9d5ca', roof: '9c5444', base: '7b7266', glass: '343d46', door: '42362a' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-11.4,0,11.3,33,0] },
      h: 16.45,
      floors: [3.6,4.6,4.4,3.9],
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.52, surround: 'none', lights: [2,3], edge: 1.2 },
      base: { h: 1.6, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', over: 0.15 }
    },
    {
      of: { rect: [0,0,11.6,33.3,0] },
      h: 16.5,
      floors: [3.6,4.6,4.4,3.9],
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.52, surround: 'none', lights: [2,3], edge: 1.2 },
      base: { h: 1.6, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', over: 0.15 }
    },
    {
      of: { rect: [11.4,0,11.3,33,0] },
      h: 16.45,
      floors: [3.6,4.6,4.4,3.9],
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.52, surround: 'none', lights: [2,3], edge: 1.2 },
      base: { h: 1.6, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', over: 0.15 }
    },
    {
      of: { circle: [17.1,18.9,5.7,8,22.5] },
      h: 19,
      y: 0.02,
      floors: [3.6,4.6,4.4,3.6,2.8],
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.45, surround: 'none', edge: 0.5, rows: { "4": { h: 0.4, w: 0.8 } } },
      base: { h: 1.6, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 8.6, over: 0.7, color: '474d54', finial: 'spire' }
    },
    {
      of: { circle: [-18.4,17.9,5.7,8,22.5] },
      h: 19,
      y: 0.02,
      floors: [3.6,4.6,4.4,3.6,2.8],
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.45, surround: 'none', edge: 0.5, rows: { "4": { h: 0.4, w: 0.8 } } },
      base: { h: 1.6, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 8.6, over: 0.7, color: '474d54', finial: 'spire' }
    },
    {
      of: { circle: [18.1,-18.4,5.7,8,22.5] },
      h: 19,
      y: 0.02,
      floors: [3.6,4.6,4.4,3.6,2.8],
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.45, surround: 'none', edge: 0.5, rows: { "4": { h: 0.4, w: 0.8 } } },
      base: { h: 1.6, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 8.6, over: 0.7, color: '474d54', finial: 'spire' }
    },
    {
      of: { circle: [-17.9,-19.1,5.7,8,22.5] },
      h: 19,
      y: 0.02,
      floors: [3.6,4.6,4.4,3.6,2.8],
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.45, surround: 'none', edge: 0.5, rows: { "4": { h: 0.4, w: 0.8 } } },
      base: { h: 1.6, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 8.6, over: 0.7, color: '474d54', finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0,0],
      w: 3.2,
      n: 8,
      y: 22,
      h: 8.5,
      belfry: { n: 1, w: 0.9, h: 0.6 },
      top: 'bell',
      topH: 3,
      topColor: '55705f',
      finial: 'spire',
      finialH: 3
    },
    { t: 'window', mass: 0, edge: 0, y: 18.4, w: 1.2, h: 1.7 },
    { t: 'window', mass: 1, edge: 0, y: 18.4, w: 1.2, h: 1.7 },
    { t: 'window', mass: 2, edge: 0, y: 18.4, w: 1.2, h: 1.7 },
    { t: 'window', mass: 0, edge: 2, y: 18.4, w: 1.2, h: 1.7 },
    { t: 'window', mass: 1, edge: 2, y: 18.4, w: 1.2, h: 1.7 },
    { t: 'window', mass: 2, edge: 2, y: 18.4, w: 1.2, h: 1.7 },
    { t: 'window', mass: 0, edge: 0, y: 21.4, w: 0.8, h: 1, near: 2 },
    { t: 'window', mass: 1, edge: 0, y: 21.4, w: 0.8, h: 1, near: 2 },
    { t: 'window', mass: 2, edge: 0, y: 21.4, w: 0.8, h: 1, near: 2 },
    { t: 'window', mass: 0, edge: 2, y: 21.4, w: 0.8, h: 1, near: 2 },
    { t: 'window', mass: 1, edge: 2, y: 21.4, w: 0.8, h: 1, near: 2 },
    { t: 'window', mass: 2, edge: 2, y: 21.4, w: 0.8, h: 1, near: 2 },
    { t: 'portal', mass: 1, edge: 2, w: 3.6, h: 4.8, d: 0.5, doorW: 1.9, doorH: 3.2, rise: 1.3, color: 'bdb6a6' },
    { t: 'window', mass: 1, edge: 2, y: 6.4, w: 2, h: 2.6, head: 'round' },
    { t: 'chimneys', at: [[-5.7,-7,25],[5.7,7,25],[-5.7,9,24],[5.7,-9,24]] },
    { t: 'flag', at: [0,-15.5], y: 24.5, h: 6, color: 'b23a32' }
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
