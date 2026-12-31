// Bremstein Lighthouse: Bremstein Lighthouse off Vega: a red cast-iron tower with one broad white belt, a gallery, a narrower red watch room and dark lantern, beside white gabled keeper’s houses on bare rock.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bremstein_lighthouse',
  title: 'Bremstein Lighthouse',
  anchor: [11.2867476,65.5965581],
  heading: -0.19746,
  description: 'Bremstein Lighthouse off Vega: a red cast-iron tower with one broad white belt, a gallery, a narrower red watch room and dark lantern, beside white gabled keeper’s houses on bare rock.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -9.8,
    z: -23,
    step: 6,
    nx: 7,
    h: [2.1,1.5,0.5,-0.6,-1.7,-2.8,-4,2.1,1.5,0.5,-0.6,-1.7,-2.8,-3.9,2,1.4,0.5,-0.6,-1.8,-2.9,-4.1,1.7,1,0,-1,-2.1,-3.2,-4.3,1.1,0.4,-0.5,-1.5,-2.5,-3.5,-4.6,0.5,-0.2,-1,-2.1,-3,-4,-4.9,-0.4,-1.1,-1.8,-2.7,-3.7,-4.5,-5.4,-1.3,-2,-2.6,-3.4,-4.3,-5.1,-5.8,-2.3,-2.9,-3.4,-4.1,-4.9,-5.6,-6.2]
  }
};

const design = {
  tone: { wall: '9a2f2a', trim: 'e8e6de', roof: '6d7074', base: 'aaa598', glass: '303c45', door: '5a2420' },
  mat: { wall: 'metal_painted', trim: 'wood_painted_lap', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-5.6,-4.2],[5,-4.3],[5,4],[-5.6,4.1]] },
      h: 5.6,
      floors: 2,
      color: 'eae8e1',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.3, color: '6d7074', maxGable: 20, dir: 0 }
    },
    {
      of: { ring: [[10.3,16.7],[20.5,16.4],[20.2,6.5],[10.1,6.8]] },
      h: 3.6,
      floors: 1,
      color: 'e4e2da',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '6d7074', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,-16],
      h: 19.2,
      r: 3,
      top: 2.25,
      color: '9a2f2a',
      marks: [[8,13.4,"ece9e0"]],
      door: { deg: 0, w: 1, h: 2.1 },
      windows: { n: 3, deg: 0, from: 4, to: 16.5, w: 0.5, h: 0.8, frame: 'e8e6de' },
      gallery: { out: 0.75, style: 'brackets', color: '5a2420' },
      watch: { r: 1.8, h: 2.8, out: 0.45, color: '9a2f2a' },
      lantern: {
        r: 1.45,
        h: 2.1,
        sill: 0.3,
        n: 10,
        color: '4f1f1c',
        roof: '7a2a25',
        top: 'dome',
        rise: 0.95,
        vane: true,
        ball: 0.25
      }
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
