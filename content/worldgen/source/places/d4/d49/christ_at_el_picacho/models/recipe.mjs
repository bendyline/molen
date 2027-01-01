// Christ at El Picacho: Cristo del Picacho above Tegucigalpa: a tall pale standing figure in a long pleated robe, arms lowered and open to the city, bearded head, on a tapering stone pedestal at the top of the hill.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'christ_at_el_picacho',
  title: 'Christ at El Picacho',
  anchor: [-87.19784,14.11871797],
  heading: 25,
  description: 'Cristo del Picacho above Tegucigalpa: a tall pale standing figure in a long pleated robe, arms lowered and open to the city, bearded head, on a tapering stone pedestal at the top of the hill.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'aaa08c', trim: 'd9cfb4', roof: 'b9ae97', base: '8d8270', door: '4a3a2a' },
  mat: { wall: 'stone_drywall', trim: 'plaster_lime', roof: 'stone_ashlar', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,12,12,0] },
      h: 1.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    { of: { rect: [0,0,8.6,8.6,0] }, y: 1.2, h: 2, floors: 1, face: 'blank', cornice: 'simple', roof: { type: 'flat' } }
  ],
  parts: [
    {
      t: 'prism',
      of: { rect: [0,0,7,7,0] },
      y: 3.2,
      h: 6.4,
      inset: 0.8,
      slot: 'wall',
      top: 'b9ae97',
      band: 0.5,
      bandColor: 'c9bfa8'
    },
    { t: 'box', at: [0,9.6,0], size: [6,0.5,6], color: 'c9bfa8', slot: 'trim' },
    { t: 'door', mass: 1, edge: 0, w: 1.2, h: 1.8, head: 'round' },
    {
      t: 'sculpt',
      at: [0,0],
      y: 9.95,
      h: 19.9,
      tall: 19.9,
      shapes: [
        { skirt: [0,0], y: [0,10.5], low: [3.35,2.05], top: [2.45,1.45], folds: 14, depth: 0.07, k: 0.3 },
        { ball: [0,10.6,0], r: [2.45,2.6,1.5], k: 0.6 },
        { ball: [0,13.2,0], r: [2.5,2.2,1.55], k: 0.6 },
        { limb: [[-2,14.4,-0.1,1.05],[2,14.4,-0.1,1.05]], k: 0.6 },
        { limb: [[0,14.8,0,0.75],[0,16.6,0.1,0.7]], k: 0.3 },
        { ball: [0,17.9,0.2], r: [1.12,1.55,1.2], k: 0.2 },
        { ball: [0,18.7,-0.15], r: [1.35,1.25,1.35], k: 0.15 },
        { limb: [[1,18.6,-0.1,0.6],[1.35,16.8,-0.15,0.62],[1.55,15.1,0.1,0.45]], mirror: true, k: 0.15 },
        { limb: [[0,16.9,1.05,0.62],[0,15.6,1.2,0.3]], k: 0.15 },
        { limb: [[0,18.55,1.2,0.16],[0,17.65,1.55,0.25]], k: 0.1 },
        { limb: [[-0.85,18.65,1.05,0.24],[0.85,18.65,1.05,0.24]], k: 0.15 },
        { ball: [0.45,18.25,1.33], r: [0.3,0.17,0.25], mirror: true, cut: true, k: 0.1 },
        { limb: [[2.3,14.3,0,1.05],[3.55,11.6,0.3,0.85],[4.6,9.7,1.8,0.45]], mirror: true, k: 0.3 },
        { limb: [[2.9,12.6,0,0.7],[3.4,9.6,0.1,0.75],[3.5,8,0.2,0.3]], mirror: true, k: 0.7 },
        { box: [4.85,9.15,2.1], size: [0.85,1.25,0.4], round: 0.18, turn: [0,-25,28], mirror: true, k: 0.15 },
        { limb: [[-2.6,14.9,-0.5,0.75],[0,15.1,-0.9,0.8],[2.6,14.9,-0.5,0.75]], k: 0.5 },
        { limb: [[1.7,15.1,0.7,0.3],[1.25,12,1.5,0.28],[1.7,7,1.7,0.28],[2.3,0.6,1.75,0.28]], mirror: true, k: 0.2 },
        { skirt: [0,-0.55], y: [0.3,14.6], low: [3.6,1.7], top: [2.4,1.2], folds: 9, depth: 0.09, k: 0.4 },
        { limb: [[-2.3,10.9,0.9,0.2],[0,10.2,1.7,0.24],[2.3,10.9,0.9,0.2]], k: 0.25 }
      ],
      color: 'd5ccb4',
      detail: 3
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
