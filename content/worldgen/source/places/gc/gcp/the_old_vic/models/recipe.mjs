// The Old Vic: The Old Vic at Waterloo: a tall cream front with a broken pediment and royal arms, five tall windows under five round-headed ones, the name, and a columned porch with a red canopy; brick sides behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_old_vic',
  title: 'The Old Vic',
  anchor: [-0.10935157,51.50202188],
  heading: 42.138,
  description: 'The Old Vic at Waterloo: a tall cream front with a broken pediment and royal arms, five tall windows under five round-headed ones, the name, and a columned porch with a red canopy; brick sides behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e6e0cc', wall2: '8a6450', trim: 'f4f0e0', base: 'b0a892', roof: '5a5e62', glass: '2e3a44', door: '3a2a22' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-20.15,-11.3],[-26.56,-12.9],[-29.85,0.3],[-23.44,1.9]] },
      h: 17,
      floors: [5.4,5.8,3.6],
      face: 'blank',
      faces: {
        "1": {
          style: 'georgian',
          n: 5,
          w: 1.3,
          h: 0.72,
          sillAt: 0.14,
          lights: [2,4],
          surround: 'flat',
          trim: 'f4f0e0',
          rows: { "0": 'blank', "2": { style: 'arched', n: 5, w: 1, h: 0.62 } }
        }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[29.3,-14],[-22,-14],[-22,2],[29.3,2]] },
      h: 13,
      floors: 3,
      slot: 'wall2',
      face: { style: 'arched', bay: 5, w: 1.4 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 17, over: 0.3 }
    },
    {
      of: { ring: [[29.2,1.6],[-10,1.6],[-10,6],[29.2,6]] },
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.2 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[20,-13],[4,-13],[4,1],[20,1]] },
      y: 13,
      h: 7,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 1, shape: [[0,0.5],[0.12,0.45],[0.2,0.72],[0.28,1],[1,0.08]], h: 3.3, thick: 0.6 },
    { t: 'boxes', slot: 'trim', color: '6a5a3c', at: [[-28.1,19.1,-6.27,0.4,1.3,1.6,14]] },
    { t: 'boxes', slot: 'trim', color: 'b89a48', at: [[-28.1,20.4,-6.27,0.35,0.7,0.8,14]] },
    { t: 'boxes', slot: 'trim', color: 'd8d0b8', at: [[-28.32,11.45,-6.33,0.14,1.5,9.6,14]] },
    { t: 'boxes', slot: 'trim', color: 'f4f0e0', at: [[-29.75,4.2,-6.69,3.4,0.45,14,14]] },
    { t: 'boxes', slot: 'trim', color: '6a2024', at: [[-29.75,4.65,-6.69,3.3,0.8,13.6,14]] },
    { t: 'column', at: [-29.52,-13.02], h: 4.2, r: 0.18, order: 'doric', color: 'f4f0e0' },
    { t: 'column', at: [-30.12,-10.59], h: 4.2, r: 0.18, order: 'doric', color: 'f4f0e0' },
    { t: 'column', at: [-30.71,-8.21], h: 4.2, r: 0.18, order: 'doric', color: 'f4f0e0' },
    { t: 'column', at: [-31.32,-5.79], h: 4.2, r: 0.18, order: 'doric', color: 'f4f0e0' },
    { t: 'column', at: [-31.91,-3.41], h: 4.2, r: 0.18, order: 'doric', color: 'f4f0e0' },
    { t: 'column', at: [-32.52,-0.98], h: 4.2, r: 0.18, order: 'doric', color: 'f4f0e0' },
    { t: 'boxes', slot: 'door', color: '3a2a22', at: [[-27.2,0,-10.58,0.14,3.6,2,14]] },
    { t: 'boxes', slot: 'door', color: '3a2a22', at: [[-27.87,0,-7.87,0.14,3.6,2,14]] },
    { t: 'boxes', slot: 'door', color: '3a2a22', at: [[-28.65,0,-4.76,0.14,3.6,2,14]] },
    { t: 'boxes', slot: 'door', color: '3a2a22', at: [[-29.32,0,-2.04,0.14,3.6,2,14]] },
    { t: 'sign', at: [-28.46,-6.36], deg: 104, y: 11.65, h: 0.9, text: 'THE OLD VIC', color: '7a6a44', w: 8.6 },
    { t: 'sign', at: [-31.45,-7.18], deg: 104, y: 4.83, h: 0.45, text: 'THE DUCHESS OF MALFI', color: 'f4ecd8', w: 8.4 }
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
