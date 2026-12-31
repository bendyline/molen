// Jelgava Palace: Jelgava Palace: Rastrelli's great baroque palace of dark red walls with white window surrounds and giant pilasters, grey metal roofs, higher corner and central pavilions with pediments, round a large court entered through an arched gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jelgava_palace',
  title: 'Jelgava Palace',
  anchor: [23.7331634,56.6558],
  heading: 169,
  description: 'Jelgava Palace: Rastrelli\'s great baroque palace of dark red walls with white window surrounds and giant pilasters, grey metal roofs, higher corner and central pavilions with pediments, round a large court entered through an arched gate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -69.5,
    z: -75.7,
    step: 7,
    nx: 21,
    h: [-5.1,-3.8,-3.3,-2.8,-2.4,-1.9,-1.4,-0.9,-0.4,0.1,0.4,0.5,0.5,0.4,0.3,0.2,0,-0.1,-0.2,-0.3,-0.3,-4.7,-3.6,-3.1,-2.6,-2.2,-1.8,-1.3,-0.8,-0.2,0.2,0.4,0.5,0.5,0.4,0.3,0.2,0,-0.1,-0.2,-0.3,-0.3,-4.4,-3.5,-2.9,-2.5,-2.1,-1.7,-1.1,-0.6,-0.1,0.3,0.6,0.6,0.6,0.4,0.3,0.1,-0.1,-0.2,-0.3,-0.3,-0.3,-4.1,-3.3,-2.8,-2.4,-2,-1.5,-0.9,-0.4,0.1,0.4,0.6,0.7,0.6,0.5,0.3,0.1,-0.1,-0.2,-0.3,-0.4,-0.4,-3.8,-3.1,-2.6,-2.2,-1.9,-1.4,-0.8,-0.3,0.2,0.5,0.6,0.7,0.6,0.4,0.2,0,-0.1,-0.2,-0.3,-0.4,-0.5,-3.5,-3,-2.6,-2.2,-1.8,-1.3,-0.7,-0.2,0.3,0.7,0.7,0.7,0.6,0.4,0.2,0,-0.1,-0.2,-0.3,-0.4,-0.5,-3.4,-2.9,-2.5,-2.1,-1.7,-1.1,-0.6,-0.1,0.3,0.7,0.7,0.7,0.6,0.4,0.2,0,-0.2,-0.3,-0.4,-0.5,-0.5,-3.3,-2.8,-2.4,-2,-1.6,-1.1,-0.5,0,0.3,0.6,0.7,0.6,0.5,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.6,-0.7,-3.2,-2.7,-2.4,-2,-1.6,-1.1,-0.5,0,0.3,0.5,0.6,0.5,0.3,0.1,-0.1,-0.2,-0.3,-0.5,-0.6,-0.6,-0.7,-3.2,-2.7,-2.4,-2,-1.6,-1.1,-0.6,-0.2,0.2,0.4,0.5,0.3,0.1,0,-0.2,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-3.2,-2.8,-2.5,-2,-1.6,-1.1,-0.7,-0.3,0.1,0.2,0.2,0.2,-0.1,-0.3,-0.4,-0.6,-0.7,-0.8,-0.9,-0.9,-0.9,-3.2,-2.8,-2.5,-2.1,-1.7,-1.3,-0.8,-0.5,-0.1,-0.1,-0.1,-0.1,-0.3,-0.5,-0.7,-0.7,-0.8,-0.9,-1,-1,-1,-3.4,-3,-2.6,-2.2,-1.8,-1.4,-1,-0.6,-0.4,-0.4,-0.4,-0.4,-0.6,-0.7,-0.9,-1,-1,-1.1,-1.1,-1.2,-1.3,-3.6,-3.1,-2.7,-2.3,-1.9,-1.5,-1.1,-0.9,-0.7,-0.7,-0.7,-0.8,-0.9,-1,-1.1,-1.2,-1.2,-1.3,-1.2,-1.3,-1.4,-3.7,-3.2,-2.8,-2.4,-2,-1.7,-1.4,-1.1,-1,-1,-1,-1.1,-1.2,-1.3,-1.3,-1.4,-1.5,-1.5,-1.4,-1.5,-1.5,-3.9,-3.2,-2.9,-2.5,-2.2,-1.9,-1.7,-1.4,-1.3,-1.3,-1.3,-1.4,-1.5,-1.6,-1.6,-1.6,-1.7,-1.7,-1.6,-1.7,-1.8,-4,-3.3,-3,-2.7,-2.3,-2.1,-1.9,-1.6,-1.6,-1.6,-1.5,-1.7,-1.8,-1.9,-1.8,-1.8,-1.9,-1.9,-1.8,-1.8,-1.9,-4,-3.4,-3.1,-2.8,-2.5,-2.3,-2,-1.8,-1.8,-1.8,-1.8,-1.9,-2,-2,-2,-2,-2,-2,-2,-2,-2,-4,-3.4,-3.1,-2.9,-2.7,-2.4,-2.2,-2,-2,-2,-2,-2,-2.1,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.3,-3.9,-3.5,-3.2,-3,-2.7,-2.5,-2.3,-2.2,-2.2,-2.2,-2.2,-2.2,-2.3,-2.3,-2.4,-2.4,-2.3,-2.3,-2.4,-2.4,-2.4,-4,-3.6,-3.3,-3,-2.8,-2.6,-2.5,-2.4,-2.3,-2.3,-2.4,-2.5,-2.5,-2.5,-2.5,-2.6,-2.5,-2.5,-2.5,-2.6,-2.6,-4.2,-3.7,-3.4,-3.1,-2.9,-2.7,-2.6,-2.5,-2.5,-2.5,-2.6,-2.6,-2.6,-2.7,-2.7,-2.7,-2.7,-2.7,-2.7,-2.7,-2.7,-4.4,-3.8,-3.4,-3.1,-2.9,-2.8,-2.7,-2.7,-2.6,-2.6,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.9,-4.6,-3.9,-3.5,-3.2,-3,-2.9,-2.8,-2.8,-2.7,-2.8,-2.8,-2.9,-3,-2.9,-2.9,-2.9,-2.9,-2.9,-2.9,-3,-3,-4.8,-4,-3.5,-3.3,-3.1,-2.9,-2.9,-2.9,-2.9,-2.9,-3,-3,-3.1,-3,-3,-3,-3,-3.1,-3.1,-3.1,-3.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '9a4c42', trim: 'e8e2d6', base: 'b8b0a2', roof: '8d949c', glass: '39434d', door: '3c2a20' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-59.6,-52],[-35,-52],[-35,22],[-59.6,22]] },
      h: 14.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { ring: [[-59.6,22],[-36.8,22],[-36.8,64],[-59.6,64]] },
      h: 14.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { ring: [[-35,-52],[36.6,-52],[36.6,-33.8],[-35,-33.8]] },
      h: 14.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { ring: [[36.6,-28],[52,-28],[52,41.8],[36.6,41.8]] },
      h: 14.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { ring: [[40.5,-28],[58,-28],[58,40],[40.5,40]] },
      h: 14.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { ring: [[-37,45.8],[36,45.8],[36,63.6],[-37,63.6]] },
      h: 14.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { ring: [[-62,-71.2],[-37.2,-71.2],[-37.2,-51],[-62,-51]] },
      h: 15.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'mansard', lower: 3.4, lowerRise: 4.4, upper: 24, over: 0.5 },
      y: 0.02,
      pilasters: { bay: 3.7, w: 0.85, d: 0.3, y: 4.6, color: 'e8e2d6' }
    },
    {
      of: { ring: [[37.6,-69],[63,-69],[63,-51],[37.6,-51]] },
      h: 15.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'mansard', lower: 3.4, lowerRise: 4.4, upper: 24, over: 0.5 },
      y: 0.02,
      pilasters: { bay: 3.7, w: 0.85, d: 0.3, y: 4.6, color: 'e8e2d6' }
    },
    {
      of: { ring: [[-65,62.8],[-39.8,62.8],[-39.8,80.6],[-65,80.6]] },
      h: 15.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'mansard', lower: 3.4, lowerRise: 4.4, upper: 24, over: 0.5 },
      y: 0.02,
      pilasters: { bay: 3.7, w: 0.85, d: 0.3, y: 4.6, color: 'e8e2d6' }
    },
    {
      of: { ring: [[34.6,62],[60.2,62],[60.2,82.4],[34.6,82.4]] },
      h: 15.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'mansard', lower: 3.4, lowerRise: 4.4, upper: 24, over: 0.5 },
      y: 0.02,
      pilasters: { bay: 3.7, w: 0.85, d: 0.3, y: 4.6, color: 'e8e2d6' }
    },
    {
      of: { ring: [[36.4,-55],[54.6,-55],[54.6,-28],[36.4,-28]] },
      h: 15.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'mansard', lower: 3.4, lowerRise: 4.4, upper: 24, over: 0.5 },
      y: 0.02,
      pilasters: { bay: 3.7, w: 0.85, d: 0.3, y: 4.6, color: 'e8e2d6' }
    },
    {
      of: { ring: [[35.8,39.6],[53,39.6],[53,68.8],[35.8,68.8]] },
      h: 15.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'mansard', lower: 3.4, lowerRise: 4.4, upper: 24, over: 0.5 },
      y: 0.02,
      pilasters: { bay: 3.7, w: 0.85, d: 0.3, y: 4.6, color: 'e8e2d6' }
    },
    {
      of: { ring: [[-15,-55],[14.2,-55],[14.2,-32.6],[-15,-32.6]] },
      h: 15.2,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      roof: { type: 'mansard', lower: 3.4, lowerRise: 4.4, upper: 24, over: 0.5 },
      y: 0.02,
      pilasters: { bay: 3.7, w: 0.85, d: 0.3, y: 4.6, color: 'e8e2d6' }
    },
    {
      of: { rect: [-2.6,56,24,22,0] },
      y: 0.02,
      h: 15.4,
      floors: [4.6,5.4,4.2],
      face: {
        style: 'palazzo',
        bay: 3.7,
        w: 1.45,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        trim: 'e8e2d6',
        frame: 'eeeae2',
        rows: {
          "0": { head: 'segment', h: 0.52, surround: 'flat' },
          "1": { surround: 'pediment' },
          "2": { head: 'segment', h: 0.54 }
        }
      },
      courses: [1],
      courseColor: 'e8e2d6',
      cornice: 'classical',
      corniceColor: 'e8e2d6',
      base: { h: 1, color: 'b8b0a2' },
      pilasters: { bay: 3.4, w: 0.8, d: 0.3, y: 4.6, color: 'e8e2d6' },
      color: 'd8b8ae',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    }
  ],
  parts: [
    { t: 'gable', mass: 13, edge: 2, w: 15, h: 4.4, out: 0.5, window: false },
    { t: 'gable', mass: 13, edge: 0, w: 15, h: 4.4, out: 0.5, window: false },
    { t: 'door', mass: 13, edge: 0, w: 5, h: 6.6, head: 'round', surround: 'arch', color: '241a14' },
    { t: 'door', mass: 13, edge: 2, w: 5, h: 6.6, head: 'round', surround: 'arch', color: '241a14' },
    { t: 'gable', mass: 12, edge: 0, w: 14, h: 4, out: 0.5, window: false },
    { t: 'gable', mass: 10, edge: 1, w: 12, h: 3.6, out: 0.5, window: false },
    { t: 'gable', mass: 11, edge: 1, w: 12, h: 3.6, out: 0.5, window: false },
    {
      t: 'chimneys',
      at: [[-47,-44,21,1.4,1.4],[47,-44,21,1.4,1.4],[-47,-28,21,1.4,1.4],[47,-28,21,1.4,1.4],[-47,-8,21,1.4,1.4],[47,-8,21,1.4,1.4],[-47,14,21,1.4,1.4],[47,14,21,1.4,1.4],[-47,34,21,1.4,1.4],[47,34,21,1.4,1.4],[-24,-43,21,1.4,1.4],[-24,55,21,1.4,1.4],[24,-43,21,1.4,1.4],[24,55,21,1.4,1.4]],
      pots: 0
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
