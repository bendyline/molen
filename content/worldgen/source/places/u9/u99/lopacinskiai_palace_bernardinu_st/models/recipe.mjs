// Lopacinskiai Palace (Bernardinų st.): Lopacinskiai Palace on Bernardinų Street, Vilnius: a two-storey baroque town palace of cream and pale stone colored plaster round an open court, with moulded arched windows upstairs and a brown red tiled mansard with small dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lopacinskiai_palace_bernardinu_st',
  title: 'Lopacinskiai Palace (Bernardinų st.)',
  anchor: [25.29204141,54.68367626],
  heading: -46.12330271,
  description: 'Lopacinskiai Palace on Bernardinų Street, Vilnius: a two-storey baroque town palace of cream and pale stone colored plaster round an open court, with moulded arched windows upstairs and a brown red tiled mansard with small dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-12.34,-13.64],[-13,-17.31],[-24.15,-14.97],[-23.98,-11.55],[-30.35,-9.97],[-29.07,-0.41],[-29.37,14.47],[-15.57,14.86],[20.57,14.35],[20.88,17.41],[29.3,16.97],[28.77,13.17],[29.99,12.95],[14.23,-17.64],[6.47,-13.52],[16.57,6.46],[-11.64,7.01],[-11.8,-3.37],[-1.75,-5.37],[-4.01,-14.94]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'cfbf8e', trim: 'e9e3d2', roof: '704c40', base: '8d8878', glass: '343c44', door: '4a362a' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: [4,4.6],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.5,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'e9e3d2',
        frame: 'f0ece2',
        rows: { "0": { head: 'flat', h: 0.55, w: 1.1, surround: 'flat' } }
      },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e9e3d2',
      pilasters: { bay: 6.8, w: 0.55, d: 0.14, color: 'e9e3d2' },
      roof: { type: 'mansard', lower: 1.3, lowerRise: 2.8, upper: 24, over: 0.35 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [4,5,6,7,12,15], bay: 3.4, w: 1.05, h: 1.35, roof: 'round', near: 1 },
    { t: 'dormers', mass: 0, edges: [1,14,18], bay: 3.4, w: 1.05, h: 1.35, roof: 'round', near: 1 },
    { t: 'door', mass: 0, edge: 5, u: 0.55, w: 2.6, h: 3.2, head: 'round', surround: 'arch' },
    {
      t: 'chimneys',
      at: [[-20,-10,14,0.9,1.3],[-22,6,14,0.9,1.3],[-4,10.5,14,1.3,0.9],[12,10.5,14,1.3,0.9],[21,3,14,0.9,1.3]],
      color: 'cfbf8e'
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
