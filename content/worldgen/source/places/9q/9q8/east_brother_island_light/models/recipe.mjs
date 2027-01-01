// East Brother Island Light: The East Brother light station in San Francisco Bay: a buff two-storey Victorian house with steep red-brown gabled roofs and a square light tower with a red pyramid cap at the west end of the islet, the fog signal building at the east end, a round white cistern cap between them and a white fence along the rock.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'east_brother_island_light',
  title: 'East Brother Island Light',
  anchor: [-122.4335691,37.963159],
  heading: 0,
  description: 'The East Brother light station in San Francisco Bay: a buff two-storey Victorian house with steep red-brown gabled roofs and a square light tower with a red pyramid cap at the west end of the islet, the fog signal building at the east end, a round white cistern cap between them and a white fence along the rock.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.2,
    z: -47.1,
    step: 6,
    nx: 17,
    h: [-10.9,-9.9,-9.1,-8.3,-7.4,-6.5,-5.6,-4.4,-3.3,-2.5,-2.1,-1.6,-2.7,-3.7,-5,-6.5,-8,-9.1,-8,-7,-6,-5.1,-4.2,-3.3,-2.2,-1.1,-0.4,0,0.2,-1.1,-2.4,-4,-5.8,-7.7,-7.5,-6,-4.8,-3.6,-2.6,-1.7,-0.9,0,1,1.5,1.6,1.6,0.1,-1.4,-3.3,-5.5,-7.6,-5.8,-4,-2.6,-1.1,-0.1,0.7,1.5,2.3,3,3.3,3.2,3,1.3,-0.5,-2.6,-5.1,-7.6,-5,-3.2,-1.7,-0.2,0.9,1.6,2.3,2.8,3.2,3.2,2.9,2.5,0.8,-1,-3.1,-5.5,-7.9,-4.3,-2.4,-0.8,0.7,1.8,2.4,3,3.2,3.4,3.1,2.5,1.9,0.2,-1.5,-3.6,-5.9,-8.2,-4.1,-2.2,-0.7,0.7,1.7,2.3,2.8,2.7,2.6,2.2,1.4,0.6,-1,-2.6,-4.4,-6.5,-8.6,-4.6,-2.9,-1.6,-0.3,0.5,1,1.4,1.1,0.8,0.2,-0.7,-1.6,-2.9,-4.2,-5.8,-7.5,-9.3,-5.1,-3.6,-2.5,-1.4,-0.7,-0.3,0,-0.5,-1.1,-1.8,-2.8,-3.8,-4.8,-5.9,-7.1,-8.5,-10,-6.1,-4.8,-3.9,-3.1,-2.6,-2.4,-2.2,-2.8,-3.4,-4.1,-5,-5.9,-6.7,-7.5,-8.4,-9.5,-10.5,-7.1,-5.9,-5.4,-4.9,-4.6,-4.5,-4.4,-5.1,-5.7,-6.4,-7.2,-8,-8.5,-9,-9.7,-10.4,-11.1,-8.2,-7.1,-6.8,-6.5,-6.4,-6.5,-6.6,-7.2,-7.8,-8.5,-9.2,-9.8,-10.1,-10.5,-10.9,-11.3,-11.7,-9.3,-8.3,-8.1,-8,-8.1,-8.3,-8.5,-9.1,-9.6,-10.2,-10.7,-11.1,-11.4,-11.7,-12,-12.3,-12.6]
  }
};

