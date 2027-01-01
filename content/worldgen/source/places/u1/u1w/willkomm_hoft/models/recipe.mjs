// Willkomm-Höft: White waterfront restaurant with a steep dark roof and a forward gable, and on the Elbe bank the welcome mast with loudspeakers that greets passing ships.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'willkomm_hoft',
  title: 'Willkomm-Höft',
  anchor: [9.70302739,53.56897927],
  heading: 37.875,
  description: 'White waterfront restaurant with a steep dark roof and a forward gable, and on the Elbe bank the welcome mast with loudspeakers that greets passing ships.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.5,
    z: -23.3,
    step: 6,
    nx: 14,
    h: [0.7,0.7,0.8,0.9,0.9,1,1,1,1,1,1,1.1,1.1,1,0.5,0.6,0.6,0.7,0.7,0.7,0.8,0.7,0.7,0.7,0.7,0.7,0.8,0.7,0.3,0.4,0.4,0.5,0.5,0.5,0.5,0.5,0.4,0.4,0.4,0.4,0.4,0.3,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.2,0.2,0.1,0.1,0.1,0,0,-0.1,0,0,0,0,0.1,0,0,-0.1,-0.2,-0.2,-0.2,-0.3,-0.4,-0.3,-0.3,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.4,-0.5,-0.5,-0.6,-0.7,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.6,-0.7,-0.8,-0.8,-0.9,-1,-0.7,-0.7,-0.7,-0.8,-0.8,-0.8,-0.8,-0.9,-0.9,-1,-1.1,-1.1,-1.2,-1.3,-1,-1,-1,-1,-1,-1.1,-1.1,-1.1,-1.2,-1.3,-1.4,-1.4,-1.5,-1.7,-1.2,-1.2,-1.2,-1.3,-1.3,-1.3,-1.4,-1.4,-1.5,-1.6,-1.6,-1.7,-1.9,-2.1,-1.4,-1.4,-1.5,-1.5,-1.5,-1.6,-1.7,-1.7,-1.8,-1.9,-2,-2.2,-2.4,-2.6,-1.7,-1.7,-1.8,-1.8,-1.8,-1.8,-1.9,-2,-2.1,-2.3,-2.4,-2.6,-2.9,-3.2,-2,-2.1,-2.1,-2.1,-2.1,-2.2,-2.3,-2.3,-2.5,-2.7,-2.9,-3.1,-3.4,-3.7,-2.4,-2.5,-2.6,-2.6,-2.6,-2.6,-2.7,-2.8,-2.9,-3.2,-3.4,-3.6,-3.9,-4.3,-2.9,-3,-3.1,-3.2,-3.2,-3.1,-3.1,-3.2,-3.4,-3.6,-3.8,-4.1,-4.5,-4.8,-3.4,-3.7,-3.8,-3.8,-3.8,-3.8,-3.6,-3.7,-3.9,-4.1,-4.4,-4.7,-5,-5.3,-4,-4.3,-4.5,-4.6,-4.6,-4.5,-4.3,-4.3,-4.4,-4.7,-4.9,-5.2,-5.5,-5.8,-4.6,-4.8,-5.1,-5.3,-5.2,-5.1,-5,-4.9,-4.9,-5.2,-5.4,-5.7,-5.9,-6.1,-5.1,-5.4,-5.7,-5.8,-5.8,-5.7,-5.6,-5.5,-5.4,-5.6,-5.8,-6.1,-6.2,-6.4,-5.6,-5.9,-6,-6.2,-6.3,-6.2,-6,-6,-5.9,-6,-6.2,-6.4,-6.5,-6.6,-6,-6.2,-6.4,-6.5,-6.5,-6.6,-6.4,-6.3,-6.3,-6.3,-6.4,-6.5,-6.7,-6.7,-6.3,-6.5,-6.6,-6.7,-6.7,-6.7,-6.7,-6.6,-6.6,-6.6,-6.6,-6.7,-6.7,-6.8]
  }
};

const design = {
  front: 2,
  tone: { wall: 'eeede7', trim: 'f6f6f2', base: '9a948a', roof: '474b52', glass: '2f3e4c', door: '3a3a3a' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[27,8],[-12,8],[-12,22],[27,22]] },
      h: 7,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.5, h: 0.62, surround: 'none', frame: 'f4f4f0' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, over: 0.5 }
    },
    {
      of: { ring: [[-12,0],[-26.5,0],[-26.5,24],[-12,24]] },
      h: 7,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.5, h: 0.62, surround: 'none', frame: 'f4f4f0' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.5, gableColor: 'eeede7' }
    },
    {
      of: { ring: [[26,-15],[-12,-15],[-12,8],[26,8]] },
      h: 4.2,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.5, h: 0.62, surround: 'none', frame: 'f4f4f0' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-4,-19],[-19,-19],[-19,0],[-4,0]] },
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.5, h: 0.62, surround: 'none', frame: 'f4f4f0' },
      y: 0.02,
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { ring: [[26.5,22],[-8,22],[-8,25],[26.5,25]] },
      h: 3.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.72 },
      roof: { type: 'flat', parapet: 0.15 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 4, edges: [2], y: 3.55 },
    { t: 'window', mass: 1, edge: 2, y: 8.6, w: 3, h: 2, head: 'flat' },
    { t: 'dormers', mass: 0, edges: [2], bay: 6, w: 1.6, h: 1.4, in: 1.2, roof: 'shed' },
    { t: 'chimneys', at: [[-8,15,14,1,1],[18,15,14,1,1]] },
    {
      t: 'rods',
      color: 'e8e8e4',
      lines: [
        [[-39,0,93],[-39,13,93],0.16],
        [[-35,0,93],[-35,13,93],0.16],
        [[-39,13,93],[-35,13,93],0.1],
        [[-39,9,93],[-35,13,93],0.07],
        [[-35,9,93],[-39,13,93],0.07],
        [[-37,13,93],[-37,21,93],0.1],
        [[-40,18,93],[-34,18,93],0.06]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '34383c',
      at: [[-38.2,13.2,93,1.5,1.5,1.2,0],[-35.8,13.2,93,1.5,1.5,1.2,0]],
      near: 0
    },
    { t: 'boxes', slot: 'trim', color: 'f8f8f4', at: [[-37,6,93,7,2.6,0.2,0]], near: 0 },
    { t: 'flag', at: [-37,93], y: 21, h: 3 },
    {
      t: 'sign',
      at: [-37,93.15],
      deg: 0,
      y: 7.45,
      h: 0.64,
      text: 'WILLKOMM HOFT',
      color: '1c3c7a',
      w: 6.5,
      weight: 0.18
    },
    { t: 'sign', at: [-37,93.15], deg: 0, y: 6.4, h: 0.64, text: 'WELCOME POINT', color: '1c3c7a', w: 6.5, weight: 0.18 }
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
