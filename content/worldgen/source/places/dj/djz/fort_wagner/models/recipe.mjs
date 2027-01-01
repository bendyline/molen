// Fort Wagner: Fort Wagner on Morris Island in 1863: a low irregular fort of sand with thick sloped ramparts, a zigzag land face with a bastion, gun platforms between traverses and a large covered bombproof. The sea has since taken the site.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_wagner',
  title: 'Fort Wagner',
  anchor: [-79.88472222,32.71861111],
  heading: -14,
  description: 'Fort Wagner on Morris Island in 1863: a low irregular fort of sand with thick sloped ramparts, a zigzag land face with a bastion, gun platforms between traverses and a large covered bombproof. The sea has since taken the site.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b7a57e', roof: 'a49670', trim: '6a5a44' },
  mat: { wall: 'earth_adobe', roof: 'gravel', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'rampart',
      path: [[-82,34],[-28,24],[-16,11.6],[23,17],[28,43],[45,52],[68.4,-2],[88,-8],[70,-17],[18,-16],[-18,-50],[-74,-28]],
      h: 5.2,
      batter: 2.6,
      walk: 3.5,
      slope: 4,
      parapet: { t: 2.6, h: 1.3 },
      color: 'b7a57e',
      top: 'a49670'
    },
    { t: 'prism', of: { rect: [27,-21,44,14,0] }, h: 6.6, inset: 3.2, color: 'b7a57e', top: 'a49670', slot: 'wall' },
    { t: 'prism', of: { rect: [-11,14.6,3.2,8,-7] }, h: 5, inset: 1.1, color: 'b7a57e', top: 'a49670', slot: 'wall' },
    { t: 'prism', of: { rect: [0,15.9,3.2,8,-7] }, h: 5, inset: 1.1, color: 'b7a57e', top: 'a49670', slot: 'wall' },
    { t: 'prism', of: { rect: [11,17.2,3.2,8,-7] }, h: 5, inset: 1.1, color: 'b7a57e', top: 'a49670', slot: 'wall' },
    { t: 'prism', of: { rect: [21.6,18.5,3.2,8,-7] }, h: 5, inset: 1.1, color: 'b7a57e', top: 'a49670', slot: 'wall' },
    { t: 'prism', of: { rect: [50,4,12,4,25] }, h: 5, inset: 1.2, color: 'b7a57e', top: 'a49670', slot: 'wall' },
    { t: 'prism', of: { rect: [45,17,12,4,25] }, h: 5, inset: 1.2, color: 'b7a57e', top: 'a49670', slot: 'wall' },
    { t: 'prism', of: { rect: [-38,2,12,8,30] }, h: 4.4, inset: 1.8, color: 'b7a57e', top: 'a49670', slot: 'wall' },
    { t: 'box', at: [-5.4,3.9,8.7], size: [1.8,0.7,1.1], color: '4a3b2c', deg: -95.71059313749964, near: 1 },
    {
      t: 'rods',
      near: 1,
      color: '262626',
      lines: [[[-5.310446652881101,4.9,7.804466528811009],[-5.5990074380419985,5.05,10.690074380419977],0.28]]
    },
    { t: 'box', at: [5.6,3.9,10.2], size: [1.8,0.7,1.1], color: '4a3b2c', deg: -95.71059313749964, near: 1 },
    {
      t: 'rods',
      near: 1,
      color: '262626',
      lines: [[[5.689553347118899,4.9,9.304466528811009],[5.4009925619580015,5.05,12.190074380419977],0.28]]
    },
    { t: 'box', at: [16.4,3.9,11.7], size: [1.8,0.7,1.1], color: '4a3b2c', deg: -95.71059313749964, near: 1 },
    {
      t: 'rods',
      near: 1,
      color: '262626',
      lines: [[[16.489553347118896,4.9,10.804466528811009],[16.200992561958,5.05,13.690074380419977],0.28]]
    },
    { t: 'box', at: [-56,3.9,26], size: [1.8,0.7,1.1], color: '4a3b2c', deg: -101.30993247402021, near: 1 },
    {
      t: 'rods',
      near: 1,
      color: '262626',
      lines: [[[-55.823495478375634,4.9,25.11747739187817],[-56.39223227027637,5.05,27.96116135138184],0.28]]
    },
    { t: 'box', at: [-38,3.9,22.6], size: [1.8,0.7,1.1], color: '4a3b2c', deg: -101.30993247402021, near: 1 },
    {
      t: 'rods',
      near: 1,
      color: '262626',
      lines: [[[-37.823495478375634,4.9,21.717477391878173],[-38.39223227027637,5.05,24.56116135138184],0.28]]
    },
    { t: 'box', at: [40.4,3.9,44], size: [1.8,0.7,1.1], color: '4a3b2c', deg: 26.56505117707799, near: 1 },
    {
      t: 'rods',
      near: 1,
      color: '262626',
      lines: [[[39.59501552810008,4.9,44.402492235949964],[42.18885438199983,5.05,43.10557280900009],0.28]]
    },
    { t: 'box', at: [59,3.9,7], size: [1.8,0.7,1.1], color: '4a3b2c', deg: -24.22774531795417, near: 1 },
    {
      t: 'rods',
      near: 1,
      color: '262626',
      lines: [[[58.179270645342406,4.9,6.630671790404082],[60.82384301035021,5.05,7.820729354657596],0.28]]
    },
    { t: 'flag', at: [6,-2], y: 0, h: 13, color: '9a3a34' }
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
