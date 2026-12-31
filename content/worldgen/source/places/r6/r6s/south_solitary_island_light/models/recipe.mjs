// South Solitary Island Light: South Solitary Island Light off Coffs Harbour: a tapering white round tower with a heavy corbelled gallery, black railing and small domed lantern, standing on a white one-storey service wing with a notched parapet, with the grey hip-roofed keepers’ cottages further along the island.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'south_solitary_island_light',
  title: 'South Solitary Island Light',
  anchor: [153.2673199,-30.2066865],
  heading: 45,
  description: 'South Solitary Island Light off Coffs Harbour: a tapering white round tower with a heavy corbelled gallery, black railing and small domed lantern, standing on a white one-storey service wing with a notched parapet, with the grey hip-roofed keepers’ cottages further along the island.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -112.3,
    z: -51,
    step: 6,
    nx: 21,
    h: [7,5.6,4.2,3.1,1.5,0.1,-0.9,-1.9,-3.4,-5.1,-6.9,-8.5,-9.3,-10,-10.5,-10.7,-10.7,-11.1,-11.6,-12.1,-12.6,9.4,8,6.6,5.5,4.7,3.5,2.5,1.5,0.5,-1.3,-3.1,-4.9,-6.5,-7.1,-7.6,-8,-8.4,-8.8,-9.3,-10,-11.3,10.4,10,8.7,7.6,6.9,6.7,5.7,4.4,3.3,2.6,0.8,-1.3,-3.2,-4.4,-4.9,-5.4,-5.9,-6.4,-6.9,-8.2,-9.8,11.2,10.8,10.4,9.3,8.6,8.4,8.2,6.6,5.5,4.9,4,1.6,-0.2,-1.6,-2.3,-2.8,-3.3,-3.8,-5,-6.5,-8,11.9,11.3,10.7,10.3,9.7,9.1,8.5,8.2,7.1,6.1,5,4,2.2,0.9,0.1,-0.2,-0.7,-2,-3.3,-4.5,-6.1,11.9,11.3,10.7,10.4,10,9.2,8.6,8.2,8,6.9,5.8,4.9,4.1,2.8,2,1.8,1,-0.4,-1.7,-2.8,-5,10.6,10.9,10.5,9.8,9.2,8.9,8.3,7.8,7.6,7.5,6.5,5.5,4.7,4.1,3.4,2.6,1.9,1,-0.3,-2.2,-4.3,9.3,9.6,9.5,8.8,8.2,7.8,7.6,7.1,6.8,6.8,6.9,5.8,5,4.5,4.1,3.4,2.6,1.9,0.5,-1.5,-3.6,8,8,7.7,7.4,6.9,6.5,6.2,6.1,5.9,5.8,5.8,5.8,5,4.5,4.2,4.1,3.4,2.1,0.8,-0.6,-2.8,6.3,6.2,5.9,5.6,5.3,5,4.7,4.6,4.8,4.8,4.8,4.8,4.8,4.3,4,4,3.6,2.4,1.1,-0.3,-2.5,4.1,4.3,4.1,3.7,3.4,3.3,3,3.1,3.4,3.7,3.8,3.8,3.8,3.8,3.5,3.4,3.1,2.6,1.3,-0.6,-2.6,2,2.2,2.1,1.7,1.4,1.2,1.4,1.5,1.8,2.2,2.7,2.8,2.8,2.8,3,2.9,2.6,2.2,1.3,-0.6,-2.6]
  }
};

const design = {
  tone: { wall: 'f2f1ec', trim: 'eeede7', roof: '8d9092', base: 'd8d6ce', glass: '35424c', door: '2f5f93' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'metal_standing_seam', base: 'stucco' },
  masses: [
    {
      of: { ring: [[1.1,3.4],[-1.5,5.6],[-9.7,-3.7],[-5.7,-7.3],[-1.7,-2.6],[-2.8,-1.1],[-3,0.5],[-2.6,2],[-1.3,2.9]] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 0.7, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.45, h: 0.35 } }
    },
    {
      of: { ring: [[-107.9,-31.4],[-105.9,-46.6],[-87.2,-44],[-89.3,-28.9]] },
      h: 3.6,
      floors: 1,
      color: 'a8a293',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3, color: '8d9092' }
    },
    {
      of: { ring: [[-103.5,-25.2],[-89.1,-23.6],[-90,-17.9],[-104.2,-19.7]] },
      h: 3.2,
      floors: 1,
      color: 'a8a293',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3, color: '8d9092' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 13.8,
      r: 3.35,
      top: 2.35,
      curve: 0,
      color: 'f4f3ee',
      door: false,
      windows: { n: 2, deg: [0,250], from: 5.5, to: 11, w: 0.55, h: 1.2 },
      gallery: { out: 0.85, style: 'corbel', color: '22252a' },
      lantern: { r: 1.6, h: 2.1, sill: 0.8, n: 12, color: 'dcdcd6', roof: 'c4c6c4', top: 'dome', rise: 0.9, vane: true }
    },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: 'e6e5df',
      layers: [[11.6,2.52],[11.62,2.72],[11.85,2.72],[11.87,2.52]]
    },
    { t: 'chimneys', at: [[-100,-38,5.8,0.8,0.8,8],[-92,-36,5.8,0.8,0.8,8],[-96,-21,5,0.7,0.7,6]], color: 'e8e6de' }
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
