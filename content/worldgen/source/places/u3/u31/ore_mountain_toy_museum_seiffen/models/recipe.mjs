// Ore Mountain Toy Museum, Seiffen: The Ore Mountain Toy Museum in Seiffen: a long white three-storey house with regular windows under a dark slate mansard with dormers and a polygonal corner turret with a curved cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ore_mountain_toy_museum_seiffen',
  title: 'Ore Mountain Toy Museum, Seiffen',
  anchor: [13.44840237,50.64818481],
  heading: -2.045,
  description: 'The Ore Mountain Toy Museum in Seiffen: a long white three-storey house with regular windows under a dark slate mansard with dormers and a polygonal corner turret with a curved cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.06,8],[11.72,6.84],[25.63,-0.43],[19.41,-12.01],[14.39,-9.35],[13.49,-10.72],[7.31,-7.33],[8.02,-5.98],[4.35,-4.03],[4.05,-6.31],[2.72,-5.98],[2.04,-8.47],[2.8,-8.45],[2.84,-14.69],[-25.6,-14.19],[-25.63,-8.13],[-21.83,-8.18],[-20.53,-2.26],[-23.2,-1.79],[-22.25,3.55],[-23.97,3.87],[-23.03,9.39],[-21.13,9.08],[-20.2,14.99],[6.87,10.27],[8.72,11.47],[11.4,10.43]]
    }
  ],
  parts: []
};

const design = {
  front: 23,
  tone: { wall: 'eceae2', trim: 'd8d4c8', roof: '45464c', base: '8a857c', glass: '2c353e', door: '4a3428' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 9.8,
      floors: [3.6,3.2,3],
      face: { style: 'georgian', bay: 2.8, w: 1.15, h: 0.6, lights: [2,3], surround: 'flat', trim: 'd8d4c8', frame: 'f4f2ec' },
      base: { h: 1, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '45464c',
      roof: { type: 'mansard', lower: 1.6, lowerRise: 3, upper: 18, over: 0.5 }
    },
    {
      of: { circle: [10.6,9,2.9,8,22.5] },
      h: 12.6,
      floors: [3.6,3.2,3,2.6],
      y: 0.02,
      face: { style: 'georgian', bay: 2.2, w: 0.9, h: 0.58, frame: 'f4f2ec', trim: 'd8d4c8' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'bell', rise: 3.4, over: 0.4, color: '6e7a78', finial: 'spire' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [23,1,13], bay: 2.8, w: 1.2, h: 1.2, in: 0.5, roof: 'shed' },
    { t: 'door', mass: 0, edge: 23, u: 0.55, w: 1.8, h: 2.9, color: '4a3428', steps: 2 },
    { t: 'chimneys', at: [[-12,-2,15.6,0.8,0.8],[0,-2,15.6,0.8,0.8]] }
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
