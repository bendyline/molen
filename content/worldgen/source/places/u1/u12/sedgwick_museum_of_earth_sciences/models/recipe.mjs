// Sedgwick Museum of Earth Sciences: The Sedgwick Museum on the Downing Site in Cambridge: long ranges of red-brown brick with pale stone mullioned windows, three great arches in the court front, steep tiled roofs with white dormers and a carved stone doorway with two iguanodons.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sedgwick_museum_of_earth_sciences',
  title: 'Sedgwick Museum of Earth Sciences',
  anchor: [0.12209408,52.20289828],
  heading: -22.694,
  description: 'The Sedgwick Museum on the Downing Site in Cambridge: long ranges of red-brown brick with pale stone mullioned windows, three great arches in the court front, steep tiled roofs with white dormers and a carved stone doorway with two iguanodons.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[24.25,-25.25],[-35.91,-24.62],[-35.53,-16.53],[-29.14,-16.63],[-28.9,-14.35],[-8.44,-14.92],[-8.39,-13.11],[-6.68,-12],[-4.37,-11.83],[-2.65,-13.1],[-2.65,-15.47],[16.05,-15.59],[21.48,6.52],[19.71,6.97],[18.11,8.87],[19.05,11.85],[21.42,12.84],[23.04,12.73],[25.82,24.6],[36.01,22.52]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 10,
  tone: { wall: '97604a', trim: 'c3ac88', roof: '8a5444', base: 'b09a7c', glass: '2f3a42', door: '6a4a32' },
  mat: { wall: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [4.4,4.8,2.8],
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.7,
        sillAt: 0.14,
        lights: [3,4],
        head: 'flat',
        surround: 'flat',
        frame: 'd8c9a8',
        trim: 'c3ac88'
      },
      base: { h: 1, out: 0.12 },
      courses: true,
      quoins: 'c3ac88',
      cornice: 'classical',
      roof: { type: 'gable', pitch: 46, over: 0.3, maxGable: 18, gableColor: '97604a' }
    },
    {
      of: { rect: [-32.2,-20.6,7.6,9.4,0] },
      y: 0.02,
      h: 15.4,
      floors: 4,
      face: { style: 'tudor', bay: 3, w: 1.6, h: 0.6, lights: [3,3], head: 'flat', surround: 'hood', frame: 'd8c9a8' },
      quoins: 'c3ac88',
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.2, verge: 'coped', gableColor: '97604a' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 10,
      depth: 0.9,
      h: 5,
      bay: 6,
      w: 4,
      open: 4.3,
      thick: 0.9,
      head: 'round',
      color: 'b9a280',
      roof: 0
    },
    { t: 'box', at: [0.75,1.7,-15.42], size: [3.6,3.4,0.14], color: '211c19' },
    { t: 'box', at: [6.75,1.7,-15.42], size: [3.6,3.4,0.14], color: '211c19' },
    { t: 'box', at: [12.75,1.7,-15.42], size: [3.6,3.4,0.14], color: '211c19' },
    { t: 'dormers', mass: 0, edge: 10, n: 5, w: 1.7, h: 1.7, in: 0.8, roof: 'gable', color: 'ece8dc' },
    { t: 'dormers', mass: 0, edge: 4, n: 5, w: 1.6, h: 1.5, in: 0.8, roof: 'gable', color: 'ece8dc' },
    { t: 'portal', mass: 0, edge: 11, u: 0.5, w: 4.2, h: 5.6, d: 0.7, doorW: 2.2, doorH: 3.8, rise: 1.6 },
    {
      t: 'chimneys',
      at: [[-20,-23,21,2,1],[0,-23,21,2,1],[14,-22,21,2,1],[26,-6,21,1,2],[31,14,21,1,2]],
      pots: true,
      color: '8c5241'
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
