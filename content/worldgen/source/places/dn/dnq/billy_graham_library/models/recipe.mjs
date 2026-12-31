// Billy Graham Library: Red barn-shaped library with a gambrel roof, a tall cross in the gable, roof ventilators and a silo.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'billy_graham_library',
  title: 'Billy Graham Library',
  anchor: [-80.90924379,35.19043658],
  heading: 58.201,
  description: 'Red barn-shaped library with a gambrel roof, a tall cross in the gable, roof ventilators and a silo.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '7e3428', wall2: 'b4a288', trim: 'e4dccb', base: '8f8578', roof: '424448', glass: '1e2830', door: '2a2220' },
  mat: { wall: 'wood_painted_lap', wall2: 'stucco', base: 'stone_drywall', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[40.4,-10.4],[-22,-10.4],[-22,7.4],[40.4,7.4]] },
      h: 7.4,
      floors: 2,
      base: { h: 2.4, out: 0.25, color: '8f8578' },
      face: { style: 'cottage', bay: 5, w: 1.2, h: 0.42, frame: 'e4dccb' },
      faces: { "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gambrel', lower: 2.6, lowerRise: 5.2, upper: 28, dir: 0, over: 0.7, verge: 'board' },
      gableColor: '7e3428'
    },
    {
      of: { ring: [[20,-25.8],[-41,-25.8],[-41,25.6],[20,25.6]] },
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      base: { h: 1, out: 0.1 },
      face: { style: 'modern', bay: 6, w: 2.2, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [33,-27,3.4,20,0] },
      h: 20,
      y: 0.04,
      color: 'bdb8aa',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'dome', rise: 3.2, color: '55585c' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'glass', color: '161c22', at: [[40.55,1,-1.5,0.12,12,2.2],[40.57,8,-1.5,0.12,2.2,7.6]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e4dccb',
      at: [[40.5,1,-2.75,0.14,12.1,0.3],[40.5,1,-0.25,0.14,12.1,0.3]],
      near: 2
    },
    { t: 'door', mass: 0, edge: 3, u: 0.415, w: 2, h: 2.6, steps: 0 },
    { t: 'boxes', slot: 'wall', color: '7e3428', at: [[-4,14.4,-1.5,2.2,2.6,2.2]] },
    { t: 'turned', at: [-4,-1.5], n: 4, deg: 45, slot: 'roof', color: '424448', layers: [[17,2],[18.6,0.05]] },
    { t: 'boxes', slot: 'wall', color: '7e3428', at: [[22,14.4,-1.5,2.2,2.6,2.2]] },
    { t: 'turned', at: [22,-1.5], n: 4, deg: 45, slot: 'roof', color: '424448', layers: [[17,2],[18.6,0.05]] }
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
