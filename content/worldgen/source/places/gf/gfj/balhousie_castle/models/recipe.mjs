// Balhousie Castle: Scottish Baronial house of grey-pink stone, home of the Black Watch museum: crow-stepped gables, conical-capped turrets and a round stair tower in the angle of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'balhousie_castle',
  title: 'Balhousie Castle',
  anchor: [-3.43685232,56.40339537],
  heading: -16.26,
  description: 'Scottish Baronial house of grey-pink stone, home of the Black Watch museum: crow-stepped gables, conical-capped turrets and a round stair tower in the angle of the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'a58c7e', trim: 'c2ab9a', roof: '5d646d', base: '8a7568', glass: '2f373f', door: '7c3028' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [5.7,-1.95,32.6,13.9,0] },
      h: 9.6,
      floors: 3,
      face: { style: 'victorian', bay: 3.3, w: 1.05, h: 0.55, head: 'flat' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'stepped', maxGable: 18 }
    },
    {
      of: { rect: [18.1,3.5,7.8,24.8,0] },
      h: 9.6,
      floors: 3,
      face: { style: 'victorian', bay: 3.2, w: 1.1, head: 'flat' },
      y: 0.02,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 47, dir: 90, verge: 'stepped' }
    },
    {
      of: { rect: [-6.95,5.9,7.9,23.8,0] },
      h: 9.2,
      floors: 3,
      face: { style: 'victorian', bay: 3.2, w: 1.1, head: 'flat' },
      y: 0.02,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 47, dir: 90, verge: 'stepped' }
    },
    {
      of: { rect: [-16,-0.95,12,10.1,0] },
      h: 6,
      floors: 2,
      face: { style: 'victorian', bay: 3, head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, verge: 'stepped' }
    },
    {
      of: { rect: [-6.5,-13.15,7.4,10.3,0] },
      h: 6.5,
      floors: 2,
      face: { style: 'victorian', bay: 3, head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'stepped' }
    },
    {
      of: { circle: [-2.2,6,2.6,16,0] },
      h: 13.4,
      floors: 4,
      face: { style: 'victorian', n: 1, w: 0.75, h: 0.5, head: 'flat' },
      y: 0.02,
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.6, finial: 'spire', over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [14.2,15.9],
      r: 1.25,
      n: 'round',
      y: 6.4,
      h: 5,
      stages: [1],
      belfry: false,
      top: 'cone',
      topH: 2.8
    },
    { t: 'tower', at: [22,15.9], r: 1.25, n: 'round', y: 6.4, h: 5, stages: [1], belfry: false, top: 'cone', topH: 2.8 },
    {
      t: 'tower',
      at: [-10.9,17.8],
      r: 1.25,
      n: 'round',
      y: 6.4,
      h: 5,
      stages: [1],
      belfry: false,
      top: 'cone',
      topH: 2.8
    },
    { t: 'tower', at: [22,-8.9], r: 1.25, n: 'round', y: 6.4, h: 5, stages: [1], belfry: false, top: 'cone', topH: 2.8 },
    { t: 'turned', at: [14.2,15.9], n: 12, slot: 'trim', color: 'b09786', layers: [[4.7,0.15],[5.4,0.75],[6.4,1.35]] },
    { t: 'turned', at: [22,15.9], n: 12, slot: 'trim', color: 'b09786', layers: [[4.7,0.15],[5.4,0.75],[6.4,1.35]] },
    { t: 'turned', at: [-10.9,17.8], n: 12, slot: 'trim', color: 'b09786', layers: [[4.7,0.15],[5.4,0.75],[6.4,1.35]] },
    { t: 'turned', at: [22,-8.9], n: 12, slot: 'trim', color: 'b09786', layers: [[4.7,0.15],[5.4,0.75],[6.4,1.35]] },
    { t: 'door', mass: 0, edge: 2, u: 0.42, w: 1.5, h: 2.8, head: 'round', steps: 2 },
    { t: 'dormers', mass: 0, edge: 2, n: 3, w: 1.3, h: 1.5, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-9,-2,17.5,2,0.9,0],[6,-2,17.8,2.2,0.9,0],[18,3,17.2,0.9,2,0],[-7,10,16.5,0.9,1.8,0],[-19,-1,11.5,1.6,0.8,0],[13,-6,16.5,1.4,0.8,0]],
      color: 'a58c7e',
      pots: 3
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
