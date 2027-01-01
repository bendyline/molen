// Dalkeith Palace: Dalkeith Palace, the early eighteenth-century house of the Dukes of Buccleuch: brown sandstone ranges round a deep entrance court, the centre faced with giant Corinthian pilasters under a wide pediment, with hipped roofs and many chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dalkeith_palace',
  title: 'Dalkeith Palace',
  anchor: [-3.06780761,55.89948823],
  heading: -71.565,
  description: 'Dalkeith Palace, the early eighteenth-century house of the Dukes of Buccleuch: brown sandstone ranges round a deep entrance court, the centre faced with giant Corinthian pilasters under a wide pediment, with hipped roofs and many chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[33.67,1.4],[34.1,0.56],[34.15,-1.4],[32.93,-2.93],[35.26,-19.76],[28.22,-20.77],[27.58,-16.86],[-5.87,-21.41],[-8.84,-14.43],[-12.6,-14.05],[-13.17,-11.57],[-16.09,-11.83],[-16.36,-11.03],[-30.17,-13.31],[-31.44,-3.89],[-13.87,-1.45],[-15.03,6.7],[-24.13,5.33],[-24.03,4.06],[-34.04,2.63],[-34.83,8.18],[-31.12,8.71],[-31.7,12.25],[-27.41,12.94],[-28.42,21.05],[-17.52,18.29],[-17.1,14.8],[-2.48,16.81],[-1.53,10.14],[-0.58,10.35],[1.16,-1.35],[1.76,-1.19],[2.28,-0.13],[3.39,0.56],[4.5,0.19],[5.4,-0.82],[14.51,0.56],[15.03,1.62],[16.1,2.15],[17.26,1.93],[18,0.98],[19.85,1.25],[18.16,13.64],[21.86,14.16],[20.97,19.93],[33.93,21.79],[34.89,15.65],[30.44,15.01],[32.14,2.62]]
    }
  ],
  parts: []
};

const design = {
  front: 35,
  tone: { wall: '8c765a', trim: 'a89272', roof: '565c64', base: '6e604c', door: '2e2e30' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: [2.4,4.2,4,3],
      face: { style: 'georgian', bay: 3.1, w: 1.25, h: 0.64, lights: [3,4], surround: 'flat', frame: 'e6e2d6', trim: 'a89272' },
      courses: [1],
      cornice: 'classical',
      quoins: 'a89272',
      base: { h: 0.5, color: '6e604c' },
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [10,-1.7,15.600000000000001,6.6,0] },
      h: 14.2,
      floors: [2.4,4.2,4,3.6],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.25,
        h: 0.64,
        lights: [3,4],
        surround: 'flat',
        frame: 'e6e2d6',
        trim: 'a89272',
        n: 5
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      pilasters: { bay: 3.1, w: 0.7, d: 0.28, y: 2.4, color: 'a89272', edges: [0] },
      base: { h: 0.5, color: '6e604c' },
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.2, verge: 'none' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.8, h: 3.2, y: 2.4, steps: 0, color: '2e2e30' },
    { t: 'steps', mass: 1, edge: 0, w: 4, n: 7, h: 2.4, out: 0.8 },
    { t: 'flag', at: [10,-3], y: 17.2, h: 5, color: '2c4a8a' },
    {
      t: 'chimneys',
      at: [[-27,-9,21.4,2.4,1,90],[-27,-5,21.4,2.4,1,90],[-18,6,21,2,1],[-22,16,20.6,2.2,1],[-8,-8,21.6,2.6,1],[-8,8,21.2,2.4,1],[2,-12,21.4,2.4,1],[18,-12,21.4,2.4,1],[28,-13,21.4,2.4,1,90],[28,-2,21.4,2.4,1,90],[27,9,21,2,1],[27,17,20.4,2.2,1]]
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
