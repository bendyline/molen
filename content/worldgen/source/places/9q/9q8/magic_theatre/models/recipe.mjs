// Magic Theatre: Magic Theatre in Building D of Fort Mason Center: a long cream stucco warehouse of three storeys with red window frames and a red tiled hip roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'magic_theatre',
  title: 'Magic Theatre',
  anchor: [-122.4307309,37.806874],
  heading: 171.085,
  description: 'Magic Theatre in Building D of Fort Mason Center: a long cream stucco warehouse of three storeys with red window frames and a red tiled hip roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.21,32.19],[9.81,32.15],[9.86,25.71],[11.52,25.73],[11.49,-25.85],[9.79,-25.64],[9.85,-32.08],[-11.41,-32.08],[-11.52,-3.91]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e0d2ac', trim: 'efe6cc', base: 'a89a7c', roof: 'a5503a', glass: '2c363c', door: '7a3428' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.9,
        h: 0.6,
        lights: [3,3],
        surround: 'flat',
        frame: '7a3428',
        trim: 'efe6cc',
        glass: '2c363c'
      },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'eaves',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 24, over: 0.8 }
    }
  ],
  parts: [
    { t: 'door', edge: 3, u: 0.2, w: 2.2, h: 3.2, head: 'flat', surround: 'flat', steps: 1, hood: true },
    { t: 'door', edge: 3, u: 0.5, w: 2.2, h: 3.2, head: 'flat', surround: 'flat', steps: 1, hood: true },
    { t: 'door', edge: 3, u: 0.8, w: 2.2, h: 3.2, head: 'flat', surround: 'flat', steps: 1, hood: true },
    { t: 'boxes', slot: 'trim', color: '7a3428', at: [[11.75,3.55,0,0.14,0.95,11]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4ecd4',
      near: 1,
      at: [[11.86,4.257,3.529,0.093,0.093,0.08,-90],[11.86,4.257,3.157,0.093,0.093,0.08,-90],[11.86,4.164,3.482,0.186,0.093,0.08,-90],[11.86,4.164,3.204,0.186,0.093,0.08,-90],[11.86,3.7,3.529,0.093,0.464,0.08,-90],[11.86,3.979,3.343,0.093,0.186,0.08,-90],[11.86,3.7,3.157,0.093,0.464,0.08,-90],[11.86,4.257,2.786,0.279,0.093,0.08,-90],[11.86,4.071,2.971,0.093,0.186,0.08,-90],[11.86,4.071,2.6,0.093,0.186,0.08,-90],[11.86,3.979,2.786,0.464,0.093,0.08,-90],[11.86,3.7,2.971,0.093,0.279,0.08,-90],[11.86,3.7,2.6,0.093,0.279,0.08,-90],[11.86,4.257,2.182,0.371,0.093,0.08,-90],[11.86,3.793,2.414,0.093,0.464,0.08,-90],[11.86,3.979,2.136,0.279,0.093,0.08,-90],[11.86,3.793,2.043,0.093,0.186,0.08,-90],[11.86,3.7,2.229,0.279,0.093,0.08,-90],[11.86,4.257,1.671,0.464,0.093,0.08,-90],[11.86,3.793,1.671,0.093,0.464,0.08,-90],[11.86,3.7,1.671,0.464,0.093,0.08,-90],[11.86,4.257,1.068,0.371,0.093,0.08,-90],[11.86,3.793,1.3,0.093,0.464,0.08,-90],[11.86,3.7,1.068,0.371,0.093,0.08,-90],[11.86,4.257,0,0.464,0.093,0.08,-90],[11.86,3.7,0,0.093,0.557,0.08,-90],[11.86,4.071,-0.371,0.093,0.279,0.08,-90],[11.86,4.071,-0.743,0.093,0.279,0.08,-90],[11.86,3.979,-0.557,0.464,0.093,0.08,-90],[11.86,3.7,-0.371,0.093,0.279,0.08,-90],[11.86,3.7,-0.743,0.093,0.279,0.08,-90],[11.86,4.257,-1.114,0.464,0.093,0.08,-90],[11.86,4.071,-0.929,0.093,0.186,0.08,-90],[11.86,3.979,-1.068,0.371,0.093,0.08,-90],[11.86,3.793,-0.929,0.093,0.186,0.08,-90],[11.86,3.7,-1.114,0.464,0.093,0.08,-90],[11.86,4.257,-1.671,0.279,0.093,0.08,-90],[11.86,4.071,-1.486,0.093,0.186,0.08,-90],[11.86,4.071,-1.857,0.093,0.186,0.08,-90],[11.86,3.979,-1.671,0.464,0.093,0.08,-90],[11.86,3.7,-1.486,0.093,0.279,0.08,-90],[11.86,3.7,-1.857,0.093,0.279,0.08,-90],[11.86,4.257,-2.229,0.464,0.093,0.08,-90],[11.86,3.7,-2.229,0.093,0.557,0.08,-90],[11.86,4.257,-2.739,0.371,0.093,0.08,-90],[11.86,4.071,-2.6,0.093,0.186,0.08,-90],[11.86,4.071,-2.971,0.093,0.186,0.08,-90],[11.86,3.979,-2.739,0.371,0.093,0.08,-90],[11.86,3.7,-2.6,0.093,0.279,0.08,-90],[11.86,3.886,-2.786,0.093,0.093,0.08,-90],[11.86,3.793,-2.879,0.093,0.093,0.08,-90],[11.86,3.7,-2.971,0.093,0.093,0.08,-90],[11.86,4.257,-3.343,0.464,0.093,0.08,-90],[11.86,4.071,-3.157,0.093,0.186,0.08,-90],[11.86,3.979,-3.296,0.371,0.093,0.08,-90],[11.86,3.793,-3.157,0.093,0.186,0.08,-90],[11.86,3.7,-3.343,0.464,0.093,0.08,-90]]
    }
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
