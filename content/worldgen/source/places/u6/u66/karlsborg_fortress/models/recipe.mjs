// Karlsborg Fortress: Karlsborg Fortress: a massive round defence tower of grey-beige limestone with arched openings, slits and a corbelled parapet under a low dark roof, joined to long casemate ranges of the same stone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'karlsborg_fortress',
  title: 'Karlsborg Fortress',
  anchor: [14.5231681,58.529571],
  heading: -0.459964,
  description: 'Karlsborg Fortress: a massive round defence tower of grey-beige limestone with arched openings, slits and a corbelled parapet under a low dark roof, joined to long casemate ranges of the same stone.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -69,
    z: -38.4,
    step: 7,
    nx: 22,
    h: [-3.3,-3.1,-2.8,-2.5,-2.2,-1.9,-1.5,-1.2,-0.9,-0.6,-0.3,-0.1,0.1,0.3,0.6,0.7,0.9,1.1,1.3,1.4,1.6,1.7,-3.1,-2.9,-2.6,-2.4,-2.1,-1.8,-1.4,-1.1,-0.8,-0.5,-0.3,0,0.2,0.5,0.6,0.7,0.9,1.1,1.3,1.4,1.6,1.7,-3,-2.7,-2.4,-2.2,-1.9,-1.6,-1.3,-1,-0.7,-0.4,-0.2,0.1,0.3,0.5,0.7,0.8,0.9,1.1,1.2,1.4,1.5,1.6,-2.9,-2.6,-2.4,-2.1,-1.8,-1.5,-1.2,-0.9,-0.6,-0.3,-0.1,0.1,0.4,0.6,0.7,0.8,1,1.1,1.3,1.4,1.5,1.6,-2.7,-2.5,-2.3,-2,-1.7,-1.4,-1.1,-0.8,-0.5,-0.3,-0.1,0.2,0.4,0.6,0.7,0.9,1,1.2,1.3,1.3,1.4,1.5,-2.5,-2.3,-2.1,-1.9,-1.6,-1.3,-1,-0.7,-0.4,-0.2,0,0.3,0.5,0.7,0.8,0.9,1.1,1.2,1.2,1.3,1.4,1.5,-2.4,-2.2,-2,-1.8,-1.5,-1.2,-0.9,-0.6,-0.4,-0.2,0.1,0.4,0.6,0.7,0.8,1,1.1,1.2,1.3,1.4,1.4,1.4,-2.2,-2,-1.8,-1.5,-1.3,-1.1,-0.8,-0.5,-0.3,-0.1,0.2,0.4,0.6,0.8,0.9,1,1.2,1.2,1.3,1.4,1.4,1.4,-2,-1.8,-1.5,-1.4,-1.2,-1,-0.7,-0.4,-0.2,0,0.2,0.4,0.7,0.8,0.9,1.1,1.2,1.2,1.2,1.3,1.3,1.4,-1.8,-1.6,-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.2,0.1,0.3,0.5,0.7,0.8,1,1.1,1.2,1.2,1.2,1.2,1.2,1.2,-1.6,-1.4,-1.3,-1.1,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.3,0.6,0.7,0.9,1,1.1,1.2,1.2,1.2,1.1,1.1,1.1,-1.4,-1.2,-1.1,-0.9,-0.7,-0.5,-0.4,-0.2,0,0.2,0.4,0.5,0.7,0.9,1,1.1,1.1,1.1,1.1,1,1,1,-1.2,-1,-0.9,-0.8,-0.6,-0.4,-0.3,-0.2,0.1,0.3,0.4,0.6,0.7,0.8,0.9,1,1,1,1,1,0.9,0.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ada188', trim: 'bcb098', base: '8d8574', roof: '4c4c4e' },
  mat: { wall: 'stone_ashlar', trim: 'stone_limestone', base: 'stone_granite', roof: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-20,2.3],[61.5,2.5],[72,23.4],[-20,23.8]] },
      h: 13,
      floors: 3,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.2,
        h: 0.5,
        head: 'segment',
        surround: 'arch',
        trim: 'bcb098',
        frame: '8a8478',
        rows: { "2": { w: 0.5, h: 0.45, head: 'flat', surround: 'none' } }
      },
      courses: [1,2],
      cornice: 'corbel',
      corniceColor: 'bcb098',
      base: { h: 1.4 },
      roof: { type: 'hip', pitch: 14, over: 0.2 }
    },
    {
      of: { ring: [[-19,2.2],[-50.5,-34],[-64.6,-24.2],[-36.1,11.2],[-30,20]] },
      y: 0.02,
      h: 12.6,
      floors: 3,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.2,
        h: 0.5,
        head: 'segment',
        surround: 'arch',
        trim: 'bcb098',
        frame: '8a8478',
        rows: { "2": { w: 0.5, h: 0.45, head: 'flat', surround: 'none' } }
      },
      courses: [1,2],
      cornice: 'corbel',
      corniceColor: 'bcb098',
      base: { h: 1.4 },
      roof: { type: 'hip', pitch: 14, over: 0.2 }
    },
    {
      of: { circle: [-32,25,14.6,24] },
      y: 0.02,
      h: 19,
      floors: [5,5,5,3],
      face: {
        style: 'arched',
        bay: 6,
        w: 1.2,
        h: 0.5,
        head: 'segment',
        surround: 'arch',
        trim: 'bcb098',
        frame: '8a8478',
        rows: { "3": { style: 'slits', w: 0.5, h: 0.5, surround: 'none' } }
      },
      courses: [1,3],
      cornice: 'corbel',
      corniceColor: 'bcb098',
      corniceScale: 1.7,
      base: { h: 1.6 },
      roof: { type: 'flat', parapet: 1.6, coping: true }
    },
    {
      of: { circle: [-32,25,11.6,24] },
      y: 20,
      h: 2.4,
      floors: 1,
      color: '3f4042',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'cone', rise: 2.4 }
    }
  ],
  parts: [
    { t: 'turned', at: [-32,25], slot: 'trim', color: '6a6a66', near: 1, layers: [[24.6,0.9],[25.4,0.9],[25.5,0.2]] }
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
