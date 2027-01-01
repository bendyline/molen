// Okazaki Castle: The rebuilt keep of Okazaki Castle: white walls in stacked diminishing tiers with grey tiled roofs and triangular gables, a railed top floor, on a rough stone base, with an attached turret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'okazaki_castle',
  title: 'Okazaki Castle',
  anchor: [137.1588122,34.956326],
  heading: 0,
  description: 'The rebuilt keep of Okazaki Castle: white walls in stacked diminishing tiers with grey tiled roofs and triangular gables, a railed top floor, on a rough stone base, with an attached turret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[19.94,-12.33],[5.74,-12.57],[5.74,-10.12],[8.19,-10.12],[8.19,-3.27],[19.69,-3.03]]}],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: 'ecebe3', trim: 'd8d5ca', roof: '535b66', base: '8f877a', glass: '2e2c2a', gold: 'd0a640' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.8,0.2,17,18.4,0] },
      y: 5.2,
      h: 4.6,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 1, h: 0.4, sillAt: 0.34 },
      cornice: 'eaves',
      corniceColor: 'ecebe3',
      roof: { type: 'hip', pitch: 27, over: 1.5, top: 1.5 }
    },
    {
      of: { rect: [-0.8,0.2,13.4,14.4,0] },
      y: 10.6,
      h: 3.9,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 1, h: 0.4, sillAt: 0.34 },
      cornice: 'eaves',
      corniceColor: 'ecebe3',
      roof: { type: 'hip', pitch: 27, over: 1.5, top: 1.4 }
    },
    {
      of: { rect: [-0.8,0.2,10,10.8,0] },
      y: 15.5,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 1, h: 0.4, sillAt: 0.34 },
      cornice: 'eaves',
      corniceColor: 'ecebe3',
      roof: { type: 'hip', pitch: 27, over: 1.5, top: 1.3 }
    },
    {
      of: { rect: [-0.8,0.2,7.2,7.8,0] },
      y: 19.6,
      h: 3.2,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 1, h: 0.4, sillAt: 0.34 },
      cornice: 'eaves',
      corniceColor: 'ecebe3',
      roof: { type: 'irimoya', rise: 3.2, over: 1.6, lift: 0.5, gablet: 0.55, gableColor: 'ecebe3' }
    },
    {
      of: 'plan',
      y: 2.5,
      h: 4.8,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 1, h: 0.4, sillAt: 0.34 },
      cornice: 'eaves',
      roof: { type: 'irimoya', rise: 2.6, over: 1, gableColor: 'ecebe3' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-0.8,0.2,20,21.6,0] }, h: 5.2, inset: 1.4, slot: 'base' },
    { t: 'prism', of: 'plan', h: 2.5, inset: 0.4, slot: 'base' },
    { t: 'gable', mass: 0, edge: 0, w: 9, h: 0.2, rise: 3.2, out: 0.6 },
    { t: 'gable', mass: 0, edge: 2, w: 9, h: 0.2, rise: 3.2, out: 0.6 },
    { t: 'gable', mass: 1, edge: 1, w: 7, h: 0.2, rise: 2.6, out: 0.6 },
    { t: 'gable', mass: 1, edge: 3, w: 7, h: 0.2, rise: 2.6, out: 0.6 },
    { t: 'gable', mass: 2, edge: 0, w: 5, h: 0.2, rise: 2, out: 0.6 },
    { t: 'gable', mass: 2, edge: 2, w: 5, h: 0.2, rise: 2, out: 0.6 },
    { t: 'balcony', mass: 3, edge: 0, w: 7.6, depth: 0.8, y: 0.2, rail: 'iron', color: '3a2f2a' },
    { t: 'balcony', mass: 3, edge: 1, w: 8.2, depth: 0.8, y: 0.2, rail: 'iron', color: '3a2f2a' },
    { t: 'balcony', mass: 3, edge: 2, w: 7.6, depth: 0.8, y: 0.2, rail: 'iron', color: '3a2f2a' },
    { t: 'balcony', mass: 3, edge: 3, w: 8.2, depth: 0.8, y: 0.2, rail: 'iron', color: '3a2f2a' },
    { t: 'box', at: [-3.2,23.4,0.2], size: [0.3,1.1,0.3], color: 'd0a640', deg: 0, slot: 'trim' },
    { t: 'box', at: [1.6,23.4,0.2], size: [0.3,1.1,0.3], color: 'd0a640', deg: 0, slot: 'trim' }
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
