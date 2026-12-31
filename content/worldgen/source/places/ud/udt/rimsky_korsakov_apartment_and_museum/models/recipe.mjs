// Rimsky-Korsakov Apartment and Museum: The Rimsky-Korsakov apartment museum on Zagorodny Prospect in St Petersburg: an ochre apartment block of five storeys with a rusticated ground floor of arched windows, hooded windows above and a low red-brown metal roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rimsky_korsakov_apartment_and_museum',
  title: 'Rimsky-Korsakov Apartment and Museum',
  anchor: [30.3409717,59.92457754],
  heading: 45,
  description: 'The Rimsky-Korsakov apartment museum on Zagorodny Prospect in St Petersburg: an ochre apartment block of five storeys with a rusticated ground floor of arched windows, hooded windows above and a low red-brown metal roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[24.11,9.52],[24.42,-9.2],[-24.67,-8.56],[-24.36,10.16]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'bd9254', trim: 'd9c49a', base: '8d7c62', roof: '6e3f36', glass: '333c44', door: '4a3324', wall2: 'a98650' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 19,
      floors: [4.6,3.9,3.8,3.6,3.1],
      face: {
        style: 'palazzo',
        bay: 4,
        w: 1.35,
        h: 0.62,
        lights: [2,3],
        surround: 'lintel',
        trim: 'd9c49a',
        frame: 'ded8cc',
        rows: {
          "0": { head: 'round', h: 0.66, w: 1.5, surround: 'arch' },
          "2": { surround: 'hood' },
          "4": { h: 0.55, surround: 'flat' }
        }
      },
      base: { h: 1.2, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      quoins: true,
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    }
  ],
  parts: [
    { t: 'bands', ys: [1.9,2.7,3.5], h: 0.12, out: 0.08, color: 'a98650' },
    { t: 'door', edge: 0, u: 0.5, w: 2, h: 3.4, head: 'round', steps: 1 },
    { t: 'boxes', slot: 'trim', color: '4a3a34', at: [[24.6,1.5,4.3,0.08,1,1.4,0]] },
    { t: 'chimneys', at: [[16,0,22.5,1.4,0.8],[0,0,22.5,1.4,0.8],[-16,0,22.5,1.4,0.8]] }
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
