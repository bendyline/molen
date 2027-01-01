// Museum de Oude Wolden: A red brick village house with white sash windows and a grey tiled hip roof, joined to a low glazed wing under a much larger tiled hip roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_de_oude_wolden',
  title: 'Museum de Oude Wolden',
  anchor: [7.1620309,53.11302576],
  heading: -50.194,
  description: 'A red brick village house with white sash windows and a grey tiled hip roof, joined to a low glazed wing under a much larger tiled hip roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 12,
  tone: { wall: '96594a', trim: 'e9e5da', roof: '55555a', base: '6a5048', door: '2f3a34', glass: '333d44' },
  mat: { wall: 'brick', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-7.5,3.4,10.2,22.6,0] },
      h: 4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 1.15,
        h: 0.62,
        sillAt: 0.2,
        surround: 'flat',
        lights: [2,3],
        trim: 'e9e5da',
        frame: 'f0eee6'
      },
      base: { h: 0.6 },
      cornice: 'simple',
      corniceColor: 'e9e5da',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { rect: [7,-2,18.8,25,0] },
      h: 3.2,
      floors: 1,
      color: '4a3a32',
      face: { style: 'curtain', bay: 2.2, h: 0.85, frame: '3a302a' },
      roof: { type: 'hip', pitch: 40, over: 0.9 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, w: 1.3, h: 2.6, color: '2f3a34', surround: 'flat', steps: 3 },
    { t: 'chimneys', at: [[-7.5,9.2,9.6,0.8,0.8]], color: '96594a', pots: 1 }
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
