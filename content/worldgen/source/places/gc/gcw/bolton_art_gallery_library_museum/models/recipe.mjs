// Bolton Art Gallery, Library & Museum: Bolton museum, library and art gallery in Le Mans Crescent: a sandstone civic range with a curved front, a rusticated ground floor, giant Ionic columns, a deep cornice and a flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bolton_art_gallery_library_museum',
  title: 'Bolton Art Gallery, Library & Museum',
  anchor: [-2.43140001,53.5773352],
  heading: 78.93,
  description: 'Bolton museum, library and art gallery in Le Mans Crescent: a sandstone civic range with a curved front, a rusticated ground floor, giant Ionic columns, a deep cornice and a flag.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[30.08,21.49],[33.47,17.09],[32.2,4.2],[30.61,-18.15],[26.17,-22.27],[-14.95,-21.64],[-17.27,-20.83],[-19.77,-19.15],[-27.59,-9.67],[-33.44,-3.76],[-23.28,7.07],[-20.33,4.04],[-16.81,7.26],[-16.66,11.08],[-11.61,11.17],[-11.67,15.13],[-16.74,15.22],[-16.79,21.89]]
    },
    {
      ring: [[-16.81,7.26],[-20.33,4.04],[-23.28,7.07],[-33.44,-3.76],[-39.33,1.4],[-45.78,5.75],[-60.22,11.23],[-71.33,13.57],[-70.67,23.09],[-16.79,21.89]],
      holes: [[[-29.18,16.04],[-29.26,7.17],[-35.57,11.72],[-33.32,15.95]]]
    }
  ],
  parts: [],
  ground: {
    x: -76.3,
    z: -27.1,
    step: 6,
    nx: 21,
    h: [-1.6,-1.5,-1.4,-1.3,-1.2,-1.2,-1.1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.2,0.4,0.5,0.5,0.5,-1.6,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-0.9,-0.8,-0.6,-0.5,-0.4,-0.2,0,0.1,0.2,0.3,0.4,0.5,0.6,0.6,-1.6,-1.6,-1.6,-1.5,-1.4,-1.3,-1.2,-1,-0.8,-0.6,-0.5,-0.4,-0.3,0,0.1,0.2,0.3,0.5,0.6,0.7,0.7,-1.7,-1.6,-1.6,-1.5,-1.4,-1.3,-1.2,-1,-0.9,-0.7,-0.5,-0.4,-0.2,0,0.2,0.3,0.4,0.5,0.6,0.7,0.7,-1.7,-1.7,-1.6,-1.6,-1.5,-1.4,-1.3,-1.1,-0.9,-0.7,-0.6,-0.4,-0.2,0,0.2,0.4,0.5,0.6,0.6,0.7,0.8,-1.7,-1.7,-1.6,-1.6,-1.6,-1.5,-1.3,-1.1,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.2,0.4,0.5,0.7,0.7,0.8,0.8,-1.8,-1.8,-1.7,-1.6,-1.5,-1.5,-1.3,-1.1,-0.9,-0.7,-0.4,-0.2,0,0.2,0.4,0.5,0.6,0.8,0.8,0.9,0.9,-1.7,-1.7,-1.6,-1.6,-1.5,-1.4,-1.3,-1.1,-0.9,-0.6,-0.3,-0.1,0.1,0.3,0.5,0.6,0.8,0.8,0.9,1,1,-1.7,-1.6,-1.5,-1.5,-1.4,-1.3,-1.1,-0.9,-0.7,-0.5,-0.2,0,0.3,0.5,0.7,0.8,0.9,1,1,1.1,1.1,-1.6,-1.5,-1.4,-1.4,-1.3,-1.2,-0.9,-0.7,-0.5,-0.3,-0.1,0.2,0.4,0.6,0.8,1,1.1,1.2,1.2,1.2,1.2,-1.5,-1.4,-1.4,-1.2,-1.1,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.7,1,1.1,1.2,1.3,1.3,1.3,1.3]
  }
};

const design = {
  tone: { wall: 'c6b08c', trim: 'd8c6a4', roof: '5a5f66', base: 'a8957a', glass: '2f3940', door: '3a342c' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: [5,4.8,4.2],
      face: { style: 'classical', bay: 3.6, w: 1.5, h: 0.62, lights: [2,4], surround: 'flat' },
      faces: { "9": 'blank' },
      base: { h: 1, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: 'plan:1',
      h: 14.9,
      floors: [5,4.8,4.2],
      face: { style: 'classical', bay: 3.6, w: 1.5, h: 0.62, lights: [2,4], surround: 'flat' },
      base: { h: 1, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.4 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: [3,4,5],
      y: 5,
      h: 8.2,
      depth: 1.6,
      bay: 3.2,
      r: 0.48,
      order: 'ionic',
      roof: 0,
      beam: 1.2
    },
    {
      t: 'colonnade',
      mass: 0,
      edges: [6,7],
      y: 5,
      h: 8.2,
      depth: 1.3,
      bay: 3.2,
      r: 0.46,
      order: 'ionic',
      roof: 0,
      beam: 1.2
    },
    { t: 'door', mass: 1, edge: 4, w: 2.6, h: 3.8, hood: true, steps: 3 },
    { t: 'door', mass: 0, edge: 7, w: 2.4, h: 3.6, steps: 3 },
    { t: 'flag', at: [-25,-9], y: 16, h: 6 }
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
