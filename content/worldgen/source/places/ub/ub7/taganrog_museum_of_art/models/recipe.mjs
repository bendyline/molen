// Taganrog Museum of Art: Late nineteenth century merchant house in Taganrog that holds the city art museum: one tall main floor over a half basement, with a wing toward the sculpture garden behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taganrog_museum_of_art',
  title: 'Taganrog Museum of Art',
  anchor: [38.9307458,47.2102118],
  heading: -0.557825,
  description: 'Late nineteenth century merchant house in Taganrog that holds the city art museum: one tall main floor over a half basement, with a wing toward the sculpture garden behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  tone: { wall: 'ecdcb6', trim: 'f3efe2', roof: '7d6a5c', base: '8f9296', glass: '3a444c', door: '5d3a28', metal: '2f2f31' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'metal_standing_seam', base: 'stucco' },
  masses: [
    {
      of: { ring: [[-15,13.1],[12.3,13.2],[12.3,-6.4],[-4.9,-6.4],[-4.8,-11.5],[-15.3,-11.4]] },
      h: 7.4,
      floors: [2.2,5.2],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.25,
        h: 0.56,
        head: 'round',
        surround: 'arch',
        rows: { "0": { style: 'classical', w: 1, h: 0.42, head: 'segment', surround: 'none' } }
      },
      base: { h: 1.1, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      quoins: 'f3efe2',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [6.675,-11.1,11.35,12.2,0] },
      h: 6.6,
      floors: [2.2,4.4],
      face: {
        style: 'classical',
        bay: 3.2,
        w: 1.1,
        h: 0.5,
        head: 'flat',
        surround: 'flat',
        rows: { "0": { w: 1, h: 0.42, head: 'segment', surround: 'none' } }
      },
      base: { h: 1.1, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.7 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, u: 0.5, shape: 'baroque', w: 7, h: 2.2, thick: 0.5 },
    { t: 'portal', mass: 0, edge: 0, u: 0.5, w: 3.2, h: 4.6, d: 0.5, doorW: 1.8, doorH: 3.2, rise: 1 },
    { t: 'steps', mass: 0, edge: 0, u: 0.5, n: 4, w: 3.4, h: 0.7, out: 1.4 },
    { t: 'door', mass: 1, edge: 2, w: 1.4, h: 2.6, y: 1, hood: true, steps: 5 }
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
