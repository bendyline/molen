// Air Force Armament Museum: Large pale blue-grey ribbed metal hall with the museum name in dark letters and a green MOAB bomb on a stand in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'air_force_armament_museum',
  title: 'Air Force Armament Museum',
  anchor: [-86.56091962,30.46620069],
  heading: 67.62,
  description: 'Large pale blue-grey ribbed metal hall with the museum name in dark letters and a green MOAB bomb on a stand in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-17.75,20.55],[31.44,19.37],[30.55,7.32],[30,-12.94],[2.8,-12.46],[-24.45,-12.54],[-24.99,-20],[-31.88,-19.5],[-31.22,19.46]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '91a9bb', trim: '7e97aa', roof: 'a9b4bc', base: 'd6d3c8', glass: '2d3a42', door: '3c4a54' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: 1,
      face: 'blank',
      base: { h: 2.2, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 11, dir: 0, over: 0.3, maxGable: 45 }
    }
  ],
  parts: [
    { t: 'fins', mass: 0, edges: 'all', y: 2.25, h: 6.6, bay: 1.1, w: 0.22, d: 0.1 },
    { t: 'door', mass: 0, edge: 0, u: 0.88, w: 3.4, h: 3, lights: [2,2] },
    { t: 'canopy', mass: 0, edge: 0, u: 0.88, w: 6, depth: 2.4, y: 3.5 },
    { t: 'rods', color: '2e8b3e', lines: [[[-17,2.4,25],[-8,2.4,25],0.72],[[-8,2.4,25],[-6.8,2.4,25],0.45]] },
    { t: 'rods', color: 'e0c23a', lines: [[[-18,2.4,25],[-17,2.4,25],0.4]] },
    {
      t: 'rods',
      color: 'a9b0b4',
      lines: [[[-6.6,1.3,25],[-6.6,3.5,25],0.14],[[-7.4,1.5,25],[-5.8,3.3,25],0.12],[[-7.4,3.3,25],[-5.8,1.5,25],0.12]]
    },
    {
      t: 'rods',
      color: 'e6e6e2',
      lines: [
        [[-15,0,25],[-15,1.7,25],0.14],
        [[-12,0,25],[-12,1.7,25],0.14],
        [[-9,0,25],[-9,1.7,25],0.14],
        [[-16,0.3,25],[-8,0.3,25],0.14],
        [[-15,0.2,25],[-12,1.6,25],0.09],
        [[-12,0.2,25],[-9,1.6,25],0.09]
      ]
    },
    {
      t: 'sign',
      at: [-6,20.42],
      deg: -1.1,
      y: 5,
      h: 1.9,
      text: 'AIR FORCE ARMAMENT MUSEUM',
      color: '24282e',
      w: 35.8,
      weight: 0.19
    },
    { t: 'sign', at: [-13.6,25.76], deg: 0, y: 2.1, h: 0.6, text: 'MOAB', color: 'f4f4f0', w: 2.6, weight: 0.2 }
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
