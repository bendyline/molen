// Utzon's House in Hellebæk: The house Joern Utzon built for himself at Hellebaek: a single low storey of yellow brick under a thin flat roof with a dark edge, closed to the north and glazed in slim frames to the garden, with a brick chimney and low terrace walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'utzon_s_house_in_helleb_k',
  title: 'Utzon\'s House in Hellebæk',
  anchor: [12.56078638,56.06189212],
  heading: 30.579,
  description: 'The house Joern Utzon built for himself at Hellebaek: a single low storey of yellow brick under a thin flat roof with a dark edge, closed to the north and glazed in slim frames to the garden, with a brick chimney and low terrace walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[5.57,10.92],[5.53,4.96],[3.21,4.97],[3.26,-1.84],[19.84,-1.95],[19.71,-9.04],[18.22,-8.94],[18.26,-10.51],[8.92,-10.6],[8.94,-8.29],[-13.11,-8.23],[-13.14,-3.37],[-16.15,-3.54],[-16.15,0.73],[-10.69,0.79],[-10.65,4.45],[-19.18,4.44],[-19.25,10.87]],
      holes: [[[-6.49,-2.27],[-6.45,4.67],[-0.25,4.69],[-0.14,-2.34]]]
    }
  ],
  parts: []
};

const design = {
  front: 17,
  ground: false,
  tone: { wall: 'b9a883', trim: '3a3c3a', roof: '4a4a46', base: '8a7c62', glass: '2c3940', door: '4a3a28' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 2.75,
      floors: 1,
      face: 'blank',
      faces: {
        "3": { style: 'curtain', bay: 1.55, w: 1.35, h: 0.9, edge: 1.2 },
        "9": { style: 'modern', bay: 5.5, w: 1.4, h: 0.22, sillAt: 0.62 },
        "13": { style: 'curtain', bay: 1.5, w: 1.3, h: 0.88, edge: 0.4 },
        "16": { style: 'modern', bay: 3, w: 0.7, h: 0.8 },
        "17": { style: 'curtain', bay: 1.55, w: 1.35, h: 0.9, edge: 1.4 }
      },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.55,
      y: 2.75,
      h: 0.34,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: '333634',
      roof: { type: 'flat', color: '55554f' }
    }
  ],
  parts: [
    { t: 'box', at: [9,0,-5.2], size: [2.6,4.5,1.1], color: 'b9a883', slot: 'wall' },
    { t: 'box', at: [9,4.5,-5.2], size: [2.8,0.14,1.3], color: '6a6458', slot: 'trim' },
    { t: 'wall', path: [[-19.1,11],[-19.1,15.4],[-6,15.4]], thick: 0.36, h: 1, color: 'b9a883' },
    { t: 'wall', path: [[8,10.9],[8,14.2],[13,14.2]], thick: 0.36, h: 0.7, color: 'b9a883' },
    {
      t: 'rods',
      near: 1,
      color: '2e302e',
      lines: [
        [[-18.6,0,11.3],[-18.6,2.75,11.3],0.07],
        [[-13,0,11.3],[-13,2.75,11.3],0.07],
        [[-7,0,11.3],[-7,2.75,11.3],0.07],
        [[-1,0,11.3],[-1,2.75,11.3],0.07],
        [[5,0,11.3],[5,2.75,11.3],0.07]
      ]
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
