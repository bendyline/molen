// Pertevniyal Valide Sultan Mosque: Pertevniyal Valide Sultan Mosque in Aksaray (1871): a tall pale stone prayer hall under one lead dome on a windowed drum, with arched gables on its sides, slim corner turrets, two thin minarets and a two-storey front wing with many pointed windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pertevniyal_valide_sultan_mosque',
  title: 'Pertevniyal Valide Sultan Mosque',
  anchor: [28.9529127,41.010018],
  heading: 47,
  description: 'Pertevniyal Valide Sultan Mosque in Aksaray (1871): a tall pale stone prayer hall under one lead dome on a windowed drum, with arched gables on its sides, slim corner turrets, two thin minarets and a two-storey front wing with many pointed windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd9d2c2', trim: 'e8e2d4', roof: '79818a', base: 'b8b0a0', glass: '39434e', door: '6a5438' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [-7.8,0.4,13,32.5,0] },
      h: 10.4,
      floors: [5.4,4.6],
      face: { style: 'islamic', bay: 3.2, w: 1.5, h: 0.6, sillAt: 0.2, frame: 'e8e2d4', surround: 'arch', trim: 'e8e2d4' },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, coping: 'e8e2d4' }
    },
    {
      of: { rect: [6.4,0.2,15.4,16.8,0] },
      h: 17,
      floors: [8,8],
      face: { style: 'islamic', bay: 3.6, w: 1.5, h: 0.6, sillAt: 0.2, frame: 'e8e2d4', surround: 'arch', trim: 'e8e2d4' },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 5, w: 0.7, d: 0.25 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [6.4,0.2,12.6,12.6,0] },
      y: 17,
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, shape: 'arch', h: 4.2, thick: 0.6, finial: 'spire', near: 1 },
    { t: 'front', mass: 1, edge: 1, shape: 'arch', h: 4.2, thick: 0.6, finial: 'spire', near: 1 },
    { t: 'front', mass: 1, edge: 2, shape: 'arch', h: 4.2, thick: 0.6, finial: 'spire', near: 1 },
    { t: 'window', mass: 1, edge: 0, y: 14, w: 3.4, h: 4.6, head: 'round', lights: [4,4], frame: 'e8e2d4' },
    { t: 'window', mass: 1, edge: 1, y: 14, w: 3.4, h: 4.6, head: 'round', lights: [4,4], frame: 'e8e2d4' },
    { t: 'window', mass: 1, edge: 2, y: 14, w: 3.4, h: 4.6, head: 'round', lights: [4,4], frame: 'e8e2d4' },
    {
      t: 'dome',
      at: [6.4,0.2],
      y: 19.6,
      r: 6.1,
      n: 'round',
      drum: 3.6,
      wins: 16,
      rise: 5,
      ribs: 16,
      finial: 'crescent',
      finialH: 2.2,
      dome: '79818a'
    },
    {
      t: 'tower',
      at: [-0.9,-7.8],
      r: 1.25,
      n: 8,
      y: 17,
      h: 3.4,
      belfry: { n: 1, w: 0.55, h: 0.6, head: 'pointed' },
      top: 'onion',
      topH: 2.2,
      topColor: '79818a',
      finial: 'spire',
      near: 1
    },
    {
      t: 'tower',
      at: [-0.9,8.2],
      r: 1.25,
      n: 8,
      y: 17,
      h: 3.4,
      belfry: { n: 1, w: 0.55, h: 0.6, head: 'pointed' },
      top: 'onion',
      topH: 2.2,
      topColor: '79818a',
      finial: 'spire',
      near: 1
    },
    {
      t: 'tower',
      at: [13.7,-7.8],
      r: 1.25,
      n: 8,
      y: 17,
      h: 3.4,
      belfry: { n: 1, w: 0.55, h: 0.6, head: 'pointed' },
      top: 'onion',
      topH: 2.2,
      topColor: '79818a',
      finial: 'spire',
      near: 1
    },
    {
      t: 'tower',
      at: [13.7,8.2],
      r: 1.25,
      n: 8,
      y: 17,
      h: 3.4,
      belfry: { n: 1, w: 0.55, h: 0.6, head: 'pointed' },
      top: 'onion',
      topH: 2.2,
      topColor: '79818a',
      finial: 'spire',
      near: 1
    },
    { t: 'minaret', at: [-2.6,-10.6], r: 1.15, h: 37, balconies: 2, top: 'cone', topColor: '79818a', color: 'e8e2d4' },
    { t: 'minaret', at: [-2.6,11.2], r: 1.15, h: 37, balconies: 2, top: 'cone', topColor: '79818a', color: 'e8e2d4' },
    { t: 'door', mass: 0, edge: 3, w: 3.2, h: 5, head: 'pointed', surround: 'e8e2d4' },
    { t: 'front', mass: 0, edge: 3, shape: 'ogee', h: 2.6, thick: 0.5 }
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
