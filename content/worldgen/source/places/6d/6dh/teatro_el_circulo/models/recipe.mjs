// Teatro El Círculo: Italianate theatre in stone color with arched doors, tall arched upper windows, balustrades, corner pavilions and a dome over the hall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'teatro_el_circulo',
  title: 'Teatro El Círculo',
  anchor: [-60.635059,-32.9525421],
  heading: -0.221819,
  description: 'Italianate theatre in stone color with arched doors, tall arched upper windows, balustrades, corner pavilions and a dome over the hall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'c9b8a6', trim: 'd8cabb', base: 'a8988a', roof: '7d746a', glass: '39434d', door: '241814' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  ground: false,
  masses: [
    {
      of: { ring: [[27.3,-18.6],[-25.5,-18.6],[-25.5,18.6],[27.3,18.6]] },
      h: 14.6,
      floors: [6.6,6.6],
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.1,
        h: 0.72,
        sillAt: 0.1,
        surround: 'arch',
        rows: { "0": { h: 0.8, w: 2.3, sillAt: 0.02, glass: '2a1e1a', frame: '2a1a14' } }
      },
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { ring: [[26,-13],[5,-13],[5,13],[26,13]] },
      y: 14.6,
      h: 6,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 20, dir: 90 }
    },
    {
      of: { circle: [-7,0,11,16] },
      y: 14.6,
      h: 2,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'dome', rise: 4, color: '7d746a', finial: false }
    },
    {
      of: { ring: [[-17,-20.3],[-27.3,-20.3],[-27.3,-10.5],[-17,-10.5]] },
      h: 15.8,
      floors: [6.6,6.6],
      y: 0.02,
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      face: {
        style: 'arched',
        bay: 4,
        w: 2,
        h: 0.72,
        sillAt: 0.1,
        surround: 'arch',
        rows: { "0": { h: 0.8, w: 2.3, sillAt: 0.02, glass: '2a1e1a', frame: '2a1a14' } }
      },
      pilasters: { bay: 4.2, w: 0.55, d: 0.22, y: 7, color: 'd8cabb' },
      roof: { type: 'flat', parapet: 1.5 }
    },
    {
      of: { ring: [[-17,10.5],[-27.3,10.5],[-27.3,20.3],[-17,20.3]] },
      h: 15.8,
      floors: [6.6,6.6],
      y: 0.02,
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      face: {
        style: 'arched',
        bay: 4,
        w: 2,
        h: 0.72,
        sillAt: 0.1,
        surround: 'arch',
        rows: { "0": { h: 0.8, w: 2.3, sillAt: 0.02, glass: '2a1e1a', frame: '2a1a14' } }
      },
      pilasters: { bay: 4.2, w: 0.55, d: 0.22, y: 7, color: 'd8cabb' },
      roof: { type: 'flat', parapet: 1.5 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,1,2], y: 7.1 },
    { t: 'balcony', mass: 0, edge: 1, u: 0.2, w: 3.4, depth: 0.8, y: 6.9, rail: 'd8cabb' },
    { t: 'balcony', mass: 0, edge: 1, u: 0.35, w: 3.4, depth: 0.8, y: 6.9, rail: 'd8cabb' },
    { t: 'balcony', mass: 0, edge: 1, u: 0.5, w: 3.4, depth: 0.8, y: 6.9, rail: 'd8cabb' },
    { t: 'balcony', mass: 0, edge: 1, u: 0.65, w: 3.4, depth: 0.8, y: 6.9, rail: 'd8cabb' },
    { t: 'balcony', mass: 0, edge: 1, u: 0.8, w: 3.4, depth: 0.8, y: 6.9, rail: 'd8cabb' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8cabb',
      at: [[-25.9,7.1,-8,0.55,6,0.55],[-25.9,7.1,-2.72,0.55,6,0.55],[-25.9,7.1,2.72,0.55,6,0.55],[-25.9,7.1,8,0.55,6,0.55]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'd8cabb', at: [[-25.9,13.1,0,0.9,0.6,17]] },
    { t: 'front', mass: 0, edge: 1, shape: 'triangle', w: 15, h: 2.4, thick: 0.6 }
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
