// Shockley Semiconductor Laboratory: Office building at 391 San Antonio Road on the site of Shockley Semiconductor Laboratory, the 1956 start of Silicon Valley, with large street numerals.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shockley_semiconductor_laboratory',
  title: 'Shockley Semiconductor Laboratory',
  anchor: [-122.1108792,37.4047379],
  heading: -64.592,
  description: 'Office building at 391 San Antonio Road on the site of Shockley Semiconductor Laboratory, the 1956 start of Silicon Valley, with large street numerals.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-25.14,-17.34],[-33.4,-18.15],[-33.52,-7.33],[-36.8,-7.07],[-36.57,23.27],[-11.64,23.78],[-11.47,19.75],[36.69,20.51],[36.2,-23.64],[-25.01,-23.7]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: {
    wall: 'd9d2c4',
    wall2: '6a5d52',
    trim: 'eae6dc',
    roof: '8c8b86',
    base: '5c544c',
    glass: '44607a',
    door: '2e3338',
    metal: 'b9bcbf'
  },
  mat: { wall: 'plaster_lime', wall2: 'stone_ashlar', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 21.5,
      floors: [5.6,4,4,4,3.9],
      face: { style: 'modern', bay: 3.8, w: 3, h: 0.6, lights: [3,2], rows: { "0": { style: 'curtain', bay: 3 } } },
      courses: [1,4],
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-29.5,-19],[-37.4,-19],[-37.4,-2],[-29.5,-2]] },
      h: 23.5,
      floors: 5,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.4, w: 1.2, h: 0.55 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[37,-25.2],[22,-25.2],[22,-12],[37,-12]] },
      h: 21.8,
      floors: [5.6,4,4,4,4.2],
      slot: 'trim',
      face: { style: 'curtain', bay: 2.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'canopy', edge: 8, w: 44, depth: 2.4, y: 5.4, thick: 0.7, color: 'eae6dc' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '50575d',
      at: [[-13.74,3.23,-28.6,1.49,0.37,0.3,0],[-14.67,2.86,-28.6,0.37,0.37,0.3,0],[-14.67,2.49,-28.6,0.37,0.37,0.3,0],[-13.93,2.11,-28.6,1.11,0.37,0.3,0],[-14.67,1.74,-28.6,0.37,0.37,0.3,0],[-14.67,1.37,-28.6,0.37,0.37,0.3,0],[-13.74,1,-28.6,1.49,0.37,0.3,0],[-16.16,3.23,-28.6,1.11,0.37,0.3,0],[-15.41,2.86,-28.6,0.37,0.37,0.3,0],[-16.9,2.86,-28.6,0.37,0.37,0.3,0],[-15.41,2.49,-28.6,0.37,0.37,0.3,0],[-16.9,2.49,-28.6,0.37,0.37,0.3,0],[-16.34,2.11,-28.6,1.49,0.37,0.3,0],[-16.9,1.74,-28.6,0.37,0.37,0.3,0],[-16.9,1.37,-28.6,0.37,0.37,0.3,0],[-16.16,1,-28.6,1.11,0.37,0.3,0],[-18.39,3.23,-28.6,0.37,0.37,0.3,0],[-18.2,2.86,-28.6,0.74,0.37,0.3,0],[-18.39,2.49,-28.6,0.37,0.37,0.3,0],[-18.39,2.11,-28.6,0.37,0.37,0.3,0],[-18.39,1.74,-28.6,0.37,0.37,0.3,0],[-18.39,1.37,-28.6,0.37,0.37,0.3,0],[-18.39,1,-28.6,1.11,0.37,0.3,0]]
    },
    { t: 'boxes', slot: 'wall2', color: '6a5d52', at: [[-18.4,0,-28.6,12,1,1.2,0]] }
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
