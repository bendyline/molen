// Menard Art Museum: The Menard Art Museum in Komaki: a low building of grey squared stone whose front steps back around the entrance, sheltered by a thin flat roof on slender dark red steel posts, with a stone attic band above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'menard_art_museum',
  title: 'Menard Art Museum',
  anchor: [136.91978349,35.28889551],
  heading: 19.654,
  description: 'The Menard Art Museum in Komaki: a low building of grey squared stone whose front steps back around the entrance, sheltered by a thin flat roof on slender dark red steel posts, with a stone attic band above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b4ac9c', trim: 'cbc4b4', roof: '6e6c68', base: '8d877c', glass: '2a343c', door: '262a2e' },
  mat: { wall: 'stone_ashlar', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-22.1,17.3],[-12,17.3],[-7,13.4],[7,13.4],[12,17.2],[22.6,16.9],[22.2,-17.4],[-22.3,-16.8]] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.4 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1 }
    },
    {
      of: { ring: [[-21.3,16.5],[-12.3,16.5],[-7.3,12.6],[7.3,12.6],[12.3,16.4],[21.8,16.1],[21.4,-16.6],[-21.5,-16]] },
      y: 4.95,
      h: 0.75,
      floors: 1,
      face: 'blank',
      color: 'cbc4b4',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, coping: 'd8d2c4' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      color: '55524e',
      slot: 'trim',
      at: [[-17,4.45,18.2,11,0.3,2.6],[17.2,4.45,18.1,11.6,0.3,2.6],[0,4.45,15.4,15.4,0.3,5.2],[-9.4,4.45,16.6,4.4,0.3,2.8],[9.4,4.45,16.6,4.4,0.3,2.8]]
    },
    { t: 'box', at: [-21,0,19.2], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'box', at: [-16.5,0,19.2], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'box', at: [-12,0,19.2], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'box', at: [-7.4,0,17.6], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'box', at: [-2.6,0,17.6], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'box', at: [2.6,0,17.6], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'box', at: [7.4,0,17.6], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'box', at: [12,0,19.1], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'box', at: [16.8,0,19.1], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'box', at: [21.4,0,19], size: [0.28,4.5,0.28], deg: 0, color: '6e3a34' },
    { t: 'door', mass: 0, edge: 2, w: 2.8, h: 3.2, color: '262a2e' },
    { t: 'window', mass: 0, edge: 0, u: 0.5, y: 0.5, w: 1.4, h: 3, head: 'round' },
    { t: 'window', mass: 0, edge: 4, u: 0.5, y: 0.5, w: 1.4, h: 3, head: 'round' },
    {
      t: 'boxes',
      color: '5c7a38',
      slot: 'base',
      at: [[-9,0,24,9,0.8,2.4],[9,0,24,9,0.8,2.4],[-4,0,28,2,0.7,6],[4,0,28,2,0.7,6]]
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
