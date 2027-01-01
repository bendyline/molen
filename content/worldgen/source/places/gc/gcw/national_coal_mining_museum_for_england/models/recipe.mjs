// National Coal Mining Museum for England: The visitor building of the National Coal Mining Museum at Caphouse Colliery: low red brick ranges under a deep dark green fascia, a glazed entrance with a black welcome sign between two projecting wings, and shallow grey-green roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_coal_mining_museum_for_england',
  title: 'National Coal Mining Museum for England',
  anchor: [-1.61952058,53.6435895],
  heading: -41.035,
  description: 'The visitor building of the National Coal Mining Museum at Caphouse Colliery: low red brick ranges under a deep dark green fascia, a glazed entrance with a black welcome sign between two projecting wings, and shallow grey-green roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-29.87,2.79],[-38.01,2.97],[-38.15,22.81],[33.36,22.62],[33.72,17.08],[37.63,17.43],[37.94,7.37],[34.13,6.64],[33.9,-9.28],[30.51,-9.43],[30.4,-16.32],[20.13,-16.11],[17.89,-22.98],[-0.92,-15.66],[2.48,-6.61],[5.83,-6.96],[6.09,2.17],[-21.23,2.56],[-21.83,-7.81],[-29.81,-7.25]]
    }
  ],
  parts: []
};

const design = {
  front: 16,
  ground: false,
  tone: { wall: '9a4e38', trim: '2f5a45', roof: '8b948a', base: '6e4438', glass: '2a3338', door: '23282a', wall2: '47604f' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 4.2, w: 1.5, h: 0.5, sillAt: 0.3 },
      faces: { "3": 'blank', "16": { style: 'curtain', bay: 1.6 } },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: 0.35,
      y: 3.2,
      h: 1.3,
      floors: 1,
      face: 'blank',
      color: '2f5a45',
      slot: 'wall2',
      roof: { type: 'hip', pitch: 12, over: 0.15 }
    },
    {
      of: { rect: [27,11.5,15,19,0] },
      y: 3,
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 3, w: 1, h: 0.3, sillAt: 0.45 },
      slot: 'wall2',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.3, gableColor: '47604f' }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 16, x: 11.5, w: 8, y: 0.12, h: 1.05, d: 0.12, color: '16181a', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 16, x: 11.5, w: 5, y: 0.45, h: 0.4, d: 0.18, color: 'e8e8e4', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 16, x: 17, w: 1.2, y: -0.7, h: 1.6, d: 0.2, color: 'b8332c', slot: 'trim' },
    { t: 'door', mass: 0, edge: 16, x: 11.5, w: 3, h: 2.6, color: '23282a' },
    { t: 'canopy', mass: 0, edge: 16, x: 19, w: 9, depth: 2, y: 2.7, color: '2f5a45' }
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
