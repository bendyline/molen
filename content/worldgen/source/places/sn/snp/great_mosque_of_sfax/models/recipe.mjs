// Great Mosque of Sfax: The Great Mosque of Sfax: a walled block of buff stone with rows of blind arches on the street, a courtyard behind tall horseshoe arcades, flat pale roofs with a white dome, and a square minaret of three diminishing tiers with pointed battlements.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_mosque_of_sfax',
  title: 'Great Mosque of Sfax',
  anchor: [10.76085909,34.73584928],
  heading: 145.12467166,
  description: 'The Great Mosque of Sfax: a walled block of buff stone with rows of blind arches on the street, a courtyard behind tall horseshoe arcades, flat pale roofs with a white dome, and a square minaret of three diminishing tiers with pointed battlements.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b59b74', trim: 'c9b48e', roof: 'cfc4aa', base: '98825f', glass: '30302c', door: '33503a' },
  mat: { wall: 'stone_sandstone', roof: 'plaster_lime', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.1,-11,34,30,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'islamic', bay: 4.2, w: 1.2, h: 0.3, sillAt: 0.56, trim: 'c9b48e' },
      base: { h: 0.5, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [-14.6,15,7.2,22,0] },
      y: 0.02,
      h: 7.8,
      floors: 1,
      face: { style: 'islamic', bay: 4.2, w: 1.2, h: 0.3, sillAt: 0.56, trim: 'c9b48e' },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [13.5,11.5,9,15,0] },
      y: 0.04,
      h: 7.8,
      floors: 1,
      face: { style: 'islamic', bay: 4.2, w: 1.2, h: 0.3, sillAt: 0.56, trim: 'c9b48e' },
      faces: { "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [-1,22.7,20,7.4,0] },
      y: 0.06,
      h: 7.8,
      floors: 1,
      face: { style: 'islamic', bay: 4.2, w: 1.2, h: 0.3, sillAt: 0.56, trim: 'c9b48e' },
      faces: { "2": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [-1,3,6.4,2.4,0] },
      y: 0.08,
      h: 10,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.45 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-11,5.6],[-4.6,5.6]],
      h: 6.8,
      thick: 0.6,
      holes: [{"edge":0,"n":2,"bay":3,"w":2.4,"h":5.6,"head":"round"}],
      ragged: 0.001,
      step: 9
    },
    {
      t: 'wall',
      path: [[2.6,5.6],[9,5.6]],
      h: 6.8,
      thick: 0.6,
      holes: [{"edge":0,"n":2,"bay":3,"w":2.4,"h":5.6,"head":"round"}],
      ragged: 0.001,
      step: 9
    },
    {
      t: 'wall',
      path: [[-9.2,6],[-9.2,19]],
      h: 6.8,
      thick: 0.6,
      holes: [{"edge":0,"n":3,"bay":4,"w":3,"h":5.4,"head":"round"}],
      ragged: 0.001,
      step: 9
    },
    {
      t: 'wall',
      path: [[7.2,19],[7.2,6]],
      h: 6.8,
      thick: 0.6,
      holes: [{"edge":0,"n":3,"bay":4,"w":3,"h":5.4,"head":"round"}],
      ragged: 0.001,
      step: 9
    },
    {
      t: 'wall',
      path: [[9,17.4],[-11,17.4]],
      h: 6.8,
      thick: 0.6,
      holes: [{"edge":0,"n":5,"bay":3.6,"w":2.8,"h":5.4,"head":"round"}],
      ragged: 0.001,
      step: 9
    },
    { t: 'door', mass: 4, edge: 0, w: 3.4, h: 7, head: 'round', hood: true, color: '3a2c20' },
    { t: 'door', mass: 0, edge: 0, u: 0.26176470588235295, w: 2, h: 4.6, head: 'round', color: '3a2c20' },
    { t: 'door', mass: 0, edge: 0, u: 0.3647058823529412, w: 2, h: 4.6, head: 'round', color: '3a2c20' },
    { t: 'door', mass: 0, edge: 0, u: 0.5705882352941176, w: 2, h: 4.6, head: 'round', color: '3a2c20' },
    { t: 'door', mass: 0, edge: 0, u: 0.6735294117647059, w: 2, h: 4.6, head: 'round', color: '3a2c20' },
    { t: 'door', mass: 1, edge: 3, w: 1.8, h: 3.4, color: '33503a', surround: 'c9b48e' },
    {
      t: 'arcade',
      mass: 1,
      edge: 3,
      depth: 0.3,
      roof: 0,
      h: 6.4,
      bay: 4.2,
      w: 3,
      open: 5.2,
      thick: 0.25,
      color: 'c9b48e',
      near: 1
    },
    {
      t: 'arcade',
      mass: 0,
      edge: 3,
      depth: 0.3,
      roof: 0,
      h: 6.4,
      bay: 4.2,
      w: 3,
      open: 5.2,
      thick: 0.25,
      color: 'c9b48e',
      near: 1
    },
    {
      t: 'dome',
      at: [-1,-0.8],
      r: 2.8,
      y: 8.6,
      drum: 2.4,
      rise: 2.8,
      shape: 'dome',
      n: 8,
      wins: 8,
      ribs: true,
      dome: 'ece8dc',
      color: 'b59b74',
      lantern: false,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [-1,-23],
      r: 2.4,
      y: 8.6,
      drum: 1.4,
      rise: 2.2,
      shape: 'dome',
      n: 8,
      wins: 8,
      dome: 'ece8dc',
      color: 'b59b74',
      lantern: false
    },
    {
      t: 'tower',
      at: [-1,22.8],
      w: 6.6,
      h: 18,
      y: 0.02,
      stages: [2,1,1],
      shrink: 0.97,
      belfry: { n: 1, w: 0.7, h: 0.4, head: 'round' },
      quoins: false,
      top: 'crenel',
      crenel: { w: 0.5, gap: 0.35, h: 0.9, style: 'pointed' }
    },
    {
      t: 'tower',
      at: [-1,22.8],
      w: 4.2,
      h: 5,
      y: 18,
      stages: [1],
      belfry: { n: 1, w: 0.6, h: 0.45, head: 'round' },
      quoins: false,
      top: 'crenel',
      crenel: { w: 0.4, gap: 0.3, h: 0.7, style: 'pointed' }
    },
    {
      t: 'tower',
      at: [-1,22.8],
      w: 2.1,
      n: 8,
      h: 3.6,
      y: 23,
      stages: [1],
      belfry: { n: 1, w: 0.45, h: 0.6, head: 'round' },
      quoins: false,
      top: 'dome',
      topH: 1.3,
      topColor: 'c9b48e',
      finial: 'spire'
    },
    { t: 'boxes', at: [[-1,14.8,22.8,6.75,0.5,6.75,0],[-1,16.6,22.8,6.8,0.35,6.8,0]], color: 'd2c09c' }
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
