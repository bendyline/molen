// Archaeological Museum of Mykonos: The Archaeological Museum of Mykonos by the old port: a long low whitewashed building with a flat roof, projecting middle bays with a tall red-brown double door at the head of a flight of steps, and square windows with red-brown grilles in pale stone frames.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_mykonos',
  title: 'Archaeological Museum of Mykonos',
  anchor: [25.3296317,37.45002246],
  heading: -19.983,
  description: 'The Archaeological Museum of Mykonos by the old port: a long low whitewashed building with a flat roof, projecting middle bays with a tall red-brown double door at the head of a flight of steps, and square windows with red-brown grilles in pale stone frames.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-22.65,19.18],[12.59,19.37],[22.64,-19.35],[-20.34,-19.09]]}], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'efede6', trim: 'd9ccae', roof: 'c9c6bc', base: 'c4bba6', glass: '3a302e', door: '7a3228' },
  mat: { wall: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.4,
        h: 2.1,
        sillAt: 0.34,
        lights: [4,5],
        frame: '8a3a2e',
        surround: 'flat',
        trim: 'd9ccae',
        edge: 1
      },
      faces: { "3": 'blank' },
      base: { h: 0.9, out: 0.14 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.35, coping: true }
    },
    {
      of: { rect: [-22.1,-1.9,1.6,7.6,3.4] },
      y: 0.02,
      h: 6.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.14 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3, coping: true }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 4.5,
      y: 2.3,
      w: 1.4,
      h: 2.2,
      lights: [4,5],
      head: 'flat',
      color: '8a3a2e',
      frame: '8a3a2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 8.7,
      y: 2.3,
      w: 1.4,
      h: 2.2,
      lights: [4,5],
      head: 'flat',
      color: '8a3a2e',
      frame: '8a3a2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 12.9,
      y: 2.3,
      w: 1.4,
      h: 2.2,
      lights: [4,5],
      head: 'flat',
      color: '8a3a2e',
      frame: '8a3a2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 26.6,
      y: 2.3,
      w: 1.4,
      h: 2.2,
      lights: [4,5],
      head: 'flat',
      color: '8a3a2e',
      frame: '8a3a2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 30.8,
      y: 2.3,
      w: 1.4,
      h: 2.2,
      lights: [4,5],
      head: 'flat',
      color: '8a3a2e',
      frame: '8a3a2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 35,
      y: 2.3,
      w: 1.4,
      h: 2.2,
      lights: [4,5],
      head: 'flat',
      color: '8a3a2e',
      frame: '8a3a2e'
    },
    {
      t: 'box',
      at: [-20.629741985926504,2.08,-14.608209538702113],
      size: [0.16,0.2,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-20.629741985926504,4.5,-14.608209538702113],
      size: [0.16,0.26,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-20.881501172791243,2.08,-10.415871774824083],
      size: [0.16,0.2,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-20.881501172791243,4.5,-10.415871774824083],
      size: [0.16,0.26,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-21.13326035965598,2.08,-6.223534010946054],
      size: [0.16,0.2,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-21.13326035965598,4.5,-6.223534010946054],
      size: [0.16,0.26,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-21.95447485014334,2.08,7.451472504560854],
      size: [0.16,0.2,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-21.95447485014334,4.5,7.451472504560854],
      size: [0.16,0.26,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-22.206234037008077,2.08,11.643810268438884],
      size: [0.16,0.2,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-22.206234037008077,4.5,11.643810268438884],
      size: [0.16,0.26,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-22.457993223872815,2.08,15.836148032316913],
      size: [0.16,0.2,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    {
      t: 'box',
      at: [-22.457993223872815,4.5,15.836148032316913],
      size: [0.16,0.26,1.9],
      color: 'd9ccae',
      deg: 3.4,
      near: 1
    },
    { t: 'door', mass: 1, edge: 3, u: 0.5, w: 2.2, h: 3.8, y: 0.9, color: '7a3228' },
    {
      t: 'boxes',
      color: 'd9ccae',
      at: [[-23.02,0.9,-3.45,0.2,4.2,0.35,3.4],[-22.87,0.9,-0.45,0.2,4.2,0.35,3.4],[-22.95,5,-1.95,0.2,0.4,3.5,3.4]]
    },
    { t: 'steps', mass: 1, edge: 3, u: 0.5, w: 6, n: 5, h: 0.9, out: 1.2 }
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
