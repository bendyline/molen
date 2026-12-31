// Sunnyvale Heritage Park Museum: The Sunnyvale Heritage Park Museum, a replica of the Murphy family house: a cream two-storey farmhouse with white railed verandas on both floors and a green hipped roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sunnyvale_heritage_park_museum',
  title: 'Sunnyvale Heritage Park Museum',
  anchor: [-122.02550649,37.35645579],
  heading: 43.025,
  description: 'The Sunnyvale Heritage Park Museum, a replica of the Murphy family house: a cream two-storey farmhouse with white railed verandas on both floors and a green hipped roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'ece4cc', trim: 'f6f4ee', roof: '6c8072', base: 'b8aa98', glass: '37424a', door: '4a3428' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [0,-1.8,29.4,14.8,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.3, w: 1.1, h: 0.6, lights: [2,3], trim: 'f6f4ee', frame: 'f6f4ee' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'f6f4ee',
      roof: { type: 'hip', pitch: 25, over: 0.6 }
    },
    {
      of: { rect: [12.3,8.2,5.2,8,0] },
      h: 6.8,
      floors: 2,
      y: 0.02,
      face: { style: 'georgian', bay: 2.6, w: 1.1, h: 0.6, lights: [2,3], frame: 'f6f4ee' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'f6f4ee',
      roof: { type: 'hip', pitch: 25, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: [0],
      depth: 2.6,
      h: 3.2,
      bay: 2.9,
      r: 0.12,
      order: 'square',
      rise: 0.15,
      color: 'f6f4ee',
      roof: 0,
      rail: true
    },
    {
      t: 'veranda',
      mass: 0,
      edges: [0],
      depth: 2.6,
      y: 3.45,
      open: true,
      h: 3,
      bay: 2.9,
      r: 0.11,
      order: 'square',
      rise: 0.35,
      color: 'f6f4ee',
      roofColor: '6c8072',
      rail: true
    },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 1.6, h: 2.7, color: '4a3428' },
    { t: 'door', mass: 0, edge: 0, u: 0.5, y: 3.4, w: 1.4, h: 2.5, color: '4a3428' },
    { t: 'chimneys', at: [[-8,-2,11,0.9,0.9],[8,-2,11,0.9,0.9]] }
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
