// Aristarchos 2.3 m Telescope: The dome of the 2.3 m Aristarchos telescope on Mount Helmos: a white round tower carrying a wider turning enclosure with a rounded top, and a low annex at its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aristarchos_2_3_m_telescope',
  title: 'Aristarchos 2.3 m Telescope',
  anchor: [22.19838,37.98554],
  heading: 0,
  description: 'The dome of the 2.3 m Aristarchos telescope on Mount Helmos: a white round tower carrying a wider turning enclosure with a rounded top, and a low annex at its foot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'dedfdd', trim: 'c4c6c6', roof: 'e2e3e2', base: '9a958c', glass: '2c3840', door: '50585e' },
  mat: { wall: 'metal_painted', roof: 'metal_painted' },
  masses: [
    { of: { circle: [0,0,4.3,24,0] }, h: 7.4, floors: 2, face: 'blank', cornice: 'band', roof: { type: 'flat' } },
    {
      of: { circle: [0,0,5,24,0] },
      y: 7.4,
      h: 0.7,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,10,9.8,0] },
      y: 8.1,
      h: 3.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 3.6, dir: 90 }
    },
    {
      of: { rect: [5.8,0.19999999999999996,5.6,5.6,0] },
      h: 3.2,
      y: 0.02,
      floors: 1,
      face: { bay: 2.6, w: 0.9, h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-5.35,8.3,0], size: [0.7,4.2,6.4], color: 'cfd1d0' },
    { t: 'box', at: [5.35,8.3,0], size: [0.7,4.2,6.4], color: 'cfd1d0' },
    { t: 'box', at: [0,8.3,4.95], size: [4,3.5,0.12], color: '8d9294' },
    { t: 'door', at: [8.65,0.2], deg: -90, w: 1.2, h: 2.3 },
    {
      t: 'rods',
      color: '6a7074',
      lines: [
        [[5.3,0,3.6],[5.3,8,4.4],0.07],
        [[6.3,0,3.6],[6.3,8,4.4],0.07],
        [[5.3,0.5,3.6],[6.3,0.5,3.6],0.05],
        [[5.3,1.1,3.66],[6.3,1.1,3.66],0.05],
        [[5.3,1.7,3.72],[6.3,1.7,3.72],0.05],
        [[5.3,2.3,3.7800000000000002],[6.3,2.3,3.7800000000000002],0.05],
        [[5.3,2.9,3.84],[6.3,2.9,3.84],0.05],
        [[5.3,3.5,3.9],[6.3,3.5,3.9],0.05],
        [[5.3,4.1,3.96],[6.3,4.1,3.96],0.05],
        [[5.3,4.7,4.0200000000000005],[6.3,4.7,4.0200000000000005],0.05],
        [[5.3,5.3,4.08],[6.3,5.3,4.08],0.05],
        [[5.3,5.8999999999999995,4.140000000000001],[6.3,5.8999999999999995,4.140000000000001],0.05],
        [[5.3,6.5,4.2],[6.3,6.5,4.2],0.05],
        [[5.3,7.1,4.26],[6.3,7.1,4.26],0.05]
      ]
    }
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
