// Beth Sarim: Beth Sarim in San Diego: a white Spanish Revival villa with red clay tile roofs, a round rooftop room, iron balconies and a tall stucco chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beth_sarim',
  title: 'Beth Sarim',
  anchor: [-117.09909615,32.77122458],
  heading: -90,
  description: 'Beth Sarim in San Diego: a white Spanish Revival villa with red clay tile roofs, a round rooftop room, iron balconies and a tall stucco chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-10.25,-3.18],[-10,-2.43],[-15.77,-0.42],[-15.27,1.09],[-17.03,1.84],[-14.77,7.36],[-0.46,2.34],[12.85,8.37],[16.61,0.83],[4.06,-5.19],[3.06,-7.95]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'f1eee4', trim: '5a3d2c', roof: 'b0573a', base: 'd8d2c4', glass: '2c343a', door: '4a2f22' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.1, w: 1.3, h: 0.52, frame: '4a3428', surround: 'none' },
      base: { h: 0.3, out: 0.04 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: { circle: [1,-2,3.4,8] },
      y: 6,
      h: 4.2,
      face: { style: 'arched', bay: 2.2, w: 0.9, h: 0.55, surround: 'none' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 1.5, over: 0.6 }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-15.2,4.6,10.4,1.7,0.9,70]] },
    { t: 'balcony', edge: 10, w: 6, depth: 1.1, y: 3.3 },
    { t: 'door', edge: 10, u: 0.8, w: 1.4, h: 2.6, head: 'round' },
    { t: 'arcade', edge: 8, depth: 0, h: 3, bay: 2.8 }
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
