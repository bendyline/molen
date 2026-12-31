// Gravina Museum of Fine Arts: The Gravina palace in Alicante, now the fine arts museum: a three-storey cream stone townhouse with a tall arched doorway between columns and iron balconies.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gravina_museum_of_fine_arts',
  title: 'Gravina Museum of Fine Arts',
  anchor: [-0.47955786,38.345587],
  heading: -36.87,
  description: 'The Gravina palace in Alicante, now the fine arts museum: a three-storey cream stone townhouse with a tall arched doorway between columns and iron balconies.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[2.15,9.67],[15.49,10.61],[15.44,-10.79],[-15.51,-10.88],[-15.32,9.16]]}], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'd3c4a4', trim: 'e0d4ba', base: 'b0a084', roof: '8a6a52', glass: '333a40', door: '2a2622' },
  mat: { wall: 'stone_limestone', base: 'stone_ashlar', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: [4.8,5,3.8],
      base: { h: 1.4, out: 0.08 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      quoins: true,
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.3,
        h: 0.72,
        sillAt: 0.08,
        surround: 'flat',
        rows: { "0": { w: 1.1, h: 0.5, sillAt: 0.3, surround: 'flat' }, "2": { h: 0.55, sillAt: 0.2 } }
      },
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'portal', edge: 4, u: 0.88, w: 5, h: 5.6, d: 0.4, doorW: 2.8, doorH: 4.6, head: 'round', color: 'c4b08a' },
    { t: 'balcony', edge: 4, u: 0.88, w: 6.4, depth: 1, y: 5.9, rail: '22262a' },
    { t: 'balcony', edge: 4, u: 0.12, w: 2.6, depth: 0.7, y: 5, rail: '22262a' },
    { t: 'balcony', edge: 4, u: 0.36, w: 2.6, depth: 0.7, y: 5, rail: '22262a' },
    { t: 'balcony', edge: 4, u: 0.6, w: 2.6, depth: 0.7, y: 5, rail: '22262a' },
    { t: 'balcony', edge: 0, u: 0.3, w: 2.6, depth: 0.7, y: 5, rail: '22262a' },
    { t: 'balcony', edge: 0, u: 0.7, w: 2.6, depth: 0.7, y: 5, rail: '22262a' },
    { t: 'column', at: [-3.2,10.5], y: 0.2, h: 5, r: 0.28, order: 'ionic', color: 'cdbb96' },
    { t: 'column', at: [2.1,10.74090909090909], y: 0.2, h: 5, r: 0.28, order: 'ionic', color: 'cdbb96' }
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
