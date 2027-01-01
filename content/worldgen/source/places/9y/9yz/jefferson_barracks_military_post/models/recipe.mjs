// Jefferson Barracks Military Post: The Laborer's House of 1851 at Jefferson Barracks: a small two storey house of rough gray-white limestone with a plain gable roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jefferson_barracks_military_post',
  title: 'Jefferson Barracks Military Post',
  anchor: [-90.2745456,38.518592],
  heading: -0.025142,
  description: 'The Laborer\'s House of 1851 at Jefferson Barracks: a small two storey house of rough gray-white limestone with a plain gable roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.56,4.79],[4.56,-4.8],[-4.55,-4.8],[-4.55,4.79]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd2cdbc', trim: '8f9498', roof: '6b625a', base: '8d887c', door: '5a5048' },
  mat: { wall: 'stone_drywall', roof: 'shingle_cedar', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 2,
      base: false,
      cornice: 'eaves',
      face: {
        style: 'cottage',
        bay: 2.8,
        w: 0.9,
        h: 0.52,
        frame: 'd8d6ce',
        surround: 'lintel',
        shutters: { color: '7d8fa0', kind: 'louvre' }
      },
      faces: { "0": 'blank', "2": 'blank' },
      roof: { type: 'gable', pitch: 34, over: 0.25, gables: [0,2] }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, u: 0.25, w: 1.05, h: 2.2, color: '6a6e72' },
    { t: 'window', head: 'flat', mass: 0, edge: 2, u: 0.5, y: 3.6, w: 0.7, h: 1 },
    { t: 'chimneys', at: [[-3.9,0,8.8,0.6,0.9]], color: '8a5646' }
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
