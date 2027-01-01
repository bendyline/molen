// Iloilo Museum of Contemporary Art: Casa de Emperador, the white neoclassical building that houses the Iloilo Museum of Contemporary Art: arched ground floor, wings with terraces, a tall central pavilion with the name Emperador and a corner tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'iloilo_museum_of_contemporary_art',
  title: 'Iloilo Museum of Contemporary Art',
  anchor: [122.5483621,10.71820109],
  heading: -72.646,
  description: 'Casa de Emperador, the white neoclassical building that houses the Iloilo Museum of Contemporary Art: arched ground floor, wings with terraces, a tall central pavilion with the name Emperador and a corner tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-2.28,10.88],[31.08,3.53],[27.05,-9.35],[5.98,-4],[6.21,-11.14],[-10.76,-11.37],[-10.83,-2.73],[-28.37,-7.71],[-31.17,7.92]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'edeae2', trim: 'faf8f2', roof: 'a9a8a2', base: 'bcb8ae', glass: '55757a', door: '2e3438' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4,
        w: 2.8,
        h: 0.82,
        sillAt: 0.02,
        head: 'round',
        surround: 'arch',
        glass: '2c3338',
        frame: 'd8d6d0'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -1.4,
      y: 5,
      h: 8,
      floors: [4,4],
      face: {
        bay: 3.2,
        w: 1.7,
        h: 0.62,
        sillAt: 0.2,
        surround: 'flat',
        lights: [3,3],
        frame: 'e8e6e0',
        glass: '55757a',
        head: 'flat'
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.1,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { ring: [[-8.8,-2],[4.6,-2],[4.6,-11.6],[-9.4,-11.9]] },
      y: 5,
      h: 13,
      floors: [4,4.2,4.8],
      face: {
        bay: 3,
        w: 1.1,
        h: 0.62,
        sillAt: 0.2,
        surround: 'flat',
        lights: [3,3],
        frame: 'e8e6e0',
        glass: '55757a',
        style: 'arched',
        head: 'round',
        edge: 0.8
      },
      faces: {  },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-2.4,-11.7,7.6,1.2,1.2] },
      y: 5,
      h: 14.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [23.5,-3.5,6,6,-15] },
      y: 5,
      h: 12,
      floors: [4,4,4],
      face: {
        bay: 3,
        w: 1.4,
        h: 0.62,
        sillAt: 0.2,
        surround: 'flat',
        lights: [3,3],
        frame: 'e8e6e0',
        glass: '55757a',
        head: 'flat'
      },
      courses: [2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'window', at: [-4.6,-12.38], deg: 181, y: 6, w: 1.3, h: 2.8, lights: [2,3], frame: 'e8e6e0', head: 'flat' },
    { t: 'window', at: [-4.6,-12.38], deg: 181, y: 10.4, w: 1.3, h: 2.8, lights: [2,3], frame: 'e8e6e0', head: 'flat' },
    { t: 'window', at: [-2.4,-12.38], deg: 181, y: 6, w: 1.3, h: 2.8, lights: [2,3], frame: 'e8e6e0', head: 'flat' },
    { t: 'window', at: [-2.4,-12.38], deg: 181, y: 10.4, w: 1.3, h: 2.8, lights: [2,3], frame: 'e8e6e0', head: 'flat' },
    {
      t: 'window',
      at: [-0.19999999999999973,-12.38],
      deg: 181,
      y: 6,
      w: 1.3,
      h: 2.8,
      lights: [2,3],
      frame: 'e8e6e0',
      head: 'flat'
    },
    {
      t: 'window',
      at: [-0.19999999999999973,-12.38],
      deg: 181,
      y: 10.4,
      w: 1.3,
      h: 2.8,
      lights: [2,3],
      frame: 'e8e6e0',
      head: 'flat'
    },
    { t: 'box', at: [-5.8,5.4,-12.382], size: [0.55,10.2,0.45], color: 'faf8f2', slot: 'trim' },
    { t: 'box', at: [-3.5,5.4,-12.427999999999999], size: [0.55,10.2,0.45], color: 'faf8f2', slot: 'trim' },
    { t: 'box', at: [-1.2999999999999998,5.4,-12.472], size: [0.55,10.2,0.45], color: 'faf8f2', slot: 'trim' },
    { t: 'box', at: [1,5.4,-12.517999999999999], size: [0.55,10.2,0.45], color: 'faf8f2', slot: 'trim' },
    { t: 'sign', at: [-2.4,-12.42], deg: 181, y: 16.8, h: 0.9, text: 'EMPERADOR', color: '2a2a2a' },
    { t: 'front', mass: 3, edge: 2, w: 3.4, h: 2, thick: 0.4, shape: [[0,1],[0.45,0.85],[0.55,0.45],[1,0.3]] },
    { t: 'canopy', mass: 0, edge: 4, w: 8, depth: 2.2, y: 4, color: 'faf8f2' },
    { t: 'door', mass: 0, edge: 4, w: 4.6, h: 3.4, lights: [4,2], color: '2e3438' }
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
