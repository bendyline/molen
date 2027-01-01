// Fashion Museum, Bath: The Bath Assembly Rooms, home of the former Fashion Museum: a tall plain block of Bath stone with a balustrade and large chimneys, and a single-storey entrance wing with a pedimented porch on four columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fashion_museum_bath',
  title: 'Fashion Museum, Bath',
  anchor: [-2.36255117,51.38626546],
  heading: -12.68,
  description: 'The Bath Assembly Rooms, home of the former Fashion Museum: a tall plain block of Bath stone with a balustrade and large chimneys, and a single-storey entrance wing with a pedimented porch on four columns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'b49b73', trim: 'c4ad85', roof: '66625c', base: '8f7d60', glass: '313b42', door: '4a2e28' },
  mat: { wall: 'stone_ashlar', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-3.6,0.2,40.4,51.2,0] },
      h: 13,
      floors: [4.6,5,3.4],
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.35,
        h: 0.62,
        lights: [3,4],
        surround: 'lintel',
        frame: 'e4dfd0',
        edge: 1.1,
        rows: {
          "1": { style: 'georgian', w: 1.45, h: 0.66, lights: [3,4], surround: 'pediment', frame: 'e4dfd0' },
          "2": { style: 'georgian', w: 1.1, h: 0.46, lights: [3,2], surround: 'flat', frame: 'e4dfd0' }
        }
      },
      base: { h: 0.8, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { rect: [21.8,-0.4,10.6,22.4,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: { style: 'georgian', bay: 5, w: 1.6, h: 0.56, sillAt: 0.22, lights: [3,4], frame: 'e4dfd0', surround: 'flat' },
      faces: {
        "1": {
          style: 'georgian',
          n: 2,
          w: 1.7,
          h: 0.56,
          sillAt: 0.22,
          lights: [3,4],
          frame: 'e4dfd0',
          surround: 'flat',
          edge: 0.9
        }
      },
      base: { h: 0.5, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5, coping: true }
    },
    {
      of: { rect: [-25.8,-0.5,4.2,15.1,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: { style: 'georgian', bay: 4, w: 1.4, h: 0.56 },
      base: { h: 0.5, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edge: 0, y: 13, h: 1.1, color: 'c4ad85' },
    { t: 'balustrade', mass: 0, edge: 1, y: 13, h: 1.1, color: 'c4ad85' },
    { t: 'balustrade', mass: 0, edge: 2, y: 13, h: 1.1, color: 'c4ad85' },
    { t: 'balustrade', mass: 0, edge: 3, y: 13, h: 1.1, color: 'c4ad85' },
    {
      t: 'portico',
      mass: 1,
      edge: 1,
      y: 0.5,
      steps: 1,
      w: 10,
      depth: 2.8,
      h: 4.9,
      n: 4,
      r: 0.3,
      order: 'doric',
      ped: 2.1,
      color: 'c4ad85'
    },
    { t: 'door', mass: 1, edge: 1, w: 2.2, h: 3.2, lights: [2,3] },
    {
      t: 'chimneys',
      at: [[9.5,-10,18.6,2.2,1.6],[9.5,10,18.6,2.2,1.6],[-16,-10,18.2,2.2,1.6],[-16,10,18.2,2.2,1.6]],
      color: 'a89069',
      pots: true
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
