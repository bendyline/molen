// Computerspielemuseum: The Computerspielemuseum at Karl-Marx-Allee in Berlin: a low stone pavilion with the museum name in white letters and a column portal, in front of an eight-storey tiled apartment block of the 1950s with tan balconies.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'computerspielemuseum',
  title: 'Computerspielemuseum',
  anchor: [13.44198381,52.51773397],
  heading: -80.362,
  description: 'The Computerspielemuseum at Karl-Marx-Allee in Berlin: a low stone pavilion with the museum name in white letters and a column portal, in front of an eight-storey tiled apartment block of the 1950s with tan balconies.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-24,-4.55],[-3.74,-4.67],[-3.93,-3.53],[26.21,-4.05],[26.13,-3.47],[29.06,-3.61],[29.03,-9.13],[26.44,-9.25],[26.41,-8.32],[-27.36,-8.03],[-27.28,0.06],[-28.56,0.09],[-28.54,3.41],[-27.26,3.38],[-27.34,8.36],[-24.02,8.36]]
    },
    {
      ring: [[-4.69,8.2],[-4.75,8.95],[0.2,8.85],[0.29,8.28],[16.85,8.05],[16.97,8.76],[21.92,8.66],[21.83,8.13],[22.93,8.13],[22.88,8.86],[24.73,8.93],[24.61,8.21],[26.25,8.11],[26.24,7.01],[26.99,7.06],[27.08,5.39],[26.34,5.34],[26.21,-4.05],[-3.93,-3.53],[-3.74,-4.67],[-24,-4.55],[-24.02,8.36]]
    }
  ]
};

const design = {
  front: 6,
  tone: { wall: 'c9bba5', wall2: 'b7a692', trim: 'a8988a', base: '8a8076', roof: '6f6b66', glass: '34424a', door: '4a4636' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'part:0',
      h: 5.6,
      floors: 1,
      base: { h: 0.4 },
      cornice: 'classical',
      color: 'bfa999',
      face: { style: 'georgian', bay: 5.6, w: 3.3, h: 0.68, sillAt: 0.14, lights: [3,3], surround: 'flat', frame: '8d8a62' },
      roof: { type: 'flat', parapet: 0.9, coping: 'a8988a' }
    },
    {
      of: 'part:1',
      y: 5.6,
      h: 20.4,
      floors: [3.2,2.9,2.9,2.9,2.9,2.9,2.7],
      cornice: 'classical',
      courses: [1],
      face: { style: 'georgian', bay: 3.3, w: 1.35, h: 0.62, sillAt: 0.22, lights: [2,3], surround: 'flat', frame: 'eceae4' },
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'box', at: [-24.6,9.4,1.9], size: [1.2,1.25,5.6], color: 'b8934e' },
    { t: 'box', at: [-24.62,10.65,1.9], size: [1.3,0.1,5.8], color: 'd2c4a4', slot: 'trim' },
    { t: 'box', at: [-24.6,15.2,1.9], size: [1.2,1.25,5.6], color: 'b8934e' },
    { t: 'box', at: [-24.62,16.45,1.9], size: [1.3,0.1,5.8], color: 'd2c4a4', slot: 'trim' },
    { t: 'box', at: [-24.6,21,1.9], size: [1.2,1.25,5.6], color: 'b8934e' },
    { t: 'box', at: [-24.62,22.25,1.9], size: [1.3,0.1,5.8], color: 'd2c4a4', slot: 'trim' },
    { t: 'sign', at: [-27.4,-4.35], deg: 90, y: 4.55, h: 0.58, text: 'COMPUTERSPIELE', color: 'f4f2ec', board: '4a4644' },
    { t: 'sign', at: [-27.4,5.9], deg: 90, y: 4.55, h: 0.66, text: 'MUSEUM', color: 'f4f2ec', board: '4a4644' },
    { t: 'door', at: [-28.62,1.72], deg: 90, y: 0.2, w: 2, h: 3.4, lights: [2,3], color: '5a543a' },
    { t: 'boxes', slot: 'trim', at: [[-28.9,0,0.2,0.5,4.2,0.45],[-28.9,0,3.25,0.5,4.2,0.45]] },
    { t: 'box', at: [-28.85,4.2,1.72], size: [0.8,0.5,3.7], color: 'a8988a', slot: 'trim' },
    { t: 'box', at: [-27.45,1,-6.6], size: [0.1,3.1,2], color: '161a26' }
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
