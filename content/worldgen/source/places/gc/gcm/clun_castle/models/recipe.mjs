// Clun Castle: Clun Castle: the roofless rectangular Norman keep of grey-brown rubble standing high on the side of its motte, with three levels of openings, two great round-headed windows at the broken top and flat strip buttresses on the corners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clun_castle',
  title: 'Clun Castle',
  anchor: [-3.0333008,52.4222375],
  heading: -0.094022,
  description: 'Clun Castle: the roofless rectangular Norman keep of grey-brown rubble standing high on the side of its motte, with three levels of openings, two great round-headed windows at the broken top and flat strip buttresses on the corners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 6,
  tone: { wall: '918a7c', trim: '7c766a', base: '7c766a' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[4.4,7.4],[4.4,2.5],[4.4,-2.5],[4.4,-7.4],[-4.4,-7.4],[-4.4,7.4],[4.4,7.4]],
      h: [21.8,22.2,20.8,23.4,17,16.5,21.8],
      color: '918a7c',
      thick: 2.2,
      ragged: 0.06,
      step: 1.5,
      holes: [
        { edge: 2, at: 2.6950000000000003, sill: 17.4, w: 0.9, h: 1.8, head: 'round', n: 1 },
        { edge: 0, at: 2.45, sill: 17.2, w: 2.4, h: 3.4, head: 'round', n: 1 },
        { edge: 1, at: 2.75, sill: 16.4, w: 2.4, h: 3.4, head: 'round', n: 1 },
        { edge: 4, at: 4.44, sill: 11, w: 1.1, h: 2, head: 'flat', n: 1 },
        { edge: 5, at: 4.4, sill: 9.5, w: 1, h: 1.8, head: 'flat', n: 1 },
        { edge: 3, at: 4.4, sill: 9, w: 1, h: 2, head: 'flat', n: 1 },
        { edge: 4, at: 10.36, sill: 6, w: 1.1, h: 2, head: 'flat', n: 1 }
      ]
    },
    {
      t: 'box',
      at: [4.4,13,-4.95],
      size: [0.9,1.7,2.3400000000000003],
      color: '26231e',
      deg: -90,
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [4.4,12.6,0.25],
      size: [1.3,2.2,2.3400000000000003],
      color: '26231e',
      deg: -90,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [4.4,12.2,4.71], size: [1.1,2,2.3400000000000003], color: '26231e', deg: -90, slot: 'trim', near: 1 },
    { t: 'box', at: [4.4,8.4,-1], size: [1,2.3,2.3400000000000003], color: '26231e', deg: -90, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [4.4,8.2,-4.71],
      size: [0.8,1.4,2.3400000000000003],
      color: '26231e',
      deg: -90,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [4.4,8,5.69], size: [1.2,2.1,2.3400000000000003], color: '26231e', deg: -90, slot: 'trim', near: 1 },
    { t: 'box', at: [4.4,4,4.21], size: [0.9,1.6,2.3400000000000003], color: '26231e', deg: -90, slot: 'trim', near: 1 },
    { t: 'box', at: [4.4,3.4,1], size: [1.3,2.4,2.3400000000000003], color: '26231e', deg: -90, slot: 'trim', near: 1 },
    { t: 'box', at: [5.62,-5,6.6], size: [0.35,24.6,1.5], color: '7c766a', deg: 0 },
    { t: 'box', at: [5.62,-5,-6.6], size: [0.35,24.6,1.5], color: '7c766a', deg: 0 },
    { t: 'box', at: [5.62,-5,0.1], size: [0.35,19,1.5], color: '7c766a', deg: 0 },
    { t: 'box', at: [-5.62,-5,6.6], size: [0.35,19.5,1.5], color: '7c766a', deg: 0 },
    { t: 'box', at: [-5.62,-5,-6.6], size: [0.35,19.5,1.5], color: '7c766a', deg: 0 },
    { t: 'turned', at: [-4.4,-7.6], slot: 'wall', color: '918a7c', layers: [[-5,2.5],[14,2.2],[17.6,2.2]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
