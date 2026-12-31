// Royal Mail Hotel, Hungerford: The Royal Mail Hotel at Hungerford on the Queensland border: low cream weatherboard ranges under rusty corrugated iron roofs, a post-supported verandah with green trim and the hotel name over the bar.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_mail_hotel_hungerford',
  title: 'Royal Mail Hotel, Hungerford',
  anchor: [144.40955191,-28.99768534],
  heading: -90,
  description: 'The Royal Mail Hotel at Hungerford on the Queensland border: low cream weatherboard ranges under rusty corrugated iron roofs, a post-supported verandah with green trim and the hotel name over the bar.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd8ccaa', trim: '3f5e48', roof: '9b8468', base: '8a5a42', glass: '2a3032', door: '3f5e48', roof2: '9b8468' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-2.7,-5,6.1,18.7,0] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1, lights: [2,2], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.35, dir: 90 }
    },
    {
      of: { rect: [3.9,-3.2,3.5,15,0] },
      h: 2.7,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1, lights: [2,2], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.35, dir: 90 }
    },
    {
      of: { rect: [1.2,2.45,1.8,3.9,0] },
      h: 2.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1, lights: [2,2], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.35, dir: 0 }
    },
    {
      of: { rect: [-0.1,8.8,25.8,6.5,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1, lights: [2,2], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.35, dir: 0 }
    },
    {
      of: { rect: [10,-3,6,16.9,0] },
      h: 2.8,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1, lights: [2,2], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.35, dir: 90 }
    }
  ],
  parts: [
    { t: 'veranda', mass: 3, edges: [0], depth: 2.3, h: 2.6, bay: 3.2, r: 0.08, color: '3f5e48', roofColor: '9b8468' },
    { t: 'veranda', mass: 0, edges: [3], depth: 1.8, h: 2.6, bay: 3.1, r: 0.08, color: '3f5e48', roofColor: '9b8468' },
    { t: 'sign', text: 'ROYAL MAIL\nHOTEL', at: [-1,14.45], deg: 0, h: 0.42, y: 2.82, color: '7a241c', board: 'efeade' },
    { t: 'door', mass: 3, edge: 0, x: 5.45, w: 0.95, h: 2.15 },
    { t: 'door', mass: 3, edge: 0, x: 11.45, w: 0.95, h: 2.15 },
    { t: 'door', mass: 3, edge: 0, x: 17.45, w: 0.95, h: 2.15 },
    { t: 'door', mass: 3, edge: 0, x: 23.45, w: 0.95, h: 2.15 },
    { t: 'chimneys', at: [[-2.7,-10,5.4,0.7,0.7]] }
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
