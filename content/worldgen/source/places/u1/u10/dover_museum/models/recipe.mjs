// Dover Museum: Dover Museum behind the old Market Hall front on Market Square: a cream stucco facade with seven round arches, seven upper windows under pediments between pilasters, a deep cornice and a tall parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dover_museum',
  title: 'Dover Museum',
  anchor: [1.31326441,51.12473051],
  heading: 173.29,
  description: 'Dover Museum behind the old Market Hall front on Market Square: a cream stucco facade with seven round arches, seven upper windows under pediments between pilasters, a deep cornice and a tall parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e8e0c8', wall2: '96705a', trim: 'f0ead8', roof: '7c7b76', base: 'b9ae96', glass: '272c2c', door: '2c302e' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-8.9,-8.5],[7.7,-8.5],[7.7,8.4],[-8.5,8.5]] },
      h: 10.8,
      floors: [5,5.8],
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [8.34,-0.125,1.2199999999999989,17.15,0] },
      h: 10.8,
      floors: [5,5.8],
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'flat', parapet: 1.6, coping: 'f0ead8' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [8.95,-7.02],
      deg: -90,
      y: 0.15,
      w: 1.8,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'arch',
      sill: false
    },
    {
      t: 'window',
      at: [8.95,-4.72],
      deg: -90,
      y: 0.15,
      w: 1.8,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'arch',
      sill: false
    },
    {
      t: 'window',
      at: [8.95,-2.42],
      deg: -90,
      y: 0.15,
      w: 1.8,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'arch',
      sill: false
    },
    {
      t: 'window',
      at: [8.95,-0.12],
      deg: -90,
      y: 0.15,
      w: 1.8,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'arch',
      sill: false
    },
    {
      t: 'window',
      at: [8.95,2.1799999999999997],
      deg: -90,
      y: 0.15,
      w: 1.8,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'arch',
      sill: false
    },
    {
      t: 'window',
      at: [8.95,4.4799999999999995],
      deg: -90,
      y: 0.15,
      w: 1.8,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'arch',
      sill: false
    },
    {
      t: 'window',
      at: [8.95,6.779999999999999],
      deg: -90,
      y: 0.15,
      w: 1.8,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'arch',
      sill: false
    },
    { t: 'window', head: 'flat', at: [8.95,-7.02], deg: -90, y: 6.1, w: 1, h: 2.5, lights: [2,3], surround: 'pediment' },
    { t: 'window', head: 'flat', at: [8.95,-4.72], deg: -90, y: 6.1, w: 1, h: 2.5, lights: [2,3], surround: 'pediment' },
    { t: 'window', head: 'flat', at: [8.95,-2.42], deg: -90, y: 6.1, w: 1, h: 2.5, lights: [2,3], surround: 'pediment' },
    { t: 'window', head: 'flat', at: [8.95,-0.12], deg: -90, y: 6.1, w: 1, h: 2.5, lights: [2,3], surround: 'pediment' },
    {
      t: 'window',
      head: 'flat',
      at: [8.95,2.1799999999999997],
      deg: -90,
      y: 6.1,
      w: 1,
      h: 2.5,
      lights: [2,3],
      surround: 'pediment'
    },
    {
      t: 'window',
      head: 'flat',
      at: [8.95,4.4799999999999995],
      deg: -90,
      y: 6.1,
      w: 1,
      h: 2.5,
      lights: [2,3],
      surround: 'pediment'
    },
    {
      t: 'window',
      head: 'flat',
      at: [8.95,6.779999999999999],
      deg: -90,
      y: 6.1,
      w: 1,
      h: 2.5,
      lights: [2,3],
      surround: 'pediment'
    },
    {
      t: 'boxes',
      color: 'f0ead8',
      at: [[9.1,5,-0.12,0.3,0.35,17.2,0],[9.08,5.35,-8.169999999999998,0.26,4.9,0.36,0],[9.08,5.35,-5.87,0.26,4.9,0.36,0],[9.08,5.35,-3.57,0.26,4.9,0.36,0],[9.08,5.35,-1.27,0.26,4.9,0.36,0],[9.08,5.35,1.0299999999999998,0.26,4.9,0.36,0],[9.08,5.35,3.3299999999999996,0.26,4.9,0.36,0],[9.08,5.35,5.63,0.26,4.9,0.36,0],[9.08,5.35,7.929999999999999,0.26,4.9,0.36,0],[9.12,10.05,-8.169999999999998,0.34,0.45,0.55,0],[9.12,10.05,-5.87,0.34,0.45,0.55,0],[9.12,10.05,-3.57,0.34,0.45,0.55,0],[9.12,10.05,-1.27,0.34,0.45,0.55,0],[9.12,10.05,1.0299999999999998,0.34,0.45,0.55,0],[9.12,10.05,3.3299999999999996,0.34,0.45,0.55,0],[9.12,10.05,5.63,0.34,0.45,0.55,0],[9.12,10.05,7.929999999999999,0.34,0.45,0.55,0],[9,11.4,-8.169999999999998,0.2,1.3,0.42,0],[9,11.4,-5.87,0.2,1.3,0.42,0],[9,11.4,-3.57,0.2,1.3,0.42,0],[9,11.4,-1.27,0.2,1.3,0.42,0],[9,11.4,1.0299999999999998,0.2,1.3,0.42,0],[9,11.4,3.3299999999999996,0.2,1.3,0.42,0],[9,11.4,5.63,0.2,1.3,0.42,0],[9,11.4,7.929999999999999,0.2,1.3,0.42,0]]
    },
    { t: 'sign', text: 'DOVER\nMUSEUM', at: [9.16,-0.12], deg: -90, y: 3.35, h: 0.28, color: '2a2a28', board: 'efe9d6' }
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
