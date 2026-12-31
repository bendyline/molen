// Spandau Citadel: Spandau Citadel: a square Renaissance fortress of red brick ramparts with four pointed bastions, the round Julius Tower, the gatehouse with its curved gable on the south front and long red-roofed barracks and armoury round the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'spandau_citadel',
  title: 'Spandau Citadel',
  anchor: [13.2127367,52.5410349],
  heading: 347,
  description: 'Spandau Citadel: a square Renaissance fortress of red brick ramparts with four pointed bastions, the round Julius Tower, the gatehouse with its curved gable on the south front and long red-roofed barracks and armoury round the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -178.6,
    z: -168.8,
    step: 15,
    nx: 25,
    h: [-4.5,-2.6,-1.7,-1.5,-1.4,-1.5,-1.4,-1.2,-0.9,-0.7,-0.7,-0.7,-0.9,-1,-1.5,-2.6,-4.2,-6,-6.9,-7.1,-7.1,-7,-7,-7.1,-7.1,-5.3,-3.7,-2.9,-2.2,-1.4,-1,-1,-0.9,-0.7,-0.6,-0.5,-0.5,-0.6,-0.8,-1.2,-2.5,-4.8,-6.3,-6.9,-7,-6.9,-6.6,-6.9,-7.1,-7.1,-6.2,-5.4,-4.8,-3.6,-1.8,-0.9,-0.8,-0.8,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.9,-2.4,-4.6,-5.6,-6.3,-6.5,-6,-5.8,-6.6,-7.1,-7.1,-6.8,-6.7,-6.4,-4.7,-2.2,-1,-0.7,-0.6,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.6,-1.7,-3,-3.8,-4.5,-5,-4.8,-5.1,-6.6,-7.1,-7.1,-6.7,-6.9,-6.8,-5.5,-2.9,-1.1,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.9,-1.3,-1.9,-2.6,-3.2,-3.5,-4.9,-6.6,-7.1,-7.1,-5.7,-6.8,-7,-6.1,-3.8,-1.3,-0.5,-0.4,-0.3,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.6,-0.9,-1.3,-1.9,-2.9,-5.1,-6.8,-7.1,-7.1,-5,-6.7,-7.1,-6.7,-4.5,-1.9,-0.5,-0.2,-0.2,-0.1,-0.2,-0.2,-0.4,-0.4,-0.4,-0.4,-0.5,-0.7,-0.9,-1.5,-2.9,-5.6,-7,-7.1,-7.1,-5,-6.8,-7.1,-6.8,-5.3,-2.6,-0.4,0,0.1,0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-0.4,-0.5,-0.7,-0.8,-1.2,-3.2,-6.1,-7.1,-7.1,-7.1,-5.3,-6.9,-7.1,-7,-6.1,-3.3,-0.7,0.2,0.3,0.3,0.1,-0.1,-0.2,-0.4,-0.4,-0.5,-0.5,-0.6,-0.7,-1.2,-3.6,-6.3,-7.1,-7.1,-7.1,-5,-6.6,-7,-7.1,-6.5,-4.2,-1.1,0.5,0.6,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.5,-0.6,-0.7,-0.7,-1.4,-4.2,-6.6,-7.1,-7.1,-7.1,-4.3,-6.4,-7.1,-7.1,-6.8,-4.7,-0.8,0.9,1,0.8,0.5,0.2,-0.1,-0.3,-0.5,-0.7,-0.7,-0.7,-0.7,-1.8,-4.9,-6.9,-7.1,-7.1,-7.1,-4,-6.6,-7.1,-7.1,-6.8,-4.4,-0.2,1.3,1.3,1,0.7,0.3,0,-0.4,-0.6,-0.7,-0.8,-0.8,-1,-2.5,-5.7,-7.1,-7.1,-7.1,-7.1,-4.4,-6.7,-7.1,-7.1,-6.6,-3.1,0.6,1.7,1.6,1.2,0.8,0.4,0,-0.4,-0.7,-0.9,-1,-0.9,-1.2,-3.2,-6.2,-7.1,-7.1,-7.1,-7.1,-5,-6.8,-7.1,-7,-5.9,-2,1.5,1.9,1.8,1.4,0.9,0.5,0,-0.4,-0.8,-1,-1,-1.1,-1.4,-3.5,-6,-7,-7.1,-7.1,-7.1,-5.6,-7,-7.1,-6.9,-5.2,-0.7,1.9,2.1,1.9,1.5,1,0.5,0,-0.5,-0.8,-1,-1.1,-1.1,-1.5,-3.2,-5.5,-6.9,-7.1,-7.1,-7.1,-6.2,-7.1,-7.1,-6.6,-4.2,0.2,2.1,2.1,1.9,1.4,0.8,0.1,-0.4,-0.8,-1,-1.1,-1.1,-1.1,-1.4,-2.5,-4.9,-6.6,-7.1,-7.1,-7.1,-6.7,-7.1,-6.8,-5.6,-2.7,0.9,2.1,2.1,1.7,1.1,0.2,-1.4,-2,-2,-1.9,-1.8,-1.6,-1.4,-1.4,-2.1,-4.2,-6.2,-7,-7.1,-7.1,-6.8,-7.1,-6.3,-3.7,-0.9,1.3,2,1.7,0.6,-0.1,-1.5,-3.8,-4.4,-4.1,-3.7,-3.4,-3,-2.6,-2.2,-2.5,-3.9,-6,-7.1,-7.1,-7.1,-7,-7.1,-5.3,-2.2,-0.6,0.5,1,0.2,-1.8,-2.8,-4,-5.9,-6.2,-6.1,-5.7,-5.5,-5,-4.5,-4,-3.8,-4.5,-6.3,-7.1,-7.1,-7.1,-7.1,-6.8,-4.5,-2.2,-2.2,-1.9,-1.3,-2.3,-4.7,-5.6,-6.1,-6.9,-7.1,-7,-6.9,-6.7,-6.6,-6.2,-5.9,-5.6,-5.9,-6.8,-7.1,-7.1,-7,-7.1,-6.6,-4.6,-3.5,-4.7,-4.8,-4.3,-5,-6.4,-6.8,-6.9,-7.1,-7.1,-7.1,-7.1,-7.1,-7.1,-7,-6.9,-6.8,-6.8,-7,-7.1,-7.1,-6.8,-7.1,-6.7,-5.6,-5.5,-6.5,-6.6,-6.3,-6.6,-7,-7.1,-7,-6.9,-6.9,-7,-7.1,-7.1,-7.1,-7.1,-7.1,-7.1,-7.1,-7.1,-7,-7,-6.4,-7.1,-7,-6.6,-6.6,-7,-6.9,-6.7,-6.8,-7,-7,-6.5,-5.8,-5.8,-6.1,-6.4,-6.8,-6.8,-6.9,-7,-7.1,-7.1,-7,-6.7,-6.4,-5.4,-7.1,-7,-6.9,-6.9,-6.9,-6.2,-5.6,-5.8,-6.2,-6.4,-5.2,-3.7,-3.8,-4.3,-4.8,-5.2,-5.7,-6.1,-6.4,-6.7,-6.8,-6.5,-5.2,-4.6,-3.3]
  }
};

