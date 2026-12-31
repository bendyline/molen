// American Legation, Tangier: White Moorish house in the medina with a crenellated flat roof, an inner court of pointed arched windows under green tile eaves and a dark green door with a tiled hood and seal.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'american_legation_tangier',
  title: 'American Legation, Tangier',
  anchor: [-5.81105312,35.78348624],
  heading: -42.274,
  description: 'White Moorish house in the medina with a crenellated flat roof, an inner court of pointed arched windows under green tile eaves and a dark green door with a tiled hood and seal.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e8e4d8', trim: 'f0ede2', base: 'd5cfc0', roof: 'b9a48c', glass: '2c3a46', door: '1f4a3c' },
  mat: { wall: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-12.7,-1.2],[-8.2,4.5],[11.1,10.3],[15.7,5],[13.9,-10.1],[-16.1,-10.2]],
        holes: [[[-7,-6],[6,-6],[6,3],[-7,3]]]
      },
      h: 10,
      floors: [4.2,3.2,2.6],
      face: {
        style: 'islamic',
        bay: 3.6,
        w: 1.1,
        h: 0.55,
        surround: 'none',
        rows: { "0": { head: 'flat', w: 1, h: 0.4, sillAt: 0.35 }, "2": { head: 'round', w: 0.8, h: 0.55 } }
      },
      faces: { "1": { style: 'islamic', bay: 5, w: 0.9, h: 0.5, n: 3, rows: { "0": 'blank' } } },
      courtFace: { style: 'islamic', bay: 3.6, w: 2, h: 0.75, head: 'pointed', frame: '5a3a2a', glass: '31506a' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.45, gap: 0.35, h: 0.4 } }
    },
    {
      of: { ring: [[-7,-9.5],[-14.5,-9.5],[-14.5,-3.5],[-7,-3.5]] },
      h: 13,
      floors: [4,3,3,3],
      y: 0.02,
      face: { style: 'islamic', bay: 3, w: 1, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'door', edge: 1, u: 0.5, w: 1.7, h: 3, color: '1f4a3c', surround: 'flat', steps: 2 },
    { t: 'canopy', edge: 1, u: 0.5, w: 3, depth: 0.9, y: 4.1, color: '6f6a5e' },
    { t: 'rose', edge: 1, u: 0.5, y: 3.62, r: 0.42, petals: 8, glass: 'b03a2e' },
    { t: 'canopy', edge: 1, u: 0.18, w: 1.8, depth: 0.45, y: 6.6, color: '3f6f58' },
    { t: 'canopy', edge: 1, u: 0.82, w: 1.8, depth: 0.45, y: 6.6, color: '3f6f58' },
    { t: 'boxes', slot: 'trim', color: '3f6f58', at: [[-0.5,7.45,-5.55,13,0.22,0.9,0],[-0.5,4.1,-5.75,13,0.14,0.5,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b8b0a0',
      at: [[-0.5,0,-1.5,2.4,0.6,2.4,0],[-0.5,0.6,-1.5,0.4,0.8,0.4,0],[-0.5,1.4,-1.5,1.3,0.25,1.3,0]]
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
