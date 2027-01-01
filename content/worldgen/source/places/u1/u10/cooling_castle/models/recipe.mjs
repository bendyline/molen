// Cooling Castle: A moated castle of flint and ragstone by the road: a gatehouse of two round towers with projecting battlements on arched corbels, and behind it the ruined inner ward with broken round towers and low walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cooling_castle',
  title: 'Cooling Castle',
  anchor: [0.5223428,51.4552125],
  heading: 12,
  description: 'A moated castle of flint and ragstone by the road: a gatehouse of two round towers with projecting battlements on arched corbels, and behind it the ruined inner ward with broken round towers and low walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.6,
    z: -28.7,
    step: 6,
    nx: 18,
    h: [-0.6,-0.6,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.2,0.4,0.7,0.9,1.2,1.6,2,2.4,2.8,-0.6,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0.1,0.1,0.2,0.5,0.7,1,1.3,1.7,2,2.4,2.8,-0.6,-0.6,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.5,0.8,1,1.3,1.7,2,2.4,2.7,-0.6,-0.5,-0.4,-0.3,-0.2,0,0.1,0.2,0.2,0.3,0.5,0.7,1,1.3,1.6,2,2.3,2.6,-0.6,-0.5,-0.4,-0.3,-0.2,0,0.1,0.2,0.2,0.4,0.5,0.7,0.9,1.2,1.5,1.9,2.2,2.5,-0.7,-0.5,-0.4,-0.3,-0.2,-0.1,0.1,0.1,0.2,0.3,0.5,0.7,0.9,1.2,1.5,1.8,2.1,2.4,-0.7,-0.6,-0.4,-0.3,-0.3,-0.1,0,0,0.1,0.2,0.4,0.6,0.8,1.1,1.4,1.7,2,2.3,-0.8,-0.6,-0.5,-0.4,-0.4,-0.3,-0.1,0,0,0.1,0.3,0.5,0.7,0.9,1.2,1.5,1.9,2.2,-0.9,-0.7,-0.6,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.2,0.3,0.5,0.8,1.1,1.4,1.8,2.1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0.1,0.3,0.5,0.7,1,1.4,1.7,1.9,-0.9,-0.9,-0.8,-0.7,-0.6,-0.6,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.4,0.7,1,1.3,1.6,1.9,-0.9,-0.9,-0.8,-0.7,-0.6,-0.6,-0.5,-0.4,-0.3,-0.1,0.1,0.2,0.5,0.7,1,1.2,1.5,1.8,-1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,0,0.1,0.3,0.5,0.7,1,1.2,1.5,1.8]
  }
};

const design = {
  tone: { wall: '96897a', wall2: '86796a', trim: 'b8ac96', base: '857868', door: '4a3626', glass: '1c1a18' },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', base: 'stone_drywall', trim: 'stone_limestone' },
  masses: [
    {
      of: { circle: [45.6,33,4,20,0] },
      h: 11.4,
      floors: 2,
      face: { style: 'slits', bay: 6, w: 0.3, h: 1.2, rows: { "0": 'blank' } },
      base: { h: 1, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.8,
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [45.6,33,4.55,20,0] },
      y: 11.4,
      h: 1,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { circle: [56.4,33,4,20,0] },
      h: 11.4,
      floors: 2,
      face: { style: 'slits', bay: 6, w: 0.3, h: 1.2, rows: { "0": 'blank' } },
      base: { h: 1, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.8,
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [56.4,33,4.55,20,0] },
      y: 11.4,
      h: 1,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [51,32,3.6,2.4,0] },
      y: 5.2,
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.5, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'gate', at: [51,33], w: 4, h: 5.2, thick: 1.8, arches: [{"w":2.8,"h":4.4,"head":"pointed"}] },
    { t: 'wall', path: [[-24,-20],[16,-21]], thick: 1.8, h: [5,3.6], ragged: 0.5, step: 1.4 },
    { t: 'wall', path: [[17.4,-19],[18,6],[17.4,19]], thick: 1.8, h: [3.6,2.4,5], ragged: 0.55, step: 1.4 },
    { t: 'wall', path: [[16,21],[-24,20]], thick: 1.8, h: [5,6], ragged: 0.45, step: 1.4 },
    { t: 'wall', path: [[-25,18],[-25,-18]], thick: 1.8, h: [6,3], ragged: 0.55, step: 1.4 },
    {
      t: 'wall',
      closed: true,
      path: [[-21.8,-20],[-22.55,-17.94],[-24.44,-16.85],[-26.6,-17.23],[-28.01,-18.91],[-28.01,-21.09],[-26.6,-22.77],[-24.44,-23.15],[-22.55,-22.06]],
      thick: 1,
      h: 9,
      ragged: 0.3,
      step: 1
    },
    {
      t: 'wall',
      closed: true,
      path: [[20.6,-21],[19.85,-18.94],[17.96,-17.85],[15.8,-18.23],[14.39,-19.91],[14.39,-22.09],[15.8,-23.77],[17.96,-24.15],[19.85,-23.06]],
      thick: 1,
      h: 6,
      ragged: 0.45,
      step: 1
    },
    {
      t: 'wall',
      closed: true,
      path: [[20.6,21],[19.85,23.06],[17.96,24.15],[15.8,23.77],[14.39,22.09],[14.39,19.91],[15.8,18.23],[17.96,17.85],[19.85,18.94]],
      thick: 1,
      h: 10,
      ragged: 0.2,
      step: 1
    },
    {
      t: 'wall',
      closed: true,
      path: [[-21.8,20],[-22.55,22.06],[-24.44,23.15],[-26.6,22.77],[-28.01,21.09],[-28.01,18.91],[-26.6,17.23],[-24.44,16.85],[-22.55,17.94]],
      thick: 1,
      h: 7.5,
      ragged: 0.35,
      step: 1
    },
    { t: 'ivy', path: [[-24,-18.9],[-10,-19.3]], w: 8, h: 2.6, thick: 0.25, seed: 4 }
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