const design = {
  tone: {
    wall: 'a86a4c',
    wall2: 'c9a878',
    trim: 'e2d8c4',
    roof: 'a34a35',
    base: '8a6a55',
    glass: '333a40',
    door: '3e2c1e',
    roof2: '6c8448'
  },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone', roof2: 'gravel' },
  masses: [
    {
      of: { ring: [[-85,75],[-58,81],[-48,80],[-23,77],[-13,85],[-13,94],[-35,95],[-83,95]] },
      h: 11,
      floors: 3,
      face: { style: 'arched', bay: 4.2, w: 1.4, h: 0.55, trim: 'e2d8c4' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 44, over: 0.4 },
      y: 0.02,
      color: '9c4a38'
    },
    {
      of: { ring: [[-49,99],[-27,99],[-27,90],[-49,90]] },
      h: 13,
      floors: 3,
      face: { style: 'arched', bay: 4.4, w: 1.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 35, dir: 0 },
      y: 0.02,
      color: '9c4a38'
    },
    {
      of: { ring: [[-11,84.5],[23,84.5],[23,77],[-11,77]] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02,
      color: '9c4a38'
    },
    {
      of: { ring: [[-72,77],[-46,66],[-52,53],[-78,64]] },
      h: 11,
      floors: 3,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42 },
      y: 0.02,
      color: '9c4a38'
    },
    {
      of: { circle: [-81,72,6.4,16,0] },
      h: 27,
      floors: [7,5,5,5,5],
      face: { style: 'slits', bay: 6, w: 0.6, h: 0.4, head: 'round' },
      base: { h: 2, out: 0.4 },
      cornice: 'corbel',
      corniceScale: 2,
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 1.2, gap: 0.9, h: 1.1 } },
      y: 0.02
    },
    {
      of: { circle: [-81,72,4,12,0] },
      y: 28.6,
      h: 2.8,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 0.8 },
      roof: { type: 'cone', rise: 1.4 }
    },
    {
      of: { ring: [[-104,70],[-85,70],[-85,20],[-104,20]] },
      h: 10,
      floors: 3,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[-94,44],[-82,44],[-82,-3],[-94,-3]] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[-77,35],[-65,35],[-65,9],[-77,9]] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[-78,9.5],[-62,9.5],[-62,-59],[-78,-59]] },
      h: 10,
      floors: 3,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[-54,-61],[55,-61],[55,-78],[-54,-78]] },
      h: 11,
      floors: 3,
      face: { style: 'arched', bay: 5, w: 2, h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36 },
      y: 0.02,
      color: 'c9a878'
    },
    {
      of: { ring: [[75,48],[85,48],[85,-67],[75,-67]] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[41,18],[63,18],[63,-22],[41,-22]] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 90, color: '5f6468' },
      y: 0.02,
      color: '8f9698'
    },
    {
      of: { ring: [[12,33],[64,33],[64,18],[12,18]] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02,
      color: 'c9a878'
    },
    {
      of: { ring: [[23,64],[63,64],[63,48],[23,48]] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02,
      color: 'c9a878'
    },
    {
      of: { ring: [[92,44],[103,44],[103,8],[92,8]] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[91,62],[105,62],[105,44],[91,44]] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[80,-73],[116,-73],[116,-110],[80,-110]] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02,
      color: 'c9a878'
    },
    {
      of: { ring: [[-112,-77],[-78,-77],[-78,-110],[-112,-110]] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[-52,-95],[58,-95],[58,-102],[-52,-102]] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[-104,-55],[-86,-55],[-86,-69],[-104,-69]] },
      h: 6,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'rampart',
      path: [[-10,100],[75,112],[108,134],[172,162],[148,92],[125,62],[125,-62],[148,-92],[172,-162],[108,-134],[75,-112],[-75,-112],[-108,-134],[-172,-162],[-148,-92],[-125,-62],[-125,62],[-148,92],[-172,162],[-108,134],[-75,112],[-86,104]],
      h: 8.5,
      batter: 1.6,
      walk: 5,
      slope: 8,
      parapet: { h: 1.1, t: 1 },
      closed: false,
      color: 'a86a4c',
      top: '6c8448'
    },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      shape: 'baroque',
      w: 14,
      h: 6,
      thick: 0.6,
      finial: 'ball',
      holes: [{"x":0,"y":1.4,"w":2.4,"h":2.4,"head":"round"}]
    },
    { t: 'portal', mass: 1, edge: 0, w: 7, h: 6.6, d: 0.6, rise: 1.2, doorW: 3.4, doorH: 5 },
    { t: 'flag', at: [-81,31.4,72], h: 6, color: 'c23b32' }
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
