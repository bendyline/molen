// St Mary's Cathedral, Edinburgh (Episcopal): Scott’s Victorian Gothic cathedral in buff and dark-streaked sandstone with three stone spires: a very tall one over the crossing and two lower ones on the west front, gabled transepts with rose windows and an octagonal chapter house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_cathedral_edinburgh_episcopal',
  title: 'St Mary\'s Cathedral, Edinburgh (Episcopal)',
  anchor: [-3.21630117,55.94857742],
  heading: 45,
  description: 'Scott’s Victorian Gothic cathedral in buff and dark-streaked sandstone with three stone spires: a very tall one over the crossing and two lower ones on the west front, gabled transepts with rose windows and an octagonal chapter house.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a8564', roof: '525861', trim: 'b19c7a', base: '6f6353', glass: '232a30', door: '4a3a2c' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [0.658,17.271,13,45,7.4] },
      h: 18,
      roof: { type: 'gable', pitch: 52, dir: 97.4, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.2, w: 1.7, h: 0.27, sillAt: 0.66, lights: [2,1], trim: 'b19c7a', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-8.426,13.066,6.1,33,7.4] },
      h: 8.5,
      roof: { type: 'shed', down: 187.4, pitch: 30, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'b19c7a', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [10.515,15.526,6.1,33,7.4] },
      h: 8.5,
      roof: { type: 'shed', down: 7.4, pitch: 30, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'b19c7a', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [6.364,-26.66,13,23.6,7.4] },
      h: 18,
      roof: { type: 'gable', pitch: 52, dir: 97.4, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.2, w: 1.7, h: 0.36, sillAt: 0.56, lights: [2,1], trim: 'b19c7a', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-3.304,-25.596,5.9,17,7.4] },
      h: 9,
      roof: { type: 'shed', down: 187.4, pitch: 28, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'b19c7a', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [15.439,-23.162,5.9,17,7.4] },
      h: 9,
      roof: { type: 'shed', down: 7.4, pitch: 28, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'b19c7a', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-8.33,-12.132,13.4,15,7.4] },
      h: 18,
      roof: { type: 'gable', pitch: 52, dir: 7.4, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.4, sillAt: 0.2, lights: [3,2], trim: 'b19c7a', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [16.859,-8.86,13.4,15,7.4] },
      h: 18,
      roof: { type: 'gable', pitch: 52, dir: 7.4, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.4, sillAt: 0.2, lights: [3,2], trim: 'b19c7a', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { circle: [-18,-35,5.6,8,22.5] },
      h: 10,
      face: { style: 'gothic', bay: 4, w: 1.8, h: 0.55, lights: [2,2], trim: 'b19c7a' },
      roof: { type: 'pyramid', rise: 10, over: 0.3 }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-8.08,-35.796,7,6,7.4] },
      h: 6,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'b19c7a', frame: '48423a' },
      roof: { type: 'gable', pitch: 40, dir: 7.4 }
    }
  ],
  parts: [
    { t: 'rose', mass: 6, edge: 3, y: 14.5, r: 2.8, petals: 10 },
    { t: 'rose', mass: 7, edge: 1, y: 14.5, r: 2.8, petals: 10 },
    { t: 'door', mass: 7, edge: 1, w: 2.8, h: 4.6, head: 'pointed', surround: 'arch', hood: true },
    { t: 'window', mass: 3, edge: 2, y: 6, w: 2, h: 9, head: 'pointed', lights: [2,2], trim: 'b19c7a', x: 3.5 },
    { t: 'window', mass: 3, edge: 2, y: 6, w: 2, h: 9, head: 'pointed', lights: [2,2], trim: 'b19c7a', x: 6.5 },
    { t: 'window', mass: 3, edge: 2, y: 6, w: 2, h: 9, head: 'pointed', lights: [2,2], trim: 'b19c7a', x: 9.5 },
    { t: 'rose', mass: 3, edge: 2, y: 19.5, r: 2.4, petals: 8 },
    { t: 'rose', mass: 0, edge: 0, y: 17.6, r: 3.3, petals: 12 },
    { t: 'window', mass: 0, edge: 0, y: 8, w: 1.6, h: 6, head: 'pointed', lights: [2,2], trim: 'b19c7a', x: 4.3 },
    { t: 'window', mass: 0, edge: 0, y: 8, w: 1.6, h: 6, head: 'pointed', lights: [2,2], trim: 'b19c7a', x: 6.5 },
    { t: 'window', mass: 0, edge: 0, y: 8, w: 1.6, h: 6, head: 'pointed', lights: [2,2], trim: 'b19c7a', x: 8.7 },
    { t: 'portal', mass: 0, edge: 0, w: 6.4, h: 6.4, d: 0.8, doorW: 3.6, doorH: 4.8, rise: 2.6, head: 'pointed' },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.9, d: 1.3, h: 8.4, pinnacle: 2.6 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.6, w: 0.9, d: 1.3, h: 8.4, pinnacle: 2.6 },
    { t: 'buttresses', mass: 4, edges: [3], bay: 4.6, w: 0.9, d: 1.2, h: 8.6, pinnacle: 2.4 },
    { t: 'buttresses', mass: 5, edges: [1], bay: 4.6, w: 0.9, d: 1.2, h: 8.6, pinnacle: 2.4 },
    { t: 'buttresses', mass: 6, edges: [3], bay: 5, w: 1.2, d: 1.4, h: 17, pinnacle: 5, n: 2 },
    { t: 'buttresses', mass: 7, edges: [1], bay: 5, w: 1.2, d: 1.4, h: 17, pinnacle: 5, n: 2 },
    { t: 'buttresses', mass: 3, edges: [2], bay: 4, w: 1.2, d: 1.4, h: 17, pinnacle: 5, n: 2 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.2, w: 0.7, d: 0.7, h: 17.5, pinnacle: 1.8 },
    {
      t: 'tower',
      at: [4.2,-10],
      w: 13,
      d: 13,
      h: 45,
      deg: 7.4,
      stages: [2.2,1.7],
      shrink: 0.97,
      belfry: { n: 2, w: 2.3, h: 0.8, head: 'pointed' },
      buttress: { w: 1.6, d: 0.9 },
      top: 'broach',
      topH: 45,
      topColor: '6e6252',
      finial: 'cross'
    },
    {
      t: 'turned',
      at: [-0.977,-16.723],
      layers: [[44,1.1],[49.4,1.1],[50,1.4850000000000003],[50.96,0.935],[56,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [10.923,-15.177],
      layers: [[44,1.1],[49.4,1.1],[50,1.4850000000000003],[50.96,0.935],[56,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.523,-4.823],
      layers: [[44,1.1],[49.4,1.1],[50,1.4850000000000003],[50.96,0.935],[56,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [9.377,-3.277],
      layers: [[44,1.1],[49.4,1.1],[50,1.4850000000000003],[50.96,0.935],[56,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'tower',
      at: [-11.245,34.38],
      w: 7.6,
      d: 7.6,
      h: 31,
      deg: 7.4,
      stages: [1.6,1],
      shrink: 0.97,
      belfry: { n: 2, w: 1.3, h: 0.72, head: 'pointed' },
      buttress: { w: 1.1, d: 0.7 },
      top: 'broach',
      topH: 33,
      topColor: '6e6252',
      finial: 'cross'
    },
    {
      t: 'turned',
      at: [-14.178,30.571],
      layers: [[30,0.75],[33.6,0.75],[34,1.0125000000000002],[34.64,0.6375],[38,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.435,31.447],
      layers: [[30,0.75],[33.6,0.75],[34,1.0125000000000002],[34.64,0.6375],[38,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-15.054,37.314],
      layers: [[30,0.75],[33.6,0.75],[34,1.0125000000000002],[34.64,0.6375],[38,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-8.311,38.19],
      layers: [[30,0.75],[33.6,0.75],[34,1.0125000000000002],[34.64,0.6375],[38,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'tower',
      at: [7.795,36.853],
      w: 7.6,
      d: 7.6,
      h: 31,
      deg: 7.4,
      stages: [1.6,1],
      shrink: 0.97,
      belfry: { n: 2, w: 1.3, h: 0.72, head: 'pointed' },
      buttress: { w: 1.1, d: 0.7 },
      top: 'broach',
      topH: 33,
      topColor: '6e6252',
      finial: 'cross'
    },
    {
      t: 'turned',
      at: [4.862,33.044],
      layers: [[30,0.75],[33.6,0.75],[34,1.0125000000000002],[34.64,0.6375],[38,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [11.605,33.92],
      layers: [[30,0.75],[33.6,0.75],[34,1.0125000000000002],[34.64,0.6375],[38,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [3.986,39.787],
      layers: [[30,0.75],[33.6,0.75],[34,1.0125000000000002],[34.64,0.6375],[38,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [10.729,40.663],
      layers: [[30,0.75],[33.6,0.75],[34,1.0125000000000002],[34.64,0.6375],[38,0.03]],
      color: '9a8564',
      n: 4,
      near: 1
    }
  ],
  bury: 1.21
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