const design = {
  tone: { wall: 'd8b98a', trim: 'f1e6cf', roof: '8c2f28', base: 'd9d5ca', glass: '38434a', door: '6a3a2c' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-2.71,2.75,4.48,7.7,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'victorian', bay: 2.1, w: 0.8, h: 0.52, surround: 'lintel', trim: 'f1e6cf', lights: [1,2] },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.45, verge: 'board', dir: 90 }
    },
    {
      of: { rect: [-0.01,-3.88,12.71,5.64,0] },
      y: 0.02,
      h: 5.5,
      floors: 2,
      face: { style: 'victorian', bay: 2.1, w: 0.8, h: 0.52, surround: 'lintel', trim: 'f1e6cf', lights: [1,2] },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.45, verge: 'board', dir: 0 }
    },
    {
      of: { rect: [-0.55,-2.6,3.3,3.3,0] },
      y: 0.03,
      h: 10.2,
      floors: 3,
      face: {
        style: 'victorian',
        bay: 1.3,
        w: 0.65,
        h: 0.52,
        surround: 'lintel',
        trim: 'f1e6cf',
        lights: [1,2],
        head: 'round',
        n: 2
      },
      base: { h: 0.5 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.2 }
    },
    { of: { rect: [3.83,-1.18,5.05,0.24,0] }, y: 0.04, h: 2.8, floors: 1, hidden: true },
    {
      of: { rect: [41.4,-11.77,10.8,12.95,0] },
      h: 3.4,
      floors: 1,
      color: 'edeae0',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.45, lights: [2,2], surround: 'flat', trim: 'd9d2c0' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '8c2f28', maxGable: 14, dir: 90 }
    },
    {
      of: { rect: [42.45,-19.75,8.7,3.1,0] },
      h: 2.8,
      floors: 1,
      color: 'edeae0',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.45, lights: [2,2], surround: 'flat', trim: 'd9d2c0' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '8c2f28', maxGable: 14, dir: 0 }
    },
    {
      of: { ring: [[14.83,-14.95],[12.47,-18.72],[20.71,-23.66],[23.07,-19.66]] },
      h: 2.6,
      floors: 1,
      color: 'edeae0',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.45, lights: [2,2], surround: 'flat', trim: 'd9d2c0' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '8c2f28', maxGable: 14 }
    },
    {
      of: { rect: [27.45,-23.4,3.9,4,0] },
      h: 2.3,
      floors: 1,
      color: 'edeae0',
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.45, lights: [2,2], surround: 'flat', trim: 'd9d2c0' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '8c2f28', maxGable: 14 }
    },
    {
      of: { circle: [23.6,-5.9,3.9,16,0] },
      y: -0.5,
      h: 1.3,
      floors: 1,
      slot: 'trim',
      color: 'eceae2',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'dome', rise: 0.5, color: 'e6e4dc' }
    },
    {
      of: { circle: [-11.5,-3.8,2.7,14,0] },
      y: -0.5,
      h: 1.2,
      floors: 1,
      slot: 'trim',
      color: 'eceae2',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', color: 'd8d6ce' }
    }
  ],
  parts: [
    { t: 'veranda', mass: 3, edge: 0, depth: 1.5, h: 2.7, bay: 1.65, r: 0.08, order: 'square', rise: 0.45, rail: true },
    { t: 'door', mass: 0, edge: 0, w: 1.2, h: 2.4 },
    {
      t: 'beacon',
      at: [-0.55,-2.6],
      y: 10.4,
      h: 0.5,
      r: 1.55,
      top: 1.55,
      n: 4,
      deg: 0,
      door: false,
      windows: false,
      gallery: { out: 0.45, style: 'plain', color: 'f1e6cf' },
      iron: 'f1e6cf',
      lantern: { r: 1.05, h: 1.45, n: 8, color: 'f1e6cf', sillColor: 'f1e6cf', roof: '8c2f28', top: 'cone', rise: 1.1, vane: true }
    },
    { t: 'chimneys', at: [[-5,-4,9.6,0.6,0.6,0]], color: '9a5a45' },
    {
      t: 'wall',
      path: [[58.6,-12],[55,-22],[52,-40],[36,-43],[19,-35.6],[3,-31.8],[-7,-32.4],[-9,-24],[-22,-16.4],[-27,-17],[-24.6,-15],[-27.4,-11.4],[-24.8,-5],[-27.4,-1.6],[-28,2.4],[-20,3.6],[-17.6,11.6],[-11.4,8.6],[-2,15.2],[18,12.4],[25,12.4],[27.4,7.4],[34,7.4],[44,0],[51,-0.2],[57,-8],[58.6,-12]],
      h: 1,
      thick: 0.2,
      color: 'f0eee6',
      slot: 'trim'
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
