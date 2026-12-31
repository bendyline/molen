// Arap Mosque: The Arap Mosque in Galata, built as a Dominican church: a long hall of red brick banded with pale stone, two rows of arched windows under a low tiled roof, and a square brick bell tower with a pointed cap serving as minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arap_mosque',
  title: 'Arap Mosque',
  anchor: [28.9710715,41.0243366],
  heading: 137,
  description: 'The Arap Mosque in Galata, built as a Dominican church: a long hall of red brick banded with pale stone, two rows of arched windows under a low tiled roof, and a square brick bell tower with a pointed cap serving as minaret.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[11.81,-25.44],[4.5,-24.87],[-12.4,-24.92],[-12.51,26.41],[12.35,26.49]]}],
  parts: [],
  ground: {
    x: -26.7,
    z: -30.2,
    step: 6,
    nx: 9,
    h: [2.5,1.9,1.3,0.7,0,-0.6,-1.1,-1.6,-2.1,2.4,1.8,1.3,0.7,0,-0.5,-1.1,-1.6,-2.1,2.4,1.9,1.3,0.7,0.1,-0.5,-1,-1.5,-2.1,2.5,1.9,1.3,0.8,0.2,-0.4,-1,-1.5,-2.1,2.5,1.9,1.3,0.8,0.2,-0.4,-0.9,-1.5,-2,2.5,1.9,1.3,0.8,0.2,-0.3,-0.9,-1.5,-2,2.4,1.8,1.3,0.7,0.1,-0.4,-0.9,-1.5,-2,2.3,1.7,1.2,0.6,0,-0.5,-1,-1.4,-2,2.2,1.6,1,0.4,-0.1,-0.6,-1.1,-1.5,-2,2,1.4,0.9,0.3,-0.3,-0.7,-1.2,-1.7,-2.2,1.7,1.2,0.6,0.1,-0.4,-0.9,-1.4,-1.9,-2.4,1.5,0.9,0.4,-0.1,-0.6,-1.1,-1.6,-2.1,-2.6]
  }
};

const design = {
  front: 2,
  tone: { wall: '9c6a55', trim: 'd8ccb4', roof: '96604a', base: '8b7d6c', glass: '333a42', door: '5a3626' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [5,4.2,2.4],
      face: {
        style: 'arched',
        bay: 4.9,
        w: 1.45,
        h: 0.66,
        surround: 'arch',
        lights: [2,4],
        rows: { "0": { n: 5, w: 1.3, h: 0.6 }, "2": { w: 0.9, h: 0.66 } }
      },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 0.7 }
    },
    {
      of: { rect: [9,-22,5.6,5.8,0] },
      y: 0.02,
      h: 21,
      floors: [6,5,5,5],
      face: { style: 'slits', bay: 4 },
      courses: [3],
      cornice: 'classical',
      roof: { type: 'none' }
    },
    {
      of: { rect: [9,-22,5,5.2,0] },
      y: 21,
      h: 3.4,
      floors: 1,
      color: 'b8a48c',
      face: { style: 'arched', n: 2, w: 0.8, h: 2 },
      cornice: 'classical',
      roof: { type: 'spire', rise: 8, over: 0.15, color: '6a6e72', finial: 'crescent' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 2, u: 0.12, w: 0.5, y: 0.1, h: 11.3, d: 0.05, color: 'b08a70' },
    { t: 'relief', mass: 0, edge: 2, u: 0.26, w: 0.5, y: 0.1, h: 11.3, d: 0.05, color: 'b08a70' },
    { t: 'relief', mass: 0, edge: 2, u: 0.4, w: 0.5, y: 0.1, h: 11.3, d: 0.05, color: 'b08a70' },
    { t: 'relief', mass: 0, edge: 2, u: 0.56, w: 0.5, y: 0.1, h: 11.3, d: 0.05, color: 'b08a70' },
    { t: 'relief', mass: 0, edge: 2, u: 0.72, w: 0.5, y: 0.1, h: 11.3, d: 0.05, color: 'b08a70' },
    { t: 'relief', mass: 0, edge: 2, u: 0.86, w: 0.5, y: 0.1, h: 11.3, d: 0.05, color: 'b08a70' },
    { t: 'bands', mass: 0, ys: [1.3,2.6,3.9,6.2,7.5,9.9], h: 0.22, d: 0.03, color: 'c9b99e', near: 1 },
    { t: 'bands', mass: 1, ys: [2,4.4,7,9.6,12.2,14.8,17.4], h: 0.2, d: 0.04, color: 'bfa98e', near: 1 },
    { t: 'door', mass: 0, edge: 2, u: 0.17, w: 2.5, h: 4, head: 'round', color: '5a3626' },
    { t: 'box', at: [-12.75,4.2,-17.4], size: [0.4,1.6,4], color: 'd8ccb4' },
    { t: 'door', mass: 0, edge: 2, u: 0.62, w: 1.7, h: 2.8, head: 'pointed' },
    { t: 'door', mass: 1, edge: 1, w: 2.4, h: 3.8, head: 'pointed', color: '2a2622' },
    { t: 'turned', at: [-19,3], n: 8, color: 'cfc6b4', layers: [[0,3.4],[0.35,3.4]] },
    { t: 'turned', at: [-19,3], n: 8, color: 'cfc6b4', layers: [[0.35,1.7],[1.5,1.7]] },
    {
      t: 'rods',
      color: 'dad2c2',
      lines: [
        [[-16.4131373089684,0.35,4.071513610622251],[-16.4131373089684,3.7,4.071513610622251],0.13],
        [[-17.92848638937775,0.35,5.586862691031603],[-17.92848638937775,3.7,5.586862691031603],0.13],
        [[-20.07151361062225,0.35,5.586862691031603],[-20.07151361062225,3.7,5.586862691031603],0.13],
        [[-21.5868626910316,0.35,4.071513610622252],[-21.5868626910316,3.7,4.071513610622252],0.13],
        [[-21.5868626910316,0.35,1.928486389377749],[-21.5868626910316,3.7,1.928486389377749],0.13],
        [[-20.071513610622254,0.35,0.41313730896839784],[-20.071513610622254,3.7,0.41313730896839784],0.13],
        [[-17.92848638937775,0.35,0.4131373089683974],[-17.92848638937775,3.7,0.4131373089683974],0.13],
        [[-16.4131373089684,0.35,1.928486389377747],[-16.4131373089684,3.7,1.928486389377747],0.13]
      ],
      near: 1
    },
    { t: 'turned', at: [-19,3], n: 8, color: 'd8ccb4', layers: [[3.6,3.1],[4,3.1]] },
    { t: 'turned', at: [-19,3], n: 8, slot: 'roof', color: '6e747a', layers: [[4,3.7],[4.6,2.5],[5.3,1.3],[6,0.15]] }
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
