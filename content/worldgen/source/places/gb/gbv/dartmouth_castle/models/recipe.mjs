// Dartmouth Castle: Dartmouth Castle: a compact grey stone artillery fort with a round tower and a square tower joined, both battlemented, on the rocks at the harbour mouth.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dartmouth_castle',
  title: 'Dartmouth Castle',
  anchor: [-3.56595057,50.34229478],
  heading: 56.30993247,
  description: 'Dartmouth Castle: a compact grey stone artillery fort with a round tower and a square tower joined, both battlemented, on the rocks at the harbour mouth.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-8.81,1.06],[-10.07,2.27],[-10.97,6.71],[-9.81,8.41],[-7.59,8.51],[-5.48,8.09],[-3.52,5.5],[0.02,6.03],[2.03,2.33],[9.91,8.03],[11.49,2.91],[11.33,0.06],[6.47,-2.27],[7.68,-3.75],[10.21,-5.5],[9.11,-8.29],[5.73,-8.72],[2.08,-6.34],[0.71,-2.22],[-4.79,-2.91],[-6.48,1.7]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: '938c80', trim: 'b5ad9c', roof: '6c6a64', base: '7f776a', glass: '26282c', door: '3a2a1e' },
  mat: { wall: 'stone_drywall', roof: 'gravel', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.8, h: 0.16, sillAt: 0.45 },
      base: { h: 1, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { circle: [-5.6,3,4.8,20,9] },
      y: 0.02,
      h: 13,
      floors: [6,3.5,3.5],
      face: { style: 'slits', bay: 4, w: 0.6, h: 0.3, rows: { "0": { style: 'arched', bay: 5, w: 1.3, h: 0.22, sillAt: 0.4 } } },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [5.199999999999999,-2.6,7.999999999999999,8.8,0] },
      y: 0.03,
      h: 14.5,
      floors: [6,4.5,4],
      face: { style: 'arched', bay: 4, w: 1, h: 0.36, trim: 'b5ad9c', rows: { "0": { style: 'slits' } } },
      courses: [1],
      quoins: 'b5ad9c',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { circle: [1.4,-5.8,1.7,8,22.5] },
      y: 0.04,
      h: 17.6,
      floors: 4,
      face: { style: 'slits', bay: 9 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.6, gap: 0.45, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 8, w: 1.4, h: 2.6, head: 'pointed', surround: 'arch' },
    { t: 'flag', at: [5,15.5,-2.6], h: 5, color: 'c23c34' }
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
