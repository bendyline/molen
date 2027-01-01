// Hoover Tower: Stanford tower with tall cream shaft, stepped terraces, open colonnade at the crown and a red domed roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hoover_tower',
  title: 'Hoover Tower',
  anchor: [-122.16698869,37.42761797],
  heading: 14,
  description: 'Stanford tower with tall cream shaft, stepped terraces, open colonnade at the crown and a red domed roof.',
  estimates: ["Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-19.39,18.66],[18.1,19.08],[18.42,-17.9],[-19.08,-18.33]] },
    { ring: [[12.12,12.75],[12.72,-12.32],[-12.3,-12.68],[-12.95,12.16]] },
    { ring: [[9.36,9.53],[9.67,-8.87],[-8.97,-9.11],[-9.27,9.29]] },
    {
      ring: [[6.73,-8.87],[6.92,-19.92],[4.96,-19.92],[4.96,-22.85],[-4.87,-23.09],[-4.94,-20.38],[-6.89,-20.39],[-7.01,-9.11]]
    }
  ]
};

const design = {
  front: 5,
  deg: -1,
  tone: { wall: 'cdbb98', trim: 'dccdae', roof: 'a4523b', base: 'b09c7c', glass: '3a4249', metal: '6b5548' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'part:0',
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.7 },
      base: { h: 1.6 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    { of: 'part:1', h: 14.3, floors: 3, face: 'blank', cornice: 'simple', roof: { type: 'flat', parapet: 0.8 } },
    {
      of: 'part:2',
      h: 62,
      floors: [14.3,3.98,3.98,3.98,3.98,3.98,3.98,3.98,3.98,3.98,3.98,3.98,3.98],
      face: { bay: 3.1, w: 1.05, h: 0.62, lights: [1,2], surround: 'none', sill: false, edge: 2.6 },
      pilasters: { bay: 3.1, w: 0.75, d: 0.3, slot: 'wall', color: 'wall', caps: false, y: 14.6, under: 1.4 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'part:3',
      h: 18.5,
      floors: 1,
      face: { style: 'arched', bay: 14, w: 4.2, h: 0.62, lights: [4,6] },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-7.6,-7.6],
      w: 3.1,
      h: 67.5,
      stages: [14,3],
      belfry: { n: 1, w: 0.9, h: 0.6, surround: 'none' },
      faces: { "0": null },
      shrink: 0.94,
      top: 'pyramid',
      topH: 3.2,
      topColor: 'cdbb98',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [7.6,-7.6],
      w: 3.1,
      h: 67.5,
      stages: [14,3],
      belfry: { n: 1, w: 0.9, h: 0.6, surround: 'none' },
      faces: { "0": null },
      shrink: 0.94,
      top: 'pyramid',
      topH: 3.2,
      topColor: 'cdbb98',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-7.6,7.6],
      w: 3.1,
      h: 67.5,
      stages: [14,3],
      belfry: { n: 1, w: 0.9, h: 0.6, surround: 'none' },
      faces: { "0": null },
      shrink: 0.94,
      top: 'pyramid',
      topH: 3.2,
      topColor: 'cdbb98',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [7.6,7.6],
      w: 3.1,
      h: 67.5,
      stages: [14,3],
      belfry: { n: 1, w: 0.9, h: 0.6, surround: 'none' },
      faces: { "0": null },
      shrink: 0.94,
      top: 'pyramid',
      topH: 3.2,
      topColor: 'cdbb98',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'cupola',
      at: [0,0],
      y: 62,
      r: 7.1,
      n: 8,
      drum: 13,
      wins: 8,
      rise: 0.1,
      shape: 'saucer',
      finial: false,
      color: 'cdbb98',
      roofSlot: 'trim'
    },
    {
      t: 'cupola',
      at: [0,0],
      y: 75,
      r: 5.9,
      n: 8,
      drum: 3.2,
      wins: 8,
      rise: 5.4,
      ribs: 8,
      ribColor: '8d4634',
      lantern: 2.6,
      lanternR: 0.8,
      finial: 'spire',
      finialH: 2.4
    },
    { t: 'portal', mass: 3, edge: 0, w: 8, h: 13, d: 1, doorW: 3.4, doorH: 8 }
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
