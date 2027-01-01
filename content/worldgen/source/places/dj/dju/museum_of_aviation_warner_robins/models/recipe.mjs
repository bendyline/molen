// Museum of Aviation (Warner Robins): Eagle Building of the Museum of Aviation at Robins Air Force Base: a white entrance wing with a gabled nose carrying the museum name, a round hub with a pointed white roof and two long glazed wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_aviation_warner_robins',
  title: 'Museum of Aviation (Warner Robins)',
  anchor: [-83.58787603,32.59221302],
  heading: -79.38,
  description: 'Eagle Building of the Museum of Aviation at Robins Air Force Base: a white entrance wing with a gabled nose carrying the museum name, a round hub with a pointed white roof and two long glazed wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dcdcd6', trim: 'eeeee8', roof: 'd4d6d4', base: 'b9b4a8', glass: '26323e', door: '232a30' },
  mat: { wall: 'concrete_panel', roof: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-30.3,14.899999999999999,34.6,20.6] },
      h: 12.6,
      floors: 3,
      face: { style: 'ribbon', h: 0.66, glass: '26323e', frame: 'd8dad6' },
      courses: false,
      base: { h: 0.8, out: 0.15, color: 'b9b4a8' },
      cornice: 'band',
      corniceColor: 'e8e8e2',
      pilasters: { bay: 5.2, w: 0.5, d: 0.25, color: 'e8e8e2', caps: false },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [31.3,12,32.6,20] },
      h: 12.6,
      floors: 3,
      face: { style: 'ribbon', h: 0.66, glass: '26323e', frame: 'd8dad6' },
      courses: false,
      base: { h: 0.8, out: 0.15, color: 'b9b4a8' },
      cornice: 'band',
      corniceColor: 'e8e8e2',
      pilasters: { bay: 5.2, w: 0.5, d: 0.25, color: 'e8e8e2', caps: false },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { circle: [0,14,18.5,10,0] },
      h: 15,
      floors: 3,
      face: { style: 'ribbon', h: 0.66, glass: '26323e', frame: 'd8dad6' },
      pilasters: { bay: 5, w: 0.7, d: 0.3, color: 'e8e8e2', caps: false },
      cornice: 'band',
      corniceScale: 1.6,
      corniceColor: 'eeeee8',
      base: false,
      roof: { type: 'pyramid', rise: 5, color: 'e6e8e6' }
    },
    {
      of: { ring: [[-12.9,-22.4],[-10.4,-33.2],[6.3,-33.2],[10.1,-20.1],[11.3,-3],[-12.9,-1]] },
      h: 9.5,
      floors: 2,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'eeeee8',
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'sheet', faces: [[[-10.4,9.5,-33.25],[6.3,9.5,-33.25],[-2.05,13.6,-33.25]]], color: 'dcdcd6' },
    {
      t: 'sheet',
      faces: [
        [[-10.9,9.5,-33.5],[-2.05,13.85,-33.5],[-2.05,13.85,-3],[-10.9,9.5,-3]],
        [[-2.05,13.85,-33.5],[6.8,9.5,-33.5],[6.8,9.5,-3],[-2.05,13.85,-3]]
      ],
      color: 'd4d6d4'
    },
    {
      t: 'sign',
      at: [-2.05,-33.42],
      deg: 180,
      text: 'MUSEUM OF AVIATION\nROBINS AIR FORCE BASE\nGEORGIA',
      h: 0.82,
      y: 3.9,
      color: '24324e',
      w: 15.5
    },
    { t: 'box', at: [-2.05,8.3,-33.4], size: [3.6,0.45,0.1], color: '24324e' },
    { t: 'box', at: [-2.05,7.65,-33.4], size: [1.6,1.75,0.1], color: '2b4f8a' },
    { t: 'door', at: [-11.75,-27.8], deg: 102, w: 2.6, h: 3 },
    { t: 'window', head: 'flat', at: [-13.02,-12], deg: 90, y: 1, w: 16, h: 3, lights: [10,2] },
    { t: 'window', head: 'flat', at: [11,-11.5], deg: -94, y: 1, w: 13, h: 3, lights: [8,2] }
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
