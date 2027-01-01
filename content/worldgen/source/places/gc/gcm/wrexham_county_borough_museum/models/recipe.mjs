// Wrexham County Borough Museum: Victorian militia barracks turned museum: buff sandstone with steep slate roofs and gables, an octagonal corner turret with a lead spire and a glazed lobby across the front court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wrexham_county_borough_museum',
  title: 'Wrexham County Borough Museum',
  anchor: [-2.99816122,53.04701925],
  heading: -59.349,
  description: 'Victorian militia barracks turned museum: buff sandstone with steep slate roofs and gables, an octagonal corner turret with a lead spire and a glazed lobby across the front court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 14,
  ground: false,
  tone: { wall: 'b59a72', trim: 'cfbd98', roof: '535962', base: '8a775a', glass: '2f3e44', door: 'd8d4c8' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [8.5,0.5,11,25,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.8, w: 1.7 },
      faces: { "1": { style: 'tudor', bay: 4.2, w: 1.7, rows: { "0": 'blank' } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [13.45,11.5,10.9,9,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.5 },
      y: 0.02,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [13.4,-11,10.8,9,0] },
      h: 7,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.5 },
      y: 0.02,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-7.8,-2,21.6,20.2,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'tudor', bay: 4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [0.5,-12.9,15,5.8,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0 }
    },
    {
      of: { rect: [0.5,10.5,15,5,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0 }
    },
    {
      of: { rect: [16.3,0.25,4.6,13.5,0] },
      h: 3.7,
      floors: 1,
      face: { style: 'curtain', bay: 1.7, glass: '2f3e44', frame: '55585a' },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [17.6,13.6,2.4,8,22.5] },
      h: 11.4,
      floors: 3,
      face: { style: 'lancet', n: 1, w: 0.6 },
      y: 0.02,
      cornice: 'corbel',
      courses: [2],
      roof: { type: 'cone', rise: 6, finial: 'spire', over: 0.3, color: '676e78' }
    },
    {
      of: { circle: [-9,-15.6,1.9,12,0] },
      h: 9,
      floors: 3,
      face: { style: 'slits', n: 1, w: 0.3 },
      y: 0.02,
      cornice: 'corbel',
      roof: { type: 'cone', rise: 3 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 1, u: 0.5, w: 5, h: 2.2, rise: 2.4, out: 0.15, window: true },
    { t: 'bay', mass: 0, edge: 1, u: 0.5, w: 3, depth: 1, y: 4, h: 3, shape: 'cant', floors: 1, roof: 'hip' },
    { t: 'door', mass: 6, edge: 1, w: 2.4, h: 2.9, color: '2f3e44' },
    { t: 'door', mass: 7, edge: 2, w: 1.2, h: 2.5, head: 'pointed' },
    { t: 'wall', path: [[22,-15],[22,6]], thick: 0.5, h: 1.2 },
    {
      t: 'chimneys',
      at: [[8.5,-9,14.5,1.6,0.9,0],[8.5,3,15,1,1.6,0],[16,-11,14,0.9,1.8,0],[-10,-2,13,1.6,0.9,0]],
      color: 'b59a72',
      pots: 3
    },
    { t: 'flag', at: [21,0,3], h: 11, color: 'b8323a' }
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
