// Schloss Drachenburg: Neo-Gothic villa castle of pink and pale stone above the Rhine: a tall clock tower with a steep slate spire, many gables and turrets, a square battlemented north tower and terraces.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schloss_drachenburg',
  title: 'Schloss Drachenburg',
  anchor: [7.20631869,50.6686738],
  heading: 63.435,
  description: 'Neo-Gothic villa castle of pink and pale stone above the Rhine: a tall clock tower with a steep slate spire, many gables and turrets, a square battlemented north tower and terraces.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.11,11.54],[-18.03,16.02],[-11.34,15.77],[-11.51,13.15],[-9.31,12.98],[-9.14,15.6],[-0.08,15.26],[1.44,17.29],[3.72,18.23],[6.52,18.14],[8.98,17.04],[10.75,14.75],[19.29,14.16],[18.96,11.46],[29.87,10.78],[29.71,8.16],[50.78,6.63],[52.81,8.49],[56.71,4.09],[54.42,2.31],[52.81,-16.9],[28.26,-15.21],[28.1,-16.98],[10.67,-15.97],[9.73,-17.5],[7.87,-18.43],[-1.44,-17.99],[-3.22,-16.98],[-4.06,-15.29],[-19.47,-14.11],[-19.55,-15.62],[-26.4,-15.04],[-26.32,-13.93],[-36.31,-13.43],[-36.05,-10.12],[-51.54,-9.2],[-51.04,-1.32],[-56.28,-0.98],[-55.6,6.97],[-51.03,6.72],[-50.44,13.99]]
    }
  ],
  parts: [],
  ground: {
    x: -60.3,
    z: -22.4,
    step: 6,
    nx: 22,
    h: [-3.8,-3,-2.1,-1.4,-0.7,-0.1,0.4,0.8,1.3,1.6,1.9,2.1,2.3,2.4,2.4,2.5,2.5,2.5,2.4,2.3,2.2,2.1,-4,-3.2,-2.5,-1.8,-1.1,-0.5,0,0.4,0.8,1.2,1.5,1.7,1.8,2,2.1,2.2,2.1,2.1,2.1,1.9,1.8,1.7,-4.3,-3.5,-2.8,-2.1,-1.6,-1,-0.5,0,0.3,0.7,1,1.2,1.4,1.5,1.6,1.7,1.7,1.7,1.6,1.5,1.3,1.1,-4.6,-3.9,-3.2,-2.6,-2,-1.5,-1,-0.6,-0.2,0.2,0.4,0.6,0.8,1,1.1,1.1,1.1,1.1,1.1,0.9,0.7,0.5,-4.9,-4.3,-3.7,-3.1,-2.5,-2,-1.6,-1.1,-0.8,-0.4,-0.2,0.1,0.2,0.3,0.4,0.5,0.6,0.5,0.5,0.3,0.1,-0.1,-5.2,-4.6,-4.1,-3.5,-3,-2.5,-2.1,-1.7,-1.4,-1.1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.2,-0.4,-0.6,-0.8,-5.6,-5,-4.5,-4,-3.5,-3.1,-2.7,-2.4,-2,-1.7,-1.5,-1.3,-1.1,-1,-0.9,-0.8,-0.9,-0.9,-1,-1.1,-1.3,-1.6,-6,-5.4,-4.9,-4.5,-4.1,-3.6,-3.3,-3,-2.7,-2.4,-2.1,-2,-1.8,-1.7,-1.6,-1.6,-1.6,-1.7,-1.8,-1.9,-2.2,-2.4,-6.4,-5.9,-5.4,-5,-4.6,-4.2,-3.9,-3.6,-3.3,-3,-2.8,-2.6,-2.5,-2.4,-2.3,-2.4,-2.4,-2.5,-2.6,-2.8,-3.1,-3.4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b88272', wall2: 'ddcdb2', trim: 'ddcdb2', roof: '555d6b', base: 'b4a58c', glass: '343c48', door: '4a3326' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      color: 'c4b59a',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, color: 'a99d88' }
    },
    {
      of: { rect: [-23.5,-3.5,26,9,0] },
      y: 4,
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.66, lights: [2,3], surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, over: 0.3 }
    },
    {
      of: { rect: [6.5,-3.5,27,17,0] },
      y: 4,
      h: 15.5,
      floors: [5.6,5.2,4.7],
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.66, lights: [2,3], surround: 'arch' },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 56, over: 0.3 }
    },
    {
      of: { rect: [16.5,-0.5,9.4,16,0] },
      y: 4,
      h: 17,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.66, lights: [2,3], surround: 'arch' },
      courses: true,
      cornice: 'corbel',
      quoins: true,
      roof: { type: 'gable', pitch: 58, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [-9.5,-5,8,14,0] },
      y: 4,
      h: 13,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.66, lights: [2,3], surround: 'arch' },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 56, dir: 90, over: 0.3 }
    },
    {
      of: { apse: [6.5,5,4.6,0,8,0.6] },
      y: 4,
      h: 10,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.66, lights: [2,3], surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: true }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'gable',
      mass: 3,
      edge: 0,
      u: 0.5,
      w: 8,
      h: 0.4,
      rise: 6,
      window: { w: 1.1, h: 1.8, head: 'pointed', y: 0.6 }
    },
    {
      near: 1,
      t: 'gable',
      mass: 2,
      edge: 0,
      u: 0.22,
      w: 6.4,
      h: 0.4,
      rise: 5,
      window: { w: 1.1, h: 1.8, head: 'pointed', y: 0.6 }
    },
    {
      near: 1,
      t: 'gable',
      mass: 2,
      edge: 2,
      u: 0.3,
      w: 6,
      h: 0.4,
      rise: 5,
      window: { w: 1.1, h: 1.8, head: 'pointed', y: 0.6 }
    },
    {
      near: 1,
      t: 'gable',
      mass: 2,
      edge: 2,
      u: 0.7,
      w: 6,
      h: 0.4,
      rise: 5,
      window: { w: 1.1, h: 1.8, head: 'pointed', y: 0.6 }
    },
    {
      t: 'tower',
      at: [-0.6,0.6],
      w: 8.6,
      y: 4,
      h: 28,
      stages: [1.7,0.8,0.9],
      shrink: 0.97,
      color: 'b88272',
      faces: [{"bay":99,"n":2,"w":1.2,"h":0.4,"head":"pointed"},{"bay":99,"n":2,"w":1.2,"h":0.55,"head":"pointed"}],
      belfry: { n: 3, w: 1.1, h: 0.6, head: 'pointed' },
      quoins: 'ddcdb2',
      clock: { r: 1.5, at: 0.71 },
      top: 'pyramid',
      topH: 15,
      topColor: '555d6b',
      finial: 'spire',
      finialH: 3
    },
    {
      near: 1,
      t: 'turned',
      at: [-4.7,-3.5],
      slot: 'wall',
      color: 'b88272',
      n: 8,
      layers: [[24,1.15],[33.5,1.15]],
      capBottom: false
    },
    {
      near: 1,
      t: 'turned',
      at: [-4.7,-3.5],
      slot: 'roof',
      n: 8,
      layers: [[33.5,1.4029999999999998],[38.9,0.06]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-4.7,-3.5], slot: 'trim', n: 8, layers: [[33.05,1.2075],[33.5,1.38]] },
    { near: 2, t: 'finial', at: [-4.7,38.8,-3.5], h: 1.3, kind: 'spire', color: '55585e' },
    {
      near: 1,
      t: 'turned',
      at: [3.5,-3.5],
      slot: 'wall',
      color: 'b88272',
      n: 8,
      layers: [[24,1.15],[33.5,1.15]],
      capBottom: false
    },
    {
      near: 1,
      t: 'turned',
      at: [3.5,-3.5],
      slot: 'roof',
      n: 8,
      layers: [[33.5,1.4029999999999998],[38.9,0.06]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [3.5,-3.5], slot: 'trim', n: 8, layers: [[33.05,1.2075],[33.5,1.38]] },
    { near: 2, t: 'finial', at: [3.5,38.8,-3.5], h: 1.3, kind: 'spire', color: '55585e' },
    {
      near: 1,
      t: 'turned',
      at: [-4.7,4.7],
      slot: 'wall',
      color: 'b88272',
      n: 8,
      layers: [[24,1.15],[33.5,1.15]],
      capBottom: false
    },
    {
      near: 1,
      t: 'turned',
      at: [-4.7,4.7],
      slot: 'roof',
      n: 8,
      layers: [[33.5,1.4029999999999998],[38.9,0.06]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-4.7,4.7], slot: 'trim', n: 8, layers: [[33.05,1.2075],[33.5,1.38]] },
    { near: 2, t: 'finial', at: [-4.7,38.8,4.7], h: 1.3, kind: 'spire', color: '55585e' },
    {
      near: 1,
      t: 'turned',
      at: [3.5,4.7],
      slot: 'wall',
      color: 'b88272',
      n: 8,
      layers: [[24,1.15],[33.5,1.15]],
      capBottom: false
    },
    {
      near: 1,
      t: 'turned',
      at: [3.5,4.7],
      slot: 'roof',
      n: 8,
      layers: [[33.5,1.4029999999999998],[38.9,0.06]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [3.5,4.7], slot: 'trim', n: 8, layers: [[33.05,1.2075],[33.5,1.38]] },
    { near: 2, t: 'finial', at: [3.5,38.8,4.7], h: 1.3, kind: 'spire', color: '55585e' },
    { t: 'turned', at: [-6.9,5], slot: 'wall', color: 'b88272', n: 8, layers: [[4,1.5],[23,1.5]], capBottom: false },
    { t: 'turned', at: [-6.9,5], slot: 'roof', n: 8, layers: [[23,1.83],[30,0.06]], capBottom: false },
    {
      near: 1,
      t: 'turned',
      at: [-6.9,5],
      slot: 'trim',
      n: 8,
      layers: [[22.55,1.5750000000000002],[23,1.7999999999999998]]
    },
    { near: 2, t: 'finial', at: [-6.9,29.9,5], h: 1.3, kind: 'spire', color: '55585e' },
    { t: 'turned', at: [19.9,7.6], slot: 'wall', color: 'b88272', n: 8, layers: [[4,1.5],[23,1.5]], capBottom: false },
    { t: 'turned', at: [19.9,7.6], slot: 'roof', n: 8, layers: [[23,1.83],[30,0.06]], capBottom: false },
    {
      near: 1,
      t: 'turned',
      at: [19.9,7.6],
      slot: 'trim',
      n: 8,
      layers: [[22.55,1.5750000000000002],[23,1.7999999999999998]]
    },
    { near: 2, t: 'finial', at: [19.9,29.9,7.6], h: 1.3, kind: 'spire', color: '55585e' },
    { t: 'turned', at: [13.2,7.6], slot: 'wall', color: 'b88272', n: 8, layers: [[4,1.5],[23,1.5]], capBottom: false },
    { t: 'turned', at: [13.2,7.6], slot: 'roof', n: 8, layers: [[23,1.83],[30,0.06]], capBottom: false },
    {
      near: 1,
      t: 'turned',
      at: [13.2,7.6],
      slot: 'trim',
      n: 8,
      layers: [[22.55,1.5750000000000002],[23,1.7999999999999998]]
    },
    { near: 2, t: 'finial', at: [13.2,29.9,7.6], h: 1.3, kind: 'spire', color: '55585e' },
    { near: 1, t: 'turned', at: [20,-12], slot: 'wall', color: 'b88272', n: 8, layers: [[4,2],[21,2]], capBottom: false },
    { near: 1, t: 'turned', at: [20,-12], slot: 'roof', n: 8, layers: [[21,2.44],[28,0.06]], capBottom: false },
    { near: 1, t: 'turned', at: [20,-12], slot: 'trim', n: 8, layers: [[20.55,2.1],[21,2.4]] },
    { near: 2, t: 'finial', at: [20,27.9,-12], h: 1.3, kind: 'spire', color: '55585e' },
    { near: 1, t: 'turned', at: [-7,-12], slot: 'wall', color: 'b88272', n: 8, layers: [[4,2],[21,2]], capBottom: false },
    { near: 1, t: 'turned', at: [-7,-12], slot: 'roof', n: 8, layers: [[21,2.44],[28,0.06]], capBottom: false },
    { near: 1, t: 'turned', at: [-7,-12], slot: 'trim', n: 8, layers: [[20.55,2.1],[21,2.4]] },
    { near: 2, t: 'finial', at: [-7,27.9,-12], h: 1.3, kind: 'spire', color: '55585e' },
    { t: 'chimneys', near: 1, at: [[1,-8,31,1.2,1.2],[10,-6,32,1.2,1.2]] },
    {
      t: 'tower',
      at: [-40.5,2],
      w: 8.2,
      y: 4,
      h: 23,
      stages: [1.4,1,0.9],
      shrink: 1,
      color: 'b88272',
      faces: [{"bay":99,"n":1,"w":1.2,"h":0.3,"head":"pointed"},{"bay":99,"n":2,"w":1.1,"h":0.4,"head":"pointed"}],
      belfry: { n: 3, w: 1.2, h: 0.55, head: 'round' },
      quoins: 'ddcdb2',
      top: 'none',
      cornice: 'corbel'
    },
    {
      t: 'turned',
      at: [-40.5,2],
      slot: 'trim',
      color: 'ddcdb2',
      n: 4,
      deg: 45,
      layers: [[25.6,5.8],[27,6.6],[27.6,6.6]]
    },
    { t: 'turned', at: [-40.5,2], slot: 'wall', n: 4, deg: 45, layers: [[27.6,6.3],[28.6,6.3]] },
    {
      near: 1,
      t: 'turned',
      at: [-44.5,-2],
      slot: 'wall',
      color: 'b88272',
      n: 8,
      layers: [[26,1],[30.6,1]],
      capBottom: false
    },
    {
      near: 1,
      t: 'turned',
      at: [-44.5,-2],
      slot: 'roof',
      n: 8,
      layers: [[30.6,1.22],[32.800000000000004,0.06]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-44.5,-2], slot: 'trim', n: 8, layers: [[30.150000000000002,1.05],[30.6,1.2]] },
    { near: 2, t: 'finial', at: [-44.5,32.7,-2], h: 1.3, kind: 'spire', color: '55585e' },
    {
      near: 1,
      t: 'turned',
      at: [-36.5,-2],
      slot: 'wall',
      color: 'b88272',
      n: 8,
      layers: [[26,1],[30.6,1]],
      capBottom: false
    },
    {
      near: 1,
      t: 'turned',
      at: [-36.5,-2],
      slot: 'roof',
      n: 8,
      layers: [[30.6,1.22],[32.800000000000004,0.06]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-36.5,-2], slot: 'trim', n: 8, layers: [[30.150000000000002,1.05],[30.6,1.2]] },
    { near: 2, t: 'finial', at: [-36.5,32.7,-2], h: 1.3, kind: 'spire', color: '55585e' },
    {
      near: 1,
      t: 'turned',
      at: [-44.5,6],
      slot: 'wall',
      color: 'b88272',
      n: 8,
      layers: [[26,1],[30.6,1]],
      capBottom: false
    },
    {
      near: 1,
      t: 'turned',
      at: [-44.5,6],
      slot: 'roof',
      n: 8,
      layers: [[30.6,1.22],[32.800000000000004,0.06]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-44.5,6], slot: 'trim', n: 8, layers: [[30.150000000000002,1.05],[30.6,1.2]] },
    { near: 2, t: 'finial', at: [-44.5,32.7,6], h: 1.3, kind: 'spire', color: '55585e' },
    {
      near: 1,
      t: 'turned',
      at: [-36.5,6],
      slot: 'wall',
      color: 'b88272',
      n: 8,
      layers: [[26,1],[30.6,1]],
      capBottom: false
    },
    {
      near: 1,
      t: 'turned',
      at: [-36.5,6],
      slot: 'roof',
      n: 8,
      layers: [[30.6,1.22],[32.800000000000004,0.06]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-36.5,6], slot: 'trim', n: 8, layers: [[30.150000000000002,1.05],[30.6,1.2]] },
    { near: 2, t: 'finial', at: [-36.5,32.7,6], h: 1.3, kind: 'spire', color: '55585e' },
    { t: 'turned', at: [-40.5,2], slot: 'roof', n: 8, layers: [[28.4,3],[32.5,0.4],[37,0.12]] },
    {
      near: 1,
      t: 'turned',
      at: [-47,11],
      slot: 'wall',
      color: 'ddcdb2',
      n: 8,
      layers: [[0,2.1],[9,2.1]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-47,11], slot: 'roof', n: 8, layers: [[9,2.562],[13.6,0.06]], capBottom: false },
    { near: 1, t: 'turned', at: [-47,11], slot: 'trim', n: 8, layers: [[8.55,2.205],[9,2.52]] },
    { near: 2, t: 'finial', at: [-47,13.5,11], h: 1.3, kind: 'spire', color: '55585e' },
    {
      near: 1,
      t: 'turned',
      at: [-48,-7.3],
      slot: 'wall',
      color: 'ddcdb2',
      n: 8,
      layers: [[0,2.1],[9,2.1]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-48,-7.3], slot: 'roof', n: 8, layers: [[9,2.562],[13.6,0.06]], capBottom: false },
    { near: 1, t: 'turned', at: [-48,-7.3], slot: 'trim', n: 8, layers: [[8.55,2.205],[9,2.52]] },
    { near: 2, t: 'finial', at: [-48,13.5,-7.3], h: 1.3, kind: 'spire', color: '55585e' },
    {
      near: 1,
      t: 'turned',
      at: [53.5,5.5],
      slot: 'wall',
      color: 'ddcdb2',
      n: 8,
      layers: [[0,2.1],[9,2.1]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [53.5,5.5], slot: 'roof', n: 8, layers: [[9,2.562],[13.6,0.06]], capBottom: false },
    { near: 1, t: 'turned', at: [53.5,5.5], slot: 'trim', n: 8, layers: [[8.55,2.205],[9,2.52]] },
    { near: 2, t: 'finial', at: [53.5,13.5,5.5], h: 1.3, kind: 'spire', color: '55585e' },
    {
      near: 1,
      t: 'colonnade',
      mass: 1,
      edge: 0,
      depth: 2,
      h: 3.4,
      bay: 3.2,
      r: 0.2,
      order: 'doric',
      color: 'ddcdb2',
      roofColor: '555d6b'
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
