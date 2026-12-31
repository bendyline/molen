// CupNoodles Museum Osaka Ikeda: The CupNoodles Museum in Ikeda: a long flat-topped wall of rough beige stone blocks cut by narrow vertical slit windows in pairs, with white lettering near the roof and a red mark.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cupnoodles_museum_osaka_ikeda',
  title: 'CupNoodles Museum Osaka Ikeda',
  anchor: [135.42662576,34.81804698],
  heading: -90,
  description: 'The CupNoodles Museum in Ikeda: a long flat-topped wall of rough beige stone blocks cut by narrow vertical slit windows in pairs, with white lettering near the roof and a red mark.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[28.16,-20.5],[28.4,-8.97],[32.33,-8.97],[32.33,-4.32],[-14.25,-4.32],[-14.49,-10.94],[-21.85,-10.94],[-21.85,-3.34],[-32.39,-3.34],[-34.35,-6.28],[-37.29,-8.73],[-37.54,-5.54],[-39.01,-5.54],[-39.01,17.74],[-37.54,17.74],[-37.78,20.93],[-33.61,17.25],[-31.41,12.6],[-22.34,12.6],[-22.34,14.56],[36.25,14.8],[36,-4.32],[35.51,-4.32],[35.51,-8.97],[38.7,-8.97],[38.7,-20.5]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c6ad90', trim: 'd8c6ac', roof: '8a857c', base: '8f7d66', glass: '2e3438', door: '2e3438' },
  mat: { wall: 'stone_ashlar', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5 },
      cornice: 'band',
      corniceColor: 'b09a80',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 19, x: 4.5, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 5.8, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 12.6, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 13.9, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 20.7, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 22, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 28.799999999999997, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 30.099999999999998, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 36.9, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 38.199999999999996, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 45, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 46.3, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 53.099999999999994, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 54.39999999999999, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 19, x: 40, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 41, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 42, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 43, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 44, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 45, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 46, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 47, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 48, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 49.3, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 50.3, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 51.3, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 52.3, y: 9.6, w: 0.62, h: 0.9, d: 0.1, color: 'f4f2ee' },
    { t: 'relief', mass: 0, edge: 19, x: 38, y: 9.5, w: 1.3, h: 1.2, d: 0.12, color: 'c4332a' },
    { t: 'relief', mass: 0, edge: 12, x: 5, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 12, x: 11, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'relief', mass: 0, edge: 12, x: 17, y: 4.6, w: 0.45, h: 4.4, d: 0.08, color: '333a40' },
    { t: 'door', mass: 0, edge: 19, x: 55, w: 5, h: 3, lights: [4,1] },
    { t: 'boxes', color: '6e5a4e', at: [[18,0,23,4.6,1.9,0.8,0]] },
    { t: 'boxes', color: 'b9bcbe', at: [[18,0.45,23.45,3.6,1.1,0.06,0]] }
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
