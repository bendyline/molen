// Museum van Deinze en de Leiestreek: A low white museum of staggered blocks with a deep dark flat roof edge and tall narrow window walls, facing a lawn with a black sculpture on a pale plinth.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_van_deinze_en_de_leiestreek',
  title: 'Museum van Deinze en de Leiestreek',
  anchor: [3.52539543,50.98127868],
  heading: -84.289,
  description: 'A low white museum of staggered blocks with a deep dark flat roof edge and tall narrow window walls, facing a lawn with a black sculpture on a pale plinth.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-2.42,-25.4],[-1.28,-25.32],[-1.42,-19.25],[-14.46,-19.28],[-14.24,-13.25],[-13.49,-13.32],[-13.45,-7.29],[-29.71,-7.36],[-29.48,4.34],[-37.04,4.33],[-37.09,17],[-31.43,16.99],[-31.39,30.6],[-25.12,30.91],[11.69,30.63],[11.54,29.14],[14.92,28.98],[14.62,16.55],[16.89,16.51],[16.85,10.47],[7.03,10.5],[6.85,4.85],[8.72,4.67],[8.78,-5.92],[24.65,-5.99],[24.78,-17.9],[36.67,-17.97],[36.83,-27.8],[37.2,-27.84],[37.22,-31.43],[-2.6,-31.04]]
    }
  ],
  parts: []
};

const design = {
  front: 13,
  tone: { wall: 'e6e4dd', trim: '4a3a30', roof: '55575a', base: '8a857c', glass: '2a3238' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'modern', bay: 7.6, w: 2.4, h: 0.82, sillAt: 0.04, frame: '33302c', surround: 'none', lights: [3,1] },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.85,
      y: 4.45,
      h: 0.75,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [12,-23,18,12,0] },
      y: 5.1,
      h: 2,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4, coping: '4a3a30' }
    }
  ],
  parts: [
    { t: 'box', at: [-10,0,40], size: [1.1,1.5,1.1], color: 'cfc8b8', deg: 0 },
    {
      t: 'sheet',
      color: '2a2a2c',
      faces: [
        [[-11.6,3.6,40],[-10.2,1.5,40],[-8.4,3,40],[-9.8,4.8,40]],
        [[-9.8,4.8,40],[-8.4,3,40],[-10.2,1.5,40],[-11.6,3.6,40]]
      ]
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
