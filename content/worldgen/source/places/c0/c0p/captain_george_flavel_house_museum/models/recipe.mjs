// Captain George Flavel House Museum: The 1880s Flavel House in Astoria: a cream Queen Anne house with a dark roof and tall chimneys, a columned porch up a red stair, gables with bracketed verges and an octagonal corner tower with a red cap and finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'captain_george_flavel_house_museum',
  title: 'Captain George Flavel House Museum',
  anchor: [-123.83513386,46.18813346],
  heading: 0,
  description: 'The 1880s Flavel House in Astoria: a cream Queen Anne house with a dark roof and tall chimneys, a columned porch up a red stair, gables with bracketed verges and an octagonal corner tower with a red cap and finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'c9ba94', trim: 'e8dfc6', roof: '47464b', base: '9b8f7a', glass: '303a44', door: '4a3026' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[-12.6,-5.8],[-12.8,9.8],[8.8,9.9],[8.8,-5.2],[4.2,-8.6],[-4.1,-8.6],[-4.1,-6.6],[-8.6,-6.8]] },
      h: 9,
      floors: [4.8,4.2],
      face: { style: 'victorian', bay: 3.4, w: 1.15, h: 0.66, frame: 'f1ead6', surround: 'hood' },
      base: { h: 1.2, out: 0.12, color: '8c8272' },
      courses: [1],
      cornice: 'eaves',
      corniceScale: 1.4,
      corniceColor: 'e8dfc6',
      roof: { type: 'hip', pitch: 36, over: 0.5 }
    },
    {
      of: { circle: [9.5,-5.4,3.1,8] },
      y: 0.02,
      h: 13.2,
      floors: [4.8,4.2,4.2],
      face: { style: 'victorian', n: 1, w: 1.1, h: 0.66, edge: 0.18, frame: 'f1ead6', surround: 'hood' },
      base: { h: 1.2, out: 0.12, color: '8c8272' },
      courses: [1,2],
      cornice: 'eaves',
      corniceScale: 1.3,
      corniceColor: 'e8dfc6',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [9.5,-5.4,2.4,8] },
      y: 13.2,
      h: 2.9,
      face: { style: 'victorian', n: 1, w: 0.9, h: 0.68, edge: 0.12, frame: 'f1ead6' },
      base: false,
      cornice: 'eaves',
      corniceColor: 'e8dfc6',
      roof: { type: 'bell', rise: 4.6, over: 0.45, color: '8b4a40', finial: 'spire' }
    },
    {
      of: { rect: [6.6,2.6,7,6.6,90] },
      y: 0.02,
      h: 9.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.55, verge: 'board', gableColor: 'c9ba94' }
    },
    {
      of: { rect: [-4,7.4,6.4,6,0] },
      y: 0.02,
      h: 9.3,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.5, verge: 'board', gableColor: 'c9ba94' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 3,
      edge: 0,
      y: 9.5,
      w: 1.5,
      h: 2.1,
      head: 'round',
      frame: 'f1ead6',
      lights: [2,2],
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      y: 9.5,
      w: 1.3,
      h: 1.7,
      head: 'round',
      frame: 'f1ead6',
      lights: [2,2],
      surround: 'arch'
    },
    {
      t: 'veranda',
      mass: 0,
      edge: 2,
      depth: 2.7,
      h: 3.4,
      y: 1.2,
      bay: 2.5,
      r: 0.13,
      order: 'square',
      rail: true,
      floors: 1,
      color: 'e2d6b4',
      roofColor: '55504c'
    },
    {
      t: 'veranda',
      mass: 0,
      edge: 1,
      depth: 2.2,
      h: 3.4,
      y: 1.2,
      bay: 2.8,
      r: 0.13,
      order: 'square',
      rail: true,
      color: 'e2d6b4',
      roofColor: '55504c'
    },
    { t: 'balustrade', mass: 0, edge: 2, y: 5.2, h: 0.7, color: 'e8dfc6' },
    { t: 'door', mass: 0, edge: 2, y: 1.2, w: 1.9, h: 3, lights: [2,2] },
    { t: 'gable', mass: 0, edge: 2, u: 0.5, w: 4, h: 0.3, rise: 1.3, out: 2.9 },
    { t: 'box', at: [12.8,0,2.3], size: [3.2,0.4,2.6], color: '7e3b32' },
    { t: 'box', at: [12.4,0.4,2.3], size: [2.4,0.4,2.6], color: '7e3b32' },
    { t: 'box', at: [12,0.8,2.3], size: [1.6,0.4,2.6], color: '7e3b32' },
    { t: 'chimneys', at: [[-7,2,15.4,0.8,1.1],[0,-3.5,15.6,0.8,1.1],[3.5,5,15,0.8,0.8]], color: '8d5648' }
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
