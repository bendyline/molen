// Finnish Hockey Hall of Fame: The Finnish Hockey Hall of Fame is in the Vapriikki museum centre in Tampere, a former engineering and textile works of red brick beside the Tammerkoski rapids, with tall arched windows and a taller block at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'finnish_hockey_hall_of_fame',
  title: 'Finnish Hockey Hall of Fame',
  anchor: [23.76043231,61.50306574],
  heading: 38.66,
  description: 'The Finnish Hockey Hall of Fame is in the Vapriikki museum centre in Tampere, a former engineering and textile works of red brick beside the Tammerkoski rapids, with tall arched windows and a taller block at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[30.71,18.38],[71.18,17.2],[71,8.76],[71.29,-11.17],[58.35,-11.4],[58.21,-23.88],[54.36,-23.9],[54.1,-28.79],[40.21,-28.81],[39.9,-11.42],[25.2,-10.41],[25.11,-2.31],[11.56,-1.69],[9.04,-35.62],[-13.43,-34.97],[-13.12,-25.01],[-11.25,-10.81],[-44.87,-8.36],[-43.95,3.49],[-50.27,3.81],[-49.82,8.01],[-70.94,9.21],[-71.27,35.93],[30.74,35.51]]
    }
  ],
  parts: []
};

const design = {
  front: 22,
  ground: false,
  tone: { wall: '9c5c48', trim: 'd8cfc0', roof: '494a4c', base: '8a8478', glass: '333e46', door: '3c342c' },
  mat: { wall: 'brick', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [5.6,4.4],
      face: { style: 'arched', bay: 4, w: 2.1, h: 0.72, lights: [3,4], rows: { "1": { style: 'arched', w: 1.7, h: 0.62 } } },
      base: { h: 1.6, out: 0.15 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-58.5,22.6,24.8,26.4,0] },
      h: 16.5,
      floors: [10.2,5],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.6,
        h: 0.82,
        lights: [3,6],
        rows: { "1": { style: 'arched', w: 1.4, h: 0.55, bay: 3 } }
      },
      base: { h: 1.6, out: 0.15 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'fins', mass: 0, edges: [22], bay: 8, w: 0.8, d: 0.35, y: 1.6, h: 9.6, color: '93533f' },
    { t: 'sign', mass: 0, edge: 16, y: 8.6, h: 1, text: 'VAPRIIKKI', color: 'e8e0d0' },
    { t: 'door', mass: 0, edge: 16, w: 2.6, h: 3.4, head: 'round', surround: 'arch' },
    { t: 'chimneys', at: [[20,28,14,1.4,1.4],[-20,20,14,1.4,1.4]] }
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
