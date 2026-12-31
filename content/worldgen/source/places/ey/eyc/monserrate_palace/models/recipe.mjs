// Monserrate Palace: Monserrate Palace in Sintra: a long pale stone villa with pointed Moorish arches, a round tower at each end and a taller one in the middle, each under a red dome above a deep carved eave, and a porch of slender columns at the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monserrate_palace',
  title: 'Monserrate Palace',
  anchor: [-9.42066046,38.79424898],
  heading: 48.81407483,
  description: 'Monserrate Palace in Sintra: a long pale stone villa with pointed Moorish arches, a round tower at each end and a taller one in the middle, each under a red dome above a deep carved eave, and a porch of slender columns at the east end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.2,
    z: -12.3,
    step: 6,
    nx: 13,
    h: [-5.4,-4.4,-3.8,-3.1,-2.3,-1.7,-1.2,-0.6,-0.1,0.3,0.8,1.2,1.6,-4.5,-3.7,-3,-2.3,-1.6,-1,-0.4,0.1,0.5,1,1.5,1.9,2.3,-3.8,-3.1,-2.4,-1.6,-1,-0.4,0.2,0.7,1.2,1.7,2.1,2.5,2.9,-3.3,-2.5,-1.8,-1.1,-0.3,0.3,0.8,1.3,1.8,2.2,2.6,3,3.4,-2.8,-2,-1.3,-0.6,0.2,0.8,1.3,1.8,2.2,2.7,3.1,3.5,3.8,-2.3,-1.6,-0.9,-0.2,0.5,1.1,1.8,2.2,2.6,3,3.5,3.8,4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b5a58c', trim: 'd9ceb6', roof: '8d7e6c', glass: '2b2f33' },
  mat: { wall: 'stone_sandstone', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [-1.0999999999999996,1,35.8,15,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'arched', bay: 2.35, w: 1.15, h: 0.68, head: 'pointed', surround: 'arch', trim: 'd9ceb6', frame: 'd9ceb6' },
      base: { h: 0.8, out: 0.2, color: '968a76' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'd9ceb6',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.35, gap: 0.35, h: 0.5, style: 'pointed' } }
    },
    {
      of: { rect: [-1.3,0.5,14,17.4,0] },
      h: 10.6,
      floors: 2,
      face: { style: 'arched', bay: 2.35, w: 1.15, h: 0.68, head: 'pointed', surround: 'arch', trim: 'd9ceb6', frame: 'd9ceb6' },
      base: false,
      cornice: 'corbel',
      corniceColor: 'd9ceb6',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.35, gap: 0.35, h: 0.5, style: 'pointed' } }
    },
    {
      of: { circle: [21.6,1.1,5.4,18] },
      h: 9.2,
      floors: 2,
      face: { style: 'arched', bay: 2.2, w: 1, h: 0.66, head: 'pointed', surround: 'arch', trim: 'd9ceb6', frame: 'd9ceb6' },
      base: { h: 0.8, out: 0.2, color: '968a76' },
      cornice: 'corbel',
      corniceColor: 'd9ceb6',
      courses: [1],
      y: 0,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [21.6,1.1,4.7,18] },
      y: 9.18,
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 1.25, w: 0.55, h: 0.55, head: 'pointed', trim: 'd9ceb6', frame: 'd9ceb6' },
      base: false,
      cornice: 'corbel',
      corniceColor: 'd9ceb6',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'dome', rise: 2.6, over: 0.7, color: '93503f', finial: 'spire' }
    },
    {
      of: { circle: [-23.6,1.1,5.4,18] },
      h: 9.2,
      floors: 2,
      face: { style: 'arched', bay: 2.2, w: 1, h: 0.66, head: 'pointed', surround: 'arch', trim: 'd9ceb6', frame: 'd9ceb6' },
      base: { h: 0.8, out: 0.2, color: '968a76' },
      cornice: 'corbel',
      corniceColor: 'd9ceb6',
      courses: [1],
      y: 0,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-23.6,1.1,4.7,18] },
      y: 9.18,
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 1.25, w: 0.55, h: 0.55, head: 'pointed', trim: 'd9ceb6', frame: 'd9ceb6' },
      base: false,
      cornice: 'corbel',
      corniceColor: 'd9ceb6',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'dome', rise: 2.6, over: 0.7, color: '93503f', finial: 'spire' }
    },
    {
      of: { circle: [-1.3,0.8,5.3,18] },
      h: 12.4,
      floors: 2,
      face: { style: 'arched', bay: 2.2, w: 1, h: 0.66, head: 'pointed', surround: 'arch', trim: 'd9ceb6', frame: 'd9ceb6' },
      base: { h: 0.8, out: 0.2, color: '968a76' },
      cornice: 'corbel',
      corniceColor: 'd9ceb6',
      courses: [1],
      y: 0,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-1.3,0.8,4.6,18] },
      y: 12.38,
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 1.25, w: 0.55, h: 0.55, head: 'pointed', trim: 'd9ceb6', frame: 'd9ceb6' },
      base: false,
      cornice: 'corbel',
      corniceColor: 'd9ceb6',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'dome', rise: 3.8, over: 0.7, color: '93503f', finial: 'spire' }
    },
    { of: { rect: [29,1.1,4.4,6.4,0] }, h: 5.2, hidden: true },
    { of: { rect: [-1.3,10.6,11,3.2,0] }, h: 5.2, hidden: true },
    {
      of: { rect: [29,1.1,4.9,6.9,0] },
      y: 4.95,
      h: 0.45,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'd9ceb6',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.3, gap: 0.3, h: 0.4, style: 'pointed' } }
    },
    {
      of: { rect: [-1.3,10.6,11.5,3.7,0] },
      y: 4.9,
      h: 0.45,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'd9ceb6',
      roof: { type: 'flat', parapet: 0.45 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 8,
      edges: [0,1,2,3],
      depth: 0,
      h: 5,
      bay: 2,
      w: 1.55,
      open: 4.1,
      head: 'pointed',
      thick: 0.3,
      color: 'd9ceb6'
    },
    {
      t: 'arcade',
      mass: 9,
      edges: [0,1,3],
      depth: 0,
      h: 4.9,
      bay: 2.2,
      w: 1.7,
      open: 4,
      head: 'pointed',
      thick: 0.3,
      color: 'd9ceb6'
    },
    { t: 'door', at: [27,1.1], deg: -90, w: 1.6, h: 3.4, head: 'pointed', color: '4a3524' }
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
