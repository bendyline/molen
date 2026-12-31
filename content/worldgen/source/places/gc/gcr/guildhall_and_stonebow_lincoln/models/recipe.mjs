// Guildhall and Stonebow, Lincoln: The Stonebow and Guildhall in Lincoln: a buttery grey-brown limestone gatehouse over High Street with a wide pointed central arch, small arches beside it, two statue turrets, a clock and a battlemented parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'guildhall_and_stonebow_lincoln',
  title: 'Guildhall and Stonebow, Lincoln',
  anchor: [-0.54045184,53.22922758],
  heading: 8.13,
  description: 'The Stonebow and Guildhall in Lincoln: a buttery grey-brown limestone gatehouse over High Street with a wide pointed central arch, small arches beside it, two statue turrets, a clock and a battlemented parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '98896c', trim: 'ab9c7e', base: '8a7c63', roof: '6d6c68', glass: '262b30', door: '6a4a2c' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-10.9,3.6],[10.8,3.6],[10.8,-3.7],[-10.9,-3.7]] },
      h: 9.2,
      floors: 1,
      hidden: true,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0,0],
      w: 21.7,
      h: 9.2,
      thick: 7.2,
      cornice: 'simple',
      crenel: { w: 0.75, gap: 0.55, h: 0.75 },
      arches: [
        { u: 0.5, w: 5.2, h: 5.3, head: 'pointed' },
        { u: 0.14, w: 1.7, h: 2.9, head: 'pointed' },
        { u: 0.735, w: 2.1, h: 3, head: 'segment' },
        { u: 0.87, w: 2.1, h: 3, head: 'segment' }
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'b6a788', at: [[-1.35,5.85,3.62,1.8900000000000001,2.25,0.12,0]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '262b30',
      at: [[-1.7910000000000001,6,3.7,0.63,1.85,0.1,0],[-0.909,6,3.7,0.63,1.85,0.1,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'b6a788', at: [[1.35,5.85,3.62,1.8900000000000001,2.25,0.12,0]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '262b30',
      at: [[0.909,6,3.7,0.63,1.85,0.1,0],[1.7910000000000001,6,3.7,0.63,1.85,0.1,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'b6a788', at: [[-7.9,5.85,3.62,1.8,2.25,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '262b30', at: [[-8.32,6,3.7,0.6,1.85,0.1,0],[-7.48,6,3.7,0.6,1.85,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'b6a788', at: [[7.6,5.85,3.62,1.8,2.25,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '262b30', at: [[7.18,6,3.7,0.6,1.85,0.1,0],[8.02,6,3.7,0.6,1.85,0.1,0]] },
    { t: 'boxes', slot: 'glass', color: '262b30', at: [[-7.7,3.5,3.66,0.8,1.1,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '262b30', at: [[-5.4,3.5,3.66,0.8,1.1,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '262b30', at: [[6,3.5,3.66,0.8,1.1,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '262b30', at: [[8.4,3.5,3.66,0.8,1.1,0.12,0]] },
    {
      t: 'tower',
      at: [-3.6,3.55],
      r: 0.85,
      n: 8,
      h: 9.9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      crenel: { w: 0.4, gap: 0.3, h: 0.45 }
    },
    { t: 'boxes', slot: 'trim', color: '4f473a', near: 1, at: [[-3.6,4.3,4.44,0.55,1.6,0.14,0]] },
    { t: 'statue', at: [-3.6,4.55], y: 4.4, h: 1.3, pedestal: [0.5,0.2], color: 'b0a184' },
    {
      t: 'tower',
      at: [3.6,3.55],
      r: 0.85,
      n: 8,
      h: 9.9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      crenel: { w: 0.4, gap: 0.3, h: 0.45 }
    },
    { t: 'boxes', slot: 'trim', color: '4f473a', near: 1, at: [[3.6,4.3,4.44,0.55,1.6,0.14,0]] },
    { t: 'statue', at: [3.6,4.55], y: 4.4, h: 1.3, pedestal: [0.5,0.2], color: 'b0a184' },
    { t: 'boxes', slot: 'trim', color: 'a39474', at: [[0,9.2,3.3,3,2,0.7,0]] },
    { t: 'boxes', slot: 'trim', color: 'e8e4d8', near: 1, at: [[0,9.55,3.68,1.5,1.5,0.1,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a2a2a',
      near: 1,
      at: [[0,10.3,3.76,0.1,0.6,0.06,0],[0.2,10.3,3.77,0.5,0.1,0.06,0]]
    },
    { t: 'boxes', slot: 'trim', color: '7d6e55', near: 1, at: [[0,5.75,3.66,1.2,1.5,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'b3a485', at: [[-7.65,4.55,3.64,6.2,0.25,0.2,0]] },
    { t: 'boxes', slot: 'trim', color: 'b3a485', at: [[-7.65,8.95,3.64,6.2,0.25,0.2,0]] },
    { t: 'boxes', slot: 'trim', color: 'b3a485', at: [[7.6,4.55,3.64,6.4,0.25,0.2,0]] },
    { t: 'boxes', slot: 'trim', color: 'b3a485', at: [[7.6,8.95,3.64,6.4,0.25,0.2,0]] },
    { t: 'boxes', slot: 'trim', color: 'b3a485', at: [[0,8.95,3.64,5.4,0.25,0.2,0]] },
    { t: 'flag', at: [0,2], y: 9.2, h: 4, color: 'b9b4ac' }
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
