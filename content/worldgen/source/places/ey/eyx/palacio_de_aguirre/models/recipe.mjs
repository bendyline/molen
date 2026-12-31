// Palacio de Aguirre: Art Nouveau corner palace in Cartagena: cream stone ground floor, red brick upper floors with pale window frames and coloured tile panels, stone balconies, and a corner tower with a dark dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palacio_de_aguirre',
  title: 'Palacio de Aguirre',
  anchor: [-0.98077613,37.6030303],
  heading: 66.25050551,
  description: 'Art Nouveau corner palace in Cartagena: cream stone ground floor, red brick upper floors with pale window frames and coloured tile panels, stone balconies, and a corner tower with a dark dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.95,-2.14],[-7.85,-1.86],[-7.65,4.17],[-3.95,3.99],[-3.87,7.9],[13.62,8.1],[14.97,5.59],[12.93,-7.97],[-14.93,-8.08]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  tone: {
    wall: 'e2d0a8',
    wall2: '98473a',
    roof: '7a7470',
    roof2: '43434a',
    trim: 'ecdfbe',
    base: 'bfae8c',
    glass: '37424a',
    door: '35231c',
    gold: 'c49a3a'
  },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'membrane', roof2: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.68, surround: 'arch', trim: 'ecdfbe' },
      base: { h: 1.1, out: 0.14 },
      cornice: 'simple',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 5.6,
      h: 9,
      floors: 2,
      slot: 'wall2',
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.35,
        h: 0.68,
        head: 'segment',
        surround: 'hood',
        lights: [2,3],
        trim: 'eadcb8',
        frame: 'e8e2d4'
      },
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: 0.04,
      y: 14.6,
      h: 2.1,
      floors: 1,
      color: '5a6f8c',
      face: { style: 'georgian', bay: 3.4, w: 1, h: 0.45, head: 'round', trim: 'eadcb8' },
      cornice: 'classical',
      corniceScale: 1.4,
      corniceColor: 'ecdfbe',
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [12.7,5.7,3.5,8,22.5] },
      h: 20.4,
      floors: [5.6,4.5,4.5,2.6,3.2],
      face: { style: 'arched', bay: 2.5, w: 1.2, h: 0.66, surround: 'arch', trim: 'ecdfbe' },
      courses: [1,3,4],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'bell', rise: 5.4, color: '43434a', slot: 'roof2', ribs: true, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'balcony', mass: 0, edge: 4, u: 0.17, w: 3.4, depth: 1, y: 5.6, rail: 'stone', color: 'ecdfbe' },
    { t: 'balcony', mass: 0, edge: 4, u: 0.5, w: 3.4, depth: 1, y: 5.6, rail: 'stone', color: 'ecdfbe' },
    { t: 'balcony', mass: 0, edge: 6, u: 0.3, w: 3.4, depth: 1, y: 5.6, rail: 'stone', color: 'ecdfbe' },
    { t: 'balcony', mass: 0, edge: 6, u: 0.68, w: 3.4, depth: 1, y: 5.6, rail: 'stone', color: 'ecdfbe' },
    { t: 'balcony', mass: 0, edge: 4, u: 0.34, w: 2.6, depth: 0.8, y: 10.1, rail: 'iron', color: 'ecdfbe' },
    { t: 'relief', mass: 1, edge: 4, u: 0.03, w: 0.55, y: 0, h: 9, d: 0.3, color: 'ecdfbe' },
    { t: 'relief', mass: 1, edge: 4, u: 0.35000000000000003, w: 0.55, y: 0, h: 9, d: 0.3, color: 'ecdfbe' },
    { t: 'relief', mass: 1, edge: 4, u: 0.67, w: 0.55, y: 0, h: 9, d: 0.3, color: 'ecdfbe' },
    { t: 'relief', mass: 1, edge: 6, u: 0.03, w: 0.55, y: 0, h: 9, d: 0.3, color: 'ecdfbe' },
    { t: 'relief', mass: 1, edge: 6, u: 0.35000000000000003, w: 0.55, y: 0, h: 9, d: 0.3, color: 'ecdfbe' },
    { t: 'relief', mass: 1, edge: 6, u: 0.67, w: 0.55, y: 0, h: 9, d: 0.3, color: 'ecdfbe' },
    { t: 'front', mass: 2, edge: 4, u: 0.34, shape: 'arch', w: 3.2, h: 2, thick: 0.4, finial: 'ball' },
    { t: 'front', mass: 2, edge: 4, u: 0.66, shape: 'arch', w: 3.2, h: 2, thick: 0.4, finial: 'ball' },
    { t: 'front', mass: 2, edge: 6, u: 0.34, shape: 'arch', w: 3.2, h: 2, thick: 0.4, finial: 'ball' },
    { t: 'front', mass: 2, edge: 6, u: 0.66, shape: 'arch', w: 3.2, h: 2, thick: 0.4, finial: 'ball' },
    { t: 'balustrade', mass: 3, edges: 'all', y: 10.1, d: 0.5, kind: 'stone' },
    { t: 'door', mass: 0, edge: 4, u: 0.32, w: 2.4, h: 4, head: 'round', color: '35231c' }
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
