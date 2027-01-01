// Church of Saint John the Theologian, Kythnos: The church of Saint John the Theologian in Chora, Kythnos: a plain whitewashed church with a stepped parapet, a wooden door, a small arched bellcote and a low bench along the wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_saint_john_the_theologian_kythnos',
  title: 'Church of Saint John the Theologian, Kythnos',
  anchor: [24.43148464,37.41253564],
  heading: 116.56505118,
  description: 'The church of Saint John the Theologian in Chora, Kythnos: a plain whitewashed church with a stepped parapet, a wooden door, a small arched bellcote and a low bench along the wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.17,-5.09],[-4.63,-4.67],[-4.21,4.66],[1,4.45],[0.89,1.06],[4.28,0.96]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'eeeee9', trim: 'f6f6f2', roof: 'e0e0da', base: 'dcdcd5', glass: '333a40', door: '6a4026' },
  mat: { wall: 'plaster_lime', roof: 'plaster_lime', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: 'stepped', h: 1.7, w: 8.8, thick: 0.45 },
    { t: 'door', mass: 0, edge: 0, u: 0.42, y: 0.35, w: 1.35, h: 2.6, surround: 'flat' },
    { t: 'relief', mass: 0, edge: 0, u: 0.42, w: 0.6, y: 4.3, h: 0.55, d: 0.07, color: 'cfc6b4' },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'eeeee9',
      at: [[2.45,5.4,-4.55,0.42,2.3,0.55,-3],[3.75,5.4,-4.62,0.42,2.3,0.55,-3]]
    },
    {
      t: 'rods',
      color: 'f2f2ee',
      lines: [
        [[2.45,7.65,-4.58],[2.499478303867664,7.898744231037309,-4.58],0.21],
        [[2.499478303867664,7.898744231037309,-4.58],[2.640380592228744,8.109619407771255,-4.58],0.21],
        [[2.640380592228744,8.109619407771255,-4.58],[2.851255768962692,8.250521696132337,-4.58],0.21],
        [[2.851255768962692,8.250521696132337,-4.58],[3.1,8.3,-4.58],0.21],
        [[3.1,8.3,-4.58],[3.3487442310373083,8.250521696132337,-4.58],0.21],
        [[3.3487442310373083,8.250521696132337,-4.58],[3.559619407771256,8.109619407771257,-4.58],0.21],
        [[3.559619407771256,8.109619407771257,-4.58],[3.7005216961323364,7.898744231037309,-4.58],0.21],
        [[3.7005216961323364,7.898744231037309,-4.58],[3.75,7.65,-4.58],0.21]
      ]
    },
    { t: 'turned', at: [3.1,-4.58], slot: 'metal', color: '5a4a36', layers: [[7.05,0.27],[7.35,0.2],[7.6,0.07]] },
    { t: 'finial', at: [3.1,-4.58], y: 8.4, h: 0.6, kind: 'cross' },
    { t: 'box', at: [-1.9,0,-5.45], size: [4.6,0.55,1.1], slot: 'wall', color: 'e6e6e0' },
    { t: 'steps', at: [1,-5], deg: -183, w: 1.8, n: 2, h: 0.35, out: 0.5 }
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
