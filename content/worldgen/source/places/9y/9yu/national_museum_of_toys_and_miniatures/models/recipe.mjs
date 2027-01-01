// National Museum of Toys and Miniatures: The National Museum of Toys and Miniatures in Kansas City: a cream stucco mansion and its additions under red tile hipped roofs, with dark red base and bands and a tall arched entrance bay.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_toys_and_miniatures',
  title: 'National Museum of Toys and Miniatures',
  anchor: [-94.58206,39.03078646],
  heading: -85.914,
  description: 'The National Museum of Toys and Miniatures in Kansas City: a cream stucco mansion and its additions under red tile hipped roofs, with dark red base and bands and a tall arched entrance bay.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 27,
  ground: false,
  tone: { wall: 'e2d6bc', wall2: 'd9bc7e', trim: 'ece4d0', roof: '9c5240', base: '7a4a40', glass: '333e46', door: '3a2c26' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: {
        ring: [[-8.7,-20.4],[-8.6,-22.3],[10.4,-22.4],[10.7,-8.5],[15.1,-6],[15.1,2.4],[10.1,2.3],[10.4,10.1],[-13.1,9],[-13.2,1.8],[-15,2],[-15.2,-0.4],[-12.9,-0.5],[-13,-8.7],[-11.8,-8.7],[-12.2,-20.3]]
      },
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 4, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', trim: 'ece4d0', frame: '4a3a32' },
      base: { h: 0.9, color: '7a4a40' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '8a4a3c',
      roof: { type: 'hip', pitch: 24, over: 0.9, top: 11 }
    },
    {
      of: {
        ring: [[-24.8,9.2],[10.4,10.1],[20.2,9.9],[22.5,9.7],[24.5,12.2],[24.5,18.9],[22.9,19],[22.8,21.1],[20.4,22.9],[15.1,23.1],[15.2,21.2],[-24.5,22.4]]
      },
      h: 8,
      floors: 2,
      y: 0.02,
      slot: 'wall2',
      face: { style: 'arched', bay: 4, w: 1.5, h: 0.62, surround: 'flat', trim: 'ece4d0', frame: '4a3a32' },
      base: { h: 0.9, color: '7a4a40' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '6a3a30',
      roof: { type: 'hip', pitch: 27, over: 1 }
    },
    {
      of: { rect: [12.6,-1.8,5,8.4,0] },
      h: 9,
      floors: 1,
      y: 0.03,
      face: 'blank',
      base: { h: 0.9, color: '7a4a40' },
      cornice: 'band',
      roof: { type: 'hip', pitch: 25, over: 0.8 }
    }
  ],
  parts: [
    { t: 'front', mass: 2, edge: 1, w: 5, shape: 'arch', h: 1.8, thick: 0.6 },
    { t: 'column', at: [15.9,-4.68], h: 7.2, r: 0.42, order: 'doric', color: 'ece4d0' },
    { t: 'column', at: [15.9,1.0799999999999998], h: 7.2, r: 0.42, order: 'doric', color: 'ece4d0' },
    { t: 'boxes', color: 'ece4d0', slot: 'trim', at: [[15.8,7.2,-1.8,1.6,0.8,7.4]] },
    { t: 'door', mass: 2, edge: 1, w: 2.4, h: 4.2, head: 'round', color: '3a2c26', surround: true },
    { t: 'rose', mass: 2, edge: 1, y: 6, r: 0.9, petals: 8 },
    { t: 'balcony', mass: 1, edge: 4, w: 4, depth: 0.9, y: 4.2, color: '5a2e28' },
    { t: 'chimneys', at: [[-4,-4,12.6,0.9,1.4],[-8,16,12.4,0.9,1.4]] }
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
