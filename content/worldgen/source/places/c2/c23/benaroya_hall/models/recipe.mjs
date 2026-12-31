// Benaroya Hall: Seattle Symphony's concert hall of 1998: a great glazed half-round lobby drum at one end of a block of pale buff stone, the auditorium rising behind with a low gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'benaroya_hall',
  title: 'Benaroya Hall',
  anchor: [-122.3370096,47.6080573],
  heading: 148.465,
  description: 'Seattle Symphony\'s concert hall of 1998: a great glazed half-round lobby drum at one end of a block of pale buff stone, the auditorium rising behind with a low gable.',
  estimates: ["Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[35.72,51.09],[35.93,26.89],[24.37,26.88],[22.36,16.68],[21.18,16.66],[21.22,-25.35],[20.78,-25.39],[20.56,-31.19],[18.83,-37.22],[17.61,-39.86],[20.32,-41.97],[16.54,-47.36],[13.44,-45],[10.74,-47.13],[7.99,-48.82],[5.04,-50.16],[-1.16,-51.61],[-35.31,-51.77],[-35.5,51.32],[-27.01,51.34],[-27.14,50.77],[-20.27,50.74],[-20.39,52.09],[14.76,52.16],[14.77,50.98]]
    }
  ],
  parts: [
    { ring: [[-35.31,-51.77],[-35.5,51.32],[-27.01,51.34],[-26.81,-51.76]] },
    { ring: [[-19.9,-28.39],[-20.04,27.27],[14.66,27.3],[14.8,-28.34]] },
    {
      ring: [[14.93,31.48],[14.91,29.58],[-20.23,29.51],[-20.39,52.09],[14.76,52.16],[14.78,49.82],[30.15,49.79],[30.19,31.63]]
    },
    {
      ring: [[22.25,31.49],[30.19,31.63],[30.15,49.79],[14.78,49.82],[14.77,50.98],[35.72,51.09],[35.93,26.89],[24.37,26.88],[22.36,16.68]]
    }
  ]
};

const design = {
  front: 17,
  ground: false,
  tone: { wall: 'bcae92', trim: 'cfc4ac', roof: '8c887c', base: '8a8274', glass: '34444c', door: '2c3236', wall2: 'a89c84' },
  mat: { wall: 'stone_limestone', wall2: 'concrete_panel', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'ribbon', h: 0.45 },
      faces: { "17": { style: 'curtain', bay: 3 } },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:0',
      h: 12,
      floors: [6,6],
      face: { style: 'curtain', bay: 3 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:1',
      h: 24,
      floors: [6,6,6,6],
      face: 'blank',
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 9, dir: 90, over: 0 }
    },
    {
      of: 'part:2',
      grow: -0.3,
      h: 20,
      floors: [6,7,7],
      face: { style: 'modern', bay: 5, w: 1.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:3',
      grow: -0.2,
      y: 0.02,
      h: 12,
      floors: [6,6],
      face: { style: 'modern', bay: 4, w: 2 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { apse: [-2.5,-30,22,270,18,1] },
      y: 0.04,
      h: 21,
      floors: [6,5,5,5],
      face: { style: 'curtain', bay: 2.6, glass: '50666c', frame: 'c4c8c4' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.8,
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [{"t":"bands","mass":5,"ys":[11,16],"h":0.35,"out":0.25,"color":"b4b8b2"}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
