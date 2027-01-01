// Perimilovsky Heights: The monument to the heroes of the battle for Moscow at Peremilovo: a striding bronze soldier who lifts a submachine gun high and reaches out with the other arm, his coat blown back, on a tall tapering pedestal of pale stone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'perimilovsky_heights',
  title: 'Perimilovsky Heights',
  anchor: [37.50106476,56.29769102],
  heading: 94,
  description: 'The monument to the heroes of the battle for Moscow at Peremilovo: a striding bronze soldier who lifts a submachine gun high and reaches out with the other arm, his coat blown back, on a tall tapering pedestal of pale stone.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c6c3ba', base: 'aaa69c', trim: 'c6c3ba' },
  mat: { wall: 'stone_granite', base: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'boxes', at: [[0,0,0,20,0.7,16],[0,0.7,0,13,0.7,10]], color: 'b3afa5', slot: 'paint' },
    { t: 'prism', of: { rect: [0,0,7.6,6.4,0] }, h: 13, y: 1.4, inset: 1.5, slot: 'wall' },
    { t: 'prism', of: { rect: [-4.6,0,5,5.2,0] }, h: 5.5, y: 1.4, inset: 1.6, slot: 'wall' },
    { t: 'box', at: [0,14.4,0], size: [5.2,0.5,4], color: 'c6c3ba' },
    {
      t: 'statue',
      at: [0,0],
      y: 14.9,
      h: 11,
      pedestal: [0,0],
      deg: -90,
      pose: 'walk',
      arms: ["point",[[-0.17,0.95,0],[-0.2,1.12,0.04],[-0.19,1.19,0.05]]],
      wear: 'coat',
      cape: 'fly',
      hat: 'cap',
      color: '3f443c',
      detail: 1.5
    },
    {
      t: 'rods',
      lines: [[[-1.1,27.7,-2.15],[2.2,29.6,-2.15],0.22],[[0.1,28.4,-2.15],[0.3,27.4,-2.15],0.2]],
      color: '2f332d',
      slot: 'paint'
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
