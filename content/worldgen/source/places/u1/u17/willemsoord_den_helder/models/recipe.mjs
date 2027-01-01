// Willemsoord, Den Helder: The old navy dockyard Willemsoord in Den Helder: long brick ranges with rows of tall round-arched windows under steep slate roofs with small dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'willemsoord_den_helder',
  title: 'Willemsoord, Den Helder',
  anchor: [4.7696145,52.96056306],
  heading: 3.991,
  description: 'The old navy dockyard Willemsoord in Den Helder: long brick ranges with rows of tall round-arched windows under steep slate roofs with small dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  tone: { wall: '875c49', trim: 'd9d2c2', base: '5e574e', roof: '4b525c', glass: '323c45', door: '26332c' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-27.8,-0.4,70,21.4,-0.5] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.3,
        h: 0.66,
        sillAt: 0.12,
        lights: [4,5],
        surround: 'arch',
        trim: 'd9d2c2',
        frame: 'e6e2d8'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      corniceColor: 'd9d2c2',
      roof: { type: 'hip', pitch: 38, over: 0.4 }
    },
    {
      of: { rect: [-27.8,21.3,70,21.6,-0.5] },
      h: 7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.3,
        h: 0.66,
        sillAt: 0.12,
        lights: [4,5],
        surround: 'arch',
        trim: 'd9d2c2',
        frame: 'e6e2d8'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      corniceColor: 'd9d2c2',
      roof: { type: 'hip', pitch: 38, over: 0.4 }
    },
    {
      of: { rect: [35.2,-2.5,55.4,15,0.3] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.3,
        h: 0.66,
        sillAt: 0.12,
        lights: [4,5],
        surround: 'arch',
        trim: 'd9d2c2',
        frame: 'e6e2d8'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      corniceColor: 'd9d2c2',
      roof: { type: 'hip', pitch: 36, over: 0.4 }
    },
    {
      of: { rect: [47.8,-21,23.6,21.6,0.8] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.3,
        h: 0.66,
        sillAt: 0.12,
        lights: [4,5],
        surround: 'arch',
        trim: 'd9d2c2',
        frame: 'e6e2d8'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      corniceColor: 'd9d2c2',
      roof: { type: 'hip', pitch: 36, over: 0.4 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [2], bay: 8, w: 1.8, h: 1.5, in: 1.6, roof: 'shed' },
    { t: 'dormers', mass: 1, edges: [0], bay: 8, w: 1.8, h: 1.5, in: 1.6, roof: 'shed' },
    { t: 'dormers', mass: 2, edges: [0,2], bay: 8, w: 1.8, h: 1.5, in: 1.6, roof: 'shed' },
    { t: 'dormers', mass: 3, edges: [1,3], bay: 8, w: 1.6, h: 1.5, in: 1.4, roof: 'shed' },
    { t: 'door', mass: 1, edge: 0, u: 0.2, w: 2.4, h: 4.2, head: 'round', surround: 'arch' },
    { t: 'door', mass: 1, edge: 0, u: 0.8, w: 2.4, h: 4.2, head: 'round', surround: 'arch' },
    { t: 'chimneys', at: [[-50,-0.4,17.6,0.9,1.2],[-28,-0.4,17.6,0.9,1.2],[-6,-0.4,17.6,0.9,1.2]] }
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
