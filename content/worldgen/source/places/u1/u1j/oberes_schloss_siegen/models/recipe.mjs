// Oberes Schloss (Siegen): Hilltop castle of Siegen: tawny rubble stone lower walls, slate-hung upper storeys and steep slate roofs, with a slate-capped tower and lantern and a gatehouse with an arched passage.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oberes_schloss_siegen',
  title: 'Oberes Schloss (Siegen)',
  anchor: [8.0300854,50.8756731],
  heading: 344,
  description: 'Hilltop castle of Siegen: tawny rubble stone lower walls, slate-hung upper storeys and steep slate roofs, with a slate-capped tower and lantern and a gatehouse with an arched passage.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[29.56,9.82],[29.05,4.77],[17.63,5.62],[18.09,10.85]] },
    { ring: [[-20.02,6.38],[-16.22,10.21],[-11.87,4.61],[-15.12,-0.45]] }
  ],
  parts: [],
  ground: {
    x: -24.7,
    z: -16,
    step: 6,
    nx: 11,
    h: [-2.1,-2.1,-2,-2,-2.1,-2.1,-2.1,-2.2,-2.3,-2.6,-3,-1.3,-1.2,-1.2,-1.2,-1.2,-1.3,-1.4,-1.5,-1.7,-2,-2.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.5,-0.7,-0.9,-1.2,-1.5,-2,0.4,0.4,0.4,0.4,0.2,0.1,-0.1,-0.3,-0.7,-1,-1.5,1.2,1.1,1.1,1,0.9,0.7,0.5,0.2,-0.3,-0.7,-1.2,1.8,1.8,1.8,1.6,1.4,1.1,0.8,0.5,0,-0.4,-1,2.4,2.4,2.3,2.1,1.8,1.5,1.2,0.7,0.3,-0.3,-0.8]
  }
};

const design = {
  tone: { wall: 'a89470', wall2: '626a76', roof: '4f5662', trim: 'cfc6b2', base: '8a785c', glass: '2e3740', door: '43301f' },
  mat: { wall: 'stone_drywall', wall2: 'slate', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-6,0,23,9.4,0] },
      h: 7,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, surround: 'flat', frame: 'eeeae0', trim: 'd8d2c4' },
      base: { h: 0.8, out: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-6,0,23,9.4,0] },
      y: 7,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, surround: 'flat', frame: 'eeeae0', trim: 'd8d2c4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 52, over: 0.4 }
    },
    {
      of: { ring: [[-18.2,-6.8],[-7.8,-11.5],[-3.6,-2],[-12,4.4]] },
      h: 7.2,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, surround: 'flat', frame: 'eeeae0', trim: 'd8d2c4' },
      base: { h: 0.8, out: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-18.2,-6.8],[-7.8,-11.5],[-3.6,-2],[-12,4.4]] },
      y: 7.2,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, surround: 'flat', frame: 'eeeae0', trim: 'd8d2c4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 50, over: 0.4 }
    },
    {
      of: { rect: [10.6,3.4,9.8,16,0] },
      h: 9.4,
      floors: 3,
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, surround: 'flat', frame: 'eeeae0', trim: 'd8d2c4' },
      base: { h: 0.8, out: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [10.6,3.4,9.8,16,0] },
      y: 9.4,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, surround: 'flat', frame: 'eeeae0', trim: 'd8d2c4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 52, over: 0.4 }
    },
    {
      of: 'plan',
      h: 5,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, surround: 'flat', frame: 'eeeae0', trim: 'd8d2c4' },
      base: { h: 0.8, out: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 5,
      h: 5.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, surround: 'flat', frame: 'eeeae0', trim: 'd8d2c4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 48, over: 0.4 }
    },
    { of: 'plan:1', h: 5, floors: 1, face: 'cottage', roof: { type: 'gable', pitch: 48 } }
  ],
  parts: [
    {
      t: 'tower',
      at: [3,-4.6],
      n: 8,
      w: 6,
      h: 17,
      stages: [2,1.2,1],
      shrink: 1,
      belfry: false,
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, surround: 'flat', frame: 'eeeae0', trim: 'd8d2c4' },
      top: 'none',
      y: 0.02
    },
    { t: 'turned', at: [3,-4.6], slot: 'roof', n: 8, layers: [[17,3.6],[18,3.4],[19.6,2.8],[21,1.6],[21.6,1.1]] },
    {
      t: 'cupola',
      at: [3,-4.6],
      y: 21.4,
      r: 1.1,
      n: 8,
      drum: 1.8,
      rise: 1.8,
      shape: 'onion',
      columns: 8,
      color: 'e4ddcc',
      dome: '454c58'
    },
    { t: 'finial', at: [3,25,-4.6], h: 3, style: 'spire' },
    {
      t: 'turret',
      at: [15.4,11],
      w: 2.8,
      y: 4,
      corbel: true,
      h: 13,
      top: 'cone',
      topH: 4.2,
      topColor: '4f5662',
      finial: 'spire'
    },
    { t: 'door', mass: 6, edge: 0, w: 3.2, h: 4, head: 'round' },
    { t: 'dormers', mass: 1, edge: 0, n: 4, w: 1.2, h: 1.2, in: 0.9, roof: 'gable' },
    { t: 'dormers', mass: 1, edge: 2, n: 4, w: 1.2, h: 1.2, in: 0.9, roof: 'gable' },
    { t: 'chimneys', at: [[-9,0,17.5,0.9,0.9],[10.6,8,20,0.9,0.9],[-12,-4,16.5,0.9,0.9]] }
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
