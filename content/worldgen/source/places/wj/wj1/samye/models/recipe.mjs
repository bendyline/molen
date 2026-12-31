// Samye Monastery: The Utse, the central temple of Samye: a white square of outer ranges with a dark red top edge and black-framed windows round a court, and in the court the great temple with two wide gilded roofs, a small roof lantern in three steps and four green corner turrets. The stupas and the round wall further out are not in the mapped outline and are left to the map.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'samye',
  title: 'Samye Monastery',
  anchor: [91.5025179,29.3266067],
  heading: 10,
  description: 'The Utse, the central temple of Samye: a white square of outer ranges with a dark red top edge and black-framed windows round a court, and in the court the great temple with two wide gilded roofs, a small roof lantern in three steps and four green corner turrets. The stupas and the round wall further out are not in the mapped outline and are left to the map.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 12,
  ground: false,
  tone: {
    wall: 'ddd5c8',
    wall2: '6a3230',
    trim: 'cfc4ae',
    roof: 'b3903f',
    roof2: 'b8ab98',
    base: 'c9bfae',
    glass: '3c3a36',
    door: '3a2723',
    gold: 'b3903f'
  },
  mat: { wall: 'plaster_lime', wall2: 'plaster_lime', roof: 'metal_copper', roof2: 'earth_adobe', trim: 'stucco' },
  masses: [
    {
      of: { ring: [[-37,-34.4],[-36.7,37.6],[36.9,36.5],[36,-35.4]], holes: [[[-28,-26],[-28,28],[28,28],[28,-26]]] },
      h: 6.6,
      floors: 1,
      face: { bay: 2.9, w: 1.05, h: 1.75, sillAt: 0.5, surround: 'flat', trim: '33302e', frame: 'a8803f', glass: '3c3a36' },
      courtFace: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: {
        ring: [[-37.05,-34.45],[-36.75,37.65],[36.95,36.55],[36.05,-35.45]],
        holes: [[[-27.9,-25.9],[-27.9,27.9],[27.9,27.9],[27.9,-25.9]]]
      },
      y: 6.6,
      h: 1.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      corniceColor: 'cfc4ae',
      roof: { type: 'flat', parapet: 0.3, slot: 'roof2' }
    },
    {
      of: { rect: [-37.2,2,3.4,22,0] },
      h: 8.6,
      floors: 1,
      face: { bay: 3.6, w: 1.05, h: 1.8, sillAt: 0.42, surround: 'flat', trim: '33302e', frame: 'a8803f', glass: '3c3a36' },
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { rect: [1,37.8,23.7,3.6,0] },
      h: 8.6,
      floors: 1,
      face: { bay: 3.6, w: 1.05, h: 1.8, sillAt: 0.42, surround: 'flat', trim: '33302e', frame: 'a8803f', glass: '3c3a36' },
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { rect: [-0.8,-36.4,23.7,4,0] },
      h: 8.6,
      floors: 1,
      face: { bay: 3.6, w: 1.05, h: 1.8, sillAt: 0.42, surround: 'flat', trim: '33302e', frame: 'a8803f', glass: '3c3a36' },
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { rect: [34.8,-1,9,19.4,0] },
      h: 7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [34.8,-1,9.1,19.5,0] },
      y: 7,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.7,
      corniceColor: 'cfc4ae',
      roof: { type: 'flat', parapet: 0.35, slot: 'roof2' }
    },
    {
      of: { rect: [0,0,44,40,0] },
      h: 10,
      floors: 1,
      face: { bay: 4.4, w: 1.05, h: 1.6, sillAt: 0.7, surround: 'flat', trim: '33302e', frame: 'a8803f', glass: '3c3a36' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0,44.1,40.1,0] },
      y: 10,
      h: 1.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      corniceColor: 'cfc4ae',
      roof: { type: 'flat', parapet: 0.3, slot: 'roof2' }
    },
    {
      of: { rect: [-3,0,30,30,0] },
      y: 11,
      h: 4,
      floors: 1,
      face: { bay: 6, w: 1.05, h: 1.6, sillAt: 0.35, surround: 'flat', trim: '33302e', frame: 'a8803f', glass: '3c3a36' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-3,0,30.4,30.4,0] },
      y: 15,
      h: 2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', over: 3.4, pitch: 24, lift: 0.9, top: 2.4, color: 'b3903f', slot: 'roof' }
    },
    {
      of: { rect: [-3,0,27,27,0] },
      y: 18.4,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      color: '5c3a2c',
      face: { bay: 1.8, w: 1.2, h: 0.42, sillAt: 0.45, surround: 'none', lights: [1,1], glass: '2f2a27', frame: 'a07a34' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', over: 3.6, pitch: 24, lift: 1.1, top: 2.3, color: 'b3903f', slot: 'roof' }
    },
    {
      of: { rect: [-3,0,11.5,11.5,0] },
      y: 23,
      h: 2.7,
      floors: 1,
      slot: 'wall2',
      color: '4c6650',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', over: 1.1, pitch: 26, lift: 0.4, top: 1, color: 'b3903f', slot: 'roof' }
    },
    {
      of: { rect: [-3,0,7.6,7.6,0] },
      y: 26,
      h: 2.3,
      floors: 1,
      slot: 'wall2',
      color: '4c6650',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', over: 1.1, pitch: 26, lift: 0.4, top: 1, color: 'b3903f', slot: 'roof' }
    },
    {
      of: { rect: [-3,0,4,4,0] },
      y: 28.8,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      color: '4c6650',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', over: 1.3, pitch: 34, lift: 0.4, color: 'b3903f', slot: 'roof' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-3,0],
      slot: 'roof',
      color: 'b3903f',
      layers: [[32,0.5],[32.8,0.75],[33.5,0.35],[34.2,0.5],[36.6,0.04]]
    },
    { t: 'prism', of: { rect: [-12.6,-9.6,3,3,0] }, y: 23.4, h: 4.2, slot: 'wall2', color: '4c6650' },
    { near: 1, t: 'prism', of: { rect: [-12.6,-9.6,3.3,3.3,0] }, y: 26.9, h: 0.5, slot: 'wall2', color: 'b3903f' },
    {
      t: 'turned',
      at: [-12.6,-9.6],
      slot: 'roof',
      color: 'b3903f',
      n: 4,
      deg: 45,
      layers: [[27.4,3.1],[27.75,2.2],[28.4,1.1],[29.1,0.35],[29.4,0.45],[30.8,0.04]]
    },
    { t: 'prism', of: { rect: [6.6,-9.6,3,3,0] }, y: 23.4, h: 4.2, slot: 'wall2', color: '4c6650' },
    { near: 1, t: 'prism', of: { rect: [6.6,-9.6,3.3,3.3,0] }, y: 26.9, h: 0.5, slot: 'wall2', color: 'b3903f' },
    {
      t: 'turned',
      at: [6.6,-9.6],
      slot: 'roof',
      color: 'b3903f',
      n: 4,
      deg: 45,
      layers: [[27.4,3.1],[27.75,2.2],[28.4,1.1],[29.1,0.35],[29.4,0.45],[30.8,0.04]]
    },
    { t: 'prism', of: { rect: [6.6,9.6,3,3,0] }, y: 23.4, h: 4.2, slot: 'wall2', color: '4c6650' },
    { near: 1, t: 'prism', of: { rect: [6.6,9.6,3.3,3.3,0] }, y: 26.9, h: 0.5, slot: 'wall2', color: 'b3903f' },
    {
      t: 'turned',
      at: [6.6,9.6],
      slot: 'roof',
      color: 'b3903f',
      n: 4,
      deg: 45,
      layers: [[27.4,3.1],[27.75,2.2],[28.4,1.1],[29.1,0.35],[29.4,0.45],[30.8,0.04]]
    },
    { t: 'prism', of: { rect: [-12.6,9.6,3,3,0] }, y: 23.4, h: 4.2, slot: 'wall2', color: '4c6650' },
    { near: 1, t: 'prism', of: { rect: [-12.6,9.6,3.3,3.3,0] }, y: 26.9, h: 0.5, slot: 'wall2', color: 'b3903f' },
    {
      t: 'turned',
      at: [-12.6,9.6],
      slot: 'roof',
      color: 'b3903f',
      n: 4,
      deg: 45,
      layers: [[27.4,3.1],[27.75,2.2],[28.4,1.1],[29.1,0.35],[29.4,0.45],[30.8,0.04]]
    },
    { near: 1, t: 'bands', mass: 13, ys: [0.15], h: 0.5, out: 0.12, color: 'b3903f', slot: 'roof' },
    {
      t: 'sheet',
      slot: 'door',
      color: '2b2220',
      faces: [[[39.38,0,1.6],[39.38,0,-3.6],[39.38,3.2,-3.6],[39.38,3.2,1.6]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e6e4de',
      faces: [[[39.9,2.6,5.4],[39.9,2.6,-7.4],[39.9,6.4,-7.4],[39.9,6.4,5.4]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '33302e',
      faces: [
        [[39.94,2.6,5.4],[39.94,2.6,-7.4],[39.94,2.95,-7.4],[39.94,2.95,5.4]],
        [[39.94,6.05,5.4],[39.94,6.05,-7.4],[39.94,6.4,-7.4],[39.94,6.4,5.4]],
        [[39.94,2.95,5.4],[39.94,2.95,5.05],[39.94,6.05,5.05],[39.94,6.05,5.4]],
        [[39.94,2.95,-7.05],[39.94,2.95,-7.4],[39.94,6.05,-7.4],[39.94,6.05,-7.05]],
        [[39.94,2.95,1.3],[39.94,2.95,0.95],[39.94,6.05,0.95],[39.94,6.05,1.3]],
        [[39.94,2.95,-2.95],[39.94,2.95,-3.3],[39.94,6.05,-3.3],[39.94,6.05,-2.95]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f2a27',
      faces: [[[39.4,7.25,5],[39.4,7.25,-7],[39.4,9.2,-7],[39.4,9.2,5]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'dcd8d0',
      faces: [[[39.6,9,5.2],[39.6,9,-7.2],[39.6,9.7,-7.2],[39.6,9.7,5.2]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '33302e',
      faces: [
        [[39.96,3.9,3.9],[39.96,3.9,2.4],[39.96,4.5,2.4],[39.96,5.059,2.65],[39.96,5.207,2.9],[39.96,5.25,3.15],[39.96,5.207,3.4],[39.96,5.059,3.65],[39.96,4.5,3.9]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '33302e',
      faces: [
        [[39.96,3.9,-0.25],[39.96,3.9,-1.75],[39.96,4.5,-1.75],[39.96,5.059,-1.5],[39.96,5.207,-1.25],[39.96,5.25,-1],[39.96,5.207,-0.75],[39.96,5.059,-0.5],[39.96,4.5,-0.25]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '33302e',
      faces: [
        [[39.96,3.9,-4.4],[39.96,3.9,-5.9],[39.96,4.5,-5.9],[39.96,5.059,-5.65],[39.96,5.207,-5.4],[39.96,5.25,-5.15],[39.96,5.207,-4.9],[39.96,5.059,-4.65],[39.96,4.5,-4.4]]
      ]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: '7a3a30',
      at: [[39.55,7.2,5,0.35,1.9,0.35],[39.55,7.2,2,0.35,1.9,0.35],[39.55,7.2,-1,0.35,1.9,0.35],[39.55,7.2,-4,0.35,1.9,0.35],[39.55,7.2,-7,0.35,1.9,0.35]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: '4d5a78',
      faces: [
        [[39.63,9.05,5.1],[39.63,9.05,4.7],[39.63,9.3,4.7],[39.63,9.3,5.1]],
        [[39.63,9.05,4.08],[39.63,9.05,3.68],[39.63,9.3,3.68],[39.63,9.3,4.08]],
        [[39.63,9.05,3.06],[39.63,9.05,2.66],[39.63,9.3,2.66],[39.63,9.3,3.06]],
        [[39.63,9.05,2.04],[39.63,9.05,1.64],[39.63,9.3,1.64],[39.63,9.3,2.04]],
        [[39.63,9.05,1.02],[39.63,9.05,0.62],[39.63,9.3,0.62],[39.63,9.3,1.02]],
        [[39.63,9.05,0],[39.63,9.05,-0.4],[39.63,9.3,-0.4],[39.63,9.3,0]],
        [[39.63,9.05,-1.02],[39.63,9.05,-1.42],[39.63,9.3,-1.42],[39.63,9.3,-1.02]],
        [[39.63,9.05,-2.04],[39.63,9.05,-2.44],[39.63,9.3,-2.44],[39.63,9.3,-2.04]],
        [[39.63,9.05,-3.06],[39.63,9.05,-3.46],[39.63,9.3,-3.46],[39.63,9.3,-3.06]],
        [[39.63,9.05,-4.08],[39.63,9.05,-4.48],[39.63,9.3,-4.48],[39.63,9.3,-4.08]],
        [[39.63,9.05,-5.1],[39.63,9.05,-5.5],[39.63,9.3,-5.5],[39.63,9.3,-5.1]],
        [[39.63,9.05,-6.12],[39.63,9.05,-6.52],[39.63,9.3,-6.52],[39.63,9.3,-6.12]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'b3903f',
      faces: [
        [[39.4,7.9,7.5],[39.4,7.9,6.4],[39.4,9,6.4],[39.4,9,7.5]],
        [[39.4,7.9,-8.4],[39.4,7.9,-9.5],[39.4,9,-9.5],[39.4,9,-8.4]]
      ]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'c9bfae',
      at: [[39.8,6.9,7,0.5,0.25,1.9],[39.8,6.9,4.7,0.5,0.25,1.9],[39.8,6.9,2.4,0.5,0.25,1.9],[39.8,6.9,0.1,0.5,0.25,1.9],[39.8,6.9,-2.2,0.5,0.25,1.9],[39.8,6.9,-4.5,0.5,0.25,1.9],[39.8,6.9,-6.8,0.5,0.25,1.9],[39.8,6.9,-9.1,0.5,0.25,1.9]]
    },
    {
      near: 1,
      t: 'turned',
      at: [38,-10],
      slot: 'roof',
      color: 'b3903f',
      layers: [[10.4,0.45],[11.9,0.45],[12,0.6],[12.5,0.1]]
    },
    {
      near: 1,
      t: 'turned',
      at: [38,8],
      slot: 'roof',
      color: 'b3903f',
      layers: [[10.4,0.45],[11.9,0.45],[12,0.6],[12.5,0.1]]
    },
    {
      near: 1,
      t: 'turned',
      at: [31.5,-10],
      slot: 'roof',
      color: 'b3903f',
      layers: [[10.4,0.45],[11.9,0.45],[12,0.6],[12.5,0.1]]
    },
    {
      near: 1,
      t: 'turned',
      at: [31.5,8],
      slot: 'roof',
      color: 'b3903f',
      layers: [[10.4,0.45],[11.9,0.45],[12,0.6],[12.5,0.1]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-24.5,-19.5],
      slot: 'roof',
      color: 'b3903f',
      layers: [[11.8,0.45],[13.3,0.45],[13.4,0.6],[13.9,0.1]]
    },
    {
      near: 1,
      t: 'turned',
      at: [18.5,-19.5],
      slot: 'roof',
      color: 'b3903f',
      layers: [[11.8,0.45],[13.3,0.45],[13.4,0.6],[13.9,0.1]]
    },
    {
      near: 1,
      t: 'turned',
      at: [18.5,19.5],
      slot: 'roof',
      color: 'b3903f',
      layers: [[11.8,0.45],[13.3,0.45],[13.4,0.6],[13.9,0.1]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-24.5,19.5],
      slot: 'roof',
      color: 'b3903f',
      layers: [[11.8,0.45],[13.3,0.45],[13.4,0.6],[13.9,0.1]]
    },
    { near: 2, t: 'bands', mass: 0, ys: [6.3], h: 0.28, out: 0.1, color: '8d6a50' }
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
