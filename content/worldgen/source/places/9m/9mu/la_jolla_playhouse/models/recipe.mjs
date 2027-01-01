// Where Hollywood Came Home to Make Theater: La Jolla Playhouse on the UC San Diego campus: a tall dark brown-purple stage house with a slanting top over a glass lobby with a sweeping curved roof, and a small yellow box office beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_jolla_playhouse',
  title: 'Where Hollywood Came Home to Make Theater',
  anchor: [-117.2406301,32.8712298],
  heading: -0.767958,
  description: 'La Jolla Playhouse on the UC San Diego campus: a tall dark brown-purple stage house with a slanting top over a glass lobby with a sweeping curved roof, and a small yellow box office beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-41.41,4.77],[-41.8,6.54],[-29.15,14.21],[-19.23,14.74],[-19.26,16.52],[-1.89,16.46],[-2,13.44],[-0.24,13.48],[0.03,8.34],[3.94,8.05],[4.38,44.23],[28.48,45.01],[29.09,-10.31],[27.67,-10.33],[22.63,-26.39],[-32.08,-41.53],[-36.06,-27.23],[-31.65,-25.92],[-31.58,-19.7],[-38.32,-19.83],[-38.23,-14.32],[-43.53,4.39]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '6c5754', wall2: '8a7a72', trim: 'c9b89c', roof: '8d8880', base: '6a625c', glass: '39505a', door: '33404a' },
  mat: { wall: 'wood_painted_lap', wall2: 'stucco', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    { of: 'plan', h: 7.4, floors: 2, face: 'blank', cornice: 'band', roof: { type: 'flat', parapet: 0.6 } },
    {
      of: { rect: [-15,-7,28,26,0] },
      h: 18.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 90, rise: 5 },
      y: 0.02
    },
    {
      of: { rect: [14,14,24,30,0] },
      h: 10,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { ring: [[-41,6],[-44.6,-1],[-45,-8],[-42,-15],[-36,-19],[-30,-19],[-30,8],[-36,9]] },
      h: 8,
      floors: 2,
      color: 'b9b4a8',
      face: { style: 'curtain', bay: 1.9, frame: 'c9cbc8', glass: '3d565e' },
      cornice: 'none',
      roof: { type: 'none' },
      y: 0.02
    },
    {
      of: { ring: [[-44,10],[-48,1],[-48.6,-9],[-45,-17.5],[-38,-22],[-29,-21],[-29,11],[-37,12]] },
      y: 8,
      h: 0.8,
      color: 'b9a88c',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-37.5,15.2,11,7,0] },
      h: 4.6,
      floors: 1,
      color: 'cfc08c',
      face: { style: 'modern', bay: 2.4, w: 1.5, h: 0.4, sillAt: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'column', at: [-47,-9], h: 8, r: 0.22, color: 'c9cbc8' },
    { t: 'column', at: [-46.4,2], h: 8, r: 0.22, color: 'c9cbc8' },
    { t: 'column', at: [-43.4,-17], h: 8, r: 0.22, color: 'c9cbc8' },
    { t: 'column', at: [-42,9.5], h: 8, r: 0.22, color: 'c9cbc8' },
    { t: 'box', at: [-37.5,3.6,18.85], size: [5,0.6,0.15], color: '33302c', deg: 0 },
    { t: 'door', mass: 3, edge: 1, w: 3.6, h: 3, color: '2c3a40' }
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
