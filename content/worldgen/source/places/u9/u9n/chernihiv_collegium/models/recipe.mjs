// Chernihiv Collegium: The Chernihiv Collegium: a long white Ukrainian Baroque range with arched windows, and at its west end a tall tiered bell tower with two octagonal stages, a blue dome, a lantern and a gilded onion with a cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chernihiv_collegium',
  title: 'Chernihiv Collegium',
  anchor: [31.306277,51.4894676],
  heading: -40.462,
  description: 'The Chernihiv Collegium: a long white Ukrainian Baroque range with arched windows, and at its west end a tall tiered bell tower with two octagonal stages, a blue dome, a lantern and a gilded onion with a cross.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.6,
    z: -12.3,
    step: 6,
    nx: 11,
    h: [1.6,0.9,0.6,0.2,-0.1,-0.4,-0.7,-1,-1.4,-1.8,-2.5,1.7,1.3,1,0.6,0.3,-0.1,-0.5,-0.9,-1,-1.7,-2.4,2.1,1.7,1.4,1,0.7,0.2,-0.5,-1,-1.2,-1.7,-2.3,2.4,2.1,1.8,1.5,1,0.2,-0.5,-0.9,-1.1,-1.6,-2,2.8,2.4,2.1,1.8,1,0.3,-0.2,-0.5,-0.8,-1.5,-1.9,2.8,2.3,2,1.7,1.1,0.4,0,-0.2,-0.8,-1.5,-2.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e4e2da', trim: 'efede6', base: 'd2cfc4', roof: '8b949a', glass: '2e3238', door: '4a3624' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-14.600000000000001,0.3500000000000001,16,16.1,0] },
      h: 12.6,
      floors: [4.4,4.2,4],
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.05,
        h: 0.55,
        sillAt: 0.22,
        surround: 'arch',
        frame: 'f2f0ea',
        trim: 'efede6',
        glass: '2e3238'
      },
      courses: [1,2],
      cornice: 'classical',
      pilasters: { bay: 5.4, w: 0.5, d: 0.18, color: 'efede6' },
      roof: { type: 'hip', pitch: 16, over: 0.3 }
    },
    {
      of: { rect: [0.7000000000000002,1.6500000000000004,14.6,13.3,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.05,
        h: 0.55,
        sillAt: 0.22,
        surround: 'arch',
        frame: 'f2f0ea',
        trim: 'efede6',
        glass: '2e3238'
      },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 4.9, w: 0.4, d: 0.15, color: 'efede6' },
      roof: { type: 'hip', pitch: 27, over: 0.35 }
    },
    {
      of: { ring: [[8,8.3],[22.4,8.2],[22.2,-1.4],[17.6,-1.5],[14.6,-5.1],[8,-5]] },
      h: 10,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.05,
        h: 0.55,
        sillAt: 0.22,
        surround: 'arch',
        frame: 'f2f0ea',
        trim: 'efede6',
        glass: '2e3238'
      },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 4.8, w: 0.55, d: 0.2, color: 'efede6' },
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { circle: [-14.6,0.4,6,8,22.5] },
      y: 12.6,
      h: 7.6,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.5, h: 0.62, sillAt: 0.15, surround: 'arch', trim: 'efede6', frame: 'f2f0ea' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-14.6,0.4,4.9,8,22.5] },
      y: 20.2,
      h: 6.2,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.3, h: 0.62, sillAt: 0.15, surround: 'arch', trim: 'efede6', frame: 'f2f0ea' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-14.6,0.4,4.9,8,22.5] },
      y: 26.4,
      h: 0.3,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '4a6aa8',
      roof: { type: 'dome', rise: 3, color: '4a6aa8' }
    },
    {
      of: { circle: [-14.6,0.4,1.7,8,22.5] },
      y: 28.4,
      h: 3.8,
      floors: 1,
      face: { style: 'arched', n: 1, w: 0.6, h: 0.65, surround: 'arch', trim: 'efede6' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-24.8,1.3000000000000003,4.399999999999999,6.2,0] },
      h: 4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.2,
        w: 0.8,
        h: 0.55,
        sillAt: 0.22,
        surround: 'arch',
        frame: 'f2f0ea',
        trim: 'efede6',
        glass: '2e3238'
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 34, color: '55786e', gableColor: 'e4e2da', over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-14.6,0.4],
      color: 'd3a738',
      layers: [[32.2,1.5],[32.4,1.35],[33.1,2],[34,1.85],[34.9,1.1],[35.5,0.35],[36.1,0.15]]
    },
    {
      t: 'rods',
      color: 'd3a738',
      lines: [[[-14.6,36,0.4],[-14.6,38.2,0.4],0.11],[[-15.3,37.5,0.4],[-13.9,37.5,0.4],0.09]]
    },
    {
      t: 'rods',
      near: 1,
      color: 'efede6',
      lines: [
        [[-9.1,12.8,2.68],[-9.1,19.8,2.68],0.32],
        [[-12.32,12.8,5.9],[-12.32,19.8,5.9],0.32],
        [[-16.88,12.8,5.9],[-16.88,19.8,5.9],0.32],
        [[-20.1,12.8,2.68],[-20.1,19.8,2.68],0.32],
        [[-20.1,12.8,-1.88],[-20.1,19.8,-1.88],0.32],
        [[-16.88,12.8,-5.1],[-16.88,19.8,-5.1],0.32],
        [[-12.32,12.8,-5.1],[-12.32,19.8,-5.1],0.32],
        [[-9.1,12.8,-1.88],[-9.1,19.8,-1.88],0.32],
        [[-10.12,20.4,2.26],[-10.12,26,2.26],0.32],
        [[-12.74,20.4,4.88],[-12.74,26,4.88],0.32],
        [[-16.46,20.4,4.88],[-16.46,26,4.88],0.32],
        [[-19.08,20.4,2.26],[-19.08,26,2.26],0.32],
        [[-19.08,20.4,-1.46],[-19.08,26,-1.46],0.32],
        [[-16.46,20.4,-4.08],[-16.46,26,-4.08],0.32],
        [[-12.74,20.4,-4.08],[-12.74,26,-4.08],0.32],
        [[-10.12,20.4,-1.46],[-10.12,26,-1.46],0.32]
      ]
    },
    { t: 'door', mass: 7, edge: 3, w: 1.6, h: 2.6, head: 'round' },
    { t: 'door', mass: 2, edge: 0, u: 0.75, w: 1.3, h: 2.5, head: 'round' },
    { t: 'door', mass: 1, edge: 0, u: 0.35, w: 1.3, h: 2.5, head: 'round' }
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
