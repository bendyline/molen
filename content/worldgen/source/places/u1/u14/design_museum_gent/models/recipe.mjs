// Design Museum Gent: The 18th century Hotel de Coninck: a grey-brown stone front with tall white windows, round windows under the eaves, a curved pediment and a carved stone portal with a balcony, around a courtyard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'design_museum_gent',
  title: 'Design Museum Gent',
  anchor: [3.71979342,51.05571783],
  heading: -15.945,
  description: 'The 18th century Hotel de Coninck: a grey-brown stone front with tall white windows, round windows under the eaves, a curved pediment and a carved stone portal with a balcony, around a courtyard.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-24.44,27.13],[-7.94,25.4],[-11.19,10.81],[-14.36,11.66],[-15.47,8.03],[-23.41,9.86],[-24.78,1.67],[-27.84,2.15]]
    }
  ]
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: '9d917c', wall2: 'e6e3da', roof: '4f545b', trim: 'd9d2c0', base: '6f685c', glass: '3a3834', door: '2c241e' },
  mat: { wall: 'stone_sandstone', wall2: 'stucco', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[17.6,-23.6],[31.3,-21.6],[28,-2],[25.7,11.4],[14,10.6]] },
      h: 12.4,
      floors: [5,5,2.4],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.35,
        h: 0.7,
        sillAt: 0.14,
        lights: [3,5],
        frame: 'eeece4',
        surround: 'hood',
        trim: 'b9ad94',
        rows: { "2": 'blank' }
      },
      base: { h: 1.1, out: 0.15 },
      cornice: 'classical',
      corniceColor: 'd9d2c0',
      roof: { type: 'hip', pitch: 40, dir: 90, over: 0.3 }
    },
    {
      of: { ring: [[-31.84,-26.9],[-2,-27.36],[15.6,-24.2],[16.8,-23.7],[16,-20],[-31,-19.5]] },
      h: 10.4,
      floors: 3,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1.2, h: 0.62, lights: [2,4], frame: 'f4f2ec' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 40, dir: 0, over: 0.3 }
    },
    {
      of: { ring: [[-31.27,-19.45],[-18.6,-19.45],[-18.6,1.7],[-24.8,1.7],[-23.4,9.8],[-26.4,10.6]] },
      h: 10.4,
      floors: 3,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1.2, h: 0.62, lights: [2,4], frame: 'f4f2ec' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [-12,-9,12.9,24,0] },
      h: 9.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1.2, h: 0.62, lights: [2,4], frame: 'f4f2ec' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-8.1,4],[14,6],[14,9.6],[1.3,8.9],[-8,7.6]] },
      h: 11,
      floors: 3,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1.2, h: 0.62, lights: [2,4], frame: 'f4f2ec' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: 'part:0',
      h: 9,
      floors: 3,
      color: 'c9c2b2',
      face: { style: 'modern', bay: 3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'rose', mass: 0, edge: 1, u: 0.08, y: 11.25, r: 0.55, petals: 6 },
    { t: 'rose', mass: 0, edge: 1, u: 0.2, y: 11.25, r: 0.55, petals: 6 },
    { t: 'rose', mass: 0, edge: 1, u: 0.32, y: 11.25, r: 0.55, petals: 6 },
    { t: 'rose', mass: 0, edge: 1, u: 0.68, y: 11.25, r: 0.55, petals: 6 },
    { t: 'rose', mass: 0, edge: 1, u: 0.8, y: 11.25, r: 0.55, petals: 6 },
    { t: 'rose', mass: 0, edge: 1, u: 0.92, y: 11.25, r: 0.55, petals: 6 },
    { t: 'rose', mass: 0, edge: 2, u: 0.2, y: 11.25, r: 0.55, petals: 6 },
    { t: 'rose', mass: 0, edge: 2, u: 0.5, y: 11.25, r: 0.55, petals: 6 },
    { t: 'rose', mass: 0, edge: 2, u: 0.8, y: 11.25, r: 0.55, petals: 6 },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      u: 0.5,
      shape: 'arch',
      w: 8,
      h: 3.6,
      thick: 0.5,
      holes: [{"x":0,"y":0.8,"w":1.5,"h":1.6,"head":"round"}]
    },
    {
      t: 'portal',
      mass: 0,
      edge: 1,
      u: 0.5,
      w: 4,
      h: 4.6,
      d: 0.45,
      rise: 0.4,
      doorW: 2.2,
      doorH: 3.7,
      roofColor: 'd9d2c0'
    },
    { t: 'balcony', mass: 0, edge: 1, u: 0.5, y: 5.1, w: 4.4, depth: 0.8 },
    {
      t: 'front',
      mass: 4,
      edge: 0,
      u: 0.5,
      shape: 'arch',
      w: 8.4,
      h: 3.8,
      thick: 0.4,
      holes: [{"x":0,"y":1,"w":2.2,"h":2.2,"head":"round"}]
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
