// Palace of Fine and Decorative Arts: Building 3 on Treasure Island, built in 1938 as a Pan American hangar and used as the exposition Palace of Fine and Decorative Arts: a cream Art Deco block with a vaulted roof, corner pylons and fluted entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_fine_and_decorative_arts',
  title: 'Palace of Fine and Decorative Arts',
  anchor: [-122.36586868,37.81939962],
  heading: -27.80145878,
  description: 'Building 3 on Treasure Island, built in 1938 as a Pan American hangar and used as the exposition Palace of Fine and Decorative Arts: a cream Art Deco block with a vaulted roof, corner pylons and fluted entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-68.43,41.51],[-56.71,41.54],[-56.63,42.39],[-49.99,42.42],[-49.87,51.82],[37.49,51.49],[37.6,41.68],[44.67,41.41],[44.71,39.83],[67.82,39.48],[68.19,-50.72],[45.6,-50.36],[45.63,-51.94],[24.75,-51.76],[24.65,-51.58],[-3.33,-51.1],[-3.38,-48.99],[-6.23,-49.16],[-8.3,-45.72],[-10.34,-44.4],[-12.04,-43.69],[-14.26,-43.53],[-16.47,-43.89],[-18.35,-44.88],[-19.79,-46.18],[-21.53,-48.96],[-24.48,-48.91],[-24.44,-51.03],[-68.44,-51.03]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'e8e0c8', trim: 'f2ecda', roof: 'b4ae9e', base: 'c8bea4', glass: '3a4a52', door: '55504a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 6, w: 2, h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [0,0,104,86,0] },
      y: 9,
      h: 4,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'band',
      roof: { type: 'barrel', rise: 8, dir: 0, color: 'bdb8aa' }
    }
  ],
  parts: [
    { t: 'fins', mass: 1, y: 0.2, w: 1.3, d: 1, color: 'f0e9d4', edges: [1,3], bay: 7 },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-52,0,-43,7,20,7,0],[-52,20,-43,4.6,3,4.6,0],[-52,0,43,7,20,7,0],[-52,20,43,4.6,3,4.6,0],[52,0,-43,7,20,7,0],[52,20,-43,4.6,3,4.6,0],[52,0,43,7,20,7,0],[52,20,43,4.6,3,4.6,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4efde',
      at: [[-19.5,0,-50.6,1,14,0.9,0],[-17.3,0,-50.92,1,14.4,0.9,0],[-15.1,0,-51.24,1,14,0.9,0],[-12.9,0,-51.56,1,14.4,0.9,0],[-10.7,0,-51.88,1,14,0.9,0],[-8.5,0,-52.2,1,14.4,0.9,0],[-6.3,0,-51.88,1,14,0.9,0],[-4.1,0,-51.56,1,14.4,0.9,0],[-1.9000000000000004,0,-51.24,1,14,0.9,0],[0.3000000000000007,0,-50.92,1,14.4,0.9,0],[2.5,0,-50.6,1,14,0.9,0]]
    },
    { t: 'boxes', slot: 'wall', at: [[-8.5,14.4,-50.6,25,1.6,3,0]] },
    { t: 'boxes', slot: 'glass', color: '2c3a42', at: [[-8.5,0,-52,18,4,0.4,0]] }
  ],
  bury: 0.97
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
