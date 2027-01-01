// Steward Observatory: The old Steward Observatory in Tucson: an octagonal cream stucco tower with paired upright windows carrying a large white ribbed dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'steward_observatory',
  title: 'Steward Observatory',
  anchor: [-110.94898407,32.2331922],
  heading: 45,
  description: 'The old Steward Observatory in Tucson: an octagonal cream stucco tower with paired upright windows carrying a large white ribbed dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ddd6c4', trim: 'e8e3d4', roof: 'b8b4a8', base: 'b4ab98', glass: '343c40', door: '4a3c30' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { circle: [-1,1.2,5.6,8,22.5] },
      h: 10.6,
      floors: [5.4,5.2],
      face: { bay: 4, w: 1.6, h: 0.42, lights: [3,2], surround: 'flat', rows: { "0": 'blank' } },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-1,1.2,4.85,16,0] },
      y: 10.6,
      h: 1.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'dome', rise: 5, color: 'eceae4' }
    },
    {
      of: { ring: [[1.6,0],[6,0],[6,-5],[1.6,-5]] },
      y: 0.02,
      h: 6.4,
      floors: 1,
      face: { bay: 2.5, w: 0.9, h: 0.4 },
      base: { h: 0.8 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [{"t":"door","mass":0,"edge":6,"w":1.6,"h":3,"surround":"flat"}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
