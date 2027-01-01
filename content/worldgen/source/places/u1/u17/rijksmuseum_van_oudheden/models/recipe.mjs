// Rijksmuseum van Oudheden: The National Museum of Antiquities at Rapenburg 28 in Leiden: a long dark brick front with two storeys of white pilasters, an arched entrance in the middle and a steep dark tiled roof with white dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rijksmuseum_van_oudheden',
  title: 'Rijksmuseum van Oudheden',
  anchor: [4.48591072,52.15841799],
  heading: 78.69,
  description: 'The National Museum of Antiquities at Rapenburg 28 in Leiden: a long dark brick front with two storeys of white pilasters, an arched entrance in the middle and a steep dark tiled roof with white dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-30.3,-16.38],[-30.68,-16.27],[-31.69,7.44],[-31.33,7.51],[-32.09,25.29],[-25.23,25.54],[-3.93,25.5],[1.58,25.11],[21.59,25],[31.72,-25.65],[-29.86,-23.21]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: '7a5244', trim: 'e2dac6', base: '7d776c', roof: '3f4754', glass: '333d46', door: '1d2326' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [5.8,5.8],
      base: { h: 0.9, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e2dac6',
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.5,
        h: 0.66,
        sillAt: 0.18,
        lights: [3,6],
        surround: 'flat',
        frame: 'e8e4da',
        rows: { "0": { h: 0.46, sillAt: 0.2, lights: [3,4], surround: 'pediment' } }
      },
      pilasters: { bay: 4.6, w: 0.7, d: 0.18, edges: [4,5,6,7], color: 'e2dac6' },
      roof: { type: 'mansard', lower: 4, lowerRise: 5, deck: true, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', edge: 6, y: 0, w: 3.2, h: 4.9, head: 'round', surround: 'arch', color: '1d2326' },
    { t: 'sign', edge: 6, y: 5.45, h: 0.34, text: 'RIJKSMUSEUM VAN OUDHEDEN', color: 'e8e8e8', board: '1e2a33', w: 6 },
    { t: 'bands', mass: 0, ys: [5.55], h: 0.5, out: 0.28, edges: [4,5,6,7], color: 'e2dac6' },
    { t: 'dormers', edges: [5,7], bay: 6.6, w: 1.7, h: 1.8, in: 1, roof: 'hip' },
    { t: 'dormers', edges: [4,6], n: 1, w: 1.7, h: 1.8, in: 1, roof: 'hip' },
    { t: 'dormers', edges: [8], bay: 7, w: 1.5, h: 1.6, in: 1, roof: 'gable' },
    { t: 'chimneys', at: [[-24,16,18.6,1,1.8],[14,16,18.6,1,1.8],[22,-12,18.4,1,1.8]] }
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
