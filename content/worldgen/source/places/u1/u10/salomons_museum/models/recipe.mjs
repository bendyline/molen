// Salomons Museum: Salomons, the country house of Sir David Salomons near Tunbridge Wells: a mansion of yellow sandstone with three storeys of sash windows, a balustraded terrace, low slate roofs and a pyramid-roofed pavilion with a finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'salomons_museum',
  title: 'Salomons Museum',
  anchor: [0.24117214,51.15225543],
  heading: -80.134,
  description: 'Salomons, the country house of Sir David Salomons near Tunbridge Wells: a mansion of yellow sandstone with three storeys of sash windows, a balustraded terrace, low slate roofs and a pyramid-roofed pavilion with a finial.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-30.02,9.88],[7.05,9.9],[6.95,22.46],[15.51,22.49],[15.51,13.74],[23.49,13.69],[23.58,-8.76],[29.67,-8.67],[29.7,-19.52],[19.4,-19.63],[19.41,-22.86],[-4.91,-22.82],[-5.09,-12.9],[-29.81,-12.96]]
    }
  ],
  parts: [],
  ground: {
    x: -34.7,
    z: -27.5,
    step: 6,
    nx: 13,
    h: [-4.9,-4.3,-3.8,-3.4,-3,-2.6,-2.3,-2.1,-1.8,-1.5,-1.1,-0.6,0,-4.3,-3.6,-3.1,-2.6,-2.1,-1.8,-1.5,-1.3,-1.1,-0.8,-0.5,0,0.6,-3.8,-3.1,-2.5,-2,-1.6,-1.3,-1,-0.7,-0.5,-0.2,0.2,0.6,1.3,-3.5,-2.8,-2.2,-1.6,-1.2,-0.8,-0.5,-0.2,0.1,0.4,0.8,1.3,1.9,-3.4,-2.6,-2,-1.3,-0.9,-0.5,-0.1,0.2,0.6,1,1.4,2,2.6,-3.4,-2.6,-1.9,-1.2,-0.7,-0.2,0.2,0.6,1.1,1.6,2.1,2.7,3.4,-3.5,-2.7,-1.9,-1.2,-0.6,0,0.5,1.1,1.6,2.1,2.8,3.4,4.2,-3.8,-2.8,-2,-1.2,-0.5,0.2,0.8,1.5,2.2,2.8,3.5,4.3,5.1,-4,-3,-2.1,-1.1,-0.3,0.4,1.2,1.9,2.7,3.5,4.3,5.1,5.9,-4.2,-3.2,-2.1,-1.1,-0.2,0.6,1.5,2.3,3.2,4,4.8,5.7,6.6,-4.5,-3.3,-2.2,-1.1,-0.1,0.8,1.8,2.7,3.6,4.5,5.4,6.3,7.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'c4a676', trim: 'ddcba2', base: 'a18a64', roof: '61666e', glass: '333e48', door: '4a3624' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [4.4,3.8,3.2],
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.4,
        h: 0.68,
        trim: 'e8dfc8',
        frame: 'eee8da',
        surround: 'flat',
        rows: { "0": { h: 0.6, surround: 'lintel' } }
      },
      base: { h: 0.9, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 23, over: 0.4 }
    },
    {
      of: { rect: [-21,-0.5,11,13.4,0] },
      h: 14.6,
      floors: [4.4,3.8,3.2,3.2],
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.4,
        h: 0.68,
        trim: 'e8dfc8',
        frame: 'eee8da',
        surround: 'flat',
        rows: { "0": { h: 0.6, surround: 'lintel' } }
      },
      base: false,
      courses: [1,3],
      cornice: 'classical',
      quoins: true,
      y: 0.02,
      roof: { type: 'pyramid', rise: 4.2, over: 0.5 }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 0, edge: 0, u: 0.7, depth: 2.4, h: 4, bay: 3.6, order: 'doric', roof: 0 },
    { t: 'balcony', mass: 0, edge: 0, u: 0.62, w: 18, depth: 2.5, y: 4.3, color: 'ddcba2' },
    { t: 'turned', at: [-21,-0.5], layers: [[18.4,1],[20,1],[20.1,1.25],[21.2,0.1]], color: 'eae6da' },
    { t: 'finial', at: [-21,-0.5], y: 21, h: 1.8, kind: 'spire', color: 'c8b060' },
    { t: 'bay', mass: 0, edge: 2, w: 5, depth: 1.4, h: 8.2, shape: 'cant', floors: 2 },
    { t: 'door', mass: 0, edge: 0, u: 0.8, w: 2, h: 3.3, head: 'round' },
    { t: 'chimneys', at: [[-8,-2,16.5,1.6,0.8],[6,-4,16.5,1.6,0.8],[18,-6,16.5,1.6,0.8]] }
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
