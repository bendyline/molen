// World Kite Museum: The World Kite Museum in Long Beach, Washington, a short walk from the beach: a two-storey wooden building with a dark shingle roof, a north wing and paving on its east side. The museum moved here in 2005.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'world_kite_museum',
  title: 'World Kite Museum',
  anchor: [-124.05804455,46.34556454],
  heading: 0,
  description: 'The World Kite Museum in Long Beach, Washington, a short walk from the beach: a two-storey wooden building with a dark shingle roof, a north wing and paving on its east side. The museum moved here in 2005.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '7391a8', roof: '565b63', trim: 'e8e8e2', base: '9a968d', glass: '3e4a52', door: '39556b' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-20.2,9.4],[10.8,9.4],[10.8,-8],[-20.2,-8]] },
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.2, h: 0.46, head: 'flat', lights: [2,2], frame: 'e8e8e2', surround: 'flat' },
      base: { h: 0.35, out: 0.04 },
      cornice: 'none',
      quoins: 'e8e8e2',
      roof: { type: 'gable', dir: 0, pitch: 24, over: 0.6 }
    },
    {
      of: { ring: [[1.4,-8],[11,-8],[11,-13.4],[1.4,-13.4]] },
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.2, h: 0.46, head: 'flat', lights: [2,2], frame: 'e8e8e2', surround: 'flat' },
      base: { h: 0.35, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.6 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 0, x: 24, w: 7.4, h: 0.4, rise: 2.7, out: 0.8, window: true },
    { t: 'canopy', mass: 0, edge: 0, x: 24, w: 5.6, y: 2.75, depth: 1.8, color: 'e8e8e2' },
    { t: 'door', mass: 0, edge: 0, x: 24, w: 2.2, h: 2.3, lights: true, color: '39556b' },
    { t: 'bands', mass: 0, ys: [3.15], h: 0.2, d: 0.06, slot: 'trim', near: 1 },
    { t: 'boxes', slot: 'trim', near: 1, at: [[13.4,-0.1,0,5,0.2,17,0]] }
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
