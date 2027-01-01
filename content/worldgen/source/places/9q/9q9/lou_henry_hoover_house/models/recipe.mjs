// Lou Henry Hoover House: Lou Henry and Herbert Hoover's house of 1920: white stucco with flat roofs that step up in blocks and terraces, an arched entrance with a small balcony above, a tall stair window, chimneys and a roof pergola.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lou_henry_hoover_house',
  title: 'Lou Henry Hoover House',
  anchor: [-122.16888757,37.41771342],
  heading: 56.31,
  description: 'Lou Henry and Herbert Hoover\'s house of 1920: white stucco with flat roofs that step up in blocks and terraces, an arched entrance with a small balcony above, a tall stair window, chimneys and a roof pergola.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.53,10.19],[-16.53,8.48],[1.42,5.06],[1.95,7.69],[6.29,7.17],[6.29,5.46],[17.21,6.18],[16.62,8.35],[27.33,10.65],[30.1,2.23],[24.04,1.05],[24.05,0.19],[18.45,-1.25],[18.06,1.05],[9.97,-0.07],[9.32,-5.92],[8.27,-6.05],[7.08,-11.97],[3.46,-11.25],[2.54,-12.43],[1.22,-13.03],[-0.61,-11.97],[-6.67,-10.59],[-6.8,-11.25],[-14.82,-9.47],[-15.22,-10.59],[-23.11,-9.01],[-21.92,-1.38],[-29.95,0.39],[-27.72,12.43]]
    }
  ],
  parts: [],
  ground: {
    x: -34,
    z: -17.1,
    step: 6,
    nx: 13,
    h: [-3.3,-3,-2.7,-2.4,-2.3,-2.2,-2.2,-2.3,-2.5,-2.7,-2.9,-3.1,-3.5,-2.7,-2.3,-1.9,-1.7,-1.5,-1.4,-1.4,-1.5,-1.7,-1.9,-2.1,-2.4,-2.7,-2,-1.6,-1.2,-0.9,-0.8,-0.7,-0.7,-0.8,-0.9,-1.1,-1.4,-1.6,-2,-1.3,-0.9,-0.5,-0.2,0,0.1,0.1,0.1,-0.1,-0.4,-0.6,-0.9,-1.4,-0.6,-0.1,0.3,0.6,0.8,0.9,0.9,0.9,0.7,0.4,0.1,-0.3,-0.8,0.1,0.6,1.1,1.4,1.7,1.8,1.8,1.8,1.6,1.3,0.8,0.3,-0.1,0.9,1.5,2,2.4,2.7,2.9,2.9,2.7,2.5,2.2,1.7,1.1,0.5]
  }
};

const design = {
  front: 1,
  tone: { wall: 'ece4d6', trim: 'e4dac8', roof: 'b4aa9a', base: 'd8cebc', glass: '2a2e36', door: '4a2e20' },
  mat: { wall: 'stucco', roof: 'membrane', base: 'stucco', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 5.8,
      floors: 2,
      face: { style: 'modern', bay: 4.2, w: 1.3, h: 0.55, frame: '4a3a30', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-7,-2.5,17,11,-10] },
      h: 9.2,
      floors: 3,
      face: { style: 'modern', bay: 4.4, w: 1.2, h: 0.55, rows: { "0": 'blank', "1": 'blank' }, surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [7.5,-0.5,10,9,0] },
      h: 10.6,
      floors: 3,
      face: { style: 'modern', bay: 3.2, w: 1.1, h: 0.55, surround: 'none' },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-22.5,4,11,10,-12] },
      h: 6.6,
      y: 0.02,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 1.2, surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'window', mass: 2, edge: 0, u: 0.36, y: 3.6, w: 1.8, h: 4.6, head: 'flat' },
    { t: 'window', mass: 2, edge: 0, u: 0.78, y: 7.4, w: 1.4, h: 2, head: 'flat' },
    { t: 'window', mass: 2, edge: 0, u: 0.7, y: 1, w: 2.6, h: 1.9, head: 'flat' },
    { t: 'boxes', slot: 'wall', at: [[-0.3,0,7.7,5,4.2,2.4,0]] },
    {
      t: 'sheet',
      slot: 'glass',
      color: '4a2e20',
      faces: [
        [[-1.8,0.05,8.94],[1.2,0.05,8.94],[1.2,2.3,8.94],[-1.8,2.3,8.94]],
        [[-1.8,2.3,8.94],[1.2,2.3,8.94],[0.75,3.15,8.94],[-0.3,3.55,8.94],[-1.35,3.15,8.94]]
      ]
    },
    { t: 'boxes', slot: 'trim', at: [[-0.3,5.3,8.1,3,1,1.6,0],[-0.3,4.6,7.8,2.2,0.7,1,0]] },
    { t: 'window', mass: 1, edge: 0, u: 0.82, y: 6.4, w: 1, h: 1.8, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, u: 0.66, y: 6.4, w: 1, h: 1.8, head: 'flat' },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[11.6,10.6,3,1.5,2.8,1.5,0],[11.6,13.4,3,0.4,0.7,0.4,0],[-11,9,-4,1.4,2.4,1.4,-10],[-3,9,-5,1.2,1.9,1.2,-10]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5a5660',
      at: [[-14,9.2,2.6,0.18,2.4,0.18,-10],[-11,9.2,2.1,0.18,2.4,0.18,-10],[-8,9.2,1.6,0.18,2.4,0.18,-10],[-5,9.2,1.1,0.18,2.4,0.18,-10],[-13.6,11.61,1.2,0.16,0.16,3.6,-10],[-12.5,11.61,1.01,0.16,0.16,3.6,-10],[-11.399999999999999,11.61,0.82,0.16,0.16,3.6,-10],[-10.299999999999999,11.61,0.6299999999999999,0.16,0.16,3.6,-10],[-9.2,11.61,0.43999999999999995,0.16,0.16,3.6,-10],[-8.1,11.61,0.25,0.16,0.16,3.6,-10],[-6.999999999999999,11.61,0.05999999999999983,0.16,0.16,3.6,-10],[-5.899999999999999,11.61,-0.13000000000000012,0.16,0.16,3.6,-10],[-4.799999999999999,11.61,-0.32000000000000006,0.16,0.16,3.6,-10]]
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
