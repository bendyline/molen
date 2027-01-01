// St Mary's Church, Cardigan: St Mary's Church in Cardigan: a long low church of dark grey rubble stone under slate roofs, with a broad square west tower with stepped corner buttresses, a clock and a battlemented top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_church_cardigan',
  title: 'St Mary\'s Church, Cardigan',
  anchor: [-4.65614787,52.08277092],
  heading: 88.63607247,
  description: 'St Mary\'s Church in Cardigan: a long low church of dark grey rubble stone under slate roofs, with a broad square west tower with stepped corner buttresses, a clock and a battlemented top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '75746e', trim: '908d84', roof: '474d55', base: '5f5e59', glass: '2b333b', door: '3a2c22' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-2.6,3.2,10.6,26,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.6, h: 0.46, sillAt: 0.3, lights: [3,3] },
      base: { h: 0.6, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-3,-16.8,9.6,14,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.6, h: 0.46, sillAt: 0.3, lights: [3,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [5.3,5.5,5.4,4.4,0] },
      y: 0.04,
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 44, dir: 0, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-1.7,19.6],
      w: 8,
      h: 23,
      y: 0.02,
      stages: [1.6,1.2,1],
      shrink: 0.94,
      belfry: { n: 1, w: 1.2, h: 0.55, head: 'round' },
      clock: { r: 0.85 },
      buttress: 1.2,
      quoins: true,
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.8, h: 1.2 }
    },
    { t: 'door', mass: 2, edge: 1, w: 1.8, h: 2.8, head: 'pointed', hood: true },
    { t: 'window', mass: 1, edge: 2, y: 1.8, w: 3.4, h: 4.4, lights: [4,4] },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.6, w: 0.7, d: 0.7, h: 5.4 }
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
