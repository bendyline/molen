// Fugen Nuclear Power Plant: Fugen at Tsuruga: a tall cream cylindrical containment with a flat rimmed top, joined to stepped cream plant blocks, with a white stack on the hillside behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fugen_nuclear_power_plant',
  title: 'Fugen Nuclear Power Plant',
  anchor: [136.01638889,35.75444444],
  heading: 0,
  description: 'Fugen at Tsuruga: a tall cream cylindrical containment with a flat rimmed top, joined to stepped cream plant blocks, with a white stack on the hillside behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-39.8,-3.88],[-50.94,4.35],[-20.66,44.82],[-25.26,48.21],[-18.47,57.42],[-3.45,46.03],[-6.36,59.6],[9.88,62.99],[13.99,44.09],[19.81,40.7],[24.41,33.67],[26.35,25.68],[25.38,21.07],[67.54,-9.94],[16.18,-78.76],[-55.55,-24.97],[-54.34,-23.51],[-63.79,-16.48],[-76.39,-33.45],[-79.05,-31.27],[-88.5,-43.87],[-98.68,-36.35],[-102.56,-27.39],[-99.89,-15.76],[-84.87,4.35],[-52.16,-20.36]]
    }
  ],
  parts: [],
  ground: {
    x: -114.2,
    z: -82.9,
    step: 8,
    nx: 25,
    h: [18.4,14.8,11.2,7.7,5.1,2.8,1.5,0.3,-0.5,-1.1,-1.4,-1.7,-2.3,-2.6,-2.6,-2.6,-2.6,-2.8,-3.1,-3.6,-4.2,-4.6,-5,-5.1,-5.1,16.8,13.2,9.6,6.1,3.8,1.7,0.7,-0.1,-0.4,-0.5,-0.5,-0.7,-1.1,-1.3,-1.3,-1.5,-1.7,-2.1,-2.7,-3.3,-3.9,-4.4,-5,-5.1,-5.1,15.8,12.2,8.6,5.2,3.4,1.7,0.7,0,0.3,0.5,0.5,0.5,0.3,0.2,0.2,-0.2,-0.9,-1.8,-2.6,-3.3,-3.9,-4.4,-5,-5.1,-5.1,14.8,11.2,8,5,3.5,2,1.1,0.6,1.2,1.5,1.5,1.5,1.5,1.5,1.3,0.7,-0.5,-1.6,-2.6,-3.3,-3.9,-4.3,-4.7,-4.9,-5.1,13.7,10.2,7.8,5.6,4,2.6,2,1.6,2.2,2.6,2.6,2.6,2.6,2.4,1.9,1,-0.4,-1.6,-2.6,-3.3,-3.9,-4.1,-4.2,-4.6,-5,13,9.5,7.6,5.9,4.6,3.4,2.7,2.4,2.9,3.3,3.3,3.3,3.3,3,2.3,1.2,-0.3,-1.6,-2.6,-3.3,-3.9,-4,-4,-4.3,-4.7,12.4,9,7.4,5.9,5.2,4.4,3.5,2.9,3.4,3.7,3.7,3.7,3.7,3.3,2.4,1.2,-0.3,-1.6,-2.6,-3.3,-3.9,-4,-4,-4.1,-4.2,12.6,9.1,7.5,5.9,5.2,4.5,3.6,3.1,3.4,3.7,3.8,3.8,3.4,2.9,2,0.9,-0.4,-1.6,-2.6,-3.2,-3.6,-3.7,-3.7,-3.8,-4,13.1,9.7,7.7,5.9,4.9,4,3.4,3,3.1,3.3,3.7,3.6,2.7,2,1.4,0.6,-0.5,-1.6,-2.6,-3,-3.1,-3.1,-3.1,-3.5,-3.9,13.8,10.2,8.1,6.2,4.9,3.8,3.3,3,3,3,3.1,2.9,2,1.4,0.9,0.2,-0.6,-1.5,-2.3,-2.7,-2.9,-3,-3,-3.4,-3.9,14.6,10.6,8.6,6.6,5.1,3.8,3.3,3,3,2.9,2.4,2,1.4,0.9,0.3,-0.2,-0.7,-1.3,-1.9,-2.4,-2.8,-3,-3,-3.4,-3.9,15.7,11.9,9.7,7.5,6,4.6,3.9,3.3,3.1,2.8,2.3,1.7,1,0.4,-0.2,-0.7,-1.2,-1.6,-1.9,-2.2,-2.5,-2.7,-2.9,-3.5,-4.3,17,13.5,10.9,8.5,7,5.6,4.6,3.7,3.3,2.8,2.3,1.5,0.6,-0.2,-0.7,-1.2,-1.7,-2,-2,-2.1,-2.1,-2.4,-2.9,-3.8,-4.8,18.4,15,12.2,9.5,7.8,6.2,5.1,4.2,3.5,2.8,2.3,1.4,0.2,-0.7,-1.2,-1.6,-1.9,-2.2,-2.4,-2.6,-2.8,-3.2,-3.7,-4.7,-5.7,19.7,16.6,13.5,10.5,8.5,6.7,5.7,4.6,3.7,2.8,2.3,1.3,-0.1,-1.2,-1.7,-2,-2,-2.3,-2.7,-3.2,-3.7,-4.3,-4.8,-5.7,-6.8,20.5,17.2,14.3,11.5,9.5,7.6,6.4,5.2,4.1,3.1,2.1,0.9,-0.6,-1.7,-2.2,-2.6,-2.8,-3.2,-3.7,-4.4,-5.2,-5.8,-6.3,-7.4,-8.7,21.2,17.7,15.1,12.5,10.5,8.6,7.1,5.7,4.6,3.4,1.9,0.4,-1.2,-2.2,-2.7,-3.2,-3.7,-4.3,-4.8,-5.7,-6.7,-7.3,-7.8,-9.1,-10.7,21.3,18.2,15.6,13.1,11.1,9.1,7.6,6.1,4.8,3.4,1.9,0.3,-1.5,-2.8,-3.6,-4.3,-4.8,-5.4,-6.2,-7.2,-8.2,-9,-9.7,-11,-12.3,21.4,18.8,16.2,13.7,11.6,9.7,8.1,6.5,5,3.4,1.9,0.2,-1.8,-3.5,-4.6,-5.3,-5.8,-6.6,-7.6,-8.7,-9.7,-10.7,-11.7,-12.8,-13.9,21.6,19.3,17,14.7,12.9,11.1,9.3,7.5,5.7,4,2.4,0.6,-1.7,-3.7,-5.3,-6.4,-6.8,-7.6,-8.7,-9.5,-10.3,-11.4,-12.8,-13.9,-14.9]
  }
};

