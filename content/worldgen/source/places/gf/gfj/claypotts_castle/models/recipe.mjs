// Claypotts Castle: Claypotts Castle in Dundee: a late 16th-century Z-plan tower house of brown-grey rubble, with round towers at two opposite corners that carry square, crow-stepped garret chambers corbelled out over them, tall chimneys and small windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'claypotts_castle',
  title: 'Claypotts Castle',
  anchor: [-2.8899512,56.4764608],
  heading: 0,
  description: 'Claypotts Castle in Dundee: a late 16th-century Z-plan tower house of brown-grey rubble, with round towers at two opposite corners that carry square, crow-stepped garret chambers corbelled out over them, tall chimneys and small windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '82735f', base: '6e6252', trim: '9a8a72', roof: '625f57', glass: '23282b', door: '3a2a1e' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-5.6,-2.9],[-2,-4.6],[4.4,-2],[6.6,2.8],[2.8,5.2],[-3,3.8]] },
      h: 10.6,
      floors: 3,
      face: { style: 'mill', bay: 3.6, w: 0.75, h: 0.42, surround: 'lintel', lights: [2,3], trim: '9a8a72', frame: '4a3f34' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.2, verge: 'stepped' }
    },
    {
      of: { circle: [0.8,-6.7,3.2,16] },
      h: 11.2,
      floors: 3,
      face: { style: 'mill', bay: 4.6, w: 0.6, h: 0.42, surround: 'lintel', lights: [2,3], trim: '9a8a72', frame: '4a3f34' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-3.2,7,2.9,16] },
      h: 11.2,
      floors: 3,
      face: { style: 'mill', bay: 4.6, w: 0.6, h: 0.42, surround: 'lintel', lights: [2,3], trim: '9a8a72', frame: '4a3f34' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [1.2,6.9,2.3,16] },
      h: 11.2,
      floors: 3,
      face: { style: 'mill', bay: 4.6, w: 0.6, h: 0.42, surround: 'lintel', lights: [2,3], trim: '9a8a72', frame: '4a3f34' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'cone', rise: 2.4 }
    },
    {
      of: { rect: [0.8,-6.9,6.5,6.2,0] },
      y: 11.2,
      h: 2.8,
      floors: 1,
      face: { style: 'mill', bay: 3.4, w: 0.6, h: 0.35, surround: 'lintel', lights: [2,3], trim: '9a8a72', frame: '4a3f34' },
      base: false,
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'gable', pitch: 47, over: 0.1, verge: 'stepped' }
    },
    {
      of: { rect: [-3.6,7.1,5.6,5.8,0] },
      y: 11.22,
      h: 2.8,
      floors: 1,
      face: { style: 'mill', bay: 3.4, w: 0.6, h: 0.35, surround: 'lintel', lights: [2,3], trim: '9a8a72', frame: '4a3f34' },
      base: false,
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'gable', pitch: 47, over: 0.1, verge: 'stepped' }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[-3.6,-2.4,17,1.5,0.9,-68],[4.4,1.6,17.2,1.6,0.9,-68],[-0.8,4.6,16.4,1.2,0.9,0],[0.8,-9.4,17.6,1.4,0.8,0]]
    },
    { t: 'door', mass: 0, edge: 3, u: 0.3, w: 1, h: 1.9 }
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
