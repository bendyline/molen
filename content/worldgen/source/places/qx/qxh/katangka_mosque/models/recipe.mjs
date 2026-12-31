// Katangka Mosque: Katangka Mosque in Gowa: white walls under two red-brown tiled roofs with a square white lantern between them, a green-framed veranda on the street sides and a low white fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'katangka_mosque',
  title: 'Katangka Mosque',
  anchor: [119.4512901,-5.1906924],
  heading: 97,
  description: 'Katangka Mosque in Gowa: white walls under two red-brown tiled roofs with a square white lantern between them, a green-framed veranda on the street sides and a low white fence.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.44,-15.67],[0.5,-15.41],[-7.46,-4.54],[-11.24,6.11],[-12.74,15.88],[11.86,16.16],[12.53,-5.2],[12.22,-12.65]]
    }
  ],
  parts: [],
  ground: {
    x: -18.9,
    z: -20.9,
    step: 6,
    nx: 7,
    h: [0.7,0.9,0.8,0.6,0.3,0.1,0,0.5,0.8,0.8,0.4,0.1,-0.1,-0.2,0.3,0.5,0.5,0.3,0,-0.1,-0.3,0.1,0.2,0.3,0.1,0,-0.1,-0.4,-0.1,0,0,-0.1,-0.1,-0.2,-0.4,-0.2,-0.2,-0.1,-0.2,-0.3,-0.4,-0.6,-0.4,-0.3,-0.1,-0.3,-0.5,-0.7,-0.8,-0.6,-0.4,-0.2,-0.3,-0.6,-0.9,-1,-0.9,-0.6,-0.4,-0.5,-0.8,-1.2,-1.3]
  }
};

const design = {
  front: 2,
  tone: { wall: 'e8e6dc', trim: '3f8a72', roof: '8a4638', base: 'b4ab9c', glass: '3b6a70', door: '2f5a4a' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      grow: -2.4,
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.5, h: 0.6, lights: [2,3] },
      base: { h: 0.5, out: 0.25 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, top: 3.6, over: 1.4 }
    },
    {
      of: { rect: [1.2,2,9,9,0] },
      y: 6.9,
      h: 3.2,
      floors: 1,
      face: { style: 'georgian', bay: 2.5, w: 1.2, h: 0.56, surround: 'flat' },
      base: false,
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 4, over: 1.1 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: [1,2,3],
      depth: 2.2,
      h: 3.2,
      bay: 2.6,
      r: 0.1,
      order: 'square',
      roof: 0.8,
      roofColor: '6f8a7c',
      rail: 0.9
    },
    { t: 'finial', at: [1.2,2], y: 13.9, h: 1.5, kind: 'ball', color: 'd8d4c8' },
    { t: 'wall', path: [[-2,-16.6],[-9.4,-6.8],[-13.4,6.6],[-14.6,17]], h: 1.1, thick: 0.25, color: 'e8e6dc' },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'e8e6dc',
      at: [[-2,0,-16.6,0.55,1.7,0.55],[-5.7,0,-11.7,0.55,1.7,0.55],[-9.4,0,-6.8,0.55,1.7,0.55],[-11.4,0,-0.1,0.55,1.7,0.55],[-13.4,0,6.6,0.55,1.7,0.55],[-14,0,11.8,0.55,1.7,0.55],[-14.6,0,17,0.55,1.7,0.55]]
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
