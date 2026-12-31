// Eltham Palace: Eltham Palace: the medieval great hall of 1479 with its tall dark roof joined to the 1930s Courtauld house, whose two brick and stone wings meet at three square towers with flared roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eltham_palace',
  title: 'Eltham Palace',
  anchor: [0.04817915,51.44700388],
  heading: -18.435,
  description: 'Eltham Palace: the medieval great hall of 1479 with its tall dark roof joined to the 1930s Courtauld house, whose two brick and stone wings meet at three square towers with flared roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 15,
  tone: {
    wall: 'a8745a',
    wall2: 'c2b496',
    trim: 'dccaa4',
    roof: '74604f',
    roof2: '70767c',
    base: 'b3a68c',
    glass: '39434a',
    door: '4e3b2b'
  },
  mat: {
    wall: 'brick',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'tile_flat',
    roof2: 'metal_copper',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: {
        ring: [[-13.8,5.5],[-7.2,-5.5],[8.1,3.6],[12.9,-0.9],[17.8,-3.6],[23.2,-5.7],[28.6,-6.7],[29.4,-23.3],[32.7,-23.1],[33,-25.6],[38.4,-25.4],[38.4,-23],[42.1,-23],[40.5,14.2],[31.8,13.8],[31.6,16.1],[26,19.3],[24.1,18.1],[19.7,25.5]]
      },
      h: 8.2,
      floors: 2,
      face: { style: 'classical', bay: 3.3, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat' },
      base: { h: 0.8 },
      courses: true,
      cornice: 'classical',
      corniceScale: 0.7,
      quoins: true,
      roof: { type: 'mansard', lower: 4.4, lowerRise: 3.4, deck: true, over: 0.3 }
    },
    {
      of: { rect: [-24.2,-8.2,32,12.9,30.8] },
      h: 9.6,
      floors: [4.6,5],
      slot: 'wall2',
      face: {
        style: 'gothic',
        bay: 5.2,
        n: 5,
        w: 2.3,
        h: 0.74,
        lights: [2,3],
        sillAt: 0.12,
        rows: { "0": { none: true, n: 0 } }
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 1 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 30.8, pitch: 46, verge: 'coped', maxGable: 16 }
    },
    {
      of: { rect: [-34.2,-14.6,5.6,17.6,30.8] },
      h: 9.4,
      floors: [2.4,7],
      slot: 'wall2',
      face: { style: 'gothic', bay: 99, n: 1, w: 4, h: 0.82, lights: [4,4], sillAt: 0.08, rows: { "0": { none: true, n: 0 } } },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [27.2,14.9,6.5,6.5,-29.7] },
      h: 13,
      floors: [4.4,4.6,4],
      face: {
        bay: 99,
        n: 1,
        w: 1.8,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        rows: { "0": { none: true, n: 0 }, "1": { head: 'round' } }
      },
      courses: true,
      quoins: true,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 5.4, top: 4.6, over: 0.5, slot: 'roof2', color: '70767c' }
    },
    {
      of: { rect: [12.8,3.8,6.4,6.4,-43] },
      h: 12.4,
      floors: [4.4,4.6,3.4],
      face: { bay: 99, n: 1, w: 1.6, h: 0.56, lights: [3,3], surround: 'flat' },
      courses: true,
      quoins: true,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 5.2, over: 0.5, slot: 'roof2', color: '70767c' }
    },
    {
      of: { rect: [26.4,-3.5,5.6,5.8,-10.5] },
      h: 12.4,
      floors: [4.4,4.6,3.4],
      face: { bay: 99, n: 1, w: 1.6, h: 0.56, lights: [3,3], surround: 'flat' },
      courses: true,
      quoins: true,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 5.2, over: 0.5, slot: 'roof2', color: '70767c' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [3,4],
      depth: 2.4,
      h: 3.8,
      bay: 2,
      r: 0.26,
      order: 'square',
      color: 'dccaa4',
      flat: true,
      roofColor: 'dccaa4'
    },
    {
      t: 'dome',
      at: [21,5.6],
      y: 11.4,
      r: 4.4,
      drum: 0.8,
      rise: 1.6,
      shape: 'saucer',
      wins: 0,
      dome: '9fb0b4',
      finial: false,
      ribs: 12
    },
    { t: 'door', mass: 3, edge: 0, w: 1.8, h: 3.4, head: 'round', steps: 4 },
    { t: 'door', mass: 3, edge: 2, w: 1.8, h: 3.4, head: 'round', steps: 4 },
    { t: 'buttresses', mass: 1, edges: [0,2], n: 5, w: 0.9, d: 1.3, h: 7.6 },
    {
      t: 'chimneys',
      at: [[20.4,17.4,15.6,2.4,1.2,30.8],[34.6,9.6,15.6,2.4,1.2,90],[36,-12,14,2.2,1.1,90],[3.4,6.6,14,2.2,1.1,30.8]],
      pots: 0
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
