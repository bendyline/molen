// Ballast Point Brewing Company: Ballast Point brewery and distillery on Old Grove Road, San Diego: a warehouse in dark brown ribbed siding with cream piers, a glazed tasting room entrance with barrel ends and steel tanks outside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballast_point_brewing_company',
  title: 'Ballast Point Brewing Company',
  anchor: [-117.11089301,32.89854186],
  heading: -89,
  description: 'Ballast Point brewery and distillery on Old Grove Road, San Diego: a warehouse in dark brown ribbed siding with cream piers, a glazed tasting room entrance with barrel ends and steel tanks outside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[26.75,19.22],[26.57,-19.9],[-26.58,-19.22],[-26.89,20.4]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '5e4a3d', trim: 'e6dec6', roof: 'b8b6ae', base: '8a857a', glass: '2b3a44', door: '2a2a2a' },
  mat: { wall: 'wood_vertical', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 7.8, w: 0.85, d: 0.45, color: 'e6dec6', caps: false },
      cornice: 'band',
      corniceColor: '6a5446',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 0.05,
      w: 10.4,
      h: 3.9,
      head: 'flat',
      lights: [8,2],
      frame: '2e2a28',
      surround: 'none'
    },
    { t: 'door', at: [27.1,0], deg: -90, w: 1.6, h: 2.8, color: '23282c' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.4,
      y: 0.4,
      w: 3,
      h: 3,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '2e2a28'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 29.5,
      y: 0.4,
      w: 3,
      h: 3,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '2e2a28'
    },
    { t: 'window', mass: 0, edge: 3, u: 0.3, y: 0.4, w: 6, h: 2.6, head: 'flat', surround: 'none', lights: [5,2] },
    { t: 'door', mass: 0, edge: 3, u: 0.6, w: 2.4, h: 3 },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 4, h: 4.2, color: '6a6660' },
    {
      t: 'boxes',
      at: [[-12,7,-8,4,1.3,3],[6,7,6,3.4,1.1,2.6],[-2,7,-11,2.4,1.6,2.4],[14,7,-6,3,0.9,2],[-16,7,10,5,1.2,3]],
      color: 'a8a9a6',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[26.9,0.9,-4.3],[27.1,0.9,-4.3],0.48],
        [[26.9,2,-4.3],[27.1,2,-4.3],0.48],
        [[26.9,3.1,-4.3],[27.1,3.1,-4.3],0.48],
        [[26.9,0.9,-2.9],[27.1,0.9,-2.9],0.48],
        [[26.9,2,-2.9],[27.1,2,-2.9],0.48],
        [[26.9,3.1,-2.9],[27.1,3.1,-2.9],0.48],
        [[26.9,0.9,2.9],[27.1,0.9,2.9],0.48],
        [[26.9,2,2.9],[27.1,2,2.9],0.48],
        [[26.9,3.1,2.9],[27.1,3.1,2.9],0.48],
        [[26.9,0.9,4.3],[27.1,0.9,4.3],0.48],
        [[26.9,2,4.3],[27.1,2,4.3],0.48],
        [[26.9,3.1,4.3],[27.1,3.1,4.3],0.48]
      ],
      color: 'c08a52'
    },
    { t: 'sign', at: [27,0], deg: -90, text: 'BALLAST POINT\nSPIRITS', h: 0.55, y: 4.3, color: 'f0ead8' },
    {
      t: 'turned',
      at: [-31.7,2.5],
      n: 14,
      slot: 'bronze',
      color: 'c4c9cc',
      layers: [[0.6,0.4],[1.8,2.2],[9.4,2.2],[10.4,0.5]]
    },
    {
      t: 'turned',
      at: [-26.3,2.5],
      n: 14,
      slot: 'bronze',
      color: 'c4c9cc',
      layers: [[0.6,0.4],[1.8,2.2],[9.4,2.2],[10.4,0.5]]
    },
    {
      t: 'rods',
      lines: [
        [[-34.4,0,-0.5],[-34.4,11,-0.5],0.16],
        [[-34.4,0,5.5],[-34.4,11,5.5],0.16],
        [[-29,0,-0.5],[-29,11,-0.5],0.16],
        [[-29,0,5.5],[-29,11,5.5],0.16],
        [[-23.6,0,-0.5],[-23.6,11,-0.5],0.16],
        [[-23.6,0,5.5],[-23.6,11,5.5],0.16],
        [[-34.4,11,-0.5],[-23.6,11,-0.5],0.16],
        [[-34.4,0,-0.5],[-29,11,-0.5],0.08],
        [[-23.6,0,-0.5],[-29,11,-0.5],0.08],
        [[-34.4,11,5.5],[-23.6,11,5.5],0.16],
        [[-34.4,0,5.5],[-29,11,5.5],0.08],
        [[-23.6,0,5.5],[-29,11,5.5],0.08],
        [[-34.4,11,-0.5],[-34.4,11,5.5],0.16],
        [[-23.6,11,-0.5],[-23.6,11,5.5],0.16]
      ],
      color: 'e4e6e6'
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
