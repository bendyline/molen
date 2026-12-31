// John Brown Museum (Osawatomie, Kansas): The stone pavilion at Osawatomie that shelters John Brown’s log cabin: rough gray limestone, a wide central round arch of white-framed glazing and doors between two smaller arched windows, and a stepped flat parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'john_brown_museum_osawatomie_kansas',
  title: 'John Brown Museum (Osawatomie, Kansas)',
  anchor: [-94.95957071,38.49884846],
  heading: -90,
  description: 'The stone pavilion at Osawatomie that shelters John Brown’s log cabin: rough gray limestone, a wide central round arch of white-framed glazing and doors between two smaller arched windows, and a stepped flat parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.82,-5.15],[-6.82,5.37],[6.03,5.14],[5.8,-5.38]]}], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: '8f8b83', trim: '9b968c', roof: '66635e', base: '7d796f', glass: '35424c', door: 'e6e2d8' },
  mat: { wall: 'stone_drywall', roof: 'gravel', base: 'stone_drywall', trim: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 5.7,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'arched', n: 2, w: 2.2, h: 0.55, sillAt: 0.18, frame: 'e9e6dc', surround: 'arch' },
        "2": { style: 'arched', n: 2, w: 2.2, h: 0.55, sillAt: 0.18, frame: 'e9e6dc', surround: 'arch' }
      },
      base: { h: 0.6, out: 0.12 },
      cornice: 'band',
      corniceColor: '8a867d',
      roof: { type: 'flat', parapet: 0.55, coping: true }
    }
  ],
  parts: [
    {
      t: 'window',
      edge: 1,
      u: 0.5,
      y: 0.5,
      w: 4.2,
      h: 4.7,
      head: 'round',
      surround: 'arch',
      frame: 'efece2',
      lights: [6,6]
    },
    {
      t: 'window',
      edge: 1,
      u: 0.17,
      y: 1.35,
      w: 2.7,
      h: 3.1,
      head: 'round',
      surround: 'arch',
      frame: 'efece2',
      lights: [5,4]
    },
    {
      t: 'window',
      edge: 1,
      u: 0.83,
      y: 1.35,
      w: 2.7,
      h: 3.1,
      head: 'round',
      surround: 'arch',
      frame: 'efece2',
      lights: [5,4]
    },
    { t: 'relief', edge: 1, x: 5.83, w: 1, y: 0.5, h: 2.6, d: 0.1, color: 'ebe7dc' },
    { t: 'relief', edge: 1, x: 7.07, w: 1, y: 0.5, h: 2.6, d: 0.1, color: 'ebe7dc' },
    { t: 'relief', edge: 1, x: 5.83, w: 0.62, y: 1.25, h: 0.62, d: 0.14, color: '3c4a55' },
    { t: 'relief', edge: 1, x: 5.83, w: 0.62, y: 2.05, h: 0.62, d: 0.14, color: '3c4a55' },
    { t: 'relief', edge: 1, x: 7.07, w: 0.62, y: 1.25, h: 0.62, d: 0.14, color: '3c4a55' },
    { t: 'relief', edge: 1, x: 7.07, w: 0.62, y: 2.05, h: 0.62, d: 0.14, color: '3c4a55' },
    { t: 'steps', edge: 1, w: 4.6, n: 3, h: 0.5, out: 0.4 },
    { t: 'relief', edge: 1, u: 0.318, w: 0.22, y: 3.05, h: 0.4, d: 0.3, color: 'e0a84a' },
    { t: 'relief', edge: 1, u: 0.682, w: 0.22, y: 3.05, h: 0.4, d: 0.3, color: 'e0a84a' },
    { t: 'relief', edge: 1, u: 0.035, w: 0.16, y: 0.4, h: 5.1, d: 0.16, color: '2a2a2a' },
    { t: 'relief', edge: 1, u: 0.965, w: 0.16, y: 0.4, h: 5.1, d: 0.16, color: '2a2a2a' },
    { t: 'box', at: [-4.800000000000001,6.45,5.05], size: [2,0.45,0.45], color: '8f8b83' },
    { t: 'box', at: [-2.2,6.57,5.05], size: [2.6,0.69,0.45], color: '8f8b83' },
    { t: 'box', at: [1.4,6.57,5.05], size: [2.6,0.69,0.45], color: '8f8b83' },
    { t: 'box', at: [4,6.45,5.05], size: [2,0.45,0.45], color: '8f8b83' },
    { t: 'box', at: [1.8,6.6,-1], size: [2.6,0.9,2.2], color: 'a8adb0' }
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
