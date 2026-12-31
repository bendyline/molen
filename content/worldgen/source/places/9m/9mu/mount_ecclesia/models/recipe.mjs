// Mount Ecclesia: The Healing Temple of the Rosicrucian Fellowship on Mount Ecclesia: a white twelve-sided hall whose every side ends in a curved gable with a round window, under a shallow dome with a glazed lantern and a gilded ball.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_ecclesia',
  title: 'Mount Ecclesia',
  anchor: [-117.3594225,33.211728],
  heading: 0.206291,
  description: 'The Healing Temple of the Rosicrucian Fellowship on Mount Ecclesia: a white twelve-sided hall whose every side ends in a curved gable with a round window, under a shallow dome with a glazed lantern and a gilded ball.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'eef0f2',
    trim: 'f3f4f5',
    roof: 'eceeef',
    roof2: '5f5a50',
    base: 'e6e7e8',
    glass: '39444c',
    door: 'b5742c',
    gold: 'b98a3c'
  },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'stucco', base: 'stucco' },
  masses: [
    {
      of: { circle: [0,0,6.5,12,15] },
      h: 5.5,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 0.95, h: 2.3, sillAt: 0.2, lights: [3,4], surround: 'arch' },
      faces: { "11": 'blank' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,5.5,24] },
      y: 5.4,
      h: 1.1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'dome', rise: 3.9 }
    }
  ],
  parts: [
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 4,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 5,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 6,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 7,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 8,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 9,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 10,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 11,
      h: 2.7,
      thick: 0.34,
      out: -0.06,
      shape: [[0,1],[0.16,0.985],[0.3,0.93],[0.42,0.82],[0.5,0.68],[0.56,0.6],[0.82,0.58],[0.82,0.8],[1,0.8]]
    },
    { t: 'rose', near: 2, mass: 0, edge: 0, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 1, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 2, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 3, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 4, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 5, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 6, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 7, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 8, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 9, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 10, y: 7.1, r: 0.42, petals: 6 },
    { t: 'rose', near: 2, mass: 0, edge: 11, y: 7.1, r: 0.42, petals: 6 },
    {
      t: 'portico',
      edge: 11,
      w: 3.5,
      depth: 1.7,
      y: 0.75,
      h: 5.1,
      cols: 2,
      r: 0.25,
      order: 'corinthian',
      ped: 1.15,
      steps: 5,
      back: 0.1
    },
    { t: 'door', edge: 11, y: 0.75, w: 1.75, h: 3.55, head: 'round', lights: [2,1], surround: 'arch', color: 'b5742c' },
    {
      t: 'cupola',
      at: [0,0],
      y: 10.1,
      r: 0.95,
      n: 12,
      drum: 0.75,
      wins: 12,
      head: 'flat',
      rise: 0.5,
      shape: 'cone',
      dome: '5f5a50',
      finial: 'ball',
      finialH: 1.5
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
