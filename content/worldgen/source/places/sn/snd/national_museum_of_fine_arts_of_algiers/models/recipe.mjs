// National Museum of Fine Arts of Algiers: National Museum of Fine Arts: a long white museum above the botanical garden with end pavilions, rows of windows, an arched top storey and a terrace pergola of stone columns with brown capitals.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_fine_arts_of_algiers',
  title: 'National Museum of Fine Arts of Algiers',
  anchor: [3.07232072,36.74610895],
  heading: 26.565,
  description: 'National Museum of Fine Arts: a long white museum above the botanical garden with end pavilions, rows of windows, an arched top storey and a terrace pergola of stone columns with brown capitals.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[37.03,17.98],[37.13,14.45],[39.27,14.44],[39.38,5.03],[35.1,5.04],[35.31,-17.54],[-35.73,-17.87],[-35.73,-4.49],[-38.94,-4.49],[-38.94,3.53],[-36.81,3.53],[-36.91,17.76]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  tone: { wall: 'ebe9e1', trim: 'f4f2ea', roof: 'b9b2a4', glass: '475560', base: 'cfc9ba', door: '5a4632' },
  mat: { wall: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: 2,
      face: { style: 'classical', bay: 3.4, w: 1.6, h: 0.64, lights: [2,3], surround: 'flat' },
      courses: true,
      cornice: 'classical',
      base: { h: 0.9 },
      roof: { type: 'flat', parapet: 0.9, coping: true }
    },
    {
      of: { rect: [-27.5,-5.5,16,24] },
      y: 10.4,
      h: 5.2,
      floors: 1,
      face: { style: 'classical', bay: 3.4, w: 1.6, h: 0.64, lights: [2,3], surround: 'flat' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [27,-5.5,16,24] },
      y: 10.4,
      h: 5.2,
      floors: 1,
      face: { style: 'classical', bay: 3.4, w: 1.6, h: 0.64, lights: [2,3], surround: 'flat' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.25,-6,38.5,19] },
      y: 10.4,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 2.2, h: 0.72 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 5, w: 2.6, h: 3.6, head: 'round' },
    {
      t: 'boxes',
      color: 'c9bfa4',
      at: [[-33,0,-20.6,0.62,4.6,0.62],[-33,0,-24.8,0.62,4.6,0.62],[-27.5,0,-20.6,0.62,4.6,0.62],[-27.5,0,-24.8,0.62,4.6,0.62],[-22,0,-20.6,0.62,4.6,0.62],[-22,0,-24.8,0.62,4.6,0.62],[-16.5,0,-20.6,0.62,4.6,0.62],[-16.5,0,-24.8,0.62,4.6,0.62],[-11,0,-20.6,0.62,4.6,0.62],[-11,0,-24.8,0.62,4.6,0.62],[-5.5,0,-20.6,0.62,4.6,0.62],[-5.5,0,-24.8,0.62,4.6,0.62],[0,0,-20.6,0.62,4.6,0.62],[0,0,-24.8,0.62,4.6,0.62],[5.5,0,-20.6,0.62,4.6,0.62],[5.5,0,-24.8,0.62,4.6,0.62],[11,0,-20.6,0.62,4.6,0.62],[11,0,-24.8,0.62,4.6,0.62],[16.5,0,-20.6,0.62,4.6,0.62],[16.5,0,-24.8,0.62,4.6,0.62],[22,0,-20.6,0.62,4.6,0.62],[22,0,-24.8,0.62,4.6,0.62],[27.5,0,-20.6,0.62,4.6,0.62],[27.5,0,-24.8,0.62,4.6,0.62],[33,0,-20.6,0.62,4.6,0.62],[33,0,-24.8,0.62,4.6,0.62]]
    },
    {
      t: 'boxes',
      color: '7d5a3c',
      at: [[-33,4.6,-20.6,0.95,0.45,0.95],[-33,4.6,-24.8,0.95,0.45,0.95],[-27.5,4.6,-20.6,0.95,0.45,0.95],[-27.5,4.6,-24.8,0.95,0.45,0.95],[-22,4.6,-20.6,0.95,0.45,0.95],[-22,4.6,-24.8,0.95,0.45,0.95],[-16.5,4.6,-20.6,0.95,0.45,0.95],[-16.5,4.6,-24.8,0.95,0.45,0.95],[-11,4.6,-20.6,0.95,0.45,0.95],[-11,4.6,-24.8,0.95,0.45,0.95],[-5.5,4.6,-20.6,0.95,0.45,0.95],[-5.5,4.6,-24.8,0.95,0.45,0.95],[0,4.6,-20.6,0.95,0.45,0.95],[0,4.6,-24.8,0.95,0.45,0.95],[5.5,4.6,-20.6,0.95,0.45,0.95],[5.5,4.6,-24.8,0.95,0.45,0.95],[11,4.6,-20.6,0.95,0.45,0.95],[11,4.6,-24.8,0.95,0.45,0.95],[16.5,4.6,-20.6,0.95,0.45,0.95],[16.5,4.6,-24.8,0.95,0.45,0.95],[22,4.6,-20.6,0.95,0.45,0.95],[22,4.6,-24.8,0.95,0.45,0.95],[27.5,4.6,-20.6,0.95,0.45,0.95],[27.5,4.6,-24.8,0.95,0.45,0.95],[33,4.6,-20.6,0.95,0.45,0.95],[33,4.6,-24.8,0.95,0.45,0.95]]
    },
    {
      t: 'boxes',
      color: 'f4f2ea',
      at: [[-33,5.05,-22.7,0.4,0.4,5.4],[-27.5,5.05,-22.7,0.4,0.4,5.4],[-22,5.05,-22.7,0.4,0.4,5.4],[-16.5,5.05,-22.7,0.4,0.4,5.4],[-11,5.05,-22.7,0.4,0.4,5.4],[-5.5,5.05,-22.7,0.4,0.4,5.4],[0,5.05,-22.7,0.4,0.4,5.4],[5.5,5.05,-22.7,0.4,0.4,5.4],[11,5.05,-22.7,0.4,0.4,5.4],[16.5,5.05,-22.7,0.4,0.4,5.4],[22,5.05,-22.7,0.4,0.4,5.4],[27.5,5.05,-22.7,0.4,0.4,5.4],[33,5.05,-22.7,0.4,0.4,5.4],[0,5.45,-20.6,67.2,0.35,0.5],[0,5.45,-24.8,67.2,0.35,0.5]]
    },
    { t: 'box', color: 'cfc9ba', at: [0,-0.6,-22.7], size: [68,0.6,6] },
    {
      t: 'boxes',
      color: 'f4f2ea',
      near: 2,
      at: [[-30.25,0,-25.2,4.8,0.9,0.3],[-24.75,0,-25.2,4.8,0.9,0.3],[-19.25,0,-25.2,4.8,0.9,0.3],[-13.75,0,-25.2,4.8,0.9,0.3],[-8.25,0,-25.2,4.8,0.9,0.3],[-2.75,0,-25.2,4.8,0.9,0.3],[2.75,0,-25.2,4.8,0.9,0.3],[8.25,0,-25.2,4.8,0.9,0.3],[13.75,0,-25.2,4.8,0.9,0.3],[19.25,0,-25.2,4.8,0.9,0.3],[24.75,0,-25.2,4.8,0.9,0.3],[30.25,0,-25.2,4.8,0.9,0.3]]
    }
  ],
  bury: 0.93
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
