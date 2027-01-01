// Hobart Building: Hobart Building in San Francisco, United States. Pale terra-cotta tower, tall elliptical upper floors, strong girdling cornices and recessed crown.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hobart_building',
  title: 'Hobart Building',
  anchor: [-122.40164671,37.78948208],
  heading: 81.469,
  description: 'Hobart Building in San Francisco, United States. Pale terra-cotta tower, tall elliptical upper floors, strong girdling cornices and recessed crown.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.91,3.55],[-10.37,3.58],[-10.48,-3.59],[-6.18,-3.66],[4.89,11.6],[24.48,11.44],[7.66,-11.6],[-24.78,-11.7]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  tone: { wall: 'd8c4a0', trim: 'e4d3b2', roof: '9a5a40', base: 'b09a78', glass: '39444c' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', trim: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 42,
      floors: [6,3.6,3.6,3.6,3.6,3.6,3.6,3.6,3.6,3.6,3.6],
      face: { bay: 2.9, w: 1.35, h: 0.58, lights: [2,2], surround: 'flat', rows: { "0": { style: 'shop', bay: 5.8, w: 4.6 } } },
      courses: [1,2,9],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: {
        ring: [[-3.4,-11.3],[4.2,-11.3],[7.4,-10.4],[10.2,-7.6],[20.8,6.2],[22.2,8.8],[21.6,10.6],[19.4,11.3],[9.8,11.3],[6.6,10.4],[4,7.8],[-7.2,-7.2],[-7.6,-9.4],[-6,-10.8]]
      },
      y: 42,
      h: 26,
      floors: 7,
      face: { bay: 2.8, w: 1.3, h: 0.58, lights: [2,2], surround: 'flat' },
      courses: [6],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: {
        ring: [[-3.3,-10.9],[4,-10.9],[7.1,-10],[9.8,-7.4],[20.4,6.3],[21.7,8.7],[21.2,10.3],[19.2,10.9],[10,10.9],[6.9,10],[4.4,7.6],[-6.8,-7.1],[-7.1,-9.2],[-5.7,-10.4]]
      },
      y: 68,
      h: 11.5,
      floors: [4.4,3.6,3.5],
      face: { style: 'arched', bay: 2.8, w: 1.6, h: 0.7, rows: { "2": { head: 'flat', h: 0.5 } } },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'mansard', lower: 1.6, lowerRise: 4.2, deck: true, over: 0.6 }
    }
  ],
  parts: [{"t":"balustrade","mass":1,"edges":"all","kind":"stone","y":26,"d":-0.1}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
