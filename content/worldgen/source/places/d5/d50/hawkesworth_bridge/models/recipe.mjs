// Hawkesworth Bridge: Hawkesworth Bridge: red braced steel towers, a one-lane timber deck with shallow edge trusses, and teal gate pylons with yellow caps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hawkesworth_bridge',
  title: 'Hawkesworth Bridge',
  anchor: [-89.0683282,17.15685449],
  heading: -2.33052,
  description: 'Hawkesworth Bridge: red braced steel towers, a one-lane timber deck with shallow edge trusses, and teal gate pylons with yellow caps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: 'b9ae92', wall: '2f8079', trim: '8c3f2c' },
  mat: { base: 'concrete_plain', wall: 'concrete_plain', trim: 'metal_painted' },
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-86.071,0,0],[-42.035,0.82,0.001],[0,1.81,0],[42.035,0.82,-0.001],[86.071,0,0]],
      w: 5.6,
      thick: 0.3,
      color: '7a6a52',
      deck: '55524e',
      drop: 10,
      girders: { n: 3, h: 0.7, w: 0.25, in: 0.3, color: '4e3f33' },
      parapet: { style: 'rail', h: 1.1, bars: [0.5,1], every: 2.4, color: 'b5973f' }
    },
    {
      t: 'truss',
      from: [-42.7,-0.2,-2.95],
      to: [42.7,-0.2,-2.95],
      h: 1.6,
      camber: 1.85,
      sag: 1.85,
      bays: 40,
      type: 'warren',
      r: 0.1,
      web: 0.07,
      color: '3d6f6a',
      near: 1
    },
    {
      t: 'truss',
      from: [-42.7,-0.2,2.95],
      to: [42.7,-0.2,2.95],
      h: 1.6,
      camber: 1.85,
      sag: 1.85,
      bays: 40,
      type: 'warren',
      r: 0.1,
      web: 0.07,
      color: '3d6f6a',
      near: 1
    },
    { t: 'cable', from: [-42.7,1.5,-2.95], to: [42.7,1.5,-2.95], r: 0.11, color: '3d6f6a' },
    { t: 'cable', from: [-42.7,1.5,2.95], to: [42.7,1.5,2.95], r: 0.11, color: '3d6f6a' },
    { t: 'box', at: [-42.7,-1,-3.3], size: [0.55,12.5,0.45], deg: 0, color: '8c3f2c' },
    { t: 'box', at: [-42.7,-1,3.3], size: [0.55,12.5,0.45], deg: 0, color: '8c3f2c' },
    { t: 'box', at: [-42.7,5.4,0], size: [0.4,0.35,6.6], deg: 0, color: '8c3f2c' },
    { t: 'box', at: [-42.7,9.9,0], size: [0.4,0.35,6.6], deg: 0, color: '8c3f2c' },
    { t: 'box', at: [-42.7,11.35,0], size: [0.4,0.35,6.6], deg: 0, color: '8c3f2c' },
    {
      t: 'rods',
      lines: [
        [[-42.7,1.2,-3.3],[-42.7,5,3.3],0.11],
        [[-42.7,1.2,3.3],[-42.7,5,-3.3],0.11],
        [[-42.7,6,-3.3],[-42.7,9.8,3.3],0.11],
        [[-42.7,6,3.3],[-42.7,9.8,-3.3],0.11]
      ],
      color: '8c3f2c',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-42.7,10,-2.6],[-42.7,11.5,-2.6],0.08],
        [[-42.7,10,-1.3],[-42.7,11.5,-1.3],0.08],
        [[-42.7,10,0],[-42.7,11.5,0],0.08],
        [[-42.7,10,1.3000000000000003],[-42.7,11.5,1.3000000000000003],0.08],
        [[-42.7,10,2.6],[-42.7,11.5,2.6],0.08]
      ],
      color: '8c3f2c',
      near: 2
    },
    { t: 'box', at: [-42.7,-9,0], size: [4,8,8], deg: 0, color: 'b9ae92' },
    { t: 'box', at: [-42.7,-1.3,0], size: [4.6,0.7,8.6], deg: 0, color: 'c6bca2' },
    { t: 'box', at: [42.7,-1,-3.3], size: [0.55,12.5,0.45], deg: 0, color: '8c3f2c' },
    { t: 'box', at: [42.7,-1,3.3], size: [0.55,12.5,0.45], deg: 0, color: '8c3f2c' },
    { t: 'box', at: [42.7,5.4,0], size: [0.4,0.35,6.6], deg: 0, color: '8c3f2c' },
    { t: 'box', at: [42.7,9.9,0], size: [0.4,0.35,6.6], deg: 0, color: '8c3f2c' },
    { t: 'box', at: [42.7,11.35,0], size: [0.4,0.35,6.6], deg: 0, color: '8c3f2c' },
    {
      t: 'rods',
      lines: [
        [[42.7,1.2,-3.3],[42.7,5,3.3],0.11],
        [[42.7,1.2,3.3],[42.7,5,-3.3],0.11],
        [[42.7,6,-3.3],[42.7,9.8,3.3],0.11],
        [[42.7,6,3.3],[42.7,9.8,-3.3],0.11]
      ],
      color: '8c3f2c',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[42.7,10,-2.6],[42.7,11.5,-2.6],0.08],
        [[42.7,10,-1.3],[42.7,11.5,-1.3],0.08],
        [[42.7,10,0],[42.7,11.5,0],0.08],
        [[42.7,10,1.3000000000000003],[42.7,11.5,1.3000000000000003],0.08],
        [[42.7,10,2.6],[42.7,11.5,2.6],0.08]
      ],
      color: '8c3f2c',
      near: 2
    },
    { t: 'box', at: [42.7,-9,0], size: [4,8,8], deg: 0, color: 'b9ae92' },
    { t: 'box', at: [42.7,-1.3,0], size: [4.6,0.7,8.6], deg: 0, color: 'c6bca2' },
    { t: 'box', at: [-83.5,-0.4,-4.1], size: [2.2,5.4,1.9], deg: 0, color: '2f8079' },
    { t: 'box', at: [-83.5,5,-4.1], size: [2.6,0.4,2.3], deg: 0, color: 'd9b84a' },
    { t: 'box', at: [-80.6,-0.4,-4.1], size: [3.6,2.7,0.8], deg: 0, color: '2f8079' },
    { t: 'box', at: [-83.5,-6.4,-4.1], size: [3,6,2.7], deg: 0, color: '9a9484' },
    { t: 'box', at: [-83.5,-0.4,4.1], size: [2.2,5.4,1.9], deg: 0, color: '2f8079' },
    { t: 'box', at: [-83.5,5,4.1], size: [2.6,0.4,2.3], deg: 0, color: 'd9b84a' },
    { t: 'box', at: [-80.6,-0.4,4.1], size: [3.6,2.7,0.8], deg: 0, color: '2f8079' },
    { t: 'box', at: [-83.5,-6.4,4.1], size: [3,6,2.7], deg: 0, color: '9a9484' },
    { t: 'box', at: [83.5,-0.4,-4.1], size: [2.2,5.4,1.9], deg: 0, color: '2f8079' },
    { t: 'box', at: [83.5,5,-4.1], size: [2.6,0.4,2.3], deg: 0, color: 'd9b84a' },
    { t: 'box', at: [80.6,-0.4,-4.1], size: [3.6,2.7,0.8], deg: 0, color: '2f8079' },
    { t: 'box', at: [83.5,-6.4,-4.1], size: [3,6,2.7], deg: 0, color: '9a9484' },
    { t: 'box', at: [83.5,-0.4,4.1], size: [2.2,5.4,1.9], deg: 0, color: '2f8079' },
    { t: 'box', at: [83.5,5,4.1], size: [2.6,0.4,2.3], deg: 0, color: 'd9b84a' },
    { t: 'box', at: [80.6,-0.4,4.1], size: [3.6,2.7,0.8], deg: 0, color: '2f8079' },
    { t: 'box', at: [83.5,-6.4,4.1], size: [3,6,2.7], deg: 0, color: '9a9484' },
    {
      t: 'cable',
      from: [-42.7,11.5,-3.3],
      to: [42.7,11.5,-3.3],
      sag: 9.1,
      r: 0.13,
      color: '4b3d38',
      hang: { every: 3.6, y: [1.4,1.4], r: 0.035, color: 'a7a9a6' }
    },
    { t: 'cable', from: [-42.7,11.5,-3.3], to: [-80,0.3,-3.3], r: 0.13, color: '4b3d38' },
    { t: 'cable', from: [42.7,11.5,-3.3], to: [80,0.3,-3.3], r: 0.13, color: '4b3d38' },
    {
      t: 'cable',
      from: [-42.7,11.5,3.3],
      to: [42.7,11.5,3.3],
      sag: 9.1,
      r: 0.13,
      color: '4b3d38',
      hang: { every: 3.6, y: [1.4,1.4], r: 0.035, color: 'a7a9a6' }
    },
    { t: 'cable', from: [-42.7,11.5,3.3], to: [-80,0.3,3.3], r: 0.13, color: '4b3d38' },
    { t: 'cable', from: [42.7,11.5,3.3], to: [80,0.3,3.3], r: 0.13, color: '4b3d38' }
  ],
  bury: 2.5,
  raise: { by: [3.75, -0.001743, 0], foot: -9, top: -1.5 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
