// Zwingenberg Castle: Hillside castle over the Neckar: red sandstone walls and ranges, a white house among them, a tall square keep with a steep slate pyramid and round corner towers along the outer wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zwingenberg_castle',
  title: 'Zwingenberg Castle',
  anchor: [9.0336476,49.4219131],
  heading: 58,
  description: 'Hillside castle over the Neckar: red sandstone walls and ranges, a white house among them, a tall square keep with a steep slate pyramid and round corner towers along the outer wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-7.88,-28.99],[-8.57,-34.46],[-20.23,-33.04],[-19.52,-27.56]]}],
  parts: [
    {
      ring: [[-17.69,-7.41],[-17.5,20.88],[-2.99,23.31],[0.7,13.02],[-0.21,7.87],[-2.11,7.6],[-3.09,5.16],[-6.24,4.33],[-7.13,-0.12],[-14.68,-0.49],[-14.69,-7.82]]
    },
    {
      ring: [[3,14.46],[3.83,13.14],[5.37,12.51],[12.94,-8.42],[6.35,-18.03],[3.24,-17.45],[5.05,-12.65],[-5.17,-8.74],[1.27,1.46],[-0.21,7.87],[0.7,13.02]]
    },
    { ring: [[12.9,17.66],[16.67,12.01],[14.63,10.5],[18.6,4.51],[16.09,-3.93],[12.94,-8.42],[5.37,12.51]] },
    { ring: [[5.05,-12.65],[1.08,-23.15],[-9.25,-19.08],[-5.17,-8.74]] }
  ],
  ground: {
    x: -28.5,
    z: -39.1,
    step: 6,
    nx: 11,
    h: [18,15.9,14,12.3,10.7,9.2,7.7,6,4.4,2.7,1.1,16.2,14.2,12.5,10.8,9.3,7.8,6.2,4.5,2.8,1.3,-0.3,14.4,12.7,11,9.4,7.9,6.4,4.7,3,1.4,-0.2,-1.7,12.9,11.2,9.5,8,6.5,4.9,3.1,1.4,-0.1,-1.6,-3.7,11.6,9.8,8.1,6.7,5.1,3.4,1.6,0.1,-1.5,-3.3,-5.6,10.4,8.6,6.9,5.3,3.6,1.8,0.2,-1.3,-2.8,-5.1,-7.4,9.1,7.4,5.7,3.9,2.1,0.3,-1.2,-2.7,-4.6,-6.8,-9.1,7.8,6.1,4.3,2.4,0.6,-1,-2.5,-4.1,-6.3,-8.5,-10.4,6.5,4.8,2.8,0.9,-0.9,-2.3,-3.8,-5.8,-7.9,-9.9,-11.6,5,3.3,1.3,-0.6,-2.2,-3.6,-5.4,-7.5,-9.6,-11.2,-12.8,3.5,1.7,-0.3,-2,-3.5,-5,-7.1,-9.1,-10.9,-12.5,-14,2,0.1,-1.8,-3.3,-4.9,-6.8,-8.9,-10.8,-12.3,-13.8,-15,0.5,-1.4,-3.1,-4.7,-6.4,-8.5,-10.7,-12.2,-13.7,-15,-16,-1,-2.9,-4.5,-6.1,-8.2,-10.3,-12.1,-13.6,-15,-16,-17]
  }
};

const design = {
  tone: {
    wall: 'b07a64',
    wall2: 'ece6da',
    roof: '6e4e46',
    roof2: '4a4e57',
    trim: 'c99a86',
    base: '8f6454',
    glass: '2f3940',
    door: '4a3226'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'plaster_lime',
    roof: 'tile_ceramic',
    roof2: 'slate',
    base: 'stone_sandstone',
    trim: 'stone_sandstone'
  },
  masses: [
    {
      of: 'part:0',
      h: 8,
      floors: 2,
      face: { style: 'gothic', bay: 3.6, w: 1.1, h: 0.55, head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-9,17,15,8.4,8] },
      y: 0.05,
      h: 11.5,
      floors: 3,
      face: { style: 'gothic', bay: 2.9, w: 1.1, h: 0.55, head: 'flat', surround: 'lintel' },
      roof: { type: 'gable', pitch: 50, verge: 'stepped' }
    },
    {
      of: 'part:1',
      h: 14,
      floors: 4,
      face: { style: 'gothic', bay: 3.4, w: 1, h: 0.5, head: 'flat' },
      roof: { type: 'hip', pitch: 50 }
    },
    {
      of: 'part:2',
      h: 12,
      floors: 4,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3, w: 1, h: 0.5 },
      roof: { type: 'hip', pitch: 48, slot: 'roof2' }
    },
    {
      of: 'part:3',
      h: 29,
      floors: 6,
      face: { style: 'slits', bay: 4 },
      cornice: 'corbel',
      courses: [5],
      roof: { type: 'pyramid', rise: 11, slot: 'roof2', finial: 'spire' }
    },
    { of: 'plan', h: 4, floors: 1, face: 'cottage', roof: { type: 'gable', pitch: 45 } }
  ],
  parts: [
    {
      t: 'tower',
      at: [-21,-19.5],
      n: 'round',
      w: 6.8,
      h: 14,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      top: 'cone',
      topH: 6.5,
      topColor: '6e4e46',
      y: 0.02,
      face: { style: 'slits', bay: 4 }
    },
    {
      t: 'tower',
      at: [-1,31],
      n: 'round',
      w: 6,
      h: 15,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      top: 'cone',
      topH: 6,
      topColor: '6e4e46',
      y: 0.02
    },
    { t: 'turret', at: [6,17.5], w: 3.4, h: 19, top: 'cone', topH: 5.5, topColor: '6e4e46' },
    { t: 'turret', at: [17.5,12.5], w: 2.6, y: 0, h: 17, top: 'cone', topH: 4.5, topColor: '4a4e57', color: 'ece6da' },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      shape: 'stepped',
      w: 4.6,
      h: 4.6,
      thick: 0.5,
      out: 0.2,
      holes: [{"x":0,"y":1.2,"w":1,"h":1.3}]
    },
    { t: 'gable', mass: 2, edge: 1, u: 0.5, w: 3.4, h: 2.6, rise: 2.4, window: true },
    {
      t: 'wall',
      path: [[-18,24],[-1,31],[12,26],[21,13],[22,3],[18,-8],[8,-21],[1,-25],[-10,-21],[-21,-19.5]],
      thick: 1.2,
      h: 6,
      color: 'a8705c'
    },
    { t: 'door', mass: 3, edge: 1, w: 2, h: 3, head: 'round' }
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
