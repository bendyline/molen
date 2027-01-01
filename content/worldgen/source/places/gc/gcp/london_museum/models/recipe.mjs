// London Museum: The General Market of Smithfield, a red-brick Victorian market hall with stone bands and slate roofs round a round shallow dome, which becomes the home of the London Museum. The covered avenue on its east side stays open for traffic; the Poultry Market beyond it is left to the map.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'london_museum',
  title: 'London Museum',
  anchor: [-0.10457481,51.51831147],
  heading: -26.98,
  description: 'The General Market of Smithfield, a red-brick Victorian market hall with stone bands and slate roofs round a round shallow dome, which becomes the home of the London Museum. The covered avenue on its east side stays open for traffic; the Poultry Market beyond it is left to the map.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 21,
  ground: false,
  tone: {
    wall: 'a4553c',
    wall2: 'd8cdb8',
    trim: 'ddd3bf',
    roof: '5d6168',
    roof2: '9aa6ab',
    base: 'a49b8a',
    glass: '39454d',
    door: '2f3a35'
  },
  mat: {
    wall: 'brick',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'slate',
    roof2: 'metal_standing_seam',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: { ring: [[-31,13.6],[-32.4,27],[26,27],[26,-27],[-24,-27],[-29,-16]] },
      h: 8.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', color: '7d8286' }
    },
    {
      of: {
        ring: [[-28.6,37.2],[35.7,37.3],[35.7,-37.6],[-21.6,-37.8],[-27,-33.2],[-22.5,-25.6],[24.6,-25.6],[24.6,25.4],[-33.2,25.4],[-33.2,32.6]]
      },
      h: 9,
      floors: [4.8,4.2],
      face: {
        style: 'arched',
        bay: 3.7,
        w: 2.1,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        trim: 'ddd3bf',
        rows: { "0": { style: 'shop', bay: 3.7, w: 3, h: 0.76, frame: '2f3a35' } }
      },
      courtFace: 'blank',
      courses: true,
      courseColor: 'ddd3bf',
      pilasters: { bay: 3.7, w: 0.55, d: 0.22, color: 'a4553c', slot: 'wall' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 32, over: 0.2 }
    },
    {
      of: { ring: [[-27.8,-32.6],[-42.1,9.5],[-33.6,12.2],[-19,-30]] },
      h: 10.6,
      floors: [4.8,4.2],
      face: {
        style: 'arched',
        bay: 3.7,
        w: 2,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        rows: { "0": { style: 'shop', bay: 3.7, w: 3, h: 0.76, frame: '2f3a35' } }
      },
      courses: true,
      pilasters: { bay: 3.7, w: 0.55, d: 0.22, color: 'a4553c', slot: 'wall' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 32, over: 0.2, top: 3 }
    },
    {
      of: {
        ring: [[-42.1,9.5],[-47.2,25.3],[-47.5,30.8],[-43.1,37],[-41.7,37.7],[-40.1,37.1],[-39.5,35.9],[-39.6,23.4],[-35.6,12]]
      },
      h: 8,
      floors: [4.4,3.6],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.9,
        h: 0.6,
        lights: [3,3],
        surround: 'arch',
        rows: { "0": { style: 'shop', bay: 3.4, w: 2.7, h: 0.76, frame: '2f3a35' } }
      },
      courses: true,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 30, over: 0.15, top: 2 }
    },
    {
      of: { ring: [[-27.4,-33],[-22,-37.9],[-13.6,-37.9],[-13.6,-30],[-23,-23.6],[-30,-25.4]] },
      h: 12,
      floors: [4.8,4.2,3],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.7,
        h: 0.6,
        lights: [2,3],
        surround: 'arch',
        rows: { "0": { style: 'shop', bay: 3.4, w: 2.6, h: 0.76, frame: '2f3a35' } }
      },
      courses: true,
      quoins: true,
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.6, lowerRise: 3, deck: true, over: 0.15 }
    },
    {
      of: { ring: [[35.9,30.2],[55.2,30.4],[55.4,-31],[36.2,-31]] },
      y: 6.2,
      h: 1,
      floors: 1,
      slot: 'roof2',
      color: '8d989c',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 12, over: 0.1, maxGable: 24, slot: 'roof2', color: 'a9b8bd' }
    },
    {
      of: { circle: [2.5,-0.2,9.4,16,0] },
      h: 10.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [2.5,-0.2],
      y: 10.5,
      r: 8.7,
      n: 16,
      drum: 0.4,
      wins: 0,
      rise: 3.4,
      shape: 'saucer',
      dome: 'aab2b0',
      roofSlot: 'roof2',
      ribs: 0,
      lantern: 0,
      finial: false
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[-20,-22.6],[-20,-19.4],[22,-19.4],[22,-22.6]] },
      y: 8.5,
      h: 1.6,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[-20,-16],[-20,-12.8],[22,-12.8],[22,-16]] },
      y: 8.5,
      h: 1.6,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[-20,12.4],[-20,15.6],[22,15.6],[22,12.4]] },
      y: 8.5,
      h: 1.6,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[-20,19],[-20,22.200000000000003],[22,22.200000000000003],[22,19]] },
      y: 8.5,
      h: 1.6,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[-20,-8.5],[-20,-5.5],[-9,-5.5],[-9,-8.5]] },
      y: 8.5,
      h: 1.5,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[14,-8.5],[14,-5.5],[22,-5.5],[22,-8.5]] },
      y: 8.5,
      h: 1.5,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[-20,-1.5],[-20,1.5],[-9,1.5],[-9,-1.5]] },
      y: 8.5,
      h: 1.5,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[14,-1.5],[14,1.5],[22,1.5],[22,-1.5]] },
      y: 8.5,
      h: 1.5,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[-20,5.5],[-20,8.5],[-9,8.5],[-9,5.5]] },
      y: 8.5,
      h: 1.5,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    {
      near: 1,
      t: 'prism',
      of: { ring: [[14,5.5],[14,8.5],[22,8.5],[22,5.5]] },
      y: 8.5,
      h: 1.5,
      inset: 0.9,
      slot: 'roof2',
      color: 'a7b6bb'
    },
    { t: 'front', mass: 1, edge: 0, w: 12, h: 3.4, shape: 'triangle', thick: 0.6, color: 'b0593f' },
    { t: 'front', mass: 1, edge: 2, w: 12, h: 3.4, shape: 'triangle', thick: 0.6, color: 'b0593f' },
    {
      t: 'portal',
      mass: 1,
      edge: 0,
      w: 7.4,
      h: 8.4,
      d: 0.5,
      slot: 'wall2',
      color: 'd8cdb8',
      doorW: 4.4,
      doorH: 6.4,
      doorColor: '2f3a35'
    },
    {
      t: 'portal',
      mass: 1,
      edge: 2,
      w: 7.4,
      h: 8.4,
      d: 0.5,
      slot: 'wall2',
      color: 'd8cdb8',
      doorW: 4.4,
      doorH: 6.4,
      doorColor: '2f3a35'
    },
    { near: 1, t: 'dormers', mass: 1, edge: 0, bay: 7.4, w: 1.6, h: 1.7, roof: 'gable' },
    { near: 1, t: 'dormers', mass: 1, edge: 2, bay: 7.4, w: 1.6, h: 1.7, roof: 'gable' },
    { near: 1, t: 'dormers', mass: 2, edge: 0, bay: 7.4, w: 1.6, h: 1.7, roof: 'gable' },
    {
      t: 'dome',
      at: [-42,34.4],
      y: 7.9,
      r: 2.3,
      n: 12,
      drum: 2.6,
      wins: 6,
      rise: 2.6,
      shape: 'pointed',
      color: 'd8cdb8',
      dome: '5d6168',
      finial: 'ball',
      finialH: 1
    },
    {
      t: 'dome',
      at: [-22.4,-31.4],
      y: 14.9,
      r: 2.2,
      n: 8,
      drum: 2,
      wins: 8,
      rise: 2.4,
      shape: 'pointed',
      color: 'd8cdb8',
      dome: '5d6168',
      finial: 'ball',
      finialH: 1
    },
    {
      near: 1,
      t: 'chimneys',
      at: [[-18,30.6,13.6,1.8,0.8],[8,30.6,13.6,1.8,0.8],[27,30.6,13.6,1.8,0.8],[-6,-32,13.6,1.8,0.8],[16,-32,13.6,1.8,0.8],[-32,-6,15,0.8,1.8]],
      color: 'a4553c'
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
