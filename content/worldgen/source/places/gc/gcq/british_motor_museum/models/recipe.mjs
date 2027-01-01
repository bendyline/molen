// British Motor Museum: The British Motor Museum at Gaydon, opened as the Heritage Motor Centre in 1993: a long curved front of brown brick banded with pale stone and set with tall narrow windows, and an entrance marked by two tall stone piers, a steel beam with the name and two red flags.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'british_motor_museum',
  title: 'British Motor Museum',
  anchor: [-1.48036986,52.18888125],
  heading: -77.471,
  description: 'The British Motor Museum at Gaydon, opened as the Heritage Motor Centre in 1993: a long curved front of brown brick banded with pale stone and set with tall narrow windows, and an entrance marked by two tall stone piers, a steel beam with the name and two red flags.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-26.79,41.38],[-18.06,46.94],[-3.36,50.6],[10.81,50.27],[23.66,46.48],[34.42,40.9],[40.71,34.62],[49.07,22.45],[51.99,14.49],[54.29,4.6],[54.3,-5.52],[49.39,-25.06],[54.83,-27.58],[50.96,-39.1],[44.92,-37.57],[41.15,-47.8],[11.31,-37.78],[3.66,-40.96],[5.81,-49.88],[-2.83,-50.77],[-15.66,-47.73],[-26.76,-39.46],[-20.58,-32.77],[-24.82,-26.57],[-55.58,-17.3],[-48.3,12.97],[-43.43,23.88],[-36.42,32.64]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: '86644e', trim: 'c6bca6', roof: '7a7c7e', base: '968a78', glass: '2c3840', door: '24292c' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "1": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "2": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "3": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "4": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "5": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "6": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "7": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "8": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "9": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "24": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "25": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "26": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 },
        "27": { style: 'slits', bay: 3.6, w: 1, h: 0.62, frame: 'd4ccb8', surround: 'flat', edge: 0.8 }
      },
      base: { h: 0.6, out: 0.12 },
      cornice: 'band',
      corniceColor: 'c6bca6',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [2,2,30,28,0] },
      y: 8.4,
      h: 0.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'saucer', rise: 2.4, color: '8d9092' }
    },
    {
      of: { rect: [3.8,51,15,3.4,-1.4] },
      h: 9.6,
      floors: 1,
      color: 'c6bca6',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'ded6c2',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'bands',
      mass: 0,
      edges: [0,1,2,3,4,5,6,7,8,9,24,25,26,27],
      ys: [1.5,2.7,6.3],
      h: 0.35,
      d: 0.08,
      color: 'c6bca6'
    },
    { t: 'door', mass: 2, edge: 0, w: 6.4, h: 4.6, color: '24292c' },
    { t: 'box', at: [-1.6,0,55], size: [1.3,12.6,1.3], color: 'bdb4a0' },
    { t: 'box', at: [9.2,0,55], size: [1.3,12.6,1.3], color: 'bdb4a0' },
    { t: 'box', at: [3.8,10.1,55], size: [13.6,0.35,0.5], color: '4c5256' },
    {
      t: 'sign',
      at: [3.8,55.72],
      deg: 0,
      text: 'BRITISH MOTOR MUSEUM',
      h: 0.9,
      y: 10.6,
      w: 13,
      color: 'f0ece0',
      board: '2e3438'
    },
    { t: 'flag', at: [-1.6,55], y: 12.6, h: 6, color: 'b8262e' },
    { t: 'flag', at: [9.2,55], y: 12.6, h: 6, color: 'b8262e' }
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
