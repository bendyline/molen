// Sea War Museum Jutland: The Sea War Museum Jutland in Thyboron: a big pale grey panelled hall with a dark gable roof, a round white emblem and the museum name, beside red boarded buildings with black roofs and an old anchor on the sand.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sea_war_museum_jutland',
  title: 'Sea War Museum Jutland',
  anchor: [8.21568794,56.7066],
  heading: -79.38,
  description: 'The Sea War Museum Jutland in Thyboron: a big pale grey panelled hall with a dark gable roof, a round white emblem and the museum name, beside red boarded buildings with black roofs and an old anchor on the sand.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8e4238', wall2: 'b9bab6', trim: 'eceae4', base: '6c665e', roof: '34363a', glass: '2c343c', door: '3a2a26' },
  mat: { wall: 'wood_vertical', wall2: 'concrete_panel', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-23,21.9],[-11.3,21.9],[-11.3,-9],[-23,-9]] },
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 7, w: 1, h: 0.2, sillAt: 0.3 },
      faces: { "0": 'blank' },
      base: { h: 0.3, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.3 }
    },
    {
      of: { ring: [[-11.3,-4],[14.6,-4],[14.6,-21.8],[-11.3,-21.8]] },
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.3, sillAt: 0.34, trim: 'eceae4', frame: 'eceae4' },
      base: { h: 0.3, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.35 }
    },
    {
      of: { ring: [[14.6,7.5],[22.2,7.5],[22.2,-10.4],[14.6,-10.4]] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.3, sillAt: 0.34, trim: 'eceae4', frame: 'eceae4' },
      base: { h: 0.3, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.35 }
    },
    {
      of: { ring: [[-22.6,-9],[-11.3,-9],[-11.3,-22],[-22.6,-22]] },
      h: 5.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.3, sillAt: 0.34, trim: 'eceae4', frame: 'eceae4' },
      base: { h: 0.3, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.35 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: 'eceae4', at: [[-17.15,7.75,22.05,2.1,2.1,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'b39a58', at: [[-17.15,8.25,22.14,1.1,1.1,0.06,0]] },
    { t: 'boxes', slot: 'trim', color: '55585c', at: [[-17.15,6.1,22.03,9.8,1.2,0.06,0]] },
    { t: 'door', mass: 2, edge: 0, w: 1.6, h: 2.5 },
    { t: 'gable', mass: 1, edge: 0, u: 0.7, w: 5, h: 2.2, rise: 2 },
    {
      t: 'rods',
      color: '7a4a36',
      near: 1,
      lines: [
        [[-6,0.3,17],[-6,3.6,15.6],0.2],
        [[-7.8,0.3,17],[-4.2,0.3,17],0.2],
        [[-7.8,0.3,17],[-8.2,1.4,16.6],0.18],
        [[-4.2,0.3,17],[-3.8,1.4,16.6],0.18],
        [[-7,2.9,15.9],[-5,2.9,15.9],0.14]
      ]
    },
    {
      t: 'sign',
      at: [-17.15,22.12],
      deg: 0,
      y: 6.3,
      h: 0.75,
      text: 'SEA WAR MUSEUM',
      color: 'f8f8f4',
      w: 9.2,
      weight: 0.17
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
