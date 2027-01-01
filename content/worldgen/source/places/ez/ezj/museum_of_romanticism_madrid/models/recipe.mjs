// Museum of Romanticism (Madrid): The Museum of Romanticism in Madrid, a neoclassical town palace: salmon stucco over a granite plinth, rows of pale framed windows with iron balconies on the main floor, a stone entrance and red tile roofs round its courts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_romanticism_madrid',
  title: 'Museum of Romanticism (Madrid)',
  anchor: [-3.69892894,40.4259941],
  heading: 58.57,
  description: 'The Museum of Romanticism in Madrid, a neoclassical town palace: salmon stucco over a granite plinth, rows of pale framed windows with iron balconies on the main floor, a stone entrance and red tile roofs round its courts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'd29a7e', trim: 'ede7da', base: 'aca497', roof: 'a2644a', glass: '37414a', door: '3d2c20', metal: '2b2b2d' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[7,4.8],[21.1,4.8],[21.1,-16.1],[7,-16.1]] },
      h: 13.6,
      floors: [4.6,5,4],
      face: {
        style: 'palazzo',
        bay: 3.4,
        w: 1.35,
        h: 0.7,
        lights: [2,3],
        surround: 'lintel',
        trim: 'ede7da',
        frame: '4a3a30',
        rows: { "0": { h: 0.55, surround: 'flat', head: 'flat' }, "2": { h: 0.56 } }
      },
      faces: {  },
      base: { h: 1.1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 24, dir: 90, over: 0.35 }
    },
    {
      of: { ring: [[-21.2,-11],[7,-11],[7,-16.2],[-21.2,-16.2]] },
      h: 13.6,
      floors: [4.6,5,4],
      face: {
        style: 'palazzo',
        bay: 3.4,
        w: 1.35,
        h: 0.7,
        lights: [2,3],
        surround: 'lintel',
        trim: 'ede7da',
        frame: '4a3a30',
        rows: { "0": { h: 0.55, surround: 'flat', head: 'flat' }, "2": { h: 0.56 } }
      },
      faces: { "1": 'blank' },
      base: { h: 1.1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 24, dir: 0, over: 0.35 }
    },
    {
      of: { ring: [[-21.2,4.8],[7,4.8],[7,-2],[-21.2,-2]] },
      h: 13.6,
      floors: [4.6,5,4],
      face: {
        style: 'palazzo',
        bay: 3.4,
        w: 1.35,
        h: 0.7,
        lights: [2,3],
        surround: 'lintel',
        trim: 'ede7da',
        frame: '4a3a30',
        rows: { "0": { h: 0.55, surround: 'flat', head: 'flat' }, "2": { h: 0.56 } }
      },
      faces: { "1": 'blank' },
      base: { h: 1.1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 24, dir: 0, over: 0.35 }
    },
    {
      of: { ring: [[-21.3,15.3],[-7.8,15.3],[-7.8,4.8],[-21.3,4.8]] },
      h: 13.6,
      floors: [4.6,5,4],
      face: {
        style: 'palazzo',
        bay: 3.4,
        w: 1.35,
        h: 0.7,
        lights: [2,3],
        surround: 'lintel',
        trim: 'ede7da',
        frame: '4a3a30',
        rows: { "0": { h: 0.55, surround: 'flat', head: 'flat' }, "2": { h: 0.56 } }
      },
      faces: {  },
      base: { h: 1.1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 24, dir: 90, over: 0.35 }
    },
    {
      of: { ring: [[-21.2,-2],[-16,-2],[-16,-11],[-21.2,-11]] },
      h: 13.6,
      floors: [4.6,5,4],
      face: {
        style: 'palazzo',
        bay: 3.4,
        w: 1.35,
        h: 0.7,
        lights: [2,3],
        surround: 'lintel',
        trim: 'ede7da',
        frame: '4a3a30',
        rows: { "0": { h: 0.55, surround: 'flat', head: 'flat' }, "2": { h: 0.56 } }
      },
      faces: {  },
      base: { h: 1.1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 24, dir: 90, over: 0.35 }
    },
    {
      of: { ring: [[-5,-2],[1,-2],[1,-11],[-5,-11]] },
      h: 13.6,
      floors: [4.6,5,4],
      face: {
        style: 'palazzo',
        bay: 3.4,
        w: 1.35,
        h: 0.7,
        lights: [2,3],
        surround: 'lintel',
        trim: 'ede7da',
        frame: '4a3a30',
        rows: { "0": { h: 0.55, surround: 'flat', head: 'flat' }, "2": { h: 0.56 } }
      },
      faces: {  },
      base: { h: 1.1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 24, dir: 90, over: 0.35 }
    }
  ],
  parts: [
    { t: 'portal', mass: 0, edge: 1, w: 3.4, h: 4.6, d: 0.3, doorW: 2.1, doorH: 3.7, rise: 0.3, color: 'c4bcae' },
    { t: 'balcony', mass: 0, edge: 1, u: 0.08333333333333333, w: 2, depth: 0.6, y: 4.6 },
    { t: 'balcony', mass: 0, edge: 1, u: 0.25, w: 2, depth: 0.6, y: 4.6 },
    { t: 'balcony', mass: 0, edge: 1, u: 0.4166666666666667, w: 2, depth: 0.6, y: 4.6 },
    { t: 'balcony', mass: 0, edge: 1, u: 0.5833333333333334, w: 2, depth: 0.6, y: 4.6 },
    { t: 'balcony', mass: 0, edge: 1, u: 0.75, w: 2, depth: 0.6, y: 4.6 },
    { t: 'balcony', mass: 0, edge: 1, u: 0.9166666666666666, w: 2, depth: 0.6, y: 4.6 },
    { t: 'balcony', mass: 1, edge: 3, u: 0.25, w: 2, depth: 0.5, y: 4.6 },
    { t: 'balcony', mass: 1, edge: 3, u: 0.75, w: 2, depth: 0.5, y: 4.6 },
    { t: 'balcony', mass: 2, edge: 3, u: 0.25, w: 2, depth: 0.5, y: 4.6 },
    { t: 'balcony', mass: 2, edge: 3, u: 0.75, w: 2, depth: 0.5, y: 4.6 },
    { t: 'balcony', mass: 3, edge: 3, u: 0.16666666666666666, w: 2, depth: 0.5, y: 4.6 },
    { t: 'balcony', mass: 3, edge: 3, u: 0.5, w: 2, depth: 0.5, y: 4.6 },
    { t: 'balcony', mass: 3, edge: 3, u: 0.8333333333333334, w: 2, depth: 0.5, y: 4.6 },
    { t: 'chimneys', at: [[14,-10,17,1,0.7],[-14,1,17,1,0.7],[-15,9,17,1,0.7]] }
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