const design = {
  tone: { wall: 'e2dccb', trim: 'c8c2b0', roof: '98958c', base: '8c887e', glass: '40484e' },
  mat: { wall: 'concrete_plain', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: 3,
      face: { style: 'modern', bay: 5, w: 1.8, h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[16.2,-72],[-36,-33],[-12,-2],[40,-41]] },
      y: 14,
      h: 12,
      floors: 2,
      face: { style: 'modern', bay: 7, w: 1.4, h: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[40,-40],[4,-13],[26,16],[60,-10]] },
      y: 14,
      h: 5,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [5,25],
      layers: [[0,19],[46,19],[46,19.8],[49,19.8],[49,18.6],[48,18.4],[48.6,0.4]],
      color: 'e8e3d2',
      near: 0,
      n: 24
    },
    { t: 'turned', at: [5,25], layers: [[43,19.2],[43.6,19.2]], color: 'c8c2b0', near: 1, n: 32 },
    { t: 'turned', at: [-108,-68], layers: [[0,2.2],[7.75,2.1175]], color: 'eeece6', near: 0, n: 6 },
    { t: 'turned', at: [-108,-68], layers: [[7.75,2.1175],[15.5,2.035]], color: 'b4544a', near: 0, n: 6 },
    { t: 'turned', at: [-108,-68], layers: [[15.5,2.035],[23.25,1.9525000000000001]], color: 'eeece6', near: 0, n: 6 },
    { t: 'turned', at: [-108,-68], layers: [[23.25,1.9525000000000001],[31,1.87]], color: 'b4544a', near: 0, n: 6 },
    { t: 'turned', at: [-108,-68], layers: [[31,1.87],[38.75,1.7875]], color: 'eeece6', near: 0, n: 6 },
    { t: 'turned', at: [-108,-68], layers: [[38.75,1.7875],[46.5,1.7050000000000003]], color: 'b4544a', near: 0, n: 6 },
    {
      t: 'turned',
      at: [-108,-68],
      layers: [[46.5,1.7050000000000003],[54.25,1.6225000000000003]],
      color: 'eeece6',
      near: 0,
      n: 6
    },
    { t: 'turned', at: [-108,-68], layers: [[54.25,1.6225000000000003],[62,1.54]], color: 'b4544a', near: 0, n: 6 },
    { t: 'turned', at: [-86,-58], layers: [[0,5],[12,5],[13,0.4]], color: 'e8e6e0', near: 1, n: 14 }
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
