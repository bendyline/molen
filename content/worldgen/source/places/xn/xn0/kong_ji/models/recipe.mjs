// Kongō-ji: Kondo of Kongo-ji: a broad timber hall on a stone base and veranda, white plaster between dark red posts, with a skirt of grey tile eaves below a great hip-and-gable tile roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kong_ji',
  title: 'Kongō-ji',
  anchor: [135.5293282,34.428618],
  heading: 350,
  description: 'Kondo of Kongo-ji: a broad timber hall on a stone base and veranda, white plaster between dark red posts, with a skirt of grey tile eaves below a great hip-and-gable tile roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 9,
  tone: { wall: '6e4634', wall2: 'ddd8ca', trim: '5c3626', roof: '5c5f63', base: '9a948a', glass: 'd8d3c4', door: '46301f' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,17.6,19.4,0] },
      y: 1.6,
      h: 3.9,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.3, h: 0.66, glass: 'ddd8ca', frame: '5c3626' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 26, over: 3.2, lift: 0.8, top: 1.6 }
    },
    {
      of: { rect: [0,0,16,17.8,0] },
      y: 5.4,
      h: 2.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      pilasters: { bay: 2.6, w: 0.3, d: 0.15, slot: 'trim' },
      roof: { type: 'irimoya', pitch: 33, over: 2.4, gablet: 0.5, dir: 90, lift: 0.8 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'base', at: [[0,0,0,23,0.9,25.6,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[0,1.4,0,21.6,0.25,23.6,0],[-10.5,0.9,11.6,0.25,1.6,0.25,0],[-7,0.9,11.6,0.25,1.6,0.25,0],[-3.5,0.9,11.6,0.25,1.6,0.25,0],[3.5,0.9,11.6,0.25,1.6,0.25,0],[7,0.9,11.6,0.25,1.6,0.25,0],[10.5,0.9,11.6,0.25,1.6,0.25,0],[10.6,0.9,-7,0.25,1.6,0.25,0],[10.6,0.9,-3.5,0.25,1.6,0.25,0],[10.6,0.9,0,0.25,1.6,0.25,0],[10.6,0.9,3.5,0.25,1.6,0.25,0],[10.6,0.9,7,0.25,1.6,0.25,0]]
    },
    {
      t: 'rods',
      color: '5c3626',
      lines: [
        [[-10.6,2.5,11.6],[-3.5,2.5,11.6],0.1],
        [[3.5,2.5,11.6],[10.6,2.5,11.6],0.1],
        [[10.6,2.5,11.6],[10.6,2.5,-11.6],0.1]
      ]
    },
    { t: 'boxes', slot: 'base', color: 'b8b2a6', at: [[0,0,13,6.4,0.65,0.9,0],[0,0,13.85,6.4,0.35,0.8,0]] },
    { t: 'boxes', slot: 'trim', at: [[-3.1,0.9,13.9,0.35,3.6,0.35,0],[3.1,0.9,13.9,0.35,3.6,0.35,0]] },
    { t: 'sheet', slot: 'roof', faces: [[[-4,5.7,11.4],[-4.4,4.4,15],[4.4,4.4,15],[4,5.7,11.4]]] }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
