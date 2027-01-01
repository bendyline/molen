// Museum of Jurassic Technology: The Museum of Jurassic Technology on Venice Boulevard: a narrow sage-green two-storey shopfront with a red tile roof, arched upper windows, a dark red sign band, an arched white niche and a plain dark door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_jurassic_technology',
  title: 'Museum of Jurassic Technology',
  anchor: [-118.39507483,34.02586051],
  heading: -33.69,
  description: 'The Museum of Jurassic Technology on Venice Boulevard: a narrow sage-green two-storey shopfront with a red tile roof, arched upper windows, a dark red sign band, an arched white niche and a plain dark door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-4.03,10.59],[3.66,10.67],[3.93,-11.16],[-3.55,-11.09]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '6f8a72', trim: 'd5d3c6', roof: '94503f', base: '535f57', glass: '2f373c', door: '26312f' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: [3.9,3.5],
      face: 'blank',
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, over: 0.45 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, u: 0.2, y: 4.5, w: 1.05, h: 2.1, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, u: 0.55, y: 4.5, w: 1.05, h: 2.1, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, u: 0.86, y: 4.5, w: 0.6, h: 1.7 },
    { t: 'relief', mass: 0, edge: 0, u: 0.45, w: 7.6, h: 0.22, y: 3.85, color: 'd5d3c6' },
    { t: 'relief', mass: 0, edge: 0, u: 0.34, w: 3.6, h: 0.95, y: 2.85, color: '6c2f2c' },
    { t: 'relief', mass: 0, edge: 0, u: 0.5, w: 7.6, h: 0.7, y: 0, color: '535f57' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.36,
      y: 0.7,
      w: 1.6,
      h: 1.9,
      head: 'round',
      glass: 'd9d6c8',
      surround: 'arch',
      lights: [1,1]
    },
    { t: 'door', mass: 0, edge: 0, u: 0.72, w: 1.2, h: 2.7 },
    { t: 'relief', mass: 0, edge: 0, u: 0.93, w: 0.65, h: 3.3, y: 2.6, color: '24443f' }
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
