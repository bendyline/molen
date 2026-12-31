// Vaxholm Fortress: Granite sea fortress on its own islet. A tall rounded bastion with a low dark roof faces the town, a square tower with white and orange court fronts rises at the far corner, long orange ranges with black roofs enclose the courtyard, and a low round tower and stone blocks stand on the harbor side. Heights are estimates from photographs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vaxholm_fortress',
  title: 'Vaxholm Fortress',
  anchor: [18.35916293,59.40310773],
  heading: 39.53615719,
  description: 'Granite sea fortress on its own islet. A tall rounded bastion with a low dark roof faces the town, a square tower with white and orange court fronts rises at the far corner, long orange ranges with black roofs enclose the courtyard, and a low round tower and stone blocks stand on the harbor side. Heights are estimates from photographs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -102.1,
    z: -72.6,
    step: 9,
    nx: 24,
    h: [-1.6,-0.3,0.8,2,2.7,3.4,4.6,4.9,4.6,3.7,2.9,2.1,1,-0.4,-1.7,-2.3,-3.7,-4.5,-5.2,-5.9,-5.8,-6.1,-5.8,-5.8,-0.9,0.5,1.7,2.8,3.6,4.8,5.6,6.1,6.1,5.4,4.8,3.6,2.2,0.8,-0.6,-1.5,-2.5,-3.1,-4.1,-4.8,-5.3,-5.7,-5.8,-5.8,0,1.4,2.6,3.5,4.3,5.6,6.1,6.4,7.1,6.3,5.6,4.7,3.3,1.8,0.5,-0.8,-1.6,-2.4,-3.1,-3.7,-4.5,-5.2,-5.8,-5.8,0.3,1.6,2.8,4.1,4.8,5.6,6.1,6.5,7.2,7,6,4.7,3.4,2.1,1.4,0.2,-1,-1.8,-2.5,-3.5,-4,-4.8,-5.3,-5.8,1.2,1.8,3,4.3,5.2,5.8,6.1,6.3,7,6.8,5.9,4.6,3.3,2.3,1.7,0.4,-0.9,-1.9,-2.5,-3.6,-4.2,-4.9,-4.9,-5.4,1.2,2.2,3.1,4,4.6,5.3,6,6.1,6,6.1,5.5,4.4,3.2,1.9,1.2,-0.1,-1,-2.3,-3.2,-3.8,-4.4,-4.9,-4.9,-4.9,0.6,1.9,3.2,4.1,4.9,5,5.4,5.6,5,4.8,4.5,3.3,2.2,1.1,-0.2,-1.1,-1.7,-2.8,-3.9,-4.5,-4.9,-4.9,-4.9,-4.9,0.6,2,3,3.7,4.2,4.1,4.3,4.3,4.2,3.6,3.1,1.9,1,0.3,-0.9,-1.8,-2.5,-3.6,-4.6,-4.9,-4.9,-4.9,-4.9,-4.9,0.1,1.4,2.4,3.2,3.6,3.7,3.7,3.2,2.8,2.2,1.7,0.5,-0.3,-0.9,-2,-2.6,-3.2,-3.7,-4.7,-4.9,-4.9,-4.9,-4.9,-4.9,0.3,1.2,1.8,2.2,2.3,2.4,2.5,1.9,1.5,1,0.3,-0.8,-1.5,-2.1,-2.7,-3.3,-3.8,-4.5,-4.9,-5.5,-5.5,-5.6,-5,-4.9,0.1,0.5,0.8,1,1.4,1.1,1.3,0.6,0.1,-0.4,-1,-1.6,-2.2,-2.9,-3.4,-4,-4.6,-4.9,-4.9,-5.4,-5.8,-5.8,-5.5,-4.9,0.1,0.1,0.1,0.4,0.7,0.2,-0.2,-0.9,-1.4,-1.7,-1.7,-2.4,-2.9,-3.1,-3.8,-4.5,-4.9,-4.9,-4.9,-5.5,-5.8,-5.8,-5.8,-5.4,0.1,-0.1,0.1,-0.3,-0.5,-0.5,-1.1,-1.7,-2.3,-2.9,-2.7,-2.9,-2.9,-2.9,-3.3,-4,-4.8,-4.9,-5,-5.7,-5.8,-5.9,-6.4,-6.2,-0.3,-0.8,-0.7,-1,-1,-1.2,-1.8,-2.4,-2.9,-2.9,-2.9,-2.9,-2.9,-2.9,-2.9,-3.4,-4.1,-4.9,-4.9,-5.3,-5.8,-6.6,-6.9,-6.9,-0.9,-0.8,-1.1,-1.8,-1.8,-2,-2.6,-2.9,-2.9,-2.9,-2.9,-2.9,-2.7,-2.5,-2.6,-2.9,-3.5,-4.3,-4.9,-5.2,-5.8,-6.5,-6.9,-7.3,-1.7,-1.6,-1.9,-2.5,-2.5,-2.7,-2.9,-2.9,-2.9,-2.9,-2.9,-2.5,-1.9,-1.8,-1.8,-2.3,-3,-3.7,-4.4,-5.2,-5.8,-6.6,-6.9,-7.3,-2.4,-2.2,-2.7,-3.2,-2.9,-3.1,-3,-2.9,-2.9,-2.9,-2.4,-1.8,-1.1,-1.1,-1,-1.6,-2.4,-3.1,-4,-5.3,-6,-6.8,-7.3,-7.8,-3.5,-3.5,-3.4,-3.8,-3.7,-3.8,-3.7,-3.3,-2.9,-2.9,-2.1,-1.5,-0.8,-0.8,-0.8,-1,-1.8,-2.8,-4.1,-5.4,-5.9,-6.7,-7.3,-7.8]
  }
};

