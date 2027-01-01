// Amelia Island Light: Amelia Island Light at Fernandina Beach: a squat, strongly tapering white tower with black trim, a bracketed black gallery, a second small gallery round the black watch room and a black lantern with a ball on top, next to a little white gabled oil house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amelia_island_light',
  title: 'Amelia Island Light',
  anchor: [-81.4424815,30.6731704],
  heading: 1.361357,
  description: 'Amelia Island Light at Fernandina Beach: a squat, strongly tapering white tower with black trim, a bracketed black gallery, a second small gallery round the black watch room and a black lantern with a ball on top, next to a little white gabled oil house.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f2f1ec', trim: 'e8e6df', roof: '5f6062', base: 'bdb9ae', glass: '33414a', door: '222428' },
  mat: { wall: 'brick', trim: 'brick', roof: 'metal_standing_seam', base: 'brick' },
  masses: [
    {
      of: { rect: [2.4,9.9,3.6,4.6,0] },
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.2 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.25 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.1, h: 2.4, head: 'segment', color: '222428' },
    {
      t: 'beacon',
      at: [0,0],
      h: 13.4,
      r: 3.5,
      top: 1.95,
      curve: 0,
      color: 'f4f3ee',
      door: { deg: 0, w: 1.1, h: 2.4, color: '222428' },
      windows: { n: 2, deg: 0, from: 5, to: 9.5, w: 0.75, h: 1.1, frame: '6a6a6a' },
      gallery: { out: 0.8, style: 'brackets', color: '1e2023' },
      watch: { r: 1.65, h: 2.2, out: 0.4, color: '2a2c30' },
      lantern: {
        r: 1.35,
        h: 1.9,
        sill: 0.35,
        n: 8,
        color: '1e2023',
        roof: '1e2023',
        top: 'dome',
        rise: 0.85,
        ball: 0.35,
        vane: true
      }
    },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: '1e2023',
      layers: [[11.9,2.0799999999999996],[11.92,2.28],[12.120000000000001,2.28],[12.14,2.0799999999999996]]
    },
    { t: 'turned', at: [0,0], n: 24, slot: 'trim', color: '1e2023', layers: [[13,2],[13.02,2.2],[13.22,2.2],[13.24,2]] }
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
