// Utsunomiya Castle: Utsunomiya Castle: the reconstructed earth rampart, a high steep grass bank carrying a white tile-capped wall with the two-tier white Fujimi and Seimeidai turrets near its ends and a tunnel gate through the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'utsunomiya_castle',
  title: 'Utsunomiya Castle',
  anchor: [139.8849499,36.5547588],
  heading: -0.12217304763960307,
  description: 'Utsunomiya Castle: the reconstructed earth rampart, a high steep grass bank carrying a white tile-capped wall with the two-tier white Fujimi and Seimeidai turrets near its ends and a tunnel gate through the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  eastern: 'jp',
  tone: { wall: 'e9e7df', roof: '4a4e56', roof2: '6e7038', trim: '3c3c3a', base: '6a6a66', glass: '2c2e30' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', roof2: 'gravel' },
  masses: [
    {
      of: { rect: [0,56,9,9.6,0] },
      y: 9.5,
      h: 3.8,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.55, h: 0.36, sillAt: 0.38 },
      base: { h: 0.6, out: 0.25, color: '6a6a66' },
      roof: { type: 'flared', rise: 1.3, over: 1.1, top: 1.2 }
    },
    {
      of: { rect: [0,56,6.6,7.2,0] },
      y: 14.1,
      h: 2.6,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.55, h: 0.36, sillAt: 0.38 },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.7, over: 1.3, gablet: 0.55 }
    },
    {
      of: { rect: [0,-56,8.1,8.64,0] },
      y: 9.5,
      h: 3.8,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.55, h: 0.36, sillAt: 0.38 },
      base: { h: 0.6, out: 0.25, color: '6a6a66' },
      roof: { type: 'flared', rise: 1.3, over: 1.1, top: 1.2 }
    },
    {
      of: { rect: [0,-56,5.9399999999999995,6.48,0] },
      y: 14.1,
      h: 2.6,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.55, h: 0.36, sillAt: 0.38 },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.7, over: 1.3, gablet: 0.55 }
    }
  ],
  parts: [
    {
      t: 'rampart',
      path: [[0,-66],[0,-3.4]],
      h: 9.5,
      batter: 0.95,
      walk: 7,
      slope: 0.95,
      color: '6e7038',
      top: '6e7038',
      closed: false,
      parapet: false
    },
    {
      t: 'rampart',
      path: [[0,3.4],[0,66]],
      h: 9.5,
      batter: 0.95,
      walk: 7,
      slope: 0.95,
      color: '6e7038',
      top: '6e7038',
      closed: false,
      parapet: false
    },
    { t: 'box', at: [0,9.5,0], size: [0.7,2.1,102], color: 'e9e7df', deg: 0, slot: 'wall' },
    { t: 'box', at: [0,11.6,0], size: [1.5,0.3,102], color: '4a4e56', deg: 0, slot: 'roof' },
    { t: 'box', at: [0,11.9,0], size: [0.8,0.25,102], color: '4a4e56', deg: 0, slot: 'roof' },
    { t: 'box', at: [0,9.5,63.5], size: [0.7,2.1,5], color: 'e9e7df', deg: 0, slot: 'wall' },
    { t: 'box', at: [0,11.6,63.5], size: [1.5,0.3,5], color: '4a4e56', deg: 0, slot: 'roof' },
    { t: 'box', at: [0,11.9,63.5], size: [0.8,0.25,5], color: '4a4e56', deg: 0, slot: 'roof' },
    { t: 'box', at: [0,9.5,-63.5], size: [0.7,2.1,5], color: 'e9e7df', deg: 0, slot: 'wall' },
    { t: 'box', at: [0,11.6,-63.5], size: [1.5,0.3,5], color: '4a4e56', deg: 0, slot: 'roof' },
    { t: 'box', at: [0,11.9,-63.5], size: [0.8,0.25,5], color: '4a4e56', deg: 0, slot: 'roof' },
    { t: 'box', at: [-11.6,0,-3.8], size: [1.2,4.6,1], color: 'c6c4bc', deg: 0 },
    { t: 'box', at: [-11.6,0,3.8], size: [1.2,4.6,1], color: 'c6c4bc', deg: 0 },
    { t: 'box', at: [-11.6,4.6,0], size: [1.4,0.9,9], color: 'd0cec6', deg: 0 },
    { t: 'box', at: [11.6,0,-3.8], size: [1.2,4.6,1], color: 'c6c4bc', deg: 0 },
    { t: 'box', at: [11.6,0,3.8], size: [1.2,4.6,1], color: 'c6c4bc', deg: 0 },
    { t: 'box', at: [11.6,4.6,0], size: [1.4,0.9,9], color: 'd0cec6', deg: 0 },
    { t: 'box', at: [0,4.6,0], size: [22,4.9,6.8], color: '6e7038', deg: 0, slot: 'roof2' }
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