const design = {
  tone: { wall: 'a89c86', wall2: 'c98360', trim: 'd9cba9', base: '958a75', roof: '474b50', roof2: 'a39d8c', glass: '39393a' },
  mat: { wall: 'stone_granite', wall2: 'stucco', base: 'stone_granite', roof: 'metal_painted', roof2: 'gravel' },
  masses: [
    {
      of: {
        ring: [[-31.8,-48.3],[-34,-63.4],[-36.5,-67.1],[-39.6,-67.8],[-41.5,-66.3],[-43,-62.9],[-46.2,-62],[-48.3,-65.8],[-58.5,-61.3],[-66.5,-67.9],[-69.8,-66.6],[-84.4,-51.6],[-97.3,-28.3],[-63.5,-0.6],[-75.4,21.4],[-73.7,26.1],[-56.2,30],[-53.3,39],[-48.3,44.2],[-41.4,46.5],[-32.9,47.3],[-25.6,59.3],[-16.1,66.9],[-9.5,68.1],[-1.5,64.8],[8.5,56.8],[12.5,56.7],[15.5,55.1],[17.7,52.5],[23.4,54.4],[26.6,59.2],[33.5,57.8],[41.5,48.1],[59.2,39.2],[66.8,38.2],[71.2,38.5],[73.9,37.9],[76.2,36],[77.3,30.9],[75.3,25.9],[74,17.9],[75.4,11.4],[79.2,4.3],[71.3,-0.3],[65.5,9.2],[63.3,18.7],[64.5,27.7],[54,30.1],[43.5,34.8],[39,22],[41.6,21.4],[48,16.3],[49.6,9.7],[48.3,2.9],[44.5,-0.3],[64.3,-21.8],[85.7,-2.4],[90.3,-6.4],[97.9,-15.6],[76.4,-35.7],[82.3,-40.6],[71.9,-50.9],[76.8,-55],[65.3,-64.4],[50.6,-48.5],[20.3,-48.4],[20.3,-32.9],[48.1,-32.7],[60.3,-23.2],[40.2,1.2],[35.3,1],[28.8,7],[28.4,13],[30.7,17.4],[14.5,44.5],[8.2,45.2],[-3,42.2],[-46.9,-13.6],[-32,-33.3],[20,-32.9],[20,-48.4]]
      },
      h: 6.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', parapet: 1, coping: 'a89c86' }
    },
    {
      of: {
        ring: [[14.2,44.5],[8.2,45.2],[-3,42.2],[-13.4,50.3],[-21,40.6],[-32.8,47.2],[-30.4,53],[-25.6,59.3],[-21.2,63.6],[-16.1,66.9],[-9.5,68.1],[-1.5,64.8],[4,61],[8.5,56.8],[12.2,51.4]]
      },
      h: 16.4,
      floors: 4,
      face: { bay: 7, w: 1.1, h: 0.34, lights: [2,2], surround: 'flat', trim: 'b3a68e' },
      cornice: 'simple',
      roof: { type: 'hip', rise: 3.4, over: 0.3 }
    },
    {
      of: { ring: [[-45.7,-14.5],[-1.8,41.3],[-13.2,50.2],[-57.1,-5.6]] },
      h: 11.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.5, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat', trim: 'ddcfae' },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [-46.4,-26.2,17,14.5,127] },
      h: 24,
      floors: 6,
      color: 'bdb098',
      face: { bay: 6, w: 1.1, h: 0.34, lights: [2,2], surround: 'flat', trim: 'b3a68e' },
      faces: { "2": 'blank' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', slot: 'roof2', parapet: 0.7 }
    },
    {
      of: { ring: [[48.1,-32.9],[-34.6,-33.5],[-34.6,-48.3],[50.6,-48.5]] },
      h: 10.2,
      floors: 3,
      face: { bay: 7, w: 1.1, h: 0.34, lights: [2,2], surround: 'flat', trim: 'b3a68e' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: {
        ring: [[-58.5,-61.3],[-66.5,-67.9],[-69.8,-66.6],[-84.4,-51.6],[-97.3,-28.3],[-85.6,-18.8],[-73.6,-41.4],[-59.6,-55]]
      },
      h: 11,
      floors: 3,
      slot: 'wall2',
      face: { style: 'classical', bay: 4.2, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat', trim: 'ddcfae' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { ring: [[64.3,-21.8],[76.4,-35.7],[97.9,-15.6],[90.3,-6.4],[85.7,-2.4]] },
      h: 10.6,
      floors: 3,
      face: { bay: 7, w: 1.1, h: 0.34, lights: [2,2], surround: 'flat', trim: 'b3a68e' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { ring: [[48.3,-32.8],[50.6,-48.3],[64.6,-44.8],[75.6,-36],[64,-22.4],[60.4,-23.2]] },
      h: 13,
      floors: 3,
      face: { bay: 7, w: 1.1, h: 0.34, lights: [2,2], surround: 'flat', trim: 'b3a68e' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { ring: [[53.4,-51.6],[65.3,-64.4],[76.8,-55],[71.9,-50.9],[82.3,-40.6],[77.2,-36.4],[66,-45.6]] },
      h: 11,
      floors: 3,
      face: { bay: 7, w: 1.1, h: 0.34, lights: [2,2], surround: 'flat', trim: 'b3a68e' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { circle: [38.7,10.3,10.6,16,0] },
      h: 10.6,
      floors: 2,
      face: { bay: 7, w: 1.1, h: 0.34, lights: [2,2], surround: 'flat', trim: 'b3a68e' },
      cornice: 'simple',
      roof: { type: 'cone', rise: 4.2, over: 0.4 }
    },
    {
      of: { circle: [-55.4,-29.4,3.6,16,0] },
      h: 25.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', parapet: 0.6 }
    },
    {
      of: { ring: [[-25.2,11.1],[-17.5,20.9],[-19.9,22.8],[-27.6,13]] },
      h: 12.2,
      floors: 3,
      color: 'd9cba9',
      face: { style: 'classical', bay: 3.2, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat', trim: 'ddcfae' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-40.36,-21.67,16.9,1.3,-53] },
      y: 0.01,
      h: 10.6,
      floors: [5.6,5],
      color: 'ddd0b0',
      face: {
        style: 'classical',
        bay: 3.5,
        w: 1.15,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'c9ba98',
        n: 4,
        rows: { "0": { style: 'arched', n: 4, w: 1.5, h: 0.62, sillAt: 0.1, lights: [2,3], surround: 'none' } }
      },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-40.36,-21.67,14.2,1.24,-53] },
      y: 10.6,
      h: 12.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.5, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', trim: 'ddcfae', n: 4 },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-36.3,-26.5],[-31.3,-33.1],[-34.6,-48],[-52,-34]] },
      y: 0.01,
      h: 10.8,
      floors: 3,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat', trim: 'ddcfae' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    }
  ],
  parts: [
    { t: 'flag', at: [-52.6,24.6,-22], h: 9, color: '2f5f9f' },
    {
      t: 'wall',
      path: [[13.4,57.2],[18,53.4],[23.2,55.2],[26.8,60],[33.7,58.6],[41.9,48.8],[59.4,40],[66.9,39],[73.6,38.6],[77,36.4],[78,31]],
      thick: 1.6,
      h: 7.6,
      y: 0,
      color: '9c907a'
    },
    {
      t: 'chimneys',
      near: 1,
      color: '8f7f70',
      at: [[-34,9,17.4,1.6,0.9,52],[-15,33,17.4,1.6,0.9,52],[-10,-41,14.6,1.6,0.9],[22,-41,14.6,1.6,0.9],[58,-36,17,1.4,1.4],[82,-18,15,1.4,1.4],[-78,-46,15,1.4,1.4,-60],[70,-54,15,1.4,1.4]]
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
