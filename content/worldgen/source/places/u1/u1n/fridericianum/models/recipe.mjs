// Fridericianum: The white classical Fridericianum: a long two-and-a-half storey front with giant pilasters, a central six-column Ionic portico with pediment and statues, a balustraded roofline and the octagonal Zwehrener tower behind one corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fridericianum',
  title: 'Fridericianum',
  anchor: [9.49758335,51.31375981],
  heading: 45.939,
  description: 'The white classical Fridericianum: a long two-and-a-half storey front with giant pilasters, a central six-column Ionic portico with pediment and statues, a balustraded roofline and the octagonal Zwehrener tower behind one corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dcd8cb', trim: 'e8e5da', roof: '565e68', base: 'b2ad9f', glass: '384046', door: '3a2c24' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-41.3,22.4],[41.3,22.4],[41.3,3.4],[-41.3,3.4]] },
      h: 15.6,
      floors: [6.2,5.4,4],
      face: { bay: 4.1, w: 1.8, h: 0.68, surround: 'flat', rows: { "0": { head: 'round', h: 0.72 }, "2": { w: 1.5, h: 0.55 } } },
      pilasters: { bay: 4.1, w: 0.7, d: 0.28, color: 'ebe8de' },
      base: { h: 1, out: 0.15 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[-41.3,3.4],[-25.5,3.4],[-25.5,-21.2],[-41.3,-21.2]] },
      h: 15.55,
      floors: [6.2,5.4,4],
      y: 0.02,
      face: { bay: 4.1, w: 1.8, h: 0.68, surround: 'flat', rows: { "0": { head: 'round', h: 0.72 }, "2": { w: 1.5, h: 0.55 } } },
      base: { h: 1, out: 0.15 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[25.8,3.4],[41.3,3.4],[41.3,-21.4],[25.8,-21.4]] },
      h: 15.55,
      floors: [6.2,5.4,4],
      y: 0.02,
      face: { bay: 4.1, w: 1.8, h: 0.68, surround: 'flat', rows: { "0": { head: 'round', h: 0.72 }, "2": { w: 1.5, h: 0.55 } } },
      base: { h: 1, out: 0.15 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { apse: [0,3.4,12.6,270,8,0.3] },
      y: 0.02,
      h: 12,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.8, h: 0.65 },
      cornice: 'classical',
      roof: { type: 'saucer', rise: 3, color: '6c747a' }
    },
    {
      of: { circle: [36.3,-30.8,5.8,8,22.5] },
      y: 0.02,
      h: 27,
      floors: [9,8.6,5.4,4],
      face: { bay: 4, w: 1.4, h: 0.55, rows: { "0": 'blank', "3": { head: 'round', h: 0.65 } } },
      courses: [2,3],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      of: { ring: [[-36,19],[36,19],[36,7],[-36,7]] },
      near: 1,
      y: 15.6,
      h: 0.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 22 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,1,3], y: 15.9, h: 1.4 },
    { t: 'balustrade', mass: 1, edges: [1,2,3], y: 15.85, h: 1.4 },
    { t: 'balustrade', mass: 2, edges: [1,2,3], y: 15.85, h: 1.4 },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      x: 41.3,
      w: 25,
      depth: 4.4,
      y: 1,
      h: 12.6,
      n: 6,
      r: 0.62,
      order: 'ionic',
      ped: 4.3
    },
    { t: 'steps', mass: 0, edge: 0, x: 41.3, n: 5, w: 25, h: 1, out: 6 },
    { t: 'door', mass: 0, edge: 0, x: 41.3, w: 2.6, h: 4.4, y: 1, head: 'round' },
    { t: 'statue', near: 1, at: [-11.5,26.2], y: 15.2, h: 2, pedestal: [0.5,0.3] },
    { t: 'statue', near: 1, at: [-5.5,26.2], y: 17.2, h: 2, pedestal: [0.5,0.3] },
    { t: 'statue', near: 1, at: [0,26.2], y: 18.9, h: 2, pedestal: [0.5,0.3] },
    { t: 'statue', near: 1, at: [5.5,26.2], y: 17.2, h: 2, pedestal: [0.5,0.3] },
    { t: 'statue', near: 1, at: [11.5,26.2], y: 15.2, h: 2, pedestal: [0.5,0.3] },
    { t: 'statue', near: 2, at: [-39,22.2], y: 17.3, h: 1.5, pedestal: [0.4,0.2] },
    { t: 'statue', near: 2, at: [-31,22.2], y: 17.3, h: 1.5, pedestal: [0.4,0.2] },
    { t: 'statue', near: 2, at: [-23,22.2], y: 17.3, h: 1.5, pedestal: [0.4,0.2] },
    { t: 'statue', near: 2, at: [-17,22.2], y: 17.3, h: 1.5, pedestal: [0.4,0.2] },
    { t: 'statue', near: 2, at: [17,22.2], y: 17.3, h: 1.5, pedestal: [0.4,0.2] },
    { t: 'statue', near: 2, at: [23,22.2], y: 17.3, h: 1.5, pedestal: [0.4,0.2] },
    { t: 'statue', near: 2, at: [31,22.2], y: 17.3, h: 1.5, pedestal: [0.4,0.2] },
    { t: 'statue', near: 2, at: [39,22.2], y: 17.3, h: 1.5, pedestal: [0.4,0.2] },
    { t: 'box', near: 1, at: [36.3,17.6,-30.8], size: [12.6,0.35,12.6], color: '4a4a48' }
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
