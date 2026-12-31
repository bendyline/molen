// Omni La Costa Resort & Spa: The main hotel range of the Omni La Costa resort in Carlsbad: white stucco wings of three storeys round a garden court, dark-framed windows, arched ground-floor doors and low red tile hip roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'omni_la_costa_resort_spa',
  title: 'Omni La Costa Resort & Spa',
  anchor: [-117.26618708,33.09200195],
  heading: 69.444,
  description: 'The main hotel range of the Omni La Costa resort in Carlsbad: white stucco wings of three storeys round a garden court, dark-framed windows, arched ground-floor doors and low red tile hip roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-33.43,30.65],[-33.72,27.87],[-32.14,27.93],[-32.55,21.9],[-31.99,21.84],[-31.94,20.26],[-28.69,20.14],[-29.19,12.21],[-32.44,12.32],[-32.3,10.51],[-29.27,10.31],[-29.81,1.02],[-33.14,1.37],[-33.29,-5.36],[-32.29,-6.59],[-24.12,-6.99],[-23.77,-1.52],[-15.93,-1.79],[-16.19,-7.49],[-14.28,-7.59],[-13.94,-2.11],[-6,-2.6],[-6.11,-8],[1.96,-8.17],[2.17,-3.02],[-1.4,-2.76],[-0.99,5.42],[8.29,4.89],[8.14,2.43],[14.41,2.1],[14.7,7.03],[15.49,7.06],[15.99,19.26],[20.03,19.17],[20.44,25.21],[15.51,25.5],[13.14,23.28],[10.25,26.73],[12.47,28.63],[12.5,29.98],[16.87,29.75],[17.02,32.21],[20.82,32.03],[20.76,31.47],[29.16,31.15],[29.07,29.25],[45.64,28.51],[45.18,17.66],[47.31,17.66],[46.76,4.89],[44.39,4.8],[43.65,-9.64],[34.7,-9.26],[34.55,-11.71],[29.96,-11.57],[24.36,-16.6],[11.13,-16.23],[1.56,-24.89],[1.59,-25.68],[0.56,-25.79],[-6.88,-32.32],[-17.51,-31.77],[-16.65,-18.36],[-37.59,-17.39],[-38.91,-16.01],[-39.76,-16.61],[-44.39,-11.39],[-43.39,-10.48],[-44.62,-9.34],[-44.09,2.08],[-47.35,2.2],[-46.72,11.24],[-43.47,11.12],[-43.39,13.03],[-46.87,13.05],[-46.02,28.6],[-42.78,28.48],[-42.63,30.94]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'e9e4d8', trim: 'f3efe6', roof: 'a2573f', base: 'c9c0ac', glass: '35424a', door: '4a3a2e' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: 3,
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.6,
        h: 0.62,
        lights: [2,2],
        surround: 'flat',
        trim: 'f2eee4',
        frame: '4a4038',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'none', frame: '4a4038' } }
      },
      base: { h: 0.5, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { rect: [33,8,17,17,0] },
      y: 10.4,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.6, h: 0.62, lights: [2,2], surround: 'none', trim: 'f2eee4', frame: '4a4038' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    },
    {
      of: { rect: [-1,-18,13,13,0] },
      y: 10.4,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.6, h: 0.62, lights: [2,2], surround: 'none', trim: 'f2eee4', frame: '4a4038' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    }
  ],
  bury: 0.9,
  parts: []
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
