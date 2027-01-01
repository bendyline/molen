// Wedgwood Institute: Burslem's Wedgwood Institute of the 1860s: deep red brick with two tiers of arched windows in terracotta surrounds, a tall sculpted frieze band, a gabled central porch and a statue of Josiah Wedgwood above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wedgwood_institute',
  title: 'Wedgwood Institute',
  anchor: [-2.19734383,53.04488786],
  heading: -20.556,
  description: 'Burslem\'s Wedgwood Institute of the 1860s: deep red brick with two tiers of arched windows in terracotta surrounds, a tall sculpted frieze band, a gabled central porch and a statue of Josiah Wedgwood above it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-17.07,1.62],[-15.63,1.39],[-16.04,10.64],[13.53,16.16],[16.62,-2.81],[16.51,-16.85],[-0.55,-16.34],[-0.51,-6.74],[-16.81,-6.72]]
    }
  ],
  parts: [],
  ground: {
    x: -21.5,
    z: -21.3,
    step: 6,
    nx: 9,
    h: [2,1.7,1.5,1.2,1,0.8,0.6,0.5,0.3,1.7,1.4,1.2,1,0.7,0.5,0.3,0.1,0,1.4,1.2,0.9,0.7,0.4,0.2,-0.1,-0.3,-0.4,1.2,0.9,0.6,0.4,0.1,-0.2,-0.4,-0.6,-0.8,0.9,0.6,0.3,0,-0.3,-0.5,-0.7,-1,-1.1,0.6,0.3,0,-0.3,-0.6,-0.9,-1.1,-1.3,-1.5,0.3,0,-0.3,-0.6,-0.9,-1.2,-1.4,-1.6,-1.8,0,-0.3,-0.6,-0.9,-1.2,-1.5,-1.7,-2,-2.2,-0.2,-0.6,-0.9,-1.2,-1.6,-1.9,-2.1,-2.3,-2.6]
  }
};

const design = {
  front: 2,
  tone: { wall: '96463a', trim: 'c98e68', roof: '4a4d52', base: '8c8478', glass: '333b45', door: '2c3a55' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [6,6.6],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.9,
        h: 0.7,
        trim: 'c98e68',
        frame: 'eeebe2',
        surround: 'arch',
        rows: { "0": { head: 'pointed', h: 0.74 }, "1": { head: 'round', h: 0.56, sillAt: 0.3 } }
      },
      base: { h: 1.2, out: 0.15 },
      cornice: 'corbel',
      corniceColor: 'b87a58',
      corniceScale: 1.5,
      pilasters: { bay: 3, w: 0.4, d: 0.22, edges: [2,3,4] },
      roof: { type: 'hip', pitch: 22 }
    }
  ],
  parts: [
    { t: 'bands', ys: [5.7], h: 1.05, out: 0.14, color: 'c4a583' },
    { t: 'bands', ys: [4.9,7.2], h: 0.25, out: 0.2, color: 'b87a58' },
    { t: 'portal', edge: 2, w: 4.6, h: 6, d: 0.8, rise: 2.4, doorW: 1.9, doorH: 4.4, head: 'pointed', color: 'b0684c' },
    { t: 'boxes', slot: 'trim', color: 'd8ccb4', at: [[-1.55,8.4,13.75,0.8,0.7,0.8,-10]] },
    { t: 'statue', at: [-1.55,13.75], h: 2.2, pedestal: [0.3,9], color: 'd8ccb4' },
    { t: 'balustrade', edges: [2,3,4], y: 13.3, d: 0 },
    { t: 'steps', edge: 2, w: 5.4, n: 6, h: 1.1, out: 1 }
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
