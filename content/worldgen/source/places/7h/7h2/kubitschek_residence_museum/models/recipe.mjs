// Kubitschek Residence Museum: Low white modernist house with a butterfly roof, dark boarded gable, ribbon windows and a blue garage door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kubitschek_residence_museum',
  title: 'Kubitschek Residence Museum',
  anchor: [-43.980401,-19.85490947],
  heading: -5.711,
  description: 'Low white modernist house with a butterfly roof, dark boarded gable, ribbon windows and a blue garage door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'ecebe4', wall2: '4c4a46', trim: 'f4f3ee', base: '8a867c', roof: '8a8880', glass: '41566a', door: '2a7fb8' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[1,4.4],[-14.7,4.4],[-14.7,11.1],[1,11.1]] },
      h: 3.4,
      floors: 1,
      base: false,
      face: { style: 'ribbon', bay: 4, w: 3.4, h: 0.55, frame: 'f4f3ee' },
      faces: { "1": 'blank' },
      cornice: 'none',
      roof: { type: 'shed', pitch: 11, down: 0, over: 0.4, gableColor: '55524c' }
    },
    {
      of: { ring: [[15,4.4],[1,4.4],[1,11],[15,11]] },
      h: 3.4,
      floors: 1,
      y: 0.02,
      base: false,
      face: { style: 'ribbon', bay: 4, w: 3.2, h: 0.55, frame: 'f4f3ee' },
      cornice: 'none',
      roof: { type: 'shed', pitch: 11, down: 180, over: 0.4, gableColor: '55524c' }
    },
    {
      of: { ring: [[14.8,-3.4],[4.4,-3.4],[4.4,4.4],[14.8,4.4]] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.55 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[14.6,-10.7],[-8.8,-10.7],[-8.8,-3.4],[14.6,-3.4]] },
      h: 3.2,
      floors: 1,
      y: 0.02,
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.55 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'door', color: '2a82bc', at: [[-10.8,0,11.18,4.6,2.9,0.12]] },
    { t: 'boxes', slot: 'trim', color: 'f4f3ee', at: [[-13.4,0,11.22,0.3,6,0.22],[-8.2,0,11.22,0.3,3.2,0.22]] },
    { t: 'door', mass: 1, edge: 2, u: 0.25, w: 1.6, h: 2.5, steps: 1, color: '4a3a2a' }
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
