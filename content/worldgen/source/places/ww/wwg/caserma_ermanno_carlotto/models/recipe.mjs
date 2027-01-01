// Caserma Ermanno Carlotto: The former Italian barracks: red brick wings round a court, two storeys of open round arches over a ground floor, a row of small arched windows on top and a clock gable in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'caserma_ermanno_carlotto',
  title: 'Caserma Ermanno Carlotto',
  anchor: [117.19497981,39.13676525],
  heading: 35.838,
  description: 'The former Italian barracks: red brick wings round a court, two storeys of open round arches over a ground floor, a row of small arched windows on top and a clock gable in the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-42.18,-9.6],[30.3,-8.54],[29.94,19.44],[44.02,19.56],[44.17,-19.41],[-44.68,-19.8],[-44.04,-9.41]] },
    { ring: [[-55.47,16.28],[-40.51,16.04],[-42.18,-9.6],[-44.04,-9.41],[-44.68,-19.8],[-56.74,-19.09]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'a8684e', trim: 'e2d6bf', roof: '8a5546', base: '8f7a68', glass: '2a2a2c', door: '4a2e22' },
  mat: { wall: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [3.8,4,4,2.4],
      face: {
        style: 'arched',
        bay: 3.5,
        w: 1,
        h: 0.5,
        rows: {
          "0": { style: 'classical', head: 'flat', w: 1.3, h: 0.6, surround: 'lintel' },
          "1": { w: 2.4, h: 0.8, sillAt: 0.06, surround: 'arch', head: 'round', frame: '2a201c', lights: [1,1] },
          "2": { w: 2.4, h: 0.8, sillAt: 0.06, surround: 'arch', head: 'round', frame: '2a201c', lights: [1,1] }
        }
      },
      courses: [1,3],
      cornice: 'corbel',
      base: { h: 0.6, out: 0.08 },
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: 'plan:1',
      h: 14,
      floors: [3.8,4,4,2.4],
      face: {
        style: 'arched',
        bay: 3.5,
        w: 1,
        h: 0.5,
        rows: {
          "0": { style: 'classical', head: 'flat', w: 1.3, h: 0.6, surround: 'lintel' },
          "1": { w: 2.4, h: 0.8, sillAt: 0.06, surround: 'arch', head: 'round', frame: '2a201c', lights: [1,1] },
          "2": { w: 2.4, h: 0.8, sillAt: 0.06, surround: 'arch', head: 'round', frame: '2a201c', lights: [1,1] }
        }
      },
      courses: [1,3],
      cornice: 'corbel',
      base: { h: 0.6, out: 0.08 },
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      u: 0.5,
      w: 9,
      h: 3.4,
      thick: 0.6,
      shape: [[0,1],[0.2,0.95],[0.4,0.7],[0.5,0.4],[0.8,0.36],[1,0.2]],
      out: 0.12
    },
    { t: 'clock', mass: 0, edge: 0, u: 0.5, y: 15.2, r: 0.8 },
    { t: 'flag', at: [0,-6], y: 0, h: 21 },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 2.4, h: 3.3, head: 'round', steps: 2 }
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
