// Our Lady of the Enclosed Garden: The hermitage church of Warfhuizen: a small red brick hall with five tall round-headed white windows, a dark tiled roof and a brick turret with a clock and a slate spire at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'our_lady_of_the_enclosed_garden',
  title: 'Our Lady of the Enclosed Garden',
  anchor: [6.42487964,53.34279921],
  heading: 75.96375653,
  description: 'The hermitage church of Warfhuizen: a small red brick hall with five tall round-headed white windows, a dark tiled roof and a brick turret with a clock and a slate spire at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '8a4e3e', trim: 'e6e2d6', roof: '4f545c', base: '5c463e', door: '3a2a22', glass: '39444e' },
  mat: { wall: 'brick', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-4.6,-10.6],[-1.8,-13.2],[2.1,-13.1],[4.7,-10.3],[4.2,10.2],[-5.2,10.1]] },
      h: 6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.26,
        surround: 'none',
        lights: [3,4],
        trim: 'e6e2d6',
        frame: 'f0eee6'
      },
      faces: {
        "0": 'blank',
        "1": {
          style: 'arched',
          bay: 3.6,
          w: 1.5,
          h: 0.6,
          sillAt: 0.26,
          surround: 'none',
          lights: [3,4],
          trim: 'e6e2d6',
          frame: 'f0eee6',
          n: 5
        },
        "2": {
          style: 'arched',
          bay: 3.6,
          w: 1.5,
          h: 0.6,
          sillAt: 0.26,
          surround: 'none',
          lights: [3,4],
          trim: 'e6e2d6',
          frame: 'f0eee6',
          n: 1
        },
        "3": 'blank',
        "4": {
          style: 'arched',
          bay: 3.6,
          w: 1.5,
          h: 0.6,
          sillAt: 0.26,
          surround: 'none',
          lights: [3,4],
          trim: 'e6e2d6',
          frame: 'f0eee6',
          n: 1
        },
        "5": {
          style: 'arched',
          bay: 3.6,
          w: 1.5,
          h: 0.6,
          sillAt: 0.26,
          surround: 'none',
          lights: [3,4],
          trim: 'e6e2d6',
          frame: 'f0eee6',
          n: 5
        }
      },
      pilasters: { bay: 4.1, w: 0.75, d: 0.28, caps: false, color: '854a3b' },
      base: { h: 0.6 },
      cornice: 'simple',
      corniceColor: '6d4034',
      roof: { type: 'hip', pitch: 47, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.5,11.5],
      w: 3.1,
      h: 11,
      stages: [2.2,1],
      shrink: 0.96,
      belfry: { n: 1, w: 0.9, h: 0.5, head: 'round' },
      clock: { r: 0.6 },
      top: 'spire',
      topH: 4.8,
      topColor: '4f545c',
      finial: 'vane'
    },
    { t: 'door', mass: 0, edge: 3, w: 1.7, h: 3.1, head: 'round', surround: 'arch', trim: 'e6e2d6' }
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
