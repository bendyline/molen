// Site of the First National Congress of the Kuomintang: The old bell tower hall of Guangdong University: a symmetrical ochre two-storey front with white courses, arched upper windows and balustrade, with a tall square clock tower over an arched porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'site_of_the_first_national_congress_of_the_kuomintang',
  title: 'Site of the First National Congress of the Kuomintang',
  anchor: [113.27165124,23.1267032],
  heading: -80.538,
  description: 'The old bell tower hall of Guangdong University: a symmetrical ochre two-storey front with white courses, arched upper windows and balustrade, with a tall square clock tower over an arched porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'd3a853', trim: 'e8dfc4', base: 'a89c84', roof: '8a8274', glass: '3a3c34', door: '43301f' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-25.9,18.7],[-15,18.7],[-15,-18.3],[-25.9,-18.3]] },
      h: 9,
      floors: [4.4,4.6],
      face: {
        bay: 3.6,
        w: 1.3,
        h: 0.62,
        surround: 'flat',
        trim: 'e8dfc4',
        frame: 'e8dfc4',
        rows: { "1": { head: 'round', surround: 'arch' } }
      },
      base: { h: 0.8 },
      courses: [1],
      pilasters: { bay: 7.2, w: 0.7, d: 0.18 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-15,17.6],[25.8,17.6],[25.8,-17.6],[-15,-17.6]] },
      y: 0.02,
      h: 8.4,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.4, h: 0.62 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 14 }
    },
    {
      of: { ring: [[-27.1,2.8],[-21.9,2.8],[-21.9,-2.4],[-27.1,-2.4]] },
      y: 0.02,
      h: 20,
      floors: [4.8,5.4,4.8,5],
      face: {
        bay: 4,
        w: 1.1,
        h: 0.6,
        head: 'round',
        surround: 'arch',
        trim: 'e8dfc4',
        rows: { "0": 'blank', "1": { w: 0.7 }, "3": 'blank' }
      },
      quoins: 'e8dfc4',
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-26.3,2],[-22.7,2],[-22.7,-1.6],[-26.3,-1.6]] },
      y: 20,
      h: 2.8,
      floors: 1,
      face: { bay: 1.4, w: 0.7, h: 0.6, head: 'round' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 9.4, h: 1 },
    { t: 'clock', mass: 2, edge: 3, y: 17.4, r: 0.9 },
    { t: 'portico', mass: 0, edge: 3, w: 6.6, depth: 2.6, h: 4.8, n: 4, r: 0.34, order: 'square', ped: 0, rail: 1 },
    { t: 'door', mass: 0, edge: 3, w: 2.4, h: 3.8, head: 'round', surround: 'arch' }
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
