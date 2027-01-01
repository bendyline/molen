// Tarcoola railway station: An outback railway station of cream walls under a wide corrugated-iron roof with a platform verandah, name boards and a water tank.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tarcoola_railway_station',
  title: 'Tarcoola railway station',
  anchor: [134.5677885,-30.7110312],
  heading: -6,
  description: 'An outback railway station of cream walls under a wide corrugated-iron roof with a platform verandah, name boards and a water tank.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd9cf9e', trim: 'ece7d6', roof: 'b9b6ac', base: 'a2704e', glass: '333c42', door: '5a4634', wall2: 'd8d8d2' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', wall2: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-11.9,-21],[5.8,-20.4],[6,-28.1],[-11.4,-28.4]] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1.1, h: 0.55 },
      base: { h: 0.25, out: 0.05 },
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    },
    {
      of: { circle: [-15,-21.5,1.5,14,0] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'cone', rise: 0.35 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: [0],
      depth: 2.6,
      h: 2.8,
      bay: 2.9,
      r: 0.08,
      order: 'square',
      rise: 0.55,
      color: '7a6a50',
      roofColor: 'c4c1b7'
    },
    { t: 'door', mass: 0, edge: 0, u: 0.35, w: 1, h: 2.2 },
    { t: 'door', mass: 0, edge: 0, u: 0.7, w: 1, h: 2.2 },
    { t: 'relief', mass: 0, edge: 3, w: 4.6, y: 2.6, h: 0.75, d: 0.1, color: 'f4f1e4', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 3, w: 3.8, y: 2.82, h: 0.3, d: 0.16, color: '26241f', slot: 'trim' },
    { t: 'boxes', slot: 'trim', color: 'f4f1e4', at: [[-2.8,2.45,-17.7,4.2,0.6,0.08]] },
    { t: 'boxes', slot: 'trim', color: '26241f', at: [[-2.8,2.62,-17.64,3.3,0.26,0.08]] },
    {
      t: 'rods',
      color: '6b665c',
      lines: [
        [[-17,0,-18],[-17,9,-18],0.11],
        [[-17.8,8.6,-18],[-16.2,8.6,-18],0.05],
        [[9,0,-27],[9,11,-27],0.11],
        [[8.2,10.6,-27],[9.8,10.6,-27],0.05]
      ]
    },
    { t: 'chimneys', at: [[-7,-24.6,6.2,0.6,0.6],[2,-24.6,6.2,0.6,0.6]] }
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
